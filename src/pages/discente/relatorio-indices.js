/* =============================================================================
   SIGAA UX — Relatório de Índices Acadêmicos
   Suporta rota direta e forward JSF em /portais/discente/discente.jsf.
   ============================================================================= */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

  function isIndicesReportPage() {
    if (safeQuery("#baseLayout #formAva") || window.location.pathname.includes("/portais/docente/")) {
      return false;
    }
    return Boolean(
      safeQuery("#relatorio-container #relatorio #tabelaDescricao") ||
      (window.location.pathname.includes("relatorio_indices_discente") && safeQuery("#relatorio-container"))
    );
  }

  function enhanceHeader() {
    const header = safeQuery("#relatorio-cabecalho");
    if (!header || header.dataset.sigaaUxReady === "1") return;
    header.dataset.sigaaUxReady = "1";
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Cabeçalho do relatório de índices acadêmicos");

    const backLink = safeQuery("#ufrn a", header);
    const backHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = (safeQuery(".dataAtual", header)?.textContent || "").replace(/\s+/g, " ").trim();

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-indices-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-indices-logo";
    if (makeIcon) logo.appendChild(makeIcon("brand"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-indices-brand-text";

    const title = document.createElement("p");
    title.className = "sigaa-ux-indices-brand-title";
    title.textContent = "UFOPA · SIGAA";

    const sub = document.createElement("p");
    sub.className = "sigaa-ux-indices-brand-sub";
    sub.textContent = dateText
      ? `Índices Acadêmicos · ${dateText}`
      : "Relatório de Índices Acadêmicos";

    brandText.append(title, sub);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-indices-header-actions";

    const portalBtn = document.createElement("a");
    portalBtn.className = "sigaa-ux-indices-btn is-header";
    portalBtn.href = backHref;
    portalBtn.setAttribute("aria-label", "Voltar ao Portal do Discente");
    if (makeIcon) portalBtn.appendChild(makeIcon("arrowLeft"));
    const portalSpan = document.createElement("span");
    portalSpan.textContent = "Portal do Discente";
    portalBtn.appendChild(portalSpan);

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-indices-btn is-header";
    printBtn.setAttribute("aria-label", "Imprimir relatório de índices acadêmicos");
    if (makeIcon) printBtn.appendChild(makeIcon("printer"));
    const printSpan = document.createElement("span");
    printSpan.textContent = "Imprimir";
    printBtn.appendChild(printSpan);
    printBtn.addEventListener("click", () => window.print());

    actions.append(portalBtn, printBtn);
    header.append(brand, actions);
  }

  function enhanceChartsAndFormulaLink() {
    const ident = safeQuery("#identificacao");
    if (ident) {
      ident.setAttribute("aria-label", "Identificação do discente");
    }

    safeQueryAll("#relatorio > table").forEach((tbl) => {
      if (tbl.id === "identificacao" || tbl.id === "tabelaDescricao" || tbl.classList.contains("tabelaRelatorio")) {
        return;
      }
      if (safeQuery('img[src*="cewolf"]', tbl)) {
        tbl.classList.add("sigaa-ux-indices-chart-table");
      }
    });

    const formulaLink = safeQuery("#relatorio #link");
    if (formulaLink && formulaLink.dataset.sigaaUxReady !== "1") {
      formulaLink.dataset.sigaaUxReady = "1";
      formulaLink.dataset.sigaaUxOrigHtml = formulaLink.innerHTML;
      formulaLink.className = "sigaa-ux-indices-btn is-surface";
      formulaLink.setAttribute("aria-label", "Visualizar Fórmulas para Cálculo");
      formulaLink.replaceChildren();
      if (makeIcon) formulaLink.appendChild(makeIcon("fileText"));
      const span = document.createElement("span");
      span.textContent = "Visualizar Fórmulas para Cálculo";
      formulaLink.appendChild(span);
    }

    const closeImg = safeQuery("#panel #hidelink");
    if (closeImg && !closeImg.closest(".sigaa-ux-indices-modal-close-wrap")) {
      const wrap = document.createElement("span");
      wrap.className = "sigaa-ux-indices-modal-close-wrap";
      wrap.setAttribute("title", "Fechar");
      if (makeIcon) wrap.appendChild(makeIcon("close", "sigaa-ux-indices-modal-close-icon"));
      closeImg.parentNode.insertBefore(wrap, closeImg);
      wrap.appendChild(closeImg);
      closeImg.classList.add("sigaa-ux-indices-modal-close-input");
    }
  }

  function enhanceFooter() {
    const footer = safeQuery("#relatorio-rodape");
    if (!footer || footer.dataset.sigaaUxReady === "1") return;
    footer.dataset.sigaaUxReady = "1";
    footer.setAttribute("role", "contentinfo");
    footer.setAttribute("aria-label", "Rodapé do relatório de índices acadêmicos");

    const backLink = safeQuery(".voltar a", footer);
    if (backLink) {
      backLink.dataset.sigaaUxOrigHtml = backLink.innerHTML;
      backLink.className = "sigaa-ux-indices-btn is-surface";
      backLink.setAttribute("aria-label", "Voltar");
      const label = (backLink.textContent || "").trim() || "Voltar";
      backLink.replaceChildren();
      if (makeIcon) backLink.appendChild(makeIcon("arrowLeft"));
      const span = document.createElement("span");
      span.textContent = label;
      backLink.appendChild(span);
    }

    const printLink = safeQuery(".naoImprimir a", footer);
    if (printLink) {
      printLink.dataset.sigaaUxOrigHtml = printLink.innerHTML;
      printLink.className = "sigaa-ux-indices-btn is-surface";
      printLink.setAttribute("aria-label", "Imprimir");
      printLink.replaceChildren();
      if (makeIcon) printLink.appendChild(makeIcon("printer"));
      const span = document.createElement("span");
      span.textContent = "Imprimir";
      printLink.appendChild(span);
    }
  }

  function enterLegacyPrintMode() {
    document.documentElement.classList.remove("sigaa-ux-document");
    document.body.classList.remove("sigaa-ux-active", "sigaa-ux-relatorio-indices-active");
    safeQueryAll("#relatorio #link, #relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (el.dataset.sigaaUxOrigHtml !== undefined) {
        el.dataset.sigaaUxModernHtml = el.innerHTML;
        el.innerHTML = el.dataset.sigaaUxOrigHtml;
        el.className = "";
      }
    });
  }

  function exitLegacyPrintMode() {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-indices-active");
    safeQueryAll("#relatorio #link, #relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (el.dataset.sigaaUxModernHtml !== undefined) {
        el.innerHTML = el.dataset.sigaaUxModernHtml;
        el.className = "sigaa-ux-indices-btn is-surface";
      }
    });
  }

  function init() {
    if (!document.body || !isIndicesReportPage()) return;
    if (document.body.dataset.sigaaUxRelatorioIndicesReady === "1") return;
    document.body.dataset.sigaaUxRelatorioIndicesReady = "1";

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-indices-active");

    enhanceHeader();
    enhanceChartsAndFormulaLink();
    enhanceFooter();

    window.addEventListener("beforeprint", enterLegacyPrintMode);
    window.addEventListener("afterprint", exitLegacyPrintMode);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
