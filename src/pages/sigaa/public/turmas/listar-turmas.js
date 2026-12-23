/* SIGAA MAIS — Portal Público · Consulta de Turmas
   Rota: /sigaa/public/turmas/listar.jsf
   Enriquece a listagem de turmas agrupadas por disciplina (desktop e cards no mobile)
   preservando links, IDs e handlers JSF intactos.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const listTable = Array.from(corpo.querySelectorAll("table.listagem")).find((tbl) => {
    const cap = (tbl.querySelector("caption")?.textContent || "").trim();
    return /turmas?\s+encontrad/i.test(cap) || Boolean(tbl.querySelector("tr.agrupador"));
  });

  const isTarget =
    /^\/sigaa\/public\/turmas\/listar\.jsf$/i.test(path) ||
    Boolean(
      corpo.querySelector('form[action*="/public/turmas/listar.jsf"]') && listTable
    );

  if (!isTarget) return;
  if (!document.body || document.body.dataset.sigaaUxPublicTurmas === "1") return;

  document.body.dataset.sigaaUxPublicTurmas = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-turmas-active");

  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function enhanceTurmasTable(table) {
    if (!table || table.dataset.sigaaUxTurmasReady === "1") return;
    table.dataset.sigaaUxTurmasReady = "1";
    table.classList.add("sigaa-ux-public-turmas-table");

    const scrollWrap = table.closest(".sigaa-ux-table-scroll");
    if (scrollWrap) {
      scrollWrap.classList.add("sigaa-ux-public-turmas-wrap");
    }

    const headerRow = table.querySelector("thead tr");
    const headers = headerRow
      ? Array.from(headerRow.children)
          .filter((cell) => cell.tagName === "TH" || cell.tagName === "TD")
          .map((cell) => cleanText(cell))
      : [];

    const bodyRows = Array.from(table.querySelectorAll(":scope > tbody > tr"));
    bodyRows.forEach((row) => {
      if (row.classList.contains("agrupador")) {
        row.classList.add("sigaa-ux-public-turmas-group");
        return;
      }

      const cells = Array.from(row.children).filter((cell) => cell.tagName === "TD");
      if (!cells.length) return;

      // Oculta linhas puramente vazias/espaçadoras do SIGAA
      const rowText = cleanText(row);
      const rowHasInteractive = Boolean(row.querySelector("a, button, input, select, img, svg"));
      if (!rowText && !rowHasInteractive) {
        row.classList.add("sigaa-ux-public-turmas-empty-row");
        return;
      }

      // Sublinha informativa / agrupamento por colspan
      if (cells.length === 1 && parseInt(cells[0].getAttribute("colspan") || "1", 10) > 1) {
        row.classList.add("sigaa-ux-public-turmas-group");
        return;
      }

      row.classList.add("sigaa-ux-public-turmas-row");

      cells.forEach((cell, idx) => {
        const label = headers[idx] || "";
        if (label) {
          cell.setAttribute("data-label", label);
        }

        const text = cleanText(cell);
        const hasInteractive = Boolean(cell.querySelector("a, button, input, select, img, svg"));
        if (!text && !hasInteractive) {
          cell.dataset.empty = "true";
        } else {
          delete cell.dataset.empty;
        }

        if (/c[oó]digo|turma/i.test(label)) {
          cell.classList.add("sigaa-ux-turma-col-code");
        } else if (/ano|per[ií]odo/i.test(label)) {
          cell.classList.add("sigaa-ux-turma-col-period");
        } else if (/docente|professor/i.test(label)) {
          cell.classList.add("sigaa-ux-turma-col-teacher");
        } else if (/local/i.test(label)) {
          cell.classList.add("sigaa-ux-turma-col-local");
        } else if (/hor[aá]rio/i.test(label)) {
          cell.classList.add("sigaa-ux-turma-col-schedule");
        }
      });
    });
  }

  if (listTable) {
    enhanceTurmasTable(listTable);
  }

  // Fallback para re-renders AJAX dentro de #corpo
  if (typeof MutationObserver === "function") {
    const observer = new MutationObserver(() => {
      corpo.querySelectorAll("table.listagem").forEach((tbl) => {
        if (tbl.dataset.sigaaUxTurmasReady === "1") return;
        const cap = cleanText(tbl.querySelector("caption"));
        if (/turmas?\s+encontrad/i.test(cap) || tbl.querySelector("tr.agrupador")) {
          enhanceTurmasTable(tbl);
        }
      });
    });
    observer.observe(corpo, { childList: true, subtree: true });
  }
})();
