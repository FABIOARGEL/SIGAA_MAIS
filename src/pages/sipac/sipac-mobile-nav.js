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
  drawerTitle.textContent = "UFOPA · SIPAC";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sigaa-ux-sipac-drawer-close";
  closeBtn.setAttribute("aria-label", "Fechar menu");
  closeBtn.appendChild(makeIcon("close", "sigaa-ux-sipac-close-icon"));
  drawerHead.append(drawerTitle, closeBtn);

  const drawerBody = document.createElement("div");
  drawerBody.className = "sigaa-ux-sipac-drawer-body";

  // Dados do usuário
  const userName = document.querySelector("#info-usuario .usuario")?.textContent?.trim() || "";
  const unitLinkEl = document.querySelector("#info-usuario .unidade a");
  const unitText = document.querySelector("#info-usuario .unidade")?.textContent?.replace(/\s+/g, " ").trim() || "";
  const budgetText = document.querySelector("#info-usuario .orcamento")?.textContent?.replace(/\s+/g, " ").trim() || "";

  if (userName || unitText) {
    const userCard = document.createElement("div");
    userCard.className = "sigaa-ux-sipac-drawer-user";

    if (userName) {
      const nameEl = document.createElement("div");
      nameEl.className = "sigaa-ux-sipac-drawer-name";
      nameEl.textContent = userName;
      userCard.appendChild(nameEl);
    }

    if (unitText) {
      if (unitLinkEl) {
        const uLink = document.createElement("a");
        uLink.className = "sigaa-ux-sipac-drawer-unit";
        uLink.href = unitLinkEl.getAttribute("href") || "/sipac/alteraUnidade.do?acao=7";
        uLink.textContent = unitText;
        userCard.appendChild(uLink);
      } else {
        const uDiv = document.createElement("div");
        uDiv.className = "sigaa-ux-sipac-drawer-unit";
        uDiv.textContent = unitText;
        userCard.appendChild(uDiv);
      }
    }

    if (budgetText) {
      const budgetEl = document.createElement("div");
      budgetEl.className = "sigaa-ux-sipac-drawer-budget";
      budgetEl.textContent = budgetText;
      userCard.appendChild(budgetEl);
    }

    drawerBody.appendChild(userCard);
  }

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

  if (document.body.classList.contains("sigaa-ux-sipac-portal-aluno-active")) {
    addDrawerLink(
      "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf",
      "Voltar ao SIGAA",
      "arrowLeft",
      "",
      false
    );
  }

  const helpLink = document.querySelector("#info-sistema span.ajuda a");
  if (helpLink) {
    addDrawerLink(helpLink.href, "Ajuda?", "helpCircle", "", true);
  }

  const sipacMenu = window.SigaaUX && window.SigaaUX.SipacMenu;
  const menuItems = sipacMenu ? sipacMenu.read() : [];
  if (menuItems.length) {
    const menuTitle = document.createElement("div");
    menuTitle.className = "sigaa-ux-sipac-drawer-section";
    menuTitle.textContent = "Menu";
    const menuList = document.createElement("nav");
    menuList.className = "sigaa-ux-sipac-drawer-nav";
    menuList.setAttribute("aria-label", "Menu do Portal do Aluno");

    const buildLink = (item, className, iconKey, iconClass) => {
      const a = document.createElement("a");
      a.className = className;
      a.href = "#";
      a.appendChild(makeIcon(iconKey, iconClass));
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
              "sigaa-ux-sipac-drawer-icon"
            )
          );
          return;
        }
        const group = document.createElement("details");
        group.className = "sigaa-ux-sipac-drawer-group";
        const summary = document.createElement("summary");
        const label = document.createElement("span");
        label.textContent = item.label;
        summary.append(
          makeIcon(iconKey, "sigaa-ux-sipac-drawer-icon"),
          label,
          makeIcon("chevronDown", "sigaa-ux-sipac-drawer-group-caret")
        );
        const sub = document.createElement("div");
        sub.className = "sigaa-ux-sipac-drawer-sublist";
        renderItems(item.children, sub, true);
        group.append(summary, sub);
        container.appendChild(group);
      });
    };

    renderItems(menuItems, menuList, false);

    drawerBody.append(menuTitle, menuList);
    const shortcutsTitle = document.createElement("div");
    shortcutsTitle.className = "sigaa-ux-sipac-drawer-section";
    shortcutsTitle.textContent = "Atalhos";
    drawerBody.appendChild(shortcutsTitle);
  }

  drawerBody.appendChild(navList);

  const exitOrig = document.querySelector("#info-sistema .sair-sistema a");
  if (exitOrig) {
    const drawerFoot = document.createElement("div");
    drawerFoot.className = "sigaa-ux-sipac-drawer-foot";
    const exitBtn = document.createElement("a");
    exitBtn.className = "sigaa-ux-sipac-drawer-exit";
    exitBtn.href = exitOrig.getAttribute("href") || "/sipac/logoff.do";
    exitBtn.textContent = "SAIR";
    drawerFoot.appendChild(exitBtn);
    drawer.append(drawerHead, drawerBody, drawerFoot);
  } else {
    drawer.append(drawerHead, drawerBody);
  }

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
