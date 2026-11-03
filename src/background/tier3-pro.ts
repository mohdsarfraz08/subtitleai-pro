/**
 * @file src/background/tier3-pro.ts
 * @description Tier 3 translation: High-accuracy models for Pro subscribers.
 *
 * Available engines:
 * - Gemini Pro (gemini-1.5-pro): Highest accuracy for complex/technical content
 * - OpenAI Whisper: Real-time audio-to-text transcription (future feature)
 *
 * This tier is only invoked for Pro users and complex content (long sentences,
 * technical vocabulary, or when Tier 2 returns a low-confidence result).
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_PRO_MODEL } from '@shared/constants';

let genAI: GoogleGenerativeAI | null = null;

function getGenAI(): GoogleGenerativeAI {
  if (!genAI) {
    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    if (!apiKey) throw new Error('VITE_GEMINI_API_KEY is not set');
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
}

const SYSTEM_PROMPT = `You are an expert subtitle translator with deep knowledge of multiple languages, cultural contexts, technical terminology, and entertainment industry conventions.

Translate the provided subtitle text with maximum accuracy:
- Preserve the speaker's tone, register (formal/informal), and emotional nuance
- Handle domain-specific terminology (medical, legal, technical, pop culture) correctly
- Account for cultural references and adapt them naturally to the target language
- Output ONLY the translated text with no additional commentary`;

/**
 * Translates using Gemini Pro for maximum accuracy (Pro tier).
 */
export async function translateWithGeminiPro(
  text: string,
  targetLang: string,
): Promise<string> {
  const ai = getGenAI();
  const model = ai.getGenerativeModel({
    model: GEMINI_PRO_MODEL,
    systemInstruction: SYSTEM_PROMPT,
  });

  const prompt = `Translate to ${targetLang} (preserve subtitle format):\n\n${text}`;
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
}
