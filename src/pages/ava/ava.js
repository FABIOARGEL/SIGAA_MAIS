/* SIGAA MAIS — Redesign da Turma Virtual.
   Progressive enhancement: preserva os nós e handlers acadêmicos JSF/RichFaces. */

(() => {
  "use strict";

  const BODY_ACTIVE = "sigaa-ux-ava-active";
  const MENU_OPEN = "sigaa-ux-ava-menu-open";
  const ASIDE_OPEN = "sigaa-ux-ava-aside-open";
  const MENU_COLLAPSED = "sigaa-ux-ava-menu-collapsed";
  const ASIDE_DESKTOP_COLLAPSED = "sigaa-ux-ava-aside-collapsed";
  const DRAWER_ACTIVE = "sigaa-ux-ava-drawer-open";
  const MOBILE_QUERY = "(max-width: 980px)";
  const GROUP_HEADERS = ".rich-panelbar-header, .rich-panelbar-header-act";
  const DISCLOSURE_HEADERS = `${GROUP_HEADERS}, .rich-stglpanel-header, #toggleDireita`;

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  if (!dom || !icons) return;

  const { safeQuery, safeQueryAll, isVisible, debounce } = dom;
  const { makeIcon, makeSvg } = icons;
  let generatedId = 0;

  function createUniqueId(prefix) {
    let candidate;
    do {
      generatedId += 1;
      candidate = `${prefix}-${generatedId}`;
    } while (document.getElementById(candidate));
    return candidate;
  }

  function isMobileViewport() {
    return Boolean(window.matchMedia && window.matchMedia(MOBILE_QUERY).matches);
  }

  function hasAvaStructure() {
    return Boolean(
      safeQuery("#baseLayout") &&
      safeQuery("#formMenu #barraEsquerda") &&
      safeQuery("#barraDireita") &&
      safeQuery("#conteudo #formAva") &&
      (safeQuery("#menuTurmaVirtual") ||
        safeQuery("#formAcoesTurma") ||
        safeQuery("#painelDadosUsuario"))
    );
  }

  function isAvaContext() {
    return window.location.pathname.includes("/ava/") || hasAvaStructure();
  }

  function isRegionExpanded(element) {
    if (!element || !isVisible(element)) return false;
    return element.getBoundingClientRect().width > 1;
  }

  function setAttributeIfChanged(element, name, value) {
    if (element && element.getAttribute(name) !== String(value)) {
      element.setAttribute(name, String(value));
    }
  }

  function ensureViewport() {
    let viewport = safeQuery('meta[name="viewport"]');
    if (!viewport && document.head) {
      viewport = document.createElement("meta");
      viewport.name = "viewport";
      document.head.appendChild(viewport);
    }
    if (viewport) viewport.content = "width=device-width, initial-scale=1, viewport-fit=cover";
  }

  function deactivatePortalDecorators() {
    const body = document.body;
    if (!body) return;

    body.classList.remove("sigaa-ux-discente-active");
    const system = safeQuery("#info-sistema");
    const portalBrand = system && safeQuery(".sigaa-ux-brand-copy", system);
    if (portalBrand && portalBrand.parentNode) {
      portalBrand.replaceWith(...Array.from(portalBrand.childNodes));
    }
    if (system) safeQueryAll(".sigaa-ux-brand-mark", system).forEach((mark) => mark.remove());

    const mobileNav = window.SigaaUX && window.SigaaUX.MobileNav;
    if (mobileNav && typeof mobileNav.destroy === "function") mobileNav.destroy();
    body.classList.remove("sigaa-ux-has-bottom-nav", "sigaa-ux-drawer-open", "sigaa-ux-mobile-menu-open");
  }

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
      if (tools) tools.classList.add("sigaa-ux-ava-header-tools");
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
    if (menu && !safeQuery(".sigaa-ux-ava-drawer-search", menu)) {
      const searchWrap = createDrawerSearch();
      const head = safeQuery(".sigaa-ux-ava-drawer-head", menu);
      if (head) head.after(searchWrap);
      else menu.prepend(searchWrap);
    }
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

    safeQueryAll("#formAva .topico-aula").forEach((topic) => {
      topic.classList.add("sigaa-ux-ava-topic");
      const title = safeQuery(".titulo", topic);
      const body = safeQuery(".conteudotopico", topic);
      if (title) {
        title.classList.add("sigaa-ux-ava-topic-title");
        setAttributeIfChanged(title, "role", "heading");
        setAttributeIfChanged(title, "aria-level", "2");
      }
      if (body) body.classList.add("sigaa-ux-ava-topic-content");
      safeQueryAll(".item", topic).forEach((item) => item.classList.add("sigaa-ux-ava-material"));
      safeQueryAll(".descricao-item", topic).forEach((description) => description.classList.add("sigaa-ux-ava-material-description"));
    });

    safeQueryAll("#barraDireita .blocoDireita").forEach((panel) => panel.classList.add("sigaa-ux-ava-side-panel"));
    safeQueryAll("#barraDireita .rich-stglpanel-header").forEach((heading) => heading.classList.add("sigaa-ux-ava-side-panel-heading"));
    safeQueryAll("#formAva table, #barraDireita table").forEach((table) => table.classList.add("sigaa-ux-ava-table"));
    safeQueryAll("#formAva input[title], #formAva textarea[title], #formAva select[title], #formAva button[title]").forEach((control) => {
      if (!control.hasAttribute("aria-label")) control.setAttribute("aria-label", control.getAttribute("title"));
    });
  }

  function decorateFormControls() {
    const profileTitle = safeQueryAll("#conteudo *").find((element) => {
      const text = (element.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
      return /gerenciar seu perfil para esta turma/.test(text) &&
        !Array.from(element.children || []).some((child) =>
          /gerenciar seu perfil para esta turma/.test((child.textContent || "").replace(/\s+/g, " ").trim().toLowerCase())
        );
    });
    const page = safeQuery("#conteudo");
    const profileRoot = profileTitle && (profileTitle.closest("form") || profileTitle.parentElement);
    const profileForm = safeQuery("#conteudo form[action*='PerfilUsuarioAva/']") ||
      safeQuery("#conteudo form:has(legend)");
    const form = profileForm || safeQuery("#formAva") || profileRoot || page;
    if (!form) return;
    form.classList.add("sigaa-ux-ava-form-surface");
    if (profileForm || profileTitle) form.classList.add("sigaa-ux-ava-profile-form");
    if (profileTitle) {
      profileTitle.classList.add("sigaa-ux-ava-profile-title");
      if (!safeQuery(":scope > .sigaa-ux-ava-profile-icon", profileTitle)) {
        profileTitle.prepend(makeIcon("fileText", "sigaa-ux-ava-profile-icon"));
      }
      if (page) page.classList.add("sigaa-ux-ava-profile-page");
    }

    safeQueryAll("input, textarea, select", form).forEach((control) => {
      control.classList.add("sigaa-ux-ava-control");
      if (!control.hasAttribute("aria-label")) {
        const label = control.id && safeQuery(`label[for="${CSS.escape(control.id)}"]`, form);
        if (label) control.setAttribute("aria-label", label.textContent.trim());
      }
    });

    safeQueryAll("input[type='submit'], input[type='button'], button, .rich-button, a.button", form).forEach((control) => {
      control.classList.add("sigaa-ux-ava-form-action");
      if (!control.hasAttribute("aria-label")) {
        const label = control.value || control.textContent || control.title;
        if (label.trim()) control.setAttribute("aria-label", label.trim());
      }
    });

    safeQueryAll("iframe, .rich-textarea, .rich-editor, [contenteditable='true']", form).forEach((editor) => {
      editor.classList.add("sigaa-ux-ava-editor");
      if (!editor.hasAttribute("title") && !editor.hasAttribute("aria-label")) {
        editor.setAttribute("aria-label", "Editor de perfil da turma");
      }
    });

    safeQueryAll("textarea", form).forEach((textarea) => {
      textarea.classList.add("sigaa-ux-ava-profile-textarea");
      if (!textarea.hasAttribute("aria-label")) textarea.setAttribute("aria-label", "Perfil da turma");
    });

    safeQueryAll(".botoes", form).forEach((actions) => actions.classList.add("sigaa-ux-ava-form-actions"));
    decorateProfileEditor(form);
  }

  function resolveEditorIcon(element) {
    if (typeof element === "string") {
      const label = element.toLowerCase();
      return resolveEditorIcon({ getAttribute: (name) => name === "title" ? label : "" });
    }
    const label = [
      element.getAttribute("title"),
      element.getAttribute("alt"),
      element.className,
      element.id,
      element.getAttribute("src"),
      element.parentElement && element.parentElement.getAttribute("title")
    ].filter(Boolean).join(" ").toLowerCase();
    if (/mce_bold|bold|negrito/.test(label)) return "bold";
    if (/mce_italic|italic|itálico|italico/.test(label)) return "italic";
    if (/mce_underline|underline|sublinhado/.test(label)) return "underline";
    if (/cut|recortar|cortar|scissors/.test(label)) return "cut";
    if (/copy|copiar/.test(label)) return "copy";
    if (/paste|colar/.test(label)) return "paste";
    if (/undo|desfazer/.test(label)) return "undo";
    if (/redo|refazer/.test(label)) return "redo";
    if (/justify.?left|esquerda/.test(label)) return "alignLeft";
    if (/justify.?center|central/.test(label)) return "alignCenter";
    if (/justify.?right|direita/.test(label)) return "alignRight";
    if (/justify.?full|justificar/.test(label)) return "alignJustify";
    if (/bullist|bullet|marcadores|list-bulleted/.test(label)) return "listBulleted";
    if (/numlist|number|numerada|list-numbered/.test(label)) return "listNumbered";
    if (/link/.test(label)) return "link";
    if (/forecolor|cor do texto|cor/.test(label)) return "textColor";
    if (/search|buscar|find|localizar/.test(label)) return "find";
    if (/replace|substituir/.test(label)) return "replace";
    if (/strikethrough|strike|tachado/.test(label)) return "strikethrough";
    if (/subscript|subscrito/.test(label)) return "subscript";
    if (/superscript|sobrescrito/.test(label)) return "superscript";
    if (/charmap|caracter|special-character/.test(label)) return "specialCharacter";
    if (/highlight|marca-texto|marcador/.test(label)) return "highlight";
    if (/chevron|arrow|dropdown/.test(label)) return "chevronDown";
    return null;
  }

  function decorateProfileEditor(form) {
    safeQueryAll(".mceLayout, .mceEditor, .mceToolbar", form).forEach((editor) => {
      editor.classList.add("sigaa-ux-ava-profile-editor");
    });

    safeQueryAll(".mceButton, .mceButtonEnabled, .mceButtonDisabled", form).forEach((button) => {
      const label = button.getAttribute("title") ||
        button.getAttribute("aria-label") ||
        safeQuery("[title]", button)?.getAttribute("title") ||
        button.textContent.trim();
      if (label && !button.hasAttribute("aria-label")) button.setAttribute("aria-label", label);
      if (label && !button.hasAttribute("title")) button.setAttribute("title", label);
      button.classList.add("sigaa-ux-ava-editor-button");
      const legacyIcon = safeQuery(".mceIcon", button);
      if (legacyIcon) {
        if (!safeQuery(":scope > .sigaa-ux-ava-editor-icon", legacyIcon)) {
          const key = resolveEditorIcon(`${button.className} ${legacyIcon.className} ${label}`);
          if (key) {
            const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
            svg.setAttribute("aria-hidden", "true");
            legacyIcon.appendChild(svg);
            legacyIcon.classList.add("sigaa-ux-ava-editor-icon-host");
            setEditorButtonState(button, key);
          }
        }
        safeQueryAll("img", button).forEach((image) => {
          image.setAttribute("aria-hidden", "true");
          image.dataset.sigaaUxAvaLegacy = "true";
        });
        return;
      }
      if (safeQuery(":scope > .sigaa-ux-ava-editor-icon", button)) return;
      const key = resolveEditorIcon(`${button.className} ${label}`);
      if (!key) return;
      const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
      svg.setAttribute("aria-hidden", "true");
      button.appendChild(svg);
      setEditorButtonState(button, key);
      safeQueryAll("img", button).forEach((image) => {
        image.setAttribute("aria-hidden", "true");
        image.dataset.sigaaUxAvaLegacy = "true";
      });
    });

    safeQueryAll(".mceIcon", form).forEach((icon) => {
      const button = icon.closest(".mceButton, .mceButtonEnabled, .mceButtonDisabled");
      if (!button || safeQuery(":scope > .sigaa-ux-ava-editor-icon", icon)) return;
      const key = resolveEditorIcon(`${button.className} ${icon.className} ${button.getAttribute("title") || ""}`);
      if (!key) return;
      const svg = makeSvg(key, "sigaa-ux-ava-editor-icon");
      svg.setAttribute("aria-hidden", "true");
      icon.appendChild(svg);
      icon.classList.add("sigaa-ux-ava-editor-icon-host");
    });

    safeQueryAll(".mceIframeContainer iframe", form).forEach((iframe) => {
      iframe.classList.add("sigaa-ux-ava-editor-frame");
      if (!iframe.hasAttribute("title")) iframe.setAttribute("title", "Área de edição do perfil da turma");
    });
  }

  function setEditorButtonState(button, key) {
    if (/bold|italic|underline|strikethrough/.test(key)) {
      button.setAttribute("aria-pressed", String(
        button.classList.contains("mceButtonActive") ||
        button.classList.contains("mceActive") ||
        button.getAttribute("aria-pressed") === "true"
      ));
    }
    if (button.classList.contains("mceButtonDisabled") || button.hasAttribute("disabled")) {
      button.setAttribute("aria-disabled", "true");
    }
  }

  function decorateMobileAccordions() {
    const mobile = isMobileViewport();
    const news = safeQuery("#ultimaNoticia");
    if (news) {
      const heading = safeQuery(":scope > h4", news) || safeQuery("h4", news);
      const content = safeQuery(".conteudoNoticia", news);
      if (heading && content) {
        heading.classList.add("sigaa-ux-ava-news-toggle");
        setAttributeIfChanged(heading, "role", "button");
        if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "0");
        if (!content.id) content.id = createUniqueId("sigaa-ux-ava-news-content");
        setAttributeIfChanged(heading, "aria-controls", content.id);
        if (!heading.dataset.sigaaUxAvaInitialized) {
          news.classList.toggle("sigaa-ux-ava-news-collapsed", mobile);
          heading.dataset.sigaaUxAvaInitialized = "true";
        } else if (!mobile) {
          news.classList.remove("sigaa-ux-ava-news-collapsed");
        }
        setAttributeIfChanged(heading, "aria-expanded", !news.classList.contains("sigaa-ux-ava-news-collapsed"));
      }
    }

    safeQueryAll("#formAva .topico-aula").forEach((topic) => {
      const heading = safeQuery(":scope > .titulo", topic);
      const content = safeQuery(":scope > .conteudotopico", topic);
      if (!heading || !content) return;
      heading.classList.add("sigaa-ux-ava-topic-toggle");
      setAttributeIfChanged(heading, "role", "button");
      if (!heading.hasAttribute("tabindex")) heading.setAttribute("tabindex", "0");
      if (!content.id) content.id = createUniqueId("sigaa-ux-ava-topic-content");
      setAttributeIfChanged(heading, "aria-controls", content.id);
      if (!safeQuery(":scope > .sigaa-ux-ava-collapse-icon", heading)) {
        heading.appendChild(makeIcon("chevronDown", "sigaa-ux-ava-collapse-icon"));
      }
      if (!heading.dataset.sigaaUxAvaInitialized) {
        topic.classList.toggle("sigaa-ux-ava-topic-collapsed", mobile);
        heading.dataset.sigaaUxAvaInitialized = "true";
      } else if (!mobile) {
        topic.classList.remove("sigaa-ux-ava-topic-collapsed");
      }
      setAttributeIfChanged(heading, "aria-expanded", !topic.classList.contains("sigaa-ux-ava-topic-collapsed"));
    });
  }

  function toggleAccordionHeading(heading) {
    if (!heading || !isMobileViewport()) return false;
    if (heading.classList.contains("sigaa-ux-ava-news-toggle")) {
      const news = heading.closest("#ultimaNoticia");
      if (!news) return false;
      news.classList.toggle("sigaa-ux-ava-news-collapsed");
      setAttributeIfChanged(heading, "aria-expanded", !news.classList.contains("sigaa-ux-ava-news-collapsed"));
      return true;
    }
    if (heading.classList.contains("sigaa-ux-ava-topic-toggle")) {
      const topic = heading.closest(".topico-aula");
      if (!topic) return false;
      topic.classList.toggle("sigaa-ux-ava-topic-collapsed");
      setAttributeIfChanged(heading, "aria-expanded", !topic.classList.contains("sigaa-ux-ava-topic-collapsed"));
      return true;
    }
    return false;
  }

  function collapseSidePanelsOnMobile() {
    if (!isMobileViewport()) return;
    safeQueryAll("#barraDireita .rich-stglpanel").forEach((panel) => {
      if (panel.dataset.sigaaUxAvaMobileInitialized === "true") return;
      const body = safeQuery(".rich-stglpanel-body", panel);
      const heading = safeQuery(".rich-stglpanel-header", panel);
      if (body && heading && getComputedStyle(body).display !== "none") {
        // RichFaces/SimpleTogglePanel mantém seu estado original ao receber o clique nativo.
        heading.click();
      }
      panel.dataset.sigaaUxAvaMobileInitialized = "true";
    });
  }

  function addContentSectionHeading() {
    const news = safeQuery("#ultimaNoticia");
    const form = safeQuery("#formAva");
    if (!form || !news || safeQuery("#sigaa-ux-ava-content-heading", form)) return;
    const section = document.createElement("section");
    section.id = "sigaa-ux-ava-content-heading";
    section.className = "sigaa-ux-ava-section-heading";
    const title = document.createElement("h2");
    title.textContent = "Conteúdo programático e tópicos de aula";
    const description = document.createElement("p");
    description.textContent = "Aulas, materiais e atividades da disciplina";
    section.append(title, description);
    news.insertAdjacentElement("afterend", section);
  }

  function replaceLegacyIcon(img, key, className) {
    if (!img || !img.parentNode || img.dataset.sigaaSvgIcon === "true") return;
    const svg = makeSvg(key, className || "sigaa-ux-ava-svg-icon");
    ["width", "height", "title", "aria-label"].forEach((attribute) => {
      if (img.hasAttribute(attribute)) svg.setAttribute(attribute, img.getAttribute(attribute));
    });
    svg.setAttribute("focusable", "false");
    img.replaceWith(svg);
  }

  function decorateFunctionalCloseImage(img) {
    if (!img || img.dataset.sigaaSvgOverlay === "true" || !img.parentNode) return;
    const wrapper = document.createElement("span");
    wrapper.className = "sigaa-ux-ava-close-svg-wrap";
    wrapper.setAttribute("aria-hidden", "true");
    const svg = makeSvg("close", "sigaa-ux-ava-svg-icon");
    // O IMG original permanece no DOM, preservando o listener RichFaces ligado ao nó.
    img.dataset.sigaaSvgOverlay = "true";
    img.style.opacity = "0";
    img.style.width = "17px";
    img.style.height = "17px";
    img.style.position = "relative";
    img.style.display = "block";
    img.style.zIndex = "1";
    img.style.cursor = "pointer";
    img.parentNode.insertBefore(wrapper, img);
    wrapper.append(img, svg);
  }

  function decorateActionIcon(control, key) {
    if (!control || !control.parentNode || control.dataset.sigaaSvgAction === "true") return;
    const wrapper = document.createElement("span");
    wrapper.className = "sigaa-ux-ava-action-svg-wrap";
    const svg = makeSvg(key, "sigaa-ux-ava-action-icon");
    control.dataset.sigaaSvgAction = "true";
    control.classList.add("sigaa-ux-ava-action-control");
    // O controle original permanece no DOM para preservar submits e listeners do SIGAA.
    control.parentNode.insertBefore(wrapper, control);
    wrapper.append(control, svg);
  }

  function resolveActionIconKey(element) {
    if (!element) return null;
    const classes = Array.from(element.classList).join(" ").toLowerCase();
    const label = `${element.getAttribute("aria-label") || ""} ${element.getAttribute("title") || ""}`.toLowerCase();
    const identity = `${element.id || ""} ${element.getAttribute("name") || ""}`.toLowerCase();
    const haystack = `${classes} ${label} ${identity}`;
    if (/(portaldiscente|p[aá]gina inicial|\binicio\b|\bin[ií]cio\b|\bhome\b)/.test(haystack)) return "home";
    if (/(imprimir|print)/.test(haystack)) return "printer";
    if (/(paginad|\blista\b|\blist\b)/.test(haystack)) return "list";
    if (/(trocar|troca|\bswap\b|exchange|switch)/.test(haystack)) return "swap";
    if (/(configura|op[cç][oõ]es|engrenagem|ajustes|settings|gear|\bcog\b)/.test(haystack)) return "settings";
    if (/(atualiz|refresh|recarreg|sincroniz)/.test(haystack)) return "refresh";
    if (/(voltar|volta|retorn|arrow_left)/.test(haystack)) return "arrowLeft";
    if (/(ajuda|help)/.test(haystack)) return "info";
    return null;
  }

  function decorateCourseActions(scope) {
    queryIncludingRoot("#formAcoesTurma button, #menuTurmaVirtual button, #menuTurmaVirtual a", scope || document).forEach((button) => {
      safeQueryAll(".ui-icon, .ui-button-icon-primary", button).forEach((icon) => {
        if (icon.dataset.sigaaUxAvaIcon === "true") return;
        const key = resolveActionIconKey(icon) || resolveActionIconKey(button);
        if (!key) return;
        icon.dataset.sigaaUxAvaIcon = "true";
        icon.classList.add("sigaa-ux-ava-ui-icon");
        button.classList.add("sigaa-ux-ava-action-button");
        icon.appendChild(makeSvg(key, "sigaa-ux-ava-ui-icon-svg"));
      });
    });
  }

  function queryIncludingRoot(selector, scope) {
    const matches = safeQueryAll(selector, scope || document);
    if (scope && scope.nodeType === 1 && typeof scope.matches === "function" && scope.matches(selector)) {
      matches.unshift(scope);
    }
    return matches;
  }

  function replaceLegacyIcons(root) {
    const scope = root || document;
    queryIncludingRoot('#toggleDireita img[src*="painel_seta_dir.png"]', scope).forEach((img) => replaceLegacyIcon(img, "chevronLeft", "sigaa-ux-ava-svg-icon"));
    const contentScope = scope === document ? (safeQuery("#formAva") || document) : scope;
    queryIncludingRoot('img[src*="/porta_arquivos/icones/pdf.png"]', contentScope).forEach((img) => replaceLegacyIcon(img, "filePdf", "sigaa-ux-ava-file-icon"));
    queryIncludingRoot('img[src*="/porta_arquivos/icones/tarefa.png"]', contentScope).forEach((img) => replaceLegacyIcon(img, "clipboardCheck", "sigaa-ux-ava-file-icon"));
    queryIncludingRoot('img[src*="/sigaa/img/email_go.png"], img[src*="/sigaa/img/mail_write.gif"]', contentScope).forEach((img) => replaceLegacyIcon(img, "mail", "sigaa-ux-ava-file-icon"));
    queryIncludingRoot('img.hidelink[src*="/sigaa/img/close.png"]', scope).forEach(decorateFunctionalCloseImage);

    const actionIcons = [
      ["home.gif", "home"],
      ["print.gif", "printer"],
      ["imprimir.gif", "printer"],
      ["printer.png", "printer"],
      ["refresh.png", "refresh"],
      ["configuracoes.png", "settings"],
      ["trocar.gif", "swap"],
      ["undo.png", "undo"],
      ["voltar.gif", "arrowLeft"],
      ["arrow_left.png", "arrowLeft"]
    ];
    actionIcons.forEach(([file, key]) => {
      const selector = [
        `#cabecalho img[src*="${file}"]`,
        `#cabecalho input[type="image"][src*="${file}"]`,
        `#menuTurmaVirtual img[src*="${file}"]`,
        `#menuTurmaVirtual input[type="image"][src*="${file}"]`
      ].join(", ");
      queryIncludingRoot(selector, scope).forEach((control) => decorateActionIcon(control, key));
    });
  }

  function decorateSidePanelToggle(heading) {
    if (!heading) return;
    let marker = safeQuery(":scope > .rich-stglpanel-marker", heading)
      || safeQuery(".rich-stglpanel-marker", heading);
    if (!marker) {
      marker = document.createElement("span");
      marker.className = "rich-stglpanel-marker";
    }
    marker.classList.add("sigaa-ux-ava-collapse-icon");
    marker.setAttribute("aria-hidden", "true");
    const current = safeQuery("svg.sigaa-ux-ava-collapse-svg", marker);
    if (!current) {
      marker.textContent = "";
      marker.appendChild(makeSvg("chevronDown", "sigaa-ux-ava-collapse-svg"));
    }
    if (heading.lastChild !== marker) heading.appendChild(marker);
  }

  function decorateDisclosureHeaders() {
    const menuIconMap = [
      ["itemMenuHeaderTurma", "graduation"],
      ["itemMenuHeaderAlunos", "student"],
      ["itemMenuHeaderMateriais", "folder"],
      ["itemMenuHeaderAtividades", "clipboardCheck"],
      ["itemMenuHeaderRelatorios", "chart"],
      ["itemMenuHeaderAjuda", "info"]
    ];
    safeQueryAll("#barraEsquerda .rich-panelbar-interior").forEach((panel) => {
      const headers = safeQueryAll(GROUP_HEADERS, panel);
      const content = safeQuery(".rich-panelbar-content-exterior", panel);
      if (!content) return;
      if (!content.id) content.id = createUniqueId("sigaa-ux-ava-menu-content");
      const expanded = content.style.display !== "none";
      headers.forEach((header) => {
        if (header.classList.contains("rich-panelbar-header-act")) return;
        const iconRule = menuIconMap.find(([className]) => header.classList.contains(className));
        if (!safeQuery(":scope > .sigaa-ux-ava-nav-icon", header)) {
          header.prepend(makeIcon(iconRule ? iconRule[1] : "more", "sigaa-ux-ava-nav-icon"));
        }
        if (!safeQuery(":scope > .sigaa-ux-ava-nav-caret", header)) {
          const caret = document.createElement("span");
          caret.className = "sigaa-ux-ava-nav-caret";
          caret.setAttribute("aria-hidden", "true");
          caret.appendChild(makeIcon("chevron", "sigaa-ux-ava-nav-caret-svg"));
          header.appendChild(caret);
        }
        setAttributeIfChanged(header, "role", "button");
        if (!header.hasAttribute("tabindex")) header.setAttribute("tabindex", "0");
        setAttributeIfChanged(header, "aria-controls", content.id);
        setAttributeIfChanged(header, "aria-expanded", expanded);
        const label = header.textContent.trim();
        if (label && !header.hasAttribute("aria-label")) header.setAttribute("aria-label", label);
      });
    });

    const sideIconMap = [
      ["Andamento", "chart"],
      ["Notícias", "book"],
      ["Enquete", "info"],
      ["Atividades", "clipboardCheck"],
      ["Avaliações", "clipboard"],
      ["Mensagens", "mail"]
    ];
    safeQueryAll("#barraDireita .rich-stglpanel").forEach((panel) => {
      const heading = safeQuery(".rich-stglpanel-header", panel);
      if (!heading || safeQuery(":scope > .sigaa-ux-ava-panel-icon", heading)) return;
      const title = heading.textContent.trim();
      const rule = sideIconMap.find(([prefix]) => title.startsWith(prefix));
      if (rule) heading.prepend(makeIcon(rule[1], "sigaa-ux-ava-panel-icon"));
    });

    const rightToggle = safeQuery("#toggleDireita");
    if (rightToggle) setAttributeIfChanged(rightToggle, "aria-expanded", isRegionExpanded(safeQuery("#barraDireita")));

    safeQueryAll("#barraDireita .rich-stglpanel-header").forEach((header) => {
      decorateSidePanelToggle(header);
      setAttributeIfChanged(header, "role", "button");
      if (!header.hasAttribute("tabindex")) header.setAttribute("tabindex", "0");
      const panel = header.closest(".rich-stglpanel");
      const content = panel && safeQuery(".rich-stglpanel-body", panel);
      if (content) {
        if (!content.id) content.id = createUniqueId("sigaa-ux-ava-panel");
        setAttributeIfChanged(header, "aria-controls", content.id);
        setAttributeIfChanged(header, "aria-expanded", content.style.display !== "none");
      }
      const label = header.textContent.trim();
      if (label && !header.hasAttribute("aria-label")) header.setAttribute("aria-label", label);
    });
  }

  function expandSideSections() {
    if (isMobileViewport()) return;
    safeQueryAll("#barraEsquerda .rich-panelbar-interior").forEach((panel) => {
      if (panel.dataset.sigaaUxAvaAutoExpanded === "true") return;
      panel.dataset.sigaaUxAvaAutoExpanded = "true";
      const content = safeQuery(".rich-panelbar-content-exterior", panel);
      if (content && getComputedStyle(content).display === "none") content.style.display = "block";
    });
    safeQueryAll("#barraDireita .rich-stglpanel").forEach((panel) => {
      if (panel.dataset.sigaaUxAvaAutoExpanded === "true") return;
      panel.dataset.sigaaUxAvaAutoExpanded = "true";
      const body = safeQuery(".rich-stglpanel-body", panel);
      if (body && getComputedStyle(body).display === "none") body.style.display = "block";
    });
  }

  function syncToolbarState() {
    const toolbar = safeQuery("#sigaa-ux-ava-toolbar");
    if (!toolbar || !document.body) return;
    const mobile = isMobileViewport();
    safeQueryAll("[data-ava-toggle]", toolbar).forEach((button) => {
      const kind = button.dataset.avaKind;
      let expanded = false;
      if (mobile) expanded = document.body.classList.contains(button.dataset.avaToggle);
      else if (kind === "menu") expanded = !document.body.classList.contains(MENU_COLLAPSED);
      else expanded = !document.body.classList.contains(ASIDE_DESKTOP_COLLAPSED);
      setAttributeIfChanged(button, "aria-expanded", expanded);
    });
  }

  function focusFirstVisible(selector) {
    const target = safeQueryAll(selector).find((element) => isVisible(element));
    if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
  }

  function lockDrawerScroll(locked) {
    document.body.classList.toggle(DRAWER_ACTIVE, locked);
  }

  function setTopLayerPopover(element, open) {
    if (!element) return;
    const canControlPopover = typeof element.showPopover === "function" &&
      typeof element.hidePopover === "function";
    if (!canControlPopover) return;

    try {
      const isOpen = element.matches(":popover-open");
      if (open && !isOpen) element.showPopover();
      if (!open && isOpen) element.hidePopover();
    } catch (_) {
      // CSS classes continuam como fallback nos navegadores sem suporte completo.
    }
  }

  function toggleMobileRegion(button) {
    const stateClass = button.dataset.avaToggle;
    if (!stateClass) return;
    const opening = !document.body.classList.contains(stateClass);
    setTopLayerPopover(safeQuery("#formMenu"), false);
    setTopLayerPopover(safeQuery("#barraDireita"), false);
    setTopLayerPopover(safeQuery("#sigaa-ux-ava-backdrop"), false);
    document.body.classList.remove(MENU_OPEN, ASIDE_OPEN);
    if (opening) document.body.classList.add(stateClass);
    if (opening) {
      const backdrop = safeQuery("#sigaa-ux-ava-backdrop");
      setTopLayerPopover(backdrop, true);
      const target = stateClass === MENU_OPEN
        ? safeQuery("#formMenu")
        : safeQuery("#barraDireita");
      setTopLayerPopover(target, true);
    }
    lockDrawerScroll(opening);
    syncToolbarState();

    if (opening) {
      window.requestAnimationFrame(() => {
        if (stateClass === MENU_OPEN) focusFirstVisible("#barraEsquerda .sigaa-ux-ava-drawer-close, #barraEsquerda .rich-panelbar-header, #barraEsquerda .rich-panelbar-header-act");
        else focusFirstVisible("#barraDireita .sigaa-ux-ava-drawer-close, #barraDireita .rich-stglpanel-header");
      });
    }
  }

  function closeMobileRegions(restoreFocus) {
    const hadMenu = document.body.classList.contains(MENU_OPEN);
    const hadAside = document.body.classList.contains(ASIDE_OPEN);
    document.body.classList.remove(MENU_OPEN, ASIDE_OPEN);
    setTopLayerPopover(safeQuery("#formMenu"), false);
    setTopLayerPopover(safeQuery("#barraDireita"), false);
    setTopLayerPopover(safeQuery("#sigaa-ux-ava-backdrop"), false);
    lockDrawerScroll(false);
    syncToolbarState();
    if (!restoreFocus) return;
    const selector = hadMenu
      ? '[data-ava-toggle="sigaa-ux-ava-menu-open"]'
      : (hadAside ? '[data-ava-toggle="sigaa-ux-ava-aside-open"]' : null);
    const button = selector && safeQuery(selector, safeQuery("#sigaa-ux-ava-toolbar"));
    if (button) button.focus({ preventScroll: true });
  }

  function adjustCollapsedDesktopCenter() {
    // O layout desktop é controlado pelo CSS Grid desta extensão; o layout legado
    // continua presente para os handlers JSF, mas não calcula mais as colunas visuais.
    syncToolbarState();
  }

  function toggleDesktopMenu(button) {
    const expanded = document.body.classList.toggle(MENU_COLLAPSED) === false;
    setAttributeIfChanged(button, "aria-expanded", expanded);
    button.title = expanded ? "Recolher menu da disciplina" : "Mostrar menu da disciplina";
    syncToolbarState();
  }

  function toggleDesktopAside(button) {
    const expanded = document.body.classList.toggle(ASIDE_DESKTOP_COLLAPSED) === false;
    setAttributeIfChanged(button, "aria-expanded", expanded);
    button.title = expanded ? "Recolher painel da disciplina" : "Mostrar painel da disciplina";
    syncToolbarState();
  }

  function handleToolbarToggle(button) {
    if (isMobileViewport()) toggleMobileRegion(button);
    else if (button.dataset.avaKind === "menu") toggleDesktopMenu(button);
    else toggleDesktopAside(button);
  }

  function bindInteractions(baseLayout) {
    if (baseLayout.dataset.sigaaUxAvaEvents === "bound") return;
    baseLayout.dataset.sigaaUxAvaEvents = "bound";

    document.addEventListener("click", (event) => {
      if (event.target.closest("#sigaa-ux-ava-backdrop")) {
        closeMobileRegions(true);
      }
    });

    baseLayout.addEventListener("click", (event) => {
      const toggle = event.target.closest("[data-ava-toggle]");
      if (toggle && baseLayout.contains(toggle)) {
        handleToolbarToggle(toggle);
        return;
      }
      const close = event.target.closest("[data-ava-close]");
      if (close && baseLayout.contains(close)) {
        closeMobileRegions(true);
        return;
      }
      if (event.target.closest("#sigaa-ux-ava-backdrop")) {
        closeMobileRegions(true);
        return;
      }
      // Fechar somente após selecionar uma opção; cabeçalhos RichFaces apenas expandem grupos.
      if (isMobileViewport() && event.target.closest("#formMenu a")) {
        closeMobileRegions(false);
        return;
      }
      const accordionHeading = event.target.closest(".sigaa-ux-ava-news-toggle, .sigaa-ux-ava-topic-toggle");
      if (accordionHeading && baseLayout.contains(accordionHeading) && isMobileViewport()) {
        event.preventDefault();
        toggleAccordionHeading(accordionHeading);
        return;
      }
      const header = event.target.closest(DISCLOSURE_HEADERS);
      if (header && baseLayout.contains(header)) window.requestAnimationFrame(() => {
        decorateDisclosureHeaders();
        collapseSidePanelsOnMobile();
      });
    });

    baseLayout.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && (document.body.classList.contains(MENU_OPEN) || document.body.classList.contains(ASIDE_OPEN))) {
        event.preventDefault();
        closeMobileRegions(true);
        return;
      }
      if (event.key !== "Enter" && event.key !== " ") return;
      const accordionHeading = event.target.closest(".sigaa-ux-ava-news-toggle, .sigaa-ux-ava-topic-toggle");
      if (accordionHeading && isMobileViewport()) {
        event.preventDefault();
        if (!event.repeat) toggleAccordionHeading(accordionHeading);
        return;
      }
      const header = event.target.closest(DISCLOSURE_HEADERS);
      if (!header || !baseLayout.contains(header) || event.target.closest("button, a, input, select, textarea")) return;
      event.preventDefault();
      if (event.repeat) return;
      header.click();
      window.requestAnimationFrame(decorateDisclosureHeaders);
    });

    window.addEventListener("resize", () => {
      if (!isMobileViewport()) {
        closeMobileRegions(false);
        window.requestAnimationFrame(() => {
          adjustCollapsedDesktopCenter();
          expandSideSections();
          decorateDisclosureHeaders();
        });
      } else {
        window.requestAnimationFrame(() => {
          decorateMobileAccordions();
          collapseSidePanelsOnMobile();
        });
      }
      syncToolbarState();
    }, { passive: true });
  }

  function observeDynamicContent(baseLayout) {
    if (baseLayout.__sigaaUxAvaObserver) return;
    let scheduled = false;
    const observer = new MutationObserver(() => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(() => {
        scheduled = false;
        ensureContentLandmarks();
        decorateFormControls();
        addContentSectionHeading();
        decorateCourseActions(baseLayout);
        expandSideSections();
        decorateDisclosureHeaders();
        decorateMobileAccordions();
        collapseSidePanelsOnMobile();
        replaceLegacyIcons(baseLayout);
      });
    });
    observer.observe(baseLayout, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "src", "class"] });
    baseLayout.__sigaaUxAvaObserver = observer;
    window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
  }

  function init() {
    const baseLayout = safeQuery("#baseLayout");
    if (!document.body || !baseLayout || !isAvaContext()) return false;
    if (document.body.classList.contains(BODY_ACTIVE)) return true;
    deactivatePortalDecorators();

    document.body.classList.add(BODY_ACTIVE, "sigaa-ux-active");
    document.documentElement.classList.add("sigaa-ux-document", "sigaa-ux-ava-document");
    ensureViewport();
    decorateHeader();
    decorateRegions();
    createToolbar(baseLayout);
    createDrawerElements(baseLayout);
    ensureContentLandmarks();
    decorateFormControls();
    addContentSectionHeading();
    decorateCourseActions(baseLayout);
    expandSideSections();
    decorateDisclosureHeaders();
    decorateMobileAccordions();
    collapseSidePanelsOnMobile();
    replaceLegacyIcons(baseLayout);
    bindInteractions(baseLayout);
    observeDynamicContent(baseLayout);
    syncToolbarState();
    return true;
  }

  if (!init() && document.documentElement) {
    const bootstrapObserver = new MutationObserver(() => {
      if (init()) bootstrapObserver.disconnect();
    });
    bootstrapObserver.observe(document.documentElement, { childList: true, subtree: true });
    window.addEventListener("pagehide", () => bootstrapObserver.disconnect(), { once: true });
  }
})();
