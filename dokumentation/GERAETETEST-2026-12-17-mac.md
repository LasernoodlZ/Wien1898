# GERÄTETEST · MacBook und iPad · 17.12.2026

> **Art:** Gerätetest auf den echten Geräten (Aufgabe **F15**), **kein** agentengestützter Inhaltstest.
> Die Agenten-Generalproben stehen getrennt in [session/GENERALPROBE-2026-12-17.md](../session/GENERALPROBE-2026-12-17.md) und [session/testrunden/](../session/testrunden/README.md).

Durchgeführt am 17.12.2026 abends von Nico (Bedienung der Geräte) und Claude Code (Einrichtung und technische Prüfung im Terminal des MacBooks). Claude konnte den Bildschirm nicht sehen. Alles, was am Bildschirm oder am iPad beobachtet wurde, stammt aus Nicos Rückmeldung.

## Kennzeichnung der Ergebnisse

| Kennzeichen | Bedeutung |
|---|---|
| **BESTANDEN · Gerät** | Auf dem echten Gerät durchgeführt und von Nico bestätigt |
| **BESTANDEN · technisch** | Von Claude per Terminal oder App-Schnittstelle geprüft, ohne Sicht auf den Bildschirm |
| **EINGESCHRÄNKT** | Funktioniert, aber mit einer Grenze, die für den Spielabend wichtig ist |
| **OFFEN** | Noch nicht getestet |
| **FEHLT** | Funktion ist in der App nicht vorhanden |

## Geräte und Quellstand

