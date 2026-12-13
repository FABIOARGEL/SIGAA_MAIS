/* SIGAA MAIS — Projetos · Projetos que Participo
   Enriquece cabeçalho, painel do usuário, legenda .infoAltRem (SVGs), listagem
   de projetos, estado vazio, ações com SVGs, barra de retorno e rodapé,
   preservando JSF e scripts legados. */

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
    '#conteudo form[action*="/projetos/MembroProjeto/projetos_que_participo.jsf"]'
  );
  const isProjetosParticipo =
    (window.location.pathname.includes("/projetos/MembroProjeto/projetos_que_participo.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isProjetosParticipo) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-projetos-participo-active")
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-projetos-participo-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Legenda (.infoAltRem) com ícones SVG ────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-projetos-participo-form");

    const legend = form.querySelector(".infoAltRem");
    if (legend) {
      legend.classList.add("sigaa-ux-legend-bar");
      const items = [];
      legend.querySelectorAll("img").forEach((img) => {
        const src = img.getAttribute("src") || "";
        const iconKey = src.includes("pesquisa/view") ? "fileText" : "research";
        let labelText = "";
        let next = img.nextSibling;
        while (next && next.nodeType === Node.TEXT_NODE) {
          labelText += next.textContent;
          const toRemove = next;
          next = next.nextSibling;
          toRemove.remove();
        }
        labelText = labelText.replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();
        if (labelText) {
          const item = document.createElement("span");
          item.className = "sigaa-ux-legend-item";
          item.append(makeIcon(iconKey, "sigaa-ux-legend-icon"), document.createTextNode(labelText));
          items.push(item);
        }
        img.remove();
      });
      if (items.length) {
        legend.textContent = "";
        items.forEach((it) => legend.appendChild(it));
      }
    }

    // ── 4. Tabela de listagem e estado vazio ─────────────────────────────────
    const table = form.querySelector("table.listagem");
    if (table) {
      table.classList.add("sigaa-ux-projetos-table");

      const colLabels = [
        "Projeto",
        "Categoria",
        "Função",
        "CH",
        "Início",
        "Fim",
        "Situação"
      ];

      table.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        const isEmpty =
          cells.length === 1 &&
          (cells[0].hasAttribute("colspan") || cells[0].querySelector("font"));

        if (isEmpty) {
          row.classList.add("sigaa-ux-empty-row");
          const cell = cells[0];
          cell.setAttribute("colspan", "9");
          cell.classList.add("sigaa-ux-empty-cell");
          const msgText = cell.textContent.replace(/\s+/g, " ").trim();
          cell.textContent = "";
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          box.setAttribute("role", "status");
          box.append(
            makeIcon("folder", "sigaa-ux-empty-icon"),
            Object.assign(document.createElement("span"), { textContent: msgText })
          );
          cell.appendChild(box);
          return;
        }

        row.classList.add("sigaa-ux-project-row");
        let viewLink = null;

        cells.forEach((cell, idx) => {
          if (idx < colLabels.length) {
            cell.setAttribute("data-label", colLabels[idx]);
            if (idx === 0) cell.classList.add("sigaa-ux-cell-title");
            if (idx === 6) cell.classList.add("sigaa-ux-cell-status");
          } else {
            cell.classList.add("sigaa-ux-cell-actions");
            cell.querySelectorAll("a, input[type='image']").forEach((actionEl) => {
              const img = actionEl.tagName === "IMG" ? actionEl : actionEl.querySelector("img");
              const src = (img ? img.getAttribute("src") : actionEl.getAttribute("src")) || "";
              const titleAttr =
                actionEl.getAttribute("title") ||
                (img ? img.getAttribute("title") || img.getAttribute("alt") : "") ||
                (src.includes("pesquisa/view") ? "Emitir Declaração" : "Visualizar Projeto");

              if (!src.includes("pesquisa/view") && actionEl.tagName === "A") {
                viewLink = actionEl;
              }

              if (actionEl.tagName === "A") {
                actionEl.classList.add("sigaa-ux-view-action");
                actionEl.setAttribute("aria-label", titleAttr);
                actionEl.setAttribute("title", titleAttr);
                if (img) {
                  const iconKey = src.includes("pesquisa/view") ? "fileText" : "research";
                  img.replaceWith(makeIcon(iconKey, "sigaa-ux-action-icon"));
                }
              }
            });
          }
        });

        // Torna o título do projeto clicável no mobile/desktop delegando para Visualizar Projeto
        const titleCell = cells[0];
        if (titleCell && viewLink && !titleCell.querySelector("a")) {
          const titleText = titleCell.textContent.replace(/\s+/g, " ").trim();
          if (titleText) {
            const titleBtn = document.createElement("a");
            titleBtn.href = "#";
            titleBtn.className = "sigaa-ux-title-link";
            titleBtn.textContent = titleText;
            titleBtn.addEventListener("click", (e) => {
              e.preventDefault();
              viewLink.click();
            });
            titleCell.textContent = "";
            titleCell.appendChild(titleBtn);
          }
        }
      });
    }
  }

  // ── 5. Barra de retorno e rodapé ───────────────────────────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-projetos-footer");
})();
