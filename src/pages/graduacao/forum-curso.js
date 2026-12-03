/* SIGAA MAIS — Graduação · Fórum do Curso
   Enriquece cabeçalho, painel de usuário, instruções, barra de ações e legenda
   SVG, filtro de busca, listagem de tópicos, paginação e retorno ao portal,
   preservando JSF/jsfcljs. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isForumMostrar = Boolean(
    document.querySelector('form[action*="/graduacao/ForumCurso/mostrar.jsf"]')
  );
  const form = document.querySelector(
    'form#listagem[action*="/graduacao/ForumCurso/listar.jsf"], form[action*="/graduacao/ForumCurso/listar.jsf"]'
  );
  const isForumCurso =
    !isForumMostrar &&
    ((window.location.pathname.includes("/graduacao/ForumCurso/listar.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(form));

  if (!isForumCurso) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-graduacao-forum-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-forum-active");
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

  // ── 4. Instruções, barra de ação/legenda, busca, tópicos e paginação ──────
  if (form) {
    form.classList.add("sigaa-ux-forum-form");

    const notice = form.querySelector(".descricaoOperacao");
    if (notice) {
      notice.classList.add("sigaa-ux-operation-notice");
      notice.setAttribute("role", "note");
    }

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
        const src = (img.getAttribute("src") || "").toLowerCase();
        if (src.includes("adicionar")) {
          const nextNode = img.nextSibling;
          if (nextNode && nextNode.nodeType === Node.TEXT_NODE && /^\s*:?\s*$/.test(nextNode.textContent)) {
            nextNode.remove();
          }
          img.remove();
          return;
        }

        let iconName = "info";
        let iconClass = "sigaa-ux-legend-icon";
        if (src.includes("bin") || src.includes("delete")) {
          iconName = "close";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
        } else if (src.includes("flag_green")) {
          iconName = "check";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
        } else if (src.includes("flag_grey")) {
          iconName = "info";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-muted";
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

    // Barra de busca de tópicos
    const filterInput = form.querySelector('input[id*="filtro"]');
    const searchBtn = form.querySelector('input[id*="buscar"]');
    if (filterInput && filterInput.parentElement) {
      const searchBar = filterInput.parentElement;
      searchBar.classList.add("sigaa-ux-search-bar");
      if (!filterInput.getAttribute("aria-label")) {
        filterInput.setAttribute("aria-label", "Buscar tópicos do fórum");
      }
      if (!filterInput.getAttribute("placeholder")) {
        filterInput.setAttribute("placeholder", "Buscar tópico...");
      }

      if (!filterInput.closest(".sigaa-ux-search-input-wrap")) {
        const inputWrap = document.createElement("div");
        inputWrap.className = "sigaa-ux-search-input-wrap";
        searchBar.insertBefore(inputWrap, filterInput);
        inputWrap.appendChild(makeIcon("research", "sigaa-ux-search-icon"));
        inputWrap.appendChild(filterInput);
      }

      if (searchBtn) searchBtn.classList.add("sigaa-ux-btn-primary");
    }

    // Tabela de tópicos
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

      table.querySelectorAll("tbody > tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });

        const topicLink = row.querySelector('a[id*="mostrar"]');
        if (topicLink) topicLink.classList.add("sigaa-ux-topic-link");

        // Ícones de status/ação (seguindo, não seguido, remover)
        row.querySelectorAll("td.icon").forEach((iconCell) => {
          iconCell.classList.add("sigaa-ux-cell-actions");
          const link = iconCell.querySelector("a");
          if (link) {
            const img = link.querySelector("img");
            if (img && !link.classList.contains("sigaa-ux-view-action")) {
              const src = (img.getAttribute("src") || "").toLowerCase();
              const isDelete = src.includes("bin") || src.includes("delete");
              const isGreen = src.includes("flag_green");
              const iconName = isDelete ? "close" : isGreen ? "check" : "info";
              const titleText = link.getAttribute("title") || img.getAttribute("title") || "Ação";
              link.classList.add("sigaa-ux-view-action");
              if (isDelete) link.classList.add("sigaa-ux-view-action-danger");
              else if (isGreen) link.classList.add("sigaa-ux-view-action-success");
              link.setAttribute("title", titleText);
              link.setAttribute("aria-label", titleText);
              link.textContent = "";
              link.appendChild(makeIcon(iconName, "sigaa-ux-view-icon"));
            }
            return;
          }

          const standaloneImg = iconCell.querySelector("img");
          if (standaloneImg) {
            const src = (standaloneImg.getAttribute("src") || "").toLowerCase();
            const isGreen = src.includes("flag_green");
            const titleText = standaloneImg.getAttribute("title") || "";
            const badge = document.createElement("span");
            badge.className = isGreen
              ? "sigaa-ux-topic-flag sigaa-ux-topic-flag-active"
              : "sigaa-ux-topic-flag";
            if (titleText) badge.setAttribute("title", titleText);
            badge.appendChild(makeIcon(isGreen ? "check" : "info", "sigaa-ux-view-icon"));
            standaloneImg.replaceWith(badge);
          }
        });
      });

      const backTableBtn = table.querySelector('tfoot input[id*="voltar"]');
      if (backTableBtn) backTableBtn.classList.add("sigaa-ux-btn-secondary");
    });

    // Paginação
    form.querySelectorAll('div[style*="text-align: center"]').forEach((pager) => {
      if (!pager.querySelector("select, em")) return;
      pager.classList.add("sigaa-ux-pagination");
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

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");
})();
