"use client";

import { useState } from "react";
import { LuChartBar, LuChartPie, LuCode } from "react-icons/lu";
import {
  Legend,
  PolarAngleAxis,
  RadialBar,
  RadialBarChart,
  ResponsiveContainer,
  Sector,
  Tooltip,
} from "recharts";
import type { LanguageStat } from "@/lib/github-user";

interface LanguagesCardProps {
  languages: LanguageStat[];
  subtitle?: string;
  emptyMessage?: string;
  formatCount?: (count: number) => string;
}

type LanguageViewMode = "bars" | "chart";

function defaultFormatCount(count: number): string {
  return `${count} ${count === 1 ? "repo" : "repos"}`;
}

export default function LanguagesCard({
  languages,
  subtitle = "Distribution across public repositories",
  emptyMessage = "No language metadata available for this user's repositories.",
  formatCount = defaultFormatCount,
}: LanguagesCardProps) {
  const [viewMode, setViewMode] = useState<LanguageViewMode>("bars");
  const [focusedLanguage, setFocusedLanguage] = useState<string | null>(null);

  const chartData = languages.map((lang) => ({
    ...lang,
    fill: lang.color,
  }));

  function toggleFocusedLanguage(languageName: string) {
    setFocusedLanguage((prev) => (prev === languageName ? null : languageName));
  }

  return (
    <section
      aria-labelledby="languages-heading"
      className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      {/* Card Header & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="languages-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuCode aria-hidden="true" className="h-5 w-5 text-primary" />
            <span>Top Languages</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {subtitle}
          </p>
        </div>

        <div
          role="group"
          aria-label="Language visualization mode"
          className="inline-flex rounded-lg border border-border bg-app-bg p-1"
        >
          <button
            type="button"
            onClick={() => setViewMode("bars")}
            aria-pressed={viewMode === "bars"}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              viewMode === "bars"
                ? "bg-card text-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <LuChartBar aria-hidden="true" className="h-4 w-4" />
            <span>Progress</span>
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
            <LuChartPie aria-hidden="true" className="h-4 w-4" />
            <span>Pie Chart</span>
          </button>
        </div>
      </div>

      {/* Content */}
      {languages.length === 0 ? (
        <div className="mt-6 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : viewMode === "bars" ? (
        <div className="mt-5 space-y-4">
          {/* Combined Stacked Summary Bar */}
          <div
            aria-hidden="true"
            className="flex h-3 w-full overflow-hidden rounded-full bg-card"
          >
            {languages.map((lang) => (
              <div
                key={lang.name}
                style={{
                  width: `${lang.percentage}%`,
                  backgroundColor: lang.color,
                }}
                title={`${lang.name}: ${lang.percentage}%`}
              />
            ))}
          </div>

          {/* Individual Language Progress Bars */}
          <ul className="space-y-3.5">
            {languages.map((lang) => (
              <li key={lang.name} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: lang.color }}
                    />
                    <span>{lang.name}</span>
                  </span>
                  <span className="text-muted-foreground">
                    {formatCount(lang.count)} ·{" "}
                    <span className="font-semibold text-foreground">
                      {lang.percentage}%
                    </span>
                  </span>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-card">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.max(lang.percentage, 3)}%`,
                      backgroundColor: lang.color,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>Click a legend item or ring to focus a language</span>
            {focusedLanguage && (
              <button
                type="button"
                onClick={() => setFocusedLanguage(null)}
                className="cursor-pointer rounded border border-border bg-card px-2 py-0.5 text-xs font-medium text-foreground transition hover:border-electric"
              >
                Reset ({focusedLanguage})
              </button>
            )}
          </div>

          <div className="mt-2 h-80 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <RadialBarChart
                cx="50%"
                cy="46%"
                innerRadius="22%"
                outerRadius="92%"
                barSize={14}
                data={chartData}
                startAngle={90}
                endAngle={-270}
              >
                <PolarAngleAxis
                  type="number"
                  domain={[0, 100]}
                  angleAxisId={0}
                  tick={false}
                />
                <RadialBar
                  background={{ fill: "#1E293B" }}
                  dataKey="percentage"
                  cornerRadius={6}
                  shape={(barProps) => {
                    const entryName =
                      typeof barProps.payload?.name === "string"
                        ? barProps.payload.name
                        : "";
                    const isFocused =
                      focusedLanguage === null ||
                      focusedLanguage === entryName;

                    return (
                      <Sector
                        cx={barProps.cx}
                        cy={barProps.cy}
                        innerRadius={barProps.innerRadius}
                        outerRadius={barProps.outerRadius}
                        startAngle={barProps.startAngle}
                        endAngle={barProps.endAngle}
                        cornerRadius={barProps.cornerRadius}
                        forceCornerRadius={barProps.forceCornerRadius}
                        fill={barProps.fill}
                        fillOpacity={isFocused ? 1 : 0.2}
                        className="cursor-pointer transition-opacity duration-200"
                        onClick={() => {
                          if (entryName) toggleFocusedLanguage(entryName);
                        }}
                      />
                    );
                  }}
                />
                <Tooltip
                  formatter={(value, _name, item) => {
                    const count =
                      typeof item?.payload?.count === "number"
                        ? item.payload.count
                        : null;
                    return [
                      count !== null
                        ? `${value}% (${formatCount(count)})`
                        : `${value}%`,
                      item?.payload?.name ?? "Share",
                    ];
                  }}
                  contentStyle={{
                    backgroundColor: "#1E293B",
                    borderColor: "#334155",
                    borderRadius: "8px",
                    color: "#F8FAFC",
                    fontSize: "13px",
                  }}
                  itemStyle={{ color: "#F8FAFC" }}
                />
                <Legend
                  iconSize={10}
                  iconType="circle"
                  layout="horizontal"
                  verticalAlign="bottom"
                  align="center"
                  onClick={(entry) => {
                    if (entry.value) toggleFocusedLanguage(entry.value);
                  }}
                  wrapperStyle={{ cursor: "pointer", paddingTop: "8px" }}
                  formatter={(value) => {
                    const isDimmed =
                      focusedLanguage !== null && focusedLanguage !== value;
                    const item = chartData.find((lang) => lang.name === value);
                    return (
                      <span
                        style={{
                          color: isDimmed ? "#64748B" : "#F8FAFC",
                          opacity: isDimmed ? 0.55 : 1,
                          fontWeight: focusedLanguage === value ? 600 : 400,
                          fontSize: "13px",
                        }}
                      >
                        {value}
                        {item ? ` (${item.percentage}%)` : ""}
                      </span>
                    );
                  }}
                />
              </RadialBarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </section>
  );
}
