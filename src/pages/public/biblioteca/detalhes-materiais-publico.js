/* SIGAA MAIS — Portal Público · Biblioteca · Materiais de um Título
   Rota: /sigaa/public/biblioteca/paginaDetalhesMateriaisPublica.jsf
         (também via forward JSF em /sigaa/public/biblioteca/buscaPublicaAcervo.jsf)
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const form = corpo ? corpo.querySelector("#formDetalhesMateriaisPublico") : null;
  const isTarget =
    /\/sigaa\/public\/biblioteca\/paginaDetalhesMateriaisPublica\.jsf$/i.test(path) ||
    Boolean(form);

  if (!isTarget || !corpo || !form) return;
  if (!document.body || document.body.dataset.sigaaUxPublicDetalhesMateriais === "1") return;

  document.body.dataset.sigaaUxPublicDetalhesMateriais = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-detalhes-materiais-active");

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
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-detmat-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("bookOpen", "sigaa-ux-detmat-title-icon"), span);
  }

  // 2. Barra de navegação entre registros (.button_pagination)
  const navBtn = form.querySelector(".button_pagination");
  if (navBtn && navBtn.parentElement) {
    const navBar = navBtn.parentElement;
    navBar.classList.add("sigaa-ux-detmat-nav");
    navBar.setAttribute("role", "navigation");
    navBar.setAttribute("aria-label", "Navegação entre registros");

    Array.from(navBar.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && !node.textContent.replace(/\u00a0/g, "").trim()) {
        node.remove();
      }
    });

    navBar.querySelectorAll(".button_pagination").forEach((el) => {
      const label = cleanText(el).replace(/[«»<>]+/g, "").trim();
      if (label) el.textContent = label;
      if (el.tagName === "SPAN") {
        el.classList.add("sigaa-ux-detmat-nav-disabled");
        el.setAttribute("aria-disabled", "true");
      } else {
        el.classList.add("sigaa-ux-detmat-nav-link");
      }
    });
  }

  // 3. Tabela "Dados do Título" e tabela de Filtros/Exemplares
  const visTables = Array.from(form.querySelectorAll(":scope > table.visualizacao, .sigaa-ux-table-scroll > table.visualizacao"));
  const dadosTable = visTables.find((tbl) => /dados do t/i.test(cleanText(tbl.querySelector("caption"))));
  if (dadosTable) {
    dadosTable.classList.add("sigaa-ux-detmat-info-table");
    const cap = dadosTable.querySelector("caption");
    if (cap && !cap.querySelector(".sigaa-ux-detmat-cap-inner")) {
      const inner = document.createElement("span");
      inner.className = "sigaa-ux-detmat-cap-inner";
      const txt = document.createElement("span");
      txt.textContent = cleanText(cap);
      inner.append(makeIcon("book", "sigaa-ux-detmat-cap-icon"), txt);
      cap.replaceChildren(inner);
    }

    // Assunto: converter linhas da subtabela em chips limpos
    dadosTable.querySelectorAll(":scope > tbody > tr").forEach((tr) => {
      const th = tr.querySelector(":scope > th");
      const td = tr.querySelector(":scope > td");
      if (!th || !td) return;
      if (/^assunto/i.test(cleanText(th))) {
        const subTds = Array.from(td.querySelectorAll("table td"));
        if (subTds.length > 0) {
          const chipsWrap = document.createElement("div");
          chipsWrap.className = "sigaa-ux-detmat-subjects";
          subTds.forEach((cell) => {
            const val = cleanText(cell);
            if (!val) return;
            const chip = document.createElement("span");
            chip.className = "sigaa-ux-detmat-subject-chip";
            chip.textContent = val;
            chipsWrap.appendChild(chip);
          });
          if (chipsWrap.children.length > 0) {
            td.replaceChildren(chipsWrap);
          }
        }
      }
    });
  }

  const exemplaresWrapperTable = visTables.find((tbl) => tbl !== dadosTable);
  if (exemplaresWrapperTable) {
    exemplaresWrapperTable.classList.add("sigaa-ux-detmat-filter-table");
    Array.from(exemplaresWrapperTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
      const text = cleanText(tr);
      const hasInteractive = Boolean(tr.querySelector("input, select, button, a, table"));
      if (!text && !hasInteractive) {
        tr.classList.add("sigaa-ux-detmat-spacer");
        return;
      }
      if (tr.querySelector("table.subFormulario")) {
        tr.classList.add("sigaa-ux-detmat-subform-row");
      } else {
        tr.classList.add("sigaa-ux-detmat-filter-row");
        const th = tr.querySelector(":scope > th");
        const ctrl = tr.querySelector("input, select");
        if (th && ctrl && !ctrl.getAttribute("aria-label")) {
          const label = cleanText(th).replace(/:\s*$/, "");
          if (label) ctrl.setAttribute("aria-label", label);
        }
      }
    });
  }

  // 4. Legenda (.infoAltRem)
  const legend = form.querySelector(".infoAltRem");
  if (legend && !legend.dataset.sigaaUxEnhanced) {
    legend.dataset.sigaaUxEnhanced = "1";
    legend.classList.add("sigaa-ux-detmat-legend");
    const chip = document.createElement("span");
    chip.className = "sigaa-ux-detmat-legend-item";
    const span = document.createElement("span");
    span.textContent = cleanText(legend).replace(/^:\s*/, "") || "Baixar Arquivo";
    chip.append(makeIcon("download", "sigaa-ux-detmat-legend-icon"), span);
    legend.replaceChildren(chip);
  }

  // 5. Tabela de Exemplares (table.subFormulario)
  const subTable = form.querySelector("table.subFormulario");
  if (subTable) {
    subTable.classList.add("sigaa-ux-detmat-copies-table");
    const headers = Array.from(subTable.querySelectorAll("thead th")).map((th) => cleanText(th));

    Array.from(subTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
      if (tr.classList.contains("biblioteca")) {
        const td = tr.querySelector("td");
        if (td && !td.querySelector(".sigaa-ux-detmat-lib-icon")) {
          const span = document.createElement("span");
          span.textContent = cleanText(td);
          const inner = document.createElement("div");
          inner.className = "sigaa-ux-detmat-lib-header";
          inner.append(makeIcon("building", "sigaa-ux-detmat-lib-icon"), span);
          td.replaceChildren(inner);
        }
        return;
      }
      if (tr.classList.contains("ano")) return;

      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        const detailLink = cells[0].querySelector("a");
        if (detailLink) {
          tr.classList.add("sigaa-ux-detmat-action-row");
          detailLink.classList.add("sigaa-ux-detmat-detail-btn");
          const label = cleanText(detailLink) || "Mostrar Detalhes";
          const span = document.createElement("span");
          span.textContent = label;
          detailLink.replaceChildren(makeIcon("fileText", "sigaa-ux-detmat-detail-icon"), span);
        }
        return;
      }

      tr.classList.add("sigaa-ux-detmat-copy-row");
      cells.forEach((cell, idx) => {
        if (headers[idx]) cell.setAttribute("data-label", headers[idx]);
      });

      if (cells[0]) cells[0].classList.add("sigaa-ux-detmat-col-loc");
      if (cells[4]) {
        cells[4].classList.add("sigaa-ux-detmat-col-status");
        const statusTxt = cleanText(cells[4]).toLowerCase();
        if (statusTxt.includes("dispon")) {
          cells[4].classList.add("is-available");
        }
      }
    });
  }

  // 6. Botão Voltar à Tela de Busca
  const backBtn = form.querySelector('input[id*="voltarAhTelaDeBusca"]');
  if (backBtn) {
    backBtn.classList.add("sigaa-ux-detmat-back-btn");
    const cleanVal = String(backBtn.value || "").replace(/[«<]+/g, "").trim() || "Voltar à Tela de Busca";
    backBtn.value = cleanVal;
    if (backBtn.parentElement) {
      backBtn.parentElement.classList.add("sigaa-ux-detmat-back-wrap");
    }
  }

  // 7. Remover <br> e <div> espaçadores vazios (apenas &nbsp;) dentro do formulário
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") {
      child.remove();
      return;
    }
    if (
      child.tagName === "DIV" &&
      !child.id &&
      !child.className &&
      !cleanText(child) &&
      !child.querySelector("input, select, textarea, button, a, table, img, svg")
    ) {
      child.remove();
    }
  });
})();
