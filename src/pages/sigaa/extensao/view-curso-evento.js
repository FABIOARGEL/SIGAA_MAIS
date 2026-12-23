/* SIGAA MAIS — Extensão · Visualização da Ação de Extensão (Público / Área Interna)
   Enriquece cabeçalho, ficha da ação (table.visualizacao), seções de texto,
   equipe e galeria de fotos com responsividade mobile e acessibilidade. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const viewForm = document.querySelector('form[action*="/extensao/viewDadosCursoEvento.jsf"]');
  const isViewCursoEvento =
    (window.location.pathname.includes("/extensao/viewDadosCursoEvento.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    (window.location.pathname.includes("/extensao/visualizacaoAcaoExtensao/") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(viewForm);

  if (!isViewCursoEvento) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-extensao-view-curso-active")) return;

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-extensao-view-curso-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional público (#cabecalho) ────────────────────────
  const header = safeQuery("#cabecalho");
  if (header) {
    header.classList.add("sigaa-ux-public-header");
    header.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const ident = header.querySelector("#identificacao");
    if (ident) {
      ident.classList.add("sigaa-ux-public-ident");
      if (!ident.querySelector(".sigaa-ux-brand-mark")) {
        ident.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
      }
      const homeLink = ident.querySelector("#home");
      if (homeLink && !homeLink.textContent.trim()) {
        homeLink.setAttribute("aria-label", "Página inicial do SIGAA Público");
      }
    }

    const menuInfo = header.querySelector("#menu_info");
    if (menuInfo) {
      menuInfo.classList.add("sigaa-ux-public-tools");
      menuInfo.querySelectorAll("a").forEach((link) => {
        link.classList.add("sigaa-ux-public-tool-link");
      });
    }
  }

  // ── 2. Área principal e tabela de visualização ─────────────────────────────
  const bodyWrap = safeQuery("#corpo");
  if (bodyWrap) {
    bodyWrap.classList.add("sigaa-ux-view-body");
  }

  const mainTable = safeQuery("#corpo table.visualizacao");
  if (mainTable && !mainTable.closest(".sigaa-ux-table-scroll")) {
    const wrapper = document.createElement("div");
    wrapper.className = "sigaa-ux-table-scroll";
    mainTable.parentNode.insertBefore(wrapper, mainTable);
    wrapper.appendChild(mainTable);
  }

  // ── 3. Agrupamento dos cards de Membros da Equipe ─────────────────────────
  const teamTables = Array.from(document.querySelectorAll("#corpo table.equipeProjeto"));
  if (teamTables.length > 0) {
    const firstTeam = teamTables[0];
    if (!firstTeam.closest(".sigaa-ux-team-grid")) {
      const grid = document.createElement("div");
      grid.className = "sigaa-ux-team-grid";
      firstTeam.parentNode.insertBefore(grid, firstTeam);
      teamTables.forEach((tbl) => {
        tbl.removeAttribute("align");
        grid.appendChild(tbl);
      });
    }
  }

  // ── 4. Link de retorno (<< voltar) e rodapé ────────────────────────────────
  const backLink = document.querySelector('#corpo a[href*="history.go(-1)"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.textContent = "Voltar";
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-extensao-footer");
})();
