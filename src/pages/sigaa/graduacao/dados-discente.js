/* SIGAA MAIS — Graduação · Atualizar Dados Pessoais de Discente
   Enriquece cabeçalho, painel de usuário, instruções, formulário de dados,
   busca de CEP, dicas de ajuda SVG, confirmação de senha e botões de ação,
   preservando RichFaces/A4J, Prototype e MyFaces Calendar. */

(() => {
  "use strict";

  if (
    document.querySelector("#portal-docente") ||
    document.querySelector("#baseLayout #formAva") ||
    document.querySelector("#relatorio-container, #relatorio-paisagem-container")
  ) {
    return;
  }

  const form = document.querySelector(
    '#formDiscente, form[action*="/graduacao/discente/dados_discente.jsf"]'
  );
  const isDadosDiscentePage =
    (window.location.pathname.includes("/graduacao/discente/dados_discente.jsf") && !document.querySelector("#conteudo form:not(#form_menu_discente)")) ||
    Boolean(form);

  if (!isDadosDiscentePage) return;
  if (document.querySelector("#portal-docente")) return;
  if (
    !document.body ||
    document.body.classList.contains("sigaa-ux-graduacao-dados-discente-active")
  ) {
    return;
  }

  document.body.classList.add(
    "sigaa-ux-active",
    "sigaa-ux-graduacao-dados-discente-active"
  , "sigaa-ux-page-shell");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Cabeçalho institucional, viewport e painel do usuário via PageShell compartilhado
  if (window.SigaaUX && window.SigaaUX.PageShell) {
    window.SigaaUX.PageShell.init({ mobileNav: false });
  }

  // ── 3. Instruções (.descricaoOperacao) ─────────────────────────────────────
  document.querySelectorAll("#conteudo .descricaoOperacao").forEach((notice) => {
    notice.classList.add("sigaa-ux-operation-notice");
    notice.setAttribute("role", "note");
  });

  // ── 4. Formulário de dados do discente ─────────────────────────────────────
  if (form) {
    form.classList.add("sigaa-ux-dados-discente-form");

    // Botão de busca de CEP com ícone SVG
    const cepLink = form.querySelector('a[onclick*="ConsultadorCep.consultar"]');
    if (cepLink && !cepLink.classList.contains("sigaa-ux-cep-btn")) {
      cepLink.classList.add("sigaa-ux-cep-btn");
      cepLink.setAttribute("aria-label", "Buscar endereço pelo CEP informado");
      cepLink.setAttribute("title", "Buscar CEP");
      cepLink.textContent = "";
      cepLink.appendChild(makeIcon("research", "sigaa-ux-cep-icon"));
      const lbl = document.createElement("span");
      lbl.textContent = "Buscar CEP";
      cepLink.appendChild(lbl);
    }

    // Substitui ícones required.gif por indicador acessível limpo
    form.querySelectorAll('img[src*="required.gif"]').forEach((reqImg) => {
      const dot = document.createElement("span");
      dot.className = "sigaa-ux-required-dot";
      dot.setAttribute("aria-hidden", "true");
      dot.textContent = "*";
      reqImg.replaceWith(dot);
    });

    // Substitui ícones ajuda.gif por botão SVG acessível (suporta hover, clique e teclado)
    form.querySelectorAll('img[src*="ajuda.gif"]').forEach((helpImg) => {
      const cell = helpImg.closest("td");
      const popUp = cell ? cell.querySelector(".popUp") : null;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-help-trigger";
      btn.setAttribute("aria-label", "Ver explicação sobre este campo");
      if (popUp && popUp.id) {
        btn.setAttribute("aria-controls", popUp.id);
        btn.setAttribute("aria-expanded", "false");
      }
      btn.appendChild(makeIcon("info", "sigaa-ux-help-icon"));

      if (popUp) {
        const showPop = () => {
          popUp.style.visibility = "visible";
          btn.setAttribute("aria-expanded", "true");
        };
        const hidePop = () => {
          popUp.style.visibility = "hidden";
          btn.setAttribute("aria-expanded", "false");
        };
        btn.addEventListener("mouseenter", showPop);
        btn.addEventListener("mouseleave", hidePop);
        btn.addEventListener("focus", showPop);
        btn.addEventListener("blur", hidePop);
        btn.addEventListener("click", () => {
          const isOpen = popUp.style.visibility === "visible";
          if (isOpen) hidePop();
          else showPop();
        });
      }

      helpImg.replaceWith(btn);
    });

    // Substitui ícone calendar.gif pelo seletor nativo padrão
    form.querySelectorAll('img[src*="calendar.gif"]').forEach((calImg) => {
      const textInput = calImg.closest("td")?.querySelector('input[type="text"]') || null;
      const calBtn = document.createElement("button");
      calBtn.type = "button";
      calBtn.className = "sigaa-ux-calendar-btn";
      calBtn.setAttribute("aria-label", "Abrir calendário para selecionar data");
      calBtn.setAttribute("title", "Selecionar data");
      calBtn.appendChild(makeIcon("calendar", "sigaa-ux-calendar-icon"));
      calImg.replaceWith(calBtn);
      if (textInput && SigaaUX.DOM.attachNativeDatePicker) {
        SigaaUX.DOM.attachNativeDatePicker(calBtn, textInput);
      }
    });

    // Marca linhas de somente leitura vs editáveis e subformulários
    const mainTable = form.querySelector(":scope > table.formulario");
    if (mainTable) {
      mainTable.querySelectorAll(":scope > tbody > tr").forEach((row) => {
        if (row.querySelector(":scope > td.subFormulario")) {
          row.classList.add("sigaa-ux-subform-row");
          return;
        }
        if (row.querySelector("table.confirmacao, .descricaoOperacao")) {
          row.classList.add("sigaa-ux-block-row");
          return;
        }
        const ths = Array.from(row.querySelectorAll(":scope > th"));
        const tds = Array.from(row.querySelectorAll(":scope > td"));
        if (ths.length === 1 && tds.length === 0) {
          row.classList.add("sigaa-ux-orphan-th-row");
        }
        if (tds.length > 0 && tds.every((td) => !(td.textContent || "").trim() && !td.querySelector("input, select"))) {
          row.classList.add("sigaa-ux-empty-fields-row");
        }
      });
    }

    // Estiliza legenda inferior de campo obrigatório
    const requiredLegend = form.querySelector(":scope > center");
    if (requiredLegend) {
      requiredLegend.classList.add("sigaa-ux-required-legend");
    }
  }

  // ── 5. Link de retorno ao Portal do Discente e rodapé ─────────────────────
  const backLink = document.querySelector('#container > div > a[href*="verPortalDiscente.do"]');
  if (backLink && backLink.parentElement) {
    backLink.parentElement.classList.add("sigaa-ux-back-bar");
    backLink.classList.add("sigaa-ux-back-link");
    if (!backLink.querySelector(".sigaa-ux-back-icon")) {
      backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-graduacao-footer");
})();
