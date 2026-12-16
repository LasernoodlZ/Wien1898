# Zwischen Repository und App arbeiten

## Zuständigkeiten

- Nico entscheidet kreative offene Fragen und bestätigt den Kanon.
- Claude Code/Codex bearbeiten beauftragte Pakete und dokumentieren ihre Prüfung.
- Repository = versionierter Inhalts- und Arbeitsstand. Lokale App = tatsächlich gespielter Stand. Es gibt keinen automatischen Hintergrundabgleich.

## Inhalt ändern

1. Repository aktualisieren und betroffene Aufgabe auf in_arbeit setzen.
2. Quellen und Entscheidungslage lesen. Bei Konflikten Entscheidung dokumentieren.
3. kampagne/wien-1898.json gezielt ändern. IDs und Zuordnungen erhalten.
4. node scripts/render.cjs ausführen; Lesefassung und Index werden erzeugt.
5. node scripts/check.cjs ausführen und geänderte Spielertexte mitlesen.
6. Status und Prüfnachweis aktualisieren, erneut rendern, committen.

## In die laufende App übernehmen

1. Den aktuellen Stand der laufenden App exportieren beziehungsweise sichern. Einstellungen mit PINs/Tokens bleiben lokal.
2. Aktuellen Stand mit dem Quellenstand dieses Repos vergleichen. Seitdem entstandene Änderungen nicht überschreiben.
3. Im bestehenden Abenteuer die vorgesehene Aktualisierung mit Vorschau verwenden oder die regulären Server-Schnittstellen mit Konfliktprüfung nutzen. Keine Dateikopie in den laufenden Datenordner.
4. Änderungen, Konflikte und Löschvorschläge prüfen. Nur die beauftragten Änderungen übernehmen.
5. Spielstand, Sitzungen, Markerpositionen und bewusste Freigaben erhalten.
6. Relevante Stellen in der Oberfläche kontrollieren; Übernahmedatum und Ergebnis dokumentieren.

## Neue App-Kopie aus diesem Repo verwenden

In app npm ci und npm start ausführen. Original-App vorher schließen, falls Port 4780 oder Electron-Einzelinstanz kollidiert. Die Kopie hat einen eigenen ignorierten Ordner app/data. Den Abenteuerinhalt über die Importfunktion übernehmen. Für Medien die Dateien aus kampagne/medien bei geschlossener neuer App in deren data/medien übernehmen; dies gilt nur für die neue leere Kopie, nicht für das laufende Original. Die Dateinamen sind Inhaltsverweise und müssen erhalten bleiben.

Keinen bestehenden Spielstand durch einen frischen Import ersetzen. Der versionierte Inhaltsexport enthält absichtlich weder state noch sessions.

## Aufgaben pflegen

planung/aufgaben.json ist die Hauptliste. Status: offen, in_arbeit, blockiert, erledigt, zurueckgestellt. Erledigt nur mit erfülltem Abnahmekriterium und kurzem Nachweis. GitHub-Issues können diese IDs verwenden, die Dateien bleiben ohne GitHub bedienbar.

## Quellen erneut abgleichen

node scripts/snapshot.cjs QUELLORDNER aktualisiert nur einen inhaltlich unveränderten Stand. Vor dem Überschreiben des versionierten Inhalts ist --replace ausdrücklich erforderlich; nur nach Prüfung verwenden. Der Vorgang liest den Quellordner und schreibt ausschließlich in dieses Repository. Danach render/check ausführen, Diffs prüfen und Quellenkonflikte erneut bewerten. Manuelle Zusammenfassungen werden nicht automatisch als bestätigt aktualisiert.
