'use strict';
// Einstieg, Spieler-Titelbild und Leitner-Einladung (Issue #27): Präsentation im Spielerfenster getrennt von
// Freigaben, Positivliste, Import und Aktualisierung. Grundlage ist die echte Inhaltsquelle des Repositorys.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { startServer } = require('./helpers');
const VALIDATE = require('../public/validate.js');
const SLFORMAT = require('../public/slformat.js');
const REL = require('../public/relations.js');

const SOURCE = path.join(__dirname, '..', '..', 'kampagne', 'wien-1898.json');
const wien = () => JSON.parse(fs.readFileSync(SOURCE, 'utf8'));
const ITEM = 'obj-einladung-leitner', LETTER = 'hw-einladung-leitner', RABENAU = 'obj-einladung', RABENAU_HW = 'hw-b04';
// Was nie ins Spielerfenster darf: Vorlesetext, Ablauf, SL-Felder, Wahrheit, interne Titel und IDs
const SECRET = /Bäckerei|Spielimpuls|Spickzettel|Wohnstube|Schleierträger|Falkenried|Rabenau|Auftrag am Spielmorgen|obj-|hw-|tot|gestorben|verschwunden/i;

async function setup(t) {
  const srv = await startServer();
  t.after(() => srv.stop());
  const r = await srv.call('POST', 'adventures', { import: wien() });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const id = r.body.id;
  const get = async url => (await srv.call('GET', url)).body;
  const patch = body => srv.call('PATCH', `adventures/${id}/state`, body);
  return { srv, id, get, patch, adv: () => get(`adventures/${id}`), show: () => get(`spieler/anzeige/${id}`), items: () => get(`spieler/fundstuecke/${id}`) };
}

test('Inhalt: Einladung und Einstieg sind importierbar, Verweise intakt, keine Korrekturen', () => {
  const a = wien();
  const r = VALIDATE.validate(a);
  assert.ok(!r.critical);
  assert.deepEqual(r.issues.filter(i => i.level === 'korrektur'), []);
  const g = r.data.entries.find(e => e.id === ITEM), h = r.data.entries.find(e => e.id === LETTER);
  assert.equal(g.type, 'gegenstand');
  assert.equal(g.f.spielername, 'Einladung der Familie Leitner');
  assert.equal(g.f.spielertext, 'Eine persönlich überbrachte Einladung von Marianne und Leopold Leitner.');
  assert.equal(h.f.fundort, ITEM);
  assert.equal(h.f.abschnitt, 'Brief');
  assert.equal(h.f.einstieg, true);
  assert.match(h.f.spielertext, /^Liebe Freunde,\n\nbitte verzeiht/);
  assert.match(h.f.spielertext, /In herzlicher Verbundenheit\nMarianne und Leopold Leitner$/);
  assert.doesNotMatch(h.f.spielertext, /tot|gestorben|verschwunden|Rabenau/i, 'keine Fallauflösung im Brief');
  // Die Rabenau-Einladung bleibt ein eigener Gegenstand mit eigenem Abschnitt
  assert.equal(r.data.entries.find(e => e.id === RABENAU).f.spielername, 'Einladung an Emil Leitner');
  assert.equal(r.data.entries.find(e => e.id === RABENAU_HW).f.fundort, RABENAU);
  // Einstiegshinweis braucht keine Erkenntnis und meldet kein Strukturproblem
  assert.deepEqual(REL.prepCheck(REL.createIndex(r.data)).problems, []);
  assert.deepEqual(REL.introHints(r.data).map(x => x.id), [LETTER]);
  // Markdown-Weg verliert weder Einstiegstext noch Markierung
  const back = SLFORMAT.parse(SLFORMAT.toMarkdown(a));
  const d = back.data || back;
  for (const k of ['einstiegstext', 'einstiegsablauf', 'spielertitel', 'spieleruntertitel', 'spielerdatum']) assert.equal(d.overview[k], a.overview[k], k);
  assert.equal(d.entries.find(e => e.title === h.title).f.einstieg, true);
});

