/* SIGAA UX — Tela de Login
   Enriquecimento semântico e visual da tela de autenticação.
   Preserva action, method, campos e comportamento original do formulário. */

(() => {
  "use strict";

  // Ao sair no mobile, o SIGAA pode redirecionar para /mobile/touch/login.jsf.
  // Tenta ir para a tela de login padrão (/verTelaLogin.do) uma única vez por janela curta para evitar loop.
  if (window.location.pathname.includes("/mobile/touch/login.jsf")) {
    try {
      const key = "sigaaUxMobileLoginRedirectTs";
      const last = Number(window.sessionStorage.getItem(key) || 0);
      const now = Date.now();
      if (!last || now - last > 5000) {
        window.sessionStorage.setItem(key, String(now));
        window.location.replace("/sigaa/verTelaLogin.do");
        return;
      }
    } catch (_) {}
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
  if (
    !document.querySelector('form[name="loginForm"], form[name="usuarioForm"], form[action*="logar.do"] input[name="user.login"]') &&
    !window.location.pathname.includes("/verTelaLogin.do") &&
    !isLogOffRoute
  ) {
    return;
  }
  const isSipacLogin =
    window.location.hostname.includes("sipac") ||
    Boolean(document.querySelector('form[name="usuarioForm"]'));
  if (!document.body || document.body.classList.contains("sigaa-ux-active")) return;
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
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brandCopy = document.createElement("div");
      brandCopy.className = "sigaa-ux-brand-copy";
      brandCopy.append(title, subtitle);
      systemHeader.prepend(brandCopy);
    }
    systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    systemHeader.setAttribute(
      "aria-label",
      isSipacLogin
        ? "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
        : "UFOPA — Sistema Integrado de Gestão de Atividades Acadêmicas"
    );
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
  const loginForm  = safeQuery('form[name="loginForm"], form[name="usuarioForm"]', content);
  if (loginPanel) loginPanel.classList.add("sigaa-ux-login-panel");

  if (loginForm) {
    loginForm.classList.add("sigaa-ux-login-form");
    loginForm.setAttribute("autocomplete", "on");

    const fields = [
      {
        selector:     'input[name="user.login"], input[name="login"]',
        id:           "sigaa-ux-user",
        autocomplete: "username",
        label:        "Usuário",
        placeholder:  "Digite seu usuário"
      },
      {
        selector:     'input[name="user.senha"], input[name="senha"]',
        id:           "sigaa-ux-password",
        autocomplete: "current-password",
        label:        "Senha",
        placeholder:  "Digite sua senha"
      }
    ];

    fields.forEach(({ selector, id, autocomplete, label, placeholder }) => {
      const input = loginForm.querySelector(selector);
      if (!input) return;

      input.id = id;
      input.setAttribute("autocomplete", autocomplete);
      input.setAttribute("aria-required", "true");
      input.setAttribute("aria-label", label);
      input.setAttribute("placeholder", placeholder);
      if (id === "sigaa-ux-user") input.setAttribute("spellcheck", "false");

      const row     = input.closest("tr");
      const heading = row && row.querySelector("th");
      if (heading && !heading.querySelector("label")) {
        const labelElement   = document.createElement("label");
        labelElement.htmlFor = id;
        labelElement.textContent = label;
        heading.replaceChildren(labelElement);
        heading.setAttribute("scope", "row");
      }
    });

    const submit = loginForm.querySelector('input[type="submit"]');
    if (submit) {
      submit.classList.add("sigaa-ux-submit");
      submit.value = isSipacLogin ? "Entrar no SIPAC" : "Entrar no SIGAA";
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

  // ── 8. Rodapé institucional ───────────────────────────────────────────────
  const footer = safeQuery("#rodape");
  if (footer) footer.classList.add("sigaa-ux-footer");
})();
