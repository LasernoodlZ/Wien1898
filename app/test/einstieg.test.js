'use strict';
// Einstieg (Issue #27): Titelbild und Präsentationswunsch im Spielerfenster, „Einladung zeigen“.
// Läuft mit der echten Inhaltsquelle kampagne/wien-1898.json, damit auch deren neue Einträge importiert werden.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { startServer } = require('./helpers');
const REL = require('../public/relations.js');
const SLFORMAT = require('../public/slformat.js');

const SRC = path.join(__dirname, '..', '..', 'kampagne', 'wien-1898.json');
const campaign = () => JSON.parse(fs.readFileSync(SRC, 'utf8'));
const LETTER_START = 'Liebe Freunde,';
// Was nie im Titelbild oder im Präsentationswunsch auftauchen darf: Vorlesetext, Ablauf, Notizen, Spoiler
const NOT_IN_TITLE = /Feuchtigkeit|Montagmorgen|Vorlesen|Anfangsszenen|Liebe Freunde|Emil|Johanna|Hanna|tot|Wesen|Falkenried|Rabenau|einstieg|obj-|hw-/i;

async function setup(t) {
  const srv = await startServer();
  t.after(() => srv.stop());
  const imp = await srv.call('POST', 'adventures', { import: campaign() });
  assert.equal(imp.status, 200, 'Inhaltsquelle ist importierbar');
  const id = imp.body.id;
  // Laufende Sitzung mit Mitschrift, Szene, Tageszeit und gezeigter Karte
  await srv.call('PUT', `adventures/${id}/sessions/s1`, { session: { nr: 1, titel: 'Der Fall Leitner' } });
  await srv.call('POST', `adventures/${id}/sessions/s1/ops`, { op: 'log', text: 'Gruppe ist unterwegs.' });
  await srv.call('POST', `adventures/${id}/sessions/s1/ops`, { op: 'scene', value: 'ort-leitner' });
  const karte = srv.readFile(id).entries.find(e => e.type === 'karte');
  await srv.call('PATCH', `adventures/${id}/state`, { zeit: 'morgens', ...(karte ? { karte: karte.id } : {}) });
  return { srv, id };
}
const snap = (srv, id) => { const a = srv.readFile(id); return { entries: a.state.entries, zeit: a.state.zeit, karte: a.state.karte, sessions: a.sessions }; };

test('Einstieg: Inhaltsquelle enthält Vorlesetext, Titel und Leitner-Einladung genau einmal', () => {
  const a = campaign();
  const o = a.overview;
  assert.match(o.einstiegtext, /^Wien, Montagmorgen, der 17\. Oktober 1898\./);
  assert.match(o.einstiegtext, /Noch bevor ihr ihn öffnet, erkennt ihr, von wem er kommt\.$/);
  assert.equal(o.spielertitel, 'Wien 1898');
  assert.equal(o.spieleruntertitel, 'Der Fall Leitner');
  assert.equal(o.spielerdatum, '17. Oktober 1898');
  const g = REL.introItem(a);
  assert.equal(g && g.id, 'obj-einladung-leitner');
  assert.equal(g.f.spielername, 'Einladung der Familie Leitner');
  assert.equal(g.f.spielertext, 'Eine persönlich überbrachte Einladung von Marianne und Leopold Leitner.');
  const secs = REL.itemSections(a, g.id);
  assert.deepEqual(secs.map(h => h.id), ['hw-einladung-leitner']);
  assert.equal(secs[0].f.abschnitt, 'Brief');
  assert.equal(secs[0].f.darstellung, 'Papier');
  assert.ok(secs[0].f.spielertext.startsWith(LETTER_START));
  assert.ok(secs[0].f.spielertext.endsWith('In herzlicher Verbundenheit\nMarianne und Leopold Leitner'));
  assert.doesNotMatch(secs[0].f.spielertext + g.f.spielertext, /tot|verschw|Rabenau|Emil|Johanna/i, 'keine Fallauflösung in der Einladung');
  // Rabenau-Einladung bleibt ein eigener Gegenstand mit eigenem Bild
  const rab = a.entries.find(e => e.id === 'obj-einladung');
  assert.equal(rab.f.spielername, 'Einladung an Emil Leitner');
  assert.ok(rab.f.spielerbild);
  assert.equal(g.f.spielerbild, undefined);
  // Markdown-Fassung trägt alles verlustfrei zurück
  const back = SLFORMAT.parse(SLFORMAT.toMarkdown(a));
  for (const k of ['einstiegtext', 'einstiegablauf', 'einstiegfundstueck', 'spielertitel', 'spieleruntertitel', 'spielerdatum']) assert.equal(back.data.overview[k], o[k], k);
  assert.equal(back.data.entries.find(e => e.title === secs[0].title).f.darstellung, 'Papier');
});

