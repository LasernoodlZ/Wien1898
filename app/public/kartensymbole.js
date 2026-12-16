'use strict';
// Symbole für Kartenmarkierungen (24×24, eigene Zeichnungen). Gemeinsam für die Spielleiteransicht
// und das Spielerfenster. Die Liste der erlaubten Namen steht in schema.js (MARKER_ICONS).
(function (root) {
  const F = d => `<path d="${d}"/>`;
  const ICONS = {
    haus:    { label: 'Haus',          svg: F('M12 3 2 11.5h3V21h5v-6h4v6h5v-9.5h3Z') },
    burg:    { label: 'Burg',          svg: F('M3 21V7h3v2.5h2.5V7h3v2.5H14V7h3v2.5h1.5V7h3v14h-7v-4.5a2.5 2.5 0 0 0-5 0V21Z') },
    kirche:  { label: 'Kirche',        svg: F('M11 1.5h2v3h3v2h-3V9l6 4.5V21h-5v-4a2 2 0 0 0-4 0v4H5v-7.5L11 9V6.5H8v-2h3Z') },
    turm:    { label: 'Turm',          svg: F('M7 2h2.5v2H11V2h2v2h1.5V2H17v5.5l-1.5 1.5V21h-7V9L7 7.5Z') },
    taverne: { label: 'Gasthaus',      svg: F('M5 5.5h10.5V21H5Zm10.5 3h1.8a2.7 2.7 0 0 1 2.7 2.7v3.1a2.7 2.7 0 0 1-2.7 2.7h-1.8v-2.2h1.6a.8.8 0 0 0 .8-.8v-2.5a.8.8 0 0 0-.8-.8h-1.6ZM4 3h12.5v2H4Z') },
    hafen:   { label: 'Hafen',         svg: F('M12 2.5a2.6 2.6 0 0 1 1 5v2h3.5V11.5H13v7.4a6 6 0 0 0 5-4.4l-1.6-.5 3.4-2.6.8 4.1-1.5-.4A8.2 8.2 0 0 1 12 21.5a8.2 8.2 0 0 1-7.1-6.4l-1.5.4.8-4.1 3.4 2.6-1.6.5a6 6 0 0 0 5 4.4v-7.4H7.5V9.5H11v-2a2.6 2.6 0 0 1 1-5Zm0 1.8a.8.8 0 1 0 0 1.6.8.8 0 0 0 0-1.6Z') },
    zelt:    { label: 'Lager',         svg: F('M12 3 2 21h7.5L12 15.5 14.5 21H22Z') },
    hoehle:  { label: 'Höhle',         svg: F('M1.5 21C2.5 12 6.5 6 12 6s9.5 6 10.5 15h-6.5c0-3.5-1.8-6.5-4-6.5s-4 3-4 6.5Z') },
    wald:    { label: 'Wald',          svg: F('M12 2 5 12h3l-4 6h7v4h2v-4h7l-4-6h3Z') },
    berg:    { label: 'Berg',          svg: F('M1.5 20.5 9 6.5l4.2 6.8 2.3-3.3 7 10.5Z') },
    stern:   { label: 'Wichtig',       svg: F('M12 2l2.9 6.6 7.1.7-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.3l7.1-.7Z') },
    gefahr:  { label: 'Gefahr',        svg: F('M12 2.5 22.5 20.5h-21Zm-1.2 6v6h2.4v-6Zm0 7.6v2.3h2.4v-2.3Z') },
    punkt:   { label: 'Punkt',         svg: '<circle cx="12" cy="12" r="6"/>' }
  };
  function svg(name, cls) {
    const i = ICONS[name] || ICONS.haus;
    return `<svg class="${cls || 'mk-svg'}" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">${i.svg}</svg>`;
  }
  root.KARTENSYMBOLE = { ICONS, svg };
})(typeof window !== 'undefined' ? window : globalThis);
