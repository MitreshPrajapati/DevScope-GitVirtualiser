import Link from "next/link";
import {
  LuArrowRight,
  LuChartPie,
  LuCrosshair,
  LuFolderGit2,
  LuFolderTree,
  LuGitCommitHorizontal,
  LuGitPullRequest,
  LuPackage,
  LuSearch,
  LuUser,
  LuUsers,
} from "react-icons/lu";

const CAPABILITIES = [
  {
    title: "Repository Explorer",
    description:
      "Search any public repository by owner/repo or keyword to inspect creator details, creation date, stars, forks, watchers, and open issues.",
    href: "/repositories",
    cta: "Open Repository Explorer",
    icon: LuFolderGit2,
    accentClass: "text-electric",
  },
  {
    title: "User Intelligence",
    description:
      "Look up any GitHub developer to review followers, repositories, forked counts, company, website, bio, X/Twitter, and top starred repos.",
    href: "/users",
    cta: "Open User Intelligence",
    icon: LuUser,
    accentClass: "text-primary",
  },
  {
    title: "Interactive Folder Structure",
    description:
      "Browse repository directories in an expandable file tree, filter paths in real time, check file sizes, and jump directly to files on GitHub.",
    href: "/repositories",
    cta: "Inspect Folder Tree",
    icon: LuFolderTree,
    accentClass: "text-info",
  },
  {
    title: "Dependencies & Tech Stack",
    description:
      "Automatically parse root manifests like package.json, requirements.txt, Cargo.toml, go.mod, and pyproject.toml with runtime and dev filters.",
    href: "/repositories",
    cta: "Check Dependencies",
    icon: LuPackage,
    accentClass: "text-warning",
  },
  {
    title: "Languages & Commit Charts",
    description:
      "Switch between progress bars and interactive click-to-focus radial charts for languages, plus 14-day public commit activity graphs.",
    href: "/users",
    cta: "Explore Visualizations",
    icon: LuChartPie,
    accentClass: "text-primary",
  },
  {
    title: "Pull Requests & Contributors",
    description:
      "Filter recent pull requests by open, merged, or closed status and compare top repository contributors via cards or bar charts.",
    href: "/repositories",
    cta: "View PRs & Team",
    icon: LuGitPullRequest,
    accentClass: "text-success",
  },
] as const;

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Choose Search Scope",
    description:
      "Select Repository or User in the top navigation bar and enter a repository slug, keyword, or GitHub username.",
    icon: LuSearch,
  },
  {
    step: "02",
    title: "Fetch & Normalize Live Data",
    description:
      "DevScope queries GitHub REST endpoints for profiles, repositories, language bytes, folder trees, dependency manifests, PRs, and push events.",
    icon: LuGitCommitHorizontal,
  },
  {
    step: "03",
    title: "Inspect Visually",
    description:
      "Navigate between overview cards, interactive Recharts graphs, filterable file trees, and direct links to GitHub profiles and source files.",
    icon: LuUsers,
  },
] as const;

export default function Home() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-10 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Hero: What DevScope Is */}
      <section className="rounded-xl border border-border bg-surface p-6 sm:p-8 lg:p-10">
        <div className="max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground sm:text-sm">
            <LuCrosshair aria-hidden="true" className="h-4 w-4 text-primary" />
            <span>DevScope – GitHub Intelligence Platform</span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl lg:text-5xl">
            Understand GitHub repositories and developers at a glance.
          </h1>

          <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
            <strong className="font-semibold text-foreground">DevScope</strong>{" "}
            is a GitHub intelligence dashboard built for developers to search,
            inspect, and analyze open-source projects and contributor profiles
            in one unified workspace—without digging across dozens of GitHub
            tabs.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/repositories"
              className="inline-flex items-center gap-2 rounded-lg bg-electric px-5 py-2.5 text-sm font-medium text-white transition hover:bg-electric/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric sm:text-base"
            >
              <LuFolderGit2 aria-hidden="true" className="h-4 w-4" />
              <span>Explore Repositories</span>
              <LuArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>

            <Link
              href="/users"
              className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground transition hover:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric sm:text-base"
            >
              <LuUser aria-hidden="true" className="h-4 w-4 text-primary" />
              <span>Explore Users</span>
            </Link>
          </div>
        </div>

        {/* Quick-Launch Live Examples */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-border pt-5 text-xs sm:text-sm">
          <span className="font-medium text-muted-foreground">
            Quick inspect:
          </span>
          <Link
            href="/repositories?q=vercel%2Fnext.js"
            className="rounded-md border border-border bg-card px-3 py-1 font-mono text-foreground transition hover:border-electric"
          >
            vercel/next.js
          </Link>
          <Link
            href="/repositories?q=facebook%2Freact"
            className="rounded-md border border-border bg-card px-3 py-1 font-mono text-foreground transition hover:border-electric"
          >
            facebook/react
          </Link>
          <Link
            href="/users?q=torvalds"
            className="rounded-md border border-border bg-card px-3 py-1 font-mono text-foreground transition hover:border-primary"
          >
            @torvalds
          </Link>
          <Link
            href="/users?q=gaearon"
            className="rounded-md border border-border bg-card px-3 py-1 font-mono text-foreground transition hover:border-primary"
          >
            @gaearon
          </Link>
        </div>
      </section>

      {/* What DevScope Does */}
      <section aria-labelledby="capabilities-heading" className="space-y-5">
        <div>
          <h2
            id="capabilities-heading"
            className="text-2xl font-semibold text-foreground sm:text-3xl"
          >
            What DevScope Does
          </h2>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">
            Focused tools for inspecting codebases, dependencies, contributors,
            and developer activity.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className="flex flex-col justify-between rounded-xl border border-border bg-surface p-5 transition hover:border-electric/60"
              >
                <div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-card">
                    <Icon
                      aria-hidden="true"
                      className={`h-5 w-5 ${item.accentClass}`}
                    />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-foreground">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </div>

                <Link
                  href={item.href}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-electric hover:underline"
                >
                  <span>{item.cta}</span>
                  <LuArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </article>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        aria-labelledby="how-it-works-heading"
        className="rounded-xl border border-border bg-surface p-6 sm:p-8"
      >
        <h2
          id="how-it-works-heading"
          className="text-2xl font-semibold text-foreground"
        >
          How It Works
        </h2>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">
          Three simple steps from search to actionable repository and developer
          insights.
        </p>

        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-lg border border-border bg-card p-5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-primary">
                    STEP {item.step}
                  </span>
                  <Icon
                    aria-hidden="true"
                    className="h-4 w-4 text-muted-foreground"
                  />
                </div>
                <h3 className="mt-3 text-base font-semibold text-foreground sm:text-lg">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
