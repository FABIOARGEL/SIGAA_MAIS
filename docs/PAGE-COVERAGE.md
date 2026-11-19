# Cobertura de páginas e módulos

Este inventário registra o que foi identificado na cópia auditada. Ele não representa uma lista de páginas que devem ser implementadas em ordem.

**Instalação de referência:** UFOPA (`sigaa.ufopa.edu.br`).

**Limite da evidência:** a auditoria foi baseada no manifesto, no código e na documentação do pacote. Não foi realizada inspeção em sessão real do SIGAA nesta etapa. Portanto, nenhum fluxo é marcado como validado em produção.

## Legenda de evidência

- **CÓDIGO:** identificado em arquivo ativo ou manifesto.
- **MENU/DOC:** citado em rótulos ou documentação; rota e comportamento precisam de confirmação.
- **REAL:** observado em uma página real, com data e evidência registrada.
- **A INVESTIGAR:** ainda não existe informação suficiente.

## A. Autenticação

| Página/função | Rota observada no manifesto | Evidência | Cobertura nesta cópia |
|---|---|---|---|
| Tela de Login | `/sigaa/verTelaLogin.do*` | CÓDIGO | Módulo visual identificado; validação funcional pendente |
| Links auxiliares / recuperação | Rota própria não configurada | CÓDIGO na tela / rota A INVESTIGAR | Tratamento visual parcial na tela; destino não coberto pelo manifesto |
| Cadastro/registro | Rota própria não configurada | CÓDIGO na tela / rota A INVESTIGAR | Elementos identificados no módulo; fluxo não validado |
| Mensagens e estados de erro de autenticação | — | A INVESTIGAR | Não declarado como fluxo independente |
| Páginas auxiliares de autenticação | — | A INVESTIGAR | Não cobertas |

## B. Área do Discente

| Página/função | Rota | Evidência | Cobertura nesta cópia |
|---|---|---|---|
| Portal inicial do Discente | `/sigaa/portais/discente/discente.jsf*`, `/sigaa/verPortalDiscente.do*` | CÓDIGO | Módulo visual identificado; validação em sessão real pendente |
| Cabeçalho e painel do usuário | Portal inicial | CÓDIGO | Tratamento visual identificado; validar links e destinos |
| Menu acadêmico desktop | Portal inicial | CÓDIGO | Módulos de menu identificados; validar DOM real e submenus |
| Navegação por teclado | Portal inicial | CÓDIGO | Implementação identificada; validar Tab, setas, Enter e Escape |
| Navegação mobile / drawer | Portal inicial | CÓDIGO | Implementação identificada; validar foco, overlay e destinos |
| Últimas notícias | Portal inicial | CÓDIGO | Tratamento identificado; validar conteúdo real |
| Últimas atualizações | Portal inicial | CÓDIGO | Tratamento identificado; validar controles originais |
| Tabela de turmas do semestre | Portal inicial | CÓDIGO | Tratamento identificado; validar cabeçalhos e conteúdo real |
| Ensino, Pesquisa, Extensão e outras categorias | Rotas próprias não declaradas | MENU/DOC | Apenas acesso pelo menu observado no código/documentação; páginas de destino não cobertas |
| Monitoria, Ações Associadas, Biblioteca, Bolsas, Estágio, Relações Internacionais e Outros | — | A INVESTIGAR | Não cobertos como páginas independentes |
| Histórico, notas, frequência, matrícula e consultas acadêmicas | — | A INVESTIGAR | Não cobertos como páginas independentes |
| Caixa postal, módulos e abrir chamado | Destinos próprios não declarados | CÓDIGO do link / A INVESTIGAR destino | Link/ícone identificado; páginas de destino não cobertas |

## C. Ambiente da Disciplina

| Página/função | Rota | Evidência | Cobertura nesta cópia |
|---|---|---|---|
| Ambiente da Disciplina / Turma Virtual | `/sigaa/ava/index.jsf*`, `/sigaa/ava/PerfilUsuarioAva/form.jsf*` e DOM de Turma Virtual no Portal | REAL (HTML fornecido em 15/11/2026) | Redesign 0.0.4; três áreas desktop, menu off-canvas e accordions em coluna única mobile; detecção por DOM/frame; fixture e prévia HTML Chromium aprovadas; sessão real pendente |
| Cabeçalho e identificação da turma | Ambiente da Disciplina | REAL (HTML fornecido) | Classes e hierarquia visual aplicadas; professor não identificado no cabeçalho da amostra |
| Menu Turma Virtual | Ambiente da Disciplina | REAL (HTML fornecido) | Grupos RichFaces preservados; hambúrguer, drawer mobile, overlay, teclado/ARIA, categorias e ícones SVG aplicados |
| Tópicos, conteúdos e materiais | Ambiente da Disciplina | REAL (HTML fornecido) | Estilização de conteúdo existente; links e ações originais preservados |
| Painéis laterais e estatísticas | Ambiente da Disciplina | REAL (HTML fornecido) | Painéis SimpleTogglePanel preservados; integrados como accordions no fluxo vertical mobile e marcadores SVG |
| Modais, formulários, uploads, AJAX e impressão | Ambiente da Disciplina | REAL (HTML fornecido) | Não alterados; validação funcional em sessão real pendente |

## D. Outros perfis

| Perfil/área | Evidência | Situação |
|---|---|---|
| Portal do Docente | A INVESTIGAR | Nenhum módulo próprio identificado |
| Coordenação e gestão acadêmica | A INVESTIGAR | Nenhum módulo próprio identificado |
| Técnico-administrativo e outros perfis | A INVESTIGAR | Nenhum módulo próprio identificado |

## Como registrar uma nova página

1. Identificar instalação, perfil, rota e página real.
2. Registrar data da observação, elementos DOM e ações originais.
3. Salvar evidência anonimizada, caso seja necessária.
4. Atualizar este inventário com origem da informação e estado real.
5. Criar uma ficha em `docs/pages/` quando houver descoberta suficiente.
6. Seguir [PAGE-DEVELOPMENT-STANDARD.md](PAGE-DEVELOPMENT-STANDARD.md) antes de implementar.
7. Atualizar [CURRENT-STATE.md](CURRENT-STATE.md) e [COMPATIBILITY.md](COMPATIBILITY.md) conforme o resultado.

## Modelo mínimo de evidência

| Campo | Conteúdo |
|---|---|
| Instalação | Instituição e domínio observado |
| Perfil | Discente, Docente, Coordenação etc. |
| Nome da página | Nome visível no sistema |
| Rota | Caminho sem query string/token/sessão |
| Origem | Código, menu, página real ou investigação |
| DOM | IDs/classes realmente inspecionados |
| Ações originais | Links, botões, formulários e eventos |
| Navegador e viewport | Ambiente testado |
| Evidência | Captura/fixture sanitizada e data |
| Status | A investigar, descoberta, em implementação, em validação ou validada |

A lista de páginas é um inventário vivo, não um backlog prescritivo nem uma sequência obrigatória.
