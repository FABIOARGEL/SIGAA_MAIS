/* SIGAA UX — Portal do Discente · Perfil e Tabelas
   Barra lateral do estudante (#perfil-docente) e data-labels para cards mobile. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.DiscenteProfile = (() => {
  "use strict";

  function injectTableDataLabels(main) {
    var turmas = main && main.querySelector("#turmas-portal");
    if (!turmas) return;
    var tables = turmas.querySelectorAll("table");
    tables.forEach(function(table) {
      table.classList.add("sigaa-ux-table");
      var thList = Array.from(table.querySelectorAll("th"));
      var labels = [];
      if (thList.length) {
        labels = thList.map(function(th) {
          return (th.textContent || "").replace(/\s+/g, " ").trim();
        });
      } else {
        // Rótulos canônicos padrão do SIGAA para tabelas de turmas
        labels = ["Componente Curricular", "Turma", "Docente", "Horário", "Local", "Situação"];
      }
      var rows = table.querySelectorAll("tbody tr, tr");
      rows.forEach(function(row) {
        if (row.querySelector("th")) return;
        var cells = row.querySelectorAll("td");
        cells.forEach(function(td, index) {
          // Não aplica label na td de agrupamento (colspan)
          if (td.getAttribute("colspan")) return;
          if (index > 0 && labels[index]) {
            td.setAttribute("data-label", labels[index]);
          }
        });
      });
    });
  }

  function injectAtividadesDataLabels(main) {
    var avaliacao = main && main.querySelector("#avaliacao-portal");
    if (!avaliacao) return;
    var tables = avaliacao.querySelectorAll("table");
    tables.forEach(function(table) {
      table.classList.add("sigaa-ux-table");
      var thList = Array.from(table.querySelectorAll("th"));
      var labels = [];
      if (thList.length) {
        labels = thList.map(function(th) {
          return (th.textContent || "").replace(/\s+/g, " ").trim();
        });
      } else {
        labels = ["Status", "Atividade", "Data de Entrega", "Prazo", "Situação"];
      }
      var rows = table.querySelectorAll("tbody tr, tr");
      rows.forEach(function(row) {
        if (row.querySelector("th")) return;
        var cells = row.querySelectorAll("td");
        cells.forEach(function(td, index) {
          if (td.getAttribute("colspan")) return;
          if (index > 0 && labels[index]) {
            td.setAttribute("data-label", labels[index]);
          }
        });
      });
    });
  }

  function enrichProfile(profile, main) {
    if (profile && !profile.classList.contains("sigaa-ux-profile-enriched")) {
      profile.classList.add("sigaa-ux-profile-enriched");

      // 1. Dados Pessoais (Avatar + Links de Ação)
      var pessoal = profile.querySelector(".pessoal-docente");
      if (pessoal) {
        pessoal.classList.add("sigaa-ux-panel", "sigaa-ux-profile-card");

        var fotoImg = pessoal.querySelector(".foto img");
        if (fotoImg) {
          fotoImg.classList.add("sigaa-ux-profile-avatar");
          fotoImg.removeAttribute("style");
        }

        var profileLinks = pessoal.querySelectorAll("ul li a");
        profileLinks.forEach(function(link) {
          link.classList.add("sigaa-ux-profile-link");
          var text = (link.textContent || "").trim().toLowerCase();
          if (!link.querySelector(".sigaa-ux-profile-link-icon")) {
            var iconKey = "file";
            if (text.indexOf("mensagens") !== -1 || text.indexOf("postal") !== -1) {
              iconKey = "mail";
            } else if (text.indexOf("foto") !== -1 || text.indexOf("perfil") !== -1) {
              iconKey = "user";
            } else if (text.indexOf("dados") !== -1) {
              iconKey = "clipboard";
            }
            link.prepend(SigaaUX.Icons.makeIcon(iconKey, "sigaa-ux-profile-link-icon"));
          }
        });
      }

      // 2. Bio / Descrição acadêmica
      var infoDocente = profile.querySelector(".info-docente");
      if (infoDocente) {
        infoDocente.classList.add("sigaa-ux-panel", "sigaa-ux-profile-bio");
        var nomeSpan = infoDocente.querySelector(".nome");
        if (nomeSpan) {
          nomeSpan.classList.add("sigaa-ux-profile-name");
        }
      }

      // 3. Atalhos e Banners rápidos (#form_links)
      var formLinks = profile.querySelector("#form_links");
      if (formLinks) {
        formLinks.classList.add("sigaa-ux-panel", "sigaa-ux-quicklinks-panel");
        var agendaLinks = formLinks.querySelector("#agenda-docente");
        if (agendaLinks && agendaLinks.dataset.sigaaUxQuicklinksReady !== "1") {
          agendaLinks.dataset.sigaaUxQuicklinksReady = "1";
          agendaLinks.classList.add("sigaa-ux-quicklinks-grid");
          agendaLinks.removeAttribute("style");

          // Remove nós de texto (como &nbsp;) para a grade 2x2 preencher sem vazios à direita
          Array.from(agendaLinks.childNodes).forEach(function(node) {
            if (node.nodeType === 3 && (!node.textContent || !node.textContent.trim())) {
              node.remove();
            }
          });

          function resolveQuicklinkMeta(el) {
            var id = (el.id || "").toLowerCase();
            var href = (el.getAttribute("href") || "").toLowerCase();
            var src = (el.getAttribute("src") || (el.querySelector("img") && el.querySelector("img").getAttribute("src")) || "").toLowerCase();
            var title = (el.getAttribute("title") || "").toLowerCase();
            if (id.includes("forum") || src.includes("portal-de-cursos")) {
              return { label: "Fórum de Curso", icon: "bookOpen" };
            }
            if (href.includes("capes") || src.includes("capes") || title.includes("capes")) {
              return { label: "Periódicos CAPES", icon: "globe" };
            }
            if (id.includes("comunidade") || src.includes("cv.gif") || title.includes("comunidade")) {
              return { label: "Comunidade Virtual", icon: "users" };
            }
            return { label: "Solicitar E-mail", icon: "mail" };
          }

          agendaLinks.querySelectorAll("input[type='image'], a").forEach(function(item) {
            var meta = resolveQuicklinkMeta(item);
            if (item.tagName === "INPUT") {
              item.classList.add("sigaa-ux-quicklink-legacy-input");
              var btn = document.createElement("button");
              btn.type = "button";
              btn.className = "sigaa-ux-quicklink-item sigaa-ux-quicklink-btn";
              btn.setAttribute("aria-label", meta.label);
              btn.appendChild(SigaaUX.Icons.makeIcon(meta.icon, "sigaa-ux-quicklink-icon"));
              var lbl = document.createElement("span");
              lbl.className = "sigaa-ux-quicklink-label";
              lbl.textContent = meta.label;
              btn.appendChild(lbl);
              btn.addEventListener("click", function() {
                item.click();
              });
              item.insertAdjacentElement("afterend", btn);
              return;
            }

            item.classList.add("sigaa-ux-quicklink-item");
            item.setAttribute("aria-label", meta.label);
            item.replaceChildren(
              SigaaUX.Icons.makeIcon(meta.icon, "sigaa-ux-quicklink-icon")
            );
            var span = document.createElement("span");
            span.className = "sigaa-ux-quicklink-label";
            span.textContent = meta.label;
            item.appendChild(span);
          });
        }
      }

      // 4. Links Regulamentares (Regulamento de Cursos e Calendário)
      var regLinks = profile.querySelectorAll("p a[href*='regulamento'], p a[href*='calendario'], p a[href*='proen']");
      regLinks.forEach(function(link) {
        var pParent = link.closest("p");
        if (pParent) {
          pParent.classList.add("sigaa-ux-regulatory-p");
          pParent.removeAttribute("style");
        }
        link.classList.add("sigaa-ux-regulatory-link");
        if (!link.querySelector(".sigaa-ux-regulatory-icon")) {
          var isCal = link.href.indexOf("calendario") !== -1 || link.textContent.toLowerCase().indexOf("calendário") !== -1;
          link.prepend(SigaaUX.Icons.makeIcon(isCal ? "calendar" : "fileText", "sigaa-ux-regulatory-icon"));
        }
      });

      // 5. Dados Institucionais (#agenda-docente)
      var allAgenda = profile.querySelectorAll("#agenda-docente");
      var instAgenda = null;
      allAgenda.forEach(function(ag) {
        if (!ag.closest("#form_links")) instAgenda = ag;
      });

      if (instAgenda) {
        instAgenda.classList.add("sigaa-ux-panel", "sigaa-ux-institutional-panel");

        var h4 = instAgenda.querySelector("h4");
        if (h4) {
          h4.classList.add("sigaa-ux-panel-heading");
          if (!h4.querySelector(".sigaa-ux-heading-icon")) {
            h4.prepend(SigaaUX.Icons.makeIcon("graduation", "sigaa-ux-heading-icon"));
          }
        }

        // Badge de status "ATIVO"
        instAgenda.querySelectorAll("td").forEach(function(td) {
          var text = (td.textContent || "").trim();
          if (text === "ATIVO") {
            td.innerHTML = '<span class="sigaa-ux-status-badge sigaa-ux-status-active">ATIVO</span>';
          }
        });

        // Detalhar Índices Acadêmicos
        var detalharBtn = instAgenda.querySelector("a[id*='detalharIndiceAcademico']");
        if (detalharBtn && !detalharBtn.classList.contains("sigaa-ux-btn")) {
          detalharBtn.classList.add("sigaa-ux-btn", "sigaa-ux-btn-secondary", "sigaa-ux-btn-detalhar");
          detalharBtn.removeAttribute("style");
          if (!detalharBtn.querySelector(".sigaa-ux-btn-icon")) {
            detalharBtn.prepend(SigaaUX.Icons.makeIcon("sparkles", "sigaa-ux-btn-icon"));
          }
        }

        // Barra de progresso de integralização (padrão Andamento das Aulas)
        var progBarDiv = instAgenda.querySelector("div[style*='width'][style*='silver'], div[style*='width'][style*='background'], div.sigaa-ux-progress-fill");
        if (progBarDiv) {
          progBarDiv.classList.add("sigaa-ux-progress-fill");
          var styleAttr = progBarDiv.getAttribute("style") || "";
          var pctMatch = styleAttr.match(/width:\s*([0-9.]+%?)/i);
          if (pctMatch) {
            progBarDiv.style.width = pctMatch[1];
          }
          progBarDiv.style.border = "none";
          progBarDiv.style.background = "";
          var progTrackTd = progBarDiv.closest("td");
          var pctLabel = "";
          if (progTrackTd) {
            progTrackTd.classList.add("sigaa-ux-progress-track");
            progTrackTd.removeAttribute("style");
            var nextRow = progTrackTd.closest("tr") && progTrackTd.closest("tr").nextElementSibling;
            if (nextRow) {
              var labelMatch = (nextRow.textContent || "").match(/([0-9]+)\s*%/);
              if (labelMatch) pctLabel = labelMatch[1] + "%";
            }
          }
          if (!pctLabel && pctMatch) {
            pctLabel = Math.round(parseFloat(pctMatch[1])) + "%";
          }
          if (pctLabel) {
            progBarDiv.textContent = pctLabel;
          }
        }
      }
    }

    injectTableDataLabels(main);
    injectAtividadesDataLabels(main);
  }

  return { enrichProfile };
})();
