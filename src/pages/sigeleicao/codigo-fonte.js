/* SIGAA MAIS — SIGEleição · Códigos Fonte Auditados
   Reutiliza SigaaUX.SigeleicaoShell e preserva 100% do conteúdo e forms legados. */

(() => {
  "use strict";

  const content = document.getElementById("conteudo");
  if (!content) return;

  const heading = content.querySelector(":scope > h2, form > h2");
  const headingText = (heading && heading.textContent) || "";
  const isAuditPage =
    /c[oó]digos?\s+fonte\s+auditados?/i.test(headingText) ||
    Array.from(content.querySelectorAll("caption")).some((c) =>
      /c[oó]digos?\s+fonte\s+auditados?/i.test(c.textContent || "")
    );
  if (!isAuditPage) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeleicaoAuditInit === "1") return;
  body.dataset.sigaaUxSigeleicaoAuditInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeleicaoShell || !UX.SigeleicaoShell.init("sigaa-ux-sigeleicao-audit-active")) {
    return;
  }

  if (heading) heading.classList.add("sigaa-ux-sigeleicao-audit-title");

  content.querySelectorAll(".descricaoOperacao").forEach((desc) => {
    desc.removeAttribute("style");
    desc.removeAttribute("width");
  });

  content.querySelectorAll("table").forEach((table) => {
    table.removeAttribute("style");
    table.removeAttribute("width");
    if (!table.closest(".sigaa-ux-table-scroll")) {
      const wrap = document.createElement("div");
      wrap.className = "sigaa-ux-table-scroll sigaa-ux-sigeleicao-audit-table-wrap";
      table.parentNode.insertBefore(wrap, table);
      wrap.appendChild(table);
    }
  });
})();
