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
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-ensino-trancamento-programa-active", "sigaa-ux-page-shell");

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

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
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
