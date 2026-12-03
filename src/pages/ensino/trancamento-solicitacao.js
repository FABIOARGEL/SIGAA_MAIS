/* SIGAA MAIS — Ensino · Solicitação de Trancamento de Matrícula
   Enriquece cabeçalho, painel do usuário, avisos, dados do discente, listagem
   de componentes e justificativas de trancamento, preservando JSF, Prototype
   (showTRs / getEl) e prevenirDuploClique(). */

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
    '#conteudo form[action*="/ensino/trancamento_matricula/solicitacao.jsf"]:not([id*="form_menu_discente"]):not([name*="form_menu_discente"])'
  );
  const isTrancamento =
    (window.location.pathname.includes("/ensino/trancamento_matricula/solicitacao.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isTrancamento) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-ensino-trancamento-solicitacao-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-ensino-trancamento-solicitacao-active"
  );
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

  // ── 4. Painel de avisos/erros (abaixo do menu) e instruções da operação ────
  const errorPanel = safeQuery("#conteudo #painel-erros");
  if (errorPanel) {
    if (menuDropdown && menuDropdown.parentElement === errorPanel.parentElement) {
      menuDropdown.insertAdjacentElement("afterend", errorPanel);
    }
    errorPanel.classList.add("sigaa-ux-erros-panel");
    const hasError = Boolean(errorPanel.querySelector("ul.erros, ul.error"));
    errorPanel.setAttribute("role", hasError ? "alert" : "status");
  }

  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  // ── 5. Card com dados do discente ──────────────────────────────────────────
  const studentTable = safeQuery("#conteudo > table.visualizacao");
  if (studentTable) {
    studentTable.classList.add("sigaa-ux-student-card");
    studentTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
      const firstCell = row.querySelector(":scope > td:first-child");
      if (firstCell && !firstCell.textContent.trim() && firstCell.children.length === 0) {
        firstCell.classList.add("sigaa-ux-spacer-cell");
      }
    });
  }

  // ── 6. Formulário e listagem de componentes curriculares ───────────────────
  if (form) {
    form.classList.add("sigaa-ux-trancamento-form");

    const table = form.querySelector("table.listagem");
    if (table) {
      table.classList.add("sigaa-ux-trancamento-table");

      const cellMeta = [
        { cls: "sigaa-ux-cell-check", label: "Selecionar" },
        { cls: "sigaa-ux-cell-period", label: "Ano-Período" },
        { cls: "sigaa-ux-cell-code", label: "Código" },
        { cls: "sigaa-ux-cell-name", label: "Componente" },
        { cls: "sigaa-ux-cell-turma", label: "Turma" },
        { cls: "sigaa-ux-cell-status", label: "Status" },
        { cls: "sigaa-ux-cell-dates", label: "Período Letivo" },
        { cls: "sigaa-ux-cell-deadline", label: "Data Limite" }
      ];

      table.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.classList.contains("esconder") || /^tr_justificativa_/i.test(row.id || "")) {
          row.classList.add("sigaa-ux-justificativa-row");
          const suffix = (row.id || "").replace(/^tr_justificativa_/i, "");
          const relatedCheckbox = suffix ? document.getElementById(`mat${suffix}`) : null;
          if (!relatedCheckbox || !relatedCheckbox.checked) {
            row.style.display = "none";
          }
          row.querySelectorAll('input[type="text"]').forEach((input) => {
            input.classList.add("sigaa-ux-motivo-input");
            if (!input.getAttribute("aria-label")) {
              input.setAttribute("aria-label", "Especifique o motivo do trancamento");
            }
          });
          return;
        }

        row.classList.add("sigaa-ux-component-row");
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        const checkbox = row.querySelector('input[type="checkbox"]');
        if (checkbox) {
          row.classList.add("sigaa-ux-is-selectable");
          const compLabel = cells[3] ? cells[3].textContent.replace(/\s+/g, " ").trim() : "";
          if (compLabel && !checkbox.getAttribute("aria-label")) {
            checkbox.setAttribute("aria-label", `Selecionar ${compLabel} para trancamento`);
          }
        } else if (cells[0]) {
          cells[0].classList.add("sigaa-ux-cell-empty");
        }

        cells.forEach((cell, idx) => {
          const meta = cellMeta[idx];
          if (!meta) return;
          cell.classList.add(meta.cls);
          if (idx > 0 && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", meta.label);
          }
        });
      });

      const submitBtn = table.querySelector('tfoot input[id*="cmdButtonSolicitarTrancamento"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = table.querySelector(
        'tfoot input[id*="cmdButtonCancelarSolicitacaoTrancamento"]'
      );
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  // ── 7. Legenda de campos obrigatórios ──────────────────────────────────────
  document.querySelectorAll('#conteudo center img[src*="required.gif"]').forEach((reqImg) => {
    const center = reqImg.closest("center");
    if (center) center.classList.add("sigaa-ux-required-legend");
    const mark = document.createElement("span");
    mark.className = "sigaa-ux-required-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "*";
    reqImg.replaceWith(mark);
  });

  // ── 8. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-ensino-footer");
})();
