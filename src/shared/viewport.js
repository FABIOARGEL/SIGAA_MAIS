/* SIGAA MAIS 0.0.2 — Viewport mobile estável
   Roda em document_start, antes da primeira renderização.

   O SIGAA não declara <meta name="viewport">. Sem ela o Chrome usa um viewport
   de layout de 980px. Mesmo com `width=device-width`, qualquer elemento que
   ultrapasse a largura da tela (por exemplo submenus absolutos do JSCookMenu)
   faz o Chrome mobile AMPLIAR o viewport de layout até a largura desse elemento
   e reduzir a página inteira ("apresentação em miniatura").
   `minimum-scale=1` impede essa redução automática. O zoom por pinça (aumentar)
   continua permitido; não usamos maximum-scale nem user-scalable=no. */
(() => {
  "use strict";

  const CONTENT = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";

  function applySavedPreferences() {
    try {
      const root = document.documentElement;
      if (!root) return;
      const theme = window.localStorage.getItem("sigaa-ux-theme");
      if (theme === "dark" || theme === "high-contrast") {
        root.setAttribute("data-sigaa-ux-theme", theme);
      }
      const scaleRaw = window.localStorage.getItem("sigaa-ux-font-scale");
      const scale = scaleRaw ? Number(scaleRaw) : 1;
      if (Number.isFinite(scale) && scale >= 0.85 && scale <= 1.4 && scale !== 1) {
        root.style.setProperty("--sigaa-ux-font-scale", String(scale));
        root.setAttribute("data-sigaa-ux-font-scale", String(scale));
      }
    } catch (_) {
      // Ignora indisponibilidade de storage em contextos restritos.
    }
  }

  applySavedPreferences();

  function ensure() {
    const parent = document.head || document.documentElement;
    if (!parent) return false;
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "viewport";
      parent.appendChild(meta);
    }
    if (meta.getAttribute("content") !== CONTENT) meta.setAttribute("content", CONTENT);
    return true;
  }

  ensure();

  // Mantém a declaração caso o SIGAA (ou outro script) a recrie ou altere.
  const observer = new MutationObserver(() => { ensure(); });
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["content", "name"]
  });
  document.addEventListener("DOMContentLoaded", () => {
    ensure();
    // Após o carregamento observa apenas o <head>, para não pesar em páginas grandes.
    observer.disconnect();
    if (document.head) {
      observer.observe(document.head, { childList: true, subtree: true, attributes: true });
    }
  }, { once: true });
})();
