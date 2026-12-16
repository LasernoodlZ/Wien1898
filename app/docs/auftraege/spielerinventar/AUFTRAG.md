# Auftrag für Claude Code: illustrierte Fundstücke im Spielerfenster

## Ziel und bestehender Stand

Nico möchte, dass die Spieler auf dem iPad ihre erhaltenen Gegenstände mit kleiner Illustration ansehen und die bereits freigegebenen Hinweise erneut lesen können. Das iPad ist der erweiterte Bildschirm des MacBooks. Nutze das vorhandene Spielerfenster und ergänze die Ansichten **Karte** und **Fundstücke**. Keine eigene iPad-Anmeldung, keinen neuen Gerätezugang bauen.

Zielprojekt: `C:\Users\walch\spielleiter`.

Lies zuerst die dortige `CLAUDE.md`, `docs/DATENMODELL.md` und den aktuellen Code. Geprüfter Ausgangspunkt am 16.12.2026: `public/karte.html` und `public/karte.js` sind bisher ein reines Kartenfenster; `public/relations.js` baut über `playerMap` begrenzte Kartendaten auf. `gegenstand` kennt Fundort, SL-Beschreibung, Regeln und Notizen, noch keine ausgearbeiteten öffentlichen Inventarfelder. Zwischenzeitliche Änderungen beachten. Vorhandene Kartenfunktionen, Bildsymbole, Ereignisse und Zeitleiste erhalten.

## Verhalten für die Spieler

- Ein gemeinsames Gruppeninventar, keine Charakterinventare, Mengen, Gewichte, Ausrüstungsslots oder Handelssysteme.
- Dauerhaft verständliche Navigation zwischen „Karte“ und „Fundstücke“ im selben Fenster. Touch-bedienbar, ohne Hover-Abhängigkeit, ausreichend große Trefferflächen.
- Nur tatsächlich von der SL freigegebene Gegenstände anzeigen. Kachel mit Illustration und Spielername; bei fehlendem Bild eine ruhige neutrale Darstellung statt eines Fehlers.
- Tippen öffnet eine große, scrollbar lesbare Detailansicht mit Bild, öffentlicher Kurzbeschreibung und freigegebenen Inhaltsteilen. Zurück zur Übersicht ist einfach möglich.
- Bei der Einladung heißen die Teile „Vorderseite“ und „Rückseite“. Andere Gegenstände dürfen passend benannte Abschnitte haben; nicht alles auf zwei Seiten begrenzen.
- Ein vorhandener Gegenstand muss schon sichtbar sein können, obwohl noch kein Inhaltsteil freigegeben ist. Ein unbekannter Teil darf durch Titel, Platzhalter, gesperrte Register oder Anzahlen nicht verraten werden.
- Schrift und Darstellung passen zur vorhandenen App. Lange Texte haben Vorrang vor dekorativem Papierhintergrund. Keine schwer lesbaren Schriften oder in Bilder eingebrannten Handouttexte.
- Inventar funktioniert auch ohne Karte/Kartenbild. Ein neu freigegebener Fund kann dezent angezeigt werden; die Spieler beim Lesen nicht automatisch in eine andere Ansicht oder an den Textanfang versetzen.
- Bestehendes globales Doppelklick-Vollbild und Ausblenden der Maus/Leiste prüfen: Lesen, Scrollen und Touch-Navigation des Inventars dürfen davon nicht gestört werden. Vollbild bleibt bewusst aufrufbar.

## Daten und Freigabe

Nutze vorhandene Gegenstände und Hinweise mit stabilen IDs. Keine parallele Kopie des ganzen Abenteuers oder ein zweites unverbundenes Inventarsystem anlegen.

Notwendige Unterscheidungen:

1. **Vorbereiteter Inhalt:** Gegenstandsillustration über bestehende Medienverwaltung, Spielername, ausdrücklich öffentlicher Beschreibungstext, zugeordnete Hinweisabschnitte mit ausdrücklich öffentlichem Text. Bestehende Quellenbeziehung `hinweis.f.fundort -> gegenstand.id` berücksichtigen. Titel und SL-Inhalt sind nicht automatisch zur Veröffentlichung geeignet.
2. **Spielstand des Gegenstands:** Gegenstand im Spielerinventar freigegeben oder verborgen.
3. **Spielstand der Inhalte:** Jeder zugehörige Hinweisabschnitt einzeln freigegeben oder verborgen. Eine Freigabe des Gegenstands darf nicht sämtliche daran hängenden Texte veröffentlichen.

