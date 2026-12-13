/* Legra UFOPA — Script do Popup
   Sincroniza tema e tamanho de fonte com chrome.storage.local para refletir
   em tempo real em todas as abas abertas da UFOPA. */

(() => {
  "use strict";

  const THEME_KEY = "sigaa-ux-theme";
  const FONT_KEY = "sigaa-ux-font-scale";
  const FONT_STEPS = [0.9, 1, 1.1, 1.2, 1.3];

  const storage =
    typeof chrome !== "undefined" && chrome.storage && chrome.storage.local
      ? chrome.storage.local
      : null;

  let currentTheme = "light";
  let currentScale = 1;

  const versionEl = document.getElementById("popup-version");
  const fontValueEl = document.getElementById("font-value");
  const statusEl = document.getElementById("popup-status");
  const themeButtons = Array.from(document.querySelectorAll(".popup-seg-btn[data-theme]"));
  const decBtn = document.getElementById("font-dec");
  const resetBtn = document.getElementById("font-reset");
  const incBtn = document.getElementById("font-inc");

  if (versionEl && typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getManifest) {
    try {
      const version = chrome.runtime.getManifest().version;
      if (version) versionEl.textContent = `v${version}`;
    } catch (_) {
      // mantém fallback do HTML
    }
  }

  function renderTheme(theme) {
    currentTheme = theme === "dark" || theme === "high-contrast" ? theme : "light";
    if (currentTheme === "light") {
      document.documentElement.removeAttribute("data-sigaa-ux-theme");
    } else {
      document.documentElement.setAttribute("data-sigaa-ux-theme", currentTheme);
    }
    themeButtons.forEach((btn) => {
      btn.setAttribute("aria-checked", String(btn.dataset.theme === currentTheme));
    });
  }

  function renderScale(scale) {
    const num = Number(scale);
    currentScale = FONT_STEPS.includes(num) ? num : 1;
    if (fontValueEl) {
      fontValueEl.textContent = `${Math.round(currentScale * 100)}%`;
    }
  }

  function notifyStatus(message) {
    if (!statusEl) return;
    statusEl.textContent = message;
  }

  function saveTheme(theme) {
    renderTheme(theme);
    if (storage) {
      storage.set({ [THEME_KEY]: currentTheme });
    }
    try {
      window.localStorage.setItem(THEME_KEY, currentTheme);
    } catch (_) {
      // ignora
    }
    notifyStatus("Tema atualizado");
  }

  function saveScale(scale) {
    renderScale(scale);
    if (storage) {
      storage.set({ [FONT_KEY]: currentScale });
    }
    try {
      window.localStorage.setItem(FONT_KEY, String(currentScale));
    } catch (_) {
      // ignora
    }
    notifyStatus(`Fonte ajustada (${Math.round(currentScale * 100)}%)`);
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => saveTheme(btn.dataset.theme));
  });

  if (decBtn) {
    decBtn.addEventListener("click", () => {
      const idx = Math.max(0, FONT_STEPS.indexOf(currentScale) - 1);
      saveScale(FONT_STEPS[idx]);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => saveScale(1));
  }

  if (incBtn) {
    incBtn.addEventListener("click", () => {
      const idx = Math.min(FONT_STEPS.length - 1, FONT_STEPS.indexOf(currentScale) + 1);
      saveScale(FONT_STEPS[idx]);
    });
  }

  // Carrega preferências salvas
  if (storage) {
    storage.get([THEME_KEY, FONT_KEY], (data) => {
      const d = data || {};
      renderTheme(d[THEME_KEY] || "light");
      renderScale(d[FONT_KEY] || 1);
    });
  } else {
    try {
      renderTheme(window.localStorage.getItem(THEME_KEY) || "light");
      renderScale(window.localStorage.getItem(FONT_KEY) || 1);
    } catch (_) {
      renderTheme("light");
      renderScale(1);
    }
  }
})();
