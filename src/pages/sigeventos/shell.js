/* SIGAA MAIS — SIGEventos · Shell Compartilhado (JS)
   Reutiliza o mesmo padrão de navegação do @discente:
   - Desktop: #info-sistema + #painel-usuario + #menu-dropdown (global-menu.css)
   - Mobile: .sigaa-ux-mobile-header + .sigaa-ux-nav-drawer com busca (mobile-nav.css) + .sigaa-ux-tabbar (mobile-tabbar.css) */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.SigeventosShell = (() => {
  "use strict";

  const MENU_URL = "/sigeventos/interno/menu_participante.xhtml";
  const NAV_CACHE_KEY = "sigaa_ux_sigeventos_nav_cache_v1";
  const PENDING_ACTION_KEY = "sigaa_ux_sigeventos_pending_action_v1";

  const DEFAULT_NAV_TREE = [
    { title: "Eventos Abertos", icon: "megaphone", actionType: "tab", actionKey: "tab3" },
    {
      title: "Submissões de Trabalhos",
      icon: "fileText",
      items: [
        { label: "Minhas Submissões de Trabalho", icon: "fileText", actionType: "menu", groupKey: "submissoes", actionKey: "minhas submissoes de trabalho" },
        { label: "Realizar Nova Submissão", icon: "plus", actionType: "menu", groupKey: "submissoes", actionKey: "realizar nova submissao" }
      ]
    },
    {
      title: "Inscrições",
      icon: "clipboard",
      items: [
        { label: "Minhas Inscrições", icon: "clipboard", actionType: "menu", groupKey: "inscricoes", actionKey: "minhas inscricoes" },
        { label: "Realizar uma nova Inscrição", icon: "plus", actionType: "menu", groupKey: "inscricoes", actionKey: "realizar uma nova inscricao" }
      ]
    },
    {
      title: "Inscrições para Equipe Organizadora do Evento",
      icon: "users",
      items: [
        { label: "Minhas Inscrições", icon: "users", actionType: "menu", groupKey: "equipe", actionKey: "minhas inscricoes" },
        { label: "Realizar uma nova Inscrição", icon: "plus", actionType: "menu", groupKey: "equipe", actionKey: "realizar uma nova inscricao" }
      ]
    },
    { title: "Calendário", icon: "calendar", actionType: "tab", actionKey: "tab5" }
  ];

  function makeIcon(key, className) {
    const Icons = window.SigaaUX && window.SigaaUX.Icons;
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  function makeSvg(key, className) {
    const Icons = window.SigaaUX && window.SigaaUX.Icons;
    if (Icons && typeof Icons.makeSvg === "function") {
      return Icons.makeSvg(key, className || "");
    }
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);
    return svg;
  }

  function normalize(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function ensureViewport() {
    let viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport && document.head) {
      viewport = document.createElement("meta");
      viewport.name = "viewport";
      document.head.appendChild(viewport);
    }
    if (viewport) {
      viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
    }
  }

  function findLiveTab(tabSuffix) {
    return document.querySelector(
      `#formMenuPrincipal\\:tabView .ui-tabs-nav a[href$="${tabSuffix}"]`
    );
  }

  function findLiveMenuLink(groupKey, actionKey) {
    const tabParticipant = document.getElementById("formMenuPrincipal:tabView:tab4");
    if (!tabParticipant) return null;
    const menus = Array.from(tabParticipant.querySelectorAll(".ui-menu"));
    for (const menu of menus) {
      const title = normalize(menu.querySelector(".ui-widget-header h3")?.textContent || "");
      const menuGroup = /submiss/.test(title)
        ? "submissoes"
        : /equipe/.test(title)
          ? "equipe"
          : "inscricoes";
      if (groupKey && menuGroup !== groupKey) continue;
      const links = Array.from(menu.querySelectorAll(".ui-menuitem-link"));
      const match = links.find((link) => {
        const text = normalize(link.querySelector(".ui-menuitem-text")?.textContent || link.textContent || "");
        return text === actionKey || text.includes(actionKey);
      });
      if (match) return match;
    }
    return null;
  }

  function navigateToPrincipal() {
    const homeLink =
      document.querySelector("#menu-usuario li.menu-principal a") ||
      document.querySelector("#formLinkPrincipal a");
    if (homeLink && typeof homeLink.click === "function") {
      homeLink.click();
      return;
    }
    window.location.href = MENU_URL;
  }

  function executeNavAction(actionType, actionKey, groupKey) {
    if (actionType === "tab") {
      const tabLink = findLiveTab(actionKey);
      if (tabLink) {
        tabLink.click();
        const tabsEl = document.getElementById("formMenuPrincipal:tabView");
        if (tabsEl) tabsEl.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
    } else if (actionType === "menu") {
      const menuLink = findLiveMenuLink(groupKey, actionKey);
      if (menuLink) {
        menuLink.click();
        return true;
      }
    }

    try {
      window.sessionStorage.setItem(
        PENDING_ACTION_KEY,
        JSON.stringify({ actionType, actionKey, groupKey: groupKey || "" })
      );
    } catch (_) {}
    navigateToPrincipal();
    return false;
  }

  function consumePendingAction() {
    if (!document.getElementById("formMenuPrincipal:tabView")) return;
    let raw = "";
    try {
      raw = window.sessionStorage.getItem(PENDING_ACTION_KEY) || "";
      if (raw) window.sessionStorage.removeItem(PENDING_ACTION_KEY);
    } catch (_) {
      return;
    }
    if (!raw) return;
    try {
      const pending = JSON.parse(raw);
      if (!pending || !pending.actionType || !pending.actionKey) return;
      window.setTimeout(() => {
        executeNavAction(pending.actionType, pending.actionKey, pending.groupKey);
      }, 60);
    } catch (_) {}
  }

  function switchTab(tabSuffix) {
    return executeNavAction("tab", tabSuffix, "");
  }

  function hydrateNavTree(rawTree) {
    return rawTree.map((cat) => {
      if (Array.isArray(cat.items) && cat.items.length > 0) {
        return {
          title: cat.title,
          icon: cat.icon,
          items: cat.items.map((item) => ({
            label: item.label,
            icon: item.icon,
            action: () => executeNavAction(item.actionType, item.actionKey, item.groupKey)
          }))
        };
      }
      return {
        title: cat.title,
        icon: cat.icon,
        action: () => executeNavAction(cat.actionType, cat.actionKey, "")
      };
    });
  }

  function isPublicArea() {
    return (
      Boolean(document.querySelector("#cabecalho .sf-navbar, #cabecalho .barra-instituicao")) ||
      /\/sigeventos\/(?:public(?:\/|$)|documentos)/i.test(window.location.pathname || "")
    );
  }

  function collectNavigationData() {
    if (isPublicArea()) {
      const path = window.location.pathname || "";
      return [
        {
          title: "Início",
          icon: "home",
          active: /\/sigeventos\/public\/(?:home\.xhtml)?$/i.test(path),
          action: () => {
            window.location.href = "/sigeventos/public/home.xhtml";
          }
        },
        {
          title: "Eventos Abertos",
          icon: "megaphone",
          active: /\/sigeventos\/public\/eventos-abertos/i.test(path),
          action: () => {
            window.location.href = "/sigeventos/public/eventos-abertos";
          }
        },
        {
          title: "Calendário de Eventos",
          icon: "calendar",
          active: /\/sigeventos\/public\/calendario-eventos/i.test(path),
          action: () => {
            window.location.href = "/sigeventos/public/calendario-eventos";
          }
        },
        {
          title: "Validação de Documentos",
          icon: "fileCheck",
          active: /\/sigeventos\/(?:documentos|public\/autenticidade)/i.test(path),
          action: () => {
            window.location.href = "/sigeventos/documentos";
          }
        }
      ];
    }

    const rawTree = [];

    // 1. Eventos Abertos (botão direto)
    const tabOpen = findLiveTab("tab3");
    if (tabOpen) {
      rawTree.push({
        title: (tabOpen.textContent || "Eventos Abertos").trim(),
        icon: "megaphone",
        actionType: "tab",
        actionKey: "tab3"
      });
    }

    // 2. Menus da Área do Participante (dropdowns)
    const tabParticipant = document.getElementById("formMenuPrincipal:tabView:tab4");
    if (tabParticipant) {
      tabParticipant.querySelectorAll(".ui-menu").forEach((menu) => {
        const title = (menu.querySelector(".ui-widget-header h3")?.textContent || "").trim();
        if (!title) return;
        const normTitle = normalize(title);
        const groupKey = /submiss/.test(normTitle)
          ? "submissoes"
          : /equipe/.test(normTitle)
            ? "equipe"
            : "inscricoes";
        const items = [];
        menu.querySelectorAll(".ui-menuitem-link").forEach((link) => {
          const label = (link.querySelector(".ui-menuitem-text")?.textContent || link.textContent || "").trim();
          if (!label) return;
          items.push({
            label,
            icon: /nova/i.test(label)
              ? "plus"
              : /submiss/i.test(label)
                ? "fileText"
                : groupKey === "equipe"
                  ? "users"
                  : "clipboard",
            actionType: "menu",
            groupKey,
            actionKey: normalize(label)
          });
        });
        if (items.length) {
          const icon = groupKey === "submissoes"
            ? "fileText"
            : groupKey === "equipe"
              ? "users"
              : "clipboard";
          rawTree.push({ title, icon, items });
        }
      });
    }

    // 3. Calendário (botão direto)
    const tabCalendar = findLiveTab("tab5");
    if (tabCalendar) {
      rawTree.push({
        title: (tabCalendar.textContent || "Calendário").trim(),
        icon: "calendar",
        actionType: "tab",
        actionKey: "tab5"
      });
    }

    if (rawTree.length > 0) {
      try {
        window.sessionStorage.setItem(NAV_CACHE_KEY, JSON.stringify(rawTree));
      } catch (_) {}
      return hydrateNavTree(rawTree);
    }

    // Em subpáginas / forwards JSF, reutiliza o cache da sessão ou o menu padrão
    try {
      const cached = JSON.parse(window.sessionStorage.getItem(NAV_CACHE_KEY) || "null");
      if (Array.isArray(cached) && cached.length > 0) {
        return hydrateNavTree(cached);
      }
    } catch (_) {}

    return hydrateNavTree(DEFAULT_NAV_TREE);
  }

  function initHeader() {
    const header = document.getElementById("cabecalho");
    let systemHeader = document.getElementById("info-sistema");

    if (!systemHeader && header && isPublicArea()) {
      systemHeader = document.createElement("div");
      systemHeader.id = "info-sistema";

      const h1 = document.createElement("h1");
      h1.textContent = "UFOPA - SIGEventos -";

      const h3 = document.createElement("h3");
      h3.textContent = "Portal Público · Sistema Integrado de Gestão de Eventos";

      const loginSpan = document.createElement("span");
      loginSpan.className = "sair-sistema";
      const loginLink = document.createElement("a");
      loginLink.href = "https://sigeventos.ufopa.edu.br/sigeventos";
      loginLink.textContent = "Entrar no sistema";
      loginSpan.appendChild(loginLink);

      systemHeader.append(h1, h3, loginSpan);
      header.prepend(systemHeader);
    }

    if (!systemHeader) return;

    if (header && isPublicArea()) {
      header
        .querySelectorAll(".barra-instituicao, .sf-navbar, #locale.sf-locale")
        .forEach((el) => el.classList.add("sigaa-ux-legacy-hidden"));
    }

    systemHeader.classList.add("sigaa-ux-system-header");

    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !subtitle.textContent.trim()) {
      const originalTitle = title.textContent.trim();
      title.textContent = "UFOPA - SIGEventos -";
      subtitle.textContent = originalTitle || "Sistema Integrado de Gestão de Eventos";
    }

    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }

    systemHeader.setAttribute("aria-label", "UFOPA — Sistema Integrado de Gestão de Eventos");

    let tools = systemHeader.querySelector(".dir");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "dir";
      systemHeader.appendChild(tools);
    }
    tools.classList.add("sigaa-ux-header-tools");
    tools.setAttribute("aria-label", "Acessibilidade e sessão");

    const formLocale = document.getElementById("formLocale");
    if (formLocale && !formLocale.classList.contains("sigaa-ux-locale-form")) {
      formLocale.removeAttribute("style");
      formLocale.classList.add("sigaa-ux-locale-form");
      formLocale.setAttribute("aria-label", "Idioma");

      const localeMap = [
        { id: "formLocale:linkChangeLocalePortugues", label: "Português (Brasil)", code: "PT" },
        { id: "formLocale:linkChangeLocaleEnglish", label: "English", code: "EN" },
        { id: "formLocale:linkChangeLocaleEspanol", label: "Español", code: "ES" }
      ];
      localeMap.forEach(({ id, label, code }) => {
        const link = document.getElementById(id);
        if (!link) return;
        link.classList.add("sigaa-ux-locale-btn");
        link.setAttribute("aria-label", label);
        link.setAttribute("title", label);
        const img = link.querySelector("img");
        if (img) img.remove();
        if (!link.querySelector(".sigaa-ux-locale-code")) {
          const span = document.createElement("span");
          span.className = "sigaa-ux-locale-code";
          span.textContent = code;
          link.appendChild(span);
        }
      });

      tools.appendChild(formLocale);
    }

    if (!tools.querySelector(".fonteMaior, .fonteMenor")) {
      const fontTools = document.createElement("span");
      fontTools.className = "acessibilidade sigaa-ux-accessibility-tools";

      const incLink = document.createElement("a");
      incLink.className = "fonteMaior";
      incLink.href = "#";
      incLink.innerHTML = "<strong>A</strong>+";

      const decLink = document.createElement("a");
      decLink.className = "fonteMenor";
      decLink.href = "#";
      decLink.innerHTML = "<strong>A</strong>-";

      fontTools.append(incLink, decLink);
      tools.appendChild(fontTools);
    }

    if (window.SigaaUX && window.SigaaUX.Preferences && typeof window.SigaaUX.Preferences.init === "function") {
      window.SigaaUX.Preferences.init();
    }

    const sessionTimer = document.getElementById("tempoSessao");
    if (sessionTimer && sessionTimer.parentElement !== tools) {
      tools.appendChild(sessionTimer);
    }

    const exitSpan = systemHeader.querySelector(".sair-sistema");
    if (exitSpan) {
      if (exitSpan.parentElement !== tools) {
        tools.appendChild(exitSpan);
      }
      const exitLink = exitSpan.querySelector("a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  function initUserPanel() {
    const panel = document.getElementById("painel-usuario");
    if (!panel) return;

    panel.classList.add("sigaa-ux-user-panel");

    const localeBox = document.getElementById("locale");
    if (localeBox && !localeBox.querySelector("form")) {
      localeBox.hidden = true;
    }

    const infoNodes = Array.from(panel.querySelectorAll("#info-usuario"));
    infoNodes.forEach((info) => {
      info.classList.add("sigaa-ux-user-info");
      const name = info.querySelector(".usuario");
      if (name) name.classList.add("sigaa-ux-user-name");

      const evento = info.querySelector(".evento-logado");
      if (evento) {
        if (evento.textContent.trim()) {
          evento.classList.add("sigaa-ux-user-unit");
        } else {
          info.hidden = true;
        }
      }
    });

    const userMenu = document.getElementById("menu-usuario");
    if (!userMenu) return;

    userMenu.removeAttribute("style");
    userMenu.classList.add("sigaa-ux-user-actions");
    userMenu.setAttribute("aria-label", "Ações rápidas do usuário");

    const grid = userMenu.querySelector(".ui-g");
    if (grid) {
      grid.classList.add("sigaa-ux-sigeventos-user-grid");
      Array.from(grid.children).forEach((col) => {
        if (!col.querySelector("a")) {
          col.classList.add("sigaa-ux-sigeventos-user-spacer");
          col.hidden = true;
        }
      });
    }

    const iconForLabel = (label) => {
      if (/principal/i.test(label)) return "home";
      if (/cadastro/i.test(label)) return "user";
      if (/conta/i.test(label)) return "wallet";
      if (/m[oó]dulo/i.test(label)) return "app";
      return "chevronRight";
    };

    userMenu.querySelectorAll("li").forEach((li) => {
      li.removeAttribute("style");
      li.classList.add("sigaa-ux-user-action");

      const link = li.querySelector("a");
      if (!link) return;

      link.removeAttribute("style");
      link.classList.add("sigaa-ux-user-action-link");

      if (!link.querySelector(".sigaa-ux-user-action-icon")) {
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        link.prepend(makeIcon(iconForLabel(label), "sigaa-ux-user-action-icon"));
      }
    });
  }

  function initDesktopSearch(categories) {
    const systemHeader = document.getElementById("info-sistema");
    if (!systemHeader || systemHeader.querySelector(".sigaa-ux-desktop-search")) return;

    const searchEntries = [];
    categories.forEach((cat) => {
      if (Array.isArray(cat.items) && cat.items.length > 0) {
        cat.items.forEach((item) => {
          searchEntries.push({
            label: item.label,
            path: cat.title,
            icon: item.icon || cat.icon || "fileText",
            action: item.action
          });
        });
      } else if (typeof cat.action === "function") {
        searchEntries.push({
          label: cat.title,
          path: "SIGEventos",
          icon: cat.icon || "calendar",
          action: cat.action
        });
      }
    });

    document.querySelectorAll("#menu-usuario a.sigaa-ux-user-action-link").forEach((link) => {
      const label = (link.textContent || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      searchEntries.push({
        label,
        path: "Minha Conta",
        icon: /principal/i.test(label)
          ? "home"
          : /cadastro/i.test(label)
            ? "user"
            : /conta/i.test(label)
              ? "wallet"
              : "app",
        action: () => link.click()
      });
    });

    if (!searchEntries.length) return;

    const container = document.createElement("div");
    container.className = "sigaa-ux-desktop-search";

    const iconWrap = document.createElement("span");
    iconWrap.className = "sigaa-ux-desktop-search-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.appendChild(makeSvg("find"));

    const input = document.createElement("input");
    input.type = "search";
    input.className = "sigaa-ux-desktop-search-input";
    input.placeholder = "Buscar no menu (ex: submissões, inscrições, calendário)...";
    input.setAttribute("aria-label", "Buscar no menu do SIGEventos");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", "sigaa-ux-sigeventos-search-results");
    input.setAttribute("autocomplete", "off");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-desktop-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close"));

    const resultsBox = document.createElement("div");
    resultsBox.id = "sigaa-ux-sigeventos-search-results";
    resultsBox.className = "sigaa-ux-desktop-search-results";
    resultsBox.setAttribute("role", "listbox");
    resultsBox.hidden = true;

    container.append(iconWrap, input, clearBtn, resultsBox);

    const tools = systemHeader.querySelector(".sigaa-ux-header-tools");
    if (tools) {
      systemHeader.insertBefore(container, tools);
    } else {
      systemHeader.appendChild(container);
    }

    let activeIndex = -1;

    function closeResults() {
      resultsBox.hidden = true;
      input.setAttribute("aria-expanded", "false");
      activeIndex = -1;
    }

    function updateActive(options) {
      options.forEach((opt, idx) => {
        const selected = idx === activeIndex;
        opt.classList.toggle("is-active", selected);
        opt.setAttribute("aria-selected", String(selected));
        if (selected) opt.scrollIntoView({ block: "nearest" });
      });
    }

    function renderResults() {
      const trimmed = input.value.trim();
      clearBtn.hidden = !trimmed;
      if (!trimmed) {
        resultsBox.replaceChildren();
        closeResults();
        return;
      }

      const q = normalize(trimmed);
      const matches = searchEntries.filter(
        (entry) => normalize(entry.label).includes(q) || normalize(entry.path).includes(q)
      );

      resultsBox.replaceChildren();
      activeIndex = -1;

      const countEl = document.createElement("div");
      countEl.className = "sigaa-ux-desktop-search-count";
      countEl.textContent = matches.length
        ? `${matches.length} ${matches.length === 1 ? "opção encontrada" : "opções encontradas"}`
        : `Nenhuma opção encontrada para "${trimmed}"`;
      resultsBox.appendChild(countEl);

      matches.forEach((item) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = "sigaa-ux-desktop-search-item";
        option.setAttribute("role", "option");
        option.setAttribute("aria-selected", "false");

        const itemIcon = makeIcon(item.icon, "sigaa-ux-desktop-search-item-icon");
        const textWrap = document.createElement("span");
        textWrap.className = "sigaa-ux-desktop-search-item-text";

        const titleEl = document.createElement("span");
        titleEl.className = "sigaa-ux-desktop-search-item-title";
        titleEl.textContent = item.label;

        const pathEl = document.createElement("span");
        pathEl.className = "sigaa-ux-desktop-search-item-path";
        pathEl.textContent = item.path;

        textWrap.append(titleEl, pathEl);
        option.append(itemIcon, textWrap);
        option.addEventListener("click", () => {
          closeResults();
          input.value = "";
          clearBtn.hidden = true;
          item.action();
        });
        resultsBox.appendChild(option);
      });

      resultsBox.hidden = false;
      input.setAttribute("aria-expanded", "true");
    }

    input.addEventListener("input", renderResults);
    input.addEventListener("focus", () => {
      if (input.value.trim()) renderResults();
    });
    clearBtn.addEventListener("click", () => {
      input.value = "";
      renderResults();
      input.focus();
    });
    input.addEventListener("keydown", (event) => {
      const options = Array.from(resultsBox.querySelectorAll(".sigaa-ux-desktop-search-item"));
      if (event.key === "Escape") {
        closeResults();
        input.blur();
        return;
      }
      if (!options.length || resultsBox.hidden) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        activeIndex = (activeIndex + 1) % options.length;
        updateActive(options);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        activeIndex = activeIndex <= 0 ? options.length - 1 : activeIndex - 1;
        updateActive(options);
      } else if (event.key === "Enter" && activeIndex >= 0 && options[activeIndex]) {
        event.preventDefault();
        options[activeIndex].click();
      }
    });
    document.addEventListener("click", (event) => {
      if (!container.contains(event.target)) closeResults();
    });
  }

  function focusWithoutScroll(element) {
    if (!element) return;
    try {
      element.focus({ preventScroll: true });
    } catch (_) {
      element.focus();
    }
  }

  function moveFocusOutsideMenu(menuDropdown, button, direction) {
    const selector = [
      "a[href]",
      "button:not([disabled])",
      'input:not([disabled]):not([type="hidden"])',
      "select:not([disabled])",
      "textarea:not([disabled])",
      '[tabindex]:not([tabindex="-1"])'
    ].join(",");

    const candidates = Array.from(document.querySelectorAll(selector)).filter((el) => {
      if (el.closest("#menu-dropdown")) return false;
      return el.offsetParent !== null;
    });

    if (direction === "next") {
      const nextEl = candidates.find(
        (el) => (menuDropdown.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0
      );
      if (nextEl) focusWithoutScroll(nextEl);
      else if (button) button.blur();
      return;
    }

    const prevCandidates = candidates.filter(
      (el) => (menuDropdown.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_PRECEDING) !== 0
    );
    if (prevCandidates.length) focusWithoutScroll(prevCandidates[prevCandidates.length - 1]);
    else if (button) button.blur();
  }

  function initDesktopMenu(categories) {
    const cabecalho = document.getElementById("cabecalho");
    if (!cabecalho || document.getElementById("menu-dropdown") || !categories.length) return;

    const nav = document.createElement("nav");
    nav.id = "menu-dropdown";
    nav.className = "sigaa-ux-academic-nav sigaa-ux-global-menu";
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", "Navegação principal do SIGEventos");

    const bar = document.createElement("ul");
    bar.className = "sigaa-ux-global-menu-bar";
    bar.setAttribute("role", "menubar");

    let keyboardMode = false;

    const closeAll = () => {
      bar.querySelectorAll(".sigaa-ux-global-menu-item.is-open").forEach((li) => {
        li.classList.remove("is-open");
        const btn = li.querySelector(":scope > .sigaa-ux-global-menu-btn");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    };

    const openCategory = (li, moveFocus = false) => {
      const btn = li.querySelector(":scope > .sigaa-ux-global-menu-btn");
      const submenu = li.querySelector(":scope > .sigaa-ux-global-submenu");
      if (!btn || !submenu) return;
      closeAll();
      li.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      if (moveFocus) {
        const firstSubBtn = submenu.querySelector(":scope > .sigaa-ux-global-submenu-item > .sigaa-ux-global-submenu-btn");
        if (firstSubBtn) focusWithoutScroll(firstSubBtn);
      }
    };

    categories.forEach((cat) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-global-menu-item";
      li.setAttribute("role", "none");

      const hasChildren = Array.isArray(cat.items) && cat.items.length > 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-menu-control sigaa-ux-global-menu-btn";
      btn.setAttribute("role", "menuitem");
      if (cat.active) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "page");
      }

      const icon = makeSvg(cat.icon, "sigaa-ux-menu-icon");
      const label = document.createElement("span");
      label.className = "sigaa-ux-menu-label";
      label.textContent = cat.title;
      btn.append(icon, label);

      if (hasChildren) {
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");

        const submenu = document.createElement("ul");
        submenu.className = "sigaa-ux-global-submenu";
        submenu.setAttribute("role", "menu");

        cat.items.forEach((item) => {
          const subLi = document.createElement("li");
          subLi.className = "sigaa-ux-global-submenu-item";
          subLi.setAttribute("role", "none");

          const subBtn = document.createElement("button");
          subBtn.type = "button";
          subBtn.className = "sigaa-ux-menu-control sigaa-ux-global-submenu-btn";
          subBtn.setAttribute("role", "menuitem");
          const subLabel = document.createElement("span");
          subLabel.className = "sigaa-ux-menu-label";
          subLabel.textContent = item.label;
          subBtn.append(makeSvg(item.icon || "fileText", "sigaa-ux-menu-icon"), subLabel);
          subBtn.addEventListener("click", () => {
            closeAll();
            item.action();
          });

          subLi.appendChild(subBtn);
          submenu.appendChild(subLi);
        });

        let closeTimer = null;
        const open = () => {
          window.clearTimeout(closeTimer);
          openCategory(li, false);
        };
        const scheduleClose = () => {
          closeTimer = window.setTimeout(() => {
            if (keyboardMode) return;
            li.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }, 140);
        };

        li.addEventListener("mouseenter", open);
        li.addEventListener("mouseleave", scheduleClose);
        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          if (li.classList.contains("is-open")) {
            closeAll();
          } else {
            open();
          }
        });

        li.append(btn, submenu);
      } else {
        btn.addEventListener("click", () => {
          closeAll();
          if (typeof cat.action === "function") cat.action();
        });
        li.appendChild(btn);
      }

      bar.appendChild(li);
    });

    const releaseKeyboard = () => {
      keyboardMode = false;
    };
    document.addEventListener("pointerdown", releaseKeyboard, true);
    document.addEventListener("pointermove", releaseKeyboard, { capture: true, passive: true });

    document.addEventListener("focusin", (event) => {
      if (!keyboardMode) return;
      const btn = event.target?.closest?.("#menu-dropdown.sigaa-ux-global-menu .sigaa-ux-menu-control");
      if (!btn) {
        closeAll();
        return;
      }
      if (btn.classList.contains("sigaa-ux-global-menu-btn")) {
        const li = btn.closest(".sigaa-ux-global-menu-item");
        if (li && li.querySelector(":scope > .sigaa-ux-global-submenu")) {
          openCategory(li, false);
        } else {
          closeAll();
        }
      }
    }, true);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Tab") keyboardMode = true;
      const btn = event.target?.closest?.("#menu-dropdown.sigaa-ux-global-menu .sigaa-ux-menu-control");
      if (!btn) {
        if (event.key === "Escape") closeAll();
        return;
      }

      keyboardMode = true;
      const mainButtons = Array.from(bar.querySelectorAll(":scope > .sigaa-ux-global-menu-item > .sigaa-ux-global-menu-btn"));
      const isMain = btn.classList.contains("sigaa-ux-global-menu-btn");

      if (isMain) {
        const li = btn.closest(".sigaa-ux-global-menu-item");
        const hasSubmenu = Boolean(li && li.querySelector(":scope > .sigaa-ux-global-submenu"));
        const index = mainButtons.indexOf(btn);

        if (event.key === "Tab") {
          event.preventDefault();
          if (!event.shiftKey) {
            if (index >= 0 && index < mainButtons.length - 1) {
              focusWithoutScroll(mainButtons[index + 1]);
            } else {
              closeAll();
              moveFocusOutsideMenu(nav, btn, "next");
            }
          } else if (index > 0) {
            focusWithoutScroll(mainButtons[index - 1]);
          } else {
            closeAll();
            moveFocusOutsideMenu(nav, btn, "prev");
          }
          return;
        }

        if (event.key === "ArrowRight") {
          event.preventDefault();
          if (mainButtons.length) focusWithoutScroll(mainButtons[(index + 1) % mainButtons.length]);
          return;
        }
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          if (mainButtons.length) focusWithoutScroll(mainButtons[(index - 1 + mainButtons.length) % mainButtons.length]);
          return;
        }
        if (event.key === "ArrowDown" && hasSubmenu) {
          event.preventDefault();
          openCategory(li, true);
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          if (hasSubmenu) openCategory(li, true);
          else btn.click();
          return;
        }
        if (event.key === "Escape") {
          event.preventDefault();
          closeAll();
        }
        return;
      }

      // Navegação dentro do submenu
      const submenu = btn.closest(".sigaa-ux-global-submenu");
      const subButtons = submenu
        ? Array.from(submenu.querySelectorAll(":scope > .sigaa-ux-global-submenu-item > .sigaa-ux-global-submenu-btn"))
        : [];
      const subIdx = subButtons.indexOf(btn);
      const parentLi = btn.closest(".sigaa-ux-global-menu-item");
      const parentMainBtn = parentLi?.querySelector(":scope > .sigaa-ux-global-menu-btn");

      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (subButtons.length) focusWithoutScroll(subButtons[(subIdx + 1) % subButtons.length]);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (subButtons.length) focusWithoutScroll(subButtons[(subIdx - 1 + subButtons.length) % subButtons.length]);
      } else if (event.key === "Tab") {
        event.preventDefault();
        const mainIdx = parentMainBtn ? mainButtons.indexOf(parentMainBtn) : -1;
        if (!event.shiftKey) {
          if (subIdx >= 0 && subIdx < subButtons.length - 1) {
            focusWithoutScroll(subButtons[subIdx + 1]);
          } else if (mainIdx >= 0 && mainIdx < mainButtons.length - 1) {
            focusWithoutScroll(mainButtons[mainIdx + 1]);
          } else {
            closeAll();
            moveFocusOutsideMenu(nav, btn, "next");
          }
        } else if (subIdx > 0) {
          focusWithoutScroll(subButtons[subIdx - 1]);
        } else if (parentMainBtn) {
          focusWithoutScroll(parentMainBtn);
        }
      } else if (event.key === "Escape" || event.key === "ArrowLeft") {
        event.preventDefault();
        closeAll();
        if (parentMainBtn) focusWithoutScroll(parentMainBtn);
      } else if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        btn.click();
      }
    });

    document.addEventListener("click", closeAll);

    nav.appendChild(bar);
    cabecalho.appendChild(nav);
  }

  function buildDiscenteMobileNav(categories) {
    if (document.querySelector(".sigaa-ux-mobile-header")) return;

    document.body.dataset.sigaaUxMobileNavReady = "1";
    const Preferences = window.SigaaUX && window.SigaaUX.Preferences;

    const mobileHeader = document.createElement("header");
    mobileHeader.className = "sigaa-ux-mobile-header";
    mobileHeader.setAttribute("role", "banner");

    const brandLink = document.createElement("a");
    brandLink.className = "sigaa-ux-mobile-header-brand";
    brandLink.href = MENU_URL;

    const brandLogo = makeIcon("brand", "sigaa-ux-mobile-header-logo");
    const brandTitle = document.createElement("span");
    brandTitle.className = "sigaa-ux-mobile-header-title";
    brandTitle.textContent = "SIGEventos";
    brandLink.append(brandLogo, brandTitle);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "sigaa-ux-mobile-menu-toggle";
    toggleBtn.setAttribute("aria-label", "Abrir menu de navegação");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-controls", "sigaa-ux-mobile-drawer");
    toggleBtn.appendChild(makeSvg("menu"));
    mobileHeader.append(brandLink, toggleBtn);

    const overlay = document.createElement("div");
    overlay.className = "sigaa-ux-drawer-overlay";
    overlay.hidden = true;

    const drawer = document.createElement("aside");
    drawer.id = "sigaa-ux-mobile-drawer";
    drawer.className = "sigaa-ux-nav-drawer";
    drawer.setAttribute("aria-label", "Menu de navegação");
    drawer.hidden = true;

    const drawerHead = document.createElement("div");
    drawerHead.className = "sigaa-ux-drawer-header";

    const drawerTitle = document.createElement("h2");
    drawerTitle.className = "sigaa-ux-drawer-title";
    drawerTitle.textContent = "Navegação";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sigaa-ux-drawer-close";
    closeBtn.setAttribute("aria-label", "Fechar menu");
    closeBtn.appendChild(makeSvg("close"));
    drawerHead.append(drawerTitle, closeBtn);

    const searchWrap = document.createElement("div");
    searchWrap.className = "sigaa-ux-drawer-search";
    const searchIcon = document.createElement("span");
    searchIcon.className = "sigaa-ux-drawer-search-icon";
    searchIcon.setAttribute("aria-hidden", "true");
    searchIcon.appendChild(makeSvg("find"));

    const searchInput = document.createElement("input");
    searchInput.id = "sigaa-ux-drawer-search";
    searchInput.type = "search";
    searchInput.className = "sigaa-ux-drawer-search-input";
    searchInput.placeholder = "Buscar categoria ou item...";
    searchInput.setAttribute("aria-label", "Buscar categoria ou item");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-drawer-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close"));
    searchWrap.append(searchIcon, searchInput, clearBtn);

    const a11yBar =
      Preferences && typeof Preferences.buildDrawerBar === "function"
        ? Preferences.buildDrawerBar()
        : null;

    const drawerNav = document.createElement("nav");
    drawerNav.className = "sigaa-ux-drawer-nav";
    drawerNav.setAttribute("aria-label", "Categorias do menu");

    const quickItems = [];
    document.querySelectorAll("#menu-usuario a.sigaa-ux-user-action-link").forEach((link) => {
      const label = (link.textContent || "").replace(/\s+/g, " ").trim();
      if (label) {
        quickItems.push({
          label,
          icon: /principal/i.test(label)
            ? "home"
            : /cadastro/i.test(label)
              ? "user"
              : /conta/i.test(label)
                ? "wallet"
                : "app",
          action: () => link.click()
        });
      }
    });

    const sectionNodes = [];

    categories.forEach((cat) => {
      const section = document.createElement("div");
      section.className = "sigaa-ux-drawer-category-wrapper";
      section.setAttribute("role", "listitem");

      const hasChildren = Array.isArray(cat.items) && cat.items.length > 0;
      const catBtn = document.createElement("button");
      catBtn.type = "button";
      catBtn.className = "sigaa-ux-drawer-category";

      const catIcon = document.createElement("span");
      catIcon.className = "sigaa-ux-drawer-cat-icon";
      catIcon.setAttribute("aria-hidden", "true");
      catIcon.appendChild(makeSvg(cat.icon, "sigaa-ux-drawer-cat-svg"));

      const catLabel = document.createElement("span");
      catLabel.className = "sigaa-ux-drawer-cat-label";
      catLabel.textContent = cat.title;

      catBtn.append(catIcon, catLabel);

      if (hasChildren) {
        catBtn.setAttribute("aria-expanded", "false");

        const catCaret = document.createElement("span");
        catCaret.className = "sigaa-ux-drawer-cat-caret";
        catCaret.setAttribute("aria-hidden", "true");
        catCaret.appendChild(makeSvg("chevron", "sigaa-ux-drawer-caret-svg"));
        catBtn.appendChild(catCaret);

        const subList = document.createElement("div");
        subList.className = "sigaa-ux-drawer-submenu";

        const itemRefs = [];
        cat.items.forEach((item) => {
          const subBtn = document.createElement("button");
          subBtn.type = "button";
          subBtn.className = "sigaa-ux-drawer-submenu-item";

          const dot = document.createElement("span");
          dot.className = "sigaa-ux-drawer-submenu-dot";
          const lbl = document.createElement("span");
          lbl.className = "sigaa-ux-drawer-submenu-label";
          lbl.textContent = item.label;

          subBtn.append(dot, lbl);
          subBtn.addEventListener("click", () => {
            setOpen(false);
            item.action();
          });
          subList.appendChild(subBtn);
          itemRefs.push({ el: subBtn, text: normalize(item.label) });
        });

        catBtn.addEventListener("click", () => {
          const wasOpen = catBtn.getAttribute("aria-expanded") === "true";
          drawerNav.querySelectorAll('.sigaa-ux-drawer-category[aria-expanded="true"]').forEach((other) => {
            if (other === catBtn) return;
            other.setAttribute("aria-expanded", "false");
            other.nextElementSibling?.classList.remove("sigaa-ux-drawer-submenu--open");
          });
          catBtn.setAttribute("aria-expanded", String(!wasOpen));
          subList.classList.toggle("sigaa-ux-drawer-submenu--open", !wasOpen);
        });

        section.append(catBtn, subList);
        sectionNodes.push({ section, catBtn, subList, title: normalize(cat.title), itemRefs });
      } else {
        catBtn.addEventListener("click", () => {
          setOpen(false);
          if (typeof cat.action === "function") cat.action();
        });
        section.appendChild(catBtn);
        sectionNodes.push({ section, catBtn, subList: null, title: normalize(cat.title), itemRefs: [] });
      }

      drawerNav.appendChild(section);
    });

    const filterDrawer = () => {
      const q = normalize(searchInput.value);
      clearBtn.hidden = !q;
      sectionNodes.forEach(({ section, catBtn, subList, title, itemRefs }) => {
        if (!q) {
          section.hidden = false;
          itemRefs.forEach((it) => { it.el.hidden = false; });
          if (subList) {
            catBtn.setAttribute("aria-expanded", "false");
            subList.classList.remove("sigaa-ux-drawer-submenu--open");
          }
          return;
        }
        const catMatches = title.includes(q);
        if (!subList) {
          section.hidden = !catMatches;
          return;
        }
        let anyItem = false;
        itemRefs.forEach((it) => {
          const match = catMatches || it.text.includes(q);
          it.el.hidden = !match;
          if (match) anyItem = true;
        });
        section.hidden = !anyItem;
        if (anyItem) {
          catBtn.setAttribute("aria-expanded", "true");
          subList.classList.add("sigaa-ux-drawer-submenu--open");
        }
      });
    };

    searchInput.addEventListener("input", filterDrawer);
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      filterDrawer();
      searchInput.focus();
    });

    const exitOrig = document.querySelector(".sair-sistema a");
    if (quickItems.length || exitOrig) {
      const accountSection = document.createElement("div");
      accountSection.className = "sigaa-ux-drawer-account";

      const accountTitle = document.createElement("div");
      accountTitle.className = "sigaa-ux-drawer-account-title";
      accountTitle.textContent = "Conta";

      const accountList = document.createElement("div");
      accountList.className = "sigaa-ux-drawer-account-list";

      quickItems.forEach((item) => {
        const itemBtn = document.createElement("button");
        itemBtn.type = "button";
        itemBtn.className = "sigaa-ux-drawer-account-item";
        const itemIcon = document.createElement("span");
        itemIcon.className = "sigaa-ux-drawer-account-icon";
        itemIcon.appendChild(makeSvg(item.icon, "sigaa-ux-drawer-account-svg"));
        const itemLabel = document.createElement("span");
        itemLabel.className = "sigaa-ux-drawer-account-label";
        itemLabel.textContent = item.label;
        itemBtn.append(itemIcon, itemLabel);
        itemBtn.addEventListener("click", () => {
          setOpen(false);
          item.action();
        });
        accountList.appendChild(itemBtn);
      });

      if (exitOrig) {
        const publicMode = isPublicArea();
        const exitBtn = document.createElement("button");
        exitBtn.type = "button";
        exitBtn.className = publicMode
          ? "sigaa-ux-drawer-account-item"
          : "sigaa-ux-drawer-account-item sigaa-ux-drawer-account-item--exit";
        const exitIcon = document.createElement("span");
        exitIcon.className = "sigaa-ux-drawer-account-icon";
        exitIcon.appendChild(makeSvg(publicMode ? "user" : "close", "sigaa-ux-drawer-account-svg"));
        const exitLabel = document.createElement("span");
        exitLabel.className = "sigaa-ux-drawer-account-label";
        exitLabel.textContent = publicMode ? "Entrar no sistema" : "Sair do Sistema";
        exitBtn.append(exitIcon, exitLabel);
        exitBtn.addEventListener("click", () => {
          setOpen(false);
          exitOrig.click();
        });
        accountList.appendChild(exitBtn);
      }

      accountSection.append(accountTitle, accountList);
      drawerNav.appendChild(accountSection);
    }

    if (a11yBar) {
      drawer.append(drawerHead, a11yBar, searchWrap, drawerNav);
    } else {
      drawer.append(drawerHead, searchWrap, drawerNav);
    }

    let lastFocused = null;
    function setOpen(open, focusSearch = false) {
      toggleBtn.setAttribute("aria-expanded", String(open));
      overlay.hidden = !open;
      drawer.hidden = !open;
      overlay.classList.toggle("sigaa-ux-drawer-overlay--open", open);
      drawer.classList.toggle("sigaa-ux-nav-drawer--open", open);
      document.body.style.overflow = open ? "hidden" : "";
      if (open) {
        lastFocused = document.activeElement;
        if (focusSearch) searchInput.focus();
        else closeBtn.focus();
      } else if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    toggleBtn.addEventListener("click", () => setOpen(drawer.hidden));
    closeBtn.addEventListener("click", () => setOpen(false));
    overlay.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) setOpen(false);
    });

    document.body.prepend(mobileHeader);
    document.body.append(overlay, drawer);

    buildMobileTabbar(() => setOpen(true, true));
  }

  function buildMobileTabbar(openSearchDrawer) {
    if (document.querySelector(".sigaa-ux-tabbar")) return;

    document.body.classList.add("sigaa-ux-tabbar-active");

    const tabbar = document.createElement("nav");
    tabbar.className = "sigaa-ux-tabbar";
    tabbar.setAttribute("aria-label", "Navegação rápida mobile");

    const path = window.location.pathname || "";
    const items = isPublicArea()
      ? [
          {
            label: "Início",
            icon: "home",
            active: /\/sigeventos\/public\/(?:home\.xhtml)?$/i.test(path),
            onClick: () => {
              window.location.href = "/sigeventos/public/home.xhtml";
            }
          },
          {
            label: "Eventos",
            icon: "megaphone",
            active: /\/sigeventos\/public\/eventos-abertos/i.test(path),
            onClick: () => {
              window.location.href = "/sigeventos/public/eventos-abertos";
            }
          },
          {
            label: "Buscar",
            icon: "find",
            isSearch: true,
            onClick: openSearchDrawer
          },
          {
            label: "Calendário",
            icon: "calendar",
            active: /\/sigeventos\/public\/calendario-eventos/i.test(path),
            onClick: () => {
              window.location.href = "/sigeventos/public/calendario-eventos";
            }
          },
          {
            label: "Documentos",
            icon: "fileCheck",
            active: /\/sigeventos\/(?:documentos|public\/autenticidade)/i.test(path),
            onClick: () => {
              window.location.href = "/sigeventos/documentos";
            }
          }
        ]
      : [
          {
            label: "Início",
            icon: "home",
            onClick: () => {
              if (!switchTab("tab3")) {
                const homeLink = document.querySelector("#menu-usuario li.menu-principal a");
                if (homeLink) homeLink.click();
              }
            }
          },
          {
            label: "Participante",
            icon: "clipboard",
            active: true,
            onClick: () => switchTab("tab4")
          },
          {
            label: "Buscar",
            icon: "find",
            isSearch: true,
            onClick: openSearchDrawer
          },
          {
            label: "Calendário",
            icon: "calendar",
            onClick: () => switchTab("tab5")
          },
          {
            label: "Conta",
            icon: "user",
            onClick: () => {
              const profileLink = document.querySelector("#menu-usuario li.dados-pessoais a");
              if (profileLink) profileLink.click();
            }
          }
        ];

    items.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-tabbar-item";
      if (item.active) btn.classList.add("is-active");
      if (item.isSearch) btn.classList.add("is-search");

      const iconWrap = document.createElement("span");
      iconWrap.className = "sigaa-ux-tabbar-icon";
      iconWrap.appendChild(makeSvg(item.icon));

      const lbl = document.createElement("span");
      lbl.className = "sigaa-ux-tabbar-label";
      lbl.textContent = item.label;

      btn.append(iconWrap, lbl);
      btn.addEventListener("click", () => {
        if (!item.isSearch) {
          tabbar.querySelectorAll(".sigaa-ux-tabbar-item").forEach((b) => b.classList.remove("is-active"));
          btn.classList.add("is-active");
        }
        item.onClick();
      });
      tabbar.appendChild(btn);
    });

    document.body.appendChild(tabbar);
  }

  function initFooter() {
    const footer = document.getElementById("rodape");
    if (!footer) return;

    footer.classList.add("sigaa-ux-sigeventos-footer");
    const versionLink = footer.querySelector('a[onclick*="versao"]');
    if (versionLink) {
      versionLink.removeAttribute("style");
      versionLink.classList.add("sigaa-ux-sigeventos-version-link");
      if (!versionLink.getAttribute("href")) {
        versionLink.setAttribute("role", "button");
        versionLink.setAttribute("tabindex", "0");
        versionLink.addEventListener("keydown", (event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            versionLink.click();
          }
        });
      }
    }
  }

  function initBackLink() {
    const content = document.getElementById("conteudo");
    if (!content) return;

    const backForm = document.getElementById("formLinkPrincipal");
    if (backForm) {
      backForm.classList.add("sigaa-ux-sigeventos-back-form");
      const wrapper = backForm.querySelector("div");
      if (wrapper) {
        wrapper.removeAttribute("style");
        wrapper.classList.add("sigaa-ux-back-bar");
      }
      const backLink = backForm.querySelector("a");
      if (backLink && !backLink.classList.contains("sigaa-ux-back-link")) {
        backLink.classList.add("sigaa-ux-back-link");
        backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
      }
      if (backForm.parentElement !== content) {
        content.appendChild(backForm);
      }
    }

    if (isPublicArea()) {
      content
        .querySelectorAll(':scope > div > a[href*="/sigeventos/public/home.xhtml"], :scope > div > a[href*="/sigeventos/documentos"]')
        .forEach((link) => {
          if (link.classList.contains("sigaa-ux-back-link")) return;
          const wrapper = link.parentElement;
          if (!wrapper) return;
          wrapper.removeAttribute("style");
          wrapper.classList.add("sigaa-ux-back-bar");
          link.removeAttribute("style");
          link.classList.add("sigaa-ux-back-link");
          const cleanText = (link.textContent || "").replace(/^\s*(?:<<|«)\s*/, "").trim();
          link.replaceChildren(
            makeIcon("arrowLeft", "sigaa-ux-back-icon"),
            document.createTextNode(cleanText || "Voltar")
          );
        });
    }
  }

  function initDialogs() {
    document.querySelectorAll(".ui-dialog .ui-dialog-titlebar-close").forEach((closeBtn) => {
      if (closeBtn.dataset.sigaaUxDialogCloseInit === "1") return;
      closeBtn.replaceChildren(makeSvg("close", "sigaa-ux-sigeventos-dialog-close-svg"));
      closeBtn.setAttribute("aria-label", "Fechar");
      closeBtn.dataset.sigaaUxDialogCloseInit = "1";
    });

    const modulosForm = document.getElementById("formModulos");
    if (!modulosForm) return;

    if (modulosForm.parentElement !== document.body) {
      document.body.appendChild(modulosForm);
    }

    const dialog = modulosForm.querySelector(".ui-dialog");
    if (dialog) dialog.classList.add("sigaa-ux-sigeventos-modulos-dialog");

    const grid = modulosForm.querySelector(".ui-grid");
    if (grid) grid.classList.add("sigaa-ux-sigeventos-modulos-grid");

    modulosForm.querySelectorAll("figure").forEach((figure) => {
      if (figure.dataset.sigaaUxModuloInit === "1") return;
      figure.dataset.sigaaUxModuloInit = "1";

      const link = figure.closest("a");
      if (link) link.classList.add("sigaa-ux-sigeventos-modulo-card");

      const caption = figure.querySelector("figcaption");
      const captionText = caption ? caption.textContent || "" : "";
      const iconKey = /coord|organiza/i.test(captionText)
        ? "users"
        : /participante|evento/i.test(captionText)
          ? "sigeventos"
          : "app";

      const img = figure.querySelector("img.img_modulo") || figure.querySelector("img");
      if (img) {
        img.replaceWith(makeIcon(iconKey, "sigaa-ux-sigeventos-modulo-icon"));
      }
    });

    const closeLink = modulosForm.querySelector('a[id$=":cmdFechar"]');
    if (closeLink) {
      closeLink.classList.add("sigaa-ux-sigeventos-dialog-close-btn");
      const footer = closeLink.parentElement;
      if (footer) {
        footer.removeAttribute("style");
        footer.classList.add("sigaa-ux-sigeventos-modulos-footer");
      }
    }
  }

  function redirectForwardedLoginIfNeeded() {
    const path = window.location.pathname || "";
    const isForwardedLogin =
      /\/sigeventos\/(?:interno|public|documentos)/i.test(path) &&
      Boolean(document.getElementById("formLogin"));
    if (!isForwardedLogin) return false;

    try {
      window.sessionStorage.removeItem(NAV_CACHE_KEY);
      window.sessionStorage.removeItem(PENDING_ACTION_KEY);
    } catch (_) {}
    window.location.replace("/sigeventos/login.xhtml");
    return true;
  }

  function init(pageClass) {
    if (!document.body || !document.getElementById("cabecalho")) return false;
    if (redirectForwardedLoginIfNeeded()) return false;

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-page-shell", "sigaa-ux-sigeventos-shell-active");
    if (pageClass) document.body.classList.add(pageClass);

    if (isPublicArea()) {
      const container = document.getElementById("container");
      if (container) container.removeAttribute("style");
      const msg = document.getElementById("mensagem");
      if (msg) msg.removeAttribute("style");
      const content = document.getElementById("conteudo");
      if (content) content.removeAttribute("style");
    }

    ensureViewport();
    initHeader();
    initUserPanel();

    const categories = collectNavigationData();
    initDesktopSearch(categories);
    initDesktopMenu(categories);
    buildDiscenteMobileNav(categories);
    initBackLink();
    initDialogs();
    initFooter();
    consumePendingAction();

    return true;
  }

  redirectForwardedLoginIfNeeded();

  return { init };
})();
