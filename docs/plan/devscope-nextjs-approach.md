# DevScope – GitHub Intelligence Dashboard: Next.js Implementation Approach

**Source SOW:** DevScope v1.0 (14 December 2026)  
**Target Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + pnpm  

---

## 1. Translating the SOW from Vite + React Router to Next.js

The original SOW specifies **Vite + React Router**. When building DevScope with `pnpx create-next-app@latest`, the core React architecture, state management, and Performance Lab goals stay intact, while the build, routing, data-proxy, and rendering layers map directly onto Next.js App Router capabilities:

| SOW Stack Item | Vite + React Router (SOW) | Next.js 16 Approach |
|---|---|---|
| Build & Bundler | Vite | Next.js Turbopack (`next dev` / `next build`) |
| Routing | React Router | App Router (`app/` file-system routes, `layout.tsx`, `loading.tsx`, `error.tsx`) |
| Code Splitting | `React.lazy` per route | Automatic route-level code splitting + `next/dynamic` (plus `React.lazy`/`Suspense` inside Performance Lab demos) |
| API Security & Rate Limits | Direct browser calls to `api.github.com` (60 req/hr limit) | **Next.js Route Handlers** (`app/api/github/...`) acting as a BFF proxy with optional server-side `GITHUB_TOKEN` (5,000 req/hr) + client-side TanStack Query |
| Server State | TanStack Query | TanStack Query (interactive search, infinite scroll, `AbortController`, client caching) + Next.js Server Components / `'use cache'` for initial/public shell data |
| Client State | Zustand (`localStorage`) | Zustand with SSR-safe hydration guards (`skipHydration` / `useHasHydrated`) to prevent hydration mismatches |
| Styling & UI | Tailwind CSS + shadcn/ui | Tailwind CSS v4 (`@tailwindcss/turbopack`) + `shadcn/ui` |
| Charts & Virtualization | Recharts + TanStack Virtual | Client Components (`'use client'`) with `next/dynamic` where needed |
| Testing | Vitest + React Testing Library | Vitest + React Testing Library + `vite-tsconfig-paths` (plus Next.js ESLint & TypeScript checks) |

---

## 2. Project Bootstrap & Existing Workspace Alignment

### Bootstrap Command
When starting from scratch with `pnpm`:

```bash
pnpx create-next-app@latest
```

Recommended interactive choices:
- **TypeScript:** Yes
- **ESLint:** Yes
- **Tailwind CSS:** Yes
- **`src/` directory:** Optional (Note: this repository was initialized **without** `src/`, using `@/* -> ./*` in `tsconfig.json` and root `app/`)
- **App Router:** Yes
- **Turbopack:** Yes

### Current Repository Baseline
The current workspace (`github-intelligence-dashboard`) is already bootstrapped with:
- **Next.js:** `16.5.1` (`cacheComponents: true`, `partialPrefetching: true`, `turbopack` configured in `next.config.ts`)
- **React:** `19.3.1`
- **Tailwind CSS:** `4.3.3` (`@import "tailwindcss";` in `app/globals.css`)
- **Package Manager:** `pnpm@12.18.0`

### Packages to Install Next

```bash
# Core UI, State, Data Fetching, Forms, Charts, Virtualization
pnpm add @tanstack/react-query zustand react-hook-form @hookform/resolvers zod recharts @tanstack/react-virtual lucide-react

# Dev / Testing / Query Devtools
pnpm add -D @tanstack/react-query-devtools vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom vite-tsconfig-paths

# shadcn/ui initialization (run interactively)
pnpx shadcn@latest init
```

### Required `next.config.ts` Additions
Before rendering GitHub user/contributor avatars with `next/image`, configure `images.remotePatterns`:

```ts
images: {
  remotePatterns: [
    { protocol: "https", hostname: "avatars.githubusercontent.com" },
  ],
}
```

---

## 3. Recommended Folder Architecture (Next.js App Router)

Adapt Section 8 of the SOW to the root-level `app/` layout (`@/*` path alias):

