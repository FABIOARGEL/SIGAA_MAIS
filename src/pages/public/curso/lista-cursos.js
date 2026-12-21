/* SIGAA MAIS — Portal Público · Consulta de Cursos (Graduação / Outros níveis)
   Rota: /sigaa/public/curso/lista.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const corpo = document.getElementById("corpo");
  const listForm = corpo ? corpo.querySelector("#formListagemCursos") : null;
  const searchForm = corpo ? corpo.querySelector("form#form") : null;
  const isResumoCurso = Boolean(
    corpo &&
      (corpo.querySelector('form[action*="/curso/resumo_curso.jsf"]') ||
        (corpo.querySelector("table.visualizacao") && !listForm && !corpo.querySelector("table.formulario")))
  );
  const isTarget =
    !isResumoCurso &&
    (/^\/sigaa\/public\/curso\/lista\.jsf$/i.test(path) ||
      Boolean(
        (listForm && String(listForm.getAttribute("action") || "").includes("/curso/lista.jsf")) ||
          (searchForm && String(searchForm.getAttribute("action") || "").includes("/curso/lista.jsf"))
      ));

  if (!isTarget || !corpo) return;
  if (!document.body || document.body.dataset.sigaaUxPublicCursos === "1") return;

  document.body.dataset.sigaaUxPublicCursos = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-cursos-active");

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
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-cursos-title-icon")) {
    const span = document.createElement("span");
    span.textContent = cleanText(pageTitle);
    pageTitle.replaceChildren(makeIcon("graduation", "sigaa-ux-cursos-title-icon"), span);
  }

  // 2. Formulário de filtragem
  if (searchForm) {
    const formTable = searchForm.querySelector("table.formulario");
    if (formTable) {
      formTable.removeAttribute("style");
      const caption = formTable.querySelector(":scope > caption");
      if (caption && !caption.querySelector(".sigaa-ux-cursos-cap-icon")) {
        const inner = document.createElement("span");
        inner.className = "sigaa-ux-cursos-cap-inner";
        const text = document.createElement("span");
        text.textContent = cleanText(caption);
        inner.append(makeIcon("research", "sigaa-ux-cursos-cap-icon"), text);
        caption.replaceChildren(inner);
      }

      formTable.querySelectorAll(":scope > tbody > tr").forEach((tr) => {
        const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
        if (tds.length < 3) return;
        const checkbox = tds[0].querySelector('input[type="checkbox"]');
        const labelText = cleanText(tds[1]).replace(/:\s*$/, "");
        const control = tds[2].querySelector("input, select, textarea");

        if (labelText && !tds[1].querySelector("label")) {
          const label = document.createElement("label");
          if (control && control.id) label.setAttribute("for", control.id);
          else if (checkbox && checkbox.id) label.setAttribute("for", checkbox.id);
          label.className = "sigaa-ux-cursos-field-label";
          label.textContent = cleanText(tds[1]);
          tds[1].replaceChildren(label);
        }
        if (checkbox && labelText && !checkbox.getAttribute("aria-label")) {
          checkbox.setAttribute("aria-label", `Filtrar por ${labelText}`);
        }
        if (control && labelText && !control.getAttribute("aria-label")) {
          control.setAttribute("aria-label", labelText);
        }
      });

      const consultarBtn = formTable.querySelector('tfoot input[type="submit"], tfoot button');
      if (consultarBtn) consultarBtn.classList.add("sigaa-ux-public-btn-primary");
    }
  }

  // 3. Legenda (.legenda) com ícone SVG
  const legendEl = corpo.querySelector(".legenda");
  if (legendEl && !legendEl.dataset.sigaaUxEnhanced) {
    legendEl.dataset.sigaaUxEnhanced = "1";
    const chip = document.createElement("span");
    chip.className = "sigaa-ux-cursos-legend-item";
    const label = document.createElement("span");
    label.textContent = cleanText(legendEl).replace(/^:\s*/, "") || "Visualizar Página do Curso";
    chip.append(makeIcon("externalLink", "sigaa-ux-cursos-legend-icon"), label);
    legendEl.replaceChildren(chip);
  }

  // 4. Tabela de listagem de cursos
  const listTable = listForm ? listForm.querySelector("table.listagem") : null;
  if (listTable) {
    listTable.removeAttribute("style");
    listTable.classList.add("sigaa-ux-cursos-table");
    const scrollWrap = listTable.closest(".sigaa-ux-table-scroll");
    if (scrollWrap) scrollWrap.classList.add("sigaa-ux-cursos-wrap");

    const headers = Array.from(listTable.querySelectorAll("thead th")).map((th) => cleanText(th));
    Array.from(listTable.querySelectorAll(":scope > tbody > tr")).forEach((row) => {
      const subCell = row.querySelector("td.subFormulario");
      if (subCell) {
        row.classList.add("sigaa-ux-cursos-group");
        if (!subCell.querySelector(".sigaa-ux-cursos-group-inner")) {
          const inner = document.createElement("span");
          inner.className = "sigaa-ux-cursos-group-inner";
          const groupLink = subCell.querySelector("a");
          if (groupLink) {
            groupLink.classList.add("sigaa-ux-cursos-group-link");
            groupLink.textContent = cleanText(groupLink);
            inner.append(makeIcon("building", "sigaa-ux-cursos-group-icon"), groupLink);
          } else {
            const txt = document.createElement("span");
            txt.textContent = cleanText(subCell);
            inner.append(makeIcon("building", "sigaa-ux-cursos-group-icon"), txt);
          }
          subCell.replaceChildren(inner);
        }
        return;
      }

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (!cells.length) return;

      row.classList.add("sigaa-ux-cursos-row");
      cells.forEach((cell, idx) => {
        const label = headers[idx] || "";
        if (label) cell.setAttribute("data-label", label);

        const text = cleanText(cell);
        const hasInteractive = Boolean(cell.querySelector("a, button, img, svg"));
        if (!text && !hasInteractive) {
          cell.dataset.empty = "true";
        }

        if (/^nome$/i.test(label)) {
          cell.classList.add("sigaa-ux-cursos-col-nome");
        } else if (/sede/i.test(label)) {
          cell.classList.add("sigaa-ux-cursos-col-sede");
        } else if (/modalidade/i.test(label)) {
          cell.classList.add("sigaa-ux-cursos-col-mod");
        } else if (/grau/i.test(label)) {
          cell.classList.add("sigaa-ux-cursos-col-grau");
        } else if (/n[ií]vel/i.test(label)) {
          cell.classList.add("sigaa-ux-cursos-col-nivel");
        } else if (/coordenador/i.test(label)) {
          cell.classList.add("sigaa-ux-cursos-col-coord");
        }
      });

      const actionCell = cells[cells.length - 1];
      const actionLink = actionCell ? actionCell.querySelector("a") : null;
      if (actionCell && actionLink) {
        actionCell.classList.add("sigaa-ux-cursos-col-action");
        const title = actionLink.getAttribute("title") || "Visualizar Página do Curso";
        actionLink.classList.add("sigaa-ux-cursos-action-btn");
        actionLink.setAttribute("title", title);
        actionLink.setAttribute("aria-label", title);
        const textSpan = document.createElement("span");
        textSpan.className = "sigaa-ux-cursos-action-text";
        textSpan.textContent = "Ver curso";
        actionLink.replaceChildren(
          makeIcon("externalLink", "sigaa-ux-cursos-action-icon"),
          textSpan
        );
      }
    });
  }

  // 5. Botão Voltar ao menu principal
  const homeLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (homeLink && !homeLink.querySelector(".sigaa-ux-cursos-back-icon")) {
    const wrap = homeLink.parentElement;
    if (wrap && wrap !== corpo) wrap.classList.add("sigaa-ux-cursos-back-wrap");
    homeLink.classList.add("sigaa-ux-cursos-back-link");
    const label = cleanText(homeLink).replace(/[«<]+/g, "").trim() || "Voltar ao menu principal";
    const span = document.createElement("span");
    span.textContent = label.charAt(0).toUpperCase() + label.slice(1);
    homeLink.replaceChildren(makeIcon("home", "sigaa-ux-cursos-back-icon"), span);
  }

  // 6. Limpar <br> espaçadores soltos
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
