/* SIGAA MAIS — Portal Público · Biblioteca · Informativo de Novas Aquisições (Resultados)
   Rotas: /sigaa/public/biblioteca/buscaPublicaNovasAquisicoes.jsf (forward)
          /sigaa/public/biblioteca/resultadoBuscaPublicaNovasAquisicoes.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const resultTable = corpo ? corpo.querySelector("table#tabelaResultado") : null;
  const form = resultTable ? resultTable.closest("form") : null;
  const action = form ? String(form.getAttribute("action") || "") : "";
  const isTarget =
    Boolean(resultTable) &&
    (/\/sigaa\/public\/biblioteca\/(?:buscaPublicaNovasAquisicoes|resultadoBuscaPublicaNovasAquisicoes)\.jsf$/i.test(path) ||
      /NovasAquisicoes\.jsf/i.test(action));

  if (!isTarget || !corpo || !form || !resultTable) return;
  if (!document.body || document.body.dataset.sigaaUxPublicNovasAquisicoes === "1") return;

  document.body.dataset.sigaaUxPublicNovasAquisicoes = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-novas-aquisicoes-active");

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
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-novas-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("books", "sigaa-ux-novas-title-icon"), span);
  }

  // 2. Resumo dos filtros selecionados (#tabelaFiltros) -> card horizontal de metadados
  const filterTable = form.querySelector("table#tabelaFiltros");
  if (filterTable && !form.querySelector(".sigaa-ux-novas-filters-card")) {
    const metaItems = [];
    Array.from(filterTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
      const th = tr.querySelector(":scope > th");
      const td = tr.querySelector(":scope > td");
      if (!th || !td) return;
      const label = cleanText(th).replace(/:\s*$/, "");
      const value = cleanText(td);
      if (label && value) {
        metaItems.push({ label, value });
      }
    });

    if (metaItems.length > 0) {
      const card = document.createElement("section");
      card.className = "sigaa-ux-novas-filters-card";
      card.setAttribute("aria-label", "Filtros da consulta");

      metaItems.forEach(({ label, value }) => {
        const item = document.createElement("div");
        item.className = "sigaa-ux-novas-filter-item";

        const iconKey = /biblioteca/i.test(label)
          ? "building"
          : /per[ií]odo/i.test(label)
            ? "calendar"
            : "layers";

        const head = document.createElement("div");
        head.className = "sigaa-ux-novas-filter-label";
        const labelSpan = document.createElement("span");
        labelSpan.textContent = label;
        head.append(makeIcon(iconKey, "sigaa-ux-novas-filter-icon"), labelSpan);

        const val = document.createElement("div");
        val.className = "sigaa-ux-novas-filter-value";
        val.textContent = value;

        item.append(head, val);
        card.appendChild(item);
      });

      filterTable.parentNode.insertBefore(card, filterTable);
      filterTable.classList.add("sigaa-ux-novas-legacy-hidden");
    }
  }

  // Ocultar <hr> legado
  form.querySelectorAll(":scope > hr").forEach((hr) => hr.classList.add("sigaa-ux-novas-legacy-hidden"));

  // 3. Agrupar resultados por Área de Conhecimento em seções e cards limpos
  if (!form.querySelector(".sigaa-ux-novas-results")) {
    const captionEl = resultTable.querySelector(":scope > caption");
    const captionText = cleanText(captionEl) || "Novas Aquisições das Bibliotecas";

    const areas = [];
    let currentArea = null;

    Array.from(resultTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
      if (tr.classList.contains("infoaltrem")) {
        const areaName = cleanText(tr);
        if (areaName) {
          currentArea = { name: areaName, items: [] };
          areas.push(currentArea);
        }
        return;
      }

      Array.from(tr.children)
        .filter((el) => el.tagName === "TD")
        .forEach((td) => {
          const text = cleanText(td);
          if (!text) return;

          if (!currentArea) {
            currentArea = { name: "Acervo", items: [] };
            areas.push(currentArea);
          }

          // Extrai o número de chamada após o último <br> se for <strong>
          const clone = td.cloneNode(true);
          let callNumber = "";
          const brs = clone.querySelectorAll("br");
          if (brs.length > 0) {
            const lastBr = brs[brs.length - 1];
            let next = lastBr.nextSibling;
            const trailingNodes = [];
            while (next) {
              trailingNodes.push(next);
              next = next.nextSibling;
            }
            const trailingText = trailingNodes
              .map((n) => (n.textContent || "").replace(/\u00a0/g, " "))
              .join(" ")
              .replace(/\s+/g, " ")
              .trim();
            if (trailingText && trailingNodes.some((n) => n.nodeName === "STRONG")) {
              callNumber = trailingText;
              lastBr.remove();
              trailingNodes.forEach((n) => n.remove());
            }
          }

          currentArea.items.push({
            nodes: Array.from(clone.childNodes),
            callNumber
          });
        });
    });

    const nonEmptyAreas = areas.filter((a) => a.items.length > 0);
    const totalItems = nonEmptyAreas.reduce((sum, a) => sum + a.items.length, 0);

    const resultsWrap = document.createElement("div");
    resultsWrap.className = "sigaa-ux-novas-results";

    const summaryBar = document.createElement("div");
    summaryBar.className = "sigaa-ux-novas-summary-bar";
    const summaryTitle = document.createElement("div");
    summaryTitle.className = "sigaa-ux-novas-summary-title";
    const summarySpan = document.createElement("span");
    summarySpan.textContent = captionText;
    summaryTitle.append(makeIcon("bookOpen", "sigaa-ux-novas-summary-icon"), summarySpan);

    const areaCount = document.createElement("span");
    areaCount.className = "sigaa-ux-novas-summary-meta";
    const areaNoun = nonEmptyAreas.length === 1 ? "área" : "áreas";
    areaCount.textContent = `${totalItems} ${totalItems === 1 ? "título" : "títulos"} em ${nonEmptyAreas.length} ${areaNoun}`;

    summaryBar.append(summaryTitle, areaCount);
    resultsWrap.appendChild(summaryBar);

    nonEmptyAreas.forEach((area) => {
      const section = document.createElement("section");
      section.className = "sigaa-ux-novas-area";
      section.setAttribute("aria-label", area.name);

      const header = document.createElement("header");
      header.className = "sigaa-ux-novas-area-header";

      const titleWrap = document.createElement("div");
      titleWrap.className = "sigaa-ux-novas-area-title-wrap";
      const h3 = document.createElement("h3");
      h3.className = "sigaa-ux-novas-area-title";
      h3.textContent = area.name;
      titleWrap.append(makeIcon("layers", "sigaa-ux-novas-area-icon"), h3);

      const badge = document.createElement("span");
      badge.className = "sigaa-ux-novas-area-badge";
      badge.textContent = String(area.items.length);
      badge.setAttribute("aria-label", `${area.items.length} ${area.items.length === 1 ? "título" : "títulos"}`);

      header.append(titleWrap, badge);

      const grid = document.createElement("div");
      grid.className = "sigaa-ux-novas-grid";

      area.items.forEach(({ nodes, callNumber }) => {
        const card = document.createElement("article");
        card.className = "sigaa-ux-novas-book-card";

        const citation = document.createElement("p");
        citation.className = "sigaa-ux-novas-citation";
        nodes.forEach((n) => citation.appendChild(n));
        card.appendChild(citation);

        if (callNumber) {
          const callWrap = document.createElement("div");
          callWrap.className = "sigaa-ux-novas-call-wrap";
          const callBadge = document.createElement("span");
          callBadge.className = "sigaa-ux-novas-call-badge";
          callBadge.textContent = callNumber;
          callWrap.appendChild(callBadge);
          card.appendChild(callWrap);
        }

        grid.appendChild(card);
      });

      section.append(header, grid);
      resultsWrap.appendChild(section);
    });

    const scrollWrap = resultTable.closest(".sigaa-ux-table-scroll");
    const anchor = scrollWrap || resultTable;
    anchor.parentNode.insertBefore(resultsWrap, anchor);

    // 4. Barra inferior de navegação (Voltar à tela de busca · Voltar ao topo · Voltar ao menu principal)
    const navBar = document.createElement("div");
    navBar.className = "sigaa-ux-novas-nav-wrap";

    const backSearchLink = resultTable.querySelector("tfoot a");
    if (backSearchLink) {
      backSearchLink.classList.add("sigaa-ux-novas-nav-btn", "sigaa-ux-novas-nav-btn--primary");
      const label = cleanText(backSearchLink).replace(/[«<]+/g, "").trim() || "Voltar à tela de busca";
      const span = document.createElement("span");
      span.textContent = label;
      backSearchLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-novas-nav-icon"), span);
      navBar.appendChild(backSearchLink);
    }

    const topLink = form.querySelector('a[href="#topo"]');
    if (topLink) {
      const oldTopWrap = topLink.closest("div");
      topLink.classList.add("sigaa-ux-novas-nav-btn");
      const label = cleanText(topLink) || "Voltar ao topo";
      const span = document.createElement("span");
      span.textContent = label;
      topLink.replaceChildren(makeIcon("chevronUp", "sigaa-ux-novas-nav-icon"), span);
      navBar.appendChild(topLink);
      if (oldTopWrap && oldTopWrap !== form && !cleanText(oldTopWrap)) {
        oldTopWrap.remove();
      }
    }

    const homeLink = form.querySelector('a[href*="/sigaa/public/home.jsf"]');
    if (homeLink) {
      const oldHomeWrap = homeLink.closest("div");
      homeLink.classList.add("sigaa-ux-novas-nav-btn");
      const label = cleanText(homeLink).replace(/[«<]+/g, "").trim() || "Voltar ao menu principal";
      const span = document.createElement("span");
      span.textContent = label;
      homeLink.replaceChildren(makeIcon("home", "sigaa-ux-novas-nav-icon"), span);
      navBar.appendChild(homeLink);
      if (oldHomeWrap && oldHomeWrap !== form && !cleanText(oldHomeWrap)) {
        oldHomeWrap.remove();
      }
    }

    if (navBar.children.length > 0) {
      anchor.parentNode.insertBefore(navBar, anchor.nextSibling);
    }

    resultTable.classList.add("sigaa-ux-novas-legacy-hidden");
    if (scrollWrap) scrollWrap.classList.add("sigaa-ux-novas-legacy-hidden");
  }

  // Limpar <br> espaçadores soltos
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
