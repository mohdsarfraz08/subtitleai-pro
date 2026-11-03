/**
 * @file src/background/types.ts
 * @description Types specific to the background service worker.
 */

export interface TranslationRequest {
  text: string;
  targetLang: string;
  videoId?: string;
  isPro: boolean;
}

export interface TranslationResponse {
  translatedText: string;
  tier: 1 | 2 | 3;
  fromCache: boolean;
}
