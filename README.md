# SIGAA MAIS (UFOPA)

Extensão de navegador para melhorar a interface, acessibilidade, responsividade e navegação do **SIGAA da UFOPA** (`sigaa.ufopa.edu.br`).

> **Escopo:** este projeto foi feito especificamente para o **SIGAA da UFOPA** — não é um suporte geral/universal para todas as instalações do SIGAA. Outras instituições ou desenvolvedores podem **usá-lo como base**, adaptando as rotas em `manifest.json` e os seletores/estilos conforme o HTML do seu SIGAA.

## Páginas atendidas

- **Tela de Login** (`src/pages/login/`): `verTelaLogin.do`
- **Portal do Discente** (`src/pages/discente/`): `portais/discente/discente.jsf`, `verPortalDiscente.do`
- **Ambiente da Disciplina / Turma Virtual (AVA)** (`src/pages/ava/`): `ava/index.jsf`, `ava/PerfilUsuarioAva/form.jsf`

## Estrutura do projeto

```text
SIGAA-MAIS/
├── manifest.json                 # Manifesto MV3 com rotas da UFOPA
├── README.md
├── scripts/
│   └── validate-project.mjs      # Validação estática (manifesto, JS e links)
├── src/
│   ├── shared/                   # Utilitários DOM, ícones SVG e viewport
│   ├── styles/                   # Tokens, base e acessibilidade
│   └── pages/                    # Módulos por página (login, discente, ava)
└── tests/                        # Fixtures e testes de regressão (Playwright)
```

## Instalação local (Chrome / Edge)

1. Baixe ou clone este repositório.
2. Abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge).
3. Ative o **Modo do desenvolvedor**.
4. Clique em **Carregar sem compactação** e selecione a pasta raiz do projeto.
5. Acesse o SIGAA da UFOPA nas rotas configuradas em `manifest.json`.

## Verificação e testes

- **Validação estática** (requer Node.js):
  ```bash
  node scripts/validate-project.mjs
  ```
- **Testes de regressão** (requer Python + Playwright + Chromium):
  ```bash
  python tests/run-ava-regression.py
  python tests/run-menu-navigation-regression.py
  ```