| | |
|---|---|
| Spielleitung | MacBook Air M2 (2022, arm64), macOS Tahoe 26.3 |
| Zusatzbildschirm | iPad 9. Generation, gemeldetes iPadOS 27.2.1, als erweiterter Bildschirm über Apple Sidecar. Ob per Kabel oder drahtlos verbunden, wurde nicht erfasst. |
| Tragbarer externer Monitor | in diesem Test **nicht verwendet** |
| Quellstand | Branch `claude/project-thread-nzn3hw` (PR #18), Commit `fc1f0bd`, lokal als Branch `setup-mac`. PR #18 wurde nicht zusammengeführt. |
| Laufzeit | Node.js 26.15.1, npm 11.21.3, Electron 42.11.18 (arm64) |
| Abenteuer in der App | Beim Test am 17.12.: `98fe981f00e5`, rev 98, 159 Einträge, vom Windows-PC übernommen. **Seit 18.12. aktualisiert** auf den Repository-Inhalt (163 Einträge, App-rev 99), siehe [Nachtrag](#nachtrag--aktualisierung-auf-den-repository-inhalt-18122026). |

## Einrichtung auf dem Mac

1. Xcode-Kommandozeilenwerkzeuge (Git, Python) und GitHub CLI installiert. Node.js und npm waren vorhanden.
2. Repository nach `~/Wien1898` geklont und auf `fc1f0bd` festgesetzt.
3. In `app/`: `npm ci` (mit Lockfile). Die verwendete Electron-Version lädt ihr Programm erst beim ersten Laden des Pakets. Der Download wurde vorab angestoßen und gegen die mitgelieferten Prüfsummen geprüft.
4. Erster Start mit `npm start`. Der Server lauscht nur auf `127.0.0.1:4780`, WLAN-Zugriff ist aus.
5. Start ohne Terminal: Auf dem Schreibtisch liegt die Start-App „Wien 1898 Spielleiter“, die Electron mit `~/Wien1898/app` öffnet. Im Dock heißt das Programm weiterhin „Electron“.

## Übernahme des Spielstands vom Windows-PC

- Quelle: `data.zip` aus dem Datenordner der Original-App, per iCloud Drive übertragen.
- Entpackt in einen eigenen Übernahmeordner außerhalb des Repositorys, mit SHA-256-Prüfsumme der ZIP.
- Bei geschlossener App in den leeren Ordner `app/data/` kopiert:
  - `abenteuer/98fe981f00e5.json`, identisch zum Original
  - 8 Bilder aus `medien/`, Byte für Byte gleich mit `kampagne/medien/`
- **Nicht übernommen:**
  - `einstellungen.json` (PIN und Tokens des PCs). Der Mac nutzt eigene Einstellungen.
  - Die Windows-Sicherungen. Sie liegen nur als Archiv im Übernahmeordner.
- Übernommener Spielstand:
  - Tageszeit „morgens“
  - nur `ort-leitner` als bekannt und besucht markiert
  - keine freigegebenen Fundstücke
  - Sitzung 1 vom 16.12.2026 mit 5 automatischen Schauplatzwechseln, vermutlich aus der Vorbereitung
- Ab der Übernahme ist **der Mac der maßgebliche Spielstand**. Es findet kein Abgleich mit dem Windows-PC statt.

Keine Live-Daten, PINs, Tokens oder Sicherungen wurden in das Repository übernommen.

## Ergebnisse

| Nr. | Prüfung | Ergebnis | Nachweis |
|---|---|---|---|
| G01 | Inhaltsprüfung `node scripts/check.cjs` | **BESTANDEN · technisch** | 163 Einträge, 0 Strukturprobleme, 0 Fehlschläge |
| G02 | App-Tests `npm test` | **BESTANDEN · technisch** | 78 von 78 bestanden |
| G03 | App-Start auf dem MacBook | **BESTANDEN · Gerät** | Fenster erscheint. Server nur lokal erreichbar, Startseite HTTP 200 |
| G04 | Erneuter Start | **BESTANDEN · Gerät** | Mehrfach geschlossen und neu gestartet, zuletzt über die Start-App |
| G05 | Übernommener Spielstand nach Neustart | **BESTANDEN · technisch** | Über die App-Schnittstelle: rev 98, 159 Einträge, 1 Sitzung, Spielstand wie übernommen |
| G06 | Bilder | **BESTANDEN · technisch** | Alle 8 referenzierten Bilder liefert der Server mit HTTP 200 aus |
| G07 | Spielerkarte zeigt nur freigegebene Marker | **BESTANDEN · technisch** | Die Spielerschnittstelle liefert nur den sichtbaren Marker „Haus Leitner“ mit Name, Symbol und Position. Die übrigen 8 Marker fehlen, wie es sein soll. |
| G08 | Fundstücke ohne Freigabe | **BESTANDEN · technisch** | Spielerschnittstelle liefert eine leere Liste |
| G09 | iPad als erweiterter Bildschirm (Sidecar) | **BESTANDEN · Gerät** | Verbindung über die Bildschirmerweiterung von macOS funktioniert, auf dem erweiterten Bildschirm lässt sich arbeiten |
| G10 | Bedienung mit dem Apple Pencil | **BESTANDEN · Gerät** | Der Pencil steuert Zeiger und Klicks. Spieler können die Bedienung kurz übernehmen. |
| G11 | Bedienung mit dem Finger | **EINGESCHRÄNKT** | Ein Fingertipp klickt bei Sidecar nicht und bewegt den Zeiger nicht. Diese Grenze ist von Apple so vorgesehen und lässt sich nicht einstellen. Es gehen nur Gesten wie Scrollen und Zoomen. |
| G12 | Spielerfenster (Karte) auf dem erweiterten Bildschirm | **OFFEN** | Laut Nico ist der erweiterte Bildschirm dafür geeignet. Das Verschieben und Anzeigen des Spielerfensters wurde nicht ausdrücklich getestet. |
| G13 | Freigeben und Zurücknehmen einzelner Marker live | **OFFEN** | |
| G14 | Fundstück und separat freigegebene Handout-Abschnitte | **OFFEN** | |
| G15 | Lesbarkeit der Karte und Fundstücke am Tisch | **OFFEN** | |
| G16 | Sichern und Wiederherstellen | **OFFEN** | Im Mac-Ordner `app/data/sicherungen/` liegt noch keine Sicherung |
| G17 | Tragbarer externer Monitor | **OFFEN** | Anschlüsse und Anzeige noch nicht geprüft |
| G18 | Eigenständige, eingeschränkte Spieleransicht in Safari auf dem iPad | **FEHLT** | Siehe nächster Abschnitt |

## Bewertung für den Spielabend

**iPad per Sidecar** ist als erweiterter Bildschirm brauchbar, zum Beispiel für die Spielerkarte. Es bleibt aber ein Bildschirm des MacBooks, kein eigenes Gerät:
- Übernehmen Spieler mit dem Pencil die Bedienung, steuern sie denselben Mac-Zeiger wie die Spielleitung. Danach muss die Spielleitung den Zeiger zurückholen.
- Fenster lassen sich zwischen den Bildschirmen verschieben. Auf dem iPad darf deshalb nur das Spielerfenster liegen.
- Im Modus **Spiegeln** statt Erweitern sähen die Spieler die vollständige Spielleiter-Ansicht. Diesen Modus am Tisch nicht verwenden.

**Eigener Spielerzugang fehlt (G18).** Die vorhandene WLAN-Freigabe meldet jedes Gerät nach PIN-Eingabe mit einem vollen Spielleiter-Token an. Es kann dann alle Abenteuerdaten lesen und ändern. Sie ist **kein** eingeschränkter Spielerzugang und wurde nicht eingeschaltet.

Für eigenständiges Nachlesen in Safari auf dem iPad wäre mindestens nötig:
- ein eigener Zugang mit getrennter PIN oder Token für eine Rolle „Spieler“,
- serverseitig auf die Spielerschnittstellen (`/api/spieler/karte`, `/api/spieler/fundstuecke`), die zugehörigen Bilder und die Seite `karte.html` beschränkt,
- jede andere Anfrage mit 403 abgelehnt.

Nur die Navigation auszublenden genügt nicht. Diese Erweiterung ist ein Vorschlag und **nicht umgesetzt**.

## Nächste Schritte

1. ~~Repository-Inhalt rev 103 über „Aktualisieren“ in die Mac-App übernehmen.~~ Erledigt am 18.12.2026, siehe Nachtrag.
2. G12 bis G16 am Gerät durchgehen, besonders das Spielerfenster auf dem iPad sowie Freigabe und Rücknahme von Marker und Fundstück.
3. F16: Startzustand für Freitag festlegen (Sitzung, Tageszeit, Anfangsort, nur beabsichtigte Freigaben) und eine Sicherung anlegen.
4. Entscheiden, ob vor dem Abend ein eingeschränkter Spielerzugang für Safari gebaut wird oder die Spieler nur über Sidecar und Pencil mitlesen.
5. G17: Externen Monitor anschließen und das Spielerfenster dorthin verschieben, falls er statt des iPads die Karte zeigen soll.

## Nachtrag · Aktualisierung auf den Repository-Inhalt (18.12.2026)

> **Art:** technische Übernahme und Prüfung durch Claude Code auf dem MacBook, kein neuer Gerätetest. Am Bildschirm wurde nichts geprüft.

**Quellstand:** Programmcode und Inhalt aus `311c4e6` (PR #25), der direkt auf PR #18 (`fc1f0bd`) aufbaut. Am 18.12. um 00:05 Uhr gab es keine neueren Commits. Kein PR wurde zusammengeführt. Der App-Code ist unverändert gegenüber dem Gerätetest, der Arbeitsordner hatte keine lokalen Änderungen.

**Ablauf:**
1. Datenordner der App vorher vollständig gesichert, außerhalb des Repositorys und mit SHA-256-Prüfsummen. Die Kopie ist identisch zum Original.
2. Basis geprüft: Die SHA-256 der Mac-Abenteuerdatei stimmt mit `sha256Original` in `dokumentation/quellenstand.json` überein (`41febcb3…`). Seit der Repository-Erstellung gab es also keine lokalen Bearbeitungen.
3. Vorschau mit dem Code der App erzeugt: `VALIDATE.validate` und `VALIDATE.diffUpdate`, wie die Oberfläche es beim Aktualisieren tut. Als Exportzeitpunkt galt der Basisstand `2026-12-16T23:26:30.753Z`, damit spätere lokale Änderungen als Konflikt erscheinen würden.
4. Übernahme über `POST /api/adventures/98fe981f00e5/update` mit der Standardauswahl der Oberfläche: alle neuen Einträge, alle konfliktfreien Änderungen, der Überblick und keine Löschungen. Der Server legte vorher selbst `sicherungen/98fe981f00e5-vor-aktualisierung-2026-12-17T23-06-58-595Z.json` an.

**Vorschau:**

| | |
|---|---|
| Neu | 4: `obj-herkunft`, `obj-abschrift`, `hw-h03`, `hw-f10` |
| Geändert | 72 Einträge, alle über die ID zugeordnet, **0 Konflikte** |
| Unverändert | 87, darunter die Karte mit allen Markerpositionen |
| Fehlt in der Datei | 0, es wurde nichts gelöscht |
| Überblick | 8 Felder |
| Prüfmeldungen | 31 Hinweise (Quellenempfehlungen), keine Fehler oder Korrekturen |

**Befund – Markdown-Weg ist für die Karte verlustbehaftet:** Wird die Lesefassung `kampagne/ABENTEUER.md` statt der JSON-Quelle eingelesen, rundet der Markdown-Leser die Markerpositionen (z. B. 0,5196 → 0,52). Die Karte erschiene dann als geändert, und alle 9 Marker würden leicht verschoben. Daneben weichen Leerzeichen und leere Felder ab. Deshalb wurde **`kampagne/wien-1898.json`** übernommen. Für künftige Aktualisierungen gilt: JSON-Quelle verwenden oder die Karte in der Vorschau abwählen.

**Ergebnisse:**

| Nr. | Prüfung | Ergebnis | Nachweis |
|---|---|---|---|
| A01 | Inhalt gleich Repository | **BESTANDEN · technisch** | 163 Einträge. Titel, Zuordnung und alle Felder stimmen bei allen Einträgen mit `kampagne/wien-1898.json` überein, der Überblick ebenso. App-rev 99, die App zählt eigene Speicherungen. |
| A02 | Spielstand erhalten | **BESTANDEN · technisch** | Identisch zum Stand vor der Aktualisierung: Tageszeit „morgens“, `ort-leitner` bekannt und besucht |
| A03 | Sitzungen erhalten | **BESTANDEN · technisch** | 1 Sitzung, 5 Mitschrift-Einträge, identisch |
| A04 | Karte und Markerpositionen | **BESTANDEN · technisch** | Unverändert |
| A05 | Medien | **BESTANDEN · technisch** | 8 Bildverweise, alle mit HTTP 200 ausgeliefert |
| A06 | Freigaben | **BESTANDEN · technisch** | Spielerkarte nur „Haus Leitner“. Fundstücke 0, auch die 2 neuen Gegenstände sind nicht freigegeben. |
| A07 | Speicherung nach Neustart | **BESTANDEN · technisch** | Server beendet, App über die Start-App neu gestartet, A01 bis A06 erneut bestanden |
| A08 | App-Tests `npm test` | **BESTANDEN · technisch** | 78 von 78 |
| A09 | Inhaltsprüfung `node scripts/check.cjs` | **BESTANDEN · technisch** | 163 Einträge, 0 Strukturprobleme, 0 Fehlschläge |
| A10 | Sicherung vorhanden (Teil von G16) | **BESTANDEN · technisch** | Server-Sicherung vor der Aktualisierung und Tagessicherung in `app/data/sicherungen/`, dazu die externe Kopie. **Wiederherstellen ist weiter OFFEN.** |

Die Geräteprüfungen G12 bis G18 bleiben unverändert offen.

## Nachtrag 2 · Übernahme von Issue #27 (18.12.2026, 18:45 Uhr)

> **Art:** technische Übernahme durch Claude Code auf dem MacBook. Am Bildschirm wurde nichts geprüft; Sichtprüfung auf dem iPad/Sidecar steht aus.

**Programmcode:** Die Start-App öffnet `~/Wien1898/app`. Seit dem Wechsel auf den Zweig `claude/app-intro-leitner-27` läuft also der neue Code: Einstiegsansicht, Spieler-Titelbild, Umschalter für das Spielerfenster, Papierkarte für Handouts.

**Ablauf der Übernahme:**
1. Datenordner vollständig gesichert nach `~/Wien1898-Sicherungen/2026-12-18_1845-vor-einstieg-27/`, 19 Dateien, mit SHA-256-Prüfsummen. Die Kopie ist identisch zum Original.
2. Dreiwegevergleich: Basis war die letzte Übernahme (`311c4e6`), dazu der Mac-Stand (rev 111) und das Repository (rev 105).
   - Lokal nur `spielerbild` an 6 Gegenständen geändert (obj-berta, obj-heft, obj-kal-hanna, obj-alt, obj-herkunft, obj-abschrift). Diese Bilder sind nicht im Repository und blieben unberührt.
   - Im Repository geändert: 19 Hinweise aus #26 sowie 2 neue Einträge (obj-einladung-leitner, hw-einladung-leitner) und 5 neue Überblicksfelder.
   - Überschneidungen: keine.
3. Übernahme über `POST /api/adventures/98fe981f00e5/update`:
   - nur die 21 Einträge und die 5 Felder, keine Löschungen
   - Server-Sicherung `98fe981f00e5-vor-aktualisierung-2026-12-18T17-45-25-954Z.json`
   - keine Korrekturen

**Ergebnis (technisch geprüft):**
- App-rev 112, 165 Einträge, inhaltlich gleich `kampagne/wien-1898.json`. Einzige Abweichung sind die 6 lokalen Bilder.
- Spielstand, 2 Sitzungen, Karte und übrige Überblicksfelder sind unverändert.
- Spielerfenster: keine Fundstücke und keine Anzeige. **Die Einladung wurde nicht automatisch gezeigt**, das geschieht erst mit Nicos Klick auf „Einladung der Familie Leitner zeigen“.
- Danach Server beendet, gespeicherte Datei erneut gelesen.

Offen: Sichtprüfung von Titelbild und Brief auf dem iPad, live gesteuert aus der Einstiegsansicht.

**Hinweis für den Abend:** Die 6 Bilder aus der Sicherung „vor-hinweisbildern“ sind nur auf dem Mac zugeordnet. Bei einer späteren Übernahme aus dem Repository dürfen sie nicht überschrieben werden: wieder per Dreiwegevergleich übernehmen oder die Einträge abwählen.
