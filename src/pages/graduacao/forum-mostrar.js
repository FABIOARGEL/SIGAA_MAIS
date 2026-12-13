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

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-forum-mostrar-active", "sigaa-ux-page-shell");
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

  // ── 4. Ações, Legenda SVG, Postagens, Paginação e Resposta ─────────────────
  if (form) {
    form.classList.add("sigaa-ux-forum-mostrar-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Ações e legenda");

      legend.querySelectorAll("a").forEach((actionLink) => {
        actionLink.querySelectorAll("img, .sigaa-ux-legend-icon").forEach((el) => el.remove());
        const text = (actionLink.textContent || "").replace(/\s+/g, " ").trim();
        actionLink.classList.add("sigaa-ux-action-pill");
        actionLink.textContent = "";
        actionLink.append(
          makeIcon("check", "sigaa-ux-action-pill-icon"),
          document.createTextNode(text || "Seguir tópico")
        );
      });

      Array.from(legend.querySelectorAll(":scope > img, :scope > .sigaa-ux-legend-icon")).forEach((iconNode) => {
        const isImg = iconNode.tagName.toLowerCase() === "img";
        const src = isImg ? (iconNode.getAttribute("src") || "").toLowerCase() : "";
        const nextNode = iconNode.nextSibling;
        const nextText = nextNode && nextNode.nodeType === Node.TEXT_NODE ? nextNode.textContent : "";
        const cleanText = nextText.replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();
        const lowerText = cleanText.toLowerCase();

        let iconName = "info";
        let iconClass = "sigaa-ux-legend-icon";

        if (src.includes("delete") || src.includes("bin") || lowerText.includes("remover")) {
          iconName = "close";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
        } else if (src.includes("despublicar") || lowerText.includes("denunciar")) {
          iconName = "info";
          iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-warning";
        } else if (src.includes("site_add") || lowerText.includes("download")) {
          iconName = "download";
        }

        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon(iconName, iconClass));

        iconNode.parentNode.insertBefore(item, iconNode);
        iconNode.remove();

        if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
          if (cleanText) {
            const textSpan = document.createElement("span");
            textSpan.textContent = cleanText;
            item.appendChild(textSpan);
          }
          nextNode.remove();
        }
      });
    }

    // Postagens (table.formulario com pares tr.bg-claro + tr de conteúdo)
    form.querySelectorAll("table.formulario").forEach((postTable) => {
      if (postTable.dataset.sigaaUxPostsBuilt === "1") return;
      const headerRows = Array.from(postTable.querySelectorAll("tr.bg-claro"));
      if (headerRows.length === 0) return;

      const actionConfigs = [
        { selector: 'a:has(img[src*="despublicar"])', icon: "info", label: "Denunciar Mensagem", variant: "sigaa-ux-view-action-warning" },
        { selector: 'a:has(img[src*="delete"])', icon: "close", label: "Remover Mensagem", variant: "sigaa-ux-view-action-danger" },
        { selector: 'a:has(img[src*="site_add"])', icon: "download", label: "Download", variant: "" }
      ];

      const postsList = document.createElement("div");
      postsList.className = "sigaa-ux-posts-list";

      headerRows.forEach((headerRow) => {
        const headerCells = Array.from(headerRow.children).filter((el) => el.tagName === "TD");
        const bodyRow = headerRow.nextElementSibling;
        if (!bodyRow || bodyRow.tagName !== "TR" || bodyRow.classList.contains("bg-claro")) return;

        const dateText = headerCells[0] ? headerCells[0].textContent.replace(/\s+/g, " ").trim() : "";
        const rawAuthor = headerCells[1]
          ? headerCells[1].textContent.replace(/postado por\s*:/i, "").replace(/\s+/g, " ").trim()
          : "";
        const authorParts = rawAuthor.split(/\s*-\s*/).map((p) => p.trim()).filter(Boolean);
        const authorName = authorParts[0] || rawAuthor;
        const authorRegistration = authorParts.length > 1 ? authorParts.slice(1).join(" - ") : "";
        const subMetaText = [authorRegistration, dateText].filter(Boolean).join(" · ");

        const article = document.createElement("article");
        article.className = "sigaa-ux-post-item";

        const head = document.createElement("header");
        head.className = "sigaa-ux-post-head";

        // Avatar circular (ou ícone SVG quando no_picture.png)
        const avatarWrap = document.createElement("div");
        avatarWrap.className = "sigaa-ux-post-avatar-wrap";
        const avatarImg = bodyRow.querySelector("td.bg-super-claro img");
        const avatarSrc = avatarImg ? (avatarImg.getAttribute("src") || "").toLowerCase() : "";
        if (avatarImg && avatarSrc && !avatarSrc.includes("no_picture")) {
          avatarImg.classList.add("sigaa-ux-post-avatar");
          avatarImg.setAttribute("alt", authorName || "Foto do autor");
          avatarWrap.appendChild(avatarImg);
        } else {
          avatarWrap.classList.add("is-placeholder");
          avatarWrap.appendChild(makeIcon("user", "sigaa-ux-post-avatar-icon"));
        }

        const meta = document.createElement("div");
        meta.className = "sigaa-ux-post-meta";

        const nameEl = document.createElement("div");
        nameEl.className = "sigaa-ux-post-author-name";
        nameEl.textContent = authorName;
        meta.appendChild(nameEl);

        if (subMetaText) {
          const subEl = document.createElement("div");
          subEl.className = "sigaa-ux-post-submeta";
          subEl.textContent = subMetaText;
          meta.appendChild(subEl);
        }

        const actionsBar = document.createElement("div");
        actionsBar.className = "sigaa-ux-post-actions-bar";
        const actionCell = headerCells[2];
        if (actionCell) {
          actionConfigs.forEach(({ selector, icon, label, variant }) => {
            actionCell.querySelectorAll(selector).forEach((link) => {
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
          Array.from(actionCell.querySelectorAll("a")).forEach((link) => {
            actionsBar.appendChild(link);
          });
        }

        head.append(avatarWrap, meta);
        if (actionsBar.childElementCount > 0) {
          head.appendChild(actionsBar);
        }

        const body = document.createElement("div");
        body.className = "sigaa-ux-post-body";
        const contentCell = bodyRow.querySelector('td[colspan="2"]') || bodyRow.lastElementChild;
        if (contentCell) {
          while (contentCell.firstChild) {
            body.appendChild(contentCell.firstChild);
          }
        }

        article.append(head, body);
        postsList.appendChild(article);
      });

      if (postsList.childElementCount > 0) {
        postTable.dataset.sigaaUxPostsBuilt = "1";
        postTable.classList.add("sigaa-ux-legacy-posts-hidden");
        postTable.parentNode.insertBefore(postsList, postTable);
      }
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
