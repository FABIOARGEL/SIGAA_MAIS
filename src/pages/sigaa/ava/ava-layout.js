/* SIGAA MAIS — AVA Layout
   Cabeçalho, toolbar, gavetas laterais (drawers), busca no menu e regiões semânticas. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaLayout = (() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const core = window.SigaaUX && window.SigaaUX.AvaCore;
  if (!dom || !icons || !core) return {};

  const { safeQuery, safeQueryAll, debounce } = dom;
  const { makeIcon } = icons;
  const { MENU_OPEN, ASIDE_OPEN, isRegionExpanded, setAttributeIfChanged } = core;

  function decorateHeader() {
    const header = safeQuery("#cabecalho");
    const system = safeQuery("#info-sistema");
    const user = safeQuery("#painelDadosUsuario");
    const course = safeQuery("#nomeTurma");
    const actions = safeQuery("#menuTurmaVirtual");

    if (header) {
      header.classList.add("sigaa-ux-ava-header");
      setAttributeIfChanged(header, "role", "banner");
    }

    if (system) {
      system.classList.add("sigaa-ux-ava-system-header");
      setAttributeIfChanged(system, "aria-label", "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas");
      const title = safeQuery("h1", system);
      const subtitle = safeQuery("h3", system);
      if (title && subtitle && !safeQuery(".sigaa-ux-ava-brand-copy", system)) {
        const brand = document.createElement("div");
        brand.className = "sigaa-ux-ava-brand-copy";
        brand.append(title, subtitle);
        system.prepend(brand);
        system.prepend(makeIcon("brand", "sigaa-ux-ava-brand-mark"));
      }
      if (!safeQuery(".sigaa-ux-ava-mobile-brand", system)) {
        const mobileBrand = document.createElement("div");
        mobileBrand.className = "sigaa-ux-ava-mobile-brand";
        const mobileTitle = document.createElement("span");
        mobileTitle.className = "sigaa-ux-ava-mobile-brand-title";
        mobileTitle.textContent = "UFOPA \u00b7 SIGAA";
        mobileBrand.append(
          makeIcon("brand", "sigaa-ux-ava-mobile-brand-logo"),
          mobileTitle
        );
        system.prepend(mobileBrand);
      }
      const tools = safeQuery(".dir", system);
      if (tools) {
        tools.classList.add("sigaa-ux-ava-header-tools");
        if (!safeQuery(".sigaa-ux-ava-accessibility-tools", tools)) {
          const a11yWrap = document.createElement("span");
          a11yWrap.className = "sigaa-ux-ava-accessibility-tools";
          const prefs = window.SigaaUX && window.SigaaUX.Preferences;
          [
            { label: "A+", delta: 1, aria: "Aumentar tamanho da fonte (A+)" },
            { label: "A-", delta: -1, aria: "Diminuir tamanho da fonte (A-)" }
          ].forEach((cfg) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "sigaa-ux-ava-font-btn";
            btn.textContent = cfg.label;
            btn.setAttribute("aria-label", cfg.aria);
            btn.title = cfg.aria;
            btn.addEventListener("click", () => {
              if (prefs && typeof prefs.stepFont === "function") prefs.stepFont(cfg.delta);
            });
            a11yWrap.appendChild(btn);
          });
          tools.prepend(a11yWrap);
        }
      }
    }

    if (user) {
      user.classList.add("sigaa-ux-ava-user-meta");
      const userName = safeQuery("p", user);
      const semester = safeQuery("strong", user);
      if (userName) userName.classList.add("sigaa-ux-ava-user-name");
      if (semester) semester.classList.add("sigaa-ux-ava-semester");
    }

    if (course) {
      course.classList.add("sigaa-ux-ava-course");
      setAttributeIfChanged(course, "aria-label", "Identificação da disciplina e da turma");
      ["#linkCodigoTurma", "#linkNomeTurma", "#linkPeriodoTurma"].forEach((selector, index) => {
        const part = safeQuery(selector, course);
        if (part) part.classList.add(index === 1 ? "sigaa-ux-ava-course-title" : "sigaa-ux-ava-course-detail");
      });
    }

    if (actions) {
      actions.classList.add("sigaa-ux-ava-course-actions");
      safeQueryAll("button[title]", actions).forEach((button) => {
        if (!button.hasAttribute("aria-label")) button.setAttribute("aria-label", button.getAttribute("title"));
      });
    }
  }

  function createToolbarButton(label, iconName, targetId, stateClass, kind) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sigaa-ux-ava-toolbar-button";
    button.dataset.avaToggle = stateClass;
    button.dataset.avaKind = kind;
    button.setAttribute("aria-controls", targetId);
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-label", label);
    button.title = label;
    button.appendChild(makeIcon(iconName, "sigaa-ux-ava-toolbar-icon"));
    const text = document.createElement("span");
    text.textContent = label;
    button.appendChild(text);
    return button;
  }

  function createToolbar(baseLayout) {
    let toolbar = safeQuery("#sigaa-ux-ava-toolbar", baseLayout);
    if (toolbar) return toolbar;

    toolbar = document.createElement("nav");
    toolbar.id = "sigaa-ux-ava-toolbar";
    toolbar.className = "sigaa-ux-ava-toolbar";
    toolbar.setAttribute("aria-label", "Navegação da Turma Virtual");

    const skip = document.createElement("a");
    skip.className = "sigaa-ux-ava-skip-link";
    skip.href = "#formAva";
    skip.textContent = "Ir para o conteúdo principal";
    toolbar.appendChild(skip);

    toolbar.append(
      createToolbarButton("Menu da disciplina", "menu", "formMenu", MENU_OPEN, "menu"),
      createToolbarButton("Painel da disciplina", "chart", "barraDireita", ASIDE_OPEN, "aside")
    );

    // Integrado ao cabeçalho para que o botão hambúrguer esteja sempre acessível.
    const system = safeQuery("#info-sistema");
    const header = safeQuery("#cabecalho", baseLayout);
    (system || header || baseLayout).appendChild(toolbar);
    return toolbar;
  }

  function createCloseButton(label, target) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sigaa-ux-ava-drawer-close";
    button.dataset.avaClose = target;
    button.setAttribute("aria-label", label);
    button.append(makeIcon("close", "sigaa-ux-ava-close-icon"));
    const text = document.createElement("span");
    text.textContent = label;
    button.appendChild(text);
    return button;
  }

  function onDrawerSearch() {
    const input = safeQuery(".sigaa-ux-ava-drawer-search-input");
    if (!input) return;
    const query = input.value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    const menu = safeQuery("#barraEsquerda");
    if (!menu) return;

    const panels = menu.querySelectorAll(".rich-panelbar-interior");
    panels.forEach((panel) => {
      const header = safeQuery(".rich-panelbar-header, .rich-panelbar-header-act", panel);
      const categoryLabel = header ? header.textContent.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
      const categoryMatches = !query || categoryLabel.includes(query);
      let itemMatches = false;

      const content = safeQuery(".rich-panelbar-content-exterior", panel);
      const links = panel.querySelectorAll(".rich-panelbar-content a, .rich-panelbar-content-exterior a");
      links.forEach((link) => {
        const itemLabel = (link.textContent || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const matches = !query || categoryMatches || itemLabel.includes(query);
        link.hidden = !matches;
        if (query && itemLabel.includes(query)) itemMatches = true;
      });

      if (query && (categoryMatches || itemMatches) && content) content.style.display = "block";
      if (!query && content && content.dataset.sigaaUxAvaSearchOpened === "1") {
        content.style.display = "none";
        delete content.dataset.sigaaUxAvaSearchOpened;
      }
      if (query && itemMatches && content) content.dataset.sigaaUxAvaSearchOpened = "1";

      panel.hidden = Boolean(query) && !categoryMatches && !itemMatches;
    });

    const accountSection = safeQuery(".sigaa-ux-drawer-account", menu);
    if (accountSection) accountSection.hidden = Boolean(query);
  }

  function normalizeText(value) {
    return (value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();
  }

  function accountIconFor(label) {
    const norm = normalizeText(label);
    if (norm.includes("sair")) return "close";
    if (norm.includes("modulo")) return "grid";
    if (norm.includes("postal")) return "mail";
    if (norm.includes("chamado")) return "support";
    if (norm.includes("menu discente") || norm.includes("portal")) return "academic";
    if (norm.includes("senha")) return "shield";
    return "more";
  }

  function appendDrawerAccountActions(menu) {
    if (!menu || safeQuery(".sigaa-ux-drawer-account", menu)) return;
    const rawLinks = safeQueryAll(
      "#menu-usuario a, #info-sistema .sair-sistema a, #menu_info a, #cabecalhoInternoCursosEventosExtensao a, #painel-usuario a"
    );
    if (!rawLinks.length) return;

    const regularLinks = [];
    const exitLinks = [];
    const seen = new Set();

    rawLinks.forEach((origLink) => {
      const text = (origLink.textContent || "").replace(/\s+/g, " ").trim();
      if (!text) return;
      const key = normalizeText(text);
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
      const isExit = Boolean(origLink.closest(".sair-sistema")) || normalizeText(text) === "sair";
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
        const closeBtn = safeQuery(".sigaa-ux-ava-drawer-close", menu);
        if (closeBtn) closeBtn.click();
        origLink.click();
      });
      list.appendChild(btn);
    });

    section.appendChild(list);
    const panelBar = safeQuery(":scope > .rich-panelbar", menu);
    (panelBar || menu).appendChild(section);
  }

  function createDrawerSearch() {
    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-ava-drawer-search";

    const icon = document.createElement("span");
    icon.className = "sigaa-ux-ava-drawer-search-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.appendChild(makeIcon("research", "sigaa-ux-ava-drawer-search-svg"));

    const input = document.createElement("input");
    input.type = "search";
    input.className = "sigaa-ux-ava-drawer-search-input";
    input.placeholder = "Buscar categoria ou item...";
    input.setAttribute("aria-label", "Buscar no menu de navegação");
    input.setAttribute("autocomplete", "off");
    input.addEventListener("input", debounce(onDrawerSearch, 120));

    wrap.append(icon, input);
    return wrap;
  }

  function createDrawerElements(baseLayout) {
    const menu = safeQuery("#barraEsquerda");
    const aside = safeQuery("#barraDireita");
    const menuForm = safeQuery("#formMenu");
    if (menuForm && !menuForm.hasAttribute("popover")) menuForm.setAttribute("popover", "manual");
    if (aside && !aside.hasAttribute("popover")) aside.setAttribute("popover", "manual");
    if (menu && !safeQuery(".sigaa-ux-ava-drawer-head", menu)) {
      const head = document.createElement("div");
      head.className = "sigaa-ux-ava-drawer-head";
      const title = document.createElement("strong");
      title.className = "sigaa-ux-ava-drawer-title";
      title.textContent = "Navegação";
      head.append(title, createCloseButton("Fechar menu", "menu"));
      menu.prepend(head);
    }
    if (menu && !safeQuery(".sigaa-ux-drawer-a11y", menu)) {
      const prefs = window.SigaaUX && window.SigaaUX.Preferences;
      const a11yBar = prefs && typeof prefs.buildDrawerBar === "function" ? prefs.buildDrawerBar() : null;
      if (a11yBar) {
        const head = safeQuery(".sigaa-ux-ava-drawer-head", menu);
        if (head) head.after(a11yBar);
        else menu.prepend(a11yBar);
      }
    }
    if (menu && !safeQuery(".sigaa-ux-ava-drawer-search", menu)) {
      const searchWrap = createDrawerSearch();
      const a11yBar = safeQuery(".sigaa-ux-drawer-a11y", menu);
      const head = safeQuery(".sigaa-ux-ava-drawer-head", menu);
      if (a11yBar) a11yBar.after(searchWrap);
      else if (head) head.after(searchWrap);
      else menu.prepend(searchWrap);
    }
    if (menu) appendDrawerAccountActions(menu);
    if (aside && !safeQuery(".sigaa-ux-ava-drawer-head", aside)) {
      const head = document.createElement("div");
      head.className = "sigaa-ux-ava-drawer-head";
      const title = document.createElement("strong");
      title.textContent = "Painel da disciplina";
      head.append(title, createCloseButton("Fechar painel", "aside"));
      aside.prepend(head);
    }

    let backdrop = safeQuery("#sigaa-ux-ava-backdrop");
    if (!backdrop) {
      backdrop = document.createElement("button");
      backdrop.type = "button";
      backdrop.id = "sigaa-ux-ava-backdrop";
      backdrop.className = "sigaa-ux-ava-backdrop";
      backdrop.setAttribute("aria-label", "Fechar navegação lateral");
      backdrop.setAttribute("tabindex", "-1");
      document.body.appendChild(backdrop);
    }
    if (backdrop.parentNode !== document.body) document.body.appendChild(backdrop);
    if (!backdrop.hasAttribute("popover")) backdrop.setAttribute("popover", "manual");
  }

  function decorateRegions() {
    const menu = safeQuery("#barraEsquerda");
    const menuForm = safeQuery("#formMenu");
    const aside = safeQuery("#barraDireita");
    const content = safeQuery("#conteudo");
    const courseForm = safeQuery("#formAva");
    const footer = safeQuery("#rodape");

    if (menu) {
      menu.classList.add("sigaa-ux-ava-menu");
      setAttributeIfChanged(menu, "role", "navigation");
      setAttributeIfChanged(menu, "aria-label", "Menu da Turma Virtual");
      const menuTitle = safeQuery(":scope > table", menu);
      if (menuTitle) menuTitle.classList.add("sigaa-ux-ava-menu-title");
    }
    if (menuForm) menuForm.classList.add("sigaa-ux-ava-menu-form");

    if (aside) {
      aside.classList.add("sigaa-ux-ava-aside");
      setAttributeIfChanged(aside, "role", "complementary");
      setAttributeIfChanged(aside, "aria-label", "Informações e painéis da disciplina");
    }
    if (content) {
      content.classList.add("sigaa-ux-ava-main");
      setAttributeIfChanged(content, "role", "main");
    }
    if (courseForm) {
      courseForm.classList.add("sigaa-ux-ava-course-form");
      if (!courseForm.hasAttribute("tabindex")) courseForm.setAttribute("tabindex", "-1");
    }
    if (footer) {
      footer.classList.add("sigaa-ux-ava-footer");
      setAttributeIfChanged(footer, "role", "contentinfo");
    }

    const rightToggle = safeQuery("#toggleDireita");
    if (rightToggle) {
      setAttributeIfChanged(rightToggle, "role", "button");
      if (!rightToggle.hasAttribute("tabindex")) rightToggle.setAttribute("tabindex", "0");
      setAttributeIfChanged(rightToggle, "aria-label", "Alternar painel lateral");
      setAttributeIfChanged(rightToggle, "title", "Alternar painel lateral");
      setAttributeIfChanged(rightToggle, "aria-controls", "barraDireita");
      setAttributeIfChanged(rightToggle, "aria-expanded", isRegionExpanded(aside));
    }
  }

  function ensureContentLandmarks() {
    const latestNews = safeQuery("#ultimaNoticia");
    if (latestNews) latestNews.classList.add("sigaa-ux-ava-news");

    safeQueryAll("#formAva .topico-aula").forEach((topic, idx) => {
      topic.classList.add("sigaa-ux-ava-topic");
      const title = safeQuery(".titulo", topic);
      const body = safeQuery(".conteudotopico", topic);
      if (title) {
        title.classList.add("sigaa-ux-ava-topic-title");
        setAttributeIfChanged(title, "role", "heading");
        setAttributeIfChanged(title, "aria-level", "2");

        if (!safeQuery(".sigaa-ux-ava-topic-meta", title)) {
          const collapseIcon = safeQuery(":scope > .sigaa-ux-ava-collapse-icon", title);
          const rawTitle = (title.textContent || "").replace(/\s+/g, " ").trim();
          const dateMatch = rawTitle.match(/\((\d{2}\/\d{2}\/\d{4})\s*-\s*(\d{2}\/\d{2}\/\d{4})\)\s*$/);
          const cleanName = dateMatch ? rawTitle.slice(0, dateMatch.index).trim() : rawTitle;
          const dateText = dateMatch
            ? (dateMatch[1] === dateMatch[2] ? dateMatch[1] : `${dateMatch[1]} – ${dateMatch[2]}`)
            : "";

          const meta = document.createElement("div");
          meta.className = "sigaa-ux-ava-topic-meta";
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-ava-topic-badge";
          badge.textContent = `Aula ${String(idx + 1).padStart(2, "0")}`;
          meta.appendChild(badge);
          if (dateText) {
            const dateEl = document.createElement("span");
            dateEl.className = "sigaa-ux-ava-topic-date";
            dateEl.textContent = dateText;
            meta.appendChild(dateEl);
          }

          const nameEl = document.createElement("span");
          nameEl.className = "sigaa-ux-ava-topic-name";
          nameEl.textContent = cleanName || rawTitle;

          title.textContent = "";
          title.append(meta, nameEl);
          if (collapseIcon) title.appendChild(collapseIcon);
        }
      }
      if (body) body.classList.add("sigaa-ux-ava-topic-content");
      safeQueryAll(".item", topic).forEach((item) => {
        item.classList.add("sigaa-ux-ava-material");
        Array.from(item.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && /^[\s\u00a0]*$/.test(node.textContent || "")) {
            node.remove();
          }
        });
        const link = safeQuery("a", item);
        if (link) {
          if (link.textContent) link.textContent = link.textContent.trim();
          if (link.parentElement && link.parentElement !== item) {
            Array.from(link.parentElement.childNodes).forEach((node) => {
              if (node.nodeType === Node.TEXT_NODE && /^[\s\u00a0]*$/.test(node.textContent || "")) {
                node.remove();
              }
            });
          }
          if (!safeQuery(".sigaa-ux-ava-material-download", item)) {
            const isTask =
              (link.id && /tarefa|enquete|questionario|avaliacao/i.test(link.id)) ||
              Boolean(item.querySelector('img[src*="tarefa"], .sigaa-ux-ava-icon--task'));
            const dl = makeIcon(isTask ? "chevronRight" : "download", "sigaa-ux-ava-material-download");
            item.appendChild(dl);
          }
          item.classList.add("sigaa-ux-ava-material--clickable");
          if (!item.dataset.sigaaUxClickBound) {
            item.dataset.sigaaUxClickBound = "true";
            item.addEventListener("click", (event) => {
              if (event.target.closest("a, button, input, select, textarea")) return;
              event.preventDefault();
              link.click();
            });
          }
        }
      });
      safeQueryAll(".descricao-item", topic).forEach((description) => {
        if (!(description.textContent || "").trim()) {
          description.remove();
        } else {
          description.classList.add("sigaa-ux-ava-material-description");
        }
      });
    });

    safeQueryAll("#barraDireita .blocoDireita").forEach((panel) => panel.classList.add("sigaa-ux-ava-side-panel"));
    safeQueryAll("#barraDireita .rich-stglpanel-header").forEach((heading) => heading.classList.add("sigaa-ux-ava-side-panel-heading"));
    safeQueryAll("#formAva table, #barraDireita table").forEach((table) => table.classList.add("sigaa-ux-ava-table"));
    safeQueryAll("#formAva input[title], #formAva textarea[title], #formAva select[title], #formAva button[title]").forEach((control) => {
      if (!control.hasAttribute("aria-label")) control.setAttribute("aria-label", control.getAttribute("title"));
    });
  }

  return {
    decorateHeader,
    createToolbar,
    createDrawerElements,
    decorateRegions,
    ensureContentLandmarks
  };
})();
