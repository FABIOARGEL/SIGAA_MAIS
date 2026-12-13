/* SIGAA MAIS — Fallback Universal Seguro
   Ativa automaticamente APENAS em páginas do SIGAA que ainda não possuem
   módulo específico (sem body.sigaa-ux-*-active dedicado).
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
    if (document.body.classList.contains("sigaa-ux-fallback-active") || hasDedicatedPageModule()) return true;

    const isAllowedOrigin =
      window.location.hostname === "sigaa.ufopa.edu.br" ||
      window.location.protocol === "file:";
    if (!isAllowedOrigin) return true;

    const path = window.location.pathname || "";
    if (EXCLUDED_PATHS.some((part) => path.includes(part))) return true;
    if (document.querySelector("#portal-docente")) return true;
    if (document.querySelector("#baseLayout #formAva, #menuTurmaVirtual, #formAcoesTurma")) return true;
    if (document.querySelector("#relatorio-paisagem-container, #relatorio-container, #relatorio")) return true;

    return !Boolean(
      document.querySelector("#cabecalho, #info-sistema, #conteudo, #container") ||
      document.querySelector("table.formulario, table.listagem, table.visualizacao")
    );
  }

  if (shouldSkip()) return;

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (sel, root) => (root || document).querySelector(sel);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (sel, root) => Array.from((root || document).querySelectorAll(sel));

  document.body.classList.add("sigaa-ux-fallback-active");
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init();
  } else {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-page-shell");
  }

  // Envolve tabelas largas em scroll contido e anota data-label em listagens simples
  const content = safeQuery("#conteudo") || document.body;
  safeQueryAll("table.listagem, table.visualizacao", content).forEach((table) => {
    if (table.parentElement && table.parentElement.closest("table")) return;

    let wrapper = table.closest(".sigaa-ux-table-scroll, .sigaa-ux-fallback-table-scroll");
    if (!wrapper && table.parentNode) {
      wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-fallback-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    if (!table.classList.contains("listagem")) return;
    const headerRow = table.querySelector("thead tr");
    if (!headerRow) return;
    const headers = Array.from(headerRow.children)
      .filter((c) => c.tagName === "TH" || c.tagName === "TD")
      .map((c) => (c.textContent || "").replace(/\s+/g, " ").trim());
    if (headers.length < 2 || headers.length > 6) return;

    const bodyRows = Array.from(table.querySelectorAll(":scope > tbody > tr"));
    if (bodyRows.length === 0) return;
    const hasComplexSpan = bodyRows.some((row) =>
      Array.from(row.children).some((c) =>
        parseInt(c.getAttribute("rowspan") || "1", 10) > 1 ||
        parseInt(c.getAttribute("colspan") || "1", 10) > 1
      )
    );
    if (hasComplexSpan) return;

    bodyRows.forEach((row) => {
      Array.from(row.children)
        .filter((c) => c.tagName === "TD")
        .forEach((cell, idx) => {
          if (!cell.hasAttribute("data-label") && headers[idx]) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
    });

    table.classList.add("sigaa-ux-fallback-cards-eligible");
    if (wrapper) wrapper.classList.add("sigaa-ux-fallback-cards-wrap");
  });

  const mainEl = safeQuery("#conteudo");
  if (mainEl) {
    if (!mainEl.hasAttribute("role") && !document.querySelector("main, [role='main']")) {
      mainEl.setAttribute("role", "main");
    }
    if (!mainEl.hasAttribute("aria-label")) {
      mainEl.setAttribute("aria-label", "Conteúdo principal");
    }
  }
})();
