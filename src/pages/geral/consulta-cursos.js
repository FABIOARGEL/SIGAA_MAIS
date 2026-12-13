/* SIGAA MAIS — Geral · Consulta Geral de Cursos (/sigaa/geral/curso/busca_geral.jsf)
   Enriquece cabeçalho, painel de usuário, formulário de busca, tabela de resultados
   e links de retorno preservando JSF, JSCookMenu e scripts legados. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form =
    document.querySelector('form#busca[action*="/geral/curso/busca_geral.jsf"]') ||
    document.querySelector('form[action*="/geral/curso/busca_geral.jsf"]:not(#form_menu_discente)');
  const isConsultaCursos =
    Boolean(form) ||
    (window.location.pathname.includes("/geral/curso/busca_geral.jsf") &&
      !document.querySelector('#conteudo form:not(#form_menu_discente)'));

  if (!isConsultaCursos) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-geral-cursos-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-geral-cursos-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Menu acadêmico, Breadcrumb e Formulário de Busca ───────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown && window.SigaaUX?.MenuObserver?.initObserver) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    window.SigaaUX.MenuObserver.initObserver(menuDropdown);
  }

  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) {
    breadcrumb.classList.add("sigaa-ux-breadcrumb");
  }

  if (form) {
    form.classList.add("sigaa-ux-search-form");

    const nivelSelect = form.querySelector('select[id="busca:niveis"]');
    if (nivelSelect) {
      const nivelRow = nivelSelect.closest("tr");
      const nivelLabel = nivelRow ? nivelRow.querySelector("label") : null;
      if (nivelLabel && !nivelLabel.getAttribute("for")) {
        nivelLabel.setAttribute("for", nivelSelect.id);
      }
      if (!nivelSelect.getAttribute("aria-label")) {
        nivelSelect.setAttribute("aria-label", "Nível do curso");
      }
    }

    const nameInput = form.querySelector('input[id="busca:param1"]');
    if (nameInput) {
      if (!nameInput.getAttribute("aria-label")) {
        nameInput.setAttribute("aria-label", "Nome do curso");
      }
      if (!nameInput.getAttribute("placeholder")) {
        nameInput.setAttribute("placeholder", "Digite o nome do curso...");
      }
    }

    form.querySelectorAll("table.formulario tbody tr").forEach((tr) => {
      const hasRadio = Boolean(tr.querySelector('input[type="radio"]'));
      tr.classList.add(hasRadio ? "sigaa-ux-filter-row" : "sigaa-ux-select-row");
    });

    form.querySelectorAll('tfoot input[type="submit"]').forEach((btn) => {
      btn.classList.add("sigaa-ux-btn");
      if (/buscar/i.test(btn.value) || btn.classList.contains("btn-primary")) {
        btn.classList.add("sigaa-ux-btn--primary");
      } else {
        btn.classList.add("sigaa-ux-btn--secondary");
      }
    });
  }

  // ── 4. Tabela de resultados (quando exibida após busca) ────────────────────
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

    table.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        cells[0].classList.add("sigaa-ux-empty-cell");
        return;
      }
      cells.forEach((cell, idx) => {
        cell.querySelectorAll("br").forEach((br) => br.remove());
        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
        if (!headers[idx] && !cell.textContent.trim() && !cell.querySelector("a, button, img, svg")) {
          cell.classList.add("sigaa-ux-empty-action-cell");
        } else if (headers[idx] && !cell.textContent.trim() && !cell.querySelector("a, button, img, svg")) {
          cell.textContent = "—";
        }
        cell.querySelectorAll("a img, input[type='image']").forEach((img) => {
          const parent = img.parentElement;
          if (!parent || parent.tagName !== "A") return;
          const titleText = img.getAttribute("title") || img.getAttribute("alt") || "Visualizar";
          parent.classList.add("sigaa-ux-action-icon-link");
          parent.setAttribute("aria-label", titleText);
          parent.setAttribute("title", titleText);
          img.replaceWith(makeIcon("find", "sigaa-ux-action-svg"));
        });
      });
    });
  });

  // ── 5. Retorno ao Portal do Discente e rodapé ──────────────────────────────
  document.querySelectorAll('a[href*="verPortalDiscente.do"]').forEach((link) => {
    if (link.closest("#cabecalho") || link.closest("#conteudo")) return;
    const bar = link.parentElement;
    if (bar) bar.classList.add("sigaa-ux-back-bar");
    link.classList.add("sigaa-ux-back-link");
    if (!link.querySelector(".sigaa-ux-back-icon")) {
      link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  });

  addClass(safeQuery("#rodape"), "sigaa-ux-footer");
})();
