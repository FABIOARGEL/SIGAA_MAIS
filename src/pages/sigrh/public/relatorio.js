(() => {
  "use strict";

  const HOST = window.location.hostname;
  if (HOST !== "sigrh.ufopa.edu.br") return;

  const relatorio = document.querySelector(
    "#relatorio-paisagem-container, #relatorio-container, #relatorio"
  );
  if (!relatorio) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigrhRelatorioInit === "1") return;
  body.dataset.sigaaUxSigrhRelatorioInit = "1";

  document.documentElement.classList.add("sigaa-ux-document");
  body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-relatorio-active");

  const UX = window.SigaaUX || {};
  const Icons = UX.Icons;
  const Preferences = UX.Preferences;

  if (Preferences && typeof Preferences.init === "function") {
    Preferences.init();
  }

  function makeIcon(name, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(name, className);
    }
    return document.createTextNode("");
  }

  // Constrói cabeçalho institucional moderno preservando dados de emissão
  const cabecalho = document.getElementById("relatorio-cabecalho");
  if (cabecalho && !cabecalho.querySelector(".sigaa-ux-report-header")) {
    const dataAtualEl = cabecalho.querySelector(".dataAtual");
    const emitidoText = dataAtualEl ? dataAtualEl.textContent.trim() : "";

    const headerBar = document.createElement("div");
    headerBar.className = "sigaa-ux-report-header";

    const brandGroup = document.createElement("div");
    brandGroup.className = "sigaa-ux-report-brand";

    const brandMark = document.createElement("span");
    brandMark.className = "sigaa-ux-report-brand-mark";
    brandMark.setAttribute("aria-hidden", "true");
    brandMark.appendChild(makeIcon("brand", "sigaa-ux-report-brand-svg"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-report-brand-text";

    const titleSpan = document.createElement("span");
    titleSpan.className = "sigaa-ux-report-brand-title";
    titleSpan.textContent = "UFOPA · SIGRH";

    const subSpan = document.createElement("span");
    subSpan.className = "sigaa-ux-report-brand-sub";
    subSpan.textContent = emitidoText || "Sistema Integrado de Gestão de Recursos Humanos";

    brandText.appendChild(titleSpan);
    brandText.appendChild(subSpan);
    brandGroup.appendChild(brandMark);
    brandGroup.appendChild(brandText);

    const actionsGroup = document.createElement("div");
    actionsGroup.className = "sigaa-ux-report-actions naoImprimir";

    const btnVoltar = document.createElement("button");
    btnVoltar.type = "button";
    btnVoltar.className = "sigaa-ux-report-btn sigaa-ux-report-btn--ghost";
    btnVoltar.setAttribute("aria-label", "Voltar para a página anterior");
    btnVoltar.appendChild(makeIcon("arrowLeft", "sigaa-ux-report-btn-icon"));
    const spanVoltar = document.createElement("span");
    spanVoltar.textContent = "Voltar";
    btnVoltar.appendChild(spanVoltar);
    btnVoltar.addEventListener("click", () => {
      window.history.back();
    });

    const btnImprimir = document.createElement("button");
    btnImprimir.type = "button";
    btnImprimir.className = "sigaa-ux-report-btn sigaa-ux-report-btn--primary";
    btnImprimir.setAttribute("aria-label", "Imprimir relatório");
    btnImprimir.appendChild(makeIcon("printer", "sigaa-ux-report-btn-icon"));
    const spanImprimir = document.createElement("span");
    spanImprimir.textContent = "Imprimir";
    btnImprimir.appendChild(spanImprimir);
    btnImprimir.addEventListener("click", () => {
      window.print();
    });

    actionsGroup.appendChild(btnVoltar);
    actionsGroup.appendChild(btnImprimir);

    headerBar.appendChild(brandGroup);
    headerBar.appendChild(actionsGroup);
    cabecalho.appendChild(headerBar);
  }

  // Envolve tabelas de relatório e adiciona data-label para cards no mobile
  const tables = Array.from(
    document.querySelectorAll(
      "#relatorio table.tabelaRelatorioBorda, #relatorio table.tabelaRelatorio, #relatorio-paisagem-container table.tabelaRelatorioBorda, #relatorio-paisagem-container table.tabelaRelatorio"
    )
  );

  tables.forEach((table) => {
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrapper = document.createElement("div");
      wrapper.className = "sigaa-ux-table-scroll";
      table.parentNode.insertBefore(wrapper, table);
      wrapper.appendChild(table);
    }

    const headerCells = Array.from(table.querySelectorAll("thead th"));
    const headers = headerCells.map((th) => th.textContent.replace(/\s+/g, " ").trim());

    if (headers.length > 0) {
      const rows = Array.from(table.querySelectorAll("tbody tr"));
      rows.forEach((tr) => {
        const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
        cells.forEach((td, idx) => {
          if (td.hasAttribute("colspan") && Number(td.getAttribute("colspan")) > 1) {
            return;
          }
          const label = headers[idx] || "";
          if (label) {
            td.setAttribute("data-label", label);
          }
          // Marca células indentadas para estilização apenas em tela (preserva original na impressão)
          if (td.style && td.style.paddingLeft) {
            td.dataset.sigaaUxIndented = "1";
          }
        });
      });
    }
  });

  // Limpa rodapé do relatório e substitui print.gif por SVG
  const rodape = document.getElementById("relatorio-rodape");
  if (rodape) {
    const printImgs = Array.from(rodape.querySelectorAll('img[src*="print"]'));
    printImgs.forEach((img) => {
      const link = img.closest("a");
      const icon = makeIcon("printer", "sigaa-ux-report-footer-icon");
      if (link) {
        link.setAttribute("aria-label", "Imprimir relatório");
        img.replaceWith(icon);
      } else {
        img.remove();
      }
    });
  }
  // Preserva 100% o layout original do SIGRH ao imprimir (Imprimir ou Ctrl+P)
  let savedTheme = null;
  window.addEventListener("beforeprint", () => {
    savedTheme = document.documentElement.getAttribute("data-sigaa-ux-theme");
    if (savedTheme) {
      document.documentElement.removeAttribute("data-sigaa-ux-theme");
    }
    document.documentElement.classList.remove("sigaa-ux-document");
    body.classList.remove("sigaa-ux-active", "sigaa-ux-sigrh-relatorio-active");
  });
  window.addEventListener("afterprint", () => {
    if (savedTheme) {
      document.documentElement.setAttribute("data-sigaa-ux-theme", savedTheme);
      savedTheme = null;
    }
    document.documentElement.classList.add("sigaa-ux-document");
    body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-relatorio-active");
  });
})();
