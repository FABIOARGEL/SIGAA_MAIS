/* SIGAA MAIS — Biblioteca · Verificar a Situação do Usuário
   Enriquece cabeçalho, painel de usuário, instruções, ficha do usuário,
   vínculos ativos/inativos e retorno ao portal, preservando JSF/MyFaces. */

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
    '#formVerificaSituacaoUsario, form[action*="/biblioteca/circulacao/verificaSituacaoUsuarioBiblioteca.jsf"]'
  );
  const isSituacaoPage =
    window.location.pathname.includes(
      "/biblioteca/circulacao/verificaSituacaoUsuarioBiblioteca.jsf"
    ) || Boolean(form);

  if (!isSituacaoPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-situacao-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-situacao-active", "sigaa-ux-page-shell");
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

  // ── 5. Ficha do usuário, status e vínculos ─────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-situacao-form");

    const profileTable = form.querySelector("table.tabelaRelatorio");
    if (profileTable) {
      profileTable.classList.add("sigaa-ux-profile-card");
      const photo = profileTable.querySelector("img");
      if (photo) {
        photo.classList.add("sigaa-ux-profile-photo");
        if (!photo.getAttribute("alt")) photo.setAttribute("alt", "Foto do discente");
      }
      const detailsTable = profileTable.querySelector("td table");
      if (detailsTable) {
        detailsTable.classList.add("sigaa-ux-profile-details");
        detailsTable.querySelectorAll("td").forEach((td) => {
          if (
            !(td.textContent || "").replace(/\u00a0/g, "").trim() &&
            !td.querySelector("input, select, a, button, img, svg")
          ) {
            td.dataset.empty = "true";
          }
        });
      }
    }

    // Banner de status ("Usuário Sem Pendências" ou pendência)
    form.querySelectorAll("table.visualizacao > tbody > tr > td > div").forEach((div) => {
      const text = (div.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      if (/pend[êe]ncia/i.test(text)) {
        const isOk = /sem pend[êe]ncias/i.test(text);
        div.classList.add("sigaa-ux-status-banner", isOk ? "sigaa-ux-status-ok" : "sigaa-ux-status-warn");
        div.setAttribute("role", "status");
        if (!div.querySelector(".sigaa-ux-status-icon")) {
          div.prepend(makeIcon(isOk ? "check" : "info", "sigaa-ux-status-icon"));
        }
      }
    });

    // Vínculos (subFormulario)
    form.querySelectorAll("table.subFormulario").forEach((sub) => {
      sub.classList.add("sigaa-ux-vinculo-table");
      const rows = Array.from(sub.querySelectorAll("tr"));
      if (rows.length === 0) {
        sub.classList.add("sigaa-ux-vinculo-empty");
      }
    });

    form.querySelectorAll('input[type="submit"], button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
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

  addClass(safeQuery("#rodape"), "sigaa-ux-biblioteca-footer");
})();
