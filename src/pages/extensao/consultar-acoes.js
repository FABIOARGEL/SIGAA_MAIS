/* SIGAA MAIS — Extensão · Consultar Ações de Extensão
   Enriquece cabeçalho, painel de usuário e formulário de busca de ações de extensão
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces/Prototype). */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector('form[name="formBuscaAtividade"], #formBuscaAtividade');
  const headingText = (document.querySelector("#conteudo > h2")?.textContent || "").trim();
  const isExtensaoContext =
    (window.location.pathname.includes("/extensao/Atividade/") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('#conteudo form[action*="/extensao/Atividade/"]')) ||
    /a[çc][õo]es de extens[ãa]o|dados da a[çc][ãa]o/i.test(headingText);
  const viewTable = isExtensaoContext ? document.querySelector("#conteudo table.visualizacao") : null;
  const isExtensaoView =
    (window.location.pathname.includes("/extensao/Atividade/view.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('#conteudo form[action*="/extensao/Atividade/view.jsf"]')) ||
    Boolean(viewTable);
  const isExtensaoBusca =
    (window.location.pathname.includes("/extensao/Atividade/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    isExtensaoView ||
    Boolean(form);

  if (!isExtensaoBusca) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    (window.location.pathname.includes("/biblioteca/") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    document.querySelector("#formBuscaInternaArtigos, #formBuscaInternaAcervoBiblioteca")
  ) {
    return;
  }
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-active");
  if (isExtensaoView) {
    document.body.classList.add("sigaa-ux-extensao-view-active");
  }
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "cx. postal": "mail",
        "abrir chamado": "clipboard",
        "menu discente": "graduation",
        "alterar senha": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (!link) return;
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Helpers para substituir GIFs/PNGs legados por SVG mantendo eventos ──
  function wrapLegacyIconWithSvg(img, iconName, wrapperClass, titleText) {
    if (!img || img.closest(".sigaa-ux-icon-trigger")) return null;
    const trigger = document.createElement("span");
    trigger.className = `sigaa-ux-icon-trigger ${wrapperClass}`;
    if (titleText) trigger.setAttribute("title", titleText);
    img.parentNode.insertBefore(trigger, img);
    trigger.appendChild(makeIcon(iconName, "sigaa-ux-trigger-svg"));
    img.classList.add("sigaa-ux-legacy-hitbox");
    trigger.appendChild(img);
    return trigger;
  }

  // ── 4. Formulário de busca: feedback visual, campos especiais e SVGs ───────
  if (form) {
    const caption = form.querySelector("table.formulario > caption");
    if (caption && !caption.querySelector(".sigaa-ux-caption-title")) {
      const titleWrap = document.createElement("span");
      titleWrap.className = "sigaa-ux-caption-title";
      titleWrap.appendChild(makeIcon("research", "sigaa-ux-caption-icon"));
      while (caption.firstChild) {
        titleWrap.appendChild(caption.firstChild);
      }
      caption.appendChild(titleWrap);
    }

    const placeholders = {
      "formBuscaAtividade:buscaTitulo": "Digite parte do título da ação...",
      "formBuscaAtividade:buscaCodigo": "Ex: PJ001-2026",
      "formBuscaAtividade:buscaPalavrasChave": "Ex: sustentabilidade, educação...",
      "formBuscaAtividade:buscaNomeServidor": "Digite 3 ou mais letras do nome..."
    };
    Object.entries(placeholders).forEach(([id, text]) => {
      const input = document.getElementById(id);
      if (input && !input.getAttribute("placeholder")) {
        input.setAttribute("placeholder", text);
      }
    });

    const indicator = document.getElementById("indicator");
    if (indicator) {
      const indImg = indicator.querySelector("img");
      if (indImg) {
        indImg.replaceWith(makeIcon("refresh", "sigaa-ux-spinner-icon"));
      }
    }

    const rows = form.querySelectorAll("table.formulario > tbody > tr");
    rows.forEach((row) => {
      const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
      if (!checkbox) return;

      const syncActiveState = () => {
        row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
      };
      syncActiveState();
      checkbox.addEventListener("change", syncActiveState);

      const fieldCell = row.querySelector("td:nth-child(3)");
      if (fieldCell) {
        const calImgs = Array.from(fieldCell.querySelectorAll('img[src*="calendar.gif"]'));
        if (calImgs.length > 0) {
          fieldCell.classList.add("sigaa-ux-date-range-cell");
          const dateInputs = Array.from(fieldCell.querySelectorAll('input[type="text"]'));
          dateInputs.forEach((input, idx) => {
            if (!input.getAttribute("placeholder")) {
              input.setAttribute("placeholder", "dd/mm/aaaa");
            }
            const calImg = calImgs[idx];
            if (calImg && !input.closest(".sigaa-ux-date-group")) {
              const group = document.createElement("span");
              group.className = "sigaa-ux-date-group";
              input.parentNode.insertBefore(group, input);
              group.appendChild(input);
              const trigger = wrapLegacyIconWithSvg(
                calImg,
                "calendar",
                "sigaa-ux-calendar-trigger",
                "Selecionar data no calendário"
              );
              if (trigger) {
                group.appendChild(trigger);
                if (SigaaUX.DOM.attachNativeDatePicker) {
                  SigaaUX.DOM.attachNativeDatePicker(trigger, input, calImg);
                }
              }
            }
          });

          Array.from(fieldCell.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() === "a") {
              const sep = document.createElement("span");
              sep.className = "sigaa-ux-date-sep";
              sep.textContent = "até";
              node.replaceWith(sep);
            }
          });
        } else {
          const helpImg = fieldCell.querySelector('img[src*="ajuda.gif"]');
          if (helpImg) {
            fieldCell.classList.add("sigaa-ux-inline-field-cell");
            wrapLegacyIconWithSvg(helpImg, "info", "sigaa-ux-help-trigger", "Mais informações");
          } else if (fieldCell.querySelector("#indicator")) {
            fieldCell.classList.add("sigaa-ux-inline-field-cell");
          }
        }
      }

      const controls = row.querySelectorAll('input[type="text"], select');
      controls.forEach((control) => {
        const activateFilter = () => {
          if (control.tagName === "SELECT" && control.value === "0") {
            return;
          }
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

    // Toggle de filtros quando há resultados listados
    const resultTables = document.querySelectorAll("#conteudo table.listagem");
    if (resultTables.length > 0 && caption && !caption.querySelector(".sigaa-ux-filters-toggle")) {
      const filterTable = form.querySelector("table.formulario");
      const filterBody = filterTable && filterTable.querySelector(":scope > tbody");
      if (filterBody && !filterBody.id) {
        filterBody.id = "sigaa-ux-extensao-filters-body";
      }
      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "sigaa-ux-filters-toggle";
      if (filterBody && filterBody.id) {
        toggleBtn.setAttribute("aria-controls", filterBody.id);
      }

      const syncCollapsed = (collapsed) => {
        form.classList.toggle("sigaa-ux-filters-collapsed", collapsed);
        toggleBtn.setAttribute("aria-expanded", collapsed ? "false" : "true");
        toggleBtn.textContent = collapsed ? "Mostrar filtros" : "Ocultar filtros";
      };

      syncCollapsed(true);
      toggleBtn.addEventListener("click", () => {
        syncCollapsed(!form.classList.contains("sigaa-ux-filters-collapsed"));
      });
      caption.appendChild(toggleBtn);
    }
  }

  // ── 5. Legenda (.infoAltRem) e Tabela de Resultados (table.listagem) ───────
  document.querySelectorAll("#conteudo .infoAltRem img").forEach((img) => {
    const src = img.getAttribute("src") || "";
    let iconName = "research";
    if (src.includes("printer")) iconName = "printer";
    else if (src.includes("view2")) iconName = "clipboardCheck";
    else if (src.includes("report")) iconName = "bookOpen";
    else if (src.includes("view.gif")) iconName = isExtensaoView ? "fileText" : "research";

    const item = document.createElement("span");
    item.className = "sigaa-ux-legend-item";
    const legendIcon = makeIcon(iconName, "sigaa-ux-legend-icon");
    legendIcon.setAttribute("aria-hidden", "true");
    item.appendChild(legendIcon);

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

  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (table.closest("table.visualizacao")) return;

    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    table.querySelectorAll("tbody tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      const viewLink = row.querySelector('a[id$=":visualizar"], a:has(img[src*="view.gif"])');
      const printLink = row.querySelector('a[id$=":imprimir"], a:has(img[src*="printer.png"])');

      const titleCell = cells[1];
      if (titleCell) {
        titleCell.classList.add("sigaa-ux-col-title");
        if (viewLink && !titleCell.querySelector(".sigaa-ux-title-link")) {
          const titleNodes = [];
          for (const node of Array.from(titleCell.childNodes)) {
            if (node.nodeType === Node.ELEMENT_NODE && (node.tagName === "BR" || node.tagName === "I")) {
              break;
            }
            titleNodes.push(node);
          }
          const hasText = titleNodes.some((n) => (n.textContent || "").trim() !== "");
          if (hasText) {
            const titleLink = document.createElement("a");
            titleLink.className = "sigaa-ux-title-link";
            titleLink.href = "#";
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              viewLink.click();
            });
            titleCell.insertBefore(titleLink, titleNodes[0]);
            titleNodes.forEach((n) => titleLink.appendChild(n));
          }
        }
      }

      [
        { link: viewLink, icon: "research", label: "Visualizar Ação" },
        { link: printLink, icon: "printer", label: "Versão para Impressão" }
      ].forEach(({ link, icon, label }) => {
        if (!link) return;
        const actionCell = link.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-col-action");
        if (!link.classList.contains("sigaa-ux-view-action")) {
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", label);
          link.setAttribute("aria-label", label);
          link.textContent = "";
          link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
        }
      });
    });
  });

  // ── 5b. Visualização da Ação de Extensão (table.visualizacao) ──────────────
  if (isExtensaoView && viewTable) {
    const odsImg = viewTable.querySelector('img[src*="/img/ODS/"]');
    if (odsImg) {
      const odsCell = odsImg.closest("td");
      if (odsCell) odsCell.classList.add("sigaa-ux-ods-cell");
    }

    viewTable.querySelectorAll("table.listagem, #tbAtividades").forEach((nestedTable) => {
      const headers = Array.from(nestedTable.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );
      const isBudgetTable =
        headers.some((h) => /valor\s+unit/i.test(h)) &&
        headers.some((h) => /valor\s+total/i.test(h));
      if (isBudgetTable) {
        nestedTable.classList.add("sigaa-ux-budget-table");
      }

      let visibleRows = 0;
      nestedTable.querySelectorAll("tbody > tr").forEach((tr) => {
        const text = (tr.textContent || "").replace(/\u00a0/g, " ").trim();
        if (!text && !tr.querySelector("img, a, input, button")) {
          tr.classList.add("sigaa-ux-empty-row");
          return;
        }
        visibleRows += 1;

        const rowCells = Array.from(tr.children).filter((el) => el.tagName === "TD");
        if (isBudgetTable && headers.length > 0) {
          // Corrige colspan excedente (ex.: colspan="5" em tabela de 4 colunas)
          if (rowCells.length === 1 && Number(rowCells[0].getAttribute("colspan") || 0) > headers.length) {
            rowCells[0].setAttribute("colspan", String(headers.length));
          }
          const styleAttr = (tr.getAttribute("style") || "").toLowerCase();
          if (rowCells.length === 1 && rowCells[0].hasAttribute("colspan")) {
            tr.classList.add("sigaa-ux-budget-category");
          } else if (styleAttr.includes("#eee") || /sub-total|^total:/i.test(text)) {
            tr.classList.add("sigaa-ux-budget-total");
            // Mapeia rótulos de trás para frente nas linhas de subtotal/total com colspan
            let colCursor = headers.length - 1;
            for (let i = rowCells.length - 1; i >= 1; i -= 1) {
              if (headers[colCursor]) {
                rowCells[i].setAttribute("data-label", headers[colCursor]);
              }
              colCursor -= 1;
            }
          }
        }

        if (headers.length > 0 && !tr.classList.contains("sigaa-ux-budget-category") && !tr.classList.contains("sigaa-ux-budget-total")) {
          rowCells.forEach((cell, idx) => {
            if (headers[idx] && !cell.hasAttribute("data-label")) {
              cell.setAttribute("data-label", headers[idx]);
            }
          });
        }
      });
      if (visibleRows === 0 && nestedTable.classList.contains("listagem")) {
        nestedTable.classList.add("sigaa-ux-empty-table");
      }
      const parentCell = nestedTable.parentElement?.closest("td");
      if (parentCell && parentCell.closest("table.visualizacao") === viewTable) {
        parentCell.classList.add("sigaa-ux-nested-table-cell");
      }
      if (!nestedTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        nestedTable.parentNode.insertBefore(wrapper, nestedTable);
        wrapper.appendChild(nestedTable);
      }
    });

    viewTable.querySelectorAll('img[src*="information.png"]').forEach((img) => {
      wrapLegacyIconWithSvg(img, "info", "sigaa-ux-help-trigger", "Mais informações");
    });

    viewTable.querySelectorAll('#tbAutorizacao img[src*="view.gif"]').forEach((img) => {
      wrapLegacyIconWithSvg(img, "fileText", "sigaa-ux-help-trigger", "Visualizar Justificativa");
    });

    viewTable.querySelectorAll('#tbArquivo img[src*="view.gif"]').forEach((img) => {
      wrapLegacyIconWithSvg(img, "fileText", "sigaa-ux-help-trigger", "Visualizar Arquivo");
    });

    viewTable.querySelectorAll('#tbDis a:has(img[src*="view2.gif"]), #tbDis a:has(img[src*="view.gif"])').forEach((link) => {
      const actionCell = link.closest("td");
      if (actionCell) actionCell.classList.add("sigaa-ux-col-action");
      if (!link.classList.contains("sigaa-ux-view-action")) {
        const label = link.getAttribute("title") || "Visualizar Plano de Trabalho";
        link.classList.add("sigaa-ux-view-action");
        link.setAttribute("title", label);
        link.setAttribute("aria-label", label);
        link.textContent = "";
        link.appendChild(makeIcon("fileText", "sigaa-ux-view-icon"));
      }
    });

    viewTable.querySelectorAll("tr").forEach((row) => {
      if (row.closest("table.visualizacao") !== viewTable) return;
      const cells = Array.from(row.children);
      if (cells.length === 0) return;
      const isEmpty = cells.every(
        (cell) =>
          (cell.textContent || "").trim() === "" &&
          cell.querySelectorAll("img, input, a, table, select, textarea, button").length === 0
      );
      if (isEmpty) {
        row.classList.add("sigaa-ux-empty-row");
      }
    });
  }

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-extensao-footer");
})();
