/* SIGAA MAIS — Ensino · Agenda da Turma
   (/sigaa/ensino/turma/view_calendario.jsf)
   Estiliza cabeçalho, calendário PrimeFaces/FullCalendar, modal YUI e exportação .ics
   com ícones SVG, responsividade mobile e acessibilidade, preservando JSF/PrimeFaces. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form =
    document.querySelector('form[action*="/ensino/turma/view_calendario.jsf"]') ||
    document.querySelector('form [id$=":scheduleAgenda"]')?.closest("form");
  const isTargetPage =
    Boolean(form) ||
    (window.location.pathname.includes("/ensino/turma/view_calendario.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-turma-calendario-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-turma-calendario-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, safeQueryAll, debounce } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  // Garante meta viewport mesmo em iframe ou carregamento sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho da Agenda da Turma ────────────────────────────────────────
  function enhanceHeader() {
    if (!form) return;
    const heading = safeQuery(":scope > h2", form) || safeQuery("h2", form);
    if (!heading || heading.closest(".sigaa-ux-cal-header")) return;

    const rawText = clean(heading.textContent);
    const headerCard = document.createElement("header");
    headerCard.className = "sigaa-ux-cal-header";
    headerCard.setAttribute("aria-label", "Cabeçalho da agenda da turma");

    const iconWrap = makeIcon("calendar", "sigaa-ux-cal-header-icon");
    const copy = document.createElement("div");
    copy.className = "sigaa-ux-cal-header-copy";

    const eyebrow = document.createElement("span");
    eyebrow.className = "sigaa-ux-cal-eyebrow";
    eyebrow.textContent = "Agenda da Turma";

    let mainTitle = rawText.replace(/^Agenda da Turma\s*/i, "").trim() || rawText;
    let turmaLabel = "";
    const turmaMatch = mainTitle.match(/(?:\s*-\s*)?(Turma:\s*\S+.*)$/i);
    if (turmaMatch) {
      turmaLabel = clean(turmaMatch[1]);
      mainTitle = clean(mainTitle.slice(0, turmaMatch.index));
    }

    heading.classList.add("sigaa-ux-cal-title");
    heading.textContent = mainTitle;

    copy.append(eyebrow, heading.cloneNode(true));
    headerCard.append(iconWrap, copy);

    if (turmaLabel) {
      const badge = document.createElement("span");
      badge.className = "sigaa-ux-cal-turma-badge";
      badge.textContent = turmaLabel;
      headerCard.appendChild(badge);
    }

    heading.replaceWith(headerCard);
  }

  // ── 2. Wrapper do Calendário e Ícones SVG no FullCalendar / YUI ────────────
  function enhanceScheduleContainer() {
    const scheduleRoot = safeQuery('[id$=":scheduleAgenda"]', form || document);
    if (scheduleRoot) {
      scheduleRoot.classList.add("sigaa-ux-cal-card");
    }
  }

  function enhanceFullCalendarControls() {
    const prevBtn = safeQuery(".fc-button-prev");
    if (prevBtn && !prevBtn.querySelector(".sigaa-ux-cal-nav-icon")) {
      const content = prevBtn.querySelector(".fc-button-content") || prevBtn;
      content.replaceChildren(makeIcon("chevronLeft", "sigaa-ux-cal-nav-icon"));
      prevBtn.setAttribute("aria-label", "Período anterior");
      prevBtn.setAttribute("title", "Período anterior");
    }

    const nextBtn = safeQuery(".fc-button-next");
    if (nextBtn && !nextBtn.querySelector(".sigaa-ux-cal-nav-icon")) {
      const content = nextBtn.querySelector(".fc-button-content") || nextBtn;
      content.replaceChildren(makeIcon("chevronRight", "sigaa-ux-cal-nav-icon"));
      nextBtn.setAttribute("aria-label", "Próximo período");
      nextBtn.setAttribute("title", "Próximo período");
    }

    safeQueryAll(".fc-button").forEach((btn) => {
      if (!btn.hasAttribute("role")) btn.setAttribute("role", "button");
      if (!btn.hasAttribute("tabindex")) btn.setAttribute("tabindex", "0");
      if (!btn.dataset.sigaaUxCalKeyBound) {
        btn.dataset.sigaaUxCalKeyBound = "true";
        btn.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            btn.click();
          }
        });
      }
      if (btn.classList.contains("fc-button-month") || btn.classList.contains("fc-button-agendaWeek") || btn.classList.contains("fc-button-agendaDay")) {
        const active = btn.classList.contains("ui-state-active") || btn.classList.contains("fc-state-active");
        btn.setAttribute("aria-pressed", String(active));
      }
    });

    safeQueryAll(".fc-event a").forEach((eventLink) => {
      if (!eventLink.hasAttribute("role")) eventLink.setAttribute("role", "button");
      if (!eventLink.hasAttribute("tabindex")) eventLink.setAttribute("tabindex", "0");
      const label = clean(eventLink.textContent);
      if (label && !eventLink.hasAttribute("aria-label")) {
        eventLink.setAttribute("aria-label", `${label} — Ver detalhes do horário`);
      }
      if (!eventLink.dataset.sigaaUxCalEventKeyBound) {
        eventLink.dataset.sigaaUxCalEventKeyBound = "true";
        eventLink.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            eventLink.click();
          }
        });
      }
    });

    safeQueryAll(".yui-panel .container-close").forEach((closeBtn) => {
      if (!closeBtn.querySelector(".sigaa-ux-cal-close-icon")) {
        closeBtn.replaceChildren(makeIcon("close", "sigaa-ux-cal-close-icon"));
        closeBtn.setAttribute("aria-label", "Fechar detalhes do horário");
      }
    });
  }

  // ── 3. Barra de Exportação (.ics) e Popover de Ajuda Acessível ─────────────
  function enhanceExportBar() {
    if (!form) return;
    const submitBtn = safeQuery('input[type="submit"][value*="Exportar"]', form);
    if (!submitBtn) return;

    submitBtn.classList.add("sigaa-ux-cal-export-btn");
    if (!submitBtn.closest(".sigaa-ux-cal-export-wrap")) {
      const wrap = document.createElement("span");
      wrap.className = "sigaa-ux-cal-export-wrap";
      submitBtn.parentNode.insertBefore(wrap, submitBtn);
      wrap.append(makeIcon("mail", "sigaa-ux-cal-export-icon"), submitBtn);
    }
    const container = submitBtn.closest("div");
    if (container && !container.classList.contains("sigaa-ux-cal-actions")) {
      container.classList.add("sigaa-ux-cal-actions");
      container.removeAttribute("align");
    }

    const helpImg = container ? safeQuery('img[src*="ajuda.gif"]', container) : null;
    const popUp = container ? safeQuery(".popUp", container) : null;
    if (!helpImg || !popUp || container.querySelector(".sigaa-ux-cal-help-btn")) return;

    helpImg.classList.add("sigaa-ux-cal-legacy-help-img");
    helpImg.setAttribute("aria-hidden", "true");

    if (!popUp.id) popUp.id = "sigaa-ux-cal-help-popover";
    popUp.classList.add("sigaa-ux-cal-help-popover");
    popUp.setAttribute("role", "tooltip");
    popUp.removeAttribute("onmouseout");

    const helpWrap = document.createElement("div");
    helpWrap.className = "sigaa-ux-cal-help-wrap";

    const helpBtn = document.createElement("button");
    helpBtn.type = "button";
    helpBtn.className = "sigaa-ux-cal-help-btn";
    helpBtn.setAttribute("aria-label", "Ajuda sobre exportação do calendário");
    helpBtn.setAttribute("aria-expanded", "false");
    helpBtn.setAttribute("aria-controls", popUp.id);
    helpBtn.appendChild(makeIcon("info", "sigaa-ux-cal-help-icon"));

    const setOpen = (open) => {
      popUp.classList.toggle("is-open", open);
      popUp.style.visibility = open ? "visible" : "";
      helpBtn.setAttribute("aria-expanded", String(open));
    };

    helpBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      setOpen(!popUp.classList.contains("is-open"));
    });

    helpWrap.addEventListener("mouseenter", () => setOpen(true));
    helpWrap.addEventListener("mouseleave", () => setOpen(false));
    helpBtn.addEventListener("focus", () => setOpen(true));
    helpBtn.addEventListener("blur", () => setOpen(false));

    document.addEventListener("click", (event) => {
      if (!helpWrap.contains(event.target)) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });

    const popUpHolder = popUp.parentElement;
    helpImg.insertAdjacentElement("afterend", helpWrap);
    helpWrap.append(helpBtn, popUp);
    if (popUpHolder && popUpHolder.tagName === "SPAN" && !popUpHolder.textContent.trim()) {
      popUpHolder.remove();
    }
  }

  enhanceHeader();
  enhanceScheduleContainer();
  enhanceFullCalendarControls();
  enhanceExportBar();

  const observerTarget = safeQuery("#conteudo") || document.body;
  const debouncedEnhance = debounce(enhanceFullCalendarControls, 40);
  const observer = new MutationObserver(() => debouncedEnhance());
  observer.observe(observerTarget, { childList: true, subtree: true });
})();
