/* SIGAA MAIS — Biblioteca · Cadastrar para Utilizar os Serviços da Biblioteca
   Enriquece cabeçalho, painel de usuário, orientações e formulário de definição de senha
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces). */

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
    'form[action*="/biblioteca/circulacao/criarSenhaUsuarioBiblioteca.jsf"]'
  );
  const isBibliotecaSenhaPage =
    (window.location.pathname.includes("/biblioteca/circulacao/criarSenhaUsuarioBiblioteca.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isBibliotecaSenhaPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-senha-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-senha-active", "sigaa-ux-page-shell");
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

  // ── 4. Orientações (.descricaoOperacao) ────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Orientações para definição de senha da biblioteca");
    if (!notice.querySelector(".sigaa-ux-notice-header")) {
      const header = document.createElement("div");
      header.className = "sigaa-ux-notice-header";
      header.appendChild(makeIcon("info", "sigaa-ux-notice-icon"));
      const heading = document.createElement("strong");
      heading.textContent = "Orientações importantes";
      header.appendChild(heading);
      notice.prepend(header);
    }
  }

  // ── 5. Formulário de definição de senha ────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-biblioteca-form");
    const table = form.querySelector("table.formulario");
    if (table) {
      table.querySelectorAll("tr").forEach((row) => {
        if (row.querySelector("hr")) {
          row.classList.add("sigaa-ux-divider-row");
          return;
        }
        const th = row.querySelector("th");
        const td = row.querySelector("td");
        const input = row.querySelector("input:not([type='submit']):not([type='hidden'])");
        if (th && td && input && !input.getAttribute("aria-label")) {
          const labelText = (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
          if (labelText) input.setAttribute("aria-label", labelText);
        }
      });

      const select = table.querySelector("select");
      if (select && !select.getAttribute("aria-label")) {
        select.setAttribute("aria-label", "Selecione um dos vínculos para utilizar a Biblioteca");
      }

      ["#senha1", "#senha2"].forEach((sel) => {
        const pinInput = table.querySelector(sel);
        if (pinInput) {
          pinInput.setAttribute("inputmode", "numeric");
          pinInput.setAttribute("autocomplete", "new-password");
        }
      });

      const sigaaPass = table.querySelector("#senhaSigaa");
      if (sigaaPass) {
        sigaaPass.setAttribute("autocomplete", "current-password");
      }

      table.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
        const val = (btn.value || "").trim().toLowerCase();
        if (val === "cancelar") {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
        } else {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
        }
      });
    }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-biblioteca-footer");
})();
