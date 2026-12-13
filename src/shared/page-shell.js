/* SIGAA MAIS — Shell Compartilhado de Subpáginas (JS)
   Centraliza meta viewport, cabeçalho institucional (#info-sistema),
   painel do usuário (#painel-usuario / #info-usuario / #menu-usuario)
   e inicialização de navegação mobile. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.PageShell = (() => {
  "use strict";

  const QUICK_ICONS = {
    "módulos": "app",
    "cx. postal": "mail",
    "abrir chamado": "clipboard",
    "menu discente": "graduation",
    "alterar senha": "shield"
  };

  function ensureViewport() {
    let viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport && document.head) {
      viewport = document.createElement("meta");
      viewport.name = "viewport";
      document.head.appendChild(viewport);
    }
    if (viewport) {
      viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
    }
  }

  function initHeader() {
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s) => document.querySelector(s);
    const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

    const systemHeader = safeQuery("#info-sistema");
    if (!systemHeader) return;

    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      if (makeIcon) {
        systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
      }
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  function initUserPanel() {
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s) => document.querySelector(s);
    const addClass = dom && dom.addClass ? dom.addClass : (el, ...cls) => { if (el) el.classList.add(...cls); };
    const makeSvg = icons && icons.makeSvg ? icons.makeSvg : null;

    addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

    const userInfo = safeQuery("#info-usuario");
    if (userInfo) {
      userInfo.classList.add("sigaa-ux-user-info");
      addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
      addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
      addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
    }

    const userMenu = safeQuery("#menu-usuario");
    if (!userMenu) return;

    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (!list) return;

    list.setAttribute("aria-label", "Ações rápidas do usuário");
    list.querySelectorAll(":scope > li").forEach((item) => {
      item.classList.add("sigaa-ux-user-action");
      const link = item.querySelector("a");
      if (!link) return;
      link.classList.add("sigaa-ux-user-action-link");

      if (makeSvg && !link.querySelector(".sigaa-ux-user-action-icon")) {
        const label = (link.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        const key = Object.keys(QUICK_ICONS).find((k) => label.includes(k));
        if (key) {
          link.prepend(makeSvg(QUICK_ICONS[key], "sigaa-ux-user-action-icon"));
        }
      }
    });
  }

  function init(options = {}) {
    if (!document.body) return;
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-page-shell");

    ensureViewport();
    initHeader();
    initUserPanel();

    if (
      options.mobileNav !== false &&
      window.SigaaUX &&
      window.SigaaUX.MobileNav &&
      typeof window.SigaaUX.MobileNav.init === "function"
    ) {
      window.SigaaUX.MobileNav.init();
    }
  }

  return { ensureViewport, initHeader, initUserPanel, init };
})();
