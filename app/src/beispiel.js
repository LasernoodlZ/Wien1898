'use strict';
// Kleines, frei erfundenes Beispielabenteuer zum Ausprobieren. Regelneutral.
module.exports = function beispiel(newId) {
  const id = {};
  const k = name => (id[name] = id[name] || newId());
  const E = (type, name, f, parent, order) => ({ id: k(name), type, title: name, parent: parent ? k(parent) : null, order: order || 10, f });

  const entries = [
    E('kapitel', 'Ankunft in Moorbach', {
      ziel: 'Die Gruppe kommt an, merkt, dass etwas nicht stimmt, und findet die erste Spur zur [[Alte Mühle|Alten Mühle]].',
      einstieg: 'Der Bus setzt die Gruppe am Dorfplatz ab. Es ist Sonntag, 12 Uhr – und die Kirchenglocke schweigt.',
      ablauf: '- Gespräch mit [[Wirtin Hedda Brandt]] im [[Gasthof Zum Krug]]\n- Besuch im [[Kirchturm]]\n- Wer nachfragt, hört von [[Pfarrer Albrecht]] und seinem Verschwinden',
      abschluss: 'Sobald die Gruppe von der Mühle weiß oder die Nacht hereinbricht → [[Die Mühle im Nebel]].'
    }, null, 10),
    E('kapitel', 'Die Mühle im Nebel', {
      ziel: 'Die Gruppe findet heraus, was der Pfarrer entdeckt hat, und muss sich entscheiden, wem sie glaubt.',
      einstieg: 'Nebel zieht vom Moor herauf. Aus Richtung der Mühle klingt ein dumpfes, regelmäßiges Klopfen.',
      abschluss: 'Mögliche Enden siehe Überblick.'
    }, null, 20),

    E('ort', 'Gasthof Zum Krug', {
      kurz: 'Einzige Kneipe im Dorf, Treffpunkt und Gerüchteküche.',
      stimmung: 'gedämpft, Radio leise, Geruch nach Bratkartoffeln',
      vorlesen: 'Niedrige Decke, dunkles Holz, ein Kachelofen. Drei Männer am Stammtisch verstummen, als ihr hereinkommt. Hinter dem Tresen poliert eine kräftige Frau ein Glas, das längst sauber ist.',
      beschreibung: 'Hier erfahren die Spieler das meiste über das Dorf. [[Wirtin Hedda Brandt]] redet, wenn man bei ihr isst. Die Stammtischbrüder gehören zu den [[Mühlenfreunde|Mühlenfreunden]] und lenken ab.'
    }, 'Ankunft in Moorbach', 10),
    E('ort', 'Kirche St. Veit', {
      kurz: 'Backsteinkirche mit schiefem Turm. Seit drei Tagen läutet sie nicht mehr.',
      stimmung: 'kalt, still, Taubengurren',
      vorlesen: 'Die Tür ist nicht abgeschlossen. Im Kirchenschiff riecht es nach kaltem Wachs. Auf dem Altar liegt ein aufgeschlagenes Gesangbuch, als hätte jemand mitten im Lied aufgehört.',
      beschreibung: 'Der Pfarrer war zuletzt hier. In der Sakristei liegt sein Kalender.'
    }, 'Ankunft in Moorbach', 20),
    E('szene', 'Sakristei', {
      kennung: 'K1',
      vorlesen: 'Ein enger Raum mit Schrank, Schreibtisch und einem Fenster zum Friedhof. Die Schreibtischschublade steht offen.',
      beschreibung: 'Im Kalender des Pfarrers steht dreimal „Mühle – H.?“ eingetragen.',
      proben: 'Durchsuchen: leicht. Wer genauer hinsieht, bemerkt frische Erde auf dem Boden.',
      ausgaenge: '- Hoch in den [[Kirchturm]]\n- Raus auf den Friedhof'
    }, 'Kirche St. Veit', 10),
    E('szene', 'Kirchturm', {
      kennung: 'K2',
      vorlesen: 'Die Holztreppe knarrt bei jedem Schritt. Oben hängt die große Glocke – ihr Klöppel ist mit einem Lederriemen festgebunden.',
      beschreibung: 'Jemand hat die Glocke absichtlich stillgelegt. Der Knoten ist ein Müllerknoten.',
      proben: 'Klettern auf den Glockenstuhl: mittel. Knoten erkennen: Handwerk oder Wissen.',
      ausgaenge: 'Vom Turm sieht man die [[Alte Mühle]] im Moor – mit Licht im oberen Fenster.'
    }, 'Kirche St. Veit', 20),
    E('ort', 'Alte Mühle', {
      kurz: 'Verfallene Wassermühle am Rand des Moors. Offiziell seit 30 Jahren leer.',
      stimmung: 'Nebel, Wassergeräusch, das Klopfen',
      vorlesen: 'Das Mühlrad steht still, aber von drinnen dringt ein regelmäßiges Klopfen. Die Tür hängt schief in den Angeln, frische Fußspuren führen hinein.',
      beschreibung: 'Die [[Mühlenfreunde]] treffen sich hier nachts. Im Keller wird [[Pfarrer Albrecht]] festgehalten.'
    }, 'Die Mühle im Nebel', 10),
    E('szene', 'Mahlstube', {
      kennung: 'M1',
      vorlesen: 'Mehlstaub tanzt im Licht einer Laterne. Ein Mann mit Schürze schlägt mit dem Hammer auf einen Mühlstein ein – immer wieder.',
      beschreibung: '[[Jakob Wendt]] arbeitet hier. Er hält die Gruppe für Leute vom Amt.',
      proben: 'Überreden oder einschüchtern; mit dem Brief des Pfarrers deutlich leichter.',
      ausgaenge: '- Kellerluke unter dem Mehlsack → [[Mühlenkeller]]'
    }, 'Alte Mühle', 10),
    E('szene', 'Mühlenkeller', {
      kennung: 'M2',
      vorlesen: 'Feuchte Steinwände, ein Strohlager, eine Petroleumlampe. Auf dem Stroh sitzt ein Mann im Priesterhemd und blinzelt euch an.',
      beschreibung: 'Der Pfarrer ist nicht verletzt. Er wurde eingesperrt, damit er bis zur Gemeinderatssitzung nichts verrät.'
    }, 'Alte Mühle', 20),

    E('nsc', 'Wirtin Hedda Brandt', {
      rolle: 'Wirtin des Gasthofs', merkmal: 'Lacht laut und zu oft', sprechweise: 'Platt, nennt alle „mien Jung“',
      haltung: 'freundlich', status: 'aktiv', ort: k('Gasthof Zum Krug'),
      will: 'Dass das Dorf zur Ruhe kommt – und dass ihr Bruder [[Jakob Wendt]] keinen Ärger bekommt.',
      weiss: 'Dass der Pfarrer vor einer Woche Streit mit Jakob hatte. Verrät es nur, wenn man ihr Hilfe für Jakob verspricht.',
      geheimnis: 'Sie hat den Mühlenfreunden die Kellerschlüssel gegeben.',
      hebel: 'Ihr Bruder'
    }),
    E('nsc', 'Pfarrer Albrecht', {
      rolle: 'Dorfpfarrer, verschwunden', merkmal: 'Dicke Brille, Tintenflecken an den Fingern', sprechweise: 'Leise, gewählt',
      haltung: 'verbündet', status: 'gefangen', ort: k('Mühlenkeller'),
      will: 'Dass die Wahrheit über den Grundstücksverkauf ans Licht kommt.',
      weiss: 'Dass die Mühlenfreunde das Moor an eine Firma verkaufen wollen und dafür Unterschriften gefälscht haben.'
    }),
    E('nsc', 'Jakob Wendt', {
      rolle: 'Müller, Anführer der Mühlenfreunde', merkmal: 'Mehl im Bart, riesige Hände', sprechweise: 'Knapp, misstrauisch',
      haltung: 'misstrauisch', status: 'aktiv', ort: k('Mahlstube'), fraktion: k('Mühlenfreunde'),
      will: 'Das Geld aus dem Verkauf, um die Schulden der Familie zu bezahlen.',
      weiss: 'Alles. Gibt nur nach, wenn man ihm einen Ausweg ohne Gefängnis zeigt.',
      geheimnis: 'Er hat den Pfarrer eingesperrt – aus Panik, nicht aus Bosheit.',
      hebel: 'Seine Schwester [[Wirtin Hedda Brandt]]'
    }),
    E('fraktion', 'Mühlenfreunde', {
      haltung: 'misstrauisch', anfuehrer: k('Jakob Wendt'),
      ziel: 'Den Verkauf des Moors durchbringen, bevor der Gemeinderat am Mittwoch tagt.',
      mittel: 'Schweigen, Einschüchterung, falsche Fährten – sie geben sich als Heimatverein aus.'
    }),

    E('erkenntnis', 'Der Pfarrer ist in der Mühle', {
      aussage: 'Pfarrer Albrecht wird in der [[Alte Mühle|Alten Mühle]] festgehalten.',
      wozu: 'Ohne diese Erkenntnis findet die Gruppe den Weg ins zweite Kapitel nicht.',
      notfall: 'Ein Kind aus dem Dorf hat „den Pfarrer mit Jakob am Moor“ gesehen und erzählt es ungefragt.'
    }),
    E('erkenntnis', 'Der Verkauf ist gefälscht', {
      aussage: 'Die Unterschriften für den Moorverkauf sind gefälscht.',
      wozu: 'Damit kann die Gruppe die Mühlenfreunde vor dem Gemeinderat stoppen.',
      notfall: 'Der Pfarrer erzählt es, sobald man ihn befreit.'
    }),
    E('hinweis', 'Kalendereintrag „Mühle – H.?“', {
      art: 'echt', fundort: k('Sakristei'), erkenntnis: k('Der Pfarrer ist in der Mühle'), bedingung: 'Schreibtisch durchsuchen',
      inhalt: 'Dreimal in der letzten Woche: „Mühle – H.?“. Das H steht für Hedda.'
    }),
    E('hinweis', 'Festgebundener Klöppel', {
      art: 'echt', fundort: k('Kirchturm'), erkenntnis: k('Der Pfarrer ist in der Mühle'), bedingung: 'Glocke untersuchen',
      inhalt: 'Ein Müllerknoten – das kann im Dorf nur Jakob.'
    }),
    E('hinweis', 'Heddas Ausrutscher', {
      art: 'echt', fundort: k('Wirtin Hedda Brandt'), erkenntnis: k('Der Pfarrer ist in der Mühle'), bedingung: 'Sie gerät ins Plaudern, wenn man bei ihr isst',
      inhalt: '„Der Jakob hat ihm doch nur Bescheid gesagt, dass er sich raushalten soll …“'
    }),
    E('hinweis', 'Durchschlag des Kaufvertrags', {
      art: 'echt', fundort: k('Mahlstube'), erkenntnis: k('Der Verkauf ist gefälscht'), bedingung: 'In der Mehlkiste versteckt',
      inhalt: 'Die Unterschrift von Bauer Lüders steht darunter – aber Lüders ist seit zwei Jahren tot.'
    }),
    E('hinweis', 'Gerücht vom Moorgeist', {
      art: 'falsche Fährte', fundort: k('Gasthof Zum Krug'), bedingung: 'Am Stammtisch',
      inhalt: 'Die Stammtischbrüder erzählen, der Moorgeist hole jeden, der die Glocke läutet.'
    }),

    E('uhr', 'Gemeinderatssitzung', {
      segmente: 6, start: 1,
      beschreibung: 'Am Mittwoch stimmt der Gemeinderat über den Verkauf ab.',
      schritte: '- 2: Die Mühlenfreunde merken, dass Fremde fragen\n- 4: Jakob bringt den Pfarrer an einen anderen Ort\n- 5: Hedda versucht, die Gruppe aus dem Dorf zu schicken',
      ende: 'Der Verkauf ist beschlossen. Nur mit dem gefälschten Vertrag lässt er sich noch anfechten.'
    }),

    E('sc', 'Mara Koslowski', { spieler: 'Spieler 1', konzept: 'Journalistin auf Recherche', haken: 'Ihr Onkel hat früher in Moorbach gewohnt.', ziele: 'Eine Geschichte, die sie bekannt macht.' }),
    E('sc', 'Tom Reuter', { spieler: 'Spieler 2', konzept: 'Handwerker mit losem Mundwerk', haken: 'Kennt Müllerknoten von seinem Großvater.', schwaechen: 'Höhenangst' }),

    E('tabelle', 'Dorfnamen', { zeilen: 'Gerda Ohlsen\nHinnerk Peters\nFiete Brandt\nAnke Lüders\nKlaas Meier\nElsbeth Harms\nBernd Wichmann\nInge Rademacher' }),
    E('tabelle', 'Was im Nebel passiert', { zeilen: 'Ein Hund bellt, dann bricht das Bellen ab.\nSchritte hinter euch – niemand da.\nEin Licht im Moor, das sich bewegt.\nDas Klopfen aus der Mühle verstummt.\nJemand ruft einen Namen, der zu keinem von euch gehört.\nKälte kriecht in die Schuhe, das Moor ist näher als gedacht.' }),

    E('notiz', 'Musik', { text: '- Dorf: ruhige Akustikgitarre\n- Mühle: tiefe Drones, Wassertropfen\n- Finale: Trommeln' })
  ];

  return {
    title: 'Beispiel: Das Schweigen von Moorbach',
    overview: {
      regelwerk: 'beliebig (z. B. How to be a Hero)',
      gruppe: '2–4 Spieler, ein Abend',
      ton: 'Dorfkrimi mit leichtem Grusel',
      aufhaenger: 'Die Gruppe kommt nach Moorbach (aus Recherche, Familie oder Zufall). Seit drei Tagen läutet die Kirchenglocke nicht mehr, und der Pfarrer ist verschwunden.',
      wahrheit: 'Der Müller [[Jakob Wendt]] und die [[Mühlenfreunde]] wollen das Moor heimlich an eine Firma verkaufen und haben dafür Unterschriften gefälscht. [[Pfarrer Albrecht]] kam dahinter. Jakob hat ihn in Panik im Keller der [[Alte Mühle|Mühle]] eingesperrt und die Glocke stillgelegt, damit niemand Alarm schlägt.',
      verlauf: '1. Ankommen, Stille bemerken, Gerüchte hören\n2. Spuren in der Kirche\n3. Nachts zur Mühle\n4. Konfrontation mit Jakob, Befreiung des Pfarrers\n5. Gemeinderatssitzung',
      enden: '- **Aufgeklärt:** Vertrag gefunden, Pfarrer befreit, der Verkauf platzt.\n- **Halb:** Pfarrer befreit, aber die [[Gemeinderatssitzung]] ist schon gelaufen.\n- **Gescheitert:** Die Gruppe glaubt an den Moorgeist und reist ab.'
    },
    entries,
    sessions: []
  };
};
