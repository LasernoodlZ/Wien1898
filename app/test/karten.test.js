'use strict';
// Karten: Markierungen, Sichtbarkeit über den Spielstand und die begrenzte Spielerroute.
// Das Spielerfenster darf nur Bild, Namen, Symbole und Positionen sichtbarer Markierungen bekommen.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');
const SLFORMAT = require('../public/slformat.js');
const VALIDATE = require('../public/validate.js');

// Kleinstes gültiges PNG (1×1)
const PNG = Buffer.from('89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4b40000000049454e44ae426082', 'hex');

const karte = (extra) => ({
  id: 'stadtplan', type: 'karte', title: 'Stadtplan', parent: null, order: 10,
  f: {
    marker: [
      { id: 'm-severin', ort: 'severin', x: 0.42, y: 0.61, icon: 'kirche', sicht: 'bekannt' },
      { id: 'm-uni', ort: 'uni', name: 'Die Alma Mater', x: 0.8, y: 0.2, icon: 'turm', sicht: 'bekannt' },
      { id: 'm-muehle', name: 'Alte Mühle', x: 0.1, y: 0.9, icon: 'haus', sicht: 'manuell' },
      { id: 'm-dom', name: 'Dom', x: 0.5, y: 0.5, icon: 'stern', sicht: 'immer' }
    ],
    ...(extra || {})
  }
});

test('Karten im Server', async t => {
  const srv = await startServer();
  const r = await srv.call('POST', 'adventures', { import: severin() });
  const id = r.body.id;
  const upload = buf => srv.raw('POST', 'medien', buf);
  t.after(() => srv.stop());

  await t.test('Bild hochladen: nur echte Bilder, Datei landet im Datenordner', async () => {
    const bad = await upload(Buffer.from('<svg onload="alert(1)"></svg>'));
    assert.equal(bad.status, 415);
    const ok = await upload(PNG);
    assert.equal(ok.status, 200);
    assert.match(ok.body.datei, /^[a-f0-9]{12}\.png$/);
    assert.ok(fs.existsSync(path.join(srv.dir, 'medien', ok.body.datei)));
    const get = await srv.rawGet('medien/' + ok.body.datei);
    assert.equal(get.status, 200);
    assert.equal(get.type, 'image/png');
    const trav = await srv.rawGet('medien/..%2Feinstellungen.json');
    assert.equal(trav.status, 404);
    srv.bild = ok.body.datei;
  });

  await t.test('Karte anlegen; ungültige Markierungen werden abgelehnt', async () => {
    const bad = await srv.call('PUT', `adventures/${id}/entries/k2`, { entry: { id: 'k2', type: 'karte', title: 'Falsch', f: { marker: [{ id: 'x', ort: 'konrad', x: 0.1, y: 0.1 }] } }, base: null });
    assert.equal(bad.status, 422, 'NSC ist kein Schauplatz');
    const badImg = await srv.call('PUT', `adventures/${id}/entries/k3`, { entry: { id: 'k3', type: 'karte', title: 'Falsch', f: { bild: '../einstellungen.json' } }, base: null });
    assert.equal(badImg.status, 422);
    const ok = await srv.call('PUT', `adventures/${id}/entries/stadtplan`, { entry: karte({ bild: srv.bild }), base: null });
    assert.equal(ok.status, 200);
    assert.equal(ok.body.entry.f.marker.length, 4);
  });

  await t.test('Spielerroute: nur sichtbare Markierungen, nur Positivliste', async () => {
    let p = await srv.call('GET', `spieler/karte/${id}`);
    assert.equal(p.status, 200);
    assert.deepEqual(Object.keys(p.body.karte).sort(), ['bild', 'id', 'marker', 'symbolgroesse', 'titel']);
    assert.deepEqual(p.body.karte.marker.map(m => m.name), ['Dom'], 'anfangs nur die immer sichtbare');
    assert.deepEqual(Object.keys(p.body.karte.marker[0]).sort(), ['icon', 'id', 'name', 'x', 'y']);

    // Ort wird bekannt → Markierung erscheint mit dem Titel des Ortes
    await srv.call('PATCH', `adventures/${id}/state`, { entries: { severin: { bekannt: true }, uni: { bekannt: true } } });
    p = await srv.call('GET', `spieler/karte/${id}`);
    assert.deepEqual(p.body.karte.marker.map(m => m.name).sort(), ['Die Alma Mater', 'Dom', 'St. Severin']);

    // Von Hand freigeben
    await srv.call('PATCH', `adventures/${id}/state`, { entries: { stadtplan: { sichtbar: { 'm-muehle': true } } } });
    p = await srv.call('GET', `spieler/karte/${id}`);
    assert.ok(p.body.karte.marker.some(m => m.name === 'Alte Mühle'));

    // Nichts aus dem Abenteuer außer Titel und Namen: keine Geheimnisse, Beschreibungen, Notizen
    const raw = JSON.stringify(p.body);
    for (const secret of ['Weihrauch', 'Universität muss', 'Pfarrer', 'Archivschrank', 'Konrad', 'läuten']) assert.ok(!raw.includes(secret), secret);
  });

  await t.test('Gezeigte Karte wählen; ungültiger Spielstand wird abgelehnt', async () => {
    assert.equal((await srv.call('PATCH', `adventures/${id}/state`, { karte: 'severin' })).status, 422, 'nur Karten');
    assert.equal((await srv.call('PATCH', `adventures/${id}/state`, { entries: { stadtplan: { sichtbar: { 'm-muehle': 'ja' } } } })).status, 422);
    await srv.call('PUT', `adventures/${id}/entries/land`, { entry: { id: 'land', type: 'karte', title: 'Umland', f: {} }, base: null });
    assert.equal((await srv.call('PATCH', `adventures/${id}/state`, { karte: 'land' })).status, 200);
    const p = await srv.call('GET', `spieler/karte/${id}`);
    assert.equal(p.body.karte.titel, 'Umland');
    assert.equal(p.body.karte.bild, null);
    await srv.call('PATCH', `adventures/${id}/state`, { karte: 'stadtplan' });
  });

  await t.test('Bearbeiten im Formular lässt Bild und Markierungen unberührt; Konflikt bei gleichzeitiger Änderung', async () => {
    const cur = srv.readFile(id).entries.find(e => e.id === 'stadtplan');
    const moved = JSON.parse(JSON.stringify(cur));
    moved.f.marker[0].x = 0.43;
    assert.equal((await srv.call('PUT', `adventures/${id}/entries/stadtplan`, { entry: moved, base: cur })).status, 200);
    // Zweites Gerät hat noch den alten Stand und verschiebt dieselbe Markierung anders
    const other = JSON.parse(JSON.stringify(cur));
    other.f.marker[0].x = 0.1;
    const c = await srv.call('PUT', `adventures/${id}/entries/stadtplan`, { entry: other, base: cur });
    assert.equal(c.status, 409);
    // Beschreibung ändern (Formular): Markierungen bleiben
    const now = srv.readFile(id).entries.find(e => e.id === 'stadtplan');
    const desc = { ...JSON.parse(JSON.stringify(now)), f: { ...now.f, beschreibung: 'Stadt am Fluss.' } };
    assert.equal((await srv.call('PUT', `adventures/${id}/entries/stadtplan`, { entry: desc, base: now })).status, 200);
    const after = srv.readFile(id).entries.find(e => e.id === 'stadtplan');
    assert.equal(after.f.marker[0].x, 0.43);
    assert.equal(after.f.bild, srv.bild);
  });

  await t.test('Gelöschter Schauplatz: Markierung bleibt mit Namen, ohne Verweis', async () => {
    assert.equal((await srv.call('DELETE', `adventures/${id}/entries/uni`)).status, 200);
    const k = srv.readFile(id).entries.find(e => e.id === 'stadtplan');
    const m = k.f.marker.find(x => x.id === 'm-uni');
    assert.equal(m.ort, undefined);
    assert.equal(m.name, 'Die Alma Mater');
    assert.equal(m.sicht, 'manuell');
  });
});

