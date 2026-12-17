# DevScope-GitVirtualiser

DevScope is a GitHub intelligence dashboard built for developers to search, inspect, and analyze open-source projects and contributor profiles in one unified workspace—without digging across dozens of GitHub tabs.

## Getting Started

Run the development server:

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to inspect the dashboard.

## Features

- **Home (`/`)**: Overview of DevScope capabilities and quick-inspect links.
- **Repository Intelligence (`/repositories`)**: Search by `owner/repo` or keyword to inspect repository details, creator, stars/forks/watchers/issues, language breakdown, interactive folder structure tree, root dependencies (`package.json`, `requirements.txt`, `Cargo.toml`, `go.mod`, `pyproject.toml`), pull requests, and top contributors.
- **User Intelligence (`/users`)**: Search any GitHub username to view profile stats, bio/metadata, language progress bars and interactive Recharts radial chart, top starred repositories, and 14-day public push commit graphs.
