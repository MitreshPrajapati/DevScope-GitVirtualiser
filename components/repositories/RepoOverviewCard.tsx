"use client";

import Image from "next/image";
import Link from "next/link";
import {
  LuCalendar,
  LuCircleDot,
  LuClock,
  LuExternalLink,
  LuEye,
  LuFolderGit2,
  LuGitBranch,
  LuGitFork,
  LuGlobe,
  LuScale,
  LuStar,
} from "react-icons/lu";
import { formatBytes } from "@/lib/github-shared";
import type { RepoAbout } from "@/lib/github-repo";

interface RepoOverviewCardProps {
  about: RepoAbout;
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(value);
}

function formatDate(isoDate: string): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function RepoOverviewCard({ about }: RepoOverviewCardProps) {
  const statTiles = [
    {
      label: "Stars",
      value: formatNumber(about.stars),
      icon: LuStar,
      accentClass: "text-warning",
    },
    {
      label: "Forked",
      value: formatNumber(about.forks),
      icon: LuGitFork,
      accentClass: "text-info",
    },
    {
      label: "Watchers",
      value: formatNumber(about.watchers),
      icon: LuEye,
      accentClass: "text-electric",
    },
    {
      label: "Open Issues",
      value: formatNumber(about.openIssues),
      icon: LuCircleDot,
      accentClass: "text-success",
    },
  ];

  return (
    <section
      aria-labelledby="repo-about-heading"
      className="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        {/* About Repository */}
        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <LuFolderGit2
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-electric"
            />
            <h2
              id="repo-about-heading"
              className="truncate text-xl font-semibold text-foreground sm:text-2xl"
            >
              {about.fullName}
            </h2>

            {about.license && (
              <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                <LuScale aria-hidden="true" className="h-3.5 w-3.5" />
                <span>{about.license}</span>
              </span>
            )}

            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
              <LuGitBranch aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{about.defaultBranch}</span>
            </span>
          </div>

          <p className="max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {about.description ?? "No repository description provided."}
          </p>

          {about.topics.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {about.topics.slice(0, 8).map((topic) => (
                <span
                  key={topic}
                  className="rounded-md border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-foreground"
                >
                  #{topic}
                </span>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1 text-sm">
            <a
              href={about.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-electric transition hover:border-electric"
            >
              <span>View on GitHub</span>
              <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
            </a>

            {about.homepage && (
              <a
                href={about.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 font-medium text-foreground transition hover:border-primary"
              >
                <LuGlobe aria-hidden="true" className="h-3.5 w-3.5 text-info" />
                <span className="max-w-xs truncate">{about.homepage}</span>
                <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5 text-muted-foreground" />
              </a>
            )}
          </div>
        </div>

        {/* Creator & Timestamps Card */}
        <aside className="w-full shrink-0 rounded-lg border border-border bg-card p-4 lg:w-80">
          <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Creator & Timeline
          </p>

          <div className="mt-3 flex items-center gap-3">
            <Image
              src={about.creator.avatarUrl}
              alt={`${about.creator.login} avatar`}
              width={44}
              height={44}
              className="h-11 w-11 shrink-0 rounded-lg border border-border bg-surface object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Link
                  href={`/users?q=${encodeURIComponent(about.creator.login)}`}
                  className="truncate text-sm font-semibold text-foreground hover:text-electric"
                >
                  @{about.creator.login}
                </Link>
                <span className="rounded border border-border bg-surface px-1.5 py-0.5 text-[11px] text-muted-foreground">
                  {about.creator.type}
                </span>
              </div>
              <a
                href={about.creator.profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-0.5 inline-flex items-center gap-1 text-xs text-electric hover:underline"
              >
                <span>GitHub profile</span>
                <LuExternalLink aria-hidden="true" className="h-3 w-3" />
              </a>
            </div>
          </div>

          <dl className="mt-4 space-y-2 border-t border-border pt-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <LuCalendar aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Created</span>
              </dt>
              <dd className="font-medium text-foreground">
                {formatDate(about.createdAt)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-1.5 text-muted-foreground">
                <LuClock aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Last Push</span>
              </dt>
              <dd className="font-medium text-foreground">
                {formatDate(about.pushedAt)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-2">
              <dt className="text-muted-foreground">Repo Size</dt>
              <dd className="font-medium text-foreground">
                {formatBytes(about.sizeKb * 1024)}
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      {/* Repo Stats Row */}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {statTiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <div
              key={tile.label}
              className="rounded-lg border border-border bg-card p-3.5"
            >
              <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:text-sm">
                <Icon
                  aria-hidden="true"
                  className={`h-4 w-4 ${tile.accentClass}`}
                />
                <span>{tile.label}</span>
              </div>
              <p className="mt-1.5 text-xl font-semibold text-foreground sm:text-2xl">
                {tile.value}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
