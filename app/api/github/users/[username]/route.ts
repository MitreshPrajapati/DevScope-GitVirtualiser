import { NextResponse } from "next/server";
import {
  normalizeGitHubUserDashboard,
  type GitHubPublicEventApiResponse,
  type GitHubRepoApiResponse,
  type GitHubUserApiResponse,
} from "@/lib/github-user";

const GITHUB_API_BASE = "https://api.github.com";
const GITHUB_USERNAME_REGEX = /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i;

function createGitHubHeaders(): HeadersInit {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  return headers;
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ username: string }> }
) {
  const { username } = await params;
  const trimmedUsername = username.trim();

  if (!GITHUB_USERNAME_REGEX.test(trimmedUsername)) {
    return NextResponse.json(
      { error: "Please enter a valid GitHub username." },
      { status: 400 }
    );
  }

  const encodedUsername = encodeURIComponent(trimmedUsername);
  const headers = createGitHubHeaders();

  try {
    const [userRes, reposRes, eventsRes] = await Promise.all([
      fetch(`${GITHUB_API_BASE}/users/${encodedUsername}`, {
        headers,
        next: { revalidate: 300 },
      }),
      fetch(
        `${GITHUB_API_BASE}/users/${encodedUsername}/repos?per_page=100&sort=updated`,
        {
          headers,
          next: { revalidate: 300 },
        }
      ),
      fetch(
        `${GITHUB_API_BASE}/users/${encodedUsername}/events/public?per_page=100`,
        {
          headers,
          next: { revalidate: 180 },
        }
      ),
    ]);

    if (userRes.status === 404) {
      return NextResponse.json(
        { error: `GitHub user "${trimmedUsername}" was not found.` },
        { status: 404 }
      );
    }

    if (userRes.status === 403 || userRes.status === 429) {
      return NextResponse.json(
        {
          error:
            "GitHub API rate limit reached. Try again later or configure GITHUB_TOKEN.",
        },
        { status: 429 }
      );
    }

    if (!userRes.ok) {
      return NextResponse.json(
        { error: "Unable to load GitHub user profile right now." },
        { status: userRes.status }
      );
    }

    const user = (await userRes.json()) as GitHubUserApiResponse;
    const repos = reposRes.ok
      ? ((await reposRes.json()) as GitHubRepoApiResponse[])
      : [];
    const events = eventsRes.ok
      ? ((await eventsRes.json()) as GitHubPublicEventApiResponse[])
      : [];

    const data = normalizeGitHubUserDashboard(user, repos, events);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Network error while contacting GitHub API." },
      { status: 502 }
    );
  }
}
