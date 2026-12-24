/* SIGAA MAIS — SIGEleição · Eleições Abertas (/sigeleicao/votacao/votacoes_abertas.jsf)
   Preserva 100% dos forms, jsfcljs e ViewState. */

(() => {
  "use strict";

  const form = document.querySelector(
    'form#formEscolheVotacao, form[action*="/votacao/votacoes_abertas"]'
  );
  if (!form) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeleicaoVotacoesInit === "1") return;
  body.dataset.sigaaUxSigeleicaoVotacoesInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeleicaoShell || !UX.SigeleicaoShell.init("sigaa-ux-sigeleicao-votacoes-active")) {
    return;
  }

  const Icons = UX.Icons;
  function makeIcon(name, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(name, className);
    }
    return document.createTextNode("");
  }

  const content = document.getElementById("conteudo");
  if (!content) return;

  // Breadcrumb limpo (sem icones extras no titulo)
  const heading = content.querySelector(":scope > h2, form > h2");
  if (heading) heading.classList.add("sigaa-ux-sigeleicao-votacoes-title");

  // Limpa <br> espacadores dentro do form e descricaoOperacao
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.classList.add("sigaa-ux-sigeleicao-br-hidden");
  });

  const desc = form.querySelector(".descricaoOperacao");
  if (desc) {
    desc.querySelectorAll("br").forEach((br) => br.remove());
  }

  // Legenda .infoAltRem (view.gif e seta.png -> SVGs)
  const infoAlt = form.querySelector(".infoAltRem");
  if (infoAlt) {
    infoAlt.removeAttribute("style");

    const items = [];
    const viewImg = infoAlt.querySelector('img[src*="view"]');
    const setaImg = infoAlt.querySelector('img[src*="seta"]');

    if (viewImg) {
      items.push({
        icon: "fileText",
        text: "Visualizar Resultado Final da Eleição",
        primary: false,
      });
    }
    if (setaImg) {
      items.push({
        icon: "check",
        text: "Votar / Visualizar Comprovante de Votação",
        primary: true,
      });
    }

    if (items.length) {
      infoAlt.replaceChildren(
        ...items.map((item) => {
          const span = document.createElement("span");
          span.className = item.primary
            ? "sigaa-ux-sigeleicao-legend-item is-primary"
            : "sigaa-ux-sigeleicao-legend-item";
          span.append(
            makeIcon(item.icon, "sigaa-ux-sigeleicao-legend-icon"),
            document.createTextNode(item.text)
          );
          return span;
        })
      );
    }
  }

  // Tabela Lista de Eleicoes Abertas
  const table = form.querySelector("table.formulario");
  if (!table) return;

  table.removeAttribute("style");
  table.removeAttribute("width");

  if (!table.closest(".sigaa-ux-table-scroll")) {
    const scrollWrap = document.createElement("div");
    scrollWrap.className = "sigaa-ux-table-scroll";
    table.parentNode.insertBefore(scrollWrap, table);
    scrollWrap.appendChild(table);
  }

  const headCells = Array.from(table.querySelectorAll("thead th"));
  const colLabels = headCells.map((th, idx) => {
    th.removeAttribute("style");
    th.removeAttribute("width");
    const txt = (th.textContent || "").replace(/\s+/g, " ").trim();
    if (txt) return txt;
    return idx === 3 ? "Resultado" : idx === 4 ? "Votação" : "";
  });

  table.querySelectorAll("tbody tr").forEach((tr) => {
    tr.removeAttribute("onmouseover");
    tr.removeAttribute("onmouseout");
    tr.style.removeProperty("background-color");

    const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
    tds.forEach((td, idx) => {
      td.removeAttribute("width");
      td.removeAttribute("style");

      if (colLabels[idx]) td.setAttribute("data-label", colLabels[idx]);
      if (idx === 1 || idx === 2) td.classList.add("sigaa-ux-sigeleicao-date-cell");

      // Coluna 4: Resultado Final (view.gif)
      const viewImg = td.querySelector('img[src*="view"]');
      if (viewImg) {
        const link = viewImg.closest("a");
        if (link) {
          const title =
            viewImg.getAttribute("alt") ||
            link.getAttribute("title") ||
            "Visualizar Resultado Final da Eleição";
          link.classList.add("sigaa-ux-sigeleicao-result-btn");
          link.setAttribute("aria-label", title);
          link.setAttribute("title", title);
          viewImg.remove();
          link.replaceChildren(
            makeIcon("fileText", "sigaa-ux-sigeleicao-action-icon"),
            Object.assign(document.createElement("span"), {
              className: "sigaa-ux-sigeleicao-action-text",
              textContent: "Resultado",
            })
          );
        }
      } else if (idx === 3 && !td.textContent.trim()) {
        td.classList.add("is-empty-cell");
      }

      // Coluna 5: Votar / Comprovante (seta.png)
      const setaImg = td.querySelector('img[src*="seta"]');
      if (setaImg) {
        const link = setaImg.closest("a");
        if (link) {
          const title =
            link.getAttribute("title") ||
            setaImg.getAttribute("alt") ||
            "Votar / Visualizar Comprovante de Votação";
          link.removeAttribute("style");
          link.classList.add("sigaa-ux-sigeleicao-vote-action");
          link.setAttribute("aria-label", title);
          setaImg.remove();
          link.replaceChildren(
            makeIcon("check", "sigaa-ux-sigeleicao-action-icon"),
            Object.assign(document.createElement("span"), {
              className: "sigaa-ux-sigeleicao-action-text",
              textContent: "Votar",
            }),
            makeIcon("chevronRight", "sigaa-ux-sigeleicao-action-arrow")
          );
        }
      }
    });
  });
})();
