# Aufgaben bis zur Sitzung und danach

Stand: 17.12.2026 · Ziel: Freitag, 18.12.2026.

Automatisch erzeugt aus aufgaben.json. P0 = vor dem Spiel klären; P1 = spielrelevant nach Route; P2 = später.

## F01 · Teilnehmer, Sprache und Abendziel festlegen

- [ ] **P0 · Organisation · in_arbeit**

Teilnehmerzahl und Namen außerhalb des öffentlichen Repos klären; Englischbedarf, Startzeit, Dauer und Abschluss versus Auftakt bestätigen.

**Fertig, wenn:** Gruppengröße, Sprache, Beginn, Dauer und gewünschter Abschluss sind in session/abendplan.md festgehalten.

**Abhängigkeiten:** keine

**Bezug:** Organisation / allgemeine Vorbereitung

**Nachweis:** 17.12.2026, Claude (Issue #20, Beschluss Nico): fünf Spieler, Deutsch, mehrere Abende möglich in session/abendplan.md. Offen: Beginn und Dauer.

## F02 · Charaktere und Verbindung zur Familie vorbereiten

- [ ] **P0 · Organisation · in_arbeit**

Eigene Figuren oder Vorlagen wählen; Verbindung zu den Leitners, Motivation und Beziehung innerhalb der Gruppe festlegen. Aktuell gibt es keine SC-Einträge.

**Fertig, wenn:** Für jede teilnehmende Person liegt ein spielbarer Bogen vor; alle haben einen nachvollziehbaren Grund für den Auftrag.

**Abhängigkeiten:** F01

**Bezug:** `overview.gruppe`

**Nachweis:** 17.12.2026, Claude (Issue #20, Beschluss Nico): Vorlagen/eigene Figuren, gemeinsame Werteverteilung, Bekanntschaftsgrad festgehalten (EINSTIEG.md). Bögen liegen nicht im Repository.

## F03 · Regelwerk und kurze Einführung vorbereiten

- [ ] **P0 · Organisation · in_arbeit**

How to be a Hero verbindlich bestätigen; Bögen und kurzen Regelzettel für Proben, Zusammenarbeit und Konflikte vorbereiten.

**Fertig, wenn:** Nico kann Regeln in etwa zehn Minuten erklären; benötigte Würfel und Bögen liegen bereit.

**Abhängigkeiten:** F02

**Bezug:** Organisation / allgemeine Vorbereitung

**Nachweis:** 17.12.2026, Claude (Issue #20): How to be a Hero verbindlich; Probenvorschläge in session/PROBENVORSCHLAEGE.md. Kurzer Regelzettel und Bögen noch offen.

## F04 · Falkenrieds Versuch zwischen Quellen abgleichen

- [x] **P0 · Inhalt · erledigt**

Die dokumentierte Entscheidung vom 16.12. mit den aktuellen Daten abgleichen: bemerkt, verschwiegen, als Erschöpfung verharmlost und zur Beobachtung entlassen. Daten enthalten weiterhin den älteren offenen Stand. Dokumentierten Beschluss bestätigen und konsistent übertragen; Datum und Versuchstechnik nicht erfinden.

**Fertig, wenn:** F06, obj-versuch, nsc-prof, nsc-johanna, Überblick und Redaktionsnotiz widersprechen einander nicht; bestätigte Entscheidung ist protokolliert.

**Abhängigkeiten:** keine

**Bezug:** `hw-f06`, `obj-versuch`, `nsc-prof`, `nsc-johanna`, `notiz-redaktion`, `overview.wahrheit`

**Nachweis:** 17.12.2026 · Dokumentierten Beschluss vom 16.12. mit F06, Gegenstand, NSC, Redaktion und Überblick abgeglichen. In Repository korrigiert; Live-App unverändert. F17 für Wortlaut weiter offen.

## F05 · Weltregeln und Schutzwirkung verbindlich festhalten

- [x] **P0 · Inhalt · erledigt**

Bindung, Annahme, Sichtbarkeit, Energieentzug, Kommunikation, Trennung, Gefangennahme und Tötung zusammenfassen. Besonders die Grenze der Träne gegenüber der Todesentladung klären.

**Fertig, wenn:** Eine kurze konsistente SL-Regelübersicht liegt vor; offene kosmische Hintergründe werden nicht als Regeln gebraucht.

**Abhängigkeiten:** keine

**Bezug:** `notiz-wesen`, `overview.enden`, `hw-s03`, `hw-s04a`, `hw-s04b`, `hw-f03`

**Nachweis:** 17.12.2026 · session/SPIELLOGIK.md fasst vorhandene Regeln und bestätigte Grenze der Träne zusammen. Nicht geregelte Sonderfälle ausdrücklich offen, keine neue Zahlenmechanik.

## F06 · Warnungen vor unumkehrbaren Folgen angleichen

- [x] **P0 · Inhalt · erledigt**

Alternative erreichbare Quellen verständlich über dauerhaften Seelenschaden und Johannas Tod bei Tötung informieren lassen; vorhandene Warntexte nach F05 überarbeiten.

**Fertig, wenn:** Eine Gruppe kann die Tragweite ihrer Wahl vor dem Finale erkennen, auch ohne alle Orte zu besuchen.

**Abhängigkeiten:** F05

**Bezug:** `hw-s03`, `hw-s04a`, `hw-f03`, `hw-f04`, `hw-s05`

**Nachweis:** 17.12.2026 · Warnfassungen in session/HINWEISWEGE.md vorbereitet; Schutzgrenze intern in hw-s04a ergänzt. Endgültige Spielertexte noch abzustimmen/übernehmen; keine Überschneidung mit Claudes Satzkorrekturen. 17.12.2026, Claude (Issue #13): Warnungen in die lesbaren Fundtexte übernommen: hw-s03 (Schutz bei Trennung/Fang, Seelenschaden ohne Träne, Verweis auf Tötungsgrenze), hw-s04a (Träne schützt nicht bei Tötung des gebundenen Wesens), hw-s05 und hw-f04 (alte Anleitungen), hw-f03 (mündliche Warnung der Professorin, kein Geständnis). Keine neuen Quellen oder Zugänge, Ritualstimmen unverändert, keine spielertext-Felder betroffen. Manuelle Lesekontrolle der fünf Texte: keine SL-Kommentare, keine Klammern, keine Metapher ohne Klartext. render/check erfolgreich. App nicht übernommen.

## F07 · Zweiten Zugang zum Heimkehrwissen ausarbeiten

- [x] **P0 · Inhalt · erledigt**

S04b ist bislang der einzige ausdrückliche Fund vor dem Finale. Einen zweiten plausiblen Zugang besprechen, etwa einen Familienüberlieferungstext in der Bibliothek. Kein neues Wissen automatisch zuschreiben.

**Fertig, wenn:** Bei verpasstem S04b bleibt die freiwillige sichere Lösung über einen tatsächlich zugänglichen zweiten Weg erlernbar.

**Abhängigkeiten:** F05

**Bezug:** `hw-s04b`, `hw-g05`, `er-heimkehr`, `hw-h03`

**Nachweis:** 17.12.2026, Claude (Issue #17, Beschluss Nico): Herkunftsnotiz bei Heller als obj-herkunft (Fundort raum-heller, Spielername/-text) und hw-h03 (→ er-heimkehr, Abschnitt „Notiz“, Spielertext) angelegt; nsc-heller.weiss ergänzt. S04b unverändert. Kein Kaufzwang, kein Rätsel, keine Falkenried-Abhängigkeit. Bibliotheksvorschlag hw-f04b in HINWEISWEGE/UEBERGABE als ersetzt markiert. render/check erfolgreich. App: nicht übernommen, keine Spielerfreigabe.

## F08 · Gretes Nachricht am Tisch zustellbar machen

- [x] **P0 · Inhalt · erledigt**

Für früh besuchte Kirche einen konkreten späteren Kontakt vorbereiten; Nachricht über die Eltern nur bei plausibler Erreichbarkeit. Fall ohne vorherigen Grete-Kontakt berücksichtigen.

**Fertig, wenn:** Der Mittagsimpuls kann die Gruppe plausibel erreichen; Erinnerung ist von tatsächlicher Weitergabe getrennt.

**Abhängigkeiten:** keine

**Bezug:** `hw-s09`, `ereignis-grete-mittag`, `notiz-ereignis-mittag`, `hw-g01`

**Nachweis:** 17.12.2026 · Zustellmatrix mit und ohne Vorabkontakt vorbereitet. Fall ohne späteren Grete-/Elternkontakt bleibt echte Lücke; keine allwissende Zustellung. 17.12.2026, Claude (Issue #21, Beschluss Nico): Familie hat bereits in der Pfarre gefragt, Grete meldet an die Eltern; kehrt die Gruppe nicht zurück, abends Bote über tatsächlich besuchte Orte. In ereignis-grete-mittag.weitergabe, hw-s09, HINWEISWEGE und Spickzettel. Erinnerung bleibt von Weitergabe getrennt.

## F09 · Platzhalter konsistent schließen

- [x] **P0 · Inhalt · erledigt**

Datum und Uhrzeit der Einladung, Adressen, Spielschuld, Dorfname, Fahrzeit, Absetzpunkt und Heller-Etikett festlegen beziehungsweise überflüssige Angaben entfernen. Siehe generierte Platzhalterliste.

**Fertig, wenn:** Alle für Freitag benötigten Spielertexte sind frei von unbeabsichtigten Arbeitsklammern; mehrfach verwendete Angaben stimmen überein.

**Abhängigkeiten:** keine

**Bezug:** `hw-b04`, `hw-a03`, `hw-a05`, `hw-s06`, `hw-s07`, `hw-s09`, `hw-h02`, `hw-f07`, `hw-g02`

**Nachweis:** 17.12.2026, Claude nach Nicos Freigabe: alle 18 Platzhalterfelder in wien-1898.json geschlossen; planung/PLATZHALTER.md leer; check.cjs ohne Fehler. Protokoll in ENTSCHEIDUNGEN.md. Übernahme in die App steht aus.

## F10 · Einstieg und Auftrag spielbereit machen

- [ ] **P0 · Inhalt · in_arbeit**

Begrüßung, Grenzen, Regeln, Figurenrunde und erstes Elterngespräch strukturieren. Drei Startspuren klar anbieten, ohne eine Reihenfolge vorzuschreiben.

**Fertig, wenn:** Ein verwendbarer Einstieg mit Vorlese-/Sprechhilfe und erwartbaren Antworten ist vorhanden.

**Abhängigkeiten:** F01, F02, F03

**Bezug:** `ort-leitner`, `raum-wohnstube`, `overview.aufhaenger`, `overview.einstiegstext`, `obj-einladung-leitner`, `hw-einladung-leitner`

**Nachweis:** 17.12.2026, Claude (Issue #20): session/EINSTIEG.md mit Ablauf, Einladungs- und Einstiegswortlaut (Vorschläge) und Spickzettel für das Elterngespräch nach bestätigten Entscheidungen. Wartet auf Durchsicht durch Nico. 18.12.2026, Claude (Issue #27): Von Nico angenommener Vorlesetext und Einladungswortlaut in kampagne/wien-1898.json (overview.einstiegstext, obj-einladung-leitner/hw-einladung-leitner). In der App als Ansicht „Einstieg“ mit Spielertitel und Einladung zum Zeigen. Sichtprüfung am iPad steht aus.

## F11 · Spätere Schauplätze redaktionell durchgehen

- [ ] **P0 · Inhalt · in_arbeit**

Ab Rabenau die Texte gemeinsam bestätigen: Rabenau, St. Severin, Heller, Falkenried und Großelternhaus. Zugang zu privaten Unterlagen und Artefakten klären.

**Fertig, wenn:** Relevante Aussagen sind eindeutig, zugänglich und mit den beschlossenen Regeln konsistent.

**Abhängigkeiten:** F04, F05

**Bezug:** `ort-rabenau`, `ort-kirche`, `ort-heller`, `ort-falkenried`, `ort-land`

**Nachweis:** 17.12.2026, Claude (Issue #21): Rabenau, St. Severin, Heller, Falkenried und Großelternhaus nach Nicos Abschlussbeschlüssen angepasst (Zugang, Wissensgrenzen, Abschrift, Szenenregel). Einzeltexte tragen weiter den Vermerk „Entwurf zur gemeinsamen Durchsicht“; die Wort-für-Wort-Bestätigung durch Nico steht aus. 18.12.2026, Claude (Issue #26): Überlieferungen und Falkenried-Dokumente redaktionell überarbeitet (S02–S06, H03, F03–F06), siehe session/SCHLUSSREDAKTION-UEBERLIEFERUNGEN-2026-12-18.md. Noch nicht für alle späteren Schauplätze vollständig durchgesehen.

## F12 · Finalbegegnung und drei Ausgänge vorbereiten

- [ ] **P0 · Inhalt · in_arbeit**

Johannas Reaktion, Vermittlung zum Wesen, sichtbare Eskalationssignale und Umgang mit alternativen Ideen vorbereiten. Beide müssen freiwillig loslassen; kein festes Kennwort und keine automatische Überreden-Siegbedingung.

**Fertig, wenn:** Nico kann Gespräch, freiwillige Trennung, Gefangennahme und gewaltsame Eskalation nachvollziehbar leiten.

**Abhängigkeiten:** F05, F06, F07

**Bezug:** `ort-land`, `nsc-johanna`, `hw-g03`, `hw-g04`, `hw-g05`, `overview.enden`

**Nachweis:** 17.12.2026 · Vollständige Szenenhilfe mit Gespräch, Vermittlung, drei Ausgängen, Aufschub und Nachbereitung in session/FINALE.md. Abhängig von finalen Warntexten und zweitem Heimkehrzugang. 17.12.2026, Claude (Issue #21): FINALE.md und SPIELLOGIK.md um Johannas Verhalten, Sichtbarkeitsregel, Aggressionsauslöser, Loslassen ohne Pflichtwurf und optionalen Ausklang ergänzt. Offen: Generalprobe (F23).

## F13 · Falkenrieds Eingreifen begrenzen

- [x] **P0 · Inhalt · erledigt**

Bestätigten Auslöser beachten: Falkenried kennt Johannas tatsächlichen Aufenthaltsort nur nach Mitteilung durch die Gruppe. Dann kann sie Hilfe und Obhut anbieten; ohne Mitteilung kein Auftritt am Haus.

**Fertig, wenn:** Auslöser, Wissensstand und Ziel ihrer Reaktion sind dokumentiert; kein automatisches Wissen.

**Abhängigkeiten:** F04, F05

**Bezug:** `nsc-prof`, `notiz-zeit`, `hw-f02`, `hw-f03`

**Nachweis:** 17.12.2026 · Nico bestätigt: Ortswissen nur nach Gruppenmitteilung, dann Obhuts-/Hilfsangebot. In Regeln, Finale und Repository-Inhalt verankert; kein erfundener Alternativwissensweg.

## F14 · Zeitbudget und Zwischenabschluss vorbereiten

- [ ] **P0 · Organisation · in_arbeit**

Einen flexiblen Abendplan für drei bis fünf Stunden erstellen. Nicht alle neun Orte erzwingen. Falls Finale nicht erreicht: passenden Zwischenabschluss anbieten.

**Fertig, wenn:** Abendplan enthält Pause, Kontrollpunkt und Schlussmöglichkeit ohne Zwangsführung.

**Abhängigkeiten:** F01, F10, F12

**Bezug:** Organisation / allgemeine Vorbereitung

**Nachweis:** 17.12.2026, Claude (Issue #20): abendplan.md um Mehrabend-Beschluss ergänzt; Pause, Kontrollpunkt und Schlussmöglichkeit vorhanden. Offen: Beginn, Dauer, konkreter Zwischenabschluss.

## F15 · Echten Geräteaufbau testen

- [ ] **P0 · Technik · in_arbeit**

Aktuellen Electron-Stand mit dem vorgesehenen Spielerdisplay/iPad testen; erweiterten Bildschirm gegenüber eigenständigem WLAN-Zugang unterscheiden. Keine WLAN-Freigabe ungefragt aktivieren.

**Fertig, wenn:** Karte, Inventar, Lesbarkeit und getrennte Freigaben funktionieren auf den tatsächlich verwendeten Geräten.

**Abhängigkeiten:** keine

**Bezug:** Organisation / allgemeine Vorbereitung

**Nachweis:** 17.12.2026, Gerätetest Nico und Claude Code, Protokoll in dokumentation/GERAETETEST-2026-12-17-mac.md. Quellstand fc1f0bd, App-Inhalt rev 98 vom Windows-PC übernommen. Bestanden auf dem Gerät: App-Start und Neustart auf dem MacBook Air M2, iPad 9 als erweiterter Bildschirm über Sidecar, Bedienung per Apple Pencil. Bestanden technisch: check, 78/78 Tests, Bilder, Spielerkarte nur mit freigegebenem Marker, Fundstücke leer ohne Freigabe. Eingeschränkt: kein Fingerklick bei Sidecar. Offen: Spielerfenster auf dem iPad, Freigabe und Rücknahme live, Handout-Abschnitte, Lesbarkeit, Sicherung/Wiederherstellung, externer Monitor. Fehlt: eingeschränkter Spielerzugang für Safari; WLAN-Freigabe bleibt aus. Bleibt in_arbeit, bis das Abnahmekriterium erfüllt ist.

## F16 · Startzustand und Sicherung für Freitag herstellen

- [ ] **P0 · Technik · offen**

Auf einer Testkopie prüfen, dann vor dem Spiel sichern und gewünschten Anfang in der App einstellen. Bestehende Sitzung steht auf Buchbinderei, Startszene ist bei den Leitners. Testfortschritt nicht in die echte Sitzung übernehmen.

**Fertig, wenn:** Passende Sitzung, Tageszeit und Anfangsort sind gewählt; nur beabsichtigte Spielerfreigaben aktiv; aktuelle Sicherung vorhanden.

**Abhängigkeiten:** F15

**Bezug:** `ort-leitner`, `state`, `sessions`

## F17 · F06 als lesbares Handout ausformulieren

- [x] **P1 · Inhalt · erledigt**

Nach Quellenabgleich aus den Versuchsunterlagen einen konkreten Spielertext erstellen; tatsächliche Belege von SL-Wahrheit trennen.

**Fertig, wenn:** F06 ist ohne Redaktionskommentare als Fund nutzbar und verrät nur belegbare Tatsachen.

**Abhängigkeiten:** F04

**Bezug:** `hw-f06`, `obj-versuch`

**Nachweis:** 17.12.2026, Claude (Issue #14): Vollständiger Handoutentwurf mit Rückverfolgung jeder Aussage in session/entwuerfe/F17-versuchsakte.md. Keine Versuchstechnik, Daten oder neuen Motive. Bleibt in_arbeit bis zur Durchsicht durch Nico/Codex und Übernahme als spielertext an hw-f06. 17.12.2026, Claude (Issue #21): Abgrenzung ergänzt; Entwurf gilt nur für das zurückgehaltene Original. Freiwillig herausgegebene geschwärzte Abschrift ist als obj-abschrift/hw-f10 umgesetzt. 18.12.2026, Claude (Issue #26): Spielertext von hw-f06 als privater Notizzettel aus der Schlussredaktion übernommen; SL-Auswertung nach notizen verschoben; verrät nur Beschlossenes, kein Datum und keine Technik. F10 unverändert. Ersetzt den Entwurf session/entwuerfe/F17-versuchsakte.md.

## F18 · F09 Bibliothekswegweiser fertigstellen

- [x] **P1 · Inhalt · erledigt**

Wortlaut, Fundposition und Gestaltung festlegen. Karte beziehungsweise Verweis erschließt zunächst nur den Bestand, nicht automatisch das Ritualwissen.

**Fertig, wenn:** Der Fund lässt sich beschreiben oder zeigen und führt plausibel zur Bibliothek.

**Abhängigkeiten:** keine

**Bezug:** `hw-f09`, `obj-bibkarte`

**Nachweis:** 17.12.2026, Claude (Issue #21, Beschluss Nico): obj-bibkarte als gewöhnliche Bestandskarte bei Falkenrieds Forschungsunterlagen (raum-falkenried-labor), hw-f09 mit Wortlaut und Spielerfeldern; führt nur zum Bestand, nicht zum Ritual- oder Transferwissen.

## F19 · Wichtige Fundstücke für Spieler vorbereiten

- [ ] **P1 · Inhalt · in_arbeit**

Spielername, Beschreibung und nötige Abschnitte für Kalender, Nachricht, Heft und Ritualunterlagen ergänzen. Nur die Einladung besitzt bisher Spielerfelder; Illustrationen sind optional.

**Fertig, wenn:** Die am Freitag voraussichtlich verwendeten Fundstücke können spoilerfrei übergeben und nachgelesen werden.

**Abhängigkeiten:** F09, F11

**Bezug:** `obj-kal-emil`, `obj-berta`, `obj-heft`, `obj-kal-hanna`, `obj-alt`, `obj-nacht-kirche`

**Nachweis:** 17.12.2026, Claude (Issue #15): Spielerfelder für obj-kal-emil, obj-berta, obj-heft, obj-kal-hanna, obj-alt, obj-nacht-kirche (und obj-herkunft aus F07) vorbereitet; Übersicht session/entwuerfe/F19-inventar.md. Spielertext von hw-b03/hw-k04 bewusst leer, bis Kalenderdaten entschieden sind. Positivlisten-Simulation ohne Geheimtextlecks. Bleibt in_arbeit bis F11-Durchsicht. Keine Freigaben. 17.12.2026, Claude (Issue #19): B03/K04 datiert und Spielertexte gefüllt; einziger Blocker ist F11. 17.12.2026, Claude (Issue #21): obj-abschrift, obj-nacht-prof und obj-bibkarte mit Spielerfeldern ergänzt; Positivlisten-Simulation ohne Geheimtextlecks (11 Fundstücke). Blocker weiterhin nur F11. 18.12.2026, Claude (Issue #26): Spielerfelder ergänzt für S06, F04, F05, F06, A03, A05, H02, F07; Markdown aus allen Spielertexten entfernt. Ob alle am Abend genutzten Fundstücke abgedeckt sind, ist am Gerät noch zu prüfen.

## F20 · Veraltete App-Aussagen in Abenteuertexten korrigieren

- [x] **P1 · Dokumentation · erledigt**

Überblick, S09 und Mittagsnotiz behaupten noch, Karte oder Ereignisfunktion fehlten. Nur technische Statussätze korrigieren; erzählerische Unsicherheiten nicht beseitigen.

**Fertig, wenn:** In aktuellen Arbeitsdokumenten wird eine umgesetzte Funktion nicht mehr als fehlend bezeichnet.

**Abhängigkeiten:** keine

**Bezug:** `overview.verlauf`, `overview.notizen`, `hw-s09`, `notiz-ereignis-mittag`

**Nachweis:** 17.12.2026, Claude: overview.verlauf, overview.notizen, hw-s09 (notizen) und notiz-ereignis-mittag (App-Stand) beschreiben Karte und Ereignis Gretes Nachricht als vorhanden; Wortlaut für S09 und Mittagsnotiz aus dem übernommenen Material (mit-Ereignis) angeglichen. Nur Repository; Übernahme in die laufende App steht aus.

## F21 · Optionalen Kutscherzugang konkretisieren

- [ ] **P1 · Inhalt · zurueckgestellt**

Wenn G02 genutzt wird: Wer ist der Kutscher, wo ist er nach der Fahrt auffindbar und wo setzte er Johanna ab? Sonst ausdrücklich optional lassen.

**Fertig, wenn:** Ein nutzbarer Zugang liegt vor oder die Quelle ist als nicht benötigte Option zurückgestellt.

**Abhängigkeiten:** F09

**Bezug:** `hw-g02`, `nsc-kutscher`

**Nachweis:** 17.12.2026, Claude (Issue #21, Beschluss Nico): Kutscherzugang für diese Vorbereitung zurückgestellt; keine Szene ausgearbeitet. nsc-kutscher und hw-g02 bleiben als IDs erhalten und sind als zurückgestellt markiert. Reisebeobachtung S09 bleibt.

## F22 · Wichtige NSC als kurze Spielhilfen vorbereiten

- [ ] **P1 · Inhalt · in_arbeit**

Für Eltern, Moser, Berta, Reiter, Konrad, Grete, Heller, Falkenried und Johanna Auftreten, Ziel, Grenze und zentrale Auskunft griffbereit halten.

**Fertig, wenn:** Die für den Abend benötigten Personen lassen sich ohne lange Textsuche darstellen.

**Abhängigkeiten:** F11

**Bezug:** `nsc-prof`, `nsc-johanna`

**Nachweis:** 17.12.2026, Claude: session/nsc-spickzettel.md aus Quellstand rev 98 verdichtet. Bleibt in Arbeit, bis F04 und F11 bestätigt sind. 17.12.2026, Claude (Issue #12): Spickzettel auf rev 100 aktualisiert: F04-Konflikthinweis und „F13 offen“ durch abgeglichenen Stand ersetzt (Verschweigen als SL-Wahrheit, Ortskenntnis nur durch die Gruppe, Obhutsangebot, Tränengrenze bei Johanna). Teilabschluss; bleibt in_arbeit bis zur F11-Prüfung. 17.12.2026, Claude (Issue #21): Spickzettel um Rabenau, Heller, Konrad, Grete, Falkenried, Johanna und Wesen nach Abschlussbeschlüssen ergänzt. Bleibt in_arbeit bis F11.

## F23 · Generalprobe der Ermittlungswege

- [ ] **P1 · Prüfung · in_arbeit**

Buchbinderei zuerst, Blumenhandlung zuerst, Kirche früh/verpasst, Falkenried gemieden und Finale ohne vollständige Beweise gedanklich beziehungsweise auf Testkopie durchgehen.

**Fertig, wenn:** Engpässe sind behoben oder mit fairen, plausiblen Ausweichwegen versehen; keine Pflicht alle Hinweise zu finden.

**Abhängigkeiten:** F06, F07, F08, F12

**Bezug:** `hw-s04b`, `hw-s09`, `hw-f03`

**Nachweis:** 17.12.2026, Claude (Issue #16): technischer Prüfbericht und Übernahmepaket in dokumentation/PRUEFBERICHT-2026-12-17-claude.md. Kein Geräte-/Gruppentest; Status unverändert. 17.12.2026 (Issue #22): Agentengestützte Generalprobe auf Stand 8eb8929, gesichert in session/GENERALPROBE-2026-12-17.md. Getestet: drei Verläufe (kooperativ, misstrauisch, frühes Landhaus) bis zur geschützten Heimkehr und Teiltest Rabenau/Falkenried bis zum Zugangskonflikt. Nicht getestet: Buchbinderei zuerst, Kirche verpasst, Gefangennahme/Tötung mit Kampf, Botenfall, menschliches Tempo, App. Befunde 2–6 umgesetzt. 17.12.2026, Claude (Issue #23): zweite agentengestützte Generalprobe auf Stand f708308 in session/testrunden/ (README, T01–T06, R1, V1, V2, NACHTEST, BEFUNDE, ABSCHLUSSBERICHT). Getestet: sechs Gruppentypen, Regression Heimkehr, Stressvarianten Angriff und gutgläubige Falkenried-Hilfe, zwei Nachtests nach Korrektur. Nicht getestet: Botenfall, Kampfwerte, erneuter Sichtbarkeitsversuch, Beichtgeheimnis, Ort konkret an Falkenried (nur Logik), App, echte Spielende. Sichere Leitungshilfen in EINSTIEG/FINALE umgesetzt; B01, B05, B08, B09, B11 brauchen Nicos Entscheidung. Status bleibt in_arbeit bis zur Probe am Tisch (F15/F16). 17.12.2026, Claude (Issue #24): Beschlüsse B01, B05, B08, B09 umgesetzt; Nachtests N3–N6 in session/testrunden/NACHTEST-24.md bestanden (Hauszuordnung über Eltern und Boten, Heller-Verweis, Johannas Anfangsbericht). Restlücke bewusst: ohne Elternkontakt nur der Ortsname. Status bleibt in_arbeit bis zur Probe am Tisch.

## F24 · Ausweichmaterial bereitlegen

- [ ] **P1 · Organisation · offen**

Wichtige Texte, Regelzettel und Ritualanleitung außerhalb der App lesbar halten; bei Bedarf drucken.

**Fertig, wenn:** Ein technischer Ausfall verhindert weder Ermittlungen noch Finale.

**Abhängigkeiten:** F03, F19

**Bezug:** Organisation / allgemeine Vorbereitung

**Nachweis:** 17.12.2026, Claude (Issue #16): technischer Prüfbericht und Übernahmepaket in dokumentation/PRUEFBERICHT-2026-12-17-claude.md. Kein Geräte-/Gruppentest; Status unverändert.

## F25 · Ton und Grenzen der Gruppe absprechen

- [ ] **P1 · Organisation · offen**

Familientod, Fremdeinfluss, Körperhorror und mögliche tragische Folgen vorab knapp einordnen; Pause-/Stoppsignal vereinbaren.

**Fertig, wenn:** Alle kennen Ton und Grenzen des Abends, ohne die Lösung vorwegzunehmen.

**Abhängigkeiten:** F01

**Bezug:** Organisation / allgemeine Vorbereitung

## L01 · Weitere Illustrationen ergänzen

- [ ] **P2 · Gestaltung · offen**

Nach Bedarf verbleibende Gegenstände illustrieren, keine Voraussetzung für Spielertexte.

**Fertig, wenn:** Nur bei klarem Mehrwert bearbeiten; keine Verzögerung der Spielvorbereitung.

**Abhängigkeiten:** F19

**Bezug:** Organisation / allgemeine Vorbereitung

## L02 · Langfristige Kosmologie und Familiengeschichte vertiefen

- [ ] **P2 · Inhalt · offen**

Ursache der Konjunktion, genaue Schutzform Falkenrieds und langfristige Verschmelzung später ausarbeiten.

**Fertig, wenn:** Erweiterungen widersprechen den Spielregeln des Auftakts nicht.

**Abhängigkeiten:** F05

**Bezug:** `notiz-wesen`

## L03 · UI-Restarbeiten und CSS aufräumen

- [ ] **P2 · Technik · offen**

Doppelte Texte auf voller Hinweisseite und harmlose CSS-Reste bei Gelegenheit bereinigen.

**Fertig, wenn:** Nachgewiesener Bediennutzen, vorhandene Tests bestehen.

**Abhängigkeiten:** keine

**Bezug:** Organisation / allgemeine Vorbereitung

## L04 · Eigenständigen Spielerzugang planen

- [ ] **P2 · Technik · offen**

Eigene Spielergeräte sind ein späterer Ausbau. Bestehende WLAN-SL-Oberfläche nicht als begrenzten Spielerzugang ausgeben.

**Fertig, wenn:** Eigene Rollen und serverseitig begrenzte Rechte erst bei tatsächlichem Bedarf implementieren.

**Abhängigkeiten:** keine

**Bezug:** Organisation / allgemeine Vorbereitung

## L05 · Johannas Hilfesuchversuch hinter Reiters Praxis behandeln

- [ ] **P2 · Inhalt · offen**

Als Hintergrund belassen oder später einen plausiblen Spielerzugang ausarbeiten; kein vorhandenes Arztwissen behaupten.

**Fertig, wenn:** Hintergrundwissen und tatsächlich ermittelbarer Hinweis sind getrennt.

**Abhängigkeiten:** keine

**Bezug:** `notiz-zeit`

## L06 · Tatwaffe und Detailzeiten bei Bedarf konkretisieren

- [ ] **P2 · Inhalt · offen**

Konkreter schwerer Gegenstand und Minutenwerte sind nicht festgelegt. Nur ausarbeiten, wenn im Spiel relevant; entfernte Tatortgegenstände nicht wieder als Funde einführen.

**Fertig, wenn:** Keine Widersprüche zum bereinigten Tatort.

**Abhängigkeiten:** keine

**Bezug:** `notiz-zeit`, `hw-g03`
