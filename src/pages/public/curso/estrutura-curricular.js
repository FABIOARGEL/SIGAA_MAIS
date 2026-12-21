/* SIGAA MAIS — Portal Público · Estrutura Curricular (Detalhes e Relatório)
   Rotas: /sigaa/public/curso/resumo_curriculo.jsf
          /sigaa/public/curso/relatorio_curriculo.jsf
          (também via forward em /sigaa/public/curso/resumo_curso.jsf)
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const form =
    corpo.querySelector('form[action*="/curso/resumo_curriculo.jsf"]') ||
    corpo.querySelector('form[action*="/curso/relatorio_curriculo.jsf"]') ||
    (/\/curso\/(?:resumo|relatorio)_curriculo\.jsf$/i.test(path)
      ? corpo.querySelector("form#formulario")
      : null);
  const mainTable = form ? form.querySelector("table.formulario") : null;
  if (!form || !mainTable) return;
  if (!document.body || document.body.dataset.sigaaUxPublicEstrutura === "1") return;

  document.body.dataset.sigaaUxPublicEstrutura = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-estrutura-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;

  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-ec-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("layers", "sigaa-ux-ec-title-icon"), span);
  }

  // 2. Legenda (.legenda)
  const legendEl = form.querySelector(".legenda");
  if (legendEl && !legendEl.dataset.sigaaUxEnhanced) {
    legendEl.dataset.sigaaUxEnhanced = "1";
    legendEl.removeAttribute("style");
    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-ec-legend";
    [
      { icon: "research", text: "Visualizar Detalhes do Componente" },
      { icon: "fileText", text: "Visualizar Programa" }
    ].forEach((entry) => {
      const chip = document.createElement("span");
      chip.className = "sigaa-ux-ec-legend-item";
      const label = document.createElement("span");
      label.textContent = entry.text;
      chip.append(makeIcon(entry.icon, "sigaa-ux-ec-legend-icon"), label);
      wrap.appendChild(chip);
    });
    legendEl.replaceChildren(wrap);
  }

  // 3. Converter h3.tituloTabela em <caption> quando a tabela não tem caption (relatorio_curriculo.jsf)
  const h3Title = form.querySelector("h3.tituloTabela");
  if (h3Title) {
    if (!mainTable.querySelector(":scope > caption")) {
      const cap = document.createElement("caption");
      cap.className = "formulario";
      cap.textContent = cleanText(h3Title);
      mainTable.prepend(cap);
    }
    h3Title.remove();
  }

  // 4. Tabela principal
  mainTable.removeAttribute("style");
  mainTable.removeAttribute("width");
  mainTable.classList.add("sigaa-ux-ec-table");

  Array.from(mainTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
    const subCell = tr.querySelector(":scope > td.subFormulario");
    if (subCell) {
      tr.classList.add("sigaa-ux-ec-section-row");
      return;
    }

    if (tr.querySelector(":scope > td > table.listagem")) {
      tr.classList.add("sigaa-ux-ec-components-row");
      return;
    }

    // Linha de subtítulo "Carga Horária Obrigatória" (colspan=2 com #EEEEEE)
    const td = tr.querySelector(":scope > td[colspan='2']");
    if (td && /carga\s+hor[áa]ria\s+obrigat/i.test(cleanText(td))) {
      tr.classList.add("sigaa-ux-ec-subsection-row");
      return;
    }

    // Linha de Prazo Para Conclusão com subtabela
    const innerTable = tr.querySelector(":scope > td > table");
    if (innerTable && !innerTable.classList.contains("listagem")) {
      tr.classList.add("sigaa-ux-ec-prazo-row");
      innerTable.classList.add("sigaa-ux-ec-prazo-table");
    }
  });

  // Ocultar tfoot vazio
  const tfoot = mainTable.querySelector(":scope > tfoot");
  if (tfoot && !cleanText(tfoot)) {
    tfoot.classList.add("sigaa-ux-ec-hidden");
  }

  // 5. Subtabela "Componentes desse Currículo"
  const compTable = mainTable.querySelector("table.listagem");
  if (compTable) {
    compTable.classList.add("sigaa-ux-ec-comp-table");
    const compWrap = compTable.closest(".sigaa-ux-table-scroll");
    if (compWrap) compWrap.classList.add("sigaa-ux-ec-comp-wrap");

    Array.from(compTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
      const text = cleanText(tr);
      const style = String(tr.getAttribute("style") || "").toLowerCase();
      if (style.includes("efebde") || /^(carga\s+hor[áa]ria\s+total|ch\s+total)/i.test(text)) {
        tr.classList.add("sigaa-ux-ec-total-row");
        return;
      }

      tr.classList.add("sigaa-ux-ec-comp-row");
      const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (tds[0]) tds[0].classList.add("sigaa-ux-ec-comp-name");
      if (tds[1]) {
        const badgeText = cleanText(tds[1]);
        if (badgeText) {
          tds[1].classList.add("sigaa-ux-ec-comp-type-cell");
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-ec-type-badge";
          if (/obrigat/i.test(badgeText)) badge.classList.add("is-required");
          badge.textContent = badgeText;
          tds[1].replaceChildren(badge);
        } else {
          tds[1].classList.add("sigaa-ux-ec-comp-type-empty");
        }
      }
    });
  }

  // 6. Botão Voltar
  const backLink = corpo.querySelector('center a[href*="history.go"]');
  if (backLink && !backLink.querySelector(".sigaa-ux-ec-back-icon")) {
    const wrap = backLink.closest("center");
    if (wrap) wrap.classList.add("sigaa-ux-ec-back-wrap");
    backLink.classList.add("sigaa-ux-ec-back-link");
    const label = cleanText(backLink).replace(/[«<]+/g, "").trim() || "Voltar";
    const span = document.createElement("span");
    span.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-ec-back-icon"), span);
  }

  // Limpar <br> soltos
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
