'use strict';
// Kleiner Markdown-Renderer: Überschriften, Listen, Zitate, fett/kursiv, Trennlinie und [[Verweise]].
(function (root) {
const MD = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const unesc = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');

  // linkFn(ziel, anzeige) -> HTML
  function inline(text, linkFn) {
    let s = esc(text);
    s = s.replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (_, target, label) =>
      linkFn ? linkFn(unesc(target.trim()), label ? unesc(label.trim()) : null) : esc(label || target));
    s = s.replace(/\*\*([^*\n]+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*\w])\*([^*\n]+?)\*(?!\w)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^_\w])_([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>');
    return s;
  }

  function render(src, linkFn) {
    if (!src) return '';
    const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
    const out = [];
    let para = [];
    let list = null; // { tag, items }
    let quote = [];

    const flushPara = () => { if (para.length) { out.push('<p>' + para.map(l => inline(l, linkFn)).join('<br>') + '</p>'); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.tag}>` + list.items.map(i => `<li>${inline(i, linkFn)}</li>`).join('') + `</${list.tag}>`); list = null; } };
    const flushQuote = () => { if (quote.length) { out.push('<blockquote>' + render(quote.join('\n'), linkFn) + '</blockquote>'); quote = []; } };
    const flushAll = () => { flushPara(); flushList(); flushQuote(); };

    for (const raw of lines) {
      const line = raw.replace(/\s+$/, '');
      let m;
      if (/^>\s?/.test(line)) { flushPara(); flushList(); quote.push(line.replace(/^>\s?/, '')); continue; }
      if (quote.length) flushQuote();
      if (!line.trim()) { flushPara(); flushList(); continue; }
      if ((m = line.match(/^(#{1,3})\s+(.*)$/))) { flushAll(); const n = m[1].length + 2; out.push(`<h${n}>${inline(m[2], linkFn)}</h${n}>`); continue; }
      if (/^(-{3,}|\*{3,})$/.test(line.trim())) { flushAll(); out.push('<hr>'); continue; }
      if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) {
        flushPara();
        if (!list || list.tag !== 'ul') { flushList(); list = { tag: 'ul', items: [] }; }
        list.items.push(m[1]); continue;
      }
      if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
        flushPara();
        if (!list || list.tag !== 'ol') { flushList(); list = { tag: 'ol', items: [] }; }
        list.items.push(m[1]); continue;
      }
      if (list && /^\s{2,}\S/.test(line)) { list.items[list.items.length - 1] += ' ' + line.trim(); continue; }
      flushList();
      para.push(line);
    }
    flushAll();
    return out.join('\n');
  }

  // Reiner Text ohne Formatierung (für Suche und Vorschauen)
  function plain(src) {
    return String(src || '')
      .replace(/\[\[([^\]|\n]+?)(?:\|([^\]\n]+?))?\]\]/g, (_, t, l) => l || t)
      .replace(/[*_#>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  // Alle Verweisziele in einem Text
  function links(src) {
    const out = [];
    String(src || '').replace(/\[\[([^\]|\n]+?)(?:\|[^\]\n]+?)?\]\]/g, (_, t) => { out.push(t.trim()); return ''; });
    return out;
  }

  return { render, inline, plain, links, esc };
})();
root.MD = MD;
if (typeof module !== 'undefined' && module.exports) module.exports = MD;
})(typeof window !== 'undefined' ? window : globalThis);
