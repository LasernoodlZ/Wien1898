# Datenmodell und Speichern

Stand: 16.12.2026, Datenformat 2.

## Ablage

| Ort | Inhalt |
|---|---|
| `data/abenteuer/<id>.json` | ein Abenteuer pro Datei |
| `data/einstellungen.json` | Port, WLAN an/aus, PIN, Anmelde-Tokens |
| `data/sicherungen/` | Tagessicherungen (je Abenteuer die letzten 14), Sicherungen vor Migration, Aktualisierung und Spielstand-Reset |
| `data/papierkorb/` | gelöschte Abenteuer |
| `data/medien/` | Kartenbilder (zufällige Dateinamen, unabhängig vom Abenteuer) |

## Aufbau eines Abenteuers (Format 2)

```
{
  id, title, created, updated,
  rev,        // steigt bei jeder gespeicherten Änderung
  format: 2,
  metaV,      // Version von Titel und Überblick
  overview: { regelwerk, gruppe, ton, zeitabschnitte, aufhaenger, wahrheit, verlauf, enden, notizen },
  entries: [ { id, type, title, parent, order, v, created, updated, f: { …Felder je Art… } } ],
  sessions: [ { id, v, nr, titel, datum, rueckblick, plan, szene, log: [ { id, t, text, auto? } ], spotlight: { scId: n } } ],
  state: {    // Spielstand, getrennt vom wiederverwendbaren Inhalt
    zeit: 'abends',
    karte: <id>,  // Karte, die das Spielerfenster zeigt (leer = die erste)
    entries: { <id>: { zustand: 'gefunden'|'erzählt', verstanden: true, stand: 3, bekannt: true, besucht: true,
                       sichtbar: { <markierungsId>: true },        // nur bei Karten
                       inventar: true,                              // nur bei Gegenständen: im Spielerfenster unter „Fundstücke“
                       handout: true,                               // nur bei Hinweisen: Abschnitt des Fundstücks freigegeben
                       ereignis: 'faellig'|'zurueckgestellt'|'mitgeteilt'|'entfaellt' } },  // nur bei Ereignissen
    anzeige: { modus: 'titel'|'karte'|'fundstuecke'|'fundstueck', fundstueck?: <gegenstandId>, n: 3 }  // Präsentation im Spielerfenster
  }
}
```

- **Inhalt** (`entries`, `overview`) ist das, was man vorbereitet, exportiert und weitergibt.
- **Spielstand** (`state`) und **Sitzungen** gehören zur laufenden Runde. Der Markdown-Export enthält beides nicht. Eine Aktualisierung des Inhalts lässt beides unverändert.
- Hinweis-Zustände: `vorbereitet` (Standard, nicht gespeichert), `gefunden`, `erzählt`. „Verstanden“ gilt für Erkenntnisse.
- Uhren: `f.start` ist der Startwert (Inhalt), `state.entries[id].stand` der aktuelle Stand (Spielstand).
- Weitere Namen stehen in `f.aliase` (durch Komma getrennt), bei jeder Art.
- Tageszeiten: `overview.zeitabschnitte` (leer = morgens, mittags, abends, nachts). NSC haben `f.zeitplan` mit Zeilen wie `abends: [[Registratur]]`. Schauplätze und Szenen haben `f.tageszeiten`.
- Szenen dürfen unter Schauplätzen, Kapiteln **und anderen Szenen** liegen (Raum im Raum).

## Migration von Format 1

Beim ersten Öffnen einer Datei mit Format 1 (oder ohne Angabe):

1. Die Originaldatei wird unverändert nach `data/sicherungen/<id>-vor-format-2.json` kopiert.
2. `hinweis.f.gefunden` → `state.entries[id].zustand = 'gefunden'`
3. `erkenntnis.f.verstanden` → `state.entries[id].verstanden = true`
4. `uhr.f.stand` → `state.entries[id].stand` und, falls noch kein Startwert existiert, `f.start`
5. Versionen `v`, `metaV` werden ergänzt, `format: 2` gesetzt.

Implementiert in `public/validate.js` (`migrate`), aufgerufen von `src/store.js` (`get`). Getestet in `test/speichern.test.js`.

## Speichern

