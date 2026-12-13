/* SIGAA MAIS — Extrator · Relatório de Carga Horária Docente
   Enriquece cabeçalho, painel de usuário, card explicativo, formulário de
   emissão com autocomplete RichFaces, seletor de período e retorno ao portal. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector(
    'form#form[action*="/extrator/lista_publica.jsf"], form[action*="/extrator/lista_publica.jsf"]'
  );
  const isExtratorLista =
    (window.location.pathname.includes("/extrator/lista_publica.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isExtratorLista) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extrator-lista-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extrator-lista-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Navegação acadêmica (se presente) ───────────────────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Card explicativo da operação ────────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice && !notice.querySelector(".sigaa-ux-notice-body")) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    const body = document.createElement("div");
    body.className = "sigaa-ux-notice-body";
    while (notice.firstChild) {
      body.appendChild(notice.firstChild);
    }
    notice.append(body);
  }

  // ── 5. Formulário de critérios do relatório ────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-extrator-form");

    const docenteInput = form.querySelector('input[id="form:nomeDocente"]');
    if (docenteInput) {
      docenteInput.setAttribute("aria-label", "Docente");
      docenteInput.setAttribute("placeholder", "Digite o nome do docente...");
    }

    const mesInicio = form.querySelector('select[id="form:selectMesInicio"]');
    const anoInicio = form.querySelector('input[id="form:inputAnoInicio"]');
    const mesFinal = form.querySelector('select[id="form:selectMesFinal"]');
    const anoFinal = form.querySelector('input[id="form:inputAnoFinal"]');

    if (mesInicio) mesInicio.setAttribute("aria-label", "Mês inicial");
    if (anoInicio) anoInicio.setAttribute("aria-label", "Ano inicial");
    if (mesFinal) mesFinal.setAttribute("aria-label", "Mês final");
    if (anoFinal) anoFinal.setAttribute("aria-label", "Ano final");

    if (mesInicio && anoInicio && mesFinal && anoFinal && !mesInicio.closest(".sigaa-ux-period-range")) {
      const periodCell = mesInicio.closest("td");
      if (periodCell) {
        const range = document.createElement("div");
        range.className = "sigaa-ux-period-range";

        const startBound = document.createElement("div");
        startBound.className = "sigaa-ux-period-bound";
        startBound.append(mesInicio, document.createTextNode("/"), anoInicio);

        const sep = document.createElement("span");
        sep.className = "sigaa-ux-period-sep";
        sep.textContent = "até";

        const endBound = document.createElement("div");
        endBound.className = "sigaa-ux-period-bound";
        endBound.append(mesFinal, document.createTextNode("/"), anoFinal);

        range.append(startBound, sep, endBound);
        periodCell.textContent = "";
        periodCell.appendChild(range);
      }
    }

    const submitBtn = form.querySelector('tfoot input[id="form:btnGerar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

    const cancelBtn = form.querySelector('tfoot input[id="form:btnCancelar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");

    form.querySelectorAll('center:has(img[src*="required.gif"])').forEach((center) => {
      const textEl = center.querySelector(".fontePequena");
      const text = (textEl?.textContent || center.textContent || "").replace(/\s+/g, " ").trim();
      center.classList.add("sigaa-ux-required-note");
      center.textContent = "";
      center.append(makeIcon("info", "sigaa-ux-required-icon"), document.createTextNode(text));
    });
  }

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-extrator-footer");
})();
