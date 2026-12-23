/* SIGAA UX — Portal do Discente · turmas-table.js (0.0.4)
   "TURMAS DO SEMESTRE" permanece uma TABELA (Componente Curricular | Local | Horário).

   O que este módulo faz (sem alterar dados, textos ou links):
     • marca a tabela de componentes (`sigaa-ux-classes-table`) e as linhas de semestre;
     • alterna o fundo das linhas por semestre (zebra), sem contar a linha do semestre;
     • garante um <colgroup> com 3 colunas proporcionais. Com `table-layout: fixed`, o
       colgroup é a fonte da largura das colunas — assim uma linha de semestre com
       colspan (ou larguras inline do SIGAA) nunca desequilibra a tabela.

   0.0.4: NÃO há mais container de rolagem horizontal. A tabela se adapta à largura
   disponível (CSS em turmas-table.css); se um container antigo existir, é desfeito. */

(() => {
  "use strict";

  if (!document.body || !document.body.classList.contains("sigaa-ux-discente-active")) return;
  if (!window.SigaaUX || SigaaUX.TurmasTable) return;

  const LEGACY_OUTER = "sigaa-ux-table-scroll";
  const LEGACY_INNER = "sigaa-ux-table-scroll__inner";
  const COLGROUP = "sigaa-ux-classes-cols";

  const text = (el) => (el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "");

  // ── Identificação da tabela de componentes ─────────────────────────────────
  function isClassesTable(table) {
    if (table.querySelector("td.descricao")) return true;
    return Array.from(table.querySelectorAll("th")).some((th) => /componente/i.test(text(th)));
  }

  function hasRotatorControls(table) {
    return !!table.querySelector("[class*='rotator-']");
  }

  function findClassesTables(turmas) {
    const top = Array.from(turmas.querySelectorAll("table")).filter(
      (t) => !t.parentElement || !t.parentElement.closest("table")
    );
    let found = top.filter(isClassesTable);
    if (!found.length) {
      // Sem cabeçalho reconhecível: a maior tabela sem controles de rotator.
      const candidates = top.filter((t) => !hasRotatorControls(t) && t.querySelector("td"));
      candidates.sort((a, b) => b.rows.length - a.rows.length);
      found = candidates.slice(0, 1);
    }
    return found;
  }

  // ── Zebra por semestre ─────────────────────────────────────────────────────
  function isGroupRow(row) {
    if (row.classList.contains("agrupador")) return true;
    const cells = row.cells;
    return cells.length === 1 && cells[0].colSpan > 1;
  }

  function stripe(table) {
    let n = 0;
    Array.from(table.rows).forEach((row) => {
      if (row.querySelector("th") && !row.querySelector("td")) return; // cabeçalho
      if (!row.querySelector("a, button, input") && !row.textContent.replace(/\u00a0/g, "").trim()) {
        row.classList.add("sigaa-ux-spacer-row");
        return;
      }
      row.classList.remove("sigaa-ux-spacer-row");
      if (isGroupRow(row)) {
        if (!row.classList.contains("sigaa-ux-row-group")) row.classList.add("sigaa-ux-row-group");
        n = 0;
        return;
      }
      const alt = n % 2 === 1;
      if (row.classList.contains("sigaa-ux-row-alt") !== alt) row.classList.toggle("sigaa-ux-row-alt", alt);
      n += 1;
    });
  }

  // ── Colunas proporcionais ──────────────────────────────────────────────────
  /** Número de colunas lógicas (considera colspan; ignora linhas de semestre). */
  function columnCount(table) {
    let max = 0;
    Array.from(table.rows).forEach((row) => {
      if (isGroupRow(row)) return;
      let n = 0;
      Array.from(row.cells).forEach((c) => { n += c.colSpan || 1; });
      if (n > max) max = n;
    });
    return max;
  }

  function ensureColgroup(table) {
    if (columnCount(table) !== 3) return; // estrutura inesperada: o CSS por nth-child cuida
    let cg = table.querySelector(":scope > colgroup." + COLGROUP);
    if (cg) return;
    // colgroups nativos do SIGAA (se houver) seriam sobrescritos por este.
    table.querySelectorAll(":scope > colgroup").forEach((old) => old.remove());
    cg = document.createElement("colgroup");
    cg.className = COLGROUP;
    ["component", "place", "schedule"].forEach((name) => {
      const col = document.createElement("col");
      col.className = "sigaa-ux-col sigaa-ux-col--" + name;
      cg.appendChild(col);
    });
    table.insertBefore(cg, table.firstChild);
  }

  /** Remove o container de rolagem horizontal de versões anteriores (0.0.3). */
  function unwrapLegacy(table) {
    const inner = table.parentElement;
    if (!inner || !inner.classList.contains(LEGACY_INNER)) return;
    const outer = inner.parentElement;
    if (outer && outer.classList.contains(LEGACY_OUTER) && outer.parentElement) {
      outer.parentElement.insertBefore(table, outer);
      outer.remove();
    }
  }

  // ── Ciclo de vida ──────────────────────────────────────────────────────────
  function refresh() {
    const turmas = document.querySelector("#turmas-portal");
    if (!turmas) return;
    findClassesTables(turmas).forEach((table) => {
      unwrapLegacy(table);
      if (!table.classList.contains("sigaa-ux-classes-table")) table.classList.add("sigaa-ux-classes-table");
      ensureColgroup(table);
      stripe(table);
    });
  }

  let scheduled = false;
  function schedule() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      try { refresh(); } catch (_) { /* nunca quebrar o portal */ }
    });
  }

  schedule();
  [60, 200, 600, 1500, 3000].forEach((ms) => window.setTimeout(schedule, ms));
  new MutationObserver(schedule).observe(document.body, { childList: true, subtree: true });

  SigaaUX.TurmasTable = { refresh };
})();
