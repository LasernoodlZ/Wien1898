# Spielleiter

Regelneutrale App für die Spielleitung (Electron, lokaler Node-Server, Oberfläche in `public/`). Datenmodell und Speichern: `docs/DATENMODELL.md`. Tests: `npm test`.

## Lokale Aufträge

- Zeitleiste und zeitabhängige Ereignisse: [`docs/auftraege/zeitstrahl-und-ereignisse/AUFTRAG.md`](docs/auftraege/zeitstrahl-und-ereignisse/AUFTRAG.md)
  - Kontext und Übergabe: [`START.md`](docs/auftraege/zeitstrahl-und-ereignisse/START.md), Logikprüfung und Material im selben Ordner
  - Stand der Umsetzung: [`STATUS.md`](docs/auftraege/zeitstrahl-und-ereignisse/STATUS.md)
- Kartenmaterial und Bildsymbole für den Wien-Fall: [`docs/auftraege/kartenmaterial/README.md`](docs/auftraege/kartenmaterial/README.md) (Bilder eingebunden, Orte noch zu platzieren)
- Spielerinventar „Fundstücke“ im Spielerfenster: [`docs/auftraege/spielerinventar/AUFTRAG.md`](docs/auftraege/spielerinventar/AUFTRAG.md), Stand: [`STATUS.md`](docs/auftraege/spielerinventar/STATUS.md)
- UI- und Usability-Überarbeitung (Sitzung, Schnellansicht, Zustände, Vorbereitungs-Check): [`AUFTRAG.md`](docs/auftraege/ui-ueberarbeitung/AUFTRAG.md), Stand: [`STATUS.md`](docs/auftraege/ui-ueberarbeitung/STATUS.md)
- Änderungen am vorhandenen Wien-Fall vom 16.12.2026: [`docs/auftraege/wien-fall-2026-12-16.md`](docs/auftraege/wien-fall-2026-12-16.md)

Abenteuerdaten (`data/`) gehören nie ins Git. Änderungen an einem vorhandenen Abenteuer laufen über die Server-Schnittstellen (Aktualisierung, Konfliktprüfung), mit Sicherung vorher.
