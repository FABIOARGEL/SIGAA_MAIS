/* SIGAA MAIS — SIPAC · Navegação Mobile (Sidebar Drawer + Bottom Tabbar) */

(() => {
  "use strict";

  if (!document.body || document.querySelector(".sigaa-ux-sipac-tabbar")) return;

  const { makeIcon } = SigaaUX.Icons;
  const header = document.querySelector("#info-sistema");
  if (!header) return;

  // 1. Botão hambúrguer no cabeçalho mobile
  const menuBtn = document.createElement("button");
  menuBtn.type = "button";
  menuBtn.className = "sigaa-ux-sipac-menu-btn";
  menuBtn.setAttribute("aria-label", "Abrir menu");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-controls", "sigaa-ux-sipac-drawer");
  menuBtn.appendChild(makeIcon("menu", "sigaa-ux-sipac-menu-icon"));
  header.appendChild(menuBtn);

  // 2. Backdrop + Sidebar Drawer
  const backdrop = document.createElement("div");
  backdrop.className = "sigaa-ux-sipac-backdrop";
  backdrop.hidden = true;

  const drawer = document.createElement("aside");
  drawer.id = "sigaa-ux-sipac-drawer";
  drawer.className = "sigaa-ux-sipac-drawer";
  drawer.setAttribute("aria-label", "Menu do SIPAC");
  drawer.hidden = true;

  const drawerHead = document.createElement("div");
  drawerHead.className = "sigaa-ux-sipac-drawer-head";

  const drawerTitle = document.createElement("span");
  drawerTitle.className = "sigaa-ux-sipac-drawer-title";
  drawerTitle.textContent = "NAVEGAÇÃO";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sigaa-ux-sipac-drawer-close";
  closeBtn.setAttribute("aria-label", "Fechar menu");
  closeBtn.appendChild(makeIcon("close", "sigaa-ux-sipac-close-icon"));
  drawerHead.append(drawerTitle, closeBtn);

  const drawerBody = document.createElement("div");
  drawerBody.className = "sigaa-ux-sipac-drawer-body";

  // Controles de acessibilidade (A+, A-, Tema) no padrão do Discente
  const prefs = window.SigaaUX && window.SigaaUX.Preferences;
  const a11yBar = prefs && typeof prefs.buildDrawerBar === "function" ? prefs.buildDrawerBar() : null;
  if (a11yBar) {
    drawerBody.appendChild(a11yBar);
  }

  // Busca no menu
  const searchWrap = document.createElement("div");
  searchWrap.className = "sigaa-ux-sipac-drawer-search";
  searchWrap.appendChild(makeIcon("research", "sigaa-ux-sipac-drawer-search-icon"));
  const searchInput = document.createElement("input");
  searchInput.type = "search";
  searchInput.className = "sigaa-ux-sipac-drawer-search-input";
  searchInput.placeholder = "Buscar categoria ou item...";
  searchInput.setAttribute("aria-label", "Buscar no menu do SIPAC");
  searchInput.setAttribute("autocomplete", "off");
  searchWrap.appendChild(searchInput);
  drawerBody.appendChild(searchWrap);

  // Links de navegação do drawer
  const navList = document.createElement("nav");
  navList.className = "sigaa-ux-sipac-drawer-nav";
  navList.setAttribute("aria-label", "Atalhos do SIPAC");

  const addDrawerLink = (href, label, iconKey, extraOnclick, external) => {
    const a = document.createElement("a");
    a.className = "sigaa-ux-sipac-drawer-link";
    a.href = href;
    if (extraOnclick) a.setAttribute("onclick", extraOnclick);
    if (external) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    a.appendChild(makeIcon(iconKey, "sigaa-ux-sipac-drawer-icon"));
    const span = document.createElement("span");
    span.textContent = label;
    a.appendChild(span);
    navList.appendChild(a);
  };

  document.querySelectorAll("#menu-usuario ul > li a").forEach((origLink) => {
    const label = (origLink.textContent || "").replace(/\s+/g, " ").trim();
    const lower = label.toLowerCase();
    let iconKey = "file";
    if (lower.includes("módulo")) iconKey = "app";
    else if (lower.includes("postal")) iconKey = "mail";
    else if (lower.includes("portal")) iconKey = "graduation";
    else if (lower.includes("senha")) iconKey = "shield";
    addDrawerLink(
      origLink.getAttribute("href") || "#",
      label,
      iconKey,
      origLink.getAttribute("onclick") || "",
      false
    );
  });

  addDrawerLink(
    "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf",
    "Voltar ao SIGAA",
    "arrowLeft",
    "",
    false
  );

  const helpLink = document.querySelector("#info-sistema span.ajuda a");
  if (helpLink) {
    addDrawerLink(helpLink.href, "Ajuda?", "helpCircle", "", true);
  }

  const menuSlot = document.createElement("div");
  menuSlot.className = "sigaa-ux-sipac-drawer-menu-slot";
  drawerBody.appendChild(menuSlot);

  const shortcutsTitle = document.createElement("div");
  shortcutsTitle.className = "sigaa-ux-sipac-drawer-section";
  shortcutsTitle.textContent = "Atalhos";
  drawerBody.appendChild(shortcutsTitle);

  const sipacMenu = window.SigaaUX && window.SigaaUX.SipacMenu;

  const normalizeText = (value) =>
    String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim()
      .toLowerCase();

  const filterDrawerItems = (query) => {
    const q = normalizeText(query);
    menuSlot.querySelectorAll(".sigaa-ux-sipac-drawer-nav--categories > .sigaa-ux-sipac-drawer-group").forEach((group) => {
      const summaryText = normalizeText(group.querySelector(":scope > summary")?.textContent);
      const allLinks = Array.from(group.querySelectorAll(".sigaa-ux-sipac-drawer-sublink"));
      const subGroups = Array.from(group.querySelectorAll(".sigaa-ux-sipac-drawer-group--nested"));

      if (!q) {
        group.hidden = false;
        group.open = false;
        allLinks.forEach((lnk) => { lnk.hidden = false; });
        subGroups.forEach((sg) => { sg.hidden = false; sg.open = false; });
        return;
      }

      const groupMatches = summaryText.includes(q);
      let anyMatch = false;

      subGroups.forEach((sg) => {
        const sgTitle = normalizeText(sg.querySelector(":scope > summary")?.textContent);
        const sgMatches = groupMatches || sgTitle.includes(q);
        const sgLinks = Array.from(sg.querySelectorAll(".sigaa-ux-sipac-drawer-sublink"));
        let sgChildMatch = false;
        sgLinks.forEach((lnk) => {
          const match = sgMatches || normalizeText(lnk.textContent).includes(q);
          lnk.hidden = !match;
          if (match) sgChildMatch = true;
        });
        sg.hidden = !(sgMatches || sgChildMatch);
        sg.open = !sg.hidden;
        if (!sg.hidden) anyMatch = true;
      });

      const directLinks = Array.from(group.querySelectorAll(":scope > .sigaa-ux-sipac-drawer-sublist > .sigaa-ux-sipac-drawer-sublink"));
      directLinks.forEach((lnk) => {
        const match = groupMatches || normalizeText(lnk.textContent).includes(q);
        lnk.hidden = !match;
        if (match) anyMatch = true;
      });

      group.hidden = !(groupMatches || anyMatch);
      group.open = !group.hidden;
    });

    let visibleShortcuts = 0;
    navList.querySelectorAll(".sigaa-ux-sipac-drawer-link").forEach((lnk) => {
      const hide = Boolean(q) && !normalizeText(lnk.textContent).includes(q);
      lnk.hidden = hide;
      if (!hide) visibleShortcuts += 1;
    });
    shortcutsTitle.hidden = Boolean(q) && visibleShortcuts === 0;
  };

  searchInput.addEventListener("input", () => filterDrawerItems(searchInput.value));

  const renderMenuSection = (menuItems) => {
    if (!menuItems || !menuItems.length || menuSlot.childElementCount) return;

    const menuList = document.createElement("nav");
    menuList.className = "sigaa-ux-sipac-drawer-nav sigaa-ux-sipac-drawer-nav--categories";
    menuList.setAttribute("aria-label", "Menu do Portal do Aluno");

    const buildLink = (item, className, iconKey, iconClass, isSubitem) => {
      const a = document.createElement("a");
      a.className = className;
      a.href = "#";
      if (isSubitem) {
        const dot = document.createElement("span");
        dot.className = "sigaa-ux-sipac-drawer-dot";
        dot.setAttribute("aria-hidden", "true");
        a.appendChild(dot);
      } else {
        a.appendChild(makeIcon(iconKey, iconClass));
      }
      const span = document.createElement("span");
      span.textContent = item.label;
      a.appendChild(span);
      a.addEventListener("click", (event) => {
        event.preventDefault();
        sipacMenu.activate(item);
      });
      return a;
    };

    const renderItems = (items, container, nested) => {
      items.forEach((item) => {
        const iconKey = sipacMenu.iconKeyFor(item.label, nested ? "file" : "app");
        if (!item.children.length) {
          if (!item.href) return;
          container.appendChild(
            buildLink(
              item,
              nested ? "sigaa-ux-sipac-drawer-sublink" : "sigaa-ux-sipac-drawer-link",
              iconKey,
              "sigaa-ux-sipac-drawer-icon",
              nested
            )
          );
          return;
        }
        const group = document.createElement("details");
        group.className = nested
          ? "sigaa-ux-sipac-drawer-group sigaa-ux-sipac-drawer-group--nested"
          : "sigaa-ux-sipac-drawer-group";
        const summary = document.createElement("summary");
        const label = document.createElement("span");
        label.textContent = item.label;
        if (nested) {
          const dot = document.createElement("span");
          dot.className = "sigaa-ux-sipac-drawer-dot";
          dot.setAttribute("aria-hidden", "true");
          summary.append(
            dot,
            label,
            makeIcon("chevronDown", "sigaa-ux-sipac-drawer-group-caret")
          );
        } else {
          summary.append(
            makeIcon(iconKey, "sigaa-ux-sipac-drawer-icon"),
            label,
            makeIcon("chevronDown", "sigaa-ux-sipac-drawer-group-caret")
          );
        }
        const sub = document.createElement("div");
        sub.className = "sigaa-ux-sipac-drawer-sublist";
        renderItems(item.children, sub, true);
        group.append(summary, sub);
        container.appendChild(group);
      });
    };

    renderItems(menuItems, menuList, false);
    menuSlot.appendChild(menuList);
    if (searchInput.value) filterDrawerItems(searchInput.value);
  };

  if (sipacMenu) {
    const menuItems = sipacMenu.read();
    if (menuItems.length) {
      renderMenuSection(menuItems);
    } else if (typeof sipacMenu.readAsync === "function") {
      sipacMenu.readAsync().then(renderMenuSection);
    }
  }

  drawerBody.appendChild(navList);

  const exitOrig = document.querySelector("#info-sistema .sair-sistema a");
  if (exitOrig) {
    const exitBtn = document.createElement("a");
    exitBtn.className = "sigaa-ux-sipac-drawer-link sigaa-ux-sipac-drawer-exit";
    exitBtn.href = exitOrig.getAttribute("href") || "/sipac/logoff.do";
    exitBtn.appendChild(makeIcon("close", "sigaa-ux-sipac-drawer-icon"));
    const exitLabel = document.createElement("span");
    exitLabel.textContent = "Sair";
    exitBtn.appendChild(exitLabel);
    navList.appendChild(exitBtn);
  }
  drawer.append(drawerHead, drawerBody);

  const toggleDrawer = (open) => {
    const isOpen = typeof open === "boolean" ? open : drawer.hidden;
    drawer.hidden = !isOpen;
    backdrop.hidden = !isOpen;
    drawer.classList.toggle("is-open", isOpen);
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    document.body.classList.toggle("sigaa-ux-sipac-drawer-open", isOpen);
  };

  menuBtn.addEventListener("click", () => toggleDrawer(true));
  closeBtn.addEventListener("click", () => toggleDrawer(false));
  backdrop.addEventListener("click", () => toggleDrawer(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) toggleDrawer(false);
  });

  // 3. Bottom Tabbar (padrão SIGAA: Início · Turmas · Buscar · Notas · Perfil)
  const tabbar = document.createElement("nav");
  tabbar.className = "sigaa-ux-sipac-tabbar";
  tabbar.setAttribute("aria-label", "Navegação principal");

  const SIGAA_BASE = "https://sigaa.ufopa.edu.br";
  const tabs = [
    {
      href: `${SIGAA_BASE}/sigaa/portais/discente/discente.jsf`,
      label: "Início",
      icon: "building"
    },
    {
      href: `${SIGAA_BASE}/sigaa/portais/discente/turmas.jsf`,
      label: "Turmas",
      icon: "graduation"
    },
    {
      href: `${SIGAA_BASE}/sigaa/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervo.jsf`,
      label: "Buscar",
      icon: "research",
      isCenter: true
    },
    {
      href: `${SIGAA_BASE}/sigaa/portais/discente/discente.jsf`,
      label: "Notas",
      icon: "clipboard"
    },
    {
      href: `${SIGAA_BASE}/sigaa/portais/discente/perfil.jsf`,
      label: "Perfil",
      icon: "user"
    }
  ];

  tabs.forEach((tab) => {
    const a = document.createElement("a");
    a.className = "sigaa-ux-sipac-tab";
    if (tab.isCenter) a.classList.add("is-center");
    a.href = tab.href;
    const iconWrap = makeIcon(tab.icon, "sigaa-ux-sipac-tab-icon");
    a.appendChild(iconWrap);
    const lbl = document.createElement("span");
    lbl.textContent = tab.label;
    a.appendChild(lbl);
    tabbar.appendChild(a);
  });

  document.body.append(backdrop, drawer, tabbar);
})();
