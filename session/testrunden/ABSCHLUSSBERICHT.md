# Abschlussbericht Testrunden #23

Stand 17.12.2026, Claude. Sechs natürliche Läufe (T01 bis T06), eine Regression (R1), zwei Stressvarianten (V1, V2) und zwei Nachtests (N1, N2). Methode und Grenzen: [README](README.md). Einzelbefunde: [BEFUNDE](BEFUNDE.md).

**Keine Aussage über echte Spielende.** Getestet wurde, ob die Wege mit Spielerwissen nachvollziehbar sind und wo die SL improvisieren muss.

## Kurzliste

### Bereit
- Falkenrieds Herausgabe nach dem Beschluss aus #23: Unterlagen und Anhänger auch ohne genauen Ort (V2), kein Auftritt ohne Mitteilung (T04, V2), keine Geheimtextlecks aus F10.
- Geschützte freiwillige Heimkehr mit Träne, ohne Pflichtwurf und ohne Kampf (R1, Nachtest N2).
- Fairer Aufschub ohne Schutzwissen und ohne erfundene Todesfrist (T01, R1).
- Aggression erst beim gewaltsamen Kappen; Festhalten, Angst und Türaufbrechen reichen nicht (T06, V1). Wirkung auch auf Figuren, die die Gestalt nicht sehen (V1).
- Sichtbarkeit 70 % pro Figur mit echten Würfen; Erfolg und Fehlschlag in derselben Gruppe spielbar (T01, R1, V2).
- Frühe Ankunft: Haus leer, kein Ausschluss, Wegkreuzung, zweite Fahrt über Gretes Beobachtung (T01).
- Heller: Leihe gegen Pfand, Herkunftsnotiz ohne Kauf, keine Magiekenntnis (R1).
- Erkennbares Ende durch den Vorlesetext FINALE 4A (R1).

### Korrigiert (in diesem Commit, sichere Leitungshilfen ohne neue Weltregel)
- EINSTIEG: Beispiele zur G01-Grenze; Zeilen zu Johannas Zimmer, Tür/Stube/Nachbarn, Leiche und Beamten (B02 bis B04). Erneut geprüft in N1.
- FINALE: Hinweis „Heimkehr braucht keinen Spruch“ (B06). Erneut geprüft in N2, bestanden.
- FINALE „Frühe Ankunft“: bekannte Lücke B01 mit Übergangslösung aus vorhandenem Material (Grete bittet, die Familie zu informieren).

### Benötigt Nicos Entscheidung

*Stand vor Issue #24. Punkte 1 bis 5 sind inzwischen entschieden, siehe Nachtrag unten.*
1. **B01 (hoch):** Wie findet eine Gruppe ohne G01 das Haus in Lindenhain? Vorschläge: Grete verweist auf die Familie, Dorfbewohnerin kennt das Haus, oder Kutscher (F21) wieder aufnehmen.
2. **B05:** Warum haben die Eltern nicht selbst im Haus nachgesehen? Ein Satz genügt.
3. **B08:** Was erzählt Johanna über den Beginn der Bindung, nennt sie die Untersuchung?
4. **B09:** Woher bekommt eine Gruppe im Falkenried-Weg die Glasröhre?
5. **B11:** Kutscher: kurze Absage-Zeile oder F21 wieder aufnehmen.
6. **B06-Zusatz:** Muss die gebundene Person beim Fangritual eine der beiden Sprechenden sein?
7. Kleinigkeiten: Abfahrtszeit der Eltern (B15), weitere Elternantworten (B17), Adressbuch als Weg zu Falkenried (B10).

### Praktisch noch zu testen
- Echte Probe am Tisch mit Menschen (F15/F16): Tempo, Gruppendynamik, Verständlichkeit der Vorlesetexte.
- App und Geräte; in diesen Testrunden wurde die App nicht benutzt und nicht verändert.
- Botenfall: Gretes Bote und der Abendbote der Eltern (hw-s09, ereignis-grete-mittag). Kein Lauf löste ihn aus, weil alle Gruppen Grete selbst trafen oder zu den Eltern zurückkehrten.
- Kampf mit Werten und Schaden: nicht festgelegt, daher nicht ausgewürfelt.
- Erneuter Sichtbarkeitsversuch nach Fehlschlag: erlaubt, aber in keinem Lauf gewählt.

## Nachtrag Issue #24 (17.12.2026)

Nico hat B01, B05, B08 und B09 entschieden und B11 (Kutscher zurückgestellt) bestätigt. Umgesetzt in den Abenteuerdaten und SL-Hilfen; Nachtests N3 bis N6 in [NACHTEST-24](NACHTEST-24.md).

