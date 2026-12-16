'use strict';
// P2: Ortsübersicht – mittelbare Zuordnung über Unterbereiche, anwesende Personen und Gegenstände.
// Abnahme: Wer „St. Severin“ öffnet, sieht alle relevanten Personen, Räume, Gegenstände und Hinweise.
const test = require('node:test');
const assert = require('node:assert/strict');
const REL = require('../public/relations.js');
const severin = require('./fixtures/st-severin');

const titles = list => list.map(x => (x.e || x).title);
const ov = (time, adv) => { const a = adv || severin(); return REL.placeOverview(REL.createIndex(a), 'severin', { time }); };

test('St. Severin ohne Tageszeit', () => {
  const o = ov('');
  assert.deepEqual(titles(o.rooms), ['Registratur', 'Archivschrank', 'Sakristei']);
  assert.deepEqual(o.rooms.map(r => r.depth), [1, 2, 1]);
  assert.deepEqual(titles(o.people).sort(), ['Konrad Auer', 'Pfarrer Lindner']);
  assert.deepEqual(titles(o.items).sort(), ['Gebetbuch des Pfarrers', 'Schlüsselbund']);
  // Hinweise: direkt, aus Unterbereich (zwei Ebenen tief), bei Person, an Gegenstand einer Person
  assert.deepEqual(titles(o.hints), ['Brandspuren am Taufbecken', 'Kirchenbuch 1648', 'Alte Schutzüberlieferung', 'Notiz im Gebetbuch']);
  const pathOf = t => o.hints.find(h => h.e.title === t).path.map(p => p.title);
  assert.deepEqual(pathOf('Brandspuren am Taufbecken'), []);
  assert.deepEqual(pathOf('Kirchenbuch 1648'), ['Registratur', 'Archivschrank']);
  assert.deepEqual(pathOf('Alte Schutzüberlieferung'), ['Konrad Auer']);
  assert.deepEqual(pathOf('Notiz im Gebetbuch'), ['Sakristei', 'Pfarrer Lindner', 'Gebetbuch des Pfarrers']);
  // keine Dubletten
  assert.equal(new Set(o.hints.map(h => h.e.id)).size, o.hints.length);
  assert.deepEqual(titles(o.insights).sort(), ['Der Pfarrer lügt', 'Die Schutzüberlieferung ist echt']);
  assert.deepEqual(titles(o.exits), ['Universität']);
});

test('Abends: Konrad laut Zeitplan in der Registratur – weiterhin hier, Pfad über den Raum', () => {
  const o = ov('abends');
  const k = o.people.find(p => p.e.id === 'konrad');
  assert.ok(k);
  assert.equal(k.at.title, 'Registratur');
  assert.equal(k.bySchedule, true);
  assert.deepEqual(o.hints.find(h => h.e.id === 'h-konrad').path.map(p => p.title), ['Registratur', 'Konrad Auer']);
});

test('Nachts: Pfarrer im Pfarrhaus – sein Gegenstand und dessen Hinweis gehören nicht mehr hierher', () => {
  const o = ov('nachts');
  assert.ok(!o.people.some(p => p.e.id === 'lindner'));
  assert.deepEqual(o.elsewhere.map(x => [x.e.title, x.at && x.at.title]), [['Pfarrer Lindner', 'Pfarrhaus']]);
  assert.ok(!o.items.some(i => i.e.id === 'gebetbuch'));
  assert.ok(!o.hints.some(h => h.e.id === 'h-notiz'));
  // Konrad hat nachts keinen Eintrag im Zeitplan → Standardort St. Severin
  assert.ok(o.people.some(p => p.e.id === 'konrad' && !p.bySchedule));
  // und taucht als „zu anderen Zeiten“ (abends in der Registratur) auf
  assert.ok(o.otherTimes.some(x => x.e.id === 'konrad' && x.time === 'abends'));
});

test('Unterbereich als eigener Blick: Registratur sieht nur ihren Teil', () => {
  const idx = REL.createIndex(severin());
  const o = REL.placeOverview(idx, 'registratur', { time: '' });
  assert.deepEqual(titles(o.rooms), ['Archivschrank']);
  assert.deepEqual(titles(o.hints), ['Kirchenbuch 1648']);
  assert.deepEqual(titles(o.items), ['Schlüsselbund']);
  assert.deepEqual(titles(o.people), []);
});

test('Spielstand fließt in die Übersicht ein, ohne den Inhalt zu verändern', () => {
  const a = severin();
  a.state.entries['h-konrad'] = { zustand: 'erzählt' };
  const before = JSON.stringify(a.entries);
  const o = ov('', a);
  assert.equal(o.hints.find(h => h.e.id === 'h-konrad').state, 'erzählt');
  assert.equal(o.hints.find(h => h.e.id === 'h-brand').state, 'vorbereitet');
  assert.equal(JSON.stringify(a.entries), before);
});

test('Tageszeiten aus dem Überblick, Zeilen werden zugeordnet', () => {
  const a = severin();
  assert.deepEqual(REL.times(a), ['morgens', 'mittags', 'abends', 'nachts']);
  const lines = REL.timedLines(a, a.entries.find(e => e.id === 'severin').f.tageszeiten);
  assert.deepEqual(lines.map(l => l.time), ['morgens', 'abends', 'nachts']);
});
