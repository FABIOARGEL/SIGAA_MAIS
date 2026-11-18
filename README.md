# SIGAA MAIS

**Uma extensão de navegador para melhorar a experiência de utilização do SIGAA.**

O SIGAA MAIS aprimora a camada de apresentação do SIGAA com foco em experiência de usuário (UX), interface (UI), acessibilidade, responsividade e navegação. A proposta é preservar o sistema original: suas páginas, formulários, permissões, dados e regras acadêmicas continuam sendo responsabilidade do SIGAA.

> **Estado do projeto:** fundação em desenvolvimento. A instalação da UFOPA é a referência técnica inicial. O manifesto atual contempla somente rotas específicas dessa instalação; não há suporte universal declarado.

## O que existe nesta versão

| Área | Situação observada no código | Validação em sessão real |
|---|---|---|
| Tela de Login | Módulo e estilos próprios em `src/pages/login/` | Pendente |
| Portal inicial do Discente | Módulos de interface em `src/pages/discente/` | Pendente |
| Ambiente da Disciplina / Turma Virtual | Redesign 0.0.4 em `src/pages/ava/`; três áreas no desktop, mobile em coluna única com menu off-canvas e accordions, ícones SVG | Fixture Chromium aprovada; sessão real pendente |
| Menu desktop, teclado e submenu | Implementação identificada | Pendente |
| Navegação mobile e drawer | Implementação identificada | Pendente |
| Notícias e atualizações recolhíveis | Implementação identificada | Pendente |
| Tabela de turmas | Implementação identificada | Pendente |
| Tablet e ajustes responsivos | Regras iniciais identificadas | Pendente |
| Outras páginas e perfis | Não identificados como implementações próprias | Não aplicável nesta versão |
| Outras instituições | Não configuradas | Não aplicável nesta versão |

A existência de código não significa que a funcionalidade tenha sido validada em uma sessão real do SIGAA. Consulte [Estado atual](docs/CURRENT-STATE.md) e [Cobertura de páginas](docs/PAGE-COVERAGE.md).

## Princípios

- **Experiência em primeiro lugar:** clareza, legibilidade e navegação previsível.
- **Mobile First:** conteúdo utilizável em smartphones, tablets e desktops.
- **Acessibilidade:** teclado, foco, semântica, contraste e preferências do usuário.
- **Preservação:** melhorar a apresentação sem substituir regras ou operações do SIGAA.
- **Modularidade:** mudanças localizadas, com responsabilidades claras.
- **Compatibilidade progressiva:** cada instalação precisa ser investigada e validada.
- **Privacidade e segurança:** dados acadêmicos e credenciais não são material de teste ou contribuição.
- **Colaboração:** documentação e processo compreensíveis para novos contribuidores.

## Instalação para desenvolvimento

O pacote não possui build step nem dependências de terceiros declaradas. Para carregar a extensão localmente:

1. Baixe ou clone o repositório e localize a pasta que contém `manifest.json`.
2. Abra `chrome://extensions` no Chrome ou `edge://extensions` no Edge.
3. Ative **Modo do desenvolvedor**.
4. Selecione **Carregar sem compactação**.
5. Escolha a pasta raiz do projeto.
6. Acesse uma das rotas declaradas em `manifest.json` e recarregue a página.

O manifesto atual contempla `sigaa.ufopa.edu.br` e as rotas de Login, Portal inicial do Discente e Ambiente da Disciplina indicadas nele. Não amplie hosts ou rotas sem seguir [Compatibilidade](docs/COMPATIBILITY.md) e [Segurança e privacidade](docs/SECURITY-PRIVACY.md).

## Estrutura do projeto

```text
SIGAA-MAIS/
├── manifest.json
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
├── SECURITY.md
├── .editorconfig
├── .gitignore
├── .github/
│   ├── ISSUE_TEMPLATE/
│   └── PULL_REQUEST_TEMPLATE.md
├── scripts/            # validação estática sem dependências
├── src/
│   ├── shared/       # utilitários DOM, ícones e viewport
│   ├── styles/       # tokens, base e acessibilidade
│   └── pages/        # Login, Portal do Discente e Ambiente da Disciplina
├── docs/             # documentação oficial do produto e desenvolvimento
└── tests/            # fixtures e testes de regressão
```

A separação física atual reflete o código existente. Core, Adapters e uma organização de Features mais ampla são objetivos arquiteturais incrementais, não camadas já implementadas. Consulte [Arquitetura](docs/ARCHITECTURE.md).

## Documentação

Comece pelo [índice da documentação](docs/README.md). Os documentos centrais são:

- [Produto e princípios](docs/PRODUCT.md)
- [Arquitetura atual e evolução proposta](docs/ARCHITECTURE.md)
- [Estado atual e evidências](docs/CURRENT-STATE.md)
- [Requisitos funcionais e não funcionais](docs/REQUIREMENTS.md)
- [Design System](docs/DESIGN-SYSTEM.md)
- [Padrão universal de desenvolvimento de páginas](docs/PAGE-DEVELOPMENT-STANDARD.md)
- [Workflow de desenvolvimento](docs/DEVELOPMENT-WORKFLOW.md)
- [Convenções Git](docs/GIT-CONVENTIONS.md)
- [Testes e regressão](docs/TESTING.md)
- [Roadmap por maturidade](docs/ROADMAP.md)
- [Regras para uso de IA](docs/PROMPT-RULES.md)

## Verificação estática

Com Node.js instalado, execute `node scripts/validate-project.mjs` para validar o manifesto, os caminhos de arquivos, a sintaxe JavaScript dos scripts declarados e os links locais da documentação. Essa checagem não substitui testes funcionais no navegador.

## Como contribuir

Leia [CONTRIBUTING.md](CONTRIBUTING.md), o [Padrão de desenvolvimento de páginas](docs/PAGE-DEVELOPMENT-STANDARD.md) e as diretrizes de [segurança](docs/SECURITY-PRIVACY.md). Contribuições devem ser pequenas, documentadas e verificáveis. Não envie credenciais, cookies, tokens, dados pessoais ou capturas não anonimizadas.

## Compatibilidade e independência

O SIGAA MAIS é um projeto independente e não representa, substitui ou implica endosso da UFOPA, da UFRN ou de qualquer instituição que utilize o SIGAA. A UFOPA é somente a instalação de referência configurada nesta cópia do projeto. A compatibilidade com outra instituição só poderá ser declarada após análise de domínio, rotas, DOM, fluxos e testes próprios.

## Versão e licença

A versão da extensão declarada em `manifest.json` é **`0.0.4`**. Consulte o [Changelog](CHANGELOG.md) para as alterações desta release.

**Licença pendente de decisão do mantenedor.** Este repositório ainda não contém um arquivo `LICENSE`; portanto, não se deve presumir autorização de uso, modificação ou redistribuição, nem anunciar formalmente o projeto como open source até que uma licença seja escolhida e adicionada.
