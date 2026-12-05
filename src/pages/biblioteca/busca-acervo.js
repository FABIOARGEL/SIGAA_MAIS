/* SIGAA MAIS — Biblioteca · Pesquisa no Acervo
   Enriquece cabeçalho, painel de usuário, orientações, abas YUI, formulários e resultados
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces/YUI/A4J). */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isDetalhesPage = Boolean(
    document.querySelector(
      '#formDetalhesMateriaisInterno, form[action*="/paginaDetalhesMateriaisInterna.jsf"]'
    )
  );
  const form = document.querySelector(
    'form[action*="/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervo.jsf"]'
  );
  const isBuscaAcervoPage =
    !isDetalhesPage &&
    (window.location.pathname.includes(
      "/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervo.jsf"
    ) ||
      Boolean(document.querySelector("#abas-tipos-de-pesquisa-interna")) ||
      Boolean(form));

  if (!isBuscaAcervoPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-acervo-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-acervo-active");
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

  // ── 4. Dicas de busca (.descricaoOperacao) ─────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    notice.setAttribute("aria-label", "Dicas de busca no acervo");
    const h4 = notice.querySelector("h4");
    if (h4 && !h4.querySelector(".sigaa-ux-notice-icon")) {
      h4.classList.add("sigaa-ux-notice-header");
      h4.prepend(makeIcon("info", "sigaa-ux-notice-icon"));
    }
  }

  // ── 5. Formulários de busca nas abas ───────────────────────────────────────
  const tabsContainer = safeQuery("#abas-tipos-de-pesquisa-interna");
  if (tabsContainer) {
    tabsContainer.classList.add("sigaa-ux-acervo-tabs");

    tabsContainer.querySelectorAll("table.formulario, table.subFormulario").forEach((table) => {
      table.querySelectorAll("tr").forEach((row) => {
        const text = (row.textContent || "").replace(/\s+/g, " ").trim();
        const hasInteractive = Boolean(row.querySelector("input, select, button, a, table"));
        if (!text && !hasInteractive) {
          row.classList.add("sigaa-ux-spacer-row");
          return;
        }

        const firstTd = row.querySelector(":scope > td:first-child");
        if (firstTd && firstTd.querySelector('input[type="checkbox"], input[type="radio"]')) {
          firstTd.classList.add("sigaa-ux-check-cell");
        }

        if (row.querySelector('input[type="radio"][value="E"]')) {
          row.classList.add("sigaa-ux-operator-row");
        }

        const th = row.querySelector(":scope > th");
        const control = row.querySelector('input[type="text"], select');
        if (th && control && !control.getAttribute("aria-label")) {
          const label = (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
          if (label) control.setAttribute("aria-label", label);
        }
      });

      // Não aplica .sigaa-ux-btn nos botões falsos ("Aguarde ...") controlados por display: none
      table.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
        if ((btn.id || "").includes("fakeCmd")) return;
        const val = (btn.value || "").trim().toLowerCase();
        if (val === "pesquisar") {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
        } else {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
        }
      });
    });
  }

  // ── 6. Resultados da busca (#formBuscaInternaAcervoBibliotecaResultado) ────
  const resultsForm = safeQuery("#formBuscaInternaAcervoBibliotecaResultado");
  if (resultsForm) {
    const paginationBar = resultsForm.querySelector(":scope > div:first-of-type");
    if (paginationBar && paginationBar.querySelector(".button_pagination")) {
      paginationBar.classList.add("sigaa-ux-pagination");
      paginationBar.setAttribute("role", "navigation");
      paginationBar.setAttribute("aria-label", "Paginação de resultados");
      // Remove &nbsp; soltos para evitar espaços excessivos no layout flex
      Array.from(paginationBar.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) {
          node.remove();
        }
      });
      paginationBar.querySelectorAll("span.button_pagination").forEach((span) => {
        if (/^\d+$/.test((span.textContent || "").trim())) {
          span.classList.add("sigaa-ux-page-current");
          span.setAttribute("aria-current", "page");
        } else {
          span.classList.add("sigaa-ux-page-disabled");
        }
      });
    }

    const legend = resultsForm.querySelector(".infoAltRem");
    if (legend) {
      legend.setAttribute("aria-label", "Legenda de ações");
      Array.from(legend.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && !node.textContent.replace(/\u00a0/g, "").trim()) {
          node.remove();
        }
      });
      Array.from(legend.querySelectorAll("img")).forEach((img) => {
        const src = img.getAttribute("src") || "";
        const iconName = src.includes("submenu")
          ? "menu"
          : src.includes("seta")
            ? "chevronRight"
            : "research";
        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon(iconName, "sigaa-ux-legend-icon"));

        const nextNode = img.nextSibling;
        img.parentNode.insertBefore(item, img);
        img.remove();

        if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
          const cleanText = nextNode.textContent
            .replace(/\u00a0/g, " ")
            .replace(/^\s*:\s*/, "")
            .trim();
          if (cleanText) {
            const textSpan = document.createElement("span");
            textSpan.textContent = cleanText;
            item.appendChild(textSpan);
          }
          nextNode.remove();
        }
      });
    }

    const resultsTable = resultsForm.querySelector("table.listagem");
    if (resultsTable) {
      if (!resultsTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        resultsTable.parentNode.insertBefore(wrapper, resultsTable);
        wrapper.appendChild(resultsTable);
      }

      const headers = Array.from(resultsTable.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      let lastMainCells = null;

      resultsTable.querySelectorAll("tbody tr").forEach((row) => {
        // Ignora linhas dentro da subtabela de Ano
        if (row.closest("table") !== resultsTable) return;

        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) {
          lastMainCells = null;
          if (!row.querySelector("th, td, input, a, button")) row.remove();
          return;
        }

        // Linha secundária (colspan="8"): ou vazia, ou "Baixar Arquivos Associados"
        if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
          const downloadLink = cells[0].querySelector("a");
          if (!downloadLink) {
            row.classList.add("sigaa-ux-empty-subrow");
          } else {
            downloadLink.classList.add("sigaa-ux-download-link");
            const downloadLabel =
              (downloadLink.textContent || "").replace(/\s+/g, " ").trim() ||
              "Baixar Arquivos Associados";
            downloadLink.setAttribute("title", downloadLabel);
            downloadLink.setAttribute("aria-label", downloadLabel);
            cells[0].querySelectorAll("img").forEach((img) => img.remove());
            downloadLink.textContent = "";
            downloadLink.appendChild(makeIcon("download", "sigaa-ux-download-icon"));

            const targetCell =
              lastMainCells &&
              lastMainCells[6] &&
              !(lastMainCells[6].textContent || "").trim() &&
              !lastMainCells[6].querySelector("a, button, input, img, svg")
                ? lastMainCells[6]
                : lastMainCells?.[5];

            if (targetCell) {
              if (targetCell === lastMainCells[6]) {
                targetCell.textContent = "";
                targetCell.classList.add("sigaa-ux-col-action", "sigaa-ux-col-download");
                targetCell.setAttribute("data-label", "Baixar");
              } else {
                targetCell.classList.add("sigaa-ux-col-action-pair");
              }
              targetCell.appendChild(downloadLink);
              row.classList.add("sigaa-ux-empty-subrow");
            } else {
              row.classList.add("sigaa-ux-download-row");
            }
          }
          lastMainCells = null;
          return;
        }

        lastMainCells = cells;

        cells.forEach((cell, idx) => {
          if (headers[idx]) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        if (cells[0]) cells[0].classList.add("sigaa-ux-col-author");
        if (cells[1]) cells[1].classList.add("sigaa-ux-col-title");
        if (cells[2]) {
          cells[2].classList.add("sigaa-ux-col-edition");
          if (
            !(cells[2].textContent || "").replace(/\u00a0/g, "").trim() &&
            !cells[2].querySelector("a, button, input, img, svg")
          ) {
            cells[2].dataset.empty = "true";
          }
        }
        if (cells[3]) cells[3].classList.add("sigaa-ux-col-year");
        if (cells[4]) cells[4].classList.add("sigaa-ux-col-qty");
        if (
          cells[7] &&
          !cells[7].textContent.trim() &&
          !cells[7].querySelector("a, button, input, img, svg")
        ) {
          cells[7].classList.add("sigaa-ux-col-empty");
        }

        const viewLink = row.querySelector('a:has(img[src*="view.gif"])');
        if (
          cells[1] &&
          viewLink &&
          !cells[1].querySelector("a, .sigaa-ux-title-link")
        ) {
          const titleText = (cells[1].textContent || "").replace(/\s+/g, " ").trim();
          if (titleText) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = titleText;
            titleLink.setAttribute("aria-label", `Visualizar informações: ${titleText}`);
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              viewLink.click();
            });
            cells[1].textContent = "";
            cells[1].appendChild(titleLink);
          }
        }

        if (viewLink) {
          const actionCell = viewLink.closest("td");
          if (actionCell) {
            actionCell.classList.add("sigaa-ux-col-action", "sigaa-ux-col-view");
            actionCell.setAttribute("data-label", "Visualizar");
          }
          if (!viewLink.classList.contains("sigaa-ux-view-action")) {
            viewLink.classList.add("sigaa-ux-view-action");
            viewLink.setAttribute("title", "Visualizar Informações dos Materiais Informacionais");
            viewLink.setAttribute("aria-label", "Visualizar Informações dos Materiais Informacionais");
            viewLink.textContent = "";
            viewLink.appendChild(makeIcon("research", "sigaa-ux-view-icon"));
          }
        }

        const selectLink = row.querySelector('a:has(img[src*="seta.gif"])');
        if (selectLink) {
          const selectCell = selectLink.closest("td");
          if (selectCell) {
            selectCell.classList.add("sigaa-ux-col-action", "sigaa-ux-col-select");
            selectCell.setAttribute("data-label", "Selecionar");
          }
          if (!selectLink.classList.contains("sigaa-ux-select-action")) {
            selectLink.classList.add("sigaa-ux-select-action");
            selectLink.setAttribute("title", "Selecionar");
            selectLink.setAttribute("aria-label", "Selecionar");
            selectLink.textContent = "";
            selectLink.appendChild(makeIcon("chevronRight", "sigaa-ux-select-icon"));
          }
        }

        const optionsDiv = row.querySelector('div[id*="divOpcoes"]');
        if (optionsDiv) {
          const optionsCell = optionsDiv.closest("td");
          if (optionsCell) {
            optionsCell.classList.add("sigaa-ux-col-action", "sigaa-ux-col-options");
            optionsCell.setAttribute("data-label", "Opções");
          }
          optionsDiv.classList.add("sigaa-ux-options-trigger");
          const subImg = optionsDiv.querySelector('img[src*="submenu"]');
          if (subImg && !optionsDiv.querySelector(".sigaa-ux-options-btn")) {
            const onmouseoverCode = subImg.getAttribute("onmouseover") || "";
            const titleText = subImg.getAttribute("title") || "Opções";
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sigaa-ux-options-btn";
            btn.setAttribute("title", titleText);
            btn.setAttribute("aria-label", titleText);
            if (onmouseoverCode) {
              btn.setAttribute("onmouseover", onmouseoverCode);
              btn.addEventListener("click", (event) => {
                event.preventDefault();
                lastOptionsBtn = btn;
                lastOptionsClickAt = Date.now();
                const rect = btn.getBoundingClientRect();
                btn.dispatchEvent(
                  new MouseEvent("mouseover", {
                    bubbles: true,
                    cancelable: true,
                    clientX: rect.left + rect.width / 2,
                    clientY: rect.top + rect.height / 2,
                  })
                );
                window.requestAnimationFrame(syncMenuPosition);
                window.setTimeout(syncMenuPosition, 45);
                window.setTimeout(syncMenuPosition, 120);
              });
            }
            btn.appendChild(makeIcon("menu", "sigaa-ux-options-icon"));
            subImg.replaceWith(btn);
          }
        }
      });
    }

    let lastOptionsBtn = null;
    let lastOptionsClickAt = 0;

    const syncMenuPosition = () => {
      if (!lastOptionsBtn || Date.now() - lastOptionsClickAt > 800) return;
      const menu = document.querySelector(
        ".rich-menu-list-border[id*='menuOpcoesTitulosEncontrados_menu']"
      );
      if (!menu || menu.style.display === "none") return;
      const rect = lastOptionsBtn.getBoundingClientRect();
      const mRect = menu.getBoundingClientRect();
      if (!mRect.width || !mRect.height) return;
      const left = Math.max(
        8,
        Math.min(rect.right - mRect.width, window.innerWidth - mRect.width - 8)
      );
      const top =
        rect.bottom + 6 + mRect.height <= window.innerHeight
          ? rect.bottom + 6
          : Math.max(8, rect.top - mRect.height - 6);
      menu.style.setProperty("position", "fixed", "important");
      menu.style.setProperty("left", `${Math.round(left)}px`, "important");
      menu.style.setProperty("top", `${Math.round(top)}px`, "important");
      menu.style.setProperty("right", "auto", "important");
      menu.style.setProperty("bottom", "auto", "important");
    };

    const upgradeContextMenuIcons = (root) => {
      if (!root || !root.querySelectorAll) return;
      root.querySelectorAll(".rich-menu-list-border .rich-menu-item-icon img").forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = "file";
        if (src.includes("book")) iconName = "bookOpen";
        else if (src.includes("marc") || src.includes("visualizar")) iconName = "research";
        else if (src.includes("export")) iconName = "send";
        img.replaceWith(makeIcon(iconName, "sigaa-ux-menu-item-icon"));
      });
    };

    upgradeContextMenuIcons(document);
    if (typeof MutationObserver === "function") {
      const menuObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (
            mutation.type === "attributes" &&
            mutation.target.nodeType === Node.ELEMENT_NODE &&
            mutation.target.classList?.contains("rich-menu-list-border")
          ) {
            upgradeContextMenuIcons(mutation.target);
            syncMenuPosition();
            continue;
          }
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            if (
              node.classList?.contains("rich-menu-list-border") ||
              node.querySelector?.(".rich-menu-list-border")
            ) {
              upgradeContextMenuIcons(node);
              syncMenuPosition();
            }
          });
        }
      });
      menuObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style"],
      });
    }
  }

  // ── 7. Link de retorno ao Portal do Discente e rodapé ─────────────────────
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
