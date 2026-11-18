# Arquitetura — SIGAA MAIS

Este documento separa explicitamente a **arquitetura implementada nesta cópia** da **arquitetura evolutiva proposta**. Os nomes Core, Adapters e Features descrevem responsabilidades desejadas; não devem ser tratados como módulos já existentes.

## 1. Visão técnica atual

O projeto é uma extensão Chrome/Edge baseada em Manifest V3. O `manifest.json` injeta JavaScript e CSS diretamente nas páginas declaradas, sem bundler, framework, pacote de dependências ou processo de build identificado.

Não há service worker, popup, options page, backend ou API própria no pacote analisado. O comportamento da extensão depende do DOM presente nas páginas do SIGAA.

## 2. Estrutura implementada

```text
SIGAA-MAIS/
├── manifest.json
├── src/
│   ├── shared/
│   │   ├── dom.js
│   │   ├── icons.js
│   │   └── viewport.js
│   ├── styles/
│   │   ├── tokens.css
│   │   ├── base.css
│   │   └── accessibility.css
│   └── pages/
│       ├── login/
│       │   ├── login.js
│       │   └── login.css
│       ├── discente/
│       │   ├── discente.js / discente.css
│       │   ├── módulos mobile, tablet e recolhíveis
│       │   ├── turmas-table.js / turmas-table.css
│       │   └── menu/
│       │       ├── menu-cells.js
│       │       ├── menu-controls.js
│       │       ├── menu-hover.js
│       │       ├── menu-keyboard.js
│       │       └── menu-observer.js
│       └── ava/
│           ├── ava.js
│           └── ava.css
├── docs/
└── tests/
```

A lista exata e a ordem de carregamento estão no `manifest.json`. A documentação não substitui o manifesto.

## 3. Manifest V3 e ciclo de execução

O manifesto possui quatro grupos de content scripts:

| Contexto | Momento | Responsabilidade |
|---|---|---|
| Viewport | `document_start` | Define/ajusta a configuração de viewport antes da maior parte da renderização |
| Login | `document_idle` | Carrega tokens, base, acessibilidade, CSS e JavaScript do Login |
| Portal do Discente | `document_idle` | Carrega estilos e módulos compartilhados, menu, navegação mobile e componentes do portal |
| Ambiente da Disciplina | `document_idle` | Carrega estilos e módulo próprio da Turma Virtual, com dependências compartilhadas |

**Ordem de scripts é contrato:** sem bundler, um arquivo não pode assumir que outro está disponível antes de sua posição no array `js` do manifesto. Mudanças na ordem precisam ser acompanhadas por verificação de referências e teste de regressão.

Não adicionar `permissions`, `host_permissions`, hosts ou curingas sem justificativa técnica, revisão de privacidade e validação em instalação de teste.

## 4. Responsabilidades presentes

### Shared atual

- `dom.js`: helpers básicos de consulta e manipulação segura do DOM.
- `icons.js`: criação de ícones SVG locais.
- `viewport.js`: comportamento inicial relacionado à viewport.

### Páginas atuais

- `pages/login/`: transformação visual da tela de autenticação.
- `pages/discente/`: transformação do portal inicial do discente, menu, navegação mobile, conteúdo recolhível e tabela.
- `pages/ava/`: transformação visual do Ambiente da Disciplina, com menu RichFaces, tópicos, materiais e painéis laterais.

### Estilos atuais

- `src/styles/`: tokens, estilos-base e regras gerais de acessibilidade.
- CSS de página: estilos específicos, organizados junto às respectivas páginas.

## 5. Dependências do SIGAA

O código utiliza seletores e estruturas específicas da instalação de referência, incluindo elementos como `#info-sistema`, `#painel-usuario`, `#menu_form_menu_discente_discente_menu`, `#turmas-portal`, `#noticias-portal`, `#atualizacoes-turma` e campos de login. O código também referencia controles associados a `previousEl`, `pauseEl`, `nextEl` e `lerTudo`.

Esses nomes são evidências do acoplamento atual, não um contrato universal do SIGAA. Cada dependência precisa ser validada contra a página real antes de ser reutilizada em outra instalação.

Os content scripts do navegador executam em um contexto isolado por padrão. Interações que dependam de handlers ou funções globais definidos pela página devem ser verificadas no navegador real; não presumir que variáveis JavaScript da página sejam diretamente compartilhadas com o content script.

## 6. Arquitetura evolutiva proposta

