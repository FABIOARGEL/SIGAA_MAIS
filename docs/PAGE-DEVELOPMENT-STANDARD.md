# Padrão universal de desenvolvimento de páginas

Este é o processo oficial para trabalhar em qualquer página ou fluxo do SIGAA MAIS. Não existe uma sequência fixa de páginas a desenvolver. A próxima entrega é escolhida pelo impacto, evidência, acesso para validação e capacidade disponível.

O padrão é o mesmo para páginas pequenas e complexas; a profundidade de cada etapa é proporcional ao risco e à complexidade.

## Princípio

**Nenhuma página deve ser implementada apenas pelo nome de um item de menu, por uma captura isolada ou por suposição sobre o SIGAA.** A página real, o DOM observado e os comportamentos existentes são a fonte da especificação.

## Etapa 1 — Descoberta

Antes de alterar código:

1. Identificar a instalação, o host, o perfil e a rota observada.
2. Identificar o objetivo da página e a tarefa principal do usuário.
3. Inspecionar HTML, IDs, classes, landmarks, tabelas, formulários e controles.
4. Mapear links, ações, eventos, navegação, estados vazios, carregamento e erros.
5. Observar o comportamento em desktop, tablet e smartphone.
6. Identificar elementos dinâmicos, JSF, menus e dependências de scripts originais.
7. Registrar limitações de acesso ou partes que não puderam ser observadas.
8. Sanitizar capturas e HTML antes de armazenar qualquer evidência.

**Saída:** ficha de descoberta com evidência, dependências, comportamentos e dúvidas.

## Etapa 2 — Especificação

Registrar em issue ou documento da página:

- problema observado e quem é afetado;
- objetivo da melhoria;
- estado atual e comportamento original;
- escopo incluído e explicitamente fora do escopo;
- requisitos funcionais e não funcionais relevantes;
- ações/formulários/links que não podem mudar;
- restrições da instalação;
- critérios de aceite verificáveis;
- riscos e caminho de validação.

Não misturar desejos visuais com requisitos funcionais vagos. Converter expressões como “mais bonito” ou “mais moderno” em decisões observáveis de hierarquia, espaçamento, tipografia, navegação, estados e responsividade.

**Saída:** especificação curta aprovada para implementação.

## Etapa 3 — Projeto UX/UI

Criar a solução para a tarefa real, seguindo [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md):

- mapear hierarquia e fluxo de leitura;
- determinar navegação e ações prioritárias;
- definir estados padrão, hover, foco, ativo, desabilitado, vazio e erro, quando aplicáveis;
- considerar desktop, tablet e smartphone;
- definir comportamento de tabelas, formulários e menus;
- prever teclado, leitores de tela, zoom e movimento reduzido;
- indicar como a solução preserva a estrutura e os eventos originais.

Não aplicar o mesmo layout indiscriminadamente a páginas com objetivos distintos. Não criar botões sem ação real nem conteúdo demonstrativo que pareça funcional.

**Saída:** especificação visual/funcional ou protótipo de referência com critérios objetivos.

## Etapa 4 — Implementação

1. Identificar os arquivos e dependências realmente responsáveis.
2. Reutilizar helpers e tokens existentes quando fizer sentido.
3. Manter CSS escopado à página/componente.
4. Implementar inicialização idempotente e tolerância a elementos opcionais.
5. Preservar links, formulários, nomes, destinos, eventos e dados originais.
6. Tratar DOM dinâmico sem observers redundantes ou ciclos sem fim.
7. Não adicionar permissões, hosts, serviços externos ou bibliotecas sem justificativa.
8. Evitar refatorações não relacionadas à entrega.
9. Manter a ordem do manifesto coerente com dependências.

**Saída:** módulo funcional e isolado, com diff limitado ao escopo.

## Etapa 5 — Testes e regressão

Validar conforme [TESTING.md](TESTING.md):

- estados e interações da página;
- destinos de links e formulários originais;
- desktop, tablet e mobile;
- teclado, foco e semântica;
- compatibilidade com a instalação e rota declaradas;
- console e requisições de rede;
- regressão no Login e no Portal do Discente;
- ausência de duplicação após reinicialização/DOM dinâmico.

Registre navegador, versão, instalação, rota, perfil, viewport, cenário, resultado e limitações. Não marcar como validado o que não foi executado.

**Saída:** evidências e relatório sucinto de testes.

## Etapa 6 — Documentação e entrega

Atualizar os documentos afetados:

- `PAGE-COVERAGE.md` para novas páginas, rotas ou estados de cobertura;
- `CURRENT-STATE.md` quando o estado geral mudar;
- `REQUIREMENTS.md` quando um requisito mudar;
- `COMPATIBILITY.md` quando a matriz de instalações mudar;
- documentação em `docs/pages/` para a página trabalhada;
- `CHANGELOG.md` para mudanças relevantes;
- ADR em `docs/decisions/` quando houver decisão arquitetural duradoura.

O Pull Request deve conter resumo, causa, arquivos, evidências, testes, compatibilidade e riscos.

**Saída:** entrega revisável, documentada e rastreável.

## Modelo de ficha para qualquer página

```md
# [Nome observado da página]

- ID:
- Instalação:
- Host:
- Perfil:
- Rota observada (sem parâmetros sensíveis):
- Data da observação:
- Status: A investigar | Descoberta | Especificada | Em implementação | Em validação | Validada

## Objetivo e tarefa do usuário

## Problema observado e evidências

## Estrutura DOM e dependências

## Comportamentos originais a preservar

## Requisitos e critérios de aceite

## Solução UX/UI e estados

## Arquivos e módulos envolvidos

## Testes executados

## Limitações e pendências
```

## Definition of Ready

Uma página está pronta para implementação quando instalação, perfil e rota são conhecidos; o problema está evidenciado; as ações originais estão mapeadas; o escopo e os critérios de aceite são claros; e existe uma forma legítima de testar a mudança.

Se essas condições não forem atendidas, a entrega correta é descoberta ou investigação, não implementação baseada em suposição.

## Definition of Done

- [ ] Critérios de aceite atendidos.
- [ ] Comportamentos originais preservados.
- [ ] Testes aplicáveis executados e registrados.
- [ ] Regressão verificada nas áreas relevantes.
- [ ] Acessibilidade e responsividade verificadas.
- [ ] Nenhuma permissão/dependência desnecessária introduzida.
- [ ] Documentação e cobertura atualizadas.
- [ ] Limitações declaradas.
- [ ] Pull Request revisável e sem dados sensíveis.
