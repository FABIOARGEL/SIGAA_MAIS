/* SIGAA UX — Portal do Discente
   Orquestrador: inicializa cabeçalho, painel de usuário e navegação acadêmica.
   Módulos: discente-sections.js, discente-profile.js e src/pages/discente/menu/. */

(() => {
  "use strict";

  // ── Verificação de contexto ───────────────────────────────────────────────
  // Algumas navegações mantêm a URL do Portal do Discente enquanto o DOM
  // já exibe a Turma Virtual. Nesse caso, o módulo do portal não deve
  // revelar #painel-usuario nem aplicar seu layout sobre o Ambiente da Disciplina.
  const hasAvaStructure = Boolean(
    document.querySelector("#baseLayout") &&
    document.querySelector("#formMenu #barraEsquerda") &&
    document.querySelector("#barraDireita") &&
    document.querySelector("#conteudo #formAva") &&
    (document.querySelector("#menuTurmaVirtual") ||
      document.querySelector("#formAcoesTurma") ||
      document.querySelector("#painelDadosUsuario"))
  );
  const isAvaRoute = window.location.pathname.includes("/ava/");
  const isInternalSubpage =
    !document.querySelector("#portal-docente") &&
    (Boolean(document.querySelector('form[action*="/portais/discente/perfil.jsf"]')) ||
      window.location.pathname.includes("/portais/discente/perfil.jsf") ||
      Boolean(document.querySelector("#conteudo h2.tituloPagina, #conteudo .descricaoOperacao")) ||
      Boolean(document.querySelector('form[action*="/extensao/PlanoTrabalho/planos_discente.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/extensao/DiscenteExtensao/atividades_discente.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/extensao/RelatorioBolsistaExtensao/lista.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/extensao/DocumentosAutenticados/lista.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/extensao/areaInternaCursosEventosExtensao.jsf"], #formListaCursosEventosExtensao')) ||
      Boolean(document.querySelector('form[action*="/extensao/viewDadosCursoEvento.jsf"], #corpo table.visualizacao')) ||
      Boolean(document.querySelector('#conteudo table.visualizacao, form[action*="/extensao/Atividade/view.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/extensao/DiscenteExtensao/inscricao_discente.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/extensao/Atividade/form_contato.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/monitoria/ProjetoMonitoria/consultar_projeto.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/monitoria/DiscenteMonitoria/meus_projetos.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/monitoria/RelatorioMonitor/lista.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/monitoria/DocumentosAutenticados/lista_discentes.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/monitoria/ResumoSid/lista_participacoes.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/graduacao/agregador_bolsa/busca.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/projetos/ProjetoBase/tipos_projeto/view_acoes_associadas.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/projetos/PlanoTrabalho/planos_discente.jsf"]')) ||
      window.location.pathname.includes("/projetos/PlanoTrabalho/planos_discente.jsf") ||
      Boolean(document.querySelector('#conteudo form[action*="/projetos/MembroProjeto/projetos_que_participo.jsf"]')) ||
      window.location.pathname.includes("/projetos/MembroProjeto/projetos_que_participo.jsf") ||
      Boolean(document.querySelector('form[action*="/projetos/DeclaracaoCertificado/certificados_declaracoes_discente.jsf"]')) ||
      window.location.pathname.includes("/projetos/DeclaracaoCertificado/certificados_declaracoes_discente.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/circulacao/criarSenhaUsuarioBiblioteca.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/criarSenhaUsuarioBiblioteca.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/circulacao/visualizaMeusEmprestimos.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/visualizaMeusEmprestimos.jsf") ||
      Boolean(document.querySelector('#formularioRenovamaMeusEmprestimos, form[action*="/biblioteca/circulacao/renovaMeusEmprestimos.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/renovaMeusEmprestimos.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/circulacao/emiteHistoricoEmprestimos.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/emiteHistoricoEmprestimos.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervo.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervo.jsf") ||
      Boolean(document.querySelector('#formBuscaInternaArtigos, form[action*="/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervoArtigos.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/buscaInternaAcervoArtigos.jsf") ||
      Boolean(document.querySelector('#formDetalhesMateriaisInterno, form[action*="/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/paginaDetalhesMateriaisInterna.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/processos_tecnicos/pesquisas_acervo/pesquisa_interna/paginaDetalhesMateriaisInterna.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/informacao_referencia/solicitacao_emprestimo/minhasSolicitacoes.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/solicitacao_emprestimo/minhasSolicitacoes.jsf") ||
      Boolean(document.querySelector('#formMeuPerfilDeInteresse, form[action*="/biblioteca/disseminacao_seletiva_informacao/listaMeuPerfilDeInteresse.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/disseminacao_seletiva_informacao/listaMeuPerfilDeInteresse.jsf") ||
      Boolean(document.querySelector('#formVerificaSituacaoUsario, form[action*="/biblioteca/circulacao/verificaSituacaoUsuarioBiblioteca.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/verificaSituacaoUsuarioBiblioteca.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/circulacao/paginaMostraInforamacoesVinculosUsuario.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/paginaMostraInforamacoesVinculosUsuario.jsf") ||
      Boolean(document.querySelector('#formVisualizarPoliticaPolitica, form[action*="/biblioteca/circulacao/paginaMostraInformacoesPoliticasEmprestimos.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/circulacao/paginaMostraInformacoesPoliticasEmprestimos.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/minhasSolicitacoes.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/normalizacao_catalogacao/minhasSolicitacoes.jsf") ||
      Boolean(document.querySelector('#formSolicitaNormalizacao, form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoNormalizacao.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoNormalizacao.jsf") ||
      Boolean(document.querySelector('#formSolicitaCatalogacao, form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoCatalogacao.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoCatalogacao.jsf") ||
      Boolean(document.querySelector('#formSolicitaAgendamento, form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoOrientacao.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/normalizacao_catalogacao/novaSolicitacaoOrientacao.jsf") ||
      Boolean(document.querySelector('#formPesquisaMaterialMovimentacao, form[action*="/biblioteca/informacao_referencia/outras_operacoes/paginaListaMinhasSolicitacoesEmprestimosEntreBibliotecas.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/outras_operacoes/paginaListaMinhasSolicitacoesEmprestimosEntreBibliotecas.jsf") ||
      Boolean(document.querySelector('form[action*="/biblioteca/informacao_referencia/normalizacao_catalogacao/minhasSolicitacoesOrientacao.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/informacao_referencia/normalizacao_catalogacao/minhasSolicitacoesOrientacao.jsf") ||
      Boolean(document.querySelector("#relatorio-paisagem-container")) ||
      Boolean(document.querySelector("#relatorio-container")) ||
      Boolean(document.querySelector('form[action*="/diplomas/diploma_digital/lista.jsf"]')) ||
      window.location.pathname.includes("/diplomas/diploma_digital/lista.jsf") ||
      Boolean(document.querySelector('form[action*="/diplomas/documentos_diploma/form_solicitacao_discente.jsf"]')) ||
      window.location.pathname.includes("/diplomas/documentos_diploma/form_solicitacao_discente.jsf") ||
      Boolean(document.querySelector('#formListaTermosAutorizacaoPublicacoes, form[action*="/biblioteca/publicacoes_academicas/listaPublicacoesAcademicasDiscente.jsf"]')) ||
      window.location.pathname.includes("/biblioteca/publicacoes_academicas/listaPublicacoesAcademicasDiscente.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/solicitacao_reposicao_prova/lista_turmas.jsf"]')) ||
      window.location.pathname.includes("/graduacao/solicitacao_reposicao_prova/lista_turmas.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/solicitacao_reposicao_prova/lista.jsf"]')) ||
      window.location.pathname.includes("/graduacao/solicitacao_reposicao_prova/lista.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/registro_atividade_autonoma/lista.jsf"]')) ||
      window.location.pathname.includes("/graduacao/registro_atividade_autonoma/lista.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/matricula/plano_matricula/plano.jsf"]')) ||
      window.location.pathname.includes("/graduacao/matricula/plano_matricula/plano.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/solicitacao_ensino_individual/lista.jsf"]')) ||
      window.location.pathname.includes("/graduacao/solicitacao_ensino_individual/") ||
      Boolean(document.querySelector('form[action*="/graduacao/matricula/turmas_analisadas.jsf"]')) ||
      window.location.pathname.includes("/graduacao/matricula/turmas_analisadas.jsf") ||
      Boolean(document.querySelector('form[action*="/portais/discente/turmas.jsf"]')) ||
      window.location.pathname.includes("/portais/discente/turmas.jsf") ||
      Boolean(document.querySelector('#formDiscente, form[action*="/graduacao/discente/dados_discente.jsf"]')) ||
      window.location.pathname.includes("/graduacao/discente/dados_discente.jsf") ||
      Boolean(document.querySelector('form[action*="/estagio/oferta_estagio/lista.jsf"]')) ||
      window.location.pathname.includes("/estagio/oferta_estagio/lista.jsf") ||
      Boolean(document.querySelector('form[action*="/estagio/convenio_estagio/lista.jsf"]')) ||
      window.location.pathname.includes("/estagio/convenio_estagio/lista.jsf") ||
      Boolean(document.querySelector('form[action*="/estagio/estagio/form.jsf"]')) ||
      window.location.pathname.includes("/estagio/estagio/form.jsf") ||
      Boolean(document.querySelector('form#formListaEditais, form[action*="/relacoes_internacionais/edital_mobilidade/lista.jsf"]')) ||
      window.location.pathname.includes("/relacoes_internacionais/edital_mobilidade/lista.jsf") ||
      Boolean(document.querySelector('form#busca[action*="/relacoes_internacionais/inscricao_mobilidade/list.jsf"], form[action*="/relacoes_internacionais/inscricao_mobilidade/list.jsf"]')) ||
      window.location.pathname.includes("/relacoes_internacionais/inscricao_mobilidade/list.jsf") ||
      Boolean(document.querySelector('form#formulario[action*="/cv/buscar_comunidade.jsf"], form[action*="/cv/buscar_comunidade.jsf"]')) ||
      window.location.pathname.includes("/cv/buscar_comunidade.jsf") ||
      Boolean(document.querySelector('form[action*="/cv/visualizar_comunidades.jsf"]')) ||
      window.location.pathname.includes("/cv/visualizar_comunidades.jsf") ||
      Boolean(document.querySelector('#conteudo #wrapper #menuComunidade, form[action*="/cv/principal.jsf"]')) ||
      window.location.pathname.includes("/cv/principal.jsf") ||
      Boolean(document.querySelector('form#formDenuncia, form[action*="/ensino/aviso_falta/discente/form.jsf"]')) ||
      window.location.pathname.includes("/ensino/aviso_falta/discente/form.jsf") ||
      Boolean(document.querySelector('#conteudo form[action*="/ensino/trancamento_matricula/solicitacao.jsf"]:not([id*="form_menu_discente"]):not([name*="form_menu_discente"])')) ||
      window.location.pathname.includes("/ensino/trancamento_matricula/solicitacao.jsf") ||
      Boolean(document.querySelector('#conteudo form[action*="/ensino/trancamento_programa/lista_trancamentos.jsf"]:not([id*="form_menu_discente"]):not([name*="form_menu_discente"])')) ||
      window.location.pathname.includes("/ensino/trancamento_programa/lista_trancamentos.jsf") ||
      Boolean(document.querySelector('form#formValidaEmail, form[action*="/graduacao/valida_email/lista_valida_email.jsf"]')) ||
      window.location.pathname.includes("/graduacao/valida_email/lista_valida_email.jsf") ||
      Boolean(document.querySelector('form#novaPergunta, form[action*="/geral/atendimento_aluno/form.jsf"]')) ||
      window.location.pathname.includes("/geral/atendimento_aluno/form.jsf") ||
      Boolean(document.querySelector('form[action*="/geral/discente/criar_senha_mobile.jsf"]')) ||
      window.location.pathname.includes("/geral/discente/criar_senha_mobile.jsf") ||
      Boolean(document.querySelector('form[action*="/avaliacao/calendario/lista.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/avaliacao/calendario/lista_anterior.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/avaliacao/relatorios/departamento.jsf"]')) ||
      Boolean(document.querySelector('form[action*="/avaliacao/observacoes_turma_discente.jsf"]')) ||
      window.location.pathname.includes("/avaliacao/calendario/lista") ||
      window.location.pathname.includes("/avaliacao/relatorios/departamento.jsf") ||
      window.location.pathname.includes("/avaliacao/observacoes_turma_discente.jsf") ||
      Boolean(document.querySelector('form[action*="/ensino/discente/lista_documentos.jsf"]')) ||
      window.location.pathname.includes("/ensino/discente/lista_documentos.jsf") ||
      Boolean(document.querySelector('form#listagem[action*="/graduacao/ForumCurso/listar.jsf"], form[action*="/graduacao/ForumCurso/listar.jsf"]')) ||
      window.location.pathname.includes("/graduacao/ForumCurso/listar.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/ForumCurso/novo.jsf"]')) ||
      window.location.pathname.includes("/graduacao/ForumCurso/novo.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/ForumCurso/mostrar.jsf"]')) ||
      window.location.pathname.includes("/graduacao/ForumCurso/mostrar.jsf") ||
      Boolean(document.querySelector('form[action*="/nee/solicitacaoApoioNee/apresentacao_termos.jsf"]')) ||
      window.location.pathname.includes("/nee/solicitacaoApoioNee/apresentacao_termos.jsf") ||
      Boolean(document.querySelector('form[action*="/nee/solicitacaoApoioNee/form_contato.jsf"]')) ||
      window.location.pathname.includes("/nee/solicitacaoApoioNee/form_contato.jsf") ||
      Boolean(document.querySelector('form#formBusca[action*="/prodocente/acervo_digital.jsf"], form[action*="/prodocente/acervo_digital.jsf"]')) ||
      window.location.pathname.includes("/prodocente/acervo_digital.jsf") ||
      Boolean(document.querySelector('form#formulario[action*="/stricto/banca_pos/consulta_defesas.jsf"], form[action*="/stricto/banca_pos/consulta_defesas.jsf"]')) ||
      window.location.pathname.includes("/stricto/banca_pos/consulta_defesas.jsf") ||
      Boolean(document.querySelector('form#listagem[action*="/stricto/banca_pos/view_defesas.jsf"], form[action*="/stricto/banca_pos/view_defesas.jsf"]')) ||
      window.location.pathname.includes("/stricto/banca_pos/view_defesas.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/psicologia/requisicao/lista_grupo.jsf"]')) ||
      window.location.pathname.includes("/sae/psicologia/requisicao/lista_grupo.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/psicologia/processo_formacao/view.jsf"]')) ||
      window.location.pathname.includes("/sae/psicologia/processo_formacao/view.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/psicologia/requisicao/confirmar.jsf"]')) ||
      window.location.pathname.includes("/sae/psicologia/requisicao/confirmar.jsf") ||
      Boolean(document.querySelector('form#form[action*="/sae/atendimentoMedico/discenteMedicoSolicitacao/form.jsf"], form[action*="/sae/atendimentoMedico/discenteMedicoSolicitacao/form.jsf"]')) ||
      window.location.pathname.includes("/sae/atendimentoMedico/discenteMedicoSolicitacao/form.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/cadastro_unico/adesao/adesoes_discente.jsf"]')) ||
      Boolean(document.querySelector('#conteudo table[id$="dataTableQuestionario"], #conteudo table[id$="tabelaDocumentos"]')) ||
      window.location.pathname.includes("/sae/cadastro_unico/adesao/adesoes_discente.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/cadastro_unico/adesao/aprensentacao_programa.jsf"]')) ||
      window.location.pathname.includes("/sae/cadastro_unico/adesao/aprensentacao_programa.jsf") ||
      Boolean(document.querySelector('form#formConfirmacaoMatricula[action*="/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf"], form[action*="/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf"]')) ||
      window.location.pathname.includes("/sae/DeclaracaoNaoAcumuloBolsas/declaracao.jsf") ||
      Boolean(document.querySelector('form#formAviso[action*="/sae/BolsaAuxilio/solicitacao.jsf"], form[action*="/sae/BolsaAuxilio/solicitacao.jsf"]')) ||
      window.location.pathname.includes("/sae/BolsaAuxilio/solicitacao.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/BolsaAuxilio/acompanhamento.jsf"]')) ||
      window.location.pathname.includes("/sae/BolsaAuxilio/acompanhamento.jsf") ||
      Boolean(document.querySelector('form[action*="/sae/desbloqueioAcessoRU/acompanhar_solicitacao.jsf"]')) ||
      window.location.pathname.includes("/sae/desbloqueioAcessoRU/acompanhar_solicitacao.jsf") ||
      Boolean(document.querySelector('form#form[action*="/extrator/lista_publica.jsf"], form[action*="/extrator/lista_publica.jsf"]')) ||
      window.location.pathname.includes("/extrator/lista_publica.jsf") ||
      Boolean(document.querySelector('form[action*="/geral/mesario_voluntario/form.jsf"]')) ||
      window.location.pathname.includes("/geral/mesario_voluntario/form.jsf") ||
      Boolean(document.querySelector('form#busca[action*="/geral/curso/busca_geral.jsf"], form[action*="/geral/curso/busca_geral.jsf"]')) ||
      window.location.pathname.includes("/geral/curso/busca_geral.jsf") ||
      Boolean(document.querySelector('form#formBuscaUnidade[action*="/geral/unidade/busca_geral.jsf"], form[action*="/geral/unidade/busca_geral.jsf"]:not(#form_menu_discente), form[action*="/geral/unidade/resumo.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/geral/unidade/busca_geral.jsf") ||
      window.location.pathname.includes("/geral/unidade/resumo.jsf") ||
      Boolean(document.querySelector('form#formBusca[action*="/geral/componente_curricular/busca_geral.jsf"], form[action*="/geral/componente_curricular/busca_geral.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/geral/componente_curricular/busca_geral.jsf") ||
      Boolean(document.querySelector('form#formBusca[action*="/graduacao/componente/lista.jsf"], form[action*="/graduacao/componente/lista.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/graduacao/componente/lista.jsf") ||
      Boolean(document.querySelector('form[action*="/graduacao/componente_graduacao/view.jsf"]')) ||
      window.location.pathname.includes("/graduacao/componente_graduacao/view.jsf") ||
      Boolean(document.querySelector('form#busca[action*="/graduacao/curriculo/lista.jsf"], form[action*="/graduacao/curriculo/lista.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/geral/estrutura_curricular/busca_geral.jsf") ||
      window.location.pathname.includes("/graduacao/curriculo/lista.jsf") ||
      Boolean(document.querySelector('form#formulario[action*="/geral/estrutura_curricular/resumo.jsf"]')) ||
      window.location.pathname.includes("/geral/estrutura_curricular/resumo.jsf") ||
      Boolean(document.querySelector('form#form[action*="/ensino/turma/busca_turma.jsf"], form[action*="/ensino/turma/busca_turma.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/ensino/turma/busca_turma.jsf") ||
      Boolean(document.querySelector('form#formulario[action*="/ensino/inscricao_atividade_campo/filtro_atividade.jsf"], form[action*="/ensino/inscricao_atividade_campo/filtro_atividade.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/ensino/inscricao_atividade_campo/filtro_atividade.jsf") ||
      Boolean(document.querySelector('form#form[action*="/administracao/calendario_academico/consulta.jsf"], form[action*="/administracao/calendario_academico/consulta.jsf"]:not(#form_menu_discente), form[action*="/administracao/calendario_academico/view.jsf"]:not(#form_menu_discente)')) ||
      window.location.pathname.includes("/administracao/calendario_academico/consulta.jsf") ||
      window.location.pathname.includes("/administracao/calendario_academico/view.jsf") ||
      window.location.pathname.includes("/extensao/PlanoTrabalho/planos_discente.jsf") ||
      window.location.pathname.includes("/extensao/DiscenteExtensao/atividades_discente.jsf") ||
      window.location.pathname.includes("/extensao/RelatorioBolsistaExtensao/lista.jsf") ||
      window.location.pathname.includes("/extensao/DocumentosAutenticados/lista.jsf") ||
      window.location.pathname.includes("/extensao/areaInternaCursosEventosExtensao.jsf") ||
      window.location.pathname.includes("/extensao/viewDadosCursoEvento.jsf") ||
      window.location.pathname.includes("/monitoria/ProjetoMonitoria/consultar_projeto.jsf") ||
      window.location.pathname.includes("/monitoria/DiscenteMonitoria/meus_projetos.jsf") ||
      window.location.pathname.includes("/monitoria/RelatorioMonitor/lista.jsf") ||
      window.location.pathname.includes("/monitoria/DocumentosAutenticados/lista_discentes.jsf") ||
      window.location.pathname.includes("/monitoria/ResumoSid/lista_participacoes.jsf") ||
      window.location.pathname.includes("/graduacao/agregador_bolsa/busca.jsf"));
  const isDiscentePortal = !isAvaRoute && !hasAvaStructure && !isInternalSubpage && (
    window.location.pathname.includes("/portais/discente/") ||
    window.location.pathname.includes("/verPortalDiscente.do") ||
    document.querySelector("#portal-docente") !== null
  );
  if (!isDiscentePortal) return;

  // Guarda de execução única
  if (!document.body || document.body.classList.contains("sigaa-ux-discente-active")) return;

  document.body.classList.add("sigaa-ux-discente-active");
  document.documentElement.classList.add("sigaa-ux-document");

  const { safeQuery, addClass } = SigaaUX.DOM;
  const { makeIcon } = SigaaUX.Icons;

  // ── Viewport responsivo ───────────────────────────────────────────────────
  // A página original não declara meta viewport; sem ela, navegadores móveis
  // usam layout amplo e ignoram breakpoints.
  let viewport = document.querySelector('meta[name="viewport"]');
  if (!viewport && document.head) {
    viewport = document.createElement("meta");
    viewport.name = "viewport";
    document.head.appendChild(viewport);
  }
  if (viewport) viewport.content = "width=device-width, initial-scale=1, minimum-scale=1, viewport-fit=cover";

  // ── 1. Cabeçalho institucional ────────────────────────────────────────────
  // Mantém os elementos e links originais; acrescenta marca visual e semântica.
  const systemHeader = safeQuery("#info-sistema");
  if (systemHeader) {
    systemHeader.classList.add("sigaa-ux-system-header");
    const title    = systemHeader.querySelector("h1");
    const subtitle = systemHeader.querySelector("h3");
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

    const tools = systemHeader.querySelector(".dir");
    if (tools) {
      tools.classList.add("sigaa-ux-header-tools");
      tools.setAttribute("aria-label", "Acessibilidade e sessão");
      tools.querySelectorAll("span.acessibilidade").forEach((item) => {
        item.classList.add("sigaa-ux-accessibility-tools");
      });
      const exitLink = tools.querySelector(".sair-sistema a");
      if (exitLink) exitLink.classList.add("sigaa-ux-exit-link");
    }
  }

  // ── 2. Painel do usuário ──────────────────────────────────────────────────
  // Identificação do estudante e ações rápidas com ícones do namespace Icons.
  const userPanel = safeQuery("#painel-usuario");
  if (userPanel) userPanel.classList.add("sigaa-ux-user-panel");

  const userInfo = safeQuery("#info-usuario");
  if (userInfo) {
    userInfo.classList.add("sigaa-ux-user-info");
    const name     = userInfo.querySelector(".usuario");
    const unit     = userInfo.querySelector(".unidade");
    const semester = userInfo.querySelector(".periodo-atual");
    if (name)     name.classList.add("sigaa-ux-user-name");
    if (unit)     unit.classList.add("sigaa-ux-user-unit");
    if (semester) semester.classList.add("sigaa-ux-semester");
  }

  const userMenu = safeQuery("#menu-usuario");
  if (userMenu) {
    userMenu.classList.add("sigaa-ux-user-actions");
    const list = userMenu.querySelector("ul");
    if (list) {
      list.setAttribute("aria-label", "Ações rápidas do usuário");

      // Mapeamento de rótulo → chave de ícone (SigaaUX.Icons)
      const quickIcons = {
        "módulos":        "app",
        "cx. postal":     "mail",
        "abrir chamado":  "clipboard",
        "menu discente":  "graduation",
        "alterar senha":  "shield"
      };

      list.querySelectorAll(":scope > li").forEach((item) => {
        item.classList.add("sigaa-ux-user-action");
        const link = item.querySelector("a");
        if (link) {
          link.classList.add("sigaa-ux-user-action-link");
          const label      = (link.textContent || "").replace(/\s+/g, " ").trim();
          const normalized = label.toLowerCase().replace(/\s*\(\d+\)\s*$/, "");
          if (!link.querySelector(".sigaa-ux-user-action-icon")) {
            link.prepend(makeIcon(quickIcons[normalized] || "file", "sigaa-ux-user-action-icon"));
          }
          link.setAttribute("aria-label", label);
        }
      });
    }
  }

  // ── 3. Navegação acadêmica ────────────────────────────────────────────────
  // Os módulos de menu (MenuControls, MenuKeyboard, MenuObserver) estão
  // carregados antes deste arquivo; aqui apenas os ativamos.
  const menuDropdown = safeQuery("#menu-dropdown");
  if (menuDropdown) {
    menuDropdown.classList.add("sigaa-ux-academic-nav");
    menuDropdown.setAttribute("role", "navigation");
    menuDropdown.setAttribute("aria-label", "Navegação acadêmica");

    const hasGlobalTree = Boolean(SigaaUX.MenuSearch && SigaaUX.MenuSearch.getTree().length > 0);
    if (!hasGlobalTree) {
      SigaaUX.MenuControls.prepareMenu(document);
      SigaaUX.MenuKeyboard.initKeyboard();
      SigaaUX.MenuObserver.initObserver(menuDropdown);
      if (SigaaUX.MenuSearch) {
        SigaaUX.MenuSearch.initDesktopSearch(menuDropdown);
      }
    }
  }

  // ── 4. Regiões de conteúdo ────────────────────────────────────────────────
  const profile = safeQuery("#perfil-docente");
  const main    = safeQuery("#main-docente");
  const footer  = safeQuery("#rodape");
  addClass(profile, "sigaa-ux-profile-region");
  addClass(main,    "sigaa-ux-main-region");
  addClass(footer,  "sigaa-ux-discente-footer");

  // ── 5. Área principal — enriquecimento semântico das seções ──────────────
  if (window.SigaaUX.DiscenteSections) {
    window.SigaaUX.DiscenteSections.enrichMainSections(main);
  }

  // ── 6. Barra lateral e data-labels das tabelas ───────────────────────────
  if (window.SigaaUX.DiscenteProfile) {
    window.SigaaUX.DiscenteProfile.enrichProfile(profile, main);
  }

  // ── 7. Inicialização da navegação mobile ─────────────────────────────────
  // Inicializa o sistema de navegação mobile/tablet quando disponível.
  // O módulo MobileNav detecta internamente se deve ativar (by viewport width).
  if (window.SigaaUX && window.SigaaUX.MobileNav) {
    window.SigaaUX.MobileNav.init();
  }
})();
