/* SIGAA MAIS — Portal Público · Consulta Pública de Registros de Diplomas
   Rota: /sigaa/public/diploma/consulta_publica.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  const path = window.location.pathname || "";
  const form = document.getElementById("form");
  const viewTable = corpo.querySelector("table.visualizacao");
  const isFormMatch = Boolean(
    form && /\/diploma\/consulta_publica\.jsf/i.test(form.getAttribute("action") || "")
  );
  const isRoute = /\/sigaa\/public\/diploma\/consulta_publica\.jsf/i.test(path) && Boolean(form || viewTable);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicDiploma === "1") return;

  document.body.dataset.sigaaUxPublicDiploma = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-diploma-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const DOM = window.SigaaUX && window.SigaaUX.DOM;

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

  function wrapLegacyIconWithSvg(img, iconName, wrapperClass, titleText) {
    if (!img || img.closest(".sigaa-ux-icon-trigger")) return null;
    const trigger = document.createElement("span");
    trigger.className = `sigaa-ux-icon-trigger ${wrapperClass}`;
    if (titleText) trigger.setAttribute("title", titleText);
    img.parentNode.insertBefore(trigger, img);
    trigger.appendChild(makeIcon(iconName, "sigaa-ux-trigger-svg"));
    img.classList.add("sigaa-ux-legacy-hitbox");
    trigger.appendChild(img);
    return trigger;
  }

  // 1. Título principal com ícone graduation
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-diploma-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-diploma-title");
    h2.textContent = "";
    h2.append(makeIcon("graduation", "sigaa-ux-diploma-title-icon"), label);
  }

  // 2. Formulário de busca
  const searchTable = form ? form.querySelector("table.formulario") : null;
  if (searchTable) {
    searchTable.style.removeProperty("width");
    searchTable.classList.add("sigaa-ux-diploma-form");

    searchTable.querySelectorAll("tbody tr, :scope > tr").forEach((tr) => {
      if (tr.closest("tfoot") || tr.closest("table") !== searchTable) return;
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length < 3) return;

      cells[0].classList.add("sigaa-ux-form-check");
      cells[1].classList.add("sigaa-ux-form-label");
      cells[2].classList.add("sigaa-ux-form-field");
      cells[0].removeAttribute("width");
      cells[0].style.removeProperty("padding-left");
      cells[1].removeAttribute("width");

      const fieldCell = cells[2];
      const calImgs = Array.from(fieldCell.querySelectorAll('img[src*="calendar.gif"]'));
      if (calImgs.length > 0) {
        fieldCell.classList.add("sigaa-ux-date-range-cell");
        const dateInputs = Array.from(fieldCell.querySelectorAll('input[type="text"]'));
        dateInputs.forEach((input, idx) => {
          if (!input.getAttribute("placeholder")) {
            input.setAttribute("placeholder", "dd/mm/aaaa");
          }
          const calImg = calImgs[idx];
          if (calImg && !input.closest(".sigaa-ux-date-group")) {
            const group = document.createElement("span");
            group.className = "sigaa-ux-date-group";
            input.parentNode.insertBefore(group, input);
            group.appendChild(input);
            const trigger = wrapLegacyIconWithSvg(
              calImg,
              "calendar",
              "sigaa-ux-calendar-trigger",
              "Selecionar data no calendário"
            );
            if (trigger) {
              group.appendChild(trigger);
              if (DOM && typeof DOM.attachNativeDatePicker === "function") {
                DOM.attachNativeDatePicker(trigger, input, calImg);
              }
            }
          }
        });

        Array.from(fieldCell.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            const txt = node.textContent.trim().toLowerCase();
            if (txt === "a" || txt === "até") {
              const sep = document.createElement("span");
              sep.className = "sigaa-ux-date-sep";
              sep.textContent = "até";
              node.parentNode.replaceChild(sep, node);
            }
          }
        });
      } else {
        fieldCell.querySelectorAll('input[type="text"]').forEach((input) => {
          input.style.removeProperty("width");
        });
      }
    });

    const submitBtn = form.querySelector('input[id*="btBuscar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-btn-primary");
    const cancelBtn = form.querySelector('input[id*="limpar"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");
  }

  // 3. Legenda (.infoAltRem)
  const legend = form ? form.querySelector(".infoAltRem") : null;
  if (legend) {
    legend.style.removeProperty("width");
    legend.setAttribute("aria-label", "Legenda de ações");
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon("find", "sigaa-ux-legend-icon"));
      const nextNode = img.nextSibling;
      img.parentNode.insertBefore(item, img);
      img.remove();
      if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
        const text = clean(nextNode.textContent).replace(/^:\s*/, "");
        if (text) {
          const span = document.createElement("span");
          span.textContent = text;
          item.appendChild(span);
        }
        nextNode.remove();
      }
    });
  }

  // 4. Listagem de registros (table.listagem externa + table.rich-table.listagem interna)
  const outerTable = form ? form.querySelector(":scope > table.listagem") : null;
  if (outerTable) {
    outerTable.style.removeProperty("width");
    outerTable.classList.add("sigaa-ux-diploma-outer-table");

    outerTable.querySelectorAll("td.subListagem").forEach((td) => {
      td.style.removeProperty("background-color");
    });

    outerTable.querySelectorAll("table.rich-table.listagem").forEach((innerTable) => {
      innerTable.style.removeProperty("width");
      innerTable.classList.add("sigaa-ux-diploma-inner-table");
      const wrapperTd = innerTable.parentElement;
      if (wrapperTd && wrapperTd.tagName === "TD") {
        wrapperTd.classList.add("sigaa-ux-diploma-inner-cell");
      }

      innerTable.querySelectorAll("tbody tr").forEach((row) => {
        const nameCell = row.querySelector("td.nomeDiscente");
        const iconCell = row.querySelector("td.icone");
        const viewLink = iconCell ? iconCell.querySelector("a") : null;

        if (viewLink) {
          const actionLabel = clean(viewLink.getAttribute("title") || "Visualizar registro do diploma");
          viewLink.classList.add("sigaa-ux-view-action");
          viewLink.setAttribute("title", actionLabel);
          viewLink.setAttribute("aria-label", actionLabel);
          viewLink.textContent = "";
          viewLink.appendChild(makeIcon("find", "sigaa-ux-view-icon"));
        }

        if (nameCell && viewLink && !nameCell.querySelector("a")) {
          const nameText = clean(nameCell.textContent);
          if (nameText) {
            const titleLink = document.createElement("a");
            titleLink.href = "#";
            titleLink.className = "sigaa-ux-title-link";
            titleLink.textContent = nameText;
            titleLink.setAttribute("title", viewLink.getAttribute("title") || "Visualizar");
            titleLink.addEventListener("click", (event) => {
              event.preventDefault();
              viewLink.click();
            });
            nameCell.textContent = "";
            nameCell.appendChild(titleLink);
          }
        }
      });
    });
  }

  // 4b. Visualização detalhada do Registro de Diploma (table.visualizacao)
  if (viewTable) {
    viewTable.classList.add("sigaa-ux-diploma-view-table");
    viewTable.querySelectorAll("th[width]").forEach((th) => th.removeAttribute("width"));
  }

  // 5. Paginação
  const pagDiv = form
    ? Array.from(form.querySelectorAll(":scope > div")).find(
        (div) =>
          !div.classList.contains("infoAltRem") &&
          Boolean(div.querySelector('select[onchange*="submit"], input[type="image"], img[src*="primeira"], img[src*="voltar"]'))
      )
    : null;
  if (pagDiv) {
    pagDiv.removeAttribute("style");
    pagDiv.classList.add("sigaa-ux-pagination");
    pagDiv.querySelectorAll("br").forEach((br) => br.remove());

    const controls = document.createElement("div");
    controls.className = "sigaa-ux-pagination-controls";
    const summaryEl = pagDiv.querySelector("em");

    const pagIconMeta = (src) => {
      if (src.includes("primeira")) return { icon: "chevronLeft", label: "Primeira página", double: true };
      if (src.includes("voltar")) return { icon: "chevronLeft", label: "Página anterior", double: false };
      if (src.includes("ultima")) return { icon: "chevronRight", label: "Última página", double: true };
      return { icon: "chevronRight", label: "Próxima página", double: false };
    };

    Array.from(pagDiv.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.remove();
        return;
      }
      if (node === summaryEl) return;

      if (node.tagName === "IMG") {
        const src = (node.getAttribute("src") || "").toLowerCase();
        const { icon, label } = pagIconMeta(src);
        const btn = document.createElement("span");
        btn.className = "sigaa-ux-pag-btn is-disabled";
        btn.setAttribute("aria-disabled", "true");
        btn.setAttribute("title", label);
        btn.appendChild(makeIcon(icon, "sigaa-ux-pag-icon"));
        node.remove();
        controls.appendChild(btn);
      } else if (node.tagName === "INPUT" && node.type === "image") {
        const src = (node.getAttribute("src") || "").toLowerCase();
        const { icon, label } = pagIconMeta(src);
        const wrap = document.createElement("span");
        wrap.className = "sigaa-ux-pag-btn";
        wrap.setAttribute("title", label);
        wrap.appendChild(makeIcon(icon, "sigaa-ux-pag-icon"));
        node.classList.add("sigaa-ux-legacy-hitbox");
        node.setAttribute("aria-label", label);
        wrap.appendChild(node);
        controls.appendChild(wrap);
      } else if (node.tagName === "SELECT") {
        node.classList.add("sigaa-ux-pag-select");
        node.setAttribute("aria-label", "Selecionar página");
        controls.appendChild(node);
      }
    });

    pagDiv.prepend(controls);
    if (summaryEl) {
      summaryEl.classList.add("sigaa-ux-pagination-summary");
    }
  }

  // 6. Link de retorno ao menu principal ou Voltar (history.go)
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"], a[href*="history.go"]');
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
    span.textContent = text || "Voltar";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
