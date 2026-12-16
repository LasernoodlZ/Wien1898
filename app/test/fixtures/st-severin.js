'use strict';
// Kleines, zusammenhängendes Ermittlungsabenteuer für Tests und die Oberflächenprüfung.
// Feste IDs, damit Tests gezielt prüfen können. Liefert bei jedem Aufruf eine frische Kopie.
module.exports = function severin() {
  const E = (id, type, title, parent, f, order) => ({ id, type, title, parent: parent || null, order: order || 10, v: 1, f });
  return {
    title: 'Das Geläut von St. Severin',
    format: 2,
    overview: {
      regelwerk: 'How to be a Hero',
      zeitabschnitte: 'morgens, mittags, abends, nachts',
      aufhaenger: 'Seit drei Nächten läutet die Glocke von [[St. Severin]] um Mitternacht – obwohl niemand im Turm ist.',
      wahrheit: '[[Pfarrer Lindner]] lässt läuten, um Einbrecher vom [[Archivschrank]] fernzuhalten.'
    },
    entries: [
      E('kap1', 'kapitel', 'Die Kirche', null, { ziel: 'Herausfinden, wer läutet.' }),
      E('severin', 'ort', 'St. Severin', 'kap1', {
        aliase: 'Severinskirche',
        kurz: 'Spätgotische Stadtkirche mit schiefem Turm.',
        vorlesen: 'Kalte Luft, Weihrauch und das leise Knarren des Glockenseils.',
        tageszeiten: 'morgens: Frühmesse, ein paar alte Frauen.\nabends: Der Kirchenraum ist leer und dunkel.\nnachts: Abgeschlossen. Nur die Sakristeitür klemmt.',
        beschreibung: 'Wer den Brief verstehen will, muss zur [[Universität]].'
      }, 10),
      E('registratur', 'szene', 'Registratur', 'severin', { kennung: 'R1', kurz: 'Enge Kammer mit Akten.' }, 10),
      E('archiv', 'szene', 'Archivschrank', 'registratur', { kurz: 'Eisenbeschlagener Schrank.' }, 10),
      E('sakristei', 'szene', 'Sakristei', 'severin', { kurz: 'Gewänder, Kelche, ein Pult.' }, 20),
      E('uni', 'ort', 'Universität', 'kap1', { kurz: 'Historisches Seminar.' }, 20),
      E('pfarrhaus', 'ort', 'Pfarrhaus', 'kap1', { kurz: 'Gleich neben der Kirche.' }, 30),

      E('konrad', 'nsc', 'Konrad Auer', null, {
        rolle: 'Küster', merkmal: 'Hinkt, riecht nach Kerzenwachs', haltung: 'misstrauisch', status: 'aktiv',
        ort: 'severin',
        zeitplan: 'abends: [[Registratur]]',
        will: 'Dass niemand im Archiv herumschnüffelt.',
        weiss: 'Kennt die alte Schutzüberlieferung, erzählt sie aber nur, wenn man nach den Glocken fragt.',
        geheimnis: 'Hat selbst einmal Akten verschwinden lassen.',
        hebel: 'Seine Liebe zur Kirchenmusik'
      }),
      E('clara', 'nsc', 'Prof. Dr. Clara von Falkenried', null, {
        aliase: 'Clara, Prof. Dr. von Falkenried', rolle: 'Historikerin', haltung: 'freundlich', status: 'aktiv', ort: 'uni'
      }),
      E('lindner', 'nsc', 'Pfarrer Lindner', null, {
        rolle: 'Pfarrer', haltung: 'neutral', status: 'aktiv', ort: 'sakristei', zeitplan: 'nachts: [[Pfarrhaus]]',
        geheimnis: 'Er läutet selbst.'
      }),

      E('erk1', 'erkenntnis', 'Die Schutzüberlieferung ist echt', null, { aussage: 'Das Läuten soll etwas schützen.' }),
      E('erk2', 'erkenntnis', 'Der Pfarrer lügt', null, { aussage: 'Lindner weiß mehr, als er sagt.' }),

      E('h-konrad', 'hinweis', 'Alte Schutzüberlieferung', null, { art: 'echt', fundort: 'konrad', erkenntnis: 'erk1', bedingung: 'Nach den Glocken fragen', inhalt: 'Wenn die Glocke von selbst läutet, ist der Schatz in Gefahr.' }),
      E('h-brand', 'hinweis', 'Brandspuren am Taufbecken', null, { art: 'echt', fundort: 'severin', erkenntnis: 'erk1', bedingung: 'Genau hinsehen' }),
      E('h-brief', 'hinweis', 'Claras Brief', null, { art: 'echt', fundort: 'clara', erkenntnis: 'erk1' }),
      E('h-buch', 'hinweis', 'Kirchenbuch 1648', null, { art: 'echt', fundort: 'archiv', erkenntnis: 'erk2', bedingung: 'Schrank aufbrechen oder Schlüssel' }),
      E('h-notiz', 'hinweis', 'Notiz im Gebetbuch', null, { art: 'echt', fundort: 'gebetbuch', erkenntnis: 'erk2' }),

      E('gebetbuch', 'gegenstand', 'Gebetbuch des Pfarrers', null, { fundort: 'lindner' }),
      E('schluessel', 'gegenstand', 'Schlüsselbund', null, { fundort: 'registratur' })
    ],
    sessions: [],
    state: { entries: {}, zeit: '' }
  };
};
