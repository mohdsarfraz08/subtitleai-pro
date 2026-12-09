/**
 * @file src/content/index.ts
 * @description Content script entry point.
 *
 * Lifecycle:
 * 1. Detect the video platform
 * 2. Load user settings from background
 * 3. Initialize the subtitle scraper (platform-specific)
 * 4. Initialize the batcher (groups subtitle lines into 4s chunks)
 * 5. Initialize the overlay (renders translated text on the video)
 * 6. Wire everything together: scraper → batcher → background → overlay
 *
 * This script runs at document_idle — the page DOM is fully loaded.
 * For SPAs (YouTube, Netflix), we wait for the video to mount.
 */

import { detectPlatform, createScraper } from './scraper';
import { createBatcher } from './batcher';
import { createOverlay } from './overlay';
import type { ExtensionMessage, UserSettings } from '../shared/types';
import { DEFAULT_SETTINGS } from '../shared/types';
import { SETTINGS_STORAGE_KEY } from '../shared/constants';

let settings: UserSettings = DEFAULT_SETTINGS;
let isInitialized = false;
let activeScraper: ReturnType<typeof createScraper> | null = null;
let activeBatcher: ReturnType<typeof createBatcher> | null = null;
let activeOverlay: ReturnType<typeof createOverlay> = null;
let initializationToken = 0;

async function loadSettings(): Promise<UserSettings> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'GET_SETTINGS' } as ExtensionMessage, (res) => {
      if (chrome.runtime.lastError) {
        console.error('[SubtitleAI] Unable to load settings:', chrome.runtime.lastError.message);
      }
      if (res?.payload) resolve(res.payload as UserSettings);
      else resolve(DEFAULT_SETTINGS);
    });
  });
}

async function init() {
  if (isInitialized) return;

  const token = ++initializationToken;
  settings = await loadSettings();
  if (token !== initializationToken || !settings.enabled) return;

  const platform = detectPlatform();
  const scraper = createScraper(platform);
  const overlay = createOverlay();

  if (!overlay) {
    // No video found yet — retry (SPA navigation)
    setTimeout(() => {
      if (token === initializationToken) void init();
    }, 2000);
    return;
  }

  isInitialized = true;
  activeScraper = scraper;
  activeOverlay = overlay;

  const batcher = createBatcher(async (chunk: string) => {
    // Send the subtitle chunk to the background service worker for translation
    chrome.runtime.sendMessage(
      {
        action: 'TRANSLATE_CHUNK',
        payload: {
          text: chunk,
          targetLang: settings.targetLanguage,
        },
      } as ExtensionMessage,
      (response) => {
        if (chrome.runtime.lastError) {
          console.error('[SubtitleAI] Translation message failed:', chrome.runtime.lastError.message);
          return;
        }
        if (response?.error) {
          console.error('[SubtitleAI Background] Translation failed:', response.error);
          return;
        }
        if (response?.payload?.translatedText) {
          if (activeOverlay !== overlay) return;
          overlay.show(response.payload.translatedText);
          overlay.updateFontSize(settings.fontSize);
        }
      },
    );
  });
  activeBatcher = batcher;

  scraper.start((subtitleText) => {
    batcher.add(subtitleText);
  });
}

function stopCurrent() {
  initializationToken++;
  activeScraper?.stop();
  activeBatcher?.destroy();
  activeOverlay?.destroy();
  activeScraper = null;
  activeBatcher = null;
  activeOverlay = null;
  isInitialized = false;
}

function updateSettings(nextSettings: UserSettings) {
  settings = nextSettings;
  activeOverlay?.updateFontSize(settings.fontSize);
  if (!settings.enabled) {
    stopCurrent();
  } else if (!isInitialized) {
    void init();
  }
}

chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'sync' && changes[SETTINGS_STORAGE_KEY]?.newValue) {
    updateSettings(changes[SETTINGS_STORAGE_KEY].newValue as UserSettings);
  }
});

chrome.runtime.onMessage.addListener((message: ExtensionMessage) => {
  if (message.action === 'SETTINGS_RESULT' && message.payload) {
    updateSettings(message.payload);
  }
});

window.addEventListener('yt-navigate-finish', () => {
  if (detectPlatform() === 'youtube') {
    stopCurrent();
    void init();
  }
});

// Start immediately; retries and YouTube SPA navigation are handled above.
init();

