# Entscheidungen und Quellenkonflikte

Stand 17.12.2026. Kategorien: **vorhanden** = in aktuellen Daten; **dokumentiert** = Beschluss laut datierter Notiz; **offen** = noch zu entscheiden; **Vorschlag** = nicht bestätigt.

## In den aktuellen Daten angelegt

- Fallname Wien 1898 · Der Fall Leitner. Emil und Johanna Leitner; Professorin Clara von Falkenried. Ältere Bezeichnungen Rabenau für die Geschwister oder Falkenburg nicht ungeprüft wieder einführen. Haus Rabenau bleibt eigener Schauplatz.
- Auftrag am übernächsten Morgen nach Emils Tod; ein voller Zwischentag liegt dazwischen.
- Tatortgegenstände und Leiche sind entfernt. Elternberichte, keine neue forensische Suche in der Wohnstube.
- Johannas Wesen und Falkenrieds Wesen sind unterschiedliche Individuen. Bindung erfordert Annahme; bloßes Sehen ist keine Zustimmung.
- Freiwilliges beiderseitiges Loslassen ermöglicht Heimkehr; Träne schützt beim Lösen. Gefangennahme und Tötung haben andere Folgen. Details siehe Konflikte/offene Regeln.
- Zwei miteinander verbundene Menschen sprechen das Fangritual; Träne im selben Raum, Boden, Öffnung nach unten.
- Johannas Reise erfolgt erst mittags; Großelternhaus späterer Rückzug, keine künstliche Sperre bei sinnvollen frühen Fragen.
- Gretes Nachricht ist ein zweiter Übermittlungsweg desselben Hinweises, keine zusätzliche unabhängige Quelle. App-Erinnerung übermittelt kein Wissen automatisch.
- Manuelle Kartenpositionen; Sichtbarkeit an Bekanntheit gekoppelt. Inventar und Handout-Abschnitte separat.

## K01 · Falkenrieds Kenntnisstand: in Repository abgeglichen, App-Übernahme offen

**Quelle A:** app/docs/auftraege/wien-fall-2026-12-16.md nennt Nicos Entscheidung vom 16.12.2026: Bindung bemerkt, verschwiegen, als Erschöpfung verharmlost, zur Beobachtung entlassen, weitere Untersuchung. Die Dokumentation behauptet entsprechende Änderungen an F06, Gegenstand, NSC, Redaktion und Überblick.

**Quelle B bei Bestandsaufnahme:** kampagne/wien-1898.json rev 98 enthielt den alten offenen Kenntnisstand in F06, nsc-prof und Übersicht.

**Abgleich am 17.12.:** Der bereits dokumentierte Beschluss wurde gezielt in der Repository-Inhaltsquelle wiederhergestellt: F06 als interne Auswertung, Gegenstand, beide NSC, Redaktion und Überblick. Es wurde keine neue Versuchstechnik festgelegt. F17 bleibt für den endgültigen Handout-Wortlaut offen. Die laufende App wurde nicht geändert; die historische Behauptung einer früheren App-Übernahme wird nicht bestätigt.

## K02 · Veraltete Technikstatussätze im Abenteuer

Überblick und Mittagsnotiz behaupten fehlende Karte beziehungsweise fehlendes Aufpoppen. Tatsächlich sind Karte und Ereigniseintrag vorhanden, die Umsetzung ist dokumentiert. F20 korrigiert nur die technischen Statussätze. Historische Auftragsdateien bleiben als historische Dokumente lesbar.

**Stand 17.12.2026:** Im Repository korrigiert (F20 erledigt, Auftrag von Nico im Projektthread). Betroffen: overview.verlauf, overview.notizen, hw-s09, notiz-ereignis-mittag. Übernahme in die laufende App steht noch aus.

## Offene Entscheidungen vor Freitag

| Thema | Aufgabe |
|---|---|
| Startzeit und Dauer des ersten Abends | F01 |
| Figurenwahl und Bögen am Tisch | F02, F03 |
| Weitere individuelle Bestätigung der importierten Entwürfe | F11 |

## Später offen

Exakte kosmische Ursache, Falkenrieds familiäre Schutzform, langfristige Verschmelzung, detaillierte Tatwaffe/Minutenwerte sowie zusätzlicher Zeuge hinter Reiters Praxis sind keine Voraussetzung für Freitag. Keine neuen Tatsachen vorwegnehmen.

## Beschlüsse ab jetzt protokollieren

Je Beschluss: Datum · Thema · Entscheidung im Wortlaut oder präziser Zusammenfassung · Ursprung · betroffene IDs · Übernahme in Repository · Übernahme in App · Prüfung. Eine Entscheidung und ihre technische Übernahme sind zwei getrennte Zustände.

## Beschlüsse vom 17.12.2026 · Träne und Obhut

