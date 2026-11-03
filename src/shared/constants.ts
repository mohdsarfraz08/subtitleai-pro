/**
 * @file src/shared/constants.ts
 * @description Shared constants used across background, content, and side panel.
 */

/** Cache TTL: translated entries expire after 24 hours */
export const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

/** Max number of cache entries before LRU eviction kicks in */
export const CACHE_MAX_ENTRIES = 500;

/** Subtitle batching window in milliseconds (3–5 seconds) */
export const BATCH_WINDOW_MS = 4000;

/** Minimum characters to trigger a translation request */
export const MIN_CHUNK_LENGTH = 5;

/** DOM element ID for the subtitle overlay div */
export const OVERLAY_ELEMENT_ID = 'subtitleai-overlay';

/** chrome.storage key for user settings */
export const SETTINGS_STORAGE_KEY = 'subtitleai_settings';

/** chrome.storage namespace prefix for cache entries */
export const CACHE_KEY_PREFIX = 'translate:';

/**
 * Google Translate web API endpoint.
 * This is the undocumented but stable endpoint used by the Google Translate
 * web app. It requires no API key and handles basic sentence translation.
 * Format: /single?client=gtx&sl=auto&tl={targetLang}&dt=t&q={encodedText}
 */
export const GOOGLE_TRANSLATE_ENDPOINT =
  'https://translate.googleapis.com/translate_a/single';

/** Gemini Flash Lite model name (free tier, fast, contextual) */
export const GEMINI_FLASH_LITE_MODEL = 'gemini-1.5-flash-8b';

/** Gemini Pro model name (Pro tier, high accuracy) */
export const GEMINI_PRO_MODEL = 'gemini-1.5-pro';
