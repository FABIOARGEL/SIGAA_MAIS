/* =============================================================================
   SIGAA UX — Tab Bar Mobile Global (Discente + Subpáginas + AVA)
   5 botões no mobile: Início · Turmas/AVA · Pesquisar · Notas · Perfil (foto)
   ============================================================================= */

(() => {
  "use strict";

  const PROFILE_CACHE_KEY = "sigaa_ux_discente_profile_cache_v1";
  const CLASSES_CACHE_KEY = "sigaa_ux_discente_classes_cache_v1";
  const PENDING_CLASS_KEY = "sigaa_ux_pending_class_v1";
  const IS_SIGAA_ORIGIN = window.location.hostname === "sigaa.ufopa.edu.br";
  const SIGAA_ORIGIN = IS_SIGAA_ORIGIN ? "" : "https://sigaa.ufopa.edu.br";
  const HOME_URL = SIGAA_ORIGIN + "/sigaa/portais/discente/discente.jsf";
  const CLASSES_URL = SIGAA_ORIGIN + "/sigaa/portais/discente/turmas.jsf";
  const PROFILE_URL = SIGAA_ORIGIN + "/sigaa/portais/discente/perfil.jsf";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

  let activeMode = "";
  let sheetEl = null;
  let backdropEl = null;
  let tabbarEl = null;

  function readStorage(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (_) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // ignora quota/storage indisponível
    }
  }

  function normalize(text) {
    return String(text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function harvestProfileCache() {
    if (!IS_SIGAA_ORIGIN) return readStorage(PROFILE_CACHE_KEY) || {};
    const profileBox = safeQuery("#perfil-docente");
    const userInfo = safeQuery("#info-usuario");
    if (!profileBox && !userInfo) return readStorage(PROFILE_CACHE_KEY) || {};

    const existing = readStorage(PROFILE_CACHE_KEY) || {};
    const photoEl = safeQuery("#perfil-docente .foto img");
    const photoSrc = photoEl && photoEl.getAttribute("src") ? photoEl.src : "";
    const validPhoto = photoSrc && !photoSrc.includes("no_picture") ? photoSrc : existing.photoUrl || "";

    const rawName =
      (safeQuery("#info-usuario .usuario span")?.textContent ||
        safeQuery("#perfil-docente p.info-docente, #perfil-docente strong, #perfil-docente b")?.textContent ||
        existing.name ||
        "Discente")
        .replace(/\s+/g, " ")
        .trim();

    const unitText =
      (safeQuery("#info-usuario .unidade")?.textContent || existing.unit || "")
        .replace(/\s+/g, " ")
        .trim();

    const logoutLink = safeQuery('#info-sistema .sair-sistema a, a[href*="logOff"]');
    const logoutHref = logoutLink && logoutLink.getAttribute("href") ? logoutLink.href : existing.logoutUrl || LOGOUT_URL;

    const data = {
      name: rawName,
      unit: unitText,
      photoUrl: validPhoto,
      logoutUrl: logoutHref
    };
    writeStorage(PROFILE_CACHE_KEY, data);
    return data;
  }

  function harvestClassesCache() {
    const table = safeQuery("#turmas-portal table, table.turmas-portal");
    if (!table) return readStorage(CLASSES_CACHE_KEY) || [];

    const items = [];
    safeQueryAll("tbody tr", table).forEach((tr) => {
      const link = safeQuery("td.descricao a, a[onclick*='jsfcljs']", tr);
      if (!link) return;
      const name = (link.textContent || "").replace(/\s+/g, " ").trim();
      if (!name) return;
      const cells = safeQueryAll("td", tr);
      const local = cells[1] ? cells[1].textContent.replace(/\s+/g, " ").trim() : "";
      const schedule = cells[2] ? cells[2].textContent.replace(/\s+/g, " ").trim() : "";
      items.push({
        name,
        local,
        schedule,
        linkId: link.id || ""
      });
    });

    if (items.length) writeStorage(CLASSES_CACHE_KEY, items);
    return items.length ? items : readStorage(CLASSES_CACHE_KEY) || [];
  }

  function buildIconSpan(key) {
    if (makeIcon) return makeIcon(key, "sigaa-ux-tabbar-icon");
    const span = document.createElement("span");
    span.className = "sigaa-ux-tabbar-icon";
    return span;
  }

  function createAvatarNode(profile) {
    if (profile && profile.photoUrl) {
      const img = document.createElement("img");
      img.className = "sigaa-ux-tabbar-avatar";
      img.src = profile.photoUrl;
      img.alt = "";
      img.addEventListener("error", () => {
        const fallback = buildIconSpan("user");
        img.replaceWith(fallback);
      }, { once: true });
      return img;
    }
    return buildIconSpan("user");
  }

  function closeSheet() {
    activeMode = "";
    if (sheetEl) {
      sheetEl.removeAttribute("data-open");
      sheetEl.classList.remove("is-top");
    }
    if (backdropEl) backdropEl.removeAttribute("data-open");
    if (tabbarEl) {
      safeQueryAll("[data-tab-mode]", tabbarEl).forEach((btn) => {
        btn.setAttribute("aria-expanded", "false");
      });
    }
  }

  function ensureSheet() {
    if (sheetEl && backdropEl) return;

    backdropEl = document.createElement("div");
    backdropEl.className = "sigaa-ux-tabbar-backdrop";
    backdropEl.addEventListener("click", closeSheet);

    sheetEl = document.createElement("section");
    sheetEl.className = "sigaa-ux-tabbar-sheet";
    sheetEl.setAttribute("role", "dialog");
    sheetEl.setAttribute("aria-modal", "true");
    sheetEl.setAttribute("aria-labelledby", "sigaa-ux-tabbar-sheet-title");

    const head = document.createElement("div");
    head.className = "sigaa-ux-tabbar-sheet-head";

    const title = document.createElement("h2");
    title.id = "sigaa-ux-tabbar-sheet-title";
    title.className = "sigaa-ux-tabbar-sheet-title";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sigaa-ux-tabbar-sheet-close";
    closeBtn.setAttribute("aria-label", "Fechar");
    closeBtn.appendChild(makeIcon ? makeIcon("close") : document.createTextNode("×"));
    closeBtn.addEventListener("click", closeSheet);

    head.append(title, closeBtn);

    const body = document.createElement("div");
    body.className = "sigaa-ux-tabbar-sheet-body";

    sheetEl.append(head, body);
    document.body.append(backdropEl, sheetEl);
  }

  function openClassEntry(cls) {
    const targetName = cls && cls.name ? cls.name : "";
    if (cls && cls.linkId) {
      const liveLink = document.getElementById(cls.linkId);
      if (liveLink) {
        closeSheet();
        liveLink.click();
        return;
      }
    }
    if (targetName) {
      const liveMatch = safeQueryAll("#turmas-portal td.descricao a").find(
        (a) => normalize(a.textContent) === normalize(targetName)
      );
      if (liveMatch) {
        closeSheet();
        liveMatch.click();
        return;
      }
      try {
        window.sessionStorage.setItem(PENDING_CLASS_KEY, targetName);
      } catch (_) {}
    }
    window.location.assign(HOME_URL + "?sigaa_ux_turma=" + Date.now());
  }

  function processPendingClassRedirect() {
    let pending = "";
    try {
      pending = window.sessionStorage.getItem(PENDING_CLASS_KEY) || "";
      if (!pending) return;
      const liveMatch = safeQueryAll("#turmas-portal td.descricao a").find(
        (a) => normalize(a.textContent) === normalize(pending)
      );
      if (liveMatch) {
        window.sessionStorage.removeItem(PENDING_CLASS_KEY);
        window.setTimeout(() => liveMatch.click(), 60);
      }
    } catch (_) {}
  }

  function renderClassesSheet(body) {
    const classes = harvestClassesCache();
    const list = document.createElement("div");
    list.className = "sigaa-ux-tabbar-list";

    if (classes.length) {
      classes.forEach((cls) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sigaa-ux-tabbar-list-btn";

        const main = document.createElement("span");
        main.className = "sigaa-ux-tabbar-list-main";

        const t = document.createElement("span");
        t.className = "sigaa-ux-tabbar-list-title";
        t.textContent = cls.name;

        const sub = document.createElement("span");
        sub.className = "sigaa-ux-tabbar-list-sub";
        sub.textContent = [cls.local, cls.schedule].filter(Boolean).join(" · ") || "Acessar Turma Virtual";

        main.append(t, sub);
        btn.append(main);
        if (makeIcon) btn.appendChild(makeIcon("chevron"));
        btn.addEventListener("click", () => openClassEntry(cls));
        list.appendChild(btn);
      });
    } else {
      const empty = document.createElement("p");
      empty.className = "sigaa-ux-tabbar-empty";
      empty.textContent = "Acesse o Portal do Discente para carregar suas turmas do semestre.";
      body.appendChild(empty);
    }

    const allLink = document.createElement("a");
    allLink.className = "sigaa-ux-tabbar-list-btn";
    allLink.href = CLASSES_URL;
    const allMain = document.createElement("span");
    allMain.className = "sigaa-ux-tabbar-list-main";
    const allTitle = document.createElement("span");
    allTitle.className = "sigaa-ux-tabbar-list-title";
    allTitle.textContent = "Ver todas as turmas";
    allMain.appendChild(allTitle);
    allLink.appendChild(allMain);
    if (makeIcon) allLink.appendChild(makeIcon("externalLink"));
    list.appendChild(allLink);

    body.appendChild(list);
  }

  function openSearchDrawer() {
    closeSheet();

    const avaToggle = safeQuery(
      '.sigaa-ux-ava-toolbar-button[data-ava-toggle="sigaa-ux-ava-menu-open"], #toggleEsquerda'
    );
    if (document.body.classList.contains("sigaa-ux-ava-active") && avaToggle) {
      if (!document.body.classList.contains("sigaa-ux-ava-menu-open")) {
        avaToggle.click();
      }
      const focusAvaSearch = () => {
        const input = safeQuery("#barraEsquerda .sigaa-ux-ava-drawer-search-input");
        if (input) {
          input.focus();
          if (typeof input.select === "function") input.select();
        }
      };
      window.requestAnimationFrame(() => window.setTimeout(focusAvaSearch, 60));
      return;
    }

    const mobileNav = window.SigaaUX && window.SigaaUX.MobileNav;
    if (mobileNav && typeof mobileNav.openDrawer === "function") {
      mobileNav.openDrawer();
      const focusDrawerSearch = () => {
        const input = safeQuery(".sigaa-ux-nav-drawer .sigaa-ux-drawer-search-input");
        if (input) {
          input.focus();
          if (typeof input.select === "function") input.select();
        }
      };
      window.requestAnimationFrame(() => window.setTimeout(focusDrawerSearch, 60));
      return;
    }

    if (avaToggle) {
      if (!document.body.classList.contains("sigaa-ux-ava-menu-open")) {
        avaToggle.click();
      }
      const focusAvaSearch = () => {
        const input = safeQuery("#barraEsquerda .sigaa-ux-ava-drawer-search-input");
        if (input) {
          input.focus();
          if (typeof input.select === "function") input.select();
        }
      };
      window.requestAnimationFrame(() => window.setTimeout(focusAvaSearch, 60));
      return;
    }

    const menuToggle = safeQuery(".sigaa-ux-mobile-menu-toggle");
    if (menuToggle) menuToggle.click();
  }

  function openSheet(mode) {
    ensureSheet();
    if (activeMode === mode) {
      closeSheet();
      return;
    }

    activeMode = mode;
    const titleEl = safeQuery("#sigaa-ux-tabbar-sheet-title", sheetEl);
    const bodyEl = safeQuery(".sigaa-ux-tabbar-sheet-body", sheetEl);
    bodyEl.replaceChildren();

    if (mode === "classes") {
      titleEl.textContent = "Turmas do Semestre";
      sheetEl.classList.remove("is-top");
      renderClassesSheet(bodyEl);
    }

    backdropEl.setAttribute("data-open", "1");
    sheetEl.setAttribute("data-open", "1");
    safeQueryAll("[data-tab-mode]", tabbarEl).forEach((btn) => {
      btn.setAttribute("aria-expanded", btn.dataset.tabMode === mode ? "true" : "false");
    });
  }

  function openGradesShortcut() {
    const MenuSearch = window.SigaaUX && window.SigaaUX.MenuSearch;
    if (MenuSearch && typeof MenuSearch.flattenMatches === "function") {
      const matches = [
        ...MenuSearch.flattenMatches("consultar minhas notas"),
        ...MenuSearch.flattenMatches("consultar notas"),
        ...MenuSearch.flattenMatches("boletim"),
        ...MenuSearch.flattenMatches("notas")
      ];
      const best =
        matches.find((m) => normalize(m.label) === "consultar minhas notas") ||
        matches.find((m) => normalize(m.label) === "consultar notas") ||
        matches.find((m) => normalize(m.label).includes("minhas notas")) ||
        matches[0];
      if (best && best.action) {
        MenuSearch.triggerAction(best.action, best.formName);
        return;
      }
    }
    window.location.assign(HOME_URL);
  }

  function buildTabbar() {
    if (safeQuery(".sigaa-ux-tabbar")) return;

    const profile = harvestProfileCache();
    harvestClassesCache();

    const path = window.location.pathname || "";
    const isAva = Boolean(safeQuery("#baseLayout #formAva") || path.includes("/ava/"));
    const isHome = !isAva && path.includes("/portais/discente/discente.jsf");
    const isProfile = path.includes("/portais/discente/perfil.jsf");

    tabbarEl = document.createElement("nav");
    tabbarEl.className = "sigaa-ux-tabbar";
    tabbarEl.setAttribute("aria-label", "Atalhos rápidos mobile");

    // 1. Início
    const homeLink = document.createElement("a");
    homeLink.className = "sigaa-ux-tabbar-item" + (isHome ? " is-active" : "");
    homeLink.href = HOME_URL;
    homeLink.setAttribute("aria-label", "Início");
    homeLink.appendChild(buildIconSpan("home"));
    const homeLabel = document.createElement("span");
    homeLabel.className = "sigaa-ux-tabbar-label";
    homeLabel.textContent = "Início";
    homeLink.appendChild(homeLabel);

    // 2. Turmas / AVA
    const classesBtn = document.createElement("button");
    classesBtn.type = "button";
    classesBtn.className = "sigaa-ux-tabbar-item" + (isAva ? " is-active" : "");
    classesBtn.dataset.tabMode = "classes";
    classesBtn.setAttribute("aria-expanded", "false");
    classesBtn.setAttribute("aria-label", "Turmas do AVA");
    classesBtn.appendChild(buildIconSpan("graduation"));
    const classesLabel = document.createElement("span");
    classesLabel.className = "sigaa-ux-tabbar-label";
    classesLabel.textContent = "Turmas";
    classesBtn.appendChild(classesLabel);
    classesBtn.addEventListener("click", () => openSheet("classes"));

    // 3. Pesquisar (centro — abre a gaveta do menu com foco na busca)
    const searchBtn = document.createElement("button");
    searchBtn.type = "button";
    searchBtn.className = "sigaa-ux-tabbar-item is-search";
    searchBtn.setAttribute("aria-label", "Buscar no menu");
    searchBtn.appendChild(buildIconSpan("research"));
    const searchLabel = document.createElement("span");
    searchLabel.className = "sigaa-ux-tabbar-label";
    searchLabel.textContent = "Buscar";
    searchBtn.appendChild(searchLabel);
    searchBtn.addEventListener("click", openSearchDrawer);

    // 4. Notas
    const gradesBtn = document.createElement("button");
    gradesBtn.type = "button";
    gradesBtn.className = "sigaa-ux-tabbar-item";
    gradesBtn.setAttribute("aria-label", "Consultar Notas");
    gradesBtn.appendChild(buildIconSpan("clipboardCheck"));
    const gradesLabel = document.createElement("span");
    gradesLabel.className = "sigaa-ux-tabbar-label";
    gradesLabel.textContent = "Notas";
    gradesBtn.appendChild(gradesLabel);
    gradesBtn.addEventListener("click", openGradesShortcut);

    // 5. Perfil (fotinha redonda — acesso direto ao perfil)
    const profileLink = document.createElement("a");
    profileLink.className = "sigaa-ux-tabbar-item" + (isProfile ? " is-active" : "");
    profileLink.href = PROFILE_URL;
    profileLink.setAttribute("aria-label", "Perfil do usuário");
    profileLink.appendChild(createAvatarNode(profile));
    const profileLabel = document.createElement("span");
    profileLabel.className = "sigaa-ux-tabbar-label";
    profileLabel.textContent = "Perfil";
    profileLink.appendChild(profileLabel);

    tabbarEl.append(homeLink, classesBtn, searchBtn, gradesBtn, profileLink);
    document.body.appendChild(tabbarEl);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && activeMode) {
        closeSheet();
      }
    });
  }

  function init() {
    if (!document.body) return;
    if (document.body.dataset.sigaaUxTabbarReady === "1") return;
    const host = window.location.hostname;
    const path = window.location.pathname || "";
    const isAllowedHost =
      host === "sigaa.ufopa.edu.br" ||
      host === "sipac.ufopa.edu.br" ||
      (host === "sigadmin.ufopa.edu.br" && path.includes("/cxpostal/"));
    if (!isAllowedHost) return;
    if (path.includes("/portais/docente/") || path.includes("verTelaLogin.do") || path.includes("verMenuPrincipal.do")) return;
    if (safeQuery("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return;
    if (!safeQuery("#cabecalho, #info-sistema, #baseLayout")) return;

    document.body.dataset.sigaaUxTabbarReady = "1";
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-tabbar-active");

    buildTabbar();
    processPendingClassRedirect();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
