# Design System: Legra UFOPA (SIGAA MAIS)

Canonical design system extracted from the **Legra UFOPA** (`SIGAA-MAIS`) browser extension, which modernizes the **SIGAA**, **SIPAC**, and **SIGAdmin** academic portals of the **Universidade Federal do Oeste do Pará (UFOPA)** while preserving legacy HTML/JSF/Struts workflows.

## 1. Visual Theme & Atmosphere

Utilitarian, calm, high-legibility institutional academic interface designed for daily university workflows (enrollment, classes, virtual classroom/AVA, library, research, scholarships, and institutional messaging).

- **Surface & Lightness**: Light-first cool neutral canvas (`#f4f5f5`) paired with crisp pure white content cards (`#ffffff`) and subtle `1px` outer structural hairlines (`#e2e4e4`).
- **Institutional Identity**: Anchored by UFOPA Deep Institutional Green (`#0f6460`) on the sticky top bar, panel headers, table captions, and primary calls to action — authoritative without visual noise.
- **Visual Cleanliness**: Zero stacked borders (never combine card + table + fieldset borders), zero legacy gray/blue zebra row backgrounds (`linhaPar`/`linhaImpar` neutralized to surface), and clean `24x24` line-art SVG icons replacing legacy `.gif`/`.png` sprites.
- **Built-in Accessibility & Theming**: Ships with three first-class themes (**Light**, **Dark**, and **High Contrast**) plus dynamic font scaling (`A+` / `A-`), keyboard skip links (`Alt+1`–`Alt+4`), and full mobile-first card layouts.

## 2. Color Palette & Roles

### Primary Foundation (Light Default)
- **UFOPA Institutional Green (`#0f6460`)** (`--sigaa-ux-brand-950`, `--sigaa-ux-brand-700`, `--sigaa-ux-brand-600`, `--sigaa-ux-brand-500`): Sticky institutional header (`#info-sistema`), panel headings, table captions, primary buttons, active indicators, and focus ring core.
- **UFOPA Deep Hover Green (`#0b4c49`)** (`--sigaa-ux-brand-900`): Hover and pressed states on primary buttons, links, and active menu highlights.
- **Soft Canvas Gray (`#f4f5f5`)** (`--sigaa-ux-canvas`): Root page background framing elevated cards and tables.
- **Pure Surface White (`#ffffff`)** (`--sigaa-ux-surface`): Primary surface for cards, forms, data tables, user identity strip, navigation bar, dropdown menus, and footer.
- **Subtle Soft Surface (`#f7f8f8`)** (`--sigaa-ux-surface-soft`): Table column headers (`thead`), form footers (`tfoot`), secondary cards, and subtle row hover fills.
- **Structural Hairline (`#e2e4e4`)** (`--sigaa-ux-line`): Single `1px` external borders on cards, tables, inputs, and horizontal dividers.

### Brand Tints & Subtle Interactive Accents
- **Sage Mist (`#f5f6f6`)** (`--sigaa-ux-brand-50`): Academic semester pill background, table group/divider rows, and gentle hover fills.
- **Cool Interactive Tint (`#eceeee`)** (`--sigaa-ux-brand-100`): Secondary button hover, navigation item hover/open background, and active system card highlight.
- **Soft Accent Border (`#d8dcdc`)** (`--sigaa-ux-brand-200`): Header bottom accent divider, hover border reinforcement, and subtle text link underlines.

### Typography & Text Hierarchy
- **Charcoal Ink (`#1c1c1c`)** (`--sigaa-ux-ink`): Primary body copy, page titles, form labels, and table cell values.
- **Muted Slate (`#5f6368`)** (`--sigaa-ux-muted`): Supporting metadata, academic unit subtitles, action legends, empty-state descriptions, and footer text.
- **Header Crisp White (`#f8fbf9` / `#ffffff`)**: Headings and controls on the `#0f6460` institutional bar (`rgba(245, 250, 247, 0.78)` for header subtitles and `0.72` for session countdown).

### Functional Status States
- **Success / Institutional Info (`#0f6460`)** (`--sigaa-ux-success`, `--sigaa-ux-info`): Approved status badges, completion indicators, and info alerts (`#eef6f5` fill with `#d8dcdc` border).
- **Warning Amber (`#7a5800` text on `#fdf8e8` fill, `#e8d08a` border)** (`--sigaa-ux-warning-*`): Security notices, pending academic status badges, and warning alert banners.
- **Alert Crimson (`#b91c1c`, error banner `#991b1b` on `#fef2f2` fill, `#fecaca` border)** (`--sigaa-ux-error`): Validation errors, required markers, destructive icon buttons, and rejected states.

