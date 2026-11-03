/**
 * @file src/background/translator.ts
 * @description Translation orchestrator — selects and invokes the correct tier.
 *
 * Tier Selection Logic:
 *
 * Free User:
 *   → Tier 1 (Google Translate) always
 *   → Falls back to Tier 2 (Gemini Flash Lite) on Tier 1 failure
 *
 * Pro User:
 *   → Tier 2 (Gemini Flash Lite) by default for better quality
 *   → Tier 3 (Gemini Pro) if user has set preferredTier = 3
 *   → Falls back to Tier 1 if both Tier 2 & 3 fail
 *
 * All results are cached before returning.
 */

import { getCached, setCached } from './cache';
import { translateWithGoogle } from './tier1-google';
import { translateWithGeminiFlash } from './tier2-gemini';
import { translateWithGeminiPro } from './tier3-pro';
import type { TranslationRequest, TranslationResponse } from './types';

/**
 * Main translation entry point called from the message listener.
 * Handles cache lookup, tier selection, API call, and cache storage.
 */
export async function translate(req: TranslationRequest): Promise<TranslationResponse> {
  const { text, targetLang, isPro } = req;

  // --- Cache lookup ---
  const cached = await getCached(targetLang, text);
  if (cached) {
    return {
      translatedText: cached.translatedText,
      tier: cached.tier,
      fromCache: true,
    };
  }

  // --- Tier selection & translation ---
  let translatedText: string;
  let tier: 1 | 2 | 3;

  if (!isPro) {
    // Free: Tier 1 → fallback Tier 2
    try {
      translatedText = await translateWithGoogle(text, targetLang);
      tier = 1;
    } catch (err) {
      console.warn('[SubtitleAI] Tier 1 failed, falling back to Tier 2:', err);
      translatedText = await translateWithGeminiFlash(text, targetLang);
      tier = 2;
    }
  } else {
    // Pro: Tier 2 → Tier 3 (if preferred) → fallback Tier 1
    try {
      if (req.isPro) {
        translatedText = await translateWithGeminiFlash(text, targetLang);
        tier = 2;
      } else {
        throw new Error('Skip to next tier');
      }
    } catch {
      try {
        translatedText = await translateWithGeminiPro(text, targetLang);
        tier = 3;
      } catch (err) {
        console.warn('[SubtitleAI] Pro tiers failed, falling back to Tier 1:', err);
        translatedText = await translateWithGoogle(text, targetLang);
        tier = 1;
      }
    }
  }

  // --- Cache the result ---
  await setCached(targetLang, text, { translatedText, tier });

  return { translatedText, tier, fromCache: false };
}
