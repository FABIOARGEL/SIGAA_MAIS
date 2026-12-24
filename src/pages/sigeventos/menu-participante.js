/* SIGAA MAIS — SIGEventos · Menu do Participante (/sigeventos/interno/menu_participante.xhtml)
   Estiliza TabView, Eventos Abertos, Área do Participante, Calendário (Schedule)
   e link de retorno, preservando 100% dos handlers PrimeFaces/JSF. */

(() => {
  "use strict";

  const publicCalendarForm = document.getElementById("formCalendarioEventos");
  const isInternalSigeventos =
    window.location.pathname.includes("/sigeventos/interno/") ||
    Boolean(document.getElementById("formMenuPrincipal:tabView"));

  if (!isInternalSigeventos && !publicCalendarForm) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeventosMenuParticipanteInit === "1") return;
  body.dataset.sigaaUxSigeventosMenuParticipanteInit = "1";

  const hasTabView = Boolean(document.getElementById("formMenuPrincipal:tabView"));
  const UX = window.SigaaUX || {};
  if (
    !UX.SigeventosShell ||
    !UX.SigeventosShell.init(
      hasTabView || publicCalendarForm ? "sigaa-ux-sigeventos-menu-participante-active" : ""
    )
  ) {
    return;
  }

  const Icons = UX.Icons;
  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  const content = document.getElementById("conteudo");
  if (!content) return;

  // ── 1. Título da página ────────────────────────────────────────────────────
  const heading = content.querySelector(":scope > h2");
  if (heading) heading.classList.add("sigaa-ux-sigeventos-page-title");

  // ── 2. Enriquecimento do TabView e suas abas ───────────────────────────────
  let isEnhancing = false;

  function enhanceMenuTabs() {
    if (isEnhancing) return;
    const tabView = document.getElementById("formMenuPrincipal:tabView");
    if (!tabView) return;

    isEnhancing = true;
    try {
      tabView.classList.add("sigaa-ux-sigeventos-tabs");

      // Corrige bug legado do SIGEventos quando tabView_activeIndex vem fora do intervalo
      // (ex.: value="3"), deixando todos os painéis (.ui-tabs-panel) ocultos.
      const panels = Array.from(tabView.querySelectorAll(".ui-tabs-panel"));
      const hasVisiblePanel = panels.some(
        (panel) =>
          !panel.classList.contains("ui-helper-hidden") &&
          panel.getAttribute("aria-hidden") !== "true"
      );
      if (panels.length > 0 && !hasVisiblePanel && tabView.dataset.sigaaUxAutoActivated !== "1") {
        tabView.dataset.sigaaUxAutoActivated = "1";
        const targetLink =
          tabView.querySelector('.ui-tabs-nav a[href$=":tab4"]') ||
          tabView.querySelector(".ui-tabs-nav a");
        if (targetLink) {
          targetLink.click();
          const targetPanel =
            document.getElementById("formMenuPrincipal:tabView:tab4") || panels[0];
          if (
            targetPanel &&
            (targetPanel.classList.contains("ui-helper-hidden") ||
              targetPanel.getAttribute("aria-hidden") === "true")
          ) {
            targetPanel.classList.remove("ui-helper-hidden");
            targetPanel.setAttribute("aria-hidden", "false");
            const li = targetLink.closest("li");
            if (li) {
              li.classList.add("ui-tabs-selected", "ui-state-active");
              li.setAttribute("aria-expanded", "true");
              li.setAttribute("aria-selected", "true");
            }
          }
        }
      }

      // Aba 1: Eventos Abertos (estado vazio)
      const tabOpenEvents = document.getElementById("formMenuPrincipal:tabView:tab3");
      if (tabOpenEvents) {
        Array.from(tabOpenEvents.querySelectorAll("div")).forEach((div) => {
          if (
            !div.querySelector("div") &&
            /n[aã]o existem eventos abertos/i.test(div.textContent || "") &&
            !div.classList.contains("sigaa-ux-sigeventos-empty-events")
          ) {
            div.removeAttribute("style");
            div.classList.add("sigaa-ux-sigeventos-empty-events");
            div.prepend(makeIcon("calendar", "sigaa-ux-sigeventos-empty-icon"));
          }
        });
      }

      // Aba 2: Área do Participante (.ui-panelgrid + .ui-menu)
      const tabParticipant = document.getElementById("formMenuPrincipal:tabView:tab4");
      if (tabParticipant) {
        const panelGrid = tabParticipant.querySelector(".ui-panelgrid");
        if (panelGrid) panelGrid.classList.add("sigaa-ux-sigeventos-menu-grid");

        tabParticipant.querySelectorAll(".ui-menu").forEach((menu) => {
          menu.removeAttribute("style");
          menu.classList.add("sigaa-ux-sigeventos-menu-card");

          menu.querySelectorAll(".ui-menuitem-link").forEach((link) => {
            if (link.classList.contains("sigaa-ux-sigeventos-menu-link")) return;
            link.classList.add("sigaa-ux-sigeventos-menu-link");

            const legacyIcon = link.querySelector(".ui-menuitem-icon");
            if (legacyIcon) legacyIcon.hidden = true;

            const textEl = link.querySelector(".ui-menuitem-text");
            const label = textEl ? textEl.textContent.trim() : link.textContent.trim();
            const iconKey = /nova/i.test(label)
              ? "plus"
              : /submiss/i.test(label)
                ? "fileText"
                : "clipboard";

            link.prepend(makeIcon(iconKey, "sigaa-ux-sigeventos-menu-item-icon"));
          });
        });
      }

      // Aba 3: Calendário (Schedule)
      const tabCalendar = document.getElementById("formMenuPrincipal:tabView:tab5");
      if (tabCalendar) {
        const scheduleEl = tabCalendar.querySelector('[id$="_container"]')?.parentElement;
        const scheduleWrap = scheduleEl && scheduleEl.parentElement;
        if (scheduleWrap && scheduleWrap.tagName === "DIV") {
          scheduleWrap.removeAttribute("style");
          scheduleWrap.classList.add("sigaa-ux-sigeventos-calendar-wrap");
        }

        const replaceNavBtn = (selector, iconKey, ariaLabel) => {
          tabCalendar.querySelectorAll(selector).forEach((btn) => {
            if (btn.dataset.sigaaUxIconReplaced === "1") return;
            const svg =
              Icons && typeof Icons.makeSvg === "function"
                ? Icons.makeSvg(iconKey, "sigaa-ux-sigeventos-fc-nav-svg")
                : makeIcon(iconKey, "sigaa-ux-sigeventos-fc-nav-svg");
            btn.replaceChildren(svg);
            btn.setAttribute("aria-label", ariaLabel);
            btn.setAttribute("title", ariaLabel);
            btn.dataset.sigaaUxIconReplaced = "1";
          });
        };
        replaceNavBtn(".fc-prev-button", "chevronLeft", "Anterior");
        replaceNavBtn(".fc-next-button", "chevronRight", "Próximo");
      }
    } finally {
      isEnhancing = false;
    }
  }

  enhanceMenuTabs();

  const tabViewEl = document.getElementById("formMenuPrincipal:tabView");
  if (tabViewEl) {
    const observer = new MutationObserver(() => {
      if (!isEnhancing) enhanceMenuTabs();
    });
    observer.observe(tabViewEl, { childList: true, subtree: true });
  }

  // Calendário público (reaproveita os mesmos estilos de menu-participante.css)
  if (publicCalendarForm) {
    if (!content.querySelector(":scope > h2")) {
      const title = document.createElement("h2");
      title.className = "sigaa-ux-sigeventos-page-title";
      title.textContent = "Calendário de Eventos";
      publicCalendarForm.before(title);
    }

    const scheduleEl = publicCalendarForm.querySelector('[id$="_container"]')?.parentElement;
    const scheduleWrap = scheduleEl && scheduleEl.parentElement;
    if (scheduleWrap && scheduleWrap.tagName === "DIV") {
      scheduleWrap.removeAttribute("style");
      scheduleWrap.classList.add("sigaa-ux-sigeventos-calendar-wrap");
    }

    const replacePublicNavButtons = () => {
      [
        [".fc-prev-button", "chevronLeft", "Anterior"],
        [".fc-next-button", "chevronRight", "Próximo"]
      ].forEach(([selector, iconKey, ariaLabel]) => {
        publicCalendarForm.querySelectorAll(selector).forEach((btn) => {
          if (btn.dataset.sigaaUxIconReplaced === "1") return;
          const svg =
            Icons && typeof Icons.makeSvg === "function"
              ? Icons.makeSvg(iconKey, "sigaa-ux-sigeventos-fc-nav-svg")
              : makeIcon(iconKey, "sigaa-ux-sigeventos-fc-nav-svg");
          btn.replaceChildren(svg);
          btn.setAttribute("aria-label", ariaLabel);
          btn.setAttribute("title", ariaLabel);
          btn.dataset.sigaaUxIconReplaced = "1";
        });
      });
    };

    replacePublicNavButtons();
    const pubObserver = new MutationObserver(replacePublicNavButtons);
    pubObserver.observe(publicCalendarForm, { childList: true, subtree: true });
  }

  // ── 3. Barra de retorno (#formLinkPrincipal) ───────────────────────────────
  const backForm = document.getElementById("formLinkPrincipal");
  if (backForm) {
    backForm.classList.add("sigaa-ux-sigeventos-back-form");
    const wrapper = backForm.querySelector("div");
    if (wrapper) {
      wrapper.removeAttribute("style");
      wrapper.classList.add("sigaa-ux-back-bar");
    }
    const backLink = backForm.querySelector("a");
    if (backLink && !backLink.classList.contains("sigaa-ux-back-link")) {
      backLink.classList.add("sigaa-ux-back-link");
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
    if (backForm.parentElement !== content) {
      content.appendChild(backForm);
    }
  }
})();
