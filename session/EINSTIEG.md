# Einstieg · Montag, 17. Oktober 1898

Stand 17.12.2026, Claude (Issue #20, F10); Einleitung und Einladung 18.12.2026 (Issue #27). Grundlage: Nicos bestätigte Einstiegsentscheidungen vom 17.12.2026 (siehe [ENTSCHEIDUNGEN](../dokumentation/ENTSCHEIDUNGEN.md)). **Wortlaute sind Vorschläge**; Details entstehen am Tisch. Realer Sitzungstermin: Freitag, 18.12.2026.

## In der App

Ansicht **Einstieg** (Seitenleiste unter „Überblick“; auch aus „Sitzung leiten“ erreichbar): Vorlesetext und Ablauf nur für die SL, dazu „Spielertitel zeigen“, „Einladung zeigen“, „Karte zeigen“, „Fundstücke zeigen“ und „Zur Sitzung“. Öffnen der Ansicht und „Zur Sitzung“ ändern nichts; nur „Einladung zeigen“ gibt die Leitner-Einladung samt Brief frei (Issue #27).

## Ablauf

0. **Gemeinsame Einleitung vorlesen** (unten). Dabei kann das Spielerfenster das Titelbild „Wien 1898 · Der Fall Leitner · 17. Oktober 1898“ zeigen.
1. **Am Morgen: die Einladung.** Jede der fünf Figuren erhält die Nachricht der Familie Leitner persönlich überbracht (etwa Bote oder Dienstmädchen). In der App „Einladung zeigen“. Genug Zeit zum Fertigmachen.
2. **Kurze Szenen zu Hause.** Je Figur ein, zwei Sätze. Impuls: „Wo erreicht dich diese Nachricht, was tust du gerade – und wie machst du dich auf den Weg?“ Ankunft gemeinsam oder einzeln, ganz nach Wunsch.
3. **Ankunft am Haus.** Vorlesetext aus [[Wohn- und Geschäftshaus Leitner]] (Feld „Vorlesetext“). Marianne öffnet und begrüßt; Leopold wartet in der Wohnstube.
4. **Warten auf alle.** Marianne bittet zum Platznehmen, bietet Tee an und sagt nur: „Bitte, lasst uns warten, bis alle da sind. Ich möchte es nur einmal erzählen müssen.“ Kein Sachgespräch vorher.
5. **Das Gespräch.** Leopold beginnt mit dem festen Einstieg unten, danach offenes Gespräch mit dem Spickzettel.

## Gemeinsame Einleitung (Vorlesetext, angenommen)

Von Nico am 18.12.2026 angenommen (Issue #27). **Maßgeblich ist `overview.einstiegtext` in kampagne/wien-1898.json**; dies ist eine Abschrift, die `node scripts/check.cjs` auf Gleichheit prüft. Änderungen nur in der Inhaltsquelle und dann hier nachziehen.

> Wien, Montagmorgen, der 17. Oktober 1898.
>
> In den Straßen steht noch die Feuchtigkeit der vergangenen Nacht. Die ersten Wagen ziehen dunkle Spuren über das Pflaster. Ein Pferd schnaubt, irgendwo schlägt eine Ladentür gegen ihren Rahmen. Aus einer Bäckerei dringt warme Luft auf die Straße; sie riecht nach Brot und dem Holzfeuer im Ofen.
>
> Wien ist längst wach.
>
> In den Kaffeehäusern werden Zeitungen auseinandergefaltet. Man spricht über Geschäfte, über Politik und über Menschen, die gerade nicht am Tisch sitzen. Hinter den Schaufenstern richten Händler ihre Waren aus. In den Werkstätten beginnt die Arbeit, während in den oberen Stockwerken noch jemand versucht, ein paar Minuten Schlaf zu gewinnen.
>
> Es ist eine Stadt, in der ein guter Name Türen öffnen kann. Eine Empfehlung, ein erwiesener Gefallen, eine Bekanntschaft aus besseren Tagen. Wer Hilfe braucht, muss wissen, an wen er sich wenden kann.
>
> Ihr habt euch hier ein Leben aufgebaut. Einen Beruf, Menschen, auf die ihr euch verlasst, und Dinge, die euch beschäftigen. Manche von euch kennen einander gut. Andere sind sich bisher nur gelegentlich begegnet. Die Namen und Gesichter sind euch vertraut.
>
> Eine Verbindung habt ihr alle gemeinsam: die Familie Leitner.
>
> Leopold, den Tuchhändler, und seine Frau Marianne kennt ihr als Menschen, bei denen ein Besuch selten ohne ein Gespräch und eine Einladung zum Bleiben endet. Auch ihre Kinder, Emil und Johanna, sind euch bekannt. Vielleicht verbindet euch eine Freundschaft. Vielleicht erinnert ihr euch an ein gemeinsames Essen oder eine Unterhaltung, die länger dauerte als geplant.
>
> An diesem Morgen erreicht euch eine Nachricht aus ihrem Haus.
>
> Sie ist persönlich überbracht worden. Der Umschlag ist schlicht, das Papier sorgfältig gefaltet.
>
> Noch bevor ihr ihn öffnet, erkennt ihr, von wem er kommt.

## Die Einladung (Wortlaut, angenommen)

Von Nico am 18.12.2026 angenommen (Issue #27); ersetzt den früheren Vorschlag „Lieber Freund …“. **Maßgeblich ist der Spielertext von `hw-einladung-leitner`** (Gegenstand `obj-einladung-leitner`, Abschnitt „Brief“); Abschrift, von check.cjs geprüft.

> Liebe Freunde,
>
> bitte verzeiht, dass wir Euch so unvermittelt um Eure Zeit bitten.
>
> Eine ernste Angelegenheit bedrückt unsere Familie. Wir möchten sie Euch persönlich anvertrauen und bitten Euch deshalb, noch heute Vormittag zu uns zu kommen, sobald es Euch möglich ist.
>
> Wir wenden uns an Euch, weil wir Eurem Urteil und Eurem guten Herzen vertrauen. Eure Anwesenheit würde uns viel bedeuten.
>
> In herzlicher Verbundenheit
> Marianne und Leopold Leitner

Nur eine dringende Bitte um Hilfe: **kein Tod, kein Verschwinden, keine Verbindung zu Rabenau.** Gruppenanrede; eine individuelle Anrede je Figur ist am Tisch frei möglich. Nicht verwechseln mit der früheren Rabenau-Einladung an Emil (`obj-einladung`).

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
