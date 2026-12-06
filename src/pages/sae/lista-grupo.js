/* SIGAA MAIS — SAE · Inscrições para Atividades em Grupo
   Enriquece cabeçalho, painel de usuário, card informativo, legenda SVG,
   listagem de processos seletivos e retorno ao portal, preservando JSF/Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector(
    'form[action*="/sae/psicologia/requisicao/lista_grupo.jsf"]'
  );
  const viewForm = document.querySelector(
    'form[action*="/sae/psicologia/processo_formacao/view.jsf"]'
  );
  const confirmForm = document.querySelector(
    'form#visualizar[action*="/sae/psicologia/requisicao/confirmar.jsf"], form[action*="/sae/psicologia/requisicao/confirmar.jsf"]'
  );
  const isSaeListaGrupo =
    (window.location.pathname.includes("/sae/psicologia/requisicao/lista_grupo.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    (window.location.pathname.includes("/sae/psicologia/processo_formacao/view.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    (window.location.pathname.includes("/sae/psicologia/requisicao/confirmar.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form) ||
    Boolean(viewForm) ||
    Boolean(confirmForm);

  if (!isSaeListaGrupo) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-grupos-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-grupos-active");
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

  // ── 4. Descrição da operação ───────────────────────────────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice && !notice.querySelector(".sigaa-ux-notice-body")) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
    const body = document.createElement("div");
    body.className = "sigaa-ux-notice-body";
    while (notice.firstChild) {
      body.appendChild(notice.firstChild);
    }
    notice.append(body);
  }

  // ── 5. Legenda (.infoAltRem) e listagem de processos seletivos ─────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-form");
  }

  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    const items = [];
    let currentIcon = null;

    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "IMG") {
        const src = (node.getAttribute("src") || "").toLowerCase();
        if (src.includes("seta")) currentIcon = "chevronRight";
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

      if (cells[0]) cells[0].classList.add("sigaa-ux-cell-titulo");
      if (cells[1]) cells[1].classList.add("sigaa-ux-cell-tipo");
      if (cells[2]) cells[2].classList.add("sigaa-ux-cell-periodo");

      let viewLink = null;
      row.querySelectorAll('a:has(img[src*="view"]), a:has(img[src*="seta"])').forEach((link) => {
        const actionCell = link.closest("td");
        if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
        if (!link.classList.contains("sigaa-ux-view-action")) {
          const img = link.querySelector("img");
          const src = (img?.getAttribute("src") || "").toLowerCase();
          const isSelect = src.includes("seta");
          const iconName = isSelect ? "chevronRight" : "research";
          if (!isSelect && !viewLink) viewLink = link;

          const titleText =
            link.getAttribute("title") ||
            img?.getAttribute("title") ||
            (isSelect ? "Selecionar Processo Seletivo" : "Visualizar Processo Seletivo");

          link.classList.add("sigaa-ux-view-action");
          if (isSelect) link.classList.add("sigaa-ux-select-action");
          link.setAttribute("title", titleText);
          link.setAttribute("aria-label", titleText);
          link.textContent = "";
          link.appendChild(makeIcon(iconName, "sigaa-ux-view-icon"));
        }
      });

      if (viewLink && cells[0] && !cells[0].querySelector("a")) {
        const text = (cells[0].textContent || "").trim();
        if (text) {
          const titleLink = document.createElement("a");
          titleLink.href = "#";
          titleLink.className = "sigaa-ux-title-link";
          titleLink.textContent = text;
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

  // ── 5.5. Visualização do Processo Seletivo (processo_formacao/view.jsf) ───
  if (viewForm) {
    viewForm.classList.add("sigaa-ux-sae-view-form");

    const viewTable = viewForm.querySelector("table.visualizacao");
    if (viewTable) {
      viewTable.querySelectorAll(":scope > tbody > tr, :scope > tr").forEach((row) => {
        if (row.querySelector("td.subFormulario")) {
          row.classList.add("sigaa-ux-section-row");
        }
      });
    }

    const voltarLink =
      viewForm.querySelector('a[onclick*="jsfcljs"]') ||
      document.querySelector('#conteudo a[onclick*="jsfcljs"]');
    if (voltarLink) {
      voltarLink.classList.add("sigaa-ux-back-link", "sigaa-ux-back-btn");
      if (voltarLink.parentElement && voltarLink.parentElement.tagName === "CENTER") {
        voltarLink.parentElement.classList.add("sigaa-ux-voltar-bar");
      }
      if (!voltarLink.querySelector(".sigaa-ux-back-icon")) {
        const cleanText = (voltarLink.textContent || "").replace(/^[<\s]+/, "").trim() || "Voltar";
        voltarLink.textContent = "";
        voltarLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), document.createTextNode(cleanText));
      }
    }
  }

  // ── 5.6. Confirmação de Inscrição (requisicao/confirmar.jsf) ─────────────
  if (confirmForm) {
    confirmForm.classList.add("sigaa-ux-sae-confirm-form");

    const subTable = confirmForm.querySelector("table.subFormulario");
    if (subTable) {
      const emailInput = subTable.querySelector('input[type="text"][size="50"], input[name*="j_id_jsp_"]:not([id*="Celular"])');
      if (emailInput && !emailInput.getAttribute("aria-label")) {
        emailInput.setAttribute("aria-label", "E-mail para contato");
      }

      const dddInput = subTable.querySelector('input[id*="codigoCelularDDD"]');
      const phoneInput = subTable.querySelector('input[id*="numeroCelularNumero"]');
      if (dddInput) dddInput.setAttribute("aria-label", "DDD do telefone");
      if (phoneInput) phoneInput.setAttribute("aria-label", "Número do telefone");

      if (dddInput && phoneInput && !dddInput.closest(".sigaa-ux-phone-group")) {
        const phoneCell = dddInput.closest("td");
        if (phoneCell) {
          const group = document.createElement("div");
          group.className = "sigaa-ux-phone-group";
          const openParen = document.createTextNode("(");
          const closeParen = document.createTextNode(")");
          group.append(openParen, dddInput, closeParen, phoneInput);
          phoneCell.textContent = "";
          phoneCell.appendChild(group);
        }
      }
    }

    const tfoot = confirmForm.querySelector("table.visualizacao tfoot");
    if (tfoot) {
      tfoot.querySelectorAll('input[type="submit"]').forEach((btn, idx) => {
        if (idx === 0 || /confirmar/i.test(btn.value)) {
          btn.classList.add("sigaa-ux-btn-primary");
        } else {
          btn.classList.add("sigaa-ux-btn-secondary");
        }
      });
    }

    confirmForm.querySelectorAll('center:has(img[src*="required.gif"])').forEach((center) => {
      const textEl = center.querySelector(".fontePequena");
      const text = (textEl?.textContent || center.textContent || "").replace(/\s+/g, " ").trim();
      center.classList.add("sigaa-ux-required-note");
      center.textContent = "";
      center.append(makeIcon("info", "sigaa-ux-required-icon"), document.createTextNode(text));
    });
  }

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
