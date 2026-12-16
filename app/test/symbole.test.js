'use strict';
// Eigene Bildsymbole für Kartenmarkierungen und das Zerlegen eines Symbolbogens.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');
const SLFORMAT = require('../public/slformat.js');
const VALIDATE = require('../public/validate.js');
const SB = require('../public/symbolbogen.js');

// Synthetischer Bogen: transparenter Grund, fünf Motive nebeneinander.
// Motiv 2 hat einen abgesetzten Teil (wie ein Baum neben dem Haus), der dazugehören muss.
function sheet(opaqueBg) {
  const w = 1000, h = 400;
  const px = new Uint8ClampedArray(w * h * 4);
  if (opaqueBg) for (let i = 3; i < px.length; i += 4) px[i] = 255;
  const rect = (x0, y0, x1, y1) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; px[i] = 120; px[i + 1] = 90; px[i + 2] = 60; px[i + 3] = 255; } };
  rect(20, 40, 160, 190);      // 1
  rect(220, 50, 330, 190);     // 2 Haus
  rect(338, 120, 360, 190);    // 2 Baum, 8 px daneben
  rect(420, 30, 560, 200);     // 3
  rect(620, 60, 770, 180);     // 4
  rect(830, 45, 980, 195);     // 5
  rect(590, 380, 592, 382);    // einzelner Staubfleck, weit weg von allen Motiven
  return { px, w, h };
}

test('Symbolbogen: Transparenz und Motive', () => {
  const s = sheet(false);
  const t = SB.transparency(s.px, s.w, s.h);
  assert.equal(t.verdict, 'ok');
  assert.equal(SB.transparency(sheet(true).px, s.w, s.h).verdict, 'kein');

  const parts = SB.findParts(s.px, s.w, s.h);
  assert.equal(parts.length, 5, 'fünf Motive, Staub ignoriert');
  assert.deepEqual(parts.map(p => p.x), [...parts.map(p => p.x)].sort((a, b) => a - b), 'von links nach rechts');
  const two = parts[1];
  assert.ok(two.x <= 220 && two.x + two.w >= 360, 'Haus und Baum in einem Ausschnitt');
  for (const p of parts) {
    assert.equal(p.touches, false, 'kein Motiv angeschnitten');
  }
  // Jedes deckende Pixel steht in genau einem freigestellten Symbol (nichts abgeschnitten, nichts doppelt, Staub weg)
  assert.equal(stray(s, parts), 4, 'nur die 2×2 Staubpixel fehlen');
  // Enger trennen spaltet Haus und Baum
  assert.equal(SB.findParts(s.px, s.w, s.h, { gap: 0 }).length, 6);
});

// Wie viele deckende Pixel fehlen in den freigestellten Ausschnitten oder stehen in mehreren?
function stray(s, parts) {
  const cuts = parts.map((p, i) => SB.cutPart(s.px, s.w, s.h, parts, i));
  let bad = 0;
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    if (s.px[(y * s.w + x) * 4 + 3] < 24) continue;
    const n = parts.filter((p, i) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h && cuts[i][((y - p.y) * p.w + (x - p.x)) * 4 + 3]).length;
    if (n !== 1) bad++;
  }
  return bad;
}

test('Symbolbogen: eng gezeichnete Motive werden getrennt und sauber freigestellt', () => {
  // Wie ein echter Bogen: 2000 px breit, nur 24 px Zwischenraum; die Ausschnitte überlappen durch den Rand
  const w = 2000, h = 600, px = new Uint8ClampedArray(w * h * 4);
  const rect = (x0, y0, x1, y1, a = 250) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; px[i] = 200; px[i + 1] = 150; px[i + 2] = 90; px[i + 3] = a; } };
  const xs = [20, 420, 820, 1220, 1620];
  for (const x of xs) rect(x, 100, x + 376, 500);
  rect(0, 0, w, h, 1); // fast unsichtbarer Schleier über dem ganzen Bild
  for (const x of xs) rect(x, 100, x + 376, 500);
  const s = { px, w, h };
  assert.equal(SB.transparency(px, w, h).verdict, 'ok');
  const parts = SB.findParts(px, w, h);
  assert.equal(parts.length, 5);
  assert.ok(parts.some((p, i) => i && p.x < parts[i - 1].x + parts[i - 1].w), 'Ausschnitte überlappen');
  assert.equal(stray(s, parts), 0);
  // Am Rand jedes Ausschnitts steht nichts Deckendes mehr – auch kein Stück vom Nachbarn
  parts.forEach((p, i) => {
    const c = SB.cutPart(px, w, h, parts, i);
    for (let x = 0; x < p.w; x++) for (const y of [0, p.h - 1]) assert.ok(c[(y * p.w + x) * 4 + 3] < 24);
    for (let y = 0; y < p.h; y++) for (const x of [0, p.w - 1]) assert.ok(c[(y * p.w + x) * 4 + 3] < 24);
  });
  // Einzelsymbol: leere Ränder abschneiden, Motiv vollständig
  const b = SB.contentBox(px.map((v, i) => (i % 4 === 3 && v === 1) ? 0 : v), w, h);
  assert.ok(b.x <= 20 && b.x + b.w >= 1996 && b.y <= 100 && b.y + b.h >= 500 && b.h < h);
});

