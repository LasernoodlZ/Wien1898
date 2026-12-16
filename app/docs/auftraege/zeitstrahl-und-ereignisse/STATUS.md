# Stand der Umsetzung: Zeitleiste und Ereignisse

Stand: 16.12.2026. `AUFTRAG.md` und `START.md` sind unveränderte Kopien der Übergabe. Ihre Aussage „Noch nicht implementiert“ beschreibt den Zeitpunkt der Vorbereitung. Der aktuelle Stand steht hier.

## Umgesetzt

- **Zeitleiste** oben in „Sitzung leiten“: alle Tageszeiten des Abenteuers, der aktuelle Abschnitt hervorgehoben, Pfeile für weiter und zurück, „egal“. Sie bleibt beim Blättern sichtbar. Einzige Datenquelle ist die bestehende Tageszeit (`state.zeit`). Punkte an den Abschnitten zeigen dort liegende Ereignisse und deren Zustand.
- **Eintragsart „Ereignis“** (`ereignis`), abenteuerübergreifend: Fällig ab (Tageszeit), Quelle, verknüpfte Hinweise, Erinnerung, Weitergabe, Danach, Notizen. Es gibt kein Sonderverhalten für Grete im Programm.
- **Zustand im Spielstand**: fällig, zurückgestellt, mitgeteilt, entfällt. Der Server speichert beim Zeitwechsel dauerhaft. Einzelheiten stehen in `docs/DATENMODELL.md`, Abschnitt „Zeitleiste und Ereignisse“.
- **Erinnerung** über der aktuellen Szene mit „Den Figuren mitgeteilt“, „Später“ und „Entfällt“. Zurückgestellte stehen als Zeile darunter; die Seitenspalte zeigt die Liste aller Ereignisse, mit „jetzt“ zum Vormerken. Außerhalb der Sitzung weist ein Hinweis auf fällige Erinnerungen hin.
- **Import und Export**: JSON, Markdown (`# Ereignis:`), Prüfung und Aktualisierung mit stabilen IDs. Das Format ist in `public/abenteuer-format.md` beschrieben.
- **Gretes Nachricht als Inhalt**: `material/Wien-1898-Fall-Leitner-mit-Ereignis.json` (und `.md`). Diese Dateien enthalten das Ereignis `ereignis-grete-mittag` (mittags, Quelle `nsc-grete`, Hinweis `hw-s09`, Redaktionsgrundlage `notiz-ereignis-mittag`). In `notiz-ereignis-mittag` und in den Notizen von `hw-s09` ist der App-Stand nachgeführt. Die ursprünglichen Materialdateien sind unverändert.

## Abnahme

| Kriterium | Ergebnis | Geprüft durch |
|---|---|---|
| 1. Morgens und vormittags keine vorzeitige Erinnerung | erfüllt | `test/ereignisse.test.js`, Browserprüfung mit dem Wien-Fall |
| 2. Beim Wechsel auf mittags erscheint sie auch außerhalb der Kirche | erfüllt (aktuelle Szene: Elternhaus) | Test und Browser |
| 3. Sprung über mittags verliert das Ereignis nicht | erfüllt (vormittags → nachmittags) | Test und Browser |
| 4. Nach Weitergabe erledigt, auch nach Neuladen und Zeitwechsel | erfüllt | Test und Browser |
| 5. Zurückgestellte sichtbar, Hinweiszustand bis zur Weitergabe unverändert | erfüllt | Test und Browser |
| 6. Gespeichert, zwischen Geräten abgeglichen; Laptop und iPad bedienbar | erfüllt in der Browserprüfung (1440 × 900 und 1024 × 768 mit Touch); ein echtes iPad ist nicht getestet | Browser mit zwei Geräteprofilen |

Nebenbei behoben: In „Sitzung leiten“ lief die Seite bei Fensterbreiten zwischen 980 und 1180 px (iPad quer) rechts aus dem Bild.

## Für den vorhandenen Fall in der App

**Nachtrag 16.12.2026:** Das Ereignis und die beiden Textkorrekturen sind inzwischen gezielt in den Fall übernommen worden, siehe `docs/auftraege/wien-fall-2026-12-16.md`. Der folgende Abschnitt beschreibt den Stand davor.

Der Fall „Wien 1898 · Der Fall Leitner“ in `data/abenteuer/` wurde zunächst **nicht** verändert. Ein Abgleich (nur gelesen) mit `Wien-1898-Fall-Leitner-mit-Ereignis.json` ergab:
- neu: das Ereignis `ereignis-grete-mittag`
- geändert: `hw-s09` (Notizen) und `notiz-ereignis-mittag` (Text), jeweils nur der nachgeführte App-Stand
- unverändert: 155 Einträge; nichts fehlt

Übernehmen: In der App das Abenteuer öffnen und „Aktualisieren“ mit dieser Datei wählen. Die Vorschau prüfen und bestätigen. Spielstand, Sitzungen und Karten bleiben dabei erhalten.

## Offen, nicht Teil dieses Auftrags

Die inhaltlichen Punkte aus `LOGIKPRUEFUNG.md` bleiben offen: späte Zielortspur, zweiter Zugang zum Heimkehrwissen, Warnungen, konkreter Versuch und Platzhalter wie [Ortschaft]. Es wurden keine Ersatzzeugen, Weltregeln oder Quellentexte ergänzt.
