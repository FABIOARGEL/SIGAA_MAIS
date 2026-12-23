/* SIGAA MAIS — Portal Público · Portal de Departamento / Centro
   Rotas: /sigaa/public/departamento/*.jsf e /sigaa/public/centro/portal.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const isRoute =
    /^\/sigaa\/public\/departamento\//i.test(path) ||
    /^\/sigaa\/public\/centro\/portal\.jsf$/i.test(path);

  const menuForm = document.getElementById("formMenuDepartamento");
  const colEsq = document.getElementById("colEsq") || (menuForm && menuForm.closest("div"));
  let colDir = document.getElementById("colDir");
  if (!isRoute || !colEsq) return;
  if (!document.body || document.body.dataset.sigaaUxPublicDeptPortal === "1") return;

  if (!colDir) {
    const colDirTop = document.getElementById("colDirTop");
    const colDirCorpo = document.getElementById("colDirCorpo");
    colDir = document.createElement("div");
    colDir.id = "colDir";

    const anchor = colDirTop || colDirCorpo;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(colDir, anchor);
    } else if (colEsq.parentNode) {
      colEsq.parentNode.insertBefore(colDir, colEsq.nextSibling);
    }

    if (colDirTop) colDir.appendChild(colDirTop);
    if (colDirCorpo) {
      colDir.appendChild(colDirCorpo);
    } else {
      const bodyWrap = document.createElement("div");
      bodyWrap.id = "colDirCorpo";
      let sibling = colEsq.nextSibling;
      while (sibling) {
        const next = sibling.nextSibling;
        if (sibling.nodeType === 1) {
          const tag = sibling.tagName;
          if (sibling.id === "rodape") break;
          if (
            sibling !== colDir &&
            tag !== "SCRIPT" &&
            tag !== "STYLE" &&
            !sibling.classList.contains("clear")
          ) {
            bodyWrap.appendChild(sibling);
          }
        }
        sibling = next;
      }
      if (bodyWrap.childNodes.length > 0) {
        colDir.appendChild(bodyWrap);
      }
    }
  }

  if (!colDir) return;

  document.body.dataset.sigaaUxPublicDeptPortal = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-dept-portal-active");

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

  // 1. Wrapper de 2 colunas para alinhar #colEsq e #colDir sem quebrar #cabecalho / #rodape
  const parent = colEsq.parentNode;
  if (
    parent &&
    !colEsq.contains(colDir) &&
    !colDir.contains(colEsq) &&
    !document.querySelector(".sigaa-ux-dept-layout")
  ) {
    const layout = document.createElement("div");
    layout.className = "sigaa-ux-dept-layout";
    parent.insertBefore(layout, colEsq);
    layout.append(colEsq, colDir);
  }

  // 2. Brasão da UFOPA no lugar de brasao_ufrn.png
  const logoImg = colEsq.querySelector("#logo img");
  if (logoImg) {
    const src = String(logoImg.getAttribute("src") || "");
    if (/brasao_ufrn/i.test(src) && typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.getURL) {
      logoImg.src = chrome.runtime.getURL("src/assets/ufopa-brasao.png");
      logoImg.alt = "Brasão da UFOPA";
    }
    logoImg.classList.add("sigaa-ux-dept-logo-img");
  }

  // 3. Ícones nos menus da barra lateral
  const menuIconMap = {
    apresentacao: "home",
    adm: "users",
    prof: "graduation",
    curriculo: "bookOpen",
    extensao: "globe",
    pesq: "research",
    monitoria: "award",
    doc: "fileText"
  };

  let activeItem = null;
  colEsq.querySelectorAll("#menu-pri > ul > li").forEach((li) => {
    const link = li.querySelector("a");
    if (!link) return;

    const href = String(link.getAttribute("href") || "").split("?")[0];
    if (href && path && href === path) {
      li.classList.add("is-current");
      link.setAttribute("aria-current", "page");
      activeItem = li;
    }

    if (!link.querySelector(".sigaa-ux-dept-menu-icon")) {
      const iconCls = Array.from(link.classList).find((c) => menuIconMap[c]);
      const iconKey = iconCls ? menuIconMap[iconCls] : "fileText";
      const text = (link.textContent || "").replace(/\s+/g, " ").trim();
      const span = document.createElement("span");
      span.textContent = text;
      link.replaceChildren(makeIcon(iconKey, "sigaa-ux-dept-menu-icon"), span);
    }
  });

  colEsq.querySelectorAll("#menu-opcoes a").forEach((link) => {
    if (!link.querySelector(".sigaa-ux-dept-menu-icon")) {
      const text = (link.textContent || "").replace(/\s+/g, " ").trim();
      const span = document.createElement("span");
      span.textContent = text;
      link.replaceChildren(makeIcon("externalLink", "sigaa-ux-dept-menu-icon"), span);
    }
  });

  const homeLink = colEsq.querySelector("#home-link a");
  if (homeLink && !homeLink.querySelector(".sigaa-ux-dept-home-icon")) {
    const text = (homeLink.textContent || "").replace(/\s+/g, " ").trim();
    const span = document.createElement("span");
    span.textContent = text;
    homeLink.replaceChildren(makeIcon("home", "sigaa-ux-dept-home-icon"), span);
  }

  if (activeItem && window.innerWidth <= 768) {
    window.requestAnimationFrame(() => {
      activeItem.scrollIntoView({ inline: "center", block: "nearest" });
    });
  }

  // 4. Topo de #colDir (garante #colDirTop como filho direto e largura total; oculta se totalmente vazio ex.: ?id=0)
  const colDirTopEl = colDir.querySelector("#colDirTop");
  if (colDirTopEl) {
    const h1Text = ((colDirTopEl.querySelector("h1") && colDirTopEl.querySelector("h1").textContent) || "").trim();
    const h2Text = ((colDirTopEl.querySelector("h2") && colDirTopEl.querySelector("h2").textContent) || "").trim();
    const topLinkEl = colDirTopEl.querySelector(":scope > a");
    const linkText = ((topLinkEl && topLinkEl.textContent) || "").replace(/\s+/g, " ").trim();

    if (!h1Text && !h2Text && !linkText) {
      colDirTopEl.hidden = true;
      colDirTopEl.style.setProperty("display", "none", "important");
    } else {
      if (colDirTopEl.parentElement !== colDir) {
        colDir.prepend(colDirTopEl);
      }
      colDirTopEl.style.setProperty("display", "block", "important");
      colDirTopEl.style.setProperty("align-self", "stretch", "important");
      colDirTopEl.style.setProperty("float", "none", "important");
      colDirTopEl.style.setProperty("position", "static", "important");
      colDirTopEl.style.setProperty("width", "100%", "important");
      colDirTopEl.style.setProperty("min-width", "0", "important");
      colDirTopEl.style.setProperty("max-width", "100%", "important");
      colDirTopEl.style.setProperty("margin", "0", "important");
      colDirTopEl.style.setProperty("box-sizing", "border-box", "important");
      colDirTopEl.style.setProperty("text-align", "left", "important");

      if (topLinkEl) {
        if (!linkText) {
          topLinkEl.hidden = true;
          topLinkEl.style.setProperty("display", "none", "important");
        } else if (!topLinkEl.querySelector(".sigaa-ux-dept-top-icon")) {
          const span = document.createElement("span");
          span.textContent = linkText;
          topLinkEl.replaceChildren(makeIcon("building", "sigaa-ux-dept-top-icon"), span);
        }
      }
    }
  }

  // 5. Cabeçalhos e estados vazios de #colDirCorpo
  const corpo = colDir.querySelector("#colDirCorpo");
  if (corpo) {
    const newsHeading = corpo.querySelector("h2.iconNoticiaDestaque");
    if (newsHeading && !newsHeading.querySelector(".sigaa-ux-dept-sec-icon")) {
      const text = (newsHeading.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      const span = document.createElement("span");
      span.textContent = text;
      newsHeading.replaceChildren(makeIcon("info", "sigaa-ux-dept-sec-icon"), span);
    }

    const titleH1 = corpo.querySelector("#titulo h1");
    if (titleH1 && !titleH1.querySelector(".sigaa-ux-dept-sec-icon")) {
      const text = (titleH1.textContent || "").replace(/\s+/g, " ").trim();
      const span = document.createElement("span");
      span.textContent = text;
      titleH1.replaceChildren(makeIcon("fileText", "sigaa-ux-dept-sec-icon"), span);
    }

    corpo.querySelectorAll("p.vazio, td.vazio").forEach((el) => {
      if (el.querySelector(".sigaa-ux-dept-empty-icon")) return;
      const text = (el.textContent || "").replace(/\s+/g, " ").trim();
      const span = document.createElement("span");
      span.textContent = text;
      el.replaceChildren(makeIcon("info", "sigaa-ux-dept-empty-icon"), span);
    });

    // Notícias em destaque: substituir ícones legados e link "Mais"
    const noticiasTbl = corpo.querySelector("#noticiasDestaque");
    if (noticiasTbl) {
      noticiasTbl.querySelectorAll("a").forEach((link) => {
        const img = link.querySelector('img[src*="mais" i], img[alt*="mais" i]');
        if (img) {
          link.classList.add("sigaa-ux-dept-news-more");
          const label = document.createElement("span");
          label.textContent = "Mais notícias";
          link.replaceChildren(label, makeIcon("chevronRight", "sigaa-ux-dept-news-more-icon"));
        }
      });

      noticiasTbl.querySelectorAll("td").forEach((td) => {
        if (td.classList.contains("vazio")) return;
        td.querySelectorAll("img").forEach((img) => {
          const src = String(img.getAttribute("src") || "");
          if (/mais/i.test(src)) return;
          img.replaceWith(makeIcon("clock", "sigaa-ux-dept-news-icon"));
        });
      });
    }

    const backLink = corpo.querySelector('center a[onclick*="history.go"], center a[href*="history.go"]');
    if (backLink && !backLink.querySelector(".sigaa-ux-dept-back-icon")) {
      const centerWrap = backLink.closest("center");
      if (centerWrap) centerWrap.classList.add("sigaa-ux-dept-back-wrap");
      backLink.classList.add("sigaa-ux-dept-back-link");
      const cleanText = (backLink.textContent || "")
        .replace(/[«<]+/g, "")
        .replace(/\s+/g, " ")
        .trim() || "Voltar";
      const span = document.createElement("span");
      span.textContent = cleanText.charAt(0).toUpperCase() + cleanText.slice(1);
      backLink.replaceChildren(makeIcon("arrowLeft", "sigaa-ux-dept-back-icon"), span);
    }

    // 6. Cards de pessoas (#administrativo e #professores)
    function attachAvatarFallback(imgEl) {
      const src = String(imgEl.getAttribute("src") || "").trim();
      const createFallback = () => {
        const fb = document.createElement("div");
        fb.className = "sigaa-ux-dept-avatar-fallback";
        fb.setAttribute("aria-hidden", "true");
        fb.appendChild(makeIcon("user", "sigaa-ux-dept-avatar-icon"));
        return fb;
      };

      if (!src || /no_picture/i.test(src)) {
        imgEl.replaceWith(createFallback());
        return;
      }

      imgEl.classList.add("sigaa-ux-dept-person-photo");
      imgEl.addEventListener("error", () => {
        if (imgEl.parentNode) imgEl.replaceWith(createFallback());
      }, { once: true });
    }

    function decoratePersonLink(link, iconKey, fallbackLabel) {
      if (!link || link.dataset.sigaaUxDeptLinkReady === "1") return;
      link.dataset.sigaaUxDeptLinkReady = "1";
      link.classList.add("sigaa-ux-dept-person-link");
      const rawText = (link.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      const labelText = rawText || fallbackLabel;
      const span = document.createElement("span");
      span.textContent = labelText;
      link.replaceChildren(makeIcon(iconKey, "sigaa-ux-dept-person-link-icon"), span);
    }

    corpo.querySelectorAll("#administrativo, #professores").forEach((section) => {
      if (section.dataset.sigaaUxPeopleReady === "1") return;
      section.dataset.sigaaUxPeopleReady = "1";

      const children = Array.from(section.children);
      let currentGrid = null;

      children.forEach((child) => {
        const tag = child.tagName;

        if (tag === "BR") {
          if (currentGrid) child.remove();
          return;
        }

        if (tag === "TABLE" && !child.classList.contains("listagem")) {
          if (!currentGrid) {
            currentGrid = document.createElement("div");
            currentGrid.className = "sigaa-ux-dept-people-grid";
            section.insertBefore(currentGrid, child);
          }

          child.classList.add("sigaa-ux-dept-person-card");
          child.removeAttribute("align");
          child.removeAttribute("width");

          const imgs = child.querySelectorAll("td.foto img, tr:first-child > td:first-child img");
          imgs.forEach((img) => {
            if (img.closest("span.email, span.enderecoLattes, span.pagina")) return;
            attachAvatarFallback(img);
          });

          child.querySelectorAll("span.email a").forEach((a) => decoratePersonLink(a, "mailOpen", "E-mail"));
          child.querySelectorAll("span.enderecoLattes a").forEach((a) => decoratePersonLink(a, "externalLink", "Currículo Lattes"));
          child.querySelectorAll("span.pagina a").forEach((a) => decoratePersonLink(a, "user", "Página Pessoal"));

          currentGrid.appendChild(child);
          return;
        }

        // Fecha o grid atual ao encontrar títulos (ex.: Cedido, Professor Substituto) ou table.listagem
        if (currentGrid) {
          currentGrid = null;
        }
      });
    });

    // 7. Legendas (.infoAltRem e tabelas só de legenda) e tabelas de listagem (componentes, extensão, pesquisa, monitoria)
    corpo.querySelectorAll(".infoAltRem").forEach((legend) => {
      if (legend.dataset.sigaaUxDeptLegendReady === "1") return;
      legend.dataset.sigaaUxDeptLegendReady = "1";

      const hasViewIcon = Boolean(legend.querySelector('img[src*="view" i], .sigaa-ux-public-inline-icon'));
      if (!hasViewIcon) return;

      const legendText = (legend.textContent || "")
        .replace(/\u00a0/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .replace(/^:\s*/, "")
        .trim() || "Visualizar Detalhes";

      legend.classList.add("sigaa-ux-dept-legend");
      const item = document.createElement("span");
      item.className = "sigaa-ux-dept-legend-item";
      const label = document.createElement("span");
      label.textContent = legendText;
      item.append(makeIcon("research", "sigaa-ux-dept-legend-icon"), label);
      legend.replaceChildren(item);
    });

    function extractHeaders(tbl) {
      const headerRow = tbl.querySelector("thead tr");
      if (!headerRow) return [];
      const headers = [];
      Array.from(headerRow.children)
        .filter((el) => el.tagName === "TH" || el.tagName === "TD")
        .forEach((cell) => {
          const text = (cell.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
          const span = Math.max(1, parseInt(cell.getAttribute("colspan") || "1", 10) || 1);
          for (let i = 0; i < span; i += 1) {
            headers.push(text);
          }
        });
      return headers;
    }

    Array.from(corpo.querySelectorAll("table.listagem")).forEach((tbl) => {
      if (tbl.id === "noticiasDestaque") return;
      if (tbl.dataset.sigaaUxDeptTableReady === "1") return;
      tbl.dataset.sigaaUxDeptTableReady = "1";

      const tbodyRows = Array.from(tbl.querySelectorAll(":scope > tbody > tr"));
      const tfoot = tbl.querySelector(":scope > tfoot");
      const hasViewInFoot = Boolean(tfoot && tfoot.querySelector('img[src*="view" i], .sigaa-ux-public-inline-icon'));
      const nonEmptyBodyRows = tbodyRows.filter((tr) => {
        const txt = (tr.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
        return txt.length > 0 || Boolean(tr.querySelector("a, input, button, img"));
      });

      // Tabela apenas de legenda (sem linhas no tbody)
      if (nonEmptyBodyRows.length === 0 && tfoot && hasViewInFoot) {
        const legendText = (tfoot.textContent || "")
          .replace(/\u00a0/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .replace(/^:\s*/, "")
          .trim() || "Visualizar Detalhes";

        const legendBar = document.createElement("div");
        legendBar.className = "sigaa-ux-dept-legend";
        const item = document.createElement("span");
        item.className = "sigaa-ux-dept-legend-item";
        const label = document.createElement("span");
        label.textContent = legendText;
        item.append(makeIcon("research", "sigaa-ux-dept-legend-icon"), label);
        legendBar.appendChild(item);

        const wrap = tbl.parentElement && tbl.parentElement.classList.contains("sigaa-ux-table-scroll")
          ? tbl.parentElement
          : tbl;
        wrap.replaceWith(legendBar);
        return;
      }

      // Tabela apenas de rodapé de contagem (ex.: "0 Docente(s)", "13 Docente(s)")
      if (nonEmptyBodyRows.length === 0 && tfoot && !hasViewInFoot) {
        const countText = (tfoot.textContent || "")
          .replace(/\u00a0/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (countText) {
          const summaryEl = document.createElement("p");
          summaryEl.className = "sigaa-ux-dept-summary";
          summaryEl.textContent = countText;
          const wrap = tbl.parentElement && tbl.parentElement.classList.contains("sigaa-ux-table-scroll")
            ? tbl.parentElement
            : tbl;
          wrap.replaceWith(summaryEl);
        }
        return;
      }

      if (nonEmptyBodyRows.length === 0) return;

      tbl.classList.add("sigaa-ux-dept-data-table");
      if (tbl.parentElement && tbl.parentElement.classList.contains("sigaa-ux-table-scroll")) {
        tbl.parentElement.classList.add("sigaa-ux-dept-table-wrap");
      }

      const headers = extractHeaders(tbl);

      tbodyRows.forEach((tr) => {
        const txt = (tr.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
        if (!txt && !tr.querySelector("a, input, button, img")) {
          tr.classList.add("sigaa-ux-dept-spacer-row");
          return;
        }

        const cells = Array.from(tr.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
        if (cells.length === 1 && parseInt(cells[0].getAttribute("colspan") || "1", 10) > 1) {
          tr.classList.add("sigaa-ux-dept-group-row");
          return;
        }

        let colIndex = 0;
        cells.forEach((td) => {
          const span = Math.max(1, parseInt(td.getAttribute("colspan") || "1", 10) || 1);
          const headerText = headers[colIndex] || "";

          const viewLink = Array.from(td.querySelectorAll("a")).find((a) =>
            Boolean(a.querySelector('img[src*="view" i]'))
          );
          if (viewLink) {
            const viewImg = viewLink.querySelector('img[src*="view" i]');
            const title =
              viewLink.getAttribute("title") ||
              viewLink.getAttribute("aria-label") ||
              (viewImg && (viewImg.getAttribute("title") || viewImg.getAttribute("alt"))) ||
              "Visualizar Detalhes";
            viewLink.classList.add("sigaa-ux-dept-action-btn");
            viewLink.setAttribute("aria-label", title);
            viewLink.setAttribute("title", title);
            viewLink.replaceChildren(makeIcon("research", "sigaa-ux-dept-action-icon"));
            td.classList.add("sigaa-ux-dept-action-cell");
          } else if (td.tagName === "TD" && headerText && !td.hasAttribute("data-label")) {
            td.setAttribute("data-label", headerText);
          }

          colIndex += span;
        });
      });
    });
  }
})();
