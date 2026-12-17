"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  LuCircleDot,
  LuExternalLink,
  LuGitMerge,
  LuGitPullRequest,
} from "react-icons/lu";
import type { RepoPullRequest } from "@/lib/github-repo";

interface RepoPullRequestsCardProps {
  pullRequests: RepoPullRequest[];
}

type PrStatusFilter = "all" | "open" | "merged" | "closed";

function formatShortDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

const STATUS_BADGES: Record<
  RepoPullRequest["status"],
  { label: string; classes: string }
> = {
  open: {
    label: "Open",
    classes: "border-success/40 bg-success/10 text-success",
  },
  merged: {
    label: "Merged",
    classes: "border-primary/40 bg-primary/10 text-primary",
  },
  closed: {
    label: "Closed",
    classes: "border-error/40 bg-error/10 text-error",
  },
};

export default function RepoPullRequestsCard({
  pullRequests,
}: RepoPullRequestsCardProps) {
  const [statusFilter, setStatusFilter] = useState<PrStatusFilter>("all");

  const counts = useMemo(() => {
    return {
      all: pullRequests.length,
      open: pullRequests.filter((pr) => pr.status === "open").length,
      merged: pullRequests.filter((pr) => pr.status === "merged").length,
      closed: pullRequests.filter((pr) => pr.status === "closed").length,
    };
  }, [pullRequests]);

  const filteredPrs = useMemo(() => {
    if (statusFilter === "all") return pullRequests;
    return pullRequests.filter((pr) => pr.status === statusFilter);
  }, [pullRequests, statusFilter]);

  return (
    <section
      aria-labelledby="repo-prs-heading"
      className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="repo-prs-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuGitPullRequest
              aria-hidden="true"
              className="h-5 w-5 text-success"
            />
            <span>Pull Requests</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Recent pull requests and merge status
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["all", "open", "merged", "closed"] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium capitalize transition ${
                statusFilter === status
                  ? "border-electric bg-electric/15 text-foreground"
                  : "border-border bg-card text-muted-foreground hover:text-foreground"
              }`}
            >
              {status} ({counts[status]})
            </button>
          ))}
        </div>
      </div>

      {filteredPrs.length === 0 ? (
        <div className="mt-6 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          No pull requests found for the selected filter.
        </div>
      ) : (
        <ul className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1">
          {filteredPrs.map((pr) => {
            const badge = STATUS_BADGES[pr.status];
            return (
              <li
                key={pr.id}
                className="rounded-lg border border-border bg-card p-3.5 transition hover:border-electric/60"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-2.5">
                    {pr.status === "merged" ? (
                      <LuGitMerge
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-primary"
                      />
                    ) : pr.status === "open" ? (
                      <LuGitPullRequest
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-success"
                      />
                    ) : (
                      <LuCircleDot
                        aria-hidden="true"
                        className="mt-0.5 h-4 w-4 shrink-0 text-error"
                      />
                    )}

                    <div className="min-w-0">
                      <a
                        href={pr.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-electric"
                      >
                        <span className="line-clamp-1">{pr.title}</span>
                        <LuExternalLink
                          aria-hidden="true"
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                        />
                      </a>

                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">#{pr.number}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1.5">
                          {pr.authorAvatar && (
                            <Image
                              src={pr.authorAvatar}
                              alt={`${pr.authorLogin} avatar`}
                              width={16}
                              height={16}
                              className="h-4 w-4 rounded-full"
                            />
                          )}
                          <span>@{pr.authorLogin}</span>
                        </span>
                        <span>·</span>
                        <span>{formatShortDate(pr.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {pr.draft && (
                      <span className="rounded border border-border bg-surface px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">
                        Draft
                      </span>
                    )}
                    <span
                      className={`rounded border px-2 py-0.5 text-[11px] font-semibold ${badge.classes}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