```text
app/
  layout.tsx                  # Root layout: fonts, metadata, AppShell, Providers
  globals.css                 # Tailwind v4 theme & design tokens
  providers.tsx               # 'use client' QueryClientProvider + theme/hydration setup
  page.tsx                    # Module 1: Dashboard (/)
  loading.tsx                 # Route-level streaming fallback
  error.tsx                   # Route error boundary
  users/
    page.tsx                  # Module 2: User Explorer (/users)
    [username]/
      page.tsx                # User profile + repositories (/users/[username])
  repos/
    page.tsx                  # Module 3: Repository Explorer (/repos)
    [owner]/
      [repo]/
        page.tsx              # Module 4: Repository Details (/repos/[owner]/[repo])
        contributors/
          page.tsx            # Module 6: Contributors Explorer (/repos/[owner]/[repo]/contributors)
  compare/
    page.tsx                  # Module 5: Repository Comparison (/compare)
  favourites/
    page.tsx                  # Module 7: Favourites & Recent Searches (/favourites)
  performance-lab/
    page.tsx                  # Module 8: Performance Lab (/performance-lab)
  api/
    github/
      [...path]/
        route.ts              # BFF proxy to https://api.github.com with rate-limit headers & optional token

features/                     # Feature-based business logic & UI modules
  dashboard/
  github-users/
  repositories/
  contributors/
  comparison/
  favourites/
  performance-lab/

components/
  ui/                         # shadcn/ui primitives
  common/                     # SearchInput, EmptyState, ErrorState, RateLimitBanner, StatCard
  charts/                     # Client-only Recharts wrappers (LanguageChart, CommitActivityChart, CompareChart)
  layout/                     # Sidebar, TopNav, MobileNav

hooks/                        # useDebounce, useAbortableFetch, useHydrated, useRenderCount
services/
  github/
    github-client.ts          # Fetch wrapper with AbortController, error normalization, rate-limit parsing
    github-endpoints.ts       # Typed endpoint builders
    github-types.ts           # Strict TypeScript interfaces for GitHub REST responses
stores/
  use-workspace-store.ts      # Zustand store: favourites, recent searches, comparison selection (persisted)
lib/
  query-client.ts             # Shared TanStack Query defaults (staleTime, retry logic)
  synthetic-dataset.ts        # Deterministic 10k–50k record generator for Performance Lab
utils/                        # Formatting (numbers, dates, bytes), sorting/filtering helpers
constants/                    # Languages, sort options, cache timings
docs/
  plan/                       # Planning and benchmarking documentation
```

---

## 4. Architecture Decisions Specific to Next.js 16

### 4.1 Server Components vs. Client Components Boundary
- **Keep Layouts & Route Shells as Server Components**: `app/layout.tsx`, navigation chrome, page headers, and SEO `generateMetadata` stay on the server to minimize JS bundle size.
- **Push `'use client'` to Leaf/Interactive Boundaries**:
  - Interactive search bars, filter toolbars, infinite lists, Zustand consumers, Recharts charts, TanStack Virtual lists, and the entire **Performance Lab** are Client Components.
  - Because `cacheComponents: true` is enabled in `next.config.ts`, wrap any dynamic/uncached async Server Component fetches (or `useSearchParams()` consumers in Client Components) inside `<Suspense>` so Next.js can prerender the static shell cleanly.

### 4.2 API Proxy Route Handler (`app/api/github/[...path]/route.ts`)
Instead of calling `https://api.github.com` directly from the browser for every request:
1. Browser calls `/api/github/search/repositories?q=...` using `fetch` with `AbortController`.
2. The Next.js Route Handler forwards allowed `GET` paths (allowlist only the 10 SOW endpoints) to `https://api.github.com`.
3. If `process.env.GITHUB_TOKEN` is configured in `.env.local`, the server attaches `Authorization: Bearer ...`—boosting rate limits from **60/hr** to **5,000/hr** without ever leaking the token to the client.
4. Forward `X-RateLimit-Remaining` and `X-RateLimit-Reset` headers so the UI can display a live rate-limit indicator and friendly recovery state.
5. **Note on `/stats/commit_activity`**: GitHub returns HTTP `202 Accepted` while computing repository stats in the background. Handle `202` explicitly in the service layer and retry with backoff in TanStack Query (e.g., `retry` / `refetchInterval` up to a small cap).

