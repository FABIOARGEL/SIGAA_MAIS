/* SIGAA MAIS — Stricto Sensu · Consulta Bancas de Defesas
   Enriquece cabeçalho, painel de usuário, formulário de busca (com seletor de
   datas acessível e ícone SVG), listagem de bancas/resultados e retorno ao portal,
   preservando JSF/MyFaces/Prototype. */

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
    'form#formulario[action*="/stricto/banca_pos/consulta_defesas.jsf"], form[action*="/stricto/banca_pos/consulta_defesas.jsf"]'
  );
  const viewForm = document.querySelector(
    'form#listagem[action*="/stricto/banca_pos/view_defesas.jsf"], form[action*="/stricto/banca_pos/view_defesas.jsf"]'
  );
  const isConsultaDefesas =
    (window.location.pathname.includes("/stricto/banca_pos/consulta_defesas.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    (window.location.pathname.includes("/stricto/banca_pos/view_defesas.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form) ||
    Boolean(viewForm);

  if (!isConsultaDefesas) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-stricto-defesas-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-stricto-defesas-active");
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

  // ── 4. Formulário de busca de bancas ───────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-defesas-form");

    const searchTable = form.querySelector("table.formulario");
    if (searchTable) {
      searchTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.closest("table") !== searchTable) return;

        const checkbox = row.querySelector('td:first-child input[type="checkbox"]');
        const labelEl = row.querySelector("td:nth-child(2)");
        const labelText = labelEl ? labelEl.textContent.replace(/[:?]\s*$/, "").trim() : "";

        // Estiliza tabelas aninhadas de botões de rádio
        row.querySelectorAll("td:nth-child(3) > table").forEach((radioTable) => {
          radioTable.classList.add("sigaa-ux-radio-group");
        });

        // Associa aria-label aos controles principais
        const controls = row.querySelectorAll('input[type="text"], select, input[type="radio"]');
        controls.forEach((control) => {
          if (control.type !== "radio" && !control.getAttribute("aria-label") && labelText) {
            control.setAttribute("aria-label", labelText);
          }
        });

        // Envolve campos de data + calendar.gif com ícone SVG acessível
        const dateInput = row.querySelector('input[id*="dtInicio"], input[id*="dtFim"]');
        const calImg = row.querySelector('img[src*="calendar.gif"]');
        if (dateInput && calImg && !dateInput.closest(".sigaa-ux-date-field")) {
          const fieldWrap = document.createElement("div");
          fieldWrap.className = "sigaa-ux-date-field";

          const calWrap = document.createElement("span");
          calWrap.className = "sigaa-ux-calendar-wrap";
          calWrap.setAttribute("role", "button");
          calWrap.setAttribute("tabindex", "0");
          const calLabel = labelText
            ? `Abrir calendário para ${labelText}`
            : "Abrir calendário";
          calWrap.setAttribute("aria-label", calLabel);
          calWrap.setAttribute("title", calLabel);

          calImg.classList.add("sigaa-ux-legacy-calendar-img");
          calImg.setAttribute("alt", "");

          dateInput.parentNode.insertBefore(fieldWrap, dateInput);
          fieldWrap.appendChild(dateInput);

          const dateSpan = row.querySelector('span[id*="dtInicioSpan"], span[id*="dtFimSpan"]');
          if (dateSpan) fieldWrap.appendChild(dateSpan);

          calWrap.appendChild(makeIcon("calendar", "sigaa-ux-calendar-icon"));
          calWrap.appendChild(calImg);
          fieldWrap.appendChild(calWrap);
          if (SigaaUX.DOM.attachNativeDatePicker) {
            SigaaUX.DOM.attachNativeDatePicker(calWrap, dateInput, calImg);
          }

          calWrap.addEventListener("keydown", (event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              calWrap.click();
            }
          });
        }

        if (!checkbox) return;

        const syncActiveState = () => {
          row.classList.toggle("sigaa-ux-filter-active", checkbox.checked);
        };
        syncActiveState();
        checkbox.addEventListener("change", syncActiveState);

        controls.forEach((control) => {
          const activateFilter = () => {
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

      const submitBtn = searchTable.querySelector('tfoot input[id*="buscar"], tfoot input[type="submit"]:first-child');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = searchTable.querySelector('tfoot input[id*="cancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  // ── 5. Legenda (.infoAltRem), estado vazio e listagem de resultados ────────
  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    const items = [];
    let currentIcon = null;

    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "IMG") {
        const src = (node.getAttribute("src") || "").toLowerCase();
        if (src.includes("pdf")) currentIcon = "filePdf";
        else if (src.includes("video") || src.includes("camera")) currentIcon = "monitor";
        else currentIcon = "research";
      } else if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.replace(/^[\s:]+|\s+$/g, "");
        if (text) {
          items.push({ icon: currentIcon || "info", text });
          currentIcon = null;
        }
      }
    });

    if (items.length > 0) {
      legend.classList.add("sigaa-ux-legend-bar");
      legend.textContent = "";
      items.forEach(({ icon, text }) => {
        const span = document.createElement("span");
        span.className = "sigaa-ux-legend-item";
        span.append(makeIcon(icon, "sigaa-ux-legend-icon"), document.createTextNode(text));
        legend.appendChild(span);
      });
    }
  });

  document.querySelectorAll("#conteudo > center").forEach((center) => {
    const emEl = center.querySelector("i");
    if (!emEl) return;
    const text = (emEl.textContent || "").replace(/\s+/g, " ").trim();
    if (!/nenhum|n\u00e3o foram encontrad/i.test(text)) return;
    center.classList.add("sigaa-ux-empty-card");
    center.setAttribute("role", "status");
    center.textContent = "";
    center.append(makeIcon("graduation", "sigaa-ux-empty-icon"), document.createTextNode(text));
  });

  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headRows = Array.from(table.querySelectorAll("thead > tr"));
    const isTwoRowDefesasHead =
      headRows.length >= 2 &&
      Boolean(headRows[0].querySelector('th[colspan="2"]'));

    const singleHeaders =
      !isTwoRowDefesasHead && headRows[0]
        ? Array.from(headRows[0].querySelectorAll("th, td")).map((th) =>
            (th.textContent || "").replace(/\s+/g, " ").trim()
          )
        : [];

    table.querySelectorAll("tbody > tr").forEach((row) => {
      if (row.closest("table") !== table) return;

      if (row.querySelector("td.subFormulario")) {
        row.classList.add("sigaa-ux-group-row");
        return;
      }

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      if (isTwoRowDefesasHead) {
        const isDiscenteRow = Boolean(
          row.querySelector('td[colspan="2"]') ||
          ((cells[0]?.textContent || "").trim() !== "" && !row.querySelector('a[id*="linkParaVisualizarDadosDefesa"]'))
        );

        if (isDiscenteRow) {
          row.classList.add("sigaa-ux-discente-row");
          if (cells[0] && (cells[0].textContent || "").trim()) {
            cells[0].classList.add("sigaa-ux-cell-matricula");
            cells[0].setAttribute("data-label", "Matrícula");
          }
          if (cells[1] && (cells[1].textContent || "").trim()) {
            cells[1].classList.add("sigaa-ux-cell-nome");
            cells[1].setAttribute("data-label", "Discente");
            const nivelText = (cells[2]?.textContent || "").replace(/\s+/g, " ").trim();
            if (nivelText) {
              const rawNome = cells[1].textContent.replace(/\s+/g, " ").trim();
              const cleaned = rawNome.replace(new RegExp(`\\s*\\(${nivelText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\)\\s*$`, "i"), "").trim();
              if (cleaned) cells[1].textContent = cleaned;
            }
          }
          if (cells[2] && (cells[2].textContent || "").trim()) {
            cells[2].classList.add("sigaa-ux-cell-nivel");
            cells[2].setAttribute("data-label", "Nível");
          }
        } else {
          row.classList.add("sigaa-ux-banca-row");
          if (cells[1] && (cells[1].textContent || "").trim()) {
            cells[1].classList.add("sigaa-ux-cell-tipo");
            cells[1].setAttribute("data-label", "Tipo");
          }
          if (cells[2] && (cells[2].textContent || "").trim()) {
            cells[2].classList.add("sigaa-ux-cell-titulo");
            cells[2].setAttribute("data-label", "Título do Trabalho");
          }
          if (cells[3] && (cells[3].textContent || "").trim()) {
            cells[3].classList.add("sigaa-ux-cell-data");
            cells[3].setAttribute("data-label", "Data");
            cells[3].style.textAlign = "";
          }
        }
      } else {
        cells.forEach((cell, idx) => {
          if (singleHeaders[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", singleHeaders[idx]);
          }
        });
      }

      let primaryViewLink = null;
      row.querySelectorAll('a:has(img[src*="view"]), a:has(img[src*="buscar"]), a:has(img[src*="pdf"]), a:has(img[src*="video"])').forEach((link) => {
        const actionCell = link.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
        if (!link.classList.contains("sigaa-ux-view-action")) {
          const img = link.querySelector("img");
          const src = (img?.getAttribute("src") || "").toLowerCase();
          let iconName = "research";
          if (src.includes("pdf")) iconName = "filePdf";
          else if (src.includes("video") || src.includes("camera")) iconName = "monitor";

          if (!primaryViewLink && iconName === "research") {
            primaryViewLink = link;
          }

          const titleText = link.getAttribute("title") || "Visualizar detalhes";
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", titleText);
          link.setAttribute("aria-label", titleText);
          link.textContent = "";
          link.appendChild(makeIcon(iconName, "sigaa-ux-view-icon"));
        }
      });

      // Transforma o texto da coluna de título/discente em link acessível no mobile/desktop
      if (primaryViewLink) {
        const titleCell = cells.find((cell) => {
          const label = (cell.getAttribute("data-label") || "").toLowerCase();
          return label.includes("título") || label.includes("titulo") || label.includes("discente");
        });
        if (titleCell && !titleCell.querySelector("a")) {
          const text = (titleCell.textContent || "").trim();
          if (text) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = text;
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              primaryViewLink.click();
            });
            titleCell.textContent = "";
            titleCell.appendChild(titleLink);
          }
        }
      }
    });

    if (isTwoRowDefesasHead && !table.querySelector("tbody.sigaa-ux-student-tbody")) {
      const origTbody = table.querySelector("tbody");
      if (origTbody) {
        const rows = Array.from(origTbody.children).filter((el) => el.tagName === "TR");
        let currentStudentBody = null;
        rows.forEach((row) => {
          if (row.classList.contains("sigaa-ux-group-row")) {
            currentStudentBody = null;
            const groupBody = document.createElement("tbody");
            groupBody.className = "sigaa-ux-group-tbody";
            groupBody.appendChild(row);
            table.appendChild(groupBody);
          } else if (row.classList.contains("sigaa-ux-discente-row")) {
            currentStudentBody = document.createElement("tbody");
            currentStudentBody.className = "sigaa-ux-student-tbody";
            currentStudentBody.appendChild(row);
            table.appendChild(currentStudentBody);
          } else if (currentStudentBody) {
            currentStudentBody.appendChild(row);
          } else {
            const fallbackBody = document.createElement("tbody");
            fallbackBody.className = "sigaa-ux-student-tbody";
            fallbackBody.appendChild(row);
            table.appendChild(fallbackBody);
          }
        });
        if (origTbody.children.length === 0) {
          origTbody.remove();
        }
      }
    }
  });

  // ── 5.5. Visualização de Dados da Defesa (view_defesas.jsf) ───────────────
  if (viewForm) {
    viewForm.classList.add("sigaa-ux-defesa-view-form");

    const viewTable = viewForm.querySelector("table.visualizacao");
    if (viewTable) {
      viewTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.querySelector("td.subFormulario")) {
          row.classList.add("sigaa-ux-section-row");
          return;
        }

        // Substitui ícones PDF de Atas por botões com ícone SVG
        row.querySelectorAll('a:has(img[src*="pdf"])').forEach((pdfLink) => {
          if (pdfLink.classList.contains("sigaa-ux-pdf-btn")) return;
          const img = pdfLink.querySelector("img");
          const label = img?.getAttribute("title") || pdfLink.getAttribute("title") || "Abrir PDF";
          pdfLink.classList.add("sigaa-ux-pdf-btn");
          pdfLink.setAttribute("aria-label", label);
          pdfLink.textContent = "";
          pdfLink.append(makeIcon("filePdf", "sigaa-ux-pdf-icon"), document.createTextNode(label));
        });

        // Marca células vazias de seções (ex.: Atas não anexadas)
        const singleCell = row.querySelector(':scope > td[colspan="2"]:not(.subFormulario)');
        if (singleCell && !singleCell.querySelector("a, table") && singleCell.textContent.trim() === "") {
          singleCell.classList.add("sigaa-ux-empty-field-cell");
          const emptySpan = document.createElement("span");
          emptySpan.className = "sigaa-ux-empty-field";
          emptySpan.textContent = "Não disponível";
          singleCell.appendChild(emptySpan);
        }

        // Tabela aninhada de Membros da Banca
        const membersTable = row.querySelector("table");
        if (membersTable && !membersTable.closest(".sigaa-ux-members-scroll")) {
          membersTable.classList.add("sigaa-ux-members-table");
          const scrollWrap = document.createElement("div");
          scrollWrap.className = "sigaa-ux-members-scroll";
          membersTable.parentNode.insertBefore(scrollWrap, membersTable);
          scrollWrap.appendChild(membersTable);

          const mHeaders = Array.from(membersTable.querySelectorAll("thead th, thead td")).map((th) =>
            (th.textContent || "").replace(/\s+/g, " ").trim()
          );
          const memberClasses = [
            "sigaa-ux-member-cpf",
            "sigaa-ux-member-nome",
            "sigaa-ux-member-email",
            "sigaa-ux-member-inst",
            "sigaa-ux-member-tipo"
          ];
          membersTable.querySelectorAll("tbody > tr").forEach((mRow) => {
            if (mRow.closest("thead")) return;
            Array.from(mRow.children)
              .filter((el) => el.tagName === "TD")
              .forEach((cell, idx) => {
                if (mHeaders[idx] && !cell.getAttribute("data-label")) {
                  cell.setAttribute("data-label", mHeaders[idx]);
                }
                if (memberClasses[idx]) {
                  cell.classList.add(memberClasses[idx]);
                }
              });
          });
        }
      });
    }

    const voltarLink = viewForm.querySelector('a[onclick*="jsfcljs"]');
    if (voltarLink) {
      voltarLink.classList.add("sigaa-ux-btn-secondary", "sigaa-ux-back-btn");
      if (!voltarLink.querySelector(".sigaa-ux-back-icon")) {
        const cleanText = (voltarLink.textContent || "").replace(/^[<\s]+/, "").trim() || "Voltar";
        voltarLink.textContent = "";
        voltarLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), document.createTextNode(cleanText));
      }
    }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-stricto-footer");

  const modeLink = document.querySelector('body > p a[href*="/sigaa/mobile/touch/menu.jsf"]');
  if (modeLink && modeLink.parentElement) {
    modeLink.parentElement.classList.add("sigaa-ux-mode-switcher");
  }
})();