- Jede Änderung wird **vor** der Antwort an die Oberfläche geschrieben (`store.commit`: temporäre Datei, dann Umbenennen).
- Schlägt das Schreiben fehl, wird der Stand im Speicher auf den Zustand davor zurückgesetzt. Der Server antwortet mit `500 { code: 'SAVE_FAILED' }`.
- Die Oberfläche zeigt unten rechts den Speicherstatus an: „Speichert …“, „Gespeichert HH:MM“ oder „Nicht gespeichert: …“.
- Ein Bearbeitungsformular schließt sich erst, wenn der Server das Speichern bestätigt hat. Bei einem Fehler bleibt es offen, mit allen Eingaben.
- Eingaben im Formular werden zusätzlich als Entwurf im Browser (`localStorage`) gehalten. Nach einem Absturz oder Neuladen bietet das Formular „Wiederherstellen“ an.
- Mitschrift: Schlägt das Speichern fehl, steht der Text wieder im Eingabefeld.

## Gleichzeitige Bearbeitung (Laptop und iPad)

Bearbeitungen schicken den Stand mit, von dem sie ausgingen (`base`). Der Server vergleicht für jedes Feld drei Werte: Ausgangsstand, eigener Wert und aktuell gespeicherter Wert.

| Fall | Ergebnis |
|---|---|
| Feld nicht selbst geändert | gespeicherter Wert bleibt |
| nur selbst geändert, oder beide gleich geändert | eigener Wert |
| beide unterschiedlich geändert | **409 Konflikt** mit beiden Fassungen; es wird nichts gespeichert |

Gilt für Einträge (`PUT …/entries/:id`), Überblick (`PUT …/meta`) und Sitzungsdaten (`PUT …/sessions/:id`).

Weitere Konfliktfälle:
- Eintrag inzwischen gelöscht → `409 deleted`. Das Formular bietet an, den Eintrag mit den eigenen Eingaben neu anzulegen.
- Neu anlegen mit einer vergebenen ID → `409 exists`.

Im Konfliktdialog gibt es drei Wege:
- „Meine Fassung speichern“
- „Andere Fassung übernehmen“ (nur für die strittigen Felder; die übrigen eigenen Änderungen bleiben)
- „Weiter bearbeiten“ (das Formular zeigt die eigene Fassung und zum Vergleich die andere)

Schnelle Aktionen am Spieltisch sind eigene, additive Operationen ohne Konfliktprüfung:
- Spielstand: `PATCH …/state`
- Mitschrift, Szene, Rampenlicht: `POST …/sessions/:id/ops`
- Reihenfolge: `PATCH …/entries/:id`

Zwei Geräte, die gleichzeitig mitschreiben, überschreiben sich deshalb nicht.

## Import und Prüfung

`public/validate.js` (`validate`) prüft jeden Import, im Browser für die Vorschau und auf dem Server noch einmal. Es gibt drei Stufen:

- **fehler**: Import unmöglich, z. B. kein Objekt oder keine Liste `entries`. Der Server antwortet mit 422.
- **korrektur**: Daten werden verändert, und der Import muss bestätigt werden. Ohne `acceptRepairs` antwortet der Server mit 422 und `needsAccept`. Fälle:
  - unbekannte Art → Notiz mit dem Inhalt im Text
  - ungültige, fehlende oder doppelte ID → neue ID
  - Verweis ins Leere oder auf die falsche Art → entfernt, Hinweis in den Notizen
  - unerlaubte Zugehörigkeit oder Kreis → Zuordnung entfernt
  - ungültiger Auswahlwert → in die Notizen
  - Zahl außerhalb des Bereichs → begrenzt
- **hinweis**: nur Information, z. B. doppelte Titel, mehrdeutige Namen, `[[Verweise]]` ins Leere oder zu wenige bzw. zu einseitige Hinweise für eine Erkenntnis.

Der Markdown-Leser (`public/slformat.js`) ordnet nur das Spielleiter-Format ein. Freier Text ohne `# Art: Titel`-Überschriften wird abgelehnt. Bei überwiegend unbekannten Abschnitten erscheint eine Korrektur-Meldung. Felder, die das Format nicht kennt, gibt der Export als eigene Abschnitte aus, statt sie wegzulassen.

## Aktualisieren eines bestehenden Abenteuers

`POST …/adventures/:id/update { upserts, deletes, title?, overview?, acceptRepairs? }`