A evolução deverá introduzir responsabilidades separadas sem exigir uma migração total de uma só vez:

```text
src/
├── core/                 # bootstrap, ciclo de vida, detector e registro
├── adapters/             # diferenças por instalação institucional
├── features/             # experiências e fluxos por página/perfil
├── shared/               # utilitários e componentes independentes
└── styles/               # tokens, base e acessibilidade
```

Esta árvore é uma **direção arquitetural**, não uma instrução para criar diretórios vazios agora. Os módulos atuais permanecem em `src/pages/` até que uma migração tenha contrato, testes e benefício observável.

### Core — responsabilidade proposta

- Inicialização e ciclo de vida dos módulos.
- Detecção de página por host, rota e marcadores DOM.
- Registro e ativação de módulos.
- Configuração global mínima.
- Tratamento de falhas e diagnóstico sem dados pessoais.
- Coordenação idempotente da inicialização.

O Core não deve conter regras específicas de uma instituição ou de uma página.

### Adapters — responsabilidade proposta

Cada adapter representa uma instalação validada. Deve declarar apenas dados observados:

- hosts e padrões de rota;
- seletores e variações DOM;
- rótulos e particularidades institucionais;
- capacidades disponíveis;
- tema institucional, quando necessário.

Exemplo conceitual, sem host real adicional:

```js
{
  id: "reference-installation",
  hosts: ["sigaa.example.edu.br"],
  routes: {
    login: ["/sigaa/verTelaLogin.do"],
    studentHome: ["/sigaa/portais/discente/discente.jsf"]
  },
  selectors: {},
  capabilities: ["login", "student-home"]
}
```

O exemplo não habilita compatibilidade com o domínio indicado.

### Features — responsabilidade proposta

Cada experiência deverá ter arquivos, inicialização, estilos, documentação e testes com escopo próprio. Uma feature não deve depender diretamente de outra página; dependências compartilhadas devem passar por contratos explícitos.

### Shared — responsabilidade proposta

Helpers, componentes acessíveis e utilitários genuinamente reutilizáveis. Não colocar aqui seletores ou lógica exclusiva de uma instituição.

### Design System — responsabilidade

Tokens, tipografia, espaçamentos, estados, breakpoints e componentes compartilhados. Temas institucionais devem ser separados da linguagem visual básica do produto.

## 7. Regras arquiteturais

1. Baixo acoplamento e alta coesão.
2. Uma responsabilidade por módulo, sem fragmentação excessiva.
3. Inicialização idempotente; observadores e listeners precisam de ciclo de vida definido.
4. Falhas em elementos opcionais não podem interromper a página original.
5. Não reconstruir formulários, links ou dados do SIGAA sem requisito aprovado.
6. CSS escopado à página e ao estado da extensão.
7. Não acessar APIs privadas ou realizar requisições adicionais sem necessidade e autorização.
8. Nenhum código remoto, `eval` ou dependência não revisada.
9. Manter dependências mínimas e ordem explícita de carregamento.
10. Não criar abstrações multi-institucionais antes de conhecer variações reais suficientes.

## 8. Estratégia de migração

| Etapa | Entrega | Condição para avançar |
|---|---|---|
| A | Baseline de Login e Discente | Evidência real e checklist de regressão disponíveis |
| B | Configuração da instalação de referência | Rotas e seletores atuais reproduzidos sem mudança de comportamento |
| C | Detector e ciclo de vida centralizados | Módulos existentes carregam uma vez e falhas são isoladas |
| D | Interface de adapter | Adapter de referência cobre exatamente os hosts/rotas existentes |
| E | Migração gradual de uma feature | Testes e comparação confirmam ausência de regressão |
| F | Segunda instalação | Domínio, rotas, DOM e fluxos observados e validados |

Cada etapa deve ser uma entrega independente. A estrutura atual só deve mudar quando houver teste ou evidência suficiente para sustentar a mudança.

## 9. Decisões registradas

- [ADR-0001 — preservar a estrutura ativa durante a fundação](decisions/0001-preserve-active-source-layout.md)
- [ADR-0002 — remover diretórios sem referências ativas](decisions/0002-remove-unreferenced-legacy.md)

## 10. Documentos relacionados

- [Estado atual](CURRENT-STATE.md)
- [Compatibilidade](COMPATIBILITY.md)
- [Padrão de desenvolvimento de páginas](PAGE-DEVELOPMENT-STANDARD.md)
- [Testes](TESTING.md)
