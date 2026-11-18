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

  return { safeQuery, safeQueryAll, isVisible, addClass, debounce };
})();
