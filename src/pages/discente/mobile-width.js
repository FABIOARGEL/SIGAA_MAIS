/* =============================================================================
   SIGAA MAIS 0.0.2 — Cadeia de largura mobile
   1. Marca apenas os WRAPPERS REAIS entre <body> e #container (não o próprio
      #container, que já é tratado por id) com `sigaa-ux-mobile-width-chain`.
   2. Só existe em telas ≤ 768px; em tablet/desktop a classe é removida e nada
      é aplicado, preservando o layout atual.
   3. Corrige larguras impostas via atributo/estilo inline do SIGAA.
   4. Oferece diagnóstico no console:  SigaaUX.MobileWidth.report()
   ============================================================================= */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.MobileWidth = (() => {
  "use strict";

  const MOBILE_QUERY = "(max-width: 768px)";
  const CHAIN_CLASS = "sigaa-ux-mobile-width-chain";
  const SPINE = ["#container", "#cabecalho", "#conteudo", "#portal-docente", "#main-docente", "#perfil-docente", "#rodape"];
  const INLINE_PROPS = ["width", "min-width", "max-width", "float", "margin-left", "margin-right"];

  const healed = new Set();
  let bound = false;

  function isMobile() {
    return window.matchMedia ? window.matchMedia(MOBILE_QUERY).matches : window.innerWidth <= 768;
  }

  function clearInline(el) {
    INLINE_PROPS.forEach((prop) => el.style.removeProperty(prop));
    healed.delete(el);
  }

  function clearAll() {
    document.querySelectorAll("." + CHAIN_CLASS).forEach((el) => el.classList.remove(CHAIN_CLASS));
    healed.forEach(clearInline);
  }

  function markChain() {
    document.querySelectorAll("." + CHAIN_CLASS).forEach((el) => el.classList.remove(CHAIN_CLASS));
    const anchor = document.getElementById("container") ||
      document.getElementById("conteudo") ||
      document.getElementById("portal-docente");
    if (!anchor) return [];

    const wrappers = [];
    let current = anchor.parentElement;
    while (current && current !== document.body && current !== document.documentElement) {
      current.classList.add(CHAIN_CLASS);
      wrappers.push(current);
      current = current.parentElement;
    }
    return wrappers;
  }

  /* Autocorreção: se, mesmo com o CSS, algum elemento da espinha continuar mais
     estreito do que o espaço disponível (ex.: estilo inline com !important ou
     largura definida por script do SIGAA), força a largura do próprio elemento. */
  function healSpine(wrappers) {
    const available = document.documentElement.clientWidth;
    const targets = wrappers.concat(SPINE.map((s) => document.querySelector(s)).filter(Boolean));
    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      const display = getComputedStyle(el).display;
      if (display === "none" || rect.width === 0) return;
      const slack = el.id === "conteudo" || el.id === "portal-docente" ? 40 : 2;
      if (rect.width < available - slack - 1 && !el.matches("#portal-docente, #main-docente, #perfil-docente")) {
        el.style.setProperty("width", "100%", "important");
        el.style.setProperty("min-width", "0", "important");
        el.style.setProperty("max-width", "100%", "important");
        el.style.setProperty("float", "none", "important");
        el.style.setProperty("margin-left", "0", "important");
        el.style.setProperty("margin-right", "0", "important");
        healed.add(el);
      }
    });
  }

  function apply() {
    if (!document.body) return;
    if (!isMobile()) {
      clearAll();
      return;
    }
    const wrappers = markChain();
    healSpine(wrappers);
  }

  /* Diagnóstico — responde às perguntas de validação (viewport 375px):
     abra o DevTools no portal e execute  SigaaUX.MobileWidth.report()  */
  function report() {
    const round = (n) => Math.round(n * 10) / 10;
    const vv = window.visualViewport;
    const meta = document.querySelector('meta[name="viewport"]');
    const summary = {
      innerWidth: window.innerWidth,
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      "visualViewport.scale": vv ? round(vv.scale) : null,
      meta: meta ? meta.getAttribute("content") : null,
      mobile: isMobile()
    };

    const avail = document.documentElement.clientWidth;
    const rows = [["html", document.documentElement], ["body", document.body]]
      .concat(SPINE.map((s) => [s, document.querySelector(s)]))
      .concat(Array.from(document.querySelectorAll("." + CHAIN_CLASS)).map((el, i) => ["wrapper#" + i + " <" + el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + ">", el]))
      .concat([
        [".sigaa-ux-news-panel", document.querySelector(".sigaa-ux-news-panel")],
        [".sigaa-ux-turmas-panel", document.querySelector(".sigaa-ux-turmas-panel")],
        ["turma (linha)", document.querySelector("#turmas-portal tbody tr:not(.agrupador)")]
      ])
      .filter(([, el]) => el)
      .map(([name, el]) => {
        const rect = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        return {
          elemento: name,
          largura: round(rect.width),
          "% da tela": Math.round((rect.width / avail) * 100) + "%",
          display: cs.display,
          width: cs.width,
          "min-width": cs.minWidth,
          "max-width": cs.maxWidth,
          float: cs.cssFloat,
          position: cs.position
        };
      });

    // Elementos que ultrapassam a tela: são eles que fazem o Chrome mobile ampliar o viewport.
    const overflowing = [];
    document.querySelectorAll("body *").forEach((el) => {
      if (overflowing.length >= 15) return;
      const rect = el.getBoundingClientRect();
      if (rect.width && rect.right > avail + 1 && !el.closest(".sigaa-ux-nav-drawer, .sigaa-ux-drawer-overlay")) {
        overflowing.push({
          elemento: el.tagName.toLowerCase() + (el.id ? "#" + el.id : "") + (el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : ""),
          direita: round(rect.right),
          position: getComputedStyle(el).position
        });
      }
    });

    /* eslint-disable no-console */
    console.groupCollapsed("[SIGAA MAIS] Diagnóstico de largura");
    console.table([summary]);
    console.table(rows);
    console.log("Elementos que ultrapassam a largura da tela:");
    console.table(overflowing);
    console.groupEnd();
    /* eslint-enable no-console */
    return { summary, rows, overflowing };
  }

  function init() {
    apply();
    if (bound) return;
    bound = true;
    const onChange = () => window.requestAnimationFrame(apply);
    window.addEventListener("resize", onChange, { passive: true });
    window.addEventListener("orientationchange", onChange, { passive: true });
    window.addEventListener("load", onChange, { once: true });
    // Reaplica após o SIGAA/JSF concluir ajustes tardios de layout.
    window.setTimeout(apply, 400);
    window.setTimeout(apply, 1500);
  }

  return { init, apply, report };
})();
