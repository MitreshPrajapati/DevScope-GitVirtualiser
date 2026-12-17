"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, type SubmitEvent } from "react";
import { LuCircleAlert, LuRefreshCw, LuSearch, LuStar } from "react-icons/lu";
import RepoContributorsCard from "@/components/repositories/RepoContributorsCard";
import RepoDependenciesCard from "@/components/repositories/RepoDependenciesCard";
import RepoFolderTreeCard from "@/components/repositories/RepoFolderTreeCard";
import RepoOverviewCard from "@/components/repositories/RepoOverviewCard";
import RepoPullRequestsCard from "@/components/repositories/RepoPullRequestsCard";
import LanguagesCard from "@/components/users/LanguagesCard";
import { formatBytes } from "@/lib/github-shared";
import {
  SAMPLE_REPO_DASHBOARD,
  type RepositoryDashboardData,
} from "@/lib/github-repo";

const SUGGESTED_REPOS = [
  "vercel/next.js",
  "facebook/react",
  "tailwindlabs/tailwindcss",
  "pmndrs/zustand",
] as const;

type DashboardSectionFilter = "all" | "overview" | "code" | "activity";

const SECTION_FILTERS: ReadonlyArray<{
  id: DashboardSectionFilter;
  label: string;
}> = [
  { id: "all", label: "All Sections" },
  { id: "overview", label: "Overview & Languages" },
  { id: "code", label: "Folder Tree & Dependencies" },
  { id: "activity", label: "PRs & Contributors" },
];

export function RepositoryDashboardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <div className="h-28 animate-pulse rounded-xl border border-border bg-surface" />
      <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
        <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
      </div>
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
        <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
      </div>
    </div>
  );
}

