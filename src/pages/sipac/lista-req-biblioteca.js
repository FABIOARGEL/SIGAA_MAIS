/* SIGAA MAIS — SIPAC · Requisição de Materiais Informacionais
   Enriquece cabeçalho, painel de usuário, cartões de ação, legendas SVG,
   tabelas de requisições e retorno ao Portal do Aluno. */

(() => {
  "use strict";

  const isReqBibliotecaPage =
    window.location.pathname.includes("/listaReqBiblioteca.do") ||
    window.location.pathname.includes("/manipulaReqBiblioteca.do") ||
    Boolean(document.querySelector(".menu-bib ul.menu-bank, form[name=\"reqBibliotecaForm\"]"));

  if (!isReqBibliotecaPage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sipac-req-bib-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-req-bib-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      title.childNodes.forEach((node) => {
        if (node.nodeType === 3) {
          node.textContent = node.textContent.replace(/\s*-\s*$/, "");
        }
      });
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
    );

    if (!systemHeader.querySelector(".sigaa-ux-header-tools")) {
      const tools = document.createElement("div");
      tools.className = "sigaa-ux-header-tools";
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      const a11yWrap = document.createElement("span");
      a11yWrap.className = "acessibilidade sigaa-ux-accessibility-tools";
      [
        { label: "A+", title: "Aumentar tamanho da fonte" },
        { label: "A-", title: "Diminuir tamanho da fonte" }
      ].forEach((cfg) => {
        const a = document.createElement("a");
        a.href = "#";
        a.textContent = cfg.label;
        a.title = cfg.title;
        a11yWrap.appendChild(a);
      });
      tools.appendChild(a11yWrap);

      [".ajuda", "#tempoSessao", ".sair-sistema"].forEach((sel) => {
        const el = systemHeader.querySelector(sel);
        if (el) tools.appendChild(el);
      });

      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      systemHeader.appendChild(tools);

      if (window.SigaaUX && window.SigaaUX.Preferences && typeof window.SigaaUX.Preferences.init === "function") {
        window.SigaaUX.Preferences.init();
      }
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".orcamento"), "sigaa-ux-budget");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "caixa postal": "mail",
        "portal do aluno": "graduation",
        "alterar senha": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (!link) return;
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Instruções e cartões de ação (.menu-bib) ────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  const menuBib = safeQuery("#conteudo .menu-bib");
  if (menuBib) {
    menuBib.classList.add("sigaa-ux-bib-actions");
    const outerWrap = menuBib.closest('div[align="center"]');
    if (outerWrap) outerWrap.classList.add("sigaa-ux-bib-actions-wrap");

    menuBib.querySelectorAll("ul.menu-bank > li").forEach((li) => {
      const link = li.querySelector("a");
      if (!link || link.querySelector(".sigaa-ux-action-card-icon")) return;
      const isCreate = li.classList.contains("cadastro-linkbib");
      const iconBox = document.createElement("span");
      iconBox.className = "sigaa-ux-action-card-icon";
      iconBox.appendChild(makeIcon(isCreate ? "plus" : "bookOpen", "sigaa-ux-action-card-svg"));

      const copy = document.createElement("div");
      copy.className = "sigaa-ux-action-card-copy";
      while (link.firstChild) {
        const child = link.firstChild;
        if (child.nodeType === 1 && child.tagName === "P") {
          child.remove();
          continue;
        }
        copy.appendChild(child);
      }
      link.append(iconBox, copy);
    });
  }

  // ── 3b. Avisos do sistema (#painel-erros / table.formulario com warning.gif) ─
  const errorPanel = safeQuery("#conteudo #painel-erros");
  if (errorPanel && errorPanel.querySelector("li")) {
    errorPanel.classList.add("sigaa-ux-alert");
    errorPanel.setAttribute("role", "alert");
    if (!errorPanel.querySelector(".sigaa-ux-alert-icon")) {
      errorPanel.prepend(makeIcon("info", "sigaa-ux-alert-icon"));
    }
  }

  document.querySelectorAll("#conteudo > table.formulario").forEach((warnTable) => {
    const warnImg = warnTable.querySelector('img[src*="warning"]');
    if (!warnImg) return;
    const msgText = (warnTable.textContent || "").replace(/\s+/g, " ").trim();
    if (!msgText) return;
    const alertBox = document.createElement("div");
    alertBox.className = "sigaa-ux-alert";
    alertBox.setAttribute("role", "status");
    alertBox.appendChild(makeIcon("info", "sigaa-ux-alert-icon"));
    const span = document.createElement("span");
    span.textContent = msgText;
    alertBox.appendChild(span);
    warnTable.replaceWith(alertBox);
  });

  const filterForm = safeQuery('#conteudo form[name="reqBibliotecaForm"]');
  if (filterForm) {
    filterForm.classList.add("sigaa-ux-filter-form");
    filterForm.querySelectorAll("table.formulario > tbody > tr, table.formulario > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TH" || el.tagName === "TD");
      if (cells.length < 2) return;
      cells[0].classList.add("sigaa-ux-field-label");
      cells[1].classList.add("sigaa-ux-field-control");
      const control = cells[1].querySelector("select, input:not([type=\"hidden\"])");
      if (control && !control.getAttribute("aria-label")) {
        const label = (cells[0].textContent || "").replace(/\s+/g, " ").replace(/:\s*$/, "").trim();
        if (label) control.setAttribute("aria-label", label);
      }
    });
    filterForm.querySelectorAll('tfoot input[type="submit"], tfoot input[type="button"], tfoot button').forEach((btn) => {
      if (btn.classList.contains("sigaa-ux-btn")) return;
      btn.classList.add("sigaa-ux-btn", btn.type === "submit" ? "sigaa-ux-btn-primary" : "sigaa-ux-btn-secondary");
      if (btn.value) btn.value = btn.value.trim();
    });
    // Remove <br> soltos após o formulário (espaçamento legado)
    let sibling = filterForm.nextElementSibling;
    while (sibling && sibling.tagName === "BR") {
      const next = sibling.nextElementSibling;
      sibling.remove();
      sibling = next;
    }
  }

  // ── 4. Legendas SVG e listagens de requisições ─────────────────────────────
  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    legend.classList.add("sigaa-ux-legend");
    legend.setAttribute("aria-label", "Legenda de ações");
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const src = (img.getAttribute("src") || "").toLowerCase();
      const iconName = src.includes("alterar")
        ? "highlight"
        : src.includes("delete")
          ? "close"
          : "research";
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(iconName, "sigaa-ux-legend-icon"));

      const nextNode = img.nextSibling;
      img.parentNode.insertBefore(item, img);
      img.remove();

      if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
        const cleanText = nextNode.textContent.replace(/^\s*:\s*/, "").trim();
        if (cleanText) {
          const textSpan = document.createElement("span");
          textSpan.textContent = cleanText;
          item.appendChild(textSpan);
        }
        nextNode.remove();
      }
    });
  });

  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead tr td, thead tr th")).map((cell) =>
      (cell.textContent || "").replace(/\s+/g, " ").trim()
    );

    table.querySelectorAll("tbody tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      const firstText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
      if (cells.length === 1 && cells[0].hasAttribute("colspan") && /nenhuma requisição/i.test(firstText)) {
        row.classList.add("sigaa-ux-empty-row");
        const emptyCell = cells[0];
        emptyCell.classList.add("sigaa-ux-empty-cell");
        if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          box.setAttribute("role", "status");
          box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
          const msg = document.createElement("span");
          msg.textContent = firstText;
          box.appendChild(msg);
          emptyCell.textContent = "";
          emptyCell.appendChild(box);
        }
        return;
      }

      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      row.querySelectorAll('a:has(img[src*="alterar"])').forEach((link) => {
        const td = link.closest("td");
        if (td) td.classList.add("sigaa-ux-cell-actions");
        if (!link.classList.contains("sigaa-ux-view-action")) {
          link.classList.add("sigaa-ux-view-action");
          const tip = link.querySelector("img")?.getAttribute("title") || "Alterar Requisição";
          link.setAttribute("title", tip);
          link.setAttribute("aria-label", tip);
          link.textContent = "";
          link.appendChild(makeIcon("highlight", "sigaa-ux-view-icon"));
        }
      });
    });
  });

  // ── 5. Link de retorno ao Portal do Aluno e rodapé ─────────────────────────
  const backLink = document.querySelector('#conteudo center a[href*="portal_aluno"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sipac-footer");
})();
