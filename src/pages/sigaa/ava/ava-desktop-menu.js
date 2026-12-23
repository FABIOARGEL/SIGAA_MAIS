/* SIGAA MAIS — Menu Desktop Horizontal da Turma Virtual (AVA)
   Espelha as categorias e submenus de #barraEsquerda em barra horizontal no desktop,
   com ícones SVG por item no padrão do Portal do Discente e preservação dos links JSF. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaDesktopMenu = (() => {
  "use strict";

  const NAV_ID = "sigaa-ux-ava-desktop-menu";
  const SEARCH_ID = "sigaa-ux-ava-desktop-search";
  const USER_ACTIONS_ID = "sigaa-ux-ava-user-actions";
  const DESKTOP_MEDIA = "(min-width: 981px)";
  let listenersBound = false;
  let keyboardMode = false;
  let originalActionsParent = null;
  let originalActionsNext = null;

  function focusWithoutScroll(element) {
    if (!element) return false;
    try { element.focus({ preventScroll: true }); }
    catch (_) { element.focus(); }
    return document.activeElement === element;
  }

  function normalizeLabel(value) {
    return (value || "")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function categoryIconFor(label, header) {
    if (header) {
      if (header.classList.contains("itemMenuHeaderTurma")) return "graduation";
      if (header.classList.contains("itemMenuHeaderAlunos")) return "users";
      if (header.classList.contains("itemMenuHeaderMateriais")) return "folder";
      if (header.classList.contains("itemMenuHeaderAtividades")) return "clipboardCheck";
      if (header.classList.contains("itemMenuHeaderRelatorios")) return "chart";
      if (header.classList.contains("itemMenuHeaderAjuda")) return "info";
    }
    const text = normalizeLabel(label);
    if (text.includes("turma")) return "graduation";
    if (text.includes("aluno")) return "users";
    if (text.includes("materi")) return "folder";
    if (text.includes("atividad") || text.includes("avaliac")) return "clipboardCheck";
    if (text.includes("diario") || text.includes("relat")) return "chart";
    if (text.includes("ajuda")) return "info";
    return "app";
  }

  function submenuIconFor(label) {
    const text = normalizeLabel(label);

    if (/^principal\b|pagina principal|inicio/.test(text)) return "home";
    if (/perfil|gerenciar perfil/.test(text)) return "user";
    if (/plano de curso/.test(text)) return "clipboard";
    if (/participante|grupo|colega/.test(text)) return "users";
    if (/programa|ementa|conteudo/.test(text)) return "bookOpen";
    if (/forum|discussao|debate/.test(text)) return "mailOpen";
    if (/noticia|aviso|mural/.test(text)) return "bell";
    if (/frequencia|falta|presenca/.test(text)) return "calendar";
    if (/nota|desempenho|conceito|boletim/.test(text)) return "chart";
    if (/enquete|votacao/.test(text)) return "listBulleted";
    if (/questionario|quiz/.test(text)) return "helpCircle";
    if (/tarefa|atividade|avaliacao|prova|trabalho/.test(text)) return "clipboardCheck";
    if (/arquivo|porta-?arquivo|material|anexo|documento/.test(text)) return "folder";
    if (/referencia|bibliografia|livro/.test(text)) return "books";
    if (/video|aula/.test(text)) return "play";
    if (/chat|mensagem|bate-papo/.test(text)) return "mail";
    if (/configurac|preferencia/.test(text)) return "settings";
    if (/estatistica|relatorio|indice/.test(text)) return "chart";
    if (/duvida|ajuda|suporte|tutorial/.test(text)) return "helpCircle";
    if (/imprimir|impressao|pdf/.test(text)) return "printer";

    const menuControls = window.SigaaUX && window.SigaaUX.MenuControls;
    if (menuControls && typeof menuControls.menuIconFor === "function") {
      const resolved = menuControls.menuIconFor(label, "");
      if (resolved && resolved !== "more") return resolved;
    }
    return "fileText";
  }

  function closeAll(nav, exceptItem) {
    if (!nav) return;
    nav.querySelectorAll(".sigaa-ux-ava-desktop-item.is-open").forEach((item) => {
      if (item === exceptItem) return;
      item.classList.remove("is-open");
      const btn = item.querySelector(":scope > .sigaa-ux-ava-desktop-btn");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function alignSubmenu(item) {
    const submenu = item.querySelector(":scope > .sigaa-ux-ava-desktop-submenu");
    if (!submenu) return;
    submenu.classList.remove("is-align-right");
    const rect = submenu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) {
      submenu.classList.add("is-align-right");
    }
  }

  function openItem(nav, item) {
    closeAll(nav, item);
    item.classList.add("is-open");
    const btn = item.querySelector(":scope > .sigaa-ux-ava-desktop-btn");
    if (btn) btn.setAttribute("aria-expanded", "true");
    alignSubmenu(item);
  }

  function ensureActionLabels(actions) {
    if (!actions) return;
    const labelMap = {
      "formAcoesTurma:botaoPortalDiscente": "Menu Discente",
      "formAcoesTurma:botaoImprimir": "Imprimir",
      "formAcoesTurma:visualizarPaginadas": "Paginadas",
      "formAcoesTurma:visualizarAulasEmLista": "Em Lista",
      "formAcoesTurma:botaoExibirOpcoes": "Op\u00e7\u00f5es"
    };
    Object.keys(labelMap).forEach((id) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const textSpan = btn.querySelector(".ui-button-text");
      if (textSpan && (!textSpan.textContent.trim() || textSpan.textContent.trim() === "pf-button")) {
        textSpan.textContent = labelMap[id];
      }
    });
  }

  function syncCourseActionsPlacement() {
    const nav = document.getElementById(NAV_ID);
    const actions = document.getElementById("menuTurmaVirtual");
    if (!actions) return;

    ensureActionLabels(actions);

    if (!originalActionsParent) {
      originalActionsParent = actions.parentNode;
      originalActionsNext = actions.nextSibling;
    }

    const isDesktop = window.matchMedia(DESKTOP_MEDIA).matches;
    if (isDesktop && nav) {
      if (actions.parentNode !== nav) nav.appendChild(actions);
    } else if (originalActionsParent && actions.parentNode !== originalActionsParent) {
      if (originalActionsNext && originalActionsNext.parentNode === originalActionsParent) {
        originalActionsParent.insertBefore(actions, originalActionsNext);
      } else {
        originalActionsParent.appendChild(actions);
      }
    }
  }

  function bindGlobalListeners() {
    if (listenersBound) return;
    listenersBound = true;

    window.addEventListener("resize", syncCourseActionsPlacement, { passive: true });

    const releaseKeyboardMode = () => {
      keyboardMode = false;
    };
    document.addEventListener("pointerdown", releaseKeyboardMode, true);
    document.addEventListener("pointermove", releaseKeyboardMode, { capture: true, passive: true });

    document.addEventListener("focusin", (event) => {
      const nav = document.getElementById(NAV_ID);
      if (!nav) return;
      const target = event.target;
      const insideMenuBar = Boolean(target && target.closest && target.closest(".sigaa-ux-ava-desktop-bar"));
      if (!insideMenuBar) {
        closeAll(nav);
        return;
      }
      if (!keyboardMode) return;
      const mainBtn = target.closest(".sigaa-ux-ava-desktop-btn");
      if (mainBtn) {
        const item = mainBtn.closest(".sigaa-ux-ava-desktop-item");
        if (item) openItem(nav, item);
      }
    }, true);

    window.addEventListener("blur", () => {
      keyboardMode = false;
      const nav = document.getElementById(NAV_ID);
      if (nav) closeAll(nav);
    });

    document.addEventListener("click", (event) => {
      const nav = document.getElementById(NAV_ID);
      if (nav && !nav.contains(event.target)) closeAll(nav);
      const searchBox = document.getElementById(SEARCH_ID);
      if (searchBox && !searchBox.contains(event.target)) {
        const results = searchBox.querySelector(".sigaa-ux-desktop-search-results");
        if (results) results.hidden = true;
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Tab") keyboardMode = true;
      if (event.key !== "Escape") return;
      const nav = document.getElementById(NAV_ID);
      if (nav) {
        const openBtn = nav.querySelector(".sigaa-ux-ava-desktop-item.is-open > .sigaa-ux-ava-desktop-btn");
        closeAll(nav);
        if (openBtn) focusWithoutScroll(openBtn);
      }
      const searchBox = document.getElementById(SEARCH_ID);
      if (searchBox) {
        const results = searchBox.querySelector(".sigaa-ux-desktop-search-results");
        if (results) results.hidden = true;
      }
    });
  }

  function buildHeaderSearch(items, icons) {
    const system = document.querySelector("#info-sistema");
    if (!system || document.getElementById(SEARCH_ID) || !items.length) return;

    const wrap = document.createElement("div");
    wrap.id = SEARCH_ID;
    wrap.className = "sigaa-ux-desktop-menu-search sigaa-ux-ava-desktop-search";

    const field = document.createElement("div");
    field.className = "sigaa-ux-desktop-search-field";

    const iconWrap = icons.makeIcon("research", "sigaa-ux-desktop-search-icon");
    const input = document.createElement("input");
    input.type = "search";
    input.className = "sigaa-ux-desktop-search-input";
    input.placeholder = "Buscar no menu da turma...";
    input.setAttribute("aria-label", "Buscar no menu da turma");
    input.setAttribute("autocomplete", "off");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-desktop-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca");
    clearBtn.hidden = true;
    clearBtn.appendChild(icons.makeSvg("close", "sigaa-ux-desktop-search-clear-svg"));

    const results = document.createElement("div");
    results.className = "sigaa-ux-desktop-search-results";
    results.setAttribute("role", "listbox");
    results.hidden = true;

    field.append(iconWrap, input, clearBtn);
    wrap.append(field, results);

    function renderResults(rawQuery) {
      const query = normalizeLabel(rawQuery);
      clearBtn.hidden = !rawQuery.trim();
      results.innerHTML = "";
      if (!query) {
        results.hidden = true;
        return;
      }

      const matches = items.filter((entry) =>
        normalizeLabel(entry.label).includes(query) || normalizeLabel(entry.category).includes(query)
      ).slice(0, 14);

      if (!matches.length) {
        const empty = document.createElement("div");
        empty.className = "sigaa-ux-desktop-search-empty";
        empty.textContent = "Nenhum item encontrado.";
        results.appendChild(empty);
        results.hidden = false;
        return;
      }

      matches.forEach((entry) => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "sigaa-ux-desktop-search-item";
        row.setAttribute("role", "option");

        const itemIcon = icons.makeIcon(entry.iconKey, "sigaa-ux-desktop-search-item-icon");
        const textWrap = document.createElement("span");
        textWrap.className = "sigaa-ux-desktop-search-item-copy";
        const title = document.createElement("span");
        title.className = "sigaa-ux-desktop-search-item-title";
        title.textContent = entry.label;
        const cat = document.createElement("span");
        cat.className = "sigaa-ux-desktop-search-item-cat";
        cat.textContent = entry.category;
        textWrap.append(title, cat);
        row.append(itemIcon, textWrap);

        row.addEventListener("click", () => {
          results.hidden = true;
          input.value = "";
          clearBtn.hidden = true;
          entry.origLink.click();
        });
        results.appendChild(row);
      });
      results.hidden = false;
    }

    input.addEventListener("input", () => renderResults(input.value));
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderResults(input.value);
    });
    input.addEventListener("keydown", (event) => {
      const rows = Array.from(results.querySelectorAll(".sigaa-ux-desktop-search-item"));
      if (event.key === "ArrowDown" && rows.length) {
        event.preventDefault();
        rows[0].focus();
      } else if (event.key === "Enter" && rows.length) {
        event.preventDefault();
        rows[0].click();
      }
    });
    results.addEventListener("keydown", (event) => {
      const rows = Array.from(results.querySelectorAll(".sigaa-ux-desktop-search-item"));
      const idx = rows.indexOf(document.activeElement);
      if (event.key === "ArrowDown" && rows.length) {
        event.preventDefault();
        rows[(idx + 1) % rows.length].focus();
      } else if (event.key === "ArrowUp" && rows.length) {
        event.preventDefault();
        if (idx <= 0) input.focus();
        else rows[idx - 1].focus();
      }
    });
    clearBtn.addEventListener("click", () => {
      input.value = "";
      clearBtn.hidden = true;
      results.hidden = true;
      input.focus();
    });

    const tools = system.querySelector(".sigaa-ux-ava-header-tools, .dir");
    if (tools) system.insertBefore(wrap, tools);
    else system.appendChild(wrap);
  }

  function decorateUserMenuDropdown(icons) {
    const painelUsuario = document.getElementById("painel-usuario");
    const menuUsuario = document.getElementById("menu-usuario");
    if (!painelUsuario || !menuUsuario || menuUsuario.dataset.sigaaUxDropdownReady === "1") return;
    menuUsuario.dataset.sigaaUxDropdownReady = "1";

    const specs = [
      { selector: "li.modulos a", icon: "app" },
      { selector: "li.caixa-postal a", icon: "mail" },
      { selector: "li.chamado a", icon: "clipboard" },
      { selector: "li.ajuda a", icon: "helpCircle" },
      { selector: "li.menus a", icon: "graduation" },
      { selector: "li.dados-pessoais a", icon: "shield" }
    ];

    specs.forEach(({ selector, icon }) => {
      const link = menuUsuario.querySelector(selector);
      if (!link || link.querySelector(".sigaa-ux-ava-user-dropdown-icon")) return;
      link.prepend(icons.makeIcon(icon, "sigaa-ux-ava-user-dropdown-icon"));
    });
  }

  function buildHeaderUserActions(icons) {
    decorateUserMenuDropdown(icons);
    const strip = document.querySelector("#cabecalho > div:not(#info-sistema)");
    const menuUsuario = document.querySelector("#menu-usuario");
    if (!strip || !menuUsuario || document.getElementById(USER_ACTIONS_ID)) return;

    const specs = [
      { selector: "li.modulos a", icon: "app" },
      { selector: "li.caixa-postal a", icon: "mail" },
      { selector: "li.chamado a", icon: "clipboard" },
      { selector: "li.menus a", icon: "graduation" },
      { selector: "li.dados-pessoais a", icon: "shield" }
    ];

    const nav = document.createElement("nav");
    nav.id = USER_ACTIONS_ID;
    nav.className = "sigaa-ux-ava-user-actions";
    nav.setAttribute("aria-label", "Ações da conta");

    specs.forEach(({ selector, icon }) => {
      const origLink = menuUsuario.querySelector(selector);
      if (!origLink) return;
      const text = (origLink.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-ava-user-action-btn";

      const iconWrap = icons.makeIcon(icon, "sigaa-ux-ava-user-action-icon");
      const labelSpan = document.createElement("span");
      labelSpan.textContent = text;
      btn.append(iconWrap, labelSpan);

      btn.addEventListener("click", (event) => {
        event.preventDefault();
        origLink.click();
      });

      nav.appendChild(btn);
    });

    if (!nav.children.length) return;
    strip.appendChild(nav);
  }

  function buildDesktopMenu(formMenu, icons) {
    const leftBar = formMenu.querySelector("#barraEsquerda");
    if (!leftBar) return;

    const panels = Array.from(leftBar.querySelectorAll(".rich-panelbar-interior"));
    if (!panels.length) return;

    const existing = document.getElementById(NAV_ID);
    if (existing) existing.remove();

    const nav = document.createElement("nav");
    nav.id = NAV_ID;
    nav.className = "sigaa-ux-ava-desktop-menu";
    nav.setAttribute("aria-label", "Navegação da Turma Virtual");

    const bar = document.createElement("ul");
    bar.className = "sigaa-ux-ava-desktop-bar";
    bar.setAttribute("role", "menubar");
    const searchableItems = [];

    panels.forEach((panel) => {
      const header = panel.querySelector(".rich-panelbar-header, .rich-panelbar-header-act");
      const categoryLabel = header ? header.textContent.replace(/\s+/g, " ").trim() : "";
      const links = Array.from(panel.querySelectorAll(".rich-panelbar-content a, .rich-panelbar-content-exterior a"))
        .filter((link) => (link.textContent || "").replace(/\s+/g, " ").trim());
      if (!categoryLabel || !links.length) return;

      const li = document.createElement("li");
      li.className = "sigaa-ux-ava-desktop-item";
      li.setAttribute("role", "none");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-ava-desktop-btn";
      btn.setAttribute("aria-haspopup", "true");
      btn.setAttribute("aria-expanded", "false");

      const iconWrap = icons.makeIcon(categoryIconFor(categoryLabel, header), "sigaa-ux-ava-desktop-icon");
      const labelSpan = document.createElement("span");
      labelSpan.className = "sigaa-ux-ava-desktop-label";
      labelSpan.textContent = categoryLabel;
      btn.append(iconWrap, labelSpan);

      const submenu = document.createElement("ul");
      submenu.className = "sigaa-ux-ava-desktop-submenu";
      submenu.setAttribute("role", "menu");
      submenu.setAttribute("aria-label", categoryLabel);

      links.forEach((origLink) => {
        const itemLabel = (origLink.textContent || "").replace(/\s+/g, " ").trim();
        const subLi = document.createElement("li");
        subLi.className = "sigaa-ux-ava-desktop-subitem";
        subLi.setAttribute("role", "none");

        const subBtn = document.createElement("button");
        subBtn.type = "button";
        subBtn.className = "sigaa-ux-ava-desktop-subbtn";
        subBtn.setAttribute("role", "menuitem");

        const iconKey = submenuIconFor(itemLabel);
        const subIcon = icons.makeIcon(iconKey, "sigaa-ux-ava-desktop-icon");
        searchableItems.push({ label: itemLabel, category: categoryLabel, iconKey, origLink });
        const subLabel = document.createElement("span");
        subLabel.className = "sigaa-ux-ava-desktop-sublabel";
        subLabel.textContent = itemLabel;
        subBtn.append(subIcon, subLabel);

        subBtn.addEventListener("click", (event) => {
          event.preventDefault();
          closeAll(nav);
          origLink.click();
        });

        subLi.appendChild(subBtn);
        submenu.appendChild(subLi);
      });

      let closeTimer = null;
      li.addEventListener("mouseenter", () => {
        if (closeTimer) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
        openItem(nav, li);
      });
      li.addEventListener("mouseleave", () => {
        closeTimer = window.setTimeout(() => {
          if (li.classList.contains("is-open")) {
            li.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }
        }, 120);
      });

      btn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (li.classList.contains("is-open")) {
          closeAll(nav);
        } else {
          openItem(nav, li);
        }
      });

      btn.addEventListener("keydown", (event) => {
        keyboardMode = true;
        const mainButtons = Array.from(nav.querySelectorAll(".sigaa-ux-ava-desktop-btn"));
        const mainIdx = mainButtons.indexOf(btn);
        const subItems = Array.from(submenu.querySelectorAll(".sigaa-ux-ava-desktop-subbtn"));

        if (event.key === "Tab") {
          if (!event.shiftKey && mainIdx >= 0 && mainIdx < mainButtons.length - 1) {
            event.preventDefault();
            focusWithoutScroll(mainButtons[mainIdx + 1]);
            return;
          }
          if (event.shiftKey && mainIdx > 0) {
            event.preventDefault();
            focusWithoutScroll(mainButtons[mainIdx - 1]);
            return;
          }
          closeAll(nav);
          return;
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          if (mainButtons.length) focusWithoutScroll(mainButtons[(mainIdx + 1) % mainButtons.length]);
          return;
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          if (mainButtons.length) focusWithoutScroll(mainButtons[(mainIdx - 1 + mainButtons.length) % mainButtons.length]);
          return;
        }
        if (event.key === "Home") {
          event.preventDefault();
          if (mainButtons.length) focusWithoutScroll(mainButtons[0]);
          return;
        }
        if (event.key === "End") {
          event.preventDefault();
          if (mainButtons.length) focusWithoutScroll(mainButtons[mainButtons.length - 1]);
          return;
        }

        if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          openItem(nav, li);
          if (subItems.length) focusWithoutScroll(subItems[0]);
          return;
        }
        if (event.key === "ArrowUp") {
          event.preventDefault();
          openItem(nav, li);
          if (subItems.length) focusWithoutScroll(subItems[subItems.length - 1]);
        }
      });

      submenu.addEventListener("keydown", (event) => {
        keyboardMode = true;
        const items = Array.from(submenu.querySelectorAll(".sigaa-ux-ava-desktop-subbtn"));
        const idx = items.indexOf(document.activeElement);
        const mainButtons = Array.from(nav.querySelectorAll(".sigaa-ux-ava-desktop-btn"));
        const mainIdx = mainButtons.indexOf(btn);

        if (event.key === "Tab") {
          if (!event.shiftKey) {
            if (idx >= 0 && idx < items.length - 1) {
              event.preventDefault();
              focusWithoutScroll(items[idx + 1]);
              return;
            }
            if (mainIdx >= 0 && mainIdx < mainButtons.length - 1) {
              event.preventDefault();
              focusWithoutScroll(mainButtons[mainIdx + 1]);
              return;
            }
            closeAll(nav);
            return;
          }
          event.preventDefault();
          if (idx > 0) {
            focusWithoutScroll(items[idx - 1]);
          } else {
            focusWithoutScroll(btn);
          }
          return;
        }

        if (event.key === "ArrowDown") {
          event.preventDefault();
          if (items.length) focusWithoutScroll(items[(idx + 1) % items.length]);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          if (items.length) focusWithoutScroll(items[(idx - 1 + items.length) % items.length]);
        } else if (event.key === "Home") {
          event.preventDefault();
          if (items.length) focusWithoutScroll(items[0]);
        } else if (event.key === "End") {
          event.preventDefault();
          if (items.length) focusWithoutScroll(items[items.length - 1]);
        } else if (event.key === "ArrowLeft" || event.key === "Escape") {
          event.preventDefault();
          closeAll(nav);
          focusWithoutScroll(btn);
        }
      });

      li.append(btn, submenu);
      bar.appendChild(li);
    });

    if (!bar.children.length) return;
    Array.from(formMenu.childNodes).forEach((node) => {
      if (node.nodeType === 3 && /^[\s-]+$/.test(node.nodeValue || "")) {
        node.remove();
      }
    });
    nav.appendChild(bar);
    const header = document.getElementById("cabecalho");
    const baseLayout = document.getElementById("baseLayout");
    if (header) header.appendChild(nav);
    else if (baseLayout) baseLayout.insertBefore(nav, formMenu);
    else formMenu.prepend(nav);
    syncCourseActionsPlacement();
    buildHeaderUserActions(icons);
    buildHeaderSearch(searchableItems, icons);
    bindGlobalListeners();
  }

  function sync() {
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    const formMenu = document.querySelector("#formMenu");
    if (!icons || !formMenu) return;
    if (document.getElementById(NAV_ID)) return;
    buildDesktopMenu(formMenu, icons);
  }

  return { sync };
})();
