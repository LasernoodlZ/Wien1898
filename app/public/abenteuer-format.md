# Spielleiter-Abenteuerformat (Version 2)

Du schreibst ein Rollenspiel-Abenteuer, das in die App „Spielleiter“ importiert wird. Halte dich genau an dieses Format. Es ist normales Markdown mit festen Überschriften. Das Regelwerk ist egal: Werte und Proben stehen als freier Text.

## Grundregeln

1. Jeder Eintrag beginnt mit **genau einer Raute**: `# Art: Titel`. Erlaubte Arten stehen unten.
2. Direkt darunter folgen kurze Angaben als `Feld: Wert`, eine pro Zeile.
3. Längere Texte stehen unter `## Feldname` und gehen bis zur nächsten `##`- oder `#`-Überschrift. Darin sind normales Markdown, Listen, **fett** und Überschriften ab `###` erlaubt, aber keine `#`- oder `##`-Zeilen.
4. Der erste Eintrag ist immer `# Abenteuer: Titel`.
5. **Verweise:** Erwähnst du einen anderen Eintrag im Text, schreib `[[Titel]]` mit exakt demselben Titel. Für gebeugte Formen `[[Titel|Anzeigetext]]`, z. B. `[[Alte Mühle|der alten Mühle]]`.
6. **Verweisfelder** (Kapitel, Schauplatz, Ort, Fraktion, Fundort, Führt zu, Anführung) enthalten nur den exakten Titel eines anderen Eintrags, ohne Klammern.
7. Titel sind eindeutig. Zwei Einträge dürfen nicht denselben Titel haben.
8. **Weitere Namen:** Wird eine Figur oder ein Ort auch anders genannt, schreib `Aliase: Clara, Prof. Dr. von Falkenried` (durch Komma getrennt). Verweise auf diese Namen führen dann zum selben Eintrag. Ein weiterer Name darf nicht zugleich Titel eines anderen Eintrags sein.
9. **IDs:** Steht in einem Eintrag eine Zeile `ID: …`, übernimm sie **unverändert**. Sie verbindet den Eintrag mit dem bestehenden Abenteuer, damit Änderungen später sauber eingespielt werden. Für neue Einträge lässt du `ID:` weg.
10. **Kein Spielstand:** Ob ein Hinweis gefunden, eine Erkenntnis verstanden oder wie weit eine Uhr fortgeschritten ist, gehört nicht in die Vorlage – das hält die App während des Spiels selbst fest.
11. Gib nur das Dokument aus, ohne Einleitung und ohne Schlusssatz.

## Reihenfolge und Zugehörigkeit

Schreib die Handlung von oben nach unten: Kapitel → seine Schauplätze → deren Szenen. Ein Schauplatz gehört automatisch zum letzten Kapitel darüber, eine Szene zum letzten Schauplatz darüber (oder zum Kapitel, wenn seit dem Kapitel kein Schauplatz kam). Mit `Kapitel: Titel` oder `Schauplatz: Titel` lässt sich das ausdrücklich festlegen. Liegt ein Raum in einem anderen Raum (z. B. ein Schrank in der Registratur), schreib beim inneren `Gehört zu: Registratur`. Danach folgen NSC, Fraktionen, Hinweise, Erkenntnisse usw. in beliebiger Reihenfolge.

## Arten und Felder

`Feld:` = kurze Angabe in einer Zeile · `## Feld` = längerer Text

**# Abenteuer: Titel**
- `Regelwerk:` `Gruppe:` (z. B. „4 Spieler, Einsteiger“) `Ton:` `Tageszeiten:` (optional, durch Komma getrennt; Standard: morgens, mittags, abends, nachts)
- `## Aufhänger` `## Wahrheit` (was wirklich geschah – nur für die Spielleitung) `## Verlauf` `## Enden` `## Notizen`

**# Kapitel: Titel**
- `## Ziel` (worum es geht) `## Einstieg` `## Ablauf` `## Abschluss` (Übergang zum nächsten Kapitel) `## Notizen`

**# Schauplatz: Titel** (ein Ort)
- `Kapitel:` (optional) `Kurz:` (ein Satz) `Stimmung:` (Atmosphäre, Musik)
- `## Vorlesetext` (wird den Spielern vorgelesen) `## Beschreibung` (für die Spielleitung) `## Tageszeiten` (eine Zeile je Tageszeit, z. B. `abends: Der Saal ist voll.`) `## Notizen`

**# Szene: Titel** (Szene, Raum oder nummerierter Bereich)
- `Schauplatz:`, `Kapitel:` oder `Gehört zu:` (optional) `Kennung:` (z. B. A3) `Kurz:`
- `## Vorlesetext` `## Beschreibung` (was hier ist oder passiert) `## Tageszeiten` `## Proben` (Proben und Hindernisse) `## Fundstücke` `## Weiter` (wie es weitergehen kann, mit [[Verweisen]]) `## Notizen`

