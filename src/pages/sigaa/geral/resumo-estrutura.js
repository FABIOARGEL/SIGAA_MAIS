/* SIGAA MAIS — Geral · Detalhes da Estrutura Curricular
   (/sigaa/geral/estrutura_curricular/resumo.jsf e forward em lista.jsf)
   Enriquece cabeçalho, painel de usuário, dados da estrutura, RichFaces tabPanel,
   tabelas de componentes e botões de retorno preservando RichFaces e PainelComponente. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isEstruturaResumo =
    Boolean(document.querySelector('form#formulario[action*="/geral/estrutura_curricular/resumo.jsf"]')) ||
    (window.location.pathname.includes("/geral/estrutura_curricular/resumo.jsf") &&
      !document.querySelector("#conteudo form:not(#form_menu_discente)"));

  if (!isEstruturaResumo) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-estrutura-resumo-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-estrutura-resumo-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Breadcrumb e Formulário de Detalhes ─────────────────────────────────
  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) {
    breadcrumb.classList.add("sigaa-ux-breadcrumb");
  }

  const detailForm = safeQuery('form#formulario[action*="/geral/estrutura_curricular/resumo.jsf"]');
  if (detailForm) {
    detailForm.classList.add("sigaa-ux-detail-form");

    detailForm.querySelectorAll('table.rich-table td.rich-table-cell:first-child a').forEach((a) => {
      a.classList.add("sigaa-ux-code-link");
    });

    detailForm.querySelectorAll('table[style*="background-color: #EFEBDE"]').forEach((summary) => {
      summary.classList.add("sigaa-ux-level-summary");
    });
  }

  // ── 4. Botões Voltar e Portal do Discente ──────────────────────────────────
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

  // ── 5. Enriquecimento do modal PainelComponente (#painel-detalhar) ─────────
  const enhanceModal = () => {
    const modal = document.getElementById("painel-detalhar");
    if (!modal) return;
    const closeBtn = modal.querySelector(".ydlg-close");
    if (closeBtn && !closeBtn.querySelector(".sigaa-ux-close-svg")) {
      closeBtn.textContent = "";
      closeBtn.setAttribute("aria-label", "Fechar modal");
      closeBtn.appendChild(makeIcon("close", "sigaa-ux-close-svg"));
    }
    modal.querySelectorAll(".infoAltRem").forEach((legend) => {
      if (legend.classList.contains("sigaa-ux-legend")) return;
      legend.classList.add("sigaa-ux-legend");
      const img = legend.querySelector("img");
      const text = clean(legend.textContent).replace(/^:\s*/, "");
      if (img && text) {
        legend.textContent = "";
        const label = document.createElement("span");
        label.textContent = text;
        legend.append(makeIcon("book", "sigaa-ux-legend-icon"), label);
      }
    });
    modal.querySelectorAll("table.subFormulario tr").forEach((tr) => {
      if (/subtotal|total/i.test(tr.textContent)) {
        tr.classList.add("sigaa-ux-subtotal-row");
      }
    });
    modal.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      const help = document.createElement("button");
      help.type = "button";
      help.className = "sigaa-ux-inline-help";
      help.setAttribute("aria-label", "Mais informações");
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
  };

  if (document.body) {
    const modalObserver = new MutationObserver(() => enhanceModal());
    modalObserver.observe(document.body, { childList: true, subtree: true });
    enhanceModal();
  }
})();
