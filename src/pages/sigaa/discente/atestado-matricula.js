/* =============================================================================
   SIGAA UX — Atestado de Matrícula
   Suporta forward JSF em /portais/discente/discente.jsf e impressão fiel original.
   ============================================================================= */

(() => {
  "use strict";

  const dom = window.SigaaUX && window.SigaaUX.DOM;
  const icons = window.SigaaUX && window.SigaaUX.Icons;
  const safeQuery = dom && dom.safeQuery ? dom.safeQuery : (s, r) => (r || document).querySelector(s);
  const safeQueryAll = dom && dom.safeQueryAll ? dom.safeQueryAll : (s, r) => Array.from((r || document).querySelectorAll(s));
  const makeIcon = icons && icons.makeIcon ? icons.makeIcon : null;
  const nodeSwapper = dom && dom.createNodeSwapper ? dom.createNodeSwapper() : null;

  function isAtestadoPage() {
    if (safeQuery("#baseLayout #formAva") || window.location.pathname.includes("/portais/docente/")) {
      return false;
    }
    return Boolean(safeQuery("#relatorio-container #relatorio #matriculas"));
  }

  function enhanceHeader() {
    const header = safeQuery("#relatorio-cabecalho");
    if (!header || header.dataset.sigaaUxReady === "1") return;
    header.dataset.sigaaUxReady = "1";
    header.setAttribute("role", "banner");
    header.setAttribute("aria-label", "Cabeçalho do atestado de matrícula");

    const backLink = safeQuery("#ufrn a", header);
    const backHref = (backLink && backLink.getAttribute("href")) || "/sigaa/verPortalDiscente.do";
    const dateText = (safeQuery(".dataAtual", header)?.textContent || "").replace(/\s+/g, " ").trim();

    const brand = document.createElement("div");
    brand.className = "sigaa-ux-atestado-header-brand";

    const logo = document.createElement("div");
    logo.className = "sigaa-ux-atestado-logo";
    if (makeIcon) logo.appendChild(makeIcon("brand"));

    const brandText = document.createElement("div");
    brandText.className = "sigaa-ux-atestado-brand-text";

    const title = document.createElement("p");
    title.className = "sigaa-ux-atestado-brand-title";
    title.textContent = "UFOPA · SIGAA";

    const sub = document.createElement("p");
    sub.className = "sigaa-ux-atestado-brand-sub";
    sub.textContent = dateText
      ? `Atestado de Matrícula · ${dateText}`
      : "Atestado de Matrícula";

    brandText.append(title, sub);
    brand.append(logo, brandText);

    const actions = document.createElement("div");
    actions.className = "sigaa-ux-atestado-header-actions";

    const portalBtn = document.createElement("a");
    portalBtn.className = "sigaa-ux-atestado-btn is-header";
    portalBtn.href = backHref;
    portalBtn.setAttribute("aria-label", "Voltar ao Portal do Discente");
    if (makeIcon) portalBtn.appendChild(makeIcon("arrowLeft"));
    const portalSpan = document.createElement("span");
    portalSpan.textContent = "Portal do Discente";
    portalBtn.appendChild(portalSpan);

    const printBtn = document.createElement("button");
    printBtn.type = "button";
    printBtn.className = "sigaa-ux-atestado-btn is-header";
    printBtn.setAttribute("aria-label", "Imprimir atestado de matrícula");
    if (makeIcon) printBtn.appendChild(makeIcon("printer"));
    const printSpan = document.createElement("span");
    printSpan.textContent = "Imprimir";
    printBtn.appendChild(printSpan);
    printBtn.addEventListener("click", () => window.print());

    actions.append(portalBtn, printBtn);
    header.append(brand, actions);
  }

  function applyStatusPill(td, raw) {
    const upper = String(raw || "").toUpperCase();
    const pill = document.createElement("span");
    pill.className = "sigaa-ux-status-pill";
    if (upper.includes("MATRICULADO")) {
      pill.classList.add("is-enrolled");
    } else if (upper.includes("INDEFERIDO") || upper.includes("CANCELADO") || upper.includes("TRANCADO")) {
      pill.classList.add("is-rejected");
    } else {
      pill.classList.add("is-neutral");
    }
    pill.textContent = raw || "—";
    td.replaceChildren(pill);
  }

  function enhanceIdentificationCard() {
    const ident = safeQuery("#identificacao");
    if (!ident || ident.dataset.sigaaUxReady === "1") return;
    ident.dataset.sigaaUxReady = "1";
    ident.setAttribute("aria-label", "Identificação do discente");

    const fields = new Map();
    safeQueryAll("tr", ident).forEach((row) => {
      const cells = Array.from(row.children);
      for (let i = 0; i < cells.length; i += 2) {
        const labelCell = cells[i];
        const valueCell = cells[i + 1];
        if (!labelCell || !valueCell) continue;
        const label = (labelCell.textContent || "").replace(/\s+/g, " ").trim().replace(/:$/, "").trim();
        const value = (valueCell.textContent || "").replace(/\s+/g, " ").trim();
        if (label) {
          fields.set(label.toLowerCase(), { label, value: value || "—" });
        }
      }
    });

    const getField = (key, fallbackLabel) => {
      const match = fields.get(key);
      if (match) return { label: fallbackLabel || match.label, value: match.value };
      return null;
    };

    const card = document.createElement("section");
    card.className = "sigaa-ux-atestado-ident-card";
    card.setAttribute("aria-label", "Identificação do discente");

    const createItem = (item, modifier) => {
      const box = document.createElement("div");
      box.className = modifier
        ? `sigaa-ux-atestado-ident-item ${modifier}`
        : "sigaa-ux-atestado-ident-item";

      const labelEl = document.createElement("span");
      labelEl.className = "sigaa-ux-atestado-ident-label";
      labelEl.textContent = item.label;

      const valueEl = document.createElement("span");
      valueEl.className = "sigaa-ux-atestado-ident-value";
      valueEl.textContent = item.value;

      box.append(labelEl, valueEl);
      return box;
    };

    const nome = getField("nome", "Discente");
    const curso = getField("curso", "Curso");
    if (nome) card.appendChild(createItem(nome, "is-full is-primary"));
    if (curso) card.appendChild(createItem(curso, "is-full"));

    const grid = document.createElement("div");
    grid.className = "sigaa-ux-atestado-ident-grid";

    const orderedKeys = [
      ["período letivo", "Período Letivo"],
      ["matrícula", "Matrícula"],
      ["nível", "Nível"],
      ["vínculo", "Vínculo"],
    ];

    const used = new Set(["nome", "curso"]);
    orderedKeys.forEach(([key, label]) => {
      const item = getField(key, label);
      if (item) {
        grid.appendChild(createItem(item));
        used.add(key);
      }
    });

    fields.forEach((item, key) => {
      if (!used.has(key)) {
        grid.appendChild(createItem(item));
      }
    });

    if (grid.children.length > 0) {
      card.appendChild(grid);
    }

    ident.insertAdjacentElement("afterend", card);
  }

  function wrapSectionCards() {
    safeQueryAll("#relatorio > h4").forEach((heading) => {
      if (heading.parentElement && heading.parentElement.classList.contains("sigaa-ux-atestado-section-card")) {
        return;
      }
      const next = heading.nextElementSibling;
      if (!next || (next.id !== "matriculas" && !next.classList.contains("sigaa-ux-atestado-horario-wrap"))) {
        return;
      }
      const card = document.createElement("section");
      card.className = "sigaa-ux-atestado-section-card";
      heading.parentNode.insertBefore(card, heading);
      card.append(heading, next);
      if (next.classList.contains("sigaa-ux-atestado-horario-wrap")) {
        const mobileSchedule = card.nextElementSibling;
        if (mobileSchedule && mobileSchedule.classList.contains("sigaa-ux-atestado-horario-mobile")) {
          card.appendChild(mobileSchedule);
        }
      }
    });
  }

  function enhanceMatriculas() {
    enhanceIdentificationCard();

    const table = safeQuery("#matriculas");
    if (!table || table.dataset.sigaaUxReady === "1") return;
    table.dataset.sigaaUxReady = "1";

    const headers = safeQueryAll("thead th", table).map((th) =>
      (th.textContent || "").replace(/\s+/g, " ").trim()
    );

    safeQueryAll("tbody tr", table).forEach((tr) => {
      safeQueryAll("td", tr).forEach((td, idx) => {
        if (headers[idx] && !td.hasAttribute("data-label")) {
          td.setAttribute("data-label", headers[idx]);
        }
        if (td.classList.contains("status")) {
          const raw = (td.textContent || "").replace(/\s+/g, " ").trim();
          td.dataset.sigaaUxOrigStatus = raw;
          applyStatusPill(td, raw);
        }
      });
    });

    wrapSectionCards();
  }

  function enhanceHorario() {
    const horario = safeQuery("#horario");
    if (!horario || horario.dataset.sigaaUxReady === "1") return;
    horario.dataset.sigaaUxReady = "1";
    horario.setAttribute("aria-label", "Tabela de horários");

    const wrap = document.createElement("div");
    wrap.className = "sigaa-ux-atestado-horario-wrap";
    horario.parentNode.insertBefore(wrap, horario);
    wrap.appendChild(horario);

    safeQueryAll('span[id*="_"]', horario).forEach((span) => {
      const txt = (span.textContent || "").trim();
      if (txt && txt !== "---") {
        span.classList.add("sigaa-ux-horario-filled");
      }
    });

    // Mapa código -> nome da disciplina para enriquecer os cards mobile
    const courseNames = {};
    safeQueryAll("#matriculas tbody tr").forEach((tr) => {
      const code = (safeQuery("td.codigo", tr)?.textContent || "").replace(/\s+/g, " ").trim();
      const name = (safeQuery(".componente", tr)?.textContent || "").replace(/\s+/g, " ").trim();
      if (code && name) courseNames[code] = name;
    });

    const fullDays = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
    const dayBuckets = fullDays.map((day) => ({ day, slots: [] }));

    safeQueryAll("tr", horario).forEach((tr) => {
      if (tr.classList.contains("titulo")) return;
      const cells = safeQueryAll("td", tr);
      if (cells.length < 8) return;
      const timeLabel = (cells[0].textContent || "").replace(/\s+/g, " ").trim();
      if (!timeLabel) return;
      for (let d = 0; d < 7; d++) {
        const code = (cells[d + 1].textContent || "").replace(/\s+/g, " ").trim();
        if (code && code !== "---") {
          dayBuckets[d].slots.push({ time: timeLabel, code, name: courseNames[code] || "" });
        }
      }
    });

    const mobileSchedule = document.createElement("div");
    mobileSchedule.className = "sigaa-ux-atestado-horario-mobile";
    mobileSchedule.setAttribute("aria-label", "Tabela de horários");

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

  function enhanceFooter() {
    const footer = safeQuery("#relatorio-rodape");
    if (!footer || footer.dataset.sigaaUxReady === "1") return;
    footer.dataset.sigaaUxReady = "1";
    footer.setAttribute("role", "contentinfo");
    footer.setAttribute("aria-label", "Rodapé do atestado de matrícula");

    const backLink = safeQuery(".voltar a", footer);
    if (backLink) {
      if (nodeSwapper) nodeSwapper.saveOriginal(backLink);
      backLink.className = "sigaa-ux-atestado-btn is-surface";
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
      if (nodeSwapper) nodeSwapper.saveOriginal(printLink);
      printLink.className = "sigaa-ux-atestado-btn is-surface";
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
    document.body.classList.remove("sigaa-ux-active", "sigaa-ux-atestado-matricula-active");
    safeQueryAll("#matriculas td.status").forEach((td) => {
      if (td.dataset.sigaaUxOrigStatus !== undefined) {
        td.textContent = td.dataset.sigaaUxOrigStatus;
      }
    });
    safeQueryAll("#relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (nodeSwapper && nodeSwapper.toOriginal(el)) {
        el.className = "";
      }
    });
  }

  function exitLegacyPrintMode() {
    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-atestado-matricula-active");
    safeQueryAll("#matriculas td.status").forEach((td) => {
      if (td.dataset.sigaaUxOrigStatus !== undefined) {
        applyStatusPill(td, td.dataset.sigaaUxOrigStatus);
      }
    });
    safeQueryAll("#relatorio-rodape .voltar a, #relatorio-rodape .naoImprimir a").forEach((el) => {
      if (nodeSwapper && nodeSwapper.toModern(el)) {
        el.className = "sigaa-ux-atestado-btn is-surface";
      }
    });
  }

  function init() {
    if (!document.body || !isAtestadoPage()) return;
    if (document.body.dataset.sigaaUxAtestadoReady === "1") return;
    document.body.dataset.sigaaUxAtestadoReady = "1";

    document.documentElement.classList.add("sigaa-ux-document");
    document.body.classList.add("sigaa-ux-active", "sigaa-ux-atestado-matricula-active");

    enhanceHeader();
    enhanceMatriculas();
    enhanceHorario();
    wrapSectionCards();
    enhanceFooter();

    window.addEventListener("beforeprint", enterLegacyPrintMode);
    window.addEventListener("afterprint", exitLegacyPrintMode);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