**# NSC: Name**
- `Aliase:` `Rolle:` `Auffällig:` (ein einprägsames Merkmal) `Sprechweise:` `Haltung:` `Status:` `Ort:` (Schauplatz oder Szene, wo man ihn meistens trifft) `Fraktion:` `Hebel:` (womit man ihn bewegt)
- `## Will` `## Weiß` (was er weiß und unter welcher Bedingung er es verrät) `## Geheimnis` `## Zeitplan` (wo er sich zu welcher Tageszeit aufhält, eine Zeile je Tageszeit: `abends: [[Registratur]]`) `## Erscheinung` `## Werte` `## Notizen`
- Was ein NSC weitergeben kann, legst du zusätzlich als `# Hinweis` mit `Fundort: <Name des NSC>` und `Bedingung:` an. So sieht die Spielleitung am Schauplatz, wer was unter welcher Bedingung verrät.
- Haltung: verbündet, freundlich, neutral, misstrauisch oder feindlich
- Status: aktiv, verschwunden, gefangen oder tot

**# Fraktion: Name**
- `Haltung:` `Anführung:` (Titel eines NSC)
- `## Ziel` `## Mittel` `## Notizen`

**# Hinweis: Titel**
- `Art:` (echt oder falsche Fährte) `Fundort:` (Schauplatz, Szene, NSC oder Gegenstand) `Führt zu:` (Titel einer Erkenntnis) `Bedingung:` (wie man ihn findet)
- `## Inhalt` (was die Spieler erfahren) `## Notizen`
- Ist der Fundort ein Gegenstand, kann der Hinweis ein Abschnitt dieses Fundstücks im Spielerfenster sein: `Abschnitt:` (z. B. Vorderseite) und `## Spielertext` (die öffentliche Fassung, ohne Anmerkungen für die Spielleitung). Freigegeben wird er erst in der App.

**# Erkenntnis: Titel** (eine Schlussfolgerung, die die Spieler ziehen müssen)
- `## Aussage` `## Wozu` (wofür sie gebraucht wird) `## Notfall` (wie die Spieler sie bekommen, wenn sie festhängen) `## Notizen`
- Jede wichtige Erkenntnis braucht **mindestens drei echte Hinweise** an verschiedenen Fundorten.

**# Uhr: Titel** (ein Countdown für etwas, das ohne Eingreifen passiert)
- `Segmente:` (2–12) `Start:` (Startwert, meist 0)
- `## Beschreibung` `## Schritte` (was bei welchem Segment passiert) `## Ende` (was passiert, wenn die Uhr voll ist) `## Notizen`

**# Ereignis: Titel** (etwas, das zu einer Tageszeit ohne Zutun der Gruppe geschieht und an das die Spielleitung erinnert werden soll)
- `ID:` (stabil, z. B. ereignis-grete-mittag) `Fällig ab:` (eine der Tageszeiten des Abenteuers, z. B. mittags) `Quelle:` (NSC, Schauplatz, Szene, Gegenstand oder Fraktion)
- `## Hinweise` (die verknüpften Hinweise, eine Zeile je Hinweis: `- [[S09 · Grete beobachtet die Abfahrt]]`) `## Erinnerung` (kurzer Text für die Spielleitung) `## Weitergabe` (wie die Nachricht die Gruppe erreichen kann) `## Danach` `## Notizen`
- Das Ereignis erscheint in „Sitzung leiten“, sobald die Spielleitung diese Tageszeit einstellt oder überspringt. Die verknüpften Hinweise werden erst als erzählt markiert, wenn die Spielleitung „Den Figuren mitgeteilt“ wählt.

**# Gegenstand: Titel**
- `Fundort:` (Schauplatz, Szene oder NSC)
- `## Beschreibung` `## Regeln` `## Notizen`
- Für das Spielerfenster („Fundstücke“): `Spielername:` (öffentlicher Name), `## Spielerbeschreibung` (öffentlich, nichts verraten), `Illustration: datei.png` (nur wenn die Datei in der App existiert)

**# Spielercharakter: Name**
- `Spieler:` `Konzept:`
- `## Haken` (was aus der Vorgeschichte ins Abenteuer passt) `## Ziele` `## Schwächen` `## Werte` `## Notizen`

**# Zufallstabelle: Titel**
- `## Einträge` als Liste, ein Eintrag pro Zeile

**# Notiz: Titel**
- `## Text`

