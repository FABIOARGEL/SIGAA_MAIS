/* SIGAA MAIS — SIGEventos · Adição de Informações de Endereço
   (/sigeventos/interno/cadastros/cadastroEndereco.xhtml e forwards)
   Padroniza formulário de endereço, busca de CEP, selects PrimeFaces e ações. */

(() => {
  "use strict";

  const initialForm = document.getElementById("formCadastroSigEventos");
  const initialTable = document.getElementById("tableFormCadastro");
  if (!initialForm || !initialTable) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeventosCadastroEnderecoInit === "1") return;
  body.dataset.sigaaUxSigeventosCadastroEnderecoInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeventosShell || !UX.SigeventosShell.init("sigaa-ux-sigeventos-cadastro-endereco-active")) {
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

  const notice = content.querySelector(".descricaoOperacao");
  if (notice) notice.removeAttribute("style");

  function enhanceSelectOneMenu(menu) {
    menu.classList.add("sigaa-ux-sigeventos-select");
    menu.style.removeProperty("width");

    const trigger = menu.querySelector(".ui-selectonemenu-trigger");
    if (trigger && !trigger.querySelector(".sigaa-ux-sigeventos-select-caret")) {
      trigger.appendChild(makeIcon("caret", "sigaa-ux-sigeventos-select-caret"));
    }
  }

  function enhanceForm() {
    const form = document.getElementById("formCadastroSigEventos");
    const table = document.getElementById("tableFormCadastro");
    if (!form || !table || table.dataset.sigaaUxEnhanced === "1") return;
    table.dataset.sigaaUxEnhanced = "1";

    table.removeAttribute("style");
    table.classList.add("sigaa-ux-sigeventos-endereco-table");

    // ── 1. Associação de rótulos (<label for>) nos <th> ──────────────────────
    table.querySelectorAll("th").forEach((th) => {
      const cell = th.nextElementSibling;
      if (!cell || th.querySelector("label")) return;

      const targetControl = cell.querySelector(
        '.ui-selectonemenu input[id$="_focus"], input[type="text"], input[type="number"], select, textarea'
      );
      if (!targetControl || !targetControl.id) return;

      const labelText = (th.textContent || "").replace(/:\s*$/, "").trim();
      if (!labelText) return;

      const labelEl = document.createElement("label");
      labelEl.htmlFor = targetControl.id;
      labelEl.textContent = labelText;
      th.replaceChildren(labelEl);
    });

    // ── 2. Linha de CEP: agrupa input + botão de busca com ícone SVG ─────────
    const cepInput = form.querySelector('input[id$=":inputTextCEP"]');
    if (cepInput) {
      const cepCell = cepInput.closest("td");
      const cepBtn = cepCell ? cepCell.querySelector("button.ui-button-icon-only") : null;

      if (cepCell && cepBtn) {
        cepBtn.classList.add("sigaa-ux-sigeventos-cep-btn");
        cepBtn.setAttribute("aria-label", "Buscar endereço pelo CEP");
        cepBtn.setAttribute("title", "Buscar endereço pelo CEP");

        const legacySearchIcon = cepBtn.querySelector(".ui-icon-search");
        if (legacySearchIcon) legacySearchIcon.setAttribute("aria-hidden", "true");

        if (!cepBtn.querySelector(".sigaa-ux-sigeventos-cep-icon")) {
          cepBtn.prepend(makeIcon("find", "sigaa-ux-sigeventos-cep-icon"));
        }

        if (!cepInput.closest(".sigaa-ux-sigeventos-cep-group")) {
          const group = document.createElement("div");
          group.className = "sigaa-ux-sigeventos-cep-group";
          cepInput.before(group);
          group.append(cepInput, cepBtn);
        }
      }
    }

    // ── 3. Linha UF / Município e selects PrimeFaces ─────────────────────────
    const municipioMenu = form.querySelector('[id$=":endMunicipio"]');
    if (municipioMenu) {
      const municipioCell = municipioMenu.closest("td");
      if (municipioCell) {
        municipioCell.classList.add("sigaa-ux-sigeventos-municipio-cell");

        if (!municipioCell.querySelector(".sigaa-ux-sigeventos-inline-label")) {
          const focusInput = municipioMenu.querySelector('input[id$="_focus"]');
          const labelEl = document.createElement("label");
          labelEl.className = "sigaa-ux-sigeventos-inline-label required";
          if (focusInput && focusInput.id) {
            labelEl.htmlFor = focusInput.id;
          }
          labelEl.textContent = "Município";

          const nodes = Array.from(municipioCell.childNodes);
          for (const node of nodes) {
            if (node === municipioMenu) break;
            if (node.nodeType === Node.TEXT_NODE && /munic[ií]pio/i.test(node.textContent || "")) {
              node.remove();
            } else if (
              node.nodeType === Node.ELEMENT_NODE &&
              node.tagName === "SPAN" &&
              node.classList.contains("required")
            ) {
              node.remove();
            }
          }

          municipioMenu.before(labelEl);
        }
      }
    }

    table.querySelectorAll(".ui-selectonemenu").forEach(enhanceSelectOneMenu);

    // ── 4. Botões de ação no rodapé (<tfoot>) ────────────────────────────────
    const tfootCell = table.querySelector("tfoot td");
    if (tfootCell) tfootCell.classList.add("sigaa-ux-sigeventos-actions-cell");

    const alterarBtn = form.querySelector('button[id$=":cmdButtonAlterar"]');
    if (alterarBtn) {
      alterarBtn.classList.add("sigaa-ux-btn-primary", "sigaa-ux-sigeventos-btn-primary");
    }

    const cancelarBtn = form.querySelector('button[id$=":cmdButtonCancelarAlteraca"]');
    if (cancelarBtn) {
      cancelarBtn.classList.add("sigaa-ux-btn-secondary", "sigaa-ux-sigeventos-btn-secondary");
    }
  }

  enhanceForm();

  // Reaplica após updates AJAX do PrimeFaces (busca de CEP e mudança de UF).
  const observer = new MutationObserver(() => {
    const currentTable = document.getElementById("tableFormCadastro");
    if (currentTable && currentTable.dataset.sigaaUxEnhanced !== "1") {
      enhanceForm();
    }
  });
  observer.observe(content, { childList: true, subtree: true });
})();
