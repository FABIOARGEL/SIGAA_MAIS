(() => {
  "use strict";
  if (!document.body.classList.contains("sigaa-ux-sipac-public-active")) return;

  const pComunicados = document.getElementById("p-comunicados");
  if (!pComunicados) return;

  const dlComunicados = pComunicados.querySelector("dl.comunicados");
  if (dlComunicados) {
    const inner = dlComunicados.querySelector("div.comunicados");
    const hasContent =
      inner &&
      Array.from(inner.children).some((el) => el.tagName !== "H3");
    if (!hasContent) {
      dlComunicados.hidden = true;
      const formEl = pComunicados.querySelector("form");
      if (formEl) formEl.classList.add("sigaa-ux-sipac-pub-single-col");
    }
  }

  const scrollTable = pComunicados.querySelector(".scrollTable");
  const tbody = scrollTable && scrollTable.querySelector("tbody");
  if (scrollTable && tbody && !tbody.querySelector("tr")) {
    scrollTable.hidden = true;
  }

  document
    .querySelectorAll('#opcoes-modulo .painel a[href*="listaEditais.do"]')
    .forEach((link) => {
      link.classList.add("sigaa-ux-sipac-pub-action-btn");
    });
})();
