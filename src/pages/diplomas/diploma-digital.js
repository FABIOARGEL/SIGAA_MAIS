/* =============================================================================
   SIGAA UX — Registros de Diplomas Digitais Emitidos pela Instituição
   Suporta rota direta e forward JSF em /portais/discente/discente.jsf.
   ============================================================================= */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

  function isDiplomaDigitalPage() {
    if (safeQuery("#baseLayout #formAva") || (window.location.pathname.includes("/portais/docente/") && !document.querySelector("#conteudo form:not(#form_menu_discente)"))) {
      return false;
    }
    return Boolean(
      (window.location.pathname.includes("/diplomas/diploma_digital/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      safeQuery('form[action*="/diplomas/diploma_digital/lista.jsf"]')
    );
  }

  function enhanceLegend() {
    const legend = safeQuery("#conteudo .infoAltRem");
    if (!legend || legend.dataset.sigaaUxReady === "1") return;
    legend.dataset.sigaaUxReady = "1";
    legend.removeAttribute("style");
    legend.setAttribute("aria-label", "Legenda de ações");

    const img = safeQuery("img", legend);
    if (img && makeIcon) {
      img.replaceWith(makeIcon("research"));
    }
  }

  function enhanceTable() {
    const table = safeQuery("#conteudo table.listagem#listagem");
    if (!table || table.dataset.sigaaUxReady === "1") return;
    table.dataset.sigaaUxReady = "1";
    table.removeAttribute("style");

    const headers = safeQueryAll("thead th", table).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    safeQueryAll("tbody tr", table).forEach((tr) => {
      const cells = safeQueryAll("td", tr);
      if (cells.length === 1 && !headers.length) {
        const td = cells[0];
        const msg = (td.textContent || "").replace(/\s+/g, " ").trim();
        td.removeAttribute("style");
        const box = document.createElement("div");
        box.className = "sigaa-ux-diploma-empty";
        if (makeIcon) box.appendChild(makeIcon("graduation"));
        const p = document.createElement("p");
        p.className = "sigaa-ux-diploma-empty-title";
        p.textContent = msg || "Nenhum diploma digital encontrado.";
        box.appendChild(p);
        td.replaceChildren(box);
        return;
      }

      cells.forEach((td, idx) => {
        if (headers[idx] && !td.hasAttribute("data-label")) {
          td.setAttribute("data-label", headers[idx]);
        }
        safeQueryAll("a", td).forEach((link) => {
          const viewImg = safeQuery('img[src*="view.gif"]', link);
          if (viewImg && makeIcon) {
            const label = link.getAttribute("title") || viewImg.getAttribute("title") || "Visualizar Diploma";
            link.classList.add("sigaa-ux-view-action");
            link.setAttribute("aria-label", label);
            link.setAttribute("title", label);
            link.replaceChildren(makeIcon("research"));
          }
        });
      });
    });
  }

  function enhanceHeaderAndFooter() {
    const addClass = dom && dom.addClass ? dom.addClass : (el, cls) => el && el.classList.add(cls);
    const systemHeader = safeQuery("#info-sistema");
    if (systemHeader) {
      systemHeader.classList.add("sigaa-ux-system-header");
      systemHeader.setAttribute("aria-label", "Cabeçalho institucional");
      const title = safeQuery("h1", systemHeader);
      const subtitle = safeQuery("h3", systemHeader);
      if (title && subtitle && !safeQuery(".sigaa-ux-brand-copy", systemHeader)) {
        const brand = document.createElement("div");
        brand.className = "sigaa-ux-brand-copy";
        brand.append(title, subtitle);
        systemHeader.prepend(brand);
        if (makeIcon) systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
      }
      if (dom && typeof dom.ensureBrandHomeLink === "function") {
        dom.ensureBrandHomeLink();
      }
      const tools = safeQuery(".dir", systemHeader);
      if (tools) {
        tools.classList.add("sigaa-ux-header-tools");
        safeQueryAll("span.acessibilidade", tools).forEach((item) => item.classList.add("sigaa-ux-accessibility-tools"));
        const exitLink = safeQuery(".sair-sistema a", tools);
        if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      }
    }

    const userPanel = safeQuery("#painel-usuario");
    if (userPanel) {
      addClass(userPanel, "sigaa-ux-user-panel");
      userPanel.setAttribute("aria-label", "Painel do usuário");
    }

    const userInfo = safeQuery("#info-usuario");
    if (userInfo) {
      userInfo.classList.add("sigaa-ux-user-info");
      addClass(safeQuery(".usuario", userInfo), "sigaa-ux-user-name");
      addClass(safeQuery(".unidade", userInfo), "sigaa-ux-user-unit");
      addClass(safeQuery(".periodo-atual", userInfo), "sigaa-ux-semester");
    }

    const userMenu = safeQuery("#menu-usuario");
    if (userMenu) {
      userMenu.classList.add("sigaa-ux-user-actions");
      userMenu.setAttribute("aria-label", "Ações rápidas do usuário");
      const list = safeQuery("ul", userMenu);
      if (list) {
        const quickIcons = {
          "módulos": "app",
          "cx. postal": "mail",
          "abrir chamado": "clipboard",
          "menu discente": "graduation",
          "alterar senha": "shield"
        };
        safeQueryAll(":scope > li", list).forEach((item) => {
          item.classList.add("sigaa-ux-user-action");
          const link = safeQuery("a", item);
          if (!link) return;
          link.classList.add("sigaa-ux-user-action-link");
          const label = (link.textContent || "").replace(/\s+/g, " ").trim();
          const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
          if (!safeQuery(".sigaa-ux-user-action-icon", link) && makeIcon) {
            link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
          }
          link.setAttribute("aria-label", label);
        });
      }
    }

    const backWrap = safeQuery('#container > div[style*="text-align: center"] a[href*="verPortalDiscente"]');
    if (backWrap && !backWrap.classList.contains("sigaa-ux-diploma-back-btn")) {
      backWrap.classList.add("sigaa-ux-diploma-back-btn");
      backWrap.setAttribute("aria-label", "Voltar ao Portal do Discente");
      if (makeIcon) backWrap.prepend(makeIcon("arrowLeft"));
    }
  }

  function init() {
    if (!document.body || !isDiplomaDigitalPage()) return;
    if (document.body.dataset.sigaaUxDiplomaDigitalReady === "1") return;
    document.body.dataset.sigaaUxDiplomaDigitalReady = "1";

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-diploma-digital-active", "sigaa-ux-page-shell");

    enhanceHeaderAndFooter();
    enhanceLegend();
    enhanceTable();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
