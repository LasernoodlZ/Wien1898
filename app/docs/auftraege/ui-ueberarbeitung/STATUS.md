# UI-Überarbeitung – Stand 17.12.2026

Auftrag: [`AUFTRAG.md`](AUFTRAG.md). Umgesetzt in `public/app.js`, `public/app.css`, `public/index.html`, `public/relations.js` (`prepCheck`), Test `test/vorbereitung.test.js`.

## Was sich geändert hat

**Sitzung als Arbeitsfläche**
- Die Navigation lässt sich einklappen (Knopf „Navigation“ oben links). In der Sitzung ist sie standardmäßig zu; der Zustand wird je Ansicht gemerkt.
- Suche („Alles durchsuchen“, Strg K) und Spielerfenster (P) stehen immer oben.
- Der Kopf der Sitzung enthält: Sitzungswahl, „Erkenntnisse n/m“, „Mitschrift“ (N) und „Karte“.
- Die Tageszeiten-Leiste klebt oben und wird nicht mehr abgeschnitten. Beim Scrollen erscheint der aktuelle Schauplatz klein darüber.
- Der Schauplatz steht in voller Breite. Die Sprungleiste führt zu Vorlesen, Für die Spielleitung, Personen, Hinweise, Gegenstände, Bereiche, Erkenntnisse, Führt weiter und Weitere Texte.
- Der Vorlesetext ist deutlich abgesetzt. Der Hintergrund für die Spielleitung ist eingeklappt, mit einer Vorschauzeile.
- Die Seitenspalte (ab ca. 1080 px Breite) enthält Mitschrift, Ereignisse, Uhren, Rampenlicht und Zufall. Die lange Erkenntnisliste steht dort nicht mehr; sie öffnet sich über „Erkenntnisse“ als eigenes Feld, mit Filter und den Gruppen „Noch offen“ / „Verstanden“.

**Schnellansicht** (Seitenfeld rechts)
- Ein Klick auf einen Verweis innerhalb der Sitzung öffnet Personen, Hinweise, Gegenstände und Orte im Seitenfeld. Der Schauplatz wechselt dabei nicht; Orte zeigen „Nur nachgeschlagen“ und erst „Hierher wechseln“ ändert ihn.
- Verweise im Feld stapeln sich und führen über „Zurück“ zurück. Escape schließt das Feld; Fokus und Scrollposition kehren zurück.
- „Ganze Seite“ öffnet die volle Ansicht.

**Hinweiskarten**
- Titel und Inhalt stehen in voller Breite. Quelle und „Führt zu“ sind eine Metazeile, „Wie man ihn findet“ ist eine eigene Zeile.
- Lange Inhalte sind eingeklappt, mit einer Vorschau.
- Die Fußzeile ist in zwei getrennte Gruppen geteilt:
  - **Im Spiel**: offen / gefunden / erzählt, mit ✓ und aria-pressed, also nicht nur farblich unterscheidbar;
  - **Spielerfenster**: „Vorderseite zeigen“ usw. und eine Platzhalterwarnung.
- Die NSC-Karte in der Sitzung zeigt ihre Hinweise nur als Sprungmarken zur Hinweiskarte. „Weiß“ ist eingeklappt und als Freitext gekennzeichnet.

**Drei Zustände sichtbar getrennt**
- Fortschritt im Spiel (Akzentfarbe) und Sichtbarkeit im Spielerfenster (eigene blaue Farbe `--pub`, Augensymbol) sind getrennt; verstanden ist ein Kästchen.
- Gegenstände zeigen eine Zusammenfassung, z. B. „Nicht im Gruppeninventar · Vorderseite verborgen · Rückseite verborgen“.
- Die Beschriftungen lauten „Ins Gruppeninventar geben“, „Vorderseite zeigen“ und „Für Spieler sichtbar/verborgen“.
- Platzhalter wie `[Uhrzeit]` sind im Spielertext markiert, mit einer Warnung „offen: …“ direkt am Inhalt.

