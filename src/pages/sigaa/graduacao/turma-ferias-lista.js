/* =============================================================================
   SIGAA UX — Solicitações de Turma de Férias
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
  const addClass = dom && dom.addClass ? dom.addClass : (el, cls) => el && el.classList.add(cls);
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

  function isTurmaFeriasListaPage() {
    if (safeQuery("#baseLayout #formAva") || safeQuery("#portal-docente") || (window.location.pathname.includes("/portais/docente/") && !document.querySelector("#conteudo form:not(#form_menu_discente)"))) {
      return false;
    }
    const heading = (safeQuery("#conteudo > h2")?.textContent || "").trim();
    return Boolean(
      (window.location.pathname.includes("/graduacao/solicitacao_ensino_individual/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      safeQuery('form[action*="/graduacao/solicitacao_ensino_individual/lista.jsf"]') ||
      /solicita[çc][õo]es de turma de f[ée]rias/i.test(heading)
    );
  }

  function enhanceHeaderAndFooter() {
    const systemHeader = safeQuery("#info-sistema");
    if (systemHeader) {
      systemHeader.classList.add("sigaa-ux-system-header");
      systemHeader.setAttribute("aria-label", "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas");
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

    addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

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

    const backLink = safeQuery('#container > div[style*="text-align: center"] a[href*="verPortalDiscente"]');
    if (backLink && !backLink.classList.contains("sigaa-ux-turma-ferias-back-btn")) {
      const backBar = backLink.parentElement;
      if (backBar) {
        backBar.removeAttribute("style");
        backBar.classList.add("sigaa-ux-back-bar");
      }
      backLink.classList.add("sigaa-ux-turma-ferias-back-btn");
      if (makeIcon) backLink.prepend(makeIcon("arrowLeft"));
    }
  }

  function enhanceContent() {
    const legend = safeQuery("#conteudo .infoAltRem");
    if (legend && legend.dataset.sigaaUxReady !== "1") {
      legend.dataset.sigaaUxReady = "1";
      legend.removeAttribute("style");
      const img = safeQuery("img", legend);
      if (img && makeIcon) img.replaceWith(makeIcon("trash"));
    }

    safeQueryAll("#conteudo > div").forEach((div) => {
      if (div.dataset.sigaaUxEmptyReady === "1") return;
      const text = (div.textContent || "").trim();
      if (/nenhuma solicita[çc][ãa]o/i.test(text) && !div.querySelector("table")) {
        div.dataset.sigaaUxEmptyReady = "1";
        div.removeAttribute("style");
        div.classList.add("sigaa-ux-turma-ferias-empty");
        if (makeIcon) div.prepend(makeIcon("calendar"));
      }
    });

    safeQueryAll("#conteudo table.listagem").forEach((table) => {
      if (table.dataset.sigaaUxReady === "1") return;
      table.dataset.sigaaUxReady = "1";
      table.removeAttribute("style");

      const headers = safeQueryAll("thead th", table).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );

      safeQueryAll("tbody tr", table).forEach((tr) => {
        safeQueryAll("td", tr).forEach((td, idx) => {
          if (headers[idx] && !td.hasAttribute("data-label")) {
            td.setAttribute("data-label", headers[idx]);
          }
          safeQueryAll("a", td).forEach((link) => {
            const img = safeQuery('img[src*="remover"]', link);
            if (img && makeIcon) {
              link.classList.add("sigaa-ux-action-icon-btn");
              link.setAttribute("aria-label", img.getAttribute("alt") || img.getAttribute("title") || "Cancelar solicitação");
              img.replaceWith(makeIcon("trash"));
            }
          });
        });
      });
    });
  }

  function ensureViewportMeta() {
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

  function init() {
    if (!document.body || !isTurmaFeriasListaPage()) return;
    if (document.body.dataset.sigaaUxTurmaFeriasReady === "1") return;
    document.body.dataset.sigaaUxTurmaFeriasReady = "1";

    ensureViewportMeta();
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-turma-ferias-active", "sigaa-ux-page-shell");

    enhanceHeaderAndFooter();
    enhanceContent();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
