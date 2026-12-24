/* SIGAA MAIS — SIGAdmin · Auto Cadastro (/admin/ufopa/auto_cadastro/form.jsf)
   Usa PageShell + page-components e preserva JSF/A4J, RichFaces suggestionbox e máscaras. */

(() => {
  "use strict";

  const form = document.querySelector('form[action*="/admin/ufopa/auto_cadastro/"]');
  const isPage =
    window.location.pathname.includes("/admin/ufopa/auto_cadastro/") || Boolean(form);
  if (!isPage || !form) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-admin-auto-cadastro-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-admin-auto-cadastro-active");

  const { safeQuery, debounce } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  if (SigaaUX.PageShell && typeof SigaaUX.PageShell.init === "function") {
    SigaaUX.PageShell.init({ mobileNav: false });
  } else {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-page-shell");
  }

  // Remove traço solto no título institucional (ex.: "UFOPA - SIGAdmin -")
  const headerTitle = safeQuery("#info-sistema h1");
  if (headerTitle) {
    Array.from(headerTitle.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const cleaned = node.textContent.replace(/\s*-\s*$/, "").replace(/^\s*-\s*/, "");
        if (cleaned !== node.textContent) node.textContent = cleaned;
      }
    });
    const span = headerTitle.querySelector("span");
    if (span) {
      span.textContent = span.textContent.replace(/\s*-\s*$/, "").trim();
    }
  }

  // Garante barra de ferramentas (.dir) no #info-sistema com Voltar + seletor de tema
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader && !systemHeader.querySelector(".dir")) {
    const tools = document.createElement("div");
    tools.className = "dir sigaa-ux-header-tools";
    tools.setAttribute("aria-label", "Acessibilidade e navegação");

    const back = document.createElement("a");
    back.className = "sigaa-ux-exit-link sigaa-ux-header-back-link";
    back.href = document.referrer || "https://sigadmin.ufopa.edu.br/admin/";
    back.setAttribute("aria-label", "Voltar à página anterior");
    back.append(
      makeIcon("arrowLeft", "sigaa-ux-header-btn-icon"),
      document.createTextNode("Voltar")
    );
    back.addEventListener("click", (e) => {
      if (window.history.length > 1) {
        e.preventDefault();
        window.history.back();
      }
    });

    tools.appendChild(back);
    systemHeader.appendChild(tools);

    if (SigaaUX.Preferences && typeof SigaaUX.Preferences.init === "function") {
      SigaaUX.Preferences.init();
    }
  }

  // Oculta faixa vazia do painel de usuário em páginas públicas
  const userPanel = safeQuery("#painel-usuario");
  if (userPanel && !userPanel.querySelector("#info-usuario, #menu-usuario")) {
    userPanel.classList.add("sigaa-ux-empty-user-panel");
  }

  // Reaproveita componente compartilhado de aviso de operação
  const notice = safeQuery("#conteudo .descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
  }

  function labelText(th) {
    return (th.textContent || "").replace(/[:\s*]+$/, "").trim();
  }

  function wrapInlineControl(td, input, control, extraNode) {
    if (!td || !input || !control) return;
    if (input.closest(".sigaa-ux-field-inline")) return;

    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-field-inline";
    input.before(wrap);
    wrap.append(input, control);
    if (extraNode && extraNode !== control && extraNode.parentElement === td) {
      wrap.appendChild(extraNode);
    }
  }

  function enhanceForm() {
    form.classList.add("sigaa-ux-auto-cadastro-form");
    const table = form.querySelector("table.formulario");
    if (!table) return;
    table.classList.add("sigaa-ux-form-card");
    table.removeAttribute("width");
    table.removeAttribute("cellpadding");
    table.removeAttribute("align");

    table.querySelectorAll("th[width], td[nowrap], th[nowrap]").forEach((el) => {
      el.removeAttribute("width");
      el.removeAttribute("nowrap");
    });

    // Inputs, selects e aria-label
    table.querySelectorAll(":scope > tbody > tr").forEach((row) => {
      const pairs = [];
      const cells = Array.from(row.children).filter((el) => el.tagName === "TH" || el.tagName === "TD");
      for (let i = 0; i < cells.length; i += 1) {
        if (cells[i].tagName === "TH" && cells[i + 1] && cells[i + 1].tagName === "TD") {
          pairs.push([cells[i], cells[i + 1]]);
        }
      }
      pairs.forEach(([th, td]) => {
        const text = labelText(th);
        td.querySelectorAll('input[type="text"], input[type="password"], select').forEach((el) => {
          el.classList.add("sigaa-ux-text-input");
          el.removeAttribute("style");
          el.removeAttribute("size");
          if (text && !el.getAttribute("aria-label")) el.setAttribute("aria-label", text);
        });
      });
    });

    // Dica inline do campo Matrícula SIAPE
    const matInput = document.getElementById("form:matricula");
    if (matInput && matInput.parentElement && !matInput.parentElement.querySelector(".sigaa-ux-field-hint")) {
      Array.from(matInput.parentElement.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
          const hint = document.createElement("span");
          hint.className = "sigaa-ux-field-hint";
          hint.textContent = node.textContent.trim();
          node.replaceWith(hint);
        }
      });
    }

    // Ajuda (ajuda.gif) acessível por teclado/toque e hover
    table.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      if (img.dataset.sigaaUxHelp) return;
      img.dataset.sigaaUxHelp = "1";
      const td = img.closest("td");
      const popup = img.parentElement ? img.parentElement.querySelector(".popUp") : null;
      const popupHost = popup ? popup.closest("span") : null;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-help-btn";
      btn.setAttribute("aria-label", "Ajuda");
      btn.append(makeIcon("info", "sigaa-ux-help-icon"));
      if (popup && popup.id) btn.setAttribute("aria-controls", popup.id);
      btn.setAttribute("aria-expanded", "false");

      const setOpen = (open) => {
        if (!popup) return;
        popup.style.visibility = open ? "visible" : "hidden";
        btn.setAttribute("aria-expanded", String(open));
      };

      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!popup) return;
        setOpen(popup.style.visibility !== "visible");
      });
      btn.addEventListener("mouseenter", () => setOpen(true));
      btn.addEventListener("mouseleave", () => setOpen(false));
      btn.addEventListener("keydown", (e) => {
        if (e.key === "Escape") setOpen(false);
      });
      document.addEventListener("click", (e) => {
        if (!btn.contains(e.target) && (!popup || !popup.contains(e.target))) {
          setOpen(false);
        }
      });

      const fieldInput = td ? td.querySelector('input[type="text"], input[type="password"], select') : null;
      img.replaceWith(btn);
      if (td && fieldInput) {
        wrapInlineControl(td, fieldInput, btn, popupHost);
      }
    });

    // Calendário legado -> seletor nativo + inline wrapper
    const calImg = table.querySelector('img[src*="calendar.gif"]');
    const dateInput = document.getElementById("form:nascimento");
    if (calImg && dateInput && !table.querySelector(".sigaa-ux-date-btn")) {
      const td = dateInput.closest("td");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-date-btn";
      btn.setAttribute("aria-label", "Abrir calendário de data de nascimento");
      btn.append(makeIcon("calendar", "sigaa-ux-date-icon"));
      calImg.after(btn);
      if (typeof SigaaUX.DOM.attachNativeDatePicker === "function") {
        SigaaUX.DOM.attachNativeDatePicker(btn, dateInput, calImg);
      }
      if (td) {
        wrapInlineControl(td, dateInput, btn);
      }
    }

    // Garante que wrappers inline já existentes mantenham popupHost fora do fluxo
    table.querySelectorAll(".sigaa-ux-field-inline > span").forEach((span) => {
      if (span.querySelector(".popUp")) {
        span.classList.add("sigaa-ux-help-popup-anchor");
      }
    });

    // Linha dividida Data de Nascimento + Sexo
    const sexo = document.getElementById("form:sexo");
    if (sexo) {
      sexo.classList.add("sigaa-ux-radio-group");
      sexo.setAttribute("role", "radiogroup");
      sexo.setAttribute("aria-label", "Sexo");
      const splitRow = sexo.closest("table.sigaa-ux-form-card > tbody > tr");
      if (splitRow) splitRow.classList.add("sigaa-ux-split-row");
    } else if (dateInput) {
      const splitRow = dateInput.closest("table.sigaa-ux-form-card > tbody > tr");
      if (splitRow && splitRow.querySelectorAll(":scope > th").length > 1) {
        splitRow.classList.add("sigaa-ux-split-row");
      }
    }

    // Sub-tabelas de Unidade / Ramal
    ["form:panelUnidade", "form:panelRamal"].forEach((id) => {
      const panel = document.getElementById(id);
      if (!panel) return;
      panel.classList.add("sigaa-ux-inner-panel");
      const outerRow = panel.closest("tr");
      if (outerRow) outerRow.classList.add("sigaa-ux-inner-panel-row");
      panel.querySelectorAll("table").forEach((t) => {
        t.removeAttribute("width");
        t.classList.add("sigaa-ux-inner-table");
      });
      panel.querySelectorAll("th[width]").forEach((el) => el.removeAttribute("width"));
      const input = panel.querySelector('input[type="text"]');
      const th = panel.querySelector("th");
      if (input) {
        input.classList.add("sigaa-ux-text-input");
        input.removeAttribute("style");
        if (th && !input.getAttribute("aria-label")) input.setAttribute("aria-label", labelText(th));
      }
    });

    // Botões de ação (tfoot) reaproveitando page-components.css
    const submit = document.getElementById("form:cadastrar");
    if (submit) {
      submit.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary", "sigaa-ux-submit-btn");
      const row = submit.closest("tr");
      if (row) row.classList.add("sigaa-ux-submit-row");
    }
    const cancel = document.getElementById("form:cancelar");
    if (cancel) {
      cancel.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary", "sigaa-ux-cancel-btn");
    }
  }

  enhanceForm();
  new MutationObserver(debounce(enhanceForm, 60)).observe(form, { childList: true, subtree: true });

  // Legenda de campos obrigatórios abaixo do formulário
  const topic = safeQuery("#conteudo .topico");
  if (topic) {
    topic.querySelectorAll(":scope > table").forEach((tbl) => {
      if ((tbl.textContent || "").toLowerCase().includes("preenchimento obrigat")) {
        tbl.classList.add("sigaa-ux-required-legend");
        tbl.removeAttribute("width");
        tbl.removeAttribute("align");
      }
    });
  }

  const container = safeQuery("#container");
  if (container) container.querySelectorAll(":scope > br").forEach((br) => br.remove());
  const content = safeQuery("#conteudo");
  if (content) content.querySelectorAll(":scope > br").forEach((br) => br.remove());
})();
