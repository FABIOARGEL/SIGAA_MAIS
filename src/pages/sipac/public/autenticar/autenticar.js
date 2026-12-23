(() => {
  "use strict";
  if (!document.body.classList.contains("sigaa-ux-sipac-public-active")) return;

  const panel = document.getElementById("p-documentos");
  if (panel) panel.dataset.sigaaUxMenuModule = "autenticar";

  const api = window.SigaaUX && window.SigaaUX.SipacPublic;
  const corpo = document.getElementById("corpo");
  if (!api || !corpo) return;

  // Subpágina Validação de Documentos (/public/jsp/autenticidade/escolha_tipo.jsf)
  const choiceForm = corpo.querySelector('form[action*="/public/jsp/autenticidade/escolha_tipo"]');
  const ops = corpo.querySelector("#operacoes-subsistema");
  if (choiceForm && ops) {
    const h2 = corpo.querySelector(":scope > h2");
    if (h2 && !h2.querySelector("a")) {
      const titleText = api.cleanText(h2) || "Validação de Documentos";
      const homeLink = document.createElement("a");
      homeLink.href = "/public/index.jsf";
      homeLink.textContent = "PORTAL PÚBLICO";
      h2.textContent = "";
      h2.append(homeLink, document.createTextNode(` > ${titleText}`));
    }

    ops.classList.add("sigaa-ux-sipac-pub-auth-ops");
    ops.querySelectorAll("ul ul a").forEach((link) => {
      if (link.dataset.sigaaUxAuthBtn === "1") return;
      link.dataset.sigaaUxAuthBtn = "1";
      const label = api.cleanText(link);
      const iconKey = /pagamento/i.test(label) ? "shield" : "fileText";
      link.classList.add("sigaa-ux-sipac-pub-auth-btn");
      link.textContent = "";
      link.append(api.makeIcon(iconKey, ""), document.createTextNode(label));
    });
  }

  // Subpáginas de formulário de validação (form.jsf e form_autentica_declaracao_pagamento.jsf)
  const authForm = corpo.querySelector(
    'form[action*="/public/jsp/autenticidade/form"]'
  );
  if (authForm) {
    const table = authForm.querySelector("table.formulario");
    if (table) {
      table.classList.add("sigaa-ux-sipac-pub-auth-form");
      table.removeAttribute("width");

      table.querySelectorAll("tr[style]").forEach((tr) => tr.removeAttribute("style"));
      table.querySelectorAll("td[width]").forEach((td) => td.removeAttribute("width"));

      table.querySelectorAll("tr").forEach((tr) => {
        const tds = tr.querySelectorAll(":scope > td");
        if (tds.length === 1 && tr.querySelector(":scope > th")) {
          tds[0].setAttribute("colspan", "2");
        }
      });

      const captchaImg = table.querySelector("#imagem");
      if (captchaImg) {
        const captchaRow = captchaImg.closest("tr");
        if (captchaRow) {
          captchaRow.classList.add("sigaa-ux-sipac-pub-captcha-row");
          const rowCells = captchaRow.querySelectorAll(":scope > td");
          if (rowCells.length === 2) {
            const inputTd = rowCells[0];
            const imgTd = rowCells[1];
            const wrap = document.createElement("div");
            wrap.className = "sigaa-ux-sipac-pub-captcha-wrap";
            while (inputTd.firstChild) {
              wrap.appendChild(inputTd.firstChild);
            }
            wrap.appendChild(captchaImg);
            inputTd.setAttribute("colspan", "2");
            inputTd.appendChild(wrap);
            imgTd.remove();
          }
        }
      }

      const captchaInput = table.querySelector('input[id$=":captcha"]');
      if (captchaInput) captchaInput.removeAttribute("style");

      const submitBtn = table.querySelector('input[type="submit"][id$=":bt_validar"]');
      if (submitBtn) submitBtn.removeAttribute("style");

      // Converte ajuda.gif + .popUp em dica visível e acessível abaixo do campo
      table.querySelectorAll('img[src*="ajuda.gif"]').forEach((helpImg) => {
        const td = helpImg.closest("td");
        const popUp = td && td.querySelector(".popUp");
        const hintText = popUp ? api.cleanText(popUp) : "";
        const popUpSpan = popUp ? popUp.closest("span") : null;
        helpImg.remove();
        if (popUpSpan) popUpSpan.remove();
        else if (popUp) popUp.remove();

        if (td && hintText && !td.querySelector(".sigaa-ux-sipac-pub-field-hint")) {
          const hint = document.createElement("p");
          hint.className = "sigaa-ux-sipac-pub-field-hint";
          hint.textContent = hintText;
          td.appendChild(hint);
        }
      });
    }

    // Substitui o aviso legado de campos obrigatórios com required.gif
    corpo.querySelectorAll("center").forEach((centerEl) => {
      const reqImg = centerEl.querySelector('img[src*="required.gif"]');
      if (!reqImg) return;
      const text = api.cleanText(centerEl) || "Campos de preenchimento obrigatório.";
      const note = document.createElement("div");
      note.className = "sigaa-ux-sipac-pub-required-note";
      const mark = document.createElement("span");
      mark.className = "sigaa-ux-sipac-pub-required-mark";
      mark.setAttribute("aria-hidden", "true");
      mark.textContent = "*";
      note.append(mark, document.createTextNode(` ${text}`));
      centerEl.replaceWith(note);
    });
  }

  corpo.querySelectorAll('a[href*="/public/index.jsf"], a[href*="/public"]').forEach((link) => {
    const txt = api.cleanText(link);
    if (!/voltar|menu principal/i.test(txt)) return;
    const parent = link.parentElement;
    if (parent && (parent.tagName === "DIV" || parent.tagName === "CENTER")) {
      parent.removeAttribute("style");
      parent.className = "sigaa-ux-sipac-pub-back-bar";
    }
    link.removeAttribute("style");
    link.classList.add("sigaa-ux-sipac-pub-back-btn");
    link.textContent = "";
    link.append(
      api.makeIcon("arrowLeft", ""),
      document.createTextNode(txt.replace(/^[<\s]+/, "").trim() || "Voltar ao menu principal")
    );
  });
})();
