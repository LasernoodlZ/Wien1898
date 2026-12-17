# Inventarentwürfe für wichtige Fundstücke (F19)

Stand 17.12.2026, Claude (Issue #15). Spielerfelder (`spielername`, `spielertext`, `abschnitt`) in `kampagne/wien-1898.json` vorbereitet. **Keine Freigabe:** `inventar`/`handout` im Spielstand unverändert. Alle Texte stammen aus vorhandenen Fundtexten; die endgültige F11-Durchsicht steht aus.

| Gegenstand (ID) | Spielername | Abschnitt (Hinweis) | Quelle des Spielertexts | Stand |
|---|---|---|---|---|
| obj-kal-emil | Emils Arbeitskalender | Notiz (hw-l04a) | Inhalt L04a ohne Anführungszeichen | Entwurf, F11 offen |
| obj-berta | Brief an Emil | Brief (hw-l04b) | Inhalt L04b wörtlich | Entwurf, F11 offen |
| obj-heft | Emils Notizheft | Einträge (hw-b03) | **leer** | Blockiert: Kalenderdaten fehlen |
| obj-kal-hanna | Johannas Taschenkalender | Kalendereinträge (hw-k04) | **leer** | Blockiert: Kalenderdaten fehlen |
| obj-alt | Alte Abhandlung aus St. Severin | Vom Gast, der bei den Schlafenden bleibt (hw-s02) | Inhalt S02 wörtlich | Entwurf, F11 offen |
| | | Von der Träne (hw-s03) | Inhalt S03 inkl. Warnung aus #13 | Entwurf, F11 offen |
| | | Warnung (hw-s04a) | Inhalt S04a inkl. Tränengrenze | Entwurf, F11 offen |
| | | Vom Loslassen (hw-s04b) | Inhalt S04b wörtlich | Entwurf, F11 offen |
| obj-nacht-kirche | Altes Nachtgeflecht | Anleitung und Wortlaut (hw-s05) | Inhalt S05, Überschrift „Begleittext – Entwurf“ → „Begleittext“ | Entwurf, F11 offen |
| obj-herkunft | Alte Herkunftsnotiz | Notiz (hw-h03) | Beschluss F07 (Issue #17) | Text beschlossen |
| obj-einladung | (bestand bereits) | Vorderseite, Rückseite | unverändert | unverändert |

## Warum Heft und Taschenkalender leer bleiben

B03 und K04 sind mit relativen Zeichen (D−15 bis D−2) datiert. Laut Notiz sind das SL-Arbeitshilfen, die vor dem Handout durch Kalenderdaten ersetzt werden sollen. Konkrete Daten sind eine inhaltliche Entscheidung (AGENTS.md: keine Termine erfinden). Sobald Nico einen Spieltag (oder Wochentage) festlegt, lassen sich beide Texte mechanisch umrechnen und als Spielertext eintragen.

## Prüfung

Spielervorschau „Alles Vorbereitete“ simuliert mit `REL.playerItems` (alle Gegenstände/Abschnitte testweise freigegeben, nur im Speicher): 8 Fundstücke, keine Begriffe wie SL, Entwurf, D−, Beschluss, Transfer oder Infrastruktur in der Ausgabe. Beschreibungen verraten keine Rückseiten, Ritualwirkungen oder Täterwissen.
