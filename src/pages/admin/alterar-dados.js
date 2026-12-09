/* SIGAA MAIS — SIGAdmin · Dados Cadastrais (/admin/public/usuario/alterar_dados.jsf)
   Enriquece formulário, substituição de ícones legados por SVGs, responsividade
   mobile e acessibilidade preservando JSF/A4J e ações legadas. */

(() => {
  "use strict";

  const form = document.querySelector('form[action*="/admin/public/usuario/alterar_dados.jsf"]');
  const isAlterarDadosPage =
    window.location.pathname.includes("/admin/public/usuario/alterar_dados.jsf") ||
    Boolean(form);

  if (!isAlterarDadosPage) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-admin-alterar-dados-active")
  ) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-admin-alterar-dados-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content =
      "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  const container = safeQuery("#container");
  if (container) container.removeAttribute("style");

  const content = safeQuery("#conteudo");
  if (content) {
    if (!content.querySelector(".sigaa-ux-admin-header")) {
      const header = document.createElement("header");
      header.className = "sigaa-ux-admin-header";
      header.setAttribute("aria-label", "UFOPA — SIGAdmin Dados Cadastrais");

      const brandWrap = document.createElement("div");
      brandWrap.className = "sigaa-ux-admin-brand";

      const copy = document.createElement("div");
      copy.className = "sigaa-ux-admin-brand-copy";
      const h1 = document.createElement("h1");
      h1.textContent = "UFOPA · SIGAdmin";
      const sub = document.createElement("p");
      sub.textContent = "Dados Cadastrais · Senha e E-mail";
      copy.append(h1, sub);

      brandWrap.append(makeIcon("brand", "sigaa-ux-brand-mark"), copy);

      const actions = document.createElement("div");
      actions.className = "sigaa-ux-admin-header-actions";

      const backBtn = document.createElement("a");
      backBtn.className = "sigaa-ux-header-btn";
      backBtn.href = document.referrer || "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf";
      backBtn.setAttribute("aria-label", "Voltar à página anterior");
      backBtn.append(makeIcon("arrowLeft", "sigaa-ux-header-btn-icon"), document.createTextNode("Voltar"));
      backBtn.addEventListener("click", (e) => {
        if (window.history.length > 1) {
          e.preventDefault();
          window.history.back();
        }
      });
      actions.appendChild(backBtn);

      const legacyClose = document.querySelector('a[href*="window.close"]');
      if (legacyClose) {
        const closeBtn = document.createElement("a");
        closeBtn.className = "sigaa-ux-header-btn";
        closeBtn.href = "javascript:window.close();";
        closeBtn.setAttribute("aria-label", "Fechar janela");
        closeBtn.append(makeIcon("close", "sigaa-ux-header-btn-icon"), document.createTextNode("Fechar"));
        actions.appendChild(closeBtn);
      }

      header.append(brandWrap, actions);
      content.prepend(header);
    }

    const heading = content.querySelector(":scope > h2");
    if (heading) {
      heading.classList.add("sigaa-ux-page-title");
      if (!heading.querySelector(".sigaa-ux-title-icon")) {
        heading.prepend(makeIcon("user", "sigaa-ux-title-icon"));
      }
    }
  }

  function enhanceForm() {
    if (!form) return;
    form.classList.add("sigaa-ux-alterar-dados-form");

    const table = form.querySelector("table.formulario");
    if (!table) return;
    table.classList.add("sigaa-ux-form-card");
    table.removeAttribute("style");

    table.querySelectorAll("th[nowrap], td[nowrap]").forEach((el) => {
      el.removeAttribute("nowrap");
    });

    // Link "Clique Aqui para Alterar sua Senha" + ícone legado alterar_senha.png
    const pwdLink = form.querySelector('a[id="form:alterarSenha"]');
    if (pwdLink) {
      const innerCell = pwdLink.closest("td");
      const outerRow = innerCell ? innerCell.closest("table")?.closest("tr") : null;
      if (outerRow) outerRow.classList.add("sigaa-ux-password-row");
      if (innerCell) {
        innerCell.removeAttribute("width");
        innerCell.removeAttribute("align");
        innerCell.classList.add("sigaa-ux-password-cell");
        innerCell.querySelectorAll("br").forEach((br) => br.remove());
        const legacyImg = innerCell.querySelector('img[src*="alterar_senha"]');
        if (legacyImg) legacyImg.remove();
        const siblingTd = innerCell.nextElementSibling;
        if (siblingTd) {
          siblingTd.removeAttribute("width");
          const subTable = siblingTd.querySelector("table.formulario");
          if (subTable) {
            siblingTd.classList.remove("sigaa-ux-empty-cell");
            siblingTd.classList.add("sigaa-ux-password-fields-cell");
            subTable.classList.add("sigaa-ux-password-subtable");
            subTable.querySelectorAll("tr").forEach((subRow) => {
              const subTh = subRow.querySelector(":scope > th");
              const subTd = subRow.querySelector(":scope > td");
              if (!subTh || !subTd) return;
              const subLabel = (subTh.textContent || "").replace(/[:\s]+$/, "").trim();
              const pwdInput = subTd.querySelector('input[type="password"]');
              if (pwdInput) {
                pwdInput.classList.add("sigaa-ux-text-input");
                if (subLabel && !pwdInput.getAttribute("aria-label")) {
                  pwdInput.setAttribute("aria-label", subLabel);
                }
              }
            });
          } else if (!siblingTd.textContent.trim() && !siblingTd.children.length) {
            siblingTd.classList.add("sigaa-ux-empty-cell");
          }
        }
      }
      pwdLink.classList.add("sigaa-ux-password-btn");
      if (!pwdLink.querySelector(".sigaa-ux-password-icon")) {
        pwdLink.prepend(makeIcon("key", "sigaa-ux-password-icon"));
      }
    }

    // Inputs de texto e associação de aria-label
    table.querySelectorAll("tr").forEach((row) => {
      const th = row.querySelector(":scope > th");
      const td = row.querySelector(":scope > td");
      if (!th || !td) return;
      const labelText = (th.textContent || "").replace(/[:\s]+$/, "").trim();
      const input = td.querySelector('input[type="text"], input[type="email"], input[type="tel"]');
      if (input) {
        input.classList.add("sigaa-ux-text-input");
        if (labelText && !input.getAttribute("aria-label")) {
          input.setAttribute("aria-label", labelText);
        }
      }

      const addLink = td.querySelector('a[title*="Adicionar"], a img[src*="adicionar.gif"]')?.closest("a");
      if (addLink) {
        td.classList.add("sigaa-ux-inline-field-cell");
        addLink.classList.add("sigaa-ux-add-email-btn");
        if (!addLink.getAttribute("aria-label")) {
          addLink.setAttribute("aria-label", addLink.getAttribute("title") || "Adicionar Outro E-mail");
        }
        const addImg = addLink.querySelector("img");
        if (addImg) {
          addImg.replaceWith(makeIcon("plus", "sigaa-ux-add-icon"));
        } else if (!addLink.querySelector(".sigaa-ux-add-icon")) {
          addLink.prepend(makeIcon("plus", "sigaa-ux-add-icon"));
        }
      }
    });

    // Botão submit "Alterar Dados"
    const submitBtn = form.querySelector('input[id="form:alterarDados"]');
    if (submitBtn) {
      submitBtn.classList.add("sigaa-ux-submit-btn");
      const submitRow = submitBtn.closest("tr");
      if (submitRow) submitRow.classList.add("sigaa-ux-submit-row");
    }
  }

  enhanceForm();

  if (form) {
    const observer = new MutationObserver(debounce(enhanceForm, 60));
    observer.observe(form, { childList: true, subtree: true });
  }

  // Limpa <br> soltos e substitui fechar.jpg por botão acessível
  if (container) {
    container.querySelectorAll(":scope > br").forEach((br) => br.remove());
  }

  const closeLink = document.querySelector('a[href*="window.close"]:not(.sigaa-ux-header-btn)');
  if (closeLink) {
    const center = closeLink.closest("center");
    if (center) {
      center.classList.add("sigaa-ux-legacy-close-bar");
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-admin-footer");
})();
