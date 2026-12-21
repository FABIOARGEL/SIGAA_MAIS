/* SIGAA MAIS — Catálogo em memória do Portal Público (/sigaa/public/*)
   Zero localStorage, zero sessionStorage, zero fetch, zero innerHTML. */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.PublicCatalog = (() => {
  "use strict";

  const STATIC_MODULES = [
    {
      id: "academico",
      label: "Acadêmico",
      icon: "graduation",
      items: [
        {
          label: "Docentes",
          description: "Acesse as páginas públicas dos docentes da UFOPA.",
          href: "/sigaa/public/docente/busca_docentes.jsf?aba=p-academico",
          icon: "users"
        },
        {
          label: "Autenticação de Documentos",
          description: "Efetue a autenticação dos documentos emitidos pelo SIGAA.",
          href: "/sigaa/documentos/?aba=p-academico",
          icon: "shield"
        },
        {
          label: "Chefes, Coordenações e Diretores",
          description: "Consulte os chefes de departamentos, coordenadores de curso e diretores de unidade.",
          href: "/sigaa/public/academico/busca_responsavel.jsf?aba=p-academico",
          icon: "user"
        },
        {
          label: "Calendário Acadêmico",
          description: "Consulte o calendário acadêmico da UFOPA.",
          href: "http://www.ufopa.edu.br/proen/diretoria-de-registro-academico/calendarios-academicos/",
          external: true,
          icon: "calendar"
        },
        {
          label: "Centros/Unidades Especializadas",
          description: "Conheça os centros/unidades especializadas da UFOPA.",
          href: "/sigaa/public/centro/lista.jsf?aba=p-academico",
          icon: "building"
        },
        {
          label: "Programas de Pós-Graduação",
          description: "Conheça os programas de pós-graduação da UFOPA.",
          href: "/sigaa/public/programa/lista.jsf?aba=p-academico",
          icon: "layers"
        }
      ]
    },
    {
      id: "biblioteca",
      label: "Biblioteca",
      icon: "library",
      items: [
        {
          label: "Consultar Acervo",
          description: "Consulte o acervo das bibliotecas da UFOPA.",
          href: "/sigaa/public/biblioteca/buscaPublicaAcervo.jsf?aba=p-biblioteca",
          icon: "books"
        },
        {
          label: "Consultar Acervo de Artigos",
          description: "Consulte no acervo das bibliotecas da UFOPA artigos de revistas, jornais, entre outros.",
          href: "/sigaa/public/biblioteca/buscaPublicaAcervoArtigos.jsf?aba=p-biblioteca",
          icon: "fileText"
        },
        {
          label: "Consultar Empréstimos",
          description: "Verifique aqui empréstimos efetuados e os prazos de devolução. (Requer Autenticação)",
          href: "/sigaa/verTelaLogin.do?urlRedirect=/sigaa/biblioteca/circulacao/visualizaMeusEmprestimos.jsf&subsistemaRedirect=14000",
          icon: "refresh"
        },
        {
          label: "Renovar Empréstimos",
          description: "Efetue a renovação do empréstimo. (Requer Autenticação)",
          href: "/sigaa/verTelaLogin.do?urlRedirect=/sigaa/biblioteca/circulacao/renovaMeusEmprestimos.jsf&subsistemaRedirect=14000",
          icon: "refresh"
        },
        {
          label: "Novas Compras",
          description: "Confira as compras de livros mais recentes.",
          href: "/sigaa/public/biblioteca/buscaPublicaAquisicoes.jsf?aba=p-biblioteca",
          icon: "sparkles"
        },
        {
          label: "Novas Aquisições",
          description: "Confira as aquisições de materiais mais recentes que se encontram disponíveis no acervo.",
          href: "/sigaa/public/biblioteca/buscaPublicaNovasAquisicoes.jsf?aba=p-biblioteca",
          icon: "sparkles"
        },
        {
          label: "Biblioteca Mobile",
          description: "Portabilidade, veja como acessar a biblioteca através de um dispositivo móvel.",
          href: "https://docs.info.ufrn.br/doku.php?id=suporte:manuais:biblioteca_mobile&s[]=mobile&s[]=manuais",
          external: true,
          icon: "monitor"
        },
        {
          label: "BDTD - UFOPA",
          description: "Disponibilização, via Internet, das teses e dissertações produzidas no âmbito da UFOPA.",
          href: "https://repositorio.ufopa.edu.br/jspui/handle/123456789/1",
          external: true,
          icon: "globe"
        },
        {
          label: "BDTD - Nacional (IBICT)",
          description: "Integração dos sistemas de informação de teses e dissertações existentes no país.",
          href: "http://bdtd.ibict.br/",
          external: true,
          icon: "globe"
        }
      ]
    },
    {
      id: "ensino",
      label: "Ensino",
      icon: "bookOpen",
      items: [
        {
          label: "Turmas",
          description: "Acesse as turmas disponíveis por departamentos e níveis de ensino.",
          href: "/sigaa/public/turmas/listar.jsf?aba=p-ensino",
          icon: "users"
        },
        {
          label: "Componentes Curriculares",
          description: "Consulte os detalhes dos componentes curriculares ministrados nos cursos da UFOPA.",
          href: "/sigaa/public/componentes/busca_componentes.jsf?aba=p-ensino",
          icon: "list"
        },
        {
          label: "Cursos de Graduação",
          description: "Consulte os cursos de Graduação oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=G&aba=p-ensino",
          icon: "graduation"
        },
        {
          label: "Cursos de Stricto-Sensu",
          description: "Consulte os cursos de Stricto-Sensu oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=S&aba=p-ensino",
          icon: "graduation"
        },
        {
          label: "Cursos de Lato-Sensu",
          description: "Consulte os cursos de Lato-Sensu oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=L&aba=p-ensino",
          icon: "graduation"
        },
        {
          label: "Cursos Abertos / Comunidades Virtuais",
          description: "Consulte os cursos abertos através dos centros e departamentos e também as Comunidades Virtuais.",
          href: "/sigaa/public/cursosabertos.jsf?aba=p-ensino",
          icon: "globe"
        },
        {
          label: "Cursos Técnico Integrados",
          description: "Consulte os cursos de nível técnico integrado oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=N&aba=p-ensino",
          icon: "graduation"
        }
      ]
    },
    {
      id: "extensao",
      label: "Extensão",
      icon: "globe",
      items: [
        {
          label: "Ações de Extensão",
          description: "Consulte as ações de extensão desenvolvidas pela UFOPA.",
          href: "/sigaa/public/extensao/consulta_extensao.jsf?aba=p-extensao",
          icon: "globe"
        },
        {
          label: "Programas",
          description: "Consulte os Programas de extensão desenvolvidos pela UFOPA.",
          href: "/sigaa/public/extensao/consulta_extensao.jsf?acao=1&aba=p-extensao",
          icon: "layers"
        },
        {
          label: "Projetos",
          description: "Consulte os Projetos de extensão desenvolvidos pela UFOPA.",
          href: "/sigaa/public/extensao/consulta_extensao.jsf?acao=2&aba=p-extensao",
          icon: "file"
        },
        {
          label: "Cursos",
          description: "Consulte os Cursos de extensão ministrados pela UFOPA.",
          href: "/sigaa/public/extensao/consulta_extensao.jsf?acao=3&aba=p-extensao",
          icon: "graduation"
        },
        {
          label: "Eventos",
          description: "Consulte os Eventos de extensão realizados pela UFOPA.",
          href: "/sigaa/public/extensao/consulta_extensao.jsf?acao=4&aba=p-extensao",
          icon: "calendar"
        },
        {
          label: "Produtos",
          description: "Consulte os Produtos de extensão desenvolvidos pela UFOPA.",
          href: "/sigaa/public/extensao/consulta_extensao.jsf?acao=6&aba=p-extensao",
          icon: "app"
        },
        {
          label: "Visualizar Cursos ou Eventos",
          description: "Consulte os Cursos e Eventos de extensão da UFOPA que possuem inscrições abertas.",
          href: "/sigaa/public/extensao/paginaListaPeriodosInscricoesAtividadesPublico.jsf?aba=p-extensao",
          icon: "clipboardCheck"
        },
        {
          label: "Acesso à Área de Inscritos em Cursos e Eventos",
          description: "Realize o acesso na área de inscritos para gerenciar as inscrições nos cursos e eventos.",
          href: "/sigaa/link/public/extensao/acessarAreaInscrito",
          icon: "user"
        }
      ]
    },
    {
      id: "graduacao",
      label: "Graduação",
      icon: "award",
      items: [
        {
          label: "Cursos",
          description: "Consulte os cursos de Graduação oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=G&aba=p-graduacao",
          icon: "graduation"
        },
        {
          label: "Componentes Curriculares",
          description: "Consulte os detalhes dos componentes curriculares ministrados nos cursos de graduação da UFOPA.",
          href: "/sigaa/public/componentes/busca_componentes.jsf?nivel=G&aba=p-graduacao",
          icon: "list"
        },
        {
          label: "Calendário Acadêmico",
          description: "Consulte o calendário acadêmico dos cursos de graduação.",
          href: "http://www.ufopa.edu.br/proen/diretoria-de-registro-academico/calendarios-academicos/",
          external: true,
          icon: "calendar"
        },
        {
          label: "Estruturas Curriculares",
          description: "Acesse um curso e consulte sua estrutura curricular.",
          href: "/sigaa/public/curso/lista.jsf?nivel=G&aba=p-graduacao",
          icon: "layers"
        },
        {
          label: "Regulamento dos Cursos de Graduação",
          description: "Consulte o regulamento dos cursos de graduação.",
          href: "http://www.ufopa.edu.br/proen/documentos-sigaa/regulamento-dos-cursos-de-graduacao/",
          external: true,
          icon: "fileText"
        },
        {
          label: "Processos Seletivos - Graduação",
          description: "Consulte outros processos seletivos oferecidos para graduação.",
          href: "http://www.ufopa.edu.br/proen/processos-seletivos/acompanhamento/",
          external: true,
          icon: "clipboardCheck"
        },
        {
          label: "Diplomas",
          description: "Consulta aos Registros de Diplomas da UFOPA.",
          href: "/sigaa/public/diploma/consulta_publica.jsf?aba=p-graduacao",
          icon: "award"
        },
        {
          label: "Diplomas Digitais",
          description: "Consulta aos Diplomas Digitais da UFOPA.",
          href: "/sigaa/public/diploma_digital/consulta_publica.jsf?aba=p-graduacao",
          icon: "award"
        }
      ]
    },
    {
      id: "pesquisa",
      label: "Pesquisa",
      icon: "research",
      items: [
        {
          label: "Pesquisadores",
          description: "Consulte quem pesquisa o que na UFOPA.",
          href: "/sigaa/public/pesquisa/consulta_projetos.jsf?aba=p-pesquisa",
          icon: "research"
        },
        {
          label: "Bases de Pesquisa",
          description: "Consulte as bases de pesquisa atuantes na UFOPA.",
          href: "/sigaa/public/pesquisa/consulta_bases.jsf?aba=p-pesquisa",
          icon: "layers"
        },
        {
          label: "Iniciação Científica",
          description: "Conheça nossos bolsistas de Iniciação Científica.",
          href: "/sigaa/public/pesquisa/consulta_bolsistas.jsf?aba=p-pesquisa",
          icon: "award"
        },
        {
          label: "Laboratórios de Pesquisa",
          description: "Consulte os laboratórios de pesquisa da UFOPA.",
          href: "/sigaa/public/pesquisa/consulta_laboratorios.jsf?aba=p-pesquisa",
          icon: "flask"
        }
      ]
    },
    {
      id: "stricto",
      label: "Stricto Sensu",
      group: "Pós-Graduação",
      icon: "layers",
      items: [
        {
          label: "Cursos",
          description: "Consulte os cursos de Mestrado/Doutorado oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=S&aba=p-stricto",
          icon: "graduation"
        },
        {
          label: "Componentes Curriculares",
          description: "Consulte os detalhes e os programas dos componentes curriculares ministrados nos cursos de stricto sensu da UFOPA.",
          href: "/sigaa/public/componentes/busca_componentes.jsf?nivel=S&aba=p-stricto",
          icon: "list"
        },
        {
          label: "Processos Seletivos",
          description: "Consulte os processos seletivos abertos, inscreva-se ou gerencie suas inscrições.",
          href: "/sigaa/public/home.jsf?aba=p-stricto",
          jsfPanel: "p-stricto",
          icon: "clipboardCheck"
        },
        {
          label: "Programas de Pós-Graduação",
          description: "Conheça os programas de pós-graduação da UFOPA.",
          href: "/sigaa/public/programa/lista.jsf?aba=p-stricto",
          icon: "layers"
        },
        {
          label: "Área do Candidato - Processo Seletivo",
          description: "Acesse a área do candidato e consulte detalhes de suas inscrições em processos seletivos.",
          href: "/sigaa/public/home.jsf?aba=p-stricto",
          jsfPanel: "p-stricto",
          icon: "user"
        }
      ]
    },
    {
      id: "lato",
      label: "Lato Sensu",
      group: "Pós-Graduação",
      icon: "layers",
      items: [
        {
          label: "Cursos de Lato-Sensu",
          description: "Consulte os cursos de especialização oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=L&aba=p-lato",
          icon: "graduation"
        },
        {
          label: "Processos Seletivos",
          description: "Consulte os processos seletivos abertos, inscreva-se ou gerencie suas inscrições.",
          href: "/sigaa/public/home.jsf?aba=p-lato",
          jsfPanel: "p-lato",
          icon: "clipboardCheck"
        },
        {
          label: "Componentes Curriculares",
          description: "Consulte os detalhes e os programas dos componentes curriculares ministrados nos cursos de lato sensu da UFOPA.",
          href: "/sigaa/public/componentes/busca_componentes.jsf?nivel=L&aba=p-lato",
          icon: "list"
        }
      ]
    },
    {
      id: "processo",
      label: "Processos Seletivos",
      icon: "clipboardCheck",
      items: [
        {
          label: "Processos Seletivos - Lato Sensu",
          description: "Consulte os processos seletivos de nível lato sensu abertos, inscreva-se ou gerencie suas inscrições.",
          href: "/sigaa/public/home.jsf?aba=p-processo",
          jsfPanel: "p-processo",
          icon: "clipboardCheck"
        },
        {
          label: "Processos Seletivos - Stricto Sensu",
          description: "Consulte os processos seletivos de nível stricto-sensu abertos, inscreva-se ou gerencie suas inscrições.",
          href: "/sigaa/public/home.jsf?aba=p-processo",
          jsfPanel: "p-processo",
          icon: "clipboardCheck"
        }
      ]
    },
    {
      id: "tecnico",
      label: "Técnico",
      icon: "briefcase",
      items: [
        {
          label: "Cursos Técnicos",
          description: "Consulte os cursos técnicos oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=T&aba=p-tecnico",
          icon: "graduation"
        },
        {
          label: "Cursos Técnicos Integrados",
          description: "Consulte os cursos de nível técnico integrado oferecidos pela UFOPA.",
          href: "/sigaa/public/curso/lista.jsf?nivel=N&aba=p-tecnico",
          icon: "graduation"
        },
        {
          label: "Processos Seletivos",
          description: "Consulte os processos seletivos abertos, inscreva-se ou gerencie suas inscrições.",
          href: "/sigaa/public/processo_seletivo/lista.jsf?nivel=T&aba=p-tecnico",
          icon: "clipboardCheck"
        },
        {
          label: "Componentes Curriculares",
          description: "Consulte os detalhes e os programas dos componentes curriculares ministrados nos cursos técnicos da UFOPA.",
          href: "/sigaa/public/componentes/busca_componentes.jsf?nivel=T&aba=p-tecnico",
          icon: "list"
        }
      ]
    }
  ];

  function normalize(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function cleanLabel(text) {
    return String(text || "").replace(/\s+/g, " ").replace(/\.$/, "").trim();
  }

  function findDomLink(moduleId, itemLabel) {
    const panel = document.getElementById(`p-${moduleId}`);
    if (!panel) return null;
    const targetNorm = normalize(cleanLabel(itemLabel));
    const cards = Array.from(panel.querySelectorAll(".opcao"));
    for (const card of cards) {
      const heading = card.querySelector("h3");
      if (!heading) continue;
      if (normalize(cleanLabel(heading.textContent)) === targetNorm) {
        return card.querySelector("a");
      }
    }
    return null;
  }

  function getModules() {
    const hasHomePanels = Boolean(document.getElementById("opcoes-modulo"));
    return STATIC_MODULES.map((mod) => ({
      id: mod.id,
      label: mod.label,
      group: mod.group || "",
      icon: mod.icon,
      items: mod.items.map((item) => ({
        label: item.label,
        description: item.description,
        href: item.href,
        icon: item.icon,
        external: Boolean(item.external),
        jsfPanel: item.jsfPanel || "",
        moduleId: mod.id,
        moduleLabel: mod.label,
        moduleGroup: mod.group || "",
        domLink: hasHomePanels ? findDomLink(mod.id, item.label) : null
      }))
    }));
  }

  function openItem(item) {
    if (!item) return false;
    if (item.domLink && document.body.contains(item.domLink)) {
      item.domLink.click();
      return true;
    }
    const href = item.href || "";
    if (!href || href === "#") {
      if (item.moduleId) {
        window.location.assign(`/sigaa/public/home.jsf?aba=p-${item.moduleId}`);
        return true;
      }
      return false;
    }
    if (item.external && /^https?:\/\//i.test(href)) {
      window.open(href, "_blank", "noopener,noreferrer");
      return true;
    }
    if (/^(https?:\/\/|\/)/i.test(href)) {
      window.location.assign(href);
      return true;
    }
    if (item.moduleId) {
      window.location.assign(`/sigaa/public/home.jsf?aba=p-${item.moduleId}`);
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
      const groupNorm = normalize(mod.group);
      const moduleMatched = modNorm.includes(normQuery) || (Boolean(groupNorm) && groupNorm.includes(normQuery));
      const path = mod.group ? `${mod.group} › ${mod.label}` : mod.label;

      mod.items.forEach((item) => {
        const labelNorm = normalize(item.label);
        const descNorm = normalize(item.description);
        const titleMatched = labelNorm.includes(normQuery);
        const descMatched = descNorm.includes(normQuery);

        if (!titleMatched && !moduleMatched && !descMatched) return;

        const dedupeKey = `${mod.id}|${labelNorm}|${item.href}`;
        if (seen.has(dedupeKey)) return;
        seen.add(dedupeKey);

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
    getModules,
    openItem,
    search,
    normalize,
    highlightMatch
  };
})();
