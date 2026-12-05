/* SIGAA MAIS — SAE · Cadastro Único (Minhas Adesões)
   Enriquece cabeçalho, painel de usuário, legenda SVG, listagem de adesões,
   badges de situação e retorno ao portal, preservando JSF/Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container") ||
    document.querySelector('#conteudo table[id$="dataTableQuestionario"], #conteudo #tableParticipantes, #conteudo table[id$="tabelaDocumentos"]')
  ) {
    return;
  }

  const form = document.querySelector(
    'form[action*="/sae/cadastro_unico/adesao/adesoes_discente.jsf"]'
  );
  const isAdesoesDiscente =
    (window.location.pathname.includes("/sae/cadastro_unico/adesao/adesoes_discente.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isAdesoesDiscente) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-adesoes-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-adesoes-active");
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
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    addClass(userInfo.querySelector(".periodo-atual"), "sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        "módulos": "app",
        "cx. postal": "mail",
        "abrir chamado": "clipboard",
        "menu discente": "graduation",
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

  // ── 3. Navegação acadêmica (se presente) ───────────────────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Formulário e legenda (.infoAltRem) ──────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-form");
  }

  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    const items = [];
    let currentIcon = null;

    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "IMG") {
        const src = (node.getAttribute("src") || "").toLowerCase();
        if (src.includes("seta")) currentIcon = "fileText";
        else if (src.includes("view")) currentIcon = "research";
        else currentIcon = "info";
      } else if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent.replace(/^[\s:]+|\s+$/g, "");
        if (text) {
          items.push({ icon: currentIcon || "info", text });
          currentIcon = null;
        }
      }
    });

    if (items.length > 0) {
      legend.classList.add("sigaa-ux-legend-bar");
      legend.textContent = "";
      items.forEach(({ icon, text }) => {
        const span = document.createElement("span");
        span.className = "sigaa-ux-legend-item";
        span.append(makeIcon(icon, "sigaa-ux-legend-icon"), document.createTextNode(text));
        legend.appendChild(span);
      });
    }
  });

  // ── 5. Listagem de adesões e ações ─────────────────────────────────────────
  const resolveStatusClass = (text) => {
    const normalized = text.toUpperCase();
    if (normalized.includes("VALIDADO") && !normalized.includes("SOLICITADA")) {
      return "sigaa-ux-status-validado";
    }
    if (
      normalized.includes("INDEFERIDO") ||
      normalized.includes("RECUSADO") ||
      normalized.includes("CANCELADO")
    ) {
      return "sigaa-ux-status-indeferido";
    }
    return "sigaa-ux-status-pendente";
  };

  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th, thead td")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    table.querySelectorAll("tbody > tr").forEach((row) => {
      if (row.closest("table") !== table) return;

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      // Badge semântico na coluna de Situação (índice 2)
      const statusCell = cells[2];
      if (statusCell && !statusCell.querySelector(".sigaa-ux-status-badge")) {
        const statusText = (statusCell.textContent || "").replace(/\s+/g, " ").trim();
        if (statusText) {
          const badge = document.createElement("span");
          badge.className = `sigaa-ux-status-badge ${resolveStatusClass(statusText)}`;
          badge.textContent = statusText;
          statusCell.textContent = "";
          statusCell.appendChild(badge);
        }
      }

      // Links de ação ativos (view.gif / seta.gif)
      let viewLink = null;
      row.querySelectorAll('a:has(img[src*="view"]), a:has(img[src*="seta"])').forEach((link) => {
        const actionCell = link.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
        if (!link.classList.contains("sigaa-ux-view-action")) {
          const img = link.querySelector("img");
          const src = (img?.getAttribute("src") || "").toLowerCase();
          const isEdit = src.includes("seta");
          const iconName = isEdit ? "fileText" : "research";
          if (!isEdit && !viewLink) viewLink = link;

          const titleText =
            link.getAttribute("title") ||
            img?.getAttribute("title") ||
            (isEdit ? "Editar Documentação" : "Detalhes do Cadastro Único");

          link.classList.add("sigaa-ux-view-action");
          if (isEdit) link.classList.add("sigaa-ux-edit-action");
          link.setAttribute("title", titleText);
          link.setAttribute("aria-label", titleText);
          link.textContent = "";
          link.appendChild(makeIcon(iconName, "sigaa-ux-view-icon"));
          const labelSpan = document.createElement("span");
          labelSpan.className = "sigaa-ux-action-label";
          labelSpan.textContent = isEdit ? "Editar" : "Detalhes";
          link.appendChild(labelSpan);
        }
      });

      // Ícone desabilitado (seta_cinza.gif dentro de <span>)
      row.querySelectorAll('span:has(img[src*="seta_cinza"])').forEach((span) => {
        const actionCell = span.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
        if (!span.classList.contains("sigaa-ux-view-action")) {
          const label = span.getAttribute("title") || "Edição de documentação indisponível";
          span.classList.add("sigaa-ux-view-action", "sigaa-ux-action-disabled");
          span.setAttribute("role", "img");
          span.setAttribute("title", label);
          span.setAttribute("aria-label", label);
          span.setAttribute("aria-disabled", "true");
          span.textContent = "";
          span.appendChild(makeIcon("fileText", "sigaa-ux-view-icon"));
        }
      });

      // Link acessível no Ano-Período (primeira coluna) delegando para Detalhes
      if (viewLink && cells[0] && !cells[0].querySelector("a")) {
        const text = (cells[0].textContent || "").trim();
        if (text) {
          const titleLink = document.createElement("a");
          titleLink.href = "#";
          titleLink.className = "sigaa-ux-title-link";
          titleLink.textContent = text;
          titleLink.setAttribute("aria-label", `Detalhes do Cadastro Único — ${text}`);
          titleLink.addEventListener("click", (event) => {
            event.preventDefault();
            viewLink.click();
          });
          cells[0].textContent = "";
          cells[0].appendChild(titleLink);
        }
      }
    });
  });

  // ── 6. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sae-footer");
})();
