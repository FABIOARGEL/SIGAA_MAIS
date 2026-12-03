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

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-estrutura-resumo-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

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
    if (title) {
      title.querySelectorAll("span").forEach((span) => {
        span.textContent = span.textContent.replace(/\s*-\s*$/, "").trim();
      });
    }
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
      tools.querySelectorAll("style").forEach((s) => s.remove());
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
    const period = userInfo.querySelector(".periodo-atual");
    if (period) {
      period.classList.add("sigaa-ux-semester");
      period.querySelectorAll("br").forEach((br) => br.remove());
    }
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        modulos: "app",
        "caixa-postal": "mail",
        chamado: "info",
        menus: "graduation",
        "dados-pessoais": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        const link = item.querySelector("a");
        if (!link) return;
        item.classList.add("sigaa-ux-user-action");
        link.classList.add("sigaa-ux-user-action-link");
        const iconKey =
          Object.keys(quickIcons).find((cls) => item.classList.contains(cls)) || "file";
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(iconKey, "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", clean(link.textContent));
      });
    }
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
