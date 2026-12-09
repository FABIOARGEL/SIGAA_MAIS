/* SIGAA MAIS — Caixa Postal (/cxpostal/caixa_postal.jsf)
   Enriquece cabeçalho, barra do usuário, barra de pastas/ações, tabela de mensagens,
   paginação e links de retorno mantendo compatibilidade total com JSF/RichFaces/A4J. */

(() => {
  "use strict";

  const form = document.querySelector(
    'form[action*="/cxpostal/caixa_postal.jsf"], form[action*="/cxpostal/ver_mensagem.jsf"], form[action*="/cxpostal/envia_mensagem.jsf"]'
  );
  const isCaixaPostalPage =
    window.location.pathname.includes("/cxpostal/caixa_postal.jsf") ||
    window.location.pathname.includes("/cxpostal/ver_mensagem.jsf") ||
    window.location.pathname.includes("/cxpostal/envia_mensagem.jsf") ||
    Boolean(form);

  if (!isCaixaPostalPage) return;
  if (!document.body || document.body.classList.contains("sigaa-ux-cxpostal-active")) {
    return;
  }

  document.body.classList.add("sigaa-ux-active", "sigaa-ux-cxpostal-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass, debounce, attachNativeDatePicker } = SigaaUX.DOM;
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

  // ── 1 e 2. Cabeçalho institucional e Painel do usuário (unificado SIGAA/SIPAC)
  {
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

      let tools = systemHeader.querySelector(".sigaa-ux-header-tools");
      if (!tools) {
        tools = document.createElement("div");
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

      if (!tools.querySelector(".sigaa-ux-accessibility-tools")) {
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
        tools.prepend(a11yWrap);
      }

      const isSipacContext = /sipac/i.test(
        `${document.title || ""} ${document.querySelector("#info-sistema h1")?.textContent || ""} ${document.referrer || ""}`
      );
      const headerBackLink = document.querySelector('#menu-usuario a[href*="entrarSistema"]');
      if (headerBackLink && !tools.querySelector(".sigaa-ux-header-back-link")) {
        let label = (headerBackLink.textContent || "Voltar ao SIGAA").replace(/\s+/g, " ").trim();
        if (isSipacContext) {
          label = "Voltar ao SIPAC";
          headerBackLink.textContent = label;
          headerBackLink.href = "https://sipac.ufopa.edu.br/sipac/portal_aluno/index.jsf";
        } else if (/voltar ao sigaa/i.test(label)) {
          headerBackLink.href = "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf";
        }
        headerBackLink.classList.add("sigaa-ux-header-back-link");
        headerBackLink.setAttribute("aria-label", label);
        if (!headerBackLink.querySelector(".sigaa-ux-user-action-icon")) {
          headerBackLink.prepend(makeIcon("arrowLeft", "sigaa-ux-user-action-icon"));
        }
        tools.prepend(headerBackLink);
      }

      if (
        window.SigaaUX &&
        window.SigaaUX.Preferences &&
        typeof window.SigaaUX.Preferences.init === "function"
      ) {
        window.SigaaUX.Preferences.init();
      }
    }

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
          if (/voltar ao sigaa/i.test(label)) {
            link.href = "https://sigaa.ufopa.edu.br/sigaa/portais/discente/discente.jsf";
          }
          if (!link.querySelector(".sigaa-ux-user-action-icon")) {
            link.prepend(makeIcon("arrowLeft", "sigaa-ux-user-action-icon"));
          }
          link.setAttribute("aria-label", label);
        });
      }
    }
  }

  // ── 3. Funções de enriquecimento (idempotentes para suportar A4J AJAX) ─────
  const toolbarSpecs = [
    { selector: 'a[id="form:cxEntrada"], a[id="form:entrada"], li.inbox a', icon: "inbox", label: "Caixa de Entrada", variant: "folder" },
    { selector: 'a[id="form:cxSaida"], a[id="form:saida"], li.sent a', icon: "send", label: "Caixa de Saída", variant: "folder" },
    { selector: 'a[id="form:cmdLixeira"], a[id="form:lixeira"], li.trash a', icon: "trash", label: "Lixeira", variant: "folder" },
    { selector: 'a[id="form:cmdMsg"], li.enviar a', icon: "mail", label: "Enviar Mensagem", variant: "primary" },
    { selector: 'a[id="form:cmdRemove"], li.remover a', icon: "close", label: "Remover", variant: "danger" },
    { selector: 'a[id="form:cmdClear"], li.removerLixeira a', icon: "trash", label: "Limpar Lixeira", variant: "danger" },
    { selector: 'a[id="form:cmdBusca"], li.buscarMsg a', icon: "find", label: "Buscar", variant: "secondary" },
    { selector: 'a[id="form:anterior"], li.anterior a', icon: "chevronLeft", label: "Anterior", variant: "secondary" },
    { selector: 'a[id="form:proxima"], li.proxima a', icon: "chevronRight", label: "Próxima", variant: "secondary" }
  ];

  function enhanceNotice() {
    if (!form) return;
    form.classList.add("sigaa-ux-cxpostal-form");
    const pageTitle = form.querySelector("h2.title") || safeQuery("#container > h2.title, h2.title");
    if (pageTitle) {
      pageTitle.classList.add("sigaa-ux-page-title");
      const titleIcon = pageTitle.querySelector(".sigaa-ux-title-icon");
      if (titleIcon) titleIcon.remove();
    }
    form.querySelectorAll(":scope > table").forEach((table) => {
      if (table.closest("#mailbox") || table.classList.contains("sigaa-ux-cxpostal-notice")) return;
      const text = (table.textContent || "").replace(/\s+/g, " ").trim();
      if (/mensagens em|antes de entrar/i.test(text)) {
        table.classList.add("sigaa-ux-cxpostal-notice");
        table.setAttribute("role", "note");
        const cell = table.querySelector("td");
        if (cell && !cell.querySelector(".sigaa-ux-notice-icon")) {
          const textWrap = document.createElement("span");
          textWrap.className = "sigaa-ux-notice-text";
          while (cell.firstChild) textWrap.appendChild(cell.firstChild);
          cell.append(makeIcon("info", "sigaa-ux-notice-icon"), textWrap);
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
      if (form && !markSelect.dataset.sigaaUxMirrorBound) {
        markSelect.dataset.sigaaUxMirrorBound = "1";
        let mirror = form.querySelector('input[type="hidden"][data-sigaa-ux-mark-mirror="1"]');
        if (!mirror) {
          mirror = document.createElement("input");
          mirror.type = "hidden";
          mirror.name = markSelect.name || "form:selectOpMarcarMsg";
          mirror.dataset.sigaaUxMarkMirror = "1";
          form.appendChild(mirror);
        }
        mirror.value = markSelect.value;
        markSelect.addEventListener(
          "change",
          () => {
            mirror.value = markSelect.value;
          },
          true
        );
      }
    }

    const cabecalho = safeQuery("#cabecalho");
    if (cabecalho && pastas.parentElement !== cabecalho) {
      cabecalho.querySelectorAll("#pastas").forEach((old) => {
        if (old !== pastas) old.remove();
      });
      cabecalho.appendChild(pastas);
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

    const headerTexts = Array.from(table.querySelectorAll("thead th")).map((th, idx) =>
      idx === 0 ? "Selecionar" : (th.textContent || "").replace(/\s+/g, " ").trim()
    );
    const columnLabels = headerTexts.length >= 5 ? headerTexts : ["Selecionar", "Assunto", "Remetente", "Anexo", "Data"];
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
        return;
      }

      const attachLinks = Array.from(tr.querySelectorAll("a")).filter(
        (a) =>
          /anexado/i.test(a.getAttribute("title") || "") ||
          Boolean(a.querySelector('img[src*="anexo"]'))
      );
      if (attachLinks.length > 0) {
        tr.classList.add("sigaa-ux-msg-attachment-row");
        attachLinks.forEach((link) => {
          link.classList.add("sigaa-ux-msg-attachment-link");
          const legacyImg = link.querySelector('img[src*="anexo"]');
          if (legacyImg) {
            legacyImg.replaceWith(makeIcon("paperclip", "sigaa-ux-attachment-icon"));
          } else if (!link.querySelector(".sigaa-ux-attachment-icon")) {
            link.prepend(makeIcon("paperclip", "sigaa-ux-attachment-icon"));
          }
          const labelText = (link.textContent || "").replace(/\s+/g, " ").trim();
          if (!labelText) {
            const titleText = link.getAttribute("title") || "Visualizar arquivo anexado";
            link.setAttribute("aria-label", titleText);
            const span = document.createElement("span");
            span.textContent = titleText;
            link.appendChild(span);
          }
        });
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

  function enhanceSearchForm() {
    const mailbox = safeQuery("#mailbox");
    const searchTable = mailbox ? mailbox.querySelector("table.subFormulario") : null;
    if (!searchTable) return;

    searchTable.classList.add("sigaa-ux-search-form");
    const wrapDiv = searchTable.parentElement;
    if (wrapDiv) {
      wrapDiv.classList.add("sigaa-ux-search-wrap");
      wrapDiv.querySelectorAll(":scope > br").forEach((br) => br.remove());
    }

    // Campos de data com calendário nativo
    const calCell = searchTable.querySelector("td.calendario");
    if (calCell) {
      ["dataInicio", "dataFinal"].forEach((suffix) => {
        const input = calCell.querySelector(`input[id$="${suffix}"]`);
        if (!input || input.closest(".sigaa-ux-date-group")) return;
        const nextImg = (() => {
          let el = input.nextElementSibling;
          while (el && el.tagName !== "INPUT") {
            if (el.tagName === "IMG" && /calendar/i.test(el.getAttribute("src") || "")) return el;
            el = el.nextElementSibling;
          }
          return null;
        })();
        const group = document.createElement("span");
        group.className = "sigaa-ux-date-group";
        input.parentNode.insertBefore(group, input);
        group.appendChild(input);
        if (nextImg) group.appendChild(nextImg);
        if (!group.querySelector(".sigaa-ux-cal-icon")) {
          group.appendChild(makeIcon("calendar", "sigaa-ux-cal-icon"));
        }
        if (typeof attachNativeDatePicker === "function") {
          attachNativeDatePicker(group, input, nextImg);
        }
      });
    }

    // Ícone de campo obrigatório (remove estrela azul legada)
    searchTable.querySelectorAll("th.obrigatorio").forEach((th) => {
      if (!th.querySelector(".sigaa-ux-required-mark")) {
        const mark = document.createElement("span");
        mark.className = "sigaa-ux-required-mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "*";
        th.appendChild(mark);
      }
    });

    // Ícones de ajuda (.popUp)
    searchTable.querySelectorAll('img[src*="ajuda.gif"]').forEach((img) => {
      if (img.dataset.sigaaUxHelpDone === "1") return;
      img.dataset.sigaaUxHelpDone = "1";
      const cell = img.closest("td");
      const popup = cell ? cell.querySelector(".popUp") : null;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "sigaa-ux-help-btn";
      btn.setAttribute("aria-label", "Ajuda sobre este campo");
      btn.setAttribute("aria-expanded", "false");
      btn.appendChild(makeIcon("helpCircle", "sigaa-ux-help-icon"));
      if (popup) {
        popup.classList.add("sigaa-ux-help-popup");
        const setOpen = (open) => {
          popup.classList.toggle("is-open", open);
          popup.style.visibility = open ? "visible" : "hidden";
          btn.setAttribute("aria-expanded", open ? "true" : "false");
        };
        btn.addEventListener("click", (e) => {
          e.preventDefault();
          setOpen(!popup.classList.contains("is-open"));
        });
        btn.addEventListener("mouseenter", () => setOpen(true));
        btn.addEventListener("mouseleave", () => setOpen(false));
        btn.addEventListener("focus", () => setOpen(true));
        btn.addEventListener("blur", () => setOpen(false));
      }
      img.replaceWith(btn);
    });

    // Checkboxes e inputs
    searchTable.querySelectorAll('input[type="text"]').forEach((input) => {
      input.classList.add("sigaa-ux-search-input");
    });
    searchTable.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.classList.add("sigaa-ux-search-checkbox");
    });

    // Botões de ação
    const submitBtn = searchTable.querySelector('input[id="form:buscar"]');
    if (submitBtn) submitBtn.classList.add("sigaa-ux-search-btn", "sigaa-ux-search-btn--primary");
    const cancelBtn = searchTable.querySelector('input[id="form:cancelarBusca"]');
    if (cancelBtn) cancelBtn.classList.add("sigaa-ux-search-btn", "sigaa-ux-search-btn--secondary");

    // Legenda "Campos de preenchimento obrigatório."
    if (form) {
      form.querySelectorAll("div.obrigatorio").forEach((legend) => {
        if (legend.classList.contains("sigaa-ux-required-legend")) return;
        legend.classList.add("sigaa-ux-required-legend");
        if (!legend.querySelector(".sigaa-ux-required-mark")) {
          const mark = document.createElement("span");
          mark.className = "sigaa-ux-required-mark";
          mark.setAttribute("aria-hidden", "true");
          mark.textContent = "*";
          legend.prepend(mark);
        }
      });
    }
  }

  function enhanceComposeForm() {
    const instructions = safeQuery(".descricaoOperacao");
    if (instructions) {
      instructions.classList.add("sigaa-ux-compose-instructions");
      instructions.querySelectorAll('img[src*="adiciona"]').forEach((img) => {
        img.replaceWith(makeIcon("plus", "sigaa-ux-inline-add-icon"));
      });
    }

    if (!form) return;
    const isCompose =
      (form.getAttribute("action") || "").includes("envia_mensagem") ||
      Boolean(form.querySelector('input[id="form:usuarioAuto"]'));
    if (!isCompose) return;

    form.classList.add("sigaa-ux-compose-form");
    const pageTitle = safeQuery("h2.title.sigaa-ux-page-title");
    if (pageTitle) {
      const titleIcon = pageTitle.querySelector(".sigaa-ux-title-icon");
      if (titleIcon) titleIcon.remove();
    }

    form.querySelectorAll("table.formulario").forEach((table) => {
      table.classList.add("sigaa-ux-compose-table");
    });

    form.querySelectorAll("td.obrigatorio").forEach((td) => {
      Array.from(td.childNodes).forEach((node) => {
        if (node.nodeType === Node.TEXT_NODE) {
          node.textContent = node.textContent.replace(/[\s\u00a0]+$/, "");
        }
      });
      if (!td.querySelector(".sigaa-ux-required-mark")) {
        const mark = document.createElement("span");
        mark.className = "sigaa-ux-required-mark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "*";
        td.appendChild(mark);
      }
    });

    ["form:usuarioAuto", "form:assunto", "form:nome"].forEach((id) => {
      const input = form.querySelector(`input[id="${id}"]`);
      if (input) input.classList.add("sigaa-ux-compose-input");
    });

    const addBtn = form.querySelector('a[id="form:addDestinatario"]');
    if (addBtn) {
      addBtn.classList.add("sigaa-ux-add-recipient-btn");
      const label = addBtn.getAttribute("title") || "Adicionar Destinatário";
      addBtn.setAttribute("aria-label", label);
      const legacyImg = addBtn.querySelector("img");
      if (legacyImg) {
        legacyImg.replaceWith(makeIcon("plus", "sigaa-ux-add-recipient-icon"));
      } else if (!addBtn.querySelector(".sigaa-ux-add-recipient-icon")) {
        addBtn.prepend(makeIcon("plus", "sigaa-ux-add-recipient-icon"));
      }
      const cell = addBtn.closest("td");
      if (cell) {
        Array.from(cell.childNodes).forEach((node) => {
          if (node.nodeType === Node.TEXT_NODE && !node.textContent.trim()) {
            node.remove();
          }
        });
      }
    }

    const attachBox = form.querySelector("table.subFormulario");
    if (attachBox) {
      attachBox.classList.add("sigaa-ux-attach-box");
      attachBox.querySelectorAll('input[type="file"]').forEach((fileInput) => {
        fileInput.classList.add("sigaa-ux-file-input");
      });
    }

    const recipientsWrap = form.querySelector('span[id="form:tabDestinatarios"]');
    if (recipientsWrap) {
      recipientsWrap.querySelectorAll('a[id="form:tabDestRem"], a[title*="Remover"]').forEach((link) => {
        link.classList.add("sigaa-ux-inline-remove-btn");
        link.setAttribute("aria-label", link.getAttribute("title") || "Remover Destinatário");
        const img = link.querySelector("img");
        if (img) {
          img.replaceWith(makeIcon("close", "sigaa-ux-remove-icon"));
        } else if (!link.querySelector(".sigaa-ux-remove-icon")) {
          link.prepend(makeIcon("close", "sigaa-ux-remove-icon"));
        }
      });
    }

    const attachList = form.querySelector('table[id="form:listaAnexos"]');
    if (attachList) {
      attachList.classList.add("sigaa-ux-attach-list");
      attachList.querySelectorAll('a[title*="Remover"]').forEach((link) => {
        link.classList.add("sigaa-ux-inline-remove-btn");
        link.setAttribute("aria-label", link.getAttribute("title") || "Remover Anexo");
        const img = link.querySelector("img");
        if (img) {
          img.replaceWith(makeIcon("trash", "sigaa-ux-remove-icon"));
        } else if (!link.querySelector(".sigaa-ux-remove-icon")) {
          link.prepend(makeIcon("trash", "sigaa-ux-remove-icon"));
        }
      });
    }

    form.querySelectorAll("table.sigaa-ux-compose-table > tbody > tr").forEach((tr) => {
      if (tr.closest("table.subFormulario") || tr.closest("table.mceLayout")) return;
      const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
      if (tds.length === 1 && tds[0].hasAttribute("colspan") && !tds[0].children.length && !tds[0].textContent.trim()) {
        tr.classList.add("sigaa-ux-compose-spacer-row");
      }
    });

    form.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.classList.add("sigaa-ux-compose-checkbox");
      const row = cb.closest("tr");
      if (row) row.classList.add("sigaa-ux-compose-option-row");
    });

    const addButtonProxy = (input, iconName, labelText, variant) => {
      if (!input || input.dataset.sigaaUxProxied === "1") return;
      input.dataset.sigaaUxProxied = "1";
      input.classList.add("sigaa-ux-sr-submit");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sigaa-ux-compose-btn sigaa-ux-compose-btn--${variant}`;
      btn.append(makeIcon(iconName, "sigaa-ux-compose-btn-icon"), document.createTextNode(labelText));
      btn.addEventListener("click", () => input.click());
      input.parentNode.insertBefore(btn, input);
    };

    if (attachBox) {
      attachBox.querySelectorAll('input[type="submit"]').forEach((btn) => {
        addButtonProxy(btn, "paperclip", (btn.value || "Anexar Arquivo").trim(), "secondary");
      });
    }

    const sendBtn = form.querySelector('input[id="form:btnBotaoCancelar"]');
    addButtonProxy(sendBtn, "send", (sendBtn && sendBtn.value ? sendBtn.value : "Enviar").trim(), "primary");

    const cancelBtn = form.querySelector('input[id="form:btnBotaoVoltar"]');
    addButtonProxy(cancelBtn, "close", (cancelBtn && cancelBtn.value ? cancelBtn.value : "Cancelar").trim(), "secondary");

    const syncEditorIframeTheme = () => {
      const theme = document.documentElement.getAttribute("data-sigaa-ux-theme") || "light";
      const bg = theme === "high-contrast" ? "#000000" : theme === "dark" ? "#2b2d31" : "#ffffff";
      const ink = theme === "high-contrast" ? "#ffffff" : theme === "dark" ? "#f2f3f5" : "#1c1c1c";
      form.querySelectorAll(".mceIframeContainer iframe").forEach((iframe) => {
        try {
          const doc = iframe.contentDocument;
          if (!doc || !doc.body) return;
          doc.documentElement.style.backgroundColor = bg;
          doc.body.style.backgroundColor = bg;
          doc.body.style.color = ink;
          doc.body.style.fontFamily = "system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif";
          doc.body.style.fontSize = "14px";
          doc.body.style.lineHeight = "1.6";
        } catch (_) {}
      });
    };

    const decorateEditor = () => {
      if (!form.querySelector(".mceLayout")) return;
      if (window.SigaaUX && window.SigaaUX.AvaForms && typeof window.SigaaUX.AvaForms.decorateTinyMce === "function") {
        window.SigaaUX.AvaForms.decorateTinyMce(form);
      }
      syncEditorIframeTheme();
      form.querySelectorAll(".mceIframeContainer iframe").forEach((iframe) => {
        if (iframe.dataset.sigaaUxThemeBound === "1") return;
        iframe.dataset.sigaaUxThemeBound = "1";
        iframe.addEventListener("load", syncEditorIframeTheme);
      });
    };

    decorateEditor();
    if (!form.dataset.sigaaUxEditorThemeObserved) {
      form.dataset.sigaaUxEditorThemeObserved = "1";
      new MutationObserver(syncEditorIframeTheme).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-sigaa-ux-theme"]
      });
      window.setTimeout(decorateEditor, 250);
      window.setTimeout(decorateEditor, 900);
    }
  }

  function enhanceAll() {
    enhanceNotice();
    enhanceToolbar();
    enhanceSearchForm();
    enhanceMessagesTable();
    enhancePagination();
    enhanceMessageView();
    enhanceComposeForm();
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
