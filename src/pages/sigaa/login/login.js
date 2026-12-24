/* SIGAA UX — Tela de Login
   Enriquecimento semântico e visual da tela de autenticação.
   Preserva action, method, campos e comportamento original do formulário. */

(() => {
  "use strict";

  const isMobileTouchLogin = window.location.pathname.includes("/mobile/touch/login.jsf");

  if (isMobileTouchLogin) {
    const classicLink = Array.from(document.querySelectorAll("a")).find((link) => {
      const text = (link.textContent || "").trim();
      const onclick = link.getAttribute("onclick") || "";
      return /modo\s*cl[aá]ssico/i.test(text) || onclick.includes("paginaLogin");
    });
    if (classicLink) {
      try {
        const key = "sigaaUxMobileClassicRedirectTs";
        const last = Number(window.sessionStorage.getItem(key) || 0);
        const now = Date.now();
        if (!last || now - last > 5000) {
          window.sessionStorage.setItem(key, String(now));
          classicLink.click();
          return;
        }
      } catch (_) {}
    }
  }

  // A página original não declara meta viewport; sem ela, navegadores móveis
  // usam um viewport de layout amplo e reduzem toda a página, ignorando breakpoints.
  let viewportMeta = document.querySelector('meta[name="viewport"]');
  if (!viewportMeta && document.head) {
    viewportMeta = document.createElement("meta");
    viewportMeta.name = "viewport";
    document.head.appendChild(viewportMeta);
  }
  if (viewportMeta) {
    viewportMeta.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";
  }

  // Guarda de página de login e execução única (evita vazar caso logar.do/logon.do redirecione)
  const isLogOffRoute =
    window.location.pathname.includes("/logar.do") &&
    window.location.search.includes("dispatch=logOff");
  const isSigadminLoginPath = /^\/admin\/(?:login\.jsf(?:;.*)?)?$/i.test(window.location.pathname || "");
  const isSigrhLoginPath = /^\/sigrh\/(?:login\.jsf(?:;.*)?)?$/i.test(window.location.pathname || "");
  const isSigedLoginPath = /^\/siged\/(?:login\.jsf(?:;.*)?)?$/i.test(window.location.pathname || "");
  const isSigeleicaoLoginPath = /^\/sigeleicao\/(?:login\.jsf(?:;.*)?)?$/i.test(window.location.pathname || "");
  const isSigeventosLoginPath = /^\/sigeventos\/(?:login\.xhtml(?:;.*)?)?$/i.test(window.location.pathname || "");
  if (
    !isMobileTouchLogin &&
    !document.querySelector(
      'form[name="loginForm"], form[name="usuarioForm"], form[name="loginSigEleicao"], form#formLogin[action*="/sigeventos/login.xhtml"], form[action*="logar.do"] input[name="user.login"], .logon form input[name="login"]'
    ) &&
    !window.location.pathname.includes("/verTelaLogin.do") &&
    !isSigadminLoginPath &&
    !isSigrhLoginPath &&
    !isSigedLoginPath &&
    !isSigeleicaoLoginPath &&
    !isSigeventosLoginPath &&
    !isLogOffRoute
  ) {
    return;
  }
  const isSigadminLogin =
    window.location.hostname.includes("sigadmin") ||
    Boolean(document.querySelector('.logon form[action*="/admin/login.jsf"]'));
  const isSigrhLogin =
    !isSigadminLogin &&
    (window.location.hostname.includes("sigrh") ||
      Boolean(document.querySelector('.logon form[action*="/sigrh/login.jsf"]')));
  const isSigedLogin =
    !isSigadminLogin &&
    !isSigrhLogin &&
    (window.location.hostname.includes("siged") ||
      Boolean(document.querySelector('.logon form[action*="/siged/login.jsf"]')));
  const isSigeleicaoLogin =
    !isSigadminLogin &&
    !isSigrhLogin &&
    !isSigedLogin &&
    (window.location.hostname.includes("sigeleicao") ||
      Boolean(document.querySelector('form#loginSigEleicao, form[action*="/sigeleicao/login.jsf"]')));
  const isSigeventosLogin =
    !isSigadminLogin &&
    !isSigrhLogin &&
    !isSigedLogin &&
    !isSigeleicaoLogin &&
    (window.location.hostname.includes("sigeventos") ||
      Boolean(document.querySelector('form#formLogin[action*="/sigeventos/login.xhtml"]')));
  const isSipacLogin =
    !isSigadminLogin &&
    !isSigrhLogin &&
    !isSigedLogin &&
    !isSigeleicaoLogin &&
    !isSigeventosLogin &&
    (window.location.hostname.includes("sipac") ||
      Boolean(document.querySelector('form[name="usuarioForm"]')));
  if (!document.body || document.body.classList.contains("sigaa-ux-active")) return;

  function buildMobileTouchLoginShell() {
    if (document.querySelector("#container")) return true;
    const passInput = document.querySelector('form input[type="password"]');
    const form = passInput && passInput.closest("form");
    if (!form) return false;

    const userInput = form.querySelector(
      'input[type="text"], input:not([type="hidden"]):not([type="password"]):not([type="submit"]):not([type="button"]):not([type="reset"])'
    );
    const submitBtn = form.querySelector('input[type="submit"], button[type="submit"]');
    if (!userInput || !submitBtn) return false;

    form.setAttribute("name", "loginForm");

    const hiddenInputs = Array.from(form.querySelectorAll('input[type="hidden"]'));
    const publicTarget = Array.from(
      document.querySelectorAll('a, button, input[type="submit"], input[type="button"]')
    ).find((el) => el !== submitBtn && /p[uú]blica/i.test((el.textContent || el.value || "").trim()));
    const publicForm = publicTarget && publicTarget.closest("form") !== form ? publicTarget.closest("form") : null;

    const container = document.createElement("div");
    container.id = "container";

    const cabecalho = document.createElement("div");
    cabecalho.id = "cabecalho";

    const infoSistema = document.createElement("div");
    infoSistema.id = "info-sistema";
    const h1 = document.createElement("h1");
    h1.textContent = "UFOPA - SIGAA -";
    const h3 = document.createElement("h3");
    h3.textContent = "Sistema Integrado de Gestão de Atividades Acadêmicas";
    const dir = document.createElement("div");
    dir.className = "dir";
    infoSistema.append(h1, h3, dir);
    cabecalho.appendChild(infoSistema);

    const conteudo = document.createElement("div");
    conteudo.id = "conteudo";

    const warningDiv = document.createElement("div");
    const pWarnTitle = document.createElement("p");
    const strongWarn = document.createElement("strong");
    strongWarn.textContent = "ATENÇÃO!";
    pWarnTitle.appendChild(strongWarn);
    const pWarnText = document.createElement("p");
    pWarnText.textContent = "O sistema diferencia letras maiúsculas de minúsculas APENAS na senha, portanto ela deve ser digitada da mesma maneira que no cadastro.";
    warningDiv.append(pWarnTitle, pWarnText);
    conteudo.appendChild(warningDiv);

    const logon = document.createElement("div");
    logon.className = "logon";
    const panelTitle = document.createElement("h3");
    panelTitle.textContent = "Entrar no Sistema";

    const table = document.createElement("table");
    const tbody = document.createElement("tbody");

    const userRow = document.createElement("tr");
    const userTh = document.createElement("th");
    userTh.textContent = "Usuário";
    const userTd = document.createElement("td");
    userInput.setAttribute("name", userInput.getAttribute("name") || "user.login");
    userTd.appendChild(userInput);
    userRow.append(userTh, userTd);

    const passRow = document.createElement("tr");
    const passTh = document.createElement("th");
    passTh.textContent = "Senha";
    const passTd = document.createElement("td");
    passTd.appendChild(passInput);
    passRow.append(passTh, passTd);

    tbody.append(userRow, passRow);

    const tfoot = document.createElement("tfoot");
    const footRow = document.createElement("tr");
    const footTd = document.createElement("td");
    footTd.colSpan = 2;
    footTd.appendChild(submitBtn);
    footRow.appendChild(footTd);
    tfoot.appendChild(footRow);

    table.append(tbody, tfoot);
    form.replaceChildren(...hiddenInputs, table);
    logon.append(panelTitle, form);
    conteudo.appendChild(logon);

    if (publicTarget) {
      const recoveryBox = document.createElement("div");
      recoveryBox.className = "sigaa-ux-recovery";
      if (publicForm) {
        recoveryBox.appendChild(publicForm);
      } else {
        recoveryBox.appendChild(publicTarget);
      }
      conteudo.appendChild(recoveryBox);
    }

    const rodape = document.createElement("div");
    rodape.id = "rodape";
    const pFooter = document.createElement("p");
    pFooter.textContent = "SIGAA | UFOPA — Universidade Federal do Oeste do Pará";
    rodape.appendChild(pFooter);

    container.append(cabecalho, conteudo, rodape);

    Array.from(document.body.children).forEach((child) => {
      if (!child.matches("script, style, link")) {
        child.classList.add("sigaa-ux-mobile-touch-legacy-hidden");
      }
    });
    document.body.prepend(container);
    return true;
  }

  if (isMobileTouchLogin && !buildMobileTouchLoginShell()) return;

  document.documentElement.classList.add("sigaa-ux-document");
  document.body.classList.add("sigaa-ux-active");

  const { safeQuery, safeQueryAll, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  const content = safeQuery("#conteudo");
  if (!content) return;

  // ── 1. Cabeçalho institucional ─────────────────────────────────────────────
  // Preserva o conteúdo textual original; apenas acrescenta ícone da marca.
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader && !systemHeader.querySelector(".sigaa-ux-brand-mark")) {
    const title = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
    if (isSigeventosLogin && title && subtitle && !subtitle.textContent.trim()) {
      const originalTitle = title.textContent.trim();
      title.textContent = "UFOPA - SIGEventos -";
      subtitle.textContent = originalTitle || "Sistema Integrado de Gestão de Eventos";
    }
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brandCopy = document.createElement("div");
      brandCopy.className = "sigaa-ux-brand-copy";
      brandCopy.append(title, subtitle);
      systemHeader.prepend(brandCopy);
    }
    systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    systemHeader.setAttribute(
      "aria-label",
      isSigeventosLogin
        ? "UFOPA — Sistema Integrado de Gestão de Eventos"
        : isSigeleicaoLogin
          ? "UFOPA — Sistema Integrado de Gestão de Eleições"
          : isSigedLogin
            ? "UFOPA — Sistema Integrado de Gestão Eletrônica de Documentos"
            : isSigrhLogin
              ? "UFOPA — Sistema Integrado de Gestão de Recursos Humanos"
              : isSigadminLogin
                ? "UFOPA — Sistema de Administração dos Sistemas (Técnica e Gestão)"
                : isSipacLogin
                  ? "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
                  : "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );

    let tools = systemHeader.querySelector(".dir");
    if (!tools) {
      tools = document.createElement("div");
      tools.className = "dir";
      systemHeader.appendChild(tools);
    }
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      if (!tools.querySelector(".fonteMaior, .fonteMenor")) {
        const fontTools = document.createElement("span");
        fontTools.className = "acessibilidade sigaa-ux-accessibility-tools";

        const incLink = document.createElement("a");
        incLink.className = "fonteMaior";
        incLink.href = "#";
        incLink.innerHTML = "<strong>A</strong>+";

        const decLink = document.createElement("a");
        decLink.className = "fonteMenor";
        decLink.href = "#";
        decLink.innerHTML = "<strong>A</strong>-";

        fontTools.append(incLink, decLink);
        const themeControl = tools.querySelector(".sigaa-ux-theme-control");
        if (themeControl) {
          tools.insertBefore(fontTools, themeControl);
        } else {
          tools.prepend(fontTools);
        }

        if (window.SigaaUX && window.SigaaUX.Preferences && typeof window.SigaaUX.Preferences.init === "function") {
          window.SigaaUX.Preferences.init();
        }
      }

      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Aviso de segurança ──────────────────────────────────────────────────
  // Diferenciação de maiúsculas/minúsculas — apresentado com role="note".
  const warning = [...content.querySelectorAll("div")].find(
    (el) =>
      el.textContent.includes("ATENÇÃO!") &&
      el.textContent.includes("diferencia letras") &&
      el.querySelectorAll("p").length >= 2
  );
  if (warning) {
    warning.classList.add("sigaa-ux-warning");
    warning.setAttribute("role", "note");
    warning.prepend(makeIcon("info", "sigaa-ux-warning-icon"));
  }

  // ── 3. Cartões de sistemas institucionais ─────────────────────────────────
  // Os href originais são mantidos; apenas substitui o conteúdo visual da célula.
  const systemIconByName = {
    sigaa:       "sigaa",
    sipac:       "sipac",
    sigrh:       "sigrh",
    siged:       "siged",
    sigeleição:  "sigeleicao",
    sigeleicao:  "sigeleicao",
    sigeventos:  "sigeventos",
    sigadmin:    "sigadmin",
    saad:        "saad"
  };

  const systemCells = content.querySelectorAll("td.painel");
  if (systemCells.length) {
    const systemsTable = systemCells[0].closest("table");
    if (systemsTable) systemsTable.classList.add("sigaa-ux-systems-table");

    systemCells.forEach((cell) => {
      cell.classList.add("sigaa-ux-system-card");
      const link = cell.querySelector("a");
      if (!link || cell.querySelector(".sigaa-ux-system-copy")) return;

      const title    = link.textContent.trim();
      const subtitle = cell.textContent.replace(title, "").replace(/\s+/g, " ").trim();
      const name     = title.split(/\s+/)[0].toLowerCase();

      const copy = document.createElement("span");
      copy.className = "sigaa-ux-system-copy";

      const description = document.createElement("small");
      description.textContent = subtitle;

      link.classList.add("sigaa-ux-system-link");
      copy.append(link, description);

      cell.replaceChildren(
        makeIcon(systemIconByName[name] || "sigaa", "sigaa-ux-system-icon"),
        copy
      );

      if (cell.classList.contains("sistemaAtual")) link.setAttribute("aria-current", "page");
    });
  }

  // ── 4. Recuperação de acesso ──────────────────────────────────────────────
  // Links preservados; apresentados como ações independentes.
  const recovery = [...content.querySelectorAll("div, center")].find(
    (el) =>
      el.textContent.includes("Perdeu o e-mail de confirmação") &&
      el.querySelectorAll("a").length >= 3
  );
  if (recovery) {
    recovery.classList.add("sigaa-ux-recovery");
    recovery.setAttribute("aria-label", "Recuperação de acesso");
  }

  // ── 5. Cartões de cadastro ────────────────────────────────────────────────
  // Substitui os GIFs/PNGs por SVGs; mantém os href de cadastro originais.
  const registrationImages = content.querySelectorAll(
    'img[src*="novo_usuario"], img[src*="user.png"], img[src*="familiares.png"]'
  );
  const registrationTable = registrationImages[0]?.closest("table");
  if (registrationTable) {
    registrationTable.classList.add("sigaa-ux-registration-table");
    registrationTable.querySelectorAll("td.azulMedio").forEach((spacer) => {
      const spacerRow = spacer.closest("tr");
      if (spacerRow) spacerRow.hidden = true;
    });

    registrationTable.querySelectorAll("td").forEach((cell) => {
      if (cell.querySelector(".sigaa-ux-registration-copy")) return;

      const titleElement = cell.querySelector("b");
      const link         = cell.querySelector("a");
      if (!titleElement || !link) return;

      cell.classList.add("sigaa-ux-registration-card");

      const rawTitle = titleElement.textContent.trim();
      const title    = rawTitle.replace(/,\s*$/, "").trim();
      const linkText = link.textContent.replace(/\s+/g, " ").trim();
      const description = cell.textContent
        .replace(rawTitle, "")
        .replace(linkText, "")
        .replace(/\s+/g, " ")
        .trim();

      let iconName = "student";
      if (/professor|funcionário|servidor/i.test(title)) iconName = "professor";
      if (/familiares/i.test(title))            iconName = "family";

      const copy    = document.createElement("span");
      copy.className = "sigaa-ux-registration-copy";

      const heading = document.createElement("strong");
      heading.textContent = title;

      const paragraph = document.createElement("span");
      paragraph.className = "sigaa-ux-registration-description";
      paragraph.textContent = description;

      // Mantém o href de cadastro original; altera apenas o rótulo visual.
      link.replaceChildren(document.createTextNode("Cadastre-se"));
      link.classList.add("sigaa-ux-registration-link");

      copy.append(heading, paragraph, link);
      cell.replaceChildren(makeIcon(iconName, "sigaa-ux-registration-icon"), copy);
    });

    if (registrationTable.querySelectorAll(".sigaa-ux-registration-card").length === 1) {
      registrationTable.classList.add("sigaa-ux-registration-table--single");
    }
  }

  // ── 6. Formulário de login ────────────────────────────────────────────────
  // action, method, nomes e campos ocultos não são modificados.
  const loginPanel = safeQuery(".logon", content);
  const loginForm  = safeQuery('form[name="loginForm"], form[name="usuarioForm"], .logon form', content);
  if (loginPanel) loginPanel.classList.add("sigaa-ux-login-panel");

  if (loginForm) {
    loginForm.classList.add("sigaa-ux-login-form");
    loginForm.setAttribute("autocomplete", "on");

    const fields = [
      {
        selector:     'input[name="user.login"], input[name="login"], input[type="text"]',
        id:           "sigaa-ux-user",
        autocomplete: "username",
        label:        "Usuário",
        placeholder:  "Digite seu usuário"
      },
      {
        selector:     'input[name="user.senha"], input[name="senha"], input[type="password"]',
        id:           "sigaa-ux-password",
        autocomplete: "current-password",
        label:        "Senha",
        placeholder:  "Digite sua senha"
      }
    ];

    fields.forEach(({ selector, id, autocomplete, label, placeholder }) => {
      const input = loginForm.querySelector(selector);
      if (!input) return;

      const targetId = input.id || id;
      if (!input.id) input.id = targetId;
      input.setAttribute("autocomplete", autocomplete);
      input.setAttribute("aria-required", "true");
      input.setAttribute("aria-label", label);
      input.setAttribute("placeholder", placeholder);
      if (id === "sigaa-ux-user") input.setAttribute("spellcheck", "false");

      const row     = input.closest("tr");
      const heading = row && row.querySelector("th");
      if (heading && !heading.querySelector("label")) {
        const labelElement   = document.createElement("label");
        labelElement.htmlFor = targetId;
        labelElement.textContent = label;
        heading.replaceChildren(labelElement);
        heading.setAttribute("scope", "row");
      }
    });

    const submit = loginForm.querySelector('input[type="submit"]');
    if (submit) {
      submit.classList.add("sigaa-ux-submit");
      submit.value = isSigeleicaoLogin
        ? "Entrar no SIGEleição"
        : isSigedLogin
          ? "Entrar no SIGED"
          : isSigrhLogin
            ? "Entrar no SIGRH"
            : isSigadminLogin
              ? "Entrar no SIGAdmin"
              : isSipacLogin
                ? "Entrar no SIPAC"
                : "Entrar no SIGAA";
    }
  }

  // ── 7. Reordenação: login logo após o aviso ───────────────────────────────
  // No fluxo clássico o login é a ação principal; traz o cartão para cima.
  if (
    warning && loginPanel &&
    warning.parentElement === content &&
    loginPanel.parentElement === content
  ) {
    warning.after(loginPanel);
  }

  // ── 7b. Oculta aviso legado "melhor visualizado no Mozilla Firefox" ─────────
  content.querySelectorAll("table").forEach((table) => {
    const hasFirefoxImg = Boolean(table.querySelector('img[src*="firefox"]'));
    const hasFirefoxText = /melhor visualizado utilizando o\s+mozilla firefox/i.test(
      table.textContent || ""
    );
    if (hasFirefoxImg || hasFirefoxText) {
      table.classList.add("sigaa-ux-firefox-notice");
      table.setAttribute("hidden", "hidden");
    }
  });

  // ── 7c. Ajustes específicos do SIGEleição (banner legado + hash) ─────────
  if (isSigeleicaoLogin) {
    document.body.classList.add("sigaa-ux-sigeleicao-login");
    const legacyBanner = document.querySelector('#painel-usuario img[src*="banner"]');
    if (legacyBanner) {
      const painelUsuario = legacyBanner.closest("#painel-usuario");
      if (painelUsuario) painelUsuario.classList.add("sigaa-ux-sigeleicao-legacy-banner");
    }
    Array.from(content.querySelectorAll("div")).forEach((div) => {
      if (/autentica[cç][aã]o do c[oó]digo fonte/i.test(div.textContent || "")) {
        div.removeAttribute("style");
        div.classList.add("sigaa-ux-sigeleicao-auth");
      }
    });
    if (loginForm) {
      loginForm.querySelectorAll("td[rowspan], tfoot td:last-child").forEach((td) => {
        if (!td.textContent.trim() && !td.querySelector("input, button, a, img")) {
          td.classList.add("sigaa-ux-sigeleicao-empty-cell");
        }
      });
    }
  }

  // ── 8. Rodapé institucional ───────────────────────────────────────────────
  const footer = safeQuery("#rodape");
  if (footer) {
    footer.classList.add("sigaa-ux-footer");
    const container = safeQuery("#container");
    if (container && footer.parentElement === content) {
      container.appendChild(footer);
    }
  }
})();
