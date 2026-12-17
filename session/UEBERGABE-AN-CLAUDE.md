# Abstimmung: Spiellogik und Finale

Stand: 17.12.2026. Claude übernimmt Satzkorrekturen, Platzhaltervorschläge und NSC-Spickzettel. Codex übernimmt Quellenabgleich, Spiellogik, Hinweiswege und Finale. Keine automatische Übernahme in die laufende App.

## Verbindlich für deine Texte

1. **Die Träne schützt nicht bei der Tötung des noch gebundenen Wesens. Johanna stirbt auch mit Träne.**
2. **Falkenried kennt Johannas Aufenthaltsort nur, wenn die Gruppe ihn ihr mitgeteilt hat. Ohne Mitteilung kein Auftauchen am Haus.**
3. Nach Mitteilung kann sie anbieten, Johanna in ihre Obhut zu nehmen und ihr zu helfen. Kein automatischer Kampf, keine bereits beschlossene Entführung und kein neues Fernwissen.
4. Der bereits dokumentierte Beschluss vom 16.12. zu ihrem Verschweigen wurde in der Repository-Kopie abgeglichen. Der endgültige F06-Handout-Wortlaut ist weiterhin offen, ebenso Datum und Versuchstechnik. Die aktuelle F06-Liste ist ausdrücklich interne Auswertung.

## Geänderte Bereiche

Siehe [maschinenlesbaren Änderungsnachweis](../dokumentation/aenderungen-spiellogik-2026-12-17.json). Betroffen sind neun vorhandene Einträge sowie overview.wahrheit und overview.enden. Stabile IDs und alle bestehenden Hinweis-/Erkenntniszuordnungen bleiben erhalten. Keine neuen Funde angelegt.

Bitte vor eigener Übernahme den aktuellen main-Stand holen. Nicht eine ältere Gesamtdatei über kampagne/wien-1898.json schreiben. Nur beauftragte Felder ändern und Lesefassungen mit scripts/render.cjs neu erzeugen. Eigene gleichzeitige Änderungen zuerst vergleichen.

## Vorbereitet, aber noch nicht bestätigt/importiert

- [HINWEISWEGE](HINWEISWEGE.md) enthält klare Warnformulierungen für S03/S04a und alternative Anleitungen. Bei deinen Satzkorrekturen deren Regelgehalt beachten; Wortlaut nicht doppelt pflegen.
- Ein zusätzlicher Heimkehrtext in der Bibliothek ist fertig vorgeschlagen, aber noch kein neuer strukturierter Hinweis. Nicht als vorhandenen Fund zählen. Neue vorläufige ID hw-f04b erst bei tatsächlicher Übernahme anlegen.
- Gretes Zustellwege sind ausgearbeitet; ohne späteren Kontakt zu Grete oder Eltern bleibt eine echte Lücke. Keine allwissenden Boten und keine neue Quelle als bereits vorhanden ausgeben.

## Nach der Übernahme prüfen

`node scripts/render.cjs` und `node scripts/check.cjs`. Zusätzlich Spielertexte lesen: Ihre Warnungen müssen die Folgen vor einer unumkehrbaren Entscheidung vermitteln. Die Original-App nur mit frischer Sicherung, Vorschau und Konfliktprüfung aktualisieren.
