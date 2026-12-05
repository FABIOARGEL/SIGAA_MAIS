/* SIGAA MAIS — Graduação · Plano de Matrícula
   Enriquece cabeçalho, painel de usuário, resumo do discente, listagem de
   solicitações de matrícula com badges semânticos, botão Cancelar e retorno ao
   portal, preservando PainelTurma, PainelComponente e JSF/MyFaces. */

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
    'form[action*="/graduacao/matricula/plano_matricula/plano.jsf"]'
  );
  const isPlanoMatriculaPage =
    window.location.pathname.includes(
      "/graduacao/matricula/plano_matricula/plano.jsf"
    ) || Boolean(form);

  if (!isPlanoMatriculaPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-graduacao-plano-matricula-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-graduacao-plano-matricula-active"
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

  // ── 3. Card de identificação do discente (table.visualizacao) ──────────────
  const studentTable = safeQuery("#conteudo table.visualizacao");
  if (studentTable) {
    studentTable.classList.add("sigaa-ux-student-summary");
    studentTable.querySelectorAll("tr").forEach((row) => {
      const spacer = row.querySelector(":scope > td:first-child");
      if (spacer && !(spacer.textContent || "").trim()) {
        spacer.classList.add("sigaa-ux-spacer-cell");
      }
      const th = row.querySelector("th");
      const valCell = row.querySelector(":scope > td:last-child");
      if (th && valCell && /status/i.test(th.textContent || "")) {
        const statusText = (valCell.textContent || "").replace(/\s+/g, " ").trim();
        if (/^ativo$/i.test(statusText)) {
          valCell.classList.add("sigaa-ux-status-active-cell");
        }
      }
    });
  }

  // ── 4. Listagem do Plano de Matrícula ──────────────────────────────────────
  const listTable = safeQuery("#conteudo table.listagem");
  if (listTable) {
    if (!listTable.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      listTable.parentNode.insertBefore(wrapper, listTable);
      wrapper.appendChild(listTable);
    }

    const headers = Array.from(listTable.querySelectorAll("thead th")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );
    const situacaoColIdx = headers.findIndex((h) => /situa[çc][aã]o/i.test(h));

    listTable.querySelectorAll("tbody tr").forEach((row) => {
      if (row.closest("table") !== listTable) return;
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      if (cells.length === 1 && cells[0].classList.contains("subFormulario")) {
        row.classList.add("sigaa-ux-subform-row");
        return;
      }

      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }

        const rawText = (cell.textContent || "").replace(/\s+/g, " ").trim();
        if (!rawText && !cell.querySelector("a, button, input")) {
          cell.classList.add("sigaa-ux-cell-empty");
        }
      });

      const turmaLink = cells[0] && cells[0].querySelector('a[onclick*="PainelTurma"]');
      if (turmaLink) {
        turmaLink.classList.add("sigaa-ux-turma-pill");
      }

      const compLink = cells[1] && cells[1].querySelector('a[onclick*="PainelComponente"]');
      if (compLink) {
        compLink.classList.add("sigaa-ux-comp-link");
      }

      if (situacaoColIdx >= 0 && cells[situacaoColIdx]) {
        const sitCell = cells[situacaoColIdx];
        sitCell.classList.add("sigaa-ux-situacao-cell");
        const sitText = (sitCell.textContent || "").replace(/\s+/g, " ").trim();
        if (/\bINDEFERID[AO]\b/i.test(sitText)) {
          sitCell.classList.add("sigaa-ux-situacao-danger");
        } else if (/\bDEFERID[AO]\b|\bMATRICULAD[AO]\b/i.test(sitText)) {
          sitCell.classList.add("sigaa-ux-situacao-success");
        } else {
          sitCell.classList.add("sigaa-ux-situacao-neutral");
        }
      }
    });
  }

  // ── 5. Formulário de ação (Cancelar) ───────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-plano-form");
    const cancelBtn = form.querySelector('input[type="submit"], button');
    if (cancelBtn) {
      cancelBtn.classList.add("sigaa-ux-cancel-btn");
    }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");

  // ── 7. Estilização do conteúdo interno (iframe) do modal PainelTurma/Componente ──
  const MODAL_IFRAME_CSS = `
    html, body { width: 100% !important; max-width: 100% !important; margin: 0 !important; overflow-x: hidden !important; box-sizing: border-box !important; }
    body, body * { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif !important; }
    body { padding: 14px 16px !important; background: #ffffff !important; color: #1c1c1c !important; font-size: 13px !important; line-height: 1.45 !important; }
    table, table.visualizacao, table.subFormulario, table.listagem { width: 100% !important; max-width: 100% !important; min-width: 0 !important; border-collapse: collapse !important; margin: 0 0 12px !important; background: #ffffff !important; box-sizing: border-box !important; }
    caption, h3, h4 { font-size: 12px !important; font-weight: 700 !important; text-transform: uppercase !important; letter-spacing: 0.03em !important; color: #0b4c49 !important; background: #f2f7f6 !important; padding: 8px 10px !important; margin: 0 0 6px !important; border-bottom: 1px solid #e2e4e4 !important; text-align: left !important; }
    th, td { font-size: 13px !important; padding: 6px 8px !important; border-bottom: 1px solid #e2e4e4 !important; background: transparent !important; vertical-align: top !important; overflow-wrap: anywhere !important; }
    @media (max-width: 768px) {
      body { padding: 10px 12px !important; }
      table, tbody, tr, th, td { display: block !important; width: 100% !important; max-width: 100% !important; text-align: left !important; box-sizing: border-box !important; }
      th { border-bottom: 0 !important; padding-bottom: 2px !important; color: #5f6368 !important; font-size: 12px !important; }
    }
  `;

  function applyModalIframeStyle(iframe) {
    try {
      const doc = iframe.contentDocument;
      if (!doc || !doc.head || doc.getElementById("sigaa-ux-modal-iframe-style")) return;
      const style = doc.createElement("style");
      style.id = "sigaa-ux-modal-iframe-style";
      style.textContent = MODAL_IFRAME_CSS;
      doc.head.appendChild(style);
    } catch (_) {
      // Ignora iframes de origem diferente
    }
  }

  function bindModalIframe(iframe) {
    if (!iframe || iframe.dataset.sigaaUxModalBound) return;
    iframe.dataset.sigaaUxModalBound = "1";
    iframe.addEventListener("load", () => applyModalIframeStyle(iframe));
    applyModalIframeStyle(iframe);
  }

  function bindModalCloseButton(btn) {
    if (!btn || btn.querySelector(".sigaa-ux-modal-close-icon")) return;
    btn.setAttribute("aria-label", "Fechar janela");
    btn.setAttribute("title", "Fechar");
    btn.textContent = "";
    btn.appendChild(makeIcon("close", "sigaa-ux-modal-close-icon"));
  }

  const modalObserver = new MutationObserver(() => {
    document
      .querySelectorAll(".ydlg-bd iframe, .x-dlg-bd iframe, .yui-panel .bd iframe")
      .forEach(bindModalIframe);
    document
      .querySelectorAll(".ydlg .ydlg-close, .x-dlg .x-dlg-close, .yui-panel .container-close")
      .forEach(bindModalCloseButton);
  });
  modalObserver.observe(document.body, { childList: true, subtree: true });
})();