test('Spielerfenster: Titelbild zeigt nur öffentlichen Titel und Datum', async t => {
  const { patch, show, items } = await setup(t);
  assert.deepEqual(await show(), { modus: null, n: 0 }, 'ohne Aktion keine Präsentation');
  assert.equal((await patch({ anzeige: { modus: 'titel' } })).status, 200);
  const s = await show();
  assert.deepEqual(Object.keys(s).sort(), ['modus', 'n', 'titel']);
  assert.deepEqual(s.titel, { titel: 'Wien 1898', untertitel: 'Der Fall Leitner', datum: '17. Oktober 1898' });
  assert.doesNotMatch(JSON.stringify(s), SECRET);
  assert.doesNotMatch(JSON.stringify(s), /2026|18\.12/, 'kein reales Sitzungsdatum');
  // Titel zeigen gibt nichts frei
  assert.deepEqual(await items(), { fundstuecke: [] });
});

test('Umschalten von Titel, Karte und Fundstücken verändert keine Freigaben, Zeit, Karte oder Sitzung', async t => {
  const { srv, id, patch, adv, items } = await setup(t);
  await srv.call('PUT', `adventures/${id}/sessions/s1`, { session: { nr: 1, titel: 'Erster Abend' }, base: null });
  await srv.call('POST', `adventures/${id}/sessions/s1/ops`, { op: 'log', text: 'Bisherige Mitschrift' });
  await patch({ zeit: 'morgens', entries: { 'ort-leitner': { bekannt: true, besucht: true } } });
  const before = await adv();
  for (const modus of ['titel', 'karte', 'fundstuecke', 'titel']) assert.equal((await patch({ anzeige: { modus } })).status, 200, modus);
  const after = await adv();
  assert.deepEqual(after.state.entries, before.state.entries, 'Freigaben und Fortschritt unverändert');
  assert.equal(after.state.zeit, 'morgens');
  assert.deepEqual(after.sessions, before.sessions, 'keine neue Sitzung, Mitschrift erhalten');
  assert.deepEqual(after.entries.find(e => e.type === 'karte').f.marker, before.entries.find(e => e.type === 'karte').f.marker);
  assert.deepEqual(await items(), { fundstuecke: [] });
  assert.equal(after.state.anzeige.n, 4, 'jede Aktion zählt');
  assert.equal(after.state.anzeige.modus, 'titel');
  // Gespeichert, auch nach erneutem Laden
  assert.deepEqual(srv.readFile(id).state.anzeige, { modus: 'titel', n: 4 });
});

