import {
  getLanguageColor,
  normalizeWebsiteUrl,
  type LanguageStat,
} from "@/lib/github-shared";

export interface RepoCreator {
  login: string;
  avatarUrl: string;
  profileUrl: string;
  type: string;
}

export interface RepoAbout {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  htmlUrl: string;
  homepage: string | null;
  defaultBranch: string;
  createdAt: string;
  updatedAt: string;
  pushedAt: string;
  stars: number;
  forks: number;
  watchers: number;
  openIssues: number;
  sizeKb: number;
  license: string | null;
  topics: string[];
  creator: RepoCreator;
}

export interface RepoTreeEntry {
  path: string;
  name: string;
  type: "tree" | "blob";
  size?: number;
}

export interface RepoContributor {
  id: number;
  login: string;
  avatarUrl: string;
  profileUrl: string;
  contributions: number;
}

export interface RepoPullRequest {
  id: number;
  number: number;
  title: string;
  url: string;
  status: "open" | "merged" | "closed";
  draft: boolean;
  authorLogin: string;
  authorAvatar: string;
  createdAt: string;
  labels: Array<{ name: string; color: string }>;
}

export type DependencyKind = "dependency" | "devDependency" | "peerDependency";

export interface RepoDependency {
  name: string;
  version: string;
  kind: DependencyKind;
}

export interface RepoDependenciesSummary {
  manifestFile: string | null;
  items: RepoDependency[];
}

export interface RepoSearchMatch {
  fullName: string;
  description: string | null;
  stars: number;
  language: string | null;
}

export interface RepositoryDashboardData {
  about: RepoAbout;
  languages: LanguageStat[];
  tree: RepoTreeEntry[];
  treeTruncated: boolean;
  contributors: RepoContributor[];
  pullRequests: RepoPullRequest[];
  dependencies: RepoDependenciesSummary;
  matches: RepoSearchMatch[];
  isSample?: boolean;
}

export interface GitHubRepoDetailResponse {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  default_branch: string;
  created_at: string;
  updated_at: string;
  pushed_at: string;
  stargazers_count: number;
  forks_count: number;
  subscribers_count?: number;
  watchers_count: number;
  open_issues_count: number;
  size: number;
  license: { spdx_id?: string | null; name?: string | null } | null;
  topics?: string[];
  owner: {
    login: string;
    avatar_url: string;
    html_url: string;
    type: string;
  };
}

export interface GitHubTreeApiResponse {
  truncated?: boolean;
  tree?: Array<{
    path: string;
    type: "blob" | "tree" | "commit";
    size?: number;
  }>;
}

export interface GitHubContributorApiResponse {
  id: number;
  login?: string;
  avatar_url?: string;
  html_url?: string;
  contributions: number;
}

export interface GitHubPullApiResponse {
  id: number;
  number: number;
  title: string;
  html_url: string;
  state: "open" | "closed";
  merged_at: string | null;
  draft?: boolean;
  created_at: string;
  user: {
    login: string;
    avatar_url: string;
  } | null;
  labels?: Array<{ name: string; color: string }>;
}

export const SUPPORTED_MANIFESTS = [
  "package.json",
  "requirements.txt",
  "Cargo.toml",
  "go.mod",
  "pyproject.toml",
] as const;

export function parseRepoIdentifier(
  rawQuery: string
): { owner: string; repo: string } | null {
  const trimmed = rawQuery.trim();
  const githubUrlMatch = trimmed.match(
    /^https?:\/\/github\.com\/([a-z\d.-]+)\/([a-z\d._-]+?)(?:\.git|\/.*)?$/i
  );
  if (githubUrlMatch) {
    return { owner: githubUrlMatch[1], repo: githubUrlMatch[2] };
  }

  const slugMatch = trimmed.match(/^([a-z\d.-]+)\/([a-z\d._-]+)$/i);
  if (slugMatch) {
    return { owner: slugMatch[1], repo: slugMatch[2] };
  }

  return null;
}

