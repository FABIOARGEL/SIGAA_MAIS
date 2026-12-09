/* SIGAA MAIS — SIPAC · Mesa Virtual
   Enriquece cabeçalho, painel de usuário, barra de ferramentas RichFaces,
   seletores de categoria/filtros e listagens mantendo compatibilidade A4J/JSF. */

(() => {
  "use strict";

  const isMesaVirtualPage =
    window.location.pathname.includes("/protocolo/mesa_virtual/") ||
    Boolean(document.querySelector('form#menuForm[action*="/protocolo/mesa_virtual/"], #menuForm\\:painelMesa'));

  if (!isMesaVirtualPage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sipac-mesa-virtual-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-mesa-virtual-active");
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
      title.childNodes.forEach((node) => {
        if (node.nodeType === 3) {
          node.textContent = node.textContent.replace(/\s*-\s*$/, "");
        }
      });
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
    );

    if (!systemHeader.querySelector(".sigaa-ux-header-tools")) {
      const tools = document.createElement("div");
      tools.className = "sigaa-ux-header-tools";
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      [".ajuda", "#tempoSessao", ".sair-sistema"].forEach((sel) => {
        const el = systemHeader.querySelector(sel);
        if (el) tools.appendChild(el);
      });

      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      systemHeader.appendChild(tools);
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".orcamento"), "sigaa-ux-budget");

    const unitEl = userInfo.querySelector(".unidade");
    const swapLink = unitEl ? unitEl.querySelector('a[href*="alteraUnidade.do"]') : null;
    if (unitEl && swapLink) {
      const unitText = (unitEl.textContent || "").replace(/\s+/g, " ").trim();
      swapLink.classList.add("sigaa-ux-unit-link");
      swapLink.textContent = unitText || "Alterar Unidade";
      unitEl.textContent = "";
      unitEl.appendChild(swapLink);
    }
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "caixa postal": "mail",
        "portal do aluno": "graduation",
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

  // ── 3. Enriquecimento dinâmico da Mesa Virtual (suporte a A4J/AJAX) ────────
  function enhanceMesa() {
    const form = safeQuery("#menuForm");
    if (!form) return;

    const errorPanel = form.querySelector("#painel-erros");
    if (errorPanel && errorPanel.querySelector("li")) {
      errorPanel.classList.add("sigaa-ux-alert");
      errorPanel.setAttribute("role", "alert");
      if (!errorPanel.querySelector(".sigaa-ux-alert-icon")) {
        errorPanel.prepend(makeIcon("info", "sigaa-ux-alert-icon"));
      }
    }

    const titleEl = form.querySelector("h2.title");
    if (titleEl && !titleEl.dataset.sigaaUxIcons) {
      titleEl.dataset.sigaaUxIcons = "1";
      const homeIcon = titleEl.querySelector("i.fa-home");
      if (homeIcon) homeIcon.remove();
      const sepIcon = titleEl.querySelector("i.fa-angle-right");
      if (sepIcon) sepIcon.replaceWith(makeIcon("chevron", "sigaa-ux-mesa-crumb-sep"));
      const deskIcon = titleEl.querySelector("i.fa-desktop");
      if (deskIcon) deskIcon.remove();
    }

    const toolbar = form.querySelector("table.rich-toolbar");
    if (toolbar) toolbar.classList.add("sigaa-ux-mesa-toolbar");

    form.querySelectorAll(".rich-menu-group-folder").forEach((folder) => {
      if (folder.querySelector(".sigaa-ux-mesa-menu-caret")) return;
      folder.textContent = "";
      folder.appendChild(makeIcon("chevronRight", "sigaa-ux-mesa-menu-caret"));
    });

    const catImg = form.querySelector('.navbar-categorias img[src*="ic_desktop_mac"]');
    if (catImg) {
      catImg.replaceWith(makeIcon("monitor", "sigaa-ux-mesa-nav-icon"));
    }

    const respImg = form.querySelector('.navbar-responsavel img[src*="ic_file_outline"]');
    if (respImg) {
      respImg.replaceWith(makeIcon("fileCheck", "sigaa-ux-mesa-nav-icon"));
    }

    const filterImg = form.querySelector('img[id="menuForm:mostrar_filtros"], .navbar-responsavel img[src*="ic_filter_outline"]');
    if (filterImg) {
      filterImg.replaceWith(makeIcon("research", "sigaa-ux-mesa-filter-icon"));
    }

    form.querySelectorAll("i.fa").forEach((faIcon) => {
      if (faIcon.closest(".sigaa-ux-user-panel, .sigaa-ux-header-tools")) return;
      const cls = faIcon.className || "";
      const key = cls.includes("print")
        ? "printer"
        : cls.includes("search")
          ? "research"
          : cls.includes("check")
            ? "check"
            : cls.includes("file")
              ? "file"
              : cls.includes("calendar")
                ? "calendar"
                : cls.includes("question") || cls.includes("info")
                  ? "info"
                  : cls.includes("user")
                    ? "user"
                    : cls.includes("folder")
                      ? "folder"
                      : cls.includes("trash")
                        ? "trash"
                        : cls.includes("paperclip")
                          ? "paperclip"
                          : cls.includes("envelope") || cls.includes("mail")
                            ? "mail"
                            : cls.includes("paper-plane") || cls.includes("send")
                              ? "send"
                              : cls.includes("chevron-down") || cls.includes("angle-down") || cls.includes("caret-down") || cls.includes("plus")
                                ? "chevronDown"
                                : cls.includes("chevron") || cls.includes("angle") || cls.includes("caret") || cls.includes("minus")
                                  ? "chevron"
                                  : "more";
      faIcon.replaceWith(makeIcon(key, "sigaa-ux-mesa-filter-icon"));
    });

    form.querySelectorAll("#page-wrapper img").forEach((img) => {
      if (img.closest('[class*="jscalendar"]')) return;
      const src = (img.getAttribute("src") || "").toLowerCase();
      let iconKey = null;
      let isInteractive = false;
      if (src.includes("calendar.gif") || src.includes("cal_") || src.includes("data.")) {
        iconKey = "calendar";
        isInteractive = true;
      } else if (src.includes("ajuda") || src.includes("help") || src.includes("interrogacao") || src.includes("question")) {
        iconKey = "info";
      }
      if (!iconKey) return;

      const trigger = document.createElement(isInteractive ? "button" : "span");
      if (isInteractive) trigger.type = "button";
      trigger.className = "sigaa-ux-mesa-icon-trigger";

      let targetDateInput = null;
      if (iconKey === "calendar") {
        const onclickAttr = img.getAttribute("onclick") || "";
        const idMatch = onclickAttr.match(/getElementById\(['"]([^'"]+)['"]\)/);
        if (idMatch) {
          targetDateInput = document.getElementById(idMatch[1]);
        }
        if (!targetDateInput) {
          let prev = img.previousElementSibling;
          while (prev && prev.tagName !== "INPUT") {
            prev = prev.previousElementSibling;
          }
          if (prev && prev.type === "text") targetDateInput = prev;
        }
      }

      const useNativePicker =
        Boolean(targetDateInput) &&
        typeof SigaaUX.DOM.attachNativeDatePicker === "function";

      ["onclick", "onmouseover", "onmouseout", "title", "alt"].forEach((attr) => {
        if (useNativePicker && attr === "onclick") return;
        const val = img.getAttribute(attr);
        if (val) trigger.setAttribute(attr === "alt" ? "aria-label" : attr, val);
      });
      if (!trigger.getAttribute("aria-label")) {
        trigger.setAttribute("aria-label", iconKey === "calendar" ? "Selecionar data no calendário" : "Ajuda");
      }
      trigger.appendChild(makeIcon(iconKey, "sigaa-ux-mesa-filter-icon"));
      img.replaceWith(trigger);
      if (useNativePicker) {
        if (!targetDateInput.closest(".sigaa-ux-date-group")) {
          const group = document.createElement("span");
          group.className = "sigaa-ux-date-group";
          targetDateInput.parentNode.insertBefore(group, targetDateInput);
          group.append(targetDateInput, trigger);
        }
        SigaaUX.DOM.attachNativeDatePicker(trigger, targetDateInput);
      }
    });

    form.querySelectorAll("#page-wrapper .panel, #page-wrapper .rich-stglpanel, #page-wrapper .rich-panel").forEach((panel) => {
      panel.classList.add("sigaa-ux-mesa-panel");
    });

    form.querySelectorAll("#page-wrapper table.table2, #page-wrapper > .row > table.table").forEach((tbl) => {
      tbl.classList.add("sigaa-ux-mesa-filter-table");
    });

    form.querySelectorAll('#page-wrapper tr[id*="imgExpColapse"] > td').forEach((cell) => {
      cell.classList.add("sigaa-ux-mesa-collapse-cell");
      const clickTarget = cell.querySelector("[onclick]");
      if (clickTarget && !cell.dataset.sigaaUxCollapseBound) {
        cell.dataset.sigaaUxCollapseBound = "1";
        cell.setAttribute("role", "button");
        cell.setAttribute("tabindex", "0");
        const syncExpanded = () => {
          const nextRow = cell.parentElement && cell.parentElement.nextElementSibling;
          const isOpen = Boolean(nextRow && nextRow.style.display !== "none");
          cell.setAttribute("aria-expanded", String(isOpen));
          cell.classList.toggle("is-open", isOpen);
        };
        syncExpanded();
        cell.addEventListener("click", (e) => {
          if (e.target.closest("[onclick]")) {
            setTimeout(syncExpanded, 50);
            return;
          }
          clickTarget.click();
          setTimeout(syncExpanded, 50);
        });
        cell.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            clickTarget.click();
            setTimeout(syncExpanded, 50);
          }
        });
      }
    });

    form.querySelectorAll(".navbar-listagem .btn-default").forEach((btn) => {
      if (!btn.getAttribute("aria-label")) {
        const tip = btn.querySelector(".btn_tooltip");
        const label = (btn.getAttribute("title") || (tip ? tip.textContent : "") || "").trim();
        if (label) btn.setAttribute("aria-label", label);
      }

      // Garante apenas 1 ícone SVG centralizado por botão de ação na barra da listagem
      const icons = Array.from(btn.querySelectorAll(".sigaa-ux-mesa-filter-icon"));
      if (icons.length > 1) {
        const idLower = (btn.id || "").toLowerCase();
        const chosenKey = idLower.includes("solicitar_ciencia")
          ? "send"
          : idLower.includes("declarar")
            ? "check"
            : idLower.includes("relatorio")
              ? "printer"
              : "more";
        icons.forEach((ic) => ic.remove());
        btn.prepend(makeIcon(chosenKey, "sigaa-ux-mesa-filter-icon"));
      }
      const stack = btn.querySelector(".fa-stack");
      if (stack) {
        const innerIcon = stack.querySelector(".sigaa-ux-mesa-filter-icon");
        if (innerIcon) {
          stack.replaceWith(innerIcon);
        } else {
          stack.remove();
        }
      }
    });

    const listContainer = document.getElementById("menuForm:painelListagem") || form;
    listContainer.querySelectorAll("table.table, table.listagem").forEach((table) => {
      if (table.classList.contains("sigaa-ux-mesa-filter-table")) return;
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead tr th, thead tr td")).map((cell) =>
        (cell.textContent || "").replace(/\s+/g, " ").trim()
      );
      table.querySelectorAll("tbody tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        cells.forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
      });
    });
  }

  enhanceMesa();

  const mesaRoot = safeQuery("#menuForm");
  if (mesaRoot && typeof MutationObserver === "function") {
    const observer = new MutationObserver(debounce(enhanceMesa, 60));
    observer.observe(mesaRoot, { childList: true, subtree: true });
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sipac-footer");
})();
