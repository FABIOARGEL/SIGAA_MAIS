/* SIGAA MAIS — Graduação · Resumo do Componente Curricular
   (/sigaa/graduacao/componente_graduacao/view.jsf e forward em lista.jsf)
   Enriquece cabeçalho, painel de usuário, menu acadêmico, tabela de dados gerais,
   cargas horárias, currículos e botões de retorno preservando JSF e JSCookMenu. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const viewCaption = document.querySelector("#conteudo table.visualizacao caption");
  const isResumoView =
    (window.location.pathname.includes("/graduacao/componente_graduacao/view.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('form[action*="/graduacao/componente_graduacao/view.jsf"]')) ||
    Boolean(viewCaption && /componente\s+curricular/i.test(viewCaption.textContent || ""));

  if (!isResumoView) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-graduacao-componente-view-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-componente-view-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Menu acadêmico e Breadcrumb ─────────────────────────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX?.MenuObserver?.initObserver) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    window.SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) {
    breadcrumb.classList.add("sigaa-ux-breadcrumb");
  }

  // ── 4. Legenda (.infoAltRem) e Tabela de Visualização ──────────────────────
  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    legend.classList.add("sigaa-ux-legend");
    const img = legend.querySelector("img");
    const textSpan = legend.querySelector("span");
    const text = clean(textSpan ? textSpan.textContent : legend.textContent).replace(/^:\s*/, "");
    if (img && text) {
      legend.textContent = "";
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      const label = document.createElement("span");
      label.textContent = text;
      item.append(makeIcon("book", "sigaa-ux-legend-icon"), label);
      legend.appendChild(item);
    }
  });

  const viewTable = safeQuery("#conteudo table.visualizacao");
  if (viewTable) {
    if (!viewTable.closest(".sigaa-ux-view-card")) {
      const card = document.createElement("div");
      card.className = "sigaa-ux-view-card";
      viewTable.parentNode.insertBefore(card, viewTable);
      card.appendChild(viewTable);
    }

    // Marca linhas de subtotal em Cargas Horárias e substitui ícones de ajuda
    viewTable.querySelectorAll("table.subFormulario tr").forEach((tr) => {
      if (/subtotal|total/i.test(tr.textContent)) {
        tr.classList.add("sigaa-ux-subtotal-row");
      }
    });

    viewTable.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      const help = document.createElement("button");
      help.type = "button";
      help.className = "sigaa-ux-inline-help";
      help.setAttribute("aria-label", "Mais informações sobre esta carga horária");
      const over = img.getAttribute("onmouseover") || img.getAttribute("onMouseOver");
      const out = img.getAttribute("onmouseout") || img.getAttribute("onMouseOut");
      if (over) help.setAttribute("onmouseover", over);
      if (out) help.setAttribute("onmouseout", out);
      help.addEventListener("click", () => {
        const popup = help.parentElement?.querySelector(".popUp");
        if (!popup) return;
        const isVisible = popup.style.visibility === "visible";
        popup.style.visibility = isVisible ? "hidden" : "visible";
      });
      help.appendChild(makeIcon("info", "sigaa-ux-inline-svg"));
      img.replaceWith(help);
    });
  }

  // ── 5. Tabela de Currículos ────────────────────────────────────────────────
  const curriculosTable = safeQuery("#listaCurriculosComponente");
  if (curriculosTable) {
    const headers = Array.from(curriculosTable.querySelectorAll("thead th")).map((th) =>
      clean(th.textContent)
    );
    curriculosTable.querySelectorAll("tbody > tr").forEach((row) => {
      Array.from(row.children)
        .filter((el) => el.tagName === "TD")
        .forEach((cell, idx) => {
          if (headers[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", headers[idx]);
          }
        });
    });
  }

  // ── 6. Botões Voltar e Portal do Discente ──────────────────────────────────
  const backHistoryLink = safeQuery('#conteudo a[href*="history.go"]');
  const portalBackLink = Array.from(document.querySelectorAll('a[href*="verPortalDiscente.do"]')).find(
    (a) => !a.closest("#cabecalho") && !a.closest("#conteudo")
  );

  if (backHistoryLink || portalBackLink) {
    const footerActions = document.createElement("div");
    footerActions.className = "sigaa-ux-actions-footer";

    if (backHistoryLink) {
      const oldCenter = backHistoryLink.closest("center");
      backHistoryLink.classList.add("sigaa-ux-back-btn");
      backHistoryLink.textContent = "Voltar";
      backHistoryLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
      footerActions.appendChild(backHistoryLink);
      if (oldCenter) oldCenter.remove();
    }

    if (portalBackLink) {
      const oldBar = portalBackLink.parentElement;
      portalBackLink.classList.add("sigaa-ux-back-link");
      if (!portalBackLink.querySelector(".sigaa-ux-back-icon")) {
        portalBackLink.prepend(makeIcon("home", "sigaa-ux-back-icon"));
      }
      footerActions.appendChild(portalBackLink);
      if (oldBar && oldBar.tagName === "DIV") oldBar.remove();
    }

    const contentEl = safeQuery("#conteudo");
    if (contentEl) {
      contentEl.appendChild(footerActions);
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-footer");
})();