- Die Oberfläche gleicht die importierte Datei mit dem Abenteuer ab (`VALIDATE.diffUpdate`). Zugeordnet wird über die `ID:`-Zeile. Fehlt sie, gilt Art und Titel; solche Zuordnungen sind in der Vorschau gekennzeichnet.
- Die Vorschau zeigt neue, geänderte (mit Feldnamen) und fehlende Einträge. Geänderte Einträge, die hier nach dem Exportzeitpunkt (`Exportiert:`) bearbeitet wurden, sind als Konflikt markiert und standardmäßig nicht angekreuzt.
- Gelöscht wird nur, was ausdrücklich angekreuzt ist.
- Der Server prüft den Gesamtstand, legt `sicherungen/<id>-vor-aktualisierung-<zeit>.json` an und übernimmt alles in einem Schritt.
- Sitzungen, Mitschriften und Spielstand bleiben unverändert. Nur der Spielstand gelöschter Einträge entfällt.

**Grenzen:**
- Ohne IDs werden Umbenennungen als „neu“ plus „fehlt“ erkannt.
- Geänderte Felder werden als Ganzes ersetzt; zusammengeführt wird beim Aktualisieren nicht feldintern.

## Umbenennen

Benutzen andere Texte den alten Titel als `[[Verweis]]`, bleibt der alte Titel automatisch als weiterer Name erhalten. Kein Verweis bricht. Danach bietet die App an, die Verweise in Einträgen und im Überblick auf den neuen Namen umzuschreiben. Mitschriften werden nicht verändert. Der alte Name wird erst entfernt, wenn ihn nichts mehr benutzt.

## Tests

`npm test` (Node-Testläufer, ohne weitere Abhängigkeiten). Jeder Test arbeitet mit einem eigenen, temporären Datenordner und dem Beispiel „St. Severin“ (`test/fixtures/st-severin.js`).

## Zeitleiste und Ereignisse

Die eingestellte Tageszeit (`state.zeit`) ist die einzige Zeitangabe. Es gibt keinen zweiten Zeitwert und keinen automatischen Fortschritt. „Sitzung leiten“ zeigt sie oben als Zeitleiste mit allen Abschnitten aus `overview.zeitabschnitte`; der aktuelle ist hervorgehoben. Die Leiste bleibt beim Blättern sichtbar. Pfeile schalten einen Abschnitt weiter oder zurück; „egal“ hebt die Tageszeit auf.

Ein Ereignis ist ein Eintrag der Art `ereignis` (Inhalt):

```
f.phase       'mittags'            // Fällig ab: eine der Tageszeiten
f.quelle      <id>                 // NSC, Schauplatz, Szene, Gegenstand oder Fraktion
f.hinweise    [<hinweisId>, …]     // Feldart „refs“: Liste von Verweisen
f.erinnerung, f.weitergabe, f.folgen, f.notizen   // Text
```

Zustand im Spielstand (`state.entries[id].ereignis`):

| Zustand | Bedeutung |
|---|---|
| *(keiner)* | offen; gilt als fällig, solange die eingestellte Tageszeit die Phase erreicht hat |
| `faellig` | erschienen, noch nicht bearbeitet. Wird als Erinnerung über der aktuellen Szene gezeigt, unabhängig vom Schauplatz |
| `zurueckgestellt` | „Später“: steht als schmale Zeile unter der Zeitleiste und in der Ereignisliste |
| `mitgeteilt` | die Spielleitung hat es den Figuren tatsächlich weitergegeben |
| `entfaellt` | bewusst nicht ausgespielt |

