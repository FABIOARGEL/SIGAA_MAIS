/* SIGAA MAIS — Portal Público · Cursos Abertos
   Rota: /sigaa/public/cursosabertos.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const isRoute = /^\/sigaa\/public\/cursosabertos\.jsf/i.test(path);
  const menuForm = document.getElementById("menuForm");
  const mainForm = document.getElementById("formPrincipal");
  const colEsq = document.getElementById("colEsq");
  const colDir = document.getElementById("colDir");
  const isFormMatch =
    Boolean(mainForm && /cursosabertos\.jsf/i.test(mainForm.getAttribute("action") || "")) ||
    Boolean(menuForm && /cursosabertos\.jsf/i.test(menuForm.getAttribute("action") || ""));

  if (!isRoute && !isFormMatch) return;
  if (!colEsq || !colDir || !document.body) return;
  if (document.body.dataset.sigaaUxPublicCursosAbertos === "1") return;

  document.body.dataset.sigaaUxPublicCursosAbertos = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-cursos-abertos-active");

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

  function ensureViewport() {
    if (!document.querySelector('meta[name="viewport"]')) {
      const meta = document.createElement("meta");
      meta.name = "viewport";
      meta.content = "width=device-width, initial-scale=1";
      document.head.appendChild(meta);
    }
  }

  // 1. Wrapper de 2 colunas para #colEsq e #colDir
  const parent = colEsq.parentNode;
  if (
    parent &&
    !colEsq.contains(colDir) &&
    !colDir.contains(colEsq) &&
    !document.querySelector(".sigaa-ux-ca-layout")
  ) {
    const layout = document.createElement("div");
    layout.className = "sigaa-ux-ca-layout";
    parent.insertBefore(layout, colEsq);
    layout.append(colEsq, colDir);
  }

  // 2. Cabeçalho da coluna lateral + accordion mobile
  function enhanceSidebar() {
    if (colEsq.dataset.sigaaUxCaSidebarReady === "1") return;
    colEsq.dataset.sigaaUxCaSidebarReady = "1";

    const menuPri = colEsq.querySelector("#menu-pri");
    if (menuPri && !colEsq.querySelector(".sigaa-ux-ca-sidebar-head")) {
      if (!menuPri.id) menuPri.id = "menu-pri";

      const header = document.createElement("div");
      header.className = "sigaa-ux-ca-sidebar-head";

      const title = document.createElement("span");
      title.className = "sigaa-ux-ca-sidebar-title";
      const titleText = document.createElement("span");
      titleText.textContent = "Centros e Institutos";
      title.append(makeIcon("building", "sigaa-ux-ca-sidebar-icon"), titleText);

      const toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "sigaa-ux-ca-sidebar-toggle";
      toggle.setAttribute("aria-controls", menuPri.id);
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Mostrar ou ocultar centros e institutos");
      const toggleLabel = document.createElement("span");
      toggleLabel.textContent = "Filtrar";
      toggle.append(toggleLabel, makeIcon("chevronDown", "sigaa-ux-ca-sidebar-chevron"));

      toggle.addEventListener("click", () => {
        const expanded = colEsq.classList.toggle("is-expanded");
        toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
      });

      header.append(title, toggle);
      const targetForm = colEsq.querySelector("#menuForm");
      if (targetForm) {
        colEsq.insertBefore(header, targetForm);
      } else {
        colEsq.prepend(header);
      }
    }

    // Estiliza itens de centro (<dt> a.centro) com ícone
    colEsq.querySelectorAll("#menu-pri dt a.centro").forEach((link) => {
      if (link.dataset.sigaaUxCaCentroReady === "1") return;
      link.dataset.sigaaUxCaCentroReady = "1";
      const dt = link.closest("dt");
      const hasSubmenu = Boolean(dt && dt.nextElementSibling && dt.nextElementSibling.tagName === "DD");
      const text = (link.textContent || "").replace(/\s+/g, " ").trim();
      const label = document.createElement("span");
      label.className = "sigaa-ux-ca-centro-label";
      label.textContent = text;
      link.textContent = "";
      link.append(makeIcon("layers", "sigaa-ux-ca-item-icon"), label);
      if (hasSubmenu) {
        link.classList.add("sigaa-ux-ca-has-sub");
        link.appendChild(makeIcon("chevronDown", "sigaa-ux-ca-sub-chevron"));
      }
    });

    // Estiliza itens de departamento (<dd> li a.departamento) com ícone
    colEsq.querySelectorAll("#menu-pri dd li a.departamento").forEach((link) => {
      if (link.dataset.sigaaUxCaDeptReady === "1") return;
      link.dataset.sigaaUxCaDeptReady = "1";
      const text = (link.textContent || "").replace(/\s+/g, " ").trim();
      const label = document.createElement("span");
      label.className = "sigaa-ux-ca-dept-label";
      label.textContent = text;
      link.textContent = "";
      link.append(makeIcon("chevronRight", "sigaa-ux-ca-dept-icon"), label);
    });

    // Estiliza #home-link (âncora vazia no legado)
    const homeLink = colEsq.querySelector("#home-link a");
    if (homeLink && homeLink.dataset.sigaaUxCaHomeReady !== "1") {
      homeLink.dataset.sigaaUxCaHomeReady = "1";
      homeLink.classList.add("sigaa-ux-ca-home-btn");
      const homeLabel = document.createElement("span");
      homeLabel.textContent = "Portal Público";
      homeLink.textContent = "";
      homeLink.append(makeIcon("home", "sigaa-ux-ca-home-icon"), homeLabel);
    }
  }

  // 3. Título principal + descrição no #colDirCorpo
  function enhanceMainHeader() {
    const corpo = colDir.querySelector("#colDirCorpo") || colDir;
    if (!corpo.querySelector(".sigaa-ux-ca-title")) {
      const h2 = document.createElement("h2");
      h2.className = "sigaa-ux-ca-title";
      const text = document.createElement("span");
      text.textContent = "Cursos Abertos";
      h2.append(makeIcon("globe", "sigaa-ux-ca-title-icon"), text);
      corpo.prepend(h2);
    }

    const desc = corpo.querySelector(".descricaoOperacao");
    if (desc) {
      desc.style.removeProperty("margin");
      desc.style.removeProperty("text-align");
      desc.querySelectorAll("br").forEach((br) => {
        if (br.parentElement === desc) br.remove();
      });
    }

    // Remove <br clear="all"> redundantes que criam buracos verticais
    corpo.querySelectorAll(':scope > br[clear="all"], :scope > br').forEach((br) => {
      br.classList.add("sigaa-ux-ca-spacer-br");
    });
  }

  // 4. Formulário de busca (#formPrincipal)
  function enhanceForm() {
    const form = colDir.querySelector("#formPrincipal");
    if (!form) return;

    const table = form.querySelector("table.formulario");
    if (!table) return;

    table.removeAttribute("width");
    table.style.removeProperty("width");
    table.classList.add("sigaa-ux-ca-form-table");

    // Radio group ("Buscar por:")
    const radioTable = table.querySelector("#formPrincipal\\:tipoBusca");
    if (radioTable && radioTable.dataset.sigaaUxCaRadiosReady !== "1") {
      radioTable.dataset.sigaaUxCaRadiosReady = "1";
      radioTable.classList.add("sigaa-ux-ca-radio-table");
      const sync = () => {
        radioTable.querySelectorAll("td.sigaa-ux-ca-radio-cell").forEach((cell) => {
          const cellInput = cell.querySelector('input[type="radio"]');
          cell.classList.toggle("is-checked", Boolean(cellInput && cellInput.checked));
        });
      };
      radioTable.querySelectorAll("td").forEach((td) => {
        const input = td.querySelector('input[type="radio"]');
        const label = td.querySelector("label");
        if (!input || !label) return;
        td.classList.add("sigaa-ux-ca-radio-cell");
        input.addEventListener("change", sync);
      });
      sync();
    }

    // Remove indentação legada de célula extra de status quando vazia
    table.querySelectorAll("tr").forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length === 2 && !cells[1].querySelector("img")) {
        cells[1].classList.add("sigaa-ux-ca-status-cell");
      }
      if (cells.length === 2 && cells[1].querySelector('[id$="status"]')) {
        cells[1].classList.add("sigaa-ux-ca-status-cell");
        cells[0].setAttribute("colspan", "2");
      }
    });

    // Labels acessíveis para inputs/selects
    const palavraInput = form.querySelector("#formPrincipal\\:palavraChave");
    if (palavraInput && !palavraInput.getAttribute("placeholder")) {
      palavraInput.setAttribute("placeholder", "Ex.: cálculo, programação, ecologia...");
    }

    // Botões do tfoot
    const buscarBtn = form.querySelector("#formPrincipal\\:buscarTurmas");
    if (buscarBtn) buscarBtn.classList.add("sigaa-ux-ca-btn-primary");
    const cancelarBtn = form.querySelector("#formPrincipal\\:cancelar");
    if (cancelarBtn) cancelarBtn.classList.add("sigaa-ux-ca-btn-secondary");
  }

  // 5. Tabela de resultados (quando exibida após busca/seleção)
  function enhanceResults() {
    colDir.querySelectorAll("table.listagem").forEach((table) => {
      if (table.dataset.sigaaUxCaListReady === "1") return;
      table.dataset.sigaaUxCaListReady = "1";
      table.removeAttribute("width");
      table.classList.add("sigaa-ux-ca-results-table");

      table.querySelectorAll("td.turma a").forEach((link) => {
        if (link.querySelector("svg")) return;
        link.classList.add("sigaa-ux-ca-turma-link");
        link.prepend(makeIcon("bookOpen", "sigaa-ux-ca-turma-icon"));
      });
    });
  }

  ensureViewport();
  enhanceSidebar();
  enhanceMainHeader();
  enhanceForm();
  enhanceResults();

  // Reaplica aprimoramentos após atualizações AJAX (A4J/RichFaces)
  let observerTimer = null;
  const observer = new MutationObserver(() => {
    window.clearTimeout(observerTimer);
    observerTimer = window.setTimeout(() => {
      enhanceForm();
      enhanceResults();
    }, 60);
  });
  observer.observe(colDir, { childList: true, subtree: true });
})();
