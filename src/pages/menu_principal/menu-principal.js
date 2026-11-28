/* SIGAA MAIS — Menu Principal (/sigaa/verMenuPrincipal.do)
   Moderniza cabeçalho, painel do usuário, grade de módulos, outros sistemas e portais
   com ícones SVG de SigaaUX.Icons, acessibilidade e suporte mobile. */

(() => {
  "use strict";

  const menuRoot = document.querySelector("#menu_principal");
  const isMenuPrincipal =
    window.location.pathname.includes("/sigaa/verMenuPrincipal.do") ||
    Boolean(menuRoot && document.querySelector("#modulos") && document.querySelector("#portais"));

  if (!isMenuPrincipal) return;
  if (document.querySelector("#portal-docente")) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-menu-principal-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-menu-principal-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // Garante meta viewport caso a página tenha sido carregada sem viewport.js
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) {
    viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (title) {
      title.querySelectorAll("span").forEach((span) => {
        span.textContent = span.textContent.replace(/\s*-\s*$/, "").trim();
      });
    }
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    const dir = systemHeader.querySelector(".dir");
    if (dir) {
      dir.classList.add("sigaa-ux-header-tools");
      dir.setAttribute("aria-label", "Acessibilidade e sessão");
      dir.querySelectorAll("style").forEach((s) => s.remove());
      const exitLink = dir.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário e ações rápidas ───────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
    addClass(userInfo.querySelector(".unidade"), "sigaa-ux-user-unit");
    const period = userInfo.querySelector(".periodo-atual");
    if (period) {
      period.classList.add("sigaa-ux-user-period");
      period.querySelectorAll("br").forEach((br) => br.remove());
    }
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      const quickIcons = {
        modulos: "app",
        "caixa-postal": "mail",
        chamado: "info",
        menus: "graduation",
        "dados-pessoais": "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        const link = item.querySelector("a");
        if (!link) return;
        item.classList.add("sigaa-ux-user-action");
        link.classList.add("sigaa-ux-user-action-link");

        const iconKey =
          Object.keys(quickIcons).find((cls) => item.classList.contains(cls)) || "file";
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon(quickIcons[iconKey], "sigaa-ux-user-action-icon"));
        }
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Grade de Módulos, Outros Sistemas e Portais ─────────────────────────
  const tileIconMap = {
    infantil: "book",
    fundamental: "book",
    encceja: "bookOpen",
    medio: "books",
    tecnico: "monitor",
    tecnicoIntegrado: "monitor",
    graduacao: "graduation",
    lato_sensu: "award",
    stricto_sensu: "award",
    formacao_complementar: "layers",
    acoes_associadas: "network",
    ead: "globe",
    pesquisa: "flask",
    extensao: "users",
    monitoria: "clipboard",
    sae: "heart",
    ouvidoria: "info",
    ambiente_virtual: "monitor",
    prodocente: "fileText",
    biblioteca: "library",
    diploma: "award",
    central_estagios: "briefcase",
    saude: "heart",
    vestibular: "clipboardCheck",
    nee: "users",
    portal_avaliacao: "chart",
    administracao: "settings",
    pap: "bookOpen",
    relacoes_internacionais: "globe",
    metropole_digital: "app",
    ensino_rede: "network",
    sipac: "sipac",
    sigrh: "sigrh",
    sigadmin: "sigadmin",
    docente: "professor",
    discente: "student",
    portal_lato: "award",
    portal_stricto: "award",
    portal_graduacao: "graduation",
    tutor: "users",
    portal_reitor: "shield",
    portal_relatorios: "chart",
    portal_concedente_estagio: "briefcase",
    portal_rede: "network",
    portal_familiar: "family"
  };

  if (menuRoot) {
    menuRoot.querySelectorAll("ul").forEach((ul) => {
      ul.querySelectorAll("br").forEach((br) => br.remove());
    });

    menuRoot.querySelectorAll("li").forEach((item) => {
      const link = item.querySelector("a");
      if (!link) return;

      const isEnabled = item.classList.contains("on");
      item.classList.add("sigaa-ux-tile", isEnabled ? "sigaa-ux-tile--on" : "sigaa-ux-tile--off");

      const matchedClass = Object.keys(tileIconMap).find((cls) => item.classList.contains(cls));
      const iconKey = matchedClass ? tileIconMap[matchedClass] : "app";

      // Remove <br> dentro do link para manter texto fluido
      link.querySelectorAll("br").forEach((br) => br.replaceWith(" "));

      const tooltip = link.querySelector(".tooltip");
      const rawText = (tooltip ? tooltip.textContent : link.textContent || "")
        .replace(/\s+/g, " ")
        .trim();

      if (!link.querySelector(".sigaa-ux-tile-icon")) {
        const labelSpan = document.createElement("span");
        labelSpan.className = "sigaa-ux-tile-label";
        labelSpan.textContent = rawText;

        const iconWrap = makeIcon(iconKey, "sigaa-ux-tile-icon");
        link.replaceChildren(iconWrap, labelSpan);

        if (isEnabled) {
          const badge = document.createElement("span");
          badge.className = "sigaa-ux-tile-badge";
          badge.textContent = "Acessar";
          link.appendChild(badge);
        }
      }

      if (!isEnabled) {
        link.setAttribute("aria-disabled", "true");
        link.setAttribute(
          "title",
          tooltip?.getAttribute("title") || "Você não possui permissão para acessar esta opção"
        );
      } else {
        link.setAttribute("aria-label", `${rawText} — Acessar`);
        if (item.parentElement) {
          item.parentElement.prepend(item);
        }
      }
    });

    // Botão de filtro para ocultar/exibir itens indisponíveis
    const modulosSection = menuRoot.querySelector("#modulos");
    const firstHeading = modulosSection ? modulosSection.querySelector("h2") : null;
    if (firstHeading && !modulosSection.querySelector(".sigaa-ux-filter-btn")) {
      const headerRow = document.createElement("div");
      headerRow.className = "sigaa-ux-section-header";
      firstHeading.parentNode.insertBefore(headerRow, firstHeading);
      headerRow.appendChild(firstHeading);

      const filterBtn = document.createElement("button");
      filterBtn.type = "button";
      filterBtn.className = "sigaa-ux-filter-btn";
      filterBtn.setAttribute("aria-pressed", "false");
      filterBtn.textContent = "Ocultar indisponíveis";

      filterBtn.addEventListener("click", () => {
        const hideOff = menuRoot.classList.toggle("sigaa-ux-hide-off");
        filterBtn.setAttribute("aria-pressed", String(hideOff));
        filterBtn.textContent = hideOff ? "Mostrar todos" : "Ocultar indisponíveis";
      });

      headerRow.appendChild(filterBtn);
    }
  }

  // ── 4. Rodapé ──────────────────────────────────────────────────────────────
  addClass(safeQuery("#rodape"), "sigaa-ux-menu-footer");
})();
