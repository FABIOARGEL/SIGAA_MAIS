/* SIGAA MAIS — Biblioteca · Políticas de Empréstimo
   Enriquece cabeçalho, painel de usuário, instruções, formulário de seleção
   e resultados dinâmicos (A4J), preservando JSF/MyFaces/A4J. */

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
    '#formVisualizarPoliticaPolitica, form[action*="/biblioteca/circulacao/paginaMostraInformacoesPoliticasEmprestimos.jsf"]'
  );
  const isPoliticasPage =
    window.location.pathname.includes(
      "/biblioteca/circulacao/paginaMostraInformacoesPoliticasEmprestimos.jsf"
    ) || Boolean(form);

  if (!isPoliticasPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-politicas-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-politicas-active", "sigaa-ux-page-shell");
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

  // ── 5. Formulário e tabelas dinâmicas (A4J) ────────────────────────────────
  function enhanceFormContents(root) {
    if (!root) return;

    root.querySelectorAll('input[type="submit"], button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
    });

    root.querySelectorAll("table.formulario > tbody > tr").forEach((row) => {
      if (row.closest("table")?.classList.contains("subFormulario")) return;
      const th = row.querySelector(":scope > th:not([colspan='2'])");
      const sel = row.querySelector(":scope > td select");
      if (th && sel) {
        row.classList.add("sigaa-ux-select-row");
        if (!sel.getAttribute("aria-label")) {
          const label = (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
          if (label) sel.setAttribute("aria-label", label);
        }
      } else if (row.querySelector(":scope > td[colspan='2']")) {
        row.classList.add("sigaa-ux-full-row");
      } else if (row.querySelector(":scope > th[colspan='2']")) {
        row.classList.add("sigaa-ux-banner-row");
      }
    });

    const colClasses = [
      "sigaa-ux-col-tipo-emp",
      "sigaa-ux-col-status",
      "sigaa-ux-col-tipo-mat",
      "sigaa-ux-col-qtd",
      "sigaa-ux-col-prazo",
      "sigaa-ux-col-unidade",
      "sigaa-ux-col-renov"
    ];

    root.querySelectorAll("tr.sigaa-ux-full-row table, table.listagem, table.subFormulario").forEach((table) => {
      table.classList.add("sigaa-ux-politicas-table");
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead th, tbody > tr:first-child > th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) {
          if (!row.querySelector("th, td, input, a, button")) row.remove();
          return;
        }
        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
          if (colClasses[idx]) cell.classList.add(colClasses[idx]);
        });
      });
    });
  }

  if (form) {
    form.classList.add("sigaa-ux-politicas-form");
    enhanceFormContents(form);

    const observer = new MutationObserver(() => enhanceFormContents(form));
    observer.observe(form, { childList: true, subtree: true });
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
