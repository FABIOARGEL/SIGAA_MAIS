/* SIGAA MAIS — Biblioteca · Pesquisa Artigo no Acervo
   Enriquece cabeçalho, painel de usuário, orientações, formulário de busca de artigos,
   resultados e modal de detalhes, mantendo compatibilidade total com desktop, mobile
   e scripts legados do SIGAA (JSF/MyFaces/A4J/PrimeFaces/Prototype). */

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
    '#formBuscaInternaArtigos, form[action*="/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervoArtigos.jsf"]'
  );
  const isBuscaArtigosPage =
    window.location.pathname.includes(
      "/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervoArtigos.jsf"
    ) || Boolean(form);

  if (!isBuscaArtigosPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-artigos-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-artigos-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce } = SigaaUX.DOM;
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
    notice.setAttribute("aria-label", "Dicas de busca de artigos no acervo");
    const h4 = notice.querySelector("h4");
    if (h4 && !h4.querySelector(".sigaa-ux-notice-icon")) {
      h4.classList.add("sigaa-ux-notice-header");
      h4.prepend(makeIcon("info", "sigaa-ux-notice-icon"));
    }
  }

  // ── 5. Formulário de busca de artigos (#formBuscaInternaArtigos) ───────────
  function enhanceForm() {
    const currentForm = safeQuery("#formBuscaInternaArtigos");
    if (!currentForm) return;
    currentForm.classList.add("sigaa-ux-artigos-form");

    currentForm.querySelectorAll("table.formulario").forEach((table) => {
      if (table.dataset.sigaaUxFormDone === "1") return;
      table.dataset.sigaaUxFormDone = "1";
      table.querySelectorAll("tbody tr").forEach((row) => {
        const firstTd = row.querySelector(":scope > td:first-child");
        const th = row.querySelector(":scope > th");
        const label = th
          ? (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim()
          : "";

        const check = firstTd ? firstTd.querySelector('input[type="checkbox"]') : null;
        if (firstTd && check) {
          firstTd.classList.add("sigaa-ux-check-cell");
          if (label && !check.getAttribute("aria-label")) {
            check.setAttribute("aria-label", `Filtrar por ${label}`);
          }
        }

        const control = row.querySelector('input[type="text"], select');
        if (control && label && !control.getAttribute("aria-label")) {
          control.setAttribute("aria-label", label);
        }
      });

      // Preserva fakeBotaoPesquisar oculto controlado por Prototype (ativaBotaoFalso/Verdadeiro)
      table.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
        if ((btn.id || "").includes("fakeBotao")) return;
        const val = (btn.value || "").trim().toLowerCase();
        if (val === "pesquisar") {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
        } else {
          btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
        }
      });
    });
  }

  enhanceForm();

  function closeArticleDialog(dialogEl) {
    if (!dialogEl) return;
    dialogEl.style.display = "none";
    document.querySelectorAll(".ui-widget-overlay").forEach((overlay) => {
      overlay.style.display = "none";
    });
  }

  function makeCloseSvg() {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M6 6l12 12M18 6 6 18");
    svg.appendChild(path);
    return svg;
  }

  function enhanceModal() {
    document.querySelectorAll(".ui-dialog").forEach((dialogEl) => {
      const closeBtn = dialogEl.querySelector(".ui-dialog-titlebar-close");
      if (closeBtn) {
        closeBtn.setAttribute("aria-label", "Fechar detalhes do artigo");
        closeBtn.setAttribute("title", "Fechar");
        if (!closeBtn.querySelector("svg")) {
          closeBtn.appendChild(makeCloseSvg());
        }
        if (!closeBtn.dataset.sigaaUxBound) {
          closeBtn.dataset.sigaaUxBound = "1";
          closeBtn.addEventListener("click", (event) => {
            event.preventDefault();
            window.requestAnimationFrame(() => {
              if (dialogEl.style.display !== "none") {
                closeArticleDialog(dialogEl);
              }
            });
          });
        }
      }

      dialogEl.querySelectorAll("table.visualizacao tr").forEach((row) => {
        const cells = Array.from(row.children);
        if (
          cells.length === 1 &&
          cells[0].tagName === "TD" &&
          cells[0].hasAttribute("colspan") &&
          !(cells[0].textContent || "").trim() &&
          !cells[0].querySelector("*")
        ) {
          row.classList.add("sigaa-ux-modal-spacer");
        }
      });
    });
  }

  // ── 6. Resultados da busca e modal de detalhes ─────────────────────────────
  function enhanceResults() {
    const content = safeQuery("#conteudo");
    if (!content) return;

    const resultsContainer = safeQuery('[id="formBuscaInternaArtigos:divResultadoPesquisaArtigos"]');
    if (resultsContainer) {
      resultsContainer.classList.add("sigaa-ux-results-container");
    }

    const paginationBar = content.querySelector(".button_pagination")?.parentElement;
    if (paginationBar && !paginationBar.classList.contains("sigaa-ux-pagination")) {
      paginationBar.classList.add("sigaa-ux-pagination");
      paginationBar.setAttribute("role", "navigation");
      paginationBar.setAttribute("aria-label", "Paginação de resultados");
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

    content.querySelectorAll("table.listagem").forEach((resultsTable) => {
      if (!resultsTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        resultsTable.parentNode.insertBefore(wrapper, resultsTable);
        wrapper.appendChild(resultsTable);
      }

      const headRow = resultsTable.querySelector("thead tr");
      if (headRow && !headRow.querySelector("th.sigaa-ux-th-action")) {
        const actionTh = document.createElement("th");
        actionTh.className = "sigaa-ux-th-action";
        actionTh.textContent = "Ações";
        headRow.appendChild(actionTh);
      }

      const headers = Array.from(resultsTable.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      resultsTable.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== resultsTable) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) {
          if (!row.querySelector("th, td, input, a, button")) row.remove();
          return;
        }

        // Sub-linha com link "Mostrar Detalhes"
        if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
          const detailsLink = cells[0].querySelector("a");
          if (detailsLink) {
            if (!detailsLink.classList.contains("sigaa-ux-details-link")) {
              detailsLink.classList.add("sigaa-ux-details-link");
              detailsLink.prepend(makeIcon("research", "sigaa-ux-details-icon"));
            }
            const prevRow = row.previousElementSibling;
            if (prevRow && prevRow.classList.contains("sigaa-ux-article-row")) {
              let actionTd = prevRow.querySelector("td.sigaa-ux-col-action");
              if (!actionTd) {
                actionTd = document.createElement("td");
                actionTd.className = "sigaa-ux-col-action";
                actionTd.setAttribute("data-label", "Ações");
                prevRow.appendChild(actionTd);
              }
              actionTd.appendChild(detailsLink);
              row.remove();
              return;
            }
            row.classList.add("sigaa-ux-details-row");
          }
          return;
        }

        row.classList.add("sigaa-ux-article-row");

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        if (cells[0]) cells[0].classList.add("sigaa-ux-col-author");
        if (cells[1]) {
          cells[1].classList.add("sigaa-ux-col-title");
          const nextRow = row.nextElementSibling;
          const detailsLink = nextRow ? nextRow.querySelector("a") : null;
          if (detailsLink && !cells[1].querySelector("a, .sigaa-ux-title-link")) {
            const titleText = (cells[1].textContent || "").replace(/\s+/g, " ").trim();
            if (titleText) {
              const titleLink = document.createElement("a");
              titleLink.href = "#";
              titleLink.className = "sigaa-ux-title-link";
              titleLink.textContent = titleText;
              titleLink.setAttribute("aria-label", `Mostrar detalhes: ${titleText}`);
              titleLink.addEventListener("click", (event) => {
                event.preventDefault();
                detailsLink.click();
              });
              cells[1].textContent = "";
              cells[1].appendChild(titleLink);
            }
          }
        }
        if (cells[2]) {
          cells[2].classList.add("sigaa-ux-col-keywords");
          cells[2].querySelectorAll("span").forEach((kw) => {
            kw.classList.add("sigaa-ux-keyword-chip");
          });
        }
      });
    });

    enhanceModal();
  }

  enhanceResults();

  let observerRaf = 0;
  const bodyObserver = new MutationObserver(() => {
    if (observerRaf) return;
    observerRaf = window.requestAnimationFrame(() => {
      observerRaf = 0;
      enhanceForm();
      enhanceResults();
    });
  });
  bodyObserver.observe(document.body, { childList: true, subtree: true });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll(".ui-dialog").forEach((dialogEl) => {
      if (dialogEl.style.display !== "none") {
        closeArticleDialog(dialogEl);
      }
    });
  });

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
