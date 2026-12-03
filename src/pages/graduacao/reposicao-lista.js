/* SIGAA MAIS — Graduação · Reposição de Avaliação · Exibir Solicitações
   Enriquece cabeçalho, painel de usuário, instruções, legenda SVG, listagem
   de solicitações e retorno ao portal, preservando JSF/MyFaces. */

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
    'form[action*="/graduacao/solicitacao_reposicao_prova/lista.jsf"]'
  );
  const isReposicaoListaPage =
    window.location.pathname.includes(
      "/graduacao/solicitacao_reposicao_prova/lista.jsf"
    ) || Boolean(form);

  if (!isReposicaoListaPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-graduacao-reposicao-lista-active")
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-reposicao-lista-active");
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
    if (legend.parentElement && legend.parentElement.tagName === "CENTER") {
      legend.parentElement.classList.add("sigaa-ux-legend-wrap");
    }

    Array.from(legend.querySelectorAll(":scope > img")).forEach((img) => {
      const src = img.getAttribute("src") || "";
      let iconName = "research";
      let iconClass = "sigaa-ux-legend-icon";

      if (src.includes("delete")) {
        iconName = "close";
        iconClass = "sigaa-ux-legend-icon sigaa-ux-legend-icon-danger";
      }

      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(iconName, iconClass));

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

  // ── 4. Listagem de solicitações ────────────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-reposicao-lista-form");

    form.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
        (th.textContent || "").replace(/\s+/g, " ").trim()
      );
      const evalColIdx = headers.findIndex((h) => /avalia[çc][aã]o/i.test(h));

      table.querySelectorAll("tbody tr").forEach((row) => {
        if (row.closest("table") !== table) return;
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        // Estado vazio ("Nenhum Solicitação Cadastrada.")
        const firstText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
        if (cells.length === 1 && /nenhum[a]?\s+solicita[çc][aã]o/i.test(firstText)) {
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

        const viewLink = row.querySelector('a:has(img[src*="view.gif"])');
        if (evalColIdx >= 0 && cells[evalColIdx] && viewLink) {
          const evalCell = cells[evalColIdx];
          const evalText = (evalCell.textContent || "").replace(/\s+/g, " ").trim();
          if (evalText && !evalCell.querySelector("a, button")) {
            const titleBtn = document.createElement("button");
            titleBtn.type = "button";
            titleBtn.className = "sigaa-ux-title-link";
            titleBtn.textContent = evalText;
            titleBtn.setAttribute("aria-label", `Visualizar solicitação: ${evalText}`);
            titleBtn.addEventListener("click", () => viewLink.click());
            evalCell.textContent = "";
            evalCell.appendChild(titleBtn);
          }
        }

        const actionConfigs = [
          {
            selector: 'a:has(img[src*="view.gif"])',
            icon: "research",
            label: "Visualizar Solicitação",
            danger: false
          },
          {
            selector: 'a:has(img[src*="delete"])',
            icon: "close",
            label: "Cancelar Solicitação",
            danger: true
          }
        ];

        actionConfigs.forEach(({ selector, icon, label, danger }) => {
          row.querySelectorAll(selector).forEach((link) => {
            const actionCell = link.closest("td");
            if (actionCell) actionCell.classList.add("sigaa-ux-cell-actions");
            if (!link.classList.contains("sigaa-ux-view-action")) {
              link.classList.add("sigaa-ux-view-action");
              if (danger) link.classList.add("sigaa-ux-view-action-danger");
              link.setAttribute("title", label);
              link.setAttribute("aria-label", label);
              link.textContent = "";
              link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
            }
          });
        });
      });
    });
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
