/**
 * @file src/shared/types.ts
 * @description Global TypeScript interfaces shared across all extension zones:
 *              background service worker, content scripts, and side panel.
 *              All chrome.runtime.sendMessage payloads must conform to these types.
 */

// ---------------------------------------------------------------------------
// Message Action Registry
// ---------------------------------------------------------------------------

export type MessageAction =
  | 'TRANSLATE_CHUNK'    // content → background: send a subtitle text batch
  | 'TRANSLATION_RESULT' // background → content: return translated text
  | 'UPDATE_SETTINGS'    // sidepanel → background: user changed preferences
  | 'GET_SETTINGS'       // any zone → background: fetch current user settings
  | 'SETTINGS_RESULT'    // background → requester: current settings payload
  | 'CHECK_PRO_STATUS'   // any zone → background: is this user subscribed?
  | 'PRO_STATUS_RESULT'; // background → requester: subscription boolean

// ---------------------------------------------------------------------------
// Translation Tiers
// ---------------------------------------------------------------------------

/** Which translation engine was used for a given result */
export type TranslationTier = 1 | 2 | 3;

// ---------------------------------------------------------------------------
// Individual Message Shapes
// ---------------------------------------------------------------------------

export interface TranslateChunkMessage {
  action: 'TRANSLATE_CHUNK';
  payload: {
    /** Raw subtitle text accumulated over a 3–5 second window */
    text: string;
    /** ISO 639-1 target language code, e.g. "es", "fr", "hi" */
    targetLang: string;
    /** Optional: used to namespace cache keys per video */
    videoId?: string;
  };
}

export interface TranslationResultMessage {
  action: 'TRANSLATION_RESULT';
  payload: {
    originalText: string;
    translatedText: string;
    /** 1 = Google Translate, 2 = Gemini Flash Lite, 3 = Gemini Pro / Whisper */
    tier: TranslationTier;
    fromCache: boolean;
  };
}

export interface UpdateSettingsMessage {
  action: 'UPDATE_SETTINGS';
  payload: Partial<UserSettings>;
}

export interface GetSettingsMessage {
  action: 'GET_SETTINGS';
}

export interface SettingsResultMessage {
  action: 'SETTINGS_RESULT';
  payload: UserSettings;
}

export interface CheckProStatusMessage {
  action: 'CHECK_PRO_STATUS';
}

export interface ProStatusResultMessage {
  action: 'PRO_STATUS_RESULT';
  payload: {
    isPro: boolean;
  };
}

/** Union of all valid messages that can be sent via chrome.runtime.sendMessage */
export type ExtensionMessage =
  | TranslateChunkMessage
  | TranslationResultMessage
  | UpdateSettingsMessage
  | GetSettingsMessage
  | SettingsResultMessage
  | CheckProStatusMessage
  | ProStatusResultMessage;

// ---------------------------------------------------------------------------
// User Settings
// ---------------------------------------------------------------------------

export interface UserSettings {
  /** ISO 639-1 target language code */
  targetLanguage: string;
  /** Overlay subtitle font size in pixels */
  fontSize: number;
  /** Whether extension is enabled on the current tab */
  enabled: boolean;
  /** AI tier preference for Pro users */
  preferredTier: TranslationTier;
}

export const DEFAULT_SETTINGS: UserSettings = {
  targetLanguage: 'en',
  fontSize: 18,
  enabled: true,
  preferredTier: 1,
};

// ---------------------------------------------------------------------------
// Cache Entry
// ---------------------------------------------------------------------------

export interface CacheEntry {
  translatedText: string;
  tier: TranslationTier;
  /** Unix timestamp (ms) when this entry expires */
  expiresAt: number;
}
