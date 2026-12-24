/* SIGAA MAIS — SIGEventos · Gerenciar Minhas Submissões
   (/sigeventos/interno/submissoes/listaMinhasSubmissoes.xhtml e forwards)
   Padroniza filtros, ações, listagem, estado vazio e diálogos PrimeFaces. */

(() => {
  "use strict";

  const form =
    document.getElementById("formGerenciaMinhasSubmissoes") ||
    document.getElementById("formGerenciaMinhasInscricoes") ||
    document.getElementById("formListaEventos");
  if (!form) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeventosSubmissoesInit === "1") return;
  body.dataset.sigaaUxSigeventosSubmissoesInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeventosShell || !UX.SigeventosShell.init("sigaa-ux-sigeventos-submissoes-active")) {
    return;
  }

  const Icons = UX.Icons;
  function makeIcon(key, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(key, className);
    }
    const span = document.createElement("span");
    if (className) span.className = className;
    return span;
  }

  const content = document.getElementById("conteudo");
  if (!content) return;

  const heading = content.querySelector(":scope > h2");
  if (heading) heading.classList.add("sigaa-ux-sigeventos-page-title");

  // ── 0. Limpeza da descrição da operação (.descricaoOperacao) ───────────────
  const notice = content.querySelector(".descricaoOperacao");
  if (notice) {
    notice.querySelectorAll("strong").forEach((strong) => {
      const text = strong.textContent || "";
      if (/^=+\s*.*\s*=+$/.test(text.trim())) {
        strong.textContent = text.replace(/^=+\s*|\s*=+$/g, "").trim();
        strong.classList.add("sigaa-ux-sigeventos-notice-subheading");
        const p = strong.closest("p");
        if (p) p.removeAttribute("style");
      }
    });
  }

  // ── 1. Tabela de Filtros ───────────────────────────────────────────────────
  const filterTable = form.querySelector("table.formulario");
  if (filterTable) {
    filterTable.removeAttribute("style");
    filterTable.classList.add("sigaa-ux-sigeventos-filter-table");

    filterTable.querySelectorAll("th").forEach((th, idx) => {
      th.removeAttribute("style");
      const row = th.closest("tr");
      const input =
        th.nextElementSibling &&
        th.nextElementSibling.querySelector('input[type="text"], input[type="checkbox"], select, textarea');
      if (input && !th.querySelector("label")) {
        if (!input.id) input.id = `sigaa-ux-sigeventos-filter-${idx}`;
        const labelText = th.textContent.replace(/:\s*$/, "").trim();
        if (labelText) {
          const labelEl = document.createElement("label");
          labelEl.htmlFor = input.id;
          labelEl.textContent = labelText;
          th.replaceChildren(labelEl);
        }
      }
      if (row && !row.classList.contains("sigaa-ux-filter-row")) {
        row.classList.add("sigaa-ux-filter-row");
      }
    });

    const filterBtn = form.querySelector('button[id$=":cmdButtonFiltrar"]');
    if (filterBtn) {
      filterBtn.classList.add("sigaa-ux-btn-primary", "sigaa-ux-sigeventos-btn-primary");
    }

    // Calendário nativo padrão do projeto (SigaaUX.DOM.attachNativeDatePicker + ícone SVG)
    filterTable.querySelectorAll(".ui-calendar").forEach((calSpan) => {
      const textInput = calSpan.querySelector('input[type="text"]');
      if (!textInput || calSpan.querySelector(".sigaa-ux-sigeventos-date-btn")) return;

      const legacyTrigger = calSpan.querySelector(".ui-datepicker-trigger");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-sigeventos-date-btn";
      btn.setAttribute("aria-label", textInput.title || "Selecionar data");
      btn.appendChild(makeIcon("calendar", "sigaa-ux-sigeventos-date-icon"));
      calSpan.appendChild(btn);

      if (UX.DOM && typeof UX.DOM.attachNativeDatePicker === "function") {
        UX.DOM.attachNativeDatePicker(btn, textInput, legacyTrigger, "-");
      }
    });
  }

  // ── 2. Barra de ações / legenda (.infoAltRem) — substitui PNGs por SVGs ───
  const infoAltRem = form.querySelector(".infoAltRem");
  if (infoAltRem) {
    infoAltRem.removeAttribute("style");

    const iconKeyForSrc = (src) => {
      if (src.includes("adicionar")) return "plus";
      if (src.includes("subevento")) return "layers";
      if (src.includes("view")) return "find";
      if (src.includes("seta")) return "chevronRight";
      if (src.includes("delete")) return "trash";
      if (src.includes("enviar")) return "send";
      if (src.includes("pagamento")) return "wallet";
      if (src.includes("abrir_submissao")) return "fileText";
      if (src.includes("declaracao")) return "fileCheck";
      if (src.includes("certificado")) return "award";
      return "info";
    };

    const actionItems = [];
    const legendItems = [];
    const nodes = Array.from(infoAltRem.childNodes);

    for (let i = 0; i < nodes.length; i += 1) {
      const node = nodes[i];
      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "BR") continue;

      if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "IMG") {
        const src = node.getAttribute("src") || "";
        const iconKey = iconKeyForSrc(src);
        let next = nodes[i + 1];
        if (next && next.nodeType === Node.TEXT_NODE && !next.textContent.trim()) {
          i += 1;
          next = nodes[i + 1];
        }

        if (next && next.nodeType === Node.ELEMENT_NODE && next.tagName === "A") {
          next.classList.add("sigaa-ux-sigeventos-toolbar-btn");
          next.prepend(makeIcon(iconKey, "sigaa-ux-sigeventos-toolbar-icon"));
          actionItems.push(next);
          i += 1;
          continue;
        }

        if (next && next.nodeType === Node.TEXT_NODE) {
          const label = (next.textContent || "").replace(/^\s*:\s*/, "").replace(/\s+/g, " ").trim();
          if (label) {
            const item = document.createElement("span");
            item.className = "sigaa-ux-sigeventos-legend-item";
            item.append(
              makeIcon(iconKey, "sigaa-ux-sigeventos-legend-icon"),
              document.createTextNode(label)
            );
            legendItems.push(item);
          }
          i += 1;
          continue;
        }
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "A") {
        node.classList.add("sigaa-ux-sigeventos-toolbar-btn");
        actionItems.push(node);
      }
    }

    if (actionItems.length && legendItems.length) {
      infoAltRem.classList.add("sigaa-ux-sigeventos-toolbar");
      infoAltRem.replaceChildren(...actionItems);
      const legendBox = document.createElement("div");
      legendBox.className = "sigaa-ux-sigeventos-legend";
      legendBox.append(...legendItems);
      infoAltRem.after(legendBox);
    } else if (actionItems.length) {
      infoAltRem.classList.add("sigaa-ux-sigeventos-toolbar");
      infoAltRem.replaceChildren(...actionItems);
    } else if (legendItems.length) {
      infoAltRem.classList.add("sigaa-ux-sigeventos-legend");
      infoAltRem.replaceChildren(...legendItems);
    }
  }

  // ── 3. Listagem de Submissões / Inscrições / Eventos Abertos e Estado Vazio ─
  const listingTable = form.querySelector("table.listagem");
  if (listingTable) {
    listingTable.removeAttribute("style");
    listingTable.classList.add("sigaa-ux-sigeventos-listagem");

    // Estado vazio ("Não existe submissões..." / "Não existem eventos..." / "Não existem inscrições...")
    listingTable.querySelectorAll("td").forEach((td) => {
      if (
        /n[aã]o existem?\s+(submiss[oõ]es|eventos|inscri[cç][oõ]es)/i.test(td.textContent || "") &&
        !td.querySelector(".sigaa-ux-sigeventos-empty-state")
      ) {
        td.removeAttribute("style");
        const msg = td.textContent.replace(/\s+/g, " ").trim();
        const iconKey = /inscri/i.test(msg)
          ? "clipboard"
          : /eventos/i.test(msg)
            ? "calendar"
            : "fileText";
        const box = document.createElement("div");
        box.className = "sigaa-ux-sigeventos-empty-state";
        box.append(
          makeIcon(iconKey, "sigaa-ux-sigeventos-empty-icon"),
          document.createTextNode(msg)
        );
        td.replaceChildren(box);
      }
    });

    // Adiciona data-label para cards no mobile quando houver colunas de cabeçalho
    const headers = Array.from(listingTable.querySelectorAll("thead th")).map((th) =>
      th.textContent.replace(/\s+/g, " ").trim()
    );
    if (headers.length) {
      listingTable.querySelectorAll("tbody tr:not(.evento)").forEach((tr) => {
        Array.from(tr.children).forEach((td, idx) => {
          if (td.tagName === "TD" && headers[idx] && !td.getAttribute("data-label")) {
            td.setAttribute("data-label", headers[idx]);
          }
        });
      });
    }

    const cancelBtn = form.querySelector(
      'button[id$=":cancelarListarAssociacao"], button[id$=":cancelar"]'
    );
    if (cancelBtn) {
      cancelBtn.classList.add("sigaa-ux-btn-secondary", "sigaa-ux-sigeventos-btn-secondary");
    }
  }

  // ── 4. Tabelas de visualização em diálogos (Avaliações Recebidas) ──────────
  form.querySelectorAll("table.visualizacao").forEach((visTable) => {
    visTable.querySelectorAll("td.subFormulario").forEach((td) => td.removeAttribute("style"));
    visTable.querySelectorAll("td").forEach((td) => {
      if (/trabalho n[aã]o avaliado/i.test(td.textContent || "")) {
        td.removeAttribute("style");
        td.classList.add("sigaa-ux-sigeventos-empty-inline");
      }
    });
  });
})();
