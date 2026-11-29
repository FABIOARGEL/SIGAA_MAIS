/* SIGAA UX — Utilitários DOM
   Helpers genéricos sem lógica de negócio.
   Uso: SigaaUX.DOM.safeQuery('#meu-id') */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.DOM = (() => {
  "use strict";

  /** Busca segura que retorna null em vez de lançar erro. */
  function safeQuery(selector, scope = document) {
    try { return scope.querySelector(selector); } catch (_) { return null; }
  }

  /** Versão de querySelectorAll que retorna Array vazio em caso de erro. */
  function safeQueryAll(selector, scope = document) {
    try { return Array.from(scope.querySelectorAll(selector)); } catch (_) { return []; }
  }

  /** Verifica se o elemento está visível e conectado ao DOM. */
  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const s = window.getComputedStyle(el);
    return s.display !== "none" && s.visibility !== "hidden" && el.getClientRects().length > 0;
  }

  /** Adiciona classes a um elemento se ele existir. */
  function addClass(el, ...classes) {
    if (el) el.classList.add(...classes);
  }

  /** Debounce: adia execução enquanto chamadas se repetem. */
  function debounce(fn, ms) {
    let timer;
    return function debounced(...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  }

  /** Envolve a logo da UFOPA no cabeçalho com link de retorno ao Portal do Discente. */
  function linkHeaderBrand() {
    const mark = safeQuery("#info-sistema .sigaa-ux-brand-mark, #info-sistema .sigaa-ux-ava-brand-mark");
    if (!mark || mark.querySelector("a.sigaa-ux-brand-home-link") || mark.closest("a")) return;
    const link = document.createElement("a");
    link.className = "sigaa-ux-brand-home-link";
    link.href = "/sigaa/portais/discente/discente.jsf";
    link.setAttribute("aria-label", "Voltar ao Portal do Discente");
    link.setAttribute("title", "Voltar ao Portal do Discente");
    while (mark.firstChild) {
      link.appendChild(mark.firstChild);
    }
    mark.appendChild(link);
  }

  if (typeof document !== "undefined") {
    const scheduleBrandLink = () => {
      linkHeaderBrand();
      window.requestAnimationFrame(linkHeaderBrand);
      window.setTimeout(linkHeaderBrand, 120);
    };
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", scheduleBrandLink, { once: true });
    } else {
      scheduleBrandLink();
    }
  }

  return { safeQuery, safeQueryAll, isVisible, addClass, debounce };
})();
