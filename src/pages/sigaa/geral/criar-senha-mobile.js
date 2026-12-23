/* SIGAA MAIS — Geral · Criar Senha de Acesso por Celular
   Enriquece cabeçalho, painel de usuário, orientações e formulário de definição
   de senha para celular, preservando JSF/MyFaces e scripts legados. */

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
    'form[action*="/geral/discente/criar_senha_mobile.jsf"]'
  );
  const isCriarSenhaMobilePage =
    (window.location.pathname.includes("/geral/discente/criar_senha_mobile.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isCriarSenhaMobilePage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-senha-mobile-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-senha-mobile-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  if (window.SigaaUX && window.SigaaUX.MobileNav && typeof window.SigaaUX.MobileNav.destroy === "function") {
    window.SigaaUX.MobileNav.destroy();
  }

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Orientações (.descricaoOperacao) ────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Orientações para definição de senha de acesso por celular");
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

  // ── 4. Formulário de definição de senha ────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-mobile-password-form");
    const table = form.querySelector("table.formulario");
    if (table) {
      table.querySelectorAll("tr").forEach((row) => {
        const th = row.querySelector("th");
        const input = row.querySelector("input:not([type='submit']):not([type='hidden'])");
        if (th && input && !input.getAttribute("aria-label")) {
          const labelText = (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
          if (labelText) input.setAttribute("aria-label", labelText);
        }
      });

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

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-geral-footer");
})();
