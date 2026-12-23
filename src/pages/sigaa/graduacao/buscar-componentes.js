/* SIGAA MAIS — Graduação · Buscar Componentes Curriculares
   (/sigaa/graduacao/componente/lista.jsf)
   Enriquece cabeçalho, painel de usuário, formulário de busca, legenda de ações
   e tabela de componentes preservando JSF, jsfcljs e Prototype. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const isResumoView =
    (window.location.pathname.includes("/graduacao/componente_graduacao/view.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(document.querySelector('form[action*="/graduacao/componente_graduacao/view.jsf"]')) ||
    Boolean(document.querySelector("#conteudo table.visualizacao"));

  if (isResumoView) return;

  const form =
    document.querySelector('form#formBusca[action*="/graduacao/componente/lista.jsf"]') ||
    document.querySelector('form[action*="/graduacao/componente/lista.jsf"]:not(#form_menu_discente)');
  const isTargetPage =
    (window.location.pathname.includes("/graduacao/componente/lista.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-graduacao-componentes-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-graduacao-componentes-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Menu acadêmico (se presente), Breadcrumb e Formulário de Busca ──────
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

    const table = form.querySelector("table.formulario");
    if (table) table.removeAttribute("width");

    form.querySelectorAll("table.formulario tbody > tr").forEach((tr) => {
      const checkbox = tr.querySelector('td:first-child input[type="checkbox"]');
      const label = tr.querySelector("th label, td:nth-child(2) label");
      if (checkbox && label && checkbox.id) {
        label.setAttribute("for", checkbox.id);
      }

      const control = tr.querySelector('td:last-child select, td:last-child input[type="text"]');
      if (control && label && !control.getAttribute("aria-label")) {
        const labelText = clean(label.textContent).replace(/:$/, "");
        if (labelText) control.setAttribute("aria-label", labelText);
      }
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

  // ── 4. Legenda de ações (.infoAltRem) ──────────────────────────────────────
  document.querySelectorAll("#conteudo .infoAltRem").forEach((legend) => {
    legend.classList.add("sigaa-ux-legend");
    const items = [];
    let currentIcon = null;

    Array.from(legend.childNodes).forEach((node) => {
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "IMG") {
        const src = node.getAttribute("src") || "";
        currentIcon = src.includes("report") ? "fileText" : "find";
      } else if (node.nodeType === Node.TEXT_NODE && currentIcon) {
        const text = clean(node.textContent).replace(/^:\s*/, "");
        if (text) {
          items.push({ icon: currentIcon, text });
          currentIcon = null;
        }
      }
    });

    if (items.length > 0) {
      legend.textContent = "";
      items.forEach(({ icon, text }) => {
        const item = document.createElement("span");
        item.className = "sigaa-ux-legend-item";
        const iconWrap = makeIcon(icon, "sigaa-ux-legend-icon");
        const label = document.createElement("span");
        label.textContent = text;
        item.append(iconWrap, label);
        legend.appendChild(item);
      });
    }
  });

  // ── 5. Tabela de resultados ────────────────────────────────────────────────
  document.querySelectorAll("#conteudo table.listagem").forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headers = Array.from(table.querySelectorAll("thead td, thead th"))
      .map((cell) => clean(cell.textContent))
      .filter(Boolean);

    table.querySelectorAll("tbody > tr").forEach((row) => {
      const cells = Array.from(row.querySelectorAll("td"));
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        cells[0].classList.add("sigaa-ux-empty-cell");
        return;
      }

      const viewLink = row.querySelector('a[id*="Detalhes"], a[title*="Detalhar"]');

      cells.forEach((cell, idx) => {
        const actionLinks = Array.from(cell.querySelectorAll("a"));
        const hasActionImg = actionLinks.some((a) => a.querySelector("img"));

        if (hasActionImg) {
          cell.classList.add("sigaa-ux-action-cell");
          actionLinks.forEach((link) => {
            const img = link.querySelector("img");
            if (!img) return;
            const src = img.getAttribute("src") || "";
            const isReport = src.includes("report");
            const titleText =
              link.getAttribute("title") ||
              img.getAttribute("alt") ||
              (isReport ? "Programa Atual do Componente" : "Detalhar Componente Curricular");

            link.classList.add("sigaa-ux-action-icon-link");
            link.setAttribute("aria-label", titleText);
            link.setAttribute("title", titleText);
            img.replaceWith(makeIcon(isReport ? "fileText" : "find", "sigaa-ux-action-svg"));
          });
          return;
        }

        if (headers[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }

        if (idx === 0) {
          const codeText = clean(cell.textContent);
          if (codeText && !cell.querySelector(".sigaa-ux-code-badge")) {
            const badge = document.createElement("span");
            badge.className = "sigaa-ux-code-badge";
            badge.textContent = codeText;
            cell.textContent = "";
            cell.appendChild(badge);
          }
        } else if (idx === 1 && viewLink) {
          cell.classList.add("sigaa-ux-title-cell");
          const titleText = clean(cell.textContent);
          if (titleText && !cell.querySelector(".sigaa-ux-title-link")) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = titleText;
            titleLink.setAttribute("aria-label", `Detalhar ${titleText}`);
            titleLink.addEventListener("click", (e) => {
              e.preventDefault();
              viewLink.click();
            });
            cell.textContent = "";
            cell.appendChild(titleLink);
          }
        } else if (idx === 5) {
          const statusText = clean(cell.textContent);
          if (statusText && !cell.querySelector(".sigaa-ux-status-badge")) {
            const badge = document.createElement("span");
            const isActive = /^sim$/i.test(statusText);
            badge.className = `sigaa-ux-status-badge ${
              isActive ? "sigaa-ux-status-badge--active" : "sigaa-ux-status-badge--inactive"
            }`;
            badge.textContent = statusText;
            cell.textContent = "";
            cell.appendChild(badge);
          }
        }
      });
    });
  });

  addClass(safeQuery("#rodape"), "sigaa-ux-footer");
})();
