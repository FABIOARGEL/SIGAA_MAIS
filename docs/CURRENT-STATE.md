# Estado atual do projeto

**Base desta revisão:** `SIGAA-MAIS-correcao-Turma-Virtual-0.0.2(1).zip` e HTML da Turma Virtual recebidos em 16/11/2026, com o redesign responsivo desta release 0.0.4. Este documento descreve esta cópia de trabalho; não representa uma auditoria do repositório remoto nem de versões posteriores.

## Resumo

O SIGAA MAIS é uma extensão Chrome/Edge baseada em Manifest V3, sem processo de build identificado. A implementação carregada pelo manifesto está concentrada em `src/`, com módulos para Login, Portal inicial do Discente, Ambiente da Disciplina e utilitários compartilhados.

A configuração de host e rotas é específica da instalação `sigaa.ufopa.edu.br`. O código foi identificado, mas não foi possível comprovar a operação em uma sessão real do SIGAA a partir deste pacote.

## Funcionalidades e estado de validação

| Área | Evidência no pacote | Estado correto nesta auditoria | O que falta para validar |
|---|---|---|---|
| Login | `src/pages/login/login.js` e `login.css`; rota no manifesto | Implementado no código; validação pendente | Testar campos, envio, links e mensagens em sessão real |
| Portal inicial do Discente | `src/pages/discente/` e rotas no manifesto | Implementado no código; validação pendente | Testar com sessão discente real |
| Ambiente da Disciplina | `src/pages/ava/` e `/sigaa/ava/index.jsf*` / `/sigaa/ava/PerfilUsuarioAva/form.jsf*` | Redesign 0.0.4 implementado; fixture Chromium e prévia local com HTML observado aprovadas; sessão autenticada pendente | Validar jQuery UI Layout, JSF/AJAX, modais, impressão e interações autenticadas |
| Menu acadêmico | `src/pages/discente/menu/` | Implementado no código; validação pendente | Conferir menu real, submenus, teclado e destinos |
| Navegação mobile | `mobile-nav.js`, `mobile-nav.css` e `mobile-content.css` | Implementado no código; validação pendente | Conferir drawer, overlay, foco, Escape e larguras |
| Ajustes de largura | `mobile-width.js` e `tablet.css` | Implementado no código; validação pendente | Medir overflow e verificar diferentes dispositivos |
| Notícias e atualizações | `collapsible.js` e `collapsible.css` | Implementado no código; validação pendente | Validar estados e controles originais |
| Tabela de turmas | `turmas-table.js` e `turmas-table.css` | Implementado no código; validação pendente | Confirmar cabeçalhos, conteúdo e responsividade |
| Tokens, base e acessibilidade | `src/styles/` | Implementado inicialmente | Medir contraste e verificar componentes reais |
| Portal do Docente | Nenhum módulo próprio identificado | Não identificado | Descoberta com acesso legítimo |
| Coordenação/gestão e outros perfis | Nenhum módulo próprio identificado | Não identificado | Descoberta por perfil e instalação |
| Outras instalações | Não há adapter nem host adicional no manifesto | Não configurado | Processo de compatibilidade completo |

## Auditoria estática executada

| Verificação | Resultado |
|---|---|
| Estrutura do ZIP e inventário de arquivos | Concluído |
| JSON de `manifest.json` | Válido |
| Arquivos JS/CSS referenciados no manifesto | 38 referências verificadas; nenhuma ausente |
| Sintaxe dos arquivos JavaScript | `node --check` sem erros na cópia auditada |
| Imports, exports e dependências externas declaradas | Não identificados no código ativo; scripts são carregados em ordem pelo manifesto |
| `package.json` / build pipeline | Ausentes |
| Testes unitários/de integração e fixtures | Testes Chromium do menu e fixture da Turma Virtual (grid de três áreas no desktop, accordions e menu mobile, SVGs e DOM dinâmico); prévia local sobre o HTML observado; sem testes unitários formais |
| CI/workflows automatizados | Não identificados; não há runner de testes configurado |
| Histórico Git (`.git`) | Não incluído no ZIP |
| Arquivo `LICENSE` | Ausente |
| Execução em navegador com fixture | Chromium: menu mobile/overlay, accordions de notícias/tópicos/painéis, grid de três áreas no desktop, SVGs e DOM dinâmico |
| Execução em sessão SIGAA real | Não realizada; permanece pendente |

As verificações estáticas não comprovam comportamento visual, acessibilidade, compatibilidade ou funcionamento em produção.

## Manifesto e superfície de execução

- `manifest_version`: `3`.
- `name`: `SIGAA MAIS`.
- `version`: `0.0.4`.
- Hosts/rotas: padrões explícitos do domínio `sigaa.ufopa.edu.br` para Login, Portal inicial do Discente e Ambiente da Disciplina.
- `permissions` e `host_permissions`: não declaradas no manifesto auditado.
- Content scripts: quatro grupos, incluindo o ajuste de viewport em `document_start` e módulos independentes em `document_idle` para Login, Portal do Discente e Ambiente da Disciplina.
- Service worker, popup e página de opções: não identificados.

## Organização e legado

O manifesto carrega arquivos de `src/`. Os diretórios `content/` e `styles/` continham arquivos divergentes das versões ativas, mas não possuíam referências no manifesto, imports, links de documentação ou referências internas encontradas na busca estática. Foram removidos desta versão reorganizada para eliminar fontes paralelas de código. As decisões estão registradas em `decisions/`.

A estrutura ativa existente de `src/` foi preservada: os módulos de Login e Portal do Discente não foram movidos nem substituídos. Para o Ambiente da Disciplina foram adicionados `src/pages/ava/ava.js` e `ava.css`, além de guards de contexto em `src/pages/discente/discente.js` e `mobile-nav.js`, para impedir que o Portal seja aplicado sobre o DOM da Turma Virtual, e um ajuste de mídia compartilhado em `src/styles/base.css`. A arquitetura Core/Adapters/Features é documentada como evolução futura, não como implementação existente.

## Limitações conhecidas

- Não foi possível testar com uma sessão autenticada ou ambiente real do SIGAA.
- As fixtures do menu e Ambiente da Disciplina são sintéticas/anonimizadas; não representam sessão real nem cobrem todas as dependências legadas.
- A dependência de IDs, classes e comportamentos do DOM da instalação de referência pode causar regressões quando o SIGAA mudar.
- O manifesto não configura outras instituições.
- Parte dos tokens e nomes internos ainda carrega referências herdadas (`SigaaUX` e `sigaa-ux-`).
- Não há licença definida; a publicação como open source depende de decisão do mantenedor.

## Pendências reais

1. Validar Login, Portal do Discente e Ambiente da Disciplina em sessão real e registrar evidências anonimizadas.
2. Exercitar o jQuery UI Layout real, JSF/AJAX, RichFaces, PrimeFaces, modais, uploads, drag-and-drop e impressão da Turma Virtual.
3. Auditar contraste e legibilidade dos tokens atuais.
4. Definir como separar tema do produto e particularidades institucionais.
5. Decidir licença e configurar canal privado de reporte de vulnerabilidades.
6. Projetar Core e Adapters quando houver necessidade observada, evitando abstração prematura.
7. Investigar outras instalações somente com acesso e evidência suficientes.
