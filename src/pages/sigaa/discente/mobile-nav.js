/* =============================================================================
   SIGAA MAIS 0.0.2 — Navegação mobile
   Cabeçalho compacto + Drawer lateral direito com categorias expansíveis.
   Os destinos e ações continuam sendo acionados pelo menu original do SIGAA.
   ============================================================================= */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MobileNav = (() => {
  "use strict";

  const MOBILE_QUERY = "(max-width: 768px)";
  const DRAWER_ID = "sigaa-ux-mobile-drawer";
  const CATEGORY_ID_PREFIX = "sigaa-ux-drawer-sub-";

  let initialized = false;
  let drawerOpen = false;
  let drawerEl = null;
  let overlayEl = null;
  let searchInput = null;
  let searchClearBtn = null;
  let menuToggle = null;
  let lastFocusedEl = null;
  let previousBodyOverflow = "";
  let categoryId = 0;
  let resizeHandler = null;

  const submenuCache = new WeakMap();

  function isMobile() {
    return window.matchMedia
      ? window.matchMedia(MOBILE_QUERY).matches
      : window.innerWidth <= 768;
  }

  function debounce(fn, delay) {
    const helper = window.SigaaUX && window.SigaaUX.DOM;
    if (helper && typeof helper.debounce === "function") return helper.debounce(fn, delay);
    let timer;
    return (...args) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => fn(...args), delay);
    };
  }

  function waitFrames(count = 3) {
    return new Promise((resolve) => {
      let remaining = count;
      const next = () => {
        remaining -= 1;
        if (remaining <= 0) resolve();
        else window.requestAnimationFrame(next);
      };
      window.requestAnimationFrame(next);
    });
  }

  function normalize(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function makeIcon(key, className) {
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    if (icons && typeof icons.makeSvg === "function") {
      return icons.makeSvg(key, className || "");
    }

    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    if (className) svg.setAttribute("class", className);
    return svg;
  }

  function makeCloseIcon(className) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    if (className) svg.setAttribute("class", className);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M6 6l12 12M18 6 6 18");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "2");
    path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);
    return svg;
  }

  function markMobileWidthAncestors() {
    // A lógica de largura fica em mobile-width.js (cadeia de wrappers + autocorreção).
    const widthModule = window.SigaaUX && window.SigaaUX.MobileWidth;
    if (widthModule && typeof widthModule.init === "function") widthModule.init();
  }

  function removeLegacyMobileUI() {
    // Remove interfaces antigas que podem continuar no DOM após atualização da extensão.
    document.querySelectorAll([
      ".sigaa-ux-bottom-nav",
      ".sigaa-ux-bottom-sheet",
      ".sigaa-ux-mobile-bottom-sheet",
      ".sigaa-ux-nav-drawer",
      ".sigaa-ux-drawer-overlay"
    ].join(",")).forEach((node) => node.remove());

    document.body.classList.remove(
      "sigaa-ux-has-bottom-nav",
      "sigaa-ux-drawer-open",
      "sigaa-ux-mobile-menu-open"
    );
    document.body.style.removeProperty("overflow");
  }

  function init() {
    if (initialized || !document.body) return;
    if (document.body.dataset.sigaaUxMobileNavReady === "1") return;
    if (window.location.hostname !== "sigaa.ufopa.edu.br") return;

    const path = window.location.pathname || "";
    if (
      path.includes("/ava/") ||
      path.includes("/portais/docente/") ||
      path.includes("/verTelaLogin.do") ||
      path.includes("/verMenuPrincipal.do") ||
      document.body.classList.contains("sigaa-ux-ava-active")
    ) {
      return;
    }

    // Não construir a navegação mobile do Portal sobre a Turma Virtual quando
    // o SIGAA mantém a URL do portal, mas substitui o conteúdo pelo AVA.
    const hasAvaStructure = Boolean(
      document.querySelector("#baseLayout #formMenu #barraEsquerda") ||
      document.querySelector("#conteudo #formAva") ||
      document.querySelector("#menuTurmaVirtual, #formAcoesTurma, #painelDadosUsuario")
    );
    if (hasAvaStructure) return;
    if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return;
    if (!document.querySelector("#cabecalho, #info-sistema")) return;

    initialized = true;
    document.body.dataset.sigaaUxMobileNavReady = "1";

    removeLegacyMobileUI();
    markMobileWidthAncestors();
    buildMobileHeader();
    buildDrawer();
    bindGlobalEvents();
  }

  function buildMobileHeader() {
    if (document.querySelector(".sigaa-ux-mobile-header")) return;

    const header = document.createElement("header");
    header.className = "sigaa-ux-mobile-header";
    header.setAttribute("role", "banner");

    const brand = document.createElement("a");
    brand.className = "sigaa-ux-mobile-header-brand";
    brand.href = "/sigaa/portais/discente/discente.jsf";
    brand.setAttribute("aria-label", "Voltar ao Portal do Discente");
    brand.setAttribute("title", "Voltar ao Portal do Discente");

    const icons = window.SigaaUX && window.SigaaUX.Icons;
    const logo = icons && typeof icons.makeIcon === "function"
      ? icons.makeIcon("brand", "sigaa-ux-mobile-header-logo")
      : (() => {
          const span = document.createElement("span");
          span.className = "sigaa-ux-mobile-header-logo";
          span.setAttribute("aria-hidden", "true");
          span.appendChild(makeIcon("app", "sigaa-ux-mobile-header-logo-svg"));
          return span;
        })();

    const title = document.createElement("span");
    title.className = "sigaa-ux-mobile-header-title";
    title.textContent = "UFOPA · SIGAA";
    brand.append(logo, title);

    menuToggle = document.createElement("button");
    menuToggle.type = "button";
    menuToggle.className = "sigaa-ux-mobile-menu-toggle";
    menuToggle.setAttribute("aria-label", "Abrir menu de navegação");
    menuToggle.setAttribute("aria-haspopup", "dialog");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-controls", DRAWER_ID);
    menuToggle.appendChild(makeIcon("menu", "sigaa-ux-mobile-menu-toggle-icon"));
    menuToggle.addEventListener("click", () => {
      if (drawerOpen) closeDrawer();
      else openDrawer(menuToggle);
    });

    header.append(brand, menuToggle);

    const systemHeader = document.getElementById("info-sistema");
    const portalHeader = document.getElementById("cabecalho");
    if (systemHeader && systemHeader.parentNode) {
      systemHeader.parentNode.insertBefore(header, systemHeader);
    } else if (portalHeader) {
      portalHeader.insertBefore(header, portalHeader.firstChild);
    } else {
      document.body.insertBefore(header, document.body.firstChild);
    }
  }

  function getMainMenuTable() {
    const menuRoot = document.getElementById("menu_form_menu_discente_discente_menu");
    if (menuRoot) {
      if (menuRoot.tagName === "TABLE") return menuRoot;
      const directTable = menuRoot.querySelector(":scope > table");
      if (directTable) return directTable;
      const nestedTable = menuRoot.querySelector("table");
      if (nestedTable) return nestedTable;
    }

    const dropdown = document.getElementById("menu-dropdown");
    return dropdown ? dropdown.querySelector("table") : null;
  }

  function getMainMenuCells(mainTable) {
    const MenuCells = window.SigaaUX && window.SigaaUX.MenuCells;
    const MenuControls = window.SigaaUX && window.SigaaUX.MenuControls;
    if (!mainTable || !MenuCells || !MenuControls) return [];

    MenuControls.prepareMenu(mainTable);
    return Array.from(mainTable.querySelectorAll("td")).filter((cell) => {
      if (cell.closest("table") !== mainTable) return false;
      if (/Left|Right|Arrow|Split/i.test(String(cell.className || ""))) return false;
      return Boolean(MenuCells.menuButton(cell));
    });
  }

  function buildDrawer() {
    overlayEl = document.createElement("div");
    overlayEl.className = "sigaa-ux-drawer-overlay";
    overlayEl.setAttribute("aria-hidden", "true");
    overlayEl.addEventListener("click", closeDrawer);

    drawerEl = document.createElement("aside");
    drawerEl.className = "sigaa-ux-nav-drawer";
    drawerEl.id = DRAWER_ID;
    drawerEl.setAttribute("popover", "manual");
    drawerEl.setAttribute("role", "dialog");
    drawerEl.setAttribute("aria-modal", "true");
    drawerEl.setAttribute("aria-hidden", "true");
    drawerEl.setAttribute("aria-label", "Menu de navegação do SIGAA");
    drawerEl.setAttribute("tabindex", "-1");

    const header = document.createElement("div");
    header.className = "sigaa-ux-drawer-header";

    const title = document.createElement("h2");
    title.className = "sigaa-ux-drawer-title";
    title.textContent = "Navegação";

    const closeButton = document.createElement("button");
    closeButton.type = "button";
    closeButton.className = "sigaa-ux-drawer-close";
    closeButton.setAttribute("aria-label", "Fechar menu");
    closeButton.appendChild(makeCloseIcon("sigaa-ux-drawer-close-svg"));
    closeButton.addEventListener("click", closeDrawer);
    header.append(title, closeButton);

    const searchWrap = document.createElement("div");
    searchWrap.className = "sigaa-ux-drawer-search";
    const searchIcon = document.createElement("span");
    searchIcon.className = "sigaa-ux-drawer-search-icon";
    searchIcon.setAttribute("aria-hidden", "true");
    searchIcon.appendChild(makeIcon("research", "sigaa-ux-drawer-search-svg"));

    searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "sigaa-ux-drawer-search-input";
    searchInput.placeholder = "Buscar categoria ou item...";
    searchInput.setAttribute("aria-label", "Buscar no menu de navegação");
    searchInput.setAttribute("autocomplete", "off");

    searchClearBtn = document.createElement("button");
    searchClearBtn.type = "button";
    searchClearBtn.className = "sigaa-ux-drawer-search-clear";
    searchClearBtn.setAttribute("aria-label", "Limpar busca");
    searchClearBtn.hidden = true;
    searchClearBtn.appendChild(makeCloseIcon("sigaa-ux-drawer-search-clear-svg"));

    const debouncedSearch = debounce(onSearchInput, 120);
    searchInput.addEventListener("input", () => {
      if (searchClearBtn) searchClearBtn.hidden = !searchInput.value.trim();
      debouncedSearch();
    });
    searchClearBtn.addEventListener("click", () => {
      searchInput.value = "";
      searchClearBtn.hidden = true;
      onSearchInput();
      searchInput.focus();
    });
    searchWrap.append(searchIcon, searchInput, searchClearBtn);

    const nav = document.createElement("nav");
    nav.className = "sigaa-ux-drawer-nav";
    nav.setAttribute("aria-label", "Categorias do SIGAA");
    nav.setAttribute("role", "list");

    const prefs = window.SigaaUX && window.SigaaUX.Preferences;
    const a11yBar = prefs && typeof prefs.buildDrawerBar === "function" ? prefs.buildDrawerBar() : null;
    if (a11yBar) {
      drawerEl.append(header, a11yBar, searchWrap, nav);
    } else {
      drawerEl.append(header, searchWrap, nav);
    }
    document.body.append(overlayEl, drawerEl);
    buildCategories(nav);
  }

  function categoryIconFor(label) {
    const MenuControls = window.SigaaUX && window.SigaaUX.MenuControls;
    if (MenuControls && typeof MenuControls.menuIconFor === "function") {
      return MenuControls.menuIconFor(label, "");
    }
    const norm = normalize(label);
    if (norm.includes("ensino")) return "academic";
    if (norm.includes("pesquisa")) return "research";
    if (norm.includes("extens")) return "extension";
    if (norm.includes("monitoria")) return "book";
    if (norm.includes("associad")) return "layers";
    if (norm.includes("biblioteca")) return "library";
    if (norm.includes("bolsa")) return "award";
    if (norm.includes("estag")) return "briefcase";
    if (norm.includes("internacion")) return "globe";
    return "more";
  }

  function accountIconFor(label) {
    const norm = normalize(label);
    if (norm.includes("sair")) return "close";
    if (norm.includes("modulo")) return "grid";
    if (norm.includes("postal")) return "mail";
    if (norm.includes("chamado")) return "support";
    if (norm.includes("menu discente")) return "academic";
    if (norm.includes("senha")) return "shield";
    return "more";
  }

  function appendAccountActions(nav) {
    const rawLinks = Array.from(
      document.querySelectorAll(
        "#menu-usuario a, #info-sistema .sair-sistema a, #menu_info a, #cabecalhoInternoCursosEventosExtensao a"
      )
    );
    if (!rawLinks.length) return;

    const regularLinks = [];
    const exitLinks = [];
    const seen = new Set();

    rawLinks.forEach((origLink) => {
      const text = (origLink.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      const key = normalize(text);
      if (seen.has(key)) return;
      seen.add(key);
      if (origLink.closest(".sair-sistema") || key === "sair") {
        exitLinks.push({ origLink, text });
      } else {
        regularLinks.push({ origLink, text });
      }
    });

    const ordered = [...regularLinks, ...exitLinks];
    if (!ordered.length) return;

    const section = document.createElement("div");
    section.className = "sigaa-ux-drawer-account";

    const heading = document.createElement("div");
    heading.className = "sigaa-ux-drawer-account-title";
    heading.textContent = "Conta e acessos";
    section.appendChild(heading);

    const list = document.createElement("div");
    list.className = "sigaa-ux-drawer-account-list";

    ordered.forEach(({ origLink, text }) => {
      const isExit = origLink.closest(".sair-sistema") || normalize(text) === "sair";
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = isExit
        ? "sigaa-ux-drawer-account-item sigaa-ux-drawer-account-item--exit"
        : "sigaa-ux-drawer-account-item";

      const iconWrap = document.createElement("span");
      iconWrap.className = "sigaa-ux-drawer-account-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(makeIcon(accountIconFor(text), "sigaa-ux-drawer-account-svg"));

      const labelSpan = document.createElement("span");
      labelSpan.className = "sigaa-ux-drawer-account-label";
      labelSpan.textContent = text;

      btn.append(iconWrap, labelSpan);
      btn.addEventListener("click", () => {
        closeDrawer();
        origLink.click();
      });
      list.appendChild(btn);
    });

    section.appendChild(list);
    nav.appendChild(section);
  }

  function buildCategories(nav) {
    const MenuCells = window.SigaaUX && window.SigaaUX.MenuCells;
    const MenuControls = window.SigaaUX && window.SigaaUX.MenuControls;
    const MenuSearch = window.SigaaUX && window.SigaaUX.MenuSearch;
    const mainTable = getMainMenuTable();

    if (MenuCells && MenuControls && mainTable) {
      const cells = getMainMenuCells(mainTable);
      if (cells.length) {
        cells.forEach((cell) => {
          const button = MenuCells.menuButton(cell);
          if (!button) return;
          const label = (button.getAttribute("aria-label") || cell.textContent || "")
            .replace(/\s+/g, " ")
            .trim();
          if (!label) return;

          const iconKey = MenuControls.menuIconFor(label, "");
          nav.appendChild(buildCategoryItem(label, iconKey, cell));
        });
        appendAccountActions(nav);
        return;
      }
    }

    const cachedTree = MenuSearch && typeof MenuSearch.getTree === "function" ? MenuSearch.getTree() : [];
    if (cachedTree.length > 0) {
      cachedTree.forEach((node) => {
        if (!node || !node.label) return;
        nav.appendChild(buildCategoryItem(node.label, categoryIconFor(node.label), null));
      });
      appendAccountActions(nav);
      return;
    }

    appendAccountActions(nav);
    if (!nav.children.length) {
      const message = document.createElement("p");
      message.className = "sigaa-ux-drawer-empty";
      message.textContent = "Não foi possível localizar o menu acadêmico original do SIGAA.";
      nav.appendChild(message);
    }
  }

  function buildCategoryItem(label, iconKey, cell) {
    const wrapper = document.createElement("div");
    wrapper.className = "sigaa-ux-drawer-category-wrapper";
    wrapper.setAttribute("role", "listitem");
    wrapper.dataset.categoryLabel = label;

    const id = `${CATEGORY_ID_PREFIX}${++categoryId}`;
    const categoryButton = document.createElement("button");
    categoryButton.type = "button";
    categoryButton.className = "sigaa-ux-drawer-category";
    categoryButton.setAttribute("aria-expanded", "false");
    categoryButton.setAttribute("aria-controls", id);

    const icon = document.createElement("span");
    icon.className = "sigaa-ux-drawer-cat-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.appendChild(makeIcon(iconKey || "more", "sigaa-ux-drawer-cat-svg"));

    const categoryText = document.createElement("span");
    categoryText.className = "sigaa-ux-drawer-cat-label";
    categoryText.textContent = label;

    const caret = document.createElement("span");
    caret.className = "sigaa-ux-drawer-cat-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.appendChild(makeIcon("chevron", "sigaa-ux-drawer-caret-svg"));

    categoryButton.append(icon, categoryText, caret);

    const submenu = document.createElement("div");
    submenu.className = "sigaa-ux-drawer-submenu";
    submenu.id = id;
    submenu.setAttribute("aria-label", `Opções de ${label}`);

    categoryButton.addEventListener("click", async () => {
      const wasOpen = categoryButton.getAttribute("aria-expanded") === "true";

      drawerEl.querySelectorAll(".sigaa-ux-drawer-category[aria-expanded='true']").forEach((other) => {
        if (other === categoryButton) return;
        other.setAttribute("aria-expanded", "false");
        const otherSubmenu = document.getElementById(other.getAttribute("aria-controls"));
        if (otherSubmenu) otherSubmenu.classList.remove("sigaa-ux-drawer-submenu--open");
      });

      if (wasOpen) {
        categoryButton.setAttribute("aria-expanded", "false");
        submenu.classList.remove("sigaa-ux-drawer-submenu--open");
        return;
      }

      categoryButton.setAttribute("aria-expanded", "true");
      submenu.classList.add("sigaa-ux-drawer-submenu--open");
      if (submenu.dataset.loaded !== "1") {
        submenu.dataset.loaded = "1";
        await loadSubmenuItems(cell, submenu, label);
      }
    });

    wrapper._sigaaCell = cell;
    wrapper.append(categoryButton, submenu);
    return wrapper;
  }

  async function loadSubmenuItems(cell, submenu, categoryLabel) {
    submenu.replaceChildren();

    const MenuSearch = window.SigaaUX && window.SigaaUX.MenuSearch;
    if (MenuSearch && typeof MenuSearch.getTree === "function") {
      const tree = MenuSearch.getTree();
      const normCat = normalize(categoryLabel || (cell && cell.textContent) || "");
      const catNode = tree.find((n) => n.normalizedLabel === normCat);
      if (catNode && Array.isArray(catNode.children) && catNode.children.length > 0) {
        renderTreeNodes(catNode.children, submenu, 0);
        return;
      }
    }

    const loading = document.createElement("div");
    loading.className = "sigaa-ux-drawer-submenu-loading";
    loading.textContent = "Carregando opções...";
    submenu.appendChild(loading);

    if (submenuCache.has(cell)) {
      renderSubmenuItems(submenuCache.get(cell), submenu);
      return;
    }

    const items = await collectSubmenuItems(cell);
    submenuCache.set(cell, items);
    if (submenu.isConnected) renderSubmenuItems(items, submenu);
  }

  function renderTreeNodes(nodes, parent, depth = 0) {
    parent.replaceChildren();
    if (!Array.isArray(nodes) || !nodes.length) {
      const empty = document.createElement("div");
      empty.className = "sigaa-ux-drawer-submenu-loading";
      empty.textContent = "Nenhuma opção disponível nesta categoria.";
      parent.appendChild(empty);
      return;
    }

    nodes.forEach((node) => {
      const hasChildren = Array.isArray(node.children) && node.children.length > 0 && depth < 4;
      const control = document.createElement("button");
      control.type = "button";
      control.className = "sigaa-ux-drawer-submenu-item";
      control.dataset.itemLabel = node.label;

      const dot = document.createElement("span");
      dot.className = "sigaa-ux-drawer-submenu-dot";
      dot.setAttribute("aria-hidden", "true");

      const text = document.createElement("span");
      text.className = "sigaa-ux-drawer-submenu-label";
      text.textContent = node.label;

      if (hasChildren) {
        const nestedId = `${CATEGORY_ID_PREFIX}nested-${++categoryId}`;
        control.classList.add("sigaa-ux-drawer-submenu-folder");
        control.setAttribute("aria-expanded", "false");
        control.setAttribute("aria-controls", nestedId);

        const arrow = document.createElement("span");
        arrow.className = "sigaa-ux-drawer-submenu-chevron";
        arrow.textContent = "›";
        arrow.setAttribute("aria-hidden", "true");

        const nested = document.createElement("div");
        nested.className = "sigaa-ux-drawer-nested";
        nested.id = nestedId;
        nested.dataset.loaded = "1";
        renderTreeNodes(node.children, nested, depth + 1);

        control.append(dot, text, arrow);
        control.addEventListener("click", () => {
          const opening = control.getAttribute("aria-expanded") !== "true";
          control.setAttribute("aria-expanded", String(opening));
          nested.classList.toggle("sigaa-ux-drawer-nested--open", opening);
        });

        const entry = document.createElement("div");
        entry.className = "sigaa-ux-drawer-submenu-entry";
        entry.dataset.itemLabel = node.label;
        entry.append(control, nested);
        parent.appendChild(entry);
        return;
      }

      control.append(dot, text);
      control.addEventListener("click", () => {
        const MenuSearch = window.SigaaUX && window.SigaaUX.MenuSearch;
        closeDrawer();
        if (MenuSearch && node.action) {
          window.setTimeout(() => MenuSearch.triggerAction(node.action, node.formName), 80);
        }
      });
      parent.appendChild(control);
    });
  }

  async function collectSubmenuItems(cell) {
    const namespace = window.SigaaUX;
    const MenuHover = namespace && namespace.MenuHover;
    const MenuCells = namespace && namespace.MenuCells;
    const MenuControls = namespace && namespace.MenuControls;
    if (!MenuHover || !MenuCells || !MenuControls || !cell) return [];

    const menuRoot = document.getElementById("menu-dropdown") ||
      document.getElementById("menu_form_menu_discente_discente_menu");
    if (!menuRoot) return [];

    const styleProperties = [
      "display", "visibility", "position", "left", "right", "top", "bottom",
      "width", "height", "max-width", "max-height", "overflow", "opacity",
      "pointer-events", "z-index"
    ];

    // Abertura, leitura e fechamento formam uma única operação. O JSCookMenu
    // pode reutilizar a mesma tabela para categorias diferentes; não podemos
    // permitir que outra navegação a substitua durante a coleta.
    try {
      return await MenuHover.withSubmenu(
        cell,
        () => {
          const oldStyles = new Map(styleProperties.map((property) => [property, {
            value: menuRoot.style.getPropertyValue(property),
            priority: menuRoot.style.getPropertyPriority(property)
          }]));

          menuRoot.style.setProperty("display", "block", "important");
          menuRoot.style.setProperty("visibility", "visible", "important");
          menuRoot.style.setProperty("position", "fixed", "important");
          menuRoot.style.setProperty("left", "-10000px", "important");
          menuRoot.style.setProperty("right", "auto", "important");
          menuRoot.style.setProperty("top", "0", "important");
          menuRoot.style.setProperty("bottom", "auto", "important");
          menuRoot.style.setProperty("width", "1200px", "important");
          menuRoot.style.setProperty("height", "auto", "important");
          menuRoot.style.setProperty("max-width", "none", "important");
          menuRoot.style.setProperty("max-height", "none", "important");
          menuRoot.style.setProperty("overflow", "visible", "important");
          menuRoot.style.setProperty("opacity", "0", "important");
          menuRoot.style.setProperty("pointer-events", "none", "important");
          menuRoot.style.setProperty("z-index", "-1", "important");

          return () => {
            oldStyles.forEach((oldStyle, property) => {
              if (oldStyle.value) menuRoot.style.setProperty(property, oldStyle.value, oldStyle.priority);
              else menuRoot.style.removeProperty(property);
            });
          };
        },
        async (submenuTable) => {
          if (!submenuTable) return [];
          await waitFrames(4);

          const items = [];
          const subCells = MenuCells.visibleCellsInTable(submenuTable);
          subCells.forEach((subCell) => {
            const subButton = MenuCells.menuButton(subCell);
            if (!subButton) return;
            const itemLabel = (subButton.getAttribute("aria-label") || subCell.textContent || "")
              .replace(/\s+/g, " ")
              .trim();
            if (!itemLabel) return;

            items.push({
              label: itemLabel,
              isFolder: MenuCells.isFolderCell(subCell),
              cell: subCell
            });
          });
          return items;
        }
      );
    } catch (_) {
      return [];
    }
  }

  function renderSubmenuItems(items, parent, depth = 0) {
    parent.replaceChildren();
    if (!Array.isArray(items) || !items.length) {
      const empty = document.createElement("div");
      empty.className = "sigaa-ux-drawer-submenu-loading";
      empty.textContent = "Nenhuma opção disponível nesta categoria.";
      parent.appendChild(empty);
      return;
    }

    items.forEach((item) => {
      const canExpand = Boolean(item.isFolder && item.cell && depth < 3);
      const control = document.createElement("button");
      control.type = "button";
      control.className = "sigaa-ux-drawer-submenu-item";
      control.dataset.itemLabel = item.label;

      const dot = document.createElement("span");
      dot.className = "sigaa-ux-drawer-submenu-dot";
      dot.setAttribute("aria-hidden", "true");

      const text = document.createElement("span");
      text.className = "sigaa-ux-drawer-submenu-label";
      text.textContent = item.label;

      if (canExpand) {
        const nestedId = `${CATEGORY_ID_PREFIX}nested-${++categoryId}`;
        control.classList.add("sigaa-ux-drawer-submenu-folder");
        control.setAttribute("aria-expanded", "false");
        control.setAttribute("aria-controls", nestedId);

        const arrow = document.createElement("span");
        arrow.className = "sigaa-ux-drawer-submenu-chevron";
        arrow.textContent = "›";
        arrow.setAttribute("aria-hidden", "true");

        const nested = document.createElement("div");
        nested.className = "sigaa-ux-drawer-nested";
        nested.id = nestedId;

        control.append(dot, text, arrow);
        control.addEventListener("click", async () => {
          const opening = control.getAttribute("aria-expanded") !== "true";
          control.setAttribute("aria-expanded", String(opening));
          nested.classList.toggle("sigaa-ux-drawer-nested--open", opening);
          if (!opening || nested.dataset.loaded === "1") return;
          nested.dataset.loaded = "1";
          nested.textContent = "Carregando opções...";
          const childItems = await collectSubmenuItems(item.cell);
          renderSubmenuItems(childItems, nested, depth + 1);
        });

        const entry = document.createElement("div");
        entry.className = "sigaa-ux-drawer-submenu-entry";
        entry.append(control, nested);
        parent.appendChild(entry);
        return;
      }

      control.append(dot, text);
      control.addEventListener("click", () => {
        const MenuCells = window.SigaaUX && window.SigaaUX.MenuCells;
        const originalButton = MenuCells && item.cell ? MenuCells.menuButton(item.cell) : null;
        closeDrawer();
        if (originalButton) window.setTimeout(() => originalButton.click(), 80);
      });
      parent.appendChild(control);
    });
  }

  function bindGlobalEvents() {
    document.addEventListener("keydown", onDocumentKeydown);
    resizeHandler = debounce(() => {
      if (!isMobile() && drawerOpen) closeDrawer();
      markMobileWidthAncestors();
    }, 180);
    window.addEventListener("resize", resizeHandler, { passive: true });
  }

  function onDocumentKeydown(event) {
    if (event.key === "Escape" && drawerOpen) {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key === "Tab" && drawerOpen) trapFocus(event);
  }

  function openDrawer(trigger) {
    if (!drawerEl || !overlayEl || drawerOpen || !isMobile()) return;

    lastFocusedEl = trigger || document.activeElement;
    previousBodyOverflow = document.body.style.overflow;
    drawerOpen = true;

    if (typeof drawerEl.showPopover === "function") {
      try {
        if (!drawerEl.matches(":popover-open")) drawerEl.showPopover();
      } catch (_) {
        // Mantém o fallback visual por classes/aria.
      }
    }

    overlayEl.classList.add("sigaa-ux-drawer-overlay--visible");
    overlayEl.setAttribute("aria-hidden", "false");
    drawerEl.classList.add("sigaa-ux-nav-drawer--open");
    drawerEl.setAttribute("aria-hidden", "false");
    document.body.classList.add("sigaa-ux-drawer-open");
    document.body.style.setProperty("overflow", "hidden");

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "true");
      menuToggle.setAttribute("aria-label", "Fechar menu de navegação");
      menuToggle.replaceChildren(makeCloseIcon("sigaa-ux-mobile-menu-toggle-icon"));
    }

    window.requestAnimationFrame(() => {
      const first = drawerEl.querySelector("button:not([disabled]), input:not([disabled]), a[href]");
      (first || drawerEl).focus({ preventScroll: true });
    });
  }

  function closeDrawer() {
    if (!drawerEl || !overlayEl || !drawerOpen) return;
    drawerOpen = false;

    if (typeof drawerEl.hidePopover === "function") {
      try {
        if (drawerEl.matches(":popover-open")) drawerEl.hidePopover();
      } catch (_) {
        // Mantém o fallback visual por classes/aria.
      }
    }

    overlayEl.classList.remove("sigaa-ux-drawer-overlay--visible");
    overlayEl.setAttribute("aria-hidden", "true");
    drawerEl.classList.remove("sigaa-ux-nav-drawer--open");
    drawerEl.setAttribute("aria-hidden", "true");
    document.body.classList.remove("sigaa-ux-drawer-open");
    document.body.style.overflow = previousBodyOverflow;

    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Abrir menu de navegação");
      menuToggle.replaceChildren(makeIcon("menu", "sigaa-ux-mobile-menu-toggle-icon"));
    }

    if (searchInput) {
      searchInput.value = "";
      onSearchInput();
    }

    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      window.requestAnimationFrame(() => {
        try { lastFocusedEl.focus({ preventScroll: true }); } catch (_) { /* no-op */ }
      });
    }
  }

  function trapFocus(event) {
    const focusable = Array.from(drawerEl.querySelectorAll(
      'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
    )).filter((element) => element.getClientRects().length > 0);

    if (!focusable.length) {
      event.preventDefault();
      drawerEl.focus();
      return;
    }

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

  function filterDrawerContainer(container, query, ancestorMatched) {
    let anyVisible = false;
    Array.from(container.children).forEach((child) => {
      if (child.classList.contains("sigaa-ux-drawer-submenu-entry")) {
        const folderBtn = child.querySelector(":scope > .sigaa-ux-drawer-submenu-folder");
        const nested = child.querySelector(":scope > .sigaa-ux-drawer-nested");
        const folderText = normalize(
          (folderBtn && (folderBtn.dataset.itemLabel || folderBtn.textContent)) ||
            child.dataset.itemLabel ||
            ""
        );
        const folderMatched = ancestorMatched || (Boolean(query) && folderText.includes(query));
        const childMatched = nested ? filterDrawerContainer(nested, query, folderMatched) : false;
        const show = !query || folderMatched || childMatched;

        child.hidden = !show;
        if (folderBtn) {
          folderBtn.hidden = !show;
          folderBtn.setAttribute("aria-expanded", query ? String(show) : "false");
        }
        if (nested) {
          nested.classList.toggle("sigaa-ux-drawer-nested--open", Boolean(query && show));
        }
        if (show) anyVisible = true;
        return;
      }

      if (child.classList.contains("sigaa-ux-drawer-submenu-item")) {
        const itemText = normalize(child.dataset.itemLabel || child.textContent || "");
        const matched = !query || ancestorMatched || itemText.includes(query);
        child.hidden = !matched;
        if (matched) anyVisible = true;
      }
    });
    return anyVisible;
  }

  function ensureTreeLoadedForSearch() {
    const MenuSearch = window.SigaaUX && window.SigaaUX.MenuSearch;
    if (!MenuSearch || typeof MenuSearch.getTree !== "function") return;
    const tree = MenuSearch.getTree();
    if (!tree.length) return;

    drawerEl.querySelectorAll(".sigaa-ux-drawer-category-wrapper").forEach((wrapper) => {
      const submenu = wrapper.querySelector(".sigaa-ux-drawer-submenu");
      if (!submenu || submenu.dataset.loaded === "1") return;
      const normCat = normalize(wrapper.dataset.categoryLabel || "");
      const catNode = tree.find((n) => n.normalizedLabel === normCat);
      if (catNode && Array.isArray(catNode.children) && catNode.children.length > 0) {
        submenu.dataset.loaded = "1";
        renderTreeNodes(catNode.children, submenu, 0);
      }
    });
  }

  function onSearchInput() {
    if (!drawerEl || !searchInput) return;
    if (searchClearBtn) searchClearBtn.hidden = !searchInput.value.trim();
    const query = normalize(searchInput.value);
    const nav = drawerEl.querySelector(".sigaa-ux-drawer-nav");

    if (query) {
      ensureTreeLoadedForSearch();
    }

    let visibleCategories = 0;

    drawerEl.querySelectorAll(".sigaa-ux-drawer-category-wrapper").forEach((wrapper) => {
      const categoryLabel = normalize(wrapper.dataset.categoryLabel || "");
      const submenu = wrapper.querySelector(".sigaa-ux-drawer-submenu");
      const categoryButton = wrapper.querySelector(".sigaa-ux-drawer-category");

      const categoryMatched = Boolean(query) && categoryLabel.includes(query);
      const anyChildMatched = submenu
        ? filterDrawerContainer(submenu, query, categoryMatched)
        : false;

      const showWrapper = !query || categoryMatched || anyChildMatched;
      wrapper.hidden = !showWrapper;
      if (showWrapper) visibleCategories += 1;

      if (submenu && categoryButton) {
        const shouldOpen = Boolean(query && showWrapper);
        submenu.style.display = shouldOpen ? "block" : "";
        submenu.classList.toggle("sigaa-ux-drawer-submenu--open", shouldOpen);
        categoryButton.setAttribute("aria-expanded", String(shouldOpen));
        categoryButton.classList.remove("sigaa-ux-ava-news-collapsed");
      }
    });

    const accountSection = drawerEl.querySelector(".sigaa-ux-drawer-account");
    if (accountSection) {
      accountSection.hidden = Boolean(query);
    }

    if (nav) {
      let emptySearch = nav.querySelector(".sigaa-ux-drawer-search-empty");
      if (query && visibleCategories === 0) {
        if (!emptySearch) {
          emptySearch = document.createElement("p");
          emptySearch.className = "sigaa-ux-drawer-empty sigaa-ux-drawer-search-empty";
          nav.appendChild(emptySearch);
        }
        emptySearch.textContent = `Nenhuma opção encontrada para "${searchInput.value.trim()}".`;
        emptySearch.hidden = false;
      } else if (emptySearch) {
        emptySearch.hidden = true;
      }
    }
  }

  function destroy() {
    if (drawerOpen) closeDrawer();
    document.removeEventListener("keydown", onDocumentKeydown);
    if (resizeHandler) window.removeEventListener("resize", resizeHandler);
    document.querySelectorAll(".sigaa-ux-mobile-header, .sigaa-ux-nav-drawer, .sigaa-ux-drawer-overlay")
      .forEach((node) => node.remove());
    document.body.classList.remove("sigaa-ux-drawer-open");
    delete document.body.dataset.sigaaUxMobileNavReady;
    initialized = false;
    drawerEl = null;
    overlayEl = null;
    menuToggle = null;
  }

  return { init, openDrawer, closeDrawer, destroy };
})();

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => window.SigaaUX.MobileNav.init(), { once: true });
} else {
  window.SigaaUX.MobileNav.init();
}
