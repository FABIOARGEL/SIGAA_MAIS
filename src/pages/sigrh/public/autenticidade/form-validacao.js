/* SIGAA MAIS — Portal Público do SIGRH · Formulário de Validação de Documentos
   Escopo: /sigrh/public/autenticidade/form.jsf e forwards em tipo_documento.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;
  if (document.body.dataset.sigaaUxSigrhAuthForm === "1") return;

  const path = window.location.pathname || "";
  const isRoute = /^\/sigrh\/public\/autenticidade\//i.test(path);
  const corpo = document.getElementById("corpo");
  if (!isRoute || !corpo) return;

  // Ignora a lista de tipos de documento e a tela de resultado autenticado
  if (corpo.querySelector("#operacoes-subsistema")) return;
  if (corpo.querySelector('form[action*="autentico.jsf"], img[src*="autenticacao.gif"]')) return;

  const form =
    corpo.querySelector('form[action*="/autenticidade/"]') ||
    corpo.querySelector("form#form") ||
    corpo.querySelector("form");
  const formTable =
    (form && form.closest("table.formulario")) ||
    (form && form.querySelector("table.formulario")) ||
    corpo.querySelector("table.formulario");

  if (!form || !formTable) return;

  document.body.dataset.sigaaUxSigrhAuthForm = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-auth-form-active");

  const Icons = window.SigaaUX && window.SigaaUX.Icons;
  const makeIcon = (key, cls) =>
    Icons && typeof Icons.makeIcon === "function"
      ? Icons.makeIcon(key, cls || "")
      : document.createElement("span");

  const cleanText = (el) =>
    (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();

  // 1. Título principal limpo (padrão do projeto: sem ícone extra no h2)
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle) {
    pageTitle.textContent = cleanText(pageTitle);
  }

  // 2. Caption com ícone SVG
  const caption = formTable.querySelector("caption");
  if (caption && !caption.querySelector(".sigaa-ux-auth-form-caption-icon")) {
    const capText = document.createElement("span");
    capText.textContent = cleanText(caption);
    caption.replaceChildren(makeIcon("shield", "sigaa-ux-auth-form-caption-icon"), capText);
  }

  // 3. Associação acessível <label for> nos campos
  formTable.querySelectorAll("tr").forEach((tr) => {
    const th = tr.querySelector(":scope > th");
    const td = tr.querySelector(":scope > td");
    if (!th || !td) return;
    const input = td.querySelector('input:not([type="hidden"]):not([type="submit"]), select, textarea');
    if (input && input.id && !th.querySelector("label")) {
      const labelEl = document.createElement("label");
      labelEl.htmlFor = input.id;
      labelEl.textContent = cleanText(th);
      th.replaceChildren(labelEl);
    }
  });

  // 4. Data de emissão + botão de calendário SVG com seletor nativo (mobile e desktop)
  const calImg = formTable.querySelector('img[src*="calendar.gif"], img[onclick*="_popUpCalendar"]');
  if (calImg && calImg.dataset.sigaaUxReplaced !== "1") {
    calImg.dataset.sigaaUxReplaced = "1";
    const dateTd = calImg.closest("td");
    if (dateTd) dateTd.classList.add("sigaa-ux-sigrh-date-cell");

    const dateInput =
      (dateTd && dateTd.querySelector('input[type="text"]')) ||
      document.getElementById("form:data_emissao");

    const calBtn = document.createElement("button");
    calBtn.type = "button";
    calBtn.className = "sigaa-ux-sigrh-cal-btn";
    calBtn.setAttribute("aria-label", "Abrir calendário");
    calBtn.setAttribute("title", "Abrir calendário");
    calBtn.appendChild(makeIcon("calendar", ""));

    const attachNative = window.SigaaUX && window.SigaaUX.DOM && window.SigaaUX.DOM.attachNativeDatePicker;
    if (dateInput && typeof attachNative === "function") {
      calImg.replaceWith(calBtn);
      attachNative(calBtn, dateInput, calBtn);
    } else {
      const legacyOnClick = calImg.getAttribute("onclick");
      if (legacyOnClick) calBtn.setAttribute("onclick", legacyOnClick);
      calImg.replaceWith(calBtn);
    }
  }

  // 5. Linha de captcha (neutraliza fundo legado e estiliza imagem)
  const captchaImg = formTable.querySelector('img#imagem, img[src*="captcha"]');
  if (captchaImg) {
    captchaImg.classList.add("sigaa-ux-auth-form-captcha-img");
    const innerTable = captchaImg.closest("table");
    if (innerTable && innerTable !== formTable) {
      innerTable.classList.add("sigaa-ux-sigrh-captcha-table");
      const outerCell = innerTable.parentElement && innerTable.parentElement.closest("td");
      if (outerCell) {
        outerCell.classList.add("sigaa-ux-auth-form-captcha-cell");
        outerCell.removeAttribute("style");
      }
      const outerRow = innerTable.closest("table.formulario > tbody > tr, table.formulario > tr");
      if (outerRow) outerRow.classList.add("sigaa-ux-auth-form-captcha-row");
    }
  }

  // 6. Botão Validar Documento sem estilos inline legados
  const submitBtn = formTable.querySelector('input[type="submit"]');
  if (submitBtn) {
    submitBtn.removeAttribute("style");
  }

  // 7. Remove <br> soltos diretos de #corpo
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
