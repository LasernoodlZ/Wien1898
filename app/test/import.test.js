'use strict';
// P3: Import und Prüfung. Nichts wird still verworfen, Korrekturen müssen bestätigt werden,
// kritische Fehler gelten nie als Erfolg. Freies Markdown wird nicht als Abenteuer missverstanden.
const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('crypto');
const VALIDATE = require('../public/validate.js');
const SLFORMAT = require('../public/slformat.js');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');

const newId = () => crypto.randomBytes(6).toString('hex');
const levels = r => r.issues.map(i => i.level);
const has = (r, level, re) => r.issues.some(i => i.level === level && re.test(i.msg));

test('Prüfung: saubere Daten ohne Korrekturen', () => {
  const r = VALIDATE.validate(severin(), { newId });
  assert.equal(r.critical, false);
  assert.ok(!levels(r).includes('korrektur'), JSON.stringify(r.issues));
  assert.equal(r.data.entries.length, severin().entries.length);
});

test('Prüfung: kein Abenteuer → kritischer Fehler', () => {
  for (const bad of [null, [], 'text', { foo: 1 }, { title: 'x', entries: 'nein' }]) {
    const r = VALIDATE.validate(bad, { newId });
    assert.equal(r.critical, true, JSON.stringify(bad));
    assert.equal(r.data, null);
  }
});

test('Prüfung: fehlerhafte Einträge werden repariert und gemeldet, nichts verschwindet still', () => {
  const a = severin();
  a.entries.push(
    { id: 'x1', type: 'monster', title: 'Seeungeheuer', f: { staerke: 12 } },       // unbekannte Art
    { id: 'kein gültiger name!', type: 'notiz', title: 'Kaputte ID', f: { text: 'a' } }, // ungültige ID
    { id: 'konrad', type: 'nsc', title: 'Konrad Doppelt', f: {} },                 // doppelte ID
    { type: 'nsc', title: 'Ohne ID', f: {} },                                      // fehlende ID
    { id: 'h9', type: 'hinweis', title: 'Ins Leere', f: { fundort: 'gibtsnicht' } }, // Verweis ins Leere
    { id: 'h10', type: 'hinweis', title: 'Falsche Art', f: { erkenntnis: 'konrad' } }, // Verweis auf falsche Art
    { id: 'n9', type: 'nsc', title: 'Wütend', f: { haltung: 'stinksauer' } },        // ungültiger Auswahlwert
    { id: 's9', type: 'szene', title: 'Unter Hinweis', parent: 'h-brand', f: {} },  // unerlaubte Zugehörigkeit
    42                                                                             // kein Objekt
  );
  // Kreis in der Zugehörigkeit
  a.entries.find(e => e.id === 'registratur').parent = 'archiv';
  const r = VALIDATE.validate(a, { newId });
  assert.equal(r.critical, false);
  assert.ok(has(r, 'korrektur', /unbekannte Art „monster“/));
  assert.ok(has(r, 'korrektur', /ungültige ID/));
  assert.ok(has(r, 'korrektur', /doppelte ID/));
  assert.ok(has(r, 'korrektur', /fehlende ID/));
  assert.ok(has(r, 'korrektur', /„Ins Leere“: Fundort.*nicht gibt/));
  assert.ok(has(r, 'korrektur', /„Falsche Art“: Führt zu zeigt auf „Konrad Auer“/));
  assert.ok(has(r, 'korrektur', /„stinksauer“ ist kein gültiger Wert/));
  assert.ok(has(r, 'korrektur', /kann nicht unter „Brandspuren am Taufbecken“/));
  assert.ok(has(r, 'korrektur', /Kreis/));
  assert.ok(has(r, 'korrektur', /kein Objekt/));
  // Unbekannte Art: Inhalt landet im Text der Notiz
  const monster = r.data.entries.find(e => e.title === 'Seeungeheuer');
  assert.equal(monster.type, 'notiz');
  assert.match(monster.f.text, /staerke/);
  // Doppelte ID: beide Einträge bleiben, der zweite bekommt eine neue ID
  assert.equal(r.data.entries.filter(e => /^Konrad/.test(e.title)).length, 2);
  assert.equal(new Set(r.data.entries.map(e => e.id)).size, r.data.entries.length);
  // Ungültige Werte gehen in die Notizen statt verloren
  assert.match(r.data.entries.find(e => e.title === 'Wütend').f.notizen, /stinksauer/);
  // Alle Einträge (außer dem Nicht-Objekt) sind noch da
  assert.equal(r.data.entries.length, a.entries.length - 1);
});

test('Prüfung: Hinweise zur Vorbereitung (Verweise, Mehrdeutigkeit, Drei-Hinweise-Regel)', () => {
  const a = severin();
  a.entries.find(e => e.id === 'uni').f.beschreibung = 'Siehe [[Bibliothek]].';
  a.entries.push({ id: 'clara2', type: 'nsc', title: 'Clara', f: {} });
  const r = VALIDATE.validate(a, { newId });
  assert.ok(has(r, 'hinweis', /\[\[Bibliothek\]\] zeigt auf keinen Eintrag/));
  assert.ok(has(r, 'hinweis', /„Clara“ passt zu 2 Einträgen/));
  assert.ok(has(r, 'hinweis', /Der Pfarrer lügt.*nur 2 Hinweise/));
});