**Ursprung:** Nicos ausdrückliche Bestätigung in diesem Chat.

1. Die Träne schützt Johanna nicht, wenn das noch an sie gebundene Wesen getötet wird. Johannas Tod durch Energierückfluss gilt auch bei korrekt bereitgelegter Träne. Keine zusätzliche Verbrauchs- oder Kapazitätsregel.
2. Falkenried kennt den Aufenthaltsort nur nach Mitteilung durch die Gruppe. Ohne diese Mitteilung kennt sie den Ort nicht. Es wird kein alternativer Informationsweg erfunden.
3. Nach Mitteilung kann Falkenried anbieten, Johanna in ihre Obhut zu nehmen und ihr zu helfen. Anreise und konkrete Reaktionen sind situationsabhängig; keine automatische Entführung oder Pflichtkampfszene.

**Repository:** Regeln in obj-traene, Grenze in hw-s04a, Ortswissen in nsc-prof, ort-land und notiz-zeit sowie Tötungsfolge im Überblick ergänzt. Lesefassungen aktualisiert.

**App:** Noch nicht übernommen.

**Leitungshilfen:** [SPIELLOGIK](../session/SPIELLOGIK.md), [FINALE](../session/FINALE.md), [HINWEISWEGE](../session/HINWEISWEGE.md). Wortlautvorschläge und zusätzliche Fundplatzierung bleiben als solche gekennzeichnet.

## Protokoll