Regeln:
- Beim Wechsel der Tageszeit (`PATCH …/state` mit `zeit`) speichert der Server jedes Ereignis ohne Zustand, dessen Phase erreicht oder übersprungen ist, als `faellig`. Das gilt für die neue und für die bisherige Zeit. Zurückdrehen der Uhr löscht deshalb nichts, und ein Sprung von vormittags auf nachmittags verliert das Mittagsereignis nicht.
- Ein gespeicherter Zustand wird nie automatisch geändert. Erledigte Ereignisse lösen nach Neuladen, auf einem anderen Gerät oder bei erneutem Erreichen der Tageszeit nicht wieder aus. Mehrere Tage im Spiel kennt das Modell nicht: Ein Ereignis tritt einmal ein.
- Wird ein Zustand in derselben Anfrage ausdrücklich gesetzt (z. B. zurückgesetzt), hat das Vorrang vor der bisherigen Zeit.
- Eine Erinnerung ist keine Mitteilung. Die verknüpften Hinweise bleiben unverändert, bis die Spielleitung „Den Figuren mitgeteilt“ wählt. Dann werden Ereignis und Hinweise in einem Schritt gespeichert (`mitgeteilt` und `erzählt`), und die Mitschrift erhält einen Eintrag.
- Vormerken: In der Ereignisliste der Sitzung lässt sich ein noch nicht fälliges Ereignis mit „jetzt“ vorziehen. Auf der Seite des Ereignisses lässt sich jeder Zustand von Hand setzen oder zurücksetzen.
- Außerhalb von „Sitzung leiten“ weist unten ein Hinweis auf fällige Erinnerungen hin.
- Das Spielerfenster erhält nichts von Ereignissen.
- Markdown: `# Ereignis: Titel` mit `Fällig ab:`, `Quelle:` und `## Hinweise` (`- [[Titel]]` je Zeile). Vorher war „Ereignis“ ein weiterer Name für Szene; das ist entfallen.
- Wird ein Hinweis gelöscht, verschwindet er aus der Liste. Eine Tageszeit, die es im Abenteuer nicht gibt, meldet die Importprüfung; ein solches Ereignis wird nie von selbst fällig.

Getestet in `test/ereignisse.test.js`.

## Karten

Eine Karte ist ein Eintrag der Art `karte`:

```
f.bild    'a1b2c3d4e5f6.png'   // Datei in data/medien/
f.marker  [ { id, ort?, name?, icon, bild?, x?, y?, sicht } ]
f.symbole [ { id, name, datei } ]      // eigene Bildsymbole dieser Karte
f.symbolgroesse 4                      // Höhe der Bildsymbole in % der Kartenbreite (1–20, Vorgabe 4)
```

- `x`, `y`: Position relativ zum Bild (0–1), unabhängig von dessen Größe und von Fenstergröße oder Zoom. Fehlen **beide**, ist die Markierung „noch zu platzieren“: Sie steht nicht auf der Karte, sondern in der Bearbeitung in der Liste „Noch zu platzieren“, und das Spielerfenster bekommt sie nie, auch wenn der Ort bekannt ist. Nur eine der beiden Angaben ist ein Fehler.
- `ort`: Verweis auf einen Schauplatz oder eine Szene. Der Name auf der Karte ist dann der Titel des Ortes, außer `name` ist gesetzt.
- `icon`: eines der Symbole aus `SCHEMA.MARKER_ICONS` (Zeichnungen in `public/kartensymbole.js`).
- `bild`: optional ein eigenes Bildsymbol (Datei in `data/medien/`). Es ersetzt auf der Karte den runden Marker und erscheint als freigestellte Illustration ohne Rahmen; der Name steht darüber. Höhe: `symbolgroesse` Prozent der Kartenbreite (CSS-Containereinheit `cqw`), Breite folgt dem Seitenverhältnis. `icon` bleibt als Ersatz erhalten. Auswählbar sind die Bilder aus `f.symbole` der Karte.
- **Symbolbogen zerlegen** (`public/symbolbogen.js`, im Browser über ein Canvas): Ein Bild mit transparentem Hintergrund wird an den durchsichtigen Zwischenräumen geteilt.
  - Nahe Teile werden zusammengefasst. Der Abstand ist einstellbar, Vorgabe 0,25 % der längeren Seite; gezeichnete Bögen haben oft nur wenig Zwischenraum.
  - `cutPart` stellt jedes Motiv frei: Pixel benachbarter Motive im Ausschnitt werden durchsichtig, die Ausschnitte dürfen sich überlappen. „Rand prüfen“ erscheint, wenn ein Motiv bis an den Bildrand reicht.
  - Jedes Motiv wird als eigene PNG hochgeladen, das Original nicht verändert.
  - Ohne Transparenz wird nicht zerlegt. Einzelne Bildsymbole werden beim Hochladen auf ihren Inhalt zugeschnitten (`contentBox`). Getestet in `test/symbole.test.js`.
