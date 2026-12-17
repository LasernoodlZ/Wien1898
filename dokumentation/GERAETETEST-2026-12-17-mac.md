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
| Abenteuer in der App | `98fe981f00e5`, **rev 98**, 159 Einträge, vom Windows-PC übernommen. Der neuere Repository-Inhalt (rev 103, 163 Einträge) ist **noch nicht** eingespielt. |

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

1. Repository-Inhalt rev 103 über **„Aktualisieren“** mit Vorschau und Sicherung in die Mac-App übernehmen (Spielstand und Sitzung bleiben).
2. G12 bis G16 am Gerät durchgehen, besonders das Spielerfenster auf dem iPad sowie Freigabe und Rücknahme von Marker und Fundstück.
3. F16: Startzustand für Freitag festlegen (Sitzung, Tageszeit, Anfangsort, nur beabsichtigte Freigaben) und eine Sicherung anlegen.
4. Entscheiden, ob vor dem Abend ein eingeschränkter Spielerzugang für Safari gebaut wird oder die Spieler nur über Sidecar und Pencil mitlesen.
5. G17: Externen Monitor anschließen und das Spielerfenster dorthin verschieben, falls er statt des iPads die Karte zeigen soll.
