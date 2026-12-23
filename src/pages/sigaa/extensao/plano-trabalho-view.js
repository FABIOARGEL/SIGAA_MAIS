/* SIGAA MAIS — Extensão · Visualização de Plano de Trabalho (Relatório)
   Suporta forward JSF em /sigaa/extensao/Atividade/view.jsf e rota direta
   /sigaa/extensao/PlanoTrabalho/view.jsf, preservando impressão e scripts legados. */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;
  const clean = (text) => String(text || "").replace(/\s+/g, " ").trim();

  if (safeQuery("#portal-docente") || safeQuery("#baseLayout #formAva")) {
    return;
  }

  const container = safeQuery("#relatorio-container");
  if (!container) return;

  const form = safeQuery('form#formPlanoTrabalho, form[action*="/extensao/PlanoTrabalho/view.jsf"]', container);
  const captionText = clean(safeQuery("table.tabelaRelatorio caption", container)?.textContent);
  const isPlanoView = Boolean(
    form ||
    window.location.pathname.includes("/extensao/PlanoTrabalho/view.jsf") ||
    /plano de trabalho/i.test(captionText)
  );

  if (!isPlanoView) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-plano-view-active")) {
    return;
  }

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-plano-view-active");

  if (window.SigaaUX && window.SigaaUX.Viewport && typeof window.SigaaUX.Viewport.ensure === "function") {
    window.SigaaUX.Viewport.ensure();
  } else if (!safeQuery('meta[name="viewport"]')) {
    const meta = document.createElement("meta");
    meta.name = "viewport";
    meta.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
    document.head && document.head.appendChild(meta);
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const header = safeQuery("#relatorio-cabecalho", container);
  if (header && header.dataset.sigaaUxReady !== "1") {
    header.dataset.sigaaUxReady = "1";
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Cabeçalho do Plano de Trabalho");

    const portalHref = safeQuery("#ufrn a", header)?.getAttribute("href") || "/sigaa/verPortalDiscente.do";
    const dateText = clean(safeQuery(".dataAtual", header)?.textContent);

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-plano-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-plano-logo";
    if (makeIcon) logo.appendChild(makeIcon("brand"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-plano-brand-text";

    const title = document.createElement("p");
    title.className = "sigaa-ux-plano-title";
    title.textContent = "UFOPA · SIGAA";

    const subtitle = document.createElement("p");
    subtitle.className = "sigaa-ux-plano-subtitle";
    const baseSub = captionText || "Plano de Trabalho de Discente de Extensão";
    subtitle.textContent = dateText ? `${baseSub} · ${dateText}` : baseSub;

    brandText.append(title, subtitle);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-plano-actions";

    const backBtn = document.createElement("button");
    backBtn.type = "button";
    backBtn.className = "sigaa-ux-plano-btn";
    backBtn.setAttribute("aria-label", "Voltar para a página anterior");
    if (makeIcon) backBtn.appendChild(makeIcon("arrowLeft"));
    const backSpan = document.createElement("span");
    backSpan.textContent = "Voltar";
    backBtn.appendChild(backSpan);
    backBtn.addEventListener("click", () => window.history.back());

    const portalLink = document.createElement("a");
    portalLink.className = "sigaa-ux-plano-btn";
    portalLink.href = portalHref;
    portalLink.setAttribute("aria-label", "Ir para o Portal do Discente");
    if (makeIcon) portalLink.appendChild(makeIcon("home"));
    const portalSpan = document.createElement("span");
    portalSpan.textContent = "Portal do Discente";
    portalLink.appendChild(portalSpan);

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-plano-btn";
    printBtn.setAttribute("aria-label", "Imprimir Plano de Trabalho");
    if (makeIcon) printBtn.appendChild(makeIcon("printer"));
    const printSpan = document.createElement("span");
    printSpan.textContent = "Imprimir";
    printBtn.appendChild(printSpan);
    printBtn.addEventListener("click", () => window.print());

    actions.append(backBtn, portalLink, printBtn);
    header.append(brand, actions);
  }

  // ── 2. Cronograma e Histórico de Discentes ─────────────────────────────────
  const mainTable = safeQuery("table.tabelaRelatorio", container);
  if (mainTable) {
    // O SIGAA reutiliza id="cronograma" em duas tabelas distintas
    const nestedTables = safeQueryAll("table.subFormulario", mainTable);
    nestedTables.forEach((nested) => {
      const theadRows = safeQueryAll("thead tr", nested);
      const isSchedule = theadRows.length >= 2 || Boolean(nested.querySelector("td.selecionado, th.inicioAno"));

      if (isSchedule) {
        nested.classList.add("sigaa-ux-cronograma-table");
        const yearText = clean(theadRows[0]?.querySelector("th[colspan]")?.textContent);
        const monthHeaders = safeQueryAll("th", theadRows[1] || theadRows[0]).map((th) => clean(th.textContent));

        // Cria versão em cards para mobile (não destrutiva; tabela mantida para desktop/impressão)
        if (!nested.parentElement?.querySelector(".sigaa-ux-cronograma-mobile")) {
          const mobileList = document.createElement("div");
          mobileList.className = "sigaa-ux-cronograma-mobile";
          mobileList.setAttribute("aria-label", "Cronograma de atividades");

          safeQueryAll("tbody > tr", nested).forEach((row) => {
            const activityName = clean(row.querySelector("th")?.textContent);
            if (!activityName) return;

            const activeMonths = [];
            safeQueryAll("td", row).forEach((td, idx) => {
              if (td.classList.contains("selecionado") && monthHeaders[idx]) {
                activeMonths.push(monthHeaders[idx]);
              }
            });

            const card = document.createElement("div");
            card.className = "sigaa-ux-cronograma-card";

            const heading = document.createElement("div");
            heading.className = "sigaa-ux-cronograma-card-title";
            heading.textContent = activityName;
            card.appendChild(heading);

            const pills = document.createElement("div");
            pills.className = "sigaa-ux-cronograma-months";
            if (activeMonths.length > 0) {
              activeMonths.forEach((m) => {
                const pill = document.createElement("span");
                pill.className = "sigaa-ux-month-pill";
                pill.textContent = yearText ? `${m}/${yearText}` : m;
                pills.appendChild(pill);
              });
            } else {
              const empty = document.createElement("span");
              empty.className = "sigaa-ux-month-empty";
              empty.textContent = "Sem meses marcados";
              pills.appendChild(empty);
            }
            card.appendChild(pills);
            mobileList.appendChild(card);
          });

          if (mobileList.children.length > 0 && nested.parentElement) {
            nested.parentElement.appendChild(mobileList);
          }
        }
      } else {
        nested.classList.add("sigaa-ux-historico-discentes-table");
        const headers = safeQueryAll("thead th", nested).map((th) => clean(th.textContent));
        safeQueryAll("tbody > tr", nested).forEach((row) => {
          safeQueryAll("td", row).forEach((td, idx) => {
            if (headers[idx] && !td.getAttribute("data-label")) {
              td.setAttribute("data-label", headers[idx]);
            }
          });
        });
      }
    });
  }

  // ── 3. Rodapé (#relatorio-rodape) com ícones SVG ───────────────────────────
  const footer = safeQuery("#relatorio-rodape", container);
  if (footer) {
    const voltarLink = safeQuery("td.voltar a", footer);
    if (voltarLink && !voltarLink.classList.contains("sigaa-ux-footer-action")) {
      voltarLink.classList.add("sigaa-ux-footer-action");
      if (makeIcon) voltarLink.prepend(makeIcon("arrowLeft", "sigaa-ux-footer-icon"));
    }

    const printLink = safeQuery("td.naoImprimir a", footer);
    if (printLink && !printLink.classList.contains("sigaa-ux-footer-action")) {
      printLink.classList.add("sigaa-ux-footer-action");
      const legacyImg = printLink.querySelector("img");
      if (legacyImg) legacyImg.classList.add("sigaa-ux-legacy-print-img");
      if (makeIcon) printLink.prepend(makeIcon("printer", "sigaa-ux-footer-icon"));
    }
  }

  // ── 4. Impressão 100% original do SIGAA (sem estilos da extensão) ──────────
  let savedTheme = null;
  let savedFontScale = null;
  const suspendForPrint = () => {
    savedTheme = document.documentElement.getAttribute("data-sigaa-ux-theme");
    savedFontScale = document.documentElement.getAttribute("data-sigaa-ux-font-scale");
    document.documentElement.classList.remove("sigaa-ux-document");
    document.documentElement.removeAttribute("data-sigaa-ux-theme");
    document.documentElement.removeAttribute("data-sigaa-ux-font-scale");
    document.body.classList.remove("sigaa-ux-active", "sigaa-ux-extensao-plano-view-active");
  };

  const restoreAfterPrint = () => {
    document.documentElement.classList.add("sigaa-ux-document");
    if (savedTheme !== null) document.documentElement.setAttribute("data-sigaa-ux-theme", savedTheme);
    if (savedFontScale !== null) document.documentElement.setAttribute("data-sigaa-ux-font-scale", savedFontScale);
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-plano-view-active");
  };

  window.addEventListener("beforeprint", suspendForPrint);
  window.addEventListener("afterprint", restoreAfterPrint);
})();
