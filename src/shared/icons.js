/* SIGAA UX — Biblioteca de ícones SVG
   Fonte única de ícones para login e portal do discente.
   Uso: SigaaUX.Icons.makeSvg('book', 'minha-classe') */

window.SigaaUX = window.SigaaUX || {};

window.SigaaUX.Icons = (() => {
  "use strict";

  const paths = {
    // ── Ícones do portal do discente (menuIcons) ──────────────────────────────
    book:        '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 11h8"/>',
    research:    '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
    sparkles:    '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7L12 3Z"/><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15ZM5 2l.7 2.3L8 5l-2.3.7L5 8l-.7-2.3L2 5l2.3-.7L5 2Z"/>',
    monitor:     '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4M7 9h10m-10 4h6"/>',
    network:     '<circle cx="12" cy="5" r="2.5"/><circle cx="5" cy="18" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="m10.8 7.2-4.5 8.5m6.9-8.5 4.5 8.5M7.5 18h9"/>',
    library:     '<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 0 4 22V4.5Z"/><path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20M8 6h8M8 10h8M8 13h5"/>',
    shield:      '<path d="M12 3 20 7v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4Z"/><path d="m8.5 12 2.2 2.2 4.8-5"/>',
    briefcase:   '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V4h8v3M3 12h18m-11 0v2h4v-2"/>',
    globe:       '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    more:        '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    menu:        '<path d="M4 6h16M4 12h16M4 18h16"/>',
    file:        '<path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>',
    fileCheck:   '<path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5m-11 5 2.2 2.2L15 10"/>',
    user:        '<circle cx="12" cy="8" r="3.5"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    mail:        '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    utensils:    '<path d="M7 3v7m-3-7v4a3 3 0 0 0 6 0V3M7 10v11M17 3v18m0-18c3 2 3 7 0 9"/>',
    app:         '<rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/>',
    calendar:    '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18M8 14h3m-3 3h6"/>',
    clipboard:   '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8 10h8m-8 4h8m-8 4h5"/>',
    chart:       '<path d="M4 20V4m0 16h17"/><rect x="7" y="12" width="3" height="5" rx=".5"/><rect x="13" y="8" width="3" height="9" rx=".5"/><rect x="19" y="5" width="2" height="12" rx=".5"/>',
    wallet:      '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M3 9h18M16 14h2M6 6V4h12"/>',
    graduation:  '<path d="m2 9 10-6 10 6-10 6L2 9Z"/><path d="M6 12v5c4 3 8 3 12 0v-5M22 9v6"/>',
    check:       '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    clock:       '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    heart:       '<path d="M20.8 8.8c0 5.4-8.8 11-8.8 11S3.2 14.2 3.2 8.8A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6Z"/>',
    folder:      '<path d="M3 6a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z"/><path d="M3 9h18"/>',
    caret:       '<path d="m8 10 4 4 4-4"/>',
    chevron:     '<path d="m9 5 7 7-7 7"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp:   '<path d="m18 15-6-6-6 6"/>',
    chevronLeft: '<path d="m15 19-7-7 7-7"/>',
    chevronRight:'<path d="m9 5 7 7-7 7"/>',
    history:     '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    plus:        '<path d="M12 5v14M5 12h14"/>',
    list:        '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    externalLink:'<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14 21 3"/>',
    fileText:    '<path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5M8 13h8M8 17h6"/>',
    chevronsLeft:'<path d="m11 17-5-5 5-5m7 10-5-5 5-5"/>',
    chevronsRight:'<path d="m7 7 5 5-5 5m6-10 5 5-5 5"/>',
    close:       '<path d="m18 6-12 12M6 6l12 12"/>',
    filePdf:     '<path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h5"/><path d="M7.2 16.8h1.1a1.1 1.1 0 0 0 0-2.2H7.2v3.8m4.1-3.8v3.8h.7a1.9 1.9 0 0 0 0-3.8h-.7m4.1 0v3.8m0-3.8h2.2m-2.2 1.8h1.8"/>',
    clipboardCheck:'<rect x="5" y="4" width="14" height="18" rx="2"/><path d="M9 4.5V3h6v1.5M8 11h8m-8 4 2 2 4-4"/>',
    pause:       '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    play:        '<polygon points="5 3 19 12 5 21 5 3"/>',
    home:        '<path d="M11.25 2.55a1.15 1.15 0 0 1 1.5 0l8.25 6.9V18.8A2.2 2.2 0 0 1 18.8 21h-4.8v-6.2a1.6 1.6 0 0 0-1.6-1.6h-.8a1.6 1.6 0 0 0-1.6 1.6V21H5.2A2.2 2.2 0 0 1 3 18.8V9.45l8.25-6.9Z"/>',
    printer:     '<path d="M6 9V3h12v6"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8" rx="1"/>',
    refresh:     '<path d="M21 12a9 9 0 0 0-15-6.7L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 15 6.7L21 16"/><path d="M16 16h5v5"/>',
    settings:    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>',
    swap:        '<path d="M7 4 3 8l4 4"/><path d="M3 8h14a3 3 0 0 1 3 3v1"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7a3 3 0 0 1-3-3v-1"/>',
    undo:        '<path d="M9 14 4 9l5-5"/><path d="M4 9h9a7 7 0 0 1 7 7v1"/>',
    arrowLeft:   '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',

    // ── Ícone de marca (brand) ────────────────────────────────────────────────
    brand:       '<path d="M3 9.5 12 4l9 5.5-9 5.5-9-5.5Z"/><path d="M6.5 12v4.5c3.7 2.8 7.3 2.8 11 0V12M21 10v6"/>',

    // ── Ícones de sistemas (login.js — svgIcons) ──────────────────────────────
    sigaa:       '<path d="m3 8 9-5 9 5-9 5-9-5Z"/><path d="M6 10v5c4 3 8 3 12 0v-5M21 9v6"/>',
    sipac:       '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h2m2 0h2m-6 4h2m2 0h2m-5 7v-4h4v4"/>',
    sigrh:       '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    siged:       '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8m-8 4h8"/>',
    sigeleicao:  '<path d="M4 4h16v13H4zM8 21h8m-4-4v4M8 8h8m-8 4h5"/>',
    sigeventos:  '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18m-13 4h3m-3 3h6"/>',
    sigadmin:    '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    saad:        '<path d="M3 3v18h18M7 14l4-4 3 3 6-7"/><path d="M16 6h4v4"/>',
    professor:   '<circle cx="9" cy="8" r="4"/><path d="M2 21v-2a7 7 0 0 1 14 0v2M19 8v6m-3-3h6"/>',
    student:     '<path d="m2 9 10-6 10 6-10 6L2 9Z"/><path d="M6 12v5c4 3 8 3 12 0v-5m4-3v7"/>',
    family:      '<circle cx="9" cy="7" r="3.5"/><circle cx="17" cy="9" r="2.5"/><path d="M2 21v-2a7 7 0 0 1 14 0v2m1-5a5 5 0 0 1 5 5"/>',
    info:        '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>'
  };

  const filled = new Set(["home"]);

  /** Cria elemento <svg> completo com o ícone solicitado. */
  function makeSvg(key, className) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    if (className) svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.75");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    if (filled.has(key)) {
      svg.setAttribute("fill", "currentColor");
      svg.setAttribute("stroke", "none");
      svg.classList.add("sigaa-ux-icon-filled");
    }
    svg.innerHTML = paths[key] || paths.file;
    return svg;
  }

  /** Cria <span> wrapper com o SVG dentro (para ícones inline). */
  function makeIcon(key, className) {
    const span = document.createElement("span");
    span.className = className || "sigaa-ux-icon";
    span.setAttribute("aria-hidden", "true");
    span.appendChild(makeSvg(key));
    return span;
  }

  return { paths, makeSvg, makeIcon };
})();