Konkrete Feldnamen nach Prüfung des aktuellen Modells wählen und dokumentieren. Freigaben gehören in den Spielstand, nicht in die wiederverwendbaren Vorbereitungsdaten. Kein zusätzliches Modell für Vorder-/Rückseite und daneben noch dieselben Texte in einer separaten Liste führen.

„Hinweis erzählt“ und „im Spielerinventar sichtbar“ nicht stillschweigend gleichsetzen: Ein Hinweis kann gesprochen worden sein, ohne als Handout veröffentlicht zu sein. Das Zurücknehmen einer Veröffentlichung lässt die Figuren ihr Wissen nicht vergessen. Beim Freigeben darf die SL das Markieren als erzählt ausdrücklich mitbestätigen; keine verdeckten Nebenwirkungen.

Wichtig: Bestehende Felder enthalten teilweise SL-Kommentare, relative Datierung und Redaktionsplatzhalter. Niemals pauschal `beschreibung`, `inhalt`, `regeln`, `notizen`, Erkenntnisse oder ein ganzes Gegenstandsobjekt an das Spielerfenster schicken. Die öffentliche Textfassung muss ausdrücklich pflegbar und vor Veröffentlichung in einer Spielervorschau prüfbar sein.

## Bedienung für die Spielleitung

- Auf Gegenstandsseite: Illustration hochladen/ersetzen, öffentlichen Namen und Beschreibung pflegen, zugehörige Hinweisabschnitte und Spielertexte verwalten, Spielervorschau.
- In „Sitzung leiten“, bei Gegenständen und Hinweisen des aktuellen Schauplatzes: Gegenstand ins Gruppeninventar geben und konkrete Inhalte freigeben, ohne die Sitzung verlassen zu müssen.
- Erkennbar anzeigen, was bereits sichtbar ist. Einzelne Texte und ganze Gegenstände wieder ausblenden können.
- Vor Veröffentlichung eines Inhalts, dessen Gegenstand noch verborgen ist: verständlich anbieten, den Gegenstand mit freizugeben. Keine widersprüchliche verdeckte Veröffentlichung.
- Bestehende Speicherbestätigung und Konfliktbehandlung verwenden. Fehler nicht als Erfolg darstellen; Vorschau und Formulareingaben bei Fehler erhalten.

## Konkretes erstes Beispiel: Einladung nach Rabenau

Vor Änderungen den vorhandenen Wien-Fall lesen und sichern. Bestehende Daten nicht durch den alten Arbeitsimport ersetzen. Kartenpositionen, Bildsymbole, Ereignisse, Sitzungen, Mitschrift und Spielstand erhalten.

Vorhandene IDs:

- Gegenstand: `obj-einladung`
- Vorderseite: Hinweis `hw-b04`
- Rückseite: Hinweis `hw-b05`

Öffentlicher Name: **Einladung an Emil Leitner**.

Öffentliche Beschreibung, vorgeschlagener Entwurf:

> Eine persönliche Einladung auf festem Papier. Auf der Rückseite stehen zwei kurze handschriftliche Zeilen.

Diese Beschreibung erst verwenden, wenn die Gruppe beide Seiten tatsächlich gesehen hat. Für den zunächst nur als Vorderseite gezeigten Gegenstand lautet der freigabefähige Anfang:

> Eine persönliche Einladung auf festem Papier.

Die Beschreibung nicht automatisch später ersetzen und damit weitere Untersuchung verraten. Die Existenz und der Wortlaut der Rückseite ergeben sich aus ihrer ausdrücklichen Freigabe.

Inhaltsteil **Vorderseite**: Einladungstext aus `hw-b04`. Den bestehenden Text verwenden und als explizite öffentliche Fassung pflegen. Offene Werte für vergangenes Datum, Uhrzeit und Adresse nicht erfinden; in der SL-Vorschau als vor Veröffentlichung zu klären anzeigen. Keine Redaktionsanmerkungen in einen echten Spielertext schmuggeln.

Inhaltsteil **Rückseite**, `hw-b05`:

> Mit Clara sprechen.
> Wegen Hanna nachfragen.

Der Gegenstand bleibt zunächst verborgen, die beiden Seiten ebenfalls. Keine nachträgliche pauschale Veröffentlichung aller bisherigen Funde aus dem Spielstand ableiten. Vorhandene explizite Freigaben, falls die Funktion zwischenzeitlich existiert, erhalten.

Eine kleine Illustration wird separat im Chat erstellt: historische Einladung mit Papier/Umschlag, ohne lesbaren Text oder verräterischen Clara-Vermerk. Falls sie noch nicht lokal vorliegt, die fehlende Illustration melden und mit neutraler Kachel testen. Keine behauptete Bildintegration und keine fest codierte Demo-Abbildung als Original ausgeben.

