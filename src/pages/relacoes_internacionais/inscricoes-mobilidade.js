/* SIGAA MAIS — Relações Internacionais · Visualizar Inscrição/Processo de Mobilidade
   Enriquece cabeçalho, painel de usuário, formulário de busca, painel de erros,
   legenda SVG, listagem de inscrições e retorno ao portal, preservando JSF/Prototype. */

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
    'form#busca[action*="/relacoes_internacionais/inscricao_mobilidade/list.jsf"], form[action*="/relacoes_internacionais/inscricao_mobilidade/list.jsf"]'
  );
  const isInscricoesMobilidade =
    (window.location.pathname.includes("/relacoes_internacionais/inscricao_mobilidade/list.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isInscricoesMobilidade) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-relacoes-inscricoes-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-relacoes-inscricoes-active", "sigaa-ux-page-shell");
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

  // ── 4. Painel de avisos/erros (usa componente global de dom.js/base.css) ───
  const errorPanel = safeQuery("#painel-erros");
  if (errorPanel) {
    errorPanel.classList.add("sigaa-ux-error-panel");
    if (SigaaUX.DOM.enhanceErrorPanels) SigaaUX.DOM.enhanceErrorPanels();
  }

  // ── 5. Formulário de busca, legenda SVG e listagem ─────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-relacoes-inscricoes-form");

    const searchTable = form.querySelector("table.formulario");
    if (searchTable) {
      searchTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.closest("table") !== searchTable) return;
        const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
        const labelEl = row.querySelector("th, td:nth-child(2)");
        const labelText = labelEl ? labelEl.textContent.replace(/:\s*$/, "").trim() : "";

        const controls = row.querySelectorAll('input[type="text"], select');
        controls.forEach((control) => {
          if (!control.getAttribute("aria-label") && labelText) {
            control.setAttribute("aria-label", labelText);
          }
        });

        if (!checkbox) return;

        const syncActiveState = () => {
          row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
        };
        syncActiveState();
        checkbox.addEventListener("change", syncActiveState);

        controls.forEach((control) => {
          const activateFilter = () => {
            if (control.tagName === "SELECT" && control.value === "") return;
            if (!checkbox.checked) {
              checkbox.checked = true;
              syncActiveState();
            }
          };
          control.addEventListener("change", activateFilter);
          if (control.type === "text") {
            control.addEventListener("input", () => {
              if (control.value.trim() !== "" && !checkbox.checked) {
                checkbox.checked = true;
                syncActiveState();
              }
            });
          }
        });
      });

      const submitBtn = searchTable.querySelector('tfoot input[id*="buscarInscricoes"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = searchTable.querySelector('tfoot input[id*="CancelarBusca"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }

    const legend = document.querySelector("#conteudo .infoAltRem");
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
        } else if (src.includes("check") || src.includes("seta")) {
          iconName = "check";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
        } else if (src.includes("alterar")) {
          iconName = "highlight";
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

    document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      table.querySelectorAll("tbody > tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        const actionConfigs = [
          { selector: 'a:has(img[src*="view"])', icon: "research", label: "Visualizar", variant: "", isView: true },
          { selector: 'a:has(img[src*="alterar"])', icon: "highlight", label: "Alterar", variant: "", isView: false },
          { selector: 'a:has(img[src*="seta"]), a:has(img[src*="check"])', icon: "check", label: "Selecionar", variant: "sigaa-ux-view-action-success", isView: false },
          { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Cancelar / Remover", variant: "sigaa-ux-view-action-danger", isView: false }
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

        if (primaryViewLink) {
          const titleIdx = headers.findIndex((h) => /edital|título|programa|descri/i.test(h));
          const titleCell =
            (titleIdx >= 0 ? cells[titleIdx] : null) ||
            cells.find((c) => !c.classList.contains("sigaa-ux-cell-actions") && c.textContent.trim());
          if (titleCell && !titleCell.querySelector("a, button")) {
            const text = titleCell.textContent.replace(/\s+/g, " ").trim();
            if (text) {
              const titleBtn = document.createElement("button");
              titleBtn.type = "button";
              titleBtn.className = "sigaa-ux-title-link";
              titleBtn.textContent = text;
              titleBtn.addEventListener("click", () => primaryViewLink.click());
              titleCell.textContent = "";
              titleCell.appendChild(titleBtn);
            }
          }
        }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-relacoes-footer");
})();