### Built-in Theme Overrides
- **Dark Mode (`data-sigaa-ux-theme="dark"`)**: Cool dark neutrals inspired by Discord paired with UFOPA Green — Canvas `#1e1f22`, Surface `#2b2d31`, Soft Surface `#313338`, Line `#3f4147`, Ink `#f2f3f5`, Muted `#b5bac1`; UFOPA Green `#0f6460` kept for headers, section captions, and primary CTAs; interactive teal accents `#147d78`–`#1b9e97`; Success `#23a55a`, Warning `#fde68a` on `#342a12`, Error `#f23f43`. **Strict rule**: all text (including links, menu hover/active labels, and `SAIR`) is white (`#f2f3f5` / `#ffffff`, never green); green SVGs (`#1b9e97`) appear *only* in navigation menus, while all other icons are white (`#ffffff`).
- **High Contrast (`data-sigaa-ux-theme="high-contrast"`)**: Pure black `#000000` canvas, surfaces, and headers with crisp `#ffffff` (`1.5px`–`2px`) borders; pure `#ffffff` body text; **High-Visibility Yellow (`#ffd60a`)** for links, active states, focus rings (`3px`), primary button fills (with `#000000` text), and menu SVGs; non-menu SVGs remain `#ffffff`; drop shadows disabled (`none`).

## 3. Typography Rules

- **Primary Font Stack (`--sigaa-ux-font`)**: `system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif` — clean, zero-latency native sans-serif enforced across 100% of UI elements, inputs, buttons, and legacy nested tables.
- **Strict 5-Step Token Scale** (dynamically scaled via `var(--sigaa-ux-font-scale, 1)` from header `A+` / `A-` controls):
  - **Large (`--sigaa-ux-size-lg`: `17px`)**: Header system title (`#info-sistema h1`), page breadcrumb title (`#conteudo > h2`), and login panel heading. Weight `700`, line-height `1.2`–`1.35`.
  - **Medium (`--sigaa-ux-size-md`: `14px`)**: Form/table captions, section subheadings, system shortcut card titles, and empty states. Weight `700` (headings) or `600` (empty states), line-height `1.35`–`1.45`.
  - **Base (`--sigaa-ux-size-base`: `13px`)**: Standard body text, table cells, form inputs, notice paragraphs, primary buttons, and student name. Weight `400` (prose), `600` (links/labels), or `700` (CTAs/panel headers), line-height `1.45`–`1.55`.
  - **Small (`--sigaa-ux-size-sm`: `12px`)**: Header subtitle, table column headers (`th`), navigation controls, quick-action buttons, action legends, metadata, and secondary links. Weight `400` (subtitles), `600` (nav/legends), or `700` (`th` and uppercase group labels), line-height `1.25`–`1.4`.
  - **Extra Small (`--sigaa-ux-size-xs`: `10px`)**: Session timer (`#tempoSessao`), font-scale pill badge, skip-link shortcut keycap, and institutional footer. Weight `400` or `700`, line-height `1.2`–`1.35`.
- **Weight & Tracking Rules**: Only weights `400`, `600`, and `700` are permitted. Default `letter-spacing: normal`; apply `0.03em` exclusively to `uppercase` headers, table `th`, group dividers, and skip links.

## 4. Component Stylings

