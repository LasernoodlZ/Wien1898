# Prüfbericht und Übernahmepaket · 17.12.2026 (Claude, Issue #16)

## Quellstand

- Branch `claude/project-thread-nzn3hw`, PR #18, Basis main 43924e5. Geprüfter Inhalt: Commit nach #15 (Abschnitt „Änderungsliste“ unten), Abenteuer rev 100, 161 Einträge.
- Enthält PR #10 vollständig sowie die Issues #11, #12, #17, #13, #14, #15.
- **Nicht integriert in main**, solange PR #18 nicht gemergt ist. **Nicht in der laufenden App übernommen.** Echte Sitzungsstände und Spielerfreigaben unberührt.
- Ein Cloud-Agent hat **keinen** echten Electron- oder iPad-Test auf Nicos Rechner durchgeführt.

## Ausgeführte Prüfungen

| Prüfung | Ergebnis |
|---|---|
| `node scripts/render.cjs` | 161 Einträge, 31 Aufgaben, 0 Felder mit Platzhaltern |
| `node scripts/check.cjs` | keine Fehler; 0 strukturelle Probleme; Markdown-Rückimport 161/161; 32 optionale Quellenhinweise (Empfehlungen wie bisher) |
| Stabile IDs | alle 159 bisherigen IDs erhalten, 2 neu (obj-herkunft, hw-h03), keine Dubletten |
| Drei-Wege-Abgleich der Zusammenführung (#11) | alle Felder beider Linien erhalten; Konfliktfelder einzeln entschieden (CHANGELOG) |
| Medien | 8 referenzierte Bilder, 0 fehlend |
| Spielerfelder | keine eckigen Klammern, „SL“, „Entwurf“, „D−“ oder TODO in `spielername`/`spielertext` |
| Positivliste Fundstücke (`REL.playerItems`, Simulation „Alles Vorbereitete“ im Speicher) | 8 Fundstücke, keine internen Begriffe (Transfer, Infrastruktur, Beschluss, SL) |
| Manuelle Lesekontrolle | S02, S03, S04a, S04b, S05, F03, F04, H03, L04a, L04b: Klartextwarnungen, keine Redaktionskommentare |
| App-Tests | nicht ausgeführt: keine App-Logik geändert. Letzter dokumentierter Lauf siehe PRUEFBERICHT.md (78/78) |

## Noch offene Inhalte (nicht „repariert“)

- **F08** Zustelllücke der Grete-Nachricht ohne späteren Kontakt zu Grete oder Eltern. Unverändert offen.
- **F11** Redaktionelle Durchsicht der späteren Schauplätze. Alle übernommenen Texte tragen weiter „Entwurf zur gemeinsamen Durchsicht“.
- **F17** Versuchsakte: Entwurf in [entwuerfe/F17-versuchsakte.md](../session/entwuerfe/F17-versuchsakte.md), wartet auf Durchsicht.
- **F19** Seit Issue #19 datiert und mit Spielertext; nur F11-Durchsicht offen. Sonntage 2. und 9. Oktober zur Durchsicht vermerkt.
- **F18, F21** Bibliothekswegweiser und Kutscher bleiben bei Nico/Codex.
- **F15, F16, F23** Gerätetest, Startzustand und Generalprobe bleiben offen.
- Versuchsdatum und Versuchstechnik bleiben offen.

## Übernahmeanleitung für die laufende App

Gemäß [ARBEITSWEISE.md](ARBEITSWEISE.md), Abschnitt „In die laufende App übernehmen“:

1. PR #18 prüfen und nach main mergen.
2. In der laufenden App den aktuellen Stand **sichern/exportieren**.
3. Live-Stand mit rev 99 (main vor diesem PR) vergleichen. Alles, was seit dem 17.12. 00:46 UTC direkt in der App geändert wurde, nicht überschreiben.
4. `kampagne/wien-1898.json` über die Aktualisierung mit Vorschau bzw. die Server-Schnittstellen mit Konfliktprüfung einspielen. **Kein Kopieren der Datei in den Datenordner.**
5. In der Vorschau nur die unten gelisteten Einträge annehmen. Spielstand, Sitzungen, Markerpositionen und Freigaben erhalten.
6. Medien: keine neuen Bilder; nichts zu kopieren.
7. Danach in der App kontrollieren: Heller-Schauplatz zeigt H03, Spielervorschau „Alles Vorbereitete“ der sieben Fundstücke, Warnungen S03/S04a.

## Offline-Spielhilfe

Für den Abend ohne App lesbar: [SPIELLOGIK.md](../session/SPIELLOGIK.md) (verbindliche Regeln), [nsc-spickzettel.md](../session/nsc-spickzettel.md), [HINWEISWEGE.md](../session/HINWEISWEGE.md), [FINALE.md](../session/FINALE.md) und die Fundtexte in [texte/hinweis.md](../kampagne/texte/hinweis.md) (S03, S04a, S04b, S05, F03, F04, H03).

## Änderungsliste gegenüber main (43924e5, rev 99)

| ID | Art | Felder |
|---|---|---|
| ort-land | geändert | beschreibung |
| nsc-johanna | geändert | zeitplan |
| nsc-konrad | geändert | weiss |
| nsc-grete | geändert | weiss |
| nsc-heller | geändert | weiss |
| nsc-kutscher | geändert | zeitplan, weiss |
| nsc-wesen | geändert | zeitplan |
| er-land | geändert | aussage |
| obj-kal-emil | geändert | spielername, spielertext, notizen |
| obj-berta | geändert | spielername, spielertext, notizen |
| obj-heft | geändert | spielername, spielertext, notizen |
| obj-kal-hanna | geändert | spielername, spielertext, notizen |
| obj-karte | geändert | beschreibung |
| obj-alt | geändert | spielername, spielertext, notizen |
| obj-nacht-kirche | geändert | notizen, spielername, spielertext |
| obj-traene | geändert | beschreibung |
| obj-herkunft | neu | fundort, beschreibung, spielername, spielertext, notizen |
| hw-l04a | geändert | notizen, abschnitt, spielertext |
| hw-l04b | geändert | notizen, abschnitt, spielertext |
| hw-b03 | geändert | notizen, abschnitt |
| hw-b04 | geändert | inhalt, spielertext |
| hw-k04 | geändert | notizen, abschnitt |
| hw-a03 | geändert | inhalt, notizen |
| hw-a05 | geändert | inhalt |
| hw-s02 | geändert | notizen, abschnitt, spielertext |
| hw-s03 | geändert | inhalt, notizen, abschnitt, spielertext |
| hw-s04a | geändert | inhalt, notizen, abschnitt, spielertext |
| hw-s04b | geändert | notizen, abschnitt, spielertext |
| hw-s05 | geändert | inhalt, notizen, abschnitt, spielertext |
| hw-s06 | geändert | inhalt |
| hw-s07 | geändert | inhalt |
| hw-s09 | geändert | inhalt, notizen |
| hw-h02 | geändert | inhalt |
| hw-h03 | neu | art, fundort, erkenntnis, bedingung, inhalt, abschnitt, spielertext, notizen |
| hw-f03 | geändert | inhalt, notizen |
| hw-f04 | geändert | inhalt, notizen |
| hw-f06 | geändert | notizen |
| hw-f07 | geändert | inhalt |
| hw-g02 | geändert | inhalt, notizen |
| notiz-redaktion | geändert | text |
| notiz-zeit | geändert | text |
| notiz-ereignis-mittag | geändert | text |
| ereignis-grete-mittag | geändert | erinnerung |
| overview | geändert | verlauf, notizen |

## Nachtrag Issue #19 · Datierung

Spielintern Montag, 17. Oktober 1898 (getrennt vom realen Termin 18.12.2026). Geändert: hw-b03, hw-k04 (Kalenderdaten, Spielertext), hw-r02 (Patientenvermerk 10. Oktober), hw-b04 (Einladung 29. September 1898, inhalt und spielertext), obj-heft, notiz-zeit, overview.aufhaenger, overview.ton (Herbststimmung als Szenengestaltung). Wochentage geprüft: 17.10. Montag, 15.10. Samstag, 16.10. Sonntag, 29.09. Donnerstag. Keine sichtbaren D-Zeichen in Inhalts- oder Spielerfeldern. Reihenfolge Einladung (29.9.) → Taschenkalender ab 2.10. → Reiter 10.10. → Pfarrtermine 11.–13.10. → Tod 15.10. → Zwischentag 16.10. → Spielbeginn 17.10. stimmig. Live-App und Spielerfreigaben unverändert.

## Nachtrag Issue #21 · Abschließende Inhaltsbeschlüsse

163 Einträge (neu: obj-abschrift, hw-f10). render/check ohne Fehler. Positivlisten-Simulation „Alles Vorbereitete“: 11 Fundstücke, keine Begriffe wie Transfer, Infrastruktur, Fang, Bindung, Erschöpfung, SL oder Beschluss in Spielerfeldern (einziger Treffer „Gefangenschaft“ ist Teil des beschlossenen H03-Texts). Die Schwärzungen der Abschrift sind Balkenzeichen ohne hinterlegten Text. F08 und F18 erledigt, F21 zurückgestellt. Offen: F11-Wortprüfung, F17-Durchsicht, F23 Generalprobe, F15/F16 Gerätetest. Live-App und Freigaben unverändert.
