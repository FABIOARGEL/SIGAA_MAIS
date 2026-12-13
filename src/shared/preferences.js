/* SIGAA UX — Preferências de Tema e Tamanho de Fonte
   Controla A+ / A- no cabeçalho e adiciona seletor de tema
   (Claro, Modo Escuro e Alto Contraste) com persistência em localStorage. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.Preferences = (() => {
  "use strict";

  const THEME_KEY = "sigaa-ux-theme";
  const FONT_KEY = "sigaa-ux-font-scale";
  const FONT_STEPS = [0.9, 1, 1.1, 1.2, 1.3];
  const THEMES = [
    { id: "light", label: "Claro (Padrão)", icon: "sun" },
    { id: "dark", label: "Modo Escuro", icon: "moon" },
    { id: "high-contrast", label: "Alto Contraste", icon: "contrast" }
  ];

  function getSavedTheme() {
    try {
      const value = window.localStorage.getItem(THEME_KEY);
      return value === "dark" || value === "high-contrast" ? value : "light";
    } catch (_) {
      return "light";
    }
  }

  function getSavedFontScale() {
    try {
      const raw = window.localStorage.getItem(FONT_KEY);
      const parsed = raw ? Number(raw) : 1;
      return FONT_STEPS.includes(parsed) ? parsed : 1;
    } catch (_) {
      return 1;
    }
  }

  function syncExtStorage(key, value) {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) {
      try {
        chrome.storage.local.set({ [key]: value });
      } catch (_) {
        // Ignora erro de storage da extensão.
      }
    }
  }

  function applyTheme(theme, skipExtSync) {
    const root = document.documentElement;
    if (!root) return;
    if (theme === "dark" || theme === "high-contrast") {
      root.setAttribute("data-sigaa-ux-theme", theme);
    } else {
      root.removeAttribute("data-sigaa-ux-theme");
    }
    try {
      if (theme === "light") {
        window.localStorage.removeItem(THEME_KEY);
      } else {
        window.localStorage.setItem(THEME_KEY, theme);
      }
    } catch (_) {
      // Ignora erro de storage.
    }
    if (!skipExtSync) {
      syncExtStorage(THEME_KEY, theme === "dark" || theme === "high-contrast" ? theme : "light");
    }
  }

  function applyFontScale(scale, skipExtSync) {
    const root = document.documentElement;
    if (!root) return;
    if (scale === 1) {
      root.style.removeProperty("--sigaa-ux-font-scale");
      root.removeAttribute("data-sigaa-ux-font-scale");
    } else {
      root.style.setProperty("--sigaa-ux-font-scale", String(scale));
      root.setAttribute("data-sigaa-ux-font-scale", String(scale));
    }
    try {
      if (scale === 1) {
        window.localStorage.removeItem(FONT_KEY);
      } else {
        window.localStorage.setItem(FONT_KEY, String(scale));
      }
    } catch (_) {
      // Ignora erro de storage.
    }
    if (!skipExtSync) {
      syncExtStorage(FONT_KEY, scale);
    }
  }

  function stepFont(delta) {
    const current = getSavedFontScale();
    let idx = FONT_STEPS.indexOf(current);
    if (idx === -1) idx = FONT_STEPS.indexOf(1);
    const nextIdx = Math.max(0, Math.min(FONT_STEPS.length - 1, idx + delta));
    const next = FONT_STEPS[nextIdx];
    applyFontScale(next);
    return next;
  }

  function makeIcon(key, className) {
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    if (icons && typeof icons.makeSvg === "function") {
      return icons.makeSvg(key, className);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  function bindFontLinks(header, onScaleChange) {
    const links = Array.from(header.querySelectorAll("span.acessibilidade a"));
    links.forEach((link) => {
      if (link.dataset.sigaaUxFontBound === "1") return;
      const text = (link.textContent || "").trim().toUpperCase();
      const isIncrease = text === "A+";
      const isDecrease = text === "A-";
      if (!isIncrease && !isDecrease) return;

      link.dataset.sigaaUxFontBound = "1";
      link.setAttribute("role", "button");
      link.setAttribute(
        "aria-label",
        isIncrease ? "Aumentar tamanho da fonte" : "Diminuir tamanho da fonte"
      );
      link.setAttribute(
        "title",
        isIncrease ? "Aumentar fonte (A+)" : "Diminuir fonte (A-)"
      );

      link.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const nextScale = stepFont(isIncrease ? 1 : -1);
        if (typeof onScaleChange === "function") onScaleChange(nextScale);
      });
    });
  }

  function buildThemeControl(tools, options = {}) {
    if (!tools || (!options.allowMultiple && tools.querySelector(".sigaa-ux-theme-control"))) return null;

    const host = document.createElement("div");
    host.className = "sigaa-ux-theme-control";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sigaa-ux-theme-btn";
    btn.setAttribute("aria-haspopup", "menu");
    btn.setAttribute("aria-expanded", "false");
    btn.setAttribute("aria-label", "Tema e acessibilidade visual");

    const btnIconHost = document.createElement("span");
    btnIconHost.style.display = "inline-flex";
    const btnText = document.createElement("span");
    btnText.textContent = "Tema";
    btn.append(btnIconHost, btnText);

    const menu = document.createElement("div");
    menu.className = "sigaa-ux-theme-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Opções de tema e fonte");
    menu.hidden = true;

    const optionButtons = [];
    THEMES.forEach((item) => {
      const opt = document.createElement("button");
      opt.type = "button";
      opt.className = "sigaa-ux-theme-option";
      opt.setAttribute("role", "menuitemradio");
      opt.setAttribute("aria-checked", "false");
      opt.dataset.themeId = item.id;

      const left = document.createElement("span");
      left.className = "sigaa-ux-theme-option-left";
      left.append(makeIcon(item.icon), document.createTextNode(item.label));
      opt.append(left);

      opt.addEventListener("click", () => {
        applyTheme(item.id);
        syncUI();
        closeMenu(true);
      });

      menu.append(opt);
      optionButtons.push(opt);
    });

    host.append(btn, menu);

    function syncUI() {
      const activeTheme = getSavedTheme();
      const themeMeta = THEMES.find((t) => t.id === activeTheme) || THEMES[0];
      btnIconHost.replaceChildren(makeIcon(themeMeta.icon));
      btn.setAttribute("title", `Tema atual: ${themeMeta.label}`);

      optionButtons.forEach((opt) => {
        opt.setAttribute("aria-checked", opt.dataset.themeId === activeTheme ? "true" : "false");
      });
    }

    function openMenu() {
      menu.hidden = false;
      btn.setAttribute("aria-expanded", "true");
    }

    function closeMenu(restoreFocus) {
      if (menu.hidden) return;
      menu.hidden = true;
      btn.setAttribute("aria-expanded", "false");
      if (restoreFocus) btn.focus();
    }

    btn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (menu.hidden) {
        openMenu();
      } else {
        closeMenu(false);
      }
    });

    menu.addEventListener("keydown", (event) => {
      const items = optionButtons;
      const currentIdx = items.indexOf(document.activeElement);
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      } else if (event.key === "ArrowDown") {
        event.preventDefault();
        const next = items[(currentIdx + 1) % items.length];
        if (next) next.focus();
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        const prev = items[(currentIdx - 1 + items.length) % items.length];
        if (prev) prev.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (!host.contains(event.target)) closeMenu(false);
    });

    if (options.insertAtEnd) {
      tools.append(host);
    } else {
      const sessionTimer = tools.querySelector("#tempoSessao");
      const exitWrap = tools.querySelector(".sair-sistema");
      if (sessionTimer) {
        tools.insertBefore(host, sessionTimer);
      } else if (exitWrap) {
        tools.insertBefore(host, exitWrap);
      } else {
        tools.append(host);
      }
    }

    syncUI();
    return { syncUI };
  }

  function buildDrawerBar() {
    const bar = document.createElement("div");
    bar.className = "sigaa-ux-drawer-a11y";
    bar.setAttribute("aria-label", "Tamanho da fonte e tema");

    const fontGroup = document.createElement("div");
    fontGroup.className = "sigaa-ux-drawer-font-group";

    let controller = null;

    [
      { label: "A+", delta: 1, aria: "Aumentar tamanho da fonte" },
      { label: "A-", delta: -1, aria: "Diminuir tamanho da fonte" }
    ].forEach((cfg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-drawer-font-btn";
      btn.textContent = cfg.label;
      btn.setAttribute("aria-label", cfg.aria);
      btn.setAttribute("title", cfg.aria);
      btn.addEventListener("click", () => {
        stepFont(cfg.delta);
        if (controller) controller.syncUI();
      });
      fontGroup.append(btn);
    });

    bar.append(fontGroup);
    controller = buildThemeControl(bar, { allowMultiple: true, insertAtEnd: true });
    return bar;
  }

  function bindExtensionStorageSync(controller) {
    if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.local) return;
    try {
      chrome.storage.local.get([THEME_KEY, FONT_KEY], (data) => {
        if (!data) return;
        if (typeof data[THEME_KEY] === "string") {
          applyTheme(data[THEME_KEY], true);
        }
        if (data[FONT_KEY] !== undefined) {
          const parsed = Number(data[FONT_KEY]);
          if (FONT_STEPS.includes(parsed)) applyFontScale(parsed, true);
        }
        if (controller) controller.syncUI();
      });

      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return;
        if (changes[THEME_KEY]) {
          applyTheme(changes[THEME_KEY].newValue || "light", true);
          if (controller) controller.syncUI();
        }
        if (changes[FONT_KEY]) {
          const parsed = Number(changes[FONT_KEY].newValue);
          if (FONT_STEPS.includes(parsed)) applyFontScale(parsed, true);
        }
      });
    } catch (_) {
      // Ignora erro de storage da extensão.
    }
  }

  function init() {
    applyTheme(getSavedTheme(), true);
    applyFontScale(getSavedFontScale(), true);

    const header = document.querySelector("#info-sistema");
    const tools = header ? header.querySelector(".dir, .sigaa-ux-ava-header-tools, .sigaa-ux-header-tools") : null;
    const controller = tools ? buildThemeControl(tools) : null;
    if (header) {
      bindFontLinks(header, () => {
        if (controller) controller.syncUI();
      });
    }
    bindExtensionStorageSync(controller);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  return {
    init,
    buildDrawerBar,
    applyTheme,
    applyFontScale,
    stepFont,
    getSavedTheme,
    getSavedFontScale
  };
})();
