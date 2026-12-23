/* SIGAA MAIS — Fallback Visual Universal para Subpáginas Públicas
   Ativa automaticamente em qualquer rota de /sigaa/public/*, /sigaa/documentos/*
   ou /sigaa/link/public/* que não seja a home e não tenha módulo dedicado.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

(() => {
  "use strict";

  if (!document.body) return;
  if (!document.body.classList.contains("sigaa-ux-public-active")) return;
  if (document.body.classList.contains("sigaa-ux-public-home-active")) return;
  if (document.body.classList.contains("sigaa-ux-public-fallback-active")) return;

  const isHome =
    window.SigaaUX &&
    window.SigaaUX.PublicShell &&
    typeof window.SigaaUX.PublicShell.isHomePath === "function"
      ? window.SigaaUX.PublicShell.isHomePath(window.location.pathname || "")
      : false;
  if (isHome) return;

  if (document.getElementById("modulos") && document.getElementById("opcoes-modulo")) return;

  // Páginas dedicadas: Consulta de Componentes Curriculares, Diplomas, Projetos, Bolsistas, Laboratórios e Processos Seletivos
  if (/\/sigaa\/public\/(diploma\/consulta_publica|processo_seletivo\/(login|form_inscricao_publico|busca_inscricao)|pesquisa\/(consulta_projetos|consulta_bolsistas|consulta_laboratorios|view_laboratorio|view))\.jsf/i.test(window.location.pathname || "")) {
    return;
  }
  if (
    document.body.classList.contains("sigaa-ux-public-processo-lista-active") ||
    document.body.classList.contains("sigaa-ux-public-processo-view-active") ||
    document.body.classList.contains("sigaa-ux-public-processo-login-active") ||
    document.body.classList.contains("sigaa-ux-public-processo-inscricao-active")
  ) {
    return;
  }
  if (
    !document.querySelector("#corpo table.visualizacao") &&
    (document.getElementById("formListagemComponentes") ||
      (document.getElementById("formUsuario") &&
        /\/processo_seletivo\/login\.jsf/i.test(
          document.getElementById("formUsuario").getAttribute("action") || ""
        )) ||
      (document.getElementById("formConsulta") &&
        /\/pesquisa\/consulta_projetos\.jsf/i.test(
          document.getElementById("formConsulta").getAttribute("action") || ""
        )) ||
      (document.getElementById("form") &&
        /(busca_componentes|\/diploma\/consulta_publica|\/processo_seletivo\/(lista|busca_inscricao|form_inscricao_publico)|\/pesquisa\/(consulta_laboratorios|view_laboratorio))\.jsf/i.test(
          document.getElementById("form").getAttribute("action") || ""
        )))
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-public-fallback-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const content =
    document.getElementById("conteudo") ||
    document.getElementById("corpo") ||
    document.body;

  if (content && content !== document.body) {
    if (!content.hasAttribute("role") && !document.querySelector("main, [role='main']")) {
      content.setAttribute("role", "main");
    }
    if (!content.hasAttribute("aria-label")) {
      content.setAttribute("aria-label", "Conteúdo principal");
    }
  }

  function iconKeyForImg(img) {
    const src = String(img.getAttribute("src") || "").toLowerCase();
    const alt = String(img.getAttribute("alt") || img.getAttribute("title") || "").toLowerCase();
    const hint = `${src} ${alt}`;

    if (hint.includes("pdf") || hint.includes("imprim") || hint.includes("print")) return "fileText";
    if (hint.includes("seta") || hint.includes("avanc") || hint.includes("arrow")) return "chevronRight";
    if (hint.includes("lupa") || hint.includes("busca") || hint.includes("search") || hint.includes("view") || hint.includes("visualiz") || hint.includes("detalh")) {
      return "research";
    }
    if (hint.includes("email") || hint.includes("mail") || hint.includes("mensagem")) return "mailOpen";
    if (hint.includes("docente") || hint.includes("professor") || hint.includes("user") || hint.includes("pessoa")) return "user";
    if (hint.includes("curso") || hint.includes("gradu") || hint.includes("diploma")) return "graduation";
    if (hint.includes("livro") || hint.includes("acervo") || hint.includes("biblio")) return "books";
    if (hint.includes("relat") || hint.includes("report") || hint.includes("doc")) return "fileText";
    if (hint.includes("info") || hint.includes("ajuda") || hint.includes("help")) return "info";
    if (hint.includes("ext") || hint.includes("link")) return "externalLink";
    return null;
  }

  function replaceLegacyIcons() {
    if (!Icons || typeof Icons.makeIcon !== "function") return;
    const imgs = Array.from(
      content.querySelectorAll(".infoAltRem img, table.listagem td a img, table.visualizacao td a img")
    );

    imgs.forEach((img) => {
      if (img.dataset.sigaaUxIconReplaced === "1") return;
      const src = String(img.getAttribute("src") || "").toLowerCase();
      if (!src.endsWith(".gif") && !src.endsWith(".png")) return;

      const key = iconKeyForImg(img);
      if (!key) return;

      img.dataset.sigaaUxIconReplaced = "1";
      const svgWrap = Icons.makeIcon(key, "sigaa-ux-public-inline-icon");
      const label = img.getAttribute("title") || img.getAttribute("alt") || "";
      if (label) {
        const parentLink = img.closest("a");
        if (parentLink && !parentLink.getAttribute("aria-label")) {
          parentLink.setAttribute("aria-label", label);
        }
        if (parentLink && !parentLink.getAttribute("title")) {
          parentLink.setAttribute("title", label);
        }
      }
      img.classList.add("sigaa-ux-public-legacy-img-hidden");
      if (img.parentNode) {
        img.parentNode.insertBefore(svgWrap, img);
      }
    });
  }

  function enhanceTables() {
    const tables = Array.from(content.querySelectorAll("table.listagem, table.visualizacao"));
    tables.forEach((table) => {
      if (table.parentElement && table.parentElement.closest("table")) return;

      let wrapper = table.closest(".sigaa-ux-table-scroll");
      if (!wrapper && table.parentNode) {
        wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      if (!table.classList.contains("listagem")) return;
      const headerRow = table.querySelector("thead tr");
      if (!headerRow) return;

      const headers = Array.from(headerRow.children)
        .filter((cell) => cell.tagName === "TH" || cell.tagName === "TD")
        .map((cell) => (cell.textContent || "").replace(/\s+/g, " ").trim());
      if (headers.length < 2 || headers.length > 6) return;

      const bodyRows = Array.from(table.querySelectorAll(":scope > tbody > tr"));
      if (!bodyRows.length) return;

      const hasComplexSpan = bodyRows.some((row) =>
        Array.from(row.children).some(
          (cell) =>
            parseInt(cell.getAttribute("rowspan") || "1", 10) > 1 ||
            parseInt(cell.getAttribute("colspan") || "1", 10) > 1
        )
      );
      if (hasComplexSpan) return;

      bodyRows.forEach((row) => {
        Array.from(row.children)
          .filter((cell) => cell.tagName === "TD")
          .forEach((cell, idx) => {
            if (!cell.hasAttribute("data-label") && headers[idx]) {
              cell.setAttribute("data-label", headers[idx]);
            }
          });
      });

      table.classList.add("sigaa-ux-public-cards-eligible");
      if (wrapper) wrapper.classList.add("sigaa-ux-public-cards-wrap");
    });
  }

  function tagFormButtons() {
    content.querySelectorAll("table.formulario tfoot td").forEach((cell) => {
      Array.from(cell.childNodes).forEach((node) => {
        if (node.nodeType === 3 && !node.textContent.replace(/\u00a0/g, "").trim()) {
          node.remove();
        }
      });
    });

    const buttons = Array.from(
      content.querySelectorAll(
        'table.formulario input[type="submit"], table.formulario input[type="button"], table.formulario input[type="reset"], table.formulario button'
      )
    );
    buttons.forEach((btn) => {
      const text = String(btn.value || btn.textContent || "").trim().toLowerCase();
      if (text.includes("cancel") || text.includes("limpar") || text.includes("voltar")) {
        btn.classList.add("sigaa-ux-public-btn-secondary");
      } else {
        btn.classList.add("sigaa-ux-public-btn-primary");
      }
    });
  }

  function isDateTextInput(el) {
    if (!el || el.tagName !== "INPUT") return false;
    const type = String(el.getAttribute("type") || "text").toLowerCase();
    return type === "text";
  }

  function findPairedDateInput(calImg, cellImgs, cellInputs) {
    let prev = calImg.previousElementSibling;
    while (prev) {
      if (isDateTextInput(prev)) return prev;
      if (prev.classList && prev.classList.contains("sigaa-ux-public-date-group")) {
        const inner = prev.querySelector('input[type="text"], input:not([type])');
        if (inner) return inner;
      }
      prev = prev.previousElementSibling;
    }

    const idx = cellImgs.indexOf(calImg);
    if (idx >= 0 && cellInputs[idx]) return cellInputs[idx];
    return null;
  }

  function enhanceDateFields() {
    if (!Icons || typeof Icons.makeIcon !== "function") return;
    const dom = window.SigaaUX && window.SigaaUX.DOM;
    const calImgs = Array.from(
      content.querySelectorAll(
        'img[src*="calendar"], img.rich-calendar-button, img[onclick*="Calendar"], img[onclick*="popUpCalendar"]'
      )
    );

    const touchedCells = new Set();

    calImgs.forEach((calImg) => {
      if (calImg.dataset.sigaaUxCalReady === "1") return;
      calImg.dataset.sigaaUxCalReady = "1";

      const cell = calImg.closest("td") || calImg.parentElement;
      const cellImgs = cell
        ? Array.from(
            cell.querySelectorAll(
              'img[src*="calendar"], img.rich-calendar-button, img[onclick*="Calendar"], img[onclick*="popUpCalendar"]'
            )
          )
        : [calImg];
      const cellInputs = cell
        ? Array.from(cell.querySelectorAll('input[type="text"], input:not([type])'))
        : [];
      const input = findPairedDateInput(calImg, cellImgs, cellInputs);

      if (input && !input.getAttribute("placeholder")) {
        input.setAttribute("placeholder", "dd/mm/aaaa");
      }

      const calBtn = document.createElement("button");
      calBtn.type = "button";
      calBtn.className = "sigaa-ux-public-calendar-btn";
      calBtn.setAttribute("aria-label", "Selecionar data no calendário");
      calBtn.setAttribute("title", "Selecionar data");
      calBtn.appendChild(Icons.makeIcon("calendar", "sigaa-ux-public-calendar-icon"));

      calImg.classList.add("sigaa-ux-public-legacy-img-hidden");

      if (input && !input.closest(".sigaa-ux-public-date-group") && input.parentNode) {
        const group = document.createElement("span");
        group.className = "sigaa-ux-public-date-group";
        input.parentNode.insertBefore(group, input);
        group.append(input, calBtn);
        if (cell && cell.tagName === "TD") touchedCells.add(cell);
      } else if (calImg.parentNode) {
        calImg.parentNode.insertBefore(calBtn, calImg);
      }

      if (input && dom && typeof dom.attachNativeDatePicker === "function") {
        dom.attachNativeDatePicker(calBtn, input, calImg);
      } else {
        calBtn.addEventListener("click", () => calImg.click());
      }
    });

    touchedCells.forEach((cell) => {
      const groups = cell.querySelectorAll(".sigaa-ux-public-date-group");
      cell.classList.add("sigaa-ux-public-date-cell");
      if (groups.length >= 2) {
        cell.classList.add("sigaa-ux-public-date-range-cell");
      }
    });
  }

  function enhanceHelpIcons() {
    if (!Icons || typeof Icons.makeIcon !== "function") return;
    const helpImgs = Array.from(
      content.querySelectorAll(
        'img[src*="ajuda.gif"], img[src*="ajuda.png"], img[src*="help.gif"], img[src*="help.png"]'
      )
    );

    helpImgs.forEach((helpImg) => {
      if (helpImg.dataset.sigaaUxHelpReady === "1") return;
      helpImg.dataset.sigaaUxHelpReady = "1";
      helpImg.dataset.sigaaUxIconReplaced = "1";

      const parentLink = helpImg.closest("a");
      const isEmptyAnchor =
        parentLink &&
        !(parentLink.textContent || "").trim() &&
        (parentLink.getAttribute("href") === "#" ||
          String(parentLink.getAttribute("href") || "").toLowerCase().startsWith("javascript:"));

      const popUp =
        (helpImg.parentElement && helpImg.parentElement.querySelector(".popUp")) ||
        (helpImg.closest("td, th") && helpImg.closest("td, th").querySelector(".popUp")) ||
        null;

      const label =
        helpImg.getAttribute("title") ||
        helpImg.getAttribute("alt") ||
        (parentLink && (parentLink.getAttribute("title") || parentLink.getAttribute("aria-label"))) ||
        "Ver explicação sobre este campo";

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-public-help-btn";
      btn.setAttribute("aria-label", label);
      btn.setAttribute("title", label);
      btn.appendChild(Icons.makeIcon("helpCircle", "sigaa-ux-public-help-icon"));

      helpImg.classList.add("sigaa-ux-public-legacy-img-hidden");

      const anchorTarget = isEmptyAnchor ? parentLink : helpImg;
      if (isEmptyAnchor) {
        parentLink.classList.add("sigaa-ux-public-legacy-img-hidden");
      }
      if (anchorTarget.parentNode) {
        anchorTarget.parentNode.insertBefore(btn, anchorTarget);
      }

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
        btn.addEventListener("click", (event) => {
          event.preventDefault();
          event.stopPropagation();
          if (btn.getAttribute("aria-expanded") === "true") hidePop();
          else showPop();
        });
        btn.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            hidePop();
            btn.blur();
          }
        });
      } else {
        btn.addEventListener("click", (event) => {
          event.preventDefault();
          if (isEmptyAnchor) parentLink.click();
          else helpImg.click();
        });
        btn.addEventListener("mouseenter", () => {
          helpImg.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
        });
        btn.addEventListener("mouseleave", () => {
          helpImg.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
        });
      }
    });
  }

  function enhanceRequiredIndicators() {
    const reqImgs = Array.from(content.querySelectorAll('img[src*="required.gif"]'));
    reqImgs.forEach((img) => {
      if (img.dataset.sigaaUxReqReplaced === "1") return;
      img.dataset.sigaaUxReqReplaced = "1";
      img.dataset.sigaaUxIconReplaced = "1";
      img.classList.add("sigaa-ux-public-legacy-img-hidden");

      const star = document.createElement("span");
      star.className = "sigaa-ux-public-required-star";
      star.setAttribute("aria-hidden", "true");
      star.textContent = "*";
      if (img.parentNode) {
        img.parentNode.insertBefore(star, img);
      }
    });
  }

  function enhanceBackLinks() {
    if (!Icons || typeof Icons.makeIcon !== "function") return;
    if (
      document.body.classList.contains("sigaa-ux-public-tipo-documento-active") ||
      document.body.classList.contains("sigaa-ux-public-auth-form-active") ||
      document.body.classList.contains("sigaa-ux-public-autentico-active") ||
      document.body.classList.contains("sigaa-ux-public-centros-active") ||
      document.body.classList.contains("sigaa-ux-public-programas-active") ||
      document.body.classList.contains("sigaa-ux-public-acervo-active") ||
      document.body.classList.contains("sigaa-ux-public-novas-aquisicoes-active") ||
      document.body.classList.contains("sigaa-ux-public-novas-form-active") ||
      document.body.classList.contains("sigaa-ux-public-cursos-active") ||
      document.body.classList.contains("sigaa-ux-public-resumo-curso-active") ||
      document.body.classList.contains("sigaa-ux-public-estrutura-active")
    ) {
      return;
    }

    const candidates = Array.from(
      content.querySelectorAll('a[href*="/sigaa/public/home.jsf"], a[href*="history.go"]')
    );

    candidates.forEach((link) => {
      if (link.dataset.sigaaUxBackReady === "1") return;
      if (link.closest("table, .descricaoOperacao, #cabecalho, #rodape")) return;
      if (link.querySelector("svg, img")) return;

      const rawText = (link.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      if (!/voltar/i.test(rawText)) return;

      const parent = link.closest("div, center, p");
      if (parent && parent !== content) {
        const otherLinks = Array.from(parent.querySelectorAll("a")).filter((a) => a !== link);
        if (otherLinks.length > 0) return;
        parent.classList.add("sigaa-ux-public-back-wrap");
      }

      link.dataset.sigaaUxBackReady = "1";
      link.classList.add("sigaa-ux-public-back-link");

      const href = String(link.getAttribute("href") || "").toLowerCase();
      const iconKey = href.includes("home.jsf") ? "home" : "arrowLeft";
      const cleanLabel = rawText.replace(/[«<]+/g, "").trim() || "Voltar";
      const span = document.createElement("span");
      span.textContent = cleanLabel.charAt(0).toUpperCase() + cleanLabel.slice(1);
      link.replaceChildren(Icons.makeIcon(iconKey, "sigaa-ux-public-back-icon"), span);
    });
  }

  enhanceRequiredIndicators();
  enhanceHelpIcons();
  replaceLegacyIcons();
  enhanceDateFields();
  enhanceTables();
  tagFormButtons();
  enhanceBackLinks();
})();
