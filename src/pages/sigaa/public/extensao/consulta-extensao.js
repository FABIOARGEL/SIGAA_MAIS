/* SIGAA MAIS — Portal Público · Consulta de Ações de Extensão
   Rota: /sigaa/public/extensao/consulta_extensao.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const searchForm = document.getElementById("formBuscaAtividade");
  const isRoute = /^\/sigaa\/public\/extensao\/consulta_extensao\.jsf/i.test(path);
  const isFormMatch = Boolean(
    searchForm && /consulta_extensao\.jsf/i.test(searchForm.getAttribute("action") || "")
  );

  // Não ativa se estiver na página de visualização de uma ação (forward JSF)
  const isViewAcao = Boolean(document.querySelector('form[action*="viewDadosCursoEvento"], .view-acao'));
  if ((!isRoute && !isFormMatch) || isViewAcao) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;
  if (document.body.dataset.sigaaUxPublicConsultaExtensao === "1") return;

  document.body.dataset.sigaaUxPublicConsultaExtensao = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-consulta-extensao-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;

  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className || "");
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    span.setAttribute("aria-hidden", "true");
    return span;
  }

  function enhanceHeader() {
    const h2 = corpo.querySelector(":scope > h2");
    if (!h2 || h2.dataset.sigaaUxCeTitleReady === "1") return;
    h2.dataset.sigaaUxCeTitleReady = "1";
    const text = (h2.textContent || "").replace(/\s+/g, " ").trim();
    const label = document.createElement("span");
    label.textContent = text;
    h2.classList.add("sigaa-ux-ce-title");
    h2.textContent = "";
    h2.append(makeIcon("globe", "sigaa-ux-ce-title-icon"), label);
  }

  function enhanceSearchForm() {
    if (!searchForm) return;
    const table = searchForm.querySelector("table.formulario");
    if (!table) return;

    table.removeAttribute("width");
    table.style.removeProperty("width");
    table.classList.add("sigaa-ux-ce-form-table");

    // Neutraliza largura fixa .camposBusca (560px) que causa overflow no mobile
    table.querySelectorAll(".camposBusca").forEach((el) => {
      el.style.removeProperty("width");
    });

    const buscarBtn = searchForm.querySelector("#formBuscaAtividade\\:btBuscar");
    if (buscarBtn) buscarBtn.classList.add("sigaa-ux-ce-btn-primary");
    const cancelarBtn = searchForm.querySelector("#formBuscaAtividade\\:limpar");
    if (cancelarBtn) cancelarBtn.classList.add("sigaa-ux-ce-btn-secondary");

    // Corrige atributos "for" legados nos labels que não apontam para o id real
    const labelMap = [
      ["#formBuscaAtividade\\:buscaTitulo", "Título da Ação"],
      ["#formBuscaAtividade\\:buscaTipoAcao", "Tipo de Atividade"],
      ["#formBuscaAtividade\\:buscaAreaTematica", "Área Temática"],
      ["#formBuscaAtividade\\:buscaUnidade", "Unidade Responsável"],
      ["#formBuscaAtividade\\:nomeServidor", "Coordenador"],
      ["#formBuscaAtividade\\:buscaAno", "Ano"]
    ];
    labelMap.forEach(([selector, ariaLabel]) => {
      const el = searchForm.querySelector(selector);
      if (el && !el.getAttribute("aria-label")) {
        el.setAttribute("aria-label", ariaLabel);
      }
    });
  }

  function enhanceResultsTable() {
    const resultForm = corpo.querySelector('form#form[action*="consulta_extensao"]');
    const table = (resultForm && resultForm.querySelector("table.listagem")) || corpo.querySelector("table.listagem");
    if (!table || table.dataset.sigaaUxCeListReady === "1") return;
    table.dataset.sigaaUxCeListReady = "1";

    table.removeAttribute("width");
    table.classList.add("sigaa-ux-ce-results-table");

    const headers = Array.from(table.querySelectorAll("thead th")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    table.querySelectorAll("tbody tr").forEach((tr) => {
      const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
      tds.forEach((td, idx) => {
        const label = headers[idx] || "";
        if (label) td.setAttribute("data-label", label);

        if (idx === 0) {
          td.classList.add("sigaa-ux-ce-cell-title");
          const link = td.querySelector("a");
          if (link && !link.querySelector("svg")) {
            link.classList.add("sigaa-ux-ce-action-link");
            const text = (link.textContent || "").replace(/\s+/g, " ").trim();
            const span = document.createElement("span");
            span.textContent = text;
            link.textContent = "";
            link.append(span, makeIcon("chevronRight", "sigaa-ux-ce-link-icon"));
          }
        } else if (idx === 1) {
          td.classList.add("sigaa-ux-ce-cell-type");
          const raw = (td.textContent || "").replace(/\s+/g, " ").trim();
          if (raw && !td.querySelector(".sigaa-ux-ce-badge")) {
            const badge = document.createElement("span");
            badge.className = "sigaa-ux-ce-badge";
            badge.textContent = raw;
            td.textContent = "";
            td.appendChild(badge);
          }
        } else if (idx === 2) {
          td.classList.add("sigaa-ux-ce-cell-dept");
        }
      });
    });

    // Remove <br> extras imediatamente antes da barra de resultados
    let prev = (resultForm || table).previousSibling;
    while (prev) {
      const nextPrev = prev.previousSibling;
      if (prev.nodeType === 1 && prev.tagName === "BR") {
        prev.classList.add("sigaa-ux-ce-spacer-br");
      } else if (prev.nodeType === 1) {
        break;
      }
      prev = nextPrev;
    }
  }

  enhanceHeader();
  enhanceSearchForm();
  enhanceResultsTable();
})();
