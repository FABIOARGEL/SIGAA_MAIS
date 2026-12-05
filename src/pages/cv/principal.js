/* SIGAA MAIS — Comunidades Virtuais · Página Principal da Comunidade
   Enriquece cabeçalho, painel de usuário, barra de navegação da comunidade com ícones SVG,
   painel de informações, grade de participantes e blocos RichFaces, preservando JSF/jsfcljs. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const hasCommunityDom = Boolean(
    document.querySelector("#conteudo #wrapper #menuComunidade") ||
    document.querySelector("#conteudo #painelInfoComunidade")
  );
  const isPrincipalRoute =
    window.location.pathname.includes("/cv/principal.jsf") ||
    Boolean(document.querySelector('#conteudo form[action*="/cv/principal.jsf"]'));

  if (!isPrincipalRoute || !hasCommunityDom) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-cv-principal-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-cv-principal-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "cx. postal": "mail",
        "abrir chamado": "clipboard",
        "menu discente": "graduation",
        "alterar senha": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (!link) return;
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Navegação acadêmica (se presente) ───────────────────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Título da comunidade e barra de ferramentas (#menuComunidade) ───────
  const pageHeading = safeQuery("#conteudo > h2");
  if (pageHeading) {
    pageHeading.classList.add("sigaa-ux-cv-heading");
  }

  const menuComunidade = safeQuery("#menuComunidade");
  if (menuComunidade) {
    menuComunidade.classList.add("sigaa-ux-cv-toolbar-wrap");
    menuComunidade.setAttribute("role", "navigation");
    menuComunidade.setAttribute("aria-label", "Menu da comunidade virtual");

    const toolbarIcons = {
      principal: "home",
      topicos: "list",
      conteudo: "fileText",
      referencias: "bookmark",
      participantes: "users",
      participar: "userPlus",
      forum: "megaphone",
      chat: "mail",
      noticias: "bell",
      arquivos: "paperclip",
      enquetes: "chart"
    };

    menuComunidade.querySelectorAll("td.rich-toolbar-item > a").forEach((link) => {
      link.classList.add("sigaa-ux-cv-nav-link");
      const id = (link.id || "").toLowerCase();
      if (id.includes("desabilitad")) {
        link.classList.add("is-disabled");
      }
      if (link.classList.contains("principal")) {
        link.classList.add("is-current");
        link.setAttribute("aria-current", "page");
      }

      if (!link.querySelector(".sigaa-ux-cv-nav-icon")) {
        const matchedKey = Object.keys(toolbarIcons).find((cls) => link.classList.contains(cls));
        const iconName = matchedKey ? toolbarIcons[matchedKey] : "file";
        link.prepend(makeIcon(iconName, "sigaa-ux-cv-nav-icon"));
      }
    });
  }

  // ── 5. Informações da comunidade (#infoComunidade) e participantes ─────────
  const infoCard = safeQuery("#infoComunidade");
  if (infoCard) {
    infoCard.classList.add("sigaa-ux-cv-info-card");

    const moreLink = infoCard.querySelector("a.mais");
    if (moreLink && !moreLink.querySelector(".sigaa-ux-cv-link-icon")) {
      moreLink.classList.add("sigaa-ux-cv-more-link");
      moreLink.appendChild(makeIcon("chevronRight", "sigaa-ux-cv-link-icon"));
    }

    // Marca badge do tipo da comunidade (logo após o h4 "Tipo da Comunidade:")
    infoCard.querySelectorAll("h4").forEach((heading) => {
      if (/tipo da comunidade/i.test(heading.textContent || "")) {
        const nextP = heading.nextElementSibling;
        if (nextP && nextP.tagName === "P") {
          nextP.classList.add("sigaa-ux-cv-type-badge");
        }
      }
    });
  }

  const participantsCard = safeQuery("#listaParticipantes");
  if (participantsCard) {
    participantsCard.classList.add("sigaa-ux-cv-participants-card");

    const allParticipantsLink = participantsCard.querySelector("form#participantes a.participantes");
    if (allParticipantsLink) {
      allParticipantsLink.classList.add("sigaa-ux-cv-all-participants");
      if (!allParticipantsLink.querySelector(".sigaa-ux-cv-link-icon")) {
        allParticipantsLink.prepend(makeIcon("users", "sigaa-ux-cv-link-icon"));
      }
    }
  }

  // ── 6. Painéis RichFaces (#topicos) ────────────────────────────────────────
  const topicosContainer = safeQuery("#topicos");
  if (topicosContainer) {
    const topicosForm = topicosContainer.closest("form");
    if (topicosForm) {
      topicosForm.classList.add("sigaa-ux-cv-main-form");
    }

    topicosContainer.querySelectorAll(".rich-panel").forEach((panel) => {
      panel.classList.add("sigaa-ux-cv-panel");
      const header = panel.querySelector(".rich-panel-header");
      if (header) {
        const titleText = (header.textContent || "").toLowerCase();
        let iconName = "fileText";
        if (titleText.includes("notícia")) iconName = "bell";
        else if (titleText.includes("conteúdo")) iconName = "folder";
        else if (titleText.includes("enquete")) iconName = "chart";
        else if (titleText.includes("tópico")) iconName = "list";
        else if (titleText.includes("fórum")) iconName = "megaphone";

        if (!header.querySelector(".sigaa-ux-cv-panel-icon")) {
          header.prepend(makeIcon(iconName, "sigaa-ux-cv-panel-icon"));
        }
      }

      const body = panel.querySelector(".rich-panel-body");
      if (body) {
        body.querySelectorAll("p > a").forEach((actionLink) => {
          actionLink.classList.add("sigaa-ux-cv-panel-link");
        });
      }
    });
  }

  // ── 7. Link de retorno e rodapé ────────────────────────────────────────────
  const backLink =
    document.querySelector('#container > div > a[href*="/cv/index.jsp"]') ||
    document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-cv-footer");
})();
