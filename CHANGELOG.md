# Änderungen

## 18.12.2026 · Einstieg, Spieler-Titelbild und Leitner-Einladung (Issue #27)

**Inhalt** (kampagne/wien-1898.json, rev 105):
- Angenommener Vorlesetext und Ablauf des Einstiegs im Überblick.
- Öffentlicher Spielertitel „Wien 1898 · Der Fall Leitner · 17. Oktober 1898“.
- Neu: obj-einladung-leitner mit dem Abschnitt „Brief“ (hw-einladung-leitner) im exakten Wortlaut. Rabenau-Einladung unverändert.
- session/EINSTIEG.md verweist nur noch auf diese eine Quelle.

**App:**
- Neue Ansicht **Einstieg** (Seitenleiste, Überblick, Sitzungskopf) mit drei Aktionen:
  - „Spielertitel zeigen“
  - „Einladung der Familie Leitner zeigen“: gibt genau Gegenstand und Brief frei und öffnet ihn
  - „Zur Sitzung“: setzt die laufende Sitzung fort, legt nur ohne Sitzung die erste an
- Öffnen der Ansicht ändert nichts am Spielstand.
- Spielerfenster: neues Titelbild in Elfenbein, Anthrazit und Bordeaux mit lokalen Schriften.
- Die Spielleitung kann das Spielerfenster umschalten (Titel, Karte, Fundstücke), auch aus „Sitzung leiten“. Gespeichert als `state.anzeige`, getrennt von den Freigaben. Neue Positivliste `GET /api/spieler/anzeige/:id`.
- Handout-Abschnitte erscheinen als schlichte Papierkarte in Vollkorn. Ohne Illustration steht nur ein kleines Symbol über dem Text.
- Neues Feld „Zum Einstieg zeigen“ an Hinweisen. Fünf neue Überblicksfelder, auch im Markdown-Format.
- Tests: app/test/einstieg.test.js (6 neue Tests, 84 insgesamt).

## 18.12.2026 · Mac-App auf Repository-Inhalt aktualisiert

- Über die Aktualisierungsfunktion der App übernommen: 4 neue und 72 geänderte Einträge sowie der Überblick. 0 Konflikte, 0 Löschungen. Spielstand, Sitzung und Markerpositionen bleiben erhalten.
- Protokoll und Prüfungen A01–A10 im Nachtrag zu dokumentation/GERAETETEST-2026-12-17-mac.md. Befund: Der Markdown-Weg rundet Markerpositionen, deshalb wurde die JSON-Quelle verwendet. Keine Live-Daten im Repository.

## 17.12.2026 · GERÄTETEST MacBook und iPad (F15)

- Neu: dokumentation/GERAETETEST-2026-12-17-mac.md mit Einrichtung auf dem Mac, Übernahme des Windows-Spielstands und 18 gekennzeichneten Prüfpunkten (bestanden auf dem Gerät, bestanden technisch, eingeschränkt, offen, fehlt).
- F15 auf in_arbeit mit Nachweis; Prüfbericht und README verweisen auf das Protokoll. Keine Inhalts- oder App-Änderung, keine Live-Daten im Repository.

## 17.12.2026 · Abschließende Inhaltsbeschlüsse (Issue #21)

- Rabenau, Heller, St. Severin, Falkenried, Johanna/Wesen, Grete/Bote, Bibliothekskarte und Kutscher nach Nicos Beschlüssen in 27 Einträgen angepasst; neu: geschwärzte Abschrift (obj-abschrift, hw-f10).
- Sichtbarkeitsregel (je Figur 70 %) als vereinbarte Szenenregel in raum-land-stube, SPIELLOGIK, FINALE, Spickzettel. Optionaler Ausklang in FINALE.md.
- F08, F18 erledigt; F21 zurückgestellt; F11, F12, F17, F19, F22 mit Nachweis in Arbeit. Nur Repository, keine Freigaben.

## 17.12.2026 · Einstieg und Probenvorschläge (Issue #20)

- Neu: session/EINSTIEG.md (Ablauf, Einladung, fester Einstieg, Spickzettel Elterngespräch) und session/PROBENVORSCHLAEGE.md (Grundsätze, Vorschläge je Szene).
- Feld `proben` (vorhandenes Schema) in 13 Szenen mit Kurzvorschlägen; overview.regelwerk und overview.gruppe auf Beschluss. Abendplan, ENTSCHEIDUNGEN, F01/F02/F03/F10/F14 aktualisiert. Keine Spielerfelder, keine Freigaben, App unberührt.

## 17.12.2026 · Spieltag 17. Oktober 1898 (Issue #19)

- B03 und K04 mit Kalenderdaten (2.–15. Oktober 1898) und fertigen Spielertexten; R02 auf 10. Oktober datiert; Einladung B04 auf Donnerstag, 29. September 1898.
- Zeitstrahl, Aufhänger und Ton mit Datumsankern bzw. Herbststimmung; ENTSCHEIDUNGEN, PROJEKTSTAND, F19-Übersicht und Prüfbericht nachgetragen. Kein Versuchsdatum. Nur Repository.

## 17.12.2026 · Prüfbericht und Übernahmepaket (Issue #16)

- dokumentation/PRUEFBERICHT-2026-12-17-claude.md: Prüfungen, offene Inhalte, Übernahmeanleitung, Änderungsliste nach ID. Kein App-Eingriff, kein Gerätetest.

## 17.12.2026 · Inventarentwürfe (Issue #15)

- Spielername/-text für sechs Fundstücke und Abschnittstitel/Spielertexte ihrer Hinweise vorbereitet (Übersicht session/entwuerfe/F19-inventar.md). Heft und Taschenkalender ohne Spielertext, bis Kalenderdaten entschieden sind. Keine Freigaben, F19 in_arbeit.