**Gegenstand und Spielervorschau**
- Auf der Gegenstandsseite steht der Kasten „Für die Spieler“ oben: Bild, Name, Beschreibung, Inventar und Abschnitte.
- Darunter folgt „Für die Spielleitung“.
- „Illustration ersetzen/Entfernen“ geben nichts frei.
- Abschnitte zeigen den Spielertext. Ist der Hinweisinhalt identisch, steht er nicht ein zweites Mal da; sonst ist er eingeklappt.
- Die Vorschau hat zwei Modi, „Jetzt sichtbar“ und „Alles Vorbereitete“. Der zweite ist gestrichelt markiert und trägt einen Stempel.

**Überblick**
- Drei Einstiege: Sitzung fortsetzen, Abenteuer vorbereiten, Spieleransicht prüfen.
- Lange Texte sind einklappbar; der Zustand wird gemerkt.
- Der Vorbereitungs-Check trennt:
  - „Zu beheben“ (Hinweis ohne Fundort oder Erkenntnis, Erkenntnis ohne Hinweis, mehrdeutige Namen, fehlende Verweise);
  - „Offene Angaben in Spielerinhalten“;
  - „Empfehlungen (optional)“, eingeklappt.
- Weniger als drei Hinweise gelten nur als Empfehlung (`REL.prepCheck`).

**Formulare**
- Grundangaben stehen zuerst. „Für die Spieler“ ist ein eigener, markierter Block; Zusatzfelder sind kompakt.
- Die Leiste Speichern/Abbrechen bleibt erreichbar. Das Speichern selbst ist unverändert.

**Karten**
- Die Modi heißen „Spielmodus: zeigen“ und „Bearbeiten: platzieren“.
- Ein Erklärtext nennt die Kopplung „bekannt“ ↔ Markierung.
- Markierungen zeigen per Titel bzw. aria-label, was ein Klick bewirkt.

**Behoben nebenbei**
- Nach dem Speichern eines Formulars (Strg S aus einem Textfeld) fragte die App beim nächsten Seitenwechsel fälschlich „Ungespeicherte Änderungen verwerfen?“.
- Ursache: Das entfernte, fokussierte Feld löste noch ein „change“-Ereignis aus.

## Entscheidungen

- **Keine Daten geändert, keine Texte umgeschrieben.** Doppelungen werden in der Darstellung vermieden: einklappen, Sprungmarken, „bereits oben gezeigt“. Es gibt keine Textanalyse.
- **Nachschlagen ≠ Schauplatz wechseln.** Den Schauplatz ändern nur „Ort wechseln“ (W) und „Hierher wechseln“.
- **Keine neuen Bestätigungsdialoge für Routineklicks.** Den Freigabedialog für Abschnitte gab es schon; er wurde nur klarer formuliert.
- Die Seitenspalte in der Sitzung erscheint erst ab genügend Breite. Darunter sind Mitschrift und Erkenntnisse über die Kopfknöpfe als Seitenfeld erreichbar.

## Geprüft

- `npm test`: 78/78.
- Bedienabläufe mit Playwright auf einer isolierten Kopie des Falls (eigener Datenordner, eigener Port), 25/25:
  - Person nachschlagen; Verweis im Feld und „Zurück“; Escape mit Fokus und Scrollposition; der Schauplatz bleibt.
  - Ort nachschlagen ohne Wechsel.
  - Fortschritt „gefunden“: Fundstücke und Spielerkarte bleiben unverändert.
  - N und Notiz; Erkenntnisfeld.
  - Beide Vorschaumodi, ohne Freigabe.
  - Gruppeninventar; Rückseite freigeben, Vorderseite bleibt verborgen.
  - Abbrechen speichert nicht; Strg S speichert.
  - Kartenschalter ändert die Spielerkarte.
  - Keine Seitenfehler.
- Bildschirmfotos bei 1280×720, 1440×900, 1024×768 und 390×844, im hellen Modus und mit Schrift 21 px: kein horizontaler Überlauf, keine Seitenfehler.

## Grenzen

- Nicht im echten Electron-Fenster und nicht auf dem iPad getestet; nur Chromium headless.
- Die Hinweisseite (ganze Seite) zeigt „Was die Spieler erfahren“ und „Text für die Spieler“ weiterhin beide, auch wenn sie gleich sind.
- Alte CSS-Regeln (z. B. `#menuBtn`) sind als harmlose Reste noch vorhanden.