test('Markdown: freier Text wird nicht als Abenteuer eingeordnet', () => {
  assert.match(SLFORMAT.parse('# Einkaufsliste\n\nMilch, Brot\n\n## Montag\nPutzen', newId).error, /nicht inhaltlich eingeordnet/);
  assert.match(SLFORMAT.parse('Nur ein Absatz ohne Überschrift.', newId).error, /Keine Überschrift/);
  const mixed = SLFORMAT.parse('# Abenteuer: Test\n\n# NSC: Anna\n\n# Rezept: Kuchen\n# Einkauf: Milch\n# Wetter: Regen', newId);
  assert.ok(mixed.warnings.some(w => w.level === 'korrektur' && /nicht im Spielleiter-Format/.test(w.msg)));
});

test('Markdown: Rundreise mit IDs, Aliassen, Zeitplan und Tageszeiten', () => {
  const a = severin();
  const md = SLFORMAT.toMarkdown(a);
  assert.match(md, /^ID: konrad$/m);
  assert.match(md, /^Exportiert: /m);
  const r = SLFORMAT.parse(md, newId);
  assert.ok(!r.error);
  assert.deepEqual(r.warnings, []);
  assert.ok(r.data.exportedAt);
  const byId = new Map(r.data.entries.map(e => [e.id, e]));
  for (const e of a.entries) {
    const x = byId.get(e.id);
    assert.ok(x, 'fehlt: ' + e.title);
    assert.equal(x.title, e.title);
    assert.equal(x.parent || null, e.parent || null, 'Zugehörigkeit von ' + e.title);
    assert.deepEqual(x.f, e.f, 'Felder von ' + e.title);
  }
});

test('Markdown: alter Spielstand in der Datei wird getrennt übernommen und gemeldet', () => {
  const r = SLFORMAT.parse('# Abenteuer: A\n\n# Hinweis: Spur\nGefunden: ja\n\n# Uhr: Flut\nSegmente: 6\nStand: 2', newId);
  const h = r.data.entries.find(e => e.title === 'Spur');
  const u = r.data.entries.find(e => e.title === 'Flut');
  assert.deepEqual(r.data.state.entries[h.id], { zustand: 'gefunden' });
  assert.deepEqual(r.data.state.entries[u.id], { stand: 2 });
  assert.equal(u.f.start, 2);
  assert.equal(h.f.gefunden, undefined);
  assert.ok(r.warnings.some(w => /Spielstand/.test(w.msg)));
});

test('Markdown: ungültige oder doppelte ID wird ersetzt und gemeldet', () => {
  const r = SLFORMAT.parse('# Abenteuer: A\n\n# NSC: Anna\nID: anna\n\n# NSC: Berta\nID: anna\n\n# NSC: Cäsar\nID: kein gültiger!', newId);
  assert.equal(r.data.entries[0].id, 'anna');
  assert.notEqual(r.data.entries[1].id, 'anna');
  assert.equal(r.warnings.filter(w => w.level === 'korrektur' && /ID/.test(w.msg)).length, 2);
});

test('Server: Import prüft selbst – kritisch 422, Korrekturen nur mit Bestätigung', async t => {
  const S = await startServer();
  t.after(() => S.stop());
  const crit = await S.call('POST', 'adventures', { import: { title: 'x' } });
  assert.equal(crit.status, 422);
  assert.ok(crit.body.issues.some(i => i.level === 'fehler'));

  const messy = { title: 'Wirr', entries: [{ id: 'a', type: 'drache', title: 'Rot' }, { id: 'a', type: 'nsc', title: 'Doppelt' }] };
  const noAck = await S.call('POST', 'adventures', { import: messy });
  assert.equal(noAck.status, 422);
  assert.equal(noAck.body.needsAccept, true);
  assert.equal((await S.call('GET', 'adventures')).body.length, 0, 'Nichts darf angelegt sein');

  const ok = await S.call('POST', 'adventures', { import: messy, acceptRepairs: true });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.entries.length, 2);
  assert.deepEqual(ok.body.entries.map(e => e.type).sort(), ['notiz', 'nsc']);
});

test('Markdown-Export lässt unbekannte Felder nicht still weg', () => {
  const a = severin();
  a.entries.find(e => e.id === 'severin').f.altesFeld = 'Wichtiger Text aus einer alten Fassung';
  const md = SLFORMAT.toMarkdown(a);
  assert.match(md, /## altesFeld\nWichtiger Text/);
  const r = SLFORMAT.parse(md, newId);
  const e = r.data.entries.find(x => x.id === 'severin');
  assert.match(e.f.notizen, /Wichtiger Text aus einer alten Fassung/);
  assert.ok(r.warnings.some(w => w.level === 'korrektur' && /altesFeld/.test(w.msg)));
});
