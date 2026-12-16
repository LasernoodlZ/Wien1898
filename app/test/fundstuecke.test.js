'use strict';
// Fundstücke im Spielerfenster: Freigabe im Spielstand, Positivliste, Import/Export, Aktualisieren.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');
const SLFORMAT = require('../public/slformat.js');
const VALIDATE = require('../public/validate.js');
const REL = require('../public/relations.js');
const FS = require('../public/fundstuecke.js');

// Testfall mit geheimen Markern, die nie im Spielerfenster auftauchen dürfen
function withLetter() {
  const a = severin();
  a.entries.push(
    { id: 'brief', type: 'gegenstand', title: 'GEHEIMTITEL Brief', f: { fundort: 'severin', beschreibung: 'GEHEIM-SL-BESCHREIBUNG', regeln: 'GEHEIM-REGEL', notizen: 'GEHEIM-NOTIZ',
      spielername: 'Ein Brief', spielertext: 'Ein Brief auf festem Papier.', spielerbild: 'aaaaaaaaaaaa.png' } },
    { id: 'vorne', type: 'hinweis', title: 'GEHEIM Vorderseite B04', order: 1, f: { fundort: 'brief', bedingung: 'GEHEIM-BEDINGUNG', inhalt: 'GEHEIM-INHALT', notizen: 'GEHEIM-HWNOTIZ',
      abschnitt: 'Vorderseite', spielertext: 'Lieber Herr Leitner,\n\nam [Datum] um [Uhrzeit].' } },
    { id: 'hinten', type: 'hinweis', title: 'GEHEIM Clara Rückseite', order: 2, f: { fundort: 'brief', abschnitt: 'Rückseite', spielertext: 'Mit Clara sprechen.\nWegen Hanna nachfragen.' } },
    { id: 'ohnetext', type: 'hinweis', title: 'Ohne Spielertext', order: 3, f: { fundort: 'brief', inhalt: 'GEHEIM-NUR-SL' } }
  );
  return a;
}
const SECRET = /GEHEIM|Clara|Hanna|Rückseite|vorne|hinten|brief|ohnetext/;

test('Fundstücke: Freigabe Schritt für Schritt, nur Positivliste', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const id = (await srv.call('POST', 'adventures', { import: withLetter() })).body.id;
  const get = async () => (await srv.call('GET', `spieler/fundstuecke/${id}`)).body;
  const patch = async entries => srv.call('PATCH', `adventures/${id}/state`, { entries });
  const raw = async () => JSON.stringify(await get());

  // Alte/neue Abenteuer veröffentlichen von sich aus nichts
  assert.deepEqual(await get(), { fundstuecke: [] });
  // Abschnitt ohne Gegenstand: bleibt unsichtbar (keine verdeckte Veröffentlichung)
  await patch({ vorne: { handout: true } });
  assert.deepEqual(await get(), { fundstuecke: [] });
  await patch({ vorne: { handout: null } });

  // 1. nur der Gegenstand
  await patch({ brief: { inventar: true } });
  let r = await get();
  assert.equal(r.fundstuecke.length, 1);
  const f = r.fundstuecke[0];
  assert.deepEqual(Object.keys(f).sort(), ['abschnitte', 'bild', 'id', 'name', 'text']);
  assert.equal(f.name, 'Ein Brief');
  assert.equal(f.text, 'Ein Brief auf festem Papier.');
  assert.deepEqual(f.abschnitte, [], 'kein Hinweistext automatisch');
  assert.doesNotMatch(await raw(), SECRET);

  // 2. Vorderseite
  await patch({ vorne: { handout: true } });
  r = await get();
  assert.deepEqual(r.fundstuecke[0].abschnitte.map(a => a.titel), ['Vorderseite']);
  assert.deepEqual(Object.keys(r.fundstuecke[0].abschnitte[0]).sort(), ['id', 'text', 'titel']);
  assert.doesNotMatch(await raw(), SECRET, 'weder Clara noch Rückseite noch Anzahl');

  // 3. Rückseite
  await patch({ hinten: { handout: true, zustand: 'erzählt' } });
  r = await get();
  assert.deepEqual(r.fundstuecke[0].abschnitte.map(a => a.titel), ['Vorderseite', 'Rückseite']);
  assert.match(r.fundstuecke[0].abschnitte[1].text, /Mit Clara sprechen/);

  // 4. Rückseite wieder verbergen: Erzählt-Zustand bleibt
  await patch({ hinten: { handout: null } });
  r = await get();
  assert.deepEqual(r.fundstuecke[0].abschnitte.map(a => a.titel), ['Vorderseite']);
  let a = (await srv.call('GET', `adventures/${id}`)).body;
  assert.equal(a.state.entries.hinten.zustand, 'erzählt');

  // 5. Gegenstand verbergen: alles weg, Freigabe der Vorderseite bleibt gespeichert
  await patch({ brief: { inventar: null } });
  assert.deepEqual(await get(), { fundstuecke: [] });
  a = (await srv.call('GET', `adventures/${id}`)).body;
  assert.equal(a.state.entries.vorne.handout, true);

  // Ohne öffentlichen Namen: nie sichtbar, auch mit Freigabe
  await patch({ brief: { inventar: true } });
  const b = a.entries.find(e => e.id === 'brief');
  const nb = JSON.parse(JSON.stringify(b)); delete nb.f.spielername;
  assert.equal((await srv.call('PUT', `adventures/${id}/entries/brief`, { entry: nb, base: b })).status, 200);
  assert.deepEqual(await get(), { fundstuecke: [] });

  // Freigaben nur bei der passenden Art
  assert.equal((await patch({ severin: { inventar: true } })).status, 422);
  assert.equal((await patch({ brief: { handout: true } })).status, 422);
  assert.equal((await patch({ vorne: { inventar: 'ja' } })).status, 422);
});

