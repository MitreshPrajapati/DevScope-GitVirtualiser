"use client";

import Link from "next/link";
import { useState, type FormEvent, type KeyboardEvent } from "react";

type SearchTabId = "repository" | "user";

interface SearchTabConfig {
  id: SearchTabId;
  label: string;
  placeholder: string;
}

const SEARCH_TABS: readonly SearchTabConfig[] = [
  {
    id: "repository",
    label: "Repository",
    placeholder: "Search repositories (e.g. vercel/next.js)...",
  },
  {
    id: "user",
    label: "User",
    placeholder: "Search GitHub users (e.g. torvalds)...",
  },
];

export default function Navbar() {
  const [activeTab, setActiveTab] = useState<SearchTabId>("repository");
  const [query, setQuery] = useState("");

  const currentTab =
    SEARCH_TABS.find((tab) => tab.id === activeTab) ?? SEARCH_TABS[0];

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLButtonElement>,
    index: number
  ) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % SEARCH_TABS.length
        : (index - 1 + SEARCH_TABS.length) % SEARCH_TABS.length;
    setActiveTab(SEARCH_TABS[nextIndex].id);
  }

  return (
    <header className="sticky top-0 z-50 h-fit w-full shrink-0 border-b border-slate-800/90 bg-slate-950/95 text-slate-100 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center justify-between lg:shrink-0">
          <Link
            href="/"
            aria-label="DevScope – GitHub Intelligence Platform"
            className="group flex min-w-0 items-center gap-3.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cyan-400"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/20 via-slate-900 to-indigo-500/20 text-cyan-300 shadow-sm shadow-cyan-500/15 transition group-hover:border-cyan-400/70 group-hover:text-cyan-200 sm:h-11 sm:w-11">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-6 w-6"
              >
                <circle cx="12" cy="12" r="8" />
                <circle cx="12" cy="12" r="3" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="M2 12h2" />
                <path d="M20 12h2" />
              </svg>
            </span>

            <span className="flex min-w-0 flex-col">
              <span className="truncate text-xl font-bold tracking-tight text-white sm:text-2xl">
                DevScope
              </span>
              <span className="truncate text-xs font-medium text-slate-300 sm:text-sm">
                GitHub Intelligence Platform
              </span>
            </span>
          </Link>
        </div>

        {/* Navigation Tabs & Dynamic Searchbar */}
        <div className="flex w-full flex-col gap-3 md:flex-row md:items-center md:justify-between md:gap-4 lg:w-auto lg:flex-1 lg:justify-end">
          {/* Scope Tabs: Repository | User */}
          <nav aria-label="Search scope" className="w-full md:w-auto">
            <div
              role="tablist"
              aria-label="Search mode"
              className="grid w-full grid-cols-2 border-b border-slate-800 md:inline-flex md:w-auto md:rounded-xl md:border md:border-slate-700/80 md:bg-slate-900 md:p-1"
            >
              {SEARCH_TABS.map((tab, index) => {
                const isSelected = tab.id === activeTab;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls="navbar-search-form"
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 sm:text-base md:rounded-lg md:border md:py-2 ${
                      isSelected
                        ? "border-cyan-400 bg-cyan-500/10 text-cyan-200 md:border-cyan-400/40 md:bg-gradient-to-r md:from-cyan-500/25 md:to-indigo-500/25 md:shadow-sm"
                        : "border-transparent text-slate-300 hover:bg-slate-900/70 hover:text-white md:hover:bg-slate-800/80"
                    }`}
                  >
                    {tab.id === "repository" ? (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
                      >
                        <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
                      </svg>
                    ) : (
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
                      >
                        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                    )}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Searchbar */}
          <form
            id="navbar-search-form"
            role="search"
            onSubmit={handleSearchSubmit}
            className="w-full md:max-w-md md:flex-1 lg:max-w-lg"
          >
            <label htmlFor="navbar-search-input" className="sr-only">
              Search {currentTab.label}
            </label>
            <div className="flex w-full items-center rounded-xl border border-slate-700/90 bg-slate-900 transition focus-within:border-cyan-400/70 focus-within:ring-2 focus-within:ring-cyan-400/25">
              <span className="pointer-events-none pl-3.5 text-slate-300">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-5 w-5"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
              </span>

              <input
                id="navbar-search-input"
                type="text"
                inputMode="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={currentTab.placeholder}
                aria-label={`Search ${currentTab.label.toLowerCase()}`}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-white placeholder:text-slate-400 focus:outline-none"
              />

              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="mr-1 inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-slate-300 transition hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-cyan-400"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M18 6 6 18" />
                    <path d="m6 6 12 12" />
                  </svg>
                </button>
              )}

              <button
                type="submit"
                className="m-1.5 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg bg-cyan-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </div>
    </header>
  );
}
