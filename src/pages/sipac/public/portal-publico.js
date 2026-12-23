/* SIGAA MAIS — Portal Público do SIPAC (/public/*)
   Padrão estrutural e visual idêntico à Home Pública do SIGAA (/sigaa/public/home.jsf):
   Topbar + Subbarra + Barra horizontal de módulos com dropdown + Card full-width + Drawer e Tabbar mobile.
   Preserva 100% dos formulários JSF/RichFaces/Struts e handlers legados (ex.: irLogin()). */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sipac.ufopa.edu.br") return;
  if (!String(window.location.pathname || "").startsWith("/public")) return;
  if (document.body.classList.contains("sigaa-ux-sipac-public-active")) return;
  if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return;

  const PORTAL_URL = "/public/jsp/portal.jsf";
  const PORTAL_CLASSIC_URL = "/public/jsp/portal.jsf?modo=classico";
  const ATAS_URL = "/public/listaEditais.do?tipo=2&aba=p-editais-atas&buscaTodas=true&acao=544";
  const LOGIN_URL = "https://sipac.ufopa.edu.br/sipac/?modo=classico";
  const DRAWER_ID = "sigaa-ux-sipac-pub-drawer";

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const Preferences = window.SigaaUX && window.SigaaUX.Preferences;

  const TAB_ICONS = {
    comunicados: "clipboard",
    "editais-atas": "clipboardCheck",
    "publicacoes-auditoria": "fileText",
    consultas: "research",
    processos: "folder",
    processoslc: "briefcase",
    buscadocumentos: "fileText",
    materiais: "list",
    unidades: "building",
    contratos: "briefcase",
    diarias: "wallet",
    pagamentos: "wallet",
    telefones: "users",
    dirfs: "fileCheck",
    boletins: "clipboard",
    documentos: "shield",
    assinaturas: "user",
    certidoes: "award"
  };

  const FALLBACK_TABS = [
    { key: "comunicados", label: "Licitações", icon: "clipboard", group: "" },
    { key: "editais-atas", label: "Atas Vigentes", icon: "clipboardCheck", group: "" },
    { key: "processos", label: "Processos", icon: "folder", group: "Consultas" },
    { key: "processoslc", label: "Proc. Lic./Contratos", icon: "briefcase", group: "Consultas" },
    { key: "buscadocumentos", label: "Documentos", icon: "fileText", group: "Consultas" },
    { key: "materiais", label: "Materiais", icon: "list", group: "Consultas" },
    { key: "unidades", label: "Unidades", icon: "building", group: "Consultas" },
    { key: "contratos", label: "Contratos", icon: "briefcase", group: "Consultas" },
    { key: "diarias", label: "Diárias", icon: "wallet", group: "Consultas" },
    { key: "telefones", label: "Telefones", icon: "users", group: "Consultas" },
    { key: "dirfs", label: "Emitir Extrato DIRF", icon: "fileCheck", group: "Consultas" },
    { key: "boletins", label: "Boletins de Serviço", icon: "clipboard", group: "" },
    { key: "documentos", label: "Autenticar Documentos", icon: "shield", group: "" },
    { key: "assinaturas", label: "Usuários Externos", icon: "user", group: "" },
    { key: "certidoes", label: "Certidões", icon: "award", group: "" }
  ];

  const QUICK_TABS = [
    { key: "comunicados", label: "Licitações", icon: "clipboard" },
    { key: "processos", label: "Processos", icon: "folder" },
    { key: "buscadocumentos", label: "Documentos", icon: "fileText" },
    { key: "contratos", label: "Contratos", icon: "briefcase" },
    { key: "documentos", label: "Autenticar", icon: "shield" }
  ];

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

  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalize(str) {
    return String(str || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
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
    const loginEl = document.querySelector("#acesso a");
    const logoImg = document.querySelector("#logo img");

    const institution = cleanText(ufrnEl) || "Universidade Federal do Oeste do Pará";
    const date = cleanText(dateEl);
    const loginHref = (loginEl && loginEl.getAttribute("href")) || LOGIN_URL;
    const logoSrc = (logoImg && logoImg.getAttribute("src")) || "";

    return { institution, date, loginHref, logoSrc };
  }

  function buildBrandLogo(className) {
    return makeIcon("brand", className);
  }

  function collectPortalStructure() {
    const modulos = document.getElementById("modulos");
    if (!modulos) {
      return { tabs: FALLBACK_TABS.map((t) => ({ ...t, el: null, hasPanel: false })), isPortal: false };
    }

    const tabs = [];
    let currentGroup = "";
    Array.from(modulos.children).forEach((el) => {
      if (!el.classList || !el.classList.contains("item")) return;
      const styleAttr = String(el.getAttribute("style") || "").toLowerCase();
      if (styleAttr.includes("display:none") || styleAttr.includes("display: none")) return;

      if (el.classList.contains("topico")) {
        currentGroup = cleanText(el) || "Consultas";
        return;
      }

      if (!/^l-/.test(el.id || "")) return;
      const key = el.id.replace(/^l-/, "");
      const label = cleanText(el) || key;
      const isSub = el.classList.contains("sub-item");
      if (!isSub) currentGroup = "";

      tabs.push({
        key,
        label,
        icon: TAB_ICONS[key] || "file",
        group: isSub ? currentGroup || "Consultas" : "",
        el,
        hasPanel: Boolean(document.getElementById(`p-${key}`))
      });
    });

    return {
      tabs,
      isPortal: tabs.length > 0 && Boolean(document.getElementById("opcoes-modulo"))
    };
  }

  function getBoletinsSubItems() {
    const pBoletins = document.getElementById("p-boletins");
    const icons = ["fileText", "list", "research"];
    if (pBoletins) {
      const links = Array.from(pBoletins.querySelectorAll("a"));
      const items = links
        .map((link, idx) => {
          const container = link.closest(".opcao, dt, dl, div") || link.parentElement;
          const h3 =
            link.querySelector("h3") || (container && container.querySelector("h3"));
          const label = cleanText(h3) || cleanText(link) || `Opção ${idx + 1}`;
          const rawHref = (link.getAttribute("href") || "").trim();
          const hasRealHref =
            Boolean(rawHref) &&
            rawHref !== "#" &&
            !rawHref.startsWith("javascript:");
          return {
            key: "boletins",
            subKey: `boletins-${idx}`,
            subIndex: idx,
            label,
            icon: icons[idx] || "fileText",
            href: hasRealHref ? rawHref : "",
            linkEl: link
          };
        })
        .filter(Boolean);

      if (items.length) {
        try {
          sessionStorage.setItem(
            "sigaaUxSipacBoletinsMenu",
            JSON.stringify(
              items.map(({ key, subKey, subIndex, label, icon, href }) => ({
                key,
                subKey,
                subIndex,
                label,
                icon,
                href
              }))
            )
          );
        } catch (_) {
          // ignore storage errors
        }
        return items;
      }
    }

    try {
      const cached = sessionStorage.getItem("sigaaUxSipacBoletinsMenu");
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {
      // ignore storage errors
    }

    return [];
  }

  function buildNavEntries(tabs) {
    const entries = [];
    const groupsByName = new Map();

    tabs.forEach((tab) => {
      if (tab.group) {
        let groupEntry = groupsByName.get(tab.group);
        if (!groupEntry) {
          groupEntry = {
            type: "group",
            key: normalize(tab.group),
            label: tab.group,
            icon: TAB_ICONS[normalize(tab.group)] || "research",
            items: []
          };
          groupsByName.set(tab.group, groupEntry);
          entries.push(groupEntry);
        }
        groupEntry.items.push(tab);
      } else if (tab.key === "boletins") {
        const subItems = getBoletinsSubItems();
        if (subItems.length) {
          entries.push({
            type: "group",
            key: tab.key,
            label: tab.label,
            icon: tab.icon,
            items: subItems
          });
        } else {
          entries.push({
            type: "single",
            key: tab.key,
            label: tab.label,
            icon: tab.icon,
            tab
          });
        }
      } else {
        entries.push({
          type: "single",
          key: tab.key,
          label: tab.label,
          icon: tab.icon,
          tab
        });
      }
    });

    return entries;
  }

  function getRequestedTabKey() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const aba = params.get("aba") || "";
      return aba.startsWith("p-") ? aba.slice(2) : "";
    } catch (_) {
      return "";
    }
  }

  function init() {
    ensureViewport();
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-public-active", "sigaa-ux-tabbar-active");

    const info = extractLegacyInfo();
    const { tabs, isPortal: isPortalPage } = collectPortalStructure();
    const navEntries = buildNavEntries(tabs);

    const tabbarLinks = [];
    const drawerBtns = [];
    const navItemRefs = [];
    const dropdownItemRefs = [];
    let currentTabKey = "";

    const corpo = document.getElementById("corpo");

    function ensurePanelHeader(panel, title) {
      if (!panel) return;
      const directH3 = panel.querySelector(":scope > h3, :scope > h3.form-header, :scope > .sigaa-ux-sipac-pub-panel-header");
      if (directH3) return;
      const bar = document.createElement("div");
      bar.className = "sigaa-ux-sipac-pub-panel-header";
      bar.textContent = title;
      panel.prepend(bar);
    }

    function syncActiveIndicators(activeKey) {
      currentTabKey = activeKey;

      navItemRefs.forEach(({ entry, li }) => {
        const isCurrent =
          entry.type === "single"
            ? entry.key === activeKey
            : entry.key === activeKey || entry.items.some((item) => item.key === activeKey);
        li.classList.toggle("is-current", isCurrent);
      });

      dropdownItemRefs.forEach(({ key, subKey, btn }) => {
        const isCurrent = subKey ? false : key === activeKey;
        btn.classList.toggle("is-current", isCurrent);
      });

      tabbarLinks.forEach(({ key, el }) => {
        const isCurrent = key === activeKey;
        el.classList.toggle("is-active", isCurrent);
        if (isCurrent) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
      });

      drawerBtns.forEach(({ key, el }) => {
        el.classList.toggle("is-active", key === activeKey);
      });
    }

    function openDirectPanelLink(selector) {
      const link = document.querySelector(selector);
      if (!link) return false;
      const targetHref = (link.getAttribute("href") || "").trim();
      if (targetHref && targetHref !== "#" && !targetHref.startsWith("javascript:")) {
        window.location.assign(targetHref);
      } else {
        link.click();
      }
      return true;
    }

    function activateTabKey(key, shouldScroll) {
      if (key === "editais-atas") {
        const atasLink = document.querySelector('#p-editais-atas a[href*="listaEditais.do"]');
        const targetHref = (atasLink && atasLink.getAttribute("href")) || ATAS_URL;
        window.location.assign(targetHref);
        return;
      }

      if (key === "certidoes" && openDirectPanelLink("#p-certidoes a")) {
        return;
      }

      if (key === "documentos" && openDirectPanelLink("#p-documentos a")) {
        return;
      }

      if (!isPortalPage) {
        if (key === "assinaturas") {
          window.location.assign(LOGIN_URL);
          return;
        }
        window.location.assign(`${PORTAL_URL}?aba=p-${encodeURIComponent(key)}`);
        return;
      }

      const targetTab = tabs.find((t) => t.key === key);
      if (!targetTab) return;

      if (!targetTab.hasPanel) {
        if (targetTab.el) targetTab.el.click();
        return;
      }

      const menuContainer = document.getElementById("menu");
      if (menuContainer) {
        menuContainer.classList.remove("sigaa-ux-sipac-pub-menu-collapsed");
        menuContainer.hidden = false;
        menuContainer.style.removeProperty("display");
        menuContainer.style.removeProperty("height");
      }

      const slider = document.getElementById("opcoes-slider");
      if (slider) {
        slider.style.removeProperty("display");
        slider.style.removeProperty("opacity");
        slider.style.removeProperty("visibility");
        slider.style.removeProperty("left");
        slider.style.removeProperty("top");
        slider.style.removeProperty("width");
        slider.style.removeProperty("height");
        slider.style.removeProperty("margin-left");
        slider.style.removeProperty("transform");
      }

      const opcoes = document.getElementById("opcoes-modulo");
      if (opcoes) {
        opcoes.style.removeProperty("display");
        opcoes.style.removeProperty("opacity");
        opcoes.style.removeProperty("visibility");
        opcoes.style.removeProperty("height");
        Array.from(opcoes.querySelectorAll(".painel")).forEach((panel) => {
          const isCurrent = panel.id === `p-${key}`;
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
            ensurePanelHeader(panel, targetTab.label);
          }
        });
      }

      syncActiveIndicators(key);

      const noticiasBox = document.getElementById("noticias");
      if (noticiasBox) {
        noticiasBox.hidden = key !== "comunicados";
      }

      if (shouldScroll && corpo && typeof corpo.scrollIntoView === "function") {
        corpo.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    // 1. Cabeçalho institucional desktop (3 faixas idênticas à Home Pública do SIGAA)
    const header = document.getElementById("cabecalho");
    const container =
      document.getElementById("container-inner") ||
      document.getElementById("container") ||
      document.body;

    if (header) {
      Array.from(header.children).forEach((child) => {
        child.classList.add("sigaa-ux-sipac-pub-legacy-hidden");
      });
    }

    const shellHeader = document.createElement("div");
    shellHeader.className = "sigaa-ux-sipac-pub-shell-header";

    // Faixa 1: Topbar verde UFOPA
    const topbar = document.createElement("div");
    topbar.className = "sigaa-ux-sipac-pub-topbar";

    const brand = document.createElement("a");
    brand.className = "sigaa-ux-sipac-pub-brand";
    brand.href = PORTAL_CLASSIC_URL;
    brand.setAttribute("aria-label", "Ir para o início do Portal Público do SIPAC");

    const brandCopy = document.createElement("div");
    brandCopy.className = "sigaa-ux-sipac-pub-brand-copy";
    const brandTitle = document.createElement("span");
    brandTitle.className = "sigaa-ux-sipac-pub-brand-title";
    brandTitle.textContent = "UFOPA - SIPAC";
    const brandSub = document.createElement("span");
    brandSub.className = "sigaa-ux-sipac-pub-brand-subtitle";
    brandSub.textContent = "Sistema Integrado de Patrimônio, Administração e Contratos";
    brandCopy.append(brandTitle, brandSub);
    brand.append(buildBrandLogo("sigaa-ux-sipac-pub-brand-mark"), brandCopy);

    // Busca rápida
    const searchWrap = document.createElement("div");
    searchWrap.className = "sigaa-ux-sipac-pub-search";
    const searchField = document.createElement("div");
    searchField.className = "sigaa-ux-sipac-pub-search-field";

    const searchIcon = makeIcon("research", "sigaa-ux-sipac-pub-search-icon");
    const searchInput = document.createElement("input");
    searchInput.type = "search";
    searchInput.className = "sigaa-ux-sipac-pub-search-input";
    searchInput.placeholder = "Buscar no portal público (ex: processos, contratos)...";
    searchInput.setAttribute("aria-label", "Buscar consultas no portal público do SIPAC");
    searchInput.setAttribute("autocomplete", "off");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-sipac-pub-search-clear";
    clearBtn.setAttribute("aria-label", "Limpar busca");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close", ""));

    const resultsBox = document.createElement("div");
    resultsBox.className = "sigaa-ux-sipac-pub-search-results";
    resultsBox.hidden = true;

    function renderSearch(query) {
      const q = normalize(query);
      clearBtn.hidden = !q;
      resultsBox.textContent = "";
      if (!q) {
        resultsBox.hidden = true;
        return;
      }
      const matches = tabs.filter((item) => normalize(item.label).includes(q));
      if (!matches.length) {
        const empty = document.createElement("div");
        empty.className = "sigaa-ux-sipac-pub-search-empty";
        empty.textContent = "Nenhuma consulta encontrada.";
        resultsBox.appendChild(empty);
      } else {
        matches.forEach((item) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "sigaa-ux-sipac-pub-search-item";
          btn.append(
            makeIcon(item.icon, "sigaa-ux-sipac-pub-search-item-icon"),
            document.createTextNode(item.label)
          );
          btn.addEventListener("click", () => {
            resultsBox.hidden = true;
            searchInput.value = "";
            clearBtn.hidden = true;
            activateTabKey(item.key, true);
          });
          resultsBox.appendChild(btn);
        });
      }
      resultsBox.hidden = false;
    }

    searchInput.addEventListener("input", () => renderSearch(searchInput.value));
    searchInput.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        searchInput.value = "";
        renderSearch("");
      }
    });
    clearBtn.addEventListener("click", () => {
      searchInput.value = "";
      renderSearch("");
      searchInput.focus();
    });
    document.addEventListener("click", (event) => {
      if (!searchWrap.contains(event.target)) {
        resultsBox.hidden = true;
      }
    });

    searchField.append(searchIcon, searchInput, clearBtn);
    searchWrap.append(searchField, resultsBox);

    // Ferramentas (A+/A-, Tema, Login)
    const tools = document.createElement("div");
    tools.className = "sigaa-ux-sipac-pub-tools";

    if (Preferences && typeof Preferences.buildDrawerBar === "function") {
      const prefs = Preferences.buildDrawerBar();
      if (prefs) {
        prefs.classList.add("sigaa-ux-sipac-pub-prefs-inline");
        tools.appendChild(prefs);
      }
    }

    const loginBtn = document.createElement("a");
    loginBtn.className = "sigaa-ux-exit-link sigaa-ux-sipac-pub-login-btn";
    loginBtn.href = info.loginHref;
    loginBtn.setAttribute("aria-label", "Entrar no SIPAC");
    loginBtn.append(
      document.createTextNode("Login"),
      makeIcon("chevronRight", "sigaa-ux-sipac-pub-tool-icon")
    );
    tools.appendChild(loginBtn);

    topbar.append(brand, searchWrap, tools);

    // Faixa 2: Subbarra institucional + atalhos rápidos (sem marcação de ativo no desktop)
    const subbar = document.createElement("div");
    subbar.className = "sigaa-ux-sipac-pub-subbar";

    const identity = document.createElement("div");
    identity.className = "sigaa-ux-sipac-pub-identity";
    const instEl = document.createElement("span");
    instEl.className = "sigaa-ux-sipac-pub-institution";
    instEl.textContent = info.institution;
    identity.appendChild(instEl);
    if (info.date) {
      const dateBadge = document.createElement("span");
      dateBadge.className = "sigaa-ux-sipac-pub-date-badge";
      dateBadge.textContent = info.date;
      identity.appendChild(dateBadge);
    }

    const quickNav = document.createElement("nav");
    quickNav.className = "sigaa-ux-sipac-pub-quicklinks";
    quickNav.setAttribute("aria-label", "Atalhos do portal público do SIPAC");

    QUICK_TABS.forEach((entry) => {
      const link = document.createElement("a");
      link.className = "sigaa-ux-sipac-pub-quicklink";
      link.href = `${PORTAL_URL}?aba=p-${entry.key}`;
      link.append(
        makeIcon(entry.icon, "sigaa-ux-sipac-pub-quicklink-icon"),
        document.createTextNode(entry.label)
      );
      if (isPortalPage) {
        link.addEventListener("click", (event) => {
          event.preventDefault();
          activateTabKey(entry.key, false);
        });
      }
      quickNav.appendChild(link);
    });

    subbar.append(identity, quickNav);

    // Faixa 3: Barra Horizontal de Módulos (idêntica à .sigaa-ux-public-nav da Home SIGAA)
    const moduleNav = document.createElement("nav");
    moduleNav.className = "sigaa-ux-sipac-pub-nav";
    moduleNav.setAttribute("aria-label", "Módulos do portal público do SIPAC");

    const navList = document.createElement("ul");
    navList.className = "sigaa-ux-sipac-pub-nav-list";
    navList.setAttribute("role", "menubar");

    function closeAllDropdowns() {
      navList.querySelectorAll(".sigaa-ux-sipac-pub-nav-item.is-open").forEach((li) => {
        li.classList.remove("is-open");
        const b = li.querySelector(":scope > .sigaa-ux-sipac-pub-nav-btn");
        const d = li.querySelector(":scope > .sigaa-ux-sipac-pub-nav-dropdown");
        if (b) b.setAttribute("aria-expanded", "false");
        if (d) d.hidden = true;
      });
    }

    function openDropdown(li) {
      closeAllDropdowns();
      const b = li.querySelector(":scope > .sigaa-ux-sipac-pub-nav-btn");
      const d = li.querySelector(":scope > .sigaa-ux-sipac-pub-nav-dropdown");
      if (!b || !d) return;
      li.classList.add("is-open");
      b.setAttribute("aria-expanded", "true");
      d.hidden = false;
      d.classList.remove("is-align-right");
      const rect = d.getBoundingClientRect();
      if (rect.right > window.innerWidth - 12) {
        d.classList.add("is-align-right");
      }
    }

    navEntries.forEach((entry) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-sipac-pub-nav-item";
      li.setAttribute("role", "none");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-menu-control sigaa-ux-sipac-pub-nav-btn";
      btn.setAttribute("role", "menuitem");
      btn.append(
        makeIcon(entry.icon, "sigaa-ux-sipac-pub-nav-icon"),
        document.createTextNode(entry.label)
      );

      if (entry.type === "group") {
        const dropId = `sigaa-ux-sipac-drop-${entry.key}`;
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-controls", dropId);

        const dropdown = document.createElement("ul");
        dropdown.id = dropId;
        dropdown.className = "sigaa-ux-sipac-pub-nav-dropdown";
        dropdown.setAttribute("role", "menu");
        dropdown.hidden = true;

        entry.items.forEach((sub) => {
          const subLi = document.createElement("li");
          subLi.className = "sigaa-ux-sipac-pub-dropdown-li";
          subLi.setAttribute("role", "none");

          const subBtn = document.createElement("button");
          subBtn.type = "button";
          subBtn.className = "sigaa-ux-menu-control sigaa-ux-sipac-pub-dropdown-item";
          subBtn.setAttribute("role", "menuitem");
          subBtn.append(
            makeIcon(sub.icon, "sigaa-ux-sipac-pub-dropdown-icon"),
            document.createTextNode(sub.label)
          );
          subBtn.addEventListener("click", () => {
            closeAllDropdowns();
            if (sub.href) {
              window.location.assign(sub.href);
              return;
            }
            if (sub.linkEl) {
              sub.linkEl.click();
              return;
            }
            if (!isPortalPage && typeof sub.subIndex === "number") {
              window.location.assign(
                `${PORTAL_URL}?aba=p-${encodeURIComponent(sub.key)}&sub=${sub.subIndex}`
              );
              return;
            }
            activateTabKey(sub.key, false);
          });

          dropdownItemRefs.push({ key: sub.key, subKey: sub.subKey || "", btn: subBtn });
          subLi.appendChild(subBtn);
          dropdown.appendChild(subLi);
        });

        let closeTimer = 0;
        const cancelClose = () => {
          if (closeTimer) {
            clearTimeout(closeTimer);
            closeTimer = 0;
          }
        };
        const scheduleClose = () => {
          cancelClose();
          closeTimer = window.setTimeout(() => {
            closeAllDropdowns();
          }, 180);
        };

        btn.addEventListener("click", (event) => {
          event.stopPropagation();
          cancelClose();
          if (li.classList.contains("is-open")) closeAllDropdowns();
          else openDropdown(li);
        });
        li.addEventListener("mouseenter", () => {
          cancelClose();
          openDropdown(li);
        });
        li.addEventListener("mouseleave", scheduleClose);
        dropdown.addEventListener("mouseenter", cancelClose);
        dropdown.addEventListener("mouseleave", scheduleClose);

        li.append(btn, dropdown);
      } else {
        btn.addEventListener("click", () => {
          closeAllDropdowns();
          activateTabKey(entry.key, false);
        });
        li.appendChild(btn);
      }

      navItemRefs.push({ entry, li });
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

    // 2. Header Mobile + Drawer Lateral
    const mobileHeader = document.createElement("div");
    mobileHeader.className = "sigaa-ux-sipac-pub-mobile-header";

    const mobileBrand = document.createElement("a");
    mobileBrand.className = "sigaa-ux-sipac-pub-mobile-brand";
    mobileBrand.href = PORTAL_CLASSIC_URL;
    const mobileTitle = document.createElement("span");
    mobileTitle.className = "sigaa-ux-sipac-pub-mobile-title";
    mobileTitle.textContent = "UFOPA · SIPAC";
    mobileBrand.append(buildBrandLogo("sigaa-ux-sipac-pub-mobile-logo"), mobileTitle);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "sigaa-ux-sipac-pub-mobile-toggle";
    toggleBtn.setAttribute("aria-label", "Abrir menu do portal público do SIPAC");
    toggleBtn.setAttribute("aria-haspopup", "dialog");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-controls", DRAWER_ID);
    toggleBtn.appendChild(makeSvg("menu", ""));
    mobileHeader.append(mobileBrand, toggleBtn);

    const overlay = document.createElement("div");
    overlay.className = "sigaa-ux-drawer-overlay sigaa-ux-sipac-pub-drawer-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const drawer = document.createElement("aside");
    drawer.id = DRAWER_ID;
    drawer.className = "sigaa-ux-nav-drawer sigaa-ux-sipac-pub-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-hidden", "true");
    drawer.setAttribute("aria-label", "Menu de navegação do portal público do SIPAC");
    drawer.setAttribute("tabindex", "-1");

    const drawerHeader = document.createElement("div");
    drawerHeader.className = "sigaa-ux-drawer-header sigaa-ux-sipac-pub-drawer-header";
    const drawerTitle = document.createElement("h2");
    drawerTitle.className = "sigaa-ux-drawer-title sigaa-ux-sipac-pub-drawer-title";
    drawerTitle.textContent = "Navegação";
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sigaa-ux-drawer-close sigaa-ux-sipac-pub-drawer-close";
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
    drawerSearchInput.placeholder = "Buscar categoria ou item...";
    drawerSearchInput.setAttribute("aria-label", "Buscar no menu de navegação");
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
    drawerNav.setAttribute("aria-label", "Categorias do portal público do SIPAC");
    drawerNav.setAttribute("role", "list");

    const normalizeSearch = (value) =>
      String(value || "")
        .replace(/\s+/g, " ")
        .trim()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();

    let previousBodyOverflow = "";

    function closeDrawer() {
      drawer.classList.remove("sigaa-ux-nav-drawer--open", "is-open");
      drawer.setAttribute("aria-hidden", "true");
      overlay.classList.remove("sigaa-ux-drawer-overlay--visible", "is-visible");
      toggleBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = previousBodyOverflow;
    }

    function openDrawer() {
      previousBodyOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      drawer.classList.add("sigaa-ux-nav-drawer--open", "is-open");
      drawer.setAttribute("aria-hidden", "false");
      overlay.classList.add("sigaa-ux-drawer-overlay--visible", "is-visible");
      toggleBtn.setAttribute("aria-expanded", "true");
      drawerSearchInput.focus();
    }

    const categoryWrappers = [];
    let drawerCatSeq = 0;

    navEntries.forEach((entry) => {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-drawer-category-wrapper";
      wrapper.setAttribute("role", "listitem");
      wrapper.dataset.categoryLabel = normalizeSearch(entry.label);

      const catBtn = document.createElement("button");
      catBtn.type = "button";
      catBtn.className = "sigaa-ux-drawer-category";

      const catIcon = document.createElement("span");
      catIcon.className = "sigaa-ux-drawer-cat-icon";
      catIcon.setAttribute("aria-hidden", "true");
      catIcon.appendChild(makeIcon(entry.icon, "sigaa-ux-drawer-cat-svg"));

      const catLabel = document.createElement("span");
      catLabel.className = "sigaa-ux-drawer-cat-label";
      catLabel.textContent = entry.label;

      const hasSubmenu = Array.isArray(entry.items) && entry.items.length > 0;
      catBtn.append(catIcon, catLabel);

      if (!hasSubmenu) {
        catBtn.addEventListener("click", () => {
          closeDrawer();
          activateTabKey(entry.key, true);
        });
        drawerBtns.push({ key: entry.key, el: catBtn });
        wrapper.appendChild(catBtn);
        drawerNav.appendChild(wrapper);
        categoryWrappers.push({ wrapper, catBtn, submenu: null, subItems: [] });
        return;
      }

      const subId = `sigaa-ux-sipac-drawer-sub-${++drawerCatSeq}`;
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
      submenu.setAttribute("aria-label", `Opções de ${entry.label}`);

      const subItemRefs = [];
      entry.items.forEach((sub) => {
        const subBtn = document.createElement("button");
        subBtn.type = "button";
        subBtn.className = "sigaa-ux-drawer-submenu-item";
        subBtn.dataset.itemLabel = normalizeSearch(sub.label);

        const dot = document.createElement("span");
        dot.className = "sigaa-ux-drawer-submenu-dot";
        dot.setAttribute("aria-hidden", "true");

        const labelSpan = document.createElement("span");
        labelSpan.className = "sigaa-ux-drawer-submenu-label";
        labelSpan.textContent = sub.label;

        subBtn.append(dot, labelSpan);
        subBtn.addEventListener("click", () => {
          closeDrawer();
          if (sub.href) {
            window.location.assign(sub.href);
            return;
          }
          if (sub.linkEl) {
            sub.linkEl.click();
            return;
          }
          if (!isPortalPage && typeof sub.subIndex === "number") {
            window.location.assign(
              `${PORTAL_URL}?aba=p-${encodeURIComponent(sub.key)}&sub=${sub.subIndex}`
            );
            return;
          }
          activateTabKey(sub.key, true);
        });
        if (!sub.subKey) {
          drawerBtns.push({ key: sub.key, el: subBtn });
        }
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
    accountTitle.textContent = "Conta e acessos";

    const accountList = document.createElement("div");
    accountList.className = "sigaa-ux-drawer-account-list";

    const makeAccountAction = (label, iconKey, href) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-drawer-account-item";
      btn.dataset.accountLabel = normalizeSearch(label);

      const iconWrap = document.createElement("span");
      iconWrap.className = "sigaa-ux-drawer-account-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(makeIcon(iconKey, "sigaa-ux-drawer-account-svg"));

      const labelSpan = document.createElement("span");
      labelSpan.className = "sigaa-ux-drawer-account-label";
      labelSpan.textContent = label;

      btn.append(iconWrap, labelSpan);
      btn.addEventListener("click", () => {
        closeDrawer();
        window.location.assign(href);
      });
      return btn;
    };

    const accountItems = [
      makeAccountAction("Início do Portal Público", "home", PORTAL_CLASSIC_URL),
      makeAccountAction("Entrar no SIPAC", "shield", info.loginHref)
    ];
    accountItems.forEach((btn) => accountList.appendChild(btn));
    accountSection.append(accountTitle, accountList);
    drawerNav.appendChild(accountSection);

    function filterDrawer() {
      const query = normalizeSearch(drawerSearchInput.value);
      drawerSearchClear.hidden = !query;

      let visibleCount = 0;

      categoryWrappers.forEach(({ wrapper, catBtn, submenu, subItems }) => {
        if (!query) {
          wrapper.hidden = false;
          subItems.forEach((item) => {
            item.hidden = false;
          });
          if (submenu) {
            catBtn.setAttribute("aria-expanded", "false");
            submenu.classList.remove("sigaa-ux-drawer-submenu--open");
          }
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
          if (submenu) {
            catBtn.setAttribute("aria-expanded", "true");
            submenu.classList.add("sigaa-ux-drawer-submenu--open");
          }
        }
      });

      let visibleAccounts = 0;
      accountItems.forEach((btn) => {
        const matched = !query || (btn.dataset.accountLabel || "").includes(query);
        btn.hidden = !matched;
        if (matched) visibleAccounts += 1;
      });
      accountSection.hidden = visibleAccounts === 0;
      emptyMsg.hidden = visibleCount > 0 || visibleAccounts > 0;
    }

    drawerSearchInput.addEventListener("input", filterDrawer);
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
      if (drawer.classList.contains("is-open")) closeDrawer();
      else openDrawer();
    });
    closeBtn.addEventListener("click", closeDrawer);
    overlay.addEventListener("click", closeDrawer);
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) {
        closeDrawer();
        toggleBtn.focus();
      }
    });

    // 3. Tabbar Mobile (apenas mobile via mobile-tabbar.css)
    const tabbar = document.createElement("nav");
    tabbar.className = "sigaa-ux-tabbar sigaa-ux-sipac-pub-tabbar";
    tabbar.setAttribute("aria-label", "Navegação rápida do portal público do SIPAC");

    QUICK_TABS.forEach((entry) => {
      const link = document.createElement("a");
      link.className = "sigaa-ux-tabbar-item";
      link.href = `${PORTAL_URL}?aba=p-${entry.key}`;
      const iconWrap = makeIcon(entry.icon, "sigaa-ux-tabbar-icon");
      const label = document.createElement("span");
      label.className = "sigaa-ux-tabbar-label";
      label.textContent = entry.label;
      link.append(iconWrap, label);

      if (isPortalPage) {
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

    // 4. Ativa o painel apenas se houver ?aba=p-... na URL (caso contrário, exibe a home limpa idêntica ao SIGAA)
    const menuEl = document.getElementById("menu");
    const noticiasEl = document.getElementById("noticias");
    if (corpo && isPortalPage) {
      Array.from(corpo.children).forEach((child) => {
        if (child === menuEl || child === noticiasEl) return;
        const tag = (child.tagName || "").toLowerCase();
        if (tag === "script" || tag === "style" || tag === "link") return;
        const hasControl = Boolean(
          child.querySelector("input, select, textarea, button, table, a, img, h1, h2, h3, h4, form")
        );
        if (!hasControl && !cleanText(child)) {
          child.classList.add("sigaa-ux-sipac-pub-legacy-hidden");
        }
      });
    }
    if (noticiasEl && corpo) {
      noticiasEl.removeAttribute("style");
      if (menuEl && menuEl.parentElement === corpo) {
        menuEl.after(noticiasEl);
      } else {
        corpo.prepend(noticiasEl);
      }
    }

    if (isPortalPage) {
      const requested = getRequestedTabKey();
      const requestedTab = requested
        ? tabs.find((t) => t.key === requested && t.hasPanel)
        : tabs.find((t) => t.hasPanel) || null;
      const noticias = document.getElementById("noticias");
      if (noticias) {
        noticias.hidden = !requestedTab || requestedTab.key !== "comunicados";
      }

      if (requestedTab) {
        if (menuEl) {
          menuEl.classList.remove("sigaa-ux-sipac-pub-menu-collapsed");
          menuEl.hidden = false;
        }
        activateTabKey(requestedTab.key, false);
        try {
          const subParam = new URLSearchParams(window.location.search || "").get("sub");
          if (subParam !== null && requestedTab.key === "boletins") {
            const subIdx = Number.parseInt(subParam, 10);
            const subItems = getBoletinsSubItems();
            const targetSub = subItems.find((s) => s.subIndex === subIdx);
            if (targetSub && targetSub.linkEl) {
              targetSub.linkEl.click();
            }
          }
        } catch (_) {
          // ignore query parse errors
        }
        window.addEventListener("load", () => {
          if (currentTabKey) {
            activateTabKey(currentTabKey, false);
          }
        });
      } else if (menuEl) {
        menuEl.classList.add("sigaa-ux-sipac-pub-menu-collapsed");
        menuEl.hidden = true;
      }
    } else {
      const noticias = document.getElementById("noticias");
      if (noticias) {
        noticias.hidden = true;
      }
      const requested = getRequestedTabKey();
      if (requested) {
        syncActiveIndicators(requested);
      } else if (/visualizaBoletins\.do|consultarInformativos\.do|busca_informativo/i.test(window.location.href)) {
        syncActiveIndicators("boletins");
      } else if (
        /autenticidade/i.test(window.location.href) ||
        document.querySelector('form[action*="/public/jsp/autenticidade/"]')
      ) {
        syncActiveIndicators("documentos");
      }
    }

    const mapLegacyIconKey = (src, alt) => {
      const s = `${src || ""} ${alt || ""}`.toLowerCase();
      if (s.includes("lupa") || s.includes("visualizar ata") || s.includes("visualizar processo")) return "research";
      if (s.includes("monitor") || s.includes("mesa")) return "eye";
      if (s.includes("consulta") || s.includes("itens")) return "list";
      if (s.includes("download") || s.includes("baixar")) return "download";
      if (s.includes("calend")) return "calendar";
      return "fileText";
    };

    window.SigaaUX = window.SigaaUX || {};
    window.SigaaUX.SipacPublic = {
      makeIcon,
      cleanText,
      mapLegacyIconKey
    };

    // 5. Padronização compartilhada de subpáginas públicas: ícones de tabela, scroll e botão Voltar
    if (corpo && !isPortalPage) {
      corpo.querySelectorAll("table.listagem tbody td a img").forEach((img) => {
        const link = img.closest("a");
        if (!link || link.dataset.sigaaUxIconDone === "1") return;
        link.dataset.sigaaUxIconDone = "1";
        const label = img.title || img.alt || "Abrir";
        if (!link.getAttribute("aria-label")) link.setAttribute("aria-label", label);
        if (!link.getAttribute("title")) link.setAttribute("title", label);
        link.classList.add("sigaa-ux-sipac-pub-table-action");
        img.replaceWith(makeIcon(mapLegacyIconKey(img.getAttribute("src"), label), ""));
      });

      corpo.querySelectorAll("table.listagem").forEach((tbl) => {
        if (tbl.parentElement && tbl.parentElement.classList.contains("sigaa-ux-table-scroll")) {
          return;
        }
        const wrap = document.createElement("div");
        wrap.className = "sigaa-ux-table-scroll";
        tbl.parentNode.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      });

      corpo.querySelectorAll('a[href="/public"], a[href="/public/"], a[href="/public/index.jsf"]').forEach((homeLink) => {
        if (homeLink.getAttribute("onclick")) return;
        homeLink.setAttribute("href", PORTAL_CLASSIC_URL);
      });

      corpo.querySelectorAll("center").forEach((centerEl) => {
        const link = centerEl.querySelector('a[href*="/public"], a[href*="history.go"], a[href*="history.back"]');
        if (!link || !/voltar/i.test(cleanText(link))) return;
        centerEl.className = "sigaa-ux-sipac-pub-back-bar";
        link.classList.add("sigaa-ux-sipac-pub-back-btn");
        link.textContent = "";
        link.append(
          makeIcon("arrowLeft", ""),
          document.createTextNode("Voltar")
        );
      });
    }

    // 5. Garante rodapé sempre no fim do container
    const rodape = document.getElementById("rodape");
    if (rodape && container && rodape !== container.lastElementChild) {
      container.appendChild(rodape);
    }
  }

  init();
})();
