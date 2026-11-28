/* SIGAA MAIS — Caixa Postal (/cxpostal/caixa_postal.jsf)
   Enriquece cabeçalho, barra do usuário, barra de pastas/ações, tabela de mensagens,
   paginação e links de retorno mantendo compatibilidade total com JSF/RichFaces/A4J. */

(() => {
  "use strict";

  const form = document.querySelector(
    'form[action*="/cxpostal/caixa_postal.jsf"], form[action*="/cxpostal/ver_mensagem.jsf"]'
  );
  const isCaixaPostalPage =
    window.location.pathname.includes("/cxpostal/caixa_postal.jsf") ||
    window.location.pathname.includes("/cxpostal/ver_mensagem.jsf") ||
    Boolean(form);

  if (!isCaixaPostalPage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-cxpostal-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-cxpostal-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce } = SigaaUX.DOM;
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
      Array.from(title.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE && /^\s*-\s*$/.test(node.textContent)) {
          node.remove();
        }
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

    if (!systemHeader.querySelector(".sigaa-ux-header-tools")) {
      const tools = document.createElement("div");
      tools.className = "sigaa-ux-header-tools";
      tools.setAttribute("aria-label", "Acessibilidade e sessão");

      ["#tempoSessao", ".sair-sistema"].forEach((sel) => {
        const el = systemHeader.querySelector(sel);
        if (el) tools.appendChild(el);
      });

      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
      systemHeader.appendChild(tools);
    }
  }

  // ── 2. Painel do usuário ───────────────────────────────────────────────────
  addClass(safeQuery("#painel-usuario"), "sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    addClass(userInfo.querySelector(".usuario"), "sigaa-ux-user-name");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");
      list.querySelectorAll(":scope > li").forEach((item) => {
        const link = item.querySelector("a");
        if (!link) {
          item.classList.add("sigaa-ux-empty-menu-item");
          return;
        }
        item.classList.add("sigaa-ux-user-action");
        link.classList.add("sigaa-ux-user-action-link");
        const label = (link.textContent || "").replace(/\s+/g, " ").trim();
        if (!link.querySelector(".sigaa-ux-user-action-icon")) {
          link.prepend(makeIcon("arrowLeft", "sigaa-ux-user-action-icon"));
        }
        link.setAttribute("aria-label", label);
      });
    }
  }

  // ── 3. Funções de enriquecimento (idempotentes para suportar A4J AJAX) ─────
  const toolbarSpecs = [
    { selector: 'a[id="form:cxEntrada"], li.inbox a', icon: "inbox", label: "Caixa de Entrada", variant: "folder" },
    { selector: 'a[id="form:cxSaida"], li.sent a', icon: "send", label: "Caixa de Saída", variant: "folder" },
    { selector: 'a[id="form:cmdLixeira"], li.trash a', icon: "trash", label: "Lixeira", variant: "folder" },
    { selector: 'a[id="form:cmdMsg"], li.enviar a', icon: "mail", label: "Enviar Mensagem", variant: "primary" },
    { selector: 'a[id="form:cmdRemove"], li.remover a', icon: "close", label: "Remover", variant: "danger" },
    { selector: 'a[id="form:cmdBusca"], li.buscarMsg a', icon: "find", label: "Buscar", variant: "secondary" },
    { selector: 'a[id="form:anterior"], li.anterior a', icon: "chevronLeft", label: "Anterior", variant: "secondary" },
    { selector: 'a[id="form:proxima"], li.proxima a', icon: "chevronRight", label: "Próxima", variant: "secondary" }
  ];

  function enhanceNotice() {
    if (!form) return;
    form.classList.add("sigaa-ux-cxpostal-form");
    form.querySelectorAll(":scope > table").forEach((table) => {
      if (table.closest("#mailbox") || table.classList.contains("sigaa-ux-cxpostal-notice")) return;
      const text = (table.textContent || "").replace(/\s+/g, " ").trim();
      if (/mensagens em|antes de entrar/i.test(text)) {
        table.classList.add("sigaa-ux-cxpostal-notice");
        table.setAttribute("role", "note");
        const cell = table.querySelector("td");
        if (cell && !cell.querySelector(".sigaa-ux-notice-icon")) {
          cell.prepend(makeIcon("info", "sigaa-ux-notice-icon"));
        }
      }
    });
  }

  function enhanceToolbar() {
    const pastas = safeQuery("#pastas");
    if (!pastas) return;
    pastas.classList.add("sigaa-ux-toolbar");
    pastas.setAttribute("role", "toolbar");
    pastas.setAttribute("aria-label", "Pastas e ações da Caixa Postal");

    toolbarSpecs.forEach(({ selector, icon, label, variant }) => {
      const link = pastas.querySelector(selector);
      if (!link) return;
      link.classList.add("sigaa-ux-toolbar-btn", `sigaa-ux-toolbar-btn--${variant}`);
      const titleText = (link.getAttribute("title") || label).trim();
      link.setAttribute("aria-label", titleText);

      const legacyImg = link.querySelector("img");
      if (legacyImg) {
        legacyImg.replaceWith(makeIcon(icon, "sigaa-ux-toolbar-icon"));
      } else if (!link.querySelector(".sigaa-ux-toolbar-icon")) {
        link.prepend(makeIcon(icon, "sigaa-ux-toolbar-icon"));
      }

      if (!link.querySelector(".sigaa-ux-toolbar-label")) {
        const span = document.createElement("span");
        span.className = "sigaa-ux-toolbar-label";
        span.textContent = label;
        link.appendChild(span);
      }
    });

    const markSelect = pastas.querySelector('select[id="form:selectOpMarcarMsg"]');
    if (markSelect) {
      markSelect.classList.add("sigaa-ux-toolbar-select");
      if (!markSelect.getAttribute("aria-label")) {
        markSelect.setAttribute("aria-label", "Marcar mensagens selecionadas");
      }
    }
  }

  function enhanceMessagesTable() {
    const mensagens = safeQuery("#mensagens");
    if (!mensagens) return;
    mensagens.classList.add("sigaa-ux-messages-card");

    const table = mensagens.querySelector('table[id="form:itens"]');
    if (!table) return;

    const selectAllLink = table.querySelector('a[id="form:itens:cmdlnkTodos"]');
    if (selectAllLink) {
      selectAllLink.classList.add("sigaa-ux-select-all-link");
      selectAllLink.setAttribute("aria-label", "Selecionar ou desmarcar todas as mensagens");
    }

    const columnLabels = ["Selecionar", "Assunto", "Remetente", "Anexo", "Data"];
    const rows = table.querySelectorAll("tbody > tr");

    rows.forEach((row) => {
      const cells = Array.from(row.children).filter((el) => el.tagName === "TD");
      if (cells.length === 1 && cells[0].hasAttribute("colspan")) {
        cells[0].classList.add("sigaa-ux-empty-cell");
        return;
      }

      const isUnread = Boolean(
        row.querySelector('img[src*="email2"], a[id$=":msgResumido"], .sigaa-ux-msg-unread-icon')
      );
      row.classList.toggle("sigaa-ux-msg-unread", isUnread);
      row.classList.toggle("sigaa-ux-msg-read", !isUnread);

      const subjectLink = row.querySelector('a[id$=":msgResumido"], a[id$=":tituloResumido"]');
      const subjectText = subjectLink ? (subjectLink.textContent || "").replace(/\s+/g, " ").trim() : "";

      cells.forEach((cell, idx) => {
        if (columnLabels[idx] && !cell.getAttribute("data-label")) {
          cell.setAttribute("data-label", columnLabels[idx]);
        }
      });

      const checkbox = row.querySelector('input[type="checkbox"]');
      if (checkbox && subjectText) {
        checkbox.classList.add("sigaa-ux-msg-checkbox");
        checkbox.setAttribute("aria-label", `Selecionar mensagem: ${subjectText}`);
      }

      const statusLink = row.querySelector('a[id$=":verMsg"]');
      if (statusLink) {
        statusLink.classList.add("sigaa-ux-msg-status-link");
        const statusImg = statusLink.querySelector("img");
        if (statusImg) {
          const unread = /email2/i.test(statusImg.getAttribute("src") || "") || isUnread;
          const statusTitle = statusImg.getAttribute("title") || (unread ? "Mensagem não lida" : "Mensagem lida");
          statusLink.setAttribute("aria-label", statusTitle);
          statusLink.setAttribute("title", statusTitle);
          statusImg.replaceWith(
            makeIcon(
              unread ? "mail" : "mailOpen",
              `sigaa-ux-msg-status-icon ${unread ? "sigaa-ux-msg-unread-icon" : "sigaa-ux-msg-read-icon"}`
            )
          );
          // Remove &nbsp; residual após o ícone
          Array.from(statusLink.childNodes).forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) {
              node.remove();
            }
          });
        }
      }

      const attachLink = row.querySelector('a[id$=":msgLerMsg"]');
      if (attachLink) {
        const attachImg = attachLink.querySelector("img");
        if (attachImg) {
          attachLink.classList.add("sigaa-ux-attachment-link");
          attachLink.setAttribute("aria-label", attachImg.getAttribute("title") || "Mensagem com arquivo anexado");
          attachLink.setAttribute("title", attachImg.getAttribute("title") || "Mensagem com arquivo anexado");
          attachImg.replaceWith(makeIcon("paperclip", "sigaa-ux-attachment-icon"));
        } else if (!attachLink.querySelector(".sigaa-ux-attachment-icon")) {
          const attachCell = attachLink.closest("td");
          if (attachCell) attachCell.classList.add("sigaa-ux-no-attachment");
        }
      }
    });
  }

  function enhancePagination() {
    const pagination = safeQuery('[id="form:panelPaginacao"]');
    if (!pagination) return;

    const container = pagination.closest("div") || pagination.parentElement;
    if (container) container.classList.add("sigaa-ux-pagination-wrap");
    pagination.classList.add("sigaa-ux-pagination");
    pagination.querySelectorAll("br").forEach((br) => br.remove());

    const pageSelect = pagination.querySelector('select[id="form:SelectOneMenuPaginacao"]');
    if (pageSelect) {
      pageSelect.classList.add("sigaa-ux-page-select");
      if (!pageSelect.getAttribute("aria-label")) {
        pageSelect.setAttribute("aria-label", "Selecionar página");
      }
    }

    const navSpecs = [
      { selector: 'input[type="image"][id="form:previous"], input[type="image"][src*="pagina_tras"]', icon: "chevronLeft", label: "Página anterior" },
      { selector: 'input[type="image"][id="form:next"], input[type="image"][src*="pagina_frente"]', icon: "chevronRight", label: "Próxima página" }
    ];

    navSpecs.forEach(({ selector, icon, label }) => {
      const input = pagination.querySelector(selector);
      if (!input || input.closest(".sigaa-ux-page-btn")) return;
      input.setAttribute("aria-label", label);
      input.setAttribute("title", label);
      const wrapper = document.createElement("span");
      wrapper.className = "sigaa-ux-page-btn";
      input.parentNode.insertBefore(wrapper, input);
      wrapper.appendChild(makeIcon(icon, "sigaa-ux-page-icon"));
      wrapper.appendChild(input);
    });

    const countEl = pagination.querySelector("em");
    if (countEl) countEl.classList.add("sigaa-ux-record-count");
  }

  const messageActionSpecs = [
    { selector: 'li.responder a, a[id="form:resp"]', icon: "undo", label: "Responder", variant: "primary" },
    { selector: 'li.encaminhar a, a[id="form:encaminhar"]', icon: "send", label: "Encaminhar", variant: "secondary" },
    { selector: 'li.imprimir a, a[id="form:imprmir"]', icon: "printer", label: "Imprimir", variant: "secondary" },
    { selector: 'li.remover a, a[id="form:remover"]', icon: "trash", label: "Remover", variant: "danger" }
  ];

  function enhanceMessageView() {
    const corpo = safeQuery("form.sigaa-ux-cxpostal-form .corpo");
    const table = corpo ? corpo.querySelector("table.lerMsg") : null;
    if (!table) return;

    corpo.classList.add("sigaa-ux-message-view");

    // Limpa &nbsp; inicial nos valores de metadados do cabeçalho da mensagem
    table.querySelectorAll("thead > tr").forEach((tr) => {
      const cells = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (cells.length === 2) {
        tr.classList.add("sigaa-ux-msg-meta-row");
        cells[0].classList.add("sigaa-ux-msg-meta-label");
        cells[1].classList.add("sigaa-ux-msg-meta-value");
        const firstChild = cells[1].firstChild;
        if (firstChild && firstChild.nodeType === Node.TEXT_NODE) {
          firstChild.textContent = firstChild.textContent.replace(/^\s*\u00a0+/, "");
        }
      }
    });

    // Ações da mensagem (Responder, Encaminhar, Imprimir, Remover)
    const actionsList = table.querySelector("table.opcoesMensagem ul");
    if (actionsList) {
      actionsList.classList.add("sigaa-ux-msg-actions");
      actionsList.setAttribute("role", "toolbar");
      actionsList.setAttribute("aria-label", "Ações da mensagem");

      messageActionSpecs.forEach(({ selector, icon, label, variant }) => {
        const link = actionsList.querySelector(selector);
        if (!link) return;
        link.classList.add("sigaa-ux-msg-action-btn", `sigaa-ux-msg-action-btn--${variant}`);
        link.setAttribute("aria-label", label);
        link.setAttribute("title", label);
        const legacyImg = link.querySelector("img");
        if (legacyImg) {
          legacyImg.replaceWith(makeIcon(icon, "sigaa-ux-msg-action-icon"));
        } else if (!link.querySelector(".sigaa-ux-msg-action-icon")) {
          link.prepend(makeIcon(icon, "sigaa-ux-msg-action-icon"));
        }
      });
    }

    // Aviso de mensagem gerada automaticamente
    table.querySelectorAll("tbody > tr").forEach((tr) => {
      if (tr.querySelector("#mensagem")) {
        tr.classList.add("sigaa-ux-msg-body-row");
        tr.querySelectorAll("td > br").forEach((br) => br.remove());
        return;
      }
      const text = (tr.textContent || "").replace(/\s+/g, " ").trim();
      if (/gerada automaticamente/i.test(text)) {
        tr.classList.add("sigaa-ux-msg-auto-row");
        const td = tr.querySelector("td");
        if (td && !td.querySelector(".sigaa-ux-auto-banner")) {
          const banner = document.createElement("div");
          banner.className = "sigaa-ux-auto-banner";
          banner.setAttribute("role", "note");
          banner.appendChild(makeIcon("info", "sigaa-ux-auto-icon"));
          while (td.firstChild) banner.appendChild(td.firstChild);
          td.appendChild(banner);
        }
      }
    });

    // Link "<< Voltar" dentro do formulário
    if (form) {
      form.querySelectorAll('center > a[title="Voltar"]').forEach((backLink) => {
        const center = backLink.parentElement;
        if (center) {
          center.classList.add("sigaa-ux-form-back-bar");
          // Remove <br> imediatamente após o <center>
          let next = center.nextSibling;
          while (next && ((next.nodeType === Node.TEXT_NODE && !next.textContent.trim()) || next.tagName === "BR")) {
            const toRemove = next;
            next = next.nextSibling;
            if (toRemove.tagName === "BR") toRemove.remove();
          }
        }
        backLink.classList.add("sigaa-ux-back-link");
        if (!backLink.querySelector(".sigaa-ux-back-icon")) {
          backLink.textContent = "Voltar à Caixa Postal";
          backLink.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
        }
      });
    }
  }

  function enhanceAll() {
    enhanceNotice();
    enhanceToolbar();
    enhanceMessagesTable();
    enhancePagination();
    enhanceMessageView();
  }

  enhanceAll();

  if (form) {
    const observer = new MutationObserver(debounce(enhanceAll, 60));
    observer.observe(form, { childList: true, subtree: true });
  }

  // ── 4. Link de retorno ao sistema e rodapé ─────────────────────────────────
  document.querySelectorAll('a[href*="entrarSistema.jsf"]').forEach((link) => {
    if (link.closest("#cabecalho")) return;
    const bar = link.parentElement;
    if (bar) bar.classList.add("sigaa-ux-back-bar");
    link.classList.add("sigaa-ux-back-link");
    if (!link.querySelector(".sigaa-ux-back-icon")) {
      link.prepend(makeIcon("arrowLeft", "sigaa-ux-back-icon"));
    }
  });

  addClass(safeQuery("#rodape"), "sigaa-ux-cxpostal-footer");
})();