export function buildRepoLanguageStats(
  languageBytes: Record<string, number>
): LanguageStat[] {
  const entries = Object.entries(languageBytes).filter(([, bytes]) => bytes > 0);
  const totalBytes = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
  if (totalBytes === 0) return [];

  return entries
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, bytes], index) => ({
      name,
      count: bytes,
      percentage: Number(((bytes / totalBytes) * 100).toFixed(1)),
      color: getLanguageColor(name, index),
    }));
}

function parsePackageJson(raw: string): RepoDependency[] {
  try {
    const parsed = JSON.parse(raw) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
      peerDependencies?: Record<string, string>;
    };
    const items: RepoDependency[] = [];
    const groups: Array<[Record<string, string> | undefined, DependencyKind]> = [
      [parsed.dependencies, "dependency"],
      [parsed.devDependencies, "devDependency"],
      [parsed.peerDependencies, "peerDependency"],
    ];

    for (const [group, kind] of groups) {
      if (!group) continue;
      for (const [name, version] of Object.entries(group)) {
        items.push({ name, version: String(version), kind });
      }
    }
    return items;
  } catch {
    return [];
  }
}

function parseRequirementsTxt(raw: string): RepoDependency[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#") && !line.startsWith("-"))
    .map((line) => {
      const match = line.match(/^([a-zA-Z0-9_.-]+(?:\[[^\]]+\])?)\s*(.*)$/);
      return {
        name: match?.[1] ?? line,
        version: match?.[2]?.trim() || "latest",
        kind: "dependency" as const,
      };
    });
}

function parseCargoToml(raw: string): RepoDependency[] {
  const items: RepoDependency[] = [];
  let currentKind: DependencyKind | null = null;

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    if (line.startsWith("[")) {
      if (line === "[dependencies]") currentKind = "dependency";
      else if (line === "[dev-dependencies]") currentKind = "devDependency";
      else currentKind = null;
      continue;
    }

    if (!currentKind) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const name = line.slice(0, eqIndex).trim();
    const rawValue = line.slice(eqIndex + 1).trim();
    const versionMatch = rawValue.match(/version\s*=\s*"([^"]+)"/) ?? rawValue.match(/^"([^"]+)"$/);
    items.push({
      name,
      version: versionMatch?.[1] ?? rawValue,
      kind: currentKind,
    });
  }

  return items;
}

function parseGoMod(raw: string): RepoDependency[] {
  const items: RepoDependency[] = [];
  let inRequireBlock = false;

  for (const rawLine of raw.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("//")) continue;

    if (line.startsWith("require (")) {
      inRequireBlock = true;
      continue;
    }
    if (inRequireBlock && line === ")") {
      inRequireBlock = false;
      continue;
    }

    const cleaned = line.startsWith("require ") ? line.slice(8).trim() : inRequireBlock ? line : "";
    if (!cleaned) continue;

    const parts = cleaned.split(/\s+/);
    if (parts.length >= 2) {
      items.push({
        name: parts[0],
        version: parts[1],
        kind: cleaned.includes("// indirect") ? "devDependency" : "dependency",
      });
    }
  }

  return items;
}

function parsePyprojectToml(raw: string): RepoDependency[] {
  const items: RepoDependency[] = [];
  const depsMatch = raw.match(/dependencies\s*=\s*\[([\s\S]*?)\]/);
  if (!depsMatch) return items;

  for (const entry of depsMatch[1].matchAll(/"([^"]+)"|'([^']+)'/g)) {
    const spec = (entry[1] ?? entry[2] ?? "").trim();
    if (!spec) continue;
    const parts = spec.match(/^([a-zA-Z0-9_.-]+(?:\[[^\]]+\])?)\s*(.*)$/);
    items.push({
      name: parts?.[1] ?? spec,
      version: parts?.[2]?.trim() || "latest",
      kind: "dependency",
    });
  }
  return items;
}

export function parseDependenciesManifest(
  manifestFile: string,
  rawContent: string
): RepoDependency[] {
  switch (manifestFile) {
    case "package.json":
      return parsePackageJson(rawContent);
    case "requirements.txt":
      return parseRequirementsTxt(rawContent);
    case "Cargo.toml":
      return parseCargoToml(rawContent);
    case "go.mod":
      return parseGoMod(rawContent);
    case "pyproject.toml":
      return parsePyprojectToml(rawContent);
    default:
      return [];
  }
}