export default function RepositoryDashboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const searchedQuery = (searchParams.get("q") ?? "").trim();

  const [data, setData] = useState<RepositoryDashboardData>(
    SAMPLE_REPO_DASHBOARD
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [sectionFilter, setSectionFilter] =
    useState<DashboardSectionFilter>("all");

  useEffect(() => {
    if (!searchedQuery) return;

    const controller = new AbortController();

    async function loadRepository() {
      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch(
          `/api/github/repositories?q=${encodeURIComponent(searchedQuery)}`,
          { signal: controller.signal }
        );
        const payload = (await response.json()) as
          | RepositoryDashboardData
          | { error?: string };

        if (!response.ok) {
          const message =
            "error" in payload && payload.error
              ? payload.error
              : "Failed to fetch repository details.";
          setError(message);
          return;
        }

        setData(payload as RepositoryDashboardData);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          "Unable to load repository data. Check your network and try again."
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadRepository();

    return () => {
      controller.abort();
    };
  }, [searchedQuery, reloadNonce]);

  const activeData = searchedQuery ? data : SAMPLE_REPO_DASHBOARD;
  const activeError = searchedQuery ? error : null;
  const activeLoading = searchedQuery ? isLoading : false;

  function navigateToRepo(queryValue: string) {
    const trimmed = queryValue.trim();
    router.push(
      trimmed ? `/repositories?q=${encodeURIComponent(trimmed)}` : "/repositories"
    );
  }

  function handleFormSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const repoInput = String(formData.get("repo") ?? "");
    navigateToRepo(repoInput);
  }

  const showOverview = sectionFilter === "all" || sectionFilter === "overview";
  const showCode = sectionFilter === "all" || sectionFilter === "code";
  const showActivity = sectionFilter === "all" || sectionFilter === "activity";

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      {/* Top Repository Search & Quick Suggestions Bar */}
      <section className="rounded-xl border border-border bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-xl font-semibold text-foreground sm:text-2xl">
                Repository Intelligence
              </h1>
              {activeData.isSample && !searchedQuery && (
                <span className="rounded-md border border-info/30 bg-info/10 px-2.5 py-0.5 text-xs font-medium text-info">
                  Sample Preview
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-muted-foreground">
              Search by <span className="font-mono text-foreground">owner/repo</span> or
              keyword to explore folder structure, dependencies, languages, PRs,
              and contributors.
            </p>
          </div>

          <form
            key={searchedQuery}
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
                name="repo"
                defaultValue={searchedQuery}
                placeholder="e.g. vercel/next.js or tailwind"
                aria-label="Repository name or keyword"
                className="w-full bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-base"
              />
            </div>
            <button
              type="submit"
              className="shrink-0 cursor-pointer rounded-lg bg-electric px-4 py-2 text-sm font-medium text-white transition hover:bg-electric/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            >
              Analyze
            </button>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/80 pt-3 text-xs sm:text-sm">
          <span className="text-muted-foreground">Try:</span>
          {SUGGESTED_REPOS.map((slug) => {
            const isActive =
              activeData.about.fullName.toLowerCase() === slug.toLowerCase() &&
              Boolean(searchedQuery);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => navigateToRepo(slug)}
                className={`cursor-pointer rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition sm:text-sm ${
                  isActive
                    ? "border-primary bg-primary/15 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:border-electric/60 hover:text-foreground"
                }`}
              >
                {slug}
              </button>
            );
          })}
        </div>

        {/* Keyword Search Matches Picker */}
        {!activeLoading && !activeError && activeData.matches.length > 1 && (
          <div className="mt-3 border-t border-border/80 pt-3">
            <p className="mb-2 text-xs font-medium text-muted-foreground">
              Top search matches (click to switch):
            </p>
            <div className="flex flex-wrap gap-2">
              {activeData.matches.map((match) => {
                const isSelected =
                  match.fullName.toLowerCase() ===
                  activeData.about.fullName.toLowerCase();
                return (
                  <button
                    key={match.fullName}
                    type="button"
                    onClick={() => navigateToRepo(match.fullName)}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                      isSelected
                        ? "border-electric bg-electric/15 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:border-electric/60 hover:text-foreground"
                    }`}
                  >
                    <span className="font-mono">{match.fullName}</span>
                    <span className="inline-flex items-center gap-1 text-warning">
                      <LuStar aria-hidden="true" className="h-3 w-3" />
                      {new Intl.NumberFormat("en-US", {
                        notation: "compact",
                      }).format(match.stars)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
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
              onClick={() => navigateToRepo("")}
              className="cursor-pointer rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:text-foreground"
            >
              Show Preview
            </button>
          </div>
        </div>
      )}

      {/* Main Repository Intelligence Dashboard */}
      {activeLoading ? (
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-xl border border-border bg-surface" />
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
            <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
          </div>
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
            <div className="h-96 animate-pulse rounded-xl border border-border bg-surface lg:col-span-6" />
          </div>
        </div>
      ) : (
        !activeError && (
          <div className="space-y-6">
            {/* Interactive Section View Switcher */}
            <div
              role="group"
              aria-label="Repository section filter"
              className="flex flex-wrap items-center gap-2"
            >
              {SECTION_FILTERS.map((filter) => {
                const isSelected = sectionFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setSectionFilter(filter.id)}
                    aria-pressed={isSelected}
                    className={`cursor-pointer rounded-lg border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                      isSelected
                        ? "border-primary bg-primary/15 text-foreground"
                        : "border-border bg-surface text-muted-foreground hover:border-electric/60 hover:text-foreground"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>

            {/* About Repository, Creator, Timestamps & Stats */}
            <RepoOverviewCard about={activeData.about} />

            {/* Overview & Languages (shown in All or Overview) */}
            {showOverview && (
              <div className="grid gap-6 lg:grid-cols-12">
                <div
                  className={
                    sectionFilter === "all" ? "lg:col-span-6" : "lg:col-span-12"
                  }
                >
                  <LanguagesCard
                    key={`lang-${activeData.about.fullName}`}
                    languages={activeData.languages}
                    subtitle="Byte breakdown across repository source files"
                    emptyMessage="No language breakdown available for this repository."
                    formatCount={formatBytes}
                  />
                </div>
                {sectionFilter === "all" && (
                  <div className="lg:col-span-6">
                    <RepoDependenciesCard
                      key={`deps-${activeData.about.fullName}`}
                      dependencies={activeData.dependencies}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Folder Tree & Pull Requests / Dependencies */}
            {(showCode || showActivity) && (
              <div className="grid gap-6 lg:grid-cols-12">
                {showCode && (
                  <div
                    className={
                      showActivity || sectionFilter === "code"
                        ? "lg:col-span-6"
                        : "lg:col-span-12"
                    }
                  >
                    <RepoFolderTreeCard
                      key={`tree-${activeData.about.fullName}`}
                      entries={activeData.tree}
                      truncated={activeData.treeTruncated}
                      repoUrl={activeData.about.htmlUrl}
                      defaultBranch={activeData.about.defaultBranch}
                    />
                  </div>
                )}

                {sectionFilter === "code" && (
                  <div className="lg:col-span-6">
                    <RepoDependenciesCard
                      key={`deps-only-${activeData.about.fullName}`}
                      dependencies={activeData.dependencies}
                    />
                  </div>
                )}

                {showActivity && (
                  <div
                    className={showCode ? "lg:col-span-6" : "lg:col-span-12"}
                  >
                    <RepoPullRequestsCard
                      key={`prs-${activeData.about.fullName}`}
                      pullRequests={activeData.pullRequests}
                    />
                  </div>
                )}
              </div>
            )}

            {/* Top Contributors */}
            {showActivity && (
              <RepoContributorsCard
                key={`contrib-${activeData.about.fullName}`}
                contributors={activeData.contributors}
              />
            )}
          </div>
        )
      )}
    </div>
  );
}
