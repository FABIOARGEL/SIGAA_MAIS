/* SIGAA UX — Portal do Discente · collapsible.js (0.0.4)
   Seções recolhíveis no mobile (≤ 768px):
     1. ÚLTIMAS NOTÍCIAS    → recolhida por padrão; o cabeçalho vira um botão (chevron).
     2. ÚLTIMAS ATUALIZAÇÕES → aberta por padrão; MESMO padrão de cabeçalho das notícias
                               (título + chevron). O "Parar" continua separado e só pausa o rotator.

   Princípios
   • Não reconstrói nem move os nós originais do SIGAA: apenas adiciona um <button> e
     classes de estado. Quem esconde o conteúdo é o CSS (collapsible.css), restrito ao mobile.
   • O estado "recolhido" nunca é aplicado sem que o botão correspondente exista.
   • Pausa (Parar/Continuar) e minimizar são independentes: este módulo não toca nos
     links `a.rotator-*` nem chama funções do rotator.
   • Idempotente: pode ser chamado várias vezes (o SIGAA/JSF recria trechos do DOM). */

(() => {
  "use strict";

  if (!document.body || !document.body.classList.contains("sigaa-ux-discente-active")) return;
  if (!window.SigaaUX || !SigaaUX.Icons) return;
  if (SigaaUX.Collapsible) return;

  const CLS = {
    toggle: "sigaa-ux-collapse-toggle",
    newsToggle: "sigaa-ux-news-toggle",
    newsCollapsed: "sigaa-ux-news-collapsed",
    updatesToggle: "sigaa-ux-updates-toggle",
    updatesCollapsed: "sigaa-ux-updates-collapsed",
    updatesHead: "sigaa-ux-updates-head",
    updatesCtrl: "sigaa-ux-updates-ctrl",
    updatesBox: "sigaa-ux-updates-box",
    updatesTable: "sigaa-ux-updates-table",
    opening: "sigaa-ux-opening"
  };

  // Estado em memória (sobrevive à recriação de nós pelo SIGAA durante a sessão da página).
  const state = { newsCollapsed: true, updatesCollapsed: false };

  // ── Utilitários ────────────────────────────────────────────────────────────
  const text = (el) => (el ? (el.textContent || "").replace(/\s+/g, " ").trim() : "");

  function setAttr(el, name, value) {
    if (el.getAttribute(name) !== value) el.setAttribute(name, value);
  }

  function setClass(el, name, on) {
    if (el.classList.contains(name) !== on) el.classList.toggle(name, on);
  }

  /** Animação discreta de abertura: classe temporária removida após o término. */
  function flagOpening(el) {
    el.classList.add(CLS.opening);
    window.setTimeout(() => el.classList.remove(CLS.opening), 260);
  }

  /** Cria o botão com rótulo opcional e chevron (que gira 180° quando expandido). */
  function createToggle(extraClass, label) {
    const btn = document.createElement("button");
    btn.type = "button";
    // Rótulo presente = cabeçalho de seção (padrão único para Notícias e Atualizações).
    btn.className = CLS.toggle + " " + extraClass + (label ? " sigaa-ux-collapse-head" : "");

    if (label) {
      const span = document.createElement("span");
      span.className = "sigaa-ux-collapse-label";
      span.textContent = label;
      btn.appendChild(span);
    }
    const icon = document.createElement("span");
    icon.className = "sigaa-ux-collapse-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.appendChild(SigaaUX.Icons.makeSvg("chevronDown"));
    btn.appendChild(icon);
    return btn;
  }

  // ── 1. ÚLTIMAS NOTÍCIAS ────────────────────────────────────────────────────
  function applyNews(panel, btn) {
    const expanded = !state.newsCollapsed;
    setClass(panel, CLS.newsCollapsed, !expanded);
    setAttr(btn, "aria-expanded", String(expanded));
  }

  function ensureNews() {
    const panel = document.querySelector("#noticias-portal");
    if (!panel) return;
    const header = panel.querySelector(".sigaa-ux-news-header");
    if (!header) return; // o cabeçalho é montado por discente.js; aguardamos.

    let btn = header.querySelector("." + CLS.newsToggle);
    if (!btn) {
      const title = header.querySelector(".sigaa-ux-news-title");
      btn = createToggle(CLS.newsToggle, text(title) || "ÚLTIMAS NOTÍCIAS");
      header.insertBefore(btn, header.firstChild);

      btn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        state.newsCollapsed = !state.newsCollapsed;
        if (!state.newsCollapsed) flagOpening(panel);
        applyNews(panel, btn);
      });
    }
    applyNews(panel, btn);
  }

  // ── 2. ÚLTIMAS ATUALIZAÇÕES ────────────────────────────────────────────────
  /** Tabela de turmas (Componente Curricular | Local | Horário): nunca é recolhida. */
  function isClassesTable(table) {
    if (!table) return false;
    if (table.classList.contains("sigaa-ux-classes-table")) return true;
    if (table.querySelector("td.descricao")) return true;
    return Array.from(table.querySelectorAll("th")).some((th) => /componente/i.test(text(th)));
  }

  /** Localiza onde está o cabeçalho das atualizações e o que deve ser ocultado. */
  function locateUpdates(turmas, ctrl) {
    const cell = ctrl.closest("th, td");
    const row = ctrl.closest("tr");
    const table = ctrl.closest("table");
    const host = cell || ctrl.parentElement;
    if (!host) return null;

    // (a) Controles dentro de uma tabela própria das atualizações.
    if (table && turmas.contains(table) && !isClassesTable(table) && row) {
      return { kind: "table", scope: table, head: row, host };
    }

    // (b) Controles fora de tabela (ou na tabela de turmas): usa o elemento rotator.
    const rot = turmas.querySelector(".sigaa-ux-updates-rotator, .rotator, #atualizacoes-turma");
    if (!rot || (table && rot.contains(table) && isClassesTable(table))) return null;
    const rotInsideClasses = rot.closest("table") && isClassesTable(rot.closest("table"));
    if (rotInsideClasses) return null;

    if (rot.contains(ctrl)) {
      const head = Array.from(rot.children).find((child) => child.contains(ctrl));
      if (!head || rot.children.length < 2) return null;
      return { kind: "children", scope: rot, head, host };
    }
    return { kind: "self", scope: rot, head: null, host };
  }

  function applyUpdates(turmas, btn, scope) {
    const expanded = !state.updatesCollapsed;
    setClass(scope, CLS.updatesCollapsed, !expanded);
    setAttr(btn, "aria-expanded", String(expanded));
    setAttr(btn, "title", expanded ? "Minimizar atualizações" : "Expandir atualizações");
  }

  // Mobile: o bloco de atualizações sai de "Turmas do semestre" e fica logo abaixo de
  // "Últimas notícias" (cartão próprio). Fora do mobile volta ao lugar original.
  const mq = window.matchMedia ? window.matchMedia("(max-width: 768px)") : { matches: false };

  function placeUpdates(scope) {
    const news = document.querySelector("#noticias-portal");
    if (!scope.isConnected) return;
    if (!scope._sigaaHome) {
      scope._sigaaHome = document.createComment("sigaa-ux-updates-home");
      scope.parentNode.insertBefore(scope._sigaaHome, scope);
    }
    if (mq.matches && news && news.parentNode) {
      if (news.nextSibling !== scope) news.parentNode.insertBefore(scope, news.nextSibling);
    } else if (scope._sigaaHome.parentNode && scope._sigaaHome.nextSibling !== scope) {
      scope._sigaaHome.parentNode.insertBefore(scope, scope._sigaaHome.nextSibling);
    }
  }

  function ensureUpdates() {
    const turmas = document.querySelector("#main-docente") || document;

    const existing = turmas.querySelector("." + CLS.updatesToggle);
    if (existing) {
      const scope = existing._sigaaScope;
      if (scope && scope.isConnected) {
        placeUpdates(scope);
        applyUpdates(turmas, existing, scope);
        return;
      }
      existing.remove(); // escopo substituído pelo SIGAA: recria abaixo
    }

    const ctrl = turmas.querySelector(
      "a.rotator-pause, a.rotator-continue, [class*='rotator-pause'], [class*='rotator-continue']"
    );
    if (!ctrl) return;

    const found = locateUpdates(turmas, ctrl);
    if (!found) return; // sem conteúdo identificável: não cria controle sem função

    const { kind, scope, head, host } = found;
    scope.setAttribute("data-sigaa-ux-updates", kind);
    scope.classList.add(CLS.updatesBox);
    if (kind === "table") scope.classList.add(CLS.updatesTable);
    if (head) head.classList.add(CLS.updatesHead);
    host.classList.add(CLS.updatesCtrl);

    // Cabeçalho idêntico ao de ÚLTIMAS NOTÍCIAS: botão "título + chevron".
    // É um elemento NOVO e independente: não toca nos links a.rotator-* (Parar/‹/›).
    const btn = createToggle(CLS.updatesToggle, "ÚLTIMAS ATUALIZAÇÕES");
    btn._sigaaScope = scope;
    scope._sigaaBtn = btn;
    if (head) head.insertBefore(btn, head.firstChild);
    else scope.parentNode.insertBefore(btn, scope);

    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      state.updatesCollapsed = !state.updatesCollapsed;
      if (!state.updatesCollapsed) flagOpening(scope);
      applyUpdates(turmas, btn, scope);
    });
    placeUpdates(scope);
    applyUpdates(turmas, btn, scope);
  }

  if (mq.addEventListener) mq.addEventListener("change", () => scheduleRefresh());

  // ── Ciclo de vida ──────────────────────────────────────────────────────────
  function refresh() {
    try { ensureNews(); } catch (_) { /* nunca quebrar o portal */ }
    try { ensureUpdates(); } catch (_) { /* idem */ }
  }

  let scheduled = false;
  function scheduleRefresh() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      refresh();
    });
  }

  refresh();
  [60, 200, 600, 1500, 3000].forEach((ms) => window.setTimeout(refresh, ms));
  new MutationObserver(scheduleRefresh).observe(document.body, { childList: true, subtree: true });

  SigaaUX.Collapsible = { refresh, state };
})();
