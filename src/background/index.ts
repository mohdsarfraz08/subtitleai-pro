/**
 * @file src/background/index.ts
 * @description Service Worker entry point — the central nervous system.
 *
 * Responsibilities:
 * 1. Listen for messages from content scripts and side panel
 * 2. Route TRANSLATE_CHUNK requests through the translation orchestrator
 * 3. Route settings reads/writes to chrome.storage.sync
 * 4. Route Pro status checks to the payment module
 * 5. Open the side panel when the extension icon is clicked
 *
 * This file is intentionally thin — it only wires up listeners.
 * All business logic lives in the dedicated modules (cache, translator, payment).
 */

import { translate } from './translator';
import { initPayment, checkProStatus, openPaymentPage } from './payment';
import type { ExtensionMessage, UserSettings } from '../shared/types';
import { DEFAULT_SETTINGS } from '../shared/types';
import { SETTINGS_STORAGE_KEY } from '../shared/constants';

// ---------------------------------------------------------------------------
// Initialization
// ---------------------------------------------------------------------------

initPayment();

// ---------------------------------------------------------------------------
// Side Panel: Open on extension icon click
// ---------------------------------------------------------------------------

chrome.action.onClicked.addListener((tab) => {
  if (tab.id) {
    chrome.sidePanel.open({ tabId: tab.id });
  }
});

// ---------------------------------------------------------------------------
// Message Router
// ---------------------------------------------------------------------------

chrome.runtime.onMessage.addListener(
  (message: ExtensionMessage, _sender, sendResponse) => {
    handleMessage(message).then(sendResponse).catch((err) => {
      console.error('[SubtitleAI Background] Error handling message:', err);
      sendResponse({ error: String(err) });
    });
    // Return true to keep the message channel open for async responses
    return true;
  },
);

async function handleMessage(message: ExtensionMessage): Promise<unknown> {
  switch (message.action) {
    case 'TRANSLATE_CHUNK': {
      const { text, targetLang, videoId } = message.payload;
      const isPro = await checkProStatus();

      const result = await translate({ text, targetLang, videoId, isPro });

      return {
        action: 'TRANSLATION_RESULT',
        payload: {
          originalText: text,
          translatedText: result.translatedText,
          tier: result.tier,
          fromCache: result.fromCache,
        },
      };
    }

    case 'GET_SETTINGS': {
      const stored = await chrome.storage.sync.get(SETTINGS_STORAGE_KEY);
      const settings = stored[SETTINGS_STORAGE_KEY] ?? DEFAULT_SETTINGS;
      return { action: 'SETTINGS_RESULT', payload: settings };
    }

    case 'UPDATE_SETTINGS': {
      const stored = await chrome.storage.sync.get(SETTINGS_STORAGE_KEY);
      const current = stored[SETTINGS_STORAGE_KEY] ?? DEFAULT_SETTINGS;
      const updated = { ...current, ...message.payload };
      await chrome.storage.sync.set({ [SETTINGS_STORAGE_KEY]: updated });
      return { action: 'SETTINGS_RESULT', payload: updated };
    }

    case 'CHECK_PRO_STATUS': {
      const isPro = await checkProStatus();
      return { action: 'PRO_STATUS_RESULT', payload: { isPro } };
    }

    default: {
      // Handle OPEN_PAYMENT_PAGE from ProUpgrade component
      const msg = message as { action: string };
      if (msg.action === 'OPEN_PAYMENT_PAGE') {
        openPaymentPage();
        return { success: true };
      }
      throw new Error(`Unknown message action: ${msg.action}`);
    }
  }
}

