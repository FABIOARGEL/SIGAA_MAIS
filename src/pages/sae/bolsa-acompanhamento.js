/* SIGAA MAIS — SAE · Acompanhar Bolsa Auxílio
   Enriquece cabeçalho, painel de usuário, instruções, períodos de divulgação,
   legenda SVG, listagem de solicitações com badges de situação e retorno ao
   portal, preservando JSF/MyFaces e PainelParecerServicoSocial. */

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
    'form[action*="/sae/BolsaAuxilio/acompanhamento.jsf"]'
  );
  const isBolsaAcompanhamento =
    (window.location.pathname.includes("/sae/BolsaAuxilio/acompanhamento.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isBolsaAcompanhamento) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sae-bolsa-acompanhamento-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sae-bolsa-acompanhamento-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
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
    if (upper.includes("INDEFERID") || upper.includes("CANCELAD") || upper.includes("DESLIGAD")) {
      return "is-error";
    }
    if (upper.includes("CONTEMPLAD") || upper.includes("DEFERID") || upper.includes("ATIV")) {
      return "is-success";
    }
    if (upper.includes("PENDENTE") || upper.includes("ANÁLISE") || upper.includes("ANALISE") || upper.includes("RECURSO")) {
      return "is-warning";
    }
    return "is-neutral";
  };

  // ── 4. Conteúdo principal ──────────────────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-sae-acompanhamento-form");

    // Aviso de instruções (.descricaoOperacao)
    const notice = form.querySelector(".descricaoOperacao");
    if (notice && !notice.querySelector(".sigaa-ux-notice-body")) {
      notice.classList.add("sigaa-ux-operation-notice");
      const body = document.createElement("div");
      body.className = "sigaa-ux-notice-body";
      while (notice.firstChild) {
        body.appendChild(notice.firstChild);
      }
      const iconWrap = document.createElement("div");
      iconWrap.className = "sigaa-ux-notice-icon";
      iconWrap.appendChild(makeIcon("info"));
      notice.append(iconWrap, body);
    }

    // Tabela de períodos de divulgação do resultado (table.listagem)
    form.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const scrollWrap = document.createElement("div");
        scrollWrap.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(scrollWrap, table);
        scrollWrap.appendChild(table);
      }
      table.classList.add("sigaa-ux-periods-table");

      const headerLabels = Array.from(
        table.querySelectorAll("thead tr:first-child > td, thead tr:first-child > th")
      ).map(cleanText);

      table.querySelectorAll("tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
        cells.forEach((cell, idx) => {
          if (headerLabels[idx] && !cell.hasAttribute("data-label")) {
            cell.setAttribute("data-label", headerLabels[idx]);
          }
        });
      });
    });

    // Legenda de ações (.infoAltRem)
    const legend = form.querySelector(".infoAltRem");
    if (legend && !legend.classList.contains("sigaa-ux-legend-bar")) {
      legend.classList.add("sigaa-ux-legend-bar");
      legend.setAttribute("aria-label", "Legenda de ações");

      const imgs = Array.from(legend.querySelectorAll("img"));
      const items = [];
      imgs.forEach((img) => {
        const src = (img.getAttribute("src") || "").toLowerCase();
        let iconName = "research";
        if (src.includes("seta")) iconName = "fileText";
        else if (src.includes("contrato")) iconName = "clipboard";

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

    // Tabela de solicitações encontradas (table.formulario)
    form.querySelectorAll("table.formulario").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const scrollWrap = document.createElement("div");
        scrollWrap.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(scrollWrap, table);
        scrollWrap.appendChild(table);
      }
      table.classList.add("sigaa-ux-requests-table");

      const headerLabels = Array.from(
        table.querySelectorAll("thead tr:first-child > th, thead tr:first-child > td")
      ).map(cleanText);

      table.querySelectorAll("tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        // Situação (coluna 4 -> índice 3)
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

        // Links de ação (parecer, documentação, recurso)
        let actionGroupCell = null;
        const actionLinks = Array.from(row.querySelectorAll("a:has(img), button:has(img)"));
        actionLinks.forEach((link) => {
          const td = link.closest("td");
          if (td) {
            td.classList.add("sigaa-ux-cell-action");
            if (!actionGroupCell) actionGroupCell = td;
          }
          if (!link.classList.contains("sigaa-ux-view-action")) {
            const img = link.querySelector("img");
            const src = (img?.getAttribute("src") || "").toLowerCase();
            let iconName = "research";
            let fallbackLabel = "Visualizar parecer do serviço social";
            if (src.includes("seta")) {
              iconName = "fileText";
              fallbackLabel = "Enviar documentação";
            } else if (src.includes("contrato")) {
              iconName = "clipboard";
              fallbackLabel = "Solicitar recurso";
            }
            const label = link.getAttribute("title") || img?.getAttribute("title") || fallbackLabel;
            link.classList.add("sigaa-ux-view-action");
            link.setAttribute("title", label);
            link.setAttribute("aria-label", label);
            if (img) {
              img.replaceWith(makeIcon(iconName, "sigaa-ux-view-icon"));
            }
          }
        });

        cells.forEach((cell, idx) => {
          if (idx >= 4) {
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
