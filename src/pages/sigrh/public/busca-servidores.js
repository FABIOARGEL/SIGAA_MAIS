/* SIGAA MAIS — Portal Público do SIGRH · Busca de Servidores (/sigrh/public/form_busca_servidor.jsf)
   Preserva 100% do form#servidor, checkboxes (checkNome/checkUnidade) e ViewState.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;
  if (document.body.classList.contains("sigaa-ux-sigrh-busca-servidores-active")) return;

  const form = document.querySelector('form#servidor, form[action*="form_busca_servidor"]');
  if (!form) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-busca-servidores-active");

  // 1. Associa labels acessíveis aos campos de busca
  const filterTable = form.querySelector("table.formulario");
  if (filterTable) {
    filterTable.querySelectorAll("tr").forEach((tr) => {
      const th = tr.querySelector("th");
      const cells = tr.querySelectorAll("td");
      if (!th || cells.length < 2) return;

      const checkbox = th.querySelector('input[type="checkbox"]');
      const labelTd = cells[0];
      const fieldTd = cells[1];
      const field = fieldTd.querySelector("input, select, textarea");

      if (checkbox && !checkbox.getAttribute("aria-label")) {
        const rawLabel = (labelTd.textContent || "").replace(/[:\s]+$/g, "").trim();
        if (rawLabel) checkbox.setAttribute("aria-label", `Filtrar por ${rawLabel}`);
      }

      if (field && field.id && !labelTd.querySelector("label")) {
        const labelEl = document.createElement("label");
        labelEl.htmlFor = field.id;
        labelEl.textContent = (labelTd.textContent || "").trim();
        labelTd.replaceChildren(labelEl);
      }

      if (field && field.tagName === "INPUT" && field.type === "text" && !field.placeholder) {
        field.placeholder = "Digite o nome do servidor...";
      }
    });
  }

  // 2. Contagem de resultados no caption da listagem (padrão texto simples)
  const listagem = document.querySelector("#corpo table.listagem");
  if (listagem) {
    const rows = Array.from(listagem.querySelectorAll("tbody tr")).filter((tr) =>
      Boolean(tr.querySelector("td"))
    );
    const caption = listagem.querySelector("caption");
    if (caption && rows.length > 0 && caption.dataset.sigaaUxCounted !== "1") {
      caption.dataset.sigaaUxCounted = "1";
      const currentText = (caption.textContent || "").replace(/\s+/g, " ").trim();
      if (!/\(\d+\)$/.test(currentText)) {
        caption.textContent = `${currentText} (${rows.length})`;
      }
    }
  }
})();