test('Bildsymbole: Speichern, Spielerroute, Markdown', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const id = (await srv.call('POST', 'adventures', { import: severin() })).body.id;
  const karte = {
    id: 'plan', type: 'karte', title: 'Plan', f: {
      symbole: [{ id: 'sy-kirche', name: 'Kirche', datei: 'aaaaaaaaaaaa.png' }, { name: 'Bürgerhaus', datei: 'bbbbbbbbbbbb.png' }],
      marker: [
        { id: 'm1', ort: 'severin', x: 0.4, y: 0.5, icon: 'kirche', bild: 'aaaaaaaaaaaa.png', sicht: 'bekannt' },
        { id: 'm2', ort: 'uni', x: 0.6, y: 0.5, icon: 'haus', bild: 'bbbbbbbbbbbb.png', sicht: 'manuell' }
      ]
    }
  };
  const bad = await srv.call('PUT', `adventures/${id}/entries/k2`, { entry: { ...karte, id: 'k2', f: { marker: [{ x: 0.1, y: 0.1, bild: '../x.png' }] } }, base: null });
  assert.equal(bad.status, 422);
  const bad2 = await srv.call('PUT', `adventures/${id}/entries/k3`, { entry: { ...karte, id: 'k3', f: { symbole: [{ name: 'x', datei: 'x.svg' }] } }, base: null });
  assert.equal(bad2.status, 422);
  const ok = await srv.call('PUT', `adventures/${id}/entries/plan`, { entry: karte, base: null });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.entry.f.symbole.length, 2);
  assert.ok(ok.body.entry.f.symbole[1].id, 'fehlende Symbol-ID ergänzt');

  // Verborgen: weder Name noch Bild
  let p = (await srv.call('GET', `spieler/karte/${id}/plan`)).body;
  assert.equal(p.karte.marker.length, 0);
  assert.ok(!JSON.stringify(p).includes('bbbbbbbbbbbb'), 'Symbol verborgener Marker nicht ausgeliefert');
  // Sichtbar: Name und Bild gemeinsam; Symbolliste der Karte wird nie ausgeliefert
  await srv.call('PATCH', `adventures/${id}/state`, { entries: { severin: { bekannt: true } } });
  p = (await srv.call('GET', `spieler/karte/${id}/plan`)).body;
  assert.deepEqual(Object.keys(p.karte.marker[0]).sort(), ['bild', 'icon', 'id', 'name', 'x', 'y']);
  assert.equal(p.karte.marker[0].bild, 'aaaaaaaaaaaa.png');
  assert.ok(!('symbole' in p.karte));

  // Position im Editor ändern bleibt gespeichert, Bild bleibt erhalten
  const cur = (await srv.call('GET', `adventures/${id}`)).body.entries.find(e => e.id === 'plan');
  const moved = JSON.parse(JSON.stringify(cur));
  moved.f.marker[1].x = 0.25;
  const mv = await srv.call('PUT', `adventures/${id}/entries/plan`, { entry: moved, base: cur });
  assert.equal(mv.status, 200);
  assert.equal(srv.readFile(id).entries.find(e => e.id === 'plan').f.marker[1].x, 0.25);
  assert.equal(srv.readFile(id).entries.find(e => e.id === 'plan').f.marker[1].bild, 'bbbbbbbbbbbb.png');

  // Markdown hin und zurück
  const a = (await srv.call('GET', `adventures/${id}`)).body;
  const md = SLFORMAT.toMarkdown(a);
  assert.match(md, /## Symbole\n- Kirche = aaaaaaaaaaaa\.png \| #sy-kirche/);
  assert.match(md, /\| bild=bbbbbbbbbbbb\.png \| #m2/);
  let n = 0;
  const back = VALIDATE.validate(SLFORMAT.parse(md, () => 'n' + (++n)).data, { newId: () => 'v' + (++n) });
  const k = back.data.entries.find(e => e.id === 'plan');
  assert.deepEqual(k.f.symbole.map(s => s.datei), ['aaaaaaaaaaaa.png', 'bbbbbbbbbbbb.png']);
  assert.deepEqual(k.f.marker.map(m => m.bild), ['aaaaaaaaaaaa.png', 'bbbbbbbbbbbb.png']);
  assert.equal(back.issues.filter(i => i.level === 'korrektur').length, 0);
});

