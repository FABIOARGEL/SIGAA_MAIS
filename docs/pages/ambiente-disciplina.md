# Ambiente da Disciplina — Turma Virtual

- Instalação: UFOPA
- Perfil: Discente (referência DOM fornecida)
- Host: `sigaa.ufopa.edu.br`
- Rota observada: `/sigaa/ava/index.jsf`
- Data da observação: 15/11/2026
- Status: Redesign 0.0.4 implementado no código; fixture Chromium e prévia com HTML observado aprovadas; validação em sessão autenticada pendente

## Objetivo e tarefa do usuário

Acessar o ambiente de uma disciplina, navegar pelos grupos da Turma Virtual, consultar tópicos e materiais das aulas e visualizar os painéis acadêmicos associados à turma.

## Evidências e problemas

A descoberta foi feita a partir do HTML fornecido junto à solicitação. O documento apresenta cabeçalho institucional, identificação de usuário/semestre, identificação da turma, menu RichFaces, conteúdo central em `formAva` e painel lateral com estatísticas e blocos de notícias, enquete, atividades, avaliações e fóruns.

A amostra contém dados acadêmicos e identificadores de sessão/formulário. Esses valores não foram copiados para a fixture; o teste utiliza marcação sintética e anonimizada.

## Estrutura DOM e dependências

Marcadores estruturais observados:

- `#baseLayout` — contêiner controlado pelo layout legado.
- `#cabecalho`, `#info-sistema`, `#painelDadosUsuario`, `#nomeTurma`, `#menuTurmaVirtual` — cabeçalho e contexto da disciplina.
- `form#formMenu` / `#barraEsquerda` — menu RichFaces (`.rich-panelbar-interior`, `.rich-panelbar-header`, `.rich-panelbar-content-exterior`).
- `#barraDireita` — painéis `SimpleTogglePanel` (`.rich-stglpanel`, `.rich-stglpanel-header`, `.rich-stglpanel-body`).
- `#conteudo` / `#scroll-wrapper` / `form#formAva` — conteúdo central e chamadas AJAX.
- `.topico-aula`, `.titulo`, `.conteudotopico`, `.item`, `.descricao-item` — tópicos, conteúdo e materiais.
- `#ultimaNoticia` — bloco de notícia no conteúdo principal.
- `#rodape` — rodapé institucional.

Dependências legadas identificadas no HTML: JSF/MyFaces, RichFaces 3.3.3, PrimeFaces, jQuery/jQuery UI Layout, scripts de turma virtual, A4J AJAX e componentes de painel. A configuração do manifesto permanece restrita ao host UFOPA.

## Comportamento original a preservar

- `formTurma`, `formMenu`, `formAcoesTurma`, `formAva` e formulários auxiliares mantêm seus métodos, actions, campos ocultos e submissões.
- Links e handlers `onclick` originais permanecem nos elementos.
- O clique dos cabeçalhos RichFaces e `SimpleTogglePanel` continua sendo o mecanismo de expansão/recolhimento.
- Atualizações A4J/RichFaces dentro dos formulários são observadas apenas para reaplicar classes e semântica.
- Conteúdo rico, tabelas, modais, uploads e componentes acadêmicos continuam pertencendo ao SIGAA.

## Requisitos e critérios de aceite

- Ativar quando os marcadores DOM específicos da Turma Virtual estiverem presentes; a rota direta é `/sigaa/ava/index.jsf`, mas a URL principal também pode permanecer no Portal do Discente.
- Não depender de IDs JSF gerados como seletores permanentes.
- Não recriar ações acadêmicas, campos ou estados.
- Reaplicar decoração em nós adicionados por AJAX sem duplicar listeners.
- Manter menu e painel laterais acessíveis por teclado e utilizáveis em telas estreitas.
- Escopar estilos ao estado `body.sigaa-ux-ava-active`.

## Solução implementada

O módulo independente `src/pages/ava/` identifica a estrutura real, reutiliza `SigaaUX.DOM`, `SigaaUX.Icons` e os tokens globais, aplica classes ao cabeçalho, navegação, conteúdo e painéis, melhora a semântica/teclado dos cabeçalhos expansíveis e observa atualizações DOM para reaplicar a decoração sem duplicar componentes.

Na versão 0.0.4, o desktop usa três áreas explícitas: menu de navegação à esquerda, conteúdo principal ao centro e painel acadêmico à direita. As três colunas permanecem visíveis, sem mover nós de formulário nem substituir handlers do SIGAA; os atalhos de recolher colunas não são exibidos no desktop. No mobile, a página vira uma única coluna vertical: o cabeçalho apresenta a marca e o botão hambúrguer; somente o menu esquerdo abre como gaveta off-canvas com overlay; notícia, tópicos de aula e painéis acadêmicos ficam no fluxo vertical em cartões recolhíveis. O painel direito deixa de ser uma segunda gaveta e passa para depois do conteúdo principal. A gaveta fecha por botão, clique no overlay ou `Escape`, devolvendo o foco ao acionador. Até 980 CSS px, os resizers/separadores do jQuery UI Layout são ocultados e não há rolagem horizontal nos breakpoints verificados. O CSS da extensão controla a composição em grid, enquanto o JSF/RichFaces mantém a propriedade dos formulários e das ações acadêmicas.

