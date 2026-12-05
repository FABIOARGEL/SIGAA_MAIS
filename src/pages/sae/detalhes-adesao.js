/* SIGAA MAIS — SAE · Cadastro Único (Detalhes da Adesão / Questionário Sócio Econômico)
   Enriquece cabeçalho, questionário, conforto familiar, grupo familiar, documentos
   anexados e histórico com SVGs, badges, filtro de respostas e suporte mobile,
   preservando 100% dos scripts e ações JSF/RichFaces legados. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const questionarioTable = document.querySelector('#conteudo table[id$="dataTableQuestionario"]');
  const participantesTable = document.querySelector("#conteudo #tableParticipantes");
  const documentosTable = document.querySelector('#conteudo table[id$="tabelaDocumentos"]');

  const isDetalhesAdesao = Boolean(
    questionarioTable || (participantesTable && documentosTable)
  );

  if (!isDetalhesAdesao) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-detalhes-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-detalhes-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso carregado sem viewport.js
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

  // ── 4. Estrutura do formulário principal ───────────────────────────────────
  const mainForm =
    questionarioTable?.closest("form") ||
    documentosTable?.closest("form") ||
    participantesTable?.closest("form") ||
    safeQuery("#conteudo form");

  if (mainForm) {
    mainForm.classList.add("sigaa-ux-sae-detalhes-form");
  }

  const shellTable = mainForm?.querySelector(":scope > table.formulario") ||
    safeQuery("#conteudo table.formulario");
  if (shellTable) {
    shellTable.classList.add("sigaa-ux-detalhes-shell");

    const shellTbody = shellTable.querySelector(":scope > tbody");
    if (shellTbody) {
      const topRows = Array.from(shellTbody.children).filter((el) => el.tagName === "TR");
      topRows.forEach((row, index) => {
        const subCell = row.querySelector(":scope > td.subFormulario");
        if (subCell) {
          row.classList.add("sigaa-ux-section-heading-row");
          const headingText = (subCell.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
          const nextRow = topRows[index + 1];
          if (nextRow) {
            nextRow.classList.add("sigaa-ux-section-body-row");
            if (headingText.includes("conforto")) {
              nextRow.classList.add("sigaa-ux-section-conforto");
            } else if (headingText.includes("grupo familiar")) {
              nextRow.classList.add("sigaa-ux-section-familia");
            } else if (headingText.includes("documentos")) {
              nextRow.classList.add("sigaa-ux-section-documentos");
            } else if (headingText.includes("hist")) {
              nextRow.classList.add("sigaa-ux-section-historico");
            }
          }
        } else if (row.querySelector(":scope > td > .infoAltRem")) {
          row.classList.add("sigaa-ux-legend-row");
        } else if (questionarioTable && row.contains(questionarioTable)) {
          row.classList.add("sigaa-ux-section-body-row", "sigaa-ux-section-questionario");
        }
      });
    }
  }

  // ── 5. Questionário Sócio Econômico ────────────────────────────────────────
  if (questionarioTable) {
    questionarioTable.classList.add("sigaa-ux-questionario-table");
    const tbody = questionarioTable.querySelector(":scope > tbody");
    let questionCount = 0;
    let hasUnselectedAlternatives = false;

    if (tbody) {
      Array.from(tbody.children).forEach((row) => {
        if (row.tagName !== "TR") return;
        const text = (row.textContent || "").trim();
        if (!text && row.children.length === 0) {
          row.classList.add("sigaa-ux-empty-row");
          return;
        }

        const pergunta = row.querySelector(".pergunta");
        if (pergunta) {
          questionCount += 1;
          row.classList.add("sigaa-ux-question-row");
          const richPanel = row.querySelector(".rich-panel");
          if (richPanel) {
            richPanel.classList.add("sigaa-ux-open-answer");
          }
          return;
        }

        if (row.classList.contains("alternativa") || row.querySelector("td.alternativa")) {
          row.classList.add("sigaa-ux-alt-row");
          const choice = row.querySelector(".radio, .checkbox");
          const isMarked = Boolean(choice && choice.classList.contains("marcado"));
          row.classList.add(isMarked ? "sigaa-ux-alt-selected" : "sigaa-ux-alt-unselected");
          if (!isMarked) hasUnselectedAlternatives = true;

          if (choice && !choice.querySelector(".sigaa-ux-choice-indicator")) {
            const isCheckbox = choice.classList.contains("checkbox");
            const indicator = document.createElement("span");
            indicator.className = `sigaa-ux-choice-indicator${isCheckbox ? " is-checkbox" : " is-radio"}${isMarked ? " is-marked" : ""}`;
            indicator.setAttribute("aria-hidden", "true");
            if (isMarked) {
              indicator.appendChild(makeIcon("check", "sigaa-ux-choice-check-icon"));
            }
            choice.prepend(indicator);
          }
        }
      });
    }

    if (questionCount > 0 && !questionarioTable.previousElementSibling?.classList.contains("sigaa-ux-questionario-toolbar")) {
      const toolbar = document.createElement("div");
      toolbar.className = "sigaa-ux-questionario-toolbar";

      const summary = document.createElement("span");
      summary.className = "sigaa-ux-questionario-count";
      summary.append(
        makeIcon("clipboardCheck", "sigaa-ux-toolbar-icon"),
        document.createTextNode(`${questionCount} questões respondidas`)
      );
      toolbar.appendChild(summary);

      if (hasUnselectedAlternatives) {
        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "sigaa-ux-filter-marked-btn";
        toggleBtn.setAttribute("aria-pressed", "false");
        toggleBtn.textContent = "Mostrar só respostas selecionadas";
        toggleBtn.addEventListener("click", () => {
          const onlyMarked = questionarioTable.classList.toggle("sigaa-ux-only-marked");
          toggleBtn.setAttribute("aria-pressed", onlyMarked ? "true" : "false");
          toggleBtn.textContent = onlyMarked
            ? "Mostrar todas as alternativas"
            : "Mostrar só respostas selecionadas";
        });
        toolbar.appendChild(toggleBtn);
      }

      questionarioTable.parentNode.insertBefore(toolbar, questionarioTable);
    }
  }

  // ── 6. Itens do conforto familiar ──────────────────────────────────────────
  const confortoRow = safeQuery(".sigaa-ux-section-conforto");
  const confortoTable = confortoRow?.querySelector("table");
  if (confortoTable) {
    confortoTable.classList.add("sigaa-ux-conforto-table");
    confortoTable.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length < 2) return;
      cells[0].classList.add("sigaa-ux-conforto-item");
      cells[1].classList.add("sigaa-ux-conforto-value");
      const qtyText = (cells[1].textContent || "").replace(/\s+/g, " ").trim();
      const isZero = !qtyText || qtyText.toLowerCase() === "nenhum" || qtyText === "0";
      const pill = document.createElement("span");
      pill.className = `sigaa-ux-conforto-qty${isZero ? " is-zero" : " is-active"}`;
      pill.textContent = qtyText || "Nenhum";
      cells[1].textContent = "";
      cells[1].appendChild(pill);
    });
  }

  // ── 7. Grupo Familiar e Resumo Financeiro ──────────────────────────────────
  const wrapTableScroll = (table) => {
    if (!table || table.closest(".sigaa-ux-table-scroll")) return;
    const wrapper = document.createElement("div");
    wrapper.className = "sigaa-ux-table-scroll";
    table.parentNode.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  };

  const applyDataLabels = (table) => {
    if (!table) return;
    const headers = Array.from(table.querySelectorAll("thead th, thead td")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );
    table.querySelectorAll("tbody > tr").forEach((row) => {
      if (row.closest("table") !== table) return;
      Array.from(row.children)
        .filter((el) => el.tagName === "TD")
        .forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
    });
  };

  if (participantesTable) {
    participantesTable.classList.add("sigaa-ux-family-table");
    wrapTableScroll(participantesTable);
    applyDataLabels(participantesTable);

    const familiaSection = participantesTable.closest(".sigaa-ux-section-familia") ||
      participantesTable.closest("td");
    const summaryTable = familiaSection?.querySelector("table:not(#tableParticipantes)");
    if (summaryTable && summaryTable.querySelector("tr.linhaCinza")) {
      summaryTable.classList.add("sigaa-ux-family-summary");
      summaryTable.querySelectorAll("tr.subFormulario").forEach((spacer) => {
        if (!(spacer.textContent || "").trim()) {
          spacer.classList.add("sigaa-ux-empty-row");
        }
      });
      summaryTable.querySelectorAll("tr.linhaCinza > td").forEach((cell) => {
        if (cell.querySelector(".sigaa-ux-metric-label")) return;
        const raw = (cell.textContent || "").replace(/\s+/g, " ").trim();
        const colonIndex = raw.indexOf(":");
        if (colonIndex > 0) {
          const label = raw.slice(0, colonIndex).trim();
          const value = raw.slice(colonIndex + 1).trim();
          const labelEl = document.createElement("span");
          labelEl.className = "sigaa-ux-metric-label";
          labelEl.textContent = label;
          const valueEl = document.createElement("strong");
          valueEl.className = "sigaa-ux-metric-value";
          valueEl.textContent = value;
          cell.textContent = "";
          cell.append(labelEl, valueEl);
        }
      });
    }
  }

  // ── 8. Legenda (.infoAltRem) e Documentos Anexados ─────────────────────────
  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    const items = [];
    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.replace(/^[\s:]+|\s+$/g, "");
        if (text) items.push({ icon: "research", text });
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

  if (documentosTable) {
    documentosTable.classList.add("sigaa-ux-docs-table");
    wrapTableScroll(documentosTable);
    applyDataLabels(documentosTable);

    documentosTable.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      const viewLink = row.querySelector(
        'a[id*="visualizarArquivoDocumento"], a[title*="Visualizar"], a:has(img)'
      );
      if (viewLink) {
        const actionCell = viewLink.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");

        if (!viewLink.classList.contains("sigaa-ux-view-action")) {
          const titleText = viewLink.getAttribute("title") || "Visualizar documento";
          viewLink.classList.add("sigaa-ux-view-action");
          viewLink.setAttribute("title", titleText);
          viewLink.setAttribute("aria-label", titleText);
          viewLink.textContent = "";
          viewLink.appendChild(makeIcon("research", "sigaa-ux-view-icon"));
          const labelSpan = document.createElement("span");
          labelSpan.className = "sigaa-ux-action-label";
          labelSpan.textContent = "Visualizar";
          viewLink.appendChild(labelSpan);
        }

        // Torna o Tipo de Documento (coluna 0) link clicável delegando ao link legado
        const docCell = cells[0];
        if (docCell && !docCell.querySelector("a")) {
          const docName = (docCell.textContent || "").replace(/\s+/g, " ").trim();
          if (docName) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = docName;
            titleLink.setAttribute("aria-label", `Visualizar documento: ${docName}`);
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              viewLink.click();
            });
            docCell.textContent = "";
            docCell.appendChild(titleLink);
          }
        }
      }
    });
  }

  // ── 9. Histórico de Situações ──────────────────────────────────────────────
  const resolveStatusClass = (text) => {
    const normalized = text.toUpperCase();
    if (normalized.includes("VALIDADO") && !normalized.includes("SOLICITADA")) {
      return "sigaa-ux-status-validado";
    }
    if (
      normalized.includes("INDEFERIDO") ||
      normalized.includes("RECUSADO") ||
      normalized.includes("CANCELADO")
    ) {
      return "sigaa-ux-status-indeferido";
    }
    if (normalized.includes("ATUALIZADA")) {
      return "sigaa-ux-status-atualizado";
    }
    return "sigaa-ux-status-pendente";
  };

  const historicoRow = safeQuery(".sigaa-ux-section-historico");
  const historicoTable = historicoRow?.querySelector("table.listagem");
  if (historicoTable) {
    historicoTable.classList.add("sigaa-ux-history-table");
    wrapTableScroll(historicoTable);
    applyDataLabels(historicoTable);

    historicoTable.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      const statusCell = cells[0];
      if (statusCell && !statusCell.querySelector(".sigaa-ux-status-badge")) {
        const statusText = (statusCell.textContent || "").replace(/\s+/g, " ").trim();
        if (statusText) {
          const badge = document.createElement("span");
          badge.className = `sigaa-ux-status-badge ${resolveStatusClass(statusText)}`;
          badge.textContent = statusText;
          statusCell.textContent = "";
          statusCell.appendChild(badge);
        }
      }
    });
  }

  // ── 10. Botão Voltar (tfoot) e rodapé ──────────────────────────────────────
  if (shellTable) {
    const backInput = shellTable.querySelector('tfoot input[type="button"], tfoot input[type="submit"]');
    if (backInput) {
      backInput.classList.add("sigaa-ux-back-btn");
      if (backInput.value && backInput.value.includes("<<")) {
        backInput.value = backInput.value.replace(/<<\s*/, "").trim();
      }
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sae-footer");

  // Estiliza discretamente o parágrafo legado "Modo Mobile | Modo Clássico" fora do #container
  document.querySelectorAll('body > p[align="center"]').forEach((p) => {
    if ((p.textContent || "").toLowerCase().includes("modo mobile")) {
      p.classList.add("sigaa-ux-mode-switcher");
    }
  });
})();
