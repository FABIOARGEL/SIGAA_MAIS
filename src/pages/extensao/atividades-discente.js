/* SIGAA MAIS — Extensão · Minhas Ações como Membro da Equipe
   Enriquece cabeçalho, painel de usuário, legenda e listagem de ações de extensão
   mantendo compatibilidade total com desktop, mobile e scripts legados do SIGAA (JSF/MyFaces). */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isViewPage = Boolean(
    document.querySelector('#conteudo table.visualizacao, form[action*="/extensao/Atividade/view.jsf"]')
  );
  const form = document.querySelector('form[action*="/extensao/DiscenteExtensao/atividades_discente.jsf"]');
  const isAtividadesDiscente =
    !isViewPage &&
    ((window.location.pathname.includes("/extensao/DiscenteExtensao/atividades_discente.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(form));

  if (!isAtividadesDiscente) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-atividades-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-atividades-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Navegação acadêmica (#menu-dropdown — padrão do projeto) ────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  // ── 4. Legenda (.infoAltRem) ───────────────────────────────────────────────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    const imgs = Array.from(legend.querySelectorAll("img"));
    imgs.forEach((img) => {
      const src = img.getAttribute("src") || "";
      let iconName = "research";
      if (src.includes("view.gif")) iconName = "research";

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

  // ── 5. Tabela de Ações de Extensão (table.listagem) ────────────────────────
  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    table.querySelectorAll("tbody tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 0) return;

      // Linha de estado vazio (colspan)
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        row.classList.add("sigaa-ux-empty-row");
        const emptyCell = cells[0];
        emptyCell.classList.add("sigaa-ux-empty-cell");
        if (!emptyCell.querySelector(".sigaa-ux-empty-state")) {
          const text = (emptyCell.textContent || "").replace(/\s+/g, " ").trim();
          const box = document.createElement("div");
          box.className = "sigaa-ux-empty-state";
          box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
          const msg = document.createElement("span");
          msg.textContent = text;
          box.appendChild(msg);
          emptyCell.textContent = "";
          emptyCell.appendChild(box);
        }
        return;
      }

      cells.forEach((cell, idx) => {
        if (headers[idx]) {
          cell.setAttribute("data-label", headers[idx]);
        }
      });

      if (cells[0]) cells[0].classList.add("sigaa-ux-col-code");
      if (cells[1]) cells[1].classList.add("sigaa-ux-col-title");
      if (cells[2]) {
        cells[2].classList.add("sigaa-ux-col-date");
        // Remove espaços não-quebráveis (&nbsp;) legados antes da data
        Array.from(cells[2].childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            node.textContent = node.textContent.replace(/[\u00a0\s]+/g, " ").trim();
          }
        });
      }

      const viewImg = row.querySelector('a img[src*="view.gif"]');
      const viewLink = viewImg ? viewImg.closest("a") : null;
      if (viewLink) {
        const actionLabel = viewLink.getAttribute("title") || "Visualizar Ação";
        const actionCell = viewLink.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action");
          actionCell.setAttribute("data-label", actionLabel);
        }
        if (!viewLink.classList.contains("sigaa-ux-view-action")) {
          viewLink.classList.add("sigaa-ux-view-action");
          viewLink.setAttribute("title", actionLabel);
          viewLink.setAttribute("aria-label", actionLabel);
          viewLink.textContent = "";
          viewLink.appendChild(makeIcon("research", "sigaa-ux-view-icon"));
        }

        const titleCell = cells[1];
        if (titleCell && !titleCell.querySelector("a")) {
          const titleText = (titleCell.textContent || "").replace(/\s+/g, " ").trim();
          if (titleText) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = titleText;
            titleLink.setAttribute("title", actionLabel);
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              viewLink.click();
            });
            titleCell.textContent = "";
            titleCell.appendChild(titleLink);
          }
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

  addClass(safeQuery("#rodape"), "sigaa-ux-extensao-footer");
})();