No desktop, o cabeçalho do AVA segue o padrão visual do Portal do Discente: faixa institucional escura em largura total, marca de 42 px, título de 17 px com subtítulo, ferramentas de sessão em pílulas e barra de identidade branca com nome, unidade, semestre em pílula, identificação da turma e atalhos em pílulas de 36 px com ícones SVG de 16 px.

Os ícones PNG identificados como elementos de interface (setas de painéis, PDF, tarefa, ações de e-mail e atalhos do cabeçalho — início, imprimir, listar, configurações, trocar de turma e voltar) são apresentados como SVGs inline. O nó original do ícone de fechar modal é mantido para preservar handlers RichFaces, com SVG sobreposto; GIFs de indicador AJAX e carregamento permanecem inalterados por serem feedback funcional. Nos atalhos do cabeçalho, o SVG é inserido no próprio `span.ui-icon` do botão jQuery UI e o plano de fundo do sprite é removido, preservando `onclick`, links e submits originais.

Não foi encontrado no cabeçalho da amostra um campo explícito de professor. O módulo não inventa nem injeta essa informação: os dados exibidos continuam sendo os campos que o SIGAA efetivamente fornece.

## Arquivos afetados

- `manifest.json` — rota direta AVA, injeção em frames correspondentes e carregamento estrutural na rota do Portal.
- `src/pages/discente/discente.js` — guarda para não aplicar o tema do Portal sobre a Turma Virtual.
- `src/pages/discente/mobile-nav.js` — guarda para não construir o cabeçalho/drawer mobile sobre a Turma Virtual.
- `src/pages/ava/ava.js` e `src/pages/ava/ava.css` — módulo isolado da Turma Virtual.
- `src/styles/base.css` — limite de mídia também para AVA.
- `src/shared/icons.js` — símbolos SVG de fechar, documento PDF, tarefa e atalhos do cabeçalho (início, imprimir, atualizar, configurações, trocar de turma e voltar).
- `tests/ava-regression.html` e `tests/run-ava-regression.py` — fixture anonimizada e teste Chromium do grid desktop em três áreas, accordions mobile, menu off-canvas, SVGs, handlers e breakpoints.
- `docs/pages/ambiente-disciplina.md`, `docs/PAGE-COVERAGE.md`, `docs/CURRENT-STATE.md`, `docs/TESTING.md`, `docs/COMPATIBILITY.md`, `README.md` e `CHANGELOG.md` — documentação e cobertura.

## Testes executados

- `node scripts/validate-project.mjs` — manifesto, referências de arquivos, sintaxe dos scripts e links locais.
- `python tests/run-ava-regression.py` — Chromium: identificação por DOM com pathname do Portal; três áreas no desktop; uma coluna mobile; menu off-canvas; overlay; Escape/retorno de foco; notícia, tópicos e painéis em accordion; navegação RichFaces por teclado; handlers e formulário originais; DOM dinâmico; SVGs; resizers ocultos; larguras de 320 a 980 px.
- `python tests/run-menu-navigation-regression.py` — regressão do menu acadêmico em viewports mobile/desktop, teclado, mouse e corridas de foco.
- Prévia local Chromium do HTML real fornecido — conferência de 17 tópicos e 6 painéis acadêmicos; não carrega os scripts remotos do SIGAA.

## Limitações e pendências

- O teste do módulo usa fixture sintética e simula o pathname do Portal no browser harness; não executa a sessão autenticada real.
- O ambiente de execução bloqueia navegação HTTP e `file://`; por isso, o runner usa `set_content` e simula o pathname do Portal apenas para exercitar o conflito de contexto. O código da extensão não contém bypass de rota.
- A fixture não carrega o motor jQuery UI Layout nem scripts reais JSF/RichFaces; a prévia do HTML real remove os scripts remotos. O layout de produção, submissões, AJAX, modal, drag-and-drop, impressão e mídia devem ser confirmados em uma sessão autenticada.
- Professor, formatos de avaliações, formulários e variações de conteúdo não devem ser presumidos a partir de uma única captura.
- Testes em Chrome/Edge reais, zoom, leitores de tela, contraste medido e regressão visual de Login/Portal do Discente permanecem pendentes.
- A substituição cobre os ícones rasterizados encontrados como elementos `<img>` no HTML fornecido. Imagens de fundo declaradas em folhas CSS externas do SIGAA não foram auditadas nesta cópia local.


## Compatibilidade com navegação dentro do Portal do Discente

A identificação do Ambiente da Disciplina é feita pela estrutura DOM da Turma Virtual, e não apenas por `window.location.pathname`. Isso cobre tanto a navegação direta para `/sigaa/ava/index.jsf` quanto a apresentação da Turma Virtual no documento do Portal do Discente. O content script da rota AVA também usa `all_frames: true` para alcançar a página quando ela é carregada em um frame correspondente. O decorador do Portal do Discente se abstém de atuar quando encontra a estrutura da Turma Virtual, evitando exibir o painel de ações do portal sobre o cabeçalho da disciplina.
