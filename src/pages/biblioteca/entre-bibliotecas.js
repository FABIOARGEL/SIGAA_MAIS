/* SIGAA MAIS — Biblioteca · Minhas Solicitações de Empréstimo entre Bibliotecas
   Enriquece cabeçalho, painel de usuário, instruções, filtros, barra de ações/legenda SVG,
   listagem de solicitações e retorno ao portal, preservando JSF/MyFaces. */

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
    '#formPesquisaMaterialMovimentacao, form[action*="/biblioteca/informacao_referencia/outras_operacoes/paginaListaMinhasSolicitacoesEmprestimosEntreBibliotecas.jsf"]'
  );
  const isEntreBibliotecasPage =
    window.location.pathname.includes(
      "/biblioteca/informacao_referencia/outras_operacoes/paginaListaMinhasSolicitacoesEmprestimosEntreBibliotecas.jsf"
    ) || Boolean(form);

  if (!isEntreBibliotecasPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-entre-bibliotecas-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-entre-bibliotecas-active", "sigaa-ux-page-shell");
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

  // ── 5. Filtros, barra de ações/legenda SVG e listagem ──────────────────────
  if (form) {
    form.classList.add("sigaa-ux-entre-bibliotecas-form");

    form.querySelectorAll('input[type="submit"], button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
    });

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Ações e legenda");

      legend.querySelectorAll("a").forEach((actionLink) => {
        actionLink.classList.add("sigaa-ux-action-pill");
        if (!actionLink.querySelector(".sigaa-ux-action-pill-icon")) {
          actionLink.prepend(makeIcon("plus", "sigaa-ux-action-pill-icon"));
        }
      });

      Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
        const src = img.getAttribute("src") || "";
        if (src.includes("adicionar.gif")) {
          img.remove();
          return;
        }

        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon("close", "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger"));

        const nextNode = img.nextSibling;
        img.parentNode.insertBefore(item, img);
        img.remove();

        if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
          const cleanText = nextNode.textContent.replace(/^\s*:\s*/, "").trim();
          if (cleanText) {
            const textSpan = document.createElement("span");
            textSpan.textContent = cleanText;
            item.appendChild(textSpan);
          }
          nextNode.remove();
        }
      });
    }

    form.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) {
          if (!row.querySelector("th, td, input, a, button")) row.remove();
          return;
        }

        // Estado vazio
        const firstText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
        if (cells.length === 1 && /não há solicitações/i.test(firstText)) {
          row.classList.add("sigaa-ux-empty-row");
          const emptyCell = cells[0];
          emptyCell.classList.add("sigaa-ux-empty-cell");
          if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
            const box = document.createElement("div");
            box.className = "sigaa-ux-empty-state";
            box.setAttribute("role", "status");
            box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
            const msg = document.createElement("span");
            msg.textContent = firstText;
            box.appendChild(msg);
            emptyCell.textContent = "";
            emptyCell.appendChild(box);
          }
          return;
        }

        if (row.classList.contains("bibliotecaDestino") || row.classList.contains("bibliotecaOrigem")) {
          return;
        }

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        row.querySelectorAll('a:has(img[src*="delete"])').forEach((link) => {
          const actionCell = link.closest("td");
          if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
          if (!link.classList.contains("sigaa-ux-view-action")) {
            link.classList.add("sigaa-ux-view-action", "sigaa-ux-view-action-danger");
            link.setAttribute("title", "Cancelar Solicitação");
            link.setAttribute("aria-label", "Cancelar Solicitação");
            link.textContent = "";
            link.appendChild(makeIcon("close", "sigaa-ux-view-icon"));
          }
        });
      });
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
