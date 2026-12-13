/* SIGAA MAIS — Graduação · Validar E-mail
   Enriquece cabeçalho, painel de usuário, instruções, card de validação de
   e-mail (status, última validação, botões com suporte a disabled), legenda e
   retorno ao portal, preservando JSF/MyFaces. */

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
    'form#formValidaEmail, form[action*="/graduacao/valida_email/lista_valida_email.jsf"]'
  );
  const isValidaEmail =
    (window.location.pathname.includes("/graduacao/valida_email/lista_valida_email.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isValidaEmail) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-graduacao-valida-email-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-valida-email-active", "sigaa-ux-page-shell");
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

  // ── 4. Instruções (.descricaoOperacao) ─────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 5. Formulário de validação de e-mail ───────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-valida-email-form");

    const table = form.querySelector("table.formulario");
    if (table) {
      table.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        const th = row.querySelector("th");
        const td = row.querySelector("td");
        if (th && td) {
          const labelText = th.textContent.replace(/:\s*$/, "").trim().toLowerCase();
          if (labelText === "status") {
            const val = td.textContent.trim().toUpperCase();
            td.classList.add("sigaa-ux-status-cell");
            if (val === "VALIDADO") {
              const badge = document.createElement("span");
              badge.className = "sigaa-ux-status-badge sigaa-ux-status-validado";
              badge.append(makeIcon("check", "sigaa-ux-status-icon"), document.createTextNode(val));
              td.textContent = "";
              td.appendChild(badge);
            }
          }
          return;
        }

        const colspanCell = row.querySelector('td[colspan="2"]:not(.subFormulario)');
        if (colspanCell) {
          colspanCell.classList.add("sigaa-ux-info-banner-cell");
          const msgText = colspanCell.textContent.replace(/\s+/g, " ").trim();
          if (msgText) {
            const banner = document.createElement("div");
            banner.className = "sigaa-ux-info-banner";
            banner.setAttribute("role", "status");
            banner.append(makeIcon("info", "sigaa-ux-info-banner-icon"), document.createTextNode(msgText));
            colspanCell.textContent = "";
            colspanCell.appendChild(banner);
          }
        }
      });

      const sendBtn = table.querySelector('tfoot input[id*="btn_enviar"]');
      if (sendBtn) sendBtn.classList.add("sigaa-ux-btn-primary");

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

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");
})();
