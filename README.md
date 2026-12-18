# Wien 1898 · Der Fall Leitner

**Arbeitsrepository für die Spielleitung. Enthält die vollständige Auflösung und Geheimnisse – Spoiler für Spieler.**

Ziel ist eine gut vorbereitete Sitzung am **Freitag, 18. Dezember 2026**. Erfasst am 17.12.2026, Europe/Berlin. Das Repository wurde zunächst als Wien1889 angelegt und inzwischen in Wien1898 umbenannt; der aktuelle App-Fall spielt 1898.

## Hier weiterarbeiten

1. [Projektstand: Was haben wir?](dokumentation/PROJEKTSTAND.md)
2. [Alle Aufgaben mit Priorität und Abnahmekriterien](planung/AUFGABEN.md)
3. [Entscheidungen und Widersprüche](dokumentation/ENTSCHEIDUNGEN.md)
4. [Abendplan für Freitag](session/abendplan.md)
5. [Übergabe für Claude Code](CLAUDE.md)

Die Aufgaben liegen zusätzlich als [neun GitHub-Arbeitspakete](planung/GITHUB-ISSUES.md) vor. [Alle Issues öffnen](https://github.com/LasernoodlZ/Wien1898/issues).

**Aktuelle Ergänzung vom 17.12.:** [Verbindliche Spiellogik](session/SPIELLOGIK.md), [Finale leiten](session/FINALE.md) und [Hinweiswege und Textvorschläge](session/HINWEISWEGE.md). Die Beschlüsse zu Träne und Falkenrieds Ortskenntnis sind festgehalten; neue Warnfassungen und der zweite Heimkehrfund sind noch als Vorschläge gekennzeichnet. [Abstimmung mit Claude](session/UEBERGABE-AN-CLAUDE.md).

## Inhalt

| Bereich | Datei / Ordner | Zweck |
|---|---|---|
| Abenteuer | [wien-1898.json](kampagne/wien-1898.json) | Bearbeitbare Inhaltsquelle mit stabilen IDs, ohne Sitzungsstände |
| Lesefassung | [ABENTEUER.md](kampagne/ABENTEUER.md) | Vollständiger Export im App-Textformat |
| Nach Typ | [Inhaltsverzeichnis](kampagne/INDEX.md) | Orte, Räume, NSC, Hinweise, Erkenntnisse und Gegenstände |
| Medien | [Medienübersicht](kampagne/MEDIEN.md) | Karte, sechs Symbole und Einladungsillustration |
| App | [app/](app/) | Quellstand der vorhandenen Spielleiter-App einschließlich Tests und historischer Dokumentation |
| Aufgaben | [aufgaben.json](planung/aufgaben.json) | Maschinenlesbarer Aufgabenstand; daraus wird die Aufgabenübersicht erzeugt |
| Prüfung | [PRUEFBERICHT.md](dokumentation/PRUEFBERICHT.md) | Quellenabgleich, Konsistenz und technische Prüfungen |
| Gerätetest | [GERAETETEST-2026-12-17-mac.md](dokumentation/GERAETETEST-2026-12-17-mac.md) | Test auf MacBook und iPad (F15): Einrichtung, Ergebnisse, offene Punkte |
| Übergabe | [ARBEITSWEISE.md](dokumentation/ARBEITSWEISE.md) | Sicherer Ablauf zwischen Repository und laufender App |

**Inhaltsumfang:** 9 ort, 23 szene, 20 nsc, 34 erkenntnis, 18 gegenstand, 49 hinweis, 4 notiz, 1 ereignis, 1 karte.

## Lokal verwenden

Node.js und npm werden benötigt. Im Repository:

```powershell
node scripts/check.cjs
node scripts/render.cjs
cd app
npm ci
npm test
npm start
```

Zum Testen im Browser statt Electron: `npm run web`. Die neue App-Kopie nutzt ihren eigenen ignorierten Datenordner `app/data/`. Der hier dokumentierte Export enthält bewusst keinen echten Spielstand. Für bestehende Abenteuer immer „Aktualisieren“ mit Vorschau und Sicherung verwenden; niemals die laufende JSON-Datei überschreiben. Details in [ARBEITSWEISE](dokumentation/ARBEITSWEISE.md).

**Kein automatischer Live-Abgleich:** Dieses Repository enthält einen überprüfbaren Arbeitsstand, keinen Hintergrund-Sync zur lokalen App. Aktuell ausgelieferte App-Inhalte sind erst nach bewusster Übernahme geändert.
