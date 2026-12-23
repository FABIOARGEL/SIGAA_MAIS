/* SIGAA MAIS — Portal Público do SIGRH (/sigrh/public/*)
   Shell institucional completo (padrão Home Pública do SIGAA / SIPAC):
   Topbar verde UFOPA + Busca global + Subbarra + Barra horizontal de módulos com dropdowns
   + Header mobile + Drawer lateral + Tabbar mobile + Fallback seguro para subpáginas.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;
  if (!String(window.location.pathname || "").startsWith("/sigrh/public")) return;
  if (document.body.classList.contains("sigaa-ux-sigrh-public-active")) return;
  if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return;

  const HOME_URL = "/sigrh/public/home.jsf";
  const DEFAULT_LOGIN_URL = "/sigrh/";
  const DEFAULT_ACC_URL = "https://sigrh.ufopa.edu.br/sigrh/login.jsf?acessibilidade=true";
  const DRAWER_ID = "sigaa-ux-sigrh-pub-drawer";
  const MOBILE_QUERY = "(max-width: 768px)";

  const QUICK_TABS = [
    { key: "principal", label: "Principal", icon: "home" },
    { key: "concursos", label: "Concursos", icon: "award" },
    { key: "consultas-sigrh", label: "Consultas", icon: "users" },
    { key: "documentos", label: "Documentos", icon: "fileText" },
    { key: "quantitativos", label: "Estatísticas", icon: "chart" }
  ];

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const Preferences = window.SigaaUX && window.SigaaUX.Preferences;
  const Catalog = window.SigaaUX && window.SigaaUX.SigrhPublicCatalog;
  const HomePanels = window.SigaaUX && window.SigaaUX.SigrhHomePanels;

  const debounce =
    dom && typeof dom.debounce === "function"
      ? dom.debounce
      : (fn, delay) => {
          let timer;
          return (...args) => {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => fn(...args), delay);
          };
        };

  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function makeSvg(key, className) {
    if (Icons && typeof Icons.makeSvg === "function") {
      return Icons.makeSvg(key, className || "");
    }
    return makeIcon(key, className);
  }

  function cleanText(elOrStr) {
    const raw = typeof elOrStr === "string" ? elOrStr : elOrStr && elOrStr.textContent;
    return Catalog
      ? Catalog.cleanText(raw)
      : String(raw || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalize(str) {
    return Catalog
      ? Catalog.normalize(str)
      : cleanText(str).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function isMobile() {
    return window.matchMedia
      ? window.matchMedia(MOBILE_QUERY).matches
      : window.innerWidth <= 768;
  }

  function ensureViewport() {
    if (!document.querySelector('meta[name="viewport"]')) {
      const meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width, initial-scale=1";
      document.head.appendChild(meta);
    }
  }

  function extractLegacyInfo() {
    const ufrnEl = document.querySelector("#identificacao span.ufrn");
    const dateEl = document.querySelector("#identificacao span.data");
    const accEl = document.querySelector("#menu_info li.acessibilidade a");
    const loginEl = document.querySelector("#menu_info li.login a");

    const institution = cleanText(ufrnEl) || "Universidade Federal do Oeste do Pará";
    const date = cleanText(dateEl);
    const accHref = (accEl && accEl.getAttribute("href")) || DEFAULT_ACC_URL;
    const loginHref = (loginEl && loginEl.getAttribute("href")) || DEFAULT_LOGIN_URL;

    return { institution, date, accHref, loginHref };
  }

  function getRequestedTabKey() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const aba = params.get("aba") || "";
      if (aba.startsWith("p-")) return aba.slice(2);
    } catch (_) {
      // ignora erro de URLSearchParams
    }
    const path = String(window.location.pathname || "").toLowerCase();
    if (path.includes("/autenticidade/")) return "documentos";
    if (path.includes("/colegiados/")) return "resolucoes_colegiados";
    if (path.includes("/consultarservicopublico/formularios")) return "formularios";
    if (path.includes("/consultarservicopublico/recadastramentos")) return "recadastramentos";
    if (path.includes("/consultarservicopublico/solicitacao")) return "servicos";
    if (path.includes("/consultarservicopublico/")) return "consultas-sigrh";
    if (path.includes("/concurso")) return "concursos";
    if (
      path.includes("form_busca_servidor") ||
      document.querySelector('form#servidor, form[action*="form_busca_servidor"]')
    ) {
      return "principal";
    }
    if (
      path.includes("form_consulta_quantitativos") ||
      document.querySelector('form#quantitativosForm, form[action*="form_consulta_quantitativos"]')
    ) {
      return "quantitativos";
    }
    return "";
  }

  function focusWithoutScroll(el) {
    if (!el || typeof el.focus !== "function") return;
    try {
      el.focus({ preventScroll: true });
    } catch (_) {
      el.focus();
    }
  }

  function mapLegacyIconKey(src, alt) {
    const s = `${src || ""} ${alt || ""}`.toLowerCase();
    if (s.includes("lupa") || s.includes("view") || s.includes("buscar") || s.includes("detalh")) return "research";
    if (s.includes("pdf") || s.includes("relat")) return "filePdf";
    if (s.includes("download") || s.includes("baixar")) return "download";
    if (s.includes("delete") || s.includes("excluir") || s.includes("remover")) return "trash";
    if (s.includes("calend")) return "calendar";
    if (s.includes("print") || s.includes("imprim")) return "printer";
    return "fileText";
  }

  function init() {
    ensureViewport();

    const isHomePage = Boolean(
      document.getElementById("modulos") && document.getElementById("opcoes-modulo")
    );

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add(
      "sigaa-ux-active",
      "sigaa-ux-sigrh-public-active",
      "sigaa-ux-tabbar-active"
    );
    if (isHomePage) {
      document.body.classList.add("sigaa-ux-sigrh-public-home-active");
    }

    const info = extractLegacyInfo();
    const modules = Catalog ? Catalog.getModules() : [];
    const corpo = document.getElementById("corpo");
    const header = document.getElementById("cabecalho");
    const container =
      document.getElementById("container-inner") ||
      document.getElementById("container") ||
      document.body;

    const navItemRefs = [];
    const tabbarLinks = [];
    const drawerGroupRefs = [];
    let currentTabKey = "";

    function syncActiveIndicators(activeKey) {
      currentTabKey = activeKey;

      navItemRefs.forEach(({ mod, li }) => {
        li.classList.toggle("is-current", mod.id === activeKey);
      });

      tabbarLinks.forEach(({ key, el }) => {
        const isCurrent = key === activeKey;
        el.classList.toggle("is-active", isCurrent);
        if (isCurrent) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
      });

      drawerGroupRefs.forEach(({ mod, catBtn }) => {
        catBtn.classList.toggle("is-active", mod.id === activeKey);
      });
    }

    function activateTabKey(key, shouldScroll) {
      if (!isHomePage) {
        window.location.assign(`${HOME_URL}?aba=p-${encodeURIComponent(key)}`);
        return;
      }

      const targetMod = modules.find((m) => m.id === key);
      if (!targetMod || !targetMod.panel) return;

      const opcoes = document.getElementById("opcoes-modulo");
      if (opcoes) {
        Array.from(opcoes.querySelectorAll(".painel")).forEach((panel) => {
          const isCurrent = panel === targetMod.panel;
          panel.classList.toggle("sigaa-ux-panel-active", isCurrent);
          panel.hidden = !isCurrent;
          if (isCurrent) {
            panel.style.removeProperty("display");
            panel.style.removeProperty("opacity");
            panel.style.removeProperty("visibility");
            panel.style.removeProperty("position");
            panel.style.removeProperty("left");
            panel.style.removeProperty("top");
            panel.style.removeProperty("width");
            panel.style.removeProperty("height");
            panel.style.removeProperty("transform");
          }
        });
      }

      modules.forEach((m) => {
        if (m.el) {
          m.el.classList.toggle("item-over", m.id === key);
        }
      });

      const noticiasEl = document.getElementById("noticias");
      if (noticiasEl) {
        noticiasEl.hidden = key !== "principal";
      }

      syncActiveIndicators(key);

      if (shouldScroll && corpo && typeof corpo.scrollIntoView === "function") {
        corpo.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function openCatalogItem(item) {
      if (!Catalog) return;
      Catalog.openItem(item, (moduleId) => {
        activateTabKey(moduleId, true);
      });
    }

    // ── 1. Shell Institucional Desktop (3 faixas) ────────────────────────────
    if (header) {
      Array.from(header.children).forEach((child) => {
        child.classList.add("sigaa-ux-sigrh-pub-legacy-hidden");
      });
    }

    const shellHeader = document.createElement("div");
    shellHeader.className = "sigaa-ux-sigrh-pub-shell-header";

    // Faixa 1: Topbar Verde UFOPA
    const topbar = document.createElement("div");
    topbar.className = "sigaa-ux-sigrh-pub-topbar";
    topbar.setAttribute("role", "banner");
    topbar.setAttribute("aria-label", "UFOPA — SIGRH Portal Público");

    const brand = document.createElement("a");
    brand.className = "sigaa-ux-sigrh-pub-brand";
    brand.href = HOME_URL;
    brand.setAttribute("aria-label", "Ir para a página inicial do Portal Público do SIGRH");

    const brandCopy = document.createElement("div");
    brandCopy.className = "sigaa-ux-sigrh-pub-brand-copy";
    const brandTitle = document.createElement("span");
    brandTitle.className = "sigaa-ux-sigrh-pub-brand-title";
    brandTitle.textContent = "UFOPA - SIGRH";
    const brandSub = document.createElement("span");
    brandSub.className = "sigaa-ux-sigrh-pub-brand-subtitle";
    brandSub.textContent = "Sistema Integrado de Gestão de Recursos Humanos";
    brandCopy.append(brandTitle, brandSub);
    brand.append(makeIcon("brand", "sigaa-ux-sigrh-pub-brand-mark"), brandCopy);

    // Busca global no topo
    const searchWrap = document.createElement("div");
    searchWrap.className = "sigaa-ux-sigrh-pub-search";
    const searchField = document.createElement("div");
    searchField.className = "sigaa-ux-sigrh-pub-search-field";

    const searchIcon = makeIcon("research", "sigaa-ux-sigrh-pub-search-icon");
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.id = "sigaa-ux-sigrh-pub-search";
    searchInput.className = "sigaa-ux-sigrh-pub-search-input";
    searchInput.placeholder = "Buscar no portal público (ex: servidores, concursos, férias, relatórios)...";
    searchInput.setAttribute("aria-label", "Buscar opção no portal público do SIGRH");
    searchInput.setAttribute("autocomplete", "off");
    searchInput.setAttribute("aria-autocomplete", "list");
    searchInput.setAttribute("aria-expanded", "false");
    searchInput.setAttribute("aria-controls", "sigaa-ux-sigrh-pub-search-listbox");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-sigrh-pub-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca do portal público");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close", ""));

    const resultsBox = document.createElement("div");
    resultsBox.className = "sigaa-ux-sigrh-pub-search-results";
    resultsBox.id = "sigaa-ux-sigrh-pub-search-listbox";
    resultsBox.setAttribute("role", "listbox");
    resultsBox.hidden = true;

    let activeSearchIdx = -1;

    function closeSearchResults() {
      resultsBox.hidden = true;
      searchInput.setAttribute("aria-expanded", "false");
      activeSearchIdx = -1;
    }

    function updateActiveSearch(options) {
      options.forEach((opt, idx) => {
        const selected = idx === activeSearchIdx;
        opt.classList.toggle("is-active", selected);
        opt.setAttribute("aria-selected", String(selected));
        if (selected) opt.scrollIntoView({ block: "nearest" });
      });
    }

    function renderSearchResults() {
      const trimmed = searchInput.value.trim();
      clearBtn.hidden = !trimmed;
      if (!trimmed || !Catalog) {
        resultsBox.replaceChildren();
        closeSearchResults();
        return;
      }

      const matches = Catalog.search(trimmed);
      resultsBox.replaceChildren();
      activeSearchIdx = -1;

      const countEl = document.createElement("div");
      countEl.className = "sigaa-ux-sigrh-pub-search-count";
      countEl.textContent = matches.length
        ? `${matches.length} ${matches.length === 1 ? "opção encontrada" : "opções encontradas"}`
        : `Nenhuma opção encontrada para "${trimmed}"`;
      resultsBox.appendChild(countEl);

      matches.slice(0, 40).forEach((entry, idx) => {
        const opt = document.createElement("button");
        opt.type = "button";
        opt.className = "sigaa-ux-sigrh-pub-search-item";
        opt.setAttribute("role", "option");
        opt.setAttribute("aria-selected", "false");
        opt.id = `sigaa-ux-sigrh-opt-${idx}`;

        const copy = document.createElement("span");
        copy.className = "sigaa-ux-sigrh-pub-search-item-text";

        const title = document.createElement("span");
        title.className = "sigaa-ux-sigrh-pub-search-item-title";
        title.appendChild(Catalog.highlightMatch(entry.label, trimmed));

        const pathEl = document.createElement("span");
        pathEl.className = "sigaa-ux-sigrh-pub-search-item-path";
        pathEl.appendChild(Catalog.highlightMatch(entry.path, trimmed));

        copy.append(title, pathEl);
        opt.append(
          makeIcon(entry.icon || "file", "sigaa-ux-sigrh-pub-search-item-icon"),
          copy
        );

        opt.addEventListener("click", () => {
          closeSearchResults();
          searchInput.value = "";
          clearBtn.hidden = true;
          openCatalogItem(entry.item);
        });

        resultsBox.appendChild(opt);
      });

      resultsBox.hidden = false;
      searchInput.setAttribute("aria-expanded", "true");
    }

    searchInput.addEventListener("input", renderSearchResults);
    searchInput.addEventListener("focus", () => {
      if (searchInput.value.trim()) renderSearchResults();
    });
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      renderSearchResults();
      searchInput.focus();
    });
    searchInput.addEventListener("keydown", (event) => {
      const options = Array.from(resultsBox.querySelectorAll(".sigaa-ux-sigrh-pub-search-item"));
      if (event.key === "Escape") {
        closeSearchResults();
        searchInput.blur();
        return;
      }
      if (!options.length || resultsBox.hidden) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        activeSearchIdx = (activeSearchIdx + 1) % options.length;
        updateActiveSearch(options);
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        activeSearchIdx = activeSearchIdx <= 0 ? options.length - 1 : activeSearchIdx - 1;
        updateActiveSearch(options);
      } else if (event.key === "Enter" && activeSearchIdx >= 0 && options[activeSearchIdx]) {
        event.preventDefault();
        options[activeSearchIdx].click();
      }
    });
    document.addEventListener("click", (event) => {
      if (!searchWrap.contains(event.target)) closeSearchResults();
    });

    searchField.append(searchIcon, searchInput, clearBtn);
    searchWrap.append(searchField, resultsBox);

    // Ferramentas à direita (A-/A+, Tema, Login)
    const tools = document.createElement("div");
    tools.className = "sigaa-ux-sigrh-pub-tools";
    tools.setAttribute("aria-label", "Acessibilidade e acesso");

    if (Preferences && typeof Preferences.buildDrawerBar === "function") {
      const prefs = Preferences.buildDrawerBar();
      if (prefs) {
        prefs.classList.add("sigaa-ux-sigrh-pub-prefs-inline");
        tools.appendChild(prefs);
      }
    }

    const loginBtn = document.createElement("a");
    loginBtn.className = "sigaa-ux-exit-link sigaa-ux-sigrh-pub-login-btn";
    loginBtn.href = info.loginHref;
    loginBtn.setAttribute("aria-label", "Acessar o SIGRH com login");
    loginBtn.append(
      document.createTextNode("Login"),
      makeIcon("chevronRight", "sigaa-ux-sigrh-pub-tool-icon")
    );
    tools.appendChild(loginBtn);

    topbar.append(brand, searchWrap, tools);

    // Faixa 2: Subbarra institucional + atalhos rápidos
    const subbar = document.createElement("div");
    subbar.className = "sigaa-ux-sigrh-pub-subbar";

    const identity = document.createElement("div");
    identity.className = "sigaa-ux-sigrh-pub-identity";
    const instEl = document.createElement("span");
    instEl.className = "sigaa-ux-sigrh-pub-institution";
    instEl.textContent = info.institution;
    identity.appendChild(instEl);
    if (info.date) {
      const dateBadge = document.createElement("span");
      dateBadge.className = "sigaa-ux-sigrh-pub-date-badge";
      dateBadge.textContent = info.date;
      identity.appendChild(dateBadge);
    }

    const quickNav = document.createElement("nav");
    quickNav.className = "sigaa-ux-sigrh-pub-quicklinks";
    quickNav.setAttribute("aria-label", "Atalhos do portal público do SIGRH");

    QUICK_TABS.forEach((entry) => {
      const link = document.createElement("a");
      link.className = "sigaa-ux-sigrh-pub-quicklink";
      link.href = `${HOME_URL}?aba=p-${entry.key}`;
      link.append(
        makeIcon(entry.icon, "sigaa-ux-sigrh-pub-quicklink-icon"),
        document.createTextNode(entry.label)
      );
      if (isHomePage) {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          activateTabKey(entry.key, false);
        });
      }
      quickNav.appendChild(link);
    });

    subbar.append(identity, quickNav);

    // Faixa 3: Barra Horizontal de Módulos com Dropdowns Acessíveis
    const moduleNav = document.createElement("nav");
    moduleNav.className = "sigaa-ux-sigrh-pub-nav";
    moduleNav.setAttribute("role", "navigation");
    moduleNav.setAttribute("aria-label", "Módulos do portal público do SIGRH");

    const navList = document.createElement("ul");
    navList.className = "sigaa-ux-sigrh-pub-nav-list";
    navList.setAttribute("role", "menubar");

    let sharedCloseTimer = 0;
    function cancelSharedClose() {
      if (sharedCloseTimer) {
        window.clearTimeout(sharedCloseTimer);
        sharedCloseTimer = 0;
      }
    }
    function scheduleSharedClose() {
      cancelSharedClose();
      sharedCloseTimer = window.setTimeout(closeAllDropdowns, 180);
    }

    function closeAllDropdowns() {
      cancelSharedClose();
      navList.querySelectorAll(".sigaa-ux-sigrh-pub-nav-item.is-open").forEach((li) => {
        li.classList.remove("is-open");
        const b = li.querySelector(":scope > .sigaa-ux-sigrh-pub-nav-btn");
        const d = li.querySelector(":scope > .sigaa-ux-sigrh-pub-nav-dropdown");
        if (b) b.setAttribute("aria-expanded", "false");
        if (d) d.hidden = true;
      });
    }

    function openDropdown(li, moveFocus) {
      const b = li && li.querySelector(":scope > .sigaa-ux-sigrh-pub-nav-btn");
      const d = li && li.querySelector(":scope > .sigaa-ux-sigrh-pub-nav-dropdown");
      if (!b || !d) return;
      cancelSharedClose();
      if (li.classList.contains("is-open")) {
        if (moveFocus) {
          const firstSub = d.querySelector(".sigaa-ux-sigrh-pub-dropdown-item");
          if (firstSub) focusWithoutScroll(firstSub);
        }
        return;
      }
      closeAllDropdowns();
      li.classList.add("is-open");
      b.setAttribute("aria-expanded", "true");
      d.hidden = false;
      d.classList.remove("is-align-right");
      const rect = d.getBoundingClientRect();
      if (rect.right > window.innerWidth - 12) {
        d.classList.add("is-align-right");
      }
      if (moveFocus) {
        const firstSub = d.querySelector(".sigaa-ux-sigrh-pub-dropdown-item");
        if (firstSub) focusWithoutScroll(firstSub);
      }
    }

    modules.forEach((mod) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-sigrh-pub-nav-item";
      li.setAttribute("role", "none");

      const dropId = `sigaa-ux-sigrh-drop-${mod.id}`;
      const dropdownItems = (mod.items || []).filter((it) => !it.hiddenInDropdown);
      const hasDropdown = dropdownItems.length > 0;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-menu-control sigaa-ux-sigrh-pub-nav-btn";
      btn.setAttribute("role", "menuitem");
      if (hasDropdown) {
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", dropId);
      }

      const labelSpan = document.createElement("span");
      labelSpan.className = "sigaa-ux-sigrh-pub-nav-label";
      labelSpan.textContent = mod.shortLabel || mod.label;
      if (mod.shortLabel && mod.shortLabel !== mod.label) {
        btn.setAttribute("title", mod.label);
        btn.setAttribute("aria-label", mod.label);
      }
      btn.append(makeIcon(mod.icon || "folder", "sigaa-ux-sigrh-pub-nav-icon"), labelSpan);

      if (hasDropdown) {
        const dropdown = document.createElement("ul");
        dropdown.id = dropId;
        dropdown.className = "sigaa-ux-sigrh-pub-nav-dropdown";
        dropdown.setAttribute("role", "menu");
        dropdown.hidden = true;

        let lastGroup = "";
        dropdownItems.forEach((entry) => {
          if (entry.group && entry.group !== lastGroup) {
            lastGroup = entry.group;
            const groupLi = document.createElement("li");
            groupLi.className = "sigaa-ux-sigrh-pub-dropdown-group";
            groupLi.setAttribute("role", "presentation");
            groupLi.textContent = entry.group;
            dropdown.appendChild(groupLi);
          }

          const subLi = document.createElement("li");
          subLi.className = "sigaa-ux-sigrh-pub-dropdown-li";
          subLi.setAttribute("role", "none");

          const subBtn = document.createElement("button");
          subBtn.type = "button";
          subBtn.className = "sigaa-ux-menu-control sigaa-ux-sigrh-pub-dropdown-item";
          subBtn.setAttribute("role", "menuitem");

          const eLabel = document.createElement("span");
          eLabel.className = "sigaa-ux-sigrh-pub-dropdown-label";
          eLabel.textContent = entry.label;

          subBtn.append(
            makeIcon(entry.icon || "file", "sigaa-ux-sigrh-pub-dropdown-icon"),
            eLabel
          );
          subBtn.addEventListener("click", () => {
            closeAllDropdowns();
            openCatalogItem(entry);
          });

          subLi.appendChild(subBtn);
          dropdown.appendChild(subLi);
        });

        li.addEventListener("mouseenter", () => {
          cancelSharedClose();
          openDropdown(li, false);
        });
        li.addEventListener("mouseleave", scheduleSharedClose);
        dropdown.addEventListener("mouseenter", cancelSharedClose);
        dropdown.addEventListener("mouseleave", scheduleSharedClose);

        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          cancelSharedClose();
          if (isHomePage) {
            closeAllDropdowns();
            activateTabKey(mod.id, false);
          } else if (li.classList.contains("is-open")) {
            closeAllDropdowns();
          } else {
            openDropdown(li, false);
          }
        });

        btn.addEventListener("keydown", (event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            openDropdown(li, true);
          } else if (event.key === "Escape") {
            closeAllDropdowns();
          }
        });

        dropdown.addEventListener("keydown", (event) => {
          const items = Array.from(dropdown.querySelectorAll(".sigaa-ux-sigrh-pub-dropdown-item"));
          const idx = items.indexOf(document.activeElement);
          if (event.key === "ArrowDown") {
            event.preventDefault();
            if (items.length) focusWithoutScroll(items[(idx + 1) % items.length]);
          } else if (event.key === "ArrowUp") {
            event.preventDefault();
            if (items.length) focusWithoutScroll(items[(idx - 1 + items.length) % items.length]);
          } else if (event.key === "Escape") {
            event.preventDefault();
            closeAllDropdowns();
            focusWithoutScroll(btn);
          }
        });

        li.append(btn, dropdown);
      } else {
        btn.addEventListener("click", () => {
          closeAllDropdowns();
          activateTabKey(mod.id, false);
        });
        li.appendChild(btn);
      }

      navItemRefs.push({ mod, li });
      navList.appendChild(li);
    });

    document.addEventListener("click", (event) => {
      if (!moduleNav.contains(event.target)) closeAllDropdowns();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeAllDropdowns();
    });

    moduleNav.appendChild(navList);
    shellHeader.append(topbar, subbar, moduleNav);

    if (header) {
      header.appendChild(shellHeader);
    } else {
      container.prepend(shellHeader);
    }

    // ── 2. Header Mobile + Drawer Lateral ────────────────────────────────────
    let drawerOpen = false;
    let lastFocused = null;
    let prevBodyOverflow = "";

    const mobileHeader = document.createElement("header");
    mobileHeader.className = "sigaa-ux-sigrh-pub-mobile-header";
    mobileHeader.setAttribute("role", "banner");

    const mobileBrand = document.createElement("a");
    mobileBrand.className = "sigaa-ux-sigrh-pub-mobile-brand";
    mobileBrand.href = HOME_URL;
    mobileBrand.setAttribute("aria-label", "Ir para a página inicial do Portal Público do SIGRH");

    const mobileTitle = document.createElement("span");
    mobileTitle.className = "sigaa-ux-sigrh-pub-mobile-title";
    mobileTitle.textContent = "UFOPA · SIGRH";
    mobileBrand.append(makeIcon("brand", "sigaa-ux-sigrh-pub-mobile-logo"), mobileTitle);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "sigaa-ux-sigrh-pub-mobile-toggle";
    toggleBtn.setAttribute("aria-label", "Abrir menu do portal público do SIGRH");
    toggleBtn.setAttribute("aria-haspopup", "dialog");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-controls", DRAWER_ID);
    toggleBtn.appendChild(makeSvg("menu", ""));
    mobileHeader.append(mobileBrand, toggleBtn);

    const overlay = document.createElement("div");
    overlay.className = "sigaa-ux-drawer-overlay sigaa-ux-sigrh-pub-drawer-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const drawer = document.createElement("aside");
    drawer.id = DRAWER_ID;
    drawer.className = "sigaa-ux-nav-drawer sigaa-ux-sigrh-pub-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("aria-label", "Menu de navegação do portal público do SIGRH");
    drawer.setAttribute("tabindex", "-1");

    const drawerHeader = document.createElement("div");
    drawerHeader.className = "sigaa-ux-drawer-header";
    const drawerTitle = document.createElement("h2");
    drawerTitle.className = "sigaa-ux-drawer-title";
    drawerTitle.textContent = "Portal Público";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sigaa-ux-drawer-close";
    closeBtn.setAttribute("aria-label", "Fechar menu");
    closeBtn.appendChild(makeSvg("close", "sigaa-ux-drawer-close-svg"));
    drawerHeader.append(drawerTitle, closeBtn);

    const a11yBar =
      Preferences && typeof Preferences.buildDrawerBar === "function"
        ? Preferences.buildDrawerBar()
        : null;

    const drawerSearchWrap = document.createElement("div");
    drawerSearchWrap.className = "sigaa-ux-drawer-search";
    const drawerSearchIcon = document.createElement("span");
    drawerSearchIcon.className = "sigaa-ux-drawer-search-icon";
    drawerSearchIcon.setAttribute("aria-hidden", "true");
    drawerSearchIcon.appendChild(makeIcon("research", "sigaa-ux-drawer-search-svg"));

    const drawerSearchInput = document.createElement("input");
    drawerSearchInput.type = "search";
    drawerSearchInput.className = "sigaa-ux-drawer-search-input";
    drawerSearchInput.placeholder = "Buscar módulo ou opção...";
    drawerSearchInput.setAttribute("aria-label", "Buscar no menu do portal público do SIGRH");
    drawerSearchInput.setAttribute("autocomplete", "off");

    const drawerSearchClear = document.createElement("button");
    drawerSearchClear.type = "button";
    drawerSearchClear.className = "sigaa-ux-drawer-search-clear";
    drawerSearchClear.setAttribute("aria-label", "Limpar busca");
    drawerSearchClear.hidden = true;
    drawerSearchClear.appendChild(makeSvg("close", "sigaa-ux-drawer-search-clear-svg"));

    drawerSearchWrap.append(drawerSearchIcon, drawerSearchInput, drawerSearchClear);

    const drawerNav = document.createElement("nav");
    drawerNav.className = "sigaa-ux-drawer-nav";
    drawerNav.setAttribute("aria-label", "Módulos públicos do SIGRH");
    drawerNav.setAttribute("role", "list");

    function closeDrawer() {
      if (!drawerOpen) return;
      drawerOpen = false;
      drawer.classList.remove("sigaa-ux-nav-drawer--open", "is-open");
      drawer.setAttribute("aria-hidden", "true");
      overlay.classList.remove("sigaa-ux-drawer-overlay--visible", "is-visible");
      overlay.setAttribute("aria-hidden", "true");
      toggleBtn.setAttribute("aria-expanded", "false");
      toggleBtn.setAttribute("aria-label", "Abrir menu do portal público do SIGRH");
      toggleBtn.replaceChildren(makeSvg("menu", ""));
      document.body.style.overflow = prevBodyOverflow;

      if (drawerSearchInput.value) {
        drawerSearchInput.value = "";
        filterDrawer();
      }
      if (lastFocused && typeof lastFocused.focus === "function") {
        window.requestAnimationFrame(() => focusWithoutScroll(lastFocused));
      }
    }

    function openDrawer() {
      if (drawerOpen || !isMobile()) return;
      lastFocused = document.activeElement;
      prevBodyOverflow = document.body.style.overflow;
      drawerOpen = true;
      document.body.style.overflow = "hidden";
      drawer.classList.add("sigaa-ux-nav-drawer--open", "is-open");
      drawer.setAttribute("aria-hidden", "false");
      overlay.classList.add("sigaa-ux-drawer-overlay--visible", "is-visible");
      overlay.setAttribute("aria-hidden", "false");
      toggleBtn.setAttribute("aria-expanded", "true");
      toggleBtn.setAttribute("aria-label", "Fechar menu do portal público do SIGRH");
      toggleBtn.replaceChildren(makeSvg("close", ""));
      window.requestAnimationFrame(() => focusWithoutScroll(drawerSearchInput));
    }

    let drawerCatSeq = 0;
    const categoryWrappers = [];

    modules.forEach((mod) => {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-drawer-category-wrapper";
      wrapper.setAttribute("role", "listitem");
      wrapper.dataset.categoryLabel = normalize(mod.label);

      const catBtn = document.createElement("button");
      catBtn.type = "button";
      catBtn.className = "sigaa-ux-drawer-category";

      const catIcon = document.createElement("span");
      catIcon.className = "sigaa-ux-drawer-cat-icon";
      catIcon.setAttribute("aria-hidden", "true");
      catIcon.appendChild(makeIcon(mod.icon || "folder", "sigaa-ux-drawer-cat-svg"));

      const catLabel = document.createElement("span");
      catLabel.className = "sigaa-ux-drawer-cat-label";
      catLabel.textContent = mod.label;

      const visibleSubItems = (mod.items || []).filter((it) => !it.hiddenInDropdown);
      catBtn.append(catIcon, catLabel);

      const subId = `sigaa-ux-sigrh-drawer-sub-${++drawerCatSeq}`;
      catBtn.setAttribute("aria-expanded", "false");
      catBtn.setAttribute("aria-controls", subId);

      const caret = document.createElement("span");
      caret.className = "sigaa-ux-drawer-cat-caret";
      caret.setAttribute("aria-hidden", "true");
      caret.appendChild(makeIcon("chevron", "sigaa-ux-drawer-caret-svg"));
      catBtn.appendChild(caret);

      const submenu = document.createElement("div");
      submenu.className = "sigaa-ux-drawer-submenu";
      submenu.id = subId;
      submenu.setAttribute("aria-label", `Opções de ${mod.label}`);

      const subItemRefs = [];
      visibleSubItems.forEach((entry) => {
        const subBtn = document.createElement("button");
        subBtn.type = "button";
        subBtn.className = "sigaa-ux-drawer-submenu-item";
        subBtn.dataset.itemLabel = normalize(`${entry.label} ${entry.description || ""} ${entry.group || ""}`);

        const dot = document.createElement("span");
        dot.className = "sigaa-ux-drawer-submenu-dot";
        dot.setAttribute("aria-hidden", "true");

        const labelSpan = document.createElement("span");
        labelSpan.className = "sigaa-ux-drawer-submenu-label";
        labelSpan.textContent = entry.label;

        subBtn.append(dot, labelSpan);
        subBtn.addEventListener("click", () => {
          closeDrawer();
          openCatalogItem(entry);
        });
        submenu.appendChild(subBtn);
        subItemRefs.push(subBtn);
      });

      catBtn.addEventListener("click", () => {
        const wasOpen = catBtn.getAttribute("aria-expanded") === "true";
        categoryWrappers.forEach(({ catBtn: otherBtn, submenu: otherSub }) => {
          if (!otherSub || otherBtn === catBtn) return;
          otherBtn.setAttribute("aria-expanded", "false");
          otherSub.classList.remove("sigaa-ux-drawer-submenu--open");
        });
        catBtn.setAttribute("aria-expanded", String(!wasOpen));
        submenu.classList.toggle("sigaa-ux-drawer-submenu--open", !wasOpen);
      });

      wrapper.append(catBtn, submenu);
      drawerNav.appendChild(wrapper);
      drawerGroupRefs.push({ mod, catBtn });
      categoryWrappers.push({ wrapper, catBtn, submenu, subItems: subItemRefs });
    });

    const emptyMsg = document.createElement("p");
    emptyMsg.className = "sigaa-ux-drawer-empty";
    emptyMsg.textContent = "Nenhum item encontrado para a busca.";
    emptyMsg.hidden = true;
    drawerNav.appendChild(emptyMsg);

    const accountSection = document.createElement("div");
    accountSection.className = "sigaa-ux-drawer-account";

    const accountTitle = document.createElement("div");
    accountTitle.className = "sigaa-ux-drawer-account-title";
    accountTitle.textContent = "Acessos";

    const accountList = document.createElement("div");
    accountList.className = "sigaa-ux-drawer-account-list";

    const makeAccountAction = (label, iconKey, href, primary) => {
      const a = document.createElement("a");
      a.href = href;
      a.className = primary
        ? "sigaa-ux-drawer-account-item is-primary"
        : "sigaa-ux-drawer-account-item";
      a.dataset.accountLabel = normalize(label);

      const iconWrap = document.createElement("span");
      iconWrap.className = "sigaa-ux-drawer-account-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(makeIcon(iconKey, "sigaa-ux-drawer-account-svg"));

      const labelSpan = document.createElement("span");
      labelSpan.className = "sigaa-ux-drawer-account-label";
      labelSpan.textContent = label;

      a.append(iconWrap, labelSpan);
      return a;
    };

    const accountItems = [
      makeAccountAction("Página Inicial", "home", HOME_URL, false),
      makeAccountAction("Acessível para deficiência visual", "accessibility", info.accHref, false),
      makeAccountAction("Login no SIGRH", "chevronRight", info.loginHref, true)
    ];
    accountItems.forEach((a) => accountList.appendChild(a));
    accountSection.append(accountTitle, accountList);
    drawerNav.appendChild(accountSection);

    function filterDrawer() {
      const query = normalize(drawerSearchInput.value);
      drawerSearchClear.hidden = !query;
      let visibleCount = 0;

      categoryWrappers.forEach(({ wrapper, catBtn, submenu, subItems }) => {
        if (!query) {
          wrapper.hidden = false;
          subItems.forEach((item) => {
            item.hidden = false;
          });
          catBtn.setAttribute("aria-expanded", "false");
          submenu.classList.remove("sigaa-ux-drawer-submenu--open");
          visibleCount += 1;
          return;
        }

        const catMatch = (wrapper.dataset.categoryLabel || "").includes(query);
        let anySubMatch = false;

        subItems.forEach((item) => {
          const matched = catMatch || (item.dataset.itemLabel || "").includes(query);
          item.hidden = !matched;
          if (matched) anySubMatch = true;
        });

        const showWrapper = catMatch || anySubMatch;
        wrapper.hidden = !showWrapper;
        if (showWrapper) {
          visibleCount += 1;
          catBtn.setAttribute("aria-expanded", "true");
          submenu.classList.add("sigaa-ux-drawer-submenu--open");
        }
      });

      let visibleAccounts = 0;
      accountItems.forEach((item) => {
        const matched = !query || (item.dataset.accountLabel || "").includes(query);
        item.hidden = !matched;
        if (matched) visibleAccounts += 1;
      });
      accountSection.hidden = visibleAccounts === 0;
      emptyMsg.hidden = visibleCount > 0 || visibleAccounts > 0;
    }

    const debouncedDrawerFilter = debounce(filterDrawer, 100);
    drawerSearchInput.addEventListener("input", () => {
      drawerSearchClear.hidden = !drawerSearchInput.value.trim();
      debouncedDrawerFilter();
    });
    drawerSearchClear.addEventListener("click", () => {
      drawerSearchInput.value = "";
      filterDrawer();
      drawerSearchInput.focus();
    });

    if (a11yBar) {
      drawer.append(drawerHeader, a11yBar, drawerSearchWrap, drawerNav);
    } else {
      drawer.append(drawerHeader, drawerSearchWrap, drawerNav);
    }

    toggleBtn.addEventListener("click", () => {
      if (drawerOpen) closeDrawer();
      else openDrawer();
    });
    closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", (event) => {
      if (!drawerOpen) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
      } else if (event.key === "Tab") {
        const focusable = Array.from(
          drawer.querySelectorAll('button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])')
        ).filter((el) => el.getClientRects().length > 0);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    window.addEventListener(
      "resize",
      debounce(() => {
        if (!isMobile() && drawerOpen) closeDrawer();
      }, 150),
      { passive: true }
    );

    // ── 3. Tabbar Mobile ─────────────────────────────────────────────────────
    const tabbar = document.createElement("nav");
    tabbar.className = "sigaa-ux-tabbar sigaa-ux-sigrh-pub-tabbar";
    tabbar.setAttribute("aria-label", "Navegação rápida do portal público do SIGRH");

    QUICK_TABS.forEach((entry) => {
      const link = document.createElement("a");
      link.className = "sigaa-ux-tabbar-item";
      link.href = `${HOME_URL}?aba=p-${entry.key}`;
      const iconWrap = makeIcon(entry.icon, "sigaa-ux-tabbar-icon");
      const label = document.createElement("span");
      label.className = "sigaa-ux-tabbar-label";
      label.textContent = entry.label;
      link.append(iconWrap, label);

      if (isHomePage) {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          activateTabKey(entry.key, true);
        });
      }

      tabbarLinks.push({ key: entry.key, el: link });
      tabbar.appendChild(link);
    });

    if (header && header.parentNode) {
      header.parentNode.insertBefore(mobileHeader, header);
    } else {
      document.body.prepend(mobileHeader);
    }
    document.body.append(overlay, drawer, tabbar);

    // ── 4. Inicialização da Home ou Subpágina ────────────────────────────────
    if (isHomePage) {
      if (HomePanels && typeof HomePanels.enhanceAll === "function") {
        HomePanels.enhanceAll(modules);
      }

      const requested = getRequestedTabKey();
      const initialMod =
        (requested && modules.find((m) => m.id === requested)) ||
        modules.find((m) => m.el && m.el.classList.contains("item-over")) ||
        modules[0];

      if (initialMod) {
        activateTabKey(initialMod.id, false);
      }

      const pendingMatch =
        Catalog && typeof Catalog.consumePendingItem === "function"
          ? Catalog.consumePendingItem(modules)
          : null;
      if (pendingMatch && pendingMatch.domLink) {
        window.setTimeout(() => {
          pendingMatch.domLink.click();
        }, 0);
      }

      window.addEventListener("load", () => {
        if (currentTabKey) activateTabKey(currentTabKey, false);
      });
    } else if (corpo) {
      const noticiasEl = document.getElementById("noticias");
      if (noticiasEl) {
        noticiasEl.hidden = true;
      }

      const requested = getRequestedTabKey();
      if (requested) syncActiveIndicators(requested);

      // Breadcrumb "Módulo > Título" nas subpáginas sem prefixo ">"
      const ensureSigrhBreadcrumb = () => {
        const heading = corpo.querySelector(":scope > h2, :scope > form > h2, h2.tituloPagina");
        if (!heading || heading.dataset.sigaaUxBreadcrumbReady === "1") return;
        const rawText = cleanText(heading);
        if (!rawText || /[>›»]/.test(rawText)) {
          heading.dataset.sigaaUxBreadcrumbReady = "1";
          return;
        }
        const activeMod = requested ? modules.find((m) => m.id === requested) : null;
        const modLabel = (activeMod && activeMod.label) || "Portal Público";
        const modHref = activeMod ? `${HOME_URL}?aba=p-${encodeURIComponent(activeMod.id)}` : HOME_URL;

        const prefixLink = document.createElement("a");
        prefixLink.className = "sigaa-ux-sigrh-pub-breadcrumb-prefix";
        prefixLink.href = modHref;
        prefixLink.textContent = modLabel;

        const sep = document.createTextNode(" > ");
        heading.insertBefore(sep, heading.firstChild);
        heading.insertBefore(prefixLink, sep);
        heading.dataset.sigaaUxBreadcrumbReady = "1";
      };

      Promise.resolve().then(ensureSigrhBreadcrumb);
      window.setTimeout(ensureSigrhBreadcrumb, 0);

      // Ícones SVG em ações de tabela nas subpáginas públicas
      corpo.querySelectorAll("table.listagem tbody td a img").forEach((img) => {
        const link = img.closest("a");
        if (!link || link.dataset.sigaaUxIconDone === "1") return;
        link.dataset.sigaaUxIconDone = "1";
        const label = img.title || img.alt || "Abrir";
        if (!link.getAttribute("aria-label")) link.setAttribute("aria-label", label);
        if (!link.getAttribute("title")) link.setAttribute("title", label);
        link.classList.add("sigaa-ux-sigrh-pub-table-action");
        img.replaceWith(makeIcon(mapLegacyIconKey(img.getAttribute("src"), label), ""));
      });

      // Wrapper de scroll e data-label para listagens em subpáginas
      corpo.querySelectorAll("table.listagem").forEach((tbl) => {
        const headers = Array.from(tbl.querySelectorAll("thead th")).map((th) => cleanText(th));
        if (headers.length) {
          tbl.querySelectorAll("tbody tr").forEach((tr) => {
            Array.from(tr.children).forEach((td, idx) => {
              if (td.tagName === "TD" && headers[idx] && !td.getAttribute("data-label")) {
                td.setAttribute("data-label", headers[idx]);
              }
            });
          });
        }
        if (tbl.parentElement && tbl.parentElement.classList.contains("sigaa-ux-table-scroll")) {
          return;
        }
        const wrap = document.createElement("div");
        wrap.className = "sigaa-ux-table-scroll";
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      });

      // Botão Voltar limpo nas subpáginas (<center> ou <div> com "<< voltar ao menu principal")
      corpo.querySelectorAll('center, div').forEach((containerEl) => {
        if (containerEl.classList.contains("sigaa-ux-sigrh-pub-back-bar")) return;
        const link = containerEl.querySelector(':scope > a[href*="/sigrh/public"], :scope > a[href*="history.go"], :scope > a[href*="history.back"]');
        if (!link || !/voltar/i.test(cleanText(link))) return;
        containerEl.className = "sigaa-ux-sigrh-pub-back-bar";
        containerEl.removeAttribute("style");
        link.classList.add("sigaa-ux-sigrh-pub-back-btn");
        link.removeAttribute("style");
        link.textContent = "";
        link.append(makeIcon("arrowLeft", ""), document.createTextNode("Voltar ao menu principal"));
      });
    }

    // ── 5. Garante rodapé sempre ao final do container ───────────────────────
    const rodape = document.getElementById("rodape");
    if (rodape && container && rodape !== container.lastElementChild) {
      container.appendChild(rodape);
    }
  }

  init();
})();