test('Markdown: Karte mit Markierungen übersteht Export und Import', () => {
  const a = severin();
  a.entries.push(karte({ bild: 'a1b2c3d4e5f6.png', beschreibung: 'Die Stadt.' }));
  const md = SLFORMAT.toMarkdown(a);
  assert.match(md, /# Karte: Stadtplan/);
  assert.match(md, /- \[\[St\. Severin\]\] @ 42 \/ 61 \| kirche \| bekannt \| #m-severin/);
  assert.match(md, /- \[\[Universität\]\] = Die Alma Mater @ 80 \/ 20 \| turm/);
  const r = SLFORMAT.parse(md);
  assert.ok(!r.error);
  const v = VALIDATE.validate(r.data);
  assert.equal(v.critical, false);
  const k = v.data.entries.find(e => e.type === 'karte');
  assert.equal(k.f.bild, 'a1b2c3d4e5f6.png');
  assert.deepEqual(k.f.marker, karte().f.marker);
  assert.equal(v.issues.filter(i => i.level === 'korrektur').length, 0, JSON.stringify(v.issues));
});

test('Markdown: von Hand geschriebene Markierungen mit Komma und Prozent', () => {
  const md = `# Abenteuer: Test\n\n# Schauplatz: Mühle\nKurz: alt\n\n# Karte: Land\n## Markierungen\n- [[Mühle]] @ 12,5 % / 40 % | haus\n- Turm am See @ 70/30 | turm | immer\n- kaputt ohne Position\n`;
  let n = 0;
  const r = SLFORMAT.parse(md, () => 'id' + (++n));
  const k = r.data.entries.find(e => e.type === 'karte');
  const muehle = r.data.entries.find(e => e.title === 'Mühle');
  assert.equal(k.f.marker.length, 2);
  assert.equal(k.f.marker[0].ort, muehle.id);
  assert.equal(k.f.marker[0].x, 0.125);
  assert.equal(k.f.marker[1].sicht, 'immer');
  assert.ok(r.warnings.some(w => w.level === 'korrektur' && /ohne lesbare Position/.test(w.msg)));
  const v = VALIDATE.validate(r.data);
  const kk = v.data.entries.find(e => e.type === 'karte');
  assert.equal(kk.f.marker[0].sicht, 'bekannt', 'mit Schauplatz standardmäßig „wenn bekannt“');
  assert.equal(kk.f.marker[1].icon, 'turm');
});

test('Import: Markierung auf einen fehlenden Schauplatz ist eine Korrektur', () => {
  const a = severin();
  a.entries.push({ id: 'k', type: 'karte', title: 'K', f: { marker: [{ id: 'a', ort: 'gibtsnicht', x: 2, y: 0.5 }, { x: 'x', y: 1 }] } });
  const v = VALIDATE.validate(a);
  const k = v.data.entries.find(e => e.id === 'k');
  assert.equal(k.f.marker.length, 1);
  assert.equal(k.f.marker[0].x, 1, 'auf den Rand begrenzt');
  assert.equal(k.f.marker[0].ort, undefined);
  assert.ok(v.issues.filter(i => i.level === 'korrektur').length >= 2);
});

