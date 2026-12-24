/* SIGAA MAIS — Portal Público do SIGRH · Página de Erro / 404 */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;

  const conteudo = document.getElementById("conteudo");
  const principal = conteudo ? conteudo.querySelector(".principal") : null;
  const colDir = principal ? principal.querySelector(".colDir") : null;
  if (!principal || !colDir) return;

  const body = document.body;
  if (body.dataset.sigaaUxSigrhErroInit === "1") return;
  body.dataset.sigaaUxSigrhErroInit = "1";

  document.documentElement.classList.add("sigaa-ux-document");
  body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-erro-active");

  const UX = window.SigaaUX || {};
  const Icons = UX.Icons;
  const Preferences = UX.Preferences;

  if (Preferences && typeof Preferences.init === "function") {
    Preferences.init();
  }

  function makeIcon(name, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(name, className);
    }
    return document.createTextNode("");
  }

  // Substitui icon_404.jpg por icone SVG + badge 404
  const colEsq = principal.querySelector(".colEsq");
  if (colEsq) {
    const img404 = colEsq.querySelector('img[src*="icon_404"]');
    if (img404) {
      const iconBox = document.createElement("div");
      iconBox.className = "sigaa-ux-sigrh-err-illustration";
      iconBox.setAttribute("aria-hidden", "true");

      const svgWrap = document.createElement("span");
      svgWrap.className = "sigaa-ux-sigrh-err-icon";
      svgWrap.appendChild(makeIcon("info", "sigaa-ux-sigrh-err-svg"));

      const codeBadge = document.createElement("span");
      codeBadge.className = "sigaa-ux-sigrh-err-code";
      codeBadge.textContent = "404";

      iconBox.append(svgWrap, codeBadge);
      img404.replaceWith(iconBox);
    }
  }

  // Botoes de acao (Pagina Inicial e Voltar)
  const inicialLink = colDir.querySelector(".btn.inicial a");
  if (inicialLink) {
    if ((inicialLink.getAttribute("href") || "").trim() === "") {
      inicialLink.setAttribute("href", "/sigrh/public/home.jsf");
    }
    const label = inicialLink.textContent.trim() || "Página Inicial";
    inicialLink.textContent = "";
    inicialLink.append(
      makeIcon("home", "sigaa-ux-sigrh-err-btn-icon"),
      document.createTextNode(label)
    );
  }

  const voltaLink = colDir.querySelector(".btn.volta a");
  if (voltaLink) {
    const label = voltaLink.textContent.trim() || "Voltar";
    voltaLink.textContent = "";
    voltaLink.append(
      makeIcon("arrowLeft", "sigaa-ux-sigrh-err-btn-icon"),
      document.createTextNode(label)
    );
  }

  // Agrupa os botoes lado a lado
  const btnInicial = colDir.querySelector(".btn.inicial");
  const btnVolta = colDir.querySelector(".btn.volta");
  if (btnInicial || btnVolta) {
    const actionsRow = document.createElement("div");
    actionsRow.className = "sigaa-ux-sigrh-err-actions";
    if (btnVolta) {
      btnVolta.parentNode.insertBefore(actionsRow, btnVolta);
      actionsRow.appendChild(btnVolta);
    }
    if (btnInicial) {
      if (!actionsRow.parentNode) {
        btnInicial.parentNode.insertBefore(actionsRow, btnInicial);
      }
      actionsRow.appendChild(btnInicial);
    }
  }
})();
