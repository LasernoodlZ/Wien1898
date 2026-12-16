# Auftrag: Oberfläche, Übersichtlichkeit und Bedienbarkeit (17.12.2026)

Im Chat übergeben, hier sinngemäß vollständig festgehalten. Stand der Umsetzung: [`STATUS.md`](STATUS.md).

## Ziel

Die bestehende App aus Sicht einer Spielleitung überarbeiten, die nur die Oberfläche kennt. Besonders während einer Sitzung soll schnelles Nachschlagen möglich sein, ohne die Aufmerksamkeit vom Tisch abzuziehen. Umsetzen, nicht nur konzipieren.

## Rahmenbedingungen

- Bestehende Abenteuer, Verknüpfungen, Bilder und Sitzungsstände erhalten; vorhandene Funktionen bewahren.
- Keine Abenteuertexte umschreiben. Hinweise, Erkenntnisse und Gegenstände bleiben eigenständig.
- Spielinterner Fortschritt und Sichtbarkeit im Spielerfenster bleiben getrennt. Keine automatischen Freigaben durch Öffnen, Platzieren, Bearbeiten oder Nachschlagen.
- Schutzmechanismen, Konfliktprüfungen und Speicherwege beachten; Abenteuerdaten nur ändern, wenn technisch nötig (mit Sicherung, über die Schnittstellen).
- Oberfläche deutsch, regelneutral, keine Namen aus dem Wien-Fall in der UI-Logik.
- Keine Funktionen ohne Bezug zum Auftrag.

## Schwerpunkte

1. **Sitzungsansicht als Arbeitsplatz:**
   - Navigation einklappbar, Suche und Ortswechsel schnell erreichbar.
   - Ort und Tageszeit kompakt sichtbar.
   - Personen, Fundstücke und Hinweise früh zugänglich, Hintergrundtexte platzsparend.
   - Die Erkenntnisliste in einen eigenen Bereich verlegen.
   - Ereignisse sichtbar, Mitschrift schnell erreichbar, Sprungnavigation in langen Szenen.
2. **Hinweiskarten:**
   - Titel und Inhalt in voller Breite, Zustände und Aktionen in einem eigenen, umbrechenden Bereich.
   - Bedingung, Spielerinformation, interne Bedeutung und Aktion klar getrennt.
   - Der Zustand ist ohne Hover erkennbar.
3. **Schnellansichten:**
   - Personen, Hinweise und Gegenstände nachschlagen, ohne die Szene zu verlassen, in einem einheitlichen Muster.
   - Escape schließt; Fokus und Scrollposition bleiben erhalten.
   - Keine verschachtelten Dialoge.
4. **Zustände verständlich machen:** Fortschritt im Spiel, Sichtbarkeit im Spielerfenster und „verstanden“ sichtbar unterscheiden. Freigaben klar kennzeichnen, ihren Umfang vorher zeigen, Platzhalter-Warnungen direkt am Inhalt.
5. **Gegenstände und Spielervorschau:**
   - Der Spielerbereich bildet eine Einheit, getrennt von internen Angaben.
   - Abschnitte mit Freigabestand und eindeutiger Aktion.
   - Vorschau und Illustration lösen keine Freigabe aus.
6. **Doppelte Informationen reduzieren:**
   - Figurenseite (Freitext „Weiß“ und Hinweise), Gegenstandsseite (Abschnitte und Hinweise), lokale und globale Erkenntnislisten.
   - Nichts löschen, keine fragile Textanalyse.
7. **Visuelle Hierarchie:**
   - Weniger Rahmen; Serifen für Titel und Erzähltext.
   - Lesbare Beschriftungen, sparsame Akzentfarben, Zustände nicht nur über Farbe.
   - Touch-Ziele etwa 44 px.
   - Nichts Wesentliches abschneiden.
   - Hell- und Dunkelmodus sowie Schriftgröße berücksichtigen.
8. **Navigation:**
   - Aktuellen Bereich und Eintrag deutlich zeigen; globale Suche und Listenfilter unterscheiden.
   - Ortswechsel und Nachschlagen nicht verwechseln.
9. **Überblick:**
   - Einstieg mit „Sitzung fortsetzen“, „Vorbereiten“ und „Spieleransicht prüfen“.
   - Der Vorbereitungscheck trennt Probleme, offene Platzhalter und optionale Empfehlungen.
10. **Formulare:**
    - Gegliederte Abschnitte, Grundangaben zuerst, Ergänzendes platzsparend.
    - Speichern und Abbrechen erreichbar.
    - Keine stillen Änderungen am Speichern.
11. **Karten und Spielerfenster:**
    - Bearbeitungs- und Spielmodus deutlich unterscheiden; die Wirkung eines Klicks auf eine Markierung verständlich machen.
    - Die Kopplung von „bekannt“ und Markersichtbarkeit erklären.
    - Nur Freigegebenes an die Spieler.

## Verifikation

**Abläufe:**
- Abenteuer öffnen.
- Sitzung fortsetzen.
- Person nachschlagen und zurückkehren.
- Hinweis lesen und Fortschritt ändern, ohne etwas freizugeben.
- Gegenstand ins Gruppeninventar geben.
- Vorder- und Rückseite einzeln zeigen.
- Spielervorschau „jetzt“ und „alles“ vergleichen.
- Markersichtbarkeit prüfen.
- Notiz erfassen.
- Bearbeiten und speichern, Bearbeiten abbrechen.
- Alles mit der Tastatur bedienen.

**Bildschirmgrößen:** 1280 × 720, 1440 × 900, 1024 × 768 und schmal mobil.

**Worauf achten:**
- schmale Textspalten, Abschneiden, horizontales Scrollen, Überdeckung
- Fokus und Escape
- Verlust von Kontext oder Scrollposition
- vergrößerte Schrift, Hell- und Dunkelmodus

Schreibende Prüfungen nur auf einer isolierten Testkopie.
