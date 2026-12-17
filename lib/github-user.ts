export interface UserProfile {
  name: string | null;
  login: string;
  avatarUrl: string;
  profileUrl: string;
  followers: number;
  following: number;
  repositoriesCount: number;
  forkedCount: number;
  forkedReposCount: number;
  createdAt: string;
  company: string | null;
  websiteUrl: string | null;
  bio: string | null;
  twitterUsername: string | null;
}

export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export interface PinnedRepoItem {
  id: number;
  name: string;
  fullName: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  forks: number;
  updatedAt: string;
}

export interface CommitPoint {
  date: string;
  label: string;
  commits: number;
}

export interface UserDashboardData {
  profile: UserProfile;
  languages: LanguageStat[];
  pinnedRepos: PinnedRepoItem[];
  commitActivity: CommitPoint[];
  totalRecentCommits: number;
  isSample?: boolean;
}

export interface GitHubUserApiResponse {
  name: string | null;
  login: string;
  avatar_url: string;
  html_url: string;
  followers: number;
  following: number;
  public_repos: number;
  created_at: string;
  company: string | null;
  blog: string | null;
  bio: string | null;
  twitter_username: string | null;
}

export interface GitHubRepoApiResponse {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  fork: boolean;
  updated_at: string;
}

export interface GitHubPublicEventApiResponse {
  type: string;
  created_at: string;
  payload?: {
    size?: number;
    commits?: Array<{ sha: string }>;
  };
}

const LANGUAGE_PALETTE = [
  "#8B5CF6", // Primary Purple
  "#3B82F6", // Electric Blue
  "#06B6D4", // Info Cyan
  "#22C55E", // Success Green
  "#F59E0B", // Warning Amber
  "#EF4444", // Error Red
  "#EC4899",
  "#14B8A6",
];

const KNOWN_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3B82F6",
  JavaScript: "#F59E0B",
  Python: "#22C55E",
  Rust: "#EF4444",
  Go: "#06B6D4",
  C: "#8B5CF6",
  "C++": "#EC4899",
  Java: "#F97316",
  Shell: "#14B8A6",
};

export function normalizeWebsiteUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function buildLanguageStats(
  repos: GitHubRepoApiResponse[]
): LanguageStat[] {
  const sourceRepos = repos.some((repo) => !repo.fork)
    ? repos.filter((repo) => !repo.fork)
    : repos;

  const counts = new Map<string, number>();
  for (const repo of sourceRepos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);
  if (total === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 7)
    .map(([name, count], index) => ({
      name,
      count,
      percentage: Number(((count / total) * 100).toFixed(1)),
      color:
        KNOWN_LANGUAGE_COLORS[name] ??
        LANGUAGE_PALETTE[index % LANGUAGE_PALETTE.length],
    }));
}

export function buildPinnedRepos(
  repos: GitHubRepoApiResponse[]
): PinnedRepoItem[] {
  const ownRepos = repos.filter((repo) => !repo.fork);
  const candidates = ownRepos.length > 0 ? ownRepos : repos;

  return [...candidates]
    .sort((a, b) => {
      if (b.stargazers_count !== a.stargazers_count) {
        return b.stargazers_count - a.stargazers_count;
      }
      return b.forks_count - a.forks_count;
    })
    .slice(0, 6)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name,
      description: repo.description,
      url: repo.html_url,
      language: repo.language,
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      updatedAt: repo.updated_at,
    }));
}

export function buildCommitSeries(
  events: GitHubPublicEventApiResponse[],
  days = 14
): { commitActivity: CommitPoint[]; totalRecentCommits: number } {
  const countsByDate = new Map<string, number>();

  for (const event of events) {
    if (event.type !== "PushEvent") continue;
    const dateKey = event.created_at.slice(0, 10);
    const commitCount =
      typeof event.payload?.size === "number"
        ? event.payload.size
        : event.payload?.commits?.length ?? 1;
    countsByDate.set(dateKey, (countsByDate.get(dateKey) ?? 0) + commitCount);
  }

  const today = new Date();
  const series: CommitPoint[] = [];
  let totalRecentCommits = 0;

  for (let offset = days - 1; offset >= 0; offset--) {
    const day = new Date(today);
    day.setUTCDate(today.getUTCDate() - offset);
    const dateKey = day.toISOString().slice(0, 10);
    const commits = countsByDate.get(dateKey) ?? 0;
    totalRecentCommits += commits;

    series.push({
      date: dateKey,
      label: day.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      }),
      commits,
    });
  }

  return { commitActivity: series, totalRecentCommits };
}

