# Kartenmaterial für „Wien 1898 · Der Fall Leitner“

Stand: 16.12.2026, abends. Übergabe: `C:\Users\walch\Documents\Codex\2026-12-15\new-chat\Wien-Sphaeren\Medien\MEDIEN.md` sowie die README-Dateien in `Medien\Karten` und `Medien\Ortsicons`.

## Bilddateien

Alle drei Originale liegen in `material/`. Einzelheiten und Prüfergebnisse stehen in `material/LIESMICH.md`.

In der App eingebunden:

| Bild | in der App | Datei in `data/medien/` |
|---|---|---|
| Grundkarte | Kartenbild von „Wien 1898 · Stadtplan“ | `31cc16ef2345.png` |
| Fünfer-Set → Bürgerhaus | Bildsymbol der Karte | `042d3a2931e6.png` |
| Fünfer-Set → Ladenschild | Bildsymbol der Karte | `1ed1fc9b461a.png` |
| Fünfer-Set → Arzttasche | Bildsymbol der Karte | `17396c7904c8.png` |
| Fünfer-Set → Kirche | Bildsymbol der Karte | `80246fb652c1.png` |
| Fünfer-Set → Haus mit Garten | Bildsymbol der Karte | `217e041c98f2.png` |
| Landhaus | Bildsymbol der Karte | `19f5f40e2cf4.png` |

Die fünf Symbole aus dem Set sind mit derselben Zerlegung entstanden wie „Symbolbogen zerlegen …“ in der App. Jedes ist freigestellt, ohne Reste der Nachbarmotive. Das Landhaus ist wie beim „Bildsymbol hochladen …“ auf seinen Inhalt zugeschnitten.

## Zuordnung im Fall

Alle neun Markierungen tragen ihr Bildsymbol, stehen auf „wenn der Ort bekannt ist“ und sind **noch nicht platziert**. Die vorläufige Aufreihung am unteren Kartenrand ist zurückgenommen, eigene Positionen gab es noch keine.

| Markierung | Schauplatz | Bildsymbol |
|---|---|---|
| Haus Leitner | `ort-leitner` | Bürgerhaus |
| Haus Rabenau | `ort-rabenau` | Bürgerhaus |
| Buchbinderei Leitner | `ort-buch` | Ladenschild |
| Blumenhandlung Kern | `ort-blumen` | Ladenschild |
| Hellers Naturalienhandlung | `ort-heller` | Ladenschild |
| Praxis Dr. Reiter | `ort-reiter` | Arzttasche |
| St. Severin | `ort-kirche` | Kirche |
| Villa Falkenried | `ort-falkenried` | Haus mit Garten |
| Haus der Großeltern | `ort-land` | Landhaus |

Haus Leitner ist im Spielstand schon bekannt. Es erscheint im Spielerfenster, sobald es platziert ist. Alle anderen bleiben verborgen, bis sie in der Sitzung „bekannt“ werden.

Sicherung vor dieser Änderung: `data/sicherungen/98fe981f00e5-vor-kartensymbole-claude-2026-12-16T16-23-44.json` (Zeit in UTC).

## Bedienung

**Bildsymbol wählen:** Karte öffnen → „Markierungen bearbeiten“ → einen Ort anklicken (in „Noch zu platzieren“ oder auf der Karte) → rechts unter „Bildsymbol“ das Symbol anklicken.

**Ort platzieren:** In „Noch zu platzieren“ den Ort anklicken und dann auf die Karte klicken, oder den Ort direkt auf die Karte ziehen. Später verschieben: auf der Karte ziehen, oder auswählen und an die neue Stelle klicken. „Von der Karte nehmen“ legt ihn zurück in die Liste. Weitere Schauplätze kommen über „Schauplatz hinzufügen“ dazu.

**Größe:** Der Regler „Größe der Bildsymbole“ gilt für die ganze Karte. Er gibt die Höhe in Prozent der Kartenbreite an und wirkt deshalb in der Spielleiteransicht und im Spielerfenster gleich, bei jeder Fenstergröße.

**Während der Sitzung:** In „Sitzung leiten“ steht am aktuellen Schauplatz ganz oben `bekannt · besucht · Spielerkarte: verborgen/sichtbar`. Der Spielerkarten-Schalter und „bekannt“ sind derselbe Zustand: einschalten zeigt Symbol und Name, ausschalten nimmt beide weg. „besucht“ ist davon unabhängig. In einem Raum eines Ortes erscheint der Schalter des übergeordneten Ortes.

Platzieren, Verschieben und Symbolwechsel geben nichts frei. Die Spielleiteransicht zeigt verborgene, platzierte Orte durchscheinend zur Orientierung; das Spielerfenster bekommt sie gar nicht.

## Bildschirm

Das iPad dient als erweiterter Bildschirm des MacBooks. Darauf läuft das vorhandene Spielerfenster: in der App „Spielerfenster ↗“, das Fenster auf das iPad ziehen, F für Vollbild. Ein eigener iPad-Zugang wurde nicht gebaut.

## Offen

- Die neun Orte auf der Karte platzieren. Das macht die Spielleitung selbst; es gibt bewusst keine erfundenen Adressen.
- Die Symbolgröße steht auf 4 %. Nach dem Platzieren prüfen, ob das auf dem iPad passt.
