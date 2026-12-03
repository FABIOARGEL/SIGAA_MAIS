/* SIGAA MAIS — Ensino · Solicitações de Suspensão de Programa
   Suporta rota direta (/sigaa/ensino/trancamento_programa/lista_trancamentos.jsf)
   e forward JSF em /portais/discente/discente.jsf. */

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
    '#conteudo form[action*="/ensino/trancamento_programa/lista_trancamentos.jsf"]:not([id*="form_menu_discente"]):not([name*="form_menu_discente"])'
  );
  const isTargetPage =
    (window.location.pathname.includes("/ensino/trancamento_programa/lista_trancamentos.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente") || (window.location.pathname.includes("/portais/docente/") && !document.querySelector("#conteudo form:not(#form_menu_discente)"))) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-ensino-trancamento-programa-active")) {
    return;
  }

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-ensino-trancamento-programa-active");

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const addClass = dom && dom.addClass ? dom.addClass : (el, cls) => el && el.classList.add(cls);
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : (name, cls) => {
    const span = document.createElement("span");
    if (cls) span.className = cls;
    return span;
  };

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
    const title = safeQuery("h1", systemHeader);
    const subtitle = safeQuery("h3", systemHeader);
    if (title && subtitle && !safeQuery(".sigaa-ux-brand-copy", systemHeader)) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    if (dom && typeof dom.ensureBrandHomeLink === "function") {
      dom.ensureBrandHomeLink();
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = safeQuery(".dir", systemHeader);
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      safeQueryAll("span.acessibilidade", tools).forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = safeQuery(".sair-sistema a", tools);
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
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
      list.setAttribute("aria-label", "Ações rápidas do usuário");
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
        if (!safeQuery(".sigaa-ux-user-action-icon", link)) {
          link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Painel de avisos/erros ──────────────────────────────────────────────
  const errorPanel = safeQuery("#conteudo #painel-erros");
  if (errorPanel) {
    errorPanel.classList.add("sigaa-ux-erros-panel");
    errorPanel.removeAttribute("style");
    const hasError = Boolean(errorPanel.querySelector("ul.erros, ul.error"));
    errorPanel.setAttribute("role", hasError ? "alert" : "status");
    const closeWrap = safeQuery("#fechar-painel-erros", errorPanel);
    if (closeWrap) {
      closeWrap.removeAttribute("style");
      const closeLink = safeQuery("a", closeWrap);
      if (closeLink) {
        closeLink.removeAttribute("style");
        closeLink.setAttribute("aria-label", "Fechar mensagens");
      }
    }
  }

  // ── 4. Card com dados do discente ──────────────────────────────────────────
  const studentTable = safeQuery("#conteudo table.visualizacao");
  if (studentTable) {
    studentTable.classList.add("sigaa-ux-student-card");
    studentTable.removeAttribute("style");
    safeQueryAll(":scope > tbody > tr", studentTable).forEach((row) => {
      const firstCell = safeQuery(":scope > td:first-child", row);
      if (firstCell && !firstCell.textContent.trim() && firstCell.children.length === 0) {
        firstCell.classList.add("sigaa-ux-spacer-cell");
      }
    });
  }

  // ── 5. Estado vazio e listagem (caso existam solicitações) ─────────────────
  if (form) {
    form.classList.add("sigaa-ux-trancamento-programa-form");

    safeQueryAll(":scope > div", form).forEach((div) => {
      if (div.dataset.sigaaUxEmptyReady === "1") return;
      const text = (div.textContent || "").replace(/\s+/g, " ").trim();
      if (/nenhuma solicita[çc][ãa]o/i.test(text) && !div.querySelector("table")) {
        div.dataset.sigaaUxEmptyReady = "1";
        div.removeAttribute("style");
        div.removeAttribute("align");
        div.classList.add("sigaa-ux-empty-state");
        div.prepend(makeIcon("file", "sigaa-ux-empty-icon"));
      }
    });

    safeQueryAll("table.listagem", form).forEach((table) => {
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
            const img = safeQuery('img[src*=".gif"], img[src*=".png"]', link);
            if (img) {
              const src = img.getAttribute("src") || "";
              const iconName = /delete|remover|cancel/i.test(src) ? "trash" : "eye";
              link.classList.add("sigaa-ux-action-icon-btn");
              link.setAttribute("aria-label", img.getAttribute("alt") || img.getAttribute("title") || "Ação");
              img.replaceWith(makeIcon(iconName));
            }
          });
        });
      });
    });
  }

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = safeQuery('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.removeAttribute("style");
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!safeQuery(".sigaa-ux-back-icon", backLink)) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-ensino-footer");
})();
