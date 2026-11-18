# Documentação do SIGAA MAIS

Esta pasta é a fonte oficial de documentação do produto, da arquitetura, dos requisitos e do processo de desenvolvimento. O código e o manifesto continuam sendo a fonte da verdade sobre o que está efetivamente implementado e habilitado.

## Comece por aqui

| Ordem | Documento | Responsabilidade |
|---:|---|---|
| 1 | [PRODUCT.md](PRODUCT.md) | Identidade, visão, escopo e princípios do produto. |
| 2 | [CURRENT-STATE.md](CURRENT-STATE.md) | Estado verificado da cópia do projeto e limitações conhecidas. |
| 3 | [ARCHITECTURE.md](ARCHITECTURE.md) | Arquitetura implementada, contratos atuais e evolução proposta. |
| 4 | [REQUIREMENTS.md](REQUIREMENTS.md) | Requisitos funcionais, não funcionais e regras de integração. |
| 5 | [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | Tokens e padrões visuais existentes, além das regras para evoluí-los. |
| 6 | [PAGE-DEVELOPMENT-STANDARD.md](PAGE-DEVELOPMENT-STANDARD.md) | Processo obrigatório e reutilizável para qualquer página. |
| 7 | [DEVELOPMENT-WORKFLOW.md](DEVELOPMENT-WORKFLOW.md) | Ciclo de trabalho local, revisão e integração. |
| 8 | [GIT-CONVENTIONS.md](GIT-CONVENTIONS.md) | Branches, commits, tags e versionamento. |
| 9 | [TESTING.md](TESTING.md) | Estratégia de testes e regressão. |
| 10 | [ROADMAP.md](ROADMAP.md) | Evolução por objetivos de maturidade, sem sequência fixa de páginas. |

## Referências especializadas

| Documento | Para que serve |
|---|---|
| [ACCESSIBILITY.md](ACCESSIBILITY.md) | Requisitos e checklist de acessibilidade. |
| [COMPATIBILITY.md](COMPATIBILITY.md) | Instalações, navegadores, rotas e processo de compatibilidade. |
| [PAGE-COVERAGE.md](PAGE-COVERAGE.md) | Inventário de páginas e evidências identificadas. |
| [SECURITY-PRIVACY.md](SECURITY-PRIVACY.md) | Limites de atuação, dados, permissões e privacidade. |
| [VERTICAL-SLICING.md](VERTICAL-SLICING.md) | Como entregar uma fatia vertical completa e independente. |
| [PROMPT-RULES.md](PROMPT-RULES.md) | Regras para desenvolvimento assistido por IA. |
| [RELEASES.md](RELEASES.md) | Preparação e publicação de versões. |
| [apresentacao.html](apresentacao.html) | Apresentação visual complementar; não substitui esta documentação. |
| [pages/](pages/README.md) | Registro de páginas efetivamente descobertas e trabalhadas. Consulte também [Ambiente da Disciplina](pages/ambiente-disciplina.md). |
| [decisions/](decisions/README.md) | Histórico de decisões arquiteturais (ADRs). |

## Fonte da verdade e níveis de evidência

1. `manifest.json`: versão, hosts, rotas e scripts habilitados pela extensão.
2. `src/`: comportamento efetivamente implementado no código desta cópia.
3. `PAGE-COVERAGE.md`: páginas, evidências e estado de cobertura.
4. `CURRENT-STATE.md`: síntese do que foi auditado neste pacote.
5. Os documentos de requisitos e roadmap: direção pretendida, não comprovação de implementação.

Use estes estados de forma consistente:

- **Implementado no código:** existe código identificável, mas isso não prova comportamento correto em sessão real.
- **Em validação:** a implementação existe e há uma validação em andamento ou pendências conhecidas.
- **Validado:** critérios, ambiente, navegador, viewport e evidências foram registrados.
- **Planejado:** existe decisão ou intenção documentada, sem implementação.
- **A investigar:** faltam dados observados para decidir implementação ou compatibilidade.
- **Não suportado:** não existe cobertura declarada para aquele contexto.

Quando uma informação não estiver comprovada, registre a lacuna. Não deduza estado a partir do nome de um arquivo, de um item de menu ou de uma proposta futura.
