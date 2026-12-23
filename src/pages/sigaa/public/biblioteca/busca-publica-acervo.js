/* SIGAA MAIS — Portal Público · Sistema de Bibliotecas (Busca no Acervo)
   Rotas: /sigaa/public/biblioteca/buscaPublicaAcervo.jsf
          /sigaa/public/biblioteca/buscaPublicaAcervoArtigos.jsf
   Suporta Busca Simples, Multi Campo, Avançada, Autoridades, Resultados de Títulos e Artigos.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const form = corpo ? corpo.querySelector("#formBuscaPublica") : null;
  const action = form ? String(form.getAttribute("action") || "") : "";
  const isTarget =
    /\/sigaa\/public\/biblioteca\/buscaPublicaAcervo(?:Artigos)?\.jsf$/i.test(path) ||
    /buscaPublicaAcervo(?:Artigos)?\.jsf/i.test(action);

  if (!isTarget || !corpo || !form) return;
  if (!document.body || document.body.dataset.sigaaUxPublicBibliotecaAcervo === "1") return;

  document.body.dataset.sigaaUxPublicBibliotecaAcervo = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-acervo-active");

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
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-acervo-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("books", "sigaa-ux-acervo-title-icon"), span);
  }

  // 2. Painel de avisos/erros (#painel-erros)
  const painelErros = corpo.querySelector("#painel-erros");
  if (painelErros) {
    painelErros.classList.add("sigaa-ux-acervo-alert");
    const closeLink = painelErros.querySelector("#fechar-painel-erros a");
    if (closeLink && !closeLink.querySelector(".sigaa-ux-acervo-alert-close-icon")) {
      const label = document.createElement("span");
      label.textContent = "Fechar";
      closeLink.classList.add("sigaa-ux-acervo-alert-close");
      closeLink.setAttribute("aria-label", "Fechar mensagens");
      closeLink.replaceChildren(makeIcon("close", "sigaa-ux-acervo-alert-close-icon"), label);
    }
  }

  // 3. Dicas de busca (.descricaoOperacao)
  const notice = corpo.querySelector(".descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-acervo-notice");
    const h4 = notice.querySelector("h4");
    if (h4 && !h4.querySelector(".sigaa-ux-acervo-notice-icon")) {
      const text = cleanText(h4);
      const span = document.createElement("span");
      span.textContent = text;
      h4.classList.add("sigaa-ux-acervo-notice-title");
      h4.replaceChildren(makeIcon("info", "sigaa-ux-acervo-notice-icon"), span);
    }
  }

  // 4. Barra de modos de busca (Simples / Multi Campo / Avançada / Autoridades)
  const modeBar = Array.from(form.querySelectorAll(":scope > div")).find((div) =>
    div.querySelector(
      'a[id*="buscaSimples"], a[id*="buscaAvancada"], a[id*="buscaMultiCampo"], a[id*="buscaSimplesAutoridades"]'
    )
  );
  if (modeBar) {
    modeBar.classList.add("sigaa-ux-acervo-modes");
    modeBar.setAttribute("role", "navigation");
    modeBar.setAttribute("aria-label", "Modos de busca no acervo");

    Array.from(modeBar.children).forEach((child) => {
      if (child.tagName === "A") {
        child.classList.add("sigaa-ux-acervo-mode-link");
        const label = cleanText(child).replace(/[«»<>]+/g, "").trim();
        if (label) child.textContent = label;
      } else if (child.tagName === "SPAN") {
        child.classList.add("sigaa-ux-acervo-mode-active");
        child.setAttribute("aria-current", "page");
        const label = cleanText(child).replace(/[«»<>]+/g, "").trim();
        if (label) child.textContent = label;
      }
    });
  }

  // 5. Formulário de pesquisa (table.formulario + table.subFormulario)
  form.querySelectorAll("table.formulario, table.subFormulario").forEach((table) => {
    const caption = table.querySelector(":scope > caption");
    if (caption && !caption.querySelector(".sigaa-ux-acervo-cap-inner")) {
      const inner = document.createElement("span");
      inner.className = "sigaa-ux-acervo-cap-inner";
      const text = document.createElement("span");
      text.textContent = cleanText(caption);
      inner.append(makeIcon("research", "sigaa-ux-acervo-cap-icon"), text);
      caption.replaceChildren(inner);
    }

    Array.from(table.querySelectorAll(":scope > tbody > tr")).forEach((row) => {
      const text = cleanText(row);
      const hasInteractive = Boolean(row.querySelector("input, select, textarea, button, a, table"));
      if (!text && !hasInteractive) {
        row.classList.add("sigaa-ux-acervo-spacer");
        return;
      }

      if (row.querySelector(":scope > td > table.subFormulario")) {
        row.classList.add("sigaa-ux-acervo-subform-row");
        return;
      }

      // Linha de radios (Inicia com / Contém / Busca Exata) ou checkbox auxiliar (Assunto Principal)
      const radioTable = row.querySelector('table input[type="radio"]');
      const hasTh = Boolean(row.querySelector(":scope > th"));
      if (radioTable) {
        row.classList.add("sigaa-ux-acervo-options-row");
        const innerTable = radioTable.closest("table");
        if (innerTable) innerTable.classList.add("sigaa-ux-acervo-radio-table");
        return;
      }

      if (!hasTh && row.querySelector('input[type="checkbox"]')) {
        row.classList.add("sigaa-ux-acervo-subcheck-row");
        return;
      }

      const firstTd = row.querySelector(":scope > td:first-child");
      if (firstTd && firstTd.querySelector('input[type="checkbox"], input[type="radio"]')) {
        firstTd.classList.add("sigaa-ux-acervo-check-cell");
      }

      // Linha "Ano de Publicação de: [ ] até: [ ]"
      const ths = Array.from(row.children).filter((el) => el.tagName === "TH");
      if (ths.length >= 2) {
        row.classList.add("sigaa-ux-acervo-range-row");
      }

      // Linha "Exibir Somente Títulos Digitais" (th com colspan e sem input de texto/select)
      if (
        ths.length === 1 &&
        !row.querySelector('input[type="text"], select, textarea') &&
        firstTd &&
        firstTd.querySelector('input[type="checkbox"]')
      ) {
        row.classList.add("sigaa-ux-acervo-toggle-row");
      }

      // Acessibilidade: associar aria-label aos campos sem label
      const primaryTh = ths[0];
      const primaryControl = row.querySelector('input[type="text"], select, textarea');
      if (primaryTh && primaryControl && !primaryControl.getAttribute("aria-label")) {
        const label = cleanText(primaryTh).replace(/:\s*$/, "");
        if (label) primaryControl.setAttribute("aria-label", label);
      }
      if (ths.length >= 2) {
        const inputs = row.querySelectorAll('input[type="text"]');
        if (inputs[0] && !inputs[0].getAttribute("placeholder")) {
          inputs[0].setAttribute("placeholder", "Ex.: 2010");
        }
        if (inputs[1]) {
          if (!inputs[1].getAttribute("aria-label")) {
            inputs[1].setAttribute("aria-label", "Ano de Publicação até");
          }
          if (!inputs[1].getAttribute("placeholder")) {
            inputs[1].setAttribute("placeholder", "Ex.: 2026");
          }
        }
      }
    });

    // Estilizar botões do tfoot (preservando fakeBotao oculto)
    table.querySelectorAll('tfoot input[type="submit"], tfoot input[type="button"]').forEach((btn) => {
      const id = String(btn.id || "").toLowerCase();
      if (id.includes("fake")) return;
      const val = String(btn.value || "").trim().toLowerCase();
      if (val === "pesquisar" || val === "buscar") {
        btn.classList.add("sigaa-ux-acervo-btn", "sigaa-ux-acervo-btn-primary");
      } else {
        btn.classList.add("sigaa-ux-acervo-btn", "sigaa-ux-acervo-btn-secondary");
      }
    });
  });

  // 6. Banner "Não encontrou o que estava procurando? Cadastre-se..."
  const perfilLink = form.querySelector('a[href*="listaMeuPerfilDeInteresse"]');
  if (perfilLink && perfilLink.parentElement) {
    const banner = perfilLink.parentElement;
    banner.classList.add("sigaa-ux-acervo-profile-cta");
    perfilLink.classList.add("sigaa-ux-acervo-profile-link");
    if (!banner.querySelector(".sigaa-ux-acervo-profile-icon")) {
      banner.prepend(makeIcon("bell", "sigaa-ux-acervo-profile-icon"));
    }
  }

  // 7. Barra de paginação (.button_pagination)
  const paginationEl = form.querySelector(".button_pagination");
  if (paginationEl && paginationEl.parentElement) {
    const paginationBar = paginationEl.parentElement;
    paginationBar.classList.add("sigaa-ux-acervo-pagination");
    paginationBar.setAttribute("role", "navigation");
    paginationBar.setAttribute("aria-label", "Paginação de resultados");

    Array.from(paginationBar.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && !node.textContent.replace(/\u00a0/g, "").trim()) {
        node.remove();
      }
    });

    paginationBar.querySelectorAll("span.button_pagination").forEach((span) => {
      const txt = cleanText(span);
      if (/^\d+$/.test(txt)) {
        span.classList.add("sigaa-ux-acervo-page-current");
        span.setAttribute("aria-current", "page");
      } else {
        span.classList.add("sigaa-ux-acervo-page-disabled");
      }
    });
  }

  // 8. Legenda (.infoAltRem)
  const legend = form.querySelector(".infoAltRem");
  if (legend && !legend.dataset.sigaaUxEnhanced) {
    legend.dataset.sigaaUxEnhanced = "1";
    legend.classList.add("sigaa-ux-acervo-legend");
    legend.setAttribute("aria-label", "Legenda de ações");

    legend.querySelectorAll(".sigaa-ux-public-inline-icon").forEach((el) => el.remove());

    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && !node.textContent.replace(/\u00a0/g, "").trim()) {
        node.remove();
      }
    });

    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const src = String(img.getAttribute("src") || "").toLowerCase();
      const iconName = src.includes("submenu")
        ? "menu"
        : src.includes("download")
          ? "download"
          : "research";

      const chip = document.createElement("span");
      chip.className = "sigaa-ux-acervo-legend-item";
      chip.appendChild(makeIcon(iconName, "sigaa-ux-acervo-legend-icon"));

      const nextNode = img.nextSibling;
      img.parentNode.insertBefore(chip, img);
      img.remove();

      if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
        const text = nextNode.textContent
          .replace(/\u00a0/g, " ")
          .replace(/^\s*:\s*/, "")
          .trim();
        if (text) {
          const span = document.createElement("span");
          span.textContent = text;
          chip.appendChild(span);
        }
        nextNode.remove();
      }
    });
  }

  // 9. Tabela de Títulos Encontrados (#listagem) + Menu de Contexto RichFaces
  let lastOptionsBtn = null;
  let lastOptionsClickAt = 0;

  const syncMenuPosition = () => {
    if (!lastOptionsBtn || Date.now() - lastOptionsClickAt > 800) return;
    const menu = document.querySelector(
      ".rich-menu-list-border[id*='menuOpcoesTitulosEncontrados_menu']"
    );
    if (!menu || menu.style.display === "none") return;
    const rect = lastOptionsBtn.getBoundingClientRect();
    const mRect = menu.getBoundingClientRect();
    if (!mRect.width || !mRect.height) return;
    const left = Math.max(
      8,
      Math.min(rect.right - mRect.width, window.innerWidth - mRect.width - 8)
    );
    const top =
      rect.bottom + 6 + mRect.height <= window.innerHeight
        ? rect.bottom + 6
        : Math.max(8, rect.top - mRect.height - 6);
    menu.style.setProperty("position", "fixed", "important");
    menu.style.setProperty("left", `${Math.round(left)}px`, "important");
    menu.style.setProperty("top", `${Math.round(top)}px`, "important");
    menu.style.setProperty("right", "auto", "important");
    menu.style.setProperty("bottom", "auto", "important");
  };

  const upgradeContextMenuIcons = (root) => {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(".rich-menu-list-border .rich-menu-item-icon img").forEach((img) => {
      const src = String(img.getAttribute("src") || "").toLowerCase();
      let iconName = "file";
      if (src.includes("book")) iconName = "bookOpen";
      else if (src.includes("marc") || src.includes("visualizar")) iconName = "research";
      else if (src.includes("export")) iconName = "download";
      img.replaceWith(makeIcon(iconName, "sigaa-ux-acervo-ctx-icon"));
    });
  };

  const titlesTable = form.querySelector("table#listagem.listagem");
  if (titlesTable) {
    titlesTable.classList.add("sigaa-ux-acervo-titles-table");
    const scrollWrap = titlesTable.closest(".sigaa-ux-table-scroll");
    if (scrollWrap) scrollWrap.classList.add("sigaa-ux-acervo-results-wrap");

    const headers = Array.from(titlesTable.querySelectorAll("thead th")).map((th) => cleanText(th));

    Array.from(titlesTable.querySelectorAll(":scope > tbody > tr")).forEach((row) => {
      if (row.closest("table") !== titlesTable) return;

      // Remove highlight inline legado (#C4D2EB) que quebra modo escuro/contraste
      row.removeAttribute("onmouseover");
      row.removeAttribute("onmouseout");

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (!cells.length) return;

      // Sublinha secundária (colspan="7"): vazia ou "Baixar Arquivos Associados"
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        const downloadLink = cells[0].querySelector("a");
        if (!downloadLink) {
          row.classList.add("sigaa-ux-acervo-empty-subrow");
        } else {
          row.classList.add("sigaa-ux-acervo-download-subrow");
          cells[0].querySelectorAll("img").forEach((img) => img.remove());
          const dlText = cleanText(downloadLink) || "Baixar Arquivos Associados";
          downloadLink.classList.add("sigaa-ux-acervo-download-btn");
          downloadLink.setAttribute("title", dlText);
          downloadLink.setAttribute("aria-label", dlText);
          const span = document.createElement("span");
          span.textContent = dlText;
          downloadLink.replaceChildren(makeIcon("download", "sigaa-ux-acervo-download-icon"), span);
        }
        return;
      }

      row.classList.add("sigaa-ux-acervo-result-row");
      cells.forEach((cell, idx) => {
        if (headers[idx]) cell.setAttribute("data-label", headers[idx]);
      });

      if (cells[0]) {
        cells[0].classList.add("sigaa-ux-col-author");
        if (!cleanText(cells[0])) cells[0].dataset.empty = "true";
      }
      if (cells[1]) cells[1].classList.add("sigaa-ux-col-title");
      if (cells[2]) {
        cells[2].classList.add("sigaa-ux-col-edition");
        if (!cleanText(cells[2])) cells[2].dataset.empty = "true";
      }
      if (cells[3]) cells[3].classList.add("sigaa-ux-col-year");
      if (cells[4]) cells[4].classList.add("sigaa-ux-col-qty");

      const viewLink = row.querySelector('a:has(img[src*="view.gif"]), a[id*="ClinkView"]');
      if (cells[1] && viewLink && !cells[1].querySelector("a, .sigaa-ux-title-link")) {
        const titleText = cleanText(cells[1]);
        if (titleText) {
          const titleLink = document.createElement("a");
          titleLink.href = "#";
          titleLink.className = "sigaa-ux-title-link";
          titleLink.textContent = titleText;
          titleLink.setAttribute("aria-label", `Visualizar informações: ${titleText}`);
          titleLink.addEventListener("click", (event) => {
            event.preventDefault();
            viewLink.click();
          });
          cells[1].replaceChildren(titleLink);
        }
      }

      if (viewLink) {
        const actionCell = viewLink.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action", "sigaa-ux-col-view");
          actionCell.setAttribute("data-label", "Visualizar");
        }
        if (!viewLink.classList.contains("sigaa-ux-view-action")) {
          viewLink.classList.add("sigaa-ux-view-action");
          viewLink.setAttribute("title", "Visualizar Informações dos Materiais Informacionais");
          viewLink.setAttribute("aria-label", "Visualizar Informações dos Materiais Informacionais");
          viewLink.replaceChildren(makeIcon("research", "sigaa-ux-view-icon"));
        }
      }

      const subImg = row.querySelector('img[src*="submenu"]');
      if (subImg) {
        const optCell = subImg.closest("td");
        if (optCell) {
          optCell.classList.add("sigaa-ux-col-action", "sigaa-ux-col-options");
          optCell.setAttribute("data-label", "Opções");
        }
        const onmouseoverCode = subImg.getAttribute("onmouseover") || "";
        const optTitle = subImg.getAttribute("title") || "Opções";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "sigaa-ux-options-btn";
        btn.setAttribute("title", optTitle);
        btn.setAttribute("aria-label", optTitle);
        if (onmouseoverCode) {
          btn.setAttribute("onmouseover", onmouseoverCode);
          btn.addEventListener("click", (event) => {
            event.preventDefault();
            lastOptionsBtn = btn;
            lastOptionsClickAt = Date.now();
            const rect = btn.getBoundingClientRect();
            btn.dispatchEvent(
              new MouseEvent("mouseover", {
                bubbles: true,
                cancelable: true,
                clientX: rect.left + rect.width / 2,
                clientY: rect.top + rect.height / 2
              })
            );
            window.requestAnimationFrame(syncMenuPosition);
            window.setTimeout(syncMenuPosition, 45);
            window.setTimeout(syncMenuPosition, 120);
          });
        }
        btn.appendChild(makeIcon("menu", "sigaa-ux-options-icon"));
        subImg.replaceWith(btn);
      }
    });

    upgradeContextMenuIcons(document);
    if (typeof MutationObserver === "function") {
      const menuObserver = new MutationObserver((mutations) => {
        for (const mutation of mutations) {
          if (
            mutation.type === "attributes" &&
            mutation.target.nodeType === Node.ELEMENT_NODE &&
            mutation.target.classList &&
            mutation.target.classList.contains("rich-menu-list-border")
          ) {
            upgradeContextMenuIcons(mutation.target);
            syncMenuPosition();
            continue;
          }
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType !== Node.ELEMENT_NODE) return;
            if (
              (node.classList && node.classList.contains("rich-menu-list-border")) ||
              (node.querySelector && node.querySelector(".rich-menu-list-border"))
            ) {
              upgradeContextMenuIcons(node);
              syncMenuPosition();
            }
          });
        }
      });
      menuObserver.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style"]
      });
    }
  }

  // 10. Tabela de Artigos Encontrados (se presente)
  const articlesTable = Array.from(form.querySelectorAll("table.listagem")).find(
    (tbl) => tbl !== titlesTable && /artigos encontrados/i.test(cleanText(tbl.querySelector("caption")))
  );
  if (articlesTable) {
    articlesTable.classList.add("sigaa-ux-acervo-articles-table");
    const scrollWrap = articlesTable.closest(".sigaa-ux-table-scroll");
    if (scrollWrap) scrollWrap.classList.add("sigaa-ux-acervo-results-wrap");

    const artHeaderThs = Array.from(articlesTable.querySelectorAll("thead th"));
    const artHeaders = artHeaderThs.map((th) => cleanText(th));
    if (artHeaderThs[3] && !artHeaders[3]) {
      artHeaderThs[3].textContent = "Ações";
      artHeaderThs[3].classList.add("sigaa-ux-col-art-action-th");
    }

    let lastArticleRow = null;
    Array.from(articlesTable.querySelectorAll(":scope > tbody > tr")).forEach((row) => {
      row.removeAttribute("onmouseover");
      row.removeAttribute("onmouseout");

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        const detailLink = cells[0].querySelector("a");
        if (detailLink) {
          detailLink.classList.add("sigaa-ux-acervo-article-detail-btn");
          const label = cleanText(detailLink) || "Mostrar Detalhes";
          const span = document.createElement("span");
          span.textContent = label;
          detailLink.replaceChildren(makeIcon("fileText", "sigaa-ux-acervo-article-detail-icon"), span);

          if (lastArticleRow) {
            const actionTd = document.createElement("td");
            actionTd.className = "sigaa-ux-col-art-action";
            actionTd.appendChild(detailLink);
            lastArticleRow.appendChild(actionTd);
            row.remove();
            return;
          }

          row.classList.add("sigaa-ux-acervo-article-action-row");
        }
        return;
      }

      lastArticleRow = row;
      row.classList.add("sigaa-ux-acervo-article-row");
      cells.forEach((cell, idx) => {
        if (artHeaders[idx]) cell.setAttribute("data-label", artHeaders[idx]);
      });
      if (cells[0]) cells[0].classList.add("sigaa-ux-col-art-author");
      if (cells[1]) cells[1].classList.add("sigaa-ux-col-art-title");
      if (cells[2]) {
        cells[2].classList.add("sigaa-ux-col-art-keywords");
        cells[2].querySelectorAll("span").forEach((kw) => {
          kw.classList.add("sigaa-ux-acervo-kw-chip");
        });
      }
    });
  }

  // 11. Botão Voltar ao menu principal
  const backLink = form.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && !backLink.querySelector(".sigaa-ux-acervo-back-icon")) {
    const wrap = backLink.parentElement;
    if (wrap) wrap.classList.add("sigaa-ux-acervo-back-wrap");
    backLink.classList.add("sigaa-ux-acervo-back-link");
    const label = cleanText(backLink).replace(/[«<]+/g, "").trim() || "Voltar ao menu principal";
    const span = document.createElement("span");
    span.textContent = label;
    backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-acervo-back-icon"), span);
  }

  // 12. Remover <br> e <div> espaçadores vazios (apenas &nbsp;)
  const containers = [form, ...Array.from(form.querySelectorAll('[id*="divResultadoPesquisa"]'))];
  containers.forEach((box) => {
    Array.from(box.children).forEach((child) => {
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
  });
})();
