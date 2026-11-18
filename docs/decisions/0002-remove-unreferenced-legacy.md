# ADR-0002 — Remover diretórios sem referências ativas

- **Status:** Aceita
- **Data:** 2026-11-15

## Contexto

O ZIP continha `content/pages/` e `styles/pages/` em paralelo a `src/`. Os arquivos antigos divergiam dos ativos. A busca estática não encontrou referências no manifesto, imports, links de documentação ou referências internas para esses diretórios. O manifesto carrega somente arquivos de `src/`.

## Decisão

Remover `content/` e `styles/` do pacote reorganizado para que exista uma única fonte de código executável. Os módulos ativos de `src/` foram preservados. O ZIP original fornecido permanece separado da versão reorganizada.

## Alternativas consideradas

- Manter os diretórios como backups dentro do repositório.
- Mover arquivos antigos para uma pasta de arquivo sem função executável.
- Remover as fontes sem referência ativa.

## Consequências

- Reduz a ambiguidade sobre quais arquivos são carregados.
- A cópia reorganizada deixa de carregar versões antigas sem referência.
- Não há histórico Git no ZIP que permita recuperar o contexto original por commits; o mantenedor pode consultar o pacote de origem se precisar comparar o snapshot anterior.
