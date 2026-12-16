'use strict';
// Zeitleiste und zeitabhängige Ereignisse (Auftrag docs/auftraege/zeitstrahl-und-ereignisse).
// Ein Ereignis wird fällig, sobald die Spielleitung seine Tageszeit einstellt oder überspringt.
// Der Zustand liegt dauerhaft im Spielstand; Erinnern ist noch kein Mitteilen.
const test = require('node:test');
const assert = require('node:assert/strict');
const { startServer } = require('./helpers');
const severin = require('./fixtures/st-severin');
const SLFORMAT = require('../public/slformat.js');
const VALIDATE = require('../public/validate.js');
const REL = require('../public/relations.js');

const PHASEN = 'morgens, vormittags, mittags, nachmittags, abends, nachts';
const ereignis = extra => ({
  id: 'ereignis-mittag', type: 'ereignis', title: 'Konrads Nachricht', parent: null, order: 10,
  f: { phase: 'mittags', quelle: 'konrad', hinweise: ['h-konrad'], erinnerung: 'Konrad hat etwas gesehen. Wie erreicht es die Gruppe?', weitergabe: 'Bote an die Familie.', ...(extra || {}) }
});

test('Ereignisse im Server', async t => {
  const srv = await startServer();
  const adv = severin();
  adv.overview.zeitabschnitte = PHASEN;
  const r = await srv.call('POST', 'adventures', { import: adv });
  const id = r.body.id;
  const state = async body => srv.call('PATCH', `adventures/${id}/state`, body);
  const get = async () => (await srv.call('GET', `adventures/${id}`)).body;
  const status = async () => { const a = await get(); return REL.eventStatus(a, a.entries.find(e => e.id === 'ereignis-mittag')); };
  t.after(() => srv.stop());

  await t.test('Ereignis anlegen; falsche Hinweisverweise werden abgelehnt', async () => {
    const bad = await srv.call('PUT', `adventures/${id}/entries/e2`, { entry: { ...ereignis(), id: 'e2', f: { hinweise: ['konrad'] } }, base: null });
    assert.equal(bad.status, 422, 'Ein NSC ist kein Hinweis');
    const bad2 = await srv.call('PUT', `adventures/${id}/entries/e3`, { entry: { ...ereignis(), id: 'e3', f: { hinweise: 'h-konrad' } }, base: null });
    assert.equal(bad2.status, 422, 'Liste erwartet');
    const ok = await srv.call('PUT', `adventures/${id}/entries/ereignis-mittag`, { entry: ereignis(), base: null });
    assert.equal(ok.status, 200);
    assert.deepEqual(ok.body.entry.f.hinweise, ['h-konrad']);
  });

  await t.test('1. Morgens und vormittags keine vorzeitige Erinnerung', async () => {
    await state({ zeit: 'morgens' });
    assert.equal(await status(), 'offen');
    await state({ zeit: 'vormittags' });
    assert.equal(await status(), 'offen');
    assert.equal((await get()).state.entries['ereignis-mittag'], undefined);
  });

  await t.test('2. Beim Wechsel auf mittags fällig, unabhängig vom Schauplatz; Hinweis bleibt unverändert', async () => {
    await state({ zeit: 'mittags' });
    const a = await get();
    assert.equal(a.state.entries['ereignis-mittag'].ereignis, 'faellig', 'dauerhaft gespeichert');
    assert.equal(REL.hintState(a, 'h-konrad'), 'vorbereitet', 'Erinnerung ist keine Mitteilung');
    assert.equal(srv.readFile(id).state.entries['ereignis-mittag'].ereignis, 'faellig', 'auf der Platte');
  });

  await t.test('5. Zurückgestellt bleibt erreichbar, auch nach Zurückstellen der Tageszeit', async () => {
    await state({ entries: { 'ereignis-mittag': { ereignis: 'zurueckgestellt' } } });
    await state({ zeit: 'morgens' });
    assert.equal(await status(), 'zurueckgestellt');
    await state({ zeit: 'abends' });
    assert.equal(await status(), 'zurueckgestellt', 'wird nicht erneut als neu ausgelöst');
    assert.equal(REL.hintState(await get(), 'h-konrad'), 'vorbereitet');
  });

  await t.test('4. Nach Mitteilung bleibt es erledigt – Neuladen, Zeitwechsel, anderes Gerät', async () => {
    const res = await state({ entries: { 'ereignis-mittag': { ereignis: 'mitgeteilt' }, 'h-konrad': { zustand: 'erzählt' } } });
    assert.equal(res.status, 200);
    for (const z of ['morgens', 'mittags', 'nachmittags', 'mittags']) await state({ zeit: z });
    // „anderes Gerät“: frischer Abruf, anderer Client
    const other = await srv.call('GET', `adventures/${id}`, undefined, 'ipad');
    assert.equal(REL.eventStatus(other.body, other.body.entries.find(e => e.id === 'ereignis-mittag')), 'mitgeteilt');
    assert.equal(REL.hintState(other.body, 'h-konrad'), 'erzählt');
    // „Neuladen“: Server neu aus der Datei
    assert.equal(srv.readFile(id).state.entries['ereignis-mittag'].ereignis, 'mitgeteilt');
  });

  await t.test('3. Ein Sprung über mittags verliert das Ereignis nicht', async () => {
    await srv.call('PUT', `adventures/${id}/entries/ereignis-b`, { entry: { ...ereignis(), id: 'ereignis-b', title: 'Zweites', f: { phase: 'mittags' } }, base: null });
    await state({ zeit: 'vormittags' });
    await state({ zeit: 'nachmittags' });
    let a = await get();
    assert.equal(a.state.entries['ereignis-b'].ereignis, 'faellig');
    await state({ zeit: 'morgens' });
    a = await get();
    assert.equal(a.state.entries['ereignis-b'].ereignis, 'faellig', 'Zurückdrehen löscht keine offenen Ereignisse');
  });

  await t.test('Schon fällige Ereignisse ohne gespeicherten Zustand gehen beim Zurückdrehen nicht verloren', async () => {
    await state({ zeit: 'abends' });
    await srv.call('PUT', `adventures/${id}/entries/ereignis-c`, { entry: { ...ereignis(), id: 'ereignis-c', title: 'Drittes', f: { phase: 'mittags' } }, base: null });
    let a = await get();
    assert.equal(a.state.entries['ereignis-c'], undefined);
    assert.equal(REL.eventStatus(a, a.entries.find(e => e.id === 'ereignis-c')), 'faellig', 'abgeleitet');
    await state({ zeit: 'morgens' });
    a = await get();
    assert.equal(a.state.entries['ereignis-c'].ereignis, 'faellig');
  });

  await t.test('„egal“ löst nichts aus; ungültige Zustände werden abgelehnt', async () => {
    await state({ zeit: '' });
    await srv.call('PUT', `adventures/${id}/entries/ereignis-d`, { entry: { ...ereignis(), id: 'ereignis-d', title: 'Viertes', f: { phase: 'morgens' } }, base: null });
    await state({ zeit: '' });
    const a = await get();
    assert.equal(REL.eventStatus(a, a.entries.find(e => e.id === 'ereignis-d')), 'offen');
    assert.equal((await get()).state.entries['ereignis-d'], undefined);
    assert.equal((await state({ entries: { 'ereignis-d': { ereignis: 'irgendwas' } } })).status, 422);
    assert.equal((await state({ entries: { 'h-brief': { ereignis: 'faellig' } } })).status, 422, 'nur Ereignisse');
    assert.equal((await state({ entries: { 'ereignis-d': { ereignis: null } } })).status, 200, 'zurücksetzen');
  });

  await t.test('Spielerfenster bekommt nichts von Ereignissen', async () => {
    await srv.call('PUT', `adventures/${id}/entries/plan`, { entry: { id: 'plan', type: 'karte', title: 'Plan', f: { marker: [{ id: 'm1', name: 'Dom', x: 0.5, y: 0.5, icon: 'stern', sicht: 'immer' }] } }, base: null });
    const p = await srv.call('GET', `spieler/karte/${id}`);
    const txt = JSON.stringify(p.body);
    assert.ok(!/Konrad hat etwas gesehen|Bote an die Familie|ereignis/i.test(txt));
  });

  await t.test('Gelöschter Hinweis verschwindet aus der Verweisliste', async () => {
    await srv.call('DELETE', `adventures/${id}/entries/h-konrad`);
    const a = await get();
    assert.equal(a.entries.find(e => e.id === 'ereignis-mittag').f.hinweise, undefined);
  });
});