- Bearbeiten („Markierungen bearbeiten“): rechts neben der Karte stehen „Noch zu platzieren“, „Schauplatz hinzufügen“ (neue Markierung ohne Position, Sichtbarkeit „wenn bekannt“), die Einstellungen der ausgewählten Markierung und die Symbolgröße. Ein Klick auf die Karte setzt die ausgewählte Markierung dorthin, Ziehen verschiebt sie. Einträge aus „Noch zu platzieren“ lassen sich auch direkt auf die Karte ziehen. „Von der Karte nehmen“ entfernt nur die Position.
- Platzieren, Verschieben und Symbolwechsel ändern nur die Karte, nie den Spielstand: Sie geben nichts frei und markieren nichts als bekannt.
- `sicht` legt fest, wann die Spieler die Markierung sehen:
  - `bekannt`: sobald der Ort im Spielstand als bekannt markiert ist (nur mit `ort`)
  - `manuell`: wenn die Spielleitung sie freigibt (`state.entries[karteId].sichtbar`)
  - `immer`: immer
- Bild und Markierungen werden nicht im Formular bearbeitet, sondern in der Kartenansicht. Speichern läuft über dieselbe Konfliktprüfung wie alle Einträge (das Feld `marker` als Ganzes).
- Wird ein Schauplatz gelöscht, behalten seine Markierungen den Namen, verlieren den Verweis und werden `manuell`.
- In „Sitzung leiten“ steht am aktuellen Schauplatz neben „bekannt“ und „besucht“ ein Schalter „Spielerkarte“ für jede Markierung dieses Ortes oder eines übergeordneten Ortes. Bei `sicht: 'bekannt'` schaltet er genau den Zustand „bekannt“ des Ortes; es gibt keinen zweiten Entdeckungszustand. „besucht“ bleibt davon unabhängig.
- Markdown: `Bild: datei.png`, `Symbolgröße: 4` und `## Markierungen` mit Zeilen `- [[Ort]] @ 42.3 / 61.1 | kirche | bekannt | bild=datei.png | #id` (Prozent; `bild=` nur bei eigenem Symbol). Ohne `@ …` ist die Markierung noch nicht platziert (`- [[Ort]] | kirche | bekannt | #id`). `## Symbole` mit Zeilen `- Kirche = datei.png | #id`. Die Bilder selbst sind nicht Teil des Exports.

### Spielerfenster

`public/karte.html` mit `karte.js` ist eine eigene Seite. Sie lädt die Spielleiteroberfläche nicht. In der Electron-App öffnet sie sich als eigenes Fenster, das sich auf einen zweiten Bildschirm ziehen und mit F oder Doppelklick ins Vollbild schalten lässt.

Sie bekommt ihre Daten ausschließlich über `GET /api/spieler/karte/:abenteuer`. Der Server baut die Antwort über eine Positivliste (`REL.playerMap`):
- Titel, Bild und Symbolgröße der Karte
- je sichtbarer und platzierter Markierung: `id`, `name`, `icon`, `bild` (falls eigenes Symbol), `x`, `y`. Name und Symbol gibt es nur zusammen.

Beschreibungen, Notizen, verborgene Markierungen und alles andere aus dem Abenteuer werden nicht übertragen. Der Live-Kanal meldet nur, *dass* sich etwas geändert hat. Ein Test prüft, dass keine Texte aus dem Abenteuer in der Antwort stehen.

Das Fenster nutzt dieselbe Anmeldung wie die übrige App. Vorgesehener Aufbau: Das iPad ist ein erweiterter Bildschirm des MacBooks, und das Spielerfenster wird dorthin gezogen. Dafür ist kein eigener Gerätezugang nötig. Eine Spieler-Anmeldung für eigene Geräte der Spieler bleibt nur eine Idee in `docs/AUSBLICK.md`.

### Fundstücke (Spielerinventar)

Das Spielerfenster hat zwei Ansichten, **Karte** und **Fundstücke**. Die Reiter oben links lassen sich mit Maus und Touch bedienen. Fundstücke sind ein gemeinsames Gruppeninventar, ohne Mengen, Gewichte oder Charakterinventare.

Vorbereitung (Inhalt, wiederverwendbar, im Markdown-Export enthalten):

```
gegenstand.f.spielername  'Einladung an Emil Leitner'   // Pflicht für das Inventar; der Titel wird nie gezeigt
gegenstand.f.spielertext  'Eine persönliche Einladung …' // öffentliche Beschreibung
gegenstand.f.spielerbild  'a1b2c3d4e5f6.png'            // Illustration (Medienverwaltung), optional
hinweis.f.fundort         <gegenstandId>                // bestehende Quellenbeziehung = Abschnitt dieses Gegenstands
hinweis.f.abschnitt       'Vorderseite'                 // Überschrift für die Spieler (frei: Seite 2, Siegel …)
hinweis.f.spielertext     'Lieber Herr Leitner, …'      // öffentliche Fassung; inhalt/bedingung/notizen bleiben intern
```

