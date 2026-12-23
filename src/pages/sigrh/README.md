# SIGRH (`https://sigrh.ufopa.edu.br/sigrh/*`)

Módulos e páginas do **SIGRH** no Legra UFOPA, seguindo o padrão visual de [.stitch/DESIGN.md](../../../.stitch/DESIGN.md) e [AGENTS.md](../../../AGENTS.md).

## Portal Público (`/sigrh/public/*`)

- `public/public-catalog.js`: catálogo em memória dos 11 módulos públicos do SIGRH, extração dinâmica dos links reais da Home (preservando `jsfcljs` e `ViewState`) e busca global normalizada.
- `public/home-panels.js`: enriquecimento não-destrutivo dos painéis da Home (`#opcoes-modulo`), cards `.opcao`, lista de Consultas Servidor, Documentos/P.C.C.T.A.E, Relatórios Estatísticos (com filtro local entre mensais e anuais), Notícias e Comunicados (`#noticias`) e neutralização do slider legado do ExtJS.
- `public/portal-publico.js`: shell institucional de 3 faixas (topbar, subbarra e barra horizontal de módulos com dropdowns), header mobile, drawer lateral pesquisável, tabbar mobile e fallback seguro para subpáginas públicas.
- `public/portal-publico-shell.css`, `public/portal-publico.css`, `public/portal-publico-mobile.css`: estilos escopados em `body.sigaa-ux-sigrh-public-active` com suporte completo aos temas Claro, Escuro e Alto Contraste.

## Login (`/sigrh/login.jsf`, `/sigrh/`, `/sigrh/mobile/touch/login.jsf`)

- Reutiliza o módulo unificado [login.js](../sigaa/login/login.js), [login.css](../sigaa/login/login.css) e [login-mobile-nav.js](../sigaa/login/login-mobile-nav.js) registrado no [manifest.json](../../../manifest.json), com detecção automática para `sigrh`, rótulo `Entrar no SIGRH`, aviso de senha, cartões de sistemas institucionais, recuperação de acesso e cadastro de servidor.
