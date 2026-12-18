'use strict';
// Darstellung der Fundstücke – gemeinsam für das Spielerfenster (karte.html) und die Spielervorschau
// der Spielleitung (app.js). Bekommt nur Daten in der Form von REL.playerItems:
//   { id, name, bild?, text, abschnitte: [{ id, titel, text, papier? }] }
// Texte werden als schlichter Text gezeigt (Absätze, Zeilenumbrüche), nie als HTML oder Markdown mit Verweisen.
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  // Offene Angaben wie „[Uhrzeit]“ (nicht „[[Verweis]]“)
  const PLACEHOLDER = /(?<!\[)\[(?!\[)([^\[\]\n]{1,60})\](?!\])/g;
  function placeholders(text) {
    return [...String(text || '').matchAll(PLACEHOLDER)].map(m => m[0]);
  }

  // Absätze an Leerzeilen, einzelne Zeilenumbrüche bleiben. opts.mark: offene Angaben hervorheben (nur Vorschau)
  function textHtml(text, opts) {
    const paras = String(text || '').replace(/\r/g, '').split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    return paras.map(p => {
      let h = esc(p);
      if (opts && opts.mark) h = h.replace(PLACEHOLDER, m => `<mark class="fs-open" title="Vor der Freigabe klären">${m}</mark>`);
      return `<p>${h.replace(/\n/g, '<br>')}</p>`;
    }).join('');
  }

  // Ruhige Ersatzdarstellung ohne Bild
  const PLACEHOLDER_ART = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="14" y="10" width="36" height="44" rx="3" fill="none" stroke="currentColor" stroke-width="2.5"/><path d="M21 22h22M21 30h22M21 38h14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
  function artHtml(it, cls) {
    return it.bild
      ? `<span class="${cls}"><img src="/api/medien/${encodeURIComponent(it.bild)}" alt="" draggable="false" data-fs-img></span>`
      : `<span class="${cls} fs-none">${PLACEHOLDER_ART}</span>`;
  }

  function tileHtml(it, opts) {
    opts = opts || {};
    return `<button type="button" class="fs-tile ${opts.neu ? 'neu' : ''}" data-fid="${esc(it.id)}">
      ${artHtml(it, 'fs-art')}
      <span class="fs-name">${esc(it.name)}</span>
      ${opts.neu ? '<span class="fs-neu">neu</span>' : ''}</button>`;
  }

  function detailHtml(it, opts) {
    opts = opts || {};
    const parts = (it.abschnitte || []).map(a => `<section class="fs-part ${a.papier ? 'papier' : ''} ${opts.fresh && opts.fresh.has(a.id) ? 'neu' : ''}" data-part="${esc(a.id)}">
        ${a.titel || opts.partNote ? `<h3>${esc(a.titel)}${opts.partNote ? opts.partNote(a) : ''}</h3>` : ''}<div class="fs-text">${textHtml(a.text, opts)}</div></section>`).join('');
    return `<article class="fs-detail" data-fid="${esc(it.id)}">
      ${opts.back === false ? '' : '<button type="button" class="fs-back" data-fs-back>‹ Alle Fundstücke</button>'}
      ${artHtml(it, 'fs-figure')}
      <h2>${esc(it.name)}</h2>
      ${it.text ? `<div class="fs-text fs-desc">${textHtml(it.text, opts)}</div>` : ''}
      ${parts}
    </article>`;
  }

  // Fehlende Bilddatei: ruhige Ersatzdarstellung statt eines kaputten Bildes
  function fixImages(scope) {
    for (const img of scope.querySelectorAll('img[data-fs-img]')) {
      if (img.dataset.fsWatch) continue;
      img.dataset.fsWatch = '1';
      const swap = () => { const box = img.parentElement; if (box) { box.classList.add('fs-none'); box.innerHTML = PLACEHOLDER_ART; } };
      if (img.complete && img.naturalWidth === 0) swap(); else img.addEventListener('error', swap);
    }
  }

  const api = { esc, placeholders, textHtml, tileHtml, detailHtml, fixImages };
  root.FUNDSTUECKE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
