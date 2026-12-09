/* SIGAA MAIS — SIPAC · Cabeçalho, Painel do Usuário, Menu Global e Rodapé
   Centraliza o cabeçalho institucional (Voltar ao SIGAA, A+ A-, Tema),
   a faixa do usuário (#painel-usuario), a barra de navegação do Portal do Aluno
   e o rodapé em todas as páginas do SIPAC. */

(() => {
  "use strict";

  if (!document.body || !document.body.classList.contains("sigaa-ux-active")) return;
  if (!Array.from(document.body.classList).some((c) => c.startsWith("sigaa-ux-sipac-"))) return;
  if (document.body.dataset.sigaaUxSipacGlobalHeader === "1") return;
  document.body.dataset.sigaaUxSipacGlobalHeader = "1";

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // ── 1. Cabeçalho institucional (#info-sistema) ─────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");

    const title = systemHeader.querySelector("h1");
    if (title) {
      title.childNodes.forEach((node) => {
        if (node.nodeType === 3) {
          node.textContent = node.textContent.replace(/\s*-\s*$/, "");
        }
      });
    }

    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      if (!systemHeader.querySelector(".sigaa-ux-brand-mark")) {
        systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
      }
    }

    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
    );

    let tools = systemHeader.querySelector(".sigaa-ux-header-tools");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "sigaa-ux-header-tools";
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      [".ajuda", "#tempoSessao", ".sair-sistema"].forEach((sel) => {
        const el = systemHeader.querySelector(sel);
        if (el) tools.appendChild(el);
      });

      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      systemHeader.appendChild(tools);
    }

    const isCxPostal = document.body.classList.contains("sigaa-ux-cxpostal-active");
    if (!isCxPostal && !tools.querySelector(".sigaa-ux-back-sigaa")) {
      const backSigaa = document.createElement("a");
      backSigaa.className = "sigaa-ux-back-sigaa";
      backSigaa.href = "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf";
      backSigaa.setAttribute("aria-label", "Voltar ao Portal do Discente no SIGAA");
      backSigaa.append(
        makeIcon("arrowLeft", "sigaa-ux-back-sigaa-icon"),
        document.createTextNode("Voltar ao SIGAA")
      );
      tools.prepend(backSigaa);
    }

    if (!tools.querySelector(".sigaa-ux-accessibility-tools")) {
      const a11yWrap = document.createElement("span");
      a11yWrap.className = "acessibilidade sigaa-ux-accessibility-tools";
      [
        { label: "A+", title: "Aumentar tamanho da fonte" },
        { label: "A-", title: "Diminuir tamanho da fonte" }
      ].forEach((cfg) => {
        const a = document.createElement("a");
        a.href = "#";
        a.textContent = cfg.label;
        a.title = cfg.title;
        a11yWrap.appendChild(a);
      });
      const backBtn = tools.querySelector(".sigaa-ux-back-sigaa");
      if (backBtn) {
        backBtn.insertAdjacentElement("afterend", a11yWrap);
      } else {
        tools.prepend(a11yWrap);
      }
    }

    if (
      window.SigaaUX &&
      window.SigaaUX.Preferences &&
      typeof window.SigaaUX.Preferences.init === "function"
    ) {
      window.SigaaUX.Preferences.init();
    }
  }

  // ── 2. Painel do usuário e ações rápidas (#painel-usuario) ─────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".orcamento"), "sigaa-ux-budget");

    const unitEl = userInfo.querySelector(".unidade");
    const swapLink = unitEl ? unitEl.querySelector('a[href*="alteraUnidade.do"]') : null;
    if (unitEl && swapLink) {
      const unitText = (unitEl.textContent || "").replace(/\s+/g, " ").trim();
      swapLink.classList.remove("sigaa-ux-swap-unit-link");
      swapLink.classList.add("sigaa-ux-unit-link");
      swapLink.textContent = unitText || "Alterar Unidade";
      unitEl.textContent = "";
      unitEl.appendChild(swapLink);
    }
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "caixa postal": "mail",
        "portal do aluno": "graduation",
        "alterar senha": "shield",
        "voltar ao sipac": "arrowLeft",
        "voltar ao sigaa": "arrowLeft"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        const link = item.querySelector("a");
        if (!link) {
          item.classList.add("sigaa-ux-empty-menu-item");
          return;
        }
        item.classList.add("sigaa-ux-user-action");
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(
            makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon")
          );
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Rodapé global (#rodape) ─────────────────────────────────────────────
  addClass(safeQuery("#rodape"), "sigaa-ux-sipac-footer");

  // ── 4. Barra de navegação global nas subpáginas do SIPAC ───────────────────
  const content = document.querySelector("#conteudo");
  const sipacMenu = window.SigaaUX && window.SigaaUX.SipacMenu;
  if (!content || !sipacMenu || document.querySelector("#menu-dropdown")) return;

  const TOP_ICON_MAP = {
    requisicoes: "bookOpen",
    despesas: "briefcase",
    protocolo: "fileCheck",
    restaurante: "utensils",
    consultas: "research"
  };

  function topIconFor(item) {
    const src = (item.iconSrc || "").toLowerCase();
    for (const key of Object.keys(TOP_ICON_MAP)) {
      if (src.includes(key)) return TOP_ICON_MAP[key];
    }
    return sipacMenu.iconKeyFor(item.label, "app");
  }

  function adjustSubmenuEdge(submenu) {
    if (!submenu) return;
    submenu.classList.remove("is-align-right");
    const rect = submenu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 12) {
      submenu.classList.add("is-align-right");
    }
  }

  function closeAllMenus(nav) {
    nav.querySelectorAll(".is-open").forEach((el) => {
      el.classList.remove("is-open");
      const btn = el.querySelector(":scope > button");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }

  function buildSubmenu(items, nav) {
    const ul = document.createElement("ul");
    ul.className = "sigaa-ux-sipac-submenu";
    ul.setAttribute("role", "menu");

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-sipac-submenu-item";
      li.setAttribute("role", "none");

      const hasChildren = Array.isArray(item.children) && item.children.length > 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-sipac-submenu-btn";
      btn.setAttribute("role", "menuitem");
      if (hasChildren) {
        btn.setAttribute("aria-haspopup", "true");
        btn.setAttribute("aria-expanded", "false");
      }

      btn.appendChild(makeIcon(sipacMenu.iconKeyFor(item.label), "sigaa-ux-submenu-icon"));
      const label = document.createElement("span");
      label.textContent = item.label;
      btn.appendChild(label);

      if (hasChildren) {
        btn.appendChild(makeIcon("chevronRight", "sigaa-ux-sipac-submenu-caret"));
        const nested = buildSubmenu(item.children, nav);
        nested.classList.add("sigaa-ux-sipac-submenu--nested");
        li.append(btn, nested);

        let closeTimer = null;
        const openNested = () => {
          if (closeTimer) clearTimeout(closeTimer);
          ul.querySelectorAll(":scope > .sigaa-ux-sipac-submenu-item.is-open").forEach((other) => {
            if (other !== li) {
              other.classList.remove("is-open");
              const otherBtn = other.querySelector(":scope > button");
              if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
            }
          });
          li.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
          adjustSubmenuEdge(nested);
        };
        const closeNested = () => {
          closeTimer = setTimeout(() => {
            li.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }, 120);
        };

        li.addEventListener("mouseenter", openNested);
        li.addEventListener("mouseleave", closeNested);
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          if (li.classList.contains("is-open")) {
            if (item.action) {
              closeAllMenus(nav);
              sipacMenu.activate(item);
            } else {
              li.classList.remove("is-open");
              btn.setAttribute("aria-expanded", "false");
            }
          } else {
            openNested();
          }
        });
      } else {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          closeAllMenus(nav);
          sipacMenu.activate(item);
        });
        li.appendChild(btn);
      }

      ul.appendChild(li);
    });

    return ul;
  }

  function renderNav(items) {
    if (!items || !items.length || document.querySelector("#menu-dropdown")) return;

    const nav = document.createElement("nav");
    nav.id = "menu-dropdown";
    nav.className = "sigaa-ux-academic-nav sigaa-ux-sipac-global-nav";
    nav.setAttribute("aria-label", "Navegação do Portal do Aluno");

    const list = document.createElement("ul");
    list.className = "sigaa-ux-sipac-nav-list";

    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "sigaa-ux-sipac-nav-item";

      const hasChildren = Array.isArray(item.children) && item.children.length > 0;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-sipac-nav-btn";
      if (hasChildren) {
        btn.setAttribute("aria-expanded", "false");
        btn.setAttribute("aria-haspopup", "true");
      }

      btn.appendChild(makeIcon(topIconFor(item), "sigaa-ux-nav-icon"));
      const lbl = document.createElement("span");
      lbl.textContent = item.label;
      btn.appendChild(lbl);
      li.appendChild(btn);

      if (hasChildren) {
        const sub = buildSubmenu(item.children, nav);
        li.appendChild(sub);

        let closeTimer = null;
        li.addEventListener("mouseenter", () => {
          if (closeTimer) clearTimeout(closeTimer);
          closeAllMenus(nav);
          li.classList.add("is-open");
          btn.setAttribute("aria-expanded", "true");
        });
        li.addEventListener("mouseleave", () => {
          closeTimer = setTimeout(() => {
            li.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
          }, 120);
        });
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const willOpen = !li.classList.contains("is-open");
          closeAllMenus(nav);
          li.classList.toggle("is-open", willOpen);
          btn.setAttribute("aria-expanded", String(willOpen));
        });
      } else {
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          sipacMenu.activate(item);
        });
      }

      list.appendChild(li);
    });

    nav.appendChild(list);
    const cabecalho = document.querySelector("#cabecalho");
    if (cabecalho) {
      cabecalho.appendChild(nav);
    } else {
      content.prepend(nav);
    }

    document.addEventListener("click", (e) => {
      if (!nav.contains(e.target)) closeAllMenus(nav);
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeAllMenus(nav);
    });
  }

  const cached = sipacMenu.read();
  if (cached.length) {
    renderNav(cached);
  } else if (typeof sipacMenu.readAsync === "function") {
    sipacMenu.readAsync().then(renderNav);
  }
})();
