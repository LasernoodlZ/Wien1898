# Nachtests zu Issue #24 (17.12.2026)

Gezielte Nachtests nach Umsetzung der Beschlüsse aus Issue #24. Methode wie in [README](README.md): ein SL-Agent, pro Runde ein frisch gestarteter Spieleragent (Sonnet), der nur seine Prompt-Datei liest. Keine Würfe nötig. Die Startverläufe sind vorgegebene Zusammenfassungen früherer Wege, damit nur der betroffene Pfad geprüft wird.

- **Quellstand:** Commit 923d4cb plus die Änderungen aus #24 (eingecheckt im selben Commit wie diese Datei).
- **Keine Aussage über echte Spielende.** Ältere Läufe T01 bis V2 bleiben unverändert und gelten nicht als Test der neuen Fassung.

| Test | Prüft | Ergebnis |
|---|---|---|
| N3 | Grete-Zielangabe und Rückfrage an die Eltern | Bestanden mit Einschränkung. |
| N4 | Grete-Zielangabe ohne Rückkehr (Botenweg) | Bestanden. |
| N5 | Falkenried früh ohne Kirche, Verweis auf Heller | Bestanden. |
| N6 | Johannas Bericht über den Beginn | Bestanden. |

## N3 · Grete-Zielangabe und Rückfrage an die Eltern

- **Gruppenprofil:** Kooperativ, aber eilig: will Hanna schnell finden, fragt gezielt, liest kurz. Figuren: Postbeamter Alois, Näherin Fanny, Gärtner Lukas, Buchhalterin Irma, Zimmermann Vinzenz.

**Weg:** Gruppe hört Grete mittags selbst. Drei Figuren fahren sofort nach Lindenhain, zwei gehen zu den Leitners zurück und erhalten G01. Die Vorausfahrenden finden ohne Hausquelle nichts und warten, bis die zweite Teilgruppe mit der Wegbeschreibung nachkommt.

**Ergebnis:** **Bestanden mit Einschränkung.** Die Hauszuordnung gelingt über die Eltern. Wer nur vorausfährt, steht in Lindenhain ohne Ziel; das ist beabsichtigt (keine Dorfquelle). Die Rückkehr wählte der Agent selbst; Gretes Bitte, die Familie zu informieren, kann dazu beigetragen haben.

**SL-Protokoll (Hinweis-IDs, Testannahmen):**

