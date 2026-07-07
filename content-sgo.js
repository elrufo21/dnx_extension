const STORAGE_KEY = "sgoDxnCapture";
const MAX_CAPTURE_AGE_MS = 2 * 60 * 1000;

function deliver(payload) {
  if (!payload?.lines?.length) return;
  window.postMessage({ type: "SGO_DXN_CAPTURE", payload }, window.location.origin);
}

function deliverStored() {
  chrome.storage.local.get(STORAGE_KEY, (result) => {
    const payload = readStoredPayload(result?.[STORAGE_KEY]);
    if (!payload) return;
    chrome.storage.local.remove(STORAGE_KEY);
    deliver(payload);
  });
}

function readStoredPayload(stored) {
  if (!stored?.payload || Date.now() - Number(stored.savedAt || 0) > MAX_CAPTURE_AGE_MS) {
    chrome.storage.local.remove(STORAGE_KEY);
    return null;
  }

  return stored.payload;
}

chrome.storage.local.get(STORAGE_KEY, (result) => {
  const payload = readStoredPayload(result?.[STORAGE_KEY]);
  if (!payload) return;
  chrome.storage.local.remove(STORAGE_KEY);
  deliver(payload);
});

chrome.runtime.onMessage.addListener((message) => {
  if (message?.type !== "SGO_DXN_CAPTURE_DELIVER") return;
  chrome.storage.local.remove(STORAGE_KEY);
  deliver(message.payload);
});

window.addEventListener("message", (event) => {
  if (event.source !== window) return;
  if (event.data?.type !== "SGO_DXN_CAPTURE_READY") return;
  deliverStored();
});
