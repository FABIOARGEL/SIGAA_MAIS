/* SIGAA MAIS — Estágio · Mural de Vagas
   Enriquece cabeçalho, painel de usuário, instruções, legenda SVG, listagem de
   ofertas de estágio (incluindo estado vazio) e retorno ao portal, preservando JSF/MyFaces. */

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
    'form[action*="/estagio/oferta_estagio/lista.jsf"]'
  );
  const isMuralVagas =
    (window.location.pathname.includes("/estagio/oferta_estagio/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isMuralVagas) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-estagio-mural-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-estagio-mural-active", "sigaa-ux-page-shell");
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

  // ── 5. Legenda SVG, listagem de vagas e rodapé do formulário ───────────────
  function renderEmptyStateRow(table) {
    let tbody = table.querySelector("tbody");
    if (!tbody) {
      tbody = document.createElement("tbody");
      const tfoot = table.querySelector("tfoot");
      if (tfoot) {
        table.insertBefore(tbody, tfoot);
      } else {
        table.appendChild(tbody);
      }
    }

    const colSpan =
      table.querySelectorAll("thead th").length ||
      Number(table.querySelector("tfoot td[colspan]")?.getAttribute("colspan")) ||
      7;

    const emptyRow = document.createElement("tr");
    emptyRow.className = "sigaa-ux-empty-row";

    const emptyCell = document.createElement("td");
    emptyCell.className = "sigaa-ux-empty-cell";
    emptyCell.colSpan = colSpan;

    const box = document.createElement("div");
    box.className = "sigaa-ux-empty-state";
    box.setAttribute("role", "status");
    const emptyIcon = makeIcon("briefcase", "sigaa-ux-empty-icon");
    emptyIcon.setAttribute("aria-hidden", "true");
    box.appendChild(emptyIcon);

    const msg = document.createElement("span");
    msg.textContent = "Nenhuma oferta de estágio aberta disponível para o seu curso no momento.";
    box.appendChild(msg);

    emptyCell.appendChild(box);
    emptyRow.appendChild(emptyCell);
    tbody.appendChild(emptyRow);
  }

  if (form) {
    form.classList.add("sigaa-ux-mural-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Legenda de ações");

      Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = "research";
        let iconClass = "sigaa-ux-legend-icon";

        if (src.includes("delete")) {
          iconName = "close";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
        } else if (src.includes("check") || src.includes("ok") || src.includes("seta")) {
          iconName = "check";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
        } else if (src.includes("alterar") || src.includes("edit")) {
          iconName = "highlight";
        } else if (src.includes("adicionar") || src.includes("add") || src.includes("user")) {
          iconName = "plus";
        }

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

      const dataRows = Array.from(table.querySelectorAll("tbody > tr")).filter(
        (row) => row.closest("table") === table && row.querySelector("td")
      );

      if (dataRows.length === 0) {
        renderEmptyStateRow(table);
      }

      dataRows.forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        // Estado vazio vindo do backend em linha única
        const firstText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
        if (cells.length === 1 && /nenhum|não há|não existem/i.test(firstText)) {
          row.classList.add("sigaa-ux-empty-row");
          const emptyCell = cells[0];
          emptyCell.classList.add("sigaa-ux-empty-cell");
          if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
            const box = document.createElement("div");
            box.className = "sigaa-ux-empty-state";
            box.setAttribute("role", "status");
            const emptyIcon = makeIcon("briefcase", "sigaa-ux-empty-icon");
            emptyIcon.setAttribute("aria-hidden", "true");
            box.appendChild(emptyIcon);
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
          { selector: 'a:has(img[src*="view"])', icon: "research", label: "Visualizar oferta", variant: "", isView: true },
          { selector: 'a:has(img[src*="alterar"])', icon: "highlight", label: "Alterar", variant: "" },
          { selector: 'a:has(img[src*="check"]), a:has(img[src*="seta"])', icon: "check", label: "Inscrever-se / Selecionar", variant: "sigaa-ux-view-action-success" },
          { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Cancelar / Remover", variant: "sigaa-ux-view-action-danger" }
        ];

        let primaryViewLink = null;
        actionConfigs.forEach(({ selector, icon, label, variant, isView }) => {
          row.querySelectorAll(selector).forEach((link) => {
            if (isView && !primaryViewLink) primaryViewLink = link;
            const actionCell = link.closest("td");
            if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
            if (!link.classList.contains("sigaa-ux-view-action")) {
              link.classList.add("sigaa-ux-view-action");
              if (variant) link.classList.add(variant);
              const titleText = link.getAttribute("title") || label;
              link.setAttribute("title", titleText);
              link.setAttribute("aria-label", titleText);
              link.textContent = "";
              link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
            }
          });
        });

        // Torna o título/descrição principal da oferta clicável no desktop e mobile
        if (primaryViewLink) {
          const titleCellIndex = headers.findIndex((h) =>
            /título|oferta|vaga|concedente|empresa|descri/i.test(h)
          );
          const targetCell =
            (titleCellIndex >= 0 ? cells[titleCellIndex] : null) ||
            cells.find((c) => !c.classList.contains("sigaa-ux-cell-actions") && c.textContent.trim());

          if (targetCell && !targetCell.querySelector("a, button")) {
            const text = targetCell.textContent.replace(/\s+/g, " ").trim();
            if (text) {
              const titleBtn = document.createElement("button");
              titleBtn.type = "button";
              titleBtn.className = "sigaa-ux-title-link";
              titleBtn.textContent = text;
              titleBtn.addEventListener("click", () => primaryViewLink.click());
              targetCell.textContent = "";
              targetCell.appendChild(titleBtn);
            }
          }
        }
      });

      // Botões de rodapé (ex.: Cancelar)
      table.querySelectorAll('tfoot input[type="submit"], tfoot button').forEach((btn) => {
        btn.classList.add("sigaa-ux-btn-secondary");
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

  addClass(safeQuery("#rodape"), "sigaa-ux-estagio-footer");
})();
