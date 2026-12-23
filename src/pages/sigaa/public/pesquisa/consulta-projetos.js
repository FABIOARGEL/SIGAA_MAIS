/* SIGAA MAIS — Portal Público · Consulta Pública de Projetos de Pesquisa
   Rota: /sigaa/public/pesquisa/consulta_projetos.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  // Não ativa em forwards JSF para visualização detalhada (table.visualizacao)
  if (corpo.querySelector("table.visualizacao")) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("formConsulta");
  const isFormMatch = Boolean(
    form && /\/pesquisa\/consulta_projetos\.jsf/i.test(form.getAttribute("action") || "")
  );
  const isRoute = /\/sigaa\/public\/pesquisa\/consulta_projetos\.jsf/i.test(path) && Boolean(form);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicPesquisaProj === "1") return;

  document.body.dataset.sigaaUxPublicPesquisaProj = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-pesquisa-proj-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const DOM = window.SigaaUX && window.SigaaUX.DOM;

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

  function wrapLegacyIconWithSvg(img, iconName, wrapperClass, titleText) {
    if (!img || img.closest(".sigaa-ux-icon-trigger")) return null;
    const trigger = document.createElement("span");
    trigger.className = `sigaa-ux-icon-trigger ${wrapperClass}`;
    if (titleText) trigger.setAttribute("title", titleText);
    img.parentNode.insertBefore(trigger, img);
    trigger.appendChild(makeIcon(iconName, "sigaa-ux-trigger-svg"));
    img.classList.add("sigaa-ux-legacy-hitbox");
    trigger.appendChild(img);
    return trigger;
  }

  // 1. Título principal com ícone research
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-pesq-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-pesq-title");
    h2.textContent = "";
    h2.append(makeIcon("research", "sigaa-ux-pesq-title-icon"), label);
  }

  // 2. Formulário de busca
  const searchTable = form.querySelector("table.formulario");
  if (searchTable) {
    searchTable.style.removeProperty("width");
    searchTable.classList.add("sigaa-ux-pesq-form");

    searchTable.querySelectorAll("tbody tr, :scope > tr").forEach((tr) => {
      if (tr.closest("tfoot")) return;
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length >= 3) {
        cells[0].classList.add("sigaa-ux-form-check");
        cells[1].classList.add("sigaa-ux-form-label");
        cells[2].classList.add("sigaa-ux-form-field");
        cells[0].removeAttribute("width");
        cells[1].removeAttribute("width");

        const fieldCell = cells[2];
        const calImgs = Array.from(fieldCell.querySelectorAll('img[src*="calendar.gif"]'));
        if (calImgs.length > 0) {
          fieldCell.classList.add("sigaa-ux-date-range-cell");
          const dateInputs = Array.from(fieldCell.querySelectorAll('input[type="text"]'));
          dateInputs.forEach((input, idx) => {
            if (!input.getAttribute("placeholder")) {
              input.setAttribute("placeholder", "dd/mm/aaaa");
            }
            const calImg = calImgs[idx];
            if (calImg && !input.closest(".sigaa-ux-date-group")) {
              const group = document.createElement("span");
              group.className = "sigaa-ux-date-group";
              input.parentNode.insertBefore(group, input);
              group.appendChild(input);
              const trigger = wrapLegacyIconWithSvg(
                calImg,
                "calendar",
                "sigaa-ux-calendar-trigger",
                "Selecionar data no calendário"
              );
              if (trigger) {
                group.appendChild(trigger);
                if (DOM && typeof DOM.attachNativeDatePicker === "function") {
                  DOM.attachNativeDatePicker(trigger, input, calImg);
                }
              }
            }
          });

          Array.from(fieldCell.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              const txt = node.textContent.trim().toLowerCase();
              if (txt === "a" || txt === "até") {
                const sep = document.createElement("span");
                sep.className = "sigaa-ux-date-sep";
                sep.textContent = "até";
                node.parentNode.replaceChild(sep, node);
              }
            }
          });
        } else {
          fieldCell.querySelectorAll('input[type="text"], select').forEach((ctrl) => {
            ctrl.style.removeProperty("width");
          });
        }
      } else if (cells.length === 2) {
        cells[0].classList.add("sigaa-ux-form-check");
        cells[1].classList.add("sigaa-ux-form-label");
        cells[0].removeAttribute("width");
      }
    });

    const submitBtn = form.querySelector('input[id*="buscar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");
    const cancelBtn = form.querySelector('input[id*="cancelar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
  }

  // 3. Legenda (.legenda)
  const legend = form.querySelector(".legenda");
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

  // 4. Tabela de resultados (table.listagem)
  const listTable = form.querySelector("table.listagem");
  if (listTable) {
    listTable.style.removeProperty("width");
    listTable.classList.add("sigaa-ux-pesq-list");
    listTable.querySelectorAll("thead th[width]").forEach((th) => th.removeAttribute("width"));

    const rows = Array.from(listTable.querySelectorAll("tbody > tr"));
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (row.classList.contains("centro") || row.classList.contains("ano")) continue;

      const descP = row.querySelector("p.descricao");
      if (descP) {
        if (!clean(descP.textContent)) {
          row.classList.add("sigaa-ux-empty-desc-row");
        } else {
          row.classList.add("sigaa-ux-desc-row");
        }
        continue;
      }

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      // Linha superior do projeto (possui rowspan="2" no código)
      if (cells[0] && cells[0].getAttribute("rowspan") === "2") {
        row.classList.add("sigaa-ux-proj-top-row");
        cells[0].classList.add("sigaa-ux-proj-code");
        if (cells[1]) cells[1].classList.add("sigaa-ux-proj-title-cell");
        if (cells[2]) cells[2].classList.add("sigaa-ux-proj-spacer-cell");

        const metaRow = rows[i + 1];
        if (metaRow && !metaRow.querySelector("p.descricao")) {
          metaRow.classList.add("sigaa-ux-proj-meta-row");
          const metaCells = Array.from(metaRow.children).filter((el) => el.tagName === "TD");
          if (metaCells[0]) {
            metaCells[0].classList.add("sigaa-ux-proj-coord");
            metaCells[0].setAttribute("data-label", "Coordenador");
          }
          if (metaCells[1]) {
            metaCells[1].classList.add("sigaa-ux-proj-type");
            metaCells[1].setAttribute("data-label", "Tipo");
          }
          if (metaCells[2]) {
            metaCells[2].classList.add("sigaa-ux-proj-status");
            metaCells[2].setAttribute("data-label", "Situação");
          }
          if (metaCells[3]) {
            metaCells[3].classList.add("sigaa-ux-proj-action");
          }

          const viewLink = metaRow.querySelector('a[title*="Visualizar"], a:has(img[src*="view.gif"])');
          if (viewLink) {
            const actionLabel = clean(viewLink.getAttribute("title") || "Visualizar Projeto de Pesquisa");
            viewLink.classList.add("sigaa-ux-view-action");
            viewLink.setAttribute("title", actionLabel);
            viewLink.setAttribute("aria-label", actionLabel);
            viewLink.textContent = "";
            viewLink.appendChild(makeIcon("find", "sigaa-ux-view-icon"));

            const titleCell = cells[1];
            if (titleCell && !titleCell.querySelector("a")) {
              const titleText = clean(titleCell.textContent);
              if (titleText) {
                const titleLink = document.createElement("a");
                titleLink.href = "#";
                titleLink.className = "sigaa-ux-title-link";
                titleLink.textContent = titleText;
                titleLink.setAttribute("title", actionLabel);
                titleLink.addEventListener("click", (event) => {
                  event.preventDefault();
                  viewLink.click();
                });
                titleCell.textContent = "";
                titleCell.appendChild(titleLink);
              }
            }
          }
        }
      }
    }
  }

  // 5. Link de retorno ao menu principal
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && backLink.parentElement) {
    const bar = backLink.parentElement;
    bar.removeAttribute("style");
    bar.classList.add("sigaa-ux-back-bar");
    backLink.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    const text = clean(backLink.textContent).replace(/^[«<]+\s*/, "");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = text || "Voltar ao menu principal";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