Es gibt kein eigenes Modell für Seiten. Jeder Abschnitt ist ein vorhandener Hinweis, der den Gegenstand als Fundort hat. Seine Reihenfolge ist die Reihenfolge der Hinweise.

Spielstand: `state.entries[gegenstandId].inventar = true` und `state.entries[hinweisId].handout = true`. Der Server nimmt beide nur bei der passenden Art an (sonst 422), der Import entfernt falsche Werte.
- Sichtbar ist ein Gegenstand nur mit Freigabe **und** öffentlichem Namen.
- Sichtbar ist ein Abschnitt nur mit eigener Freigabe, öffentlichem Text **und** sichtbarem Gegenstand. Eine Freigabe des Gegenstands veröffentlicht also keinen Abschnitt. Ein freigegebener Abschnitt an einem verborgenen Gegenstand bleibt unsichtbar.
- `handout` ist unabhängig von `zustand` (gefunden/erzählt). Zurücknehmen ändert den Hinweiszustand nicht. Beim Freigeben kann die Spielleitung „erzählt“ ausdrücklich mit ankreuzen.
- Alte Abenteuer haben keine Freigaben und zeigen daher nichts.

`GET /api/spieler/fundstuecke/:abenteuer` liefert über eine Positivliste (`REL.playerItems`) nur `{ fundstuecke: [{ id, name, bild?, text, abschnitte: [{ id, titel, text }] }] }`.
- Die IDs sind nicht sprechende Schlüssel (`REL.publicKey`), damit interne IDs nichts verraten.
- Verborgene Abschnitte fehlen ganz: kein Titel, keine Anzahl, kein Platzhalter.
- Titel, Beschreibung, Regeln, Notizen, Bedingungen und Erkenntnisse werden nie übertragen.

Darstellung: `public/fundstuecke.js` und `fundstuecke.css`, gemeinsam für das Spielerfenster und die Spielervorschau der Spielleitung.
- Texte erscheinen als schlichter Text (Absätze, Zeilenumbrüche), ohne HTML oder Verweise.
- Fehlt das Bild, erscheint eine ruhige Ersatzdarstellung.
- Offene Angaben in `[eckigen Klammern]` markiert nur die Vorschau. Vor der Freigabe eines solchen Abschnitts fragt die App nach.

Live-Abgleich über den bestehenden Kanal:
- Bei unveränderten Daten wird nichts neu gezeichnet; die Leseposition bleibt.
- Ein zurückgenommener Gegenstand schließt seine offene Detailansicht, ein zurückgenommener Abschnitt verschwindet aus ihr.
- Neues zeigt das Fenster dezent an: Punkt am Reiter, „neu“ an der Kachel, kurzer Hinweis unten. Die Ansicht wechselt dabei nicht.
- Was gelesen wurde, merkt sich das Fenster im `localStorage`.

Bedienung im Fenster:
- Doppelklick schaltet nur auf der Karte ins Vollbild; der Knopf „Vollbild“ und F gehen immer.
- Leiste und Mauszeiger blenden sich nur auf der Karte aus, beim Lesen nie.

Bedienung für die Spielleitung:
- **Gegenstandsseite**, Kasten „Für die Spieler · Fundstück“: Illustration wählen, ersetzen oder entfernen; Name und Beschreibung (über „Bearbeiten“); Abschnitte mit Status und offenen Angaben; „Spielervorschau“ („Jetzt sichtbar“ oder „Alles Vorbereitete“); „Ins Inventar“.
- **Sitzung leiten**: In „Gegenstände“ des aktuellen Schauplatzes steht „Ins Inventar“ bzw. „✓ im Inventar“. An Hinweisen, deren Quelle ein Gegenstand ist, steht „Handout freigeben“ bzw. „✓ Handout sichtbar“.
- Ist der Gegenstand noch verborgen, bietet die Rückfrage an, ihn mit freizugeben. Ohne öffentlichen Namen wird nichts freigegeben.
- Speichern läuft über die bestehende Spielstand-Schnittstelle; Fehler werden gemeldet und zurückgenommen.

### Einstieg und Präsentation im Spielerfenster (Issue #27)

