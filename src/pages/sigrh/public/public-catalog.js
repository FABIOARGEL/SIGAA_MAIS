/* SIGAA MAIS — Catálogo em memória do Portal Público do SIGRH (/sigrh/public/*)
   Extrai links reais da Home (preservando jsfcljs/ViewState) e provê fallback estático
   para busca global, dropdowns e drawer em subpáginas públicas.
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.SigrhPublicCatalog = (() => {
  "use strict";

  const HOME_URL = "/sigrh/public/home.jsf";

  const MODULE_ICONS = {
    principal: "home",
    concursos: "award",
    "consultas-sigrh": "users",
    comissoes: "briefcase",
    documentos: "fileText",
    formularios: "fileCheck",
    recadastramentos: "clipboardCheck",
    quantitativos: "chart",
    resolucoes_colegiados: "building",
    governanca: "shield",
    servicos: "clipboard"
  };

  const MODULE_SHORT_LABELS = {
    "consultas-sigrh": "Consultas",
    recadastramentos: "Recadastro",
    quantitativos: "Estatísticas",
    resolucoes_colegiados: "Colegiados"
  };

  const STATIC_MODULES = [
    {
      id: "principal",
      label: "Principal",
      icon: "home",
      items: [
        {
          label: "Servidores",
          description: "Consulta de servidores da UFOPA",
          href: "/sigrh/public/form_busca_servidor.jsf",
          icon: "users"
        },
        {
          label: "Autenticação de Documentos",
          description: "Confirme a validade dos documentos emitidos pelo SIGRH",
          href: "/sigrh/public/autenticidade/tipo_documento.jsf",
          icon: "shield"
        },
        {
          label: "Total de Docentes por Titulação",
          description: "Gere relatórios estatísticos com o quantitativo de Docentes efetivos 3º Grau por titulação",
          href: `${HOME_URL}?aba=p-principal`,
          icon: "chart"
        },
        {
          label: "Total de Técnico-administrativos e Docentes por Unidade",
          description: "Quantitativo de servidores Técnico-administrativos e docentes por unidade e departamento",
          href: `${HOME_URL}?aba=p-principal`,
          icon: "chart"
        },
        {
          label: "Total de Técnico-administrativos",
          description: "Gere relatórios estatísticos com o quantitativo de servidores Técnico-administrativos",
          href: `${HOME_URL}?aba=p-principal`,
          icon: "chart"
        },
        {
          label: "Total de Servidores Ativos, Aposentados e Pensionistas",
          description: "Gere relatórios estatísticos com o quantitativo de servidores ativos, aposentados e pensionistas",
          href: `${HOME_URL}?aba=p-principal`,
          icon: "chart"
        }
      ]
    },
    {
      id: "concursos",
      label: "Concursos",
      icon: "award",
      items: [
        {
          label: "Concursos Abertos",
          description: "Faça aqui a sua inscrição no concurso",
          href: `${HOME_URL}?aba=p-concursos`,
          icon: "clipboardCheck"
        },
        {
          label: "Concursos em Andamento",
          description: "Acompanhe o andamento do seu concurso",
          href: `${HOME_URL}?aba=p-concursos`,
          icon: "clock"
        },
        {
          label: "Área do candidato",
          description: "Acompanhe o andamento do seu concurso",
          href: "/sigrh/public/concursos/area_candidato/form_login.jsf",
          icon: "user"
        }
      ]
    },
    {
      id: "consultas-sigrh",
      label: "Consultas Servidor",
      icon: "users",
      items: [
        {
          label: "Ausências",
          description: "Consulte registros de ausências do servidor",
          href: "/sigrh/public/consultarServicoPublico/ausencias",
          icon: "clock"
        },
        {
          label: "Extrato Pessoal",
          description: "Consulte seu extrato pessoal",
          href: "/sigrh/public/consultarServicoPublico/extrato-pessoal",
          icon: "user"
        },
        {
          label: "Averbações",
          description: "Consulte registros de averbações",
          href: "/sigrh/public/consultarServicoPublico/averbacoes",
          icon: "fileText"
        },
        {
          label: "Férias",
          description: "Consulte programação e histórico de férias",
          href: "/sigrh/public/consultarServicoPublico/ferias",
          icon: "calendar"
        },
        {
          label: "Benefícios",
          description: "Consulte benefícios vinculados ao servidor",
          href: "/sigrh/public/consultarServicoPublico/beneficios",
          icon: "wallet"
        },
        {
          label: "Ficha Financeira",
          description: "Consulte a ficha financeira do servidor",
          href: "/sigrh/public/consultarServicoPublico/ficha-financeira",
          icon: "wallet"
        },
        {
          label: "Dependentes",
          description: "Consulte dependentes cadastrados",
          href: "/sigrh/public/consultarServicoPublico/dependentes",
          icon: "users"
        },
        {
          label: "Licenças Adquiridas (Aquisitivos)",
          description: "Consulte períodos aquisitivos de licenças",
          href: "/sigrh/public/consultarServicoPublico/aquisitivos",
          icon: "clipboard"
        },
        {
          label: "Designações de Função",
          description: "Consulte designações de função do servidor",
          href: "/sigrh/public/consultarServicoPublico/designacoes",
          icon: "briefcase"
        },
        {
          label: "Previsão de Aposentadoria",
          description: "Consulte a previsão de aposentadoria",
          href: "/sigrh/public/consultarServicoPublico/aposentadoria",
          icon: "clock"
        },
        {
          label: "Extrato Funcional",
          description: "Consulte o extrato funcional do servidor",
          href: "/sigrh/public/consultarServicoPublico/extrato-funcional",
          icon: "fileText"
        },
        {
          label: "Progressões",
          description: "Consulte histórico de progressões",
          href: "/sigrh/public/consultarServicoPublico/progressoes",
          icon: "award"
        }
      ]
    },
    {
      id: "comissoes",
      label: "Comissões",
      icon: "briefcase",
      items: [
        {
          label: "Área do Membro Externo",
          description: "Acesse sua área para cadastrar/alterar e consultar informações sobre as comissões de que você é membro.",
          href: `${HOME_URL}?aba=p-comissoes`,
          icon: "user"
        }
      ]
    },
    {
      id: "documentos",
      label: "Documentos",
      icon: "fileText",
      items: [
        {
          label: "Plano de Carreira - P.C.C.T.A.E",
          description: "Documentos, apresentações e legislação do Plano de Carreira dos Técnico-Administrativos",
          href: `${HOME_URL}?aba=p-documentos`,
          icon: "fileCheck"
        },
        {
          label: "Autenticação de Documentos",
          description: "Confirme a validade dos documentos emitidos pelo SIGRH",
          href: "/sigrh/public/autenticidade/tipo_documento.jsf",
          icon: "shield"
        },
        {
          label: "Manual do servidor",
          description: "Acesse o manual de orientações do servidor",
          href: `${HOME_URL}?aba=p-documentos`,
          icon: "bookOpen"
        },
        {
          label: "Plano de Desenvolvimento Institucional",
          description: "Documento do Plano de Desenvolvimento Institucional (Carreira TA)",
          href: "/sigrh/public/documentos/legislacao_2006/PLANO_DESENVOL_INST_CARREIRA_TA.doc?aba=p-documentos",
          icon: "layers"
        },
        {
          label: "Programa de Qualificação",
          description: "Resolução nº 16 CONSAD — Programa de Qualificação",
          href: "/sigrh/public/documentos/legislacao_2006/Resolucao_16_consad_PQEP.doc?aba=p-documentos",
          icon: "award"
        },
        {
          label: "Resoluções",
          description: "Consulte resoluções dos colegiados da UFOPA",
          href: "/sigrh/public/colegiados/filtro_busca.jsf",
          icon: "building"
        }
      ]
    },
    {
      id: "formularios",
      label: "Formulários",
      icon: "fileCheck",
      items: [
        {
          label: "Requerimentos",
          description: "Visualize vários formulários de requerimentos",
          href: "/sigrh/public/consultarServicoPublico/formularios-requerimentos",
          icon: "fileText"
        },
        {
          label: "Abono",
          description: "Imprima o formulário de abono de permanência",
          href: "/sigrh/public/consultarServicoPublico/formularios-abono",
          icon: "fileCheck"
        },
        {
          label: "Aposentadoria",
          description: "Imprima o formulário de solicitação de aposentadoria",
          href: "/sigrh/public/consultarServicoPublico/formularios-aposentadoria",
          icon: "clock"
        },
        {
          label: "Termo de Afastamento",
          description: "Imprima o termo de afastamento",
          href: "/sigrh/public/consultarServicoPublico/formularios-afastamento",
          icon: "fileText"
        }
      ]
    },
    {
      id: "recadastramentos",
      label: "Recadastramentos",
      icon: "clipboardCheck",
      items: [
        {
          label: "Auxílio Transporte",
          description: "Faça o recadastramento das linhas de transportes utilizadas em seu deslocamento até a UFOPA",
          href: "/sigrh/public/consultarServicoPublico/recadastramentos-auxilio-transporte",
          icon: "wallet"
        },
        {
          label: "Dependentes",
          description: "Realize o cadastro eletrônico de seus dependentes",
          href: "/sigrh/public/consultarServicoPublico/recadastramentos-dependentes",
          icon: "users"
        }
      ]
    },
    {
      id: "quantitativos",
      label: "Relatórios Estatísticos",
      icon: "chart",
      items: [
        {
          label: "Relatórios Mensais e Anuais",
          description: "Consulte relatórios estatísticos mensais e anuais de docentes e técnico-administrativos",
          href: `${HOME_URL}?aba=p-quantitativos`,
          icon: "chart"
        }
      ]
    },
    {
      id: "resolucoes_colegiados",
      label: "Colegiados Superiores",
      icon: "building",
      items: [
        {
          label: "Colegiados Superiores",
          description: "Consulte a lista de membros, pauta, atas das reuniões e resoluções dos conselhos da UFOPA.",
          href: "/sigrh/public/colegiados/filtro_busca.jsf",
          icon: "building"
        }
      ]
    },
    {
      id: "governanca",
      label: "Governança",
      icon: "shield",
      items: [
        {
          label: "Resoluções",
          description: "Consulte as resoluções normativas e deliberativas dos comitês que compõem o setor de governança.",
          href: `${HOME_URL}?aba=p-governanca`,
          icon: "shield"
        }
      ]
    },
    {
      id: "servicos",
      label: "Serviços",
      icon: "clipboard",
      items: [
        {
          label: "Acompanhar/Solicitar",
          description: "Faça uma solicitação eletrônica para a Administração de Pessoal.",
          href: "/sigrh/public/consultarServicoPublico/solicitacao-eletronica",
          icon: "clipboardCheck"
        },
        {
          label: "Agendar Evento",
          description: "Agende um encontro com um dos nossos pró-reitores.",
          href: `${HOME_URL}?aba=p-servicos`,
          icon: "calendar"
        }
      ]
    }
  ];

  function cleanText(text) {
    return String(text || "")
      .replace(/\u00a0/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalize(value) {
    return cleanText(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function iconForClass(cls, fallback) {
    const s = String(cls || "").toLowerCase();
    if (s.includes("servidores") || s.includes("dependentes")) return "users";
    if (s.includes("autenticacao")) return "shield";
    if (s.includes("grafico") || s.includes("quantitativos")) return "chart";
    if (s.includes("conc-abertos")) return "clipboardCheck";
    if (s.includes("conc-andamentos")) return "clock";
    if (s.includes("candidato") || s.includes("extrato-pessoal")) return "user";
    if (s.includes("ausencias") || s.includes("aposentadoria")) return "clock";
    if (s.includes("ferias") || s.includes("calendario")) return "calendar";
    if (s.includes("beneficios") || s.includes("ficha-financeira") || s.includes("transporte")) return "wallet";
    if (s.includes("designacao")) return "briefcase";
    if (s.includes("progressoes") || s.includes("qualificacao")) return "award";
    if (s.includes("manual")) return "bookOpen";
    if (s.includes("plano-desenvolvimento")) return "layers";
    if (s.includes("plano-carreira") || s.includes("abono")) return "fileCheck";
    if (s.includes("resolucoes")) return "building";
    if (s.includes("acompanhar-solicitar")) return "clipboardCheck";
    if (s.includes("aquisitivos")) return "clipboard";
    if (s.includes("averbacoes") || s.includes("extrato-funcional") || s.includes("formulario")) return "fileText";
    return fallback || "file";
  }

  function resolveHref(rawHref) {
    const href = String(rawHref || "").trim();
    if (!href || href === "#" || /^javascript:/i.test(href)) return "";
    if (/^(https?:\/\/|\/)/i.test(href)) return href;
    return `/sigrh/public/${href.replace(/^\.?\//, "")}`;
  }

  function extractDescription(container, heading) {
    if (!container) return "";
    const parts = [];
    Array.from(container.childNodes).forEach((node) => {
      if (node === heading) return;
      if (node.nodeType === Node.TEXT_NODE) {
        const text = cleanText(node.textContent);
        if (text) parts.push(text);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        if (node.classList.contains("sigaa-ux-sigrh-pub-option-desc")) {
          const text = cleanText(node.textContent);
          if (text) parts.push(text);
        } else if (node.classList.contains("sigaa-ux-sigrh-pub-option-copy")) {
          const innerHeading = node.querySelector("h3");
          const innerDesc = extractDescription(node, innerHeading);
          if (innerDesc) parts.push(innerDesc);
        }
      }
    });
    return cleanText(parts.join(" "));
  }

  function collectDomItemsFromPanel(panel, moduleId, moduleLabel, moduleIcon) {
    const items = [];
    if (!panel) return items;

    // 1. Cards em <dl><dt><a ...><div class="opcao ..."><h3>...</h3>desc</div></a></dt></dl>
    panel.querySelectorAll("dl dt").forEach((dt) => {
      const link = dt.querySelector("a");
      const box = dt.querySelector(".opcao, .conc-area-candidato") || (link && link.querySelector("div"));
      const heading = (box || dt).querySelector("h3");
      const label = cleanText(heading ? heading.textContent : link ? link.textContent : "");
      if (!label) return;
      const description = extractDescription(box, heading);
      const rawHref = link ? link.getAttribute("href") : "";
      const hasOnClick = Boolean(link && link.getAttribute("onclick"));
      items.push({
        label,
        description,
        group: "",
        href: hasOnClick ? `${HOME_URL}?aba=p-${moduleId}` : resolveHref(rawHref),
        icon: iconForClass(box ? box.className : "", moduleIcon),
        external: Boolean(link && /blank/i.test(link.getAttribute("target") || "")),
        moduleId,
        moduleLabel,
        domLink: link || null
      });
    });

    // 2. Listas <ul><li> (Consultas Servidor, Documentos, Relatórios Estatísticos)
    panel.querySelectorAll("ul").forEach((ul) => {
      const sectionHeading = ul.querySelector(":scope > h2");
      const sectionGroup = sectionHeading ? cleanText(sectionHeading.textContent) : "";

      Array.from(ul.querySelectorAll(":scope > li")).forEach((li) => {
        const box = li.querySelector(".opcao-lista") || li;
        const heading = box.querySelector("h3");
        const links = Array.from(li.querySelectorAll("a"));

        // Grupo de múltiplos documentos (ex.: Plano de Carreira - P.C.C.T.A.E)
        if (links.length > 1 && heading) {
          const groupTitle = cleanText(heading.textContent);
          links.forEach((docLink) => {
            const docLabel = cleanText(docLink.textContent).replace(/^-\s*/, "");
            if (!docLabel) return;
            items.push({
              label: docLabel,
              description: groupTitle,
              group: groupTitle,
              href: resolveHref(docLink.getAttribute("href")),
              icon: "download",
              external: Boolean(/blank/i.test(docLink.getAttribute("target") || "")),
              moduleId,
              moduleLabel,
              domLink: docLink
            });
          });
          return;
        }

        const link = links[0] || null;
        const label = cleanText(heading ? heading.textContent : link ? link.textContent : "");
        if (!label) return;
        const rawHref = link ? link.getAttribute("href") : "";
        const hasOnClick = Boolean(link && link.getAttribute("onclick"));
        items.push({
          label,
          description: sectionGroup || "",
          group: sectionGroup,
          href: hasOnClick ? `${HOME_URL}?aba=p-${moduleId}` : resolveHref(rawHref),
          icon: iconForClass(box.className, moduleIcon),
          external: Boolean(link && /blank/i.test(link.getAttribute("target") || "")),
          moduleId,
          moduleLabel,
          domLink: link
        });
      });
    });

    return items;
  }

  function getModules() {
    const modulosEl = document.getElementById("modulos");
    const opcoesEl = document.getElementById("opcoes-modulo");

    if (modulosEl && opcoesEl) {
      const domModules = [];
      Array.from(modulosEl.children).forEach((el) => {
        if (!el.classList || !el.classList.contains("item")) return;
        if (!/^l-/.test(el.id || "")) return;
        const id = el.id.replace(/^l-/, "");
        const panel = document.getElementById(`p-${id}`);
        if (!panel) return;
        const label = cleanText(el.textContent) || id;
        const icon = MODULE_ICONS[id] || "folder";
        const items = collectDomItemsFromPanel(panel, id, label, icon);
        domModules.push({
          id,
          label,
          shortLabel: MODULE_SHORT_LABELS[id] || label,
          icon,
          el,
          panel,
          items
        });
      });
      if (domModules.length > 0) return domModules;
    }

    return STATIC_MODULES.map((mod) => ({
      id: mod.id,
      label: mod.label,
      shortLabel: MODULE_SHORT_LABELS[mod.id] || mod.label,
      icon: mod.icon,
      el: null,
      panel: null,
      items: mod.items.map((item) => ({
        ...item,
        group: item.group || "",
        moduleId: mod.id,
        moduleLabel: mod.label,
        domLink: null
      }))
    }));
  }

  const PENDING_ITEM_KEY = "sigaa-ux-sigrh-pending-item";

  function savePendingItem(item) {
    if (!item || !item.label) return;
    try {
      window.sessionStorage.setItem(
        PENDING_ITEM_KEY,
        JSON.stringify({
          moduleId: item.moduleId || "",
          label: item.label
        })
      );
    } catch {
      // Ignora indisponibilidade de sessionStorage
    }
  }

  function consumePendingItem(modules) {
    let raw = "";
    try {
      raw = window.sessionStorage.getItem(PENDING_ITEM_KEY) || "";
      if (raw) window.sessionStorage.removeItem(PENDING_ITEM_KEY);
    } catch {
      return null;
    }
    if (!raw || !Array.isArray(modules)) return null;

    let parsed = null;
    try {
      parsed = JSON.parse(raw);
    } catch {
      return null;
    }
    if (!parsed || !parsed.label) return null;

    const targetLabel = normalize(parsed.label);
    const targetMod = parsed.moduleId || "";
    const modList = targetMod
      ? modules.filter((m) => m.id === targetMod)
      : modules;

    for (const mod of modList) {
      const match = (mod.items || []).find(
        (it) => normalize(it.label) === targetLabel && it.domLink
      );
      if (match) return match;
    }
    return null;
  }

  function openItem(item, onFocusPanel) {
    if (!item) return false;
    if (item.domLink && document.body.contains(item.domLink)) {
      item.domLink.click();
      return true;
    }
    if (item.focusPanel && typeof onFocusPanel === "function") {
      onFocusPanel(item.moduleId);
      return true;
    }
    const href = item.href || "";
    if (item.external && /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
      return true;
    }
    if (href.startsWith(`${HOME_URL}?aba=`) && item.label) {
      savePendingItem(item);
      window.location.assign(href);
      return true;
    }
    if (/^(https?:\/\/|\/)/i.test(href)) {
      window.location.assign(href);
      return true;
    }
    if (item.moduleId) {
      savePendingItem(item);
      window.location.assign(`${HOME_URL}?aba=p-${encodeURIComponent(item.moduleId)}`);
      return true;
    }
    return false;
  }

  function search(query) {
    const normQuery = normalize(query);
    if (!normQuery) return [];

    const directMatches = [];
    const secondaryMatches = [];
    const seen = new Set();

    getModules().forEach((mod) => {
      const modNorm = normalize(mod.label);
      const moduleMatched = modNorm.includes(normQuery);

      mod.items.forEach((item) => {
        const labelNorm = normalize(item.label);
        const descNorm = normalize(item.description);
        const groupNorm = normalize(item.group);
        const titleMatched = labelNorm.includes(normQuery);
        const metaMatched = descNorm.includes(normQuery) || groupNorm.includes(normQuery);

        if (!titleMatched && !moduleMatched && !metaMatched) return;

        const dedupeKey = `${mod.id}|${labelNorm}|${item.group || ""}`;
        if (seen.has(dedupeKey)) return;
        seen.add(dedupeKey);

        const path = item.group ? `${mod.label} › ${item.group}` : mod.label;
        const result = {
          label: item.label,
          description: item.description,
          path,
          moduleId: mod.id,
          icon: item.icon || mod.icon || "file",
          item
        };

        if (titleMatched) directMatches.push(result);
        else secondaryMatches.push(result);
      });
    });

    return [...directMatches, ...secondaryMatches];
  }

  function highlightMatch(text, query) {
    const frag = document.createDocumentFragment();
    const rawText = String(text || "");
    const rawQuery = String(query || "").trim();
    if (!rawQuery) {
      frag.appendChild(document.createTextNode(rawText));
      return frag;
    }

    const normText = normalize(rawText);
    const normQuery = normalize(rawQuery);
    const idx = normQuery ? normText.indexOf(normQuery) : -1;
    if (idx === -1) {
      frag.appendChild(document.createTextNode(rawText));
      return frag;
    }

    const matchLen = normQuery.length;
    const before = rawText.slice(0, idx);
    const match = rawText.slice(idx, idx + matchLen);
    const after = rawText.slice(idx + matchLen);

    if (before) frag.appendChild(document.createTextNode(before));
    const mark = document.createElement("mark");
    mark.className = "sigaa-ux-search-mark";
    mark.textContent = match;
    frag.appendChild(mark);
    if (after) frag.appendChild(document.createTextNode(after));
    return frag;
  }

  return {
    HOME_URL,
    MODULE_ICONS,
    cleanText,
    normalize,
    iconForClass,
    getModules,
    openItem,
    consumePendingItem,
    search,
    highlightMatch
  };
})();