- **Bereit:** Gretes Zielangabe plus Rückfrage bei den Eltern (N3), Botenweg ohne Rückkehr (N4), Heller-Verweis im Falkenried-Weg (N5), Johannas Anfangsbericht ohne Geheimwissen (N6).
- **Bleibt offen:** Wer die Eltern nie fragt, hat nur den Ortsnamen (bewusst, keine Dorfquelle). Kleinigkeiten B10, B15, B17, B18 (Heller kennt Falkenried „nicht direkt“).
- **Nicht praktisch geprüft:** die zweite Ebene der Elternantwort (B05).
- Reisezeiten geprüft: „etwa zwei Kutschenstunden“ (F09) passt zu Abfahrt mittags und Ankunft am frühen Nachmittag. Kein Widerspruch gefunden.

## Abdeckung der Pflichtfälle

| Fall aus #23 | Wo | Ergebnis |
|---|---|---|
| Buchbinderei bzw. Blumenhandlung ausgelassen | keiner | Alle Gruppen besuchten beide. Nicht natürlich aufgetreten; R1 kam ohne Rabenau und Falkenried zur Heimkehr. |
| Kirche früh, spät, gemieden | T01 (früh), R1 (erst Tag 2), T02, T04 | Alle Reihenfolgen spielbar. |
| Direkte Frage nach Familienbesitz, Haus leer, Wegkreuzung, erneute Fahrt | T01, R1 | Bestanden. |
| Nicht zu den Eltern zurück, Bote | T03, T05 | Stillstand ohne G01 (B01). Botenfall selbst nicht ausgelöst. |
| Falkenried ohne Zieladresse, Herausgabe | V2 | Bestanden. |
| Ort nicht mitgeteilt / ungenau | T04, V2 | Kein Auftritt. Ort konkret mitgeteilt: nur Logikprüfung (unten). |
| Geschwärzte Abschrift vs. Originale | T04, V2 | F10 auf gezielte Frage, Originale verweigert, keine Schuldbehauptung aus Schwärzungen. |
| Heller Leihe, Notiz, keine Magie | R1 | Bestanden. |
| Sichtbarkeitswürfe, Unsichtbarkeit ohne Schutz | T01, R1, T06, V1, V2 | Bestanden; späterer Versuch nicht gewählt. |
| Finale ohne Beweiskette und Schutzwissen | T01 | Fairer Aufschub. |
| Freiwillige geschützte Heimkehr, fehlende Zustimmung | R1, N2 | Bestanden, kein Pflichtkampf. |
| Gefangennahme altes Original vs. Falkenrieds Exemplar | V2 (abgelehnt) | Nur Logikprüfung. |
| Unvorbereitete Lösung, Angriff, Unterbrechung | V1 | Abwehr ja, Tötung nicht versucht; Rest Logikprüfung. |
| Aggression erst beim Kappen | T06, V1 | Bestanden. |
| Soziale Proben, Vertraulichkeit | T06, T04 | Drohung erschwert Zugang, Entschuldigung öffnet ihn; kein Wahrheitszauber. Beichtgeheimnis nicht angefragt, nicht getestet. |

## Logikprüfungen ohne Spiel

Gegen session/SPIELLOGIK.md (Tabelle „Die drei Ausgänge“, Abschnitt „Träne und Fangritual“), hw-s04a, hw-s05 und hw-f03 geprüft. Die Quellen sind in sich stimmig.

| Fall | Folge laut Quelle | Spielerwissen dazu |
|---|---|---|
| Gebundenes Wesen getötet | Johanna stirbt, auch mit Träne | Warnung in hw-s04a; ohne diese Quelle weiß die Gruppe es nicht. FINALE „Fairness ohne Warnwissen“: SL klärt vor unumkehrbarer Handlung die Absicht (in V1 angewandt). |
| Fang mit altem Nachtgeflecht | Wesen bleibt am mobilen Anhänger, Johanna mit Träne unversehrt | Nachtgeflecht und Spruch aus hw-s05. |
| Fang mit Falkenrieds Exemplar | Transfer in ihre Infrastruktur | Falkenried erklärt den Transfer nicht freiwillig; die Gruppe kann den Unterschied nur durch Vergleich mit dem Original ahnen. |
| Fang ohne Träne | dauerhafter Seelenschaden; ohne Absicherung greift das Wesen die Sprechenden an | Nur aus den Texten, die die Gruppe gelesen hat (hw-s05, hw-f03); im Test nicht gesondert geprüft. |
| Unterbrochene Anwendung | SL-Entscheidung, keine Zahlenregel | Restlücke, bewusst offen. |
| Ort konkret an Falkenried | Hilfsangebot mit plausibler Anreisezeit, kein sofortiges Erscheinen | Nicht gespielt. |

## Was technisch vor dem echten Abend aussteht

- Nicos Entscheidungen oben, danach render und check.
- F15/F16: Geräte- und Gruppentest.
- F24: Ausweichmaterial außerhalb der App drucken oder lesbar halten.
- Keine Änderung an App, Spielständen, Freigaben oder Geräten in dieser Testrunde.
