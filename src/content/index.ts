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

async function loadSettings(): Promise<UserSettings> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage({ action: 'GET_SETTINGS' } as ExtensionMessage, (res) => {
      if (res?.payload) resolve(res.payload as UserSettings);
      else resolve(DEFAULT_SETTINGS);
    });
  });
}

async function init() {
  if (isInitialized) return;

  settings = await loadSettings();
  if (!settings.enabled) return;

  const platform = detectPlatform();
  const scraper = createScraper(platform);
  const overlay = createOverlay();

  if (!overlay) {
    // No video found yet — retry (SPA navigation)
    setTimeout(init, 2000);
    return;
  }

  isInitialized = true;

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
        if (response?.payload?.translatedText) {
          overlay.show(response.payload.translatedText);
          overlay.updateFontSize(settings.fontSize);
        }
      },
    );
  });

  scraper.start((subtitleText) => {
    batcher.add(subtitleText);
  });

  // Listen for storage changes in real time (e.g. from Side Panel)
  chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'sync' && changes[SETTINGS_STORAGE_KEY]?.newValue) {
      settings = changes[SETTINGS_STORAGE_KEY].newValue;
      overlay.updateFontSize(settings.fontSize);
      if (!settings.enabled) {
        overlay.hide();
        scraper.stop();
        batcher.destroy();
        isInitialized = false;
      }
    }
  });

  // Also listen for runtime messages from the side panel
  chrome.runtime.onMessage.addListener((message: ExtensionMessage) => {
    if (message.action === 'SETTINGS_RESULT' && message.payload) {
      settings = message.payload;
      overlay.updateFontSize(settings.fontSize);
      if (!settings.enabled) {
        overlay.hide();
        scraper.stop();
        batcher.destroy();
        isInitialized = false;
      }
    }
  });
}

// Start immediately; SPA retry is built into init()
init();

