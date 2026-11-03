/**
 * @file src/popup/popup.ts
 * @description Popup script — opens the Chrome Side Panel when the user
 *              clicks the extension icon or the "Open Settings Panel" button.
 *
 * The popup is intentionally minimal. All meaningful UI lives in the
 * Side Panel to consolidate the user experience and monetization surface.
 */

document.getElementById('openPanel')?.addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (tab?.id) {
    await chrome.sidePanel.open({ tabId: tab.id });
    window.close();
  }
});

