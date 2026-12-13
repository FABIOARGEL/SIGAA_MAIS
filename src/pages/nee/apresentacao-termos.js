/* SIGAA MAIS — NEE / CAENE · Solicitar Apoio à CAENE (Apresentação e Termos)
   Enriquece cabeçalho, painel de usuário, declaração de responsabilidade,
   cards de aceite com checkboxes acessíveis, ação Continuar e retorno ao portal,
   preservando integralmente os controles JSF e ViewState. */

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
    'form[action*="/nee/solicitacaoApoioNee/apresentacao_termos.jsf"]'
  );
  const isNeeTermos =
    (window.location.pathname.includes("/nee/solicitacaoApoioNee/apresentacao_termos.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isNeeTermos) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-nee-termos-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-nee-termos-active", "sigaa-ux-page-shell");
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

  // ── 4. Declaração (.descricaoOperacao) e termos de aceite ──────────────────
  const notice = safeQuery("#conteudo > .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  if (form) {
    form.classList.add("sigaa-ux-nee-form");

    const table = form.querySelector("table");
    if (table) {
      table.classList.add("sigaa-ux-nee-table");

      table.querySelectorAll("tbody > tr").forEach((row) => {
        const checkbox = row.querySelector('input[type="checkbox"]');
        const submitBtn = row.querySelector('input[type="submit"]');

        if (checkbox) {
          row.classList.add("sigaa-ux-nee-term-row");
          checkbox.classList.add("sigaa-ux-nee-checkbox");
          const syncState = () => {
            row.classList.toggle("is-checked", checkbox.checked);
          };
          syncState();
          checkbox.addEventListener("change", syncState);
        } else if (submitBtn) {
          row.classList.add("sigaa-ux-nee-actions-row");
          submitBtn.classList.add("sigaa-ux-btn-primary");
        } else if (!row.textContent.replace(/\u00a0/g, "").trim()) {
          row.classList.add("sigaa-ux-nee-spacer-row");
        }
      });
    }
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-nee-footer");
})();
