/* SIGAA MAIS — Redirecionamento seguro do portal público mobile touch para o portal público padrão.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  const TARGET_URL = "https://sigaa.ufopa.edu.br/sigaa/public/home.jsf";
  const MOBILE_TOUCH_RE = /^\/sigaa\/mobile\/touch\/public\/principal\.jsf$/i;
  const HOME_RE = /^\/sigaa\/public\/(home\.jsf)?$/i;
  const path = window.location.pathname || "";

  if (MOBILE_TOUCH_RE.test(path)) {
    const refPath = (document.referrer || "").split("?")[0];
    if (/\/sigaa\/public\/(home\.jsf)?$/i.test(refPath) && !window.navigation) {
      return;
    }
    window.location.replace(TARGET_URL);
    return;
  }

  if (HOME_RE.test(path) && window.navigation && typeof window.navigation.addEventListener === "function") {
    window.navigation.addEventListener("navigate", (event) => {
      try {
        const destUrl = event.destination && event.destination.url;
        if (!destUrl || !event.cancelable) return;
        const parsed = new URL(destUrl, window.location.href);
        if (MOBILE_TOUCH_RE.test(parsed.pathname)) {
          event.preventDefault();
        }
      } catch (_err) {
        // Ignora URL inválida
      }
    });
  }
})();
