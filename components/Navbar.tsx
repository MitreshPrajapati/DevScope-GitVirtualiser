"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type KeyboardEvent, type SubmitEvent } from "react";
import {
  LuCrosshair,
  LuFolderGit2,
  LuSearch,
  LuUser,
  LuX,
} from "react-icons/lu";

type SearchTabId = "repository" | "user";

interface SearchTabConfig {
  id: SearchTabId;
  label: string;
  href: string;
  placeholder: string;
}

const SEARCH_TABS: readonly SearchTabConfig[] = [
  {
    id: "repository",
    label: "Repository",
    href: "/repositories",
    placeholder: "Search repositories (e.g. vercel/next.js)...",
  },
  {
    id: "user",
    label: "User",
    href: "/users",
    placeholder: "Search GitHub users (e.g. torvalds)...",
  },
];

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);
  const [activeTab, setActiveTab] = useState<SearchTabId>(() =>
    pathname.startsWith("/users") ? "user" : "repository"
  );
  const [query, setQuery] = useState("");

  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    if (pathname.startsWith("/users")) {
      setActiveTab("user");
    } else if (pathname.startsWith("/repositories")) {
      setActiveTab("repository");
    }
  }

  const currentTab =
    SEARCH_TABS.find((tab) => tab.id === activeTab) ?? SEARCH_TABS[0];

  function handleSearchSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    const baseRoute = activeTab === "user" ? "/users" : "/repositories";
    const destination = trimmedQuery
      ? `${baseRoute}?q=${encodeURIComponent(trimmedQuery)}`
      : baseRoute;
    router.push(destination);
  }

  function handleTabKeyDown(
    event: KeyboardEvent<HTMLAnchorElement>,
    index: number
  ) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const nextIndex =
      event.key === "ArrowRight"
        ? (index + 1) % SEARCH_TABS.length
        : (index - 1 + SEARCH_TABS.length) % SEARCH_TABS.length;
    const nextTab = SEARCH_TABS[nextIndex];
    setActiveTab(nextTab.id);
    router.push(nextTab.href);
  }

  return (
    <header className="sticky top-0 z-50 h-fit w-full shrink-0 border-b border-border bg-surface text-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        {/* Brand Logo */}
        <div className="flex items-center justify-between lg:shrink-0">
          <Link
            href="/"
            aria-label="DevScope – GitHub Intelligence Platform"
            className="group flex min-w-0 items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-electric"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-card text-foreground transition group-hover:border-primary sm:h-11 sm:w-11">
              <LuCrosshair aria-hidden="true" className="h-6 w-6" />
            </span>

            <span className="flex min-w-0 flex-col">
              <span className="truncate text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
                DevScope
              </span>
              <span className="truncate text-xs font-medium text-muted-foreground sm:text-sm">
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
              className="grid w-full grid-cols-2 border-b border-border md:inline-flex md:w-auto md:rounded-lg md:border md:border-border md:bg-app-bg md:p-1"
            >
              {SEARCH_TABS.map((tab, index) => {
                const isSelected = tab.id === activeTab;
                return (
                  <Link
                    key={tab.id}
                    href={tab.href}
                    role="tab"
                    id={`tab-${tab.id}`}
                    aria-selected={isSelected}
                    aria-controls="navbar-search-form"
                    tabIndex={isSelected ? 0 : -1}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => handleTabKeyDown(e, index)}
                    className={`inline-flex cursor-pointer items-center justify-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric sm:text-base md:rounded-md md:border-b-0 md:py-1.5 ${
                      isSelected
                        ? "border-primary bg-card text-foreground md:bg-card md:text-foreground"
                        : "border-transparent text-muted-foreground hover:bg-card/40 hover:text-foreground md:hover:bg-card/50"
                    }`}
                  >
                    {tab.id === "repository" ? (
                      <LuFolderGit2
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
                      />
                    ) : (
                      <LuUser
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 sm:h-5 sm:w-5"
                      />
                    )}
                    <span>{tab.label}</span>
                  </Link>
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
            <div className="flex w-full items-center rounded-lg border border-border bg-card transition focus-within:border-electric focus-within:ring-1 focus-within:ring-electric">
              <span className="pointer-events-none pl-3.5 text-muted-foreground">
                <LuSearch aria-hidden="true" className="h-5 w-5" />
              </span>

              <input
                id="navbar-search-input"
                type="text"
                inputMode="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={currentTab.placeholder}
                aria-label={`Search ${currentTab.label.toLowerCase()}`}
                className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:outline-none"
              />

              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search query"
                  className="mr-1 inline-flex cursor-pointer items-center justify-center rounded-md p-1.5 text-muted-foreground transition hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-electric"
                >
                  <LuX aria-hidden="true" className="h-4 w-4" />
                </button>
              )}

              <button
                type="submit"
                className="m-1.5 inline-flex shrink-0 cursor-pointer items-center justify-center rounded-md bg-electric px-4 py-2 text-sm font-medium text-white transition hover:bg-electric/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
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
