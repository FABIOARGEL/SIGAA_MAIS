/* SIGAA MAIS — Portal Público do SIGRH · Agendar Evento / Busca de Agendas
   Escopo: /sigrh/public/evento_agenda/consulta_agenda.jsf e forwards em home.jsf
   Preserva 100% dos forms, checkboxes, RichFaces SuggestionBox e ViewState. */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;

  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const form = corpo.querySelector('form[action*="/evento_agenda/"]');
  if (!form) return;

  const body = document.body;
  if (body.dataset.sigaaUxSigrhAgendaInit === "1") return;
  body.dataset.sigaaUxSigrhAgendaInit = "1";

  document.documentElement.classList.add("sigaa-ux-document");
  body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-agenda-active");

  const UX = window.SigaaUX || {};
  const DOM = UX.DOM;

  if (DOM && typeof DOM.hideLegacyModeSwitcher === "function") {
    DOM.hideLegacyModeSwitcher();
  }

  // Remove cor laranja inline legada do breadcrumb
  const portalLink = form.querySelector("#linkPortalPublico");
  if (portalLink) {
    portalLink.style.removeProperty("color");
  }

  // Limpa <br> espacadores diretos
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") child.classList.add("sigaa-ux-sigrh-agenda-br-hidden");
  });

  const table = form.querySelector("table.formulario");
  if (!table) return;

  table.removeAttribute("width");
  table.style.removeProperty("width");

  table.querySelectorAll("tbody tr").forEach((tr) => {
    const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
    if (tds.length < 3) return;

    const checkTd = tds[0];
    const labelTd = tds[1];
    const inputTd = tds[2];

    checkTd.removeAttribute("width");
    checkTd.classList.add("sigaa-ux-sigrh-agenda-check-cell");
    labelTd.removeAttribute("style");
    labelTd.classList.add("sigaa-ux-sigrh-agenda-label-cell");
    inputTd.classList.add("sigaa-ux-sigrh-agenda-input-cell");

    const checkbox = checkTd.querySelector('input[type="checkbox"]');
    const textInput = inputTd.querySelector('input[type="text"]');

    if (checkbox && checkbox.id && !labelTd.querySelector("label")) {
      const labelEl = document.createElement("label");
      labelEl.htmlFor = checkbox.id;
      labelEl.textContent = (labelTd.textContent || "").replace(/\s+/g, " ").trim();
      labelTd.replaceChildren(labelEl);
    }

    if (textInput) {
      textInput.style.removeProperty("width");
      textInput.removeAttribute("size");
      if (!textInput.placeholder) {
        if ((textInput.id || "").includes("Proprietario")) {
          textInput.placeholder = "Digite ao menos 3 letras do nome...";
        } else {
          textInput.placeholder = "Digite o nome da agenda...";
        }
      }
    }
  });

  const btnConsultar = table.querySelector('input[type="submit"][value="Consultar"]');
  if (btnConsultar) btnConsultar.classList.add("sigaa-ux-btn-primary");

  const btnCancelar = table.querySelector('input[type="submit"][value="Cancelar"]');
  if (btnCancelar) btnCancelar.classList.add("sigaa-ux-btn-secondary");
})();
