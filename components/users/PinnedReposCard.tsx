"use client";

import {
  LuExternalLink,
  LuFolderGit2,
  LuGitFork,
  LuStar,
} from "react-icons/lu";
import type { PinnedRepoItem } from "@/lib/github-user";

interface PinnedReposCardProps {
  repos: PinnedRepoItem[];
}

function formatCompact(value: number): string {
  return new Intl.NumberFormat("en-US", { notation: "compact" }).format(value);
}

export default function PinnedReposCard({ repos }: PinnedReposCardProps) {
  return (
    <section
      aria-labelledby="pinned-repos-heading"
      className="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="pinned-repos-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuFolderGit2 aria-hidden="true" className="h-5 w-5 text-electric" />
            <span>Top Pinned Repositories</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Most-starred public repositories with direct GitHub links
          </p>
        </div>

        <span className="rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground">
          Showing {repos.length} {repos.length === 1 ? "repo" : "repos"}
        </span>
      </div>

      {repos.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          No public repositories found for this user.
        </div>
      ) : (
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {repos.map((repo) => (
            <article
              key={repo.id}
              className="flex flex-col justify-between rounded-lg border border-border bg-card p-4 transition hover:border-electric/70"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <a
                    href={repo.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-w-0 items-center gap-1.5 text-base font-semibold text-foreground hover:text-electric"
                  >
                    <span className="truncate">{repo.name}</span>
                    <LuExternalLink
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-muted-foreground"
                    />
                  </a>
                </div>

                <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                  {repo.description ?? "No repository description provided."}
                </p>
              </div>

              <div className="mt-4 space-y-3 border-t border-border/80 pt-3">
                <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-muted-foreground sm:text-sm">
                  {repo.language && (
                    <span className="inline-flex items-center gap-1.5 text-foreground">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full bg-primary"
                      />
                      <span>{repo.language}</span>
                    </span>
                  )}

                  <span className="inline-flex items-center gap-1">
                    <LuStar
                      aria-hidden="true"
                      className="h-4 w-4 text-warning"
                    />
                    <span>{formatCompact(repo.stars)}</span>
                  </span>

                  <span className="inline-flex items-center gap-1">
                    <LuGitFork
                      aria-hidden="true"
                      className="h-4 w-4 text-info"
                    />
                    <span>{formatCompact(repo.forks)}</span>
                  </span>
                </div>

                <a
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-between gap-2 rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-electric transition hover:border-electric hover:bg-app-bg"
                >
                  <span className="truncate">{repo.url}</span>
                  <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
