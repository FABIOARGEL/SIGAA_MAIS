/* SIGAA MAIS — Portal Público · Visualização do Projeto de Pesquisa
   Rotas: /sigaa/public/pesquisa/consulta_projetos.jsf (forward) e /sigaa/public/pesquisa/view.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  const viewTable = corpo.querySelector("table.visualizacao");
  if (!viewTable) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("form");
  const isFormMatch = Boolean(form && /\/pesquisa\/view\.jsf/i.test(form.getAttribute("action") || ""));
  const h2 = corpo.querySelector(":scope > h2");
  const isTitleMatch = Boolean(h2 && /visualiza[çc][ãa]o\s+do\s+projeto\s+de\s+pesquisa/i.test(h2.textContent || ""));
  const isRoute = /\/sigaa\/public\/pesquisa\/(consulta_projetos|view)\.jsf/i.test(path);

  if (!isFormMatch && !(isRoute && isTitleMatch)) return;
  if (document.body.dataset.sigaaUxPublicPesquisaView === "1") return;

  document.body.dataset.sigaaUxPublicPesquisaView = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-pesquisa-view-active");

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
  if (h2 && !h2.querySelector(".sigaa-ux-pesq-view-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-pesq-view-title");
    h2.textContent = "";
    h2.append(makeIcon("research", "sigaa-ux-pesq-view-title-icon"), label);
  }

  // 2. Tabela principal (table.visualizacao)
  viewTable.classList.add("sigaa-ux-pesq-view-table");
  viewTable.querySelectorAll("th[width], td[width]").forEach((el) => el.removeAttribute("width"));
  viewTable.querySelectorAll("tr").forEach((tr) => {
    Array.from(tr.children).forEach((cell) => {
      if ((cell.tagName === "TH" || cell.tagName === "TD") && !clean(cell.textContent) && !cell.querySelector("*")) {
        cell.classList.add("sigaa-ux-empty-cell");
      }
    });
  });

  // 3. Seções Descrição e Membros da Equipe
  const targetForm = form || corpo;
  targetForm.querySelectorAll(":scope > h4").forEach((heading) => {
    heading.classList.add("sigaa-ux-pesq-section-title");
    const next = heading.nextElementSibling;
    if (next && next.tagName === "P") {
      next.classList.add("sigaa-ux-pesq-desc-box");
    }
  });

  const teamTables = Array.from(targetForm.querySelectorAll("table.equipeProjeto, table#tbEquipe"));
  if (teamTables.length > 0) {
    if (!targetForm.querySelector(".sigaa-ux-team-grid")) {
      const grid = document.createElement("div");
      grid.className = "sigaa-ux-team-grid";
      teamTables[0].parentNode.insertBefore(grid, teamTables[0]);
      teamTables.forEach((tbl) => grid.appendChild(tbl));
    }

    teamTables.forEach((teamTable) => {
      teamTable.removeAttribute("align");
      teamTable.classList.add("sigaa-ux-pesq-team-table");

      teamTable.querySelectorAll("td.foto").forEach((fotoCell) => {
        const img = fotoCell.querySelector("img");
        if (img && /no_picture/i.test(img.getAttribute("src") || "")) {
          const avatar = document.createElement("div");
          avatar.className = "sigaa-ux-team-avatar";
          avatar.appendChild(makeIcon("user", "sigaa-ux-team-avatar-icon"));
          fotoCell.textContent = "";
          fotoCell.appendChild(avatar);
        }
      });

      teamTable.querySelectorAll("td.descricao").forEach((descCell) => {
        const font = descCell.querySelector("font");
        if (font) {
          const fontText = clean(font.textContent).toUpperCase();
          if (fontText && descCell.textContent.toUpperCase().replace(/\s+/g, " ").includes(`TIPO : ${fontText}`) ||
              descCell.textContent.toUpperCase().replace(/\s+/g, " ").includes(`TIPO: ${fontText}`)) {
            font.remove();
          }
        }
        Array.from(descCell.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && /Tipo\s*:/i.test(node.textContent || "")) {
            node.textContent = node.textContent
              .replace(/Tipo\s*:/i, "Tipo:")
              .replace(/Tipo:\s*([A-ZÀ-Ú-]+)\s+\1/i, "Tipo: $1");
          }
        });
      });

      teamTable.querySelectorAll("a.email").forEach((emailLink) => {
        emailLink.classList.add("sigaa-ux-team-email");
        if (!emailLink.querySelector(".sigaa-ux-team-email-icon")) {
          const text = clean(emailLink.textContent) || "Entre em contato";
          emailLink.textContent = "";
          const span = document.createElement("span");
          span.textContent = text;
          emailLink.append(makeIcon("mailOpen", "sigaa-ux-team-email-icon"), span);
        }
      });
    });
  }

  // 4. Link de retorno (<< voltar)
  const backLink = corpo.querySelector('a[href*="history.go"], a[href*="/sigaa/public/home.jsf"]');
  if (backLink && backLink.parentElement) {
    const bar = backLink.parentElement;
    bar.removeAttribute("style");
    bar.removeAttribute("align");
    bar.classList.add("sigaa-ux-back-bar");
    backLink.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    const text = clean(backLink.textContent).replace(/^[«<]+\s*/, "");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = text ? text.charAt(0).toUpperCase() + text.slice(1) : "Voltar";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
