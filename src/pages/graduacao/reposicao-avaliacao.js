/* SIGAA MAIS — Graduação · Solicitar Reposição de Avaliação
   Enriquece cabeçalho, painel de usuário, instruções, legenda SVG, listagem de
   turmas e avaliações aninhadas, preservando JSF/MyFaces e jsfcljs. */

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
    'form[action*="/graduacao/solicitacao_reposicao_prova/lista_turmas.jsf"]'
  );
  const isReposicaoPage =
    window.location.pathname.includes(
      "/graduacao/solicitacao_reposicao_prova/lista_turmas.jsf"
    ) || Boolean(form);

  if (!isReposicaoPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-graduacao-reposicao-active")
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-reposicao-active");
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

  // ── 3. Instruções (.descricaoOperacao) e legenda SVG ───────────────────────
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  }

  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.classList.add("sigaa-ux-action-legend");
    legend.setAttribute("aria-label", "Legenda de ações");

    Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
      const src = img.getAttribute("src") || "";
      let iconName = "chevronRight";
      if (src.includes("view")) iconName = "research";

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
  }

  // ── 4. Listagem de turmas e avaliações aninhadas ───────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-reposicao-form");

    const outerTable = form.querySelector(":scope > table.listagem");
    if (outerTable) {
      outerTable.classList.add("sigaa-ux-turmas-table");

      if (!outerTable.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        outerTable.parentNode.insertBefore(wrapper, outerTable);
        wrapper.appendChild(outerTable);
      }

      const outerHeaders = Array.from(
        outerTable.querySelectorAll(":scope > thead > tr > td, :scope > thead > tr > th")
      ).map((cell) => (cell.textContent || "").replace(/\s+/g, " ").trim());

      let evalHeaders = ["Avaliação", "Data", "Hora", "Selecionar"];

      Array.from(outerTable.querySelectorAll(":scope > tbody > tr")).forEach((row) => {
        const nestedTable = row.querySelector(":scope > td > table.listagem");
        if (nestedTable) {
          row.classList.add("sigaa-ux-subtable-row");
          const hasThead = Boolean(nestedTable.querySelector(":scope > thead"));
          const hasBodyRows = Boolean(nestedTable.querySelector(":scope > tbody > tr"));

          if (hasThead && !hasBodyRows) {
            nestedTable.classList.add("sigaa-ux-eval-header-table");
            const parsed = Array.from(nestedTable.querySelectorAll("thead th, thead td")).map((el) =>
              (el.textContent || "").replace(/\s+/g, " ").trim()
            );
            if (parsed.length >= 3) {
              evalHeaders = parsed.map((label, idx) => label || (idx === 3 ? "Selecionar" : ""));
            }
          } else {
            nestedTable.classList.add("sigaa-ux-eval-table");
            nestedTable.querySelectorAll("tbody > tr").forEach((evalRow) => {
              const evalCells = Array.from(evalRow.children).filter((el) => el.tagName === "TD");
              if (evalCells.length === 0) return;

              evalCells.forEach((cell, idx) => {
                if (evalHeaders[idx] && !cell.getAttribute("data-label")) {
                  cell.setAttribute("data-label", evalHeaders[idx]);
                }
              });

              const selectLink = evalRow.querySelector('a:has(img[src*="avancar.gif"]), a[id*="btAvaliacao"]');
              if (selectLink) {
                const actionCell = selectLink.closest("td");
                if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");

                const evalNameCell = evalCells[0];
                const evalName = evalNameCell
                  ? (evalNameCell.textContent || "").replace(/\s+/g, " ").trim()
                  : "";

                if (evalNameCell && evalName && !evalNameCell.querySelector("a, button")) {
                  const titleBtn = document.createElement("button");
                  titleBtn.type = "button";
                  titleBtn.className = "sigaa-ux-title-link";
                  titleBtn.textContent = evalName;
                  titleBtn.setAttribute("aria-label", `Selecionar avaliação: ${evalName}`);
                  titleBtn.addEventListener("click", () => selectLink.click());
                  evalNameCell.textContent = "";
                  evalNameCell.appendChild(titleBtn);
                }

                if (!selectLink.classList.contains("sigaa-ux-select-action")) {
                  selectLink.classList.add("sigaa-ux-select-action");
                  const ariaText = evalName
                    ? `Selecionar avaliação: ${evalName}`
                    : "Selecionar Avaliação";
                  selectLink.setAttribute("title", "Selecionar Avaliação");
                  selectLink.setAttribute("aria-label", ariaText);
                  selectLink.textContent = "";
                  selectLink.appendChild(makeIcon("chevronRight", "sigaa-ux-select-icon"));
                  const textSpan = document.createElement("span");
                  textSpan.className = "sigaa-ux-select-label";
                  textSpan.textContent = "Selecionar";
                  selectLink.appendChild(textSpan);
                }
              }
            });
          }
          return;
        }

        // Linha principal da turma (Disciplina, Turma, Docente(s))
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        if (cells.length === 1) {
          const msgText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
          if (msgText) {
            row.classList.add("sigaa-ux-empty-row");
            cells[0].classList.add("sigaa-ux-empty-cell");
            if (!cells[0].querySelector(".sigaa-ux-empty-state")) {
              const box = document.createElement("div");
              box.className = "sigaa-ux-empty-state";
              box.setAttribute("role", "status");
              box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
              const msg = document.createElement("span");
              msg.textContent = msgText;
              box.appendChild(msg);
              cells[0].textContent = "";
              cells[0].appendChild(box);
            }
          }
          return;
        }

        row.classList.add("sigaa-ux-turma-row");
        cells.forEach((cell, idx) => {
          if (outerHeaders[idx] && !cell.getAttribute("data-label")) {
            cell.setAttribute("data-label", outerHeaders[idx]);
          }
        });
      });
    }
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");
})();