export function normalizeRepoAbout(repo: GitHubRepoDetailResponse): RepoAbout {
  return {
    id: repo.id,
    name: repo.name,
    fullName: repo.full_name,
    description: repo.description,
    htmlUrl: repo.html_url,
    homepage: normalizeWebsiteUrl(repo.homepage),
    defaultBranch: repo.default_branch,
    createdAt: repo.created_at,
    updatedAt: repo.updated_at,
    pushedAt: repo.pushed_at,
    stars: repo.stargazers_count,
    forks: repo.forks_count,
    watchers: repo.subscribers_count ?? repo.watchers_count,
    openIssues: repo.open_issues_count,
    sizeKb: repo.size,
    license: repo.license?.spdx_id || repo.license?.name || null,
    topics: repo.topics ?? [],
    creator: {
      login: repo.owner.login,
      avatarUrl: repo.owner.avatar_url,
      profileUrl: repo.owner.html_url,
      type: repo.owner.type,
    },
  };
}

export const SAMPLE_REPO_DASHBOARD: RepositoryDashboardData = {
  isSample: true,
  about: {
    id: 70107786,
    name: "next.js",
    fullName: "vercel/next.js",
    description:
      "The React Framework for the Web — full-stack React applications with App Router, Server Components, and Turbopack.",
    htmlUrl: "https://github.com/vercel/next.js",
    homepage: "https://nextjs.org",
    defaultBranch: "canary",
    createdAt: "2016-10-05T23:32:51Z",
    updatedAt: "2026-12-17T08:15:00Z",
    pushedAt: "2026-12-17T08:10:00Z",
    stars: 132400,
    forks: 28600,
    watchers: 1520,
    openIssues: 2940,
    sizeKb: 642000,
    license: "MIT",
    topics: ["react", "nextjs", "typescript", "turbopack", "ssr", "rsc"],
    creator: {
      login: "vercel",
      avatarUrl: "https://avatars.githubusercontent.com/u/14985020?v=4",
      profileUrl: "https://github.com/vercel",
      type: "Organization",
    },
  },
  languages: [
    { name: "TypeScript", count: 24500000, percentage: 64.2, color: "#3B82F6" },
    { name: "Rust", count: 7800000, percentage: 20.4, color: "#EF4444" },
    { name: "JavaScript", count: 4600000, percentage: 12.1, color: "#F59E0B" },
    { name: "CSS", count: 850000, percentage: 2.2, color: "#8B5CF6" },
    { name: "Shell", count: 420000, percentage: 1.1, color: "#14B8A6" },
  ],
  tree: [
    { path: ".github", name: ".github", type: "tree" },
    { path: ".github/workflows", name: "workflows", type: "tree" },
    { path: ".github/workflows/ci.yml", name: "ci.yml", type: "blob", size: 4210 },
    { path: "packages", name: "packages", type: "tree" },
    { path: "packages/next", name: "next", type: "tree" },
    { path: "packages/next/package.json", name: "package.json", type: "blob", size: 9640 },
    { path: "packages/next/src", name: "src", type: "tree" },
    { path: "packages/next/src/server", name: "server", type: "tree" },
    { path: "packages/next/src/server/app-render.tsx", name: "app-render.tsx", type: "blob", size: 32400 },
    { path: "packages/next/src/client", name: "client", type: "tree" },
    { path: "packages/next/src/client/router.ts", name: "router.ts", type: "blob", size: 14800 },
    { path: "turbopack", name: "turbopack", type: "tree" },
    { path: "turbopack/Cargo.toml", name: "Cargo.toml", type: "blob", size: 5120 },
    { path: "docs", name: "docs", type: "tree" },
    { path: "docs/01-app", name: "01-app", type: "tree" },
    { path: "docs/01-app/index.mdx", name: "index.mdx", type: "blob", size: 2890 },
    { path: "package.json", name: "package.json", type: "blob", size: 7340 },
    { path: "tsconfig.json", name: "tsconfig.json", type: "blob", size: 1240 },
    { path: "README.md", name: "README.md", type: "blob", size: 6520 },
    { path: "license.md", name: "license.md", type: "blob", size: 1090 },
  ],
  treeTruncated: false,
  contributors: [
    {
      id: 6324199,
      login: "timneutkens",
      avatarUrl: "https://avatars.githubusercontent.com/u/6324199?v=4",
      profileUrl: "https://github.com/timneutkens",
      contributions: 6120,
    },
    {
      id: 22380829,
      login: "ijjk",
      avatarUrl: "https://avatars.githubusercontent.com/u/22380829?v=4",
      profileUrl: "https://github.com/ijjk",
      contributions: 3480,
    },
    {
      id: 3676859,
      login: "shuding",
      avatarUrl: "https://avatars.githubusercontent.com/u/3676859?v=4",
      profileUrl: "https://github.com/shuding",
      contributions: 2190,
    },
    {
      id: 12292047,
      login: "eps1lon",
      avatarUrl: "https://avatars.githubusercontent.com/u/12292047?v=4",
      profileUrl: "https://github.com/eps1lon",
      contributions: 1850,
    },
    {
      id: 4800338,
      login: "huozhi",
      avatarUrl: "https://avatars.githubusercontent.com/u/4800338?v=4",
      profileUrl: "https://github.com/huozhi",
      contributions: 1420,
    },
    {
      id: 1939140,
      login: "feedthejim",
      avatarUrl: "https://avatars.githubusercontent.com/u/1939140?v=4",
      profileUrl: "https://github.com/feedthejim",
      contributions: 980,
    },
  ],
  pullRequests: [
    {
      id: 101,
      number: 74218,
      title: "turbopack: optimize persistent module graph serialization",
      url: "https://github.com/vercel/next.js",
      status: "open",
      draft: false,
      authorLogin: "timneutkens",
      authorAvatar: "https://avatars.githubusercontent.com/u/6324199?v=4",
      createdAt: "2026-12-16T14:22:00Z",
      labels: [
        { name: "Turbopack", color: "8B5CF6" },
        { name: "Performance", color: "22C55E" },
      ],
    },
    {
      id: 102,
      number: 74205,
      title: "fix(router): preserve searchParams during soft navigation prefetch",
      url: "https://github.com/vercel/next.js",
      status: "merged",
      draft: false,
      authorLogin: "ijjk",
      authorAvatar: "https://avatars.githubusercontent.com/u/22380829?v=4",
      createdAt: "2026-12-15T19:05:00Z",
      labels: [{ name: "App Router", color: "3B82F6" }],
    },
    {
      id: 103,
      number: 74190,
      title: "docs: clarify cacheComponents Suspense boundary behavior",
      url: "https://github.com/vercel/next.js",
      status: "open",
      draft: true,
      authorLogin: "shuding",
      authorAvatar: "https://avatars.githubusercontent.com/u/3676859?v=4",
      createdAt: "2026-12-14T11:30:00Z",
      labels: [{ name: "Documentation", color: "06B6D4" }],
    },
    {
      id: 104,
      number: 74172,
      title: "chore: upgrade React canary types and server action checks",
      url: "https://github.com/vercel/next.js",
      status: "closed",
      draft: false,
      authorLogin: "eps1lon",
      authorAvatar: "https://avatars.githubusercontent.com/u/12292047?v=4",
      createdAt: "2026-12-12T09:12:00Z",
      labels: [{ name: "React", color: "F59E0B" }],
    },
  ],
  dependencies: {
    manifestFile: "package.json",
    items: [
      { name: "react", version: "^19.0.0", kind: "peerDependency" },
      { name: "react-dom", version: "^19.0.0", kind: "peerDependency" },
      { name: "styled-jsx", version: "5.1.6", kind: "dependency" },
      { name: "@next/env", version: "16.5.1", kind: "dependency" },
      { name: "postcss", version: "8.4.31", kind: "dependency" },
      { name: "typescript", version: "^5.7.2", kind: "devDependency" },
      { name: "eslint", version: "^9.16.0", kind: "devDependency" },
      { name: "prettier", version: "3.4.2", kind: "devDependency" },
      { name: "turbo", version: "^2.3.0", kind: "devDependency" },
    ],
  },
  matches: [],
};
