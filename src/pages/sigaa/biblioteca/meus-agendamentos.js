/* SIGAA MAIS — Biblioteca · Meus Agendamentos de Empréstimo
   Enriquece cabeçalho, painel de usuário, instruções, legenda de ações,
   listagem de agendamentos (inclusive estado vazio) e retorno ao portal,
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
    'form[action*="/biblioteca/informacao_referencia/solicitacao_emprestimo/minhasSolicitacoes.jsf"]'
  );
  const isMeusAgendamentosPage =
    window.location.pathname.includes(
      "/biblioteca/informacao_referencia/solicitacao_emprestimo/minhasSolicitacoes.jsf"
    ) || Boolean(form);

  if (!isMeusAgendamentosPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-agendamentos-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-agendamentos-active", "sigaa-ux-page-shell");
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

  // ── 4. Conteúdo: instruções, legenda e listagem de agendamentos ────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  if (form) {
    form.classList.add("sigaa-ux-agendamentos-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Legenda de ações");
      Array.from(legend.querySelectorAll("img")).forEach((img) => {
        const src = img.getAttribute("src") || "";
        const isDelete = src.includes("delete_old.gif") || src.includes("delete");
        const iconName = isDelete ? "close" : "research";
        const iconClass = isDelete
          ? "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger"
          : "sigaa-ux-legend-icon";

        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon(iconName, iconClass));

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

        // Linha de estado vazio ("Não há solicitações cadastradas.")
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

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        const actionConfigs = [
          {
            selector: 'a:has(img[src*="view.gif"])',
            icon: "research",
            label: "Visualizar",
            danger: false
          },
          {
            selector: 'a:has(img[src*="delete_old.gif"])',
            icon: "close",
            label: "Cancelar",
            danger: true
          }
        ];

        actionConfigs.forEach(({ selector, icon, label, danger }) => {
          row.querySelectorAll(selector).forEach((link) => {
            const actionCell = link.closest("td");
            if (actionCell) {
              actionCell.classList.add("sigaa-ux-cell-actions");
            }
            if (!link.classList.contains("sigaa-ux-view-action")) {
              link.classList.add("sigaa-ux-view-action");
              if (danger) link.classList.add("sigaa-ux-view-action-danger");
              link.setAttribute("title", label);
              link.setAttribute("aria-label", label);
              link.textContent = "";
              link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
            }
          });
        });
      });
    });

    form.querySelectorAll('input[type="submit"], button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
    });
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

  addClass(safeQuery("#rodape"), "sigaa-ux-biblioteca-footer");
})();
