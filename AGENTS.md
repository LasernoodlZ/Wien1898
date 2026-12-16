# Zusammenarbeit an Wien 1898

Lies zuerst README.md, dokumentation/PROJEKTSTAND.md, dokumentation/ENTSCHEIDUNGEN.md und planung/AUFGABEN.md. Die datierte Bestandsaufnahme ist keine pauschale Kanonbestätigung aller importierten Entwürfe.

- Antworte und dokumentiere auf Deutsch.
- Erfinde keine beschlossenen Fakten, Termine, Adressen, Geldbeträge oder Weltregeln. Kennzeichne Vorschläge und offene Entscheidungen.
- Priorisiere die Spielbarkeit am 18.12.2026; P2-Arbeiten erst danach.
- Stabile IDs erhalten. Hinweise, Erkenntnisse und Gegenstände nicht zusammenwerfen.
- kampagne/wien-1898.json ist die strukturierte Inhaltsquelle dieses Repos. Lesefassungen mit node scripts/render.cjs erzeugen.
- planung/aufgaben.json ist die Aufgabenquelle. Statuswerte: offen, in_arbeit, blockiert, erledigt, zurueckgestellt. Änderungen ebenfalls rendern.
- Nach Inhaltsänderungen node scripts/check.cjs ausführen. App-Logikänderungen zusätzlich mit npm test in app prüfen.
- Vor App-Arbeit auch app/CLAUDE.md und app/docs/DATENMODELL.md lesen.
- Live-Daten, PINs, Tokens, Sicherungen und echte Sitzungsprotokolle nicht committen.
- Im Original C:/Users/walch/Spielleiter nicht automatisch schreiben. Übernahme nur über die App-Schnittstellen mit Sicherung und Konfliktprüfung.
- Fortschritt, Erkenntnis und Spielerfreigabe getrennt halten. Öffnen und Nachschlagen geben nichts frei.
- Kritische Quellenwidersprüche als Konflikt dokumentieren; weder alte Notiz noch Export stillschweigend zur einzig gültigen Entscheidung machen.
- Erledigt nur bei überprüfbaren Abnahmekriterien markieren. Zeitstempel und Quellen bei Statusänderungen ergänzen.
- Historische Unterlagen in app/docs können veraltet sein. Neue Bestandsaufnahme und tatsächlich geprüfter Stand sind maßgeblich; Geschichte der Dokumente erhalten.
- Das Repository ist öffentlich und enthält Spielleitungsgeheimnisse. Keine realen persönlichen Daten ergänzen.
