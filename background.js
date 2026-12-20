// FormDeck Manifest V3 Background Service Worker
// Clicking the toolbar icon opens Chrome's native Side Panel so mic & webcam work reliably on every website.

chrome.runtime.onInstalled.addListener(() => {
  if (chrome.sidePanel?.setPanelBehavior) {
    chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true }).catch(() => {});
  }
});

chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id && chrome.sidePanel?.open) {
    try {
      await chrome.sidePanel.open({ tabId: tab.id });
    } catch {
      // Fallback ignored on restricted chrome:// tabs
    }
  }
});
