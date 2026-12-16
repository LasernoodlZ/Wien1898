# Übergabe an Claude Code: Zeitstrahl und zeitabhängige Ereignisse

Nico möchte die Übergabe lokal in sein App-Projekt einbinden und anschließend die Zeitstrahl-/Ereignisfunktion implementieren lassen. Dieser Auftrag ist von Nico autorisiert. Die bisherige Arbeitsumgebung konnte außerhalb ihres Arbeitsbereichs lesen, aber nicht in das App-Projekt schreiben; deshalb liegt diese Startdatei noch im Kampagnenprojekt.

## Zielprojekt

`C:\Users\walch\spielleiter`

Lies zuerst vorhandene `AGENTS.md` und `CLAUDE.md`, falls vorhanden, sowie `docs/DATENMODELL.md`. Bestehende Projektanweisungen erhalten. Keine Kampagnen-Spielstände überschreiben.

## Übergabe lokal einrichten

Quelle für alle folgenden Dateien:

`C:\Users\walch\Documents\Codex\2026-12-15\new-chat\Wien-Sphaeren\Import`

Lege im Zielprojekt diese Struktur an und kopiere die angegebenen Dateien unverändert:

| Zieldatei relativ zu spielleiter | Quelldatei |
| --- | --- |
| `docs/auftraege/zeitstrahl-und-ereignisse/START.md` | `Claude-START.md` |
| `docs/auftraege/zeitstrahl-und-ereignisse/AUFTRAG.md` | `Claude-Zeitstrahl-und-Ereignisse.md` |
| `docs/auftraege/zeitstrahl-und-ereignisse/LOGIKPRUEFUNG.md` | `Logikpruefung.md` |
| `docs/auftraege/zeitstrahl-und-ereignisse/LOGIKPRUEFUNG-technisch.json` | `Logikpruefung-technisch.json` |
| `docs/auftraege/zeitstrahl-und-ereignisse/material/Wien-1898-Fall-Leitner.json` | `Wien-1898-Fall-Leitner.json` |
| `docs/auftraege/zeitstrahl-und-ereignisse/material/Wien-1898-Fall-Leitner.md` | `Wien-1898-Fall-Leitner.md` |

Falls Zielkopien bereits abweichen, Unterschiede prüfen und eigenständige Änderungen erhalten, statt sie blind zu ersetzen. Die Quelldateien nicht verschieben oder löschen. Es handelt sich um eine Übergabekopie, keine laufende automatische Synchronisierung.

Ergänze in `CLAUDE.md` am Projektstamm einen kurzen Abschnitt „Lokale Aufträge“ mit diesem relativen Verweis:

`docs/auftraege/zeitstrahl-und-ereignisse/AUFTRAG.md`

Verweise außerdem auf `START.md` in diesem Auftragsordner, damit Kontext und Material auffindbar bleiben. Existiert `CLAUDE.md` noch nicht, lege sie mit diesem Einstieg an. Keine bestehenden Projektanweisungen ersetzen. Keine bestehende `AGENTS.md` pauschal umschreiben.

## Danach umsetzen

Lies `AUFTRAG.md` vollständig und implementiere den dort beschriebenen präsenten, manuell gesteuerten Zeitstrahl in „Sitzung leiten“ sowie zeitabhängige SL-Erinnerungen. Die dort aufgeführten Abnahmekriterien prüfen. Die heutige App hat möglicherweise seit der Übergabe weitere Änderungen erhalten: aktuellen Code und Schema vor Änderungen prüfen, vorhandene Funktionalität berücksichtigen.

Wichtige Trennung:

- Ein Ereignis wird fällig, sobald die SL die entsprechende Tageszeit einstellt.
- Die Erinnerung erscheint unabhängig vom aktuellen Schauplatz für die SL.
- Eine Erinnerung ist noch keine Mitteilung an die Figuren. Hinweise nicht automatisch als erzählt markieren.
- Ereignisstatus dauerhaft im Spielstand speichern; Wiederholen durch Neuladen, mehrere Geräte oder Zurückstellen der Tageszeit verhindern. Offene zurückgestellte Ereignisse bleiben erreichbar.
- Für Gretes Nachricht ist die Zuordnung zum Hinweis `hw-s09` und zur bisherigen Notiz `notiz-ereignis-mittag` bereits bekannt.

Import/Export für das nötige Ereignismodell erweitern. Eine abenteuerübergreifende Funktion bauen, kein fest einprogrammiertes Sonderverhalten für Grete. Das konkrete Ereignis als Inhalt abbilden.

## Umgang mit den Abenteuerdateien

Die JSON-/Markdown-Dateien sind aktualisierte Vorbereitungsdaten mit stabilen IDs. Sie gehören als Material hierher, nicht direkt über bestehende Dateien unter `data/abenteuer/` kopiert. Ein vorhandener Fall kann Benutzeränderungen, Karten, Sitzungen und Spielstand enthalten. Die reguläre Aktualisierungsfunktion nutzen und Unterschiede prüfen; keine fehlenden Einträge pauschal löschen. Für Softwaretests separate temporäre Datenverzeichnisse verwenden.

`LOGIKPRUEFUNG.md` dokumentiert weitere inhaltliche offene Punkte. Daraus keine unbestätigten Ersatzzeugen, neuen Weltregeln oder fertigen Quellentexte erfinden. Der aktuelle Implementierungsauftrag betrifft Zeitleiste, Ereignisse und die vorbereitete Mittagsmitteilung.

Die Aussage „noch nicht implementiert“ in der ursprünglichen Übergabe beschreibt den Zeitpunkt der Vorbereitung. Nach Umsetzung Status und Dokumentation aktualisieren, statt diese Aussage ungeprüft fortzuführen.
