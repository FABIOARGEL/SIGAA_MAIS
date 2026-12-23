/* SIGAA MAIS — Biblioteca · Popups Públicos (Formatos Bibliográficos / MARC)
   Escopo: /sigaa/public/biblioteca/paginaPublicaVisualizaFormatosBibliograficoTitulo.jsf
           /sigaa/public/biblioteca/informacoesMarcTitulo.jsf */
(() => {
  "use strict";

  const path = window.location.pathname || "";
  const isFormatsPopup = path.includes("paginaPublicaVisualizaFormatosBibliograficoTitulo.jsf");
  const isMarcPopup = path.includes("informacoesMarcTitulo.jsf");
  if (!isFormatsPopup && !isMarcPopup) return;

  const content = document.getElementById("conteudo-popup");
  if (!content) return;

  if (document.body.dataset.sigaaUxBibliotecaPopupInit === "1") return;
  document.body.dataset.sigaaUxBibliotecaPopupInit = "1";

  const { makeIcon } = window.SigaaUX.Icons;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-biblioteca-popup-active");
  if (isFormatsPopup) document.body.classList.add("sigaa-ux-biblioteca-popup-formats");
  if (isMarcPopup) document.body.classList.add("sigaa-ux-biblioteca-popup-marc");

  if (!document.querySelector('meta[name="viewport"]')) {
    const meta = document.createElement("meta");
    meta.name = "viewport";
    meta.content = "width=device-width, initial-scale=1";
    document.head.appendChild(meta);
  }

  // ── 1. Formatos Bibliográficos e Ficha Catalográfica ───────────────────────
  if (isFormatsPopup) {
    content.querySelectorAll(":scope > div").forEach((div) => {
      const style = div.getAttribute("style") || "";
      if (div.classList.contains("naoImprimir")) {
        div.classList.add("sigaa-ux-popup-ruler");
        return;
      }
      if (style.includes("12.5cm") && style.includes("border")) {
        div.classList.add("sigaa-ux-popup-catalog-card");
        return;
      }
      if (style.includes("border") && style.includes("80%")) {
        div.classList.add("sigaa-ux-popup-ref-box");
      }
    });
  }

  // ── 2. Dados MARC do Título ────────────────────────────────────────────────
  if (isMarcPopup) {
    const tabsBar = content.querySelector(".divlinkSimulaAbas");
    if (tabsBar) {
      tabsBar.classList.add("sigaa-ux-popup-marc-tabs");
      tabsBar.setAttribute("role", "navigation");
      tabsBar.setAttribute("aria-label", "Visualização MARC");
      const search = window.location.search || "";
      const isPublicTab = search.includes("exibirPaginaDadosMarcPublico=true");
      tabsBar.querySelectorAll("a").forEach((link) => {
        const onclick = link.getAttribute("onclick") || "";
        const isPublicLink = onclick.includes("exibirPaginaDadosMarcPublico");
        if (
          link.classList.contains("linkSimulaAbasSelecionadas") ||
          (isPublicTab && isPublicLink) ||
          (!isPublicTab && !isPublicLink)
        ) {
          link.classList.add("sigaa-ux-popup-tab-active");
          link.setAttribute("aria-current", "page");
        }
      });
    }

    const marcTable = content.querySelector("table.tabelaTransparete");
    if (marcTable) {
      marcTable.classList.add("sigaa-ux-popup-marc-table");
      marcTable.querySelectorAll("tbody tr").forEach((row) => {
        const tagCell = row.querySelector("th, td:first-child");
        const valCell = row.querySelector("td:last-child");
        if (tagCell) tagCell.classList.add("sigaa-ux-marc-tag");
        if (valCell && valCell !== tagCell) valCell.classList.add("sigaa-ux-marc-value");
      });
    }
  }

  // ── 3. Botão Fechar e Rodapé ───────────────────────────────────────────────
  const closeLink = document.getElementById("close");
  if (closeLink) {
    closeLink.classList.add("sigaa-ux-popup-close-btn");
    closeLink.setAttribute("aria-label", "Fechar janela");
    const img = closeLink.querySelector("img");
    if (img) img.remove();
    if (!closeLink.querySelector(".sigaa-ux-close-icon")) {
      closeLink.prepend(makeIcon("arrowLeft", "sigaa-ux-close-icon"));
      const span = document.createElement("span");
      span.textContent = "Fechar";
      closeLink.appendChild(span);
    }
  }

  const footer = document.getElementById("rodape");
  if (footer) footer.classList.add("sigaa-ux-popup-footer");
})();
