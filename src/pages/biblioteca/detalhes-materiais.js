/* SIGAA MAIS — Biblioteca · Materiais Informacionais de um Título
   Enriquece cabeçalho, painel de usuário, paginação de registros, ficha do título e exemplares
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces/A4J). */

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
    '#formDetalhesMateriaisInterno, form[action*="/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/paginaDetalhesMateriaisInterna.jsf"]'
  );
  const isDetalhesPage =
    window.location.pathname.includes(
      "/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/paginaDetalhesMateriaisInterna.jsf"
    ) || Boolean(form);

  if (!isDetalhesPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-detalhes-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-detalhes-active");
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

  // ── 4. Paginação de registros, Legenda e Tabelas ───────────────────────────
  if (form) {
    const paginationBar = form.querySelector("div > div:first-child");
    if (paginationBar && paginationBar.querySelector(".button_pagination")) {
      paginationBar.classList.add("sigaa-ux-pagination");
      paginationBar.setAttribute("role", "navigation");
      paginationBar.setAttribute("aria-label", "Navegação entre registros");
      Array.from(paginationBar.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && !node.textContent.replace(/\u00a0/g, "").trim()) {
          node.remove();
        }
      });
      paginationBar.querySelectorAll("span.button_pagination").forEach((span) => {
        span.classList.add("sigaa-ux-page-disabled");
      });
    }

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.setAttribute("aria-label", "Legenda de ações");
      Array.from(legend.querySelectorAll("img")).forEach((img) => {
        const src = img.getAttribute("src") || "";
        const iconName = src.includes("download") ? "download" : "chevronRight";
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

    // Tabela de Dados do Título
    const titleTable = form.querySelector("table.visualizacao:first-of-type");
    if (titleTable) {
      titleTable.classList.add("sigaa-ux-title-card");
      titleTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (
          !row.querySelector("th") &&
          !(row.textContent || "").replace(/\u00a0/g, "").trim() &&
          !row.querySelector("input, a, button, img, svg")
        ) {
          row.remove();
        }
      });
    }

    // Subtabela de Exemplares
    const exemplaresTable = form.querySelector("table.subFormulario");
    if (exemplaresTable) {
      exemplaresTable.classList.add("sigaa-ux-exemplares-table");
      if (!exemplaresTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        exemplaresTable.parentNode.insertBefore(wrapper, exemplaresTable);
        wrapper.appendChild(exemplaresTable);
      }

      // Acessibilidade nos filtros de exemplares
      exemplaresTable.querySelectorAll("thead:first-of-type tr").forEach((tr) => {
        tr.classList.add("sigaa-ux-filter-row");
        const th = tr.querySelector("th");
        const control = tr.querySelector("select, input[type='text']");
        if (th && control && !control.getAttribute("aria-label")) {
          const label = (th.textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
          if (label) control.setAttribute("aria-label", label);
        }
      });

      const columnThead = exemplaresTable.querySelectorAll("thead")[1];
      if (columnThead) {
        columnThead.classList.add("sigaa-ux-columns-thead");
      }
      const headers = columnThead
        ? Array.from(columnThead.querySelectorAll("th")).map((th) =>
            (th.textContent || "").replace(/\s+/g, " ").trim()
          )
        : [];

      let lastExemplarCells = null;

      exemplaresTable.querySelectorAll("tbody tr").forEach((row) => {
        if (row.classList.contains("biblioteca")) {
          lastExemplarCells = null;
          const reserveLink = row.querySelector('a[id*="linkSolicitarReserva"]');
          if (reserveLink && !reserveLink.classList.contains("sigaa-ux-reserve-btn")) {
            reserveLink.classList.add("sigaa-ux-reserve-btn");
            reserveLink.textContent = "";
            reserveLink.appendChild(makeIcon("chevronRight", "sigaa-ux-reserve-icon"));
            const text = document.createElement("span");
            text.textContent = "Solicitar Reserva";
            reserveLink.appendChild(text);
            reserveLink.setAttribute("aria-label", "Solicitar Reserva");
          }
          return;
        }

        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
          const detailsLink = cells[0].querySelector("a");
          if (detailsLink) {
            detailsLink.classList.add("sigaa-ux-details-link");
            if (!detailsLink.querySelector(".sigaa-ux-details-icon")) {
              detailsLink.prepend(makeIcon("research", "sigaa-ux-details-icon"));
            }
            if (lastExemplarCells && lastExemplarCells[5]) {
              lastExemplarCells[5].textContent = "";
              lastExemplarCells[5].appendChild(detailsLink);
              row.remove();
            } else {
              row.classList.add("sigaa-ux-details-row");
            }
          } else {
            row.remove();
          }
          lastExemplarCells = null;
          return;
        }

        lastExemplarCells = cells;
        const exemplarColClasses = [
          "sigaa-ux-col-localizacao",
          "sigaa-ux-col-tipo",
          "sigaa-ux-col-colecao",
          "sigaa-ux-col-status",
          "sigaa-ux-col-situacao",
          "sigaa-ux-col-details"
        ];
        cells.forEach((cell, idx) => {
          if (exemplarColClasses[idx]) {
            cell.classList.add(exemplarColClasses[idx]);
          }
          if (headers[idx] && idx !== 5) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
      });
    }

    form.querySelectorAll('table.formulario tfoot input[type="submit"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");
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

  // Fallback para garantir o fechamento pelo botão "X" do modal PrimeFaces/jQuery UI
  document.addEventListener("click", (event) => {
    const closeBtn = event.target.closest(".ui-dialog-titlebar-close");
    if (!closeBtn) return;
    const dialog = closeBtn.closest(".ui-dialog");
    if (!dialog) return;

    window.setTimeout(() => {
      if (window.getComputedStyle(dialog).display === "none") return;
      const fecharControl = Array.from(dialog.querySelectorAll("a, button, input[type='button'], input[type='submit']")).find(
        (el) => (el.textContent || el.value || "").trim().toLowerCase() === "fechar"
      );
      if (fecharControl) {
        fecharControl.click();
      }
      if (window.getComputedStyle(dialog).display !== "none") {
        dialog.style.display = "none";
        document.querySelectorAll(".ui-widget-overlay").forEach((overlay) => {
          overlay.style.display = "none";
        });
      }
    }, 0);
  });
})();
