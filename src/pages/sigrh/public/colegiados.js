/* SIGAA MAIS — Portal Público do SIGRH · Colegiados e Governança (/sigrh/public/colegiados/*, /sigrh/public/governanca/*)
   Preserva 100% dos forms e ViewState. */

(() => {
  "use strict";

  if (window.self !== window.top) return;
  if (!document.body) return;
  if (window.location.hostname !== "sigrh.ufopa.edu.br") return;

  const corpo = document.getElementById("corpo");
  if (!corpo) return;

  const forms = Array.from(
    corpo.querySelectorAll('form[action*="/colegiados/"], form[action*="/governanca/"]')
  );
  if (!forms.length) return;

  const isGovernanca =
    window.location.pathname.includes("/governanca/") ||
    forms.some((f) => (f.getAttribute("action") || "").includes("/governanca/"));

  const body = document.body;
  if (body.dataset.sigaaUxSigrhColegiadosInit === "1") return;
  body.dataset.sigaaUxSigrhColegiadosInit = "1";

  document.documentElement.classList.add("sigaa-ux-document");
  body.classList.add("sigaa-ux-active", "sigaa-ux-sigrh-colegiados-active");

  const UX = window.SigaaUX || {};
  const Icons = UX.Icons;
  const DOM = UX.DOM;

  if (DOM && typeof DOM.hideLegacyModeSwitcher === "function") {
    DOM.hideLegacyModeSwitcher();
  }

  function makeIcon(name, className) {
    if (Icons && typeof Icons.makeIcon === "function") {
      return Icons.makeIcon(name, className);
    }
    return document.createTextNode("");
  }

  // Remove <br> espacadores diretos em #corpo e nos forms
  Array.from(corpo.children).forEach((child) => {
    if (child.tagName === "BR") child.classList.add("sigaa-ux-sigrh-colegiados-br-hidden");
  });

  // Hub de Colegiados Superiores (/sigrh/public/colegiados/resolucoes.jsf)
  const hubHeadings = Array.from(corpo.querySelectorAll("h3.titulo1"));
  const isHubPage =
    hubHeadings.length > 0 &&
    forms.some((f) => (f.getAttribute("action") || "").includes("resolucoes.jsf"));

  if (isHubPage) {
    body.classList.add("sigaa-ux-sigrh-colegiados-hub-active");

    const legacyWrapper = hubHeadings[0].parentElement;
    if (legacyWrapper && legacyWrapper !== corpo) {
      legacyWrapper.removeAttribute("style");
      legacyWrapper.classList.add("sigaa-ux-sigrh-colegiados-hub");

      // Adiciona breadcrumb limpo antes do grid de cards
      if (!corpo.querySelector(":scope > h2, :scope > form > h2")) {
        const heading = document.createElement("h2");
        heading.className = "sigaa-ux-sigrh-colegiados-title";
        const homeLink = document.createElement("a");
        homeLink.href = "/sigrh/public/home.jsf";
        homeLink.textContent = "Portal Público";
        heading.append(homeLink, document.createTextNode(" > Colegiados Superiores"));
        legacyWrapper.parentNode.insertBefore(heading, legacyWrapper);
      }

      const sectionIcons = {
        oficiais: "bookOpen",
        resolu: "fileText",
        pauta: "calendar",
        composi: "users",
      };

      function getSectionIcon(title) {
        const lower = title.toLowerCase();
        for (const [key, icon] of Object.entries(sectionIcons)) {
          if (lower.includes(key)) return icon;
        }
        return "fileText";
      }

      // Remove <br> diretos dentro do wrapper
      Array.from(legacyWrapper.children).forEach((child) => {
        if (child.tagName === "BR") child.remove();
      });

      const grid = document.createElement("div");
      grid.className = "sigaa-ux-sigrh-colegiados-hub-grid";

      hubHeadings.forEach((h3) => {
        const card = document.createElement("section");
        card.className = "sigaa-ux-sigrh-colegiados-hub-card";

        const head = document.createElement("div");
        head.className = "sigaa-ux-sigrh-colegiados-hub-card-head";
        const titleText = (h3.textContent || "").replace(/\s+/g, " ").trim();
        const iconKey = getSectionIcon(titleText);
        head.append(makeIcon(iconKey, "sigaa-ux-sigrh-colegiados-hub-head-icon"));

        h3.classList.add("sigaa-ux-sigrh-colegiados-hub-heading");
        head.append(h3);
        card.append(head);

        const bodyWrap = document.createElement("div");
        bodyWrap.className = "sigaa-ux-sigrh-colegiados-hub-card-body";

        // Coleta nos seguintes ate o proximo h3.titulo1
        let next = card.parentNode ? null : h3;
        const siblings = [];
        let cursor = legacyWrapper.firstElementChild;
        while (cursor) {
          if (cursor === h3) {
            cursor = cursor.nextElementSibling;
            while (cursor && !cursor.classList.contains("titulo1")) {
              siblings.push(cursor);
              cursor = cursor.nextElementSibling;
            }
            break;
          }
          cursor = cursor.nextElementSibling;
        }
        void next;

        siblings.forEach((node) => {
          if (node.tagName === "BR") {
            node.remove();
            return;
          }

          // Doc. Oficiais (<p> com seta.gif + links externos + <i> obs)
          if (node.tagName === "P") {
            const list = document.createElement("ul");
            list.className = "sigaa-ux-sigrh-colegiados-hub-list";

            node.querySelectorAll("a").forEach((a) => {
              const li = document.createElement("li");
              li.className = "sigaa-ux-sigrh-colegiados-hub-item";
              a.classList.add("sigaa-ux-sigrh-colegiados-hub-link");
              a.removeAttribute("class");
              a.className = "sigaa-ux-sigrh-colegiados-hub-link";
              const label = (a.textContent || "").replace(/\s+/g, " ").trim();
              a.textContent = "";
              a.append(
                makeIcon("filePdf", "sigaa-ux-sigrh-colegiados-hub-item-icon"),
                Object.assign(document.createElement("span"), {
                  className: "sigaa-ux-sigrh-colegiados-hub-item-label",
                  textContent: label,
                }),
                makeIcon("externalLink", "sigaa-ux-sigrh-colegiados-hub-item-arrow")
              );
              li.append(a);
              list.append(li);
            });

            bodyWrap.append(list);

            const note = node.querySelector("i");
            if (note) {
              const noteEl = document.createElement("p");
              noteEl.className = "sigaa-ux-sigrh-colegiados-hub-note";
              noteEl.append(
                makeIcon("info", "sigaa-ux-sigrh-colegiados-hub-note-icon"),
                document.createTextNode((note.textContent || "").replace(/\s+/g, " ").trim())
              );
              bodyWrap.append(noteEl);
            }

            node.remove();
            return;
          }

          // Forms (Resolucoes, Pautas e Atas, Composicao)
          if (node.tagName === "FORM") {
            const ul = node.querySelector("ul");
            if (ul) {
              ul.classList.add("sigaa-ux-sigrh-colegiados-hub-list");
              Array.from(ul.querySelectorAll("li")).forEach((li) => {
                li.removeAttribute("style");
                li.classList.add("sigaa-ux-sigrh-colegiados-hub-item");
                const link = li.querySelector("a");
                if (!link) return;

                link.removeAttribute("style");
                link.classList.add("sigaa-ux-sigrh-colegiados-hub-link");

                const rawText = (link.textContent || "").replace(/\s+/g, " ").trim();
                const isSearch = /realizar busca/i.test(rawText);

                // Extrai contagem de membros (ex: "(20 Membros Ativos)")
                let badgeText = "";
                Array.from(li.childNodes).forEach((child) => {
                  if (child.nodeType === Node.TEXT_NODE) {
                    const m = child.textContent.match(/\(([^)]+)\)/);
                    if (m) badgeText = m[1].trim();
                    child.textContent = "";
                  }
                });

                link.textContent = "";
                const labelSpan = document.createElement("span");
                labelSpan.className = "sigaa-ux-sigrh-colegiados-hub-item-label";
                labelSpan.textContent = rawText;

                if (isSearch) {
                  li.classList.add("is-search");
                  link.append(
                    makeIcon("search", "sigaa-ux-sigrh-colegiados-hub-item-icon"),
                    labelSpan,
                    makeIcon("chevronRight", "sigaa-ux-sigrh-colegiados-hub-item-arrow")
                  );
                } else {
                  link.append(labelSpan);
                  if (badgeText) {
                    const badge = document.createElement("span");
                    badge.className = "sigaa-ux-sigrh-colegiados-member-badge";
                    badge.textContent = badgeText;
                    link.append(badge);
                  }
                  link.append(
                    makeIcon("chevronRight", "sigaa-ux-sigrh-colegiados-hub-item-arrow")
                  );
                }
              });
            }
            bodyWrap.append(node);
          }
        });

        card.append(bodyWrap);
        grid.append(card);
      });

      legacyWrapper.replaceChildren(grid);
    }
    return;
  }

  forms.forEach((form) => {
    Array.from(form.children).forEach((child) => {
      if (child.tagName === "BR") child.classList.add("sigaa-ux-sigrh-colegiados-br-hidden");
    });

    form.querySelectorAll(":scope > div[style]").forEach((innerWrap) => {
      innerWrap.removeAttribute("style");
      innerWrap.classList.add("sigaa-ux-sigrh-colegiados-wrap");
      Array.from(innerWrap.children).forEach((child) => {
        if (child.tagName === "BR") child.classList.add("sigaa-ux-sigrh-colegiados-br-hidden");
      });
    });
  });

  const searchForm = forms[0];

  // Substitui banner resolucoes.gif por titulo limpo
  const gifBanner = searchForm.querySelector('img[src*="resolucoes.gif"]');
  if (gifBanner) {
    const centerParent = gifBanner.closest("center");
    if (!corpo.querySelector(":scope > h2, :scope > form > h2")) {
      const heading = document.createElement("h2");
      heading.className = "sigaa-ux-sigrh-colegiados-title";
      const homeLink = document.createElement("a");
      homeLink.href = "/sigrh/public/home.jsf";
      homeLink.textContent = "Portal Público";
      heading.append(
        homeLink,
        document.createTextNode(
          isGovernanca
            ? " > Governança > Resoluções"
            : " > Colegiados Superiores > Resoluções"
        )
      );
      if (centerParent) centerParent.replaceWith(heading);
      else gifBanner.replaceWith(heading);
    } else if (centerParent) {
      centerParent.remove();
    } else {
      gifBanner.remove();
    }
  }

  // Formulario de busca
  const formTable = searchForm.querySelector("table.formulario");
  if (formTable) {
    formTable.removeAttribute("width");
    formTable.style.removeProperty("width");

    let fieldSeq = 0;
    formTable.querySelectorAll("tr").forEach((tr) => {
      const th = tr.querySelector("th");
      const td = tr.querySelector("td");
      if (!th || !td) return;

      th.removeAttribute("width");
      th.style.removeProperty("width");

      const field = td.querySelector("input, select, textarea");
      if (field) {
        if (!field.id) {
          field.id = `sigaa-ux-colegiados-field-${++fieldSeq}`;
        }
        if (!th.querySelector("label")) {
          const labelEl = document.createElement("label");
          labelEl.htmlFor = field.id;
          labelEl.textContent = (th.textContent || "").trim();
          th.replaceChildren(labelEl);
        }

        const labelText = (th.textContent || "").toLowerCase();
        if (field.tagName === "INPUT" && field.type === "text" && !field.placeholder) {
          if (labelText.includes("ano")) {
            field.placeholder = "Ex.: 2026";
            field.inputMode = "numeric";
          } else if (labelText.includes("número") || labelText.includes("numero")) {
            field.placeholder = "Ex.: 15";
            field.inputMode = "numeric";
          } else {
            field.placeholder = "Digite palavras-chave...";
          }
        }
      }
    });

    const btnBuscar = formTable.querySelector('input[value="Buscar"]');
    if (btnBuscar) btnBuscar.classList.add("sigaa-ux-btn-primary");

    const btnCancelar = formTable.querySelector('input[value="Cancelar"]');
    if (btnCancelar) btnCancelar.classList.add("sigaa-ux-btn-secondary");
  }

  // Card de descricao do Conselho + link Visualizar Composicao
  const councilDiv = Array.from(
    corpo.querySelectorAll(".sigaa-ux-sigrh-colegiados-wrap > div[style]")
  ).find((div) => div.querySelector("h1"));
  if (councilDiv) {
    councilDiv.removeAttribute("style");
    councilDiv.classList.add("sigaa-ux-sigrh-colegiados-council-card");
    councilDiv.querySelectorAll("br").forEach((br) => br.remove());
  }

  const compLink = Array.from(corpo.querySelectorAll("a[onclick]")).find((a) =>
    /composi/i.test(a.textContent || "")
  );
  if (compLink) {
    const holder = compLink.closest("b") || compLink.parentElement;
    if (holder && holder.tagName === "B") {
      holder.classList.add("sigaa-ux-sigrh-colegiados-comp-bar");
    }
    compLink.classList.add("sigaa-ux-sigrh-colegiados-comp-link");
    const label = compLink.textContent.replace(/\s+/g, " ").trim();
    compLink.textContent = "";
    compLink.append(
      makeIcon("users", "sigaa-ux-sigrh-colegiados-comp-icon"),
      document.createTextNode(label)
    );
  }

  // Legenda .infoAltRem (download.png -> SVG)
  corpo.querySelectorAll(".infoAltRem").forEach((infoAlt) => {
    const dlImg = infoAlt.querySelector('img[src*="download"]');
    if (dlImg) {
      dlImg.replaceWith(makeIcon("download", "sigaa-ux-sigrh-colegiados-legend-icon"));
    }
    Array.from(infoAlt.childNodes).forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        node.textContent = node.textContent.replace(/^\s*:\s*/, "");
      }
    });
  });

  // Tabela de resultados (Resolucoes Encontradas)
  const listagem = corpo.querySelector("table.listagem");
  if (listagem) {
    listagem.removeAttribute("width");
    if (!listagem.closest(".sigaa-ux-table-scroll")) {
      const scrollWrap = document.createElement("div");
      scrollWrap.className = "sigaa-ux-table-scroll";
      listagem.parentNode.insertBefore(scrollWrap, listagem);
      scrollWrap.appendChild(listagem);
    }

    const headerCells = Array.from(listagem.querySelectorAll("thead th, thead td"));
    const headers = headerCells.map((cell, idx) => {
      cell.removeAttribute("width");
      const txt = (cell.textContent || "").replace(/\s+/g, " ").trim();
      return txt || (idx === headerCells.length - 1 ? "Arquivo" : "");
    });

    const rows = Array.from(listagem.querySelectorAll("tbody tr")).filter((tr) =>
      Boolean(tr.querySelector("td"))
    );

    rows.forEach((tr) => {
      const tds = Array.from(tr.children).filter((el) => el.tagName === "TD");
      tds.forEach((td, idx) => {
        if (headers[idx]) td.setAttribute("data-label", headers[idx]);

        // Limpa cor azul legada de OBSERVACAO
        td.querySelectorAll('b[style*="#0550FF"]').forEach((b) => {
          b.removeAttribute("style");
          b.classList.add("sigaa-ux-sigrh-colegiados-obs");
        });

        // Substitui download.png por botao SVG limpo
        const dlImg = td.querySelector('img[src*="download"]');
        if (dlImg) {
          const dlLink = dlImg.closest("a");
          if (dlLink) {
            dlLink.classList.add("sigaa-ux-sigrh-colegiados-dl-btn");
            dlLink.setAttribute("aria-label", dlImg.getAttribute("title") || "Visualizar Resolução");
            dlLink.setAttribute("title", dlImg.getAttribute("title") || "Visualizar Resolução");
            dlImg.replaceWith(makeIcon("download", "sigaa-ux-sigrh-colegiados-dl-icon"));
          }
        }
      });
    });

    // Paginacao no tfoot
    const tfoot = listagem.querySelector("tfoot");
    if (tfoot) {
      const pagDiv = tfoot.querySelector("div[style]");
      if (pagDiv) {
        pagDiv.removeAttribute("style");
        pagDiv.classList.add("sigaa-ux-sigrh-colegiados-pagination");
      }
      tfoot.querySelectorAll("a").forEach((pageLink) => {
        const img = pageLink.querySelector("img");
        if (!img) return;
        const src = img.getAttribute("src") || "";
        const iconName = src.includes("voltar") ? "chevronLeft" : "chevronRight";
        pageLink.classList.add("sigaa-ux-sigrh-colegiados-page-btn");
        if (!pageLink.getAttribute("aria-label")) {
          pageLink.setAttribute("aria-label", pageLink.getAttribute("title") || "Mudar página");
        }
        img.replaceWith(makeIcon(iconName, "sigaa-ux-sigrh-colegiados-page-icon"));
      });
    }
  }

  // Nota "Campos de preenchimento obrigatorio."
  Array.from(corpo.querySelectorAll(":scope > div[style]")).forEach((div) => {
    if (div.querySelector("span.obrigatorio") && /obrigat/i.test(div.textContent || "")) {
      div.removeAttribute("style");
      div.classList.add("sigaa-ux-sigrh-colegiados-required-note");
    }
  });

  // Painel de erros (#painel-erros)
  const errorPanel = corpo.querySelector("#painel-erros");
  if (errorPanel) {
    errorPanel.removeAttribute("style");
    errorPanel.classList.add("sigaa-ux-sigrh-colegiados-errors");
    const closeWrap = errorPanel.querySelector("#fechar-painel-erros");
    if (closeWrap) {
      closeWrap.removeAttribute("style");
      const closeLink = closeWrap.querySelector("a");
      if (closeLink) {
        closeLink.removeAttribute("style");
        closeLink.classList.add("sigaa-ux-sigrh-colegiados-error-close");
        closeLink.setAttribute("aria-label", "Fechar mensagens de erro");
        closeLink.textContent = "Fechar";
      }
    }
  }

  // Botao Voltar
  const backLink = corpo.querySelector('a[href*="history.go"]');
  if (backLink) {
    const centerWrap = backLink.closest("center");
    if (centerWrap) centerWrap.classList.add("sigaa-ux-sigrh-colegiados-back-wrap");
    backLink.classList.add("sigaa-ux-sigrh-colegiados-back-btn");
    backLink.textContent = "";
    backLink.append(
      makeIcon("arrowLeft", "sigaa-ux-sigrh-colegiados-back-icon"),
      document.createTextNode("Voltar")
    );
  }
})();
