/* =============================================================================
   SIGAA UX — Relatório de Notas do Aluno(a)
   Suporta forward JSF em /portais/discente/discente.jsf.
   ============================================================================= */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

  function isNotasReportPage() {
    if (safeQuery("#baseLayout #formAva") || window.location.pathname.includes("/portais/docente/")) {
      return false;
    }
    return Boolean(
      safeQuery("#relatorio-paisagem-container #relatorio .tabelaRelatorio") ||
      (safeQuery("#relatorio-paisagem-container #relatorio h3") &&
        (safeQuery("#relatorio-paisagem-container #relatorio h3").textContent || "").toLowerCase().includes("notas"))
    );
  }

  function enhanceHeader() {
    const header = safeQuery("#relatorio-cabecalho");
    if (!header || header.dataset.sigaaUxReady === "1") return;
    header.dataset.sigaaUxReady = "1";
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Cabeçalho do relatório de notas");

    const backLink = safeQuery("#ufrn a", header);
    const backHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = (safeQuery(".dataAtual", header)?.textContent || "").replace(/\s+/g, " ").trim();

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-notas-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-notas-logo";
    if (makeIcon) logo.appendChild(makeIcon("brand"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-notas-brand-text";

    const title = document.createElement("p");
    title.className = "sigaa-ux-notas-brand-title";
    title.textContent = "UFOPA · SIGAA";

    const sub = document.createElement("p");
    sub.className = "sigaa-ux-notas-brand-sub";
    sub.textContent = dateText
      ? `Relatório de Notas · ${dateText}`
      : "Sistema Integrado de Gestão de Atividades Acadêmicas";

    brandText.append(title, sub);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-notas-header-actions";

    const portalBtn = document.createElement("a");
    portalBtn.className = "sigaa-ux-notas-btn is-header";
    portalBtn.href = backHref;
    portalBtn.setAttribute("aria-label", "Voltar ao Portal do Discente");
    if (makeIcon) portalBtn.appendChild(makeIcon("arrowLeft"));
    const portalSpan = document.createElement("span");
    portalSpan.textContent = "Portal do Discente";
    portalBtn.appendChild(portalSpan);

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-notas-btn is-header";
    printBtn.setAttribute("aria-label", "Imprimir relatório de notas");
    if (makeIcon) printBtn.appendChild(makeIcon("printer"));
    const printSpan = document.createElement("span");
    printSpan.textContent = "Imprimir";
    printBtn.appendChild(printSpan);
    printBtn.addEventListener("click", () => window.print());

    actions.append(portalBtn, printBtn);
    header.append(brand, actions);
  }

  function enhanceTables() {
    const ident = safeQuery("#identificacao");
    if (ident) {
      ident.setAttribute("aria-label", "Identificação do discente");
    }

    safeQueryAll("#relatorio table.tabelaRelatorio").forEach((table, tableIdx) => {
      if (table.dataset.sigaaUxReady === "1") return;
      table.dataset.sigaaUxReady = "1";

      const caption = safeQuery("caption", table);
      const periodText = caption ? (caption.textContent || "").replace(/\s+/g, " ").trim() : "";

      const card = document.createElement("section");
      card.className = "sigaa-ux-notas-period-card";

      if (periodText) {
        const periodHead = document.createElement("div");
        periodHead.className = "sigaa-ux-notas-period-head";
        periodHead.id = `sigaa-ux-notas-period-${tableIdx + 1}`;
        periodHead.textContent = `Período ${periodText}`;
        card.setAttribute("aria-labelledby", periodHead.id);
        card.appendChild(periodHead);
      }

      const scrollWrap = document.createElement("div");
      scrollWrap.className = "sigaa-ux-notas-table-scroll";

      table.parentNode.insertBefore(card, table);
      scrollWrap.appendChild(table);
      card.appendChild(scrollWrap);

      const headers = safeQueryAll("thead th", table).map((th) =>
        (th.textContent || "")
          .replace(/\s+/g, " ")
          .replace(/Unidade\.\s*/gi, "Unidade ")
          .trim()
      );

      safeQueryAll("tbody tr", table).forEach((tr) => {
        const cells = safeQueryAll("td", tr);
        cells.forEach((td, idx) => {
          if (td.style.borderRight) {
            td.dataset.sigaaUxOrigBorderRight = td.style.borderRight;
            td.style.borderRight = "";
          }
          if (headers[idx]) {
            td.setAttribute("data-label", headers[idx]);
          }
          if (idx === 6) {
            td.classList.add("is-result");
          }
          if (td.classList.contains("nota")) {
            const val = (td.textContent || "").replace(/\s+/g, " ").trim();
            if (!val) {
              td.dataset.sigaaUxWasEmpty = "1";
              td.textContent = "—";
            }
          }
          if (td.classList.contains("situacao")) {
            const raw = (td.textContent || "").replace(/\s+/g, " ").trim();
            td.dataset.sigaaUxOrigSituacao = raw;
            applySituacaoBadge(td, raw);
          }
        });
      });
    });
  }

  function enhanceFooter() {
    const footer = safeQuery("#relatorio-rodape");
    if (!footer || footer.dataset.sigaaUxReady === "1") return;
    footer.dataset.sigaaUxReady = "1";
    footer.setAttribute("role", "contentinfo");
    footer.setAttribute("aria-label", "Rodapé do relatório de notas");

    const backLink = safeQuery(".voltar a", footer);
    if (backLink) {
      backLink.className = "sigaa-ux-notas-btn is-surface";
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
      printLink.className = "sigaa-ux-notas-btn is-surface";
      printLink.setAttribute("aria-label", "Imprimir");
      printLink.replaceChildren();
      if (makeIcon) printLink.appendChild(makeIcon("printer"));
      const span = document.createElement("span");
      span.textContent = "Imprimir";
      printLink.appendChild(span);
    }
  }

  function applySituacaoBadge(td, raw) {
    const upper = String(raw || "").toUpperCase();
    const badge = document.createElement("span");
    badge.className = "sigaa-ux-nota-badge";
    if (upper.includes("APROVADO")) {
      badge.classList.add("is-approved");
      badge.textContent = raw;
    } else if (upper.includes("REPROVADO") || upper.includes("TRANCADO")) {
      badge.classList.add("is-failed");
      badge.textContent = raw;
    } else {
      badge.classList.add("is-pending");
      badge.textContent = !raw || raw === "--" || raw === "—" ? "Em andamento" : raw;
    }
    td.replaceChildren(badge);
  }

  function enterLegacyPrintMode() {
    document.documentElement.classList.remove("sigaa-ux-document");
    document.body.classList.remove("sigaa-ux-active", "sigaa-ux-relatorio-notas-active");
    safeQueryAll("#relatorio table.tabelaRelatorio td").forEach((td) => {
      if (td.dataset.sigaaUxOrigBorderRight) {
        td.style.borderRight = td.dataset.sigaaUxOrigBorderRight;
      }
      if (td.dataset.sigaaUxWasEmpty === "1") {
        td.textContent = "";
      }
      if (td.classList.contains("situacao") && td.dataset.sigaaUxOrigSituacao !== undefined) {
        td.textContent = td.dataset.sigaaUxOrigSituacao;
      }
    });
  }

  function exitLegacyPrintMode() {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-notas-active");
    safeQueryAll("#relatorio table.tabelaRelatorio td").forEach((td) => {
      if (td.dataset.sigaaUxOrigBorderRight) {
        td.style.borderRight = "";
      }
      if (td.dataset.sigaaUxWasEmpty === "1") {
        td.textContent = "—";
      }
      if (td.classList.contains("situacao") && td.dataset.sigaaUxOrigSituacao !== undefined) {
        applySituacaoBadge(td, td.dataset.sigaaUxOrigSituacao);
      }
    });
  }

  function init() {
    if (!document.body || !isNotasReportPage()) return;
    if (document.body.dataset.sigaaUxRelatorioNotasReady === "1") return;
    document.body.dataset.sigaaUxRelatorioNotasReady = "1";

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-notas-active");

    enhanceHeader();
    enhanceTables();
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
