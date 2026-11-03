/**
 * @file src/sidepanel/hooks/useSettings.ts
 * @description React hook for reading and updating user settings.
 *
 * Settings are stored in chrome.storage.sync (synced across devices).
 * Changes are sent to the background service worker, which stores them
 * and can broadcast them to active content scripts.
 */

import { useState, useEffect, useCallback } from 'react';
import type { UserSettings, ExtensionMessage } from '../../shared/types';
import { DEFAULT_SETTINGS } from '../../shared/types';

export function useSettings() {
  const [settings, setSettings] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    chrome.runtime.sendMessage({ action: 'GET_SETTINGS' } as ExtensionMessage, (res) => {
      if (res?.payload) setSettings(res.payload as UserSettings);
      setLoading(false);
    });
  }, []);

  const updateSetting = useCallback(
    <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
      const updated = { ...settings, [key]: value };
      setSettings(updated);
      chrome.runtime.sendMessage({
        action: 'UPDATE_SETTINGS',
        payload: { [key]: value },
      } as ExtensionMessage);
    },
    [settings],
  );

  return { settings, updateSetting, loading };
}

