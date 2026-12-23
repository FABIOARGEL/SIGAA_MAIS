/* SIGAA MAIS — Portal Público Home (/sigaa/public/home.jsf)
   Gerencia módulos, cards de opções e notícias reutilizando public-shell.js.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

(() => {
  "use strict";

  const PATH = window.location.pathname || "";
  const isPublicHome =
    PATH === "/sigaa/public/" ||
    PATH.includes("/sigaa/public/home.jsf") ||
    PATH.includes("/sigaa/public/index.jsf");

  if (!isPublicHome) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-public-home-active")) return;

  const modulosEl = document.getElementById("modulos");
  const opcoesEl = document.getElementById("opcoes-modulo");
  if (!modulosEl || !opcoesEl) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active", "sigaa-ux-public-active", "sigaa-ux-public-home-active");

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

  const TAB_ICONS = {
    academico: "graduation",
    biblioteca: "library",
    ensino: "bookOpen",
    extensao: "globe",
    graduacao: "award",
    pesquisa: "research",
    stricto: "layers",
    lato: "layers",
    processo: "clipboardCheck",
    tecnico: "briefcase"
  };

  function optionIconFor(opcao) {
    const cls = String(opcao.className || "").toLowerCase();
    if (cls.includes("docentes")) return "users";
    if (cls.includes("autenticacao")) return "shield";
    if (cls.includes("responsaveis")) return "user";
    if (cls.includes("calendario")) return "calendar";
    if (cls.includes("centros")) return "building";
    if (cls.includes("programas")) return "layers";
    if (cls.includes("acervo")) return "books";
    if (cls.includes("emprestimo") || cls.includes("renovar")) return "refresh";
    if (cls.includes("aquisicao")) return "sparkles";
    if (cls.includes("mobile")) return "monitor";
    if (cls.includes("bdtd") || cls.includes("ibict")) return "globe";
    if (cls.includes("diploma")) return "award";
    if (cls.includes("turmas")) return "users";
    if (cls.includes("componentes") || cls.includes("estrutura")) return "list";
    if (cls.includes("regulamento")) return "fileText";
    if (cls.includes("processo") || cls.includes("selecao")) return "clipboardCheck";
    if (cls.includes("area-candidato")) return "user";
    if (cls.includes("pesquisadores") || cls.includes("bases")) return "research";
    if (cls.includes("bolsistas")) return "award";
    if (cls.includes("laboratorios")) return "flask";
    if (cls.includes("extensao")) return "globe";
    if (cls.includes("curso")) return "graduation";
    return "file";
  }

  function getRequestedTabKey() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const aba = params.get("aba") || "";
      return aba.startsWith("p-") ? aba.slice(2) : "";
    } catch (_) {
      return "";
    }
  }

  function enhanceTabsAndPanels() {
    modulosEl.setAttribute("role", "tablist");
    modulosEl.setAttribute("aria-label", "Módulos públicos do SIGAA");

    const slider = document.getElementById("opcoes-slider");
    const tabs = Array.from(modulosEl.querySelectorAll(".item:not(.topico)")).filter((el) =>
      /^l-/.test(el.id || "")
    );
    const panels = Array.from(opcoesEl.querySelectorAll(".painel"));

    function resetSliderPosition() {
      if (!slider) return;
      slider.style.removeProperty("left");
      slider.style.removeProperty("top");
      slider.style.removeProperty("margin-left");
      slider.style.removeProperty("transform");
    }

    function activateTab(tabEl) {
      if (!tabEl || !tabEl.id) return;
      const key = tabEl.id.replace(/^l-/, "");
      const targetPanel = document.getElementById(`p-${key}`);
      if (!targetPanel) return;

      tabs.forEach((t) => {
        const isCurrent = t === tabEl;
        t.classList.toggle("sigaa-ux-tab-active", isCurrent);
        t.classList.toggle("item-over", isCurrent);
        const link = t.querySelector("a");
        if (link) link.setAttribute("aria-selected", String(isCurrent));
      });

      panels.forEach((p) => {
        const isCurrent = p === targetPanel;
        p.classList.toggle("sigaa-ux-panel-active", isCurrent);
        p.hidden = !isCurrent;
        p.style.removeProperty("display");
        p.style.removeProperty("position");
        p.style.removeProperty("left");
        p.style.removeProperty("top");
        p.style.removeProperty("float");
      });

      resetSliderPosition();
    }

    tabs.forEach((tabEl, idx) => {
      const key = tabEl.id.replace(/^l-/, "");
      const panelId = `p-${key}`;
      const allLinks = Array.from(tabEl.querySelectorAll("a"));
      allLinks.forEach((a) => {
        if (!(a.textContent || "").trim() && !a.querySelector("span")) {
          a.remove();
        }
      });
      const link = tabEl.querySelector("a");
      if (!link) return;

      link.setAttribute("role", "tab");
      link.setAttribute("aria-controls", panelId);
      link.setAttribute("aria-selected", String(tabEl.classList.contains("item-over")));

      if (!link.querySelector(".sigaa-ux-public-tab-icon")) {
        link.prepend(makeIcon(TAB_ICONS[key] || "folder", "sigaa-ux-public-tab-icon"));
      }

      const panel = document.getElementById(panelId);
      if (panel) {
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tabEl.id);
      }

      link.addEventListener("click", (event) => {
        event.preventDefault();
        activateTab(tabEl);
      });

      link.addEventListener("keydown", (event) => {
        let nextIdx = -1;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          nextIdx = (idx + 1) % tabs.length;
        } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
          nextIdx = (idx - 1 + tabs.length) % tabs.length;
        }
        if (nextIdx >= 0) {
          event.preventDefault();
          const nextTab = tabs[nextIdx];
          activateTab(nextTab);
          const nextLink = nextTab.querySelector("a");
          if (nextLink) nextLink.focus();
        }
      });
    });

    const requestedKey = getRequestedTabKey();
    const requestedTab = requestedKey ? tabs.find((t) => t.id === `l-${requestedKey}`) : null;
    const initialTab = requestedTab || tabs.find((t) => t.classList.contains("item-over")) || tabs[0];
    if (initialTab) activateTab(initialTab);

    if (slider && typeof MutationObserver === "function") {
      const observer = new MutationObserver(() => {
        if (slider.style.left || slider.style.marginLeft || slider.style.transform) {
          resetSliderPosition();
        }
      });
      observer.observe(slider, { attributes: true, attributeFilter: ["style"] });
    }
  }

  function enhanceOptionCards() {
    opcoesEl.querySelectorAll(".opcao").forEach((card) => {
      if (card.dataset.sigaaUxEnhanced === "1") return;
      card.dataset.sigaaUxEnhanced = "1";

      const iconWrap = makeIcon(optionIconFor(card), "sigaa-ux-public-option-icon");
      const copy = document.createElement("div");
      copy.className = "sigaa-ux-public-option-copy";

      while (card.firstChild) {
        copy.appendChild(card.firstChild);
      }
      card.append(iconWrap, copy);

      const actionLink = copy.querySelector("a");
      if (actionLink) {
        card.addEventListener("click", (event) => {
          if (event.target.closest("a")) return;
          actionLink.click();
        });
      }
    });
  }

  function enhanceNews() {
    const noticias = document.getElementById("noticias");
    const corpo = document.getElementById("corpo");
    if (noticias && corpo) {
      corpo.appendChild(noticias);
    }

    const rodape = document.getElementById("rodape");
    const shellContainer =
      document.getElementById("container-inner") ||
      document.getElementById("container");
    if (rodape && shellContainer && rodape !== shellContainer.lastElementChild) {
      shellContainer.appendChild(rodape);
    }

    const noticiasHeading = document.querySelector("#noticias > h3");
    if (noticiasHeading && !noticiasHeading.querySelector(".sigaa-ux-public-header-icon")) {
      noticiasHeading.prepend(makeIcon("mailOpen", "sigaa-ux-public-header-icon"));
    }
  }

  enhanceTabsAndPanels();
  enhanceOptionCards();
  enhanceNews();
})();
