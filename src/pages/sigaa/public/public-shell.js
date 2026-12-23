/* SIGAA MAIS — Shell Compartilhado do Portal Público (/sigaa/public/*)
   Cabeçalho desktop idêntico ao Portal do Discente, busca global em memória,
   barra de módulos em subpáginas e drawer mobile.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.PublicShell = (() => {
  "use strict";

  const MOBILE_QUERY = "(max-width: 768px)";
  const DRAWER_ID = "sigaa-ux-public-drawer";
  const HOME_URL = "/sigaa/public/home.jsf";
  const DEFAULT_LOGIN_URL = "/sigaa/";
  const DEFAULT_ACC_URL = "https://sigaa.ufopa.edu.br/sigaa/verTelaLogin.do?acessibilidade=true";

  const QUICK_LINKS = [
    { label: "Início", href: HOME_URL, icon: "home" },
    { label: "Docentes", href: "/sigaa/public/docente/busca_docentes.jsf?aba=p-academico", icon: "users" },
    { label: "Acervo", href: "/sigaa/public/biblioteca/buscaPublicaAcervo.jsf?aba=p-biblioteca", icon: "books" },
    { label: "Turmas", href: "/sigaa/public/turmas/listar.jsf?aba=p-ensino", icon: "list" },
    { label: "Cursos", href: "/sigaa/public/curso/lista.jsf?nivel=G&aba=p-graduacao", icon: "graduation" }
  ];

  function hasNonPublicDedicatedModule() {
    return Array.from(document.body.classList).some(
      (cls) =>
        cls.startsWith("sigaa-ux-") &&
        cls.endsWith("-active") &&
        !cls.startsWith("sigaa-ux-public-")
    );
  }

  function isPublicPath(path) {
    return (
      path.startsWith("/sigaa/public/") ||
      path.startsWith("/sigaa/documentos/") ||
      path.startsWith("/sigaa/link/public/")
    );
  }

  function isHomePath(path) {
    return (
      path === "/sigaa/public/" ||
      path.includes("/sigaa/public/home.jsf") ||
      path.includes("/sigaa/public/index.jsf")
    );
  }

  function inferTabIdFromUrl(pathname, search) {
    const path = String(pathname || "").toLowerCase();
    let nivel = "";
    try {
      const params = new URLSearchParams(search || "");
      nivel = String(params.get("nivel") || "").toUpperCase();
    } catch (_) {
      nivel = "";
    }

    if (path.includes("/biblioteca/")) return "biblioteca";
    if (
      path.includes("/autenticidade/") ||
      path.startsWith("/sigaa/documentos/") ||
      path.includes("/docente/") ||
      path.includes("/academico/") ||
      path.includes("/centro/") ||
      path.includes("/departamento/")
    ) {
      return "academico";
    }
    if (path.includes("/extensao/")) return "extensao";
    if (path.includes("/pesquisa/")) return "pesquisa";
    if (path.includes("/processo_seletivo/")) return "processo";
    if (path.includes("/diploma")) return "graduacao";
    if (path.includes("/programa/")) return "stricto";
    if (path.includes("/turmas/") || path.includes("/cursosabertos")) return "ensino";
    if (path.includes("/curso/") || path.includes("/componentes/")) {
      if (nivel === "G") return "graduacao";
      if (nivel === "S") return "stricto";
      if (nivel === "L") return "lato";
      if (nivel === "T" || nivel === "N") return "tecnico";
      return "ensino";
    }
    return "";
  }

  function getActiveTabId() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const aba = params.get("aba") || "";
      if (aba.startsWith("p-")) return aba.slice(2);
    } catch (_) {
      // ignora erro de URLSearchParams
    }

    const path = window.location.pathname || "";
    if (isHomePath(path)) return "";

    const inferred = inferTabIdFromUrl(path, window.location.search || "");
    if (inferred) return inferred;

    const form = document.querySelector("#corpo form[action], #colDir form[action]");
    if (form) {
      return inferTabIdFromUrl(form.getAttribute("action") || "", "");
    }
    return "";
  }

  function shouldSkip() {
    if (window.self !== window.top) return true;
    if (!document.body) return true;
    if (document.body.dataset.sigaaUxPublicShellReady === "1") return true;
    if (window.location.hostname !== "sigaa.ufopa.edu.br") return true;
    if (!isPublicPath(window.location.pathname || "")) return true;
    if (document.querySelector("#portal-docente")) return true;
    if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return true;
    if (hasNonPublicDedicatedModule()) return true;
    return !document.querySelector("#cabecalho, #container");
  }

  if (shouldSkip()) return {};

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const Preferences = window.SigaaUX && window.SigaaUX.Preferences;
  const Catalog = window.SigaaUX && window.SigaaUX.PublicCatalog;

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

    const rawInstitution = (ufrnEl && ufrnEl.textContent ? ufrnEl.textContent : "")
      .replace(/\s+/g, " ")
      .trim();
    const institution =
      !rawInstitution ||
      /^UFOPA\s*[›>»]/i.test(rawInstitution) ||
      /SIGAA\s*-\s*Sistema\s+Integrado/i.test(rawInstitution)
        ? "Universidade Federal do Oeste do Pará"
        : rawInstitution;

    return {
      institution,
      date: (dateEl && dateEl.textContent ? dateEl.textContent : "")
        .replace(/\s+/g, " ")
        .trim(),
      accHref: (accEl && accEl.getAttribute("href")) || DEFAULT_ACC_URL,
      accTitle: (accEl && accEl.getAttribute("title")) || "Acessível para pessoas com deficiência visual",
      loginHref: (loginEl && loginEl.getAttribute("href")) || DEFAULT_LOGIN_URL
    };
  }

  function buildDesktopSearch() {
    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-public-search";

    const field = document.createElement("div");
    field.className = "sigaa-ux-public-search-field";

    const iconWrap = document.createElement("span");
    iconWrap.className = "sigaa-ux-public-search-icon";
    iconWrap.setAttribute("aria-hidden", "true");
    iconWrap.appendChild(makeSvg("research", "sigaa-ux-public-search-svg"));

    const input = document.createElement("input");
    input.type = "search";
    input.id = "sigaa-ux-public-menu-search";
    input.className = "sigaa-ux-public-search-input";
    input.placeholder = "Buscar no portal público (ex: docentes, acervo, turmas)...";
    input.setAttribute("aria-label", "Buscar opção no portal público");
    input.setAttribute("autocomplete", "off");
    input.setAttribute("aria-autocomplete", "list");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", "sigaa-ux-public-search-listbox");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-desktop-search-clear sigaa-ux-public-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca do portal público");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close", "sigaa-ux-public-search-clear-svg"));

    field.append(iconWrap, input, clearBtn);

    const resultsBox = document.createElement("div");
    resultsBox.className = "sigaa-ux-public-search-results";
    resultsBox.id = "sigaa-ux-public-search-listbox";
    resultsBox.setAttribute("role", "listbox");
    resultsBox.hidden = true;

    wrap.append(field, resultsBox);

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
      if (!trimmed || !Catalog) {
        resultsBox.replaceChildren();
        closeResults();
        return;
      }

      const matches = Catalog.search(trimmed);
      resultsBox.replaceChildren();
      activeIndex = -1;

      const countEl = document.createElement("div");
      countEl.className = "sigaa-ux-public-search-count";
      countEl.textContent = matches.length
        ? `${matches.length} ${matches.length === 1 ? "opção encontrada" : "opções encontradas"}`
        : `Nenhuma opção encontrada para "${trimmed}"`;
      resultsBox.appendChild(countEl);

      matches.slice(0, 40).forEach((entry, idx) => {
        const opt = document.createElement("button");
        opt.type = "button";
        opt.className = "sigaa-ux-public-search-item";
        opt.setAttribute("role", "option");
        opt.setAttribute("aria-selected", "false");
        opt.id = `sigaa-ux-public-opt-${idx}`;

        const itemIcon = makeIcon(entry.icon || "file", "sigaa-ux-public-search-item-icon");
        const copy = document.createElement("span");
        copy.className = "sigaa-ux-public-search-item-text";

        const title = document.createElement("span");
        title.className = "sigaa-ux-public-search-item-title";
        title.appendChild(Catalog.highlightMatch(entry.label, trimmed));

        const pathEl = document.createElement("span");
        pathEl.className = "sigaa-ux-public-search-item-path";
        pathEl.appendChild(Catalog.highlightMatch(entry.path, trimmed));

        copy.append(title, pathEl);
        opt.append(itemIcon, copy);

        opt.addEventListener("click", () => {
          closeResults();
          Catalog.openItem(entry.item);
        });

        resultsBox.appendChild(opt);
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
      const options = Array.from(resultsBox.querySelectorAll(".sigaa-ux-public-search-item"));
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
      if (!wrap.contains(event.target)) closeResults();
    });

    return wrap;
  }

  function buildTopbar(info) {
    const bar = document.createElement("div");
    bar.className = "sigaa-ux-public-topbar";
    bar.setAttribute("role", "banner");
    bar.setAttribute("aria-label", "UFOPA — SIGAA Portal Público");

    const brand = document.createElement("a");
    brand.className = "sigaa-ux-public-brand";
    brand.href = HOME_URL;
    brand.setAttribute("aria-label", "Ir para a página inicial do Portal Público do SIGAA");

    const mark = makeIcon("brand", "sigaa-ux-brand-mark");
    const copy = document.createElement("div");
    copy.className = "sigaa-ux-brand-copy";

    const title = document.createElement("span");
    title.className = "sigaa-ux-public-brand-title";
    title.textContent = "UFOPA - SIGAA";

    const subtitle = document.createElement("span");
    subtitle.className = "sigaa-ux-public-brand-subtitle";
    subtitle.textContent = "Sistema Integrado de Gestão de Atividades Acadêmicas";

    copy.append(title, subtitle);
    brand.append(mark, copy);

    const search = buildDesktopSearch();

    const tools = document.createElement("div");
    tools.className = "sigaa-ux-public-header-tools";
    tools.setAttribute("aria-label", "Acessibilidade e acesso");

    if (Preferences && typeof Preferences.buildDrawerBar === "function") {
      const prefsBar = Preferences.buildDrawerBar();
      prefsBar.classList.add("sigaa-ux-public-prefs-inline");
      tools.appendChild(prefsBar);
    }

    const loginLink = document.createElement("a");
    loginLink.className = "sigaa-ux-exit-link sigaa-ux-public-login-btn";
    loginLink.href = info.loginHref;
    loginLink.setAttribute("aria-label", "Acessar o SIGAA com login");
    loginLink.append(
      document.createTextNode("Login"),
      makeIcon("chevronRight", "sigaa-ux-public-tool-icon")
    );

    tools.append(loginLink);
    bar.append(brand, search, tools);
    return bar;
  }

  function isQuickLinkCurrent(entry, currentPath) {
    return (
      (entry.href === HOME_URL && isHomePath(currentPath)) ||
      (entry.href !== HOME_URL && Boolean(currentPath) && entry.href.startsWith(currentPath))
    );
  }

  function buildMobileTabbar() {
    const nav = document.createElement("nav");
    nav.className = "sigaa-ux-tabbar sigaa-ux-public-tabbar";
    nav.setAttribute("aria-label", "Navegação rápida do portal público");

    const currentPath = window.location.pathname || "";
    QUICK_LINKS.forEach((entry) => {
      const link = document.createElement("a");
      link.className = "sigaa-ux-tabbar-item";
      link.href = entry.href;
      if (isQuickLinkCurrent(entry, currentPath)) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }

      const iconWrap = makeIcon(entry.icon, "sigaa-ux-tabbar-icon");
      const label = document.createElement("span");
      label.className = "sigaa-ux-tabbar-label";
      label.textContent = entry.label;

      link.append(iconWrap, label);
      nav.appendChild(link);
    });

    return nav;
  }

  function buildSubbar(info) {
    const subbar = document.createElement("div");
    subbar.className = "sigaa-ux-public-subbar";

    const identity = document.createElement("div");
    identity.className = "sigaa-ux-public-identity";

    const inst = document.createElement("span");
    inst.className = "sigaa-ux-public-institution";
    inst.textContent = info.institution;
    identity.appendChild(inst);

    if (info.date) {
      const meta = document.createElement("span");
      meta.className = "sigaa-ux-public-date-badge";
      meta.textContent = info.date;
      identity.appendChild(meta);
    }

    const quick = document.createElement("nav");
    quick.className = "sigaa-ux-public-quicklinks";
    quick.setAttribute("aria-label", "Atalhos do portal público");

    QUICK_LINKS.forEach((entry) => {
      const a = document.createElement("a");
      a.className = "sigaa-ux-public-quicklink";
      a.href = entry.href;
      a.append(
        makeIcon(entry.icon, "sigaa-ux-public-quicklink-icon"),
        document.createTextNode(entry.label)
      );
      quick.appendChild(a);
    });

    subbar.append(identity, quick);
    return subbar;
  }

  function focusWithoutScroll(el) {
    if (!el || typeof el.focus !== "function") return;
    try {
      el.focus({ preventScroll: true });
    } catch (_) {
      el.focus();
    }
  }

  function adjustSubmenuEdge(submenu) {
    if (!submenu) return;
    submenu.classList.remove("is-align-right");
    const rect = submenu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) {
      submenu.classList.add("is-align-right");
    }
  }

  function moveFocusOutsideMenu(nav, currentEl, direction) {
    const allInOrder = Array.from(
      document.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => {
      const style = window.getComputedStyle(el);
      if (style.display === "none" || style.visibility === "hidden") return false;
      return el.getClientRects().length > 0;
    });

    const idx = allInOrder.indexOf(currentEl);
    if (idx === -1) return;
    if (direction === "next") {
      for (let i = idx + 1; i < allInOrder.length; i += 1) {
        if (!nav.contains(allInOrder[i])) {
          focusWithoutScroll(allInOrder[i]);
          return;
        }
      }
    } else {
      for (let i = idx - 1; i >= 0; i -= 1) {
        if (!nav.contains(allInOrder[i])) {
          focusWithoutScroll(allInOrder[i]);
          return;
        }
      }
    }
  }

  function buildModuleNav() {
    if (!Catalog) return null;
    const nav = document.createElement("nav");
    nav.className = "sigaa-ux-public-nav";
    nav.setAttribute("role", "navigation");
    nav.setAttribute("aria-label", "Módulos do portal público");

    const list = document.createElement("ul");
    list.className = "sigaa-ux-public-nav-list";
    list.setAttribute("role", "menubar");

    const activeId = getActiveTabId();
    let keyboardMode = false;
    let suppressNextMainFocus = null;

    function closeAll() {
      list.querySelectorAll(".sigaa-ux-public-nav-item.is-open").forEach((li) => {
        li.classList.remove("is-open");
        const btn = li.querySelector(":scope > .sigaa-ux-public-nav-btn");
        const drop = li.querySelector(":scope > .sigaa-ux-public-nav-dropdown");
        if (btn) btn.setAttribute("aria-expanded", "false");
        if (drop) drop.hidden = true;
      });
    }

    function openCategory(li, moveFocus) {
      const btn = li && li.querySelector(":scope > .sigaa-ux-public-nav-btn");
      const drop = li && li.querySelector(":scope > .sigaa-ux-public-nav-dropdown");
      if (!btn || !drop) return;
      closeAll();
      li.classList.add("is-open");
      btn.setAttribute("aria-expanded", "true");
      drop.hidden = false;
      adjustSubmenuEdge(drop);
      if (moveFocus) {
        const firstSubBtn = drop.querySelector(".sigaa-ux-public-dropdown-item");
        if (firstSubBtn) focusWithoutScroll(firstSubBtn);
      }
    }

    Catalog.getModules().forEach((mod) => {
      const item = document.createElement("li");
      item.className = "sigaa-ux-public-nav-item";
      item.setAttribute("role", "none");
      if (activeId && activeId === mod.id) item.classList.add("is-current");

      const menuId = `sigaa-ux-public-drop-${mod.id}`;
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "sigaa-ux-menu-control sigaa-ux-public-nav-btn";
      trigger.setAttribute("role", "menuitem");
      trigger.setAttribute("aria-haspopup", "true");
      trigger.setAttribute("aria-expanded", "false");
      trigger.setAttribute("aria-controls", menuId);

      const iconWrap = makeIcon(mod.icon || "folder", "sigaa-ux-public-nav-icon");
      const label = document.createElement("span");
      label.className = "sigaa-ux-public-nav-label";
      label.textContent = mod.label;
      trigger.append(iconWrap, label);

      const dropdown = document.createElement("ul");
      dropdown.className = "sigaa-ux-public-nav-dropdown";
      dropdown.id = menuId;
      dropdown.setAttribute("role", "menu");
      dropdown.hidden = true;

      mod.items.forEach((entry) => {
        const subLi = document.createElement("li");
        subLi.className = "sigaa-ux-public-dropdown-li";
        subLi.setAttribute("role", "none");

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sigaa-ux-menu-control sigaa-ux-public-dropdown-item";
        btn.setAttribute("role", "menuitem");

        const eIcon = makeIcon(entry.icon || "file", "sigaa-ux-public-dropdown-icon");
        const eLabel = document.createElement("span");
        eLabel.className = "sigaa-ux-public-dropdown-label";
        eLabel.textContent = entry.label;

        btn.append(eIcon, eLabel);
        btn.addEventListener("click", () => {
          closeAll();
          Catalog.openItem(entry);
        });

        subLi.appendChild(btn);
        dropdown.appendChild(subLi);
      });

      let closeTimer = null;
      const openHover = () => {
        window.clearTimeout(closeTimer);
        suppressNextMainFocus = null;
        openCategory(item, false);
      };
      const scheduleClose = () => {
        closeTimer = window.setTimeout(() => {
          if (keyboardMode) return;
          item.classList.remove("is-open");
          trigger.setAttribute("aria-expanded", "false");
          dropdown.hidden = true;
        }, 140);
      };

      item.addEventListener("mouseenter", openHover);
      item.addEventListener("mouseleave", scheduleClose);

      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        if (item.classList.contains("is-open")) {
          closeAll();
        } else {
          openHover();
        }
      });

      item.append(trigger, dropdown);
      list.appendChild(item);
    });

    const releaseKeyboardForPointer = () => {
      keyboardMode = false;
      suppressNextMainFocus = null;
    };
    document.addEventListener("pointerdown", releaseKeyboardForPointer, true);
    document.addEventListener("pointermove", releaseKeyboardForPointer, { capture: true, passive: true });
    window.addEventListener("blur", () => {
      if (keyboardMode) closeAll();
    });

    document.addEventListener("focusin", (event) => {
      if (!keyboardMode) return;
      const btn =
        event.target && event.target.closest
          ? event.target.closest(".sigaa-ux-public-nav .sigaa-ux-menu-control")
          : null;
      if (!btn) {
        closeAll();
        return;
      }

      if (btn.classList.contains("sigaa-ux-public-nav-btn")) {
        const li = btn.closest(".sigaa-ux-public-nav-item");
        if (suppressNextMainFocus === btn) {
          suppressNextMainFocus = null;
          return;
        }
        if (li) openCategory(li, false);
        return;
      }

      const rootItem = btn.closest(".sigaa-ux-public-nav-item");
      if (rootItem && !rootItem.classList.contains("is-open")) {
        openCategory(rootItem, false);
      }
    }, true);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Tab") keyboardMode = true;
      const btn =
        event.target && event.target.closest
          ? event.target.closest(".sigaa-ux-public-nav .sigaa-ux-menu-control")
          : null;
      if (!btn) return;

      keyboardMode = true;
      const isMain = btn.classList.contains("sigaa-ux-public-nav-btn");
      const mainButtons = Array.from(
        list.querySelectorAll(":scope > .sigaa-ux-public-nav-item > .sigaa-ux-public-nav-btn")
      );

      if (isMain) {
        const li = btn.closest(".sigaa-ux-public-nav-item");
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

        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          openCategory(li, true);
          return;
        }

        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          openCategory(li, true);
          return;
        }

        if (event.key === "ArrowUp") {
          event.preventDefault();
          openCategory(li, false);
          return;
        }

        if (event.key === "ArrowLeft") {
          event.preventDefault();
          if (index > 0) focusWithoutScroll(mainButtons[index - 1]);
          return;
        }

        if (event.key === "Escape") {
          event.preventDefault();
          closeAll();
          btn.blur();
        }
        return;
      }

      const currentUl = btn.closest("ul.sigaa-ux-public-nav-dropdown");
      const siblings = currentUl
        ? Array.from(currentUl.querySelectorAll(".sigaa-ux-public-dropdown-item"))
        : [];
      const index = siblings.indexOf(btn);

      if (event.key === "Tab") {
        event.preventDefault();
        if (!event.shiftKey) {
          if (index >= 0 && index < siblings.length - 1) {
            focusWithoutScroll(siblings[index + 1]);
            return;
          }
          const rootItem = btn.closest(".sigaa-ux-public-nav-item");
          const rootBtn = rootItem && rootItem.querySelector(":scope > .sigaa-ux-public-nav-btn");
          const rootIndex = rootBtn ? mainButtons.indexOf(rootBtn) : -1;
          if (rootIndex >= 0 && rootIndex < mainButtons.length - 1) {
            focusWithoutScroll(mainButtons[rootIndex + 1]);
          } else {
            closeAll();
            moveFocusOutsideMenu(nav, btn, "next");
          }
          return;
        }

        if (index > 0) {
          focusWithoutScroll(siblings[index - 1]);
          return;
        }
        const parentLi = btn.closest(".sigaa-ux-public-nav-item");
        const parentBtn = parentLi && parentLi.querySelector(":scope > .sigaa-ux-public-nav-btn");
        if (parentBtn) focusWithoutScroll(parentBtn);
        return;
      }

      if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
        event.preventDefault();
        btn.click();
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (!siblings.length) return;
        const offset = event.key === "ArrowDown" ? 1 : -1;
        const nextIndex = (Math.max(index, 0) + offset + siblings.length) % siblings.length;
        focusWithoutScroll(siblings[nextIndex]);
        return;
      }

      if (event.key === "ArrowLeft" || event.key === "Escape") {
        event.preventDefault();
        const parentLi = btn.closest(".sigaa-ux-public-nav-item");
        const parentBtn = parentLi && parentLi.querySelector(":scope > .sigaa-ux-public-nav-btn");
        if (parentLi && parentBtn) {
          parentLi.classList.remove("is-open");
          parentBtn.setAttribute("aria-expanded", "false");
          if (currentUl) currentUl.hidden = true;
          suppressNextMainFocus = parentBtn;
          focusWithoutScroll(parentBtn);
        } else {
          closeAll();
          btn.blur();
        }
        return;
      }

      if (event.key === "Home" || event.key === "End") {
        if (siblings.length) {
          event.preventDefault();
          focusWithoutScroll(event.key === "Home" ? siblings[0] : siblings[siblings.length - 1]);
        }
      }
    }, true);

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) closeAll();
    });

    nav.appendChild(list);
    return nav;
  }

  function buildMobileUI(info) {
    let drawerOpen = false;
    let lastFocused = null;
    let prevOverflow = "";

    const mobileHeader = document.createElement("header");
    mobileHeader.className = "sigaa-ux-public-mobile-header";
    mobileHeader.setAttribute("role", "banner");

    const brand = document.createElement("a");
    brand.className = "sigaa-ux-public-mobile-brand";
    brand.href = HOME_URL;
    brand.setAttribute("aria-label", "Ir para a página inicial do Portal Público");
    brand.append(
      makeIcon("brand", "sigaa-ux-public-mobile-logo"),
      Object.assign(document.createElement("span"), {
        className: "sigaa-ux-public-mobile-title",
        textContent: "UFOPA · SIGAA"
      })
    );

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "sigaa-ux-public-mobile-toggle";
    toggle.setAttribute("aria-label", "Abrir menu do portal público");
    toggle.setAttribute("aria-haspopup", "dialog");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", DRAWER_ID);
    toggle.appendChild(makeSvg("menu", "sigaa-ux-public-mobile-toggle-svg"));

    mobileHeader.append(brand, toggle);

    const overlay = document.createElement("div");
    overlay.className = "sigaa-ux-public-drawer-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const drawer = document.createElement("aside");
    drawer.className = "sigaa-ux-public-drawer";
    drawer.id = DRAWER_ID;
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("aria-label", "Menu do Portal Público do SIGAA");
    drawer.setAttribute("tabindex", "-1");

    const drawerHeader = document.createElement("div");
    drawerHeader.className = "sigaa-ux-public-drawer-header";

    const drawerTitle = document.createElement("h2");
    drawerTitle.className = "sigaa-ux-public-drawer-title";
    drawerTitle.textContent = "Portal Público";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sigaa-ux-public-drawer-close";
    closeBtn.setAttribute("aria-label", "Fechar menu");
    closeBtn.appendChild(makeSvg("close", "sigaa-ux-public-drawer-close-svg"));
    drawerHeader.append(drawerTitle, closeBtn);

    const searchWrap = document.createElement("div");
    searchWrap.className = "sigaa-ux-public-drawer-search";

    const searchIcon = document.createElement("span");
    searchIcon.className = "sigaa-ux-public-drawer-search-icon";
    searchIcon.setAttribute("aria-hidden", "true");
    searchIcon.appendChild(makeSvg("research", "sigaa-ux-public-drawer-search-svg"));

    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "sigaa-ux-public-drawer-search-input";
    searchInput.placeholder = "Buscar módulo ou opção...";
    searchInput.setAttribute("aria-label", "Buscar no menu do portal público");
    searchInput.setAttribute("autocomplete", "off");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-public-drawer-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close", "sigaa-ux-public-drawer-search-clear-svg"));

    searchWrap.append(searchIcon, searchInput, clearBtn);

    const nav = document.createElement("nav");
    nav.className = "sigaa-ux-public-drawer-nav";
    nav.setAttribute("aria-label", "Módulos públicos");

    const modules = Catalog ? Catalog.getModules() : [];
    const activeId = getActiveTabId();

    modules.forEach((mod) => {
      const groupWrap = document.createElement("div");
      groupWrap.className = "sigaa-ux-public-drawer-group";
      groupWrap.dataset.modLabel = Catalog.normalize(`${mod.group} ${mod.label}`);

      const subId = `sigaa-ux-public-dsub-${mod.id}`;
      const catBtn = document.createElement("button");
      catBtn.type = "button";
      catBtn.className = "sigaa-ux-public-drawer-cat";
      const isInitialOpen = Boolean(activeId && activeId === mod.id);
      catBtn.setAttribute("aria-expanded", String(isInitialOpen));
      catBtn.setAttribute("aria-controls", subId);

      const catIcon = makeIcon(mod.icon || "folder", "sigaa-ux-public-drawer-cat-icon");
      const catText = document.createElement("span");
      catText.className = "sigaa-ux-public-drawer-cat-label";
      catText.textContent = mod.group ? `${mod.group} · ${mod.label}` : mod.label;

      const caret = document.createElement("span");
      caret.className = "sigaa-ux-public-drawer-cat-caret";
      caret.setAttribute("aria-hidden", "true");
      caret.appendChild(makeSvg("chevron", "sigaa-ux-public-drawer-caret-svg"));

      catBtn.append(catIcon, catText, caret);

      const subList = document.createElement("div");
      subList.className = "sigaa-ux-public-drawer-sub";
      subList.id = subId;
      subList.hidden = !isInitialOpen;

      mod.items.forEach((entry) => {
        const itemBtn = document.createElement("button");
        itemBtn.type = "button";
        itemBtn.className = "sigaa-ux-public-drawer-item";
        itemBtn.dataset.itemText = Catalog.normalize(`${entry.label} ${entry.description}`);

        const dot = document.createElement("span");
        dot.className = "sigaa-ux-public-drawer-dot";
        dot.setAttribute("aria-hidden", "true");

        const itemLabel = document.createElement("span");
        itemLabel.className = "sigaa-ux-public-drawer-item-label";
        itemLabel.textContent = entry.label;

        itemBtn.append(dot, itemLabel);
        itemBtn.addEventListener("click", () => {
          closeDrawer();
          Catalog.openItem(entry);
        });
        subList.appendChild(itemBtn);
      });

      catBtn.addEventListener("click", () => {
        const opening = catBtn.getAttribute("aria-expanded") !== "true";
        catBtn.setAttribute("aria-expanded", String(opening));
        subList.hidden = !opening;
      });

      groupWrap.append(catBtn, subList);
      nav.appendChild(groupWrap);
    });

    const emptyMsg = document.createElement("p");
    emptyMsg.className = "sigaa-ux-public-drawer-empty";
    emptyMsg.hidden = true;
    nav.appendChild(emptyMsg);

    const accessSection = document.createElement("div");
    accessSection.className = "sigaa-ux-public-drawer-access";

    const accessTitle = document.createElement("div");
    accessTitle.className = "sigaa-ux-public-drawer-access-title";
    accessTitle.textContent = "Acessos";

    const accessList = document.createElement("div");
    accessList.className = "sigaa-ux-public-drawer-access-list";

    [
      { label: "Página Inicial", href: HOME_URL, icon: "home", primary: false },
      { label: "Acessível para deficiência visual", href: info.accHref, icon: "accessibility", primary: false },
      { label: "Login no SIGAA", href: info.loginHref, icon: "chevronRight", primary: true }
    ].forEach((linkCfg) => {
      const a = document.createElement("a");
      a.href = linkCfg.href;
      a.className = linkCfg.primary
        ? "sigaa-ux-public-drawer-access-link is-primary"
        : "sigaa-ux-public-drawer-access-link";
      a.append(
        makeIcon(linkCfg.icon, "sigaa-ux-public-drawer-access-icon"),
        document.createTextNode(linkCfg.label)
      );
      accessList.appendChild(a);
    });

    accessSection.append(accessTitle, accessList);
    nav.appendChild(accessSection);

    function filterDrawer() {
      const raw = searchInput.value.trim();
      clearBtn.hidden = !raw;
      const query = Catalog ? Catalog.normalize(raw) : raw.toLowerCase();
      let visibleGroups = 0;

      nav.querySelectorAll(".sigaa-ux-public-drawer-group").forEach((group) => {
        const modMatched = Boolean(query) && (group.dataset.modLabel || "").includes(query);
        const sub = group.querySelector(".sigaa-ux-public-drawer-sub");
        const catBtn = group.querySelector(".sigaa-ux-public-drawer-cat");
        let anyItem = false;

        group.querySelectorAll(".sigaa-ux-public-drawer-item").forEach((btn) => {
          const itemMatched = !query || modMatched || (btn.dataset.itemText || "").includes(query);
          btn.hidden = !itemMatched;
          if (itemMatched) anyItem = true;
        });

        const showGroup = !query || modMatched || anyItem;
        group.hidden = !showGroup;
        if (showGroup) visibleGroups += 1;

        if (sub && catBtn) {
          if (query) {
            sub.hidden = !showGroup;
            catBtn.setAttribute("aria-expanded", String(showGroup));
          } else {
            const isDef = Boolean(activeId && sub.id === `sigaa-ux-public-dsub-${activeId}`);
            sub.hidden = !isDef;
            catBtn.setAttribute("aria-expanded", String(isDef));
          }
        }
      });

      accessSection.hidden = Boolean(query);
      if (query && visibleGroups === 0) {
        emptyMsg.textContent = `Nenhuma opção encontrada para "${raw}".`;
        emptyMsg.hidden = false;
      } else {
        emptyMsg.hidden = true;
      }
    }

    const debouncedFilter = debounce(filterDrawer, 120);
    searchInput.addEventListener("input", () => {
      clearBtn.hidden = !searchInput.value.trim();
      debouncedFilter();
    });
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      filterDrawer();
      searchInput.focus();
    });

    const prefsBar = Preferences && typeof Preferences.buildDrawerBar === "function"
      ? Preferences.buildDrawerBar()
      : null;

    drawer.appendChild(drawerHeader);
    if (prefsBar) drawer.appendChild(prefsBar);
    drawer.append(searchWrap, nav);

    function openDrawer() {
      if (drawerOpen || !isMobile()) return;
      lastFocused = document.activeElement;
      prevOverflow = document.body.style.overflow;
      drawerOpen = true;

      overlay.classList.add("is-visible");
      overlay.setAttribute("aria-hidden", "false");
      drawer.classList.add("is-open");
      drawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("sigaa-ux-public-drawer-open");
      document.body.style.setProperty("overflow", "hidden");

      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu do portal público");
      toggle.replaceChildren(makeSvg("close", "sigaa-ux-public-mobile-toggle-svg"));

      window.requestAnimationFrame(() => {
        const first = drawer.querySelector("button:not([disabled]), input:not([disabled]), a[href]");
        (first || drawer).focus({ preventScroll: true });
      });
    }

    function closeDrawer() {
      if (!drawerOpen) return;
      drawerOpen = false;

      overlay.classList.remove("is-visible");
      overlay.setAttribute("aria-hidden", "true");
      drawer.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("sigaa-ux-public-drawer-open");
      document.body.style.overflow = prevOverflow;

      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu do portal público");
      toggle.replaceChildren(makeSvg("menu", "sigaa-ux-public-mobile-toggle-svg"));

      if (searchInput.value) {
        searchInput.value = "";
        filterDrawer();
      }
      if (lastFocused && typeof lastFocused.focus === "function") {
        window.requestAnimationFrame(() => {
          try { lastFocused.focus({ preventScroll: true }); } catch (_) { /* no-op */ }
        });
      }
    }

    function trapFocus(event) {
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

    toggle.addEventListener("click", () => {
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
        trapFocus(event);
      }
    });

    window.addEventListener(
      "resize",
      debounce(() => {
        if (!isMobile() && drawerOpen) closeDrawer();
      }, 150),
      { passive: true }
    );

    return { mobileHeader, overlay, drawer };
  }

  function getModuleLabel(tabId) {
    if (tabId && Catalog && typeof Catalog.getModules === "function") {
      const found = Catalog.getModules().find((mod) => mod.id === tabId);
      if (found && found.label) return found.label;
    }
    const fallbackLabels = {
      academico: "Acadêmico",
      biblioteca: "Biblioteca",
      ensino: "Ensino",
      extensao: "Extensão",
      graduacao: "Graduação",
      pesquisa: "Pesquisa",
      stricto: "Stricto Sensu",
      lato: "Lato Sensu",
      processo: "Processos Seletivos",
      tecnico: "Técnico"
    };
    return (tabId && fallbackLabels[tabId]) || "Portal Público";
  }

  function ensurePublicBreadcrumb() {
    const path = window.location.pathname || "";
    if (isHomePath(path)) return;

    const heading = document.querySelector("#corpo > h2, #corpo h2.tituloPagina, #colDir > h2");
    if (!heading || heading.dataset.sigaaUxBreadcrumbReady === "1") return;

    const rawText = (heading.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
    if (!rawText) return;
    if (/[>›»]/.test(rawText)) {
      heading.dataset.sigaaUxBreadcrumbReady = "1";
      return;
    }

    const moduleLabel = getModuleLabel(getActiveTabId());
    if (!moduleLabel) return;

    const norm =
      Catalog && typeof Catalog.normalize === "function"
        ? Catalog.normalize
        : (s) =>
            String(s || "")
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .toLowerCase()
              .trim();

    if (norm(rawText) === norm(moduleLabel)) {
      heading.dataset.sigaaUxBreadcrumbReady = "1";
      return;
    }

    const prefix = `${moduleLabel} > `;
    const nonIconElements = Array.from(heading.children).filter((el) => {
      const cls = String(el.className || "");
      return !/title-icon|sigaa-ux-icon/i.test(cls) && el.tagName !== "SVG";
    });

    if (nonIconElements.length === 1 && nonIconElements[0].tagName === "SPAN") {
      nonIconElements[0].insertBefore(
        document.createTextNode(prefix),
        nonIconElements[0].firstChild
      );
    } else if (nonIconElements.length > 0) {
      const prefixEl = document.createElement("span");
      prefixEl.className = "sigaa-ux-public-breadcrumb-prefix";
      prefixEl.textContent = `${moduleLabel} >`;
      heading.insertBefore(prefixEl, nonIconElements[0]);
    } else {
      heading.insertBefore(document.createTextNode(prefix), heading.firstChild);
    }

    heading.dataset.sigaaUxBreadcrumbReady = "1";
  }

  function init() {
    ensureViewport();
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-active");
    document.body.dataset.sigaaUxPublicShellReady = "1";

    const info = extractLegacyInfo();
    const header = document.getElementById("cabecalho");
    const container = document.getElementById("container-inner") || document.getElementById("container") || document.body;

    if (header) {
      Array.from(header.children).forEach((child) => {
        child.classList.add("sigaa-ux-public-legacy-hidden");
      });
    }

    const shellHeader = document.createElement("div");
    shellHeader.className = "sigaa-ux-public-shell-header";
    shellHeader.append(buildTopbar(info), buildSubbar(info));

    const moduleNav = buildModuleNav();
    if (moduleNav) shellHeader.appendChild(moduleNav);

    if (header) {
      header.appendChild(shellHeader);
    } else {
      container.prepend(shellHeader);
    }

    const { mobileHeader, overlay, drawer } = buildMobileUI(info);
    if (header && header.parentNode) {
      header.parentNode.insertBefore(mobileHeader, header);
    } else {
      document.body.prepend(mobileHeader);
    }
    document.body.append(overlay, drawer, buildMobileTabbar());
    document.body.classList.add("sigaa-ux-tabbar-active");

    const rodape = document.getElementById("rodape");
    if (rodape && container && rodape !== container.lastElementChild) {
      container.appendChild(rodape);
    }

    // Aplica o breadcrumb "Módulo > Título" após os módulos dedicados da página rodarem
    Promise.resolve().then(ensurePublicBreadcrumb);
    window.setTimeout(ensurePublicBreadcrumb, 0);
  }

  init();

  return { init, isHomePath };
})();
