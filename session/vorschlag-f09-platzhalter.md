# Vorschlag zu F09 · Platzhalter schließen

> **Historisches Vorschlagsdokument.** Abweichende Varianten unten (etwa „Erlach“) sind verworfen. Maßgeblich sind die übernommenen Werte in `kampagne/wien-1898.json`.

**Stand 17.12.2026, nachts:** Nico hat Dorf (Wahl frei, nahe Wien, zwei Kutschenstunden) und Adressen mit Hausnummern freigegeben. Übernommen in `kampagne/wien-1898.json`: Dorf **Lindenhain im Wienerwald** (statt „Erlach“, weil es in Niederösterreich ein reales Erlach gibt), Absetzpunkt Wegkapelle, Adressen mit Hausnummern, Einladung, Datum und Unterschrift der Spielschuld, Hellers Etikett. Spielschuld: **1.000 Gulden** (Nico). Damit sind alle Platzhalter geschlossen.

Ursprünglicher Vorschlag von Claude: Grundlage: [PLATZHALTER.md](../planung/PLATZHALTER.md) (18 Felder). Nach Bestätigung einzeln übertragen, rendern und prüfen.

Leitlinien: Keine realen Hausnummern, keine historischen Tatsachen behaupten, die Spielertexte nur so konkret machen, wie es am Tisch hilft. Wo eine Angabe nichts zur Spur beiträgt, wird sie gestrichen statt erfunden.

## 1. Zentrale Entscheidung: Dorf und Fahrt (8 Fundstellen)

`[Ortschaft]` steht in S09, G02, er-land, nsc-grete, nsc-kutscher, notiz-zeit, notiz-ereignis-mittag und ereignis-grete-mittag. Ein Name schließt alle acht.

| Option | Vorschlag | Für / gegen |
|---|---|---|
| **A (empfohlen)** | Fiktives Dorf (ursprünglich „Erlach“, übernommen: **Lindenhain**) | Passt zur fiktiven Kirche St. Severin, keine historischen Fakten nötig. Vor Übernahme kurz prüfen, ob der Name nicht mit einem realen Ort in der Nähe kollidiert. |
| B | Realer Ort im Wienerwald westlich der Stadt | Klingt authentisch, erzeugt aber Erwartungen an reale Geografie und Zeitangaben. |

**Fahrzeit (Vorschlag):** etwa zwei Stunden mit der Mietkutsche. Das passt zum Zeitstrahl: Abfahrt mittags, Ankunft früher Nachmittag.

**`[Absetzpunkt]` in G02 und nsc-kutscher (Vorschlag):** „an der Wegkapelle am Dorfrand“. Passt zu `ort-land` („etwas abseits des Dorfes“) und verrät das Haus nicht direkt.

## 2. Adressen in Wien (7 Fundstellen)

Vorschlag: nur Bezirk und Gasse, keine Hausnummern. 1898 hatte Wien die Bezirke I bis XIX.

| Platzhalter | Fundstelle | Vorschlag |
|---|---|---|
| `[Adresse]` (Rabenau, Briefkopf) | B04 Inhalt und Spielertext | Zeile streichen. Ein privater Einladungsbrief braucht keine Absenderadresse; die Familie weiß ohnehin, wo Rabenau wohnt. Alternativ: „Wien IV., Wieden“. |
| `[Korrespondenzadresse in Wien]` | A05 Besuchskarte | „Wien XIII., Hietzing“. Passt zur älteren Familienvilla mit ummauertem Garten. |
| `[Korrespondenzadresse]` | S06 Schrift | Gleiche Angabe wie A05, damit beides übereinstimmt. |
| `[Adresse]` | F07 Umschlag | Gleiche Angabe wie A05. Der übereinstimmende Umschlag ist Teil der Identifikation. |
| `[Straße]` | S07 Konrad und nsc-konrad | „in der Burggasse, nicht weit vom Hofmuseum“. Gibt der Gruppe eine klare Richtung, ohne Hausnummer. |

## 3. Einladung B04

| Platzhalter | Vorschlag |
|---|---|
| `[vergangenes Datum]` | Durch einen Wochentag ersetzen: **„am Donnerstag“**. Am Tisch ist klar, dass der Abend zurückliegt, ohne dass ein Kalenderdatum für den Spieltag festgelegt werden muss. |
| `[Uhrzeit]` | „halb acht Uhr abends“ |

## 4. Spielschuld A03

| Platzhalter | Vorschlag |
|---|---|
| `[Betrag]` | **„dreihundert Gulden“**. 1898 lief die Umstellung auf die Krone (ab 1892), im Alltag wurde aber noch in Gulden gerechnet. Für einen jungen Buchbinder ist das eine erdrückende, aber nicht absurde Summe. |
| `[Datum]` | „Ausgleich bis Monatsende.“ Kein Kalenderdatum nötig. |
| `[Unterschrift Emil Leitner]` | Kein Platzhalter im eigentlichen Sinn, sondern Gestaltungshinweis. Ersetzen durch „E. Leitner“ (im Handout handschriftlich gesetzt). |

## 5. Hellers Etikett H02

| Platzhalter | Vorschlag |
|---|---|
| `[Inventarnummer]` | „Nr. 1147“ |
| `[Preis]` | „4 fl. 50 kr.“ (vier Gulden fünfzig Kreuzer). Bezahlbar für die Gruppe, aber kein Spottpreis. |

## Was Nico entscheiden muss

1. Dorfname: Option A, B oder eigener Name.
2. Adressen: Bezirksangaben wie vorgeschlagen oder ganz streichen.
3. Betrag der Spielschuld und Währung (Gulden oder Kronen).

Alles andere kann nach einem „passt“ direkt übernommen werden.
