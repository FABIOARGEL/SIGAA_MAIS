/* SIGAA MAIS — Portal Público · Visualização do Laboratório de Pesquisa
   Rotas: /sigaa/public/pesquisa/consulta_laboratorios.jsf (forward) e /sigaa/public/pesquisa/view_laboratorio.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("form");
  const formAction = form ? form.getAttribute("action") || "" : "";
  const h2 = corpo.querySelector(":scope > h2");
  const isFormMatch = Boolean(form && /\/pesquisa\/view_laboratorio\.jsf/i.test(formAction));
  const isTitleMatch = Boolean(
    h2 && /visualiza[çc][ãa]o\s+do\s+laborat[óo]rio/i.test(h2.textContent || "")
  );
  const isRoute = /\/sigaa\/public\/pesquisa\/(consulta_laboratorios|view_laboratorio)\.jsf/i.test(
    path
  );

  if (!isFormMatch && !(isRoute && isTitleMatch)) return;
  if (document.body.dataset.sigaaUxPublicPesquisaLabView === "1") return;

  document.body.dataset.sigaaUxPublicPesquisaLabView = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-pesquisa-lab-view-active");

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
  if (h2 && !h2.querySelector(".sigaa-ux-lab-view-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-lab-view-title");
    h2.textContent = "";
    h2.append(makeIcon("research", "sigaa-ux-lab-view-title-icon"), label);
  }

  // 2. Tabela principal (table.formulario)
  const mainTable = (form || corpo).querySelector("table.formulario");
  if (mainTable) {
    mainTable.removeAttribute("width");
    mainTable.style.removeProperty("width");
    mainTable.classList.add("sigaa-ux-lab-view-table");

    const rows = Array.from(mainTable.querySelectorAll(":scope > tbody > tr"));
    rows.forEach((tr) => {
      if (tr.querySelector("td.subFormulario")) {
        tr.classList.add("sigaa-ux-lab-section-row");
        return;
      }

      const nestedTeam = tr.querySelector("table.listagem");
      if (nestedTeam) {
        tr.classList.add("sigaa-ux-lab-team-row");
        nestedTeam.removeAttribute("style");
        nestedTeam.classList.add("sigaa-ux-lab-team-table");

        const headers = Array.from(nestedTeam.querySelectorAll("thead th")).map((th) => {
          th.removeAttribute("style");
          return clean(th.textContent);
        });

        nestedTeam.querySelectorAll("tbody tr").forEach((mRow) => {
          const mCells = Array.from(mRow.children).filter((el) => el.tagName === "TD");
          mCells.forEach((td, idx) => {
            if (headers[idx]) td.setAttribute("data-label", headers[idx]);
          });

          const roleCell = mCells[2];
          if (roleCell) {
            const roleText = clean(roleCell.textContent);
            if (roleText && !roleCell.querySelector(".sigaa-ux-role-badge")) {
              const badge = document.createElement("span");
              badge.className = "sigaa-ux-role-badge";
              if (/coordenador/i.test(roleText)) {
                badge.classList.add("is-coord");
              }
              badge.textContent = roleText;
              roleCell.textContent = "";
              roleCell.appendChild(badge);
            }
          }
        });
        return;
      }

      const cells = Array.from(tr.children).filter(
        (el) => el.tagName === "TH" || el.tagName === "TD"
      );

      // Linha espaçadora vazia antes do tfoot
      if (cells.length === 1 && !clean(cells[0].textContent)) {
        tr.classList.add("sigaa-ux-empty-spacer-row");
        return;
      }

      cells.forEach((cell) => cell.removeAttribute("width"));

      if (cells.length >= 2) {
        const labelCell = cells[0];
        const valueCell = cells[1];

        if (labelCell.tagName === "TD" && !clean(labelCell.textContent)) {
          tr.classList.add("sigaa-ux-lab-cont-row");
          labelCell.classList.add("sigaa-ux-lab-cont-empty");
          valueCell.classList.add("sigaa-ux-lab-cont-val");
        } else {
          tr.classList.add("sigaa-ux-lab-kv-row");
          labelCell.classList.add("sigaa-ux-lab-kv-key");
          valueCell.classList.add("sigaa-ux-lab-kv-val");
        }
      }
    });

    // 3. Botão Voltar no tfoot
    const backInput = mainTable.querySelector('tfoot input[type="button"], tfoot button');
    if (backInput && !mainTable.querySelector(".sigaa-ux-back-link")) {
      const label = clean(backInput.value || backInput.textContent).replace(/^<<\s*/, "") || "Voltar";
      backInput.classList.add("sigaa-ux-legacy-back-hidden");

      const backBtn = document.createElement("button");
      backBtn.type = "button";
      backBtn.className = "sigaa-ux-back-link";
      const span = document.createElement("span");
      span.textContent = label;
      backBtn.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
      backBtn.addEventListener("click", () => {
        backInput.click();
      });

      backInput.parentNode.insertBefore(backBtn, backInput);
    }
  }
})();
