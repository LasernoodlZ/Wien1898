'use strict';
// Symbolbogen zerlegen: findet in einem Bild mit transparentem Hintergrund die einzelnen Motive.
// Arbeitet auf rohen RGBA-Daten (Canvas im Browser, Tests in Node), ohne Bildbibliothek.
//   transparency(rgba, w, h)       → wie viel des Bildes durchsichtig ist, Ecken, Urteil
//   findParts(rgba, w, h, opts)    → Ausschnitte [{ x, y, w, h, pixels, touches }] von links nach rechts
//   cutPart(rgba, w, h, parts, i)  → RGBA des Ausschnitts i, nur mit den Pixeln dieses Motivs
//   contentBox(rgba, w, h)         → Rahmen um alle nicht ganz durchsichtigen Pixel (mit etwas Rand)
// Nahe beieinanderliegende Teile (z. B. Baum neben Haus) werden zu einem Motiv zusammengefasst,
// damit nichts abgeschnitten wird. Ausschnitte dürfen sich überlappen: cutPart lässt Pixel
// benachbarter Motive weg, sodass jedes Symbol frei steht.
(function (root) {
  const ALPHA = 24; // ab dieser Deckkraft zählt ein Pixel zum Motiv
  // Abstand in Prozent der längeren Seite, bis zu dem Teile zusammengehören. Gezeichnete Bögen
  // haben oft nur 1–2 % Zwischenraum zwischen den Motiven, darum bewusst klein.
  const DEFAULT_GAP = 0.25;

  function transparency(rgba, w, h) {
    let clear = 0, partial = 0;
    for (let i = 3; i < rgba.length; i += 4) {
      const a = rgba[i];
      if (a < 10) clear++; else if (a < 245) partial++;
    }
    const total = w * h || 1;
    const at = (x, y) => rgba[(y * w + x) * 4 + 3];
    const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
    const cornersClear = corners.filter(a => a < 10).length;
    const share = clear / total;
    let verdict;
    if (clear === 0 && partial === 0) verdict = 'kein';          // keine Transparenz: Hintergrund ist Teil des Bildes
    else if (share < 0.05 || cornersClear < 2) verdict = 'wenig'; // Ecken oder Fläche kaum durchsichtig
    else verdict = 'ok';
    return { share, partial: partial / total, cornersClear, verdict };
  }

  // gap: Abstand in Prozent der längeren Bildseite, bis zu dem Teile zusammengefasst werden
  function findParts(rgba, w, h, opts) {
    opts = opts || {};
    const gapPct = opts.gap ?? DEFAULT_GAP;
    const cell = Math.max(1, Math.round(Math.max(w, h) / 360));
    const gw = Math.ceil(w / cell), gh = Math.ceil(h / cell);
    const grid = new Uint32Array(gw * gh); // deckende Pixel je Zelle
    for (let y = 0; y < h; y++) {
      const gy = (y / cell) | 0;
      for (let x = 0; x < w; x++) if (rgba[(y * w + x) * 4 + 3] >= ALPHA) grid[gy * gw + ((x / cell) | 0)]++;
    }
    // Teile innerhalb des Abstands verbinden (Dilatation), dann zusammenhängende Gebiete suchen
    const r = Math.max(0, Math.round(Math.max(gw, gh) * gapPct / 100));
    const dil = new Uint8Array(gw * gh);
    for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
      if (!grid[gy * gw + gx]) continue;
      for (let dy = -r; dy <= r; dy++) {
        const yy = gy + dy; if (yy < 0 || yy >= gh) continue;
        for (let dx = -r; dx <= r; dx++) { const xx = gx + dx; if (xx >= 0 && xx < gw) dil[yy * gw + xx] = 1; }
      }
    }
    const label = new Int32Array(gw * gh).fill(-1);
    const comps = [];
    for (let start = 0; start < gw * gh; start++) {
      if (!dil[start] || label[start] >= 0) continue;
      const c = { x0: Infinity, y0: Infinity, x1: -1, y1: -1, pixels: 0 };
      const stack = [start]; label[start] = comps.length;
      while (stack.length) {
        const p = stack.pop();
        const px = p % gw, py = (p / gw) | 0;
        if (grid[p]) { c.pixels += grid[p]; c.x0 = Math.min(c.x0, px); c.y0 = Math.min(c.y0, py); c.x1 = Math.max(c.x1, px); c.y1 = Math.max(c.y1, py); }
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const nx = px + dx, ny = py + dy;
          if (nx < 0 || ny < 0 || nx >= gw || ny >= gh) continue;
          const q = ny * gw + nx;
          if (dil[q] && label[q] < 0) { label[q] = comps.length; stack.push(q); }
        }
      }
      if (c.x1 >= 0) comps.push(c);
    }
    const totalPx = comps.reduce((s, c) => s + c.pixels, 0) || 1;
    const minShare = opts.minShare ?? 0.004; // vereinzelte Staubpixel ignorieren
    const parts = comps.filter(c => c.pixels / totalPx >= minShare).map(c => {
      // Zellgrenzen in Pixel, großzügig (ganze Zellen), dann Rand
      let x0 = c.x0 * cell, y0 = c.y0 * cell, x1 = Math.min(w, (c.x1 + 1) * cell), y1 = Math.min(h, (c.y1 + 1) * cell);
      const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.04) + 2;
      x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w, x1 + pad); y1 = Math.min(h, y1 + pad);
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, pixels: c.pixels, comp: comps.indexOf(c),
        edge: c.x0 === 0 || c.y0 === 0 || c.x1 === gw - 1 || c.y1 === gh - 1 };
    });
    // Reihen bilden, dann von links nach rechts
    parts.sort((a, b) => (a.y + a.h / 2) - (b.y + b.h / 2));
    const rows = [];
    for (const p of parts) {
      const row = rows.find(rw => p.y < rw.y1 && p.y + p.h > rw.y0);
      if (row) { row.items.push(p); row.y0 = Math.min(row.y0, p.y); row.y1 = Math.max(row.y1, p.y + p.h); }
      else rows.push({ y0: p.y, y1: p.y + p.h, items: [p] });
    }
    const out = rows.flatMap(rw => rw.items.sort((a, b) => a.x - b.x));
    // Randprüfung: Reicht das Motiv bis an den Bildrand, ist es vielleicht schon im Original angeschnitten.
    // (Nachbarmotive im Ausschnitt stören nicht mehr, cutPart lässt sie weg.)
    for (const p of out) { p.touches = p.edge; delete p.edge; }
    // Zuordnung der Zellen für cutPart, nicht aufzählbar (bleibt aus JSON und Vergleichen heraus)
    Object.defineProperty(out, 'grid', { value: { label, cell, gw, gh } });
    return out;
  }

  // Ausschnitt eines Motivs: alles, was zu anderen Motiven oder zu keinem gehört, wird durchsichtig.
  function cutPart(rgba, w, h, parts, i) {
    const p = parts[i], g = parts.grid;
    const out = new Uint8ClampedArray(p.w * p.h * 4);
    const own = (x, y) => {
      const gx = (x / g.cell) | 0, gy = (y / g.cell) | 0;
      const l = g.label[gy * g.gw + gx];
      if (l >= 0) return l === p.comp;
      // Zelle ohne Zuordnung (feiner Rand eines Motivs): Nachbarzellen entscheiden
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = gx + dx, ny = gy + dy;
        if (nx >= 0 && ny >= 0 && nx < g.gw && ny < g.gh && g.label[ny * g.gw + nx] === p.comp) return true;
      }
      return false;
    };
    for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
      const sx = p.x + x, sy = p.y + y, si = (sy * w + sx) * 4, di = (y * p.w + x) * 4;
      if (!rgba[si + 3] || !own(sx, sy)) continue;
      out[di] = rgba[si]; out[di + 1] = rgba[si + 1]; out[di + 2] = rgba[si + 2]; out[di + 3] = rgba[si + 3];
    }
    return out;
  }

  // Leere, durchsichtige Ränder eines Einzelsymbols abschneiden (das Motiv bleibt vollständig)
  function contentBox(rgba, w, h) {
    let x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (rgba[(y * w + x) * 4 + 3] < 8) continue;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    if (x1 < 0) return { x: 0, y: 0, w, h };
    const pad = Math.round(Math.max(x1 - x0, y1 - y0) * 0.03) + 2;
    x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
    return { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
  }

  const api = { transparency, findParts, cutPart, contentBox, DEFAULT_GAP };
  root.SYMBOLBOGEN = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
