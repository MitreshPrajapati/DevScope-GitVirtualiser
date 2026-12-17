import { NextResponse, type NextRequest } from "next/server";
import {
  buildRepoLanguageStats,
  normalizeRepoAbout,
  parseDependenciesManifest,
  parseRepoIdentifier,
  SUPPORTED_MANIFESTS,
  type GitHubContributorApiResponse,
  type GitHubPullApiResponse,
  type GitHubRepoDetailResponse,
  type GitHubTreeApiResponse,
  type RepoDependenciesSummary,
  type RepoSearchMatch,
  type RepoTreeEntry,
  type RepositoryDashboardData,
} from "@/lib/github-repo";

const GITHUB_API_BASE = "https://api.github.com";
const MAX_TREE_ITEMS = 600;

function createGitHubHeaders(accept = "application/vnd.github+json"): HeadersInit {
  const headers: HeadersInit = {
    Accept: accept,
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

async function resolveTargetRepo(
  rawQuery: string,
  headers: HeadersInit
): Promise<{
  owner: string;
  repo: string;
  matches: RepoSearchMatch[];
  errorResponse?: NextResponse;
}> {
  const direct = parseRepoIdentifier(rawQuery);
  if (direct) {
    return { owner: direct.owner, repo: direct.repo, matches: [] };
  }

  const searchRes = await fetch(
    `${GITHUB_API_BASE}/search/repositories?q=${encodeURIComponent(rawQuery)}&sort=stars&order=desc&per_page=8`,
    { headers, next: { revalidate: 180 } }
  );

  if (searchRes.status === 403 || searchRes.status === 429) {
    return {
      owner: "",
      repo: "",
      matches: [],
      errorResponse: NextResponse.json(
        {
          error:
            "GitHub API rate limit reached. Try again later or configure GITHUB_TOKEN.",
        },
        { status: 429 }
      ),
    };
  }

  if (!searchRes.ok) {
    return {
      owner: "",
      repo: "",
      matches: [],
      errorResponse: NextResponse.json(
        { error: "Unable to search GitHub repositories right now." },
        { status: searchRes.status }
      ),
    };
  }

  const searchPayload = (await searchRes.json()) as {
    items?: Array<{
      full_name: string;
      description: string | null;
      stargazers_count: number;
      language: string | null;
    }>;
  };

  const items = searchPayload.items ?? [];
  if (items.length === 0) {
    return {
      owner: "",
      repo: "",
      matches: [],
      errorResponse: NextResponse.json(
        { error: `No repositories found matching "${rawQuery}".` },
        { status: 404 }
      ),
    };
  }

  const matches: RepoSearchMatch[] = items.map((item) => ({
    fullName: item.full_name,
    description: item.description,
    stars: item.stargazers_count,
    language: item.language,
  }));

  const [owner, repo] = matches[0].fullName.split("/");
  return { owner, repo, matches };
}

async function fetchRepoTree(
  owner: string,
  repo: string,
  branch: string,
  headers: HeadersInit
): Promise<{ entries: RepoTreeEntry[]; truncated: boolean }> {
  const treeRes = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/git/trees/${encodeURIComponent(branch)}?recursive=1`,
    { headers, next: { revalidate: 300 } }
  );

  if (treeRes.ok) {
    const payload = (await treeRes.json()) as GitHubTreeApiResponse;
    const rawItems = (payload.tree ?? []).filter(
      (item): item is { path: string; type: "blob" | "tree"; size?: number } =>
        item.type === "tree" || item.type === "blob"
    );

    const truncated = Boolean(payload.truncated) || rawItems.length > MAX_TREE_ITEMS;
    const entries: RepoTreeEntry[] = rawItems
      .slice(0, MAX_TREE_ITEMS)
      .map((item) => ({
        path: item.path,
        name: item.path.split("/").pop() ?? item.path,
        type: item.type,
        size: item.size,
      }));

    return { entries, truncated };
  }

  const rootRes = await fetch(
    `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
      repo
    )}/contents`,
    { headers, next: { revalidate: 300 } }
  );

  if (!rootRes.ok) {
    return { entries: [], truncated: false };
  }

  const rootItems = (await rootRes.json()) as Array<{
    path: string;
    name: string;
    type: string;
    size?: number;
  }>;

  if (!Array.isArray(rootItems)) {
    return { entries: [], truncated: false };
  }

  return {
    entries: rootItems.map((item) => ({
      path: item.path,
      name: item.name,
      type: item.type === "dir" ? "tree" : "blob",
      size: item.size,
    })),
    truncated: false,
  };
}

async function fetchDependencies(
  owner: string,
  repo: string,
  tree: RepoTreeEntry[]
): Promise<RepoDependenciesSummary> {
  const rootFiles = new Set(
    tree
      .filter((entry) => entry.type === "blob" && !entry.path.includes("/"))
      .map((entry) => entry.name)
  );

  const manifestFile =
    SUPPORTED_MANIFESTS.find((candidate) => rootFiles.has(candidate)) ?? null;

  if (!manifestFile) {
    return { manifestFile: null, items: [] };
  }

  try {
    const rawRes = await fetch(
      `${GITHUB_API_BASE}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(
        repo
      )}/contents/${encodeURIComponent(manifestFile)}`,
      {
        headers: createGitHubHeaders("application/vnd.github.raw+json"),
        next: { revalidate: 300 },
      }
    );

    if (!rawRes.ok) {
      return { manifestFile, items: [] };
    }

    const rawText = await rawRes.text();
    const items = parseDependenciesManifest(manifestFile, rawText);
    return { manifestFile, items };
  } catch {
    return { manifestFile, items: [] };
  }
}

export async function GET(request: NextRequest) {
  const rawQuery = (request.nextUrl.searchParams.get("q") ?? "").trim();

  if (!rawQuery) {
    return NextResponse.json(
      { error: "Please enter a repository name or owner/repo." },
      { status: 400 }
    );
  }

  const headers = createGitHubHeaders();

  try {
    const resolved = await resolveTargetRepo(rawQuery, headers);
    if (resolved.errorResponse) {
      return resolved.errorResponse;
    }

    const { owner, repo, matches } = resolved;
    const baseRepoUrl = `${GITHUB_API_BASE}/repos/${encodeURIComponent(
      owner
    )}/${encodeURIComponent(repo)}`;

    const [repoRes, langRes, contribRes, pullsRes] = await Promise.all([
      fetch(baseRepoUrl, { headers, next: { revalidate: 300 } }),
      fetch(`${baseRepoUrl}/languages`, { headers, next: { revalidate: 300 } }),
      fetch(`${baseRepoUrl}/contributors?per_page=12`, {
        headers,
        next: { revalidate: 300 },
      }),
      fetch(`${baseRepoUrl}/pulls?state=all&sort=updated&per_page=12`, {
        headers,
        next: { revalidate: 180 },
      }),
    ]);

    if (repoRes.status === 404) {
      return NextResponse.json(
        { error: `Repository "${owner}/${repo}" was not found.` },
        { status: 404 }
      );
    }

    if (repoRes.status === 403 || repoRes.status === 429) {
      return NextResponse.json(
        {
          error:
            "GitHub API rate limit reached. Try again later or configure GITHUB_TOKEN.",
        },
        { status: 429 }
      );
    }

    if (!repoRes.ok) {
      return NextResponse.json(
        { error: "Unable to load repository details right now." },
        { status: repoRes.status }
      );
    }

    const repoDetail = (await repoRes.json()) as GitHubRepoDetailResponse;
    const languageBytes = langRes.ok
      ? ((await langRes.json()) as Record<string, number>)
      : {};
    const rawContributors = contribRes.ok
      ? ((await contribRes.json()) as GitHubContributorApiResponse[])
      : [];
    const rawPulls = pullsRes.ok
      ? ((await pullsRes.json()) as GitHubPullApiResponse[])
      : [];

    const { entries: tree, truncated: treeTruncated } = await fetchRepoTree(
      owner,
      repo,
      repoDetail.default_branch,
      headers
    );
    const dependencies = await fetchDependencies(owner, repo, tree);

    const dashboardData: RepositoryDashboardData = {
      about: normalizeRepoAbout(repoDetail),
      languages: buildRepoLanguageStats(languageBytes),
      tree,
      treeTruncated,
      contributors: Array.isArray(rawContributors)
        ? rawContributors
            .filter((item) => Boolean(item.login))
            .map((item) => ({
              id: item.id,
              login: item.login ?? "contributor",
              avatarUrl: item.avatar_url ?? "",
              profileUrl: item.html_url ?? "",
              contributions: item.contributions,
            }))
        : [],
      pullRequests: Array.isArray(rawPulls)
        ? rawPulls.map((pr) => ({
            id: pr.id,
            number: pr.number,
            title: pr.title,
            url: pr.html_url,
            status: pr.merged_at
              ? "merged"
              : pr.state === "open"
              ? "open"
              : "closed",
            draft: Boolean(pr.draft),
            authorLogin: pr.user?.login ?? "unknown",
            authorAvatar: pr.user?.avatar_url ?? "",
            createdAt: pr.created_at,
            labels: (pr.labels ?? []).slice(0, 3).map((label) => ({
              name: label.name,
              color: label.color,
            })),
          }))
        : [],
      dependencies,
      matches,
    };

    return NextResponse.json(dashboardData);
  } catch {
    return NextResponse.json(
      { error: "Network error while contacting GitHub API." },
      { status: 502 }
    );
  }
}