### 4.3 Preventing Hydration Mismatches (Zustand + `localStorage`)
Modules 1, 5, and 7 persist **favourites**, **recent searches**, and **comparison repos** in `localStorage`. On the server, `localStorage` is unavailable, which causes React hydration errors if read during initial render.
- Use Zustand's `persist` middleware with `skipHydration: true` (or a `useHydrated()` hook) and render a deterministic skeleton/empty state until mounted on the client.

### 4.4 URL-Driven State for Shareability
For **Repository Explorer** (`/repos`) and **User Explorer** (`/users`), sync query, language filter, sort field, and view mode with URL `searchParams` (`useSearchParams` + `useRouter`) so links are bookmarkable and browser back/forward navigation works naturally.

---

## 5. Module-by-Module Implementation Strategy

1. **Module 1 – Dashboard (`/`)**:
   - Server shell + client hydrated widgets for **Favourite Repositories**, **Recent Searches**, **Recently Explored Repos**, quick-launch cards, and live API rate-limit status.
2. **Module 2 – GitHub User Explorer (`/users`, `/users/[username]`)**:
   - Debounced search input (`useDebounce`) + TanStack Query with `AbortController` signal passed into `queryFn` so stale in-flight requests cancel automatically.
   - User detail route `/users/[username]` showing profile stats, avatar (`next/image`), link to GitHub, and paginated/filterable repository list.
3. **Module 3 – Repository Explorer (`/repos`)**:
   - Keyword search + language filter + sort (`stars`, `forks`, `updated`).
   - Toggle between **Card Grid** and **Compact List** views.
   - Support **Pagination** and **Infinite Scroll** (`useInfiniteQuery` + `IntersectionObserver`).
   - Use `React.memo` on `RepoCard` and `useCallback` for bookmark/compare handlers.
4. **Module 4 – Repository Details (`/repos/[owner]/[repo]`)**:
   - Overview stats (stars, forks, watchers, open issues, created/updated dates).
   - Language distribution breakdown chart (`Recharts`, dynamically imported in a Client Component).
   - Recent commits, open issues tab, top contributors preview, and weekly commit activity chart (`/stats/commit_activity` with `202` retry handling).
5. **Module 5 – Repository Comparison (`/compare`)**:
   - Select 2–4 repositories (from search or saved favourites).
   - Side-by-side metric table (stars, forks, open issues, contributors count, primary language, last updated) + comparative bar/radar charts (`Recharts`).
6. **Module 6 – Contributors Explorer (`/repos/[owner]/[repo]/contributors`)**:
   - Contributor list with avatar, username, contribution count, and GitHub profile link.
   - Render large contributor lists using **TanStack Virtual** (`useVirtualizer`) inside a fixed-height scroll container.
7. **Module 7 – Favourites & Recent Searches (`/favourites`)**:
   - Add/remove favourites from any repo card or detail page.
   - Manage and clear recent search history; one-click restore to re-run a search or revisit a repo.
