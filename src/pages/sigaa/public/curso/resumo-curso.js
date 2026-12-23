/* SIGAA MAIS — Portal Público · Detalhes do Curso
   Rota: /sigaa/public/curso/resumo_curso.jsf (e forward em /sigaa/public/curso/lista.jsf)
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const form =
    corpo.querySelector('form[action*="/curso/resumo_curso.jsf"]') ||
    (corpo.querySelector("table.visualizacao") && /resumo_curso/i.test(path)
      ? corpo.querySelector("form")
      : null);
  const viewTable = form ? form.querySelector("table.visualizacao") : null;
  if (!form || !viewTable) return;
  if (!document.body || document.body.dataset.sigaaUxPublicResumoCurso === "1") return;

  document.body.dataset.sigaaUxPublicResumoCurso = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-resumo-curso-active");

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
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-rc-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("graduation", "sigaa-ux-rc-title-icon"), span);
  }

  // 2. Remover width inline da tabela principal e limpar <br> excedentes
  viewTable.removeAttribute("style");
  viewTable.classList.add("sigaa-ux-rc-table");
  const scrollWrap = viewTable.closest(".sigaa-ux-table-scroll");
  if (scrollWrap) scrollWrap.classList.add("sigaa-ux-rc-wrap");

  viewTable.querySelectorAll(":scope > tbody > tr > td").forEach((td) => {
    if (td.querySelector("table.subFormulario")) return;
    // Remove <br> finais/duplicados
    const brs = Array.from(td.querySelectorAll("br"));
    for (let i = brs.length - 1; i >= 0; i -= 1) {
      const br = brs[i];
      const next = br.nextSibling;
      const isTrailing =
        !next ||
        (next.nodeType === Node.TEXT_NODE && !next.textContent.trim()) ||
        next.nodeName === "BR";
      if (isTrailing) br.remove();
    }
  });

  // Link de download do Projeto Pedagógico
  const dlLink = viewTable.querySelector("a.download");
  if (dlLink && !dlLink.querySelector(".sigaa-ux-rc-dl-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(dlLink) || "Baixar Arquivo";
    dlLink.classList.add("sigaa-ux-rc-dl-btn");
    dlLink.replaceChildren(makeIcon("download", "sigaa-ux-rc-dl-icon"), span);
  }

  // 3. Legenda (td.legenda)
  const legendTd = viewTable.querySelector("td.legenda");
  if (legendTd && !legendTd.dataset.sigaaUxEnhanced) {
    legendTd.dataset.sigaaUxEnhanced = "1";
    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-rc-legend";
    [
      { icon: "research", text: "Visualizar Detalhes do Currículo" },
      { icon: "fileText", text: "Visualizar Relatório do Currículo" }
    ].forEach((entry) => {
      const chip = document.createElement("span");
      chip.className = "sigaa-ux-rc-legend-item";
      const label = document.createElement("span");
      label.textContent = entry.text;
      chip.append(makeIcon(entry.icon, "sigaa-ux-rc-legend-icon"), label);
      wrap.appendChild(chip);
    });
    legendTd.replaceChildren(wrap);
  }

  // 4. Subtabela Estrutura Curricular
  const subTable = viewTable.querySelector("table.subFormulario");
  if (subTable) {
    subTable.classList.add("sigaa-ux-rc-subtable");
    subTable.querySelectorAll("tr.curriculo").forEach((tr) => {
      const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (tds[0]) tds[0].classList.add("sigaa-ux-rc-curr-name");
      if (tds[1]) {
        tds[1].classList.add("sigaa-ux-rc-curr-actions");
        Array.from(tds[1].querySelectorAll("a")).forEach((link) => {
          const img = link.querySelector("img");
          const src = img ? String(img.getAttribute("src") || "").toLowerCase() : "";
          const isReport = src.includes("report") || /relat/i.test(link.getAttribute("title") || "");
          const title = link.getAttribute("title") || (isReport ? "Relatório" : "Visualizar");
          link.classList.add("sigaa-ux-rc-action-btn");
          link.setAttribute("title", title);
          link.setAttribute("aria-label", title);
          const span = document.createElement("span");
          span.className = "sigaa-ux-rc-action-label";
          span.textContent = isReport ? "Relatório" : "Detalhes";
          link.replaceChildren(
            makeIcon(isReport ? "fileText" : "research", "sigaa-ux-rc-action-icon"),
            span
          );
        });
      }
    });
  }

  // 5. Botão Voltar
  const backLink = corpo.querySelector('a[href*="history.go"]');
  if (backLink && !backLink.querySelector(".sigaa-ux-rc-back-icon")) {
    const wrap = backLink.parentElement;
    if (wrap && wrap !== corpo) wrap.classList.add("sigaa-ux-rc-back-wrap");
    backLink.classList.add("sigaa-ux-rc-back-link");
    const label = cleanText(backLink).replace(/[«<]+/g, "").trim() || "Voltar";
    const span = document.createElement("span");
    span.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-rc-back-icon"), span);
  }

  // Limpar <br> soltos de #corpo
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
