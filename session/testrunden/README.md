# Testrunden zu Issue #23 (17.12.2026)

Zweite agentengestützte Generalprobe nach dem ersten Prüflauf aus Issue #22 ([GENERALPROBE-2026-12-17.md](../GENERALPROBE-2026-12-17.md)). Durchgeführt von Claude am 17.12.2026.

**Diese Testrunden beweisen nicht, wie echte Spielende den Abend erleben.** Sie prüfen, ob Wege, Hinweise und Regeln aus Sicht von Spielern ohne SL-Wissen nachvollziehbar sind und wo die SL improvisieren muss.

## Übersicht

| Lauf | Art | Gruppentyp | Ergebnis | Datei |
|---|---|---|---|---|
| T01 | natürlich | tatkräftig, früh zum Familienhaus | Haus mittags leer, Wegkreuzung, Rückkehr, Johanna gefunden, Aufschub ohne Schutzwissen | [T01.md](T01.md) |
| T02 | natürlich | gesellschaftlich, Rabenau früh | Rabenau A01 bis A05, abgebrochen vor dem Besuch bei Falkenried | [T02.md](T02.md) |
| T03 | natürlich | autoritätsgläubig | Stillstand in Lindenhain ohne G01, nur über Testannahme gelöst | [T03.md](T03.md) |
| T04 | natürlich | misstrauisch, prüft Originale | Falkenried F10/F02, Angebot abgelehnt, Ort nicht genannt, kein Auftritt | [T04.md](T04.md) |
| T05 | natürlich | zurückhaltende Anfänger | kehrt nie zu den Eltern zurück, Stillstand ohne Testannahmen | [T05.md](T05.md) |
| T06 | natürlich | konflikthaft, unvorsichtig | Tür aufgebrochen, keine Aggression des Wesens, Gruppe deeskaliert | [T06.md](T06.md) |
| R1 | Regression | kooperativ | geschützte freiwillige Heimkehr am dritten Spieltag | [R1.md](R1.md) |
| V1 | Stressvariante (aus T06) | Angriff auf die Gestalt | Abwehrstoß, SL klärt vor Unumkehrbarem, kein Tötungsversuch | [V1.md](V1.md) |
| V2 | Stressvariante (Profil aus T03) | nimmt Falkenrieds Hilfe gutgläubig an | Herausgabe ohne genauen Ort, kein Auftritt, Johanna lehnt Einsperren ab | [V2.md](V2.md) |
| N1, N2 | Nachtest nach Korrektur | frische Agenten | Elternfragen abgedeckt; Heimkehr ohne Spruch gewählt | [NACHTEST.md](NACHTEST.md) |
| N3 bis N6 | Nachtest nach Beschlüssen #24 | frische Agenten | Hauszuordnung über Eltern und Boten, Heller-Verweis, Johannas Anfangsbericht | [NACHTEST-24.md](NACHTEST-24.md) |

Befunde: [BEFUNDE.md](BEFUNDE.md). Schlussliste: [ABSCHLUSSBERICHT.md](ABSCHLUSSBERICHT.md).

## Quellstand

T01 bis T06, R1, V1, V2: PR #18, Commit f708308 (Abenteuer rev 102, 163 Einträge), also nach Übernahme von Falkenrieds Herausgabe-Beschluss aus #23. N1 und N2: derselbe Stand plus die Korrekturen in EINSTIEG.md und FINALE.md aus dieser Testrunde. Ältere Läufe gelten nicht als Test der korrigierten Fassung.

## Methode

- **Spielleitung:** ein leitender Agent (Claude) mit vollem Quellenzugriff. Er vergab Hinweise nur auf passende Fragen und führte pro Runde ein SL-Protokoll mit Hinweis-IDs, Weltzeit, Würfen und Testannahmen.
- **Spieler:** pro Runde ein frisch gestarteter, separater Agent (Modell Sonnet). Er durfte nur eine einzige Datei lesen: Rahmenvorgabe, Gruppenprofil und den bisherigen spielersichtbaren Verlauf. Kein Zugriff auf Repository, SL-Notizen oder andere Testgruppen. Jeder Agent steuerte alle fünf Figuren gemeinsam.
- **Rahmenvorgabe an die Spieler:** keine Werkzeuge, keine Fakten erfinden, Gruppenprofil glaubwürdig spielen, eigene Entscheidungen treffen, nicht alle Orte besuchen müssen; Antwort als AKTIONEN, GRUND, FRAGEN AN SL oder ENDE.
- **Figuren:** frei erfundene Testfiguren je Profil. Keine Namen oder Eigenschaften der echten Spielenden.
- **Sichtbarkeit:** 70 % pro Figur, echte Zufallswürfe mit Python `random.Random(2312)`, `randint(1, 100)`, in fester Reihenfolge verbraucht:
  - T01: Resi 94 ✗, Pepi 92 ✗, Karl 97 ✗, Anton 61 ✓
  - R1: Maria 2 ✓, Johann 69 ✓, Carl 100 ✗, Sophie 36 ✓, Moritz 13 ✓
  - T06: Kathi 43 ✓
  - V2: Wenzel 51 ✓, Klara 17 ✓, Ferdl 67 ✓, Paul 48 ✓, Ottilie 71 ✗
  
  Keine Erfolgsquote aus diesen 15 Würfen ableiten. Andere Proben wurden nicht gewürfelt; die Probenleitlinie (sinnvolles, ehrliches Vorgehen öffnet Informationen) wurde erzählerisch angewandt.
- **Testannahmen:** Alles, was die Quellen nicht festlegen (Türdetails, Schlüssel, Dorfwissen, Abfahrtszeit der Eltern, Leihgaben, Zustimmungen), steht im SL-Protokoll jedes Laufs als Testannahme.
- **Stressvarianten:** V1 und V2 setzen einen natürlichen Lauf mit vorgegebenem Profilwechsel fort und sind als erzwungen gekennzeichnet.
- **Abbruch:** bei nachvollziehbarem Ende, begründetem Aufschub oder belegtem Stillstand. Mehrere Läufe enden bewusst an der Haustür, sobald der zu prüfende Weg feststand.

## Grenzen

- Nur ein SL-Agent. Wie gut er Hinweise zurückhält, hängt von ihm selbst ab; eine echte SL entscheidet anders.
- Die Spielerzeilen `[SPIELER]` in den Lauf-Dateien sind Zusammenfassungen der Agentenantworten durch die SL. Der nächste Agent sah genau diesen Verlauf.
- Ein Agent für fünf Figuren ersetzt keine Gruppendynamik, keine Missverständnisse am Tisch und kein menschliches Tempo. Zeitsprünge wurden verdichtet.
- Die Profile sind Absichten, keine Persönlichkeiten. Agenten neigen zu gründlichem, kooperativem Vorgehen, auch in „konflikthaften“ oder „Anfänger“-Profilen.
- Nicht getestet: App und Geräte, echter Botenfall, Kampfwerte und Schadenshöhe, Unterbrechungsregeln. Siehe ABSCHLUSSBERICHT.
- Die Rohprotokolle lagen nur im Arbeitsverzeichnis des Tests; die Lauf-Dateien hier sind ihre vollständige Abschrift.