test('Karten: noch nicht platzierte Orte, Symbolgröße, Platzieren gibt nichts frei', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const id = (await srv.call('POST', 'adventures', { import: severin() })).body.id;
  const karte = {
    id: 'plan', type: 'karte', title: 'Plan', f: {
      bild: 'cccccccccccc.png', symbolgroesse: 6.5,
      symbole: [{ id: 'sy-k', name: 'Kirche', datei: 'aaaaaaaaaaaa.png' }],
      marker: [
        { id: 'm1', ort: 'severin', icon: 'kirche', bild: 'aaaaaaaaaaaa.png', sicht: 'bekannt' }, // noch zu platzieren
        { id: 'm2', ort: 'uni', icon: 'haus', sicht: 'bekannt', x: 0.3, y: 0.3 }
      ]
    }
  };
  // Nur x ohne y ist ein Fehler, beide fehlen heißt „noch zu platzieren“
  const half = await srv.call('PUT', `adventures/${id}/entries/k9`, { entry: { ...karte, id: 'k9', f: { marker: [{ ort: 'uni', x: 0.2 }] } }, base: null });
  assert.equal(half.status, 422);
  const badSize = await srv.call('PUT', `adventures/${id}/entries/k8`, { entry: { ...karte, id: 'k8', f: { symbolgroesse: 'groß' } }, base: null });
  assert.equal(badSize.status, 422);
  let r = await srv.call('PUT', `adventures/${id}/entries/plan`, { entry: karte, base: null });
  assert.equal(r.status, 200);
  let k = r.body.entry;
  assert.ok(!('x' in k.f.marker[0]) && !('y' in k.f.marker[0]), 'ohne Position gespeichert');
  assert.equal(k.f.symbolgroesse, 6.5);

  // Ort bekannt, aber nicht platziert: Spielerfenster zeigt ihn nicht
  await srv.call('PATCH', `adventures/${id}/state`, { entries: { severin: { bekannt: true } } });
  let p = (await srv.call('GET', `spieler/karte/${id}/plan`)).body;
  assert.deepEqual(p.karte.marker, []);
  assert.equal(p.karte.symbolgroesse, 6.5);

  // Platzieren (nur Position) ändert keinen Spielstand; erst dann erscheint der bekannte Ort
  const before = (await srv.call('GET', `adventures/${id}`)).body;
  const upd = JSON.parse(JSON.stringify(k));
  upd.f.marker[0] = { ...upd.f.marker[0], x: 0.25, y: 0.75 };
  upd.f.marker[1] = { ...upd.f.marker[1], x: 0.5 };
  r = await srv.call('PUT', `adventures/${id}/entries/plan`, { entry: upd, base: k });
  assert.equal(r.status, 200);
  const after = (await srv.call('GET', `adventures/${id}`)).body;
  assert.deepEqual(after.state, before.state, 'Spielstand unverändert');
  assert.equal(after.state.entries.uni, undefined, 'uni nicht entdeckt');
  p = (await srv.call('GET', `spieler/karte/${id}/plan`)).body;
  assert.deepEqual(p.karte.marker.map(m => [m.id, m.x, m.y, m.bild]), [['m1', 0.25, 0.75, 'aaaaaaaaaaaa.png']]);

  // Verbergen: „bekannt“ aus → Symbol und Name verschwinden gemeinsam
  await srv.call('PATCH', `adventures/${id}/state`, { entries: { severin: { bekannt: null } } });
  p = (await srv.call('GET', `spieler/karte/${id}/plan`)).body;
  assert.deepEqual(p.karte.marker, []);
  assert.ok(!JSON.stringify(p).includes('aaaaaaaaaaaa'));

  // Wieder von der Karte nehmen und Markdown-Rundweg mit nicht platzierter Markierung und Größe
  const off = JSON.parse(JSON.stringify(r.body.entry));
  delete off.f.marker[0].x; delete off.f.marker[0].y;
  r = await srv.call('PUT', `adventures/${id}/entries/plan`, { entry: off, base: r.body.entry });
  assert.equal(r.status, 200);
  const full = (await srv.call('GET', `adventures/${id}`)).body;
  const md = SLFORMAT.toMarkdown(full);
  assert.match(md, /- \[\[St\. Severin[^\]]*\]\] \| kirche \| bekannt \| bild=aaaaaaaaaaaa\.png \| #m1/);
  assert.match(md, /Symbolgröße: 6\.5/);
  let n = 0;
  const back = VALIDATE.validate(SLFORMAT.parse(md, () => 'n' + (++n)).data);
  const kb = back.data.entries.find(e => e.id === 'plan');
  assert.equal(kb.f.symbolgroesse, 6.5);
  assert.ok(!('x' in kb.f.marker.find(m => m.id === 'm1')));
  assert.equal(kb.f.marker.find(m => m.id === 'm2').x, 0.5);
});
