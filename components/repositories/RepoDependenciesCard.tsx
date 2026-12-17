"use client";

import { useMemo, useState } from "react";
import { LuPackage, LuSearch } from "react-icons/lu";
import type {
  DependencyKind,
  RepoDependenciesSummary,
} from "@/lib/github-repo";

interface RepoDependenciesCardProps {
  dependencies: RepoDependenciesSummary;
}

type KindFilter = "all" | DependencyKind;

const KIND_LABELS: Record<DependencyKind, string> = {
  dependency: "Runtime",
  devDependency: "Dev",
  peerDependency: "Peer",
};

const KIND_BADGE_CLASSES: Record<DependencyKind, string> = {
  dependency: "border-electric/40 bg-electric/10 text-electric",
  devDependency: "border-primary/40 bg-primary/10 text-primary",
  peerDependency: "border-info/40 bg-info/10 text-info",
};

export default function RepoDependenciesCard({
  dependencies,
}: RepoDependenciesCardProps) {
  const [kindFilter, setKindFilter] = useState<KindFilter>("all");
  const [search, setSearch] = useState("");

  const availableKinds = useMemo(() => {
    const set = new Set(dependencies.items.map((item) => item.kind));
    return (["dependency", "devDependency", "peerDependency"] as const).filter(
      (kind) => set.has(kind)
    );
  }, [dependencies.items]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return dependencies.items.filter((item) => {
      if (kindFilter !== "all" && item.kind !== kindFilter) return false;
      if (q && !item.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [dependencies.items, kindFilter, search]);

  return (
    <section
      aria-labelledby="repo-dependencies-heading"
      className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="repo-dependencies-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuPackage aria-hidden="true" className="h-5 w-5 text-warning" />
            <span>Dependencies</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {dependencies.manifestFile
              ? `Parsed from ${dependencies.manifestFile} (${dependencies.items.length} total)`
              : "No supported manifest detected at root"}
          </p>
        </div>

        {dependencies.manifestFile && (
          <span className="rounded-md border border-border bg-card px-2.5 py-1 font-mono text-xs font-medium text-foreground">
            {dependencies.manifestFile}
          </span>
        )}
      </div>

      {dependencies.items.length === 0 ? (
        <div className="mt-6 flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-card/40 p-8 text-center text-sm text-muted-foreground">
          No dependencies listed in a root manifest (`package.json`,
          `requirements.txt`, `Cargo.toml`, `go.mod`, `pyproject.toml`).
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setKindFilter("all")}
                className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                  kindFilter === "all"
                    ? "border-electric bg-electric/15 text-foreground"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                All ({dependencies.items.length})
              </button>

              {availableKinds.map((kind) => {
                const count = dependencies.items.filter(
                  (item) => item.kind === kind
                ).length;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setKindFilter(kind)}
                    className={`cursor-pointer rounded-md border px-2.5 py-1 text-xs font-medium transition ${
                      kindFilter === kind
                        ? "border-electric bg-electric/15 text-foreground"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {KIND_LABELS[kind]} ({count})
                  </button>
                );
              })}
            </div>

            <div className="flex items-center rounded-lg border border-border bg-card px-2.5 focus-within:border-electric">
              <LuSearch
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Filter packages..."
                aria-label="Filter dependencies"
                className="w-full bg-transparent px-2 py-1.5 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none sm:w-40"
              />
            </div>
          </div>

          <div className="mt-4 max-h-72 flex-1 overflow-y-auto pr-1">
            {filteredItems.length === 0 ? (
              <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                No packages match &ldquo;{search}&rdquo;.
              </p>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {filteredItems.map((dep) => (
                  <li
                    key={`${dep.kind}-${dep.name}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-mono text-xs font-semibold text-foreground sm:text-sm">
                        {dep.name}
                      </p>
                      <p className="truncate font-mono text-xs text-muted-foreground">
                        {dep.version}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium ${KIND_BADGE_CLASSES[dep.kind]}`}
                    >
                      {KIND_LABELS[dep.kind]}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
    </section>
  );
}
