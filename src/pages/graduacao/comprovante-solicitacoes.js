/* =============================================================================
   SIGAA UX — Comprovante de Solicitação de Matrícula
   Suporta forward JSF em /portais/discente/discente.jsf e impressão fiel original.
   ============================================================================= */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;

  function isComprovantePage() {
    if (safeQuery("#baseLayout #formAva") || window.location.pathname.includes("/portais/docente/")) {
      return false;
    }
    const relatorio = safeQuery("#relatorio-container #relatorio");
    if (!relatorio) return false;
    if (safeQuery("#matriculas", relatorio)) return false;
    const titleText = (safeQuery("h3", relatorio)?.textContent || "").trim();
    return Boolean(
      window.location.pathname.includes("/graduacao/matricula/comprovante_solicitacoes.jsf") ||
      /comprovante de solicita/i.test(titleText)
    );
  }

  function enhanceHeader() {
    const header = safeQuery("#relatorio-cabecalho");
    if (!header || header.dataset.sigaaUxReady === "1") return;
    header.dataset.sigaaUxReady = "1";
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Cabeçalho do comprovante de solicitação de matrícula");

    const backLink = safeQuery("#ufrn a", header);
    const backHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = (safeQuery(".dataAtual", header)?.textContent || "").replace(/\s+/g, " ").trim();

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-comprovante-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-comprovante-logo";
    if (makeIcon) logo.appendChild(makeIcon("brand"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-comprovante-brand-text";

    const title = document.createElement("p");
    title.className = "sigaa-ux-comprovante-brand-title";
    title.textContent = "UFOPA · SIGAA";

    const sub = document.createElement("p");
    sub.className = "sigaa-ux-comprovante-brand-sub";
    sub.textContent = dateText
      ? `Comprovante de Solicitação · ${dateText}`
      : "Comprovante de Solicitação de Matrícula";

    brandText.append(title, sub);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-comprovante-header-actions";

    const portalBtn = document.createElement("a");
    portalBtn.className = "sigaa-ux-comprovante-btn is-header";
    portalBtn.href = backHref;
    portalBtn.setAttribute("aria-label", "Voltar ao Portal do Discente");
    if (makeIcon) portalBtn.appendChild(makeIcon("arrowLeft"));
    const portalSpan = document.createElement("span");
    portalSpan.textContent = "Portal do Discente";
    portalBtn.appendChild(portalSpan);

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-comprovante-btn is-header";
    printBtn.setAttribute("aria-label", "Imprimir comprovante de solicitação de matrícula");
    if (makeIcon) printBtn.appendChild(makeIcon("printer"));
    const printSpan = document.createElement("span");
    printSpan.textContent = "Imprimir";
    printBtn.appendChild(printSpan);
    printBtn.addEventListener("click", () => window.print());

    actions.append(portalBtn, printBtn);
    header.append(brand, actions);
  }

  function applyStatusClass(anchor) {
    const upper = String(anchor.textContent || "").toUpperCase();
    anchor.classList.add("sigaa-ux-status-pill");
    if (upper.includes("DEFERIDA") && !upper.includes("INDEFERIDA")) {
      anchor.classList.add("is-enrolled");
    } else if (upper.includes("INDEFERIDA") || upper.includes("CANCELADA")) {
      anchor.classList.add("is-rejected");
    } else {
      anchor.classList.add("is-neutral");
    }
  }

  function enhanceTurmasListagem() {
    const ident = safeQuery("#relatorio table.visualizacao");
    if (ident) {
      ident.setAttribute("aria-label", "Identificação do discente");
    }

    const table = safeQuery("#relatorio table.listagem");
    if (!table || table.dataset.sigaaUxReady === "1") return;
    table.dataset.sigaaUxReady = "1";

    const headers = safeQueryAll("thead th", table).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    safeQueryAll("tbody tr", table).forEach((tr) => {
      const cells = safeQueryAll("td", tr);
      cells.forEach((td, idx) => {
        if (headers[idx] && !td.hasAttribute("data-label")) {
          td.setAttribute("data-label", headers[idx]);
        }
        if (idx === 3) {
          const anchor = safeQuery("a", td);
          if (anchor) applyStatusClass(anchor);
        }
      });
    });
  }

  function enhanceHorario() {
    const horario = safeQuery("#relatorio table.formulario");
    if (!horario || horario.dataset.sigaaUxReady === "1") return;
    horario.dataset.sigaaUxReady = "1";
    horario.setAttribute("aria-label", "Tabela de horários");

    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-comprovante-horario-wrap";
    horario.parentNode.insertBefore(wrap, horario);
    wrap.appendChild(horario);

    safeQueryAll('span[id*="_"]', horario).forEach((span) => {
      const txt = (span.textContent || "").trim();
      if (txt && txt !== "---") {
        span.classList.add("sigaa-ux-horario-filled");
      }
    });

    const courseNames = {};
    safeQueryAll("#relatorio table.listagem tbody tr").forEach((tr) => {
      const firstCell = safeQuery("td:first-child", tr);
      const text = (firstCell?.textContent || "").replace(/\s+/g, " ").trim();
      const match = text.match(/^([A-Z0-9]+)\s*-\s*(.+)$/i);
      if (match) {
        courseNames[match[1].toUpperCase()] = match[2].trim();
      }
    });

    const fullDays = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
    const dayBuckets = fullDays.map((day) => ({ day, slots: [] }));

    safeQueryAll("tr", horario).forEach((tr) => {
      if (tr.classList.contains("titulo")) return;
      const cells = safeQueryAll("td", tr);
      if (cells.length < 7) return;
      const timeLabel = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
      if (!timeLabel) return;
      for (let d = 0; d < 6; d++) {
        const code = (cells[d + 1].textContent || "").replace(/\s+/g, " ").trim();
        if (code && code !== "---") {
          dayBuckets[d].slots.push({ time: timeLabel, code, name: courseNames[code.toUpperCase()] || "" });
        }
      }
    });

    const mobileSchedule = document.createElement("div");
    mobileSchedule.className = "sigaa-ux-comprovante-horario-mobile";

    dayBuckets.forEach((bucket) => {
      if (!bucket.slots.length) return;
      const card = document.createElement("div");
      card.className = "sigaa-ux-horario-day-card";

      const head = document.createElement("div");
      head.className = "sigaa-ux-horario-day-head";
      head.textContent = bucket.day;
      card.appendChild(head);

      const list = document.createElement("div");
      list.className = "sigaa-ux-horario-day-list";

      bucket.slots.forEach((slot) => {
        const row = document.createElement("div");
        row.className = "sigaa-ux-horario-slot";

        const timeEl = document.createElement("span");
        timeEl.className = "sigaa-ux-horario-slot-time";
        timeEl.textContent = slot.time;

        const infoEl = document.createElement("div");
        infoEl.className = "sigaa-ux-horario-slot-info";

        const codeEl = document.createElement("span");
        codeEl.className = "sigaa-ux-horario-filled";
        codeEl.textContent = slot.code;
        infoEl.appendChild(codeEl);

        if (slot.name) {
          const nameEl = document.createElement("span");
          nameEl.className = "sigaa-ux-horario-slot-name";
          nameEl.textContent = slot.name;
          infoEl.appendChild(nameEl);
        }

        row.append(timeEl, infoEl);
        list.appendChild(row);
      });

      card.appendChild(list);
      mobileSchedule.appendChild(card);
    });

    if (mobileSchedule.childNodes.length) {
      wrap.insertAdjacentElement("afterend", mobileSchedule);
    }
  }

  function enhanceAuthAndFooter() {
    safeQueryAll("#relatorio-container > div").forEach((div) => {
      if (div.textContent && div.textContent.includes("Para verificar a autenticidade")) {
        div.classList.add("sigaa-ux-comprovante-auth");
      }
    });

    const footer = safeQuery("#relatorio-rodape");
    if (!footer || footer.dataset.sigaaUxReady === "1") return;
    footer.dataset.sigaaUxReady = "1";
    footer.setAttribute("role", "contentinfo");
    footer.setAttribute("aria-label", "Rodapé do comprovante de solicitação de matrícula");

    const backLink = safeQuery(".voltar a", footer);
    if (backLink) {
      backLink.dataset.sigaaUxOrigHtml = backLink.innerHTML;
      backLink.className = "sigaa-ux-comprovante-btn is-surface";
      backLink.setAttribute("aria-label", "Voltar");
      const label = (backLink.textContent || "").trim() || "Voltar";
      backLink.replaceChildren();
      if (makeIcon) backLink.appendChild(makeIcon("arrowLeft"));
      const span = document.createElement("span");
      span.textContent = label;
      backLink.appendChild(span);
    }

    const printLink = safeQuery(".naoImprimir a", footer);
    if (printLink) {
      printLink.dataset.sigaaUxOrigHtml = printLink.innerHTML;
      printLink.className = "sigaa-ux-comprovante-btn is-surface";
      printLink.setAttribute("aria-label", "Imprimir");
      printLink.replaceChildren();
      if (makeIcon) printLink.appendChild(makeIcon("printer"));
      const span = document.createElement("span");
      span.textContent = "Imprimir";
      printLink.appendChild(span);
    }
  }

  function enterLegacyPrintMode() {
    document.documentElement.classList.remove("sigaa-ux-document");
    document.body.classList.remove("sigaa-ux-active", "sigaa-ux-comprovante-solicitacoes-active");
    safeQueryAll("#relatorio table.listagem tbody td a.sigaa-ux-status-pill").forEach((a) => {
      a.classList.remove("sigaa-ux-status-pill", "is-enrolled", "is-rejected", "is-neutral");
    });
    safeQueryAll("#relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (el.dataset.sigaaUxOrigHtml !== undefined) {
        el.dataset.sigaaUxModernHtml = el.innerHTML;
        el.innerHTML = el.dataset.sigaaUxOrigHtml;
        el.className = "";
      }
    });
  }

  function exitLegacyPrintMode() {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-comprovante-solicitacoes-active");
    safeQueryAll("#relatorio table.listagem tbody tr").forEach((tr) => {
      const anchor = safeQuery("td:nth-child(4) a", tr);
      if (anchor) applyStatusClass(anchor);
    });
    safeQueryAll("#relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (el.dataset.sigaaUxModernHtml !== undefined) {
        el.innerHTML = el.dataset.sigaaUxModernHtml;
        el.className = "sigaa-ux-comprovante-btn is-surface";
      }
    });
  }

  function init() {
    if (!document.body || !isComprovantePage()) return;
    if (document.body.dataset.sigaaUxComprovanteReady === "1") return;
    document.body.dataset.sigaaUxComprovanteReady = "1";

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-comprovante-solicitacoes-active");

    enhanceHeader();
    enhanceTurmasListagem();
    enhanceHorario();
    enhanceAuthAndFooter();

    window.addEventListener("beforeprint", enterLegacyPrintMode);
    window.addEventListener("afterprint", exitLegacyPrintMode);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
