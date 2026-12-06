/* SIGAA MAIS — AVA Widgets
   Accordions mobile, ícones vetoriais, ações da turma e painéis laterais. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaWidgets = (() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const core = window.SigaaUX && window.SigaaUX.AvaCore;
  if (!dom || !icons || !core) return {};

  const { safeQuery, safeQueryAll } = dom;
  const { makeIcon, makeSvg } = icons;
  const {
    GROUP_HEADERS,
    createUniqueId,
    isMobileViewport,
    isRegionExpanded,
    setAttributeIfChanged
  } = core;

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
        if (!safeQuery(":scope > .sigaa-ux-ava-collapse-icon", heading)) {
          heading.appendChild(makeIcon("chevronDown", "sigaa-ux-ava-collapse-icon"));
        }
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
      topic.classList.remove("sigaa-ux-ava-topic-collapsed");
      const heading = safeQuery(":scope > .titulo", topic);
      if (heading) {
        heading.classList.remove("sigaa-ux-ava-topic-toggle");
        heading.removeAttribute("role");
        heading.removeAttribute("tabindex");
        heading.removeAttribute("aria-controls");
        heading.removeAttribute("aria-expanded");
      }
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
    return false;
  }

  function collapseSidePanelsOnMobile() {
    // Painéis da barra direita permanecem sempre abertos no desktop e no mobile.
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

  function queryIncludingRoot(selector, scope) {
    const matches = safeQueryAll(selector, scope || document);
    if (scope && scope.nodeType === 1 && typeof scope.matches === "function" && scope.matches(selector)) {
      matches.unshift(scope);
    }
    return matches;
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

  function replaceLegacyIcons(root) {
    const scope = root || document;
    queryIncludingRoot('#toggleDireita img[src*="painel_seta_dir.png"]', scope).forEach((img) => replaceLegacyIcon(img, "chevronLeft", "sigaa-ux-ava-svg-icon"));
    const contentScope = scope === document ? (safeQuery("#formAva") || document) : scope;
    queryIncludingRoot('img[src*="/porta_arquivos/icones/pdf.png"]', contentScope).forEach((img) => replaceLegacyIcon(img, "filePdf", "sigaa-ux-ava-file-icon"));
    queryIncludingRoot('img[src*="/porta_arquivos/icones/tarefa.png"]', contentScope).forEach((img) => replaceLegacyIcon(img, "clipboardCheck", "sigaa-ux-ava-file-icon"));
    queryIncludingRoot('img[src*="/sigaa/img/email_go.png"], img[src*="/sigaa/img/mail_write.gif"]', contentScope).forEach((img) => replaceLegacyIcon(img, "mail", "sigaa-ux-ava-file-icon"));
    queryIncludingRoot('img.hidelink[src*="/sigaa/img/close.png"]', scope).forEach(decorateFunctionalCloseImage);

    const pagBtn = safeQuery('#formAva button[id*="botaoMenuAulas"]', scope);
    const pagBar = pagBtn && pagBtn.closest(".naoImprimir");
    if (pagBar) {
      pagBar.classList.add("sigaa-ux-ava-pag-bar");
      pagBtn.classList.add("sigaa-ux-ava-pag-select-btn");
      const leftNav = safeQuery('span[id*="navegacaoEsquerda"]', pagBar);
      if (leftNav) {
        leftNav.classList.add("sigaa-ux-ava-pag-nav", "is-prev");
        const leftImg = safeQuery('img[src*="bt_esquerda"]', leftNav);
        if (leftImg) {
          leftNav.classList.toggle("is-disabled", !leftImg.closest("a"));
          replaceLegacyIcon(leftImg, "chevronLeft", "sigaa-ux-ava-pag-svg");
        }
      }
      const rightNav = safeQuery('span[id*="navegacaoDireita"]', pagBar);
      if (rightNav) {
        rightNav.classList.add("sigaa-ux-ava-pag-nav", "is-next");
        const rightImg = safeQuery('img[src*="bt_direita"]', rightNav);
        if (rightImg) {
          rightNav.classList.toggle("is-disabled", !rightImg.closest("a"));
          replaceLegacyIcon(rightImg, "chevronRight", "sigaa-ux-ava-pag-svg");
        }
      }
    }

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
    safeQueryAll(".rich-stglpanel-marker, .sigaa-ux-ava-collapse-icon", heading).forEach((marker) => {
      marker.remove();
    });
  }

  function decorateDisclosureHeaders() {
    const menuIconMap = [
      ["itemMenuHeaderTurma", "graduation"],
      ["itemMenuHeaderAlunos", "users"],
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
        const iconRule = menuIconMap.find(([className]) => header.classList.contains(className));
        if (!safeQuery(":scope > .sigaa-ux-ava-nav-icon", header)) {
          header.prepend(makeIcon(iconRule ? iconRule[1] : "more", "sigaa-ux-ava-nav-icon"));
        }
        if (!safeQuery(":scope > .sigaa-ux-ava-nav-caret", header)) {
          const caret = document.createElement("span");
          caret.className = "sigaa-ux-ava-nav-caret";
          caret.setAttribute("aria-hidden", "true");
          caret.appendChild(makeIcon("chevronDown", "sigaa-ux-ava-nav-caret-svg"));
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
      if (heading && !safeQuery(":scope > .sigaa-ux-ava-panel-icon", heading)) {
        const title = heading.textContent.trim();
        const rule = sideIconMap.find(([prefix]) => title.startsWith(prefix));
        if (rule) heading.prepend(makeIcon(rule[1], "sigaa-ux-ava-panel-icon"));
      }
      safeQueryAll(".rich-stglpanel-body a", panel).forEach((link) => {
        if (/^\s*\(Visualizar\)\s*$/i.test(link.textContent || "")) {
          link.textContent = "Visualizar";
          link.classList.add("sigaa-ux-ava-aside-view-link");
        }
      });
    });

    const rightToggle = safeQuery("#toggleDireita");
    if (rightToggle) setAttributeIfChanged(rightToggle, "aria-expanded", isRegionExpanded(safeQuery("#barraDireita")));

    safeQueryAll("#barraDireita .rich-stglpanel-header").forEach((header) => {
      decorateSidePanelToggle(header);
      header.removeAttribute("role");
      header.removeAttribute("tabindex");
      header.removeAttribute("aria-expanded");
      header.removeAttribute("aria-controls");
    });
  }

  function expandSideSections() {
    safeQueryAll("#barraDireita .rich-stglpanel").forEach((panel) => {
      const body = safeQuery(".rich-stglpanel-body", panel);
      if (body && getComputedStyle(body).display === "none") body.style.display = "block";
    });
    if (isMobileViewport()) return;
    safeQueryAll("#barraEsquerda .rich-panelbar-interior").forEach((panel) => {
      if (panel.dataset.sigaaUxAvaAutoExpanded === "true") return;
      panel.dataset.sigaaUxAvaAutoExpanded = "true";
      const content = safeQuery(".rich-panelbar-content-exterior", panel);
      if (content && getComputedStyle(content).display === "none") content.style.display = "block";
    });
  }

  return {
    decorateMobileAccordions,
    toggleAccordionHeading,
    collapseSidePanelsOnMobile,
    addContentSectionHeading,
    decorateCourseActions,
    replaceLegacyIcons,
    decorateDisclosureHeaders,
    expandSideSections
  };
})();
