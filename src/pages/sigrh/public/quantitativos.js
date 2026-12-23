/* SIGAA MAIS — Portal Público do SIGRH · Consulta de Relatórios Quantitativos
   Escopo: /sigrh/public/abas/form_consulta_quantitativos.jsf e forwards em home.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;
  if (document.body.classList.contains("sigaa-ux-sigrh-quantitativos-active")) return;

  const form = document.querySelector(
    'form#quantitativosForm, form[action*="form_consulta_quantitativos"]'
  );
  if (!form) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-quantitativos-active");

  const table = form.querySelector("table.formulario");
  if (!table) return;

  const mesSelect = form.querySelector('select[id$=":mes"]');
  const anoSelect = form.querySelector('select[id$=":ano"]');
  if (mesSelect) mesSelect.setAttribute("aria-label", "Mês de referência");
  if (anoSelect) anoSelect.setAttribute("aria-label", "Ano de referência");

  table.querySelectorAll("tbody tr").forEach((tr) => {
    const th = tr.querySelector(":scope > th");
    const td = tr.querySelector(":scope > td");
    if (!th || !td) return;

    td.classList.add("sigaa-ux-sigrh-quant-period-cell");
    Array.from(td.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent.trim() === "/") {
        const sep = document.createElement("span");
        sep.className = "sigaa-ux-sigrh-quant-sep";
        sep.setAttribute("aria-hidden", "true");
        sep.textContent = "/";
        node.replaceWith(sep);
      }
    });

    if (mesSelect && mesSelect.id && !th.querySelector("label")) {
      const label = document.createElement("label");
      label.htmlFor = mesSelect.id;
      label.textContent = (th.textContent || "").replace(/\s+/g, " ").trim();
      th.replaceChildren(label);
    }
  });
})();
