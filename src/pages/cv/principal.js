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

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-cv-principal-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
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