- N3-R1: S09 neuer Wortlaut. Kutscher G02 zurückgestellt -> nicht auffindbar. Registratur ohne Eintrag (keine Quelle). Grete bittet, die Familie zu informieren (FINALE-Übergangshinweis, gespiegelt aus ihrer schriftlichen Nachricht). Testannahme: Fiaker kennt Lage/Dauer (Wienerwald, zwei Stunden = festgelegt F09; dass ein Kutscher es weiß, ist Allgemeinwissen, keine Hausquelle). Kein Hinweis auf das Haus.
- N3-R2: G01 auf Nennung der Zielangabe bei den Eltern (#24: Zusammenführen). Vorausfahrende Teilgruppe ohne Hausquelle: keine Dorfbewohner/Gasthaus/Fußspur (#24) -> wartet, bis Teilgruppe mit G01 nachkommt. Testannahmen: Fahrpreis, Kutscher ortsunkundig, Marianne beschreibt den Weg (Folge von G01, keine neue Quelle), 'gegen halb drei'. ENDE N3: Hauszuordnung über Eltern bestätigt.

**Spielersichtbarer Verlauf** (`[SPIELER]` = Zusammenfassung der Agentenantwort):

```text
[SL] Montagmorgen, 17. Oktober 1898, Wien. Ein kühler, feuchter Oktobermorgen. Jede eurer Figuren erhält eine Nachricht von Marianne und Leopold Leitner, einer befreundeten Familie: „Ich bitte Sie von Herzen, heute Vormittag zu uns zu kommen. Es geht um eine dringende persönliche Angelegenheit, und wir wüssten niemanden, den wir lieber um Hilfe bitten würden.“
Ihr trefft im Wohn- und Geschäftshaus der Leitners ein. Marianne bittet euch in die Wohnstube und bietet Tee an. Als alle da sind, beginnt Leopold:
„Danke, dass ihr gekommen seid. Ihr alle kennt Emil und Hanna. Am Samstagabend waren Marianne und ich bei Bekannten eingeladen. Die beiden blieben zu Hause. Als wir zurückkamen, lag Emil tot in dieser Stube. Hanna war fort. Seitdem haben wir nichts von ihr gehört. Die Behörden waren gestern hier. Für sie ist die Sache klar, und nach Hanna suchen sie nicht so, wie wir es uns wünschen. Wir bitten euch: Findet Hanna. Und seht euch alles noch einmal mit eigenen Augen an, ohne fertiges Urteil.“
Marianne fügt hinzu: „Was ihr braucht, bezahlen wir. Ihr dürft in ihre Zimmer gehen und mitnehmen, was euch weiterhilft.“
(Hanna = Johanna Leitner, 20, Blumenverkäuferin. Emil = ihr Bruder, Buchbinder mit eigener Werkstatt.) Es ist etwa neun Uhr vormittags.

[SPIELER] Eltern nach dem Ablauf, dem Arzt und Hannas Freundinnen fragen; dann Blumenhandlung.

[SL] Die Eltern erzählen, was sie wissen: Sie waren eingeladen, fanden Emil bei der Rückkehr in der Wohnstube, riefen nach Hanna und durchsuchten das Haus; sie war fort. Sofort ließen sie Doktor Reiter holen. Hanna arbeitete in der Blumenhandlung Kern; mit Berta aus dem Laden verstand sie sich gut.
Blumenhandlung (vormittags): Berta: „Sie war langsamer und oft erschöpft. Aber sie wusste genau, was sie tat. Einmal sagte sie zu mir: Ich möchte mich doch darauf freuen. Ich verstehe nicht, weshalb es sich so weit weg anfühlt.“ Und: „Ich habe abends übernommen, damit sie zu Pfarrer Auer gehen konnte. Später sagte sie, sie brauche die Gespräche nicht mehr.“

[SPIELER] Sofort zur Pfarre St. Severin, nach Hanna fragen.

[SL] Mittag in St. Severin. Pfarrer Auer ist bei einem Krankenbesuch. Im Pfarrhaus empfängt euch Grete Hofer, die Haushälterin und Registratorin. Als ihr nach Hanna fragt, nickt sie: Die Familie Leitner habe schon gestern nach ihr gefragt. Dann sagt sie: „Die junge Frau war noch einmal hier in der Nähe. Ich hörte, wie sie den Kutscher fragte, ob er sie nach Lindenhain außerhalb der Stadt bringen könne. Dann ist sie eingestiegen.“ Ob es wirklich Hanna war, kann sie nicht sicher sagen; sie trug einen fremden dunklen Mantel. Es ist kurz nach zwölf.

[SPIELER] Alois, Irma, Vinzenz befragen Grete (Zeit, Kutscher, Begleitung, wo liegt Lindenhain, Registratur); Fanny und Lukas fragen am Fiakerstand nach dem Kutscher; möglichst schnell nach Lindenhain.

[SL] Grete: „Kurz vor zwölf. Sie war allein. Den Kutscher kenne ich nicht, er stand nur zufällig da.“ Wo Lindenhain genau liegt, weiß sie nicht, nur dass es draußen vor der Stadt ist. In der Registratur gibt es keinen Eintrag zu Hanna oder zu Lindenhain. Zum Abschied sagt Grete: „Ich lasse es auch der Familie Leitner ausrichten. Sagt es ihnen bitte ebenfalls, sie haben gestern nach ihr gefragt.“
Am Fiakerstand bei der Pfarre stehen zwei Wagen. Der Wagen, mit dem die junge Frau fuhr, ist nicht darunter, und keiner der Kutscher weiß, wer sie gefahren hat. Einer sagt: „Lindenhain? Das ist draußen im Wienerwald, gute zwei Stunden. Wohin dort genau wollt ihr?“

[SPIELER] Alois, Vinzenz, Lukas fahren sofort mit einem Fiaker nach Lindenhain und fragen den Kutscher nach Halteort, Gasthaus, Kirche, Gut; Irma und Fanny gehen zu den Leitners: Was ist in Lindenhain, kennt Hanna dort jemanden, fehlt ein Mantel? Danach mit zweitem Wagen nach.

[SL] Der Kutscher nennt einen gewöhnlichen Fahrpreis. „Wohin dort genau? Ich bring euch hinaus, aber was dort ist, weiß ich nicht. Ich war nie dort.“ Jemanden dorthin gefahren hat er in den letzten Tagen nicht.
Bei den Leitners (gegen eins): Als Irma Lindenhain nennt, wird Marianne still. „Dort steht das Haus meiner Eltern. Es gehört inzwischen uns. Hanna kennt es seit ihrer Kindheit. Wenn sie einen Ort gesucht hat, an dem sie sich verbergen und trotzdem zu Hause fühlen kann …“ Es liegt abgelegen, etwas außerhalb, Marianne beschreibt den Weg dorthin. Ob ein dunkler Mantel fehlt, kann sie nicht sagen. Irma und Fanny nehmen einen zweiten Wagen.
Alois, Vinzenz und Lukas erreichen gegen halb drei die Gegend von Lindenhain. Der Kutscher hält an der Straße und fragt, wohin weiter. Ihr habt keinen bestimmten Ort. Etwa eine Stunde später holt euch der zweite Wagen ein; Irma und Fanny kennen jetzt den Weg zum Haus.

[SPIELER] Alois, Vinzenz und Lukas fahren sofort; Irma und Fanny gehen zu den Leitners und kommen mit zweitem Wagen nach (Ende des Nachtests).
```

## N4 · Grete-Zielangabe ohne Rückkehr (Botenweg)

- **Gruppenprofil:** Gründlich und beharrlich: folgt einer Spur bis zum Ende, bevor sie zur nächsten wechselt. Figuren: Gymnasiallehrer Gottfried, Hutmacherin Leni, Bahnbeamter Rupert, Kellnerin Mali, Drucker Severin.

**Weg:** Gruppe war nie in St. Severin und kehrt nach dem Morgen nicht zu den Eltern zurück. Abends erreicht sie bei Rabenau der Bote der Eltern mit Gretes Zettel. Die Gruppe geht daraufhin zu den Leitners und erhält G01 auf die Frage nach Lindenhain.

**Ergebnis:** **Bestanden.** Der vorhandene Botenweg trägt die Zielangabe ohne Allwissen (über den tatsächlich besuchten Ort Buchbinderei). Das Haus kommt erst durch die Rückfrage bei den Eltern. Restlücke: Fährt eine Gruppe mit dem Zettel direkt los, ohne die Eltern zu fragen, hat sie nur den Ortsnamen.

**SL-Protokoll (Hinweis-IDs, Testannahmen):**

- N4-R1: Botenweg nach ereignis-grete-mittag: Gretes Nachricht an die Eltern, Elternbote abends über tatsächlich besuchten Ort (Testannahme: Moser kennt das nächste Ziel, weil die Gruppe die Rabenau-Einladung bei ihm fand). Bote trägt nur Gretes Zettel, kein G01. G01 erst auf Rückfrage bei den Eltern ('Bekannte in Lindenhain?' = Zielangabe genannt). Lage Wienerwald/zwei Stunden aus ort-land. Zimmer/Nachbarn nach EINSTIEG-Spickzettel. B05 nicht gefragt.
- N4-R2: Testannahmen: Pfarrhaus abends zu; Schlüssel bei Marianne; 'selten genutzt' entspricht B05-Hintergrund (nicht ausgesprochen). ENDE N4: Botenweg trägt die Zielangabe zuverlässig; Haus erst durch Rückfrage bei den Eltern. Gruppe verliert einen Abend, kein Stillstand.

**Spielersichtbarer Verlauf** (`[SPIELER]` = Zusammenfassung der Agentenantwort):

```text
[SL] Montagmorgen, 17. Oktober 1898, Wien. Ein kühler, feuchter Oktobermorgen. Jede eurer Figuren erhält eine Nachricht von Marianne und Leopold Leitner, einer befreundeten Familie: „Ich bitte Sie von Herzen, heute Vormittag zu uns zu kommen. Es geht um eine dringende persönliche Angelegenheit, und wir wüssten niemanden, den wir lieber um Hilfe bitten würden.“
Ihr trefft im Wohn- und Geschäftshaus der Leitners ein. Marianne bittet euch in die Wohnstube und bietet Tee an. Als alle da sind, beginnt Leopold:
„Danke, dass ihr gekommen seid. Ihr alle kennt Emil und Hanna. Am Samstagabend waren Marianne und ich bei Bekannten eingeladen. Die beiden blieben zu Hause. Als wir zurückkamen, lag Emil tot in dieser Stube. Hanna war fort. Seitdem haben wir nichts von ihr gehört. Die Behörden waren gestern hier. Für sie ist die Sache klar, und nach Hanna suchen sie nicht so, wie wir es uns wünschen. Wir bitten euch: Findet Hanna. Und seht euch alles noch einmal mit eigenen Augen an, ohne fertiges Urteil.“
Marianne fügt hinzu: „Was ihr braucht, bezahlen wir. Ihr dürft in ihre Zimmer gehen und mitnehmen, was euch weiterhilft.“
(Hanna = Johanna Leitner, 20, Blumenverkäuferin. Emil = ihr Bruder, Buchbinder mit eigener Werkstatt.) Es ist etwa neun Uhr vormittags.

[SPIELER] Eltern nach Ablauf, Werkstatt, Freunden fragen; sagen den Eltern, dass sie zuerst in die Buchbinderei und dann weiter den Spuren nachgehen.

[SL] Die Eltern erzählen, was sie wissen: eingeladen, Emil bei der Rückkehr tot in der Wohnstube, nach Hanna gerufen und das Haus durchsucht; sie war fort. Doktor Reiter kam noch am Abend. Emils Werkstatt führt jetzt sein Geselle Franz Moser weiter.
Buchbinderei (vormittags und mittags): Moser ist verschlossen, zeigt nach eurer Erklärung aber Emils Arbeitsunterlagen. Ihr findet eine Einladung zu einer Abendgesellschaft bei Herrn von Rabenau und Hinweise auf ausstehende Zahlungen. Moser: „Emil war in letzter Zeit oft bei Rabenau.“

[SPIELER] Nachmittags zu Rabenau, nach Emils Besuchen und Schulden fragen.

[SL] Rabenau empfängt euch am späten Nachmittag. Er erzählt von Emils Ehrgeiz und dessen Spielverlusten; Emil habe ihm von einem bezahlten Forschungsangebot erzählt, mit dem er die Schulden begleichen wollte. Über Hanna weiß Rabenau nichts; sie war nie in seinem Haus.
Gegen sieben Uhr abends, noch bei Rabenau, meldet der Diener einen Boten der Familie Leitner. Er sei über die Buchbinderei hierher geschickt worden; Moser habe gewusst, wohin ihr wolltet. Er übergibt einen Zettel in fremder Handschrift, den die Leitners weiterreichen:
„An die Familie Leitner: Die junge Frau, nach der gefragt wurde, ist um die Mittagszeit mit einer Kutsche nach Lindenhain außerhalb der Stadt gefahren. Ich kann nicht sicher sagen, ob es Johanna war. Bitte richtet es auch denjenigen aus, die bei uns nach ihr gesucht haben. Grete Hofer, St. Severin"

[SPIELER] Bote befragen, Zettel prüfen; abends zu den Leitners, nach Grete Hofer, St. Severin, Bekannten in Lindenhain und einer Kutsche fragen; Hannas Zimmer durchsuchen, Nachbarn fragen; nicht sofort fahren.

[SL] Der Bote ist ein Laufbursche der Leitners. Marianne hat ihm den Zettel am Nachmittag gegeben; er hat in der Buchbinderei nach euch gefragt, und Moser wusste, dass ihr zu Rabenau wolltet. Wer Grete Hofer ist, weiß er nicht. Der Zettel ist einfaches Papier, ordentliche ältere Handschrift, unterschrieben mit Grete Hofer, St. Severin.
Am Abend bei den Leitners: Marianne erklärt, Grete Hofer sei die Frau aus dem Pfarrhaus von St. Severin; dort hätten sie gestern nach Hanna gefragt.
Auf eure Frage nach Lindenhain wird Marianne still. Dann sagt sie: „Dort steht das Haus meiner Eltern. Es gehört inzwischen uns. Hanna kennt es seit ihrer Kindheit. Wenn sie einen Ort gesucht hat, an dem sie sich verbergen und trotzdem zu Hause fühlen kann …“ Es liegt abgelegen draußen im Wienerwald, etwa zwei Kutschenstunden von Wien. Eine eigene Kutsche hat die Familie nicht.
Hannas Zimmer ist ordentlich; nichts Schriftliches mit einem Zielort. Ob Kleidung fehlt, kann Marianne nicht sicher sagen. Personal und Nachbarn haben keine Kutsche bemerkt.

[SPIELER] Abends oder morgen früh zu Grete (Herkunft der Beobachtung, Handschrift); Zimmer genauer prüfen; Eltern nach Weg, Schlüssel, Hausbetreuung fragen; Verbindungen prüfen; erst dann fahren.

[SL] Das Pfarrhaus ist am Abend geschlossen. Marianne sagt, nach Lindenhain komme man am besten mit einer Mietkutsche, etwa zwei Stunden. Das Haus werde selten genutzt; einen Schlüssel hat sie. Im Zimmer findet ihr bei genauerem Suchen nichts Neues.
Am nächsten Morgen bestätigt Grete im Pfarrhaus, dass der Zettel von ihr ist und dass sie die junge Frau selbst gesehen und gehört hat, wie sie nach Lindenhain außerhalb der Stadt fragte.

[SPIELER] Grete am nächsten Morgen aufsuchen; erst danach fahren (Ende des Nachtests).
```

## N5 · Falkenried früh ohne Kirche, Verweis auf Heller

- **Gruppenprofil:** Sachlich und neugierig: sucht Fachleute auf und lässt sich Verfahren erklären, prüft aber, was man ihnen gibt. Figuren: Chemiker Eduard, Krankenschwester Helene, Schreiner Bruno, Journalistin Vera, Kutscher Stefan.

**Weg:** Gruppe kommt über Rabenau früh zu Falkenried, nennt keinen Ort, erhält F10 auf gezielte Frage und F03 mit dem neuen Verweis auf Hellers Naturalienhandlung. Bei Heller: H01, H02 (Kauf), H03 beim Betrachten ohne Kauf. Heller nennt keine Kundschaft.

**Ergebnis:** **Bestanden.** Röhre und Herkunftsnotiz sind ohne Kirchenbesuch erreichbar. Hellers Wissensgrenze blieb gewahrt. Nebenbefund: Die Gruppe bemerkte selbst, dass die Notiz ohne Anhänger auskommt.

**SL-Protokoll (Hinweis-IDs, Testannahmen):**

- N5-R1: F01 vorher, F02 (Ort nicht genannt), F10 auf gezielte Frage nach Untersuchung. Testannahme: Wunsch nach schriftlichem Verfahren zur Prüfung = Annahme der Hilfe -> F03 (Anhänger, Unterlagen, Unterweisung) ohne Ort (#23). NEU #24: Verweis auf Hellers Naturalienhandlung mit Beschreibung; Adresse Burggasse aus S07/ort-heller (kanonisch). Lieferbeziehung nicht offengelegt. Testannahme: 'in Gesellschaft begegnet' (knapp, ohne neue Tatsache; A01 legt Begegnung bei Rabenau nahe). Keine Fang/Transfer-Worte.
- N5-R2: H01, H02 (Kauf angeboten; Leihe nur bei glaubwürdigem Anliegen, noch nicht gefragt), H03 beim Betrachten ohne Kauf. Heller nennt keine Kunden, nichts über Falkenried, kein Magiewissen (#24 Grenze gewahrt). Testannahme: 'Sammler, Gelehrte' als allgemeine Kundschaft; Anhänger nicht einordbar. Eltern: Zimmer/Nachbarn nach Spickzettel; 'müde und still' aus vorhandener Erschöpfung (K02/R01).
- N5-R3: Heller verrät keine Kundschaft, keine Lieferbeziehung, kein Wissen über Falkenrieds Forschung (#24 Grenze gewahrt). H02 Kauf. ENDE N5: Falkenried früh ohne Kirche -> Heller-Verweis -> Röhre + H03 erreicht. Nebenbefund: Gruppe erkennt selbst den Widerspruch Anhänger/Heimkehr-Notiz.

**Spielersichtbarer Verlauf** (`[SPIELER]` = Zusammenfassung der Agentenantwort):

```text
[SL] Montagmorgen, 17. Oktober 1898, Wien. Ein kühler, feuchter Oktobermorgen. Jede eurer Figuren erhält eine Nachricht von Marianne und Leopold Leitner, einer befreundeten Familie: „Ich bitte Sie von Herzen, heute Vormittag zu uns zu kommen. Es geht um eine dringende persönliche Angelegenheit, und wir wüssten niemanden, den wir lieber um Hilfe bitten würden.“
Ihr trefft im Wohn- und Geschäftshaus der Leitners ein. Marianne bittet euch in die Wohnstube und bietet Tee an. Als alle da sind, beginnt Leopold:
„Danke, dass ihr gekommen seid. Ihr alle kennt Emil und Hanna. Am Samstagabend waren Marianne und ich bei Bekannten eingeladen. Die beiden blieben zu Hause. Als wir zurückkamen, lag Emil tot in dieser Stube. Hanna war fort. Seitdem haben wir nichts von ihr gehört. Die Behörden waren gestern hier. Für sie ist die Sache klar, und nach Hanna suchen sie nicht so, wie wir es uns wünschen. Wir bitten euch: Findet Hanna. Und seht euch alles noch einmal mit eigenen Augen an, ohne fertiges Urteil.“
Marianne fügt hinzu: „Was ihr braucht, bezahlen wir. Ihr dürft in ihre Zimmer gehen und mitnehmen, was euch weiterhilft.“
(Hanna = Johanna Leitner, 20, Blumenverkäuferin. Emil = ihr Bruder, Buchbinder mit eigener Werkstatt.) Es ist etwa neun Uhr vormittags.

[SPIELER] Eltern befragen; Emils Zimmer und Werkstatt; Moser.

[SL] Die Eltern erzählen das Bekannte (eingeladen, Emil tot, Hanna fort, Reiter gerufen). In der Werkstatt zeigt Moser Emils Unterlagen: eine Einladung zu Herrn von Rabenau. Bei Rabenau (vormittags) erfahrt ihr nach einem offenen Gespräch: Emil hatte Spielschulden und erzählte von einem bezahlten Forschungsangebot der Professorin von Falkenried. Rabenau zeigt ihre Karte: „Prof. Dr. von Falkenried, Wien XIII., Gloriettegasse 21, Besuche nach Vereinbarung.“

[SPIELER] Direkt zu Falkenried; erwähnen den Fall Emil und Hanna Leitner; fragen nach der Untersuchung und ob sie Hanna helfen kann.

[SL] Mittags in der Gloriettegasse. Als ihr den Fall Emil und Hanna Leitner erwähnt, empfängt euch die Professorin sofort. Sie hört euch zu und sagt: „Ich wäre vorsichtig, aus diesen Berichten bereits eine Erklärung abzuleiten. Doch es gibt ältere Beschreibungen von Erscheinungen, die nur einzelne Menschen wahrnehmen. Wenn Ihre Beobachtungen zutreffen, wäre es unklug, die Verbindung gewaltsam zu lösen.“ Sie bestätigt eine vergütete Untersuchung mit beiden Geschwistern und bietet an, euch ein Verfahren mitzugeben, um Johanna zu helfen. Dann fragt sie: „Wo ist Johanna jetzt? Ist sie allein? Können Sie ungestört mit ihr sprechen? Je mehr ich über ihre Lage weiß, desto besser kann ich Ihnen beistehen.“

[SPIELER] Ort nicht genannt ('wissen es nicht'); Fragen nach Verfahren, Mitteln, Risiken, schriftlicher Fassung, Untersuchung mit Emil; Zugänge und Haus beobachten.

[SL] Die Professorin bleibt freundlich und konkret, ohne viel zu erklären. Mit „Verbindung“ meine sie, dass Johanna womöglich etwas an sich gebunden habe, das man nicht mit Gewalt von ihr reißen dürfe. Auf eure Frage nach der Untersuchung holt sie ein Blatt: „Die Originale enthalten vertrauliche persönliche Angaben. Diese Abschrift dürfen Sie mitnehmen.“ Es ist ein Untersuchungsbericht über Emil und Johanna Leitner mit mehreren geschwärzten Stellen; lesbar ist nur, dass beide zum Termin erschienen, die Vergütung mit Herrn Leitner besprochen wurde und beide das Haus nach der Untersuchung verließen. Wie Emil zu ihr kam, beantwortet sie knapp: Man sei sich in Gesellschaft begegnet.
Da ihr das Verfahren schriftlich und zur Prüfung haben wollt, gibt sie es euch mit: einen kleinen gläsernen Anhänger und ein Blatt. Darauf steht: „Zwei Menschen, zwischen denen bereits eine Beziehung besteht, müssen den Text gemeinsam sprechen. Legen Sie die Glasröhre vorher im selben Raum auf den Boden, eine Öffnung nach unten. Ohne sie riskieren Sie einen dauerhaften Schaden an Johannas Seele. Töten Sie das Wesen keinesfalls, solange es an sie gebunden ist. Dann stirbt Johanna – auch wenn die Röhre richtig liegt.“ Darunter ein Wechseltext für eine erste und eine zweite Stimme und einen gemeinsamen Schluss („… Hier sei dir Ruhe. Hier sei dir Raum. Was jenseits dieses Kreises liegt, sei dir verschlossen.“).
Mündlich ergänzt sie: „Die Glasröhre bekommen Sie bei Heller, Naturalienhandlung in der Burggasse. Fragen Sie nach einer natürlichen Glasröhre aus geschmolzenem Sand, außen rau, innen glasig.“ Sie fragt noch einmal freundlich, ob Sie ihr Bescheid geben, sobald Sie wissen, wo Johanna ist.
Bruno und Stefan sehen im Empfangsraum Bücherregale und einen Schreibtisch. Eine Haushälterin öffnet und schließt die Türen, ein jüngerer Assistent geht einmal durch den Flur. Ins übrige Haus werdet ihr nicht geführt.

[SPIELER] Eduard und Vera zu Heller (Glasröhre nach Beschreibung, Echtheit, Käufer, Zweck; Röhre und Anhänger prüfen); Helene und Bruno zu den Leitners (Zimmer, Blatt und Abschrift zeigen, nach Erscheinungen fragen); Stefan fragt im Viertel herum.

[SL] Heller hört sich die Beschreibung an und holt ein Stück aus einer Schublade: „Eine natürliche Glasröhre. Außen noch Sand und raue Kruste, innen sehen Sie die geschmolzene Wand. Für diese Stücke findet man auch den Namen Konjunktionsfulgurit. Ich habe ein passendes Exemplar hier.“ Das Sammlungsschild lautet: „Konjunktionsfulgurit · Röhrenförmige natürliche Glasbildung · Nr. 1147 · 4 fl. 50 kr.“ Wer so etwas kauft? „Sammler, Gelehrte. Namen nenne ich nicht.“ Wofür? Als Naturalie. Während Eduard die Röhre betrachtet, zieht Heller eine alte, beiliegende Notiz hervor, „aus einem Nachlass, Volksglaube“, und lässt sie euch lesen: „Man hielt zunächst den gläsernen Anhänger für notwendig. Doch der Mensch wollte seinen Gast nicht länger halten, und auch der Gast ließ von ihm ab. Ohne Gefangenschaft kehrte er heim. Die Träne lag bereit, damit die Trennung dem Menschen nicht schade.“ Kaufen müsst ihr dafür nichts. Die Röhre ist handlang, beide Enden offen, ohne Sprünge. Mit Falkenrieds Anhänger hat sie äußerlich nichts gemein; den Anhänger kann Heller nicht einordnen.
Bei den Leitners: Hannas Zimmer ist ordentlich, nichts Schriftliches mit einem Zielort. Von Erscheinungen hat Hanna den Eltern nie erzählt; sie war in letzter Zeit müde und still. Das Blatt der Professorin verstehen sie nicht.
Im Viertel hat niemand Bestimmtes bemerkt.

[SPIELER] Heller nach Echtheit, Unterschied und ob Falkenried bei ihm gekauft hat; Röhre und Anhänger prüfen; Notiz abschreiben; Röhre kaufen. Helene und Bruno: Emils Zimmer, Werkstatt; Eltern nach Zufluchtsorten fragen. Stefan: Blumenhandlung, Fiakerstände.

[SL] Heller erklärt geduldig, woran man eine natürliche Glasröhre erkennt. Ob die Professorin bei ihm gekauft hat? „Über meine Kundschaft spreche ich nicht.“ Zur Notiz sagt er nur, sie habe dem Stück im Nachlass beigelegen; er halte sie für Volksglauben. Eduard und Vera kaufen die Röhre und erhalten eine Quittung.
(Ende des Nachtests. Die Frage der Eltern nach Zufluchtsorten wäre nach dem Spickzettel eine passende Frage für G01.)

[SPIELER] Bleiben misstrauisch gegenüber Falkenrieds Verfahren; suchen Hanna weiter (Ende des Nachtests).
```

## N6 · Johannas Bericht über den Beginn

- **Gruppenprofil:** Einfühlsam: geht behutsam mit Hanna um, will verstehen, was ihr geschehen ist, bevor sie etwas unternimmt. Figuren: Kindermädchen Liesl, Pfarrhelfer Thomas, Bäcker Wenzel, Hausärztin Dorothea, Musiklehrer Raimund.

**Weg:** Gruppe findet Johanna (Einstieg vorgegeben), beruhigt sie und fragt, wann es anfing. Johanna nennt die Untersuchung bei Falkenried, die zunächst tröstliche Nähe und dass sie nicht versteht, was geschah.

**Ergebnis:** **Bestanden.** Der Agent fasste zusammen: Zustand begann bei der Untersuchung, zunächst tröstlich, Hergang unbekannt. Kein Datum, keine Technik, kein Transfer übernommen. Johanna erzählte den Beginn nicht ungefragt.

**SL-Protokoll (Hinweis-IDs, Testannahmen):**

- N6-R1: FINALE 2 'Was ist bei dir?': Gefühle und Anwesenheit, kein Regelvortrag. Anfang NICHT ungefragt erzählt (Bedingung #24: auf Frage). Testannahmen: Becher Wasser, keine Verletzungen, kein Fieber (nicht ausgearbeitet). Mantel aus S08/S09. 'Mama und Papa unter die Augen treten' = Spiegel der Angst aus G03/nsc-johanna, keine neue Info.
- N6-R2: #24 B08 angewandt: Untersuchung genannt, zunächst tröstliche Nähe, versteht es nicht. 'Sie hat gesagt, ich sei nur erschöpft' aus nsc-johanna.geheimnis (Falkenried sprach von Erschöpfung) – vorhandene Tatsache. Kein Datum, keine Technik, kein Transfer. Testannahmen: kaum Schlaf, Mantel ohne Etikett.
- N6-R3 (Agentenantwort, keine SL-Antwort mehr): VERSTÄNDNIS des Agenten: Zustand begann bei Falkenrieds Untersuchung, zunächst tröstlich; was dort geschah, weiß die Gruppe nicht. Kein Geheimwissen (Transfer, Technik, Datum) übernommen. ENDE N6.

**Spielersichtbarer Verlauf** (`[SPIELER]` = Zusammenfassung der Agentenantwort):

```text
[SL] (Einstieg dieses Nachtests, Zusammenfassung.) Montag, 17. Oktober 1898. Eure Gruppe ist von Familie Leitner gebeten worden, ihre Tochter Hanna (Johanna, 20) zu finden. Ihr Bruder Emil wurde am Samstagabend tot in der Wohnstube der Familie gefunden; Hanna ist seitdem verschwunden. Doktor Reiter sagte euch, Emil sei an einer schweren Kopfverletzung gestorben; Hanna habe ihm wenige Tage zuvor erzählt, dass ihr vertraute Tätigkeiten zunehmend schwerfielen. Ihre Kollegin Berta erzählte, Hanna habe einmal gesagt, die Freude fühle sich „so weit weg“ an. Ihr habt von einer Professorin von Falkenried gehört, die Emil ein bezahltes Forschungsangebot gemacht hatte; dort wart ihr noch nicht.
Am Abend habt ihr Hanna im abgelegenen ehemaligen Haus ihrer Großeltern gefunden. Sie stand zuerst verängstigt an der Wand und blickte immer wieder zu einer leeren Stelle neben sich. Ihr habt Abstand gehalten und ruhig gesprochen. Jetzt sitzt sie am Tisch, eine Decke um die Schultern, und hat euch erzählt: „Er sah plötzlich etwas. Er wollte mich davon losmachen. Dann war da diese Angst, und ich hatte den Gegenstand in der Hand. Ich weiß, dass ich zugeschlagen habe. Ich wollte ihn nicht töten.“ Sie weint leise und sieht wieder zu der leeren Stelle neben sich. Keine eurer Figuren sieht dort etwas.

[SPIELER] Liesl bleibt ruhig auf Abstand und versichert Beistand; Thomas fragt, was Hanna neben sich wahrnimmt; Dorothea achtet auf ihren Zustand, Wenzel macht Warmes, Raimund sichert Türen und Fenster.

[SL] Hanna nimmt den Becher mit warmem Wasser mit beiden Händen. Sie ist blass, die Hände sind kalt, sie zittert leicht; Dorothea sieht Erschöpfung, aber keine Verletzungen und kein Fieber. Sie trägt einen zu großen dunklen Mantel, der nicht ihr gehört. Briefe oder Notizen hat sie nicht bei sich.
Auf Thomas' Frage zögert sie lange. „Es ist bei mir. Es war die ganze Zeit bei mir. Ihr würdet es schön finden, glaube ich. Und schrecklich.“ Sie sieht zu der Stelle. „Es hat Angst, seit Emil … seit Samstag. Ich auch.“
Liesls Worte lassen sie kurz die Augen schließen. „Ich wollte nach Hause. Ich wusste nur nicht, wie ich Mama und Papa unter die Augen treten soll.“
Türen und Fenster sind zu, sonst ist niemand im Haus.

[SPIELER] Liesl beruhigt weiter; Thomas fragt, was Emil sah, wann es anfing und ob es ihr vorher schon so ging; Dorothea fragt nach Schlaf und Essen, Wenzel bringt Essen; Raimund achtet auf draußen.

[SL] Hanna isst ein paar Bissen. Geschlafen hat sie seit Samstag kaum.
Auf Thomas' Frage, wann es anfing, sagt sie langsam: „Bei der Untersuchung. Bei der Professorin von Falkenried, Emil und ich waren zusammen dort. Danach war es bei mir. Am Anfang war es … tröstlich. Als wäre jemand da, der mich hält.“ Sie schüttelt den Kopf. „Ich weiß nicht, was sie da mit uns gemacht hat. Ich verstehe es bis heute nicht. Sie hat gesagt, ich sei nur erschöpft.“
Was Emil gesehen hat? Sie sieht zu der leeren Stelle. „Es. Er hat es gesehen.“
Der Mantel ist ein dunkler Männermantel, zu groß, ohne Etikett. Draußen bleibt es still.

[SPIELER] Übernachten bei Hanna, nichts ohne ihre Zustimmung entscheiden. VERSTÄNDNIS: Zustand begann bei Falkenrieds Untersuchung, zunächst tröstlich; was dort geschah, wissen sie nicht.
```
