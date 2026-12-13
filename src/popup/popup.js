/* Legra UFOPA — Script do Popup */

(() => {
  "use strict";

  const versionEl = document.getElementById("popup-version");

  if (versionEl && typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getManifest) {
    try {
      const version = chrome.runtime.getManifest().version;
      if (version) versionEl.textContent = `v${version}`;
    } catch (_) {
      // mantém fallback do HTML
    }
  }
})();
