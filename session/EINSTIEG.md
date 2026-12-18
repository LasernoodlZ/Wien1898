# Einstieg · Montag, 17. Oktober 1898

Stand 17.12.2026, Claude (Issue #20, F10); Einleitung und Einladung angeglichen am 18.12.2026 (Issue #27). Grundlage: Nicos bestätigte Einstiegsentscheidungen vom 17.12.2026 (siehe [ENTSCHEIDUNGEN](../dokumentation/ENTSCHEIDUNGEN.md)). **Wortlaute sind Vorschläge**; Details entstehen am Tisch. Realer Sitzungstermin: Freitag, 18.12.2026.

## Ablauf in fünf Schritten

1. **Am Morgen: die Einladung.** Jede der fünf Figuren erhält eine persönliche Nachricht der Familie Leitner, zugestellt passend zum Anfahrtsweg (etwa Bote oder Dienstmädchen). Genug Zeit zum Fertigmachen.
2. **Kurze Szenen zu Hause.** Je Figur ein, zwei Sätze: Wo erreicht sie die Nachricht, was tut sie gerade, woher kennt sie die Leitners? Ankunft gemeinsam oder einzeln, ganz nach Wunsch.
3. **Ankunft am Haus.** Vorlesetext aus [[Wohn- und Geschäftshaus Leitner]] (Feld „Vorlesetext“). Marianne öffnet und begrüßt; Leopold wartet in der Wohnstube.
4. **Warten auf alle.** Marianne bittet zum Platznehmen, bietet Tee an und sagt nur: „Bitte, lasst uns warten, bis alle da sind. Ich möchte es nur einmal erzählen müssen.“ Kein Sachgespräch vorher.
5. **Das Gespräch.** Leopold beginnt mit dem festen Einstieg unten, danach offenes Gespräch mit dem Spickzettel.

## Gemeinsame Einleitung und Einladung (angenommen 18.12.2026, Issue #27)

Beide Texte hat Nico am 18.12.2026 angenommen. Sie werden **nur an einer Stelle gepflegt**: in [kampagne/wien-1898.json](../kampagne/wien-1898.json). Sie ersetzen den früheren Wortlautvorschlag.

- **Vorlesetext zur gemeinsamen Einleitung:** Überblicksfeld „Vorlesetext zum Einstieg“ (`overview.einstiegstext`). In der App unter **Einstieg**, als Lesefassung am Anfang von [ABENTEUER.md](../kampagne/ABENTEUER.md).
- **Einladung der Familie Leitner:** Gegenstand `obj-einladung-leitner` mit dem Abschnitt „Brief“ (`hw-einladung-leitner`), [Lesefassung](../kampagne/texte/hinweis.md#hw-einladung-leitner). Die Anrede lautet „Liebe Freunde“. Eine individuelle Anrede ist am Tisch frei möglich.
- Die Einladung nennt **weder Tod noch Verschwinden**. Sie hat nichts mit der früheren Rabenau-Einladung an Emil (`obj-einladung`) zu tun.

**In der App:** Unter „Einstieg“ stehen Vorlesetext und Ablauf. Dazu kommen drei Knöpfe:
- „Spielertitel zeigen“ zeigt im Spielerfenster das Titelbild „Wien 1898 · Der Fall Leitner · 17. Oktober 1898“.
- „Einladung der Familie Leitner zeigen“ gibt genau diesen Gegenstand und den Brief frei und öffnet ihn im Spielerfenster.
- „Zur Sitzung“ setzt die laufende Sitzung fort.

Lesen und Öffnen der Seite geben nichts frei.

**Spielimpuls:** „Wo erreicht dich diese Nachricht, was tust du gerade – und wie machst du dich auf den Weg?“

## Stimmung (Szenengestaltung, kein historisches Wetter)

Ein kühler, feuchter Oktobermorgen. Gefallenes Laub klebt auf dem Pflaster, das Licht bleibt gedämpft, auf den Mänteln trocknen Regenflecken.

## Fester Einstieg (Leopold, Vorschlag)

> „Danke, dass ihr gekommen seid. Ihr alle kennt Emil und Hanna. Am Samstagabend waren Marianne und ich bei Bekannten eingeladen. Die beiden blieben zu Hause. Als wir zurückkamen, lag Emil tot in dieser Stube. Hanna war fort. Seitdem haben wir nichts von ihr gehört.
>
> Die Behörden waren gestern hier. Für sie ist die Sache klar, und nach Hanna suchen sie nicht so, wie wir es uns wünschen. Wir bitten euch: Findet Hanna. Und seht euch alles noch einmal mit eigenen Augen an, ohne fertiges Urteil.“

Danach übernimmt Marianne, wenn gefragt: „Was ihr braucht, bezahlen wir. Ihr dürft in ihre Zimmer gehen und mitnehmen, was euch weiterhilft.“

## Spickzettel fürs offene Gespräch

**Die Eltern erzählen offen, was sie wissen. Nichts Neues erfinden.**

| Gefragt nach … | Antwort (Hinweis) |
|---|---|
| Was ist passiert? | L01: eingeladen, zurück, Emil tot in der Stube, Johanna fort. Sie waren nicht dabei. |
| Und dann? | L03: sofort nach Doktor Reiter geschickt; er kam noch am Abend und kennt die Kinder seit Jahren. → Spur **Reiter** |
| Wie standen die Geschwister zueinander? | L02: gutes Verhältnis, auch mal Streit; Emil war Hannas erster Vertrauter. |
| Wo arbeiten die beiden? | Emil in seiner eigenen Buchbinderei, wo Franz Moser arbeitet → Spur **Buchbinderei**. Hanna in der Blumenhandlung Kern → Spur **Blumenhandlung**. |
| Wann habt ihr sie zuletzt gesehen? | Am Samstagabend, als sie zu den Bekannten aufbrachen; Emil und Johanna blieben zu Hause (L01). Danach keine gesicherte Sichtung. |
| Wann genau ist es passiert? | Während ihrer Abwesenheit am Samstagabend. Genaue Uhrzeit ist **SL-offen**; die Eltern wissen sie nicht. |
| Was sagt der Arzt? | Sie verweisen an Reiter. Seinen Befund gibt es nur bei ihm selbst (R01); die Eltern geben keine eigene medizinische Einschätzung. |
| Behörden, Leiche, Tatwaffe? | Die Behörden waren am Sonntag da und haben Emil und den Gegenstand mitgenommen; für sie ist der Fall klar. Welcher Gegenstand es war, ist **SL-offen**. Keine Behörden- oder Leichenschau-Nebenhandlung nötig. |
| Familienbesitz, Orte von früher? | G01 nur bei passender Frage oder sobald Gretes Zielangabe „Lindenhain“ fällt: das abgelegene Haus von Mariannes Eltern. In den Testrunden (#23) gab die SL G01 auf „Hatte sie einen Lieblingsort?“ und „Wohin könnte sie gehen?“, aber nicht auf „Wohin ist sie gegangen?“ (dort nur die Pfarre). Die Grenze ist schmal und bleibt SL-Ermessen. |
| Johannas Zimmer? | Keine Hinweise ausgearbeitet. Ordentlich beschreiben, nichts Schriftliches mit Zielort. Ob Kleidung fehlt, können die Eltern nicht sicher sagen. Nichts Neues erfinden. |
| Tür, Stube, Nachbarn? | Vorschlag aus den Testrunden: Tür nicht aufgebrochen, Stube aufgeräumt, keine Spuren. Nachbarn haben nichts Bestimmtes bemerkt. Keine Nebenhandlung nötig. |
| Leiche ansehen, Namen der Beamten? | Die Leiche ist bei den Behörden. Namen haben sich die Eltern nicht gemerkt; die Wachstube bestätigt nur, der Fall sei klar. |
| Warum habt ihr nicht selbst im Familienhaus nachgesehen? | Erst: Das selten genutzte Haus kam ihnen bei allem anderen nicht in den Sinn. Bei einfühlsamem Nachfragen: Sie wissen nicht, ob sie bereit sind, Johanna gegenüberzutreten, und haben Angst davor (Beschluss 17.12.2026, Issue #24). Kein Monolog. |
| Haben Sie schon gesucht? | Sie haben bereits in der Pfarre St. Severin nach Johanna gefragt (Beschluss 17.12.2026). |
| Kosten, Zimmer, Unterlagen | Auslagen werden übernommen; Emils und Johannas Zimmer dürfen durchsucht, relevante Unterlagen mitgenommen werden. |

**Die Eltern wissen nicht:** was in der Nacht genau geschah, etwas über das Wesen, über Falkenried oder Emils Schulden. Johannas Versuch, Reiter zu erreichen (L05), kennen sie nicht.

**Drei Startspuren** gleichwertig anbieten, keine Reihenfolge vorgeben: Buchbinderei, Blumenhandlung, Reiter.

## Figuren und Gruppe (bestätigt)

- Fünf Spieler, Deutsch, How to be a Hero. Fünf Vorlagen vorhanden, eigene Figuren erlaubt; Werte verteilt die Gruppe gemeinsam.
- Die Figuren kennen sich mindestens flüchtig, einzelne gut; genaue Beziehungen bei der Figurenwahl.
- Emil und Johanna kennen alle mindestens flüchtig; engere Beziehungen optional.

## Noch offen

Startzeit am Abend, tatsächliche Dauer, weitere Schauplatzprüfung (F11), technischer Test (F15/F16).
