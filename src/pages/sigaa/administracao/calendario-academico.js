/* SIGAA MAIS — Administração · Consulta de Calendário Acadêmico
   (/sigaa/administracao/calendario_academico/consulta.jsf)
   Enriquece cabeçalho, painel de usuário, legenda, lista de calendários por período
   e link de retorno preservando JSF e jsfcljs. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const listForm =
    document.querySelector('form#form[action*="/administracao/calendario_academico/consulta.jsf"]') ||
    document.querySelector('form[action*="/administracao/calendario_academico/consulta.jsf"]:not(#form_menu_discente)');
  const viewForm =
    document.querySelector('form#form[action*="/administracao/calendario_academico/view.jsf"]') ||
    document.querySelector('form[action*="/administracao/calendario_academico/view.jsf"]:not(#form_menu_discente)');
  const form = listForm || viewForm;
  const isTargetPage =
    (window.location.pathname.includes("/administracao/calendario_academico/consulta.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    (window.location.pathname.includes("/administracao/calendario_academico/view.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isTargetPage) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-calendario-academico-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-calendario-academico-active", "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;
  const clean = (text) => (text || "").replace(/\s+/g, " ").trim();

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Breadcrumb, Legenda e Tabela de Calendários ─────────────────────────
  const breadcrumb = safeQuery("#conteudo > h2");
  if (breadcrumb) breadcrumb.classList.add("sigaa-ux-breadcrumb");

  if (listForm) {
    listForm.classList.add("sigaa-ux-cal-list-form");

    const legend = safeQuery(".infoAltRem", listForm);
    if (legend) {
      legend.classList.add("sigaa-ux-legend");
      const img = legend.querySelector('img[src*="view.gif"]');
      if (img) {
        const wrap = document.createElement("span");
        wrap.className = "sigaa-ux-legend-item";
        wrap.append(makeIcon("find", "sigaa-ux-legend-icon"));
        img.replaceWith(wrap);
        const next = wrap.nextSibling;
        if (next && next.nodeType === Node.TEXT_NODE) {
          wrap.append(document.createTextNode(clean(next.textContent).replace(/^:\s*/, "")));
          next.remove();
        }
      }
    }

    listForm.querySelectorAll("table.listagem").forEach((table) => {
      if (!table.closest(".sigaa-ux-table-scroll")) {
        const wrapper = document.createElement("div");
        wrapper.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(wrapper, table);
        wrapper.appendChild(table);
      }

      table.querySelectorAll("tr:not(.secao)").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length < 2) return;

        let actionLink = null;
        cells[1].querySelectorAll('a img[src*="view.gif"]').forEach((img) => {
          const parent = img.parentElement;
          if (!parent || parent.tagName !== "A") return;
          actionLink = parent;
          const titleText = parent.getAttribute("title") || "Visualizar Calendário Acadêmico";
          parent.classList.add("sigaa-ux-action-icon-link");
          parent.setAttribute("aria-label", titleText);
          img.replaceWith(makeIcon("find", "sigaa-ux-action-svg"));
        });

        const titleCell = cells[0];
        if (titleCell && actionLink && !titleCell.querySelector(".sigaa-ux-title-link")) {
          const text = clean(titleCell.textContent);
          if (text) {
            const link = document.createElement("a");
            link.href = "#";
            link.className = "sigaa-ux-title-link";
            link.textContent = text;
            link.addEventListener("click", (event) => {
              event.preventDefault();
              actionLink.click();
            });
            titleCell.replaceChildren(link);
          }
        }
      });
    });
  }

  if (viewForm) {
    viewForm.classList.add("sigaa-ux-cal-view-form");
    viewForm.querySelectorAll("table.visualizacao, table.visualizacao th[width]").forEach((el) => {
      el.removeAttribute("width");
    });
    viewForm.querySelectorAll("table.visualizacao td:not(.subFormulario)").forEach((td) => {
      if (/^n[ãa]o\s+defini?do$/i.test(clean(td.textContent))) {
        td.classList.add("sigaa-ux-cal-undefined");
      }
    });
  }

  // ── 4. Retorno ao Portal do Discente, Voltar e Rodapé ─────────────────────
  document.querySelectorAll('#conteudo center a[href*="history.go"]').forEach((link) => {
    const center = link.closest("center");
    if (center) center.classList.add("sigaa-ux-back-bar");
    link.classList.add("sigaa-ux-back-link");
    link.textContent = clean(link.textContent).replace(/^<<\s*/, "");
    if (!link.querySelector(".sigaa-ux-back-icon")) {
      link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  });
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
