/* SIGAA MAIS — SIGEventos · Páginas Públicas (JS)
   Reaproveita shell.js/shell.css, menu-participante.js/css (calendário) e
   submissoes.css (descrição, filtros, toolbar, estado vazio e datepicker). */

(() => {
  "use strict";

  const formHome = document.getElementById("formAreaPublica");
  const formOpenEvents = document.getElementById("formListaEventosAssociadosPublico");
  const docMenu = document.getElementById("operacoes-subsistema");
  const docForm = document.querySelector("form#form table.formulario");

  if (!formHome && !formOpenEvents && !docMenu && !docForm) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeventosPublicPagesInit === "1") return;
  body.dataset.sigaaUxSigeventosPublicPagesInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeventosShell || !UX.SigeventosShell.init("sigaa-ux-sigeventos-public-pages-active")) {
    return;
  }

  // Reaproveita estilos de .descricaoOperacao, filtros, toolbar, datepicker e empty state
  if (formOpenEvents || docMenu || docForm) {
    body.classList.add("sigaa-ux-sigeventos-submissoes-active");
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

  const heading = content.querySelector(":scope > h2");
  if (heading) heading.classList.add("sigaa-ux-sigeventos-page-title");

  // ── A. Home Pública (form#formAreaPublica) ─────────────────────────────────
  if (formHome) {
    const grid = formHome.querySelector(".ui-grid");
    if (grid) grid.classList.add("sigaa-ux-public-home-grid");

    if (!content.querySelector(":scope > h2")) {
      const hero = document.createElement("div");
      hero.className = "sigaa-ux-public-hero";

      const title = document.createElement("h2");
      title.textContent = "Portal Público do SIGEventos";

      const sub = document.createElement("p");
      sub.textContent =
        "Consulte eventos abertos, acompanhe o calendário acadêmico e valide documentos emitidos pela UFOPA.";

      hero.append(title, sub);
      formHome.before(hero);
    }

    formHome.querySelectorAll(".opcoes").forEach((card) => {
      card.classList.add("sigaa-ux-public-option-card");
      const link = card.querySelector("a");
      const titleEl = card.querySelector("h3");
      const iconKey = card.classList.contains("eventos")
        ? "megaphone"
        : card.classList.contains("canlendario")
          ? "calendar"
          : "fileCheck";

      if (link) {
        link.removeAttribute("style");
        link.classList.add("sigaa-ux-public-option-link");
        const descText = (link.textContent || "").replace(/\s+/g, " ").trim();
        const textWrap = document.createElement("div");
        textWrap.className = "sigaa-ux-public-option-body";

        if (titleEl) {
          titleEl.classList.add("sigaa-ux-public-option-title");
          textWrap.appendChild(titleEl);
        }

        const desc = document.createElement("span");
        desc.className = "sigaa-ux-public-option-desc";
        desc.textContent = descText;
        textWrap.appendChild(desc);

        link.replaceChildren(
          makeIcon(iconKey, "sigaa-ux-public-option-icon"),
          textWrap
        );
        card.replaceChildren(link);
      }
    });
  }

  // ── B. Eventos Abertos (reutiliza .sigaa-ux-sigeventos-toolbar / empty-state)
  if (formOpenEvents) {
    if (!content.querySelector(":scope > h2")) {
      const title = document.createElement("h2");
      title.className = "sigaa-ux-sigeventos-page-title";
      title.textContent = "Eventos Abertos";
      formOpenEvents.before(title);
    }

    const infoAltRem = formOpenEvents.querySelector(".infoAltRem");
    if (infoAltRem) {
      infoAltRem.removeAttribute("style");
      infoAltRem.classList.add("sigaa-ux-sigeventos-toolbar");
      const actionLink = infoAltRem.querySelector("a");
      if (actionLink) {
        actionLink.classList.add("sigaa-ux-sigeventos-toolbar-btn");
        actionLink.prepend(makeIcon("plus", "sigaa-ux-sigeventos-toolbar-icon"));
        infoAltRem.replaceChildren(actionLink);
      }
    }

    Array.from(formOpenEvents.querySelectorAll("div")).forEach((div) => {
      if (
        !div.querySelector("div") &&
        /n[aã]o existem eventos abertos/i.test(div.textContent || "") &&
        !div.classList.contains("sigaa-ux-sigeventos-empty-state")
      ) {
        div.removeAttribute("style");
        div.classList.add("sigaa-ux-sigeventos-empty-state", "sigaa-ux-public-empty-card");
        div.prepend(makeIcon("calendar", "sigaa-ux-sigeventos-empty-icon"));
      }
    });
  }

  // ── C. Validação de Documentos: seleção (#operacoes-subsistema) ────────────
  if (docMenu) {
    content.querySelectorAll(".descricaoOperacao").forEach((n) => n.removeAttribute("style"));
    docMenu.classList.add("sigaa-ux-public-doc-menu");

    const sectionTitle = docMenu.querySelector("h2");
    if (sectionTitle) {
      sectionTitle.classList.add("sigaa-ux-public-doc-section-title");
      if (!sectionTitle.querySelector(".sigaa-ux-public-doc-head-icon")) {
        sectionTitle.prepend(makeIcon("fileCheck", "sigaa-ux-public-doc-head-icon"));
      }
    }

    docMenu.querySelectorAll("ul ul li").forEach((li) => {
      li.removeAttribute("style");
      const link = li.querySelector("a");
      if (!link || link.classList.contains("sigaa-ux-public-doc-link")) return;
      link.classList.add("sigaa-ux-public-doc-link");
      const label = (link.textContent || "").replace(/\s+/g, " ").trim();
      const iconKey = /declara/i.test(label) ? "fileCheck" : "award";
      link.replaceChildren(
        makeIcon(iconKey, "sigaa-ux-public-doc-icon"),
        document.createTextNode(label)
      );
    });
  }

  // ── D. Validação de Documentos: formulário (reutiliza submissoes.css) ──────
  if (docForm) {
    content.querySelectorAll(".descricaoOperacao").forEach((notice) => {
      notice.removeAttribute("style");
      notice.querySelectorAll("div").forEach((inner) => inner.removeAttribute("style"));
    });

    docForm.removeAttribute("style");
    docForm.classList.add("sigaa-ux-sigeventos-filter-table", "sigaa-ux-public-val-table");

    content.querySelectorAll(":scope > h3").forEach((h3) => {
      if (!(h3.textContent || "").trim()) h3.classList.add("sigaa-ux-legacy-hidden");
    });

    docForm.querySelectorAll("th").forEach((th) => {
      th.removeAttribute("width");
      const cell = th.nextElementSibling;
      if (!cell || th.querySelector("label")) return;
      const input = cell.querySelector('input[type="text"], input[type="password"]');
      if (!input || !input.id) return;
      const labelText = (th.textContent || "").replace(/:\s*$/, "").trim();
      if (!labelText) return;
      const labelEl = document.createElement("label");
      labelEl.htmlFor = input.id;
      labelEl.textContent = labelText;
      th.replaceChildren(labelEl);
    });

    docForm.querySelectorAll(".ui-calendar").forEach((calSpan) => {
      const textInput = calSpan.querySelector('input[type="text"]');
      if (!textInput || calSpan.querySelector(".sigaa-ux-sigeventos-date-btn")) return;

      const legacyTrigger = calSpan.querySelector(".ui-datepicker-trigger");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-sigeventos-date-btn";
      btn.setAttribute("aria-label", textInput.title || "Selecionar data de emissão");
      btn.appendChild(makeIcon("calendar", "sigaa-ux-sigeventos-date-icon"));
      calSpan.appendChild(btn);

      if (UX.DOM && typeof UX.DOM.attachNativeDatePicker === "function") {
        UX.DOM.attachNativeDatePicker(btn, textInput, legacyTrigger, "-");
      }
    });

    const captchaInput = docForm.querySelector('input[id$=":captcha"]');
    const captchaImg = docForm.querySelector("#imagem");
    if (captchaInput && captchaImg) {
      captchaInput.removeAttribute("style");
      const outerCell = captchaInput.closest("table")?.closest("td");
      if (outerCell) {
        outerCell.removeAttribute("style");
        outerCell.removeAttribute("align");
        outerCell.classList.add("sigaa-ux-public-captcha-cell");
      }
      const innerTable = captchaInput.closest("table");
      if (innerTable) innerTable.classList.add("sigaa-ux-public-captcha-table");
    }

    const submitBtn = docForm.querySelector('input[id$=":bt_validar"]');
    if (submitBtn) {
      submitBtn.removeAttribute("style");
      submitBtn.classList.add("sigaa-ux-btn-primary", "sigaa-ux-sigeventos-btn-primary");
      const tfootCell = submitBtn.closest("td");
      if (tfootCell) tfootCell.removeAttribute("align");
    }
  }
})();
