import type { TerraformResource, TerraformMeta } from "./types";

const TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ENTRIES = 50;

interface CacheEntry {
  resources: TerraformResource[];
  meta: TerraformMeta;
  fetchedAt: number;
}

const cache = new Map<number, CacheEntry>();

export function getCached(projectId: number): CacheEntry | null {
  const entry = cache.get(projectId);
  if (!entry) return null;
  if (Date.now() - entry.fetchedAt > TTL_MS) {
    cache.delete(projectId);
    return null;
  }
  return entry;
}

export function setCached(
  projectId: number,
  resources: TerraformResource[],
  meta: TerraformMeta,
): void {
  if (cache.size >= MAX_ENTRIES) {
    // evict the oldest entry
    const oldestKey = cache.keys().next().value;
    if (oldestKey !== undefined) cache.delete(oldestKey);
  }
  cache.set(projectId, { resources, meta, fetchedAt: Date.now() });
}

export function invalidate(projectId: number): void {
  cache.delete(projectId);
}
