"use client";

import { LuGitCommitHorizontal } from "react-icons/lu";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { CommitPoint } from "@/lib/github-user";

interface CommitsGraphCardProps {
  commitActivity: CommitPoint[];
  totalRecentCommits: number;
}

export default function CommitsGraphCard({
  commitActivity,
  totalRecentCommits,
}: CommitsGraphCardProps) {
  return (
    <section
      aria-labelledby="commits-graph-heading"
      className="rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="commits-graph-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuGitCommitHorizontal
              aria-hidden="true"
              className="h-5 w-5 text-success"
            />
            <span>Commits Graph</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Daily public push commits over the last 14 days
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-1.5 text-sm">
          <span className="text-muted-foreground">14-day total:</span>
          <span className="font-semibold text-success">
            {totalRecentCommits}{" "}
            {totalRecentCommits === 1 ? "commit" : "commits"}
          </span>
        </div>
      </div>

      {totalRecentCommits === 0 && (
        <p className="mt-3 rounded-lg border border-border bg-card/60 px-3.5 py-2 text-xs text-muted-foreground sm:text-sm">
          No recent public push events returned by GitHub&apos;s public events
          feed in the last 14 days.
        </p>
      )}

      <div className="mt-5 h-72 w-full min-w-0">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <AreaChart
            data={commitActivity}
            margin={{ top: 10, right: 12, left: -16, bottom: 0 }}
          >
            <CartesianGrid stroke="#334155" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#94A3B8"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              allowDecimals={false}
              stroke="#94A3B8"
              fontSize={12}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              formatter={(value) => [`${value} commits`, "Commits"]}
              labelFormatter={(label) => `Date: ${label}`}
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
            <Area
              type="monotone"
              dataKey="commits"
              stroke="#8B5CF6"
              strokeWidth={2.5}
              fill="#8B5CF6"
              fillOpacity={0.16}
              activeDot={{ r: 5, fill: "#8B5CF6", stroke: "#F8FAFC", strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
