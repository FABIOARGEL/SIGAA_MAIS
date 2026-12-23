/* SIGAA MAIS — Biblioteca · Visualizar Informações sobre os Vínculos do Usuário
   Enriquece cabeçalho, painel de usuário, instruções, ficha do usuário,
   tabela de vínculos e retorno ao portal, preservando JSF/MyFaces. */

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
    'form[action*="/biblioteca/circulacao/paginaMostraInforamacoesVinculosUsuario.jsf"]'
  );
  const isVinculosPage =
    window.location.pathname.includes(
      "/biblioteca/circulacao/paginaMostraInforamacoesVinculosUsuario.jsf"
    ) || Boolean(form);

  if (!isVinculosPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-vinculos-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-vinculos-active", "sigaa-ux-page-shell");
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

  // ── 5. Ficha do usuário e tabela de vínculos ───────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-vinculos-form");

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

    form.querySelectorAll("table.subFormulario").forEach((sub) => {
      sub.classList.add("sigaa-ux-vinculo-list");
      if (!sub.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        sub.parentNode.insertBefore(wrapper, sub);
        wrapper.appendChild(sub);
      }

      const headers = Array.from(sub.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      sub.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== sub) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) {
          if (!row.querySelector("th, td, input, a, button")) row.remove();
          return;
        }

        cells.forEach((cell, idx) => {
          const text = (cell.textContent || "").replace(/\s+/g, " ").trim();
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
          if (!text && !cell.querySelector("*")) {
            cell.classList.add("sigaa-ux-cell-empty");
          }
          if (/^sim$/i.test(text)) cell.classList.add("sigaa-ux-perm-yes");
          if (/^n[ãa]o$/i.test(text)) cell.classList.add("sigaa-ux-perm-no");
        });
      });
    });

    form.querySelectorAll('input[type="submit"], button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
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
