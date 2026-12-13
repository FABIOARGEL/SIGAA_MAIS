/* SIGAA MAIS — SAE · Declaração de Não Acúmulo de Bolsas
   Enriquece cabeçalho, painel de usuário, card da declaração, formulário de
   confirmação (CPF/Senha) e retorno ao portal, preservando JSF/MyFaces. */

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
    'form#formConfirmacaoMatricula[action*="/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf"], form[action*="/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf"]'
  );
  const isDeclaracao =
    (window.location.pathname.includes("/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isDeclaracao) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-declaracao-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-declaracao-active", "sigaa-ux-page-shell");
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

  // ── 4. Formulário da Declaração de Não Acúmulo de Bolsas ───────────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-declaracao-form");

    const mainTable = form.querySelector("table.listagem");
    if (mainTable) {
      mainTable.classList.add("sigaa-ux-declaracao-table");

      const titleCell = mainTable.querySelector("th.tituloDecl");
      if (titleCell) {
        addClass(titleCell.closest("tr"), "sigaa-ux-declaracao-title-row");
        if (!titleCell.querySelector(".sigaa-ux-doc-badge")) {
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-doc-badge";
          badge.setAttribute("aria-hidden", "true");
          badge.appendChild(makeIcon("fileCheck"));
          titleCell.prepend(badge);
        }
      }

      const bodyCell = mainTable.querySelector("td.corpoDecl");
      if (bodyCell) {
        addClass(bodyCell.closest("tr"), "sigaa-ux-declaracao-body-row");
        const innerDiv = bodyCell.querySelector("div");
        if (innerDiv) innerDiv.classList.add("sigaa-ux-declaracao-text");
      }

      const confirmBox = mainTable.querySelector(".confirmaSenha");
      if (confirmBox) {
        addClass(confirmBox.closest("tr"), "sigaa-ux-declaracao-confirm-row");
      }

      const confirmTable = mainTable.querySelector("table.confirmacao");
      if (confirmTable) {
        confirmTable.querySelectorAll("tr").forEach((row) => {
          const th = row.querySelector("th");
          if (th) th.setAttribute("scope", "row");
        });
      }

      const cpfInput = document.getElementById("formConfirmacaoMatricula:cpf");
      if (cpfInput) {
        cpfInput.classList.add("sigaa-ux-input");
        cpfInput.setAttribute("inputmode", "numeric");
        cpfInput.setAttribute("autocomplete", "off");
        cpfInput.setAttribute("aria-required", "true");
        if (!cpfInput.getAttribute("placeholder")) {
          cpfInput.setAttribute("placeholder", "000.000.000-00");
        }
        if (!cpfInput.getAttribute("aria-label")) {
          cpfInput.setAttribute("aria-label", "CPF");
        }
      }

      const senhaInput = document.getElementById("formConfirmacaoMatricula:senha");
      if (senhaInput) {
        senhaInput.classList.add("sigaa-ux-input");
        senhaInput.setAttribute("autocomplete", "current-password");
        senhaInput.setAttribute("aria-required", "true");
        if (!senhaInput.getAttribute("aria-label")) {
          senhaInput.setAttribute("aria-label", "Senha");
        }
      }

      const tfootCell = mainTable.querySelector("tfoot td");
      if (tfootCell) {
        tfootCell.classList.add("sigaa-ux-declaracao-actions");
      }

      const btnConfirmar = document.getElementById("formConfirmacaoMatricula:btnConfirmar");
      if (btnConfirmar) {
        btnConfirmar.classList.add("sigaa-ux-btn-primary");
      }

      const btnCancelar = document.getElementById("formConfirmacaoMatricula:btnCancelar");
      if (btnCancelar) {
        btnCancelar.classList.add("sigaa-ux-btn-secondary");
      }
    }
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ──────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sae-footer");
})();
