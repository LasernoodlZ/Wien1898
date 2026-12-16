'use strict';
// P1: Speichern ist verlässlich. Schlägt das Schreiben fehl, meldet der Server einen Fehler
// und der alte Stand bleibt erhalten – im Speicher und auf der Platte.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');

test('Speichern und Schreibfehler', async t => {
  const S = await startServer();
  t.after(() => S.stop());
  const created = await S.call('POST', 'adventures', { import: severin() });
  assert.equal(created.status, 200);
  const id = created.body.id;

  await t.test('Anlegen wird sofort auf die Platte geschrieben', () => {
    assert.ok(fs.existsSync(S.advFile(id)));
    assert.equal(S.readFile(id).entries.length, severin().entries.length);
  });

  await t.test('Neues Abenteuer bei Schreibfehler: 500, keine Datei, nicht in der Liste', async () => {
    const before = fs.readdirSync(path.join(S.dir, 'abenteuer')).length;
    S.store.faults.write = true;
    const r = await S.call('POST', 'adventures', { title: 'Geht nicht' });
    S.store.faults.write = false;
    assert.equal(r.status, 500);
    assert.equal(r.body.code, 'SAVE_FAILED');
    assert.equal(fs.readdirSync(path.join(S.dir, 'abenteuer')).length, before);
    const list = await S.call('GET', 'adventures');
    assert.ok(!list.body.some(x => x.title === 'Geht nicht'));
  });

  await t.test('Eintrag ändern bei Schreibfehler: 500, Speicher und Datei unverändert', async () => {
    const adv = (await S.call('GET', 'adventures/' + id)).body;
    const e = adv.entries.find(x => x.id === 'konrad');
    const fileBefore = fs.readFileSync(S.advFile(id), 'utf8');
    S.store.faults.write = true;
    const r = await S.call('PUT', `adventures/${id}/entries/konrad`, { entry: { ...e, title: 'Kaputt' }, base: e });
    S.store.faults.write = false;
    assert.equal(r.status, 500);
    assert.equal(r.body.code, 'SAVE_FAILED');
    const after = (await S.call('GET', 'adventures/' + id)).body;
    assert.equal(after.entries.find(x => x.id === 'konrad').title, 'Konrad Auer');
    assert.equal(after.rev, adv.rev, 'Revision darf nicht steigen');
    assert.equal(fs.readFileSync(S.advFile(id), 'utf8'), fileBefore);
  });

  await t.test('Spielstand, Mitschrift und Überblick bei Schreibfehler: 500 und zurückgerollt', async () => {
    const s = await S.call('PUT', `adventures/${id}/sessions/sess1`, { session: { nr: 1, titel: 'Erster Abend' }, base: null });
    assert.equal(s.status, 200);
    S.store.faults.write = true;
    const r1 = await S.call('PATCH', `adventures/${id}/state`, { entries: { 'h-brand': { zustand: 'gefunden' } } });
    const r2 = await S.call('POST', `adventures/${id}/sessions/sess1/ops`, { op: 'log', text: 'Darf nicht bleiben' });
    const r3 = await S.call('PUT', `adventures/${id}/meta`, { title: 'Neu', overview: {}, base: null });
    S.store.faults.write = false;
    assert.deepEqual([r1.status, r2.status, r3.status], [500, 500, 500]);
    const after = (await S.call('GET', 'adventures/' + id)).body;
    assert.equal(after.state.entries['h-brand'], undefined);
    assert.equal(after.sessions.find(x => x.id === 'sess1').log.length, 0);
    assert.equal(after.title, 'Das Geläut von St. Severin');
  });

  await t.test('Nach dem Fehler klappt das Speichern wieder', async () => {
    const r = await S.call('PATCH', `adventures/${id}/state`, { entries: { 'h-brand': { zustand: 'erzählt' } } });
    assert.equal(r.status, 200);
    assert.equal(S.readFile(id).state.entries['h-brand'].zustand, 'erzählt');
  });

  await t.test('Ungültiger Spielstand wird abgelehnt (422) statt still gespeichert', async () => {
    const r = await S.call('PATCH', `adventures/${id}/state`, { entries: { 'h-brand': { zustand: 'vielleicht' } } });
    assert.equal(r.status, 422);
  });
});

test('Migration von Format 1 legt vorher eine Sicherung an', async t => {
  const S = await startServer();
  t.after(() => S.stop());
  const old = {
    id: 'alt1', title: 'Altes Abenteuer', rev: 3, overview: {}, sessions: [],
    entries: [
      { id: 'h1', type: 'hinweis', title: 'Fußspur', f: { gefunden: true } },
      { id: 'e1', type: 'erkenntnis', title: 'Täter hinkt', f: { verstanden: true } },
      { id: 'u1', type: 'uhr', title: 'Flut', f: { segmente: 6, stand: 2 } }
    ]
  };
  fs.writeFileSync(path.join(S.dir, 'abenteuer', 'alt1.json'), JSON.stringify(old));
  const r = await S.call('GET', 'adventures/alt1');
  assert.equal(r.status, 200);
  assert.equal(r.body.format, 2);
  assert.deepEqual(r.body.state.entries.h1, { zustand: 'gefunden' });
  assert.deepEqual(r.body.state.entries.e1, { verstanden: true });
  assert.deepEqual(r.body.state.entries.u1, { stand: 2 });
  assert.equal(r.body.entries.find(x => x.id === 'u1').f.start, 2);
  assert.equal(r.body.entries.find(x => x.id === 'h1').f.gefunden, undefined);
  const backup = path.join(S.dir, 'sicherungen', 'alt1-vor-format-2.json');
  assert.ok(fs.existsSync(backup));
  assert.equal(JSON.parse(fs.readFileSync(backup, 'utf8')).entries[0].f.gefunden, true);
});
