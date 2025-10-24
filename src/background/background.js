// Background service worker for Chrome extension
console.log("Background service worker loaded");

// Ensure chrome APIs are available
if (typeof chrome === "undefined") {
  console.error("Chrome APIs not available");
}

// Note: Extension icon now opens popup (defined in manifest.json)
// No need for onClicked handler anymore

// Listen for messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "openViewer") {
    // Open new tab with viewer
    chrome.tabs.create(
      {
        url: chrome.runtime.getURL("index.html"),
      },
      (tab) => {
        // Store media data for the new tab
        chrome.storage.local.set({
          [`media_${tab.id}`]: {
            media: request.media,
            sourceUrl: request.sourceUrl,
            timestamp: Date.now(),
          },
        });
        sendResponse({ success: true, tabId: tab.id });
      }
    );
    return true; // Keep message channel open for async response
  }

  if (request.action === "getMediaData") {
    // Retrieve media data for current tab
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tabId = tabs[0].id;
      chrome.storage.local.get([`media_${tabId}`], (result) => {
        const data = result[`media_${tabId}`];
        if (data) {
          sendResponse({ success: true, data });
          // Clean up storage after retrieving
          chrome.storage.local.remove([`media_${tabId}`]);
        } else {
          sendResponse({ success: false, error: "No data found" });
        }
      });
    });
    return true;
  }
});

// Clean up old storage data (older than 1 hour)
chrome.alarms.create("cleanupStorage", { periodInMinutes: 60 });
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "cleanupStorage") {
    chrome.storage.local.get(null, (items) => {
      const now = Date.now();
      const keysToRemove = [];
      Object.keys(items).forEach((key) => {
        if (key.startsWith("media_") && items[key].timestamp) {
          if (now - items[key].timestamp > 3600000) {
            // 1 hour
            keysToRemove.push(key);
          }
        }
      });
      if (keysToRemove.length > 0) {
        chrome.storage.local.remove(keysToRemove);
      }
    });
  }
});
