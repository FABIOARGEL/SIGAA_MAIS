/* SIGAA MAIS — Portal Público · Consulta de Bolsistas de Iniciação Científica
   Rota: /sigaa/public/pesquisa/consulta_bolsistas.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;
  if (corpo.querySelector("table.visualizacao")) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("formConsulta");
  const isFormMatch = Boolean(
    form && /\/pesquisa\/consulta_bolsistas\.jsf/i.test(form.getAttribute("action") || "")
  );
  const isRoute = /\/sigaa\/public\/pesquisa\/consulta_bolsistas\.jsf/i.test(path) && Boolean(form);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicPesquisaBolsistas === "1") return;

  document.body.dataset.sigaaUxPublicPesquisaBolsistas = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-pesquisa-bolsistas-active");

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

  // 1. Título principal com ícone users
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-bolsistas-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-bolsistas-title");
    h2.textContent = "";
    h2.append(makeIcon("users", "sigaa-ux-bolsistas-title-icon"), label);
  }

  // 2. Formulário de busca
  const searchTable = form.querySelector("table.formulario");
  if (searchTable) {
    searchTable.removeAttribute("align");
    searchTable.style.removeProperty("width");
    searchTable.classList.add("sigaa-ux-bolsistas-form");

    searchTable.querySelectorAll("tbody tr, :scope > tr").forEach((tr) => {
      if (tr.closest("tfoot")) return;
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length < 3) return;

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

      const helpImg = fieldCell.querySelector('img[src*="ajuda"]');
      if (helpImg) {
        wrapLegacyIconWithSvg(
          helpImg,
          "info",
          "sigaa-ux-help-trigger",
          "Segure Ctrl para selecionar múltiplas modalidades"
        );
      }
    });

    const submitBtn = form.querySelector('input[id*="buscar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");
    const cancelBtn = form.querySelector('input[id*="cancelar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
  }

  // 3. Listagem de bolsistas (table.listagem)
  const listTable = corpo.querySelector("table.listagem");
  if (listTable) {
    listTable.style.removeProperty("width");
    listTable.classList.add("sigaa-ux-bolsistas-list");
    listTable.querySelectorAll("thead th[width]").forEach((th) => th.removeAttribute("width"));

    const rows = Array.from(listTable.querySelectorAll("tbody > tr"));
    rows.forEach((row) => {
      if (row.classList.contains("cota")) return;

      if (row.classList.contains("topo")) {
        row.classList.add("sigaa-ux-bolsista-head");
        const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
        if (cells[0]) cells[0].classList.add("sigaa-ux-bolsista-name");
        if (cells[1]) cells[1].classList.add("sigaa-ux-bolsista-type");
        return;
      }

      row.classList.add("sigaa-ux-bolsista-detail");
      const firstCell = row.querySelector("td");
      if (firstCell) {
        Array.from(firstCell.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent.replace(/\u00a0/g, " ");
            node.textContent = node.previousSibling ? ` ${text.replace(/^\s+/, "")}` : text.replace(/^\s+/, "");
          }
        });
      }

      const next = row.nextElementSibling;
      if (!next || next.classList.contains("cota") || next.classList.contains("topo")) {
        row.classList.add("sigaa-ux-bolsista-last");
      }
    });
  }

  // 4. Link de retorno ao menu principal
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
