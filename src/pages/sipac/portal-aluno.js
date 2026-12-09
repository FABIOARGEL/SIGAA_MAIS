/* SIGAA MAIS — SIPAC · Portal do Aluno
   Enriquece cabeçalho, painel de usuário, menu acadêmico (JSCookMenu),
   perfil do discente, notícias e painel de livros solicitados no padrão SIGAA. */

(() => {
  "use strict";

  const isForwardedSubpage = Boolean(
    document.querySelector(
      'form[action*="/restaurante/vendas/saldo_cartao.jsf"], form[action*="/faturas/telefones/consultas/consulta_catalogo_telefonico.jsf"]'
    )
  );
  if (isForwardedSubpage) return;

  const isPortalAlunoPage =
    window.location.pathname.includes("/portal_aluno/index.jsf") ||
    Boolean(document.querySelector("#formmenuadm, #menu_lateral_direita #agenda-aluno"));

  if (!isPortalAlunoPage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-sipac-portal-aluno-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-sipac-portal-aluno-active");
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
    if (title && subtitle && !systemHeader.querySelector(".sigaa-ux-brand-copy")) {
      const brand = document.createElement("div");
      brand.className = "sigaa-ux-brand-copy";
      title.childNodes.forEach((node) => {
        if (node.nodeType === 3) {
          node.textContent = node.textContent.replace(/\s*-\s*$/, "");
        }
      });
      brand.append(title, subtitle);
      systemHeader.prepend(brand);
      systemHeader.prepend(makeIcon("brand", "sigaa-ux-brand-mark"));
    }
    systemHeader.setAttribute(
      "aria-label",
      "UFOPA — Sistema Integrado de Patrimônio, Administração e Contratos"
    );

    if (!systemHeader.querySelector(".sigaa-ux-header-tools")) {
      const tools = document.createElement("div");
      tools.className = "sigaa-ux-header-tools";
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      const backSigaa = document.createElement("a");
      backSigaa.className = "sigaa-ux-back-sigaa";
      backSigaa.href = "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf";
      backSigaa.setAttribute("aria-label", "Voltar ao Portal do Discente no SIGAA");
      backSigaa.append(
        makeIcon("arrowLeft", "sigaa-ux-back-sigaa-icon"),
        document.createTextNode("Voltar ao SIGAA")
      );
      tools.appendChild(backSigaa);

      const a11yWrap = document.createElement("span");
      a11yWrap.className = "acessibilidade sigaa-ux-accessibility-tools";
      [
        { label: "A+", title: "Aumentar tamanho da fonte" },
        { label: "A-", title: "Diminuir tamanho da fonte" }
      ].forEach((cfg) => {
        const a = document.createElement("a");
        a.href = "#";
        a.textContent = cfg.label;
        a.title = cfg.title;
        a11yWrap.appendChild(a);
      });
      tools.appendChild(a11yWrap);

      [".ajuda", "#tempoSessao", ".sair-sistema"].forEach((sel) => {
        const el = systemHeader.querySelector(sel);
        if (el) tools.appendChild(el);
      });

      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      systemHeader.appendChild(tools);

      if (window.SigaaUX && window.SigaaUX.Preferences && typeof window.SigaaUX.Preferences.init === "function") {
        window.SigaaUX.Preferences.init();
      }
    }
  }

  // ── 2. Painel do usuário e ações rápidas (delegado ao sipac-global-header.js) ──

  // ── 3. Barra de navegação (#menu-dropdown / JSCookMenu) ────────────────────
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação do Portal do Aluno");

    const iconMap = {
      requisicoes: "bookOpen",
      despesas: "briefcase",
      protocolo: "fileCheck",
      restaurante: "utensils",
      consultas: "research"
    };

    menuDropdown.querySelectorAll('img[src*="portal_admin"], .ThemeOfficeMainItemLeft img, .ThemeOfficeMainFolderLeft img').forEach((img) => {
      const src = (img.getAttribute("src") || "").toLowerCase();
      let iconKey = "app";
      Object.keys(iconMap).forEach((k) => {
        if (src.includes(k)) iconKey = iconMap[k];
      });
      img.replaceWith(makeIcon(iconKey, "sigaa-ux-nav-icon"));
    });
  }

  // ── 4. Perfil lateral (#menu_lateral_direita) ──────────────────────────────
  const sideProfile = safeQuery("#menu_lateral_direita");
  if (sideProfile) {
    sideProfile.classList.add("sigaa-ux-profile-card");
    const topTable = sideProfile.querySelector(".menu_lateral_direita_interno > table:first-of-type");
    if (topTable) topTable.classList.add("sigaa-ux-profile-top-card");

    const profileActionIcons = {
      "caixa postal": "mail",
      "editar perfil": "highlight",
      "alterar senha": "shield"
    };
    sideProfile.querySelectorAll(".menu_lateral_direita_interno > table:first-of-type a").forEach((a) => {
      const label = (a.textContent || "").replace(/\s+/g, " ").trim();
      if (!label) return;
      if (label.toLowerCase() === "trocar foto") {
        const nextBr = a.nextElementSibling;
        if (nextBr && nextBr.tagName === "BR") nextBr.remove();
        a.hidden = true;
        a.style.setProperty("display", "none", "important");
        return;
      }
      a.classList.add("sigaa-ux-profile-action");
      const cell = a.closest("td");
      if (cell) cell.classList.add("sigaa-ux-profile-actions-cell");
      if (!a.querySelector(".sigaa-ux-profile-action-icon")) {
        const key = profileActionIcons[label.toLowerCase()] || "file";
        a.prepend(makeIcon(key, "sigaa-ux-profile-action-icon"));
      }
    });
    const photo = sideProfile.querySelector('.menu_lateral_direita_interno > table:first-of-type img');
    if (photo) {
      photo.classList.add("sigaa-ux-profile-photo");
      const photoCell = photo.closest("td");
      if (photoCell) photoCell.classList.add("sigaa-ux-profile-photo-cell");
    }
  }

  // ── 5. Notícias e Operações do Extrato ─────────────────────────────────────
  const menusWrap = safeQuery("#menus");
  if (menusWrap) {
    const mainCol = Array.from(menusWrap.children).find(
      (el) => el.tagName === "DIV" && el.id !== "menu_lateral_direita"
    );
    if (mainCol) mainCol.classList.add("sigaa-ux-main-column");
  }

  const newsBox = safeQuery("#noticias-portal");
  if (newsBox) {
    newsBox.classList.add("sigaa-ux-panel", "sigaa-ux-news-panel");
    if (!newsBox.querySelector(".sigaa-ux-panel-heading")) {
      const heading = document.createElement("h4");
      heading.className = "sigaa-ux-panel-heading";
      heading.textContent = "Últimas Notícias";
      newsBox.prepend(heading);
    }
    const emptyNews = newsBox.querySelector("p.noticia");
    if (emptyNews) {
      emptyNews.querySelectorAll("br").forEach((br) => br.remove());
    }
  }

  const extratoBox = safeQuery("#operacoes_extrato");
  if (extratoBox) {
    extratoBox.classList.add("sigaa-ux-panel");
    const emptyMsg = extratoBox.querySelector(".abaPortal p");
    if (emptyMsg && !emptyMsg.querySelector(".sigaa-ux-empty-state")) {
      const text = (emptyMsg.textContent || "").replace(/\s+/g, " ").trim();
      const box = document.createElement("div");
      box.className = "sigaa-ux-empty-state";
      box.setAttribute("role", "status");
      box.appendChild(makeIcon("info", "sigaa-ux-empty-icon"));
      const span = document.createElement("span");
      span.textContent = text;
      box.appendChild(span);
      emptyMsg.replaceWith(box);
    }
  }

  // ── 6. Página encaminhada (forward JSF) com aviso/erro (td.erro) ───────────
  const isHomePortal = Boolean(safeQuery("#menu_lateral_direita, #operacoes_extrato"));
  const errorCell = document.querySelector("#conteudo td.erro");
  if (errorCell) {
    const errorTable = errorCell.closest("table");
    const msgText = (errorCell.textContent || "").replace(/\s+/g, " ").trim();
    if (errorTable && msgText) {
      const alertBox = document.createElement("div");
      alertBox.className = "sigaa-ux-alert";
      alertBox.setAttribute("role", "alert");
      alertBox.appendChild(makeIcon("info", "sigaa-ux-alert-icon"));
      const msgEl = document.createElement("span");
      msgEl.textContent = msgText;
      alertBox.appendChild(msgEl);
      errorTable.replaceWith(alertBox);
    }
  }

  // Oculta link redundante "Portal do Aluno" apenas na página inicial;
  // em forwards JSF estiliza os botões de retorno (Voltar / Portal do Aluno).
  if (isHomePortal) {
    const backCenter = document.querySelector("#conteudo > center");
    if (backCenter && backCenter.querySelector('a[href*="portal_aluno/index.jsf"]')) {
      backCenter.classList.add("sigaa-ux-redundant-back");
    }
  } else {
    const centers = Array.from(document.querySelectorAll("#conteudo > center"));
    const backLinks = [];
    centers.forEach((c) => {
      c.querySelectorAll("a").forEach((a) => backLinks.push(a));
    });
    if (backLinks.length) {
      const bar = document.createElement("div");
      bar.className = "sigaa-ux-back-bar";
      backLinks.forEach((a) => {
        a.classList.add("sigaa-ux-back-link");
        const cleanLabel = (a.textContent || "").replace(/^\s*<<\s*/, "").replace(/\s+/g, " ").trim();
        a.textContent = "";
        a.append(makeIcon("arrowLeft", "sigaa-ux-back-icon"), document.createTextNode(cleanLabel || "Voltar"));
        bar.appendChild(a);
      });
      centers[0].replaceWith(bar);
      centers.slice(1).forEach((c) => c.remove());
    }
  }

  addClass(safeQuery("#rodape"), "sigaa-ux-sipac-footer");
})();
