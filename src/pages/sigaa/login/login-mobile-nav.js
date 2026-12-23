/* SIGAA MAIS — Login · Navegação Mobile (Sidebar Drawer) */

(() => {
  "use strict";

  if (!document.body || !document.body.classList.contains("sigaa-ux-active")) return;
  if (document.querySelector(".sigaa-ux-login-drawer")) return;

  const header = document.querySelector("#info-sistema");
  if (!header || !header.querySelector(".sigaa-ux-header-tools")) return;

  const { makeIcon } = SigaaUX.Icons;

  const menuBtn = document.createElement("button");
  menuBtn.type = "button";
  menuBtn.className = "sigaa-ux-login-menu-btn";
  menuBtn.setAttribute("aria-label", "Abrir opções de acessibilidade e sessão");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-controls", "sigaa-ux-login-drawer");
  menuBtn.appendChild(makeIcon("menu", "sigaa-ux-login-menu-icon"));
  header.appendChild(menuBtn);

  const backdrop = document.createElement("div");
  backdrop.className = "sigaa-ux-login-backdrop";
  backdrop.hidden = true;

  const drawer = document.createElement("aside");
  drawer.id = "sigaa-ux-login-drawer";
  drawer.className = "sigaa-ux-login-drawer";
  drawer.setAttribute("aria-label", "Opções de acessibilidade e sessão");
  drawer.hidden = true;

  const drawerHead = document.createElement("div");
  drawerHead.className = "sigaa-ux-login-drawer-head";

  const drawerTitle = document.createElement("span");
  drawerTitle.className = "sigaa-ux-login-drawer-title";
  drawerTitle.textContent = "OPÇÕES";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "sigaa-ux-login-drawer-close";
  closeBtn.setAttribute("aria-label", "Fechar opções");
  closeBtn.appendChild(makeIcon("close", "sigaa-ux-login-close-icon"));
  drawerHead.append(drawerTitle, closeBtn);

  const drawerBody = document.createElement("div");
  drawerBody.className = "sigaa-ux-login-drawer-body";

  const prefs = window.SigaaUX && window.SigaaUX.Preferences;
  const a11yBar = prefs && typeof prefs.buildDrawerBar === "function" ? prefs.buildDrawerBar() : null;
  if (a11yBar) drawerBody.appendChild(a11yBar);

  const drawerActions = document.createElement("div");
  drawerActions.className = "sigaa-ux-login-drawer-actions";
  drawerBody.appendChild(drawerActions);

  drawer.append(drawerHead, drawerBody);

  const buildDrawerLinks = () => {
    drawerActions.textContent = "";

    const helpTarget = header.querySelector('.sigaa-ux-accessibility-tools a[href*="docs."], .sigaa-ux-accessibility-tools a[title*="Ajuda" i]');
    if (helpTarget && helpTarget.getAttribute("href")) {
      const helpLink = document.createElement("a");
      helpLink.className = "sigaa-ux-login-drawer-link";
      helpLink.href = helpTarget.href;
      helpLink.target = helpTarget.target || "_blank";
      helpLink.rel = "noopener noreferrer";
      helpLink.append(makeIcon("info", "sigaa-ux-login-drawer-icon"), document.createTextNode("Ajuda?"));
      drawerActions.appendChild(helpLink);
    }

    const exitTarget = header.querySelector(".sigaa-ux-exit-link, .sair-sistema a");
    if (exitTarget && exitTarget.getAttribute("href")) {
      if (drawerActions.children.length > 0) {
        const divider = document.createElement("div");
        divider.className = "sigaa-ux-login-drawer-divider";
        drawerActions.appendChild(divider);
      }
      const exitLink = document.createElement("a");
      exitLink.className = "sigaa-ux-login-drawer-link sigaa-ux-login-drawer-exit";
      exitLink.href = exitTarget.href;
      exitLink.append(makeIcon("close", "sigaa-ux-login-drawer-icon"), document.createTextNode("Sair do Sistema"));
      drawerActions.appendChild(exitLink);
    }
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

  menuBtn.addEventListener("click", () => setOpen(drawer.hidden));
  closeBtn.addEventListener("click", () => setOpen(false));
  backdrop.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !drawer.hidden) setOpen(false);
  });

  document.body.append(backdrop, drawer);
})();
