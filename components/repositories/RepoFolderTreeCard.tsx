"use client";

import { useMemo, useState } from "react";
import {
  LuChevronDown,
  LuChevronRight,
  LuExternalLink,
  LuFile,
  LuFileCode,
  LuFolder,
  LuFolderOpen,
  LuSearch,
} from "react-icons/lu";
import { formatBytes } from "@/lib/github-shared";
import type { RepoTreeEntry } from "@/lib/github-repo";

interface RepoFolderTreeCardProps {
  entries: RepoTreeEntry[];
  truncated: boolean;
  repoUrl: string;
  defaultBranch: string;
}

interface TreeNode {
  name: string;
  path: string;
  type: "tree" | "blob";
  size?: number;
  children: TreeNode[];
}

function buildHierarchy(entries: RepoTreeEntry[]): TreeNode[] {
  const root: TreeNode[] = [];
  const nodeMap = new Map<string, TreeNode>();

  const sorted = [...entries].sort((a, b) => {
    const depthA = a.path.split("/").length;
    const depthB = b.path.split("/").length;
    if (depthA !== depthB) return depthA - depthB;
    if (a.type !== b.type) return a.type === "tree" ? -1 : 1;
    return a.path.localeCompare(b.path);
  });

  for (const entry of sorted) {
    const parts = entry.path.split("/");
    let currentChildren = root;
    let accumulatedPath = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      accumulatedPath = accumulatedPath ? `${accumulatedPath}/${part}` : part;
      const isLeaf = i === parts.length - 1;
      let existing = nodeMap.get(accumulatedPath);

      if (!existing) {
        existing = {
          name: part,
          path: accumulatedPath,
          type: isLeaf ? entry.type : "tree",
          size: isLeaf ? entry.size : undefined,
          children: [],
        };
        nodeMap.set(accumulatedPath, existing);
        currentChildren.push(existing);
      }

      currentChildren = existing.children;
    }
  }

  function sortNodes(nodes: TreeNode[]) {
    nodes.sort((a, b) => {
      if (a.type !== b.type) return a.type === "tree" ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
    for (const node of nodes) {
      if (node.children.length > 0) sortNodes(node.children);
    }
  }

  sortNodes(root);
  return root;
}

const CODE_EXTENSIONS = new Set([
  "ts",
  "tsx",
  "js",
  "jsx",
  "mjs",
  "py",
  "rs",
  "go",
  "json",
  "toml",
  "yml",
  "yaml",
  "css",
  "mdx",
]);

function isCodeFile(fileName: string): boolean {
  const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
  return CODE_EXTENSIONS.has(ext);
}

export default function RepoFolderTreeCard({
  entries,
  truncated,
  repoUrl,
  defaultBranch,
}: RepoFolderTreeCardProps) {
  const [filterText, setFilterText] = useState("");
  const [expandedPaths, setExpandedPaths] = useState<Set<string>>(() => {
    const initial = new Set<string>();
    for (const entry of entries) {
      if (entry.type === "tree" && !entry.path.includes("/")) {
        initial.add(entry.path);
      }
    }
    return initial;
  });
  const [selectedFile, setSelectedFile] = useState<RepoTreeEntry | null>(null);

  const normalizedFilter = filterText.trim().toLowerCase();

  const filteredEntries = useMemo(() => {
    if (!normalizedFilter) return entries;
    return entries.filter((entry) =>
      entry.path.toLowerCase().includes(normalizedFilter)
    );
  }, [entries, normalizedFilter]);

  const treeNodes = useMemo(
    () => buildHierarchy(filteredEntries),
    [filteredEntries]
  );

  const folderCount = useMemo(
    () => entries.filter((e) => e.type === "tree").length,
    [entries]
  );
  const fileCount = entries.length - folderCount;

  function toggleFolder(path: string) {
    setExpandedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(path)) next.delete(path);
      else next.add(path);
      return next;
    });
  }

  function expandAll() {
    setExpandedPaths(
      new Set(entries.filter((e) => e.type === "tree").map((e) => e.path))
    );
  }

  function collapseAll() {
    setExpandedPaths(new Set());
  }

  function renderNode(node: TreeNode, depth: number) {
    const isFolder = node.type === "tree";
    const isExpanded = Boolean(normalizedFilter) || expandedPaths.has(node.path);
    const isSelected = selectedFile?.path === node.path;

    return (
      <li key={node.path}>
        <button
          type="button"
          onClick={() => {
            if (isFolder) {
              toggleFolder(node.path);
            } else {
              setSelectedFile({
                path: node.path,
                name: node.name,
                type: "blob",
                size: node.size,
              });
            }
          }}
          style={{ paddingLeft: `${depth * 16 + 10}px` }}
          className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-md py-1.5 pr-3 text-left text-sm transition ${
            isSelected
              ? "bg-primary/15 text-foreground"
              : "text-foreground hover:bg-surface"
          }`}
        >
          <span className="flex min-w-0 items-center gap-2">
            {isFolder ? (
              <>
                {isExpanded ? (
                  <LuChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  />
                ) : (
                  <LuChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  />
                )}
                {isExpanded ? (
                  <LuFolderOpen
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-electric"
                  />
                ) : (
                  <LuFolder
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-electric"
                  />
                )}
              </>
            ) : (
              <>
                <span className="w-4 shrink-0" />
                {isCodeFile(node.name) ? (
                  <LuFileCode
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-primary"
                  />
                ) : (
                  <LuFile
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                  />
                )}
              </>
            )}

            <span className="truncate font-mono text-xs sm:text-sm">
              {node.name}
            </span>
          </span>

          {!isFolder && typeof node.size === "number" && (
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatBytes(node.size)}
            </span>
          )}
        </button>

        {isFolder && isExpanded && node.children.length > 0 && (
          <ul>{node.children.map((child) => renderNode(child, depth + 1))}</ul>
        )}
      </li>
    );
  }

  return (
    <section
      aria-labelledby="folder-structure-heading"
      className="flex h-full flex-col rounded-xl border border-border bg-surface p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2
            id="folder-structure-heading"
            className="flex items-center gap-2 text-lg font-semibold text-foreground sm:text-xl"
          >
            <LuFolderOpen aria-hidden="true" className="h-5 w-5 text-electric" />
            <span>Folder Structure</span>
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {folderCount} folders · {fileCount} files
            {truncated ? " (truncated preview)" : ""}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={expandAll}
            className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-electric hover:text-foreground"
          >
            Expand all
          </button>
          <button
            type="button"
            onClick={collapseAll}
            className="cursor-pointer rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground transition hover:border-electric hover:text-foreground"
          >
            Collapse
          </button>
        </div>
      </div>

      {/* Filter Tree */}
      <div className="mt-4 flex items-center rounded-lg border border-border bg-card px-3 focus-within:border-electric">
        <LuSearch
          aria-hidden="true"
          className="h-4 w-4 shrink-0 text-muted-foreground"
        />
        <input
          type="text"
          value={filterText}
          onChange={(event) => setFilterText(event.target.value)}
          placeholder="Filter files or folders..."
          aria-label="Filter repository files"
          className="w-full bg-transparent px-2.5 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
        />
      </div>

      {/* Interactive Tree */}
      <div className="mt-3 max-h-80 flex-1 overflow-y-auto rounded-lg border border-border bg-card p-2">
        {treeNodes.length === 0 ? (
          <p className="p-6 text-center text-sm text-muted-foreground">
            No matching files or folders found.
          </p>
        ) : (
          <ul>{treeNodes.map((node) => renderNode(node, 0))}</ul>
        )}
      </div>

      {/* Selected File Preview Bar */}
      {selectedFile && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-xs sm:text-sm">
          <div className="min-w-0 flex-1">
            <span className="text-muted-foreground">Selected: </span>
            <span className="truncate font-mono font-medium text-foreground">
              {selectedFile.path}
            </span>
          </div>
          <a
            href={`${repoUrl}/blob/${encodeURIComponent(defaultBranch)}/${selectedFile.path}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 font-medium text-electric hover:underline"
          >
            <span>Open file</span>
            <LuExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>
      )}
    </section>
  );
}
