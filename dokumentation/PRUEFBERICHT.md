# Prüfbericht · 17.12.2026

## Quellen und Grenzen

- Lokale Abenteuerdatei: 98fe981f00e5, rev 98, Aktualisierung 16.12.2026 23:26:30.753 UTC (17.12. 00:26 Uhr Berlin).
- App-Commit und SHA-256 des Originalinhalts: quellenstand.json.
- Original-App und Live-Spielstand wurden nicht verändert.
- Repositorium enthält Inhalte, alle referenzierten Medien und den verfolgten App-Quellstand. Keine Zugangsdaten, echten Sitzungsprotokolle oder Sicherungsordner.

## Durchgeführte Inhaltsprüfung

- 159 Einträge mit stabilen IDs übernommen.
- 8 referenzierte Bilddateien vorhanden.
- App-Importprüfung: keine kritischen Fehler, keine notwendigen Datenkorrekturen; 32 allgemeine Hinweise zur Quellenanzahl sind Empfehlungen.
- Vorbereitungscheck: keine strukturellen Probleme; 32 optionale Hinweise. Die inhaltlichen Engpässe F06/F07/F08 bestehen unabhängig davon.
- Vollständiger Markdown-Export und Rückimport: 159 Einträge.
- 31 Aufgaben mit eindeutigen IDs, gültigen Statuswerten und ohne zyklische Abhängigkeiten.
- 18 Textfelder enthalten noch Platzhalter; Aufstellung unter planung/PLATZHALTER.md. Mehrfach vorkommende Platzhalter sind keine 18 unterschiedlichen Entscheidungen.
- Relative Links der neuen Arbeitsdokumente und Medienverweise werden durch scripts/check.cjs geprüft. Historische App-Dokumentation wird nicht pauschal als aktuell umgeschrieben.

## Offene Quellenkonflikte

1. Dokumentierte Entscheidung zu Falkenrieds Verschweigen gegenüber dem tatsächlich älteren Inhalt in F06/NSC/Überblick. Als K01 und F04 erfasst.
2. Veraltete Technikstatussätze im Abenteuer trotz vorhandener Karte/Ereignisse. Als K02 und F20 erfasst. Der unveränderte Rohinhalt bleibt als nachvollziehbare Arbeitsgrundlage erhalten.

## Technische Prüfungen

App-Testlauf mit `node --test "test/*.test.js"` in der übernommenen App-Kopie erneut ausgeführt: **78 Tests bestanden, 0 fehlgeschlagen**. Die Tests verwenden isolierte temporäre Datenordner. `node scripts/render.cjs` und `node scripts/check.cjs` abgeschlossen, keine Fehler. Historische Browserprüfungen stehen unter app/docs/auftraege/ui-ueberarbeitung/STATUS.md. Sie sind keine aktuelle Vor-Ort-Abnahme.

Ein echter Electron-/iPad-Durchlauf, Gruppen-Spieltest und Test der inzwischen beschlossenen zukünftigen Texte sind weiterhin offen (F15, F23).

## Nachtrag · bestätigte Spiellogik

Neun bestehende Einträge und zwei Überblicksfelder wurden gezielt bearbeitet; der Änderungsnachweis steht in aenderungen-spiellogik-2026-12-17.json. Stabile IDs, Hinweisquellen, Erkenntniszuordnungen und Kartenpositionen sind unverändert. Kein neuer Hinweis wurde angelegt. Die 159 Einträge und 8 Medien bleiben vollständig.

Nach den Änderungen erneut render/check ausgeführt: keine kritischen Importfehler, keine notwendigen Korrekturen und keine strukturellen Probleme. Weiterhin 32 optionale Quellenempfehlungen und 18 Felder mit Platzhaltern, die Claude gesondert behandelt. Die App-Implementierung wurde nicht geändert; der frühere 78/78-Testlauf bleibt der letzte App-Testlauf.

Die beiden neuen Beschlüsse sind in Repository-Inhalt und Regelblatt verankert. Warnwortlaut, zusätzlicher Bibliotheksfund und die Zustelllücke ohne erneuten Grete-/Elternkontakt sind ausdrücklich nicht als bereits abgeschlossen markiert. Kein neuer Gruppen- oder Gerätetest wurde behauptet.

## Nachtrag · GERÄTETEST MacBook und iPad (17.12.2026, F15)

Erster Test auf den echten Geräten. Vollständiges Protokoll mit Kennzeichnung jedes Ergebnisses: [GERAETETEST-2026-12-17-mac.md](GERAETETEST-2026-12-17-mac.md).

- Quellstand fc1f0bd (PR #18, nicht zusammengeführt). App-Inhalt rev 98 mit Spielstand vom Windows-PC übernommen. Repository-Inhalt rev 103 ist noch nicht eingespielt.
- **Bestanden auf dem Gerät:** App-Start und Neustart auf dem MacBook Air M2; iPad 9 als erweiterter Bildschirm über Sidecar; Bedienung per Apple Pencil.
- **Bestanden technisch:** check (163 Einträge, 0 Fehler), App-Tests 78/78, alle 8 Bilder, Spielerkarte nur mit freigegebenem Marker, Fundstücke ohne Freigabe leer.
- **Eingeschränkt:** Bei Sidecar klickt ein Fingertipp nicht. Spieler und Spielleitung teilen sich einen Zeiger.
- **Offen:** Spielerfenster auf dem iPad, Freigabe und Rücknahme live, Handout-Abschnitte, Lesbarkeit, Sicherung und Wiederherstellung, externer Monitor.
- **Fehlt:** eingeschränkter Spielerzugang für Safari auf dem iPad. Die WLAN-Freigabe ist ein voller Spielleiterzugang und bleibt aus.
