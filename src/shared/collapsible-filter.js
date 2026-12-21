/* SIGAA MAIS — Helper compartilhado de filtro recolhível
   Encapsula automaticamente formulários de busca (table.formulario) quando
   há tabela de resultados visível na página, mantendo handlers JSF intactos. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.CollapsibleFilter = (() => {
  "use strict";

  let counter = 0;

  function makeIcon(key, className) {
    const icons = window.SigaaUX && window.SigaaUX.Icons;
    if (icons && typeof icons.makeIcon === "function") {
      return icons.makeIcon(key, className);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  function isSearchSubmitButton(btn) {
    if (!btn) return false;
    const text = `${btn.value || ""} ${btn.textContent || ""} ${btn.id || ""}`;
    return /buscar|pesquisar|consultar|filtrar/i.test(text);
  }

  function hasResultsTable(container, excludeTable) {
    if (!container) return false;
    const candidates = Array.from(
      container.querySelectorAll("table.listagem, table#lista-turmas, table.subListagem")
    );
    return candidates.some((tbl) => {
      if (!tbl || tbl === excludeTable || excludeTable.contains(tbl)) return false;
      if (tbl.closest("table.formulario")) return false;
      const rows = tbl.querySelectorAll("tbody > tr");
      return rows.length > 0;
    });
  }

  function attach(options) {
    const {
      form,
      searchTable,
      idPrefix = "sigaa-ux-filters",
      label = "Filtros de pesquisa",
      startCollapsed = true
    } = options || {};

    if (!searchTable || !searchTable.parentNode) return null;
    if (searchTable.closest(".sigaa-ux-filter-collapse")) return null;
    if (
      form &&
      (form.querySelector(".sigaa-ux-filter-toggle, .sigaa-ux-filters-toggle") ||
        form.classList.contains("sigaa-ux-filters-collapsed"))
    ) {
      return null;
    }
    if (searchTable.previousElementSibling?.classList?.contains("sigaa-ux-filter-toggle")) {
      return null;
    }

    counter += 1;
    const filterWrap = document.createElement("div");
    filterWrap.id = `${idPrefix}-${counter}`;
    filterWrap.className = "sigaa-ux-filter-collapse";
    filterWrap.hidden = Boolean(startCollapsed);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "sigaa-ux-filter-toggle";
    toggleBtn.setAttribute("aria-expanded", String(!startCollapsed));
    toggleBtn.setAttribute("aria-controls", filterWrap.id);

    const left = document.createElement("span");
    left.className = "sigaa-ux-filter-toggle-left";
    left.append(
      makeIcon("research", "sigaa-ux-filter-toggle-icon"),
      document.createTextNode(label)
    );

    const right = document.createElement("span");
    right.className = "sigaa-ux-filter-toggle-right";
    const hint = document.createElement("span");
    hint.className = "sigaa-ux-filter-toggle-hint";
    hint.textContent = startCollapsed ? "Mostrar filtros" : "Ocultar filtros";
    right.append(hint, makeIcon("chevronDown", "sigaa-ux-filter-toggle-chevron"));

    toggleBtn.append(left, right);

    searchTable.parentNode.insertBefore(toggleBtn, searchTable);
    searchTable.parentNode.insertBefore(filterWrap, searchTable);
    filterWrap.appendChild(searchTable);

    toggleBtn.addEventListener("click", () => {
      const willOpen = filterWrap.hidden;
      filterWrap.hidden = !willOpen;
      toggleBtn.setAttribute("aria-expanded", String(willOpen));
      hint.textContent = willOpen ? "Ocultar filtros" : "Mostrar filtros";
    });

    return { toggleBtn, filterWrap };
  }

  function autoAttach() {
    if (!document.body || !document.body.classList.contains("sigaa-ux-active")) return;
    if (
      document.querySelector("#portal-docente") ||
      document.querySelector("#baseLayout #formAva") ||
      document.querySelector("#relatorio-container, #relatorio-paisagem-container")
    ) {
      return;
    }

    const content = document.querySelector("#conteudo, #corpo");
    if (!content) return;

    const searchTables = Array.from(content.querySelectorAll("table.formulario"));
    searchTables.forEach((searchTable) => {
      if (searchTable.classList.contains("visualizacao")) return;
      if (searchTable.closest(".sigaa-ux-filter-collapse")) return;

      const form = searchTable.closest("form:not(#form_menu_discente)");
      if (!form) return;
      if (
        form.querySelector(".sigaa-ux-filter-toggle, .sigaa-ux-filters-toggle") ||
        form.classList.contains("sigaa-ux-filters-collapsed")
      ) {
        return;
      }

      const submits = Array.from(
        searchTable.querySelectorAll('tfoot input[type="submit"], input[type="submit"], button[type="submit"]')
      );
      if (!submits.some(isSearchSubmitButton)) return;

      const scope = hasResultsTable(form, searchTable)
        ? form
        : hasResultsTable(content, searchTable)
          ? content
          : null;
      if (!scope) return;

      attach({ form, searchTable });
    });
  }

  setTimeout(autoAttach, 0);

  return {
    attach,
    autoAttach
  };
})();
