/* SIGAA MAIS — Portal Público · Processos Seletivos
   Rota: /sigaa/public/processo_seletivo/lista.jsf
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  if (document.querySelector("#portal-docente") || document.getElementById("colEsq")) return;

  const corpo = document.getElementById("corpo");
  if (!corpo || !document.body) return;

  // Não ativa em forwards JSF para visualização ou formulários internos (exceto #consulta da própria lista)
  if (
    document.getElementById("formUsuario") ||
    corpo.querySelector("table.visualizacao, table.formulario:not(#consulta)")
  ) {
    return;
  }

  const path = window.location.pathname || "";
  const form = document.getElementById("form");
  const formAction = form ? form.getAttribute("action") || "" : "";
  const listTable = corpo.querySelector("table.listagem");
  const consultaTable = document.getElementById("consulta");
  const emptyNotice = corpo.querySelector(".aviso");
  const isFormMatch = Boolean(
    form && /\/processo_seletivo\/(lista|busca_inscricao)\.jsf/i.test(formAction)
  );
  const isRoute =
    /\/sigaa\/public\/processo_seletivo\/(lista|busca_inscricao)\.jsf/i.test(path) &&
    Boolean(
      (listTable && listTable.querySelector("td.agrupador")) ||
        consultaTable ||
        emptyNotice
    );

  if (!isFormMatch && !isRoute) return;
  if (document.body.dataset.sigaaUxPublicProcessoLista === "1") return;

  document.body.dataset.sigaaUxPublicProcessoLista = "1";
  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.remove("sigaa-ux-public-fallback-active");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-processo-lista-active");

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

  function clean(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  // 1. Título principal com ícone clipboard
  const h2 = corpo.querySelector(":scope > h2");
  if (h2 && !h2.querySelector(".sigaa-ux-ps-title-icon")) {
    const label = document.createElement("span");
    label.textContent = clean(h2.textContent);
    h2.classList.add("sigaa-ux-ps-title");
    h2.textContent = "";
    h2.append(makeIcon("clipboard", "sigaa-ux-ps-title-icon"), label);
  }

  // 2. Descrição da operação
  const notice = corpo.querySelector(".descricaoOperacao");
  if (notice) {
    notice.classList.add("sigaa-ux-operation-notice");
  }

  // 2b. Formulário de consulta de inscrições (#consulta)
  if (consultaTable) {
    consultaTable.removeAttribute("width");
    consultaTable.removeAttribute("style");
    consultaTable.classList.add("sigaa-ux-ps-consulta-form");

    consultaTable.querySelectorAll("tbody tr").forEach((tr) => {
      const th = tr.querySelector("th");
      const td = tr.querySelector("td");

      if (th) {
        th.removeAttribute("width");
        th.removeAttribute("style");
        if (!clean(th.textContent)) {
          th.classList.add("sigaa-ux-empty-th");
        }
      }

      if (td) {
        const chk = td.querySelector('input[type="checkbox"]');
        if (chk) {
          tr.classList.add("sigaa-ux-checkbox-tr");
          td.classList.add("sigaa-ux-checkbox-cell");
          if (!chk.getAttribute("aria-label")) {
            chk.setAttribute("aria-label", clean(td.textContent) || "Pessoa estrangeira sem CPF");
          }
        }

        const captchaImg = td.querySelector('img[src*="captcha"]');
        if (captchaImg) {
          tr.classList.add("sigaa-ux-captcha-tr");
          td.classList.add("sigaa-ux-captcha-cell");
          td.removeAttribute("style");
          if (!captchaImg.getAttribute("alt")) {
            captchaImg.setAttribute("alt", "Código de verificação");
          }
        }
      }
    });

    const cpfInput = document.getElementById("txtCPF");
    if (cpfInput && !cpfInput.getAttribute("aria-label")) {
      cpfInput.setAttribute("aria-label", "CPF ou Passaporte");
    }

    const captchaInput = document.getElementById("captcha");
    if (captchaInput && !captchaInput.getAttribute("aria-label")) {
      captchaInput.setAttribute("aria-label", "Conteúdo da imagem acima");
    }

    const tfootTd = consultaTable.querySelector("tfoot td");
    if (tfootTd) {
      Array.from(tfootTd.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && !clean(node.textContent)) {
          node.remove();
        }
      });
    }

    const submitBtns = Array.from(consultaTable.querySelectorAll('tfoot input[type="submit"]'));
    if (submitBtns[0]) submitBtns[0].classList.add("sigaa-ux-btn-primary");
    if (submitBtns[1]) submitBtns[1].classList.add("sigaa-ux-btn-secondary");
  }

  // 3. Área do candidato e Legenda
  const centerWrap = corpo.querySelector("#form > center");
  if (centerWrap) {
    centerWrap.classList.add("sigaa-ux-ps-actions-bar");
  }

  const candidateLink = corpo.querySelector(".area-candidato a");
  if (candidateLink && !candidateLink.classList.contains("sigaa-ux-candidate-btn")) {
    const text = clean(candidateLink.textContent);
    candidateLink.classList.add("sigaa-ux-candidate-btn");
    candidateLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = text;
    candidateLink.append(makeIcon("user", "sigaa-ux-candidate-icon"), span);
  }

  const legend = corpo.querySelector(".infoAltRem");
  if (legend) {
    legend.setAttribute("aria-label", "Legenda de ações");
    Array.from(legend.querySelectorAll("img")).forEach((img) => {
      const src = img.getAttribute("src") || "";
      const iconKey = /link\.png/i.test(src) ? "externalLink" : "find";
      const item = document.createElement("span");
      item.className = "sigaa-ux-legend-item";
      item.appendChild(makeIcon(iconKey, "sigaa-ux-legend-icon"));
      const nextNode = img.nextSibling;
      img.parentNode.insertBefore(item, img);
      img.remove();
      if (nextNode && nextNode.nodeType === Node.TEXT_NODE) {
        const text = clean(nextNode.textContent).replace(/^:\s*/, "");
        if (text) {
          const span = document.createElement("span");
          span.textContent = text;
          item.appendChild(span);
        }
        nextNode.remove();
      }
    });
  }

  // 4. Tabela de Processos Seletivos
  if (listTable) {
    listTable.classList.add("sigaa-ux-ps-list");
    listTable.querySelectorAll("thead th[width]").forEach((th) => th.removeAttribute("width"));

    const rows = Array.from(listTable.querySelectorAll("tbody > tr"));
    rows.forEach((tr) => {
      const agrupador = tr.querySelector("td.agrupador");
      if (agrupador) {
        tr.classList.add("sigaa-ux-ps-group-row");
        const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
        if (cells[1]) {
          cells[1].classList.add("sigaa-ux-ps-group-actions");
          Array.from(cells[1].childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE && !clean(node.textContent)) {
              node.remove();
            }
          });
          const progLink = cells[1].querySelector("a");
          if (progLink && !progLink.classList.contains("sigaa-ux-prog-link")) {
            const titleText = progLink.getAttribute("title") || "Acessar página do programa";
            progLink.classList.add("sigaa-ux-prog-link");
            progLink.setAttribute("aria-label", titleText);
            progLink.textContent = "";
            progLink.appendChild(makeIcon("externalLink", "sigaa-ux-prog-icon"));
          }
        }
        return;
      }

      if (tr.classList.contains("linhaPar") || tr.classList.contains("linhaImpar")) {
        tr.classList.add("sigaa-ux-ps-item-row");
        const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
        cells.forEach((td) => td.removeAttribute("width"));

        const courseCell = cells[0];
        const vagasCell = cells[1];
        const periodCell = cells[2];
        const actionCell = cells[3];
        const emptyCell = cells[4];

        if (courseCell) courseCell.classList.add("sigaa-ux-ps-course");

        if (vagasCell) {
          vagasCell.classList.add("sigaa-ux-ps-vagas");
          const vagasVal = clean(vagasCell.textContent);
          if (vagasVal) {
            vagasCell.setAttribute("data-label", "Vagas");
          }
        }

        if (periodCell) {
          periodCell.removeAttribute("nowrap");
          periodCell.classList.add("sigaa-ux-ps-period");
          const isClosed = periodCell.classList.contains("fechado");
          const periodText = clean(periodCell.textContent);
          if (periodText && !periodCell.querySelector(".sigaa-ux-period-badge")) {
            const badge = document.createElement("span");
            badge.className = `sigaa-ux-period-badge ${isClosed ? "is-closed" : "is-open"}`;
            badge.textContent = periodText;
            periodCell.textContent = "";
            periodCell.appendChild(badge);
          }
        }

        if (actionCell) {
          actionCell.classList.add("sigaa-ux-ps-action");
          const viewLink = actionCell.querySelector("a");
          if (viewLink && !viewLink.classList.contains("sigaa-ux-view-action")) {
            const titleText =
              viewLink.getAttribute("title") || "Visualizar dados do processo seletivo";
            viewLink.classList.add("sigaa-ux-view-action");
            viewLink.setAttribute("aria-label", titleText);
            viewLink.textContent = "";
            viewLink.appendChild(makeIcon("find", "sigaa-ux-view-icon"));
          }
        }

        if (emptyCell && !clean(emptyCell.textContent) && !emptyCell.querySelector("*")) {
          emptyCell.remove();
          if (actionCell) actionCell.colSpan = 2;
        }
        return;
      }

      const singleCell = tr.children.length === 1 ? tr.children[0] : null;
      if (singleCell && !clean(singleCell.textContent) && !singleCell.querySelector("*")) {
        tr.classList.add("sigaa-ux-ps-spacer-row");
      }
    });
  }

  // 4b. Aviso de ausência de processos seletivos abertos
  if (emptyNotice) {
    emptyNotice.classList.add("sigaa-ux-ps-empty-notice");
    if (!emptyNotice.querySelector(".sigaa-ux-ps-empty-icon")) {
      emptyNotice.prepend(makeIcon("info", "sigaa-ux-ps-empty-icon"));
    }
  }

  // 5. Barra de retorno
  const backLink = corpo.querySelector('a[href*="/sigaa/public/home.jsf"]');
  if (backLink && !backLink.classList.contains("sigaa-ux-back-link")) {
    const wrapper = backLink.parentElement;
    if (wrapper && wrapper.tagName === "DIV") {
      wrapper.removeAttribute("style");
      wrapper.classList.add("sigaa-ux-back-bar");
    }
    const label = clean(backLink.textContent).replace(/^<<\s*/, "");
    backLink.removeAttribute("style");
    backLink.classList.add("sigaa-ux-back-link");
    backLink.textContent = "";
    const span = document.createElement("span");
    span.textContent = label || "Voltar ao menu principal";
    backLink.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), span);
  }
})();
