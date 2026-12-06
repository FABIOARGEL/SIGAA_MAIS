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
    const backText = (backLink && backLink.textContent || "").replace(/\s+/g, " ").trim();
    const isAvaLink = backHref.includes("/ava/") || backText.toLowerCase().includes("turma virtual");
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
      ? `${isAvaLink ? "Turma Virtual · Notas" : "Relatório de Notas"} · ${dateText}`
      : "Sistema Integrado de Gestão de Atividades Acadêmicas";

    brandText.append(title, sub);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-notas-header-actions";

    const portalBtn = document.createElement("a");
    portalBtn.className = "sigaa-ux-notas-btn is-header";
    portalBtn.href = backHref;
    const portalLabel = isAvaLink ? (backText || "Turma Virtual") : "Portal do Discente";
    portalBtn.setAttribute("aria-label", `Voltar para ${portalLabel}`);
    if (makeIcon) portalBtn.appendChild(makeIcon("arrowLeft"));
    const portalSpan = document.createElement("span");
    portalSpan.textContent = portalLabel;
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

  function buildAvaColumnHeaders(table) {
    const headerRows = safeQueryAll("thead tr", table);
    if (headerRows.length < 2) return null;

    const topExpanded = [];
    safeQueryAll("th", headerRows[0]).forEach((th) => {
      const label = (th.textContent || "").replace(/\s+/g, " ").trim();
      const span = Math.max(1, parseInt(th.getAttribute("colspan") || "1", 10) || 1);
      for (let i = 0; i < span; i += 1) {
        topExpanded.push(label);
      }
    });

    const subExpanded = safeQueryAll("th", headerRows[1]).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    const total = Math.max(topExpanded.length, subExpanded.length);
    const result = [];
    for (let i = 0; i < total; i += 1) {
      const top = topExpanded[i] || "";
      const sub = subExpanded[i] || "";
      if (top && sub) result.push(`${top} · ${sub}`);
      else result.push(top || sub);
    }
    return result;
  }

  function enhanceTables() {
    const ident = safeQuery("#identificacao");
    if (ident) {
      ident.setAttribute("aria-label", "Identificação do discente");
    }

    safeQueryAll("#relatorio table.tabelaRelatorio").forEach((table, tableIdx) => {
      if (table.dataset.sigaaUxReady === "1") return;
      table.dataset.sigaaUxReady = "1";

      const isAvaGrades = Boolean(safeQuery("#trAval", table));
      if (isAvaGrades) {
        table.classList.add("sigaa-ux-ava-grades-table");
      }

      const caption = safeQuery("caption", table);
      const periodText = caption ? (caption.textContent || "").replace(/\s+/g, " ").trim() : "";

      const card = document.createElement("section");
      card.className = "sigaa-ux-notas-period-card";

      if (periodText) {
        const periodHead = document.createElement("div");
        periodHead.className = "sigaa-ux-notas-period-head";
        periodHead.id = `sigaa-ux-notas-period-${tableIdx + 1}`;
        const isSemesterLabel = /^\d{4}\.\d/.test(periodText);
        periodHead.textContent = isSemesterLabel ? `Período ${periodText}` : periodText;
        card.setAttribute("aria-labelledby", periodHead.id);
        card.appendChild(periodHead);
      }

      const scrollWrap = document.createElement("div");
      scrollWrap.className = "sigaa-ux-notas-table-scroll";

      table.parentNode.insertBefore(card, table);
      scrollWrap.appendChild(table);
      card.appendChild(scrollWrap);

      const headers = isAvaGrades
        ? (buildAvaColumnHeaders(table) || [])
        : safeQueryAll("thead th", table).map((th) =>
            (th.textContent || "")
              .replace(/\s+/g, " ")
              .replace(/Unidade\.\s*/gi, "Unidade ")
              .trim()
          );

      safeQueryAll("tbody tr", table).forEach((tr) => {
        const cells = safeQueryAll("td", tr);
        const evalsByUnit = new Map();
        let summaryIdx = 0;

        cells.forEach((td, idx) => {
          if (td.style.borderRight) {
            td.dataset.sigaaUxOrigBorderRight = td.style.borderRight;
            td.style.borderRight = "";
          }
          const colLabel = headers[idx] || "";
          if (colLabel) {
            td.setAttribute("data-label", colLabel);
          }

          if (isAvaGrades) {
            const lowerLabel = colLabel.toLowerCase();
            if (lowerLabel === "sit." || idx === cells.length - 1) {
              td.classList.add("situacao");
              const raw = (td.textContent || "").replace(/\s+/g, " ").trim();
              td.dataset.sigaaUxOrigSituacao = raw;
              applySituacaoBadge(td, raw);
              return;
            }
            if (idx <= 1) return;

            const rawVal = (td.textContent || "").replace(/\s+/g, " ").trim();
            if (!rawVal) {
              td.dataset.sigaaUxWasEmpty = "1";
              td.textContent = "—";
            }
            const displayVal = rawVal || "—";

            const unitMatch = colLabel.match(/^Unid\.\s*(\d+)\s*·\s*(.+)$/i);
            if (unitMatch && unitMatch[2].toLowerCase() !== "nota") {
              const unitNum = unitMatch[1];
              const evalName = unitMatch[2].trim();
              td.classList.add("sigaa-ux-ava-subeval");
              if (!evalsByUnit.has(unitNum)) evalsByUnit.set(unitNum, []);
              evalsByUnit.get(unitNum).push({ name: evalName, value: displayVal });
              return;
            }

            if (unitMatch && unitMatch[2].toLowerCase() === "nota") {
              td.setAttribute("data-label", `Unidade ${unitMatch[1]}`);
            }

            summaryIdx += 1;
            td.classList.add("nota", "sigaa-ux-ava-summary-cell", `sigaa-ux-ava-summary-${summaryIdx}`);
            if (lowerLabel === "resultado") {
              td.classList.add("is-result");
            }
            return;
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

        if (isAvaGrades && evalsByUnit.size > 0 && !safeQuery("td.sigaa-ux-ava-evals-cell", tr)) {
          const evalsTd = document.createElement("td");
          evalsTd.className = "sigaa-ux-ava-evals-cell";

          evalsByUnit.forEach((items, unitNum) => {
            const group = document.createElement("div");
            group.className = "sigaa-ux-ava-evals-group";

            const toggle = document.createElement("button");
            toggle.type = "button";
            toggle.className = "sigaa-ux-ava-evals-toggle";
            toggle.setAttribute("aria-expanded", "true");

            const titleSpan = document.createElement("span");
            titleSpan.textContent = `Avaliações da Unidade ${unitNum}`;
            toggle.appendChild(titleSpan);
            if (makeIcon) toggle.appendChild(makeIcon("chevronDown", "sigaa-ux-ava-evals-chevron"));

            const grid = document.createElement("div");
            grid.className = "sigaa-ux-ava-evals-grid";
            items.forEach(({ name, value }) => {
              const pill = document.createElement("div");
              pill.className = "sigaa-ux-ava-eval-pill";
              const nameEl = document.createElement("span");
              nameEl.className = "sigaa-ux-ava-eval-name";
              nameEl.textContent = name;
              const valEl = document.createElement("span");
              valEl.className = "sigaa-ux-ava-eval-val";
              valEl.textContent = value;
              pill.append(nameEl, valEl);
              grid.appendChild(pill);
            });

            toggle.addEventListener("click", () => {
              const nextExpanded = toggle.getAttribute("aria-expanded") !== "true";
              toggle.setAttribute("aria-expanded", String(nextExpanded));
              grid.hidden = !nextExpanded;
            });

            group.append(toggle, grid);
            evalsTd.appendChild(group);
          });

          tr.appendChild(evalsTd);
        }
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
    if (upper.includes("APROVADO") || upper === "APR") {
      badge.classList.add("is-approved");
      badge.textContent = raw;
    } else if (
      upper.includes("REPROVADO") ||
      upper.includes("TRANCADO") ||
      upper.startsWith("REP") ||
      upper.startsWith("TRANC")
    ) {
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
    if (!document.body || !isNotasReportPage()) return false;
    if (document.body.dataset.sigaaUxRelatorioNotasReady === "1") return true;
    document.body.dataset.sigaaUxRelatorioNotasReady = "1";

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-notas-active");

    enhanceHeader();
    enhanceTables();
    enhanceFooter();

    window.addEventListener("beforeprint", enterLegacyPrintMode);
    window.addEventListener("afterprint", exitLegacyPrintMode);
    return true;
  }

  if (!init()) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () => { init(); }, { once: true });
    }
    if (document.documentElement) {
      const observer = new MutationObserver(() => {
        if (init()) observer.disconnect();
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      window.addEventListener("pagehide", () => observer.disconnect(), { once: true });
    }
  }
})();
