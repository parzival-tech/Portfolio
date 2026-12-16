import {
  ArchiveItemSchema,
  type ArchiveCategory,
  type ArchiveItem,
} from "../projects.ts";

/**
 * Schema-ready archive registry.
 * Archive UI expansion (client work, research, teaching) is scheduled for v1.1;
 * v1 keeps this empty while preserving typed query helpers for Phase 2–5 routes and MCP.
 */
const RAW_ARCHIVE_ITEMS: readonly ArchiveItem[] = [];

export const PORTFOLIO_ARCHIVE: readonly ArchiveItem[] = RAW_ARCHIVE_ITEMS.map(
  (item) => ArchiveItemSchema.parse(item)
);

export function searchArchive(filters?: {
  category?: ArchiveCategory;
  query?: string;
}): ArchiveItem[] {
  const category = filters?.category;
  const normalizedQuery = filters?.query?.trim().toLowerCase();

  return PORTFOLIO_ARCHIVE.filter((item) => {
    if (category && item.category !== category) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      item.title,
      item.organization,
      item.summary,
      ...item.tags,
    ]
      .join(" ")
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}
