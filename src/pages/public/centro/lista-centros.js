/* SIGAA MAIS — Portal Público · Centros/Unidades Especializadas
   Rota: /sigaa/public/centro/lista.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const form = corpo ? corpo.querySelector("#formListagemCentros") : null;
  const isTarget =
    /^\/sigaa\/public\/centro\/lista\.jsf$/i.test(path) ||
    Boolean(form && form.querySelector("table.listagem.unidade"));

  if (!isTarget || !corpo || !form) return;
  if (!document.body || document.body.dataset.sigaaUxPublicCentros === "1") return;

  document.body.dataset.sigaaUxPublicCentros = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-centros-active");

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

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-centros-title-icon")) {
    const text = (pageTitle.textContent || "").replace(/\s+/g, " ").trim();
    const span = document.createElement("span");
    span.textContent = text;
    pageTitle.replaceChildren(makeIcon("building", "sigaa-ux-centros-title-icon"), span);
  }

  // 2. Legenda com SVGs
  const legendTd = corpo.querySelector("td.legenda");
  if (legendTd) {
    const legendTable = legendTd.closest("table");
    if (legendTable && !legendTable.classList.contains("sigaa-ux-centros-legend-table")) {
      legendTable.classList.add("sigaa-ux-centros-legend-table");
      const wrap = document.createElement("div");
      wrap.className = "sigaa-ux-centros-legend";

      const items = [
        { icon: "externalLink", text: "Visualizar Página do Centro/Unidade Especializada" },
        { icon: "research", text: "Visualizar Portal Público" }
      ];
      items.forEach((entry) => {
        const chip = document.createElement("span");
        chip.className = "sigaa-ux-centros-legend-item";
        const label = document.createElement("span");
        label.textContent = entry.text;
        chip.append(makeIcon(entry.icon, "sigaa-ux-centros-legend-icon"), label);
        wrap.appendChild(chip);
      });

      const replaceTarget =
        legendTable.parentElement && legendTable.parentElement.classList.contains("sigaa-ux-table-scroll")
          ? legendTable.parentElement
          : legendTable;
      replaceTarget.replaceWith(wrap);
    }
  }

  // 3. Agrupar tabelas em grade de cards
  const tables = Array.from(form.querySelectorAll("table.listagem.unidade"));
  const grid = document.createElement("div");
  grid.className = "sigaa-ux-centros-grid";

  let summaryText = "";

  tables.forEach((tbl) => {
    const tfoot = tbl.querySelector("tfoot");
    if (tfoot) {
      const ft = (tfoot.textContent || "").replace(/\s+/g, " ").trim();
      if (ft) summaryText = ft;
      tfoot.classList.add("sigaa-ux-centros-tfoot-hidden");
    }

    const caption = tbl.querySelector("caption");
    if (caption) {
      caption.querySelectorAll("br").forEach((br) => br.remove());
      const centerLink = caption.querySelector("a.nomeCentro");
      if (centerLink && !centerLink.querySelector(".sigaa-ux-centros-cap-icon")) {
        const cText = (centerLink.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
        const span = document.createElement("span");
        span.textContent = cText;
        centerLink.replaceChildren(makeIcon("building", "sigaa-ux-centros-cap-icon"), span);
      }

      const extLink = caption.querySelector("a.iconeCentro");
      if (extLink) {
        const href = String(extLink.getAttribute("href") || "").trim();
        if (!href || /^https?:\/\/$/i.test(href)) {
          extLink.remove();
        } else {
          extLink.setAttribute("aria-label", extLink.getAttribute("title") || "Abrir página da unidade");
          extLink.replaceChildren(makeIcon("externalLink", "sigaa-ux-centros-ext-icon"));
        }
      }
    }

    tbl.querySelectorAll("tbody tr").forEach((tr) => {
      const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (tds[0]) {
        const deptLink = tds[0].querySelector("a.nomeDepartamento");
        if (deptLink) {
          Array.from(tds[0].childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) node.textContent = "";
          });
          const dText = (deptLink.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
          deptLink.textContent = dText;
          const cleanHref = String(deptLink.getAttribute("href") || "").replace(/\s+/g, "");
          if (cleanHref) deptLink.setAttribute("href", cleanHref);
        }
      }
      if (tds[1]) {
        const actionLink = tds[1].querySelector("a");
        if (actionLink) {
          actionLink.classList.add("sigaa-ux-centros-action-btn");
          actionLink.setAttribute("aria-label", actionLink.getAttribute("title") || "Visualizar Portal Público");
          actionLink.replaceChildren(makeIcon("research", "sigaa-ux-centros-action-icon"));
        }
      }
    });

    const prevParent = tbl.parentElement;
    grid.appendChild(tbl);
    if (prevParent && prevParent.classList.contains("sigaa-ux-table-scroll") && prevParent.children.length === 0) {
      prevParent.remove();
    }
  });

  // Limpar <br> espaçadores soltos de #formListagemCentros e #corpo
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });

  form.appendChild(grid);

  if (summaryText) {
    const summaryEl = document.createElement("p");
    summaryEl.className = "sigaa-ux-centros-summary";
    summaryEl.textContent = summaryText;
    form.appendChild(summaryEl);
  }

  // 4. Botão Voltar (sempre ao final de #corpo, abaixo da grade de cards)
  const backLink = corpo.querySelector('center a[href*="history.go"]');
  if (backLink) {
    const centerWrap = backLink.closest("center");
    if (!backLink.querySelector(".sigaa-ux-centros-back-icon")) {
      if (centerWrap) centerWrap.classList.add("sigaa-ux-centros-back-wrap");
      backLink.classList.add("sigaa-ux-centros-back-link");
      const cleanText = (backLink.textContent || "")
        .replace(/[«<]+/g, "")
        .replace(/\s+/g, " ")
        .trim() || "Voltar";
      const span = document.createElement("span");
      span.textContent = cleanText.charAt(0).toUpperCase() + cleanText.slice(1);
      backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-centros-back-icon"), span);
    }
    if (centerWrap) {
      const clearEl = corpo.querySelector(":scope > .clear");
      if (clearEl) {
        corpo.insertBefore(centerWrap, clearEl);
      } else {
        corpo.appendChild(centerWrap);
      }
    }
  }
})();
