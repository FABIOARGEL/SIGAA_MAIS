/* SIGAA MAIS — Portal Público · Formulário de Validação de Documentos
   Escopo: /sigaa/public/autenticidade/* e forwards em tipo_documento.jsf / /sigaa/documentos/
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente")) return;

  const path = window.location.pathname || "";
  const isRoute =
    /^\/sigaa\/public\/autenticidade\//i.test(path) ||
    /^\/sigaa\/documentos\/?/i.test(path);

  const corpo = document.getElementById("corpo");
  if (!isRoute || !corpo) return;

  // Ignora a lista de tipos de documento (#operacoes-subsistema) e a tela de resultado autêntico
  if (corpo.querySelector("#operacoes-subsistema")) return;
  if (corpo.querySelector('form[action*="autentico.jsf"], img[src*="autenticacao.gif"]')) return;

  const form =
    corpo.querySelector('form[action*="/autenticidade/"]') ||
    corpo.querySelector("form#form") ||
    corpo.querySelector("form");
  const formTable = form ? form.querySelector("table.formulario") : null;
  if (!form || !formTable) return;

  if (!document.body || document.body.dataset.sigaaUxPublicAuthForm === "1") return;

  document.body.dataset.sigaaUxPublicAuthForm = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-auth-form-active");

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

  function cleanText(el) {
    return (el && el.textContent ? el.textContent : "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // 1. Título principal com ícone SVG
  const pageTitle = corpo.querySelector(":scope > h2");
  if (pageTitle && !pageTitle.querySelector(".sigaa-ux-auth-form-title-icon")) {
    const text = cleanText(pageTitle);
    const span = document.createElement("span");
    span.textContent = text;
    pageTitle.replaceChildren(makeIcon("shield", "sigaa-ux-auth-form-title-icon"), span);
  }

  // 2. Caption do formulário com ícone SVG
  const caption = formTable.querySelector("caption");
  if (caption && !caption.querySelector(".sigaa-ux-auth-form-caption-icon")) {
    const capText = document.createElement("span");
    capText.textContent = cleanText(caption);
    caption.replaceChildren(makeIcon("shield", "sigaa-ux-auth-form-caption-icon"), capText);
  }

  // 3. Linha de captcha (remove fundo cinza inline e destaca imagem com boa leitura)
  const captchaImg = formTable.querySelector('img#imagem, img[src*="captcha"]');
  if (captchaImg) {
    captchaImg.classList.add("sigaa-ux-auth-form-captcha-img");
    const captchaRow = captchaImg.closest("tr");
    if (captchaRow) captchaRow.classList.add("sigaa-ux-auth-form-captcha-row");
    const captchaCell = captchaImg.closest("td");
    if (captchaCell) captchaCell.classList.add("sigaa-ux-auth-form-captcha-cell");
  }

  // 4. Legenda de campos obrigatórios: garante "*" no lugar de required.gif
  corpo.querySelectorAll('img[src*="required.gif"]').forEach((img) => {
    if (img.dataset.sigaaUxReqReplaced !== "1") {
      img.dataset.sigaaUxReqReplaced = "1";
      img.dataset.sigaaUxIconReplaced = "1";
      img.classList.add("sigaa-ux-public-legacy-img-hidden");

      const star = document.createElement("span");
      star.className = "sigaa-ux-public-required-star";
      star.setAttribute("aria-hidden", "true");
      star.textContent = "*";
      if (img.parentNode) {
        img.parentNode.insertBefore(star, img);
      }
    }

    const reqWrap = img.closest("center, div.obrigatorio, p");
    if (reqWrap && reqWrap !== corpo) {
      reqWrap.classList.add("sigaa-ux-auth-form-req-note");
      reqWrap.querySelectorAll("br").forEach((br) => br.remove());
    }
  });

  // 5. Links de navegação inferior ("selecionar novo tipo de documento" / "voltar ao menu principal")
  const navLinks = Array.from(
    corpo.querySelectorAll('a[href*="tipo_documento.jsf"], a[href*="/sigaa/public/home.jsf"]')
  ).filter((link) => !link.closest("form") && !link.closest(".descricaoOperacao"));

  if (navLinks.length > 0) {
    const containers = new Set();

    navLinks.forEach((link) => {
      const parent = link.closest("div, center, p");
      if (parent && parent !== corpo) {
        containers.add(parent);
      }

      if (link.querySelector(".sigaa-ux-auth-form-nav-icon")) return;

      const href = String(link.getAttribute("href") || "").toLowerCase();
      const iconKey = href.includes("home.jsf") ? "home" : "arrowLeft";
      const raw = cleanText(link).replace(/[«<]+/g, "").trim();
      const label = raw
        ? raw.charAt(0).toUpperCase() + raw.slice(1)
        : href.includes("home.jsf")
          ? "Voltar ao menu principal"
          : "Selecionar novo tipo de documento";

      link.classList.add("sigaa-ux-auth-form-nav-link");
      const textSpan = document.createElement("span");
      textSpan.textContent = label;
      link.replaceChildren(makeIcon(iconKey, "sigaa-ux-auth-form-nav-icon"), textSpan);
    });

    containers.forEach((container) => {
      container.classList.add("sigaa-ux-auth-form-nav-wrap");
      Array.from(container.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          const cleaned = node.textContent.replace(/[|\u00a0\s]+/g, "");
          if (!cleaned) node.remove();
        }
      });
    });
  }

  // 6. Remove <br> espaçadores soltos diretos de #corpo
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.remove();
  });
})();
