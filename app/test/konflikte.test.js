'use strict';
// P1: Gleichzeitige Bearbeitung auf zwei Geräten. Verschiedene Felder werden zusammengeführt,
// dasselbe Feld führt zu 409 mit beiden Fassungen – nichts wird still überschrieben.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');

test('Gleichzeitige Bearbeitung', async t => {
  const S = await startServer();
  t.after(() => S.stop());
  const id = (await S.call('POST', 'adventures', { import: severin() })).body.id;
  const get = async () => (await S.call('GET', 'adventures/' + id)).body;
  const base = (await get()).entries.find(x => x.id === 'konrad');

  await t.test('Verschiedene Felder: beide Änderungen bleiben erhalten', async () => {
    const laptop = await S.call('PUT', `adventures/${id}/entries/konrad`, { entry: { ...base, f: { ...base.f, will: 'Ruhe im Archiv' } }, base }, 'laptop');
    assert.equal(laptop.status, 200);
    const ipad = await S.call('PUT', `adventures/${id}/entries/konrad`, { entry: { ...base, f: { ...base.f, hebel: 'Orgelmusik' } }, base }, 'ipad');
    assert.equal(ipad.status, 200);
    const e = (await get()).entries.find(x => x.id === 'konrad');
    assert.equal(e.f.will, 'Ruhe im Archiv');
    assert.equal(e.f.hebel, 'Orgelmusik');
    assert.equal(e.v, 3);
  });

  await t.test('Dasselbe Feld: 409 mit beiden Fassungen, gespeicherter Stand bleibt', async () => {
    const r = await S.call('PUT', `adventures/${id}/entries/konrad`, { entry: { ...base, f: { ...base.f, will: 'Geld' } }, base }, 'ipad');
    assert.equal(r.status, 409);
    assert.equal(r.body.reason, 'fields');
    assert.deepEqual(r.body.conflicts, [{ key: 'will', mine: 'Geld', theirs: 'Ruhe im Archiv' }]);
    assert.equal(r.body.current.f.will, 'Ruhe im Archiv');
    assert.equal((await get()).entries.find(x => x.id === 'konrad').f.will, 'Ruhe im Archiv');
  });

  await t.test('Mit aktuellem Ausgangsstand lässt sich die eigene Fassung bewusst speichern', async () => {
    const cur = (await get()).entries.find(x => x.id === 'konrad');
    const r = await S.call('PUT', `adventures/${id}/entries/konrad`, { entry: { ...cur, f: { ...cur.f, will: 'Geld' } }, base: cur }, 'ipad');
    assert.equal(r.status, 200);
    assert.equal(r.body.entry.f.will, 'Geld');
    assert.equal(r.body.entry.f.hebel, 'Orgelmusik');
  });

  await t.test('Gelöscht auf dem anderen Gerät: 409 deleted', async () => {
    const e = (await get()).entries.find(x => x.id === 'schluessel');
    assert.equal((await S.call('DELETE', `adventures/${id}/entries/schluessel`)).status, 200);
    const r = await S.call('PUT', `adventures/${id}/entries/schluessel`, { entry: { ...e, title: 'Schlüssel' }, base: e });
    assert.equal(r.status, 409);
    assert.equal(r.body.reason, 'deleted');
  });

  await t.test('Neu anlegen mit vergebener ID: 409 exists statt Überschreiben', async () => {
    const r = await S.call('PUT', `adventures/${id}/entries/konrad`, { entry: { type: 'nsc', title: 'Doppelt', f: {} }, base: null });
    assert.equal(r.status, 409);
    assert.equal(r.body.reason, 'exists');
  });

  await t.test('Überblick: verschiedene Felder zusammengeführt, gleiches Feld 409', async () => {
    const a = await get();
    const b0 = { title: a.title, overview: a.overview };
    const r1 = await S.call('PUT', `adventures/${id}/meta`, { title: a.title, overview: { ...a.overview, ton: 'düster' }, base: b0 });
    const r2 = await S.call('PUT', `adventures/${id}/meta`, { title: a.title, overview: { ...a.overview, gruppe: '4 Leute' }, base: b0 });
    assert.equal(r1.status, 200); assert.equal(r2.status, 200);
    assert.equal(r2.body.overview.ton, 'düster');
    assert.equal(r2.body.overview.gruppe, '4 Leute');
    const r3 = await S.call('PUT', `adventures/${id}/meta`, { title: a.title, overview: { ...a.overview, ton: 'heiter' }, base: b0 });
    assert.equal(r3.status, 409);
    assert.equal(r3.body.conflicts[0].key, 'ton');
  });

  await t.test('Sitzung: Mitschrift von zwei Geräten geht nicht verloren, Felder werden zusammengeführt', async () => {
    const s = (await S.call('PUT', `adventures/${id}/sessions/s1`, { session: { nr: 1, titel: '', plan: '' }, base: null })).body.session;
    await S.call('POST', `adventures/${id}/sessions/s1/ops`, { op: 'log', text: 'Laptop notiert' }, 'laptop');
    await S.call('POST', `adventures/${id}/sessions/s1/ops`, { op: 'log', text: 'iPad notiert' }, 'ipad');
    const r = await S.call('PUT', `adventures/${id}/sessions/s1`, { session: { ...s, plan: 'Kirche untersuchen' }, base: s });
    assert.equal(r.status, 200);
    assert.equal(r.body.session.log.length, 2, 'Bearbeiten der Sitzung darf die Mitschrift nicht überschreiben');
    assert.equal(r.body.session.plan, 'Kirche untersuchen');
  });
});