test('Fundstücke: Markdown-Rundweg, Vorbereitungsexport ohne Freigaben, Aktualisieren erhält Spielstand', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const id = (await srv.call('POST', 'adventures', { import: withLetter() })).body.id;
  await srv.call('PATCH', `adventures/${id}/state`, { entries: { brief: { inventar: true }, vorne: { handout: true } } });
  const full = (await srv.call('GET', `adventures/${id}`)).body;
  const md = SLFORMAT.toMarkdown(full);
  assert.match(md, /Spielername: Ein Brief/);
  assert.match(md, /Illustration: aaaaaaaaaaaa\.png/);
  assert.match(md, /Abschnitt: Vorderseite/);
  assert.doesNotMatch(md, /inventar|handout/i, 'kein Freigabestatus im Vorbereitungsexport');
  let n = 0;
  const parsed = VALIDATE.validate(SLFORMAT.parse(md, () => 'n' + (++n)).data);
  const b2 = parsed.data.entries.find(e => e.id === 'brief');
  assert.equal(b2.f.spielername, 'Ein Brief');
  assert.equal(b2.f.spielertext, 'Ein Brief auf festem Papier.');
  assert.equal(b2.f.spielerbild, 'aaaaaaaaaaaa.png');
  const v2 = parsed.data.entries.find(e => e.id === 'vorne');
  assert.equal(v2.f.abschnitt, 'Vorderseite');
  assert.equal(v2.f.spielertext, 'Lieber Herr Leitner,\n\nam [Datum] um [Uhrzeit].');
  assert.equal(v2.f.fundort, 'brief');
  assert.deepEqual(parsed.data.state.entries, {}, 'Markdown bringt keine Freigaben mit');

  // Aktualisieren mit geändertem Spielertext: Freigaben bleiben
  const changed = md.replace('Ein Brief auf festem Papier.', 'Ein Brief auf festem, gelblichem Papier.');
  const upd = await srv.call('POST', `adventures/${id}/update`, (() => {
    let k = 0; const inc = VALIDATE.validate(SLFORMAT.parse(changed, () => 'u' + (++k)).data).data;
    const d = VALIDATE.diffUpdate(full, inc);
    return { upserts: d.changed.map(c => c.incoming).concat(d.added.map(x => x.incoming || x)), deletes: [] };
  })());
  assert.equal(upd.status, 200);
  const after = (await srv.call('GET', `adventures/${id}`)).body;
  assert.equal(after.state.entries.brief.inventar, true);
  assert.equal(after.state.entries.vorne.handout, true);
  const p = (await srv.call('GET', `spieler/fundstuecke/${id}`)).body;
  assert.equal(p.fundstuecke[0].text, 'Ein Brief auf festem, gelblichem Papier.');

  // JSON-Sicherung enthält die Freigaben; Import prüft sie
  const bad = JSON.parse(JSON.stringify(full));
  bad.state.entries.severin = { inventar: true };
  bad.state.entries.hinten = { handout: 'ja' };
  const v = VALIDATE.validate(bad);
  assert.equal(v.data.state.entries.severin, undefined);
  assert.equal(v.data.state.entries.hinten, undefined);
  assert.equal(v.data.state.entries.vorne.handout, true);
});

test('Fundstücke: Darstellung ohne HTML, offene Angaben, öffentliche Schlüssel', () => {
  assert.deepEqual(FS.placeholders('am [Datum] um [Uhrzeit], siehe [[Verweis]]'), ['[Datum]', '[Uhrzeit]']);
  const h = FS.textHtml('<b>x</b>\nZeile\n\nAbsatz [offen]', { mark: true });
  assert.equal(h, '<p>&lt;b&gt;x&lt;/b&gt;<br>Zeile</p><p>Absatz <mark class="fs-open" title="Vor der Freigabe klären">[offen]</mark></p>');
  assert.equal(FS.textHtml('[offen]'), '<p>[offen]</p>', 'im Spielerfenster nicht markiert');
  assert.match(FS.tileHtml({ id: 'fx', name: 'N' }), /fs-none/, 'ohne Bild ruhige Ersatzdarstellung');
  assert.notEqual(REL.publicKey('hw-b05'), REL.publicKey('hw-b04'));
  assert.doesNotMatch(REL.publicKey('hw-clara'), /clara/);
});
