/* SIGAA MAIS — Portal Público · Visualização do Processo Seletivo
   Rotas: /sigaa/public/processo_seletivo/lista.jsf (forward) e /sigaa/public/processo_seletivo/view.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  const viewTable = corpo.querySelector("table.visualizacao");
  if (!viewTable) return;

  const path = window.location.pathname || "";
  const form = corpo.querySelector("form");
  const formAction = form ? form.getAttribute("action") || "" : "";
  const h2 = corpo.querySelector(":scope > h2");
  const isFormMatch = Boolean(form && /\/processo_seletivo\/view\.jsf/i.test(formAction));
  const isTitleMatch = Boolean(h2 && /^processo\s+seletivo$/i.test((h2.textContent || "").trim()));
  const isRoute = /\/sigaa\/public\/processo_seletivo\/(lista|view)\.jsf/i.test(path);

  if (!isFormMatch && !(isRoute && isTitleMatch)) return;
  if (document.body.dataset.sigaaUxPublicProcessoView === "1") return;

  document.body.dataset.sigaaUxPublicProcessoView = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-processo-view-active");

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

  // 1. Título principal com ícone clipboard
  if (h2 && !h2.querySelector(".sigaa-ux-ps-view-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-ps-view-title");
    h2.textContent = "";
    h2.append(makeIcon("clipboard", "sigaa-ux-ps-view-title-icon"), label);
  }

  // 2. Tabela principal (table.visualizacao)
  viewTable.removeAttribute("style");
  viewTable.classList.add("sigaa-ux-ps-view-table");

  const mainRows = Array.from(viewTable.querySelectorAll(":scope > tbody > tr, :scope > tr"));
  mainRows.forEach((tr) => {
    if (tr.closest("table.subFormulario")) return;

    const subTable = tr.querySelector("table.subFormulario");
    if (subTable) {
      tr.classList.add("sigaa-ux-ps-subtable-row");
      subTable.removeAttribute("style");
      subTable.classList.add("sigaa-ux-ps-subtable");

      const headers = Array.from(subTable.querySelectorAll("thead td, thead th")).map((el) => {
        el.removeAttribute("width");
        el.removeAttribute("style");
        return clean(el.textContent);
      });

      subTable.querySelectorAll("tr.linhaPar, tr.linhaImpar").forEach((sRow) => {
        const sCells = Array.from(sRow.children).filter((el) => el.tagName === "TD");
        sCells.forEach((td, idx) => {
          td.removeAttribute("width");
          td.removeAttribute("style");
          if (headers[idx]) td.setAttribute("data-label", headers[idx]);

          const dlImg = td.querySelector('img[src*="download"]');
          if (dlImg) {
            const link = dlImg.closest("a");
            if (link && !link.querySelector(".sigaa-ux-doc-icon")) {
              const linkText = clean(link.textContent);
              link.classList.add("sigaa-ux-doc-link");
              link.textContent = "";
              const span = document.createElement("span");
              span.textContent = linkText;
              link.append(makeIcon("download", "sigaa-ux-doc-icon"), span);
            }
          }
        });
      });
      return;
    }

    const subHeader = tr.querySelector("td.subFormulario");
    if (subHeader) {
      tr.classList.add("sigaa-ux-ps-section-row");
      return;
    }

    const textCell = tr.querySelector("td.texto");
    if (textCell) {
      tr.classList.add("sigaa-ux-ps-text-row");
      textCell.querySelectorAll("p").forEach((p) => {
        if (!clean(p.textContent) && !p.querySelector("*")) {
          p.classList.add("sigaa-ux-empty-p");
        }
      });
      return;
    }

    const th = tr.querySelector("th");
    const td = tr.querySelector("td");
    if (th && td) {
      const iconImg = th.querySelector("img");
      if (iconImg) {
        tr.classList.add("sigaa-ux-ps-cta-row");
        th.removeAttribute("valign");
        th.removeAttribute("align");
        td.removeAttribute("valign");
        td.removeAttribute("align");

        const src = iconImg.getAttribute("src") || "";
        const link = td.querySelector("a");
        const linkText = link ? clean(link.textContent) : "";
        let iconKey = "find";
        if (/document_view/i.test(src)) {
          iconKey = "file";
        } else if (/inscrever/i.test(linkText)) {
          iconKey = "check";
        }

        th.textContent = "";
        th.appendChild(makeIcon(iconKey, "sigaa-ux-cta-icon"));
        if (link) {
          link.classList.add("sigaa-ux-cta-link");
        }
        return;
      }

      tr.classList.add("sigaa-ux-ps-kv-row");
      th.removeAttribute("valign");
      if (td.classList.contains("periodo")) {
        const periodText = clean(td.textContent);
        if (periodText && !td.querySelector(".sigaa-ux-period-badge")) {
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-period-badge";
          badge.textContent = periodText;
          td.textContent = "";
          td.appendChild(badge);
        }
      }
    }
  });

  // 3. Notícias e Comunicados
  const noticias = document.getElementById("noticias");
  if (noticias) {
    noticias.classList.add("sigaa-ux-ps-news");
  }

  // 4. Botão Voltar
  const backLink = corpo.querySelector('center a[onclick*="jsfcljs"], a[href*="/sigaa/public/processo_seletivo/lista.jsf"]');
  if (backLink && !backLink.classList.contains("sigaa-ux-back-link")) {
    const center = backLink.closest("center");
    if (center) {
      center.classList.add("sigaa-ux-back-bar");
    }
    const label = clean(backLink.textContent).replace(/^<<\s*/, "") || "Voltar";
    backLink.classList.add("sigaa-ux-back-link");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = label;
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
