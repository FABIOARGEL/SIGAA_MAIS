/* SIGAA MAIS — Portal Público · Consulta de Laboratórios de Pesquisa
   Rota: /sigaa/public/pesquisa/consulta_laboratorios.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  // Não ativa em forwards JSF para visualização detalhada (table.visualizacao ou view_laboratorio.jsf)
  if (corpo.querySelector("table.visualizacao")) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("form");
  const formAction = form ? form.getAttribute("action") || "" : "";
  if (/\/pesquisa\/view_laboratorio\.jsf/i.test(formAction)) return;

  const isFormMatch = Boolean(form && /\/pesquisa\/consulta_laboratorios\.jsf/i.test(formAction));
  const isRoute = /\/sigaa\/public\/pesquisa\/consulta_laboratorios\.jsf/i.test(path) && Boolean(form);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicPesquisaLab === "1") return;

  document.body.dataset.sigaaUxPublicPesquisaLab = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-pesquisa-lab-active");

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

  function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  // 1. Título principal com ícone research
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-lab-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-lab-title");
    h2.textContent = "";
    h2.append(makeIcon("research", "sigaa-ux-lab-title-icon"), label);
  }

  // 2. Formulário de busca
  const searchTable = form.querySelector("table.formulario");
  if (searchTable) {
    searchTable.removeAttribute("width");
    searchTable.style.removeProperty("width");
    searchTable.classList.add("sigaa-ux-lab-form");

    const rows = Array.from(searchTable.querySelectorAll("tr"));
    rows.forEach((tr) => {
      if (tr.closest("tfoot")) return;
      const cells = Array.from(tr.children).filter(
        (el) => el.tagName === "TD" || el.tagName === "TH"
      );
      if (cells.length >= 3) {
        cells[0].classList.add("sigaa-ux-form-check");
        cells[1].classList.add("sigaa-ux-form-label");
        cells[2].classList.add("sigaa-ux-form-field");
        cells[0].removeAttribute("width");
        cells[1].removeAttribute("width");
        cells[2].removeAttribute("width");

        cells[2].querySelectorAll('input[type="text"], select').forEach((ctrl) => {
          ctrl.style.removeProperty("width");
        });
      }
    });

    const submitBtn = form.querySelector('input[id*="btnBuscar"], input[type="submit"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");
    const cancelBtn = form.querySelector('input[id*="btnCancelar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
  }

  // 3. Legenda (.infoAltRem / .legenda), se existir
  const legend = corpo.querySelector(".infoAltRem, .legenda");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon("find", "sigaa-ux-legend-icon"));
      const nextNode = img.nextSibling;
      img.parentNode.insertBefore(item, img);
      img.remove();
      if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
        const text = clean(nextNode.textContent).replace(/^:\s*/, "");
        if (text) {
          const span = document.createElement("span");
          span.textContent = text;
          item.appendChild(span);
        }
        nextNode.remove();
      }
    });
  }

  // 4. Tabela de resultados (#tableLaboratoriosEncontrados)
  const listTable =
    document.getElementById("tableLaboratoriosEncontrados") ||
    corpo.querySelector("table.listagem");
  if (listTable) {
    listTable.removeAttribute("width");
    listTable.style.removeProperty("width");
    listTable.classList.add("sigaa-ux-lab-list");

    const headers = Array.from(listTable.querySelectorAll("thead th")).map((th) => {
      th.removeAttribute("width");
      th.style.removeProperty("width");
      return clean(th.textContent);
    });

    const tfoot = listTable.querySelector("tfoot");
    if (tfoot && !clean(tfoot.textContent) && !tfoot.querySelector("a, button, input, select")) {
      tfoot.classList.add("sigaa-ux-empty-tfoot");
    }

    const dataRows = Array.from(listTable.querySelectorAll("tr")).filter((tr) => {
      if (tr.closest("thead") || tr.closest("tfoot")) return false;
      return tr.classList.contains("linhaPar") || tr.classList.contains("linhaImpar");
    });

    dataRows.forEach((row) => {
      row.classList.add("sigaa-ux-lab-row");
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      cells.forEach((td, idx) => {
        td.style.removeProperty("width");
        td.removeAttribute("width");
        if (headers[idx]) {
          td.setAttribute("data-label", headers[idx]);
        }
      });

      const codeCell = cells[0];
      const siglaCell = cells[1];
      const nameCell = cells[2];
      const unitCell = cells[3];
      const coordCell = cells[4];
      const actionCell = cells[5];

      if (codeCell) codeCell.classList.add("sigaa-ux-lab-code");
      if (siglaCell) {
        siglaCell.classList.add("sigaa-ux-lab-sigla");
        if (!clean(siglaCell.textContent)) {
          siglaCell.classList.add("is-empty");
        }
      }
      if (nameCell) nameCell.classList.add("sigaa-ux-lab-name");
      if (unitCell) unitCell.classList.add("sigaa-ux-lab-unit");
      if (coordCell) coordCell.classList.add("sigaa-ux-lab-coord");
      if (actionCell) actionCell.classList.add("sigaa-ux-lab-action");

      if (actionCell) {
        const viewLink = actionCell.querySelector("a");
        if (viewLink) {
          const titleText =
            viewLink.getAttribute("title") ||
            (viewLink.querySelector("img") && viewLink.querySelector("img").getAttribute("title")) ||
            "Visualizar Laboratório";

          if (!viewLink.querySelector(".sigaa-ux-view-icon")) {
            viewLink.classList.add("sigaa-ux-view-action");
            viewLink.setAttribute("title", titleText);
            viewLink.setAttribute("aria-label", titleText);
            viewLink.textContent = "";
            viewLink.appendChild(makeIcon("find", "sigaa-ux-view-icon"));
          }

          if (nameCell && !nameCell.querySelector(".sigaa-ux-title-link")) {
            const nameText = clean(nameCell.textContent);
            if (nameText) {
              const titleLink = document.createElement("a");
              titleLink.href = "#";
              titleLink.className = "sigaa-ux-title-link";
              titleLink.textContent = nameText;
              titleLink.setAttribute("title", titleText);
              titleLink.addEventListener("click", (ev) => {
                ev.preventDefault();
                viewLink.click();
              });
              nameCell.textContent = "";
              nameCell.appendChild(titleLink);
            }
          }
        }
      }
    });
  }

  // 5. Barra de retorno ("voltar ao menu principal")
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && !backLink.classList.contains("sigaa-ux-back-link")) {
    const wrapper = backLink.parentElement;
    if (wrapper && wrapper.tagName === "DIV") {
      wrapper.removeAttribute("style");
      wrapper.classList.add("sigaa-ux-back-bar");
    }
    const label = clean(backLink.textContent).replace(/^<<\s*/, "");
    backLink.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = label || "Voltar ao menu principal";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
