/* SIGAA MAIS — Fallback Universal Seguro
   Ativa automaticamente APENAS em páginas do SIGAA que ainda não possuem
   módulo específico (sem body.sigaa-ux-active / discente / ava).
   Ignora Portal Docente, AVA, Login, Menu Principal, páginas públicas,
   relatórios de impressão e iframes. Preserva 100% dos scripts legados. */

(() => {
  "use strict";

  const EXCLUDED_PATHS = [
    "/verTelaLogin.do",
    "/logar.do",
    "/mobile/touch/login.jsf",
    "/verMenuPrincipal.do",
    "/portais/docente/",
    "/ava/",
    "/public/"
  ];

  function hasDedicatedPageModule() {
    return Array.from(document.body.classList).some(
      (cls) =>
        cls.startsWith("sigaa-ux-") &&
        cls.endsWith("-active") &&
        cls !== "sigaa-ux-tabbar-active" &&
        cls !== "sigaa-ux-fallback-active"
    );
  }

  function shouldSkip() {
    if (window.self !== window.top) return true;
    if (!document.body) return true;

    // Nunca sobrescreve uma página já assumida por módulo específico
    if (
      document.body.classList.contains("sigaa-ux-fallback-active") ||
      hasDedicatedPageModule()
    ) {
      return true;
    }

    const isAllowedOrigin =
      window.location.hostname === "sigaa.ufopa.edu.br" ||
      window.location.protocol === "file:";
    if (!isAllowedOrigin) return true;

    const path = window.location.pathname || "";
    if (EXCLUDED_PATHS.some((part) => path.includes(part))) return true;

    // Exclui Portal Docente, AVA (mesmo via forward JSF) e relatórios de impressão
    if (document.querySelector("#portal-docente")) return true;
    if (document.querySelector("#baseLayout #formAva, #menuTurmaVirtual, #formAcoesTurma")) return true;
    if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return true;

    // Exige estrutura reconhecível do SIGAA para não afetar popups crus ou documentos simples
    const hasSigaaStructure = Boolean(
      document.querySelector("#cabecalho, #info-sistema, #conteudo, #container") ||
      document.querySelector("table.formulario, table.listagem, table.visualizacao")
    );
    return !hasSigaaStructure;
  }

  if (shouldSkip()) return;

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (sel, root) => (root || document).querySelector(sel);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const addClass = dom && dom.addClass ? dom.addClass : (el, ...cls) => { if (el) el.classList.add(...cls); };
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;
  const makeSvg = icons && icons.makeSvg ? icons.makeSvg : null;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-fallback-active");

  // Garante meta viewport mesmo se a página tiver sido aberta sem viewport.js
  function ensureViewport() {
    let viewport = document.querySelector('meta[name="viewport"]');
    if (!viewport && document.head) {
      viewport = document.createElement("meta");
      viewport.name = "viewport";
      document.head.appendChild(viewport);
    }
    if (viewport) {
      viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
    }
  }

  // ── 1. Cabeçalho institucional (#info-sistema) ─────────────────────────────
  function enhanceSystemHeader() {
    const systemHeader = safeQuery("#info-sistema");
    if (!systemHeader) return;

    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      if (makeIcon) {
        systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
      }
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

  // ── 2. Painel do usuário (#painel-usuario) ─────────────────────────────────
  function enhanceUserPanel() {
    addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

    const userInfo = safeQuery("#info-usuario");
    if (userInfo) {
      userInfo.classList.add("sigaa-ux-user-info");
      addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
      addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
      addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
    }

    const userMenu = safeQuery("#menu-usuario");
    if (!userMenu) return;

    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (!list) return;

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

      if (makeSvg && !link.querySelector(".sigaa-ux-user-action-icon")) {
        const label = (link.textContent || "").replace(/\s+/g, " ").trim().toLowerCase();
        const key = Object.keys(quickIcons).find((k) => label.includes(k));
        if (key) {
          link.prepend(makeSvg(quickIcons[key], "sigaa-ux-user-action-icon"));
        }
      }
    });
  }

  // ── 3. Tabelas responsivas (scroll contido + cards seguros em listagens) ───
  function enhanceTables() {
    const content = safeQuery("#conteudo") || document.body;
    const tables = safeQueryAll("table.listagem, table.visualizacao", content);

    tables.forEach((table) => {
      // Não embrulha tabelas aninhadas dentro de outra tabela
      if (table.parentElement && table.parentElement.closest("table")) return;

      let wrapper = table.closest(".sigaa-ux-table-scroll, .sigaa-ux-fallback-table-scroll");
      if (!wrapper && table.parentNode) {
        wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-fallback-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      if (!table.classList.contains("listagem")) return;

      // Só habilita cards no mobile para listagens simples (2..6 colunas, sem rowspan/colspan complexo)
      const headerRow = table.querySelector("thead tr");
      if (!headerRow) return;
      const headers = Array.from(headerRow.children)
        .filter((cell) => cell.tagName === "TH" || cell.tagName === "TD")
        .map((cell) => (cell.textContent || "").replace(/\s+/g, " ").trim());

      if (headers.length < 2 || headers.length > 6) return;

      const bodyRows = Array.from(table.querySelectorAll(":scope > tbody > tr"));
      if (bodyRows.length === 0) return;

      const hasComplexSpan = bodyRows.some((row) =>
        Array.from(row.children).some((cell) => {
          const rs = parseInt(cell.getAttribute("rowspan") || "1", 10);
          const cs = parseInt(cell.getAttribute("colspan") || "1", 10);
          return rs > 1 || cs > 1;
        })
      );
      if (hasComplexSpan) return;

      bodyRows.forEach((row) => {
        const cells = Array.from(row.children).filter((c) => c.tagName === "TD");
        cells.forEach((cell, idx) => {
          if (!cell.hasAttribute("data-label") && headers[idx]) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
      });

      table.classList.add("sigaa-ux-fallback-cards-eligible");
      if (wrapper) wrapper.classList.add("sigaa-ux-fallback-cards-wrap");
    });
  }

  // ── 4. Acessibilidade da região principal ──────────────────────────────────
  function enhanceMainRegion() {
    const content = safeQuery("#conteudo");
    if (!content) return;
    if (!content.hasAttribute("role") && !document.querySelector("main, [role='main']")) {
      content.setAttribute("role", "main");
    }
    if (!content.hasAttribute("aria-label")) {
      content.setAttribute("aria-label", "Conteúdo principal");
    }
  }

  // ── 5. Inicialização ───────────────────────────────────────────────────────
  ensureViewport();
  enhanceSystemHeader();
  enhanceUserPanel();
  enhanceTables();
  enhanceMainRegion();

  if (
    window.SigaaUX &&
    window.SigaaUX.MobileNav &&
    typeof window.SigaaUX.MobileNav.init === "function"
  ) {
    window.SigaaUX.MobileNav.init();
  }
})();
