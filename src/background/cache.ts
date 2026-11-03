/**
 * @file src/background/cache.ts
 * @description In-browser translation cache using chrome.storage.local.
 *
 * Architecture:
 *  - Keys are namespaced as `translate:{lang}:{normalizedTextHash}`
 *  - Each entry stores the translated text + expiry timestamp (TTL: 24h)
 *  - An LRU index stored separately tracks insertion order for eviction
 *  - When entries exceed CACHE_MAX_ENTRIES, oldest entries are removed
 *
 * Why this matters:
 *  - If a user rewinds a video, we return cached translations instantly
 *  - Eliminates duplicate API calls → stays within free tier rate limits
 *  - chrome.storage.local provides 10MB per extension — ample for subtitles
 */

import { CACHE_TTL_MS, CACHE_MAX_ENTRIES, CACHE_KEY_PREFIX } from '@shared/constants';
import type { CacheEntry } from '@shared/types';

/** Simple FNV-1a-inspired hash for cache key generation (no crypto needed) */
function hashText(text: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = (hash * 0x01000193) >>> 0;
  }
  return hash.toString(36);
}

function buildKey(lang: string, text: string): string {
  const normalized = text.trim().toLowerCase();
  return `${CACHE_KEY_PREFIX}${lang}:${hashText(normalized)}`;
}

const LRU_INDEX_KEY = 'subtitleai_cache_lru_index';

/** Get LRU index (ordered list of cache keys, oldest first) */
async function getLRUIndex(): Promise<string[]> {
  const result = await chrome.storage.local.get(LRU_INDEX_KEY);
  return result[LRU_INDEX_KEY] ?? [];
}

/** Update LRU index — moves accessed key to end (most recently used) */
async function touchLRU(key: string): Promise<void> {
  const index = await getLRUIndex();
  const filtered = index.filter((k) => k !== key);
  filtered.push(key);
  // Evict oldest entries if over limit
  if (filtered.length > CACHE_MAX_ENTRIES) {
    const toEvict = filtered.splice(0, filtered.length - CACHE_MAX_ENTRIES);
    await chrome.storage.local.remove(toEvict);
  }
  await chrome.storage.local.set({ [LRU_INDEX_KEY]: filtered });
}

/** Look up a cached translation. Returns null on miss or expiry. */
export async function getCached(lang: string, text: string): Promise<CacheEntry | null> {
  const key = buildKey(lang, text);
  const result = await chrome.storage.local.get(key);
  const entry: CacheEntry | undefined = result[key];

  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    // Expired — remove silently
    await chrome.storage.local.remove(key);
    return null;
  }

  // Bump to most-recently-used
  await touchLRU(key);
  return entry;
}

/** Store a translation result in the cache. */
export async function setCached(
  lang: string,
  text: string,
  entry: Omit<CacheEntry, 'expiresAt'>,
): Promise<void> {
  const key = buildKey(lang, text);
  const fullEntry: CacheEntry = {
    ...entry,
    expiresAt: Date.now() + CACHE_TTL_MS,
  };
  await chrome.storage.local.set({ [key]: fullEntry });
  await touchLRU(key);
}

/** Clear the entire translation cache. */
export async function clearCache(): Promise<void> {
  const index = await getLRUIndex();
  await chrome.storage.local.remove([...index, LRU_INDEX_KEY]);
}
