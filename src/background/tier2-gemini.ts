/**
 * @file src/background/tier2-gemini.ts
 * @description Tier 2 translation: Google Gemini Flash Lite via GenAI SDK.
 *
 * Used for contextual translation where Tier 1 (basic Google Translate)
 * may produce awkward results — e.g. slang, idioms, technical jargon,
 * culturally-specific phrases.
 *
 * Model: gemini-1.5-flash-8b (fast, cheap, free-tier eligible)
 * Free tier limits (as of late 2026): ~1500 RPD, 15 RPM
 *
 * The prompt is engineered to:
 * 1. Produce ONLY the translated text (no explanations)
 * 2. Preserve punctuation and subtitle formatting
 * 3. Handle incomplete sentences (subtitle chunks may be mid-sentence)
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_FLASH_LITE_MODEL } from '@shared/constants';

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error('VITE_GEMINI_API_KEY is not set');
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

const SYSTEM_PROMPT = `You are a professional subtitle translator. Your job is to translate subtitle text accurately, preserving the natural spoken tone, slang, idioms, and cultural nuances.

Rules:
- Output ONLY the translated text. No explanations, no alternatives, no metadata.
- Preserve all punctuation and formatting.
- If the input is an incomplete sentence (subtitle chunk), translate it as-is.
- Never add quotation marks around the translation.`;

/**
 * Translates text using Gemini Flash Lite for contextual accuracy.
 * @param text - Source subtitle text
 * @param targetLang - ISO 639-1 target language code
 * @returns Translated text string
 */
export async function translateWithGeminiFlash(
  text: string,
  targetLang: string,
): Promise<string> {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({
    model: GEMINI_FLASH_LITE_MODEL,
    systemInstruction: SYSTEM_PROMPT,
  });

  const prompt = `Translate the following subtitle text to ${targetLang}:\n\n${text}`;
  const result = await model.generateContent(prompt);
  const response = result.response;
  return response.text().trim();
}
