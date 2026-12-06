/* SIGAA MAIS — AVA Core
   Constantes e helpers compartilhados do Ambiente da Disciplina. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaCore = (() => {
  "use strict";

  const BODY_ACTIVE = "sigaa-ux-ava-active";
  const MENU_OPEN = "sigaa-ux-ava-menu-open";
  const ASIDE_OPEN = "sigaa-ux-ava-aside-open";
  const MENU_COLLAPSED = "sigaa-ux-ava-menu-collapsed";
  const ASIDE_DESKTOP_COLLAPSED = "sigaa-ux-ava-aside-collapsed";
  const DRAWER_ACTIVE = "sigaa-ux-ava-drawer-open";
  const MOBILE_QUERY = "(max-width: 980px)";
  const GROUP_HEADERS = ".rich-panelbar-header, .rich-panelbar-header-act";
  const DISCLOSURE_HEADERS = `${GROUP_HEADERS}, .rich-stglpanel-header, #toggleDireita`;

  let generatedId = 0;

  function createUniqueId(prefix) {
    let candidate;
    do {
      generatedId += 1;
      candidate = `${prefix}-${generatedId}`;
    } while (document.getElementById(candidate));
    return candidate;
  }

  function isMobileViewport() {
    return Boolean(window.matchMedia && window.matchMedia(MOBILE_QUERY).matches);
  }

  function hasAvaStructure() {
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    if (!dom) return false;
    const { safeQuery } = dom;
    return Boolean(
      safeQuery("#baseLayout") &&
      safeQuery("#formMenu #barraEsquerda") &&
      safeQuery("#barraDireita") &&
      (safeQuery("#conteudo #formAva") || safeQuery("#conteudo form[action*='/ava/']")) &&
      (safeQuery("#menuTurmaVirtual") ||
        safeQuery("#formAcoesTurma") ||
        safeQuery("#painelDadosUsuario"))
    );
  }

  function isAvaContext() {
    return window.location.pathname.includes("/ava/") || hasAvaStructure();
  }

  function isRegionExpanded(element) {
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    if (!dom || !element || !dom.isVisible(element)) return false;
    return element.getBoundingClientRect().width > 1;
  }

  function setAttributeIfChanged(element, name, value) {
    if (element && element.getAttribute(name) !== String(value)) {
      element.setAttribute(name, String(value));
    }
  }

  function ensureViewport() {
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    const safeQuery = dom ? dom.safeQuery : (s) => document.querySelector(s);
    let viewport = safeQuery('meta[name="viewport"]');
    if (!viewport && document.head) {
      viewport = document.createElement("meta");
      viewport.name = "viewport";
      document.head.appendChild(viewport);
    }
    if (viewport) viewport.content = "width=device-width, initial-scale=1, viewport-fit=cover";
  }

  function deactivatePortalDecorators() {
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    if (!dom) return;
    const { safeQuery, safeQueryAll } = dom;
    const body = document.body;
    if (!body) return;

    body.classList.remove("sigaa-ux-discente-active");
    const system = safeQuery("#info-sistema");
    const portalBrand = system && safeQuery(".sigaa-ux-brand-copy", system);
    if (portalBrand && portalBrand.parentNode) {
      portalBrand.replaceWith(...Array.from(portalBrand.childNodes));
    }
    if (system) safeQueryAll(".sigaa-ux-brand-mark", system).forEach((mark) => mark.remove());

    const mobileNav = window.SigaaUX && window.SigaaUX.MobileNav;
    if (mobileNav && typeof mobileNav.destroy === "function") mobileNav.destroy();
    body.classList.remove("sigaa-ux-has-bottom-nav", "sigaa-ux-drawer-open", "sigaa-ux-mobile-menu-open");
  }

  return {
    BODY_ACTIVE,
    MENU_OPEN,
    ASIDE_OPEN,
    MENU_COLLAPSED,
    ASIDE_DESKTOP_COLLAPSED,
    DRAWER_ACTIVE,
    MOBILE_QUERY,
    GROUP_HEADERS,
    DISCLOSURE_HEADERS,
    createUniqueId,
    isMobileViewport,
    hasAvaStructure,
    isAvaContext,
    isRegionExpanded,
    setAttributeIfChanged,
    ensureViewport,
    deactivatePortalDecorators
  };
})();
