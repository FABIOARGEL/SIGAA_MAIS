/* SIGAA MAIS — SIGEventos · Gerenciamento de Contas no Sistema
   (/sigeventos/interno/cadastros/gerenciaCadastrosSigEventos.xhtml e forwards)
   Padroniza instruções, subformulários de migração de conta e ação principal. */

(() => {
  "use strict";

  const form = document.getElementById("formMigraContas");
  const table = document.getElementById("tableFormMigraCadastro");
  if (!form || !table) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeventosGerenciaContasInit === "1") return;
  body.dataset.sigaaUxSigeventosGerenciaContasInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeventosShell || !UX.SigeventosShell.init("sigaa-ux-sigeventos-gerencia-contas-active")) {
    return;
  }

  const content = document.getElementById("conteudo");
  if (!content) return;

  // ── 1. Título e descrições (.descricaoOperacao) ────────────────────────────
  const heading = content.querySelector(":scope > h2");
  if (heading) heading.classList.add("sigaa-ux-sigeventos-page-title");

  content.querySelectorAll(".descricaoOperacao").forEach((notice) => {
    notice.removeAttribute("style");
    if (table.contains(notice)) {
      notice.classList.add("sigaa-ux-sigeventos-inner-notice");
    }
  });

  // ── 2. Tabela principal e fragmento vazio ──────────────────────────────────
  table.removeAttribute("style");
  table.classList.add("sigaa-ux-sigeventos-contas-table");

  const emptyFragment = form.querySelector('[id$=":fragmentCadastrosMesmosNomes"]');
  if (
    emptyFragment &&
    emptyFragment.children.length === 0 &&
    !(emptyFragment.textContent || "").trim()
  ) {
    const emptyRow = emptyFragment.closest("tr");
    if (emptyRow) emptyRow.classList.add("sigaa-ux-sigeventos-empty-fragment-row");
  }

  // ── 3. Subformulários (Usuário Interno / Usuário Externo) ──────────────────
  table.querySelectorAll("table.subFormulario").forEach((subform) => {
    subform.removeAttribute("style");
    subform.classList.add("sigaa-ux-sigeventos-subform");

    subform.querySelectorAll("th").forEach((th) => {
      th.removeAttribute("style");
      const cell = th.nextElementSibling;
      if (cell) cell.removeAttribute("style");
      if (!cell || th.querySelector("label")) return;

      const input = cell.querySelector('input[type="text"], input[type="password"]');
      if (!input || !input.id) return;

      const labelText = (th.textContent || "").replace(/:\s*$/, "").trim();
      if (!labelText) return;

      const labelEl = document.createElement("label");
      labelEl.htmlFor = input.id;
      labelEl.textContent = labelText;
      th.replaceChildren(labelEl);
    });
  });

  // ── 4. Rodapé e botão principal (Migrar) ───────────────────────────────────
  const tfootCell = table.querySelector("tfoot td");
  if (tfootCell) tfootCell.classList.add("sigaa-ux-sigeventos-actions-cell");

  const migrateBtn = form.querySelector('input[id$=":cmdButtonMigrarCadastrar"]');
  if (migrateBtn) {
    migrateBtn.classList.add("sigaa-ux-btn-primary", "sigaa-ux-sigeventos-btn-primary");
  }
})();