- **18.12.2026 · App-Einstieg, Spielertitel und Leitner-Einladung (Issue #27).** Nico nimmt den Vorlesetext zur gemeinsamen Einleitung und den Wortlaut der morgendlichen Einladung an und beauftragt die Umsetzung in der App. Beide ersetzen ältere Einstiegsvorschläge und stehen nur in kampagne/wien-1898.json: overview.einstiegstext, overview.einstiegsablauf, öffentliche Titelangaben overview.spielertitel/-untertitel/-datum („Wien 1898“, „Der Fall Leitner“, „17. Oktober 1898“). Neu sind der Gegenstand obj-einladung-leitner und der Abschnitt hw-einladung-leitner („Brief“). Der Abschnitt ist als „Zum Einstieg zeigen“ markiert und hat bewusst keine Erkenntnis. Der Vorbereitungscheck nimmt solche Hinweise von der Erkenntnispflicht aus. Rabenau-Einladung (obj-einladung, hw-b04), Ritualtexte und Weltregeln sind unverändert. Leopold wartet weiter in der Wohnstube (Beschluss F10). Technische Umsetzung durch Claude, siehe CHANGELOG. Repository: übernommen. App: siehe Übernahmeprotokoll.
- **18.12.2026 · Schlussredaktion der Überlieferungen (Issue #26).** Nico beauftragt die Übernahme der redaktionellen Fassungen von ChatGPT/Codex, soweit keine neue Weltregel entsteht. Claude übernahm S02, S03, S04a, S04b, S05, H03, S06, F03, F04, F05 und F06 in kampagne/wien-1898.json. Eine Abweichung: S02 nennt den Aggressionsauslöser wie in SPIELLOGIK („mit Gewalt oder gegen den Willen des Menschen“). Ritualwortlaut zeichengleich. F06 ist jetzt spielbarer privater Fund (F17 erledigt), F10 unverändert. Spielerfelder für A03, A05, H02, F07; Markdown aus Spielertexten entfernt. Heller-Kundschaft bleibt offener Textpunkt (B18). Bericht und Textvergleich: session/SCHLUSSREDAKTION-UEBERLIEFERUNGEN-2026-12-18.md.
- **17.12.2026 · Restbeschlüsse nach der zweiten Generalprobe (Issue #24).** Nico: (1) Das geerbte Großelternhaus liegt abgelegen außerhalb Wiens; Gretes Beobachtung nennt „nach Lindenhain außerhalb der Stadt“; die Gruppe führt das mit dem Elternwissen (G01) zusammen. Keine Dorfbewohner-, Gasthaus- oder Fußspurquelle; Lindenhain bleibt Orts- und Richtungsangabe. (2) Die Eltern suchten nicht selbst, weil ihnen das selten genutzte Haus nicht in den Sinn kam und weil sie Angst haben, Johanna gegenüberzutreten (SL-Hintergrund, gestaffelt). (3) Johanna nennt auf Frage die Untersuchung bei Falkenried und die zunächst tröstliche Nähe; sie versteht nicht, was geschah. (4) Falkenried verweist für die Glasröhre auf Hellers Naturalienhandlung; SL-Hintergrund: Sie besorgt dort regelmäßig Materialien. Hellers Wissen bleibt unverändert. Unverändert: Kutscher zurückgestellt (F21), Herausgabe ohne Standortpflicht, Ortskenntnis nur nach Mitteilung, Träne, Loslassen, Sichtbarkeit, Aggression. Umsetzung durch Claude; Nachtests in session/testrunden/NACHTEST-24.md. Offener Textpunkt: Heller „kennt die Professorin nicht direkt“ (BEFUNDE B18).
- **17.12.2026 · Testrunden (Issue #23, Teil 2).** Keine neue Weltregel und keine neue Entscheidung. Claude setzte nur Leitungshilfen um: Spickzettel-Zeilen und G01-Beispiele in session/EINSTIEG.md, Hinweis „Heimkehr braucht keinen Spruch“ und Übergangshinweis zur Lücke Lindenhain ohne G01 in session/FINALE.md. Offene Vorschläge für Nico (B01, B05, B08, B09, B11 und Kleinigkeiten) in session/testrunden/BEFUNDE.md und ABSCHLUSSBERICHT.md.
- **17.12.2026 · Falkenrieds Herausgabe (Issue #23).** Nico bestätigt ausdrücklich die Empfehlung der ersten Generalprobe: Falkenried gibt Verfahren, Anwendungsunterlagen und das zugehörige Hilfsmittel (ihren Anhänger) mit, wenn die Gruppe ihre Hilfe annimmt. Sie fragt nach Johannas Aufenthaltsort, macht die Herausgabe aber nicht von dessen Mitteilung abhängig. Ersetzt die ältere Bedingung in F02/F03. Unverändert: Ortskenntnis nur nach Mitteilung, ohne Mitteilung kein Auftritt am Haus, Obhutsangebot mit plausibler Anreise, keine freiwillige Erklärung von Fang oder Transfer, Warnungen bleiben. Schließt Befund 1 der Generalprobe (#22). Betroffen: hw-f02 (Titel, Bedingung, Wortlaut), er-gegenleistung (Titel, Aussage), hw-f03 (Titel, Bedingung), nsc-prof, obj-nacht-prof, ort-falkenried, hw-f04 (Notiz). Repository: übernommen. App: offen.
- **17.12.2026 · Generalprobe (Issue #22).** Keine neue Weltregel. Redaktionelle Umsetzung der Befunde 2, 4, 5, 6 und SL-Fairnesshinweis zu Befund 3 (session/FINALE.md, session/EINSTIEG.md, ort-land, hw-g01, notiz-zeit, nsc-johanna, nsc-rabenau). Befund 1 (Falkenrieds Herausgabebedingung) als Widerspruch dokumentiert; Entscheidung siehe Issue #23. Bericht: session/GENERALPROBE-2026-12-17.md. Repository: übernommen. App: offen.
- **17.12.2026 · Abschließende Inhaltsbeschlüsse (Issue #21).** Nico im Vorbereitungsgespräch. *Allgemein:* aufrichtiges Gespräch öffnet die meisten Informationen, soziale Proben unterstützen, keine Pflichtprobe vor ehrlich angebotenen Kerninformationen. *Rabenau:* Einfluss über ausgesuchten Gästekreis, Diskretion; Emil geschätzter Gast, kein enger Freund; Johanna nie bei der Abendgesellschaft; Emil erzählte später vom bezahlten Angebot und freute sich, Spielschulden zu begleichen; nennt bei Vertrauen Falkenrieds Adresse. *Heller:* Kauf, bei glaubwürdigem Anliegen Leihgabe gegen Pfand. *St. Severin:* aufrichtiges Gespräch genügt für Konrads Hilfe. *Falkenried:* erst Termin in einigen Tagen, bei Erwähnung des Falls sofort; höflich, kontrolliert, bestimmt; beschönigt; geschwärzte Abschrift nur auf gezielte Fragen (vertrauliche Angaben, ihre Behauptung), Originale zurückgehalten; bietet Verfahren als Hilfe an, ohne Fang/Transfer zu nennen; gibt Anwendungsunterlagen mit; kannte Johanna vorher nur aus Emils Erzählungen. *Johanna/Wesen:* Abstand, Angst, Paranoia; Sichtbarkeit je Figur 70 % als vereinbarte Szenenregel, nach Erfolg dauerhaft, erneute Versuche erlaubt, Fähigkeitsbonus nicht beschlossen; Wesen körperlich anwesend, Aggression erst bei gewaltsamem Kappen; Loslassen ohne zwingenden Erfolgswurf. *Ausklang* bei den Leitners optional. *Kutscher* (F21) zurückgestellt. *Grete/Bote:* Familie hat bereits in der Pfarre gefragt; Grete meldet an die Eltern; abends Bote über tatsächlich besuchte Orte. *Bibliothekswegweiser:* normale Bestandskarte bei den Forschungsunterlagen. Betroffen: nsc-rabenau, hw-a02/a04/a05, raum-rabenau-salon, nsc-heller, hw-h02, nsc-konrad, hw-s02, nsc-prof, raum-falkenried-empfang, obj-nacht-prof, hw-f03, obj-abschrift und hw-f10 (neu), obj-versuch, obj-bibkarte, hw-f09, nsc-johanna, nsc-wesen, hw-g04, raum-land-stube, ereignis-grete-mittag, hw-s09, nsc-grete, nsc-marianne, nsc-kutscher, hw-g02, raum-kirchvorplatz. Repository: übernommen. App: offen.
- **17.12.2026 · Einstieg und Gruppe (F01/F02/F10/F14).** Nico per Issue #20: Fall darf mehrere Abende dauern, Abschluss am ersten Abend möglich. Fünf Spieler, Deutsch, ausschließlich How to be a Hero; fünf Vorlagen, eigene Figuren erlaubt, Werte verteilt die Gruppe gemeinsam. Figuren kennen sich mindestens flüchtig, Emil/Johanna kennen alle mindestens flüchtig. Persönliche Einladung der Leitners am Morgen, nur dringende Bitte um Hilfe (kein Tod, kein Verschwinden). Kurze Anfangsszenen zu Hause; Marianne begrüßt, Leopold wartet in der Wohnstube; Sachgespräch erst, wenn alle fünf da sind. Eltern erzählen offen, was sie wissen. Auslagen übernommen; Zimmer dürfen untersucht, Unterlagen mitgenommen werden. Fester Einstieg plus knapper Spickzettel, keine Durchskriptung. Offen: Startzeit, tatsächliche Dauer. Umsetzung: session/EINSTIEG.md, session/abendplan.md, overview.gruppe/regelwerk.
- **17.12.2026 · Proben.** Nico per Issue #20: Bei sinnvollem Vorgehen sind wichtige Informationen zugänglich; gewöhnlicher Fehlschlag blockiert nicht; deutlich misslungenes Vorgehen kann den unmittelbaren Zugang erschweren, Nico entscheidet spontan. Nicht beschlossen: feste Schwellen, Patzerfolgen, neue Würfelmechanik. Umsetzung: session/PROBENVORSCHLAEGE.md und Feld `proben` von 13 Szenen (Vorschläge).
- **17.12.2026 · Spielinterne Datierung.** Nico/Codex per Issue #19 (Wahl des Spieltags an Codex delegiert, Herbststimmung gewünscht): Spielbeginn Montagmorgen, 17. Oktober 1898, Wien. Emils Tod Samstagabend, 15. Oktober (D−2); Zwischentag Sonntag, 16. Oktober (D−1); Rabenau-Einladung Donnerstag, 29. September 1898, halb acht Uhr. Relative Zeichen D−n = Kalendertage vor dem 17.10. Kein Versuchsdatum festgelegt. Getrennt vom realen Sitzungstermin Freitag, 18.12.2026. Betroffen: hw-b03, hw-k04, hw-r02, hw-b04, obj-heft, notiz-zeit, overview.aufhaenger, overview.ton. Repository: übernommen. App: offen.
- **17.12.2026 · Zweiter Heimkehrzugang (F07).** Nico per Issue #17: Zweiter Zugang zum Heimkehrwissen bei Heller als alte Herkunftsnotiz aus einem Nachlass, leicht zugänglich beim Betrachten oder Besprechen der Glasröhre, ohne Kaufzwang. Heller hält den Inhalt für Volksglauben. Ersetzt den Bibliotheksvorschlag hw-f04b. Betroffen: obj-herkunft, hw-h03 (neu), nsc-heller, er-heimkehr. Repository: übernommen. App: offen.
- **17.12.2026 · Platzhalter (F09).** Nico im Projektthread: Dorfname frei wählbar, nahe Wien, etwa zwei Kutschenstunden; Hausnummern wie historisch üblich (Wien nummerierte seit 1862 straßenweise). Umsetzung durch Claude: Dorf Lindenhain im Wienerwald, Absetzpunkt Wegkapelle am Dorfrand; Rabenau Wien IV., Wohllebengasse 9; Falkenried Wien XIII., Gloriettegasse 21; Heller Burggasse 38; Einladung „Donnerstag, halb acht Uhr“; Spielschuld „bis Monatsende“, Unterschrift „E. Leitner“; Etikett „Nr. 1147 · 4 fl. 50 kr.“. Betroffen: hw-b04, hw-a03, hw-a05, hw-s06, hw-s07, hw-s09, hw-h02, hw-f07, hw-g02, er-land, nsc-konrad, nsc-grete, nsc-kutscher, nsc-johanna, nsc-wesen, ort-land, notiz-zeit, notiz-ereignis-mittag, ereignis-grete-mittag. Repository: übernommen. App: offen. Spielschuld A03: 1.000 Gulden (Nico, 17.12.2026). Dorf Lindenhain von Nico bestätigt.
