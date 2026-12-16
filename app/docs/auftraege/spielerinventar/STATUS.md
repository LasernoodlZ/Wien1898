# Spielerinventar „Fundstücke“: Stand der Umsetzung

Stand: 16.12.2026, abends. Auftrag: `AUFTRAG.md` (unveränderte Kopie von `Wien-Sphaeren\Import\Claude-Spielerinventar.md`). Datenmodell und Bedienung: `docs/DATENMODELL.md`, Abschnitt „Fundstücke (Spielerinventar)“.

## Modell in Kürze

- **Vorbereitung** an den vorhandenen Einträgen, ohne zweites Inventarsystem:
  - am Gegenstand `spielername`, `spielertext`, `spielerbild`
  - am Hinweis `abschnitt` und `spielertext`
  - Die Zuordnung eines Abschnitts läuft über das bestehende `hinweis.f.fundort → gegenstand`.
- **Freigabe** im Spielstand: `inventar: true` am Gegenstand und `handout: true` am Hinweis, jeweils einzeln.
- **Spielerdaten** liefert `GET /api/spieler/fundstuecke/:abenteuer` über eine Positivliste.
- **Darstellung**: `public/fundstuecke.js` und `fundstuecke.css` für das Spielerfenster und die Spielervorschau.

## Abnahme

Geprüft mit automatischen Tests (`test/fundstuecke.test.js`, jeweils eigener temporärer Datenordner) und einem Browserdurchlauf. Der Browserdurchlauf lief mit Playwright und Chromium auf einer **Kopie** des Wien-Falls, mit der echten Illustration.

| Punkt | Ergebnis | Geprüft mit |
|---|---|---|
| 1. Nur die Einladung freigeben | Bild, Name und Beschreibung sichtbar, kein Abschnitt | Test, Browser, Netzwerkantwort |
| 2. Vorderseite freigeben | nur die Vorderseite; weder „Clara“ noch „Rückseite“ noch eine Anzahl in Antwort oder DOM | Test, Browser |
| 3. Rückseite freigeben | erscheint ohne Neuladen in der geöffneten Ansicht | Browser |
| 4. Rückseite verbergen | verschwindet aus der geöffneten Ansicht, Vorderseite bleibt, Hinweiszustand unverändert | Test, Browser |
| 5. Gegenstand verbergen | Kachel und offene Ansicht verschwinden; Kartenantwort unverändert | Test, Browser |
| 6. Neuladen und zweites Fenster | gleicher Stand; Konflikte und Fehler über die bestehende Speicherlogik | Browser |
| 7. Keine geheimen Inhalte | Testtexte mit „GEHEIM“ in Titel, Beschreibung, Regeln, Notizen, Bedingung und Inhalt erscheinen nie in der Antwort; auch keine internen IDs | Test (Antwort als Text geprüft), Browser |
| 8. Touch 1024 × 768, Laptop, ohne Karte, Vollbild | Reiter und Kacheln per Tippen; lange Texte scrollen; die Leseposition bleibt bei fremden Änderungen; Doppelklick beim Lesen löst kein Vollbild aus; die Leiste bleibt beim Lesen sichtbar; Inventar ohne Karte und ohne Bild zeigt eine Ersatzdarstellung | Browser mit Touch-Emulation |
| 9. JSON und Markdown | Felder und Zuordnungen bleiben erhalten; Markdown enthält keine Freigaben; Aktualisieren erhält den Spielstand; die JSON-Sicherung enthält die Freigaben, der Import prüft sie | Test |

**Nicht geprüft:** ein echtes iPad als erweiterter Bildschirm (Sidecar). Geprüft ist nur die Darstellung in Chromium mit 1024 × 768 und Touch-Emulation.

## Wien-Fall

Siehe `docs/auftraege/wien-fall-2026-12-16.md`, Nachtrag „Fundstücke“. Kurz:
- Die Einladung ist vorbereitet, aber **nicht freigegeben**. Gegenstand, Vorderseite und Rückseite sind verborgen; der Spielstand ist unverändert.
- Die Illustration stammt aus `docs/bilder/Gefaltete Einladung auf cremefarbenem Umschlag.png` (transparent, auf den Inhalt zugeschnitten). In der App liegt sie als `data/medien/8ecee3f03a8f.png`.

## Offen

- Die Vorderseite enthält noch die offenen Angaben `[vergangenes Datum]`, `[Uhrzeit]` und `[Adresse]`. Die App mahnt sie vor der Freigabe an. Sie werden gemeinsam geklärt, nicht erfunden.
- Die längere Spielerbeschreibung („… Auf der Rückseite stehen zwei kurze handschriftliche Zeilen.“) steht als Vorschlag in den Notizen der Einladung. Sie wird nicht automatisch eingesetzt.
- Weitere Gegenstände haben noch keine Spielerfelder. Die Funktion ist allgemein nutzbar, die Texte entstehen gemeinsam.
