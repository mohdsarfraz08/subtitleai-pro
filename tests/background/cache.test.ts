/**
 * @file tests/background/cache.test.ts
 * @description Unit tests for chrome.storage.local LRU cache and TTL logic.
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock chrome.storage.local
const mockStorage: Record<string, any> = {};

global.chrome = {
  storage: {
    local: {
      get: vi.fn(async (key: string) => {
        return { [key]: mockStorage[key] };
      }),
      set: vi.fn(async (items: Record<string, any>) => {
        Object.assign(mockStorage, items);
      }),
      remove: vi.fn(async (keys: string | string[]) => {
        const arr = Array.isArray(keys) ? keys : [keys];
        arr.forEach((k) => delete mockStorage[k]);
      }),
    },
  },
} as any;

import { getCached, setCached, clearCache } from '../../src/background/cache';

describe('Translation Cache with TTL and LRU', () => {
  beforeEach(() => {
    for (const key of Object.keys(mockStorage)) {
      delete mockStorage[key];
    }
    vi.clearAllMocks();
  });

  it('stores and retrieves a translation entry', async () => {
    await setCached('es', 'Hello world', {
      translatedText: 'Hola mundo',
      tier: 1,
    });

    const result = await getCached('es', 'Hello world');
    expect(result).not.toBeNull();
    expect(result?.translatedText).toBe('Hola mundo');
    expect(result?.tier).toBe(1);
  });

  it('returns null on cache miss', async () => {
    const result = await getCached('fr', 'Uncached query');
    expect(result).toBeNull();
  });

  it('expires items past TTL', async () => {
    await setCached('de', 'Morning', {
      translatedText: 'Morgen',
      tier: 1,
    });

    // Artificially age the entry
    const keys = Object.keys(mockStorage).filter((k) => k.startsWith('translate:'));
    expect(keys.length).toBe(1);
    mockStorage[keys[0]].expiresAt = Date.now() - 1000; // Expired 1 second ago

    const result = await getCached('de', 'Morning');
    expect(result).toBeNull();
    // Verify expired item was cleaned up
    expect(mockStorage[keys[0]]).toBeUndefined();
  });

  it('clears all cached entries', async () => {
    await setCached('it', 'Goodbye', {
      translatedText: 'Arrivederci',
      tier: 1,
    });

    await clearCache();
    const result = await getCached('it', 'Goodbye');
    expect(result).toBeNull();
  });
});

