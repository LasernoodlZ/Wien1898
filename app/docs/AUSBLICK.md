# Ausblick: Spieleransicht für Geräte der Spieler (nur Planung)

Stand 16.12.2026: Karten mit Markierungen und ein Spielerfenster gibt es inzwischen (siehe `docs/DATENMODELL.md`, Abschnitt „Karten“). Abweichend vom ersten Plan:
- Die Position hängt an der Markierung der Karte, nicht am Schauplatz. So kann ein Ort auf mehreren Karten stehen, etwa auf Stadtplan und Umlandkarte.
- Die Sichtbarkeit folgt einstellbar aus „bekannt“, so wie es die Spielleitung gewünscht hat. Alternativ wird sie von Hand freigegeben oder ist immer sichtbar.
- Das Spielerfenster läuft auf dem Rechner der Spielleitung und bekommt bereits eine serverseitig begrenzte Antwort (`GET /api/spieler/karte/:id`).
- Für den Spieltisch ist vorerst keine eigene Anmeldung nötig. Das iPad dient als erweiterter Bildschirm des MacBooks und zeigt das vorhandene Spielerfenster (Entscheidung vom 16.12.2026). Der folgende Plan gilt nur, falls Spieler später eigene Geräte nutzen sollen.

Offen ist weiterhin ein eigener Zugang für Geräte der Spieler (Punkt 3). Die Abschnitte 1 und 2 beschreiben den ursprünglichen Plan und bleiben zur Nachvollziehbarkeit stehen.

## 1. Kartenposition je Schauplatz (ursprünglicher Plan, ersetzt)

- Neues Inhaltsfeld bei `ort` und `szene`: `f.karte = { bild: <assetId>, x, y }`. Die Koordinaten sind relativ (0–1), damit die Bildgröße keine Rolle spielt.
- Kartenbilder liegen als Dateien unter `data/medien/<abenteuerId>/`. Im Abenteuer steht nur ein Verweis darauf, kein eingebettetes Bild.
- Bearbeitung: Klick auf die Karte setzt die Position des aktuell geöffneten Schauplatzes.
- Der Markdown-Export schreibt `Karte: x,y`. Das Bild selbst bleibt außerhalb des Textformats.

## 2. Getrennte Zustände für Orte

Die Zustände gehören zum Spielstand (`state.entries[id]`):

| Zustand | Bedeutung | Stand |
|---|---|---|
| `bekannt` | Die Spieler wissen, dass es den Ort gibt | angelegt, in der Oberfläche schaltbar |
| `besucht` | Die Gruppe war dort | angelegt, in der Oberfläche schaltbar |
| `freigegeben` | Der Ort erscheint auf der Spielerkarte | fehlt noch |

Die Spielleitung schaltet `freigegeben` ausdrücklich. Es folgt nie automatisch aus `bekannt` oder `besucht`.

## 3. Eigene Spieleransicht

Die heutige WLAN-Freigabe liefert die **vollständige Spielleiteroberfläche** und die vollständigen Daten. Ausblenden im Browser genügt nicht: Alles, was der Browser bekommt, ist für die Spieler lesbar.

Deshalb ein eigener, serverseitig begrenzter Zugang:

- **Eigene Rolle:** eine eigene Spieler-PIN bzw. ein eigenes Token mit `role: 'spieler'`. Spieler-Tokens dürfen ausschließlich die Spielerrouten aufrufen; alle `/api/adventures…`-Routen antworten ihnen mit 403.
- **Eigene Route:** `GET /api/spieler/:abenteuerId` liefert ein eigens zusammengestelltes Objekt, keine gefilterte Kopie des Abenteuers:
  - Titel
  - freigegebene Orte (Titel, `kurz`, Kartenposition, ggf. Vorlesetext, wenn ausdrücklich freigegeben)
  - Hinweise im Zustand `erzählt` (Titel und `inhalt`, ohne Bedingung, Fundort oder Notizen)
  - Erkenntnisse mit `verstanden`

  Felder wie `wahrheit`, `geheimnis`, `notizen`, `weiss`, `hebel`, Bedingungen und Uhren werden **nie** übertragen. Der Server baut das Objekt über eine Positivliste auf: Nur ausdrücklich genannte Felder gelangen hinein.
- **Eigene Seite:** `public/spieler.html` mit eigenem Skript. Sie lädt `app.js` nicht und kennt keine Bearbeitungsfunktionen.
- **Live-Abgleich:** eigener SSE-Kanal, der nur meldet, dass sich etwas geändert hat. Die Daten holt die Seite selbst über die Spielerroute.
- **Tests:** Ein Test ruft mit einem Spieler-Token alle bekannten Spielleiter-Routen auf und erwartet 403. Ein zweiter prüft, dass die Spielerantwort keinen der Geheimtexte des Testabenteuers enthält.

## 4. Was dafür am bestehenden Modell nicht geändert werden muss

- Inhalt und Spielstand sind schon getrennt (`entries` bzw. `state`).
- `bekannt` und `besucht` sind schon Teil des Spielstands.
- Versionen und Konfliktbehandlung gelten unverändert. Die Spieleransicht liest nur.
