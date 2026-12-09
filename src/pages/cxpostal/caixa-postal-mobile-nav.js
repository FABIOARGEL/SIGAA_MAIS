/* SIGAA MAIS — Caixa Postal · Navegação Mobile (Sidebar Drawer + Bottom Tabbar) */

(() => {
  "use strict";

  if (!document.body || !document.body.classList.contains("sigaa-ux-cxpostal-active")) return;
  if (document.querySelector(".sigaa-ux-cxpostal-tabbar")) return;

  const { makeIcon } = SigaaUX.Icons;
  const header = document.querySelector("#info-sistema");
  if (!header) return;

  const menuBtn = document.createElement("button");
  menuBtn.type = "button";
  menuBtn.className = "sigaa-ux-cxpostal-menu-btn";
  menuBtn.setAttribute("aria-label", "Abrir menu");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-controls", "sigaa-ux-cxpostal-drawer");
  menuBtn.appendChild(makeIcon("menu", "sigaa-ux-cxpostal-menu-icon"));
  header.appendChild(menuBtn);

  const backdrop = document.createElement("div");
  backdrop.className = "sigaa-ux-cxpostal-backdrop";
  backdrop.hidden = true;

  const drawer = document.createElement("aside");
  drawer.id = "sigaa-ux-cxpostal-drawer";
  drawer.className = "sigaa-ux-cxpostal-drawer";
  drawer.setAttribute("aria-label", "Menu da Caixa Postal");
  drawer.hidden = true;

  const drawerHead = document.createElement("div");
  drawerHead.className = "sigaa-ux-cxpostal-drawer-head";

  const drawerTitle = document.createElement("span");
  drawerTitle.className = "sigaa-ux-cxpostal-drawer-title";
  drawerTitle.textContent = "CAIXA POSTAL";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sigaa-ux-cxpostal-drawer-close";
  closeBtn.setAttribute("aria-label", "Fechar menu");
  closeBtn.appendChild(makeIcon("close", "sigaa-ux-cxpostal-close-icon"));
  drawerHead.append(drawerTitle, closeBtn);

  const drawerBody = document.createElement("div");
  drawerBody.className = "sigaa-ux-cxpostal-drawer-body";

  const prefs = window.SigaaUX && window.SigaaUX.Preferences;
  const a11yBar = prefs && typeof prefs.buildDrawerBar === "function" ? prefs.buildDrawerBar() : null;
  if (a11yBar) drawerBody.appendChild(a11yBar);

  const drawerActions = document.createElement("div");
  drawerActions.className = "sigaa-ux-cxpostal-drawer-actions";
  drawerActions.style.display = "flex";
  drawerActions.style.flexDirection = "column";
  drawerActions.style.gap = "8px";
  drawerBody.appendChild(drawerActions);

  drawer.append(drawerHead, drawerBody);

  const triggerSelector = (selector) => {
    const el = document.querySelector(selector);
    if (el) {
      el.click();
      return true;
    }
    return false;
  };

  let lastFocused = null;
  const setOpen = (open) => {
    menuBtn.setAttribute("aria-expanded", String(open));
    backdrop.hidden = !open;
    drawer.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      buildDrawerLinks();
      lastFocused = document.activeElement;
      closeBtn.focus();
    } else if (lastFocused && typeof lastFocused.focus === "function") {
      lastFocused.focus();
    }
  };

  const buildDrawerLinks = () => {
    drawerActions.textContent = "";
    const specs = [
      { selector: 'a[id="form:cxEntrada"], a[id="form:entrada"]', icon: "inbox", label: "Caixa de Entrada" },
      { selector: 'a[id="form:cxSaida"], a[id="form:saida"]', icon: "send", label: "Caixa de Saída" },
      { selector: 'a[id="form:cmdLixeira"], a[id="form:lixeira"]', icon: "trash", label: "Lixeira" },
      { selector: 'a[id="form:cmdMsg"]', icon: "mail", label: "Enviar Mensagem" },
      { selector: 'a[id="form:cmdRemove"], a[id="form:remover"]', icon: "close", label: "Remover" },
      { selector: 'a[id="form:cmdClear"]', icon: "trash", label: "Limpar Lixeira" },
      { selector: 'a[id="form:cmdBusca"]', icon: "find", label: "Buscar" }
    ];

    specs.forEach(({ selector, icon, label }) => {
      const target = document.querySelector(selector);
      if (!target) return;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-cxpostal-drawer-link";
      btn.append(makeIcon(icon, "sigaa-ux-cxpostal-drawer-icon"), document.createTextNode(label));
      btn.addEventListener("click", () => {
        setOpen(false);
        target.click();
      });
      drawerActions.appendChild(btn);
    });

    const divider = document.createElement("div");
    divider.className = "sigaa-ux-cxpostal-drawer-divider";
    drawerActions.appendChild(divider);

    const backTarget = document.querySelector('.sigaa-ux-header-back-link, a[href*="entrarSistema"], a[href*="portais/discente"]');
    if (backTarget) {
      const backLink = document.createElement("a");
      backLink.className = "sigaa-ux-cxpostal-drawer-link";
      backLink.href = backTarget.href;
      const backLabel = (backTarget.textContent || "Voltar ao SIGAA").replace(/\s+/g, " ").trim();
      backLink.append(makeIcon("arrowLeft", "sigaa-ux-cxpostal-drawer-icon"), document.createTextNode(backLabel));
      drawerActions.appendChild(backLink);
    }

    const exitTarget = document.querySelector('.sigaa-ux-exit-link, a[href*="sairCaixaPostal"]');
    if (exitTarget) {
      const exitLink = document.createElement("a");
      exitLink.className = "sigaa-ux-cxpostal-drawer-link sigaa-ux-cxpostal-drawer-exit";
      exitLink.href = exitTarget.href;
      exitLink.append(makeIcon("close", "sigaa-ux-cxpostal-drawer-icon"), document.createTextNode("Sair do Sistema"));
      drawerActions.appendChild(exitLink);
    }
  };

  menuBtn.addEventListener("click", () => setOpen(drawer.hidden));
  closeBtn.addEventListener("click", () => setOpen(false));
  backdrop.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) setOpen(false);
  });

  const tabbar = document.createElement("nav");
  tabbar.className = "sigaa-ux-cxpostal-tabbar";
  tabbar.setAttribute("aria-label", "Navegação rápida da Caixa Postal");

  const tabs = [
    {
      label: "Entrada",
      icon: "inbox",
      onClick: () => {
        if (!triggerSelector('a[id="form:cxEntrada"], a[id="form:entrada"]')) {
          window.location.href = "/cxpostal/caixa_postal.jsf";
        }
      }
    },
    {
      label: "Saída",
      icon: "send",
      onClick: () => {
        if (!triggerSelector('a[id="form:cxSaida"], a[id="form:saida"]')) {
          window.location.href = "/cxpostal/caixa_postal.jsf";
        }
      }
    },
    {
      label: "Enviar",
      icon: "mail",
      center: true,
      onClick: () => {
        if (!triggerSelector('a[id="form:cmdMsg"]')) {
          window.location.href = "/cxpostal/envia_mensagem.jsf";
        }
      }
    },
    {
      label: "Lixeira",
      icon: "trash",
      onClick: () => {
        if (!triggerSelector('a[id="form:cmdLixeira"], a[id="form:lixeira"]')) {
          window.location.href = "/cxpostal/caixa_postal.jsf";
        }
      }
    },
    {
      label: "Menu",
      icon: "menu",
      onClick: () => setOpen(drawer.hidden)
    }
  ];

  tabs.forEach((tab) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `sigaa-ux-cxpostal-tab${tab.center ? " is-center" : ""}`;
    btn.setAttribute("aria-label", tab.label);
    btn.append(makeIcon(tab.icon, "sigaa-ux-cxpostal-tab-icon"), document.createTextNode(tab.label));
    btn.addEventListener("click", tab.onClick);
    tabbar.appendChild(btn);
  });

  document.body.append(backdrop, drawer, tabbar);
})();