export function normalizeGitHubUserDashboard(
  user: GitHubUserApiResponse,
  repos: GitHubRepoApiResponse[],
  events: GitHubPublicEventApiResponse[]
): UserDashboardData {
  const forkedCount = repos.reduce((sum, repo) => sum + repo.forks_count, 0);
  const forkedReposCount = repos.filter((repo) => repo.fork).length;
  const { commitActivity, totalRecentCommits } = buildCommitSeries(events, 14);

  return {
    profile: {
      name: user.name,
      login: user.login,
      avatarUrl: user.avatar_url,
      profileUrl: user.html_url,
      followers: user.followers,
      following: user.following,
      repositoriesCount: user.public_repos,
      forkedCount,
      forkedReposCount,
      createdAt: user.created_at,
      company: user.company,
      websiteUrl: normalizeWebsiteUrl(user.blog),
      bio: user.bio,
      twitterUsername: user.twitter_username,
    },
    languages: buildLanguageStats(repos),
    pinnedRepos: buildPinnedRepos(repos),
    commitActivity,
    totalRecentCommits,
  };
}

export const SAMPLE_USER_DASHBOARD: UserDashboardData = {
  isSample: true,
  profile: {
    name: "The Octocat",
    login: "octocat",
    avatarUrl: "https://avatars.githubusercontent.com/u/583231?v=4",
    profileUrl: "https://github.com/octocat",
    followers: 15420,
    following: 9,
    repositoriesCount: 8,
    forkedCount: 18420,
    forkedReposCount: 2,
    createdAt: "2011-01-25T18:44:36Z",
    company: "@github",
    websiteUrl: "https://github.blog",
    bio: "Developer relations & open-source explorer building collaborative tools for software teams.",
    twitterUsername: "github",
  },
  languages: [
    { name: "TypeScript", count: 5, percentage: 41.7, color: "#3B82F6" },
    { name: "JavaScript", count: 3, percentage: 25.0, color: "#F59E0B" },
    { name: "Python", count: 2, percentage: 16.7, color: "#22C55E" },
    { name: "Go", count: 1, percentage: 8.3, color: "#06B6D4" },
    { name: "Rust", count: 1, percentage: 8.3, color: "#EF4444" },
  ],
  pinnedRepos: [
    {
      id: 1,
      name: "Spoon-Knife",
      fullName: "octocat/Spoon-Knife",
      description: "This repo is for demonstration purposes only.",
      url: "https://github.com/octocat/Spoon-Knife",
      language: "HTML",
      stars: 12540,
      forks: 145120,
      updatedAt: "2026-11-18T10:20:00Z",
    },
    {
      id: 2,
      name: "Hello-World",
      fullName: "octocat/Hello-World",
      description: "My first repository on GitHub!",
      url: "https://github.com/octocat/Hello-World",
      language: "TypeScript",
      stars: 2680,
      forks: 2210,
      updatedAt: "2026-11-10T08:15:00Z",
    },
    {
      id: 3,
      name: "git-consortium",
      fullName: "octocat/git-consortium",
      description: "Collaborative workflow experiments and release automation.",
      url: "https://github.com/octocat/git-consortium",
      language: "Python",
      stars: 520,
      forks: 164,
      updatedAt: "2026-10-29T14:40:00Z",
    },
    {
      id: 4,
      name: "hello-worId",
      fullName: "octocat/hello-worId",
      description: "Starter template for testing repository insights and metrics.",
      url: "https://github.com/octocat/hello-worId",
      language: "Go",
      stars: 340,
      forks: 98,
      updatedAt: "2026-10-04T19:05:00Z",
    },
  ],
  commitActivity: [
    { date: "2026-12-04", label: "Dec 4", commits: 4 },
    { date: "2026-12-05", label: "Dec 5", commits: 7 },
    { date: "2026-12-06", label: "Dec 6", commits: 3 },
    { date: "2026-12-07", label: "Dec 7", commits: 9 },
    { date: "2026-12-08", label: "Dec 8", commits: 5 },
    { date: "2026-12-09", label: "Dec 9", commits: 11 },
    { date: "2026-12-10", label: "Dec 10", commits: 6 },
    { date: "2026-12-11", label: "Dec 11", commits: 8 },
    { date: "2026-12-12", label: "Dec 12", commits: 2 },
    { date: "2026-12-13", label: "Dec 13", commits: 10 },
    { date: "2026-12-14", label: "Dec 14", commits: 14 },
    { date: "2026-12-15", label: "Dec 15", commits: 7 },
    { date: "2026-12-16", label: "Dec 16", commits: 12 },
    { date: "2026-12-17", label: "Dec 17", commits: 6 },
  ],
  totalRecentCommits: 104,
};
