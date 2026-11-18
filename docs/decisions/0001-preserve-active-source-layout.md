# ADR-0001 — Preservar a estrutura ativa durante a fundação

- **Status:** Aceita
- **Data:** 2026-11-15

## Contexto

O manifesto carrega os módulos atuais a partir de `src/shared/`, `src/styles/` e `src/pages/`. A ordem de execução dos content scripts expressa dependências entre arquivos. O projeto ainda não possui testes automatizados, fixtures ou baseline de navegador que sustentem uma migração física ampla.

## Decisão

Preservar os caminhos e o conteúdo do código ativo nesta etapa. Documentar Core, Adapters e Features como arquitetura evolutiva, sem criar diretórios vazios ou mover os módulos existentes apenas para refletir o desenho futuro.

## Alternativas consideradas

- Mover imediatamente `src/pages/` para `src/features/` e criar Core/Adapters.
- Reescrever os módulos existentes para um registry central.
- Manter a estrutura atual e definir uma migração incremental condicionada a baseline e testes.

## Consequências

- Menor risco de regressão no Login e no Portal do Discente.
- O layout físico atual ainda não representa integralmente a arquitetura-alvo.
- A evolução para Core/Adapters exigirá entregas próprias, com validação e atualização do manifesto.
