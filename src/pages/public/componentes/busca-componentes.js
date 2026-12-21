/* SIGAA MAIS — Portal Público · Consulta de Componentes Curriculares
   Rota: /sigaa/public/componentes/busca_componentes.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  // Não ativa em forwards JSF para o resumo ou programa do componente
  if (corpo.querySelector("table.visualizacao")) return;

  const path = window.location.pathname || "";
  const searchForm = document.getElementById("form");
  const listForm = document.getElementById("formListagemComponentes");
  const isFormMatch = Boolean(
    (searchForm && /busca_componentes\.jsf/i.test(searchForm.getAttribute("action") || "")) ||
    (listForm && /busca_componentes\.jsf/i.test(listForm.getAttribute("action") || ""))
  );
  const isRoute = /\/sigaa\/public\/componentes\/busca_componentes\.jsf/i.test(path) && Boolean(searchForm || listForm);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicCompBusca === "1") return;

  document.body.dataset.sigaaUxPublicCompBusca = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-comp-busca-active");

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

  // 1. Título principal com ícone
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-comp-busca-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-comp-busca-title");
    h2.textContent = "";
    h2.append(makeIcon("bookOpen", "sigaa-ux-comp-busca-title-icon"), label);
  }

  // 2. Descrição da operação
  const desc = corpo.querySelector(":scope > .descricaoOperacao");
  if (desc) {
    desc.classList.add("sigaa-ux-operation-notice");
    desc.setAttribute("role", "note");
  }

  // 3. Formulário de busca
  if (searchForm) {
    const table = searchForm.querySelector("table.formulario");
    if (table) {
      table.removeAttribute("width");
      table.removeAttribute("align");
      table.style.removeProperty("width");
      table.classList.add("sigaa-ux-comp-busca-form");

      table.querySelectorAll("tbody tr, :scope > tr").forEach((tr) => {
        if (tr.closest("tfoot")) return;
        const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
        if (cells.length >= 3) {
          cells[0].classList.add("sigaa-ux-form-check");
          cells[1].classList.add("sigaa-ux-form-label");
          cells[2].classList.add("sigaa-ux-form-field");
          cells[0].removeAttribute("width");
          cells[1].removeAttribute("width");

          const labelText = clean(cells[1].textContent).replace(/:$/, "");
          const control = cells[2].querySelector("input, select, textarea");
          if (control) {
            control.style.removeProperty("width");
            if (labelText && !control.getAttribute("aria-label")) {
              control.setAttribute("aria-label", labelText);
            }
          }
          const check = cells[0].querySelector('input[type="checkbox"]');
          if (check && labelText && !check.getAttribute("aria-label")) {
            check.setAttribute("aria-label", `Filtrar por ${labelText}`);
          }
        }
      });

      const submitBtn = searchForm.querySelector('input[id*="btnBuscarComponentes"]');
      if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");
      const cancelBtn = searchForm.querySelector('input[id*="btnCancelarBuscarComponentes"]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
    }
  }

  // 4. Legenda (.legenda)
  const resolveActionMeta = (src) => {
    if (src.includes("report")) return { icon: "fileText", label: "Programa Atual do Componente" };
    return { icon: "find", label: "Detalhes do Componente Curricular" };
  };

  const legend = corpo.querySelector(":scope > .legenda");
  if (legend) {
    legend.style.removeProperty("width");
    legend.setAttribute("aria-label", "Legenda de ações");
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const src = img.getAttribute("src") || "";
      const { icon } = resolveActionMeta(src);
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(icon, "sigaa-ux-legend-icon"));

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

  // 5. Tabela de resultados (#formListagemComponentes table.listagem)
  if (listForm) {
    const table = listForm.querySelector("table.listagem");
    if (table) {
      table.style.removeProperty("width");
      table.querySelectorAll("thead th").forEach((th) => th.style.removeProperty("width"));

      if (!table.closest(".sigaa-ux-table-scroll")) {
        const scrollWrap = document.createElement("div");
        scrollWrap.className = "sigaa-ux-table-scroll";
        table.parentNode.insertBefore(scrollWrap, table);
        scrollWrap.appendChild(table);
      }

      const colLabels = ["Código", "Nome", "Tipo", "CH Total", "Ações"];
      table.querySelectorAll("tbody tr").forEach((row) => {
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells.length === 0) return;

        cells.forEach((cell, idx) => {
          if (colLabels[idx]) cell.setAttribute("data-label", colLabels[idx]);
        });

        if (cells[0]) cells[0].classList.add("sigaa-ux-col-code");
        if (cells[1]) cells[1].classList.add("sigaa-ux-col-title");
        if (cells[2]) cells[2].classList.add("sigaa-ux-col-type");
        if (cells[3]) cells[3].classList.add("sigaa-ux-col-ch");
        if (cells[4]) cells[4].classList.add("sigaa-ux-col-action");

        let primaryViewLink = null;
        const seenRowActions = new Set();
        row.querySelectorAll("a img").forEach((img) => {
          const src = img.getAttribute("src") || "";
          const link = img.closest("a");
          if (!link) return;

          const { icon, label } = resolveActionMeta(src);
          const actionLabel = clean(link.getAttribute("title") || label);
          const actionKey = `${icon}::${actionLabel.toLowerCase()}`;

          if (seenRowActions.has(actionKey)) {
            link.classList.add("sigaa-ux-dup-action");
            link.setAttribute("aria-hidden", "true");
            link.setAttribute("tabindex", "-1");
            return;
          }
          seenRowActions.add(actionKey);

          if (!link.classList.contains("sigaa-ux-view-action")) {
            link.classList.add("sigaa-ux-view-action");
            link.setAttribute("title", actionLabel);
            link.setAttribute("aria-label", actionLabel);
            link.textContent = "";
            link.appendChild(makeIcon(icon, "sigaa-ux-view-icon"));
          }
          if (src.includes("view") && !primaryViewLink) {
            primaryViewLink = link;
          }
        });

        const titleCell = cells[1];
        if (primaryViewLink && titleCell && !titleCell.querySelector("a")) {
          const titleText = clean(titleCell.textContent);
          if (titleText) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = titleText;
            titleLink.setAttribute("title", primaryViewLink.getAttribute("title") || "Detalhes do Componente Curricular");
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              primaryViewLink.click();
            });
            titleCell.textContent = "";
            titleCell.appendChild(titleLink);
          }
        }
      });
    }
  }

  // 6. Link de retorno ao menu principal
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && backLink.parentElement) {
    const bar = backLink.parentElement;
    bar.removeAttribute("style");
    bar.classList.add("sigaa-ux-back-bar");
    backLink.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    const text = clean(backLink.textContent).replace(/^<<\s*/, "");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = text || "Voltar ao menu principal";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
