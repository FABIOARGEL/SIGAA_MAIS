/* SIGAA MAIS — Portal Público · Resumo do Componente Curricular
   Rotas: /sigaa/public/departamento/componentes.jsf (forward) e /sigaa/link/public/ensino/visualizarComponente/*
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const pageTitle = corpo.querySelector(":scope > h2");
  const titleText = pageTitle ? (pageTitle.textContent || "").replace(/\s+/g, " ").trim() : "";
  const viewTable = corpo.querySelector("table.visualizacao");
  const isTarget = Boolean(
    viewTable &&
    /resumo\s+do\s+componente\s+curricular/i.test(titleText)
  );

  if (!isTarget) return;
  if (!document.body || document.body.dataset.sigaaUxPublicCompResumo === "1") return;

  document.body.dataset.sigaaUxPublicCompResumo = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-comp-resumo-active");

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

  function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  // 1. Título principal com ícone bookOpen
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-comp-title-icon")) {
    const span = document.createElement("span");
    span.textContent = titleText;
    pageTitle.replaceChildren(makeIcon("bookOpen", "sigaa-ux-comp-title-icon"), span);
  }

  // 2. Card da visualização e subformulários internos
  const viewWrap = viewTable.parentElement && viewTable.parentElement.classList.contains("sigaa-ux-table-scroll")
    ? viewTable.parentElement
    : null;
  if (viewWrap) {
    viewWrap.classList.add("sigaa-ux-comp-view-wrap");
  }

  viewTable.classList.add("sigaa-ux-comp-table");

  viewTable.querySelectorAll("table.subFormulario").forEach((sub) => {
    sub.classList.add("sigaa-ux-comp-subtable");
    sub.querySelectorAll("tr").forEach((tr) => {
      const txt = clean(tr.textContent);
      if (/^(subtotal|total)\b/i.test(txt) || /\bsubtotal\b|\bcarga\s+hor[áa]ria\s+total\b/i.test(txt)) {
        tr.classList.add("sigaa-ux-comp-subtotal-row");
      }
      if (tr.querySelector("th[colspan]") && !tr.querySelector("td")) {
        tr.classList.add("sigaa-ux-comp-subhead-row");
      }
    });
  });

  // 3. Ícones de ajuda (.popUp) — evita duplicação caso public-fallback.js já tenha criado botão
  viewTable.querySelectorAll('img[src*="ajuda.gif"], img[src*="ajuda.png"]').forEach((img) => {
    if (img.dataset.sigaaUxCompHelp === "1") return;
    img.dataset.sigaaUxCompHelp = "1";

    const parent = img.parentElement;
    if (parent && parent.querySelector(".sigaa-ux-public-help-btn")) {
      return;
    }

    const popUp =
      (parent && parent.querySelector(".popUp")) ||
      (img.closest("td, th") && img.closest("td, th").querySelector(".popUp")) ||
      null;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sigaa-ux-comp-help-btn";
    const label = img.getAttribute("title") || img.getAttribute("alt") || "Mais informações";
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
    btn.appendChild(makeIcon("info", "sigaa-ux-comp-help-icon"));

    if (popUp) {
      if (popUp.id) btn.setAttribute("aria-controls", popUp.id);
      btn.setAttribute("aria-expanded", "false");
      const showPop = () => {
        popUp.style.visibility = "visible";
        popUp.style.display = "block";
        btn.setAttribute("aria-expanded", "true");
      };
      const hidePop = () => {
        popUp.style.visibility = "hidden";
        popUp.style.display = "none";
        btn.setAttribute("aria-expanded", "false");
      };
      btn.addEventListener("mouseenter", showPop);
      btn.addEventListener("mouseleave", hidePop);
      btn.addEventListener("focus", showPop);
      btn.addEventListener("blur", hidePop);
      btn.addEventListener("click", (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        if (btn.getAttribute("aria-expanded") === "true") hidePop();
        else showPop();
      });
      btn.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape") {
          hidePop();
          btn.blur();
        }
      });
    }

    img.replaceWith(btn);
  });

  // 4. Legenda .infoAltRem (destaque.png -> SVG award)
  corpo.querySelectorAll(".infoAltRem").forEach((legend) => {
    if (legend.dataset.sigaaUxCompLegend === "1") return;
    legend.dataset.sigaaUxCompLegend = "1";

    const hasDestaque = Boolean(legend.querySelector('img[src*="destaque" i]'));
    const txt = clean(legend.textContent).replace(/^:\s*/, "");
    if (!hasDestaque && !txt) return;

    const item = document.createElement("span");
    item.className = "sigaa-ux-comp-legend-item";
    const label = document.createElement("span");
    label.textContent = txt || "Destaque";
    item.append(makeIcon(hasDestaque ? "award" : "info", "sigaa-ux-comp-legend-icon"), label);
    legend.replaceChildren(item);
  });

  // 5. Tabela de currículos (#listaCurriculosComponente) com data-label para mobile
  const curriculosTable = document.getElementById("listaCurriculosComponente");
  if (curriculosTable && curriculosTable.dataset.sigaaUxCompCurr !== "1") {
    curriculosTable.dataset.sigaaUxCompCurr = "1";
    const currWrap = curriculosTable.parentElement && curriculosTable.parentElement.classList.contains("sigaa-ux-table-scroll")
      ? curriculosTable.parentElement
      : null;
    if (currWrap) currWrap.classList.add("sigaa-ux-comp-curr-wrap");

    const headers = [];
    const headerRow = curriculosTable.querySelector("thead tr");
    if (headerRow) {
      Array.from(headerRow.children)
        .filter((el) => el.tagName === "TH" || el.tagName === "TD")
        .forEach((cell) => {
          const hText = clean(cell.textContent);
          const span = Math.max(1, parseInt(cell.getAttribute("colspan") || "1", 10) || 1);
          for (let i = 0; i < span; i += 1) headers.push(hText);
        });
    }

    curriculosTable.querySelectorAll("tbody > tr").forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      let colIndex = 0;
      cells.forEach((td) => {
        const span = Math.max(1, parseInt(td.getAttribute("colspan") || "1", 10) || 1);
        if (span === 1 && headers[colIndex] && !td.hasAttribute("data-label")) {
          td.setAttribute("data-label", headers[colIndex]);
        }
        colIndex += span;
      });
    });
  }

  // 6. Botão Voltar (div.voltar a)
  corpo.querySelectorAll("div.voltar a").forEach((backLink) => {
    if (backLink.dataset.sigaaUxCompBack === "1") return;
    backLink.dataset.sigaaUxCompBack = "1";
    backLink.classList.add("sigaa-ux-comp-back-link");
    const raw = clean(backLink.textContent).replace(/[«<]+/g, "").trim() || "Voltar";
    const span = document.createElement("span");
    span.textContent = raw.charAt(0).toUpperCase() + raw.slice(1);
    backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-comp-back-icon"), span);
  });
})();