test('Einladung zeigen: genau Gegenstand und Brief, Rabenau bleibt verborgen und unverändert', async t => {
  const { patch, adv, show, items } = await setup(t);
  const before = await adv();
  const rabenauBefore = JSON.stringify([before.entries.find(e => e.id === RABENAU), before.entries.find(e => e.id === RABENAU_HW)]);
  // Gegenstand allein öffnen: ohne Freigabe zeigt das Fenster nur das (leere) Inventar
  await patch({ anzeige: { modus: 'fundstueck', fundstueck: ITEM } });
  assert.deepEqual(await show(), { modus: 'fundstuecke', n: 1 });
  assert.deepEqual(await items(), { fundstuecke: [] }, 'Präsentation gibt nichts frei');
  // Die Aktion „Einladung zeigen“: Freigabe und Präsentation in einem Schritt
  const r = await patch({ entries: { [LETTER]: { handout: true }, [ITEM]: { inventar: true } }, anzeige: { modus: 'fundstueck', fundstueck: ITEM } });
  assert.equal(r.status, 200);
  const list = (await items()).fundstuecke;
  assert.equal(list.length, 1);
  assert.equal(list[0].name, 'Einladung der Familie Leitner');
  assert.deepEqual(list[0].abschnitte.map(x => x.titel), ['Brief']);
  assert.match(list[0].abschnitte[0].text, /^Liebe Freunde,/);
  assert.doesNotMatch(JSON.stringify(list), SECRET);
  const s = await show();
  assert.deepEqual(s, { modus: 'fundstueck', n: 2, fundstueck: REL.publicKey(ITEM) });
  const after = await adv();
  assert.deepEqual(Object.keys(after.state.entries).filter(k => after.state.entries[k].inventar || after.state.entries[k].handout).sort(), [ITEM, LETTER].sort());
  assert.equal(after.state.entries[LETTER].zustand, undefined, 'Hinweiszustand bleibt getrennt');
  assert.equal(JSON.stringify([after.entries.find(e => e.id === RABENAU), after.entries.find(e => e.id === RABENAU_HW)]), rabenauBefore);
  assert.equal(after.state.entries[RABENAU], undefined);
  // Zurück zur Karte: Einladung bleibt im Inventar
  await patch({ anzeige: { modus: 'karte' } });
  assert.equal((await items()).fundstuecke.length, 1);
  // Zurückgenommen: das Fenster nennt das Fundstück nicht mehr
  await patch({ anzeige: { modus: 'fundstueck', fundstueck: ITEM } });
  await patch({ entries: { [ITEM]: { inventar: null } } });
  assert.equal((await show()).modus, 'fundstuecke');
  assert.equal((await show()).fundstueck, undefined);
});

test('Anzeige: ungültige Angaben werden abgelehnt, Import bereinigt sie', async t => {
  const { patch } = await setup(t);
  assert.equal((await patch({ anzeige: { modus: 'alles' } })).status, 422);
  assert.equal((await patch({ anzeige: { modus: 'fundstueck', fundstueck: LETTER } })).status, 422, 'nur Gegenstände');
  assert.equal((await patch({ anzeige: { modus: 'fundstueck', fundstueck: 'gibtsnicht' } })).status, 422);
  assert.equal((await patch({ anzeige: 'titel' })).status, 422);
  assert.equal((await patch({ anzeige: null })).status, 200);
  const a = wien();
  a.state = { entries: {}, anzeige: { modus: 'fundstueck', fundstueck: RABENAU_HW, n: 3 } };
  let r = VALIDATE.validate(a);
  assert.equal(r.data.state.anzeige, undefined);
  assert.ok(r.issues.some(i => i.level === 'korrektur' && /Anzeige/.test(i.msg)));
  a.state.anzeige = { modus: 'fundstueck', fundstueck: ITEM, n: 3, extra: 'GEHEIM' };
  r = VALIDATE.validate(a);
  assert.deepEqual(r.data.state.anzeige, { modus: 'fundstueck', n: 3, fundstueck: ITEM });
});

test('Aktualisierung des Inhalts lässt Präsentation, Freigaben und Sitzungen unverändert', async t => {
  const { srv, id, patch, adv } = await setup(t);
  await srv.call('PUT', `adventures/${id}/sessions/s1`, { session: { nr: 1 }, base: null });
  await patch({ entries: { [LETTER]: { handout: true }, [ITEM]: { inventar: true } }, anzeige: { modus: 'fundstueck', fundstueck: ITEM } });
  const before = await adv();
  const next = wien();
  next.overview.spieleruntertitel = 'Der Fall Leitner';
  const upserts = next.entries.filter(e => e.id === ITEM).map(e => ({ ...e, f: { ...e.f, notizen: 'geändert' } }));
  const r = await srv.call('POST', `adventures/${id}/update`, { upserts, deletes: [], overview: next.overview });
  assert.equal(r.status, 200, JSON.stringify(r.body));
  const after = await adv();
  assert.deepEqual(after.state, before.state);
  assert.deepEqual(after.sessions, before.sessions);
});
