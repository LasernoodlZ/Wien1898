# Auftrag: präsenter Zeitstrahl und zeitabhängige SL-Erinnerungen

Nicos Vorgabe: In „Sitzung leiten“ muss die aktuelle Tageszeit jederzeit gut erkennbar und manuell umstellbar sein. Sobald Mittag eingestellt ist, soll die neue Information über Johannas Abfahrt als Erinnerung aufpoppen. Die Spielleitung entscheidet, wie sie diese Information an die Gruppe weitergibt.

## Oberfläche und Verhalten

- Präsente Zeitleiste mit den konfigurierten Abschnitten, für diesen Fall morgens, vormittags, mittags, nachmittags, abends, nachts. Aktuellen Abschnitt eindeutig hervorheben. Bestehende Tageszeit als einzige Datenquelle nutzen, keinen zweiten unabhängigen Zeitwert einführen.
- Abenteuerereignisse erhalten eine auslösende Zeitphase, einen SL-Erinnerungstext, verknüpfte Hinweise und dauerhaft gespeicherten Spielstand. Schema und Import/Export entsprechend erweitern; keine KI-Klassifikation voraussetzen.
- Erreicht die SL mittags, erscheint „Gretes Nachricht“ als einmalige Erinnerung über der aktuellen Szene. Nicht an den Aufenthalt in St. Severin koppeln.
- Bei Sprung von vormittags auf nachmittags das übersprungene, noch offene Ereignis ebenfalls anbieten. Kein automatischer Zeitfortschritt.
- Ereignisse dürfen vorgemerkt oder zurückgestellt werden; offene Ereignisse bleiben erreichbar. Neuladen, mehrere Geräte und Zurückstellen der Tageszeit dürfen erledigte Ereignisse nicht erneut auslösen. Keine automatische Löschung offener Ereignisse.
- „Fällig/erinnert“ und „den Figuren mitgeteilt“ unterscheiden. Ein Popup markiert den Hinweis nicht automatisch als gefunden oder erzählt und verrät nichts in der Spieleransicht. Die SL bestätigt die tatsächliche Weitergabe ausdrücklich.

## Konkretes Mittagsereignis

ID-Vorschlag: ereignis-grete-mittag. Quelle: Grete Hofer in St. Severin. Zugehöriger Hinweis: hw-s09. Redaktionsgrundlage im aktuellen Import: notiz-ereignis-mittag.

Erinnerung: „Grete hat eine mögliche Spur zu Johanna: Eine junge Frau ist nach [Ortschaft] abgefahren. Wie erreicht die Nachricht jetzt die Gruppe?“

Anwesende Gruppe: Grete spricht sie direkt an. Bereits weitergezogene Gruppe nach vorheriger Suche: Bote an die Familie Leitner, danach Weiterleitung nur an einen bekannten Aufenthaltsort oder Aufbewahrung bis zu einem plausiblen Kontakt. Kein allwissender Bote, kein automatisch eintretendes Figurenwissen. G01 kann nach Mitteilung des Dorfnamens das Haus konkretisieren.

## Abnahme

1. Morgens und vormittags erscheint keine vorzeitige Erinnerung.
2. Beim Wechsel auf mittags erscheint sie auch außerhalb der Kirche.
3. Ein Sprung über Mittag verliert das Ereignis nicht.
4. Nach tatsächlicher Weitergabe bleibt es nach Neuladen und Zeitwechsel erledigt.
5. Zurückgestellte Ereignisse sind weiter sichtbar; Hinweiszustand bleibt bis ausdrücklicher Weitergabe unverändert.
6. Spielstand wird zuverlässig gespeichert und zwischen Geräten synchronisiert. Ereignisse und Zeitleiste sind auf Laptop und iPad bedienbar.

Noch nicht implementiert. Die derzeitige Importdatei liefert Text, Zeitphasen und eine Vorbereitungsnotiz; sie behauptet keine schon vorhandene Popupfunktion.
