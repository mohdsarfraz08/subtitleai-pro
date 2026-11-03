/**
 * @file tests/background/translator.test.ts
 * @description Unit tests for translation orchestrator tier fallback logic.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock storage
const mockStorage: Record<string, any> = {};
global.chrome = {
  storage: {
    local: {
      get: vi.fn(async (key: string) => ({ [key]: mockStorage[key] })),
      set: vi.fn(async (items: Record<string, any>) => Object.assign(mockStorage, items)),
      remove: vi.fn(async () => {}),
    },
  },
} as any;

// Mock tier engines
vi.mock('../../src/background/tier1-google', () => ({
  translateWithGoogle: vi.fn(async (text: string, lang: string) => `[Tier1:${lang}] ${text}`),
}));

vi.mock('../../src/background/tier2-gemini', () => ({
  translateWithGeminiFlash: vi.fn(async (text: string, lang: string) => `[Tier2:${lang}] ${text}`),
}));

vi.mock('../../src/background/tier3-pro', () => ({
  translateWithGeminiPro: vi.fn(async (text: string, lang: string) => `[Tier3:${lang}] ${text}`),
}));

import { translate } from '../../src/background/translator';
import { translateWithGoogle } from '../../src/background/tier1-google';
import { translateWithGeminiFlash } from '../../src/background/tier2-gemini';

describe('Translator Orchestrator', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    for (const key of Object.keys(mockStorage)) {
      delete mockStorage[key];
    }
  });

  it('uses Tier 1 (Google Translate) for free users', async () => {
    const res = await translate({
      text: 'Good morning',
      targetLang: 'es',
      isPro: false,
    });

    expect(res.tier).toBe(1);
    expect(res.translatedText).toBe('[Tier1:es] Good morning');
    expect(res.fromCache).toBe(false);
  });

  it('falls back to Tier 2 if Tier 1 throws an error', async () => {
    vi.mocked(translateWithGoogle).mockRejectedValueOnce(new Error('Network error'));

    const res = await translate({
      text: 'Good evening',
      targetLang: 'de',
      isPro: false,
    });

    expect(res.tier).toBe(2);
    expect(res.translatedText).toBe('[Tier2:de] Good evening');
  });

  it('returns cached results on second query without calling API', async () => {
    // First call
    await translate({
      text: 'Cache test string',
      targetLang: 'ja',
      isPro: false,
    });

    expect(translateWithGoogle).toHaveBeenCalledTimes(1);

    // Second identical call
    const cachedRes = await translate({
      text: 'Cache test string',
      targetLang: 'ja',
      isPro: false,
    });

    expect(cachedRes.fromCache).toBe(true);
    expect(translateWithGoogle).toHaveBeenCalledTimes(1); // Not called again
  });
});

