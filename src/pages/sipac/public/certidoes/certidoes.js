(() => {
  "use strict";
  if (!document.body.classList.contains("sigaa-ux-sipac-public-active")) return;

  const panel = document.getElementById("p-certidoes");
  if (panel) panel.dataset.sigaaUxMenuModule = "certidoes";

  const api = window.SigaaUX && window.SigaaUX.SipacPublic;
  const corpo = document.getElementById("corpo");
  if (!api || !corpo) return;

  const topico = corpo.querySelector(".topico > h2");
  if (!topico || !/certid[õo]es/i.test(api.cleanText(topico))) return;

  // Padroniza o estado vazio "Não há Certidões Anexadas." dentro da tabela legada
  const blueTable = corpo.querySelector("table.blue");
  const outerTable = blueTable ? blueTable.closest("table:not(.blue)") : null;
  const targetBox = outerTable || blueTable;
  if (targetBox && /n[ãa]o\s+h[áa]\s+certid[õo]es\s+anexadas/i.test(api.cleanText(corpo))) {
    const emptyCard = document.createElement("div");
    emptyCard.className = "sigaa-ux-sipac-pub-cert-empty";
    emptyCard.append(
      api.makeIcon("fileText", ""),
      document.createTextNode("Não há certidões anexadas.")
    );
    targetBox.replaceWith(emptyCard);
  }

  // Padroniza o botão "Voltar ao menu principal"
  corpo.querySelectorAll('a[href*="/public/index.jsf"], a[href*="/public"]').forEach((link) => {
    const txt = api.cleanText(link);
    if (!/voltar/i.test(txt)) return;
    const parent = link.parentElement;
    if (parent && parent.tagName === "DIV") {
      parent.removeAttribute("style");
      parent.className = "sigaa-ux-sipac-pub-back-bar";
    }
    link.removeAttribute("style");
    link.classList.add("sigaa-ux-sipac-pub-back-btn");
    link.textContent = "";
    link.append(
      api.makeIcon("arrowLeft", ""),
      document.createTextNode(txt.replace(/^[<\s]+/, "").trim() || "Voltar")
    );
  });
})();
