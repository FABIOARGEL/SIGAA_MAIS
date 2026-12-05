/* SIGAA MAIS — Comunidades Virtuais · Buscar Comunidades Virtuais
   Enriquece cabeçalho, painel de usuário, formulário de busca, legenda SVG,
   listagem de comunidades e retorno ao portal, preservando JSF/Prototype/PrimeFaces. */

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
    'form#formulario[action*="/cv/buscar_comunidade.jsf"], form[action*="/cv/buscar_comunidade.jsf"]'
  );
  const isBuscarComunidade =
    (window.location.pathname.includes("/cv/buscar_comunidade.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isBuscarComunidade) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-cv-buscar-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-cv-buscar-active");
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

  // ── 4. Formulário de busca, legenda SVG e listagem ─────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-cv-form");

    const searchTable = form.querySelector("table.formulario");
    if (searchTable) {
      searchTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        const th = row.querySelector("th");
        const labelText = th ? th.textContent.replace(/:\s*$/, "").trim() : "";
        row.querySelectorAll('input[type="text"], select').forEach((control) => {
          if (!control.getAttribute("aria-label") && labelText) {
            control.setAttribute("aria-label", labelText);
          }
        });
      });

      const submitBtn = searchTable.querySelector('tfoot input[id*="buscar"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = searchTable.querySelector('tfoot input[id*="cancelar"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }

    const legend = document.querySelector("#conteudo .infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Legenda de ações");

      const classifyLegendIcon = (el) => {
        const src = (el.getAttribute("src") || "").toLowerCase();
        const hint = `${src} ${(el.getAttribute("title") || "")} ${(el.getAttribute("alt") || "")}`.toLowerCase();
        if (src.includes("outras_bolsas") || src.includes("adicionar") || src.includes("add") || hint.includes("entrar") || hint.includes("participar dessa")) {
          return { iconName: "plus", iconClass: "sigaa-ux-legend-icon sigaa-ux-legend-icon-success" };
        }
        if (src.includes("indicar_bolsista") || hint.includes("solicitar")) {
          return { iconName: "user", iconClass: "sigaa-ux-legend-icon" };
        }
        if (src.includes("buscar") || src.includes("view") || hint.includes("visualizar")) {
          return { iconName: "research", iconClass: "sigaa-ux-legend-icon" };
        }
        if (src.includes("seta") || src.includes("check") || hint.includes("ativar")) {
          return { iconName: "check", iconClass: "sigaa-ux-legend-icon sigaa-ux-legend-icon-success" };
        }
        if (src.includes("cross") || src.includes("delete") || hint.includes("inativar")) {
          return { iconName: "close", iconClass: "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger" };
        }
        return { iconName: "research", iconClass: "sigaa-ux-legend-icon" };
      };

      const entries = [];
      let current = null;
      Array.from(legend.childNodes).forEach((node) => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          const tag = node.tagName.toLowerCase();
          if (tag === "br") {
            current = null;
            return;
          }
          if (tag === "img" || node.classList.contains("sigaa-ux-legend-icon")) {
            const info = tag === "img"
              ? classifyLegendIcon(node)
              : { iconName: null, iconClass: node.getAttribute("class") || "sigaa-ux-legend-icon", existingNode: node };
            current = { info, texts: [] };
            entries.push(current);
            return;
          }
          if (node.classList.contains("sigaa-ux-legend-item")) {
            current = null;
            return;
          }
        }
        if (node.nodeType === Node.TEXT_NODE && current) {
          current.texts.push(node.textContent || "");
        }
      });

      if (entries.length > 0) {
        legend.textContent = "";
        entries.forEach(({ info, texts }) => {
          const cleanText = texts.join(" ").replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();
          if (!cleanText) return;

          let iconName = info.iconName || "research";
          let iconClass = info.iconClass || "sigaa-ux-legend-icon";
          const lowerText = cleanText.toLowerCase();
          if (lowerText.includes("participar dessa") || lowerText.includes("entrar na comunidade")) {
            iconName = "plus";
            iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
          } else if (lowerText.includes("solicitar")) {
            iconName = "user";
            iconClass = "sigaa-ux-legend-icon";
          } else if (lowerText.includes("visualizar")) {
            iconName = "research";
            iconClass = "sigaa-ux-legend-icon";
          } else if (lowerText.includes("inativar")) {
            iconName = "close";
            iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
          } else if (lowerText.includes("ativar")) {
            iconName = "check";
            iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-success";
          }

          const item = document.createElement("span");
          item.className = "sigaa-ux-legend-item";
          item.appendChild(makeIcon(iconName, iconClass));
          const textSpan = document.createElement("span");
          textSpan.textContent = cleanText;
          item.appendChild(textSpan);
          legend.appendChild(item);
        });
      }
    }

    document.querySelectorAll('form[action*="/cv/buscar_comunidade.jsf"]').forEach((resForm) => {
      if (resForm === form || resForm.closest("#dialogIngressoComunidade")) return;
      if (resForm.querySelector("table.listagem")) {
        resForm.classList.add("sigaa-ux-cv-results-form");
      }
    });

    function wrapImageControl(inputEl, iconName, label, extraClass) {
      if (!inputEl || inputEl.closest(".sigaa-ux-image-action-wrap")) return;
      const wrap = document.createElement("span");
      wrap.className = extraClass;
      const titleText = inputEl.getAttribute("title") || inputEl.getAttribute("alt") || label;
      wrap.setAttribute("title", titleText);
      inputEl.classList.add("sigaa-ux-image-trigger");
      inputEl.parentNode.insertBefore(wrap, inputEl);
      wrap.appendChild(makeIcon(iconName, "sigaa-ux-view-icon"));
      wrap.appendChild(inputEl);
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
          const header = headers[idx] || "";
          if (header && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", header);
          }
          if (/nome|comunidade|título/i.test(header) && !/tipo/i.test(header)) {
            cell.classList.add("sigaa-ux-cv-cell-title");
          } else if (/tipo/i.test(header)) {
            cell.classList.add("sigaa-ux-cv-cell-type");
          } else if (/criada em|data/i.test(header)) {
            cell.classList.add("sigaa-ux-cv-cell-date");
          } else if (/criada por|autor|responsável/i.test(header)) {
            cell.classList.add("sigaa-ux-cv-cell-author");
          }
        });

        // Controles <input type="image"> nas células de ação
        let primaryViewTrigger = null;
        row.querySelectorAll('input[type="image"]').forEach((imgInput) => {
          const src = (imgInput.getAttribute("src") || "").toLowerCase();
          const cell = imgInput.closest("td");
          if (cell) cell.classList.add("sigaa-ux-cell-actions");

          if (src.includes("buscar") || src.includes("view")) {
            if (!primaryViewTrigger) primaryViewTrigger = imgInput;
            wrapImageControl(imgInput, "research", "Visualizar comunidade", "sigaa-ux-view-action sigaa-ux-image-action-wrap");
          } else if (src.includes("indicar_bolsista")) {
            wrapImageControl(imgInput, "user", "Solicitar participação", "sigaa-ux-view-action sigaa-ux-image-action-wrap");
          } else if (src.includes("outras_bolsas") || src.includes("adicionar")) {
            wrapImageControl(imgInput, "plus", "Participar dessa comunidade", "sigaa-ux-view-action sigaa-ux-view-action-success sigaa-ux-image-action-wrap");
          }
        });

        // Controles <a ...><img ... /></a> nas células de ação
        const actionConfigs = [
          { selector: 'a:has(img[src*="view"]), a:has(img[src*="buscar"])', icon: "research", label: "Visualizar comunidade", variant: "", isView: true, isEnd: false },
          { selector: 'a:has(img[src*="seta"]), a:has(img[src*="check"])', icon: "check", label: "Ativar Comunidade Virtual", variant: "sigaa-ux-view-action-success", isView: false, isEnd: true },
          { selector: 'a:has(img[src*="adicionar"]), a:has(img[src*="outras_bolsas"])', icon: "plus", label: "Participar", variant: "sigaa-ux-view-action-success", isView: false, isEnd: false },
          { selector: 'a:has(img[src*="cross"]), a:has(img[src*="delete"])', icon: "close", label: "Inativar Comunidade Virtual", variant: "sigaa-ux-view-action-danger", isView: false, isEnd: true }
        ];

        actionConfigs.forEach(({ selector, icon, label, variant, isView, isEnd }) => {
          row.querySelectorAll(selector).forEach((link) => {
            if (isView && !primaryViewTrigger) primaryViewTrigger = link;
            const actionCell = link.closest("td");
            if (actionCell) {
              actionCell.classList.add("sigaa-ux-cell-actions");
              if (isEnd) actionCell.classList.add("sigaa-ux-cell-action-end");
            }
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

        // Oculta células de ação vazias (ex.: botaoParticiparPublica com quebra de linha)
        cells.forEach((cell) => {
          if (
            !cell.classList.contains("sigaa-ux-cell-actions") &&
            !cell.querySelector("a, button, input, select, textarea, svg, img") &&
            !(cell.textContent || "").trim()
          ) {
            cell.classList.add("sigaa-ux-cell-empty");
          }
        });

        if (primaryViewTrigger) {
          const titleIdx = headers.findIndex((h) => /nome|comunidade|título/i.test(h));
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
              titleBtn.addEventListener("click", () => primaryViewTrigger.click());
              titleCell.textContent = "";
              titleCell.appendChild(titleBtn);
            }
          }
        }
      });

      // Paginação abaixo da listagem
      const resultsForm = table.closest("form");
      if (resultsForm) {
        resultsForm.querySelectorAll('div[style*="text-align: center"]').forEach((pager) => {
          if (!pager.querySelector("select, input[type='image'], em")) return;
          pager.classList.add("sigaa-ux-pagination");
          pager.querySelectorAll('input[type="image"]').forEach((pageImg) => {
            const src = (pageImg.getAttribute("src") || "").toLowerCase();
            let iconName = "chevronRight";
            let label = "Avançar";
            if (src.includes("primeira")) {
              iconName = "chevronsLeft";
              label = "Primeira página";
            } else if (src.includes("ultima")) {
              iconName = "chevronsRight";
              label = "Última página";
            } else if (src.includes("voltar")) {
              iconName = "chevronLeft";
              label = "Voltar";
            }
            wrapImageControl(pageImg, iconName, label, "sigaa-ux-page-btn sigaa-ux-image-action-wrap");
          });
        });
      }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-cv-footer");
})();
