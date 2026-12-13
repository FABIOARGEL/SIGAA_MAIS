# Changelog — Legra UFOPA

Todas as mudanças relevantes deste projeto são documentadas neste arquivo.

## [0.0.8] — 2026-12-13

### Adicionado
- **Exportação de Grade Horária em PNG** (`src/pages/discente/grade-horaria.js`, `src/pages/discente/grade-horaria.css`): botão "Baixar Grade (PNG)" por semestre no Portal do Discente e em "Ver Todas as Turmas", com interpretação automática dos horários oficiais da UFOPA (Manhã, Tarde e Noite).
- **Barra de Atalhos de Acessibilidade / Skip Links** (`src/shared/skip-links.js`, `src/styles/accessibility.css`): navegação rápida por teclado (`Tab` e atalhos `Alt + 1` a `Alt + 4` para Conteúdo, Menu, Busca e Início), anúncios via `aria-live` e suporte completo ao modo Alto Contraste em todas as rotas.
- **Popup oficial da extensão (`src/popup/`)** e ícones declarados em `manifest.json`, com seletor de tema (Claro, Escuro e Alto Contraste), controle de tamanho de fonte sincronizado em tempo real com todas as abas da UFOPA e atalhos rápidos para SIGAA, SIPAC e Caixa Postal.
- **Fallback Universal Seguro** (`src/shared/fallback.js`, `src/styles/fallback.css`, `src/styles/fallback-mobile.css`): padroniza automaticamente qualquer página do SIGAA que ainda não possui módulo dedicado, preservando scripts legados (JSF/Struts/Prototype) e ignorando Portal Docente, AVA, páginas públicas e relatórios de impressão.
- **Arquitetura compartilhada (`page-shell` e `page-components`)**: centralização de cabeçalho institucional, painel do usuário, rodapé e componentes comuns de conteúdo em `src/styles/page-shell.css`, `src/styles/page-shell-mobile.css`, `src/styles/page-components.css` e `src/shared/page-shell.js`.
- Documentação de privacidade ([PRIVACY.md](PRIVACY.md)) e histórico de versões ([CHANGELOG.md](CHANGELOG.md)).

### Melhorado
- Redução de mais de **43.000 linhas** de código duplicado (CSS e JS) mantendo 100% da identidade visual e responsividade.
- Cards mobile mais legíveis em "Ver Todas as Turmas" (`src/pages/discente/todas-turmas.js`, `src/pages/discente/todas-turmas-mobile.css`), com resumo de turma, carga horária, horário e datas com ícone de calendário.
- Simplificação de seletores em `src/pages/discente/mobile-nav.css` (-186 KB).
- Aprimoramentos de layout e responsividade em Atestado de Matrícula, Relatório de Índices, Buscar Projetos de Pesquisa, Consulta de Cursos e temas Dark/Alto Contraste.
- Limpeza de chaves duplicadas em `src/shared/icons.js` e ampliação da validação estática em `scripts/validate-project.mjs`.

## [0.0.7] — 2026-12-11

### Adicionado
- Acordeão por semestre apenas no mobile na tela de turmas.
- README atualizado com links das lojas (Chrome Web Store, Edge Add-ons e Firefox Add-ons), galeria Antes/Depois e seções de apoio.

### Corrigido
- Ajustes de cabeçalho sticky, contraste em menus/tabbar e scroll de submenus em todos os temas.
- Unificação do menu no cabeçalho sticky do AVA e abertura da sidebar pela busca mobile.
- Remoção de bordas extras nos submenus e correção de scroll aninhado.
- Remoção de degradês e sombras para padronizar cabeçalho institucional liso.

## [0.0.6] — 2026-12-09

### Corrigido
- Padronização das ferramentas do cabeçalho no Login desktop e adição de sidebar mobile.

## [0.0.5] — 2026-12-07

### Adicionado
- Registro completo dos módulos da Turma Virtual (AVA) no manifesto.
