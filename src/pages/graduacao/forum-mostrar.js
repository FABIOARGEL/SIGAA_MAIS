/* SIGAA MAIS — Graduação · Fórum do Curso (Visualizar Tópico / Discussão)
   Enriquece cabeçalho, painel de usuário, barra de ações e legenda SVG,
   postagens do tópico, paginação SVG, formulário de resposta e retorno ao
   portal, preservando JSF/jsfcljs. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector(
    'form[action*="/graduacao/ForumCurso/mostrar.jsf"]'
  );
  const isForumMostrar =
    (window.location.pathname.includes("/graduacao/ForumCurso/mostrar.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isForumMostrar) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-graduacao-forum-mostrar-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-forum-mostrar-active");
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

  // ── 4. Ações, Legenda SVG, Postagens, Paginação e Resposta ─────────────────
  if (form) {
    form.classList.add("sigaa-ux-forum-mostrar-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Ações e legenda");

      legend.querySelectorAll("a").forEach((actionLink) => {
        const img = actionLink.querySelector("img");
        const text = (actionLink.textContent || "").replace(/\s+/g, " ").trim();
        if (img) img.remove();
        actionLink.classList.add("sigaa-ux-action-pill");
        actionLink.textContent = "";
        actionLink.append(
          makeIcon("check", "sigaa-ux-action-pill-icon"),
          document.createTextNode(text || "Seguir tópico")
        );
      });

      Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = "info";
        let iconClass = "sigaa-ux-legend-icon";

        if (src.includes("delete") || src.includes("bin")) {
          iconName = "close";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
        } else if (src.includes("despublicar")) {
          iconName = "info";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-warning";
        } else if (src.includes("site_add")) {
          iconName = "file";
        }

        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon(iconName, iconClass));

        const nextNode = img.nextSibling;
        img.parentNode.insertBefore(item, img);
        img.remove();

        if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
          const cleanText = nextNode.textContent.replace(/^\s*:\s*/, "").trim();
          if (cleanText) {
            const textSpan = document.createElement("span");
            textSpan.textContent = cleanText;
            item.appendChild(textSpan);
          }
          nextNode.remove();
        }
      });
    }

    // Postagens (table.formulario)
    form.querySelectorAll("table.formulario").forEach((postTable) => {
      postTable.classList.add("sigaa-ux-post-card");

      const headerRow = postTable.querySelector("tr.bg-claro");
      if (headerRow) {
        const headerCells = Array.from(headerRow.children).filter((el) => el.tagName === "TD");
        if (headerCells[0]) headerCells[0].classList.add("sigaa-ux-post-date");
        if (headerCells[1]) headerCells[1].classList.add("sigaa-ux-post-author");
        if (headerCells[2]) headerCells[2].classList.add("sigaa-ux-post-actions");
      }

      const bodyRow = postTable.querySelector("tr:not(.bg-claro)");
      if (bodyRow) {
        bodyRow.classList.add("sigaa-ux-post-body-row");
        const avatarCell = bodyRow.querySelector("td.bg-super-claro");
        if (avatarCell) {
          avatarCell.classList.add("sigaa-ux-post-avatar-cell");
          const avatarImg = avatarCell.querySelector("img");
          if (avatarImg) avatarImg.classList.add("sigaa-ux-post-avatar");
        }
        const contentCell = bodyRow.querySelector('td[colspan="2"]');
        if (contentCell) contentCell.classList.add("sigaa-ux-post-content");
      }

      const actionConfigs = [
        { selector: 'a:has(img[src*="despublicar"])', icon: "info", label: "Denunciar Mensagem", variant: "sigaa-ux-view-action-warning" },
        { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Remover Mensagem", variant: "sigaa-ux-view-action-danger" },
        { selector: 'a:has(img[src*="site_add"])', icon: "file", label: "Download", variant: "" }
      ];

      actionConfigs.forEach(({ selector, icon, label, variant }) => {
        postTable.querySelectorAll(selector).forEach((link) => {
          if (!link.classList.contains("sigaa-ux-view-action")) {
            link.classList.add("sigaa-ux-view-action");
            if (variant) link.classList.add(variant);
            const titleText = link.getAttribute("title") || label;
            link.setAttribute("title", titleText);
            link.setAttribute("aria-label", titleText);
            link.textContent = "";
            link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
          }
        });
      });
    });

    // Paginação (<center> com pageFirst/Previous/Next/Last + Página X / Y)
    const pagerCenter = Array.from(form.querySelectorAll(":scope > center")).find((c) =>
      c.querySelector('span[id*="page"], a[id*="page"]')
    );
    if (pagerCenter) {
      pagerCenter.classList.add("sigaa-ux-pagination");
      pagerCenter.querySelectorAll("img").forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        const isDisabled = src.includes("_des");
        let iconName = "chevronRight";
        if (src.includes("primeira")) iconName = "chevronsLeft";
        else if (src.includes("voltar")) iconName = "chevronLeft";
        else if (src.includes("ultima")) iconName = "chevronsRight";

        const wrap = img.closest("a, span");
        if (wrap) {
          wrap.classList.add("sigaa-ux-page-btn");
          if (isDisabled) wrap.classList.add("sigaa-ux-page-btn-disabled");
          const alt = img.getAttribute("alt") || "";
          if (alt) wrap.setAttribute("aria-label", alt);
        }
        img.replaceWith(makeIcon(iconName, "sigaa-ux-view-icon"));
      });

      const nextCenter = pagerCenter.nextElementSibling;
      if (nextCenter && nextCenter.tagName === "CENTER" && /página/i.test(nextCenter.textContent)) {
        nextCenter.classList.add("sigaa-ux-page-info");
        pagerCenter.appendChild(nextCenter);
      }
    }

    // Formulário de resposta (table.subFormulario)
    const replyTable = form.querySelector("table.subFormulario");
    if (replyTable) {
      replyTable.classList.add("sigaa-ux-reply-box");
      const msgArea = replyTable.querySelector('textarea[id*="mensagem"]');
      if (msgArea) {
        msgArea.setAttribute("aria-label", "Mensagem de resposta");
        msgArea.setAttribute("placeholder", "Escreva sua resposta ao tópico...");
      }
      const postBtn = replyTable.querySelector('tfoot input[id*="postarmensagens"]');
      if (postBtn) postBtn.classList.add("sigaa-ux-btn-primary");
      const backBtn = replyTable.querySelector('tfoot input[id*="voltarMsg"]');
      if (backBtn) backBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");
})();
