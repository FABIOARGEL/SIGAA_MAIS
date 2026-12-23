/* SIGAA MAIS — Portal Público do SIGRH (/sigrh/public/home.jsf) · Painéis da Home
   Enriquece não-destrutivamente os painéis (#opcoes-modulo), cards .opcao,
   listas de consultas/documentos/relatórios e o bloco #noticias, preservando
   100% dos links JSF (jsfcljs) e neutralizando deslocamentos do ExtJS (menu.js). */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.SigrhHomePanels = (() => {
  "use strict";

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const Catalog = window.SigaaUX && window.SigaaUX.SigrhPublicCatalog;

  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function makeSvg(key, className) {
    if (Icons && typeof Icons.makeSvg === "function") {
      return Icons.makeSvg(key, className || "");
    }
    return makeIcon(key, className);
  }

  function cleanText(value) {
    return Catalog
      ? Catalog.cleanText(value)
      : String(value || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  function normalize(value) {
    return Catalog
      ? Catalog.normalize(value)
      : cleanText(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function iconForClass(cls, fallback) {
    return Catalog ? Catalog.iconForClass(cls, fallback) : fallback || "file";
  }

  function ensurePanelHeader(panel, mod) {
    if (!panel || !mod) return;
    if (panel.querySelector(":scope > .sigaa-ux-sigrh-pub-panel-header")) return;

    const bar = document.createElement("div");
    bar.className = "sigaa-ux-sigrh-pub-panel-header";

    const titleWrap = document.createElement("span");
    titleWrap.className = "sigaa-ux-sigrh-pub-panel-title";
    titleWrap.append(
      makeIcon(mod.icon || "folder", "sigaa-ux-sigrh-pub-panel-icon"),
      document.createTextNode(mod.label)
    );

    const visibleItems = (mod.items || []).filter((item) => !item.hiddenInDropdown);
    const countText =
      visibleItems.length === 1
        ? "1 opção"
        : `${visibleItems.length} opções`;

    const meta = document.createElement("span");
    meta.className = "sigaa-ux-sigrh-pub-panel-count";
    meta.textContent = countText;

    bar.append(titleWrap, meta);
    panel.prepend(bar);
  }

  function enhanceOptionCards(panel, fallbackIcon) {
    panel.querySelectorAll("dl dt").forEach((dt) => {
      const box = dt.querySelector(".opcao, .conc-area-candidato");
      if (!box || box.dataset.sigaaUxEnhanced === "1") return;
      box.dataset.sigaaUxEnhanced = "1";
      box.classList.add("sigaa-ux-sigrh-pub-card");

      const heading = box.querySelector("h3");
      const descParts = [];
      const toRemove = [];

      Array.from(box.childNodes).forEach((node) => {
        if (node === heading) return;
        if (node.nodeType === Node.TEXT_NODE) {
          const text = cleanText(node.textContent);
          if (text) descParts.push(text);
          toRemove.push(node);
        }
      });
      toRemove.forEach((n) => n.remove());

      const iconWrap = makeIcon(
        iconForClass(box.className, fallbackIcon),
        "sigaa-ux-sigrh-pub-card-icon"
      );
      const copy = document.createElement("div");
      copy.className = "sigaa-ux-sigrh-pub-option-copy";
      if (heading) copy.appendChild(heading);

      const descText = cleanText(descParts.join(" "));
      if (descText) {
        const descEl = document.createElement("p");
        descEl.className = "sigaa-ux-sigrh-pub-option-desc";
        descEl.textContent = descText;
        copy.appendChild(descEl);
      }

      const arrow = makeIcon("chevronRight", "sigaa-ux-sigrh-pub-card-arrow");
      box.append(iconWrap, copy, arrow);
    });
  }

  function enhanceConsultasPanel(panel) {
    if (!panel || panel.dataset.sigaaUxEnhanced === "1") return;
    panel.dataset.sigaaUxEnhanced = "1";

    panel.querySelectorAll("ul > li").forEach((li) => {
      const box = li.querySelector(".opcao-lista");
      if (!box || box.dataset.sigaaUxEnhanced === "1") return;
      box.dataset.sigaaUxEnhanced = "1";
      box.classList.add("sigaa-ux-sigrh-pub-list-card");

      const iconWrap = makeIcon(
        iconForClass(box.className, "users"),
        "sigaa-ux-sigrh-pub-list-icon"
      );
      const arrow = makeIcon("chevronRight", "sigaa-ux-sigrh-pub-card-arrow");
      box.prepend(iconWrap);
      box.append(arrow);
    });
  }

  function enhanceDocumentosPanel(panel) {
    if (!panel || panel.dataset.sigaaUxEnhanced === "1") return;
    panel.dataset.sigaaUxEnhanced = "1";

    panel.querySelectorAll("ul > li").forEach((li) => {
      const box = li.querySelector(".opcao-lista");
      if (!box || box.dataset.sigaaUxEnhanced === "1") return;
      box.dataset.sigaaUxEnhanced = "1";

      const links = Array.from(box.querySelectorAll("a"));
      if (links.length > 1) {
        li.classList.add("sigaa-ux-sigrh-pub-doc-group-li");
        box.classList.add("sigaa-ux-sigrh-pub-doc-group");

        const heading = box.querySelector("h3");
        if (heading) {
          const headWrap = document.createElement("div");
          headWrap.className = "sigaa-ux-sigrh-pub-doc-group-head";
          const iconWrap = makeIcon("fileCheck", "sigaa-ux-sigrh-pub-list-icon");
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-sigrh-pub-section-badge";
          badge.textContent = `${links.length} arquivos`;
          headWrap.append(iconWrap, heading, badge);
          box.prepend(headWrap);
        }

        const filesGrid = document.createElement("div");
        filesGrid.className = "sigaa-ux-sigrh-pub-doc-files";

        links.forEach((docLink) => {
          const rawLabel = cleanText(docLink.textContent).replace(/^-\s*/, "");
          docLink.classList.add("sigaa-ux-sigrh-pub-doc-file-link");
          docLink.textContent = "";
          docLink.append(
            makeIcon("download", "sigaa-ux-sigrh-pub-doc-file-icon"),
            document.createTextNode(rawLabel)
          );
          filesGrid.appendChild(docLink);
        });

        box.appendChild(filesGrid);
        return;
      }

      box.classList.add("sigaa-ux-sigrh-pub-list-card");
      const link = links[0];
      if (link) {
        const iconWrap = makeIcon(
          iconForClass(box.className, "fileText"),
          "sigaa-ux-sigrh-pub-list-icon"
        );
        const arrow = makeIcon("chevronRight", "sigaa-ux-sigrh-pub-card-arrow");
        link.classList.add("sigaa-ux-sigrh-pub-doc-single-link");
        link.prepend(iconWrap);
        link.append(arrow);
      }
    });
  }

  function enhanceQuantitativosPanel(panel) {
    if (!panel || panel.dataset.sigaaUxEnhanced === "1") return;
    panel.dataset.sigaaUxEnhanced = "1";

    panel.querySelectorAll("div[style]").forEach((div) => {
      div.removeAttribute("style");
    });

    const lists = Array.from(panel.querySelectorAll("ul.quantitativos"));
    if (!lists.length) return;

    const allItems = [];
    const sections = [];

    lists.forEach((ul) => {
      const heading = ul.querySelector(":scope > h2");
      const liEls = Array.from(ul.querySelectorAll(":scope > li"));

      if (heading) {
        heading.classList.add("sigaa-ux-sigrh-pub-quant-heading");
        const countBadge = document.createElement("span");
        countBadge.className = "sigaa-ux-sigrh-pub-section-badge";
        countBadge.textContent = String(liEls.length);
        heading.appendChild(countBadge);
        sections.push({ ul, heading, countBadge, items: liEls });
      }

      liEls.forEach((li) => {
        const box = li.querySelector(".opcao-lista");
        const title = cleanText(li.textContent);
        li.dataset.sigaaUxFilterText = normalize(title);
        allItems.push(li);

        if (box && box.dataset.sigaaUxEnhanced !== "1") {
          box.dataset.sigaaUxEnhanced = "1";
          box.classList.add("sigaa-ux-sigrh-pub-quant-card");
          box.prepend(makeIcon("chart", "sigaa-ux-sigrh-pub-list-icon"));
          box.append(makeIcon("chevronRight", "sigaa-ux-sigrh-pub-card-arrow"));
        }
      });
    });

    // Barra de filtro rápido local para os 35 relatórios estatísticos
    const toolbar = document.createElement("div");
    toolbar.className = "sigaa-ux-sigrh-pub-quant-toolbar";

    const filterField = document.createElement("div");
    filterField.className = "sigaa-ux-sigrh-pub-quant-filter-field";

    const filterIcon = makeIcon("research", "sigaa-ux-sigrh-pub-quant-filter-icon");
    const filterInput = document.createElement("input");
    filterInput.type = "search";
    filterInput.className = "sigaa-ux-sigrh-pub-quant-filter-input";
    filterInput.placeholder = "Filtrar relatórios estatísticos (ex: docentes, campus, aposentados)...";
    filterInput.setAttribute("aria-label", "Filtrar relatórios estatísticos");
    filterInput.setAttribute("autocomplete", "off");

    const clearBtn = document.createElement("button");
    clearBtn.type = "button";
    clearBtn.className = "sigaa-ux-sigrh-pub-quant-filter-clear";
    clearBtn.setAttribute("aria-label", "Limpar filtro de relatórios");
    clearBtn.hidden = true;
    clearBtn.appendChild(makeSvg("close", ""));

    filterField.append(filterIcon, filterInput, clearBtn);

    const statusEl = document.createElement("span");
    statusEl.className = "sigaa-ux-sigrh-pub-quant-status";
    statusEl.textContent = `${allItems.length} relatórios disponíveis`;

    toolbar.append(filterField, statusEl);

    const emptyEl = document.createElement("div");
    emptyEl.className = "sigaa-ux-sigrh-pub-quant-empty";
    emptyEl.hidden = true;
    emptyEl.append(
      makeIcon("info", "sigaa-ux-sigrh-pub-empty-icon"),
      document.createTextNode("Nenhum relatório encontrado para o filtro informado.")
    );

    const header = panel.querySelector(":scope > .sigaa-ux-sigrh-pub-panel-header");
    if (header) {
      header.after(toolbar);
    } else {
      panel.prepend(toolbar);
    }
    panel.appendChild(emptyEl);

    function applyFilter() {
      const q = normalize(filterInput.value);
      clearBtn.hidden = !q;
      let totalVisible = 0;

      sections.forEach(({ ul, countBadge, items }) => {
        let secVisible = 0;
        items.forEach((li) => {
          const matched = !q || (li.dataset.sigaaUxFilterText || "").includes(q);
          li.hidden = !matched;
          if (matched) secVisible += 1;
        });
        ul.hidden = secVisible === 0;
        countBadge.textContent = String(secVisible);
        totalVisible += secVisible;
      });

      emptyEl.hidden = totalVisible > 0;
      statusEl.textContent = q
        ? `${totalVisible} de ${allItems.length} relatórios`
        : `${allItems.length} relatórios disponíveis`;
    }

    filterInput.addEventListener("input", applyFilter);
    clearBtn.addEventListener("click", () => {
      filterInput.value = "";
      applyFilter();
      filterInput.focus();
    });
  }

  function enhanceNews() {
    const noticias = document.getElementById("noticias");
    if (!noticias || noticias.dataset.sigaaUxEnhanced === "1") return;
    noticias.dataset.sigaaUxEnhanced = "1";

    const heading = noticias.querySelector(":scope > h3");
    if (heading && !heading.querySelector(".sigaa-ux-sigrh-pub-news-icon")) {
      heading.prepend(makeIcon("mailOpen", "sigaa-ux-sigrh-pub-news-icon"));
    }

    const bodyDivs = Array.from(noticias.querySelectorAll(":scope > div"));
    if (bodyDivs.length === 1 && !bodyDivs[0].classList.contains("noticia")) {
      const text = cleanText(bodyDivs[0].textContent);
      if (/n[aã]o\s+h[aá]\s+not[ií]cias/i.test(text)) {
        bodyDivs[0].classList.add("sigaa-ux-sigrh-pub-news-empty");
        bodyDivs[0].removeAttribute("style");
        bodyDivs[0].textContent = "";
        bodyDivs[0].append(
          makeIcon("info", "sigaa-ux-sigrh-pub-empty-icon"),
          document.createTextNode(text)
        );
      }
    }
  }

  function neutralizeLegacySlider() {
    const menu = document.getElementById("menu");
    const slider = document.getElementById("opcoes-slider");
    const opcoes = document.getElementById("opcoes-modulo");
    if (!slider) return;

    const reset = () => {
      if (menu) {
        menu.style.removeProperty("height");
        menu.style.removeProperty("width");
      }
      slider.style.removeProperty("left");
      slider.style.removeProperty("top");
      slider.style.removeProperty("width");
      slider.style.removeProperty("height");
      slider.style.removeProperty("margin-left");
      slider.style.removeProperty("transform");
      slider.style.removeProperty("opacity");
      slider.style.removeProperty("visibility");
      if (opcoes) {
        opcoes.style.removeProperty("height");
        opcoes.style.removeProperty("width");
      }
    };

    reset();

    if (typeof MutationObserver === "function") {
      const observer = new MutationObserver(() => {
        if (slider.getAttribute("style") || (opcoes && opcoes.getAttribute("style"))) reset();
      });
      observer.observe(slider, { attributes: true, attributeFilter: ["style"] });
      if (opcoes) {
        observer.observe(opcoes, { attributes: true, attributeFilter: ["style"] });
      }
    }
  }

  function enhanceAll(modules) {
    (modules || []).forEach((mod) => {
      if (!mod.panel) return;
      ensurePanelHeader(mod.panel, mod);

      if (mod.id === "consultas-sigrh") {
        enhanceConsultasPanel(mod.panel);
      } else if (mod.id === "documentos") {
        enhanceDocumentosPanel(mod.panel);
      } else if (mod.id === "quantitativos") {
        enhanceQuantitativosPanel(mod.panel);
      } else {
        enhanceOptionCards(mod.panel, mod.icon);
      }
    });

    enhanceNews();
    neutralizeLegacySlider();
  }

  return {
    enhanceAll,
    ensurePanelHeader
  };
})();
