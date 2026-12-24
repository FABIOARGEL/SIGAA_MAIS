/* SIGAA MAIS — SIGEleição · Shell Compartilhado (JS)
   Centraliza cabeçalho (#info-sistema, A+, A-, Tema, Tempo de Sessão, SAIR),
   PageShell, Drawer Mobile (Sidebar), Tabbar Mobile, bloco de autenticação e #rodape. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.SigeleicaoShell = (() => {
  "use strict";

  const MENU_URL = "/sigeleicao/admineleicao/eleicao/menu.jsf";
  const PENDING_KEY = "sigaa-ux-sigeleicao-pending-action";

  function makeIcon(key, className) {
    const Icons = window.SigaaUX && window.SigaaUX.Icons;
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  function findMenuTriggers() {
    const form = document.querySelector("form#formMenu");
    if (!form || !form.querySelector("#operacoes-subsistema")) return null;

    const votar = form.querySelector('input[id$="cmdLinkVotar"], input[type="submit"][value*="Votar" i]');
    const formulario = form.querySelector('a[id$="linkDownloadFormulario"]');
    const auditado = Array.from(form.querySelectorAll("a[onclick]")).find((a) =>
      /c[oó]digo fonte|audit/i.test(a.textContent || "")
    );
    return { votar, formulario, auditado };
  }

  function triggerAction(actionKey) {
    const triggers = findMenuTriggers();
    if (triggers) {
      if (actionKey === "home") {
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const target = triggers[actionKey];
      if (target && typeof target.click === "function") {
        target.click();
        return;
      }
    }

    if (actionKey !== "home") {
      try {
        window.sessionStorage.setItem(PENDING_KEY, actionKey);
      } catch (_) {}
    }
    window.location.href = MENU_URL;
  }

  function consumePendingAction() {
    const triggers = findMenuTriggers();
    if (!triggers) return;
    let pending = "";
    try {
      pending = window.sessionStorage.getItem(PENDING_KEY) || "";
      if (pending) window.sessionStorage.removeItem(PENDING_KEY);
    } catch (_) {
      return;
    }
    if (!pending || !triggers[pending]) return;
    window.setTimeout(() => {
      if (triggers[pending] && typeof triggers[pending].click === "function") {
        triggers[pending].click();
      }
    }, 60);
  }

  function populateDesktopUserMenu(pageClass) {
    const userMenu = document.getElementById("menu-usuario");
    if (!userMenu || userMenu.querySelector("ul")) return;

    const isMenu = pageClass === "sigaa-ux-sigeleicao-menu-active";
    const isVotacoes = pageClass === "sigaa-ux-sigeleicao-votacoes-active";
    const isAudit = pageClass === "sigaa-ux-sigeleicao-audit-active";

    const ul = document.createElement("ul");
    ul.setAttribute("aria-label", "Ações rápidas do SIGEleição");

    const items = [
      { key: "home", label: "Início", icon: "home", active: isMenu },
      { key: "votar", label: "Votar", icon: "check", active: isVotacoes },
      { key: "formulario", label: "Formulário", icon: "download", active: false },
      { key: "auditado", label: "Código Fonte", icon: "shield", active: isAudit },
    ];

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-user-action";

      const link = document.createElement("a");
      link.href = "#";
      link.className = "sigaa-ux-user-action-link";
      if (item.active) {
        link.classList.add("is-active");
        link.setAttribute("aria-current", "page");
      }
      link.append(
        makeIcon(item.icon, "sigaa-ux-user-action-icon"),
        document.createTextNode(item.label)
      );
      link.addEventListener("click", (event) => {
        event.preventDefault();
        triggerAction(item.key);
      });

      li.appendChild(link);
      ul.appendChild(li);
    });

    userMenu.appendChild(ul);
  }

  function buildMobileChrome(pageClass) {
    if (document.querySelector(".sigaa-ux-sigeleicao-mobile-header")) return;

    const UX = window.SigaaUX || {};
    const Preferences = UX.Preferences;
    const isMenu = pageClass === "sigaa-ux-sigeleicao-menu-active";
    const isVotacoes = pageClass === "sigaa-ux-sigeleicao-votacoes-active";
    const isAudit = pageClass === "sigaa-ux-sigeleicao-audit-active";
    const userName = (
      document.querySelector("#info-usuario .usuario")?.textContent || ""
    ).replace(/\s+/g, " ").trim();
    const sairLink = document.querySelector("#info-sistema .sair-sistema a");
    const sairHref = sairLink ? sairLink.getAttribute("href") : "/sigeleicao/LogOff";

    // 1. Header Mobile Sticky
    const mobileHeader = document.createElement("header");
    mobileHeader.className = "sigaa-ux-sigeleicao-mobile-header";
    mobileHeader.setAttribute("role", "banner");

    const brandLink = document.createElement("a");
    brandLink.className = "sigaa-ux-sigeleicao-mobile-brand";
    brandLink.href = MENU_URL;

    const brandLogo = makeIcon("brand", "sigaa-ux-sigeleicao-mobile-logo");
    const brandTitle = document.createElement("span");
    brandTitle.className = "sigaa-ux-sigeleicao-mobile-title";
    brandTitle.textContent = "UFOPA · SIGEleição";
    brandLink.append(brandLogo, brandTitle);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "sigaa-ux-sigeleicao-mobile-toggle";
    toggleBtn.setAttribute("aria-label", "Abrir menu de navegação");
    toggleBtn.setAttribute("aria-expanded", "false");
    toggleBtn.setAttribute("aria-controls", "sigaa-ux-sigeleicao-drawer");
    toggleBtn.appendChild(makeIcon("menu", ""));
    mobileHeader.append(brandLink, toggleBtn);

    // 2. Overlay + Sidebar Drawer Mobile
    const overlay = document.createElement("div");
    overlay.className = "sigaa-ux-drawer-overlay sigaa-ux-sigeleicao-drawer-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const drawer = document.createElement("aside");
    drawer.id = "sigaa-ux-sigeleicao-drawer";
    drawer.className = "sigaa-ux-nav-drawer sigaa-ux-sigeleicao-drawer";
    drawer.setAttribute("role", "dialog");
    drawer.setAttribute("aria-modal", "true");
    drawer.setAttribute("aria-label", "Menu do SIGEleição");
    drawer.setAttribute("aria-hidden", "true");

    const drawerHead = document.createElement("div");
    drawerHead.className = "sigaa-ux-drawer-header";

    const drawerTitle = document.createElement("h2");
    drawerTitle.className = "sigaa-ux-drawer-title";
    drawerTitle.textContent = userName || "SIGEleição";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "sigaa-ux-drawer-close";
    closeBtn.setAttribute("aria-label", "Fechar menu");
    closeBtn.appendChild(makeIcon("close", ""));
    drawerHead.append(drawerTitle, closeBtn);
    drawer.appendChild(drawerHead);

    if (Preferences && typeof Preferences.buildDrawerBar === "function") {
      const a11yBar = Preferences.buildDrawerBar();
      if (a11yBar) drawer.appendChild(a11yBar);
    }

    const drawerNav = document.createElement("nav");
    drawerNav.className = "sigaa-ux-drawer-nav";
    drawerNav.setAttribute("aria-label", "Opções do SIGEleição");

    const actions = [
      { key: "home", label: "Início (Menu de Eleições)", icon: "home", active: isMenu },
      { key: "votar", label: "Votar", icon: "check", active: isVotacoes },
      {
        key: "formulario",
        label: "Baixar Formulário para Solicitar Criação de Eleição",
        icon: "download",
        active: false,
      },
      { key: "auditado", label: "Ver Código Fonte Auditado", icon: "shield", active: isAudit },
    ];

    actions.forEach((act) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-sigeleicao-drawer-item";
      if (act.active) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "page");
      }
      btn.append(
        makeIcon(act.icon, "sigaa-ux-sigeleicao-drawer-icon"),
        Object.assign(document.createElement("span"), {
          className: "sigaa-ux-sigeleicao-drawer-label",
          textContent: act.label,
        })
      );
      btn.addEventListener("click", () => {
        closeDrawer();
        triggerAction(act.key);
      });
      drawerNav.appendChild(btn);
    });

    if (sairHref) {
      const exitWrap = document.createElement("div");
      exitWrap.className = "sigaa-ux-sigeleicao-drawer-exit-wrap";
      const exitAnchor = document.createElement("a");
      exitAnchor.className = "sigaa-ux-sigeleicao-drawer-exit";
      exitAnchor.href = sairHref;
      exitAnchor.append(
        makeIcon("arrowLeft", "sigaa-ux-sigeleicao-drawer-icon"),
        document.createTextNode("Sair do Sistema")
      );
      exitWrap.appendChild(exitAnchor);
      drawerNav.appendChild(exitWrap);
    }

    drawer.appendChild(drawerNav);

    // 3. Tabbar Mobile Inferior (Inicio + os 3 botoes)
    const tabbar = document.createElement("nav");
    tabbar.className = "sigaa-ux-tabbar sigaa-ux-sigeleicao-tabbar";
    tabbar.setAttribute("aria-label", "Navegação rápida do SIGEleição");

    const tabs = [
      { key: "home", label: "Início", icon: "home", active: isMenu },
      { key: "votar", label: "Votar", icon: "check", active: isVotacoes },
      { key: "formulario", label: "Formulário", icon: "download", active: false },
      { key: "auditado", label: "Cód. Fonte", icon: "shield", active: isAudit },
    ];

    tabs.forEach((tab) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-tabbar-item";
      if (tab.active) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "page");
      }
      btn.append(
        makeIcon(tab.icon, "sigaa-ux-tabbar-icon"),
        Object.assign(document.createElement("span"), {
          className: "sigaa-ux-tabbar-label",
          textContent: tab.label,
        })
      );
      btn.addEventListener("click", () => triggerAction(tab.key));
      tabbar.appendChild(btn);
    });

    let lastFocus = null;
    function openDrawer() {
      lastFocus = document.activeElement;
      drawer.classList.add("is-open");
      overlay.classList.add("is-visible");
      drawer.setAttribute("aria-hidden", "false");
      overlay.setAttribute("aria-hidden", "false");
      toggleBtn.setAttribute("aria-expanded", "true");
      document.body.classList.add("sigaa-ux-drawer-open");
      window.requestAnimationFrame(() => closeBtn.focus());
    }

    function closeDrawer() {
      drawer.classList.remove("is-open");
      overlay.classList.remove("is-visible");
      drawer.setAttribute("aria-hidden", "true");
      overlay.setAttribute("aria-hidden", "true");
      toggleBtn.setAttribute("aria-expanded", "false");
      document.body.classList.remove("sigaa-ux-drawer-open");
      if (lastFocus && typeof lastFocus.focus === "function") {
        window.requestAnimationFrame(() => lastFocus.focus());
      }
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
      }
    });

    const cabecalho = document.getElementById("cabecalho");
    if (cabecalho && cabecalho.parentNode) {
      cabecalho.parentNode.insertBefore(mobileHeader, cabecalho);
    } else {
      document.body.prepend(mobileHeader);
    }
    document.body.append(overlay, drawer, tabbar);
  }

  function init(pageClass) {
    if (window.self !== window.top) return false;
    if (!document.body) return false;
    if (window.location.hostname !== "sigeleicao.ufopa.edu.br") return false;

    const body = document.body;
    document.documentElement.classList.add("sigaa-ux-document");
    body.classList.add(
      "sigaa-ux-active",
      "sigaa-ux-page-shell",
      "sigaa-ux-sigeleicao-active",
      "sigaa-ux-tabbar-active"
    );
    if (pageClass) body.classList.add(pageClass);

    const UX = window.SigaaUX || {};
    const DOM = UX.DOM;

    // Monta .dir no #info-sistema para hospedar #tempoSessao, A+/A-, Tema e SAIR
    const infoSistema = document.getElementById("info-sistema");
    if (infoSistema) {
      const h1 = infoSistema.querySelector("h1");
      if (h1) {
        const span = h1.querySelector("span");
        if (span) {
          h1.textContent = (span.textContent || "UFOPA - SIGEleição")
            .replace(/\s*-\s*$/, "")
            .trim();
        }
      }

      let dir = infoSistema.querySelector(".dir");
      if (!dir) {
        dir = document.createElement("div");
        dir.className = "dir";

        const tempo = infoSistema.querySelector("#tempoSessao");
        const sair = infoSistema.querySelector(".sair-sistema");

        if (tempo) dir.appendChild(tempo);

        const a11ySpan = document.createElement("span");
        a11ySpan.className = "acessibilidade";

        const btnPlus = document.createElement("a");
        btnPlus.href = "#";
        btnPlus.title = "Aumentar a fonte";
        btnPlus.setAttribute("aria-label", "Aumentar tamanho da fonte");
        btnPlus.textContent = "A+";
        btnPlus.addEventListener("click", (e) => e.preventDefault());

        const btnMinus = document.createElement("a");
        btnMinus.href = "#";
        btnMinus.title = "Diminuir a fonte";
        btnMinus.setAttribute("aria-label", "Diminuir tamanho da fonte");
        btnMinus.textContent = "A-";
        btnMinus.addEventListener("click", (e) => e.preventDefault());

        a11ySpan.append(btnPlus, btnMinus);
        dir.appendChild(a11ySpan);

        if (sair) dir.appendChild(sair);
        infoSistema.appendChild(dir);
      }
    }

    if (UX.PageShell && typeof UX.PageShell.init === "function") {
      populateDesktopUserMenu(pageClass);
      UX.PageShell.init({
        systemLabel: "SIGEleição",
        subtitle: "Sistema Integrado de Gestão de Eleições",
        mobileNav: false,
      });
    }

    if (infoSistema) {
      infoSistema.setAttribute("aria-label", "UFOPA — Sistema Integrado de Gestão de Eleições");
    }

    if (UX.Preferences && typeof UX.Preferences.init === "function") {
      UX.Preferences.init();
    }

    if (DOM && typeof DOM.hideLegacyModeSwitcher === "function") {
      DOM.hideLegacyModeSwitcher();
    }

    const content = document.getElementById("conteudo");
    if (content) {
      content.setAttribute("role", "main");
      Array.from(content.children).forEach((child) => {
        if (child.tagName === "BR") child.classList.add("sigaa-ux-sigeleicao-br-hidden");
      });

      Array.from(content.querySelectorAll("div")).forEach((div) => {
        if (/autentica[cç][aã]o do c[oó]digo fonte/i.test(div.textContent || "")) {
          div.removeAttribute("style");
          div.classList.add("sigaa-ux-sigeleicao-auth");
        }
      });
    }

    const container = document.getElementById("container");
    const footer = document.getElementById("rodape");
    if (container && footer && footer.parentElement !== container) {
      container.appendChild(footer);
    }

    buildMobileChrome(pageClass);
    consumePendingAction();

    return true;
  }

  return { init };
})();
