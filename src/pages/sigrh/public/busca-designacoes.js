/* SIGAA MAIS — Portal Público do SIGRH · Consulta de Designações (/sigrh/public/form_busca_designacoes.jsf)
   Preserva 100% do form#selecionarUnidadeForm e ViewState. */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;
  if (document.body.classList.contains("sigaa-ux-sigrh-busca-designacoes-active")) return;

  const form = document.querySelector(
    'form#selecionarUnidadeForm, form[action*="form_busca_designacoes"]'
  );
  if (!form) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-busca-designacoes-active");

  const corpo = document.getElementById("corpo");
  if (corpo) {
    Array.from(corpo.children).forEach((child) => {
      if (child.tagName === "BR") child.classList.add("sigaa-ux-sigrh-designacoes-br-hidden");
    });
  }
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.classList.add("sigaa-ux-sigrh-designacoes-br-hidden");
  });

  // 1. Labels acessíveis e classes de botão no formulário
  const filterTable = form.querySelector("table.formulario");
  if (filterTable) {
    filterTable.querySelectorAll("tr").forEach((tr) => {
      const th = tr.querySelector("th");
      const td = tr.querySelector("td");
      if (!th || !td) return;

      const field = td.querySelector("input, select, textarea");
      if (field && field.id && !th.querySelector("label")) {
        const labelEl = document.createElement("label");
        labelEl.htmlFor = field.id;
        labelEl.textContent = (th.textContent || "").trim();
        th.replaceChildren(labelEl);
      }

      if (field && field.tagName === "INPUT" && field.type === "text" && !field.placeholder) {
        field.placeholder = "Ex.: 2026";
        field.inputMode = "numeric";
      }
    });

    const btnBuscar = filterTable.querySelector('input[id*="botaoBuscar"], input[value="Buscar"]');
    if (btnBuscar) btnBuscar.classList.add("sigaa-ux-btn-primary");

    const btnCancelar = filterTable.querySelector('input[id*="botaoCancelar"], input[value="Cancelar"]');
    if (btnCancelar) btnCancelar.classList.add("sigaa-ux-btn-secondary");
  }

  // 2. Tabela de listagem: contagem, scroll wrapper e data-label para cards mobile
  const listagem = document.querySelector("#corpo table.listagem");
  if (listagem) {
    if (!listagem.closest(".sigaa-ux-table-scroll")) {
      const scrollWrap = document.createElement("div");
      scrollWrap.className = "sigaa-ux-table-scroll";
      listagem.parentNode.insertBefore(scrollWrap, listagem);
      scrollWrap.appendChild(listagem);
    }

    const headers = Array.from(listagem.querySelectorAll("thead th")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    const rows = Array.from(listagem.querySelectorAll("tbody tr")).filter((tr) =>
      Boolean(tr.querySelector("td"))
    );

    if (headers.length > 0) {
      rows.forEach((tr) => {
        Array.from(tr.children)
          .filter((el) => el.tagName === "TD")
          .forEach((td, idx) => {
            if (headers[idx]) td.setAttribute("data-label", headers[idx]);
          });
      });
    }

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
