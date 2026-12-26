<div align="center">

<img src="src/assets/ufopa-brasao.png" alt="Brasão UFOPA" width="84" />

# Legra UFOPA

**Interface moderna, responsiva e acessível para o SIGAA, SIPAC, SIGRH, SIGAdmin, SIGEventos e SIGEleição da UFOPA.**

[![Versão](https://img.shields.io/badge/versão-0.0.9-0f6460?style=for-the-badge)](CHANGELOG.md)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-0b4c49?style=for-the-badge&logo=googlechrome&logoColor=white)](manifest.json)
[![UFOPA](https://img.shields.io/badge/Escopo-UFOPA-1f7a74?style=for-the-badge)](https://sigaa.ufopa.edu.br)
[![Licença](https://img.shields.io/badge/Licença-MIT-0f6460?style=for-the-badge)](#licença)

<br />

### Instale a extensão

[![Disponível na Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Instalar-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/lndmfcpljnbpmlegfaedableblpcheio?utm_source=item-share-cb)
[![Complementos do Microsoft Edge](https://img.shields.io/badge/Microsoft_Edge-Instalar-0078D7?style=for-the-badge&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/legra-ufopa/eapapppclmbeghpjehmhhgfdhkoeongi?hl=pt-BR)
[![Firefox Add-ons](https://img.shields.io/badge/Firefox_Add--ons-Instalar-0060DF?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/pt-BR/firefox/addon/legra-ufopa/)

</div>

---

## Sumário

- [Sobre o projeto](#sobre-o-projeto)
- [Principais melhorias](#principais-melhorias)
- [Antes e Depois](#antes-e-depois)
- [Mais telas](#mais-telas)
- [Sistemas e módulos atendidos](#sistemas-e-módulos-atendidos)
- [Instalação](#instalação)
- [Outras instituições](#outras-instituições)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Verificação e testes](#verificação-e-testes)
- [Contribuição](#contribuição)
- [Histórico de versões](CHANGELOG.md)
- [Privacidade](PRIVACY.md)
- [Reportar erros, solicitar páginas e contato](#reportar-erros-solicitar-páginas-e-contato)
- [Licença](#licença)

---

## Sobre o projeto

O **Legra UFOPA** (repositório `SIGAA-MAIS`) é uma extensão de navegador que moderniza a experiência de uso do **SIGAA**, **SIPAC**, **SIGRH**, **SIGAdmin / Caixa Postal**, **SIGEventos** e **SIGEleição** da **Universidade Federal do Oeste do Pará (UFOPA)** — sem quebrar os fluxos legados do sistema.

> **Escopo e privacidade:** feito especificamente para a **UFOPA** (`*.ufopa.edu.br`). A extensão **não coleta dados pessoais**, não usa rastreadores e salva apenas preferências visuais localmente no navegador (veja [PRIVACY.md](PRIVACY.md)). Veja [Outras instituições](#outras-instituições) se quiser adaptar o projeto para a sua universidade.

---

## Principais melhorias

- **Design system consistente:** paleta inspirada na identidade visual da UFOPA, tipografia padronizada, cards limpos e ícones vetoriais SVG.
- **3 temas integrados:** alternância rápida entre **Modo Claro**, **Modo Escuro** e **Alto Contraste**.
- **Responsividade real (Mobile & Tablet):** layouts empilhados, tabelas convertidas em cards, barra de navegação inferior (*tabbar*) e menu lateral (*drawer*).
- **Busca rápida no menu:** encontre páginas como histórico, matrícula, biblioteca e bolsas instantaneamente.
- **Acessibilidade:** controles de tamanho de fonte (`A+` / `A-`), foco visível para teclado, semântica ARIA e respeito a `prefers-reduced-motion` e `forced-colors`.
- **Segurança e compatibilidade:** preserva `id`, `name`, `onclick`, `onsubmit` e inputs ocultos dos scripts legados (JSF/RichFaces, Struts e Prototype).

---

## Antes e Depois

### Tela de Login (Desktop)

| Antes (SIGAA Original) | Depois (Legra UFOPA — Modo Escuro) |
| :---: | :---: |
| ![Tela de Login antes](docs/screenshots/login-antes-desktop.jpg) | ![Tela de Login depois no modo escuro](docs/screenshots/login-depois-desktop-dark.jpg) |

### Portal do Discente (Desktop)

| Antes (SIGAA Original) | Depois (Legra UFOPA — Modo Escuro) |
| :---: | :---: |
| ![Portal do Discente antes](docs/screenshots/discente-antes-desktop.jpg) | ![Portal do Discente depois no modo escuro](docs/screenshots/discente-depois-desktop-dark.jpg) |

### Turma Virtual / AVA (Desktop)

| Antes (SIGAA Original) | Depois (Legra UFOPA — Modo Escuro) |
| :---: | :---: |
| ![Turma Virtual antes](docs/screenshots/ava-antes-desktop.jpg) | ![Turma Virtual depois no modo escuro](docs/screenshots/ava-depois-desktop-dark.jpg) |

### Arquivos da Turma (Desktop)

| Antes (SIGAA Original) | Depois (Legra UFOPA — Alto Contraste) |
| :---: | :---: |
| ![Arquivos da turma antes](docs/screenshots/ava-arquivos-antes.jpg) | ![Arquivos da turma em alto contraste](docs/screenshots/ava-arquivos-alto-contraste.jpg) |

### Menu de Navegação (Desktop)

| Antes (SIGAA Original) | Depois (Legra UFOPA — Alto Contraste) |
| :---: | :---: |
| ![Menu Biblioteca antes](docs/screenshots/discente-menu-antes.jpg) | ![Menu Biblioteca em alto contraste](docs/screenshots/discente-menu-alto-contraste.jpg) |

---

## Mais telas

### Experiência Mobile

| Portal do Discente (Modo Claro) | Menu Mobile com Busca |
| :---: | :---: |
| <img src="docs/screenshots/discente-mobile-claro.jpg" alt="Portal do Discente mobile modo claro" width="260" /> | <img src="docs/screenshots/discente-mobile-menu-busca.png" alt="Menu mobile com busca" width="260" /> |

| Vagas de Bolsas (Modo Escuro) | Turma Virtual / AVA (Alto Contraste) |
| :---: | :---: |
| <img src="docs/screenshots/mobile-bolsas-dark.jpg" alt="Vagas de bolsas no mobile em modo escuro" width="260" /> | <img src="docs/screenshots/mobile-ava-alto-contraste.jpg" alt="Turma Virtual no mobile em alto contraste" width="260" /> |

---

## Sistemas e módulos atendidos

### SIGAA (`sigaa.ufopa.edu.br`)
- **Login & Menu Principal** (`src/pages/sigaa/login/`, `src/pages/sigaa/menu_principal/`)
- **Portal do Discente** (`src/pages/sigaa/discente/`): página inicial, perfil, turmas, notas, índices e atestado de matrícula
- **Turma Virtual / AVA** (`src/pages/sigaa/ava/`): cronograma, tópicos de aula, arquivos, tarefas e participantes
- **Pesquisa, Extensão, Monitoria & Projetos** (`src/pages/sigaa/pesquisa/`, `src/pages/sigaa/extensao/`, `src/pages/sigaa/monitoria/`, `src/pages/sigaa/projetos/`)
- **Biblioteca** (`src/pages/sigaa/biblioteca/`): busca no acervo, artigos, empréstimos, renovações, agendamentos e ficha MARC
- **Ensino & Graduação** (`src/pages/sigaa/ensino/`, `src/pages/sigaa/graduacao/`): busca de turmas, componentes, plano de matrícula e fórum do curso
- **Bolsas, Estágio, SAE & Relações Internacionais** (`src/pages/sigaa/sae/`, `src/pages/sigaa/estagio/`, `src/pages/sigaa/relacoes_internacionais/`)
- **Outros módulos:** Comunidades Virtuais (`cv`), Avaliação Institucional (`avaliacao`), Diplomas (`diplomas`), NEE (`nee`), Stricto Sensu (`stricto`), Prodocente (`prodocente`), Administração/Calendário (`administracao`) e consultas gerais (`geral`, `extrator`), todos em `src/pages/sigaa/`

### SIPAC (`sipac.ufopa.edu.br`)
- **Portal do Aluno**, **Saldo do Cartão (RU)**, **Requisições de Biblioteca**, **Catálogo Telefônico**, **Mesa Virtual**, **Perfil** e **Alterar Unidade** (`src/pages/sipac/`)
- **Portal Público** (`src/pages/sipac/public/`): licitações, atas, boletins, certidões, consultas e autenticação de documentos

### SIGRH (`sigrh.ufopa.edu.br`)
- **Portal Público** (`src/pages/sigrh/public/`): busca de servidores e designações, colegiados, agenda de eventos, quantitativos, relatórios, autenticidade, concursos e página de erro 404

### SIGAdmin (`sigadmin.ufopa.edu.br`)
- **Caixa Postal** (`src/pages/cxpostal/`): lista, leitura e envio de mensagens
- **Dados Cadastrais, Auto Cadastro e Recuperação de código, login e senha** (`src/pages/admin/`)

### SIGEventos (`sigeventos.ufopa.edu.br`)
- **Login, menu do participante, submissões, gerência de contas, cadastro de endereço e páginas públicas** (`src/pages/sigeventos/`)

### SIGEleição (`sigeleicao.ufopa.edu.br`)
- **Menu, votações abertas e código-fonte** (`src/pages/sigeleicao/`)

> Há também diretórios reservados para **SIGED** (`src/pages/siged/`) e **SAAD** (`src/pages/saad/`), que seguirão o mesmo padrão visual.

---

## Instalação

### Pelas lojas oficiais (recomendado)

- **Google Chrome / Brave / Opera / Vivaldi:** [Instalar na Chrome Web Store](https://chromewebstore.google.com/detail/lndmfcpljnbpmlegfaedableblpcheio?utm_source=item-share-cb)
- **Microsoft Edge:** [Instalar nos Complementos do Microsoft Edge](https://microsoftedge.microsoft.com/addons/detail/legra-ufopa/eapapppclmbeghpjehmhhgfdhkoeongi?hl=pt-BR)
- **Mozilla Firefox:** [Instalar no Firefox Add-ons](https://addons.mozilla.org/pt-BR/firefox/addon/legra-ufopa/)

### Instalação local (desenvolvimento)

1. Baixe ou clone este repositório.
2. **Chrome / Edge:** abra `chrome://extensions` (Chrome) ou `edge://extensions` (Edge), ative o **Modo do desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta raiz do projeto.
3. **Firefox:** abra `about:debugging#/runtime/this-firefox`, clique em **Carregar extensão temporária...** e selecione o arquivo `manifest.json` (ou gere o `.zip` instalável rodando `node scripts/build-firefox-zip.mjs`, que requer **Node.js**).
4. Acesse o SIGAA, SIPAC, SIGRH, SIGAdmin, SIGEventos ou SIGEleição da UFOPA.

---

## Outras instituições

Este projeto **não é um tema universal** para todas as instalações do SIGAA/SIPAC/SIGAdmin — cada universidade costuma personalizar rotas, HTML, brasão e cores. No entanto, você pode **fazer um fork e usar como base** para a sua instituição:

1. **Rotas e domínios:** substitua `*.ufopa.edu.br` pelos domínios da sua instituição em [manifest.json](manifest.json).
2. **Identidade visual:** ajuste as cores da marca em [src/styles/tokens.css](src/styles/tokens.css) e troque o brasão em `src/assets/`.
3. **Seletores específicos:** revise e adapte os módulos em `src/pages/` conforme a versão e o HTML do SIGAA da sua instituição.
4. **Validação:** rode `node scripts/validate-project.mjs` para garantir que o manifesto, scripts e estilos continuam íntegros.

---

## Estrutura do projeto

```text
SIGAA-MAIS/
├── manifest.json                 # Manifesto MV3 com rotas e módulos da UFOPA
├── README.md
├── docs/
│   └── screenshots/              # Capturas de tela (antes/depois, temas e mobile)
├── scripts/
│   ├── validate-project.mjs      # Validação estática (manifesto, JS e links)
│   └── build-firefox-zip.mjs     # Empacotamento da versão Firefox
├── src/
│   ├── assets/                   # Brasão da UFOPA e recursos visuais
│   ├── shared/                   # Utilitários DOM, ícones SVG, preferências e viewport
│   ├── styles/                   # Tokens, base, acessibilidade e temas
│   ├── popup/                    # Popup da extensão (tema, fonte e atalhos)
│   └── pages/                    # Estilos e scripts isolados por sistema/módulo
│       ├── sigaa/  sipac/  sigrh/    # Módulos por sistema (inclui portais públicos)
│       ├── admin/  cxpostal/         # SIGAdmin e Caixa Postal
│       └── sigeventos/ sigeleicao/ siged/ saad/
└── tests/                        # Fixtures e testes de regressão (Playwright)
```

---

## Verificação e testes

- **Validação estática** (requer Node.js):
  ```bash
  node scripts/validate-project.mjs
  ```
- **Testes de regressão** (requer Python + Playwright + Chromium):
  ```bash
  python tests/run-ava-regression.py
  python tests/run-menu-navigation-regression.py
  python tests/run-pesquisa-regression.py
  python tests/run-extensao-regression.py
  ```

---

## Contribuição

Contribuições são muito bem-vindas! Seja reportando bugs, sugerindo melhorias visuais ou refatorando novas páginas do SIGAA/SIPAC/SIGRH/SIGAdmin/SIGEventos/SIGEleição:

1. Faça um **fork** do repositório.
2. Crie uma **branch** para sua alteração (`git checkout -b feat/minha-melhoria`).
3. Siga os padrões do projeto (tokens de design em [src/styles/tokens.css](src/styles/tokens.css), responsividade mobile, acessibilidade e preservação dos scripts legados).
4. Execute `node scripts/validate-project.mjs` antes de enviar.
5. Abra um **Pull Request** descrevendo o que foi alterado (se for visual, inclua capturas de tela **antes/depois**).

---

## Reportar erros, solicitar páginas e contato

Encontrou algum erro, quebra de layout ou quer solicitar suporte visual para uma página que ainda não foi adaptada? Abra uma *issue* no repositório ou envie um e-mail para:

- **E-mail:** [fabioargel3@gmail.com](mailto:fabioargel3@gmail.com)

Para agilizar o atendimento, inclua:
- **Página / URL** exata onde o erro ocorreu (ou da nova página solicitada);
- **Navegador** (Chrome, Edge ou Firefox) e **tema** em uso (Claro, Escuro ou Alto Contraste);
- **Captura de tela** (se for erro visual) ou o **código-fonte HTML** da página (para adaptação de novas telas).

---

## Licença

Este projeto é distribuído sob a licença **MIT** — você pode usar, modificar e adaptar (inclusive para outras instituições), mantendo os créditos originais.

---

<div align="center">

Feito para a comunidade acadêmica da **UFOPA**.

</div>
