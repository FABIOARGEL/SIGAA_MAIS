# Changelog

As alterações relevantes do produto são registradas aqui. O histórico de commits anteriores não foi incluído no ZIP de origem; este arquivo não tenta reconstruir alterações que não podem ser verificadas.

Formato inspirado em Keep a Changelog. A versão executável continua sendo a declarada no `manifest.json`.

## [0.0.2] — Correção de integração da Turma Virtual

### Corrigido

- O módulo AVA agora identifica o Ambiente da Disciplina pela estrutura DOM, mesmo quando a barra de endereço permanece em `/sigaa/portais/discente/discente.jsf`.
- O content script da rota AVA alcança frames correspondentes (`all_frames: true`).
- Os módulos Portal do Discente e navegação mobile deixam de modificar o cabeçalho/painel de ações quando a estrutura da Turma Virtual está presente.
- A fixture Chromium passou a reproduzir o conflito entre a URL do Portal e o DOM da Turma Virtual.

## [0.0.4] — Layout desktop em três áreas e mobile vertical

### Alterado

- Desktop passa a organizar a Turma Virtual em três áreas explícitas: navegação esquerda, conteúdo central e painel acadêmico direito.
- Mobile passa a usar uma única coluna vertical; o menu esquerdo é a única gaveta off-canvas e o painel acadêmico direito permanece no fluxo abaixo do conteúdo.
- Última notícia, tópicos de aula e painéis SimpleTogglePanel recebem estados recolhíveis no mobile, preservando os controles RichFaces existentes.
- Categorias do menu e cabeçalhos dos painéis recebem ícones SVG inline consistentes.
- Conteúdo programático recebe título e descrição de seção sem inventar informações acadêmicas.
- Ações de recolher/expandir o menu e o painel do desktop controlam as classes de layout da extensão, mantendo os formulários originais intactos.

### Validação

- `python tests/run-ava-regression.py`: aprovado; cobre grid desktop em três áreas, accordions mobile, gaveta do menu, overlay, Escape/retorno de foco, painéis RichFaces, SVGs, formulários e DOM dinâmico.
- `python tests/run-menu-navigation-regression.py`: aprovado; regressão do menu acadêmico em larguras mobile e desktop e navegação por teclado.
- `node scripts/validate-project.mjs`: aprovado; manifesto, 38 referências JS/CSS, sintaxe dos 15 arquivos JavaScript e 84 links locais.
- Prévia Chromium com o HTML real fornecido: conferidos 17 tópicos, 6 painéis laterais, grid 3-colunas desktop, menu mobile, fluxo vertical do painel direito e ausência de overflow horizontal entre 320 e 980 CSS px. Os scripts remotos do SIGAA foram omitidos nessa prévia.

### Limites

- Não houve teste em sessão autenticada da UFOPA. jQuery UI Layout real, submissões JSF/AJAX, modais, uploads, impressão e componentes PrimeFaces/RichFaces em execução precisam ser confirmados no SIGAA.

## [0.0.3] — Redesign responsivo da Turma Virtual

### Adicionado e melhorado

- Menu hambúrguer integrado ao cabeçalho: recolhe a coluna esquerda no desktop e abre uma gaveta lateral com overlay no mobile.
- Painel acadêmico direito disponível como gaveta mobile independente, com fechamento por botão, overlay ou `Escape`, retorno de foco e bloqueio de rolagem de fundo.
- Reorganização responsiva do conteúdo e ocultação dos separadores/resizers do jQuery UI Layout em viewports até 980 CSS px.
- Substituição por SVG inline dos ícones identificados no HTML de referência: setas de painéis, PDF, tarefa e ações de e-mail. O PNG de fechar modal mantém seu nó original e handler RichFaces, com SVG sobreposto; indicadores GIF de AJAX/carregamento são preservados.
- Regressão Chromium ampliada para gavetas, overlay, menus por teclado, ícones, handlers preservados, resizers mobile, breakpoints e recolhimento desktop com geometria simulada.

### Preservado

- Manifest V3, hosts, rotas e permissões existentes.
- Formulários, actions, métodos, links, handlers JSF/RichFaces/PrimeFaces e componentes acadêmicos originais.
- Fluxos existentes de Login e Portal do Discente; a identificação do AVA continua baseada na estrutura DOM e não apenas na URL.

### Validação e limites

- `node scripts/validate-project.mjs`: aprovado.
- `python tests/run-ava-regression.py`: aprovado com fixture Chromium sintética.
- O HTML real fornecido foi usado para montar uma prévia estática do conteúdo e conferir os seletores/ícones. Os scripts externos do SIGAA foram removidos nessa prévia.
- Sessão autenticada da UFOPA, jQuery UI Layout real, AJAX/JSF, modais, uploads, impressão e regressão real do Login/Portal: pendentes.

## [Unreleased] — Fundação do projeto

### Adicionado

- Padrão universal de desenvolvimento de páginas.
- Workflow de desenvolvimento e convenções Git.
- Estrutura de contribuição comunitária: Código de Conduta, Política de Segurança, templates de Issues e Pull Request.
- Documentação consolidada de arquitetura, requisitos, Design System, testes, compatibilidade, privacidade e roadmap.
- Registros ADR para as decisões de organização desta fundação.
- Orientações para páginas, decisões arquiteturais e testes futuros.

### Corrigido

- Navegação por teclado do menu principal: ao chegar a uma categoria usando Tab, o submenu correspondente é revelado e permanece aberto enquanto o foco estiver na categoria ou dentro do submenu; ArrowDown/Enter entram na primeira opção.
- Proteção contra o fechamento tardio do JSCookMenu enquanto a navegação por teclado mantém a categoria ativa, com liberação ao sair do grupo ou retornar ao mouse.
- Aberturas assíncronas obsoletas são descartadas quando o foco já avançou para outra categoria, evitando reabrir submenus anteriores durante sequências rápidas de Tab.
- Navegação por mouse preservada; associação entre categoria e submenu continua baseada no vínculo explícito, não em índices.

### Alterado

- README e índice da documentação alinhados ao estado real do pacote.
- Documentos de requisitos e arquitetura consolidados em fontes oficiais únicas.
- Roadmap reorganizado por objetivos de maturidade, sem sequência fixa de páginas.
- Inventário de cobertura atualizado para refletir evidências e limites da cópia auditada.

### Removido

- Diretórios antigos `content/` e `styles/`, sem referências ativas encontradas; os caminhos carregados pelo manifesto em `src/` foram preservados.
- Documentos redundantes ou contraditórios substituídos pelas fontes oficiais consolidadas.

### Não alterado

- `manifest.json` e versão `0.0.1`.
- CSS ativo em `src/`.
- Domínios, rotas, permissões e ordem dos content scripts.
- Comportamentos existentes do Login e do Portal do Discente.

## [0.0.1] — Versão de referência

Versão encontrada em `manifest.json` no pacote de origem. O histórico de alterações funcionais anteriores não foi fornecido.
