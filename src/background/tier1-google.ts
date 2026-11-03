/**
 * @file src/background/tier1-google.ts
 * @description Tier 1 translation: Free Google Translate web API.
 *
 * Uses the undocumented but stable `translate.googleapis.com` endpoint.
 * - No API key required
 * - Handles basic sentence-to-sentence translation
 * - Instant response, no rate limits for normal usage
 * - Suitable for 95%+ of subtitle translation use cases
 *
 * Endpoint format:
 *   GET https://translate.googleapis.com/translate_a/single
 *     ?client=gtx
 *     &sl=auto          (source language: auto-detect)
 *     &tl={targetLang}  (target language)
 *     &dt=t             (return translated text)
 *     &q={encodedText}  (URL-encoded source text)
 *
 * Response shape: [[["translated","original",null,null,10]],null,"auto"]
 */

import { GOOGLE_TRANSLATE_ENDPOINT } from '@shared/constants';

/**
 * Translates text using the free Google Translate web API.
 * @param text - Source text to translate
 * @param targetLang - ISO 639-1 target language code
 * @returns Translated text string
 * @throws Error if the API call fails
 */
export async function translateWithGoogle(
  text: string,
  targetLang: string,
): Promise<string> {
  const params = new URLSearchParams({
    client: 'gtx',
    sl: 'auto',
    tl: targetLang,
    dt: 't',
    q: text,
  });

  const response = await fetch(`${GOOGLE_TRANSLATE_ENDPOINT}?${params}`);

  if (!response.ok) {
    throw new Error(`Google Translate API error: ${response.status}`);
  }

  // The response is a nested array. We extract all translated sentence segments.
  const data = await response.json();

  // data[0] is an array of [translatedChunk, originalChunk] pairs
  const translated: string = (data[0] as [string, string][])
    .map(([translatedChunk]) => translatedChunk)
    .join('');

  return translated;
}
