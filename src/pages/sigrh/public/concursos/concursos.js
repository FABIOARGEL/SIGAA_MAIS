(() => {
  "use strict";

  const HOST = window.location.hostname;
  if (HOST !== "sigrh.ufopa.edu.br") return;

  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const form = corpo.querySelector(
    'form[action*="/concursos/lista_concursos.jsf"], form[action*="/concursos/area_candidato/"], form[action*="/comissoes/"]'
  );
  if (!form) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigrhConcursosInit === "1") return;
  body.dataset.sigaaUxSigrhConcursosInit = "1";

  document.documentElement.classList.add("sigaa-ux-document");
  body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-concursos-active");

  const UX = window.SigaaUX || {};
  const Icons = UX.Icons;
  const DOM = UX.DOM;

  function makeIcon(name, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(name, className);
    }
    return document.createTextNode("");
  }

  // Remove <br> espacadores diretos dentro do form e #corpo
  Array.from(form.children).forEach((child) => {
    if (child.tagName === "BR") {
      child.classList.add("sigaa-ux-sigrh-concursos-br-hidden");
    }
  });
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") {
      child.classList.add("sigaa-ux-sigrh-concursos-br-hidden");
    }
  });

  // Remove estilos inline de links no breadcrumb (ex.: #D99C44 em Comissoes)
  corpo.querySelectorAll("h2 a[style]").forEach((a) => {
    a.removeAttribute("style");
  });

  const action = form.getAttribute("action") || "";

  // 1. Lista de Concursos (Abertos / Em Andamento)
  if (action.includes("lista_concursos.jsf")) {
    const emptyDiv = Array.from(form.querySelectorAll(":scope > div")).find(
      (div) => /n[aã]o h[aá] concursos/i.test(div.textContent || "")
    );
    if (emptyDiv) {
      emptyDiv.removeAttribute("style");
      emptyDiv.classList.add("sigaa-ux-sigrh-concursos-empty");
      const msg = emptyDiv.textContent.trim();
      emptyDiv.textContent = "";

      const iconWrap = document.createElement("span");
      iconWrap.className = "sigaa-ux-sigrh-concursos-empty-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      iconWrap.appendChild(makeIcon("award", "sigaa-ux-sigrh-concursos-empty-svg"));

      const textSpan = document.createElement("span");
      textSpan.className = "sigaa-ux-sigrh-concursos-empty-text";
      textSpan.textContent = msg;

      emptyDiv.append(iconWrap, textSpan);
    }

    const listTable = form.querySelector("table.listagem");
    if (listTable) {
      if (!listTable.closest(".sigaa-ux-table-scroll")) {
        const scrollWrap = document.createElement("div");
        scrollWrap.className = "sigaa-ux-table-scroll";
        listTable.parentNode.insertBefore(scrollWrap, listTable);
        scrollWrap.appendChild(listTable);
      }

      const headers = Array.from(listTable.querySelectorAll("thead th")).map((th) =>
        th.textContent.replace(/\s+/g, " ").trim()
      );
      if (headers.length > 0) {
        listTable.querySelectorAll("tbody tr").forEach((tr) => {
          Array.from(tr.children)
            .filter((el) => el.tagName === "TD")
            .forEach((td, idx) => {
              if (headers[idx]) td.setAttribute("data-label", headers[idx]);
            });
        });
      }
    }

    const backLink = form.querySelector('a[href*="history.go"]');
    if (backLink) {
      const backTable = backLink.closest("table");
      if (backTable) {
        backTable.classList.add("sigaa-ux-sigrh-concursos-back-table");
      }
      backLink.classList.add("sigaa-ux-sigrh-concursos-back-btn");
      backLink.textContent = "";
      backLink.append(
        makeIcon("arrowLeft", "sigaa-ux-sigrh-concursos-back-icon"),
        document.createTextNode("Voltar")
      );
    }
  }

  // 2. Area do Candidato (Login e Cadastro) e Comissoes (Login / Recuperacao)
  if (action.includes("area_candidato/") || action.includes("/comissoes/")) {
    if (DOM && typeof DOM.hideLegacyModeSwitcher === "function") {
      DOM.hideLegacyModeSwitcher();
    }
    const isCadastro = action.includes("dados_cadastrais");
    if (isCadastro) {
      body.classList.add("sigaa-ux-sigrh-concursos-cadastro-active");
    }

    const formTable = form.querySelector("table.formulario");
    if (formTable) {
      formTable.style.removeProperty("width");
      formTable.querySelectorAll("th[style], td[style]").forEach((cell) => {
        cell.style.removeProperty("width");
      });

      const cpfInput = formTable.querySelector(
        'input[name*="cpf"], input[onkeypress*="formataCPF"]'
      );
      if (cpfInput && !cpfInput.getAttribute("placeholder")) {
        cpfInput.setAttribute("placeholder", "000.000.000-00");
        cpfInput.setAttribute("autocomplete", "username");
      }

      const passInput = formTable.querySelector('input[type="password"]');
      if (passInput && !passInput.getAttribute("placeholder")) {
        passInput.setAttribute("placeholder", "Digite sua senha");
        passInput.setAttribute("autocomplete", isCadastro ? "new-password" : "current-password");
      }

      const btnPrimary = formTable.querySelector(
        'input[id*="btnLogin"], input[value="Acessar"], input[value="Cadastrar"], input[value="Recuperar Senha"]'
      );
      if (btnPrimary) btnPrimary.classList.add("sigaa-ux-btn-primary");

      const btnCancel = formTable.querySelector('input[id*="btnCancelar"], input[value="Cancelar"]');
      if (btnCancel) btnCancel.classList.add("sigaa-ux-btn-secondary");
    }

    // Melhorias especificas do Cadastro (dados_cadastrais/form.jsf)
    if (isCadastro) {
      // Legenda .infoAltRem (delete.gif -> SVG e remove ':' inicial)
      const infoAlt = form.querySelector(".infoAltRem");
      if (infoAlt) {
        infoAlt.removeAttribute("style");
        const delImg = infoAlt.querySelector('img[src*="delete"]');
        if (delImg) {
          const icon = makeIcon("trash", "sigaa-ux-sigrh-concursos-legend-icon");
          delImg.replaceWith(icon);
        }
        Array.from(infoAlt.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE) {
            node.textContent = node.textContent.replace(/^\s*:\s*/, "");
          }
        });
      }

      // Remove larguras fixas inline de inputs (ex.: dataNascimento, arquivoNomeSocial)
      form.querySelectorAll('input[style*="width"]').forEach((inp) => {
        inp.style.removeProperty("width");
      });

      function wrapInlineControl(td, inputEl, controlEl) {
        if (!td || !inputEl || !controlEl) return;
        let row = td.querySelector(".sigaa-ux-sigrh-concursos-inline-field");
        if (!row) {
          row = document.createElement("div");
          row.className = "sigaa-ux-sigrh-concursos-inline-field";
          inputEl.parentNode.insertBefore(row, inputEl);
          row.appendChild(inputEl);
        }
        row.appendChild(controlEl);
      }

      // Substitui icones ajuda.gif por SVG preservando id e handlers de tooltip
      form.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
        const td = img.closest("td");
        const fieldInput = td ? td.querySelector('input:not([type="hidden"])') : null;
        const btn = document.createElement("span");
        btn.id = img.id || "";
        btn.className = "sigaa-ux-sigrh-concursos-help-icon";
        btn.setAttribute("tabindex", "0");
        btn.setAttribute("role", "button");
        btn.setAttribute("aria-label", "Ajuda sobre este campo");
        if (img.onmouseover) btn.onmouseover = img.onmouseover;
        if (img.onmouseout) btn.onmouseout = img.onmouseout;
        btn.appendChild(makeIcon("info", "sigaa-ux-sigrh-concursos-help-svg"));
        img.replaceWith(btn);
        if (fieldInput) wrapInlineControl(td, fieldInput, btn);
      });

      // Substitui lupa view.gif do CEP por botao com icone SVG
      const cepImg = form.querySelector('img[src*="view.gif"]');
      if (cepImg) {
        const cepLink = cepImg.closest("a");
        const cepTd = cepImg.closest("td");
        const cepInput = document.getElementById("cep");
        if (cepLink) {
          cepLink.classList.add("sigaa-ux-sigrh-concursos-cep-btn");
          cepLink.setAttribute("aria-label", "Buscar endereço pelo CEP");
          cepLink.textContent = "";
          cepLink.appendChild(makeIcon("research", "sigaa-ux-sigrh-concursos-cep-svg"));
          if (cepInput) wrapInlineControl(cepTd, cepInput, cepLink);
        }
      }

      // Substitui calendar.gif por botao SVG + seletor de data nativo
      form.querySelectorAll('img[src*="calendar.gif"]').forEach((calImg) => {
        const td = calImg.closest("td");
        const dateInput = td ? td.querySelector('input[type="text"]') : null;
        if (!dateInput) return;

        const calBtn = document.createElement("button");
        calBtn.type = "button";
        calBtn.className = "sigaa-ux-sigrh-concursos-cal-btn";
        calBtn.setAttribute("aria-label", "Selecionar data");
        calBtn.appendChild(makeIcon("calendar", "sigaa-ux-sigrh-concursos-cal-svg"));
        calImg.replaceWith(calBtn);
        wrapInlineControl(td, dateInput, calBtn);

        if (DOM && typeof DOM.attachNativeDatePicker === "function") {
          DOM.attachNativeDatePicker(calBtn, dateInput);
        } else {
          calBtn.addEventListener("click", () => {
            if (typeof calImg.onclick === "function") calImg.onclick();
          });
        }
      });

      // Marca celulas de telefone/celular para manter DDD + numero alinhados
      ["form:dddTelefone", "form:dddCelular"].forEach((id) => {
        const ddd = document.getElementById(id);
        const td = ddd ? ddd.closest("td") : null;
        if (td) td.classList.add("sigaa-ux-sigrh-concursos-phone-cell");
      });
    }

    // Links secundarios (Cadastro / Recuperar senha)
    const linksTable = Array.from(form.querySelectorAll("table")).find(
      (tbl) =>
        !tbl.classList.contains("formulario") &&
        !tbl.classList.contains("subFormulario") &&
        tbl.querySelector("a[onclick]")
    );
    if (linksTable) {
      linksTable.removeAttribute("width");
      linksTable.removeAttribute("align");
      linksTable.removeAttribute("style");
      linksTable.classList.add("sigaa-ux-sigrh-concursos-links-table");

      linksTable.querySelectorAll("td[style]").forEach((td) => {
        td.removeAttribute("style");
      });

      const linkRow = linksTable.querySelector("tr");
      const auxLinks = Array.from(linksTable.querySelectorAll("a"));
      if (linkRow && auxLinks.length > 0) {
        auxLinks.forEach((link) => {
          const text = link.textContent.replace(/\s+/g, " ").trim();
          link.classList.add("sigaa-ux-sigrh-concursos-aux-link");
          link.textContent = "";
          const iconName = /cadastro/i.test(text) ? "user" : "refresh";
          link.append(
            makeIcon(iconName, "sigaa-ux-sigrh-concursos-aux-icon"),
            document.createTextNode(text)
          );
        });

        // Garante que cada link ocupe sua propria celula (para grade 2 colunas no desktop)
        if (linkRow.children.length === 1 && auxLinks.length > 1) {
          linkRow.replaceChildren();
          auxLinks.forEach((link) => {
            const td = document.createElement("td");
            td.appendChild(link);
            linkRow.appendChild(td);
          });
        }
      }
    }

    // Aviso de campos obrigatorios (pode estar dentro do form ou direto em #corpo)
    const requiredNotice = Array.from(
      corpo.querySelectorAll(":scope > div, form > div")
    ).find((div) => /campos de preenchimento obrigat/i.test(div.textContent || ""));
    if (requiredNotice) {
      requiredNotice.removeAttribute("style");
      requiredNotice.classList.add("sigaa-ux-sigrh-concursos-required-note");
    }
  }
})();
