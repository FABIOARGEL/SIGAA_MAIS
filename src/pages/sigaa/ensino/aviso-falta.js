/* SIGAA MAIS — Ensino · Avisar Ausência do Professor
   Enriquece cabeçalho, painel de usuário, aviso de privacidade, formulário de
   notificação anônima, legenda de campos obrigatórios e retorno ao portal,
   preservando JSF, submit() e verificaOutroProfessor(). */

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
    'form#formDenuncia, form[action*="/ensino/aviso_falta/discente/form.jsf"]'
  );
  const isAvisoFalta =
    (window.location.pathname.includes("/ensino/aviso_falta/discente/form.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isAvisoFalta) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-ensino-aviso-falta-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-ensino-aviso-falta-active", "sigaa-ux-page-shell");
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

  // ── 4. Aviso de privacidade (.descricaoOperacao) ───────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 5. Formulário de notificação e legenda de campos obrigatórios ──────────
  if (form) {
    form.classList.add("sigaa-ux-aviso-falta-form");

    const table = form.querySelector("table.formulario");
    if (table) {
      table.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        const th = row.querySelector("th");
        const labelText = th ? th.textContent.replace(/:\s*$/, "").trim() : "";

        if (th && th.classList.contains("required") && !th.querySelector(".sigaa-ux-required-mark")) {
          const mark = document.createElement("span");
          mark.className = "sigaa-ux-required-mark";
          mark.setAttribute("aria-hidden", "true");
          mark.textContent = "*";
          th.appendChild(mark);
        }

        row.querySelectorAll("select, textarea, input[type='text']").forEach((control) => {
          if (!control.getAttribute("aria-label") && labelText) {
            control.setAttribute("aria-label", labelText);
          }
          if (th && th.classList.contains("required")) {
            control.setAttribute("aria-required", "true");
          }
        });
      });

      const submitBtn = table.querySelector('tfoot input[id*="btn_notificar"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = table.querySelector('tfoot input[id*="btn_cancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  document.querySelectorAll('#conteudo center img[src*="required.gif"]').forEach((reqImg) => {
    const center = reqImg.closest("center");
    if (center) center.classList.add("sigaa-ux-required-legend");
    const mark = document.createElement("span");
    mark.className = "sigaa-ux-required-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "*";
    reqImg.replaceWith(mark);
  });

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-ensino-footer");
})();
