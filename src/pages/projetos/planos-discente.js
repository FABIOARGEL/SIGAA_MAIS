/* SIGAA MAIS — Ações Associadas · Meus Planos de Trabalho
   Enriquece cabeçalho, painel de usuário, legenda e listagem de planos de trabalho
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
    document.querySelector('form[action*="/projetos/ProjetoBase/tipos_projeto/view_acoes_associadas.jsf"]')
  );
  const form = document.querySelector('form[action*="/projetos/PlanoTrabalho/planos_discente.jsf"]');
  const isPlanosDiscente =
    !isViewPage &&
    ((window.location.pathname.includes("/projetos/PlanoTrabalho/planos_discente.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
      Boolean(form));

  if (!isPlanosDiscente) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-projetos-planos-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-projetos-planos-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Navegação acadêmica (#menu-dropdown — padrão do projeto) ────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  const headerContainer = safeQuery("#cabecalho");
  if (menuDropdown && headerContainer && menuDropdown.parentElement !== headerContainer) {
    headerContainer.appendChild(menuDropdown);
  }
  if (menuDropdown && window.SigaaUX && window.SigaaUX.MenuControls) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");
    SigaaUX.MenuControls.prepareMenu(document);
    if (SigaaUX.MenuKeyboard) SigaaUX.MenuKeyboard.initKeyboard();
    if (SigaaUX.MenuObserver) SigaaUX.MenuObserver.initObserver(menuDropdown);
    if (SigaaUX.MenuSearch && typeof SigaaUX.MenuSearch.initDesktopSearch === "function") {
      SigaaUX.MenuSearch.initDesktopSearch(menuDropdown);
    }
  }

  // ── 4. Legenda (.infoAltRem) ───────────────────────────────────────────────
  const legend = safeQuery("#conteudo .infoAltRem");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    const imgs = Array.from(legend.querySelectorAll("img"));
    imgs.forEach((img) => {
      const src = img.getAttribute("src") || "";
      let iconName = "research";
      if (src.includes("businessman_view")) iconName = "user";
      else if (src.includes("report")) iconName = "fileText";
      else if (src.includes("view.gif")) iconName = "research";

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

  // ── 5. Tabela de Planos de Trabalho (table.listagem) ──────────────────────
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

      if (cells[0]) cells[0].classList.add("sigaa-ux-col-title");
      if (cells[4]) cells[4].classList.add("sigaa-ux-col-status");

      const viewLink = row.querySelector('a:has(img[src*="view.gif"])');
      if (
        cells[0] &&
        viewLink &&
        !cells[0].querySelector("a, .sigaa-ux-title-link")
      ) {
        const titleText = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
        if (titleText) {
          const titleLink = document.createElement("a");
          titleLink.href = "#";
          titleLink.className = "sigaa-ux-title-link";
          titleLink.textContent = titleText;
          titleLink.setAttribute("aria-label", `Visualizar ação: ${titleText}`);
          titleLink.addEventListener("click", (event) => {
            event.preventDefault();
            viewLink.click();
          });
          cells[0].textContent = "";
          cells[0].appendChild(titleLink);
        }
      }

      const actionConfigs = [
        { selector: 'a:has(img[src*="view.gif"])', icon: "research", label: "Visualizar Ação" },
        { selector: 'a:has(img[src*="businessman_view"])', icon: "user", label: "Visualizar Discente" },
        { selector: 'a:has(img[src*="report"])', icon: "fileText", label: "Visualizar Plano" }
      ];

      actionConfigs.forEach(({ selector, icon, label }) => {
        const link = row.querySelector(selector);
        if (!link) return;
        const actionCell = link.closest("td");
        if (actionCell) {
          actionCell.classList.add("sigaa-ux-col-action");
          actionCell.setAttribute("data-label", label);
        }
        if (!link.classList.contains("sigaa-ux-view-action")) {
          link.classList.add("sigaa-ux-view-action");
          link.setAttribute("title", label);
          link.setAttribute("aria-label", label);
          link.textContent = "";
          link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
        }
      });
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

  addClass(safeQuery("#rodape"), "sigaa-ux-projetos-footer");
})();