- **Sticky Institutional Header (`#info-sistema`)**: Full-width `#0f6460` bar (`min-height: 72px`, `padding: 13px clamp(18px, 2.4vw, 38px)`, `position: sticky; top: 0; z-index: 1000`). Left: `42x42px` translucent badge (`rgba(255,255,255,0.08)`, `1px` border `rgba(255,255,255,0.16)`, `radius-lg: 14px`) containing the UFOPA crest, paired with bold `17px` title and `12px` subtitle. Center (on portal pages): translucent quick-menu search input (`max-width: 440px`, `min-height: 38px`, `rgba(255,255,255,0.12)` fill, `radius-md: 10px`) with dropdown results. Right: grouped utility controls (`A+`/`A-` pill, Theme dropdown button, session timer, and `SAIR` button, `min-height: 34px`, `radius-md: 10px`).
- **User Identity & Quick-Actions Strip (`#painel-usuario`)**: Full-width `#ffffff` strip (`min-height: 82px`, `1px solid #e2e4e4` bottom border). Left grid displays student name (`13px` bold), academic unit/course (`12px` muted), and semester pill (`#f5f6f6` fill, `1px` hairline, `radius-md: 10px`). Right flex row shows outline quick-action links (`min-height: 36px`, `padding: 8px 11px`, `16px` stroke SVG icon + `6px–8px` gap, `shadow-sm`).
- **Academic Navigation Bar (`#menu-dropdown`) — `@discente` Standard**: Persistent full-width white strip (`1px` bottom border, `global-menu.css`) preserved across subpages and JSF forwards via `sessionStorage` cache. Compact outline category triggers (`min-height: 38px`, `radius-md: 10px`, `16px` green SVG icon + `8px` gap, **no dropdown `"v"` caret**) open elevated dropdown surfaces (`radius-lg: 14px`, `shadow-lg`, `7px` inner padding, semantic icons on submenu items) via hover, click, or full keyboard navigation (`Tab`/`Shift+Tab`, arrow keys, `Enter`/`Space`, `Escape`). Paired with desktop quick-menu search (`.sigaa-ux-desktop-search`) in `#info-sistema`. On mobile (`<= 768px`), replaced by the sticky mobile header (`.sigaa-ux-mobile-header`), slide-out searchable navigation drawer (`.sigaa-ux-nav-drawer` with `#sigaa-ux-drawer-search`, embedded `A+`/`A-` and Theme switcher, expandable sections, and `.sigaa-ux-drawer-account-item--exit`), and fixed 5-slot bottom tabbar (`.sigaa-ux-tabbar` with highlighted center search button).
- **Buttons**:
  - *Primary (`.sigaa-ux-btn-primary`)*: Solid `#0f6460` fill (`#0b4c49` hover), `#ffffff` text, `min-height: 40px` (`42px–47px` form submit), `padding: 8px 20px`, `radius-md: 10px` (`radius-sm: 6px` inline), `shadow-sm`, `gap: 8px`.
  - *Secondary / Back Bar (`.sigaa-ux-btn-secondary`, `.sigaa-ux-back-link`)*: `#ffffff` fill, `1px solid #e2e4e4`, `#1c1c1c` or `#0f6460` text, hover `#eceeee` fill + `#d8dcdc` border.
  - *Icon Action Buttons (`.sigaa-ux-view-action`)*: `36x36px` desktop (`44x44px` mobile), `radius-md: 10px`, `1px solid #e2e4e4`, centered `16px` stroke SVG (`#0f6460`, or `#b91c1c` for danger).
- **Cards, Panels, Notices & Tables**:
  - *Breadcrumb Header (`#conteudo > h2`)*: White card (`padding: 12px 16px`, `radius-md: 10px`, `1px` border, `shadow-sm`) with `#0f6460` parent link and `#1c1c1c` current page title.
  - *Operation Notice (`.descricaoOperacao` / `.sigaa-ux-operation-notice`)*: White card (`padding: 16px 20px`, `radius-md: 10px`, `1px` border, optional `4px` left `#0f6460` accent bar).
  - *Dashboard Panels & Data Tables (`.sigaa-ux-panel`, `table.listagem`, `table.formulario`, `table.visualizacao`)*: Single `1px solid #e2e4e4` outer frame, `radius-lg: 14px`, `shadow-sm`, `#0f6460` caption/header bar (`12px 16px` padding, `#ffffff` bold text), clean `#ffffff` data rows (`10px 14px` padding) with subtle `#f5f6f6` hover and `#f7f8f8` `tfoot` action bar.
  - *Collapsible Filter Bar (`.sigaa-ux-filter-toggle`)*: Full-width white button (`min-height: 46px`, `radius-lg: 14px`) showing filter icon, title, toggle hint, and rotating chevron to collapse search filters once results load.
  - *Inputs & Selects*: `min-height: 36px–40px` (`46px` login), `padding: 8px 12px`, `#ffffff` fill, `1px` border, `radius-sm: 6px` (`radius-md: 10px` login), `#0f6460` focus border + `0 0 0 3px rgba(15, 100, 96, .28)` focus ring.
  - *Action Legend (`.infoAltRem`)*: Centered flex card (`padding: 10px 14px`, `radius-md: 10px`) pairing `16px` stroke SVGs (`gap: 6px`) with `12px` `#5f6368` descriptions.
  - *Global Alerts (`#painel-erros`)*: Semantic banner (`padding: 12px 14px`, `radius-md: 10px`) with `20px` icon, message list, and `32x32px` (`44x44px` mobile) close button.
