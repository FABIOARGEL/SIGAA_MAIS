/* SIGAA MAIS — Biblioteca · Visualizar Meu Perfil de Interesse
   Enriquece cabeçalho, painel de usuário, instruções, legenda, painéis PrimeFaces,
   seleção de bibliotecas e retorno ao portal, preservando JSF/A4J/RichFaces e PrimeFaces. */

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
    '#formMeuPerfilDeInteresse, form[action*="/biblioteca/disseminacao_seletiva_informacao/listaMeuPerfilDeInteresse.jsf"]'
  );
  const isPerfilInteressePage =
    window.location.pathname.includes(
      "/biblioteca/disseminacao_seletiva_informacao/listaMeuPerfilDeInteresse.jsf"
    ) || Boolean(form);

  if (!isPerfilInteressePage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-biblioteca-perfil-interesse-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-perfil-interesse-active");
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

  // ── 4. Instruções (.descricaoOperacao) ─────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    const infoTable = notice.querySelector("table");
    if (infoTable) infoTable.classList.add("sigaa-ux-info-box");
  }

  // ── 5. Formulário, legenda SVG e ações dinâmicas ───────────────────────────
  function replaceLegacyDeleteIcons(root) {
    if (!root) return;
    root.querySelectorAll('a:has(img[src*="delete"])').forEach((link) => {
      if (link.classList.contains("sigaa-ux-view-action")) return;
      link.classList.add("sigaa-ux-view-action", "sigaa-ux-view-action-danger");
      const label = link.getAttribute("title") || "Remover informação";
      link.setAttribute("title", label);
      link.setAttribute("aria-label", label);
      link.textContent = "";
      link.appendChild(makeIcon("close", "sigaa-ux-view-icon"));
    });
  }

  if (form) {
    form.classList.add("sigaa-ux-perfil-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-action-legend");
      legend.setAttribute("aria-label", "Legenda de ações");
      Array.from(legend.querySelectorAll("img")).forEach((img) => {
        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon("close", "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger"));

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

    // Substitui ajuda.gif por ícone SVG mantendo eventos de hover originais
    form.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      const btn = document.createElement("span");
      btn.className = "sigaa-ux-help-trigger";
      btn.setAttribute("role", "img");
      btn.setAttribute("aria-label", "Ajuda sobre áreas de conhecimento");
      btn.setAttribute("tabindex", "0");
      if (img.getAttribute("onmouseover")) btn.setAttribute("onmouseover", img.getAttribute("onmouseover"));
      if (img.getAttribute("onmouseout")) btn.setAttribute("onmouseout", img.getAttribute("onmouseout"));
      btn.appendChild(makeIcon("info", "sigaa-ux-help-icon"));
      img.replaceWith(btn);
    });

    // Classes nos botões de rodapé do formulário
    const submitBtn = document.getElementById("formMeuPerfilDeInteresse:cmdAtualizarPerfil");
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary");
    const cancelBtn = document.getElementById("formMeuPerfilDeInteresse:cmdCancelarAtualizacaoPerfil");
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary");

    replaceLegacyDeleteIcons(form);

    // Observa atualizações A4J nas tabelas de assuntos/autores
    const observer = new MutationObserver(() => replaceLegacyDeleteIcons(form));
    observer.observe(form, { childList: true, subtree: true });
  }

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-biblioteca-footer");
})();
