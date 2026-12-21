/* SIGAA MAIS — Portal Público · Biblioteca · Novas Aquisições (Formulário de Busca)
   Rota: /sigaa/public/biblioteca/buscaPublicaNovasAquisicoes.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  // Ignora a tela de resultados (tratada por novas-aquisicoes.js)
  if (corpo.querySelector("table#tabelaResultado")) return;

  const searchTable = corpo.querySelector("table#tableDadosPesquisa");
  const form = searchTable ? searchTable.closest("form") : null;
  const action = form ? String(form.getAttribute("action") || "") : "";
  const isTarget =
    Boolean(searchTable && form) &&
    (/\/sigaa\/public\/biblioteca\/buscaPublicaNovasAquisicoes\.jsf$/i.test(path) ||
      /buscaPublicaNovasAquisicoes\.jsf/i.test(action));

  if (!isTarget) return;
  if (!document.body || document.body.dataset.sigaaUxPublicNovasForm === "1") return;

  document.body.dataset.sigaaUxPublicNovasForm = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-novas-form-active");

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

  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-novas-form-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("books", "sigaa-ux-novas-form-title-icon"), span);
  }

  // 2. Caption da tabela de busca com ícone SVG
  const caption = searchTable.querySelector(":scope > caption");
  if (caption && !caption.querySelector(".sigaa-ux-novas-form-cap-icon")) {
    const inner = document.createElement("span");
    inner.className = "sigaa-ux-novas-form-cap-inner";
    const text = document.createElement("span");
    text.textContent = cleanText(caption);
    inner.append(makeIcon("research", "sigaa-ux-novas-form-cap-icon"), text);
    caption.replaceChildren(inner);
  }

  // 3. Acessibilidade e classes nas linhas do formulário
  Array.from(searchTable.querySelectorAll(":scope > tbody > tr")).forEach((tr) => {
    const th = tr.querySelector(":scope > th");
    const td = tr.querySelector(":scope > td");
    if (!th || !td) return;

    const labelText = cleanText(th).replace(/:\s*$/, "");
    const innerTable = td.querySelector("table");
    if (innerTable) {
      innerTable.classList.add("sigaa-ux-novas-inner-table");
    }

    const multiSelect = td.querySelector('select[multiple]');
    if (multiSelect) {
      tr.classList.add("sigaa-ux-novas-row-libraries");
      if (!multiSelect.getAttribute("aria-label") && labelText) {
        multiSelect.setAttribute("aria-label", labelText);
      }
    }

    const areaSelect = td.querySelector('select[id*="somAreaCNPQ"]');
    if (areaSelect) {
      tr.classList.add("sigaa-ux-novas-row-area");
      if (!areaSelect.getAttribute("aria-label") && labelText) {
        areaSelect.setAttribute("aria-label", labelText);
      }
    }

    const dateInput = td.querySelector('input[id*="inicio"]');
    if (dateInput) {
      tr.classList.add("sigaa-ux-novas-row-period");
      if (!dateInput.getAttribute("aria-label")) {
        dateInput.setAttribute("aria-label", "Período a partir de");
      }
      const periodCell = dateInput.closest("td");
      if (periodCell) periodCell.classList.add("sigaa-ux-novas-period-controls");
      const prefixCell = periodCell ? periodCell.previousElementSibling : null;
      if (prefixCell && prefixCell.tagName === "TD") {
        prefixCell.classList.add("sigaa-ux-novas-period-prefix");
      }
    }

    // Marcar células que contêm apenas o botão de ajuda + popup
    td.querySelectorAll("td").forEach((subTd) => {
      if (subTd.querySelector(".popUp")) {
        subTd.classList.add("sigaa-ux-novas-help-cell");
      }
    });
  });

  // 4. Botões do tfoot (preservando cmdButtonFakePesquisar oculto)
  searchTable.querySelectorAll('tfoot input[type="submit"], tfoot button').forEach((btn) => {
    const id = String(btn.id || "").toLowerCase();
    if (id.includes("fake")) return;
    const val = String(btn.value || btn.textContent || "").trim().toLowerCase();
    if (val === "pesquisar" || val === "buscar") {
      btn.classList.add("sigaa-ux-public-btn-primary");
    } else {
      btn.classList.add("sigaa-ux-public-btn-secondary");
    }
  });

  // 5. Link Voltar ao menu principal
  const homeLink = form.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (homeLink && !homeLink.querySelector(".sigaa-ux-novas-form-back-icon")) {
    const wrap = homeLink.parentElement;
    if (wrap && wrap !== form) {
      wrap.classList.add("sigaa-ux-novas-form-back-wrap");
    }
    homeLink.classList.add("sigaa-ux-novas-form-back-link");
    const label = cleanText(homeLink).replace(/[«<]+/g, "").trim() || "Voltar ao menu principal";
    const span = document.createElement("span");
    span.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    homeLink.replaceChildren(makeIcon("home", "sigaa-ux-novas-form-back-icon"), span);
  }

  // 6. Remover <br> espaçadores soltos de #form
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