test('Ereignisse: Prüfung, Markdown und Aktualisierung', async t => {
  let n = 0;
  const newId = () => 'neu' + (++n);

  await t.test('Markdown hin und zurück mit stabilen IDs', () => {
    const a = VALIDATE.validate({ ...severin(), entries: [...severin().entries, ereignis()] }, { newId }).data;
    a.overview.zeitabschnitte = PHASEN;
    const md = SLFORMAT.toMarkdown(a);
    assert.match(md, /# Ereignis: Konrads Nachricht\nID: ereignis-mittag\nFällig ab: mittags\nQuelle: /);
    assert.match(md, /## Hinweise\n- \[\[/);
    const back = VALIDATE.validate(SLFORMAT.parse(md, newId).data, { newId }).data;
    const e = back.entries.find(x => x.id === 'ereignis-mittag');
    assert.equal(e.type, 'ereignis');
    assert.deepEqual(e.f.hinweise, ['h-konrad']);
    assert.equal(e.f.quelle, 'konrad');
    assert.equal(e.f.phase, 'mittags');
    assert.match(e.f.weitergabe, /Bote/);
  });

  await t.test('Prüfung: falsche Verweise, unbekannte Tageszeit, ungültiger Spielstand', () => {
    const raw = { ...severin(), entries: [...severin().entries, ereignis({ phase: 'Teestunde', hinweise: ['h-konrad', 'konrad', 'gibtsnicht', 'h-konrad'] })] };
    raw.state = { entries: { 'ereignis-mittag': { ereignis: 'quatsch' } } };
    const v = VALIDATE.validate(raw, { newId });
    const e = v.data.entries.find(x => x.id === 'ereignis-mittag');
    assert.deepEqual(e.f.hinweise, ['h-konrad'], 'nur Hinweise, ohne Doppelte');
    assert.ok(v.issues.some(i => i.level === 'korrektur' && /NSC/.test(i.msg)));
    assert.ok(v.issues.some(i => i.level === 'hinweis' && /Teestunde/.test(i.msg)));
    assert.ok(v.issues.some(i => i.level === 'korrektur' && /Ereigniszustand/.test(i.msg)));
    assert.equal(v.data.state.entries['ereignis-mittag'], undefined);
  });

  await t.test('Aktualisierung fügt das Ereignis hinzu, ohne Spielstand anzufassen', async () => {
    const srv = await startServer();
    t.after(() => srv.stop());
    const r = await srv.call('POST', 'adventures', { import: severin() });
    const id = r.body.id;
    await srv.call('PATCH', `adventures/${id}/state`, { entries: { 'h-brief': { zustand: 'gefunden' } }, zeit: 'abends' });
    const cur = (await srv.call('GET', `adventures/${id}`)).body;
    const inc = VALIDATE.validate({ ...severin(), entries: [...severin().entries, ereignis()] }, { newId }).data;
    const d = VALIDATE.diffUpdate(cur, inc, newId);
    assert.equal(d.added.length, 1);
    assert.equal(d.added[0].incoming.id, 'ereignis-mittag');
    const up = await srv.call('POST', `adventures/${id}/update`, { upserts: d.added.map(x => x.incoming), deletes: [] });
    assert.equal(up.status, 200);
    const after = (await srv.call('GET', `adventures/${id}`)).body;
    assert.equal(after.state.entries['h-brief'].zustand, 'gefunden');
    assert.equal(after.state.zeit, 'abends');
    assert.ok(after.entries.some(e => e.id === 'ereignis-mittag'));
  });
});

test('Zurücksetzen und Zeitwechsel in einem Schritt', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const adv = severin();
  adv.overview.zeitabschnitte = PHASEN;
  const id = (await srv.call('POST', 'adventures', { import: adv })).body.id;
  await srv.call('PUT', `adventures/${id}/entries/ereignis-mittag`, { entry: ereignis(), base: null });
  await srv.call('PATCH', `adventures/${id}/state`, { zeit: 'abends' });
  const r = await srv.call('PATCH', `adventures/${id}/state`, { entries: { 'ereignis-mittag': { ereignis: null } }, zeit: 'morgens' });
  assert.equal(r.body.state.entries['ereignis-mittag'], undefined, 'ausdrücklich zurückgesetzt, Zeit vor der Phase');
});
