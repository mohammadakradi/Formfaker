// Background Service Worker
chrome.runtime.onInstalled.addListener(() => {
  console.log('Form Faker extension installed');
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
  // Open popup (default behavior)
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'log') {
    console.log('Content script log:', request.message);
  }
  return true;
});
