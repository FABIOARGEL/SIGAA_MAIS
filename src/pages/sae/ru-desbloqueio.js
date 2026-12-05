/* SIGAA MAIS — SAE · Solicitações de Desbloqueio de Acesso ao RU
   Enriquece cabeçalho, painel de usuário, legenda SVG, listagem de solicitações
   (ou estado vazio) e retorno ao portal, preservando JSF e exibirOpcoes(). */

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
    'form[action*="/sae/desbloqueioAcessoRU/acompanhar_solicitacao.jsf"]'
  );
  const isRuDesbloqueio =
    (window.location.pathname.includes("/sae/desbloqueioAcessoRU/acompanhar_solicitacao.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isRuDesbloqueio) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-ru-desbloqueio-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-ru-desbloqueio-active");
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

  const cleanText = (el) =>
    (el?.textContent || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();

  const resolveStatusClass = (text) => {
    const upper = text.toUpperCase();
    if (upper.includes("INDEFERID") || upper.includes("NEGAD") || upper.includes("CANCELAD")) {
      return "is-error";
    }
    if (upper.includes("DEFERID") || upper.includes("APROVAD") || upper.includes("DESBLOQUEAD")) {
      return "is-success";
    }
    if (upper.includes("PENDENTE") || upper.includes("ANÁLISE") || upper.includes("ANALISE") || upper.includes("AGUARD")) {
      return "is-warning";
    }
    return "is-neutral";
  };

  // ── 4. Legenda e Tabela de Solicitações ────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-ru-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend && !legend.classList.contains("sigaa-ux-legend-bar")) {
      legend.classList.add("sigaa-ux-legend-bar");
      legend.setAttribute("aria-label", "Legenda de ações");

      const imgs = Array.from(legend.querySelectorAll("img"));
      const items = [];
      imgs.forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        const iconName = src.includes("download") ? "file" : "fileText";

        let text = "";
        let next = img.nextSibling;
        while (next && next.nodeType === Node.TEXT_NODE) {
          text += next.textContent || "";
          const toRemove = next;
          next = next.nextSibling;
          toRemove.remove();
        }
        text = text.replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();
        img.remove();

        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        item.appendChild(makeIcon(iconName, "sigaa-ux-legend-icon"));
        if (text) {
          const span = document.createElement("span");
          span.textContent = text;
          item.appendChild(span);
        }
        items.push(item);
      });
      legend.textContent = "";
      items.forEach((item) => legend.appendChild(item));
    }

    form.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const scrollWrap = document.createElement("div");
        scrollWrap.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(scrollWrap, table);
        scrollWrap.appendChild(table);
      }
      table.classList.add("sigaa-ux-ru-table");

      const headerCells = Array.from(
        table.querySelectorAll("thead tr:first-child > th, thead tr:first-child > td")
      );
      const headerLabels = headerCells.map(cleanText);
      const totalHeaderCols = headerCells.reduce((sum, cell) => {
        const span = parseInt(cell.getAttribute("colspan") || "1", 10);
        return sum + (Number.isFinite(span) && span > 0 ? span : 1);
      }, 0);

      table.querySelectorAll("tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        // Estado vazio (ex.: <td colspan="5">Não foi encontrado nenhuma solicitação...</td>)
        if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
          row.classList.add("sigaa-ux-empty-row");
          const cell = cells[0];
          if (totalHeaderCols > 1) {
            cell.setAttribute("colspan", String(totalHeaderCols));
          }
          const msg = cleanText(cell);
          if (msg && !cell.querySelector(".sigaa-ux-empty-state")) {
            const box = document.createElement("div");
            box.className = "sigaa-ux-empty-state";
            const iconWrap = document.createElement("span");
            iconWrap.className = "sigaa-ux-empty-icon";
            iconWrap.setAttribute("aria-hidden", "true");
            iconWrap.appendChild(makeIcon("utensils"));
            const textEl = document.createElement("span");
            textEl.className = "sigaa-ux-empty-text";
            textEl.textContent = msg;
            box.append(iconWrap, textEl);
            cell.textContent = "";
            cell.removeAttribute("style");
            cell.appendChild(box);
          }
          return;
        }

        // Status da Solicitação (coluna 4 -> índice 3)
        const statusCell = cells[3];
        if (statusCell && !statusCell.querySelector(".sigaa-ux-status-badge")) {
          const statusText = cleanText(statusCell);
          if (statusText) {
            const badge = document.createElement("span");
            badge.className = `sigaa-ux-status-badge ${resolveStatusClass(statusText)}`;
            badge.textContent = statusText;
            statusCell.textContent = "";
            statusCell.appendChild(badge);
          }
        }

        // Links de ação (justificativa / download)
        row.querySelectorAll("a:has(img), button:has(img)").forEach((link) => {
          const td = link.closest("td");
          if (td) td.classList.add("sigaa-ux-cell-action");
          if (!link.classList.contains("sigaa-ux-view-action")) {
            const img = link.querySelector("img");
            const src = (img?.getAttribute("src") || "").toLowerCase();
            const isDownload = src.includes("download");
            const iconName = isDownload ? "file" : "fileText";
            const label =
              link.getAttribute("title") ||
              img?.getAttribute("title") ||
              (isDownload ? "Baixar Arquivo" : "Visualizar Justificativa");

            link.classList.add("sigaa-ux-view-action");
            link.setAttribute("title", label);
            link.setAttribute("aria-label", label);
            if (img) img.replaceWith(makeIcon(iconName, "sigaa-ux-view-icon"));
          }
        });

        cells.forEach((cell, idx) => {
          if (idx >= 5) {
            cell.classList.add("sigaa-ux-cell-action");
            if (!cleanText(cell) && !cell.querySelector("a, button, svg")) {
              cell.classList.add("is-empty");
            }
            return;
          }
          if (headerLabels[idx] && !cell.hasAttribute("data-label")) {
            cell.setAttribute("data-label", headerLabels[idx]);
          }
        });
      });
    });
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ──────────────────────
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
