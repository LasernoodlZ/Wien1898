'use strict';
// Vorbereitungscheck nach Gewicht: echte Lücken, offene Spielerinhalte und optionale Empfehlungen
// dürfen nicht in einen Topf fallen. Eine Erkenntnis mit ein oder zwei Hinweisen ist kein Fehler.
const test = require('node:test');
const assert = require('node:assert/strict');
const REL = require('../public/relations.js');
const FUNDSTUECKE = require('../public/fundstuecke.js');

const e = (id, type, f, extra) => ({ id, type, title: id, parent: null, order: 0, f: f || {}, ...(extra || {}) });

function adv() {
  return {
    id: 'a', title: 'Test', state: { entries: {} }, sessions: [], overview: {},
    entries: [
      e('raum', 'ort'), e('raum2', 'ort'), e('raum3', 'ort'),
      e('erk-gut', 'erkenntnis'), e('erk-eins', 'erkenntnis'), e('erk-leer', 'erkenntnis'), e('erk-ort', 'erkenntnis'),
      // drei Hinweise an drei Fundorten: nichts zu melden
      e('h1', 'hinweis', { fundort: 'raum', erkenntnis: 'erk-gut' }),
      e('h2', 'hinweis', { fundort: 'raum2', erkenntnis: 'erk-gut' }),
      e('h3', 'hinweis', { fundort: 'raum3', erkenntnis: 'erk-gut' }),
      // ein Hinweis: Empfehlung, kein Problem
      e('h4', 'hinweis', { fundort: 'raum', erkenntnis: 'erk-eins' }),
      // drei Hinweise, alle am selben Ort: Empfehlung
      e('h5', 'hinweis', { fundort: 'raum', erkenntnis: 'erk-ort' }),
      e('h6', 'hinweis', { fundort: 'raum', erkenntnis: 'erk-ort' }),
      e('h7', 'hinweis', { fundort: 'raum', erkenntnis: 'erk-ort' }),
      // echte Lücken
      e('h-ohne-ort', 'hinweis', { erkenntnis: 'erk-gut' }),
      e('h-ohne-erk', 'hinweis', { fundort: 'raum' }),
      e('h-falsch', 'hinweis', { fundort: 'raum', art: 'falsche Fährte' }),
      // Spielerinhalte
      e('brief', 'gegenstand', { fundort: 'raum', spielertext: 'Ein Brief vom [Datum].' }),
      e('h-seite', 'hinweis', { fundort: 'brief', erkenntnis: 'erk-gut', abschnitt: 'Seite 1', spielertext: 'Gezeichnet [Name]. Siehe [[Brief]].' }),
      e('karte', 'gegenstand', { spielername: 'Karte', spielertext: 'Fertig.' })
    ]
  };
}

test('Vorbereitungscheck: Probleme, offene Angaben und Empfehlungen getrennt', () => {
  const c = REL.prepCheck(REL.createIndex(adv()), FUNDSTUECKE.placeholders);
  const ids = list => list.map(x => x.kind + ':' + x.e.id).sort();
  assert.deepEqual(ids(c.problems), ['erk-ohne-hinweis:erk-leer', 'hw-ohne-erkenntnis:h-ohne-erk', 'hw-ohne-fundort:h-ohne-ort']);
  // Eine Erkenntnis mit nur einem Hinweis oder an nur einem Fundort ist eine Empfehlung, kein Problem
  assert.deepEqual(ids(c.tips), ['erk-fundorte:erk-ort', 'erk-wenige:erk-eins']);
  assert.equal(c.tips.find(x => x.e.id === 'erk-eins').n, 1);
  // Offene Platzhalter in Spielertexten ([[Verweise]] zählen nicht), Spielerinhalt ohne Spielernamen
  assert.deepEqual(ids(c.open), ['platzhalter:brief', 'platzhalter:h-seite', 'spielername-fehlt:brief']);
  assert.deepEqual(c.open.find(x => x.e.id === 'h-seite').list, ['[Name]']);
  // Falsche Fährten brauchen keine Erkenntnis
  assert.ok(!c.problems.some(x => x.e.id === 'h-falsch'));
});

test('Vorbereitungscheck ändert nichts am Abenteuer', () => {
  const a = adv();
  const before = JSON.stringify(a);
  REL.prepCheck(REL.createIndex(a), FUNDSTUECKE.placeholders);
  assert.equal(JSON.stringify(a), before);
});
