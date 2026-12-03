/* SIGAA MAIS — Relatório de Dados da Turma (Visualizar Turma)
   Suporta forward JSF em /sigaa/ensino/turma/busca_turma.jsf. */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;
  const clean = (text) => String(text || "").replace(/\s+/g, " ").trim();

  if (
    safeQuery("#portal-docente") ||
    safeQuery("#baseLayout #formAva") ||
    safeQuery("#relatorio-container #tabelaDescricao") ||
    safeQuery("#relatorio-container #matriculas")
  ) {
    return;
  }

  const container = safeQuery("#relatorio-container");
  if (!container) return;

  const captionText = clean(safeQuery("table.tabelaRelatorio caption", container)?.textContent);
  const isDadosTurma =
    window.location.pathname.includes("/ensino/turma/busca_turma.jsf") ||
    /dados da turma/i.test(captionText);

  if (!isDadosTurma) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-relatorio-turma-active")) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-relatorio-turma-active");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  } else if (!safeQuery('meta[name="viewport"]')) {
    const meta = document.createElement("meta");
    meta.name = "viewport";
    meta.content = "width=device-width, initial-scale=1, viewport-fit=cover";
    document.head && document.head.appendChild(meta);
  }

  function enhanceHeader() {
    const header = safeQuery("#relatorio-cabecalho", container);
    if (!header || header.dataset.sigaaUxReady === "1") return;
    header.dataset.sigaaUxReady = "1";
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Cabeçalho do relatório de dados da turma");

    const backLink = safeQuery("#ufrn a", header);
    const backHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = clean(safeQuery(".dataAtual", header)?.textContent);

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-relturma-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-relturma-logo";
    if (makeIcon) logo.appendChild(makeIcon("brand"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-relturma-brand-text";

    const title = document.createElement("p");
    title.className = "sigaa-ux-relturma-title";
    title.textContent = "UFOPA · SIGAA";

    const subtitle = document.createElement("p");
    subtitle.className = "sigaa-ux-relturma-subtitle";
    const baseSub = captionText || "Dados da Turma";
    subtitle.textContent = dateText ? `${baseSub} · ${dateText}` : baseSub;

    brandText.append(title, subtitle);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-relturma-actions";

    const portalLink = document.createElement("a");
    portalLink.className = "sigaa-ux-relturma-btn is-header";
    portalLink.href = backHref;
    portalLink.setAttribute("aria-label", "Voltar ao Portal do Discente");
    if (makeIcon) portalLink.appendChild(makeIcon("arrowLeft"));
    const portalLabel = document.createElement("span");
    portalLabel.textContent = "Portal do Discente";
    portalLink.appendChild(portalLabel);

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-relturma-btn is-header";
    printBtn.setAttribute("aria-label", "Imprimir dados da turma");
    if (makeIcon) printBtn.appendChild(makeIcon("printer"));
    const printLabel = document.createElement("span");
    printLabel.textContent = "Imprimir";
    printBtn.appendChild(printLabel);
    printBtn.addEventListener("click", () => window.print());

    actions.append(portalLink, printBtn);
    header.append(brand, actions);
  }

  function enhanceTables() {
    safeQueryAll("table.tabelaRelatorio", container).forEach((table) => {
      const nestedTables = safeQueryAll("table", table);
      nestedTables.forEach((nested) => {
        const headers = safeQueryAll("thead th, tr:first-child th", nested).map((th) => clean(th.textContent));
        if (!headers.length) return;
        safeQueryAll("tbody tr, tr", nested).forEach((row) => {
          const cells = safeQueryAll("td", row);
          if (!cells.length) return;
          cells.forEach((cell, idx) => {
            if (!cell.getAttribute("data-label") && headers[idx]) {
              cell.setAttribute("data-label", headers[idx]);
            }
          });
        });
      });

      safeQueryAll("tr", table).forEach((row) => {
        if (row.closest("table") !== table) return;
        const th = safeQuery(":scope > th", row);
        const td = safeQuery(":scope > td", row);
        if (th && td && !td.getAttribute("data-label")) {
          const label = clean(th.textContent).replace(/:$/, "");
          if (label) td.setAttribute("data-label", label);
        }
      });
    });
  }

  enhanceHeader();
  enhanceTables();
})();