8. **Module 8 – Performance Lab (`/performance-lab`)**:
   - Build a deterministic **synthetic dataset generator** (10,000–50,000 repository records, seeded PRNG so before/after benchmarks are 100% repeatable and independent of GitHub rate limits).
   - Implement controlled A/B toggles & live telemetry (render count hook, `performance.now()` / `<React.Profiler onRender={...}>` commit duration, network request counter):
     1. **Normal vs. Memoized Rendering**: Parent state tick / filter bar change re-rendering 2,000 cards vs. `React.memo` + `useCallback` + `useMemo`.
     2. **Normal List vs. Virtualized List**: Rendering 10,000–50,000 DOM rows vs. `TanStack Virtual` (~20–30 DOM nodes mounted).
     3. **Un-debounced vs. Debounced + Deferred Search**: Immediate keystroke filtering/fetching vs. debounced input + `useDeferredValue` / `useTransition`.
     4. **Uncached vs. Cached Requests**: Direct uncached `fetch` vs. TanStack Query cache hits (displaying request count & latency savings).
     5. **Eager vs. Lazy Loading**: Eagerly imported heavy chart/analytics bundle vs. `next/dynamic` / `React.lazy` + `<Suspense>` on demand.
     6. **Re-render Tracker**: Visual render-count badges on child components to demonstrate wasted renders.
     7. **Benchmark Summary Panel**: Side-by-side before/after metrics table exportable/documentable for interviews.

---

## 6. Phased Execution Plan (Aligned to SOW Milestones)

- **Phase 1 – Foundation & Design System (Days 1–3)**
  - Install dependencies, initialize `shadcn/ui`, configure `next.config.ts` (`images.remotePatterns`), set up `app/providers.tsx` (TanStack Query), responsive `AppShell` navigation, and Zustand persistence store with hydration guard.
- **Phase 2 – GitHub BFF Proxy & User Explorer (Days 4–7)**
  - Build `app/api/github/[...path]/route.ts` allowlist proxy, `services/github/*` (types, endpoints, `AbortController`, rate-limit & error normalization), and Module 2 (`/users`, `/users/[username]`).
- **Phase 3 – Repository Explorer & Details (Days 8–13)**
  - Build Module 3 (`/repos` with filters, sorting, infinite scroll/pagination, card/list toggle) and Module 4 (`/repos/[owner]/[repo]` with `Recharts` language & commit activity visualizations).
- **Phase 4 – Contributors & Repository Comparison (Days 14–17)**
  - Build Module 6 (virtualized contributors explorer) and Module 5 (multi-repo selector + comparison matrix & charts).
- **Phase 5 – Dashboard, Favourites & Caching Polish (Days 18–20)**
  - Complete Module 1 (`/`), Module 7 (`/favourites`), URL state sync, retry/empty/error/rate-limit UX states.
- **Phase 6 – React Optimization Audit (Days 21–24)**
  - Profile with React DevTools Profiler; apply targeted `React.memo`, `useMemo`, `useCallback`, `useDeferredValue`, `useTransition`, and `next/dynamic` only where measurements justify them.
- **Phase 7 – Performance Lab & Benchmarking (Days 25–27)**
  - Build synthetic 10k–50k dataset generator, `<React.Profiler>` instrumentation, all 7 controlled experiments, and record before/after benchmark results in `docs/benchmarks.md`.
- **Phase 8 – Testing, Accessibility & Deployment (Days 28–30)**
  - Write Vitest + RTL unit tests (utils, hooks, Zustand store, services) and integration tests (search cancellation, filtering, favourites persistence, error states).
  - Run Lighthouse audits (desktop & mobile), verify keyboard navigation/ARIA, write `README.md`, and deploy to **Vercel** (`GITHUB_TOKEN` configured in project environment variables).

---

## 7. Next.js 16 Pitfalls to Watch Out For

1. **`cacheComponents: true` is active**: Any component reading dynamic request data or uncached fetches must be wrapped in `<Suspense>`, or Next.js build will fail prerendering.
2. **Client-only Browser APIs**: Guard `localStorage`, `window`, and `performance.now()` inside `useEffect`, event handlers, or `'use client'` hydration-safe hooks.
3. **Next.js Docs Check**: Reference `node_modules/next/dist/docs/` before modifying routing, caching (`'use cache'`), or config conventions, as Next.js 16 APIs (`proxy.ts`, `LayoutProps`, `PageProps`, Cache Components) differ from older Next.js versions.
4. **Keep `AGENTS.md` committed**: `next dev` maintains `AGENTS.md` automatically when `experimental.agentFeedback` is enabled.
