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
  const nodeSwapper = dom && dom.createNodeSwapper ? dom.createNodeSwapper() : null;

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

  function enhanceIdentificationCard() {
    const ident = safeQuery("#identificacao");
    if (!ident || ident.dataset.sigaaUxReady === "1") return;
    ident.dataset.sigaaUxReady = "1";
    ident.setAttribute("aria-label", "Identificação do discente");

    const fields = new Map();
    safeQueryAll("tr", ident).forEach((row) => {
      const cells = Array.from(row.children);
      for (let i = 0; i < cells.length; i += 1) {
        const cell = cells[i];
        if (cell.tagName !== "TH") continue;
        const label = (cell.textContent || "").replace(/\s+/g, " ").trim().replace(/:$/, "").trim();
        const valueCell = cells[i + 1];
        const value = valueCell && valueCell.tagName === "TD"
          ? (valueCell.textContent || "").replace(/\s+/g, " ").trim()
          : "";
        if (label) {
          fields.set(label.toLowerCase(), { label, value: value || "—" });
        }
      }
    });

    const getField = (key, fallbackLabel) => {
      const match = fields.get(key);
      if (match) return { label: fallbackLabel || match.label, value: match.value };
      return null;
    };

    const card = document.createElement("section");
    card.className = "sigaa-ux-indices-ident-card";
    card.setAttribute("aria-label", "Identificação do discente");

    const createItem = (item, modifier) => {
      const box = document.createElement("div");
      box.className = modifier
        ? `sigaa-ux-indices-ident-item ${modifier}`
        : "sigaa-ux-indices-ident-item";

      const labelEl = document.createElement("span");
      labelEl.className = "sigaa-ux-indices-ident-label";
      labelEl.textContent = item.label;

      const valueEl = document.createElement("span");
      valueEl.className = "sigaa-ux-indices-ident-value";
      valueEl.textContent = item.value;

      box.append(labelEl, valueEl);
      return box;
    };

    const nome = getField("nome", "Discente");
    const curso = getField("curso", "Curso");
    if (nome) card.appendChild(createItem(nome, "is-full is-primary"));
    if (curso) card.appendChild(createItem(curso, "is-full"));

    const grid = document.createElement("div");
    grid.className = "sigaa-ux-indices-ident-grid";

    const orderedKeys = [
      ["período letivo", "Período Letivo"],
      ["matrícula", "Matrícula"],
      ["nível", "Nível"],
      ["cidade", "Cidade"],
      ["vínculo", "Vínculo"],
      ["formação", "Formação"],
    ];

    const used = new Set(["nome", "curso"]);
    orderedKeys.forEach(([key, label]) => {
      const item = getField(key, label);
      if (item) {
        grid.appendChild(createItem(item));
        used.add(key);
      }
    });

    fields.forEach((item, key) => {
      if (!used.has(key)) {
        grid.appendChild(createItem(item));
      }
    });

    if (grid.children.length > 0) {
      card.appendChild(grid);
    }

    ident.insertAdjacentElement("afterend", card);
  }

  function wrapSectionCards() {
    safeQueryAll("#relatorio > h2").forEach((heading) => {
      if (heading.parentElement && heading.parentElement.classList.contains("sigaa-ux-indices-section-card")) {
        return;
      }
      const next = heading.nextElementSibling;
      if (!next || next.tagName !== "TABLE") return;

      const card = document.createElement("section");
      card.className = "sigaa-ux-indices-section-card";
      heading.parentNode.insertBefore(card, heading);
      card.append(heading, next);
    });
  }

  function enhanceChartsAndFormulaLink() {
    enhanceIdentificationCard();

    safeQueryAll("#relatorio > table").forEach((tbl) => {
      if (tbl.id === "identificacao" || tbl.id === "tabelaDescricao" || tbl.classList.contains("tabelaRelatorio")) {
        return;
      }
      if (safeQuery('img[src*="cewolf"]', tbl)) {
        tbl.classList.add("sigaa-ux-indices-chart-table");
      } else if (safeQuery("#link", tbl)) {
        tbl.classList.add("sigaa-ux-indices-formula-table");
      }
    });

    wrapSectionCards();

    const formulaLink = safeQuery("#relatorio #link");
    if (formulaLink && formulaLink.dataset.sigaaUxReady !== "1") {
      formulaLink.dataset.sigaaUxReady = "1";
      if (nodeSwapper) nodeSwapper.saveOriginal(formulaLink);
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
      if (nodeSwapper) nodeSwapper.saveOriginal(backLink);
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
      if (nodeSwapper) nodeSwapper.saveOriginal(printLink);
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
      if (nodeSwapper && nodeSwapper.toOriginal(el)) {
        el.className = "";
      }
    });
  }

  function exitLegacyPrintMode() {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-indices-active");
    safeQueryAll("#relatorio #link, #relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (nodeSwapper && nodeSwapper.toModern(el)) {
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
