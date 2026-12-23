(() => {
  "use strict";
  if (!document.body.classList.contains("sigaa-ux-sipac-public-active")) return;

  const api = window.SigaaUX && window.SigaaUX.SipacPublic;
  if (!api) return;

  const panel = document.getElementById("p-boletins");
  if (panel) {
    panel.dataset.sigaaUxMenuModule = "boletins";
    panel.querySelectorAll("a").forEach((link, idx) => {
      if (link.dataset.sigaaUxBoletimBtn === "1") return;
      link.dataset.sigaaUxBoletimBtn = "1";

      const nestedH3 = link.querySelector("h3");
      if (nestedH3) {
        link.parentNode.insertBefore(nestedH3, link);
      }

      const text = api.cleanText(link);
      const iconKey =
        idx === 0 ? "fileText" : idx === 1 ? "list" : "research";
      link.classList.add("sigaa-ux-sipac-pub-action-btn");
      link.textContent = "";
      link.append(api.makeIcon(iconKey, ""), document.createTextNode(text));
    });
  }

  // Subpágina visualizaBoletins.do
  const corpo = document.getElementById("corpo");
  const blueTable = corpo && corpo.querySelector("table.blue");
  if (corpo && blueTable) {
    blueTable.removeAttribute("style");
    const caption = blueTable.querySelector("caption");
    if (caption) caption.removeAttribute("style");

    const outerCell = blueTable.parentElement && blueTable.parentElement.closest("td");
    const gridTable = outerCell && outerCell.closest('table[width="100%"]');
    if (gridTable && gridTable !== blueTable) {
      gridTable.classList.add("sigaa-ux-sipac-pub-boletins-grid");
      const centerWrap = gridTable.closest('div[align="center"]');
      if (centerWrap) centerWrap.classList.add("sigaa-ux-sipac-pub-boletins-wrap");
      const sidebarCell = gridTable.querySelector(":scope > tbody > tr > td:last-child");
      if (sidebarCell && sidebarCell.querySelector(".topico")) {
        sidebarCell.classList.add("sigaa-ux-sipac-pub-boletins-sidebar");
        sidebarCell.querySelectorAll("a").forEach((a) => {
          a.removeAttribute("style");
          if (a.dataset.sigaaUxBoletimSideBtn === "1") return;
          a.dataset.sigaaUxBoletimSideBtn = "1";
          const label = api.cleanText(a);
          a.classList.add("sigaa-ux-sipac-pub-action-btn", "sigaa-ux-sipac-pub-sidebar-btn");
          a.textContent = "";
          a.append(api.makeIcon("research", ""), document.createTextNode(label));
        });
      }
    }
  }
  // Subpágina consultarInformativos.do
  if (corpo) {
    const form = corpo.querySelector('form[name="solicitacaoInformativoForm"]');
    if (form) {
      const cap = form.querySelector("table.formulario > caption[style]");
      if (cap) cap.removeAttribute("style");
      const lastActionCell = form.querySelector('table.formulario tr:last-child td[colspan="2"][align="center"]');
      if (lastActionCell) {
        lastActionCell.classList.add("sigaa-ux-sipac-pub-form-actions");
      }
      const backCenter = corpo.querySelector('center a[href*="visualizaBoletins.do"]');
      if (backCenter && backCenter.parentElement) {
        const centerEl = backCenter.parentElement;
        centerEl.className = "sigaa-ux-sipac-pub-back-bar";
        backCenter.classList.add("sigaa-ux-sipac-pub-back-btn");
        const label = api.cleanText(backCenter) || "Listar Boletins";
        backCenter.textContent = "";
        backCenter.append(api.makeIcon("list", ""), document.createTextNode(label));
      }
    }
  }
})();
