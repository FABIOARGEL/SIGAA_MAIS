/* SIGAA MAIS — Redirecionamento seguro do portal público mobile touch do SIPAC para o Modo Clássico.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */
(() => {
  "use strict";

  const TARGET_URL = "https://sipac.ufopa.edu.br/public/jsp/portal.jsf?modo=classico";
  const MOBILE_TOUCH_RE = /^\/sipac\/mobile\/touch\/public\/(principal\.jsf)?$/i;
  const PUBLIC_RE = /^\/public(\/.*)?$/i;
  const path = window.location.pathname || "";

  if (MOBILE_TOUCH_RE.test(path)) {
    const referrer = document.referrer || "";
    if (/\/public\/.*modo=classico/i.test(referrer) && !window.navigation) {
      return;
    }

    const root = document.documentElement;
    if (root) root.style.visibility = "hidden";

    const restoreVisibility = () => {
      if (root) root.style.visibility = "";
    };
    window.setTimeout(restoreVisibility, 1800);

    const redirectToClassic = () => {
      const links = Array.from(document.querySelectorAll("a"));
      const classicLink = links.find((a) =>
        /modo\s+cl[áa]ssico/i.test((a.textContent || "").trim())
      );

      if (classicLink) {
        const href = (classicLink.getAttribute("href") || "").trim();
        const hasOnClick = Boolean(classicLink.getAttribute("onclick"));
        if (href && href !== "#" && !href.startsWith("javascript:") && !hasOnClick) {
          window.location.replace(href);
          return;
        }
        classicLink.click();
        return;
      }

      window.location.replace(TARGET_URL);
    };

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", redirectToClassic, { once: true });
    } else {
      redirectToClassic();
    }
    return;
  }

  if (PUBLIC_RE.test(path) && window.navigation && typeof window.navigation.addEventListener === "function") {
    window.navigation.addEventListener("navigate", (event) => {
      try {
        const destUrl = event.destination && event.destination.url;
        if (!destUrl || !event.cancelable) return;
        const parsed = new URL(destUrl, window.location.href);
        if (MOBILE_TOUCH_RE.test(parsed.pathname)) {
          event.preventDefault();
          window.location.replace(TARGET_URL);
        }
      } catch (_err) {
        // Ignora URL inválida
      }
    });
  }
})();
