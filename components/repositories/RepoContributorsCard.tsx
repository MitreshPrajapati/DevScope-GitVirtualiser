"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  LuChartBar,
  LuExternalLink,
  LuUsers,
} from "react-icons/lu";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { RepoContributor } from "@/lib/github-repo";

interface RepoContributorsCardProps {
  contributors: RepoContributor[];
}

type ContributorView = "grid" | "chart";

export default function RepoContributorsCard({
  contributors,
}: RepoContributorsCardProps) {
  const [viewMode, setViewMode] = useState<ContributorView>("grid");
  const maxContributions = contributors[0]?.contributions || 1;

  return (
    <section
      aria-labelledby="repo-contributors-heading"
      className="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="repo-contributors-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuUsers aria-hidden="true" className="h-5 w-5 text-info" />
            <span>Top Contributors</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Most active contributors by commit count
          </p>
        </div>

        <div
          role="group"
          aria-label="Contributors view mode"
          className="inline-flex rounded-lg border border-border bg-app-bg p-1"
        >
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-pressed={viewMode === "grid"}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              viewMode === "grid"
                ? "bg-card text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LuUsers aria-hidden="true" className="h-4 w-4" />
            <span>Cards</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("chart")}
            aria-pressed={viewMode === "chart"}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              viewMode === "chart"
                ? "bg-card text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LuChartBar aria-hidden="true" className="h-4 w-4" />
            <span>Chart</span>
          </button>
        </div>
      </div>

      {contributors.length === 0 ? (
        <div className="mt-5 rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          Contributor statistics are unavailable for this repository.
        </div>
      ) : viewMode === "grid" ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {contributors.map((contributor) => {
            const sharePercent = Math.max(
              Math.round((contributor.contributions / maxContributions) * 100),
              4
            );
            return (
              <div
                key={contributor.id}
                className="flex flex-col justify-between gap-3 rounded-lg border border-border bg-card p-3.5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    {contributor.avatarUrl ? (
                      <Image
                        src={contributor.avatarUrl}
                        alt={`${contributor.login} avatar`}
                        width={40}
                        height={40}
                        className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                      />
                    ) : (
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-xs font-semibold text-muted-foreground">
                        {contributor.login.slice(0, 2).toUpperCase()}
                      </span>
                    )}

                    <div className="min-w-0">
                      <Link
                        href={`/users?q=${encodeURIComponent(contributor.login)}`}
                        className="block truncate text-sm font-semibold text-foreground hover:text-electric"
                      >
                        @{contributor.login}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        {new Intl.NumberFormat("en-US").format(
                          contributor.contributions
                        )}{" "}
                        commits
                      </p>
                    </div>
                  </div>

                  {contributor.profileUrl && (
                    <a
                      href={contributor.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Open ${contributor.login} on GitHub`}
                      className="rounded-md border border-border bg-surface p-1.5 text-muted-foreground transition hover:border-electric hover:text-electric"
                    >
                      <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>

                <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface">
                  <div
                    className="h-full rounded-full bg-info"
                    style={{ width: `${sharePercent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-5 h-72 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%" minWidth={0}>
            <BarChart
              data={contributors}
              margin={{ top: 10, right: 12, left: -12, bottom: 8 }}
            >
              <CartesianGrid
                stroke="#334155"
                strokeDasharray="3 3"
                vertical={false}
              />
              <XAxis
                dataKey="login"
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#94A3B8"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip
                formatter={(value) => [`${value} commits`, "Contributions"]}
                contentStyle={{
                  backgroundColor: "#1E293B",
                  borderColor: "#334155",
                  borderRadius: "8px",
                  color: "#F8FAFC",
                  fontSize: "13px",
                }}
                itemStyle={{ color: "#F8FAFC" }}
                labelStyle={{ color: "#94A3B8", marginBottom: "4px" }}
              />
              <Bar
                dataKey="contributions"
                fill="#06B6D4"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
