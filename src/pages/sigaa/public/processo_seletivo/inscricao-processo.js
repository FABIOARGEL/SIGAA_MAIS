/* SIGAA MAIS — Portal Público · Inscrição em Processo Seletivo
   Rota: /sigaa/public/processo_seletivo/form_inscricao_publico.jsf (e forwards em view.jsf / lista.jsf)
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  if (
    document.getElementById("formUsuario") ||
    document.getElementById("consulta") ||
    corpo.querySelector("table.visualizacao")
  ) {
    return;
  }

  const path = window.location.pathname || "";
  const form = document.getElementById("form");
  const formAction = form ? form.getAttribute("action") || "" : "";
  const isFormMatch = Boolean(
    form && /\/processo_seletivo\/form_inscricao_publico\.jsf/i.test(formAction)
  );
  const isRoute =
    /\/sigaa\/public\/processo_seletivo\/form_inscricao_publico\.jsf/i.test(path) &&
    Boolean(form);

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicProcessoInscricao === "1") return;

  document.body.dataset.sigaaUxPublicProcessoInscricao = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-processo-inscricao-active");

  const DOM = window.SigaaUX && window.SigaaUX.DOM;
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

  // 1. Título principal com ícone clipboardCheck
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-ps-insc-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-ps-insc-title");
    h2.textContent = "";
    h2.append(makeIcon("clipboardCheck", "sigaa-ux-ps-insc-title-icon"), label);
  }

  // 2. Descrição da operação e resumo do processo
  const notice = corpo.querySelector(":scope > .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice", "sigaa-ux-ps-insc-notice");
    notice.setAttribute("role", "note");

    const fileLink = notice.querySelector("td.arquivo a");
    if (fileLink && !fileLink.querySelector(".sigaa-ux-doc-icon")) {
      const text = clean(fileLink.textContent) || "Fazer download do arquivo";
      fileLink.classList.add("sigaa-ux-doc-link");
      fileLink.textContent = "";
      const span = document.createElement("span");
      span.textContent = text;
      fileLink.append(makeIcon("download", "sigaa-ux-doc-icon"), span);
    }
  }

  // 3. Formulário de inscrição
  function enhanceForm() {
    const formTable = form.querySelector(":scope > table.formulario");
    if (!formTable) return;

    formTable.removeAttribute("width");
    formTable.style.removeProperty("width");
    formTable.classList.add("sigaa-ux-ps-insc-form");

    const allRows = Array.from(formTable.querySelectorAll("tbody > tr"));
    allRows.forEach((tr) => {
      if (tr.closest("table") !== formTable) return;

      const subHeader = tr.querySelector(":scope > td.subFormulario");
      if (subHeader) {
        tr.classList.add("sigaa-ux-ps-section-row");
        return;
      }

      const cells = Array.from(tr.children).filter(
        (el) => el.tagName === "TH" || el.tagName === "TD"
      );

      if (
        cells.length === 1 &&
        cells[0].tagName === "TD" &&
        !clean(cells[0].textContent) &&
        !cells[0].querySelector("*")
      ) {
        tr.classList.add("sigaa-ux-ps-spacer-row");
        return;
      }

      let lastLabelText = "";
      cells.forEach((cell) => {
        cell.removeAttribute("width");
        cell.removeAttribute("valign");
        cell.removeAttribute("align");

        if (cell.tagName === "TH") {
          const text = clean(cell.textContent).replace(/:$/, "");
          if (!text) {
            cell.classList.add("sigaa-ux-empty-th");
          } else {
            lastLabelText = text;
          }
          return;
        }

        // Célula TD
        const hasContent = Boolean(clean(cell.textContent) || cell.querySelector("*"));
        if (!hasContent) {
          cell.classList.add("sigaa-ux-empty-td");
          return;
        }

        const nestedRadioTable = cell.querySelector("table#form\\:sexo, table[id$='unicaEscolha']");
        if (nestedRadioTable) {
          nestedRadioTable.removeAttribute("style");
          nestedRadioTable.classList.add("sigaa-ux-radio-group");
          if (nestedRadioTable.id && nestedRadioTable.id.includes("unicaEscolha")) {
            nestedRadioTable.classList.add("is-vertical");
          }
        }

        // Acessibilidade em campos sem <label for>
        const primaryControl = cell.querySelector(
          'input:not([type="hidden"]):not([type="radio"]):not([type="checkbox"]), select, textarea'
        );
        if (primaryControl && lastLabelText && !primaryControl.getAttribute("aria-label")) {
          primaryControl.setAttribute("aria-label", lastLabelText);
        }

        const chk = cell.querySelector('input[type="checkbox"]');
        if (chk && !chk.getAttribute("aria-label")) {
          const chkText = clean(cell.textContent);
          if (chkText) chk.setAttribute("aria-label", chkText);
        }

        // Celula de telefone / campos curtos compostos (DDD + Número, Zona + Seção)
        const textInputs = Array.from(cell.querySelectorAll('input[type="text"]'));
        if (textInputs.length > 1 || /Zona:/i.test(cell.textContent || "")) {
          cell.classList.add("sigaa-ux-inline-field");
        }

        if (
          cell.querySelector('select[id*="tipoLogradouro"]') &&
          cell.querySelector('input[id*="logradouro"]')
        ) {
          cell.classList.add("sigaa-ux-logradouro-cell");
          Array.from(cell.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE && !clean(node.textContent)) {
              node.remove();
            }
          });
        }

        textInputs.forEach((input) => {
          const id = input.id || "";
          if (/DDD$/i.test(id)) {
            input.classList.add("sigaa-ux-input-ddd");
            if (!input.getAttribute("aria-label")) input.setAttribute("aria-label", "DDD");
          } else if (/Numero$/i.test(id) && /tel/i.test(id)) {
            input.classList.add("sigaa-ux-input-phone");
            if (!input.getAttribute("aria-label")) input.setAttribute("aria-label", "Número do telefone");
          } else if (/endCEP$/i.test(id)) {
            input.classList.add("sigaa-ux-input-cep");
          } else if (/^(form:)?(zonaTitulo|secaoTitulo|endNumero)$/i.test(id)) {
            input.classList.add("sigaa-ux-input-short");
            if (/zona/i.test(id) && !input.getAttribute("aria-label")) {
              input.setAttribute("aria-label", "Zona eleitoral");
            }
            if (/secao/i.test(id) && !input.getAttribute("aria-label")) {
              input.setAttribute("aria-label", "Seção eleitoral");
            }
          }
        });
      });
    });

    // Inputs de data + calendar.gif
    formTable.querySelectorAll('img[src*="calendar.gif"]').forEach((calImg) => {
      const td = calImg.closest("td");
      if (!td) return;
      const dateInput = td.querySelector('input[type="text"]');
      if (!dateInput || dateInput.closest(".sigaa-ux-date-group")) return;

      if (!dateInput.getAttribute("placeholder")) {
        dateInput.setAttribute("placeholder", "dd/mm/aaaa");
      }

      const group = document.createElement("span");
      group.className = "sigaa-ux-date-group";
      dateInput.parentNode.insertBefore(group, dateInput);
      group.appendChild(dateInput);

      const trigger = wrapLegacyIconWithSvg(
        calImg,
        "calendar",
        "sigaa-ux-calendar-trigger",
        "Selecionar data no calendário"
      );
      if (trigger) {
        group.appendChild(trigger);
        if (DOM && typeof DOM.attachNativeDatePicker === "function") {
          DOM.attachNativeDatePicker(trigger, dateInput, calImg);
        }
      }
    });

    // CEP (buscar.gif -> lupa SVG)
    const cepRow = formTable.querySelector("tr.linhaCep");
    if (cepRow) {
      const cepLink = cepRow.querySelector('a[onclick*="ConsultadorCep"]');
      const cepImg = cepLink ? cepLink.querySelector('img[src*="buscar.gif"]') : null;
      if (cepLink && cepImg && !cepLink.classList.contains("sigaa-ux-cep-trigger")) {
        cepLink.classList.add("sigaa-ux-cep-trigger");
        cepLink.setAttribute("title", "Buscar endereço pelo CEP");
        cepLink.setAttribute("aria-label", "Buscar endereço pelo CEP");
        cepImg.remove();
        cepLink.appendChild(makeIcon("find", "sigaa-ux-cep-icon"));
      }
    }

    // Questionário específico (#form:dataTableQuestionario)
    const questTable = document.getElementById("form:dataTableQuestionario");
    if (questTable) {
      questTable.removeAttribute("width");
      questTable.removeAttribute("border");
      questTable.removeAttribute("cellpadding");
      questTable.removeAttribute("cellspacing");
      questTable.classList.add("sigaa-ux-ps-quest-table");

      questTable.querySelectorAll('input[type="file"]').forEach((fileInput) => {
        fileInput.style.removeProperty("width");
        fileInput.classList.add("sigaa-ux-file-input");
        const cell = fileInput.closest("td.rich-table-cell");
        const qTitle = cell ? cell.querySelector("b") : null;
        if (qTitle && !fileInput.getAttribute("aria-label")) {
          fileInput.setAttribute("aria-label", clean(qTitle.textContent));
        }
      });

      questTable.querySelectorAll('[id$=":documento"]').forEach((docWrap) => {
        Array.from(docWrap.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && !clean(node.textContent)) {
            node.remove();
          }
        });
      });

      questTable.querySelectorAll(".rich-panel-body > br").forEach((br) => {
        br.classList.add("sigaa-ux-hidden-br");
      });
    }

    // Observações
    formTable.querySelectorAll("textarea").forEach((ta) => {
      ta.removeAttribute("style");
      ta.classList.add("sigaa-ux-textarea");
      const prevP = ta.previousElementSibling;
      if (prevP && prevP.tagName === "P") {
        prevP.removeAttribute("style");
        prevP.classList.add("sigaa-ux-obs-hint");
        if (!ta.getAttribute("aria-label")) {
          ta.setAttribute("aria-label", "Observações");
        }
      }
    });

    // Rodapé do formulário (Confirmar / Voltar / Cancelar)
    const tfootTd = formTable.querySelector("tfoot td");
    if (tfootTd) {
      Array.from(tfootTd.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const val = clean(node.textContent);
          if (!val || /^(&it;|<|>)+$/i.test(val)) {
            node.remove();
          }
        }
      });

      const confirmBtn = tfootTd.querySelector('input[type="submit"][value*="Confirmar" i]');
      if (confirmBtn) confirmBtn.classList.add("sigaa-ux-btn-primary");

      const cancelBtn = tfootTd.querySelector('input[type="submit"][value*="Cancelar" i]');
      if (cancelBtn) cancelBtn.classList.add("sigaa-ux-btn-secondary");

      const backLink = tfootTd.querySelector("a.link-btn");
      if (backLink && !backLink.classList.contains("sigaa-ux-btn-back")) {
        const label = clean(backLink.textContent).replace(/^<<\s*/, "") || "Voltar";
        backLink.classList.add("sigaa-ux-btn-back");
        backLink.textContent = "";
        const span = document.createElement("span");
        span.textContent = label;
        backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
      }
    }

    // Legenda de campos obrigatórios
    form.querySelectorAll("center").forEach((centerEl) => {
      const reqImg = centerEl.querySelector('img[src*="required.gif"]');
      if (!reqImg) return;
      centerEl.classList.add("sigaa-ux-required-legend");
      const badge = document.createElement("span");
      badge.className = "sigaa-ux-required-dot";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "*";
      reqImg.replaceWith(badge);
      centerEl.querySelectorAll("br").forEach((br) => br.remove());
    });
  }

  enhanceForm();

  // Reaplica caso RichFaces A4J substitua sub-blocos (Naturalidade / Endereço)
  if (typeof MutationObserver === "function") {
    let pending = false;
    const observer = new MutationObserver(() => {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(() => {
        pending = false;
        enhanceForm();
      });
    });
    observer.observe(form, { childList: true, subtree: true });
  }
})();