## 17.12.2026 · Entwurf F06-Versuchsakte (Issue #14)

- session/entwuerfe/F17-versuchsakte.md: lesbarer Handoutentwurf zu hw-f06 mit Quellentabelle. Nicht übernommen, keine Freigabe. F17 in_arbeit.

## 17.12.2026 · Warnungen in Spielerquellen (Issue #13)

- hw-s03, hw-s04a, hw-s05, hw-f04: Klartextwarnungen ergänzt (Schutz bei Trennung/Fang, dauerhafter Seelenschaden ohne Träne, Tod Johannas bei Tötung des gebundenen Wesens auch mit Träne). hw-f03: mündliche Warnung der Professorin nach vorbereiteter Fassung.
- Keine neuen Quellen, Bedingungen oder Ritualtexte; F07-Notiz unberührt. F06 erledigt. Nur Repository.

## 17.12.2026 · F07 Herkunftsnotiz bei Heller (Issue #17)

- Neu: Gegenstand obj-herkunft („Alte Herkunftsnotiz“, bei Heller) und Hinweis hw-h03 → er-heimkehr mit Nicos freigegebenem, leicht geglättetem Text. Spielername, Spielertext und Abschnitt vorbereitet; keine Freigabe.
- nsc-heller.weiss, Spickzettel, HINWEISWEGE, UEBERGABE, PROJEKTSTAND, ENTSCHEIDUNGEN angepasst; Bibliotheksvorschlag hw-f04b als ersetzt markiert. F07 erledigt. Inhalt jetzt 161 Einträge.
- Nur Repository, App unberührt.

## 17.12.2026 · Restwidersprüche und Spickzettel (Issue #12)

- obj-traene: „Preis noch offen“ durch Hellers Etikett (Nr. 1147 · 4 fl. 50 kr.) ersetzt. obj-karte: Adresse Gloriettegasse 21 statt „noch offen“. hw-g02: Absetzpunkt Wegkapelle eingetragen; Person und Auffindbarkeit bleiben offen (F21). notiz-redaktion: F09-Angaben als festgelegt vermerkt.
- session/nsc-spickzettel.md: Falkenried-Abschnitt auf F04/F13-Stand; Wissensgrenzen von Rabenau, Reiter und Heller (kein Magie- und Forschungswissen) betont; Tränengrenze bei Johanna.
- vorschlag-f09-platzhalter.md als historisch markiert; CLAUDE.md-Konflikthinweis auf erledigten F04-Stand gebracht.
- Offen bleiben bewusst: Versuchstechnik und -datum, Kutscher (F21), F11-Redaktion. Nur Repository, App unberührt.

## 17.12.2026 · Zusammenführung PR #10 mit main (Issue #11)

- PR #10 (F09/F20/Spickzettel, Stand bf2e55c) mit main 43924e5 (Tränengrenze, Obhutsangebot, Spiellogik/Finale) zusammengeführt. rev 100.
- Feldweise Konfliktauflösung: overview.wahrheit und overview.enden aus main (Verschweigen, Tränengrenze), overview.verlauf und overview.notizen aus PR #10 (F20); notiz-zeit mit main-Fassung zu Falkenrieds Ortskenntnis plus Lindenhain statt [Ortschaft]. Drei-Wege-Prüfung aller 159 Einträge: keine Felder verloren.
- Nur Repository; die laufende App bleibt unberührt.

## 17.12.2026 · F20, Vorschlag F09, NSC-Spickzettel

- F20: Veraltete Sätze zu fehlender Karte und fehlendem Mittagsereignis in Überblick, S09 und Mittagsnotiz korrigiert. Nur Repository, nicht in die laufende App übernommen.
- F09: Dorf Lindenhain, Adressen mit Hausnummern und übrige Platzhalter nach Nicos Freigabe übernommen; Spielschuld 1.000 Gulden; F09 erledigt.
- F22: NSC-Spickzettel in session/nsc-spickzettel.md aus dem vorhandenen Stand verdichtet.

## 17.12.2026 · Zentrale Arbeitsgrundlage

- Lokalen Abenteuerstand rev 98 vollständig als Inhaltsquelle übernommen; echte Sitzungen, Fortschritt und Einstellungen ausgeschlossen.
- App-Quellstand einschließlich Tests und historischer Dokumentation übernommen.
- Alle acht referenzierten Medien gesichert: Stadtplan, sechs Symbole und Einladung.
- Projektstand, Entscheidungen, Quellenkonflikte und Aufgaben bis Freitag dokumentiert.
- Aufgaben mit stabilen IDs, Prioritäten, Abhängigkeiten und Abnahmekriterien angelegt.
- Claude-Code-Einstieg, Arbeitsregeln und sichere App-Übernahme dokumentiert.
- Keine kreative offene Entscheidung eigenmächtig entschieden und Original-App nicht verändert.

## 17.12.2026 · Beschlüsse, Spiellogik und Finale

- Nicos bestätigte Grenze der Träne und Falkenrieds Ortskenntnis/Obhutsangebot dokumentiert und in der Repository-Inhaltsquelle ergänzt.
- Historischen Beschluss zu Falkenrieds Versuch abgeglichen; keine neue Versuchstechnik und kein fertiger Aktenwortlaut behauptet.
- Regelübersicht, Finalszene, Warnvorschläge, zweiter Heimkehrzugang und Zustellmatrix ausgearbeitet.
- F04/F05/F13 dokumentiert abgeschlossen; F06/F07/F08/F12 mit präziser Restarbeit in Arbeit.
- Keine Übernahme in die laufende App.
