/* SIGAA MAIS — Redesign da Turma Virtual (Orquestrador).
   Progressive enhancement: preserva os nós e handlers acadêmicos JSF/RichFaces.
   Módulos: ava-core.js, ava-layout.js, ava-forms.js, ava-widgets.js. */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const core = window.SigaaUX && window.SigaaUX.AvaCore;
  const layout = window.SigaaUX && window.SigaaUX.AvaLayout;
  const forms = window.SigaaUX && window.SigaaUX.AvaForms;
  const widgets = window.SigaaUX && window.SigaaUX.AvaWidgets;
  const desktopMenu = window.SigaaUX && window.SigaaUX.AvaDesktopMenu;
  const breadcrumb = window.SigaaUX && window.SigaaUX.AvaBreadcrumb;
  if (!dom || !core || !layout || !forms || !widgets) return;

  const { safeQuery, safeQueryAll, isVisible } = dom;
  const {
    BODY_ACTIVE,
    MENU_OPEN,
    ASIDE_OPEN,
    MENU_COLLAPSED,
    ASIDE_DESKTOP_COLLAPSED,
    DRAWER_ACTIVE,
    DISCLOSURE_HEADERS,
    isMobileViewport,
    isAvaContext,
    setAttributeIfChanged,
    ensureViewport,
    deactivatePortalDecorators
  } = core;

  function syncToolbarState() {
    const toolbar = safeQuery("#sigaa-ux-ava-toolbar");
    if (!toolbar || !document.body) return;
    const mobile = isMobileViewport();
    safeQueryAll("[data-ava-toggle]", toolbar).forEach((button) => {
      const kind = button.dataset.avaKind;
      let expanded = false;
      if (mobile) expanded = document.body.classList.contains(button.dataset.avaToggle);
      else if (kind === "menu") expanded = !document.body.classList.contains(MENU_COLLAPSED);
      else expanded = !document.body.classList.contains(ASIDE_DESKTOP_COLLAPSED);
      setAttributeIfChanged(button, "aria-expanded", expanded);
    });
  }

  function focusFirstVisible(selector) {
    const target = safeQueryAll(selector).find((element) => isVisible(element));
    if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  }

  function lockDrawerScroll(locked) {
    document.body.classList.toggle(DRAWER_ACTIVE, locked);
  }

  function unlockMobileRootScroll() {
    if (!isMobileViewport()) return;
    [
      document.documentElement,
      document.body,
      safeQuery("#baseLayout"),
      safeQuery("#conteudo"),
      safeQuery("#scroll-wrapper")
    ].forEach((el) => {
      if (!el || !el.style) return;
      el.style.removeProperty("overflow");
      el.style.removeProperty("overflow-y");
      el.style.removeProperty("height");
      el.style.removeProperty("max-height");
      el.style.removeProperty("touch-action");
    });
  }

  function setTopLayerPopover(element, open) {
    if (!element) return;
    const canControlPopover = typeof element.showPopover === "function" &&
      typeof element.hidePopover === "function";
    if (!canControlPopover) return;

    try {
      const isOpen = element.matches(":popover-open");
      if (open && !isOpen) element.showPopover();
      if (!open && isOpen) element.hidePopover();
    } catch (_) {
      // CSS classes continuam como fallback nos navegadores sem suporte completo.
    }
  }

  function toggleMobileRegion(button) {
    const stateClass = button.dataset.avaToggle;
    if (!stateClass) return;
    const opening = !document.body.classList.contains(stateClass);
    setTopLayerPopover(safeQuery("#formMenu"), false);
    setTopLayerPopover(safeQuery("#barraDireita"), false);
    setTopLayerPopover(safeQuery("#sigaa-ux-ava-backdrop"), false);
    document.body.classList.remove(MENU_OPEN, ASIDE_OPEN);
    if (opening) document.body.classList.add(stateClass);
    if (opening) {
      const backdrop = safeQuery("#sigaa-ux-ava-backdrop");
      setTopLayerPopover(backdrop, true);
      const target = stateClass === MENU_OPEN
        ? safeQuery("#formMenu")
        : safeQuery("#barraDireita");
      setTopLayerPopover(target, true);
    }
    lockDrawerScroll(opening);
    syncToolbarState();

    if (opening) {
      window.requestAnimationFrame(() => {
        if (stateClass === MENU_OPEN) focusFirstVisible("#barraEsquerda .sigaa-ux-ava-drawer-close, #barraEsquerda .rich-panelbar-header, #barraEsquerda .rich-panelbar-header-act");
        else focusFirstVisible("#barraDireita .sigaa-ux-ava-drawer-close, #barraDireita .rich-stglpanel-header");
      });
    }
  }

  function closeMobileRegions(restoreFocus) {
    const hadMenu = document.body.classList.contains(MENU_OPEN);
    const hadAside = document.body.classList.contains(ASIDE_OPEN);
    document.body.classList.remove(MENU_OPEN, ASIDE_OPEN);
    setTopLayerPopover(safeQuery("#formMenu"), false);
    setTopLayerPopover(safeQuery("#barraDireita"), false);
    setTopLayerPopover(safeQuery("#sigaa-ux-ava-backdrop"), false);
    lockDrawerScroll(false);
    syncToolbarState();
    if (!restoreFocus) return;
    const selector = hadMenu
      ? '[data-ava-toggle="sigaa-ux-ava-menu-open"]'
      : (hadAside ? '[data-ava-toggle="sigaa-ux-ava-aside-open"]' : null);
    const button = selector && safeQuery(selector, safeQuery("#sigaa-ux-ava-toolbar"));
    if (button) button.focus({ preventScroll: true });
  }

  function adjustCollapsedDesktopCenter() {
    // O layout desktop é controlado pelo CSS Grid desta extensão; o layout legado
    // continua presente para os handlers JSF, mas não calcula mais as colunas visuais.
    syncToolbarState();
  }

  function toggleDesktopMenu(button) {
    const expanded = document.body.classList.toggle(MENU_COLLAPSED) === false;
    setAttributeIfChanged(button, "aria-expanded", expanded);
    button.title = expanded ? "Recolher menu da disciplina" : "Mostrar menu da disciplina";
    syncToolbarState();
  }

  function toggleDesktopAside(button) {
    const expanded = document.body.classList.toggle(ASIDE_DESKTOP_COLLAPSED) === false;
    setAttributeIfChanged(button, "aria-expanded", expanded);
    button.title = expanded ? "Recolher painel da disciplina" : "Mostrar painel da disciplina";
    syncToolbarState();
  }

  function handleToolbarToggle(button) {
    if (isMobileViewport()) toggleMobileRegion(button);
    else if (button.dataset.avaKind === "menu") toggleDesktopMenu(button);
    else toggleDesktopAside(button);
  }

  function bindInteractions(baseLayout) {
    if (baseLayout.dataset.sigaaUxAvaEvents === "bound") return;
    baseLayout.dataset.sigaaUxAvaEvents = "bound";

    document.addEventListener("click", (event) => {
      if (event.target.closest("#sigaa-ux-ava-backdrop")) {
        closeMobileRegions(true);
      }
    });

    baseLayout.addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-ava-toggle]");
      if (toggle && baseLayout.contains(toggle)) {
        handleToolbarToggle(toggle);
        return;
      }
      const close = event.target.closest("[data-ava-close]");
      if (close && baseLayout.contains(close)) {
        closeMobileRegions(true);
        return;
      }
      if (event.target.closest("#sigaa-ux-ava-backdrop")) {
        closeMobileRegions(true);
        return;
      }
      // Fechar somente após selecionar uma opção; cabeçalhos RichFaces apenas expandem grupos.
      if (isMobileViewport() && event.target.closest("#formMenu a")) {
        closeMobileRegions(false);
        return;
      }
      const accordionHeading = event.target.closest(".sigaa-ux-ava-news-toggle, .sigaa-ux-ava-topic-toggle");
      if (accordionHeading && baseLayout.contains(accordionHeading) && isMobileViewport()) {
        event.preventDefault();
        widgets.toggleAccordionHeading(accordionHeading);
        return;
      }
      const header = event.target.closest(DISCLOSURE_HEADERS);
      if (header && baseLayout.contains(header)) window.requestAnimationFrame(() => {
        widgets.decorateDisclosureHeaders();
        widgets.collapseSidePanelsOnMobile();
      });
    });

    baseLayout.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && (document.body.classList.contains(MENU_OPEN) || document.body.classList.contains(ASIDE_OPEN))) {
        event.preventDefault();
        closeMobileRegions(true);
        return;
      }
      if (event.key !== "Enter" && event.key !== " ") return;
      const accordionHeading = event.target.closest(".sigaa-ux-ava-news-toggle, .sigaa-ux-ava-topic-toggle");
      if (accordionHeading && isMobileViewport()) {
        event.preventDefault();
        if (!event.repeat) widgets.toggleAccordionHeading(accordionHeading);
        return;
      }
      const header = event.target.closest(DISCLOSURE_HEADERS);
      if (!header || !baseLayout.contains(header) || event.target.closest("button, a, input, select, textarea")) return;
      event.preventDefault();
      if (event.repeat) return;
      header.click();
      window.requestAnimationFrame(widgets.decorateDisclosureHeaders);
    });

    window.addEventListener("resize", () => {
      if (!isMobileViewport()) {
        closeMobileRegions(false);
        window.requestAnimationFrame(() => {
          adjustCollapsedDesktopCenter();
          widgets.expandSideSections();
          widgets.decorateDisclosureHeaders();
        });
      } else {
        window.requestAnimationFrame(() => {
          unlockMobileRootScroll();
          widgets.decorateMobileAccordions();
          widgets.collapseSidePanelsOnMobile();
        });
      }
      syncToolbarState();
    }, { passive: true });
  }

  function observeDynamicContent(baseLayout) {
    if (baseLayout.__sigaaUxAvaObserver) return;
    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        scheduled = false;
        layout.ensureContentLandmarks();
        forms.decorateFormControls();
        if (breadcrumb && typeof breadcrumb.ensureBreadcrumb === "function") breadcrumb.ensureBreadcrumb();
        widgets.addContentSectionHeading();
        widgets.decorateCourseActions(baseLayout);
        widgets.expandSideSections();
        widgets.decorateDisclosureHeaders();
        widgets.decorateMobileAccordions();
        widgets.collapseSidePanelsOnMobile();
        widgets.replaceLegacyIcons(baseLayout);
        if (desktopMenu && typeof desktopMenu.sync === "function") desktopMenu.sync();
      });
    });
    observer.observe(baseLayout, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "src", "class"] });
    baseLayout.__sigaaUxAvaObserver = observer;
    window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  }

  function init() {
    const baseLayout = safeQuery("#baseLayout");
    if (!document.body || !baseLayout || !isAvaContext()) return false;
    if (document.body.classList.contains(BODY_ACTIVE)) return true;
    deactivatePortalDecorators();

    document.body.classList.add(BODY_ACTIVE, "sigaa-ux-active");
    document.documentElement.classList.add("sigaa-ux-document", "sigaa-ux-ava-document");
    ensureViewport();
    unlockMobileRootScroll();
    layout.decorateHeader();
    layout.decorateRegions();
    layout.createToolbar(baseLayout);
    layout.createDrawerElements(baseLayout);
    if (desktopMenu && typeof desktopMenu.sync === "function") desktopMenu.sync();
    layout.ensureContentLandmarks();
    forms.decorateFormControls();
    if (breadcrumb && typeof breadcrumb.ensureBreadcrumb === "function") breadcrumb.ensureBreadcrumb();
    widgets.addContentSectionHeading();
    widgets.decorateCourseActions(baseLayout);
    widgets.expandSideSections();
    widgets.decorateDisclosureHeaders();
    widgets.decorateMobileAccordions();
    widgets.collapseSidePanelsOnMobile();
    widgets.replaceLegacyIcons(baseLayout);
    bindInteractions(baseLayout);
    observeDynamicContent(baseLayout);
    syncToolbarState();
    return true;
  }

  if (!init() && document.documentElement) {
    const bootstrapObserver = new MutationObserver(() => {
      if (init()) bootstrapObserver.disconnect();
    });
    bootstrapObserver.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener("pagehide", () => bootstrapObserver.disconnect(), { once: true });
  }
})();
