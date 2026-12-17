export interface LanguageStat {
  name: string;
  count: number;
  percentage: number;
  color: string;
}

export const LANGUAGE_PALETTE = [
  "#8B5CF6", // Primary Purple
  "#3B82F6", // Electric Blue
  "#06B6D4", // Info Cyan
  "#22C55E", // Success Green
  "#F59E0B", // Warning Amber
  "#EF4444", // Error Red
  "#EC4899",
  "#14B8A6",
] as const;

export const KNOWN_LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: "#3B82F6",
  JavaScript: "#F59E0B",
  Python: "#22C55E",
  Rust: "#EF4444",
  Go: "#06B6D4",
  C: "#8B5CF6",
  "C++": "#EC4899",
  Java: "#F97316",
  Shell: "#14B8A6",
  CSS: "#8B5CF6",
  HTML: "#F59E0B",
};

export function getLanguageColor(language: string, index: number): string {
  return (
    KNOWN_LANGUAGE_COLORS[language] ??
    LANGUAGE_PALETTE[index % LANGUAGE_PALETTE.length]
  );
}

export function normalizeWebsiteUrl(rawUrl: string | null): string | null {
  if (!rawUrl) return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}