Inhalt (Überblick, im Markdown-Export enthalten):
- `overview.einstiegstext` „Vorlesetext zum Einstieg“ (Art `read`) und `overview.einstiegsablauf` „Ablauf des Einstiegs“ (`md`): nur für die Spielleitung. Sie erscheinen in der Ansicht **Einstieg** (`#/a/<id>/einstieg`), nicht in den Kästen des Überblicks.
- `overview.spielertitel`, `spieleruntertitel`, `spielerdatum`: die einzigen öffentlichen Angaben des Titelbilds. Ohne Spielertitel gilt der Titel des Abenteuers.
- `hinweis.f.einstieg = true` „Zum Einstieg zeigen“: Die Einstiegsansicht bietet dafür eine eigene Aktion an. Ein solcher Hinweis braucht keine Erkenntnis; der Vorbereitungscheck meldet ihn nicht.

Spielstand `state.anzeige`: die letzte ausdrückliche Präsentationsaktion der Spielleitung.
- Gesetzt über `PATCH …/state { anzeige: { modus, fundstueck? } }`, gelöscht mit `anzeige: null`.
- Der Server zählt `n` bei jeder Aktion hoch. Das Spielerfenster wechselt nur, wenn sich `n` ändert. Danach können die Spieler selbst zwischen Karte und Fundstücken wechseln. Nach dem Neuladen bleibt die zuletzt gewählte Ansicht.
- Die Anzeige gibt nie etwas frei. Ein Fundstück öffnet sich nur, wenn es sichtbar ist, sonst zeigt das Fenster das Inventar.
- „Einladung zeigen“ schickt die Freigaben (`inventar`, `handout`) und die Anzeige in **einer** Anfrage. Andere Freigaben bleiben unverändert.
- Öffnen der Einstiegsansicht und „Zur Sitzung“ ändern weder Spielstand noch Sitzungen.
- „Zur Sitzung“ setzt die aktive Sitzung fort und legt nur dann eine an, wenn es noch keine gibt.
- Import: unbekannte Modi und Verweise auf Nicht-Gegenstände werden als Korrektur entfernt. Aktualisieren und „Spielstand zurücksetzen“ verhalten sich wie beim übrigen Spielstand.

`GET /api/spieler/anzeige/:abenteuer` liefert über eine Positivliste (`REL.playerShow`) nur:
- `{ modus, n }`
- bei `titel` zusätzlich `titel: { titel, untertitel, datum }`
- bei `fundstueck` zusätzlich den öffentlichen Schlüssel des Fundstücks

Vorlesetext, Ablauf, Aufhänger und andere Überblicksfelder werden nie übertragen.

Darstellung:
- Das Titelbild steht in `karte.html`: Elfenbein, Anthrazit, Bordeaux und Kupfer, Cormorant Garamond und Vollkorn, nur lokale Schriften.
- Handout-Abschnitte sind schlichte Papierkarten (`fundstuecke.css`).

Getestet in `test/einstieg.test.js`.

### Bilder

- `POST /api/medien`: rohe Bilddaten. Erkannt wird das Format am Dateianfang, nicht an der Angabe des Browsers. Erlaubt sind PNG, JPG, WebP und GIF bis 40 MB. SVG ist ausgeschlossen, weil es Skripte enthalten kann.
- `GET /api/medien/<datei>` liefert das Bild. Nur Dateinamen der Form `<id>.<endung>` sind erlaubt, keine Pfade.

## Ansicht von Schauplätzen und Szenen

Reihenfolge, gleich auf der Seite und in der Sitzungsansicht:
1. Kopf
2. Bekannt/Besucht und Tageszeit
3. Kurzangaben
4. Text je Tageszeit
5. **Personen**
6. **Hinweise**
7. **Gegenstände**
8. Bereiche
9. Erkenntnisse
10. Weiterführende Orte
11. Einklappbare Texte (Vorlesetext, Beschreibung, Proben usw.)

In der **Sitzungsansicht** stehen Vorlesetext und Beschreibung („Für die Spielleitung“ bzw. „Was hier ist“) des aktuellen Schauplatzes ausgeklappt ganz oben, direkt unter dem Titel. Danach folgt dieselbe Reihenfolge ab Punkt 2. Die übrigen langen Texte bleiben einklappbar am Ende.

Die eingeklappte Zeile zeigt den Textanfang. Ob ein Text offen ist, merkt sich die App je Feldart, z. B. für alle Vorlesetexte.