test('Einstieg: Titelbild zeigt nur öffentlichen Titel und Spieltag; Umschalten gibt nichts frei', async t => {
  const { srv, id } = await setup(t);
  const before = snap(srv, id);

  let p = (await srv.call('GET', `spieler/anzeige/${id}`)).body;
  assert.deepEqual(p, { titel: { spielertitel: 'Wien 1898', spieleruntertitel: 'Der Fall Leitner', spielerdatum: '17. Oktober 1898' }, anzeige: null });
  assert.deepEqual((await srv.call('GET', `spieler/fundstuecke/${id}`)).body, { fundstuecke: [] });

  for (const modus of ['titel', 'karte', 'fund', 'titel']) {
    const r = await srv.call('PATCH', `adventures/${id}/state`, { anzeige: { modus } });
    assert.equal(r.status, 200);
  }
  p = (await srv.call('GET', `spieler/anzeige/${id}`)).body;
  assert.deepEqual(Object.keys(p).sort(), ['anzeige', 'titel']);
  assert.deepEqual(p.anzeige, { modus: 'titel', n: 4 });
  assert.doesNotMatch(JSON.stringify(p), NOT_IN_TITLE);

  // Präsentationswechsel ändert weder Freigaben noch Zeit, Karte, Sitzung oder Mitschrift
  const after = snap(srv, id);
  assert.deepEqual(after, before);
  assert.deepEqual((await srv.call('GET', `spieler/fundstuecke/${id}`)).body, { fundstuecke: [] });

  // Ungültige Wünsche werden abgewiesen
  assert.equal((await srv.call('PATCH', `adventures/${id}/state`, { anzeige: { modus: 'alles' } })).status, 422);
  assert.equal((await srv.call('PATCH', `adventures/${id}/state`, { anzeige: { modus: 'fund', fund: 'hw-einladung-leitner' } })).status, 422);
  assert.deepEqual(snap(srv, id), before);
});

test('Einstieg: „Einladung zeigen“ gibt genau die Leitner-Einladung samt Brief frei', async t => {
  const { srv, id } = await setup(t);
  const before = snap(srv, id);
  const rabenau = Object.fromEntries(['obj-einladung', 'hw-b04', 'hw-b05'].map(k => [k, before.entries[k]]));

  const r = await srv.call('POST', `adventures/${id}/state/einladung`, {});
  assert.equal(r.status, 200);
  assert.deepEqual(r.body.released, ['obj-einladung-leitner', 'hw-einladung-leitner']);

  const after = snap(srv, id);
  const changed = Object.keys({ ...before.entries, ...after.entries }).filter(k => JSON.stringify(before.entries[k]) !== JSON.stringify(after.entries[k]));
  assert.deepEqual(changed.sort(), ['hw-einladung-leitner', 'obj-einladung-leitner']);
  assert.deepEqual(after.entries['obj-einladung-leitner'], { inventar: true });
  assert.deepEqual(after.entries['hw-einladung-leitner'], { handout: true }, 'kein Hinweiszustand, keine Erkenntnis');
  for (const k of Object.keys(rabenau)) assert.deepEqual(after.entries[k], rabenau[k], 'Rabenau-Einladung unverändert: ' + k);
  assert.equal(after.zeit, before.zeit);
  assert.equal(after.karte, before.karte);
  assert.deepEqual(after.sessions, before.sessions, 'keine neue Sitzung, Mitschrift und Szene erhalten');

  const fs1 = (await srv.call('GET', `spieler/fundstuecke/${id}`)).body.fundstuecke;
  assert.equal(fs1.length, 1);
  assert.equal(fs1[0].name, 'Einladung der Familie Leitner');
  assert.equal(fs1[0].text, 'Eine persönlich überbrachte Einladung von Marianne und Leopold Leitner.');
  assert.deepEqual(fs1[0].abschnitte.map(a => [a.titel, a.papier]), [['Brief', true]]);
  assert.ok(fs1[0].abschnitte[0].text.startsWith(LETTER_START));
  assert.doesNotMatch(JSON.stringify(fs1), /Rabenau|Emil|Clara|obj-|hw-|er-start|Wird am Morgen/);

  const p = (await srv.call('GET', `spieler/anzeige/${id}`)).body;
  assert.deepEqual(p.anzeige, { modus: 'fund', n: 1, fund: fs1[0].id });

  // Zurück zum Titel und zur Karte: Einladung bleibt freigegeben
  await srv.call('PATCH', `adventures/${id}/state`, { anzeige: { modus: 'titel' } });
  await srv.call('PATCH', `adventures/${id}/state`, { anzeige: { modus: 'karte' } });
  assert.equal((await srv.call('GET', `spieler/fundstuecke/${id}`)).body.fundstuecke.length, 1);
  // Wiederholen ist harmlos: nichts doppelt, nur die Ansicht wird erneut gewünscht
  await srv.call('POST', `adventures/${id}/state/einladung`, {});
  assert.deepEqual(snap(srv, id).entries, after.entries);
  assert.equal((await srv.call('GET', `spieler/anzeige/${id}`)).body.anzeige.n, 4);
  assert.equal(srv.readFile(id).sessions.length, 1);
});

test('Einstieg: ohne eingetragenes Fundstück wird nichts freigegeben; Fundstück-Wunsch nennt nur Freigegebenes', async t => {
  const srv = await startServer();
  t.after(() => srv.stop());
  const a = campaign();
  delete a.overview.einstiegfundstueck;
  const id = (await srv.call('POST', 'adventures', { import: a })).body.id;
  const before = srv.readFile(id).state;
  assert.equal((await srv.call('POST', `adventures/${id}/state/einladung`, {})).status, 422);
  assert.deepEqual(srv.readFile(id).state, before);
  // Fundstück gewünscht, aber nicht freigegeben: das Spielerfenster erfährt nicht, welches
  await srv.call('PATCH', `adventures/${id}/state`, { anzeige: { modus: 'fund', fund: 'obj-einladung' } });
  const p = (await srv.call('GET', `spieler/anzeige/${id}`)).body;
  assert.deepEqual(p.anzeige, { modus: 'fund', n: 1 });
  assert.deepEqual((await srv.call('GET', `spieler/fundstuecke/${id}`)).body, { fundstuecke: [] });
});
