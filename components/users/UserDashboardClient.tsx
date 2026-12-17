"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { LuCircleAlert, LuRefreshCw, LuSearch } from "react-icons/lu";
import CommitsGraphCard from "@/components/users/CommitsGraphCard";
import LanguagesCard from "@/components/users/LanguagesCard";
import PinnedReposCard from "@/components/users/PinnedReposCard";
import UserProfileCard from "@/components/users/UserProfileCard";
import {
  SAMPLE_USER_DASHBOARD,
  type UserDashboardData,
} from "@/lib/github-user";

const SUGGESTED_USERS = ["torvalds", "gaearon", "vercel", "shadcn"] as const;

export function UserDashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-24 animate-pulse rounded-xl border border-border bg-surface" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-5" />
        <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-7" />
      </div>
      <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
      <div className="h-80 animate-pulse rounded-xl border border-border bg-surface" />
    </div>
  );
}

export default function UserDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchedUsername =
    (searchParams.get("q") ?? searchParams.get("username") ?? "").trim();

  const [data, setData] = useState<UserDashboardData>(SAMPLE_USER_DASHBOARD);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    if (!searchedUsername) return;

    const controller = new AbortController();

    async function loadUserProfile() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/github/users/${encodeURIComponent(searchedUsername)}`,
          { signal: controller.signal }
        );
        const payload = (await response.json()) as
          | UserDashboardData
          | { error?: string };

        if (!response.ok) {
          const message =
            "error" in payload && payload.error
              ? payload.error
              : "Failed to fetch GitHub user details.";
          setError(message);
          return;
        }

        setData(payload as UserDashboardData);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError("Unable to load user data. Check your network and try again.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadUserProfile();

    return () => {
      controller.abort();
    };
  }, [searchedUsername, reloadNonce]);

  const activeData = searchedUsername ? data : SAMPLE_USER_DASHBOARD;
  const activeError = searchedUsername ? error : null;
  const activeLoading = searchedUsername ? isLoading : false;

  function navigateToUser(username: string) {
    const trimmed = username.trim();
    router.push(trimmed ? `/users?q=${encodeURIComponent(trimmed)}` : "/users");
  }

  function handleFormSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const username = String(formData.get("username") ?? "");
    navigateToUser(username);
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top User Search & Quick Suggestions Bar */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                User Intelligence
              </h1>
              {activeData.isSample && !searchedUsername && (
                <span className="rounded-md border border-info/30 bg-info/10 px-2.5 py-0.5 text-xs font-medium text-info">
                  Sample Preview
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Search any GitHub username to inspect profile stats, language
              breakdown, top repositories, and commit activity.
            </p>
          </div>

          <form
            key={searchedUsername}
            onSubmit={handleFormSubmit}
            className="flex w-full items-center gap-2 lg:max-w-md"
          >
            <div className="flex flex-1 items-center rounded-lg border border-border bg-card px-3 focus-within:border-electric focus-within:ring-1 focus-within:ring-electric">
              <LuSearch
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-muted-foreground"
              />
              <input
                type="text"
                name="username"
                defaultValue={searchedUsername}
                placeholder="Enter GitHub username (e.g. torvalds)"
                aria-label="GitHub username"
                className="w-full bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-base"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white transition hover:bg-electric/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            >
              Inspect
            </button>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/80 pt-3 text-xs sm:text-sm">
          <span className="text-muted-foreground">Try:</span>
          {SUGGESTED_USERS.map((handle) => {
            const isActive =
              searchedUsername.toLowerCase() === handle.toLowerCase();
            return (
              <button
                key={handle}
                type="button"
                onClick={() => navigateToUser(handle)}
                className={`cursor-pointer rounded-md border px-2.5 py-1 font-medium transition ${
                  isActive
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-electric/60 hover:text-foreground"
                }`}
              >
                @{handle}
              </button>
            );
          })}
        </div>
      </section>

      {/* Error State */}
      {activeError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-error/40 bg-error/10 p-4 text-sm text-foreground"
        >
          <div className="flex items-center gap-2.5">
            <LuCircleAlert
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-error"
            />
            <span>{activeError}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setReloadNonce((n) => n + 1)}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition hover:border-electric"
            >
              <LuRefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Retry</span>
            </button>
            <button
              type="button"
              onClick={() => navigateToUser("")}
              className="cursor-pointer rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              Show Preview
            </button>
          </div>
        </div>
      )}

      {/* Main 4-Card User Dashboard */}
      {activeLoading ? (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-5" />
            <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-7" />
          </div>
          <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="h-80 animate-pulse rounded-xl border border-border bg-surface" />
        </div>
      ) : (
        !activeError && (
          <div className="space-y-6">
            {/* Row 1: Card-A (Profile) + Card-B (Languages) */}
            <div className="grid gap-6 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <UserProfileCard profile={activeData.profile} />
              </div>
              <div className="lg:col-span-7">
                <LanguagesCard languages={activeData.languages} />
              </div>
            </div>

            {/* Row 2: Card-C (Top Pinned Repos) */}
            <PinnedReposCard repos={activeData.pinnedRepos} />

            {/* Row 3: Card-D (Commits Graph) */}
            <CommitsGraphCard
              commitActivity={activeData.commitActivity}
              totalRecentCommits={activeData.totalRecentCommits}
            />
          </div>
        )
      )}
    </div>
  );
}
