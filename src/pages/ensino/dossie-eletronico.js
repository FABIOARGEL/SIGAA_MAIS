/* SIGAA MAIS — Ensino · Dossiê Eletrônico do Aluno
   Enriquece cabeçalho, painel de usuário, legenda, tabela de documentos
   digitalizados e retorno ao portal, substituindo ícones legados por SVGs. */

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
    'form[action*="/ensino/discente/lista_documentos.jsf"]'
  );
  const isDossiePage =
    (window.location.pathname.includes("/ensino/discente/lista_documentos.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isDossiePage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-ensino-dossie-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-ensino-dossie-active", "sigaa-ux-page-shell");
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

  // ── 3. Formulário, legenda e tabela de documentos ──────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-dossie-form");
    form.querySelectorAll(":scope > br").forEach((br) => br.remove());

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-legend");
      legend.querySelectorAll("br").forEach((br) => br.remove());
      const viewImg = legend.querySelector('img[src*="view.gif"]');
      if (viewImg) {
        viewImg.replaceWith(makeIcon("find", "sigaa-ux-legend-icon"));
        legend.childNodes.forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            node.textContent = node.textContent.replace(/^\s*:\s*/, "");
          }
        });
      }
    }

    const table = form.querySelector("table.listagem");
    if (table) {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead td, thead th")).map((cell) =>
        (cell.textContent || "").replace(/\s+/g, " ").trim()
      );

      table.querySelectorAll("tbody > tr").forEach((row) => {
        if (row.querySelector("td.subFormulario")) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        cells.forEach((cell, idx) => {
          const headerLabel = headers[idx] || (idx === cells.length - 1 ? "Ação" : "");
          if (headerLabel && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headerLabel);
          }

          const fileImg = cell.querySelector('img[src*="porta_arquivos/icones/"]');
          if (fileImg) {
            const isPdf = /pdf/i.test(fileImg.getAttribute("src") || "");
            const textNodes = Array.from(cell.childNodes).filter(
              (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim()
            );
            const docWrap = document.createElement("span");
            docWrap.className = "sigaa-ux-doc-cell";
            docWrap.appendChild(makeIcon(isPdf ? "filePdf" : "fileText", "sigaa-ux-doc-icon"));
            const nameSpan = document.createElement("span");
            nameSpan.textContent = textNodes.map((n) => n.textContent.trim()).join(" ");
            docWrap.appendChild(nameSpan);
            textNodes.forEach((n) => n.remove());
            fileImg.replaceWith(docWrap);
          }

          const actionLink = cell.querySelector('a img[src*="view.gif"]')?.closest("a");
          if (actionLink) {
            const actionImg = actionLink.querySelector('img[src*="view.gif"]');
            actionLink.classList.add("sigaa-ux-view-action");
            actionLink.setAttribute("aria-label", actionLink.title || "Visualizar Arquivo");
            if (actionImg) actionImg.replaceWith(makeIcon("find", "sigaa-ux-action-icon"));
          } else if (!cell.textContent.trim() && !cell.querySelector("*")) {
            cell.removeAttribute("data-label");
            cell.classList.add("sigaa-ux-empty-action-cell");
          }
        });
      });
    }
  }

  // ── 4. Link de retorno ao Portal do Discente e rodapé ─────────────────────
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
