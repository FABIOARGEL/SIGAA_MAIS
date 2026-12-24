/* SIGAA MAIS — SIGAdmin · Recuperação Pública
   (/admin/public/recuperar_codigo.jsf, recuperar_login.jsf e recuperar_senha.jsf)
   Usa PageShell + page-components e preserva JSF, captcha e ações legadas. */

(() => {
  "use strict";

  const form = document.querySelector(
    'form[action*="/admin/public/recuperar_codigo.jsf"], form[action*="/admin/public/recuperar_login.jsf"], form[action*="/admin/public/recuperar_senha.jsf"]'
  );
  const isPage =
    window.location.pathname.includes("/admin/public/recuperar_codigo.jsf") ||
    window.location.pathname.includes("/admin/public/recuperar_login.jsf") ||
    window.location.pathname.includes("/admin/public/recuperar_senha.jsf") ||
    Boolean(form);
  if (!isPage || !form) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-admin-recuperar-codigo-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-admin-recuperar-codigo-active");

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

  function enhanceForm() {
    form.classList.add("sigaa-ux-recuperar-codigo-form");
    const table = form.querySelector("table.formulario");
    if (!table) return;
    table.classList.add("sigaa-ux-form-card");
    table.removeAttribute("width");
    table.removeAttribute("align");
    table.removeAttribute("style");
    table.querySelectorAll("th[nowrap], td[nowrap]").forEach((el) => el.removeAttribute("nowrap"));

    // Linhas de campos e linha de captcha
    table.querySelectorAll(":scope > tbody > tr").forEach((row) => {
      const captchaImg = row.querySelector('img[src*="captcha"]');
      if (captchaImg) {
        row.classList.add("sigaa-ux-captcha-row");
        const innerTd = captchaImg.closest("table")?.closest("td");
        if (innerTd) innerTd.removeAttribute("align");

        const captchaTable = captchaImg.closest("table");
        if (captchaTable) {
          captchaTable.classList.add("sigaa-ux-captcha-table");
          captchaTable.querySelectorAll("td[align]").forEach((td) => td.removeAttribute("align"));
          const hint = captchaTable.querySelector("em, i");
          if (hint) hint.classList.add("sigaa-ux-captcha-hint");
          const captchaInput = captchaTable.querySelector('input[type="text"]');
          if (captchaInput) {
            captchaInput.classList.add("sigaa-ux-text-input", "sigaa-ux-captcha-input");
            captchaInput.removeAttribute("size");
            if (!captchaInput.getAttribute("aria-label")) {
              captchaInput.setAttribute("aria-label", "Digite o conteúdo da imagem");
            }
            captchaInput.setAttribute("autocomplete", "off");
          }
        }

        captchaImg.classList.add("sigaa-ux-captcha-img");
        if (!captchaImg.getAttribute("alt")) {
          captchaImg.setAttribute("alt", "Imagem de verificação (captcha)");
        }
        return;
      }

      const cells = Array.from(row.children).filter((el) => el.tagName === "TD" || el.tagName === "TH");
      if (cells.length >= 2) {
        const labelCell = cells[0];
        const valueCell = cells[1];
        const textInput = valueCell.querySelector('input[type="text"]');
        if (textInput) {
          const label = (labelCell.textContent || "").replace(/[:\s]+$/, "").trim();
          const lower = label.toLowerCase();
          if (labelCell.tagName === "TD") labelCell.classList.add("sigaa-ux-field-label");
          textInput.classList.add("sigaa-ux-text-input");
          if (lower.includes("e-mail")) textInput.classList.add("sigaa-ux-email-input");
          textInput.removeAttribute("size");
          if (label && !textInput.getAttribute("aria-label")) {
            textInput.setAttribute("aria-label", label);
          }
          if (lower.includes("e-mail")) {
            textInput.setAttribute("autocomplete", "email");
          } else if (lower.includes("login")) {
            textInput.setAttribute("autocomplete", "username");
          }
        }
      }
    });

    // Botões de ação (tfoot)
    const submitRow = table.querySelector("tfoot > tr");
    if (submitRow) {
      submitRow.classList.add("sigaa-ux-submit-row");
      submitRow.querySelectorAll("td[align]").forEach((td) => td.removeAttribute("align"));
    }
    const submitBtn = table.querySelector('tfoot input[type="submit"]');
    if (submitBtn) {
      submitBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-primary", "sigaa-ux-submit-btn");
    }
    const backBtn = table.querySelector('tfoot input[type="button"]');
    if (backBtn) {
      backBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary", "sigaa-ux-cancel-btn");
    }
  }

  enhanceForm();
  new MutationObserver(debounce(enhanceForm, 60)).observe(form, { childList: true, subtree: true });

  const container = safeQuery("#container");
  if (container) container.querySelectorAll(":scope > br").forEach((br) => br.remove());
  const content = safeQuery("#conteudo");
  if (content) content.querySelectorAll(":scope > br").forEach((br) => br.remove());
  form.querySelectorAll(":scope > br").forEach((br) => br.remove());
})();
