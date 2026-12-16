'use strict';
// P4: Kontrollierte Aktualisierung über stabile IDs. Vorschau von neu/geändert/fehlend,
// keine stillen Löschungen, Sitzungen und Spielstand bleiben unangetastet.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const VALIDATE = require('../public/validate.js');
const SLFORMAT = require('../public/slformat.js');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');

const newId = () => crypto.randomBytes(6).toString('hex');

test('Abgleich: neu, geändert, unverändert, fehlend', () => {
  const cur = severin();
  const inc = severin();
  inc.entries.find(e => e.id === 'konrad').f.will = 'Etwas anderes';
  inc.entries = inc.entries.filter(e => e.id !== 'schluessel');
  inc.entries.push({ id: 'neu1', type: 'nsc', title: 'Neue Figur', parent: null, f: {} });
  const d = VALIDATE.diffUpdate(cur, inc, newId);
  assert.deepEqual(d.added.map(a => a.incoming.title), ['Neue Figur']);
  assert.deepEqual(d.changed.map(c => [c.current.id, c.fields]), [['konrad', ['will']]]);
  assert.deepEqual(d.missing.map(m => m.id), ['schluessel']);
  assert.equal(d.unchanged.length, cur.entries.length - 2);
});

test('Abgleich ohne IDs (z. B. KI-Text): Zuordnung über Art und Titel, gekennzeichnet', () => {
  const cur = severin();
  const md = SLFORMAT.toMarkdown(cur).replace(/^ID: .*\n/gm, '').replace('Hinkt, riecht nach Kerzenwachs', 'Hinkt stark');
  const inc = VALIDATE.validate(SLFORMAT.parse(md, newId).data, { newId }).data;
  const d = VALIDATE.diffUpdate(cur, inc, newId);
  assert.equal(d.added.length, 0);
  assert.equal(d.missing.length, 0);
  const k = d.changed.find(c => c.current.id === 'konrad');
  assert.equal(k.by, 'titel');
  assert.deepEqual(k.fields, ['merkmal']);
  // Verweise im importierten Stand zeigen nach dem Abgleich auf die bestehenden IDs
  assert.equal(k.incoming.f.ort, 'severin');
});

test('Abgleich: lokal nach dem Export geändert → als Konflikt markiert', () => {
  const cur = severin();
  const inc = severin();
  inc.exportedAt = '2026-01-01T00:00:00.000Z';
  cur.entries.find(e => e.id === 'konrad').updated = '2026-06-01T00:00:00.000Z';
  inc.entries.find(e => e.id === 'konrad').f.will = 'Neu';
  const d = VALIDATE.diffUpdate(cur, inc, newId);
  assert.equal(d.changed[0].conflict, true);
});

test('Server: Aktualisierung lässt Sitzungen und Spielstand in Ruhe und löscht nur Ausgewähltes', async t => {
  const S = await startServer();
  t.after(() => S.stop());
  const id = (await S.call('POST', 'adventures', { import: severin() })).body.id;
  await S.call('PUT', `adventures/${id}/sessions/s1`, { session: { nr: 1, titel: 'Abend 1' }, base: null });
  await S.call('POST', `adventures/${id}/sessions/s1/ops`, { op: 'log', text: 'Konrad war unfreundlich' });
  await S.call('PATCH', `adventures/${id}/state`, { entries: { 'h-konrad': { zustand: 'erzählt' }, schluessel: { besucht: true } }, zeit: 'abends' });

  const adv = (await S.call('GET', 'adventures/' + id)).body;
  const konrad = { ...adv.entries.find(e => e.id === 'konrad') };
  konrad.f = { ...konrad.f, will: 'Aktualisiert' };
  const r = await S.call('POST', `adventures/${id}/update`, {
    upserts: [konrad, { id: 'neu1', type: 'nsc', title: 'Neue Figur', f: {} }],
    deletes: ['schluessel']
  });
  assert.equal(r.status, 200);
  const after = (await S.call('GET', 'adventures/' + id)).body;
  assert.equal(after.entries.find(e => e.id === 'konrad').f.will, 'Aktualisiert');
  assert.ok(after.entries.some(e => e.id === 'neu1'));
  assert.ok(!after.entries.some(e => e.id === 'schluessel'));
  assert.equal(after.entries.length, adv.entries.length + 1 - 1);
  assert.equal(after.sessions.length, 1);
  assert.equal(after.sessions[0].log[0].text, 'Konrad war unfreundlich');
  assert.equal(after.state.entries['h-konrad'].zustand, 'erzählt');
  assert.equal(after.state.zeit, 'abends');
  assert.equal(after.state.entries.schluessel, undefined, 'Spielstand gelöschter Einträge entfällt');
  const backups = fs.readdirSync(path.join(S.dir, 'sicherungen')).filter(n => n.includes('vor-aktualisierung'));
  assert.equal(backups.length, 1);
});

test('Server: Aktualisierung mit kaputtem Verweis braucht Bestätigung, sonst bleibt alles wie es war', async t => {
  const S = await startServer();
  t.after(() => S.stop());
  const id = (await S.call('POST', 'adventures', { import: severin() })).body.id;
  const before = fs.readFileSync(S.advFile(id), 'utf8');
  const body = { upserts: [{ id: 'neu2', type: 'hinweis', title: 'Verwaist', f: { fundort: 'gibtsnicht' } }], deletes: [] };
  const r = await S.call('POST', `adventures/${id}/update`, body);
  assert.equal(r.status, 422);
  assert.equal(r.body.needsAccept, true);
  assert.equal(fs.readFileSync(S.advFile(id), 'utf8'), before);
  const ok = await S.call('POST', `adventures/${id}/update`, { ...body, acceptRepairs: true });
  assert.equal(ok.status, 200);
});
