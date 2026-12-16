'use strict';
// P4/P3: Aliase, Mehrdeutigkeiten und die Quellenprüfung der Erkenntnisse.
const test = require('node:test');
const assert = require('node:assert/strict');
const REL = require('../public/relations.js');
const severin = require('./fixtures/st-severin');

test('Aliase führen zum richtigen Eintrag', () => {
  const idx = REL.createIndex(severin());
  for (const name of ['Clara', 'Prof. Dr. von Falkenried', 'prof. dr. clara von falkenried', '[[Clara]]']) {
    assert.equal(REL.resolve(idx, name).entry.id, 'clara', name);
  }
  assert.equal(REL.resolve(idx, 'Severinskirche').entry.id, 'severin');
  assert.equal(REL.resolve(idx, 'R1').entry.id, 'registratur');
  assert.equal(REL.resolve(idx, 'Niemand').entry, null);
});

test('Mehrdeutige Namen bleiben sichtbar; echter Titel schlägt Alias', () => {
  const a = severin();
  a.entries.push({ id: 'clara2', type: 'nsc', title: 'Clara', parent: null, order: 0, f: {} });
  const idx = REL.createIndex(a);
  const r = REL.resolve(idx, 'Clara');
  assert.equal(r.entry.id, 'clara2', 'Titel vor Alias');
  assert.deepEqual(r.candidates.map(x => x.id).sort(), ['clara', 'clara2']);
  assert.ok(idx.ambiguous.some(x => x.key === 'clara' && x.entries.length === 2));
});

test('Drei Hinweise an drei Fundorten: in Ordnung, mit Angabe der Schauplätze', () => {
  const idx = REL.createIndex(severin());
  const c = REL.insightCheck(idx, 'erk1');
  assert.equal(c.ok, true);
  assert.equal(c.info.real.length, 3);
  assert.equal(c.info.sources.length, 3);
  assert.deepEqual(c.info.places.map(p => p.e.title).sort(), ['St. Severin', 'Universität']);
});

test('Zu wenige Hinweise werden gemeldet', () => {
  const idx = REL.createIndex(severin());
  const c = REL.insightCheck(idx, 'erk2');
  assert.equal(c.ok, false);
  assert.match(c.problems[0], /nur 2 Hinweise/);
});

test('Drei Hinweise an nur einem Fundort sind kein echtes Netz', () => {
  const a = severin();
  for (const h of a.entries.filter(e => e.f.erkenntnis === 'erk1')) h.f.fundort = 'konrad';
  const c = REL.insightCheck(REL.createIndex(a), 'erk1');
  assert.equal(c.ok, false);
  assert.match(c.problems.join(), /alle 3 Hinweise an nur 1 Fundort/);
});

test('Falsche Fährten zählen nicht, Hinweise ohne Fundort werden genannt', () => {
  const a = severin();
  a.entries.find(e => e.id === 'h-brief').f.art = 'falsche Fährte';
  delete a.entries.find(e => e.id === 'h-brand').f.fundort;
  const c = REL.insightCheck(REL.createIndex(a), 'erk1');
  assert.equal(c.info.real.length, 2);
  assert.match(c.problems.join(), /1 ohne Fundort/);
});