Weitere Gegenstände bleiben technisch verwendbar; nicht sämtliche alten Quellen oder Handouts eigenständig umschreiben. Deren literarische Überarbeitung erfolgt mit Nico.

## Spielerantwort und Synchronisierung

Ergänze die bestehende serverseitig begrenzte Spieleransicht. Baue Daten über eine Positivliste zusammen: nur freigegebene Gegenstände und freigegebene öffentliche Textabschnitte, erforderliche IDs und erlaubte Bildverweise. Keine SL-Felder und auch keine Texte verborgener Rückseiten im DOM, in HTML-Attributen oder in der Netzwerkantwort. CSS-Ausblenden allein reicht nicht.

Bestehenden Live-Abgleich nutzen. Bei neuer Freigabe oder Widerruf den sichtbaren Bestand aktualisieren. Widerruf eines geöffneten Gegenstands schließt dessen Ansicht; Widerruf eines Abschnitts entfernt genau diesen Abschnitt. Bei unveränderten Daten die Leseposition erhalten.

Das ist eine Erweiterung des vorhandenen Fensters mit dessen bestehendem Zugang; keine neue rollenbasierte Anmeldung für diese Aufgabe. Den begrenzten Spieler-Datenpfad trotzdem beibehalten.

## Import, Export und Migration

- Neue Inhaltsfelder und Verknüpfungen in JSON und Markdown erhalten; bestehende IDs beibehalten.
- Alte Abenteuer öffnen unverändert und veröffentlichen von sich aus keine bisherigen Daten.
- Vorbereitungsexport enthält Inhalt, nicht den laufenden Freigabestatus. Bestehende vollständige Sicherungsfunktion erhält auch Freigabestatus.
- Inhaltsaktualisierung lässt Freigaben, Sitzungen und übrigen Spielstand erhalten. Gelöschte Verknüpfungen und Medien nachvollziehbar behandeln.

## Abnahme

1. Nur die Einladung freigeben: Bild/neutraler Ersatz, Name und freigegebene Beschreibung sind sichtbar. Kein Hinweistext erscheint automatisch.
2. Vorderseite freigeben: nur die Einladung lesbar. Weder „Clara“ noch Rückseitentitel/Anzahl im Spieler-Payload oder DOM.
3. Rückseite freigeben: Vermerk erscheint ohne Neuladen und ist später wieder aufrufbar.
4. Rückseite wieder verbergen: Vermerk verschwindet auch in der geöffneten Detailansicht; die Vorderseite bleibt. Wissen-/Erzählt-Status wird nicht ungefragt zurückgesetzt.
5. Gegenstand verbergen: Kachel und geöffnete Detailansicht verschwinden, ohne Karte/Marker zu verändern.
6. Neuladen und zweites Fenster behalten gespeicherten Stand bei. Schreibfehler und gleichzeitige Bearbeitung funktionieren nach bestehender Speicherlogik.
7. Spielerantwort enthält auch bei geheimen Testtexten keine SL-Notizen, Bedingungen, Erkenntnisse oder verborgenen Inhalte. Nicht nur Screenshot prüfen.
8. Bedienung und längerer Text im Touch-Viewport 1024 × 768 sowie am Laptop funktionieren. Inventar funktioniert ohne Karte. Kartenansicht und Vollbild bleiben nutzbar.
9. JSON-/Markdown-Rückimport erhält neue Vorbereitungsfelder und Zuordnungen; Aktualisierung erhält Spielstand.

Automatische Prüfungen in separaten temporären Datenverzeichnissen, plus ein Browserdurchlauf des konkreten Freigabeablaufs. Behauptete Geräteprüfungen klar von echten Hardwaretests unterscheiden.

## Übergabe und Abschluss

Lege diese Aufgabenbeschreibung als `docs/auftraege/spielerinventar/AUFTRAG.md` im App-Projekt ab. In `CLAUDE.md` verlinken; bestehende Anweisungen erhalten. Modell, Bedienung und Ergebnisse dokumentieren. Code/Tests/Dokumentation committen, private Daten nicht in Git aufnehmen.

Abschließend sagen: Wo pflegt Nico Bilder/Spielertexte? Wo gibt er Gegenstände und einzelne Inhalte während der Sitzung frei? Welche konkreten Änderungen wurden am Wien-Fall vorgenommen? Welche Illustration oder Platzhalter fehlen noch? Die Funktion erst nach tatsächlicher Prüfung als fertig bezeichnen.