- **Iconography (`SigaaUX.Icons`)**: Consistent `24x24` viewBox outline SVGs (`fill: none`, `stroke: currentColor`, `stroke-width: 1.75`, `stroke-linecap: round`, `stroke-linejoin: round`) across navigation, actions, legends, and empty states (`32x32px` empty-state icon).

## 5. Layout Principles

- **Shell & Content Width**: Full-width sticky header/user/nav chrome above a centered `#conteudo` workspace (`max-width: 1200px`, `padding: 22px clamp(14px, 3vw, 32px) 32px`). Login uses a centered framed card (`max-width: 1080px`, `radius-xl: 20px`, `shadow-lg`) over `#f4f5f5` canvas.
- **Spacing Scale (`4px` base)**: `--sigaa-ux-space-1: 4px`, `space-2: 8px`, `space-3: 12px`, `space-4: 16px`, `space-5: 24px`, `space-6: 32px`.
- **Border Radii**: `--sigaa-ux-radius-sm: 6px`, `radius-md: 10px`, `radius-lg: 14px`, `radius-xl: 20px`.
- **Elevation**: `--sigaa-ux-shadow-sm: 0 1px 3px rgba(0,0,0,.06)`, `shadow-md: 0 4px 12px rgba(0,0,0,.10)`, `shadow-lg: 0 12px 32px rgba(0,0,0,.13)`.
- **Responsive Breakpoints**:
  - `<= 1120px` / `<= 1024px`: User strip stacks identity above quick actions; desktop search wraps full width; 4-column card grids collapse to 2 columns.
  - `<= 768px` / `<= 640px`: Strict zero horizontal overflow (`overflow-x: clip`, `min-width: 0`); session timer hidden; quick actions form a 2-column grid; `table.formulario`, `table.listagem`, and `table.visualizacao` transform into stacked vertical cards with `data-label` field rows and transparent table/tbody wrappers; touch targets enforced at `38px–44px` minimum (`44x44px` for icon actions and header/drawer buttons).
- **Accessibility**: Keyboard skip-link bar (`Alt+1`–`Alt+4`, hidden until `:focus-within`), `3px` `:focus-visible` outlines, WCAG AA contrast across all 3 themes, `prefers-reduced-motion: reduce`, and `forced-colors: active` support.

## 6. Design System Notes for Stitch Generation

- **Atmosphere keywords**: Clean institutional academic UI, calm utilitarian layout, UFOPA Institutional Green (`#0f6460`), Soft Canvas Gray (`#f4f5f5`), Pure Surface White (`#ffffff`) cards, single `1px` `#e2e4e4` outer borders, zero nested boxes, crisp `24x24` line-art SVG icons, strict native sans-serif typography (`10px`/`12px`/`13px`/`14px`/`17px`).
- **Key Guardrails**: Never stack borders inside cards/tables; never use legacy gray/blue zebra striping; keep weights strictly to `400`, `600`, and `700`; preserve `44x44px` mobile touch targets; in Dark Mode keep all text white (`#f2f3f5`/`#ffffff`) and green SVGs (`#1b9e97`) exclusively inside navigation menus; in High Contrast use `#000000` backgrounds, `#ffffff` borders/text, and `#ffd60a` accents/links/menu icons.
- **Component Prompts for Future Screens**:
  - *Portal Shell + Subpage*: "Create a `1280px` desktop SIGAA UFOPA subpage with the sticky `#0f6460` institutional header (UFOPA crest badge, quick menu search, `A+`/`A-`, theme switcher, `SAIR`), `#ffffff` user identity and quick-action bar, breadcrumb card, collapsible search filter card, action legend strip, and a `14px`-rounded `#ffffff` listing table with `#0f6460` caption bar and `36x36px` SVG icon action buttons over `#f4f5f5` canvas."
  - *Mobile Card Listing*: "Create a `390px` mobile view of the same listing page using a sticky `#0f6460` mobile header with menu drawer button, stacked `14px`-rounded `#ffffff` cards converting table rows into `data-label` key-value pairs with `44x44px` icon action buttons, zero horizontal overflow, and a fixed bottom tabbar."
  - *Dark & High-Contrast Variants*: "Generate Dark Mode (`#1e1f22` canvas, `#2b2d31` cards, `#0f6460` headers, white `#f2f3f5` text, `#1b9e97` SVGs only in menus) and High-Contrast Mode (`#000000` surfaces, `#ffffff` `1.5px` borders and text, `#ffd60a` links, primary buttons, and menu icons) variants preserving identical layout geometry."
