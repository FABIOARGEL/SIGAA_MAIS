/* SIGAA MAIS — Plano de Curso da Turma Virtual (/sigaa/ava/PlanoCurso/visualizar.jsf)
   Enriquece o DOM de forma não destrutiva, preservando handlers JSF (jsfcljs) e ViewState. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.AvaSyllabus = (() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  if (!dom || !icons) return null;

  const { safeQuery, safeQueryAll } = dom;
  const { makeIcon } = icons;

  function isSyllabusPage(root) {
    const scope = root || safeQuery("#conteudo") || document;
    const legend = safeQuery("#scroll-wrapper > fieldset > legend", scope);
    const isPlanLegend = Boolean(legend && /plano de curso/i.test(legend.textContent || ""));
    return Boolean(
      isPlanLegend ||
      safeQuery("#listaTopicosAula", scope) ||
      safeQuery("#listaAvaliacoes", scope) ||
      safeQuery("form[action*='PlanoCurso/']", scope)
    );
  }

  function stripLeadingColon(container) {
    Array.from(container.childNodes).forEach((node) => {
      if (node.nodeType === 3) {
        node.textContent = node.textContent.replace(/^\s*:\s*/, "");
      }
    });
  }

  function decorateHeader(wrapper) {
    const headerFs = safeQuery(":scope > fieldset", wrapper);
    if (!headerFs) return;
    headerFs.classList.add("sigaa-ux-ava-syllabus-header-fs");
    const legend = safeQuery(":scope > legend", headerFs);
    if (!legend) return;
    legend.classList.add("sigaa-ux-ava-syllabus-legend");
    if (!safeQuery(".sigaa-ux-ava-syllabus-title-icon", legend)) {
      const iconBox = document.createElement("span");
      iconBox.className = "sigaa-ux-ava-syllabus-title-icon";
      iconBox.setAttribute("aria-hidden", "true");
      iconBox.appendChild(makeIcon("bookOpen", "sigaa-ux-ava-syllabus-title-svg"));
      legend.prepend(iconBox);
    }
  }

  function decorateLegendBars(wrapper) {
    safeQueryAll(".infoAltRem", wrapper).forEach((bar) => {
      bar.classList.add("sigaa-ux-ava-syllabus-legend-bar");
      stripLeadingColon(bar);
      safeQueryAll('img[src*="report.png"]', bar).forEach((img) => {
        img.replaceWith(makeIcon("file", "sigaa-ux-ava-syllabus-svg"));
      });
      safeQueryAll('img[src*="destaque.png"]', bar).forEach((img) => {
        img.replaceWith(makeIcon("library", "sigaa-ux-ava-syllabus-svg"));
      });
    });
  }

  function decorateProgramForm(wrapper) {
    const programForm = safeQuery("form[action*='PlanoCurso/']", wrapper);
    if (!programForm) return;
    programForm.classList.add("sigaa-ux-ava-syllabus-program-form");
    const actionLink = safeQuery("table.listagem a", programForm);
    if (!actionLink || actionLink.dataset.sigaaUxSyllabusBtnReady === "1") return;
    actionLink.dataset.sigaaUxSyllabusBtnReady = "1";
    actionLink.classList.add("sigaa-ux-ava-syllabus-program-btn");
    if (!actionLink.hasAttribute("aria-label")) {
      actionLink.setAttribute("aria-label", actionLink.getAttribute("title") || "Programa atual do componente");
    }
    safeQueryAll("img", actionLink).forEach((img) => img.remove());
    if (!safeQuery(".sigaa-ux-ava-syllabus-btn-svg", actionLink)) {
      actionLink.prepend(makeIcon("file", "sigaa-ux-ava-syllabus-btn-svg"));
    }
    if (!safeQuery(".sigaa-ux-ava-syllabus-btn-label", actionLink)) {
      const label = document.createElement("span");
      label.className = "sigaa-ux-ava-syllabus-btn-label";
      label.textContent = "Visualizar programa";
      actionLink.appendChild(label);
    }
  }

  function decorateKeyValueTable(table) {
    table.classList.add("sigaa-ux-ava-syllabus-meta-table");
    safeQueryAll("tbody tr, :scope > tr", table).forEach((row) => {
      const th = safeQuery(":scope > th", row);
      const td = safeQuery(":scope > td", row);
      if (!th || !td) return;
      const text = (td.textContent || "").replace(/\s+/g, " ").trim();
      const hasContent = Boolean(text || safeQuery("a, button, img, svg", td));
      if (!hasContent && !safeQuery(".sigaa-ux-ava-syllabus-empty", td)) {
        const dash = document.createElement("span");
        dash.className = "sigaa-ux-ava-syllabus-empty";
        dash.textContent = "Não informado";
        td.appendChild(dash);
      }
    });
  }

  function decorateDataTable(table) {
    const headers = safeQueryAll("thead th", table).map((th) => {
      if (!th.hasAttribute("scope")) th.setAttribute("scope", "col");
      return (th.textContent || "").replace(/\s+/g, " ").trim();
    });

    const tbody = safeQuery("tbody", table);
    const rows = tbody ? safeQueryAll(":scope > tr", tbody) : [];

    if (tbody && rows.length === 0 && !safeQuery(".sigaa-ux-ava-syllabus-empty-row", tbody)) {
      const emptyRow = document.createElement("tr");
      emptyRow.className = "sigaa-ux-ava-syllabus-empty-row";
      const cell = document.createElement("td");
      cell.colSpan = Math.max(headers.length, 1);
      const box = document.createElement("span");
      box.className = "sigaa-ux-ava-syllabus-empty-msg";
      box.appendChild(makeIcon("info", "sigaa-ux-ava-syllabus-empty-svg"));
      const txt = document.createElement("span");
      txt.textContent = "Nenhuma referência cadastrada.";
      box.appendChild(txt);
      cell.appendChild(box);
      emptyRow.appendChild(cell);
      tbody.appendChild(emptyRow);
      return;
    }

    rows.forEach((row) => {
      if (row.classList.contains("sigaa-ux-ava-syllabus-empty-row")) return;
      const cells = safeQueryAll(":scope > td", row);
      cells.forEach((cell, idx) => {
        if (headers[idx] && !cell.hasAttribute("data-label")) {
          cell.setAttribute("data-label", headers[idx]);
        }
        safeQueryAll('img[src*="destaque.png"]', cell).forEach((img) => {
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-ava-syllabus-lib-badge";
          badge.setAttribute("title", "Referência consta na biblioteca");
          badge.setAttribute("aria-label", "Referência consta na biblioteca");
          badge.appendChild(makeIcon("library", "sigaa-ux-ava-syllabus-lib-svg"));
          img.replaceWith(badge);
        });
      });
    });
  }

  function decorateSyllabus(root) {
    const page = root || safeQuery("#conteudo");
    if (!page || !isSyllabusPage(page)) return false;

    const wrapper = safeQuery("#scroll-wrapper", page) || page;
    if (wrapper.dataset.sigaaUxSyllabusReady === "1") return true;
    wrapper.dataset.sigaaUxSyllabusReady = "1";
    wrapper.classList.add("sigaa-ux-ava-syllabus-page");

    decorateHeader(wrapper);

    safeQueryAll(".descricaoOperacao", wrapper).forEach((intro) => {
      intro.classList.add("sigaa-ux-ava-syllabus-intro");
    });

    decorateLegendBars(wrapper);
    decorateProgramForm(wrapper);

    safeQueryAll("table.listagem", wrapper).forEach((table) => {
      table.classList.add("sigaa-ux-ava-syllabus-table");
      const caption = safeQuery(":scope > caption", table);
      if (caption) {
        caption.classList.add("sigaa-ux-ava-syllabus-caption");
        if (!table.hasAttribute("aria-label")) {
          table.setAttribute("aria-label", (caption.textContent || "").replace(/\s+/g, " ").trim());
        }
      }

      if (table.id === "listaTopicosAula") {
        table.classList.add("sigaa-ux-ava-syllabus-schedule-table");
      } else if (table.id === "listaAvaliacoes") {
        table.classList.add("sigaa-ux-ava-syllabus-eval-table");
      } else if (safeQuery("thead", table)) {
        table.classList.add("sigaa-ux-ava-syllabus-ref-table");
      } else {
        decorateKeyValueTable(table);
        return;
      }

      decorateDataTable(table);
    });

    return true;
  }

  return {
    isSyllabusPage,
    decorateSyllabus
  };
})();
