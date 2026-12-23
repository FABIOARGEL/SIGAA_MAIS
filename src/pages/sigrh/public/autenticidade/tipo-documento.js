/* SIGAA MAIS — Portal Público do SIGRH · Validação de Documentos
   Escopo: /sigrh/public/autenticidade/tipo_documento.jsf (e forwards JSF)
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;
  if (document.body.dataset.sigaaUxSigrhTipoDoc === "1") return;

  const corpo = document.getElementById("corpo");
  const root = corpo ? corpo.querySelector("#operacoes-subsistema") : null;
  const path = window.location.pathname || "";
  const isRoute =
    /^\/sigrh\/public\/autenticidade\/tipo_documento\.jsf$/i.test(path) ||
    Boolean(document.querySelector('form[action*="/sigrh/public/autenticidade/tipo_documento"]'));

  if (!isRoute || !root) return;

  document.body.dataset.sigaaUxSigrhTipoDoc = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-tipo-documento-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const makeIcon = (key, cls) =>
    Icons && typeof Icons.makeIcon === "function"
      ? Icons.makeIcon(key, cls || "")
      : document.createElement("span");

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
  }

  // 1. Título principal limpo (padrão do projeto: sem ícone extra no h2)
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle) {
    pageTitle.textContent = (pageTitle.textContent || "").replace(/\s+/g, " ").trim();
  }

  // 2. Categorias e links de documentos
  const categories = [];
  const topList = root.querySelector(":scope > ul");
  const topItems = topList ? Array.from(topList.children).filter((el) => el.tagName === "LI") : [];
  let totalDocs = 0;

  topItems.forEach((catLi) => {
    catLi.classList.add("sigaa-ux-doc-val-category");

    const subLists = Array.from(catLi.children).filter((el) => el.tagName === "UL");
    const primaryList = subLists[0];
    if (primaryList && subLists.length > 1) {
      subLists.slice(1).forEach((extraUl) => {
        Array.from(extraUl.children).forEach((li) => primaryList.appendChild(li));
        extraUl.remove();
      });
    }

    const docItems = primaryList
      ? Array.from(primaryList.children).filter((el) => el.tagName === "LI")
      : [];

    const heading = catLi.querySelector(":scope > h2");
    const headingText = heading ? (heading.textContent || "").replace(/\s+/g, " ").trim() : "";
    let countBadge = null;

    if (heading && !heading.querySelector(".sigaa-ux-doc-val-cat-icon")) {
      const titleWrap = document.createElement("span");
      titleWrap.className = "sigaa-ux-doc-val-cat-title";

      const labelSpan = document.createElement("span");
      labelSpan.textContent = headingText;
      titleWrap.append(makeIcon("shield", "sigaa-ux-doc-val-cat-icon"), labelSpan);

      countBadge = document.createElement("span");
      countBadge.className = "sigaa-ux-doc-val-count";
      countBadge.textContent = String(docItems.length);
      countBadge.setAttribute("aria-label", `${docItems.length} documentos`);

      heading.replaceChildren(titleWrap, countBadge);
    }

    const normalizedCat = normalizeText(headingText);
    const itemsMeta = [];

    docItems.forEach((docLi) => {
      const link = docLi.querySelector("a");
      if (!link) return;

      const rawText = (link.textContent || "").replace(/\s+/g, " ").trim();
      if (!link.querySelector(".sigaa-ux-doc-val-link-text")) {
        const textSpan = document.createElement("span");
        textSpan.className = "sigaa-ux-doc-val-link-text";
        textSpan.textContent = rawText;
        link.replaceChildren(
          makeIcon("fileText", "sigaa-ux-doc-val-link-icon"),
          textSpan,
          makeIcon("chevronRight", "sigaa-ux-doc-val-link-arrow")
        );
      }

      itemsMeta.push({
        li: docLi,
        search: `${normalizedCat} ${normalizeText(rawText)}`
      });
      totalDocs += 1;
    });

    categories.push({
      li: catLi,
      countBadge,
      items: itemsMeta
    });
  });

  // 3. Barra de filtro instantâneo (somente DOM)
  const form = root.closest("form");
  const filterAnchor = form || root;
  if (filterAnchor && filterAnchor.parentNode && !document.querySelector(".sigaa-ux-doc-val-filter")) {
    const filterBar = document.createElement("div");
    filterBar.className = "sigaa-ux-doc-val-filter";
    filterBar.setAttribute("role", "search");
    filterBar.setAttribute("aria-label", "Filtrar tipos de documento");

    const inputWrap = document.createElement("div");
    inputWrap.className = "sigaa-ux-doc-val-filter-field";

    const searchIcon = makeIcon("research", "sigaa-ux-doc-val-filter-icon");

    const input = document.createElement("input");
    input.type = "text";
    input.className = "sigaa-ux-doc-val-filter-input";
    input.setAttribute("aria-label", "Filtrar tipo de documento");
    input.setAttribute("placeholder", "Filtrar tipo de documento (ex.: afastamento, férias, funcional, certidão)...");
    input.setAttribute("autocomplete", "off");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-doc-val-filter-clear";
    clearBtn.setAttribute("aria-label", "Limpar filtro");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeIcon("close", "sigaa-ux-doc-val-filter-clear-icon"));

    inputWrap.append(searchIcon, input, clearBtn);

    const status = document.createElement("span");
    status.className = "sigaa-ux-doc-val-status";
    status.setAttribute("aria-live", "polite");

    const updateStatus = (count, isFiltered) => {
      const noun = count === 1 ? "documento" : "documentos";
      status.textContent = isFiltered
        ? `${count} ${noun} encontrado${count === 1 ? "" : "s"}`
        : `${count} ${noun} disponíveis`;
    };
    updateStatus(totalDocs, false);

    filterBar.append(inputWrap, status);
    filterAnchor.parentNode.insertBefore(filterBar, filterAnchor);

    const emptyState = document.createElement("div");
    emptyState.className = "sigaa-ux-doc-val-empty";
    emptyState.hidden = true;
    const emptyText = document.createElement("span");
    emptyText.textContent = "Nenhum tipo de documento corresponde à busca.";
    emptyState.append(makeIcon("info", "sigaa-ux-doc-val-empty-icon"), emptyText);
    root.parentNode.insertBefore(emptyState, root.nextSibling);

    const applyFilter = () => {
      const query = normalizeText(input.value);
      const isFiltered = query.length > 0;
      clearBtn.hidden = !isFiltered;

      let visibleTotal = 0;
      categories.forEach((cat) => {
        let visibleInCat = 0;
        cat.items.forEach((item) => {
          const match = !isFiltered || item.search.includes(query);
          item.li.hidden = !match;
          if (match) visibleInCat += 1;
        });

        cat.li.hidden = visibleInCat === 0;
        if (cat.countBadge) {
          cat.countBadge.textContent = String(visibleInCat);
          cat.countBadge.setAttribute("aria-label", `${visibleInCat} documentos`);
        }
        visibleTotal += visibleInCat;
      });

      emptyState.hidden = visibleTotal > 0;
      updateStatus(visibleTotal, isFiltered);
    };

    input.addEventListener("input", applyFilter);
    clearBtn.addEventListener("click", () => {
      input.value = "";
      applyFilter();
      input.focus();
    });
  }
})();
