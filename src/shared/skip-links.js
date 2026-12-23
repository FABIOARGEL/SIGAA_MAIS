/* Legra UFOPA — Barra de Atalhos de Acessibilidade (Skip Links · e-MAG / WCAG)
   Aparece no topo apenas enquanto o foco do teclado está dentro da barra
   (:focus-within) e desaparece automaticamente ao sair dela.
   Atalhos diretos: Alt + 1 (Conteúdo), Alt + 2 (Menu), Alt + 3 (Busca), Alt + 4 (Início). */

(() => {
  "use strict";

  const BAR_ID = "sigaa-ux-skip-links";
  const LIVE_ID = "sigaa-ux-skip-live";

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const style = window.getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && el.getClientRects().length > 0;
  }

  function announce(message) {
    let live = document.getElementById(LIVE_ID);
    if (!live && document.body) {
      live = document.createElement("div");
      live.id = LIVE_ID;
      live.className = "sigaa-ux-sr-only";
      live.setAttribute("role", "status");
      live.setAttribute("aria-live", "polite");
      live.setAttribute("aria-atomic", "true");
      document.body.appendChild(live);
    }
    if (live) {
      live.textContent = "";
      window.requestAnimationFrame(() => {
        live.textContent = message;
      });
    }
  }

  function focusTarget(el, announceText) {
    if (!el) return false;
    const isFocusable =
      el.matches("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]") &&
      el.getAttribute("tabindex") !== "-1";

    if (!isFocusable) {
      el.setAttribute("tabindex", "-1");
    }

    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try {
      el.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    } catch (_) {
      el.scrollIntoView();
    }

    try {
      el.focus({ preventScroll: true });
    } catch (_) {
      el.focus();
    }

    if (announceText) announce(announceText);
    return true;
  }

  function findMainContent() {
    return (
      document.querySelector("#conteudo") ||
      document.querySelector("#corpo") ||
      document.querySelector("#portal-docente") ||
      document.querySelector("#formAva") ||
      document.querySelector("main, [role='main']") ||
      document.querySelector("form")
    );
  }

  function findMenuTarget() {
    const candidates = [
      "#menu-dropdown .sigaa-ux-menu-control",
      ".sigaa-ux-global-menu .sigaa-ux-menu-control",
      ".sigaa-ux-public-nav .sigaa-ux-menu-control",
      ".sigaa-ux-sigrh-pub-nav .sigaa-ux-menu-control",
      ".sigaa-ux-sipac-pub-nav .sigaa-ux-menu-control",
      "#sigaa-ux-ava-desktop-menu a, #sigaa-ux-ava-desktop-menu button",
      "#barraEsquerda a, #barraEsquerda button",
      ".sigaa-ux-sipac-menu a, .sigaa-ux-sipac-menu button",
      ".sigaa-ux-mobile-menu-toggle",
      ".sigaa-ux-public-mobile-toggle",
      ".sigaa-ux-sigrh-pub-mobile-toggle",
      ".sigaa-ux-sipac-pub-mobile-toggle"
    ];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (isVisible(el)) return el;
    }
    return document.querySelector("#menu-dropdown, .sigaa-ux-global-menu, .sigaa-ux-public-nav, .sigaa-ux-sigrh-pub-nav, .sigaa-ux-sipac-pub-nav, #barraEsquerda");
  }

  function findSearchTarget() {
    const candidates = [
      ".sigaa-ux-desktop-search-input",
      ".sigaa-ux-public-search-input",
      ".sigaa-ux-sigrh-pub-search-input",
      ".sigaa-ux-sipac-pub-search-input",
      ".sigaa-ux-drawer-search input",
      ".sigaa-ux-public-drawer-search-input",
      ".sigaa-ux-menu-search-input",
      "#sigaa-ux-menu-search",
      '#conteudo input[type="search"]',
      '#corpo input[type="search"]',
      '#conteudo input[type="text"]',
      '#corpo input[type="text"]'
    ];
    for (const sel of candidates) {
      const el = document.querySelector(sel);
      if (isVisible(el)) return el;
    }
    const mobileToggle = document.querySelector(".sigaa-ux-mobile-menu-toggle, .sigaa-ux-public-mobile-toggle, .sigaa-ux-sigrh-pub-mobile-toggle, .sigaa-ux-sipac-pub-mobile-toggle");
    if (isVisible(mobileToggle)) return mobileToggle;
    return null;
  }

  function getHomeUrl() {
    const host = window.location.hostname;
    const path = window.location.pathname || "";
    if (path.includes("verTelaLogin.do") || path.includes("logar.do") || path.includes("logon.do")) {
      return "";
    }
    if (
      path.startsWith("/sigaa/public/") ||
      path.startsWith("/sigaa/documentos/") ||
      path.startsWith("/sigaa/link/public/")
    ) {
      return "/sigaa/public/home.jsf";
    }
    if (host === "sigrh.ufopa.edu.br") {
      return path.startsWith("/sigrh/public/") ? "/sigrh/public/home.jsf" : "/sigrh/";
    }
    if (host === "sipac.ufopa.edu.br") {
      return path.startsWith("/public/") ? "/public/jsp/portal.jsf?modo=classico" : "/sipac/portal_aluno/index.jsf";
    }
    if (host === "sigadmin.ufopa.edu.br") return "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf";
    return "/sigaa/portais/discente/discente.jsf";
  }

  function shouldSkip() {
    if (window.self !== window.top) return true;
    if (!document.body) return true;
    if (document.getElementById(BAR_ID)) return true;
    if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return true;
    const hasActiveClass = Array.from(document.body.classList).some((cls) => cls.startsWith("sigaa-ux-"));
    return !hasActiveClass;
  }

  function makeItem(label, keyNum, onActivate, href) {
    const el = document.createElement(href ? "a" : "button");
    el.className = "sigaa-ux-skip-item";
    el.setAttribute("accesskey", String(keyNum));
    if (href) {
      el.href = href;
    } else {
      el.type = "button";
    }

    const textSpan = document.createElement("span");
    textSpan.className = "sigaa-ux-skip-label";
    textSpan.textContent = label;

    const keySpan = document.createElement("kbd");
    keySpan.className = "sigaa-ux-skip-key";
    keySpan.setAttribute("aria-hidden", "true");
    keySpan.textContent = String(keyNum);

    el.append(textSpan, keySpan);

    if (onActivate) {
      el.addEventListener("click", (event) => {
        if (!href) event.preventDefault();
        onActivate();
      });
    }
    return el;
  }

  function triggerSearch() {
    const target = findSearchTarget();
    if (!target) return;
    if (
      target.classList.contains("sigaa-ux-mobile-menu-toggle") ||
      target.classList.contains("sigaa-ux-public-mobile-toggle") ||
      target.classList.contains("sigaa-ux-sigrh-pub-mobile-toggle") ||
      target.classList.contains("sigaa-ux-sipac-pub-mobile-toggle")
    ) {
      target.click();
      window.setTimeout(() => {
        const drawerInput = document.querySelector(".sigaa-ux-drawer-search input, .sigaa-ux-public-drawer-search-input");
        if (drawerInput) focusTarget(drawerInput, "Busca do menu aberta");
      }, 120);
    } else {
      focusTarget(target, "Foco movido para a busca");
    }
  }

  function buildBar() {
    if (shouldSkip()) return;

    const nav = document.createElement("nav");
    nav.id = BAR_ID;
    nav.className = "sigaa-ux-skip-links";
    nav.setAttribute("aria-label", "Atalhos de acessibilidade");

    const actions = {};
    const homeUrl = getHomeUrl();
    const isLogin = !homeUrl;

    // 1. Conteúdo principal
    actions["1"] = () => focusTarget(findMainContent(), "Foco movido para o conteúdo principal");
    nav.appendChild(makeItem("Conteúdo", 1, actions["1"]));

    // 2. Menu de navegação (fora do login)
    if (!isLogin) {
      actions["2"] = () => focusTarget(findMenuTarget(), "Foco movido para o menu de navegação");
      nav.appendChild(makeItem("Menu", 2, actions["2"]));
    }

    // 3. Busca (fora do login)
    if (!isLogin) {
      actions["3"] = triggerSearch;
      nav.appendChild(makeItem("Busca", 3, actions["3"]));
    }

    // 4. Página inicial (fora do login)
    if (homeUrl) {
      actions["4"] = () => { window.location.href = homeUrl; };
      nav.appendChild(makeItem("Início", 4, null, homeUrl));
    }

    document.body.prepend(nav);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.contains(document.activeElement) && document.activeElement.blur) {
        document.activeElement.blur();
        return;
      }
      if (!event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      const fn = actions[event.key];
      if (!fn) return;
      event.preventDefault();
      fn();
    }, true);
  }

  function schedule() {
    buildBar();
    window.setTimeout(buildBar, 180);
    window.setTimeout(buildBar, 600);
    window.addEventListener("load", buildBar, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", schedule, { once: true });
  } else {
    schedule();
  }
})();