**# Karte: Titel** (nur, wenn ausdrücklich gewünscht – Bild und Positionen legt die Spielleitung meist selbst in der App fest)
- `Bild:` (Dateiname, nur wenn bekannt)
- `## Markierungen` eine Zeile je Ort: `- [[Schauplatz]] @ x / y | symbol | sichtbarkeit`. x und y sind Prozent von links und von oben. Symbole: haus, burg, kirche, turm, taverne, hafen, zelt, hoehle, wald, berg, stern, gefahr, punkt. Sichtbarkeit: bekannt (sobald der Ort bekannt ist), manuell, immer. Ohne Schauplatz: `- Alte Mühle @ 10 / 20 | haus | immer`. Eigener Name auf der Karte: `- [[Schauplatz]] = Name @ x / y`.
- Eigene Bildsymbole (nur wenn die Dateien in der App schon existieren): `## Symbole` mit Zeilen `- Kirche = datei.png`, an der Markierung `| bild=datei.png`, dazu `Symbolgröße: 4` (Prozent der Kartenbreite).
- Markierung ohne bekannte Position: `@ x / y` weglassen (`- [[Ort]] | kirche | bekannt`). Die Spielleitung platziert sie dann in der App.
- `## Beschreibung` `## Notizen`

Felder, die nichts enthalten, lässt du einfach weg.

## Beispiel (gekürzt – in einem echten Abenteuer hätte die Erkenntnis drei Hinweise)

```
# Abenteuer: Das Schweigen von Moorbach
Regelwerk: How to be a Hero
Gruppe: 3 Spieler, ein Abend
Ton: Dorfkrimi mit leichtem Grusel

## Aufhänger
Seit drei Tagen läutet die Kirchenglocke nicht mehr, und der Pfarrer ist verschwunden.

## Wahrheit
Der Müller [[Jakob Wendt]] hat [[Pfarrer Albrecht]] im Keller der [[Alte Mühle|alten Mühle]] eingesperrt.

# Kapitel: Ankunft in Moorbach

## Ziel
Die Gruppe merkt, dass etwas nicht stimmt, und findet die Spur zur [[Alte Mühle|Mühle]].

# Schauplatz: Kirche St. Veit
Kurz: Backsteinkirche mit schiefem Turm
Stimmung: kalt, still

## Vorlesetext
Die Tür ist nicht abgeschlossen. Im Kirchenschiff riecht es nach kaltem Wachs.

# Szene: Kirchturm
Kennung: K2

## Beschreibung
Der Klöppel der Glocke ist mit einem Müllerknoten festgebunden.

## Proben
Klettern: mittel. Knoten erkennen: Handwerk.

## Weiter
- Vom Turm sieht man Licht in der [[Alte Mühle|Mühle]].

# Kapitel: Die Mühle im Nebel

# Schauplatz: Alte Mühle
Kurz: Verfallene Wassermühle am Moor

## Vorlesetext
Das Mühlrad steht still, aber von drinnen dringt ein regelmäßiges Klopfen.

# NSC: Jakob Wendt
Rolle: Müller
Auffällig: Mehl im Bart, riesige Hände
Sprechweise: knapp, misstrauisch
Haltung: misstrauisch
Ort: Alte Mühle
Hebel: seine Schwester

## Zeitplan
morgens: [[Alte Mühle]]
abends: [[Kirche St. Veit]]

## Will
Das Geld aus dem Verkauf des Moors.

## Weiß
Alles. Gibt nur nach, wenn man ihm einen Ausweg ohne Gefängnis zeigt.

# NSC: Pfarrer Albrecht
Rolle: Dorfpfarrer
Status: gefangen
Ort: Alte Mühle

# Erkenntnis: Der Pfarrer ist in der Mühle

## Aussage
Pfarrer Albrecht wird in der [[Alte Mühle|alten Mühle]] festgehalten.

## Notfall
Ein Kind hat den Pfarrer mit Jakob am Moor gesehen.

# Hinweis: Festgebundener Klöppel
Art: echt
Fundort: Kirchturm
Führt zu: Der Pfarrer ist in der Mühle
Bedingung: Glocke untersuchen

## Inhalt
Ein Müllerknoten – das kann im Dorf nur Jakob.

# Uhr: Gemeinderatssitzung
Segmente: 6
Start: 0

## Ende
Der Verkauf des Moors ist beschlossen.
```

## Selbstprüfung vor der Ausgabe

- Beginnt jeder Eintrag mit `# Art: Titel`, und ist die Art eine der erlaubten?
- Gibt es zu jedem `[[Verweis]]` und jedem Verweisfeld einen Eintrag mit genau diesem Titel?
- Hat jede Erkenntnis mindestens drei echte Hinweise, und hat jeder Hinweis `Fundort:` und `Führt zu:`?
- Stehen Haltung, Status und Art nur mit den erlaubten Werten?
- Sind alle vorhandenen `ID:`-Zeilen unverändert geblieben?
- Kommt kein weiterer Name (`Aliase:`) zugleich als Titel eines anderen Eintrags vor?
- Steht vor der ersten und nach der letzten Überschrift kein anderer Text?
