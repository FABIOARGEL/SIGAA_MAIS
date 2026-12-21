/* SIGAA MAIS — Portal Público · Chefes, Coordenações e Diretores
   Rota: /sigaa/public/academico/busca_responsavel.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const form = corpo ? corpo.querySelector("form#form") : null;
  const action = form ? String(form.getAttribute("action") || "") : "";
  const isTarget =
    /^\/sigaa\/public\/academico\/busca_responsavel\.jsf$/i.test(path) ||
    /busca_responsavel\.jsf/i.test(action);

  if (!isTarget || !corpo || !form) return;
  if (!document.body || document.body.dataset.sigaaUxPublicBuscaResp === "1") return;

  document.body.dataset.sigaaUxPublicBuscaResp = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-busca-resp-active");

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

  function enhanceCaption(table, iconKey) {
    if (!table) return;
    const caption = table.querySelector("caption");
    if (!caption || caption.querySelector(".sigaa-ux-resp-cap-icon")) return;
    const text = (caption.textContent || "").replace(/\s+/g, " ").trim();
    const span = document.createElement("span");
    span.textContent = text;
    caption.replaceChildren(makeIcon(iconKey, "sigaa-ux-resp-cap-icon"), span);
  }

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-resp-title-icon")) {
    const text = (pageTitle.textContent || "").replace(/\s+/g, " ").trim();
    const span = document.createElement("span");
    span.textContent = text;
    pageTitle.replaceChildren(makeIcon("users", "sigaa-ux-resp-title-icon"), span);
  }

  // 2. Formulário de consulta
  const formTable = form.querySelector("table.formulario");
  enhanceCaption(formTable, "research");

  // 3. Tabela de resultados
  const listTable = form.querySelector("table.listagem");
  if (listTable) {
    enhanceCaption(listTable, "users");

    const headers = Array.from(listTable.querySelectorAll("thead tr th")).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    listTable.querySelectorAll("tbody tr").forEach((tr) => {
      const subCell = tr.querySelector("td.subListagem");
      if (subCell) {
        tr.classList.add("sigaa-ux-resp-group-row");
        if (!subCell.querySelector(".sigaa-ux-resp-group-icon")) {
          const text = (subCell.textContent || "").replace(/\s+/g, " ").trim();
          const span = document.createElement("span");
          span.textContent = text;
          subCell.replaceChildren(makeIcon("building", "sigaa-ux-resp-group-icon"), span);
        }
        return;
      }

      tr.classList.add("sigaa-ux-resp-item-row");
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");

      cells.forEach((td, idx) => {
        const label = headers[idx] || "";
        if (label) td.setAttribute("data-label", label);

        const text = (td.textContent || "").replace(/\s+/g, " ").trim();
        if (!text) {
          td.classList.add("sigaa-ux-resp-cell-empty");
          return;
        }

        const labelLower = label.toLowerCase();
        if (labelLower === "nome" || idx === 1) {
          td.classList.add("sigaa-ux-resp-cell-name");
        } else if (labelLower === "cargo" || idx === 2) {
          td.classList.add("sigaa-ux-resp-cell-role");
        }

        if (!td.querySelector("a") && emailRe.test(text)) {
          const mailLink = document.createElement("a");
          mailLink.href = `mailto:${text}`;
          mailLink.className = "sigaa-ux-resp-mail-link";
          const span = document.createElement("span");
          span.textContent = text;
          mailLink.append(makeIcon("mailOpen", "sigaa-ux-resp-mail-icon"), span);
          td.replaceChildren(mailLink);
        }
      });
    });

    const tfoot = listTable.querySelector("tfoot");
    if (tfoot) {
      const footText = (tfoot.textContent || "").replace(/\u00a0/g, "").trim();
      if (!footText) tfoot.classList.add("sigaa-ux-resp-tfoot-empty");
    }
  }
})();
