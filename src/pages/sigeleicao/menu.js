/* SIGAA MAIS — SIGEleição · Menu de Eleições (/sigeleicao/admineleicao/eleicao/menu.jsf)
   Reutiliza SigaaUX.SigeleicaoShell e preserva 100% dos forms, jsfcljs e ViewState. */

(() => {
  "use strict";

  const form = document.querySelector("form#formMenu");
  if (!form || !form.querySelector("#operacoes-subsistema")) return;

  const body = document.body;
  if (!body || body.dataset.sigaaUxSigeleicaoMenuInit === "1") return;
  body.dataset.sigaaUxSigeleicaoMenuInit = "1";

  const UX = window.SigaaUX || {};
  if (!UX.SigeleicaoShell || !UX.SigeleicaoShell.init("sigaa-ux-sigeleicao-menu-active")) {
    return;
  }

  const Icons = UX.Icons;
  function makeIcon(name, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(name, className);
    }
    return document.createTextNode("");
  }

  const content = document.getElementById("conteudo");
  if (!content) return;

  // Normaliza titulo h2 sem adicionar icones extras
  const heading = form.querySelector("h2");
  if (heading) heading.classList.add("sigaa-ux-sigeleicao-title");

  // Transforma grupos de #operacoes-subsistema .aba em cards limpos
  const menuWrap =
    form.querySelector("#operacoes-subsistema .aba") ||
    form.querySelector("#operacoes-subsistema");
  if (menuWrap) {
    menuWrap.classList.add("sigaa-ux-sigeleicao-grid");

    const topLists = Array.from(menuWrap.querySelectorAll(":scope > ul"));
    topLists.forEach((ul) => {
      const groupLi = ul.querySelector(":scope > li");
      if (!groupLi) return;

      const subList = groupLi.querySelector(":scope > ul");
      if (!subList) return;

      // Extrai titulo do grupo (nos de texto diretos)
      let groupTitle = "";
      Array.from(groupLi.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          groupTitle += node.textContent;
          node.textContent = "";
        }
      });
      groupTitle = groupTitle.replace(/\s+/g, " ").trim() || "Opções";

      const isVoting = /vota[cç][aã]o/i.test(groupTitle);
      ul.classList.add("sigaa-ux-sigeleicao-card");

      const header = document.createElement("div");
      header.className = "sigaa-ux-sigeleicao-card-head";
      header.append(
        makeIcon(isVoting ? "check" : "fileCheck", "sigaa-ux-sigeleicao-head-icon")
      );
      const titleSpan = document.createElement("span");
      titleSpan.textContent = groupTitle;
      header.append(titleSpan);
      groupLi.insertBefore(header, subList);

      subList.classList.add("sigaa-ux-sigeleicao-list");
      Array.from(subList.querySelectorAll(":scope > li")).forEach((itemLi) => {
        itemLi.classList.add("sigaa-ux-sigeleicao-item");

        // Caso 1: Botao submit "Votar"
        const submit = itemLi.querySelector('input[type="submit"]');
        if (submit) {
          submit.classList.remove("link_menu_css");
          submit.classList.add("sigaa-ux-sigeleicao-vote-btn");
          const wrap = document.createElement("div");
          wrap.className = "sigaa-ux-sigeleicao-vote-row";
          const icon = makeIcon("check", "sigaa-ux-sigeleicao-item-icon");
          itemLi.insertBefore(wrap, submit);
          wrap.append(icon, submit, makeIcon("chevronRight", "sigaa-ux-sigeleicao-item-arrow"));
          wrap.addEventListener("click", (event) => {
            if (event.target !== submit) submit.click();
          });
          return;
        }

        // Caso 2: Links (Download formulario, Codigo fonte auditado)
        const link = itemLi.querySelector("a");
        if (!link) return;

        link.classList.add("sigaa-ux-sigeleicao-link");
        const legacyImg = link.querySelector("img");
        const isDownload = Boolean(legacyImg) || /baixar|download/i.test(link.textContent || "");
        const isAudit = /c[oó]digo fonte|audit/i.test(link.textContent || "");
        if (legacyImg) legacyImg.remove();

        const labelText = (link.textContent || "").replace(/\s+/g, " ").trim();
        link.textContent = "";

        const iconKey = isDownload ? "download" : isAudit ? "shield" : "fileCheck";
        const labelSpan = document.createElement("span");
        labelSpan.className = "sigaa-ux-sigeleicao-item-label";
        labelSpan.textContent = labelText;

        link.append(
          makeIcon(iconKey, "sigaa-ux-sigeleicao-item-icon"),
          labelSpan,
          makeIcon("chevronRight", "sigaa-ux-sigeleicao-item-arrow")
        );
      });
    });
  }

})();
