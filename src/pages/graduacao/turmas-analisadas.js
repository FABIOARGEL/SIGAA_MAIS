/* SIGAA MAIS — Graduação · Matrícula de Discente · Matrículas Submetidas
   Enriquece cabeçalho, painel de usuário, instruções, dados do discente,
   listagem de solicitações analisadas com badges semânticos e orientação geral,
   preservando PainelTurma, PainelComponente e JSF/MyFaces. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const forms = Array.from(
    document.querySelectorAll('form[action*="/graduacao/matricula/turmas_analisadas.jsf"]')
  );
  const isTurmasAnalisadasPage =
    (window.location.pathname.includes("/graduacao/matricula/turmas_analisadas.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    forms.length > 0;

  if (!isTurmasAnalisadasPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-graduacao-turmas-analisadas-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-graduacao-turmas-analisadas-active"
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

  // ── 3. Instruções (.descricaoOperacao) e container .box-geral ──────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  const boxGeral = safeQuery("#conteudo .box-geral");
  if (boxGeral) {
    boxGeral.classList.add("sigaa-ux-box-geral");

    // Botão "Ver histórico" nos dados do discente
    boxGeral.querySelectorAll("dl.dl-horizontal a.btn").forEach((histLink) => {
      histLink.classList.add("sigaa-ux-history-btn");
      if (!histLink.querySelector(".sigaa-ux-history-icon")) {
        histLink.prepend(makeIcon("fileText", "sigaa-ux-history-icon"));
      }
    });

    // Tabela de solicitações de matrícula analisadas
    boxGeral.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const rawHeaders = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );
      const headers = rawHeaders.map((h, idx) => {
        if (h) return h;
        if (idx === 0) return "Turma";
        if (idx === rawHeaders.length - 1) return "Resultado";
        return "";
      });

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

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

        const resultCell = cells[cells.length - 1];
        if (resultCell) {
          const resultText = (resultCell.textContent || "").replace(/\s+/g, " ").trim();
          if (resultText && !resultCell.querySelector(".sigaa-ux-result-badge")) {
            const badge = document.createElement("span");
            badge.className = "sigaa-ux-result-badge";
            if (/\bINDEFERID[AO]\b/i.test(resultText)) {
              badge.classList.add("sigaa-ux-result-danger");
            } else if (/\bDEFERID[AO]\b|\bMATRICULAD[AO]\b/i.test(resultText)) {
              badge.classList.add("sigaa-ux-result-success");
            } else {
              badge.classList.add("sigaa-ux-result-neutral");
            }
            badge.textContent = resultText;
            resultCell.textContent = "";
            resultCell.appendChild(badge);
          }
        }
      });
    });

    // Orientação geral de matrícula vazia
    boxGeral.querySelectorAll(".box-secao > p").forEach((p) => {
      if (!(p.textContent || "").trim() && !p.children.length) {
        p.classList.add("sigaa-ux-empty-orientacao");
        p.textContent = "Nenhuma orientação geral registrada.";
      }
    });
  }

  // ── 4. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");

  // ── 5. Estilização do conteúdo interno (iframe) do modal PainelTurma/Componente ──
  const MODAL_IFRAME_CSS = `
    body, body * { font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif !important; }
    body { margin: 0 !important; padding: 14px 16px !important; background: #ffffff !important; color: #1c1c1c !important; font-size: 13px !important; line-height: 1.45 !important; box-sizing: border-box !important; }
    table { width: 100% !important; max-width: 100% !important; border-collapse: collapse !important; margin-bottom: 10px !important; }
    caption, h3, h4 { font-size: 12px !important; font-weight: 700 !important; text-transform: uppercase !important; letter-spacing: 0.03em !important; color: #0b4c49 !important; background: #f2f7f6 !important; padding: 8px 10px !important; margin: 0 0 6px !important; border-bottom: 1px solid #e2e4e4 !important; text-align: left !important; }
    th, td { font-size: 13px !important; padding: 6px 8px !important; border-bottom: 1px solid #e2e4e4 !important; vertical-align: top !important; overflow-wrap: anywhere !important; }
    @media (max-width: 640px) {
      body { padding: 10px 12px !important; }
      table, tbody, tr, th, td { display: block !important; width: 100% !important; text-align: left !important; box-sizing: border-box !important; }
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
