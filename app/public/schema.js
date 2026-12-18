'use strict';
// Eintragsarten und ihre Felder. Alles regelneutral: Werte und Proben sind Freitext.
// Feldarten: text (eine Zeile), md (Text mit Formatierung und [[Verweisen]]),
// read (Vorlesetext), select, ref (Verweis auf anderen Eintrag), refs (Liste von Verweisen),
// phase (eine der Tageszeiten des Abenteuers), num, bool.
(function (root) {
const SCHEMA = (() => {
  const HALTUNG = ['verbündet', 'freundlich', 'neutral', 'misstrauisch', 'feindlich'];
  const TAGESZEITEN = { key: 'tageszeiten', label: 'Je nach Tageszeit', kind: 'md', hint: 'Zeilen wie „abends: Der Saal ist voll“ – die aktuelle Tageszeit wird hervorgehoben' };
  const notizen = { key: 'notizen', label: 'Notizen', kind: 'md' };

  const types = {
    kapitel: {
      label: 'Kapitel', plural: 'Kapitel', badge: 'Kap', parents: [], tree: true,
      fields: [
        { key: 'ziel', label: 'Worum es in diesem Kapitel geht', kind: 'md' },
        { key: 'einstieg', label: 'Einstieg', kind: 'md' },
        { key: 'ablauf', label: 'Ablauf', kind: 'md' },
        { key: 'abschluss', label: 'Abschluss & Übergang', kind: 'md' },
        notizen
      ]
    },
    ort: {
      label: 'Schauplatz', plural: 'Schauplätze', badge: 'Ort', parents: ['kapitel'], tree: true,
      fields: [
        { key: 'kurz', label: 'Kurz', kind: 'text', hint: 'Ein Satz, der in Listen und Vorschauen erscheint' },
        { key: 'stimmung', label: 'Stimmung & Musik', kind: 'text' },
        { key: 'vorlesen', label: 'Vorlesetext', kind: 'read' },
        { key: 'beschreibung', label: 'Für die Spielleitung', kind: 'md' },
        TAGESZEITEN,
        notizen
      ]
    },
    szene: {
      label: 'Szene / Bereich', plural: 'Szenen & Bereiche', badge: 'Sz', parents: ['ort', 'szene', 'kapitel'], tree: true,
      fields: [
        { key: 'kennung', label: 'Kennung', kind: 'text', hint: 'z. B. A3 – erscheint vor dem Titel und ist suchbar', short: true },
        { key: 'kurz', label: 'Kurz', kind: 'text' },
        { key: 'vorlesen', label: 'Vorlesetext', kind: 'read' },
        { key: 'beschreibung', label: 'Was hier ist / was passiert', kind: 'md' },
        TAGESZEITEN,
        { key: 'proben', label: 'Proben & Hindernisse', kind: 'md' },
        { key: 'fundstuecke', label: 'Fundstücke', kind: 'md' },
        { key: 'ausgaenge', label: 'Wie es weitergehen kann', kind: 'md' },
        notizen
      ]
    },
    karte: {
      label: 'Karte', plural: 'Karten', badge: 'Kte', parents: [],
      fields: [
        { key: 'bild', label: 'Kartenbild', kind: 'image', hint: 'Wird in der Kartenansicht gewählt' },
        { key: 'marker', label: 'Markierungen', kind: 'markers', hint: 'Werden direkt auf der Karte gesetzt' },
        { key: 'symbole', label: 'Eigene Symbole', kind: 'symbols', hint: 'Bildsymbole für Markierungen; werden in der Kartenansicht verwaltet' },
        { key: 'symbolgroesse', label: 'Symbolgröße', kind: 'size', min: 1, max: 20, hint: 'Höhe der Bildsymbole in Prozent der Kartenbreite; wird in der Kartenansicht eingestellt' },
        { key: 'beschreibung', label: 'Beschreibung', kind: 'md' },
        notizen
      ]
    },
    nsc: {
      label: 'NSC', plural: 'NSC', badge: 'NSC', parents: [],
      fields: [
        { key: 'rolle', label: 'Rolle', kind: 'text' },
        { key: 'merkmal', label: 'Auffällig', kind: 'text', hint: 'Das eine Merkmal, das die Spieler sich merken' },
        { key: 'sprechweise', label: 'Sprechweise', kind: 'text' },
        { key: 'haltung', label: 'Haltung zur Gruppe', kind: 'select', options: HALTUNG },
        { key: 'status', label: 'Status', kind: 'select', options: ['aktiv', 'verschwunden', 'gefangen', 'tot'] },
        { key: 'ort', label: 'Anzutreffen', kind: 'ref', refTypes: ['ort', 'szene'], hint: 'Standardort, wenn der Zeitplan nichts anderes sagt' },
        { key: 'fraktion', label: 'Fraktion', kind: 'ref', refTypes: ['fraktion'] },
        { key: 'will', label: 'Will', kind: 'md' },
        { key: 'weiss', label: 'Weiß – und wann er es verrät', kind: 'md' },
        { key: 'geheimnis', label: 'Geheimnis', kind: 'md' },
        { key: 'hebel', label: 'Hebel', kind: 'text', hint: 'Womit man ihn bewegen kann' },
        { key: 'zeitplan', label: 'Zeitplan', kind: 'md', hint: 'Eine Zeile je Tageszeit, z. B. „abends: Registratur“' },
        { key: 'erscheinung', label: 'Erscheinung', kind: 'md' },
        { key: 'werte', label: 'Werte', kind: 'md', hint: 'Frei, in deinem Regelwerk' },
        notizen
      ]
    },
    fraktion: {
      label: 'Fraktion', plural: 'Fraktionen', badge: 'Fr', parents: [],
      fields: [
        { key: 'haltung', label: 'Haltung zur Gruppe', kind: 'select', options: HALTUNG },
        { key: 'anfuehrer', label: 'Anführung', kind: 'ref', refTypes: ['nsc'] },
        { key: 'ziel', label: 'Ziel', kind: 'md' },
        { key: 'mittel', label: 'Mittel & Methoden', kind: 'md' },
        notizen
      ]
    },
    hinweis: {
      label: 'Hinweis', plural: 'Hinweise', badge: 'Hw', parents: [],
      fields: [
        { key: 'art', label: 'Art', kind: 'select', options: ['echt', 'falsche Fährte'] },
        { key: 'fundort', label: 'Fundort / Quelle', kind: 'ref', refTypes: ['ort', 'szene', 'nsc', 'gegenstand'] },
        { key: 'erkenntnis', label: 'Führt zu', kind: 'ref', refTypes: ['erkenntnis'] },
        { key: 'bedingung', label: 'Wie man ihn findet', kind: 'text', hint: 'z. B. Probe, Frage, Handlung' },
        { key: 'inhalt', label: 'Was die Spieler erfahren', kind: 'md' },
        // Handout-Abschnitt eines Fundstücks (nur wenn die Quelle ein Gegenstand ist)
        { key: 'abschnitt', label: 'Abschnitt im Fundstück', kind: 'text', hint: 'z. B. Vorderseite, Rückseite, Seite 2 – Überschrift für die Spieler' },
        { key: 'spielertext', label: 'Text für die Spieler', kind: 'md', hint: 'Öffentliche Fassung, erst nach ausdrücklicher Freigabe sichtbar. Offene Angaben in [eckigen Klammern] werden vor der Freigabe angemahnt.' },
        // Erzählerischer Auftakt (z. B. die Einladung zum Auftrag): wird in der Einstiegsansicht als eigene Aktion
        // angeboten, die genau diesen Abschnitt samt Gegenstand freigibt. Braucht keine Erkenntnis.
        { key: 'einstieg', label: 'Zum Einstieg zeigen', kind: 'bool', hint: 'Bietet in der Einstiegsansicht eine Aktion an, die genau diesen Abschnitt samt Gegenstand freigibt und im Spielerfenster öffnet. Ein solcher Hinweis braucht keine Erkenntnis.' },
        notizen
      ]
    },
    erkenntnis: {
      label: 'Erkenntnis', plural: 'Erkenntnisse', badge: 'Er', parents: [],
      fields: [
        { key: 'aussage', label: 'Was die Spieler verstehen sollen', kind: 'md' },
        { key: 'wozu', label: 'Wozu sie gebraucht wird', kind: 'md' },
        { key: 'notfall', label: 'Notfallweg, falls sie festhängen', kind: 'md' },
        notizen
      ]
    },
    uhr: {
      label: 'Uhr', plural: 'Uhren & Countdowns', badge: 'Uhr', parents: [],
      fields: [
        { key: 'segmente', label: 'Segmente', kind: 'num', min: 2, max: 12, def: 6 },
        { key: 'start', label: 'Startwert', kind: 'num', min: 0, max: 12, def: 0, hint: 'Der aktuelle Stand gehört zum Spielstand' },
        { key: 'beschreibung', label: 'Was hier tickt', kind: 'md' },
        { key: 'schritte', label: 'Was bei den Schritten passiert', kind: 'md' },
        { key: 'ende', label: 'Wenn die Uhr voll ist', kind: 'md' },
        notizen
      ]
    },
    ereignis: {
      label: 'Ereignis', plural: 'Ereignisse', badge: 'Erg', parents: [],
      fields: [
        { key: 'phase', label: 'Fällig ab', kind: 'phase', hint: 'Tageszeit, ab der die Erinnerung in „Sitzung leiten“ erscheint' },
        { key: 'quelle', label: 'Quelle', kind: 'ref', refTypes: ['nsc', 'ort', 'szene', 'gegenstand', 'fraktion'], hint: 'Von wem oder woher die Nachricht kommt' },
        { key: 'hinweise', label: 'Verknüpfte Hinweise', kind: 'refs', refTypes: ['hinweis'], hint: 'Werden erst bei „Den Figuren mitgeteilt“ als erzählt markiert' },
        { key: 'erinnerung', label: 'Erinnerung an die Spielleitung', kind: 'md' },
        { key: 'weitergabe', label: 'Wie die Nachricht die Gruppe erreicht', kind: 'md' },
        { key: 'folgen', label: 'Danach', kind: 'md' },
        notizen
      ]
    },
    gegenstand: {
      label: 'Gegenstand', plural: 'Gegenstände', badge: 'Ggs', parents: [],
      fields: [
        { key: 'fundort', label: 'Wo / bei wem', kind: 'ref', refTypes: ['ort', 'szene', 'nsc'] },
        { key: 'beschreibung', label: 'Beschreibung', kind: 'md' },
        { key: 'regeln', label: 'Regeln & Werte', kind: 'md' },
        // Fundstück im Spielerfenster: nur diese ausdrücklich öffentlichen Felder werden gezeigt
        { key: 'spielername', label: 'Name für die Spieler', kind: 'text', hint: 'Erscheint unter „Fundstücke“ im Spielerfenster – ohne ihn kein Fundstück' },
        { key: 'spielertext', label: 'Beschreibung für die Spieler', kind: 'md', hint: 'Öffentlich, sobald der Gegenstand im Inventar ist. Nichts verraten, was erst später untersucht wird.' },
        { key: 'spielerbild', label: 'Illustration', kind: 'image', hint: 'Wird auf der Gegenstandsseite gewählt' },
        notizen
      ]
    },
    sc: {
      label: 'Spielercharakter', plural: 'Spielercharaktere', badge: 'SC', parents: [],
      fields: [
        { key: 'spieler', label: 'Gespielt von', kind: 'text' },
        { key: 'konzept', label: 'Konzept', kind: 'text' },
        { key: 'haken', label: 'Haken aus der Vorgeschichte', kind: 'md' },
        { key: 'ziele', label: 'Ziele', kind: 'md' },
        { key: 'schwaechen', label: 'Schwächen & Ängste', kind: 'md' },
        { key: 'werte', label: 'Wichtige Werte', kind: 'md' },
        notizen
      ]
    },
    tabelle: {
      label: 'Zufallstabelle', plural: 'Zufallstabellen', badge: 'Tab', parents: [],
      fields: [
        { key: 'zeilen', label: 'Einträge (einer pro Zeile)', kind: 'lines' },
        notizen
      ]
    },
    notiz: {
      label: 'Notiz', plural: 'Notizen', badge: 'Not', parents: [],
      fields: [{ key: 'text', label: 'Text', kind: 'md' }]
    }
  };

  const order = ['kapitel', 'ort', 'szene', 'karte', 'nsc', 'fraktion', 'hinweis', 'erkenntnis', 'uhr', 'ereignis', 'gegenstand', 'sc', 'tabelle', 'notiz'];

  const overviewFields = [
    { key: 'regelwerk', label: 'Regelwerk', kind: 'text' },
    { key: 'gruppe', label: 'Gruppe', kind: 'text', hint: 'z. B. 4 Spieler, Einsteiger' },
    { key: 'ton', label: 'Ton & Stimmung', kind: 'text' },
    { key: 'zeitabschnitte', label: 'Tageszeiten', kind: 'text', hint: 'Durch Komma getrennt; leer = morgens, mittags, abends, nachts' },
    { key: 'aufhaenger', label: 'Aufhänger', kind: 'md' },
    { key: 'wahrheit', label: 'Was wirklich geschah', kind: 'md', secret: true },
    { key: 'verlauf', label: 'Grober Verlauf', kind: 'md' },
    { key: 'enden', label: 'Mögliche Enden', kind: 'md' },
    { key: 'notizen', label: 'Notizen', kind: 'md' },
    // Einstieg: nur für die Spielleitung, erscheint in der Ansicht „Einstieg“ (nicht in den Überblick-Kästen)
    { key: 'einstiegstext', label: 'Vorlesetext zum Einstieg', kind: 'read', intro: true, hint: 'Nur für die Spielleitung. Erscheint in der Ansicht „Einstieg“ zum Vorlesen am Tisch.' },
    { key: 'einstiegsablauf', label: 'Ablauf des Einstiegs', kind: 'md', intro: true, hint: 'Knapper Ablauf und Spielimpuls unter dem Vorlesetext. Nur für die Spielleitung.' },
    // Titelbild im Spielerfenster: ausschließlich diese drei öffentlichen Angaben gehen an die Spieler
    { key: 'spielertitel', label: 'Titel für die Spieler', kind: 'text', intro: true, hint: 'Öffentlich: erscheint im Spielerfenster, wenn du den Titel zeigst. Leer = Titel des Abenteuers.' },
    { key: 'spieleruntertitel', label: 'Untertitel für die Spieler', kind: 'text', intro: true, hint: 'Öffentlich. Nichts verraten, was die Figuren noch nicht wissen.' },
    { key: 'spielerdatum', label: 'Datum für die Spieler', kind: 'text', intro: true, hint: 'Öffentlich: spielinterner Zeitpunkt, z. B. „17. Oktober 1898“ (nicht das reale Sitzungsdatum).' }
  ];

  const sessionFields = [
    { key: 'titel', label: 'Titel', kind: 'text' },
    { key: 'datum', label: 'Datum', kind: 'text' },
    { key: 'rueckblick', label: 'Rückblick zum Einstieg', kind: 'md' },
    { key: 'plan', label: 'Plan für heute', kind: 'md' }
  ];

  // Weitere Namen (Aliasse) gibt es für jede Art
  const ALIASE = { key: 'aliase', label: 'Weitere Namen', kind: 'text', hint: 'Durch Komma getrennt – auch [[Verweise]] darauf führen hierher' };
  for (const t of Object.values(types)) t.fields.splice(t.fields[0] && t.fields[0].key === 'kennung' ? 1 : 0, 0, ALIASE);

  // Spielstand: getrennt vom Abenteuerinhalt in abenteuer.state gespeichert
  const HINT_STATES = ['vorbereitet', 'gefunden', 'erzählt'];
  const DEFAULT_TIMES = ['morgens', 'mittags', 'abends', 'nachts'];

  // Karten: Symbole und Sichtbarkeit der Markierungen
  //   bekannt  sichtbar, sobald der verknüpfte Ort als bekannt markiert ist
  //   manuell  sichtbar, wenn die Spielleitung sie freigibt
  //   immer    immer sichtbar
  const MARKER_ICONS = ['haus', 'burg', 'kirche', 'turm', 'taverne', 'hafen', 'zelt', 'hoehle', 'wald', 'berg', 'stern', 'gefahr', 'punkt'];
  const MARKER_SICHT = ['bekannt', 'manuell', 'immer'];
  // Ereignisse: Zustand im Spielstand (state.entries[id].ereignis). Ohne Eintrag: offen bzw.
  // fällig, sobald die eingestellte Tageszeit die Phase erreicht hat.
  //   faellig          erschienen, noch nicht bearbeitet – wird als Erinnerung gezeigt
  //   zurueckgestellt  „später“: bleibt in der Liste offener Ereignisse
  //   mitgeteilt       die Spielleitung hat es den Figuren tatsächlich weitergegeben
  //   entfaellt        bewusst nicht ausgespielt
  const EVENT_STATES = ['faellig', 'zurueckgestellt', 'mitgeteilt', 'entfaellt'];
  const EVENT_LABEL = { offen: 'noch nicht fällig', faellig: 'fällig', zurueckgestellt: 'zurückgestellt', mitgeteilt: 'mitgeteilt', entfaellt: 'entfällt' };
  // Feldarten, die nicht im Formular, sondern in eigenen Ansichten bearbeitet werden
  // Was das Spielerfenster zeigt (state.anzeige.modus) – nur auf ausdrückliche Aktion der Spielleitung
  //   titel        Titelbild mit öffentlichem Titel, Untertitel und Datum
  //   karte        die freigegebene Karte
  //   fundstuecke  das Gruppeninventar
  //   fundstueck   ein freigegebenes Fundstück geöffnet (state.anzeige.fundstueck)
  const SHOW_MODES = ['titel', 'karte', 'fundstuecke', 'fundstueck'];
  const SPECIAL_KINDS = ['image', 'markers', 'symbols', 'size'];
  const SYMBOL_SIZE = 4; // Vorgabe für die Symbolgröße (Prozent der Kartenbreite)

  return { types, order, overviewFields, sessionFields, HALTUNG, HINT_STATES, DEFAULT_TIMES, MARKER_ICONS, MARKER_SICHT, SPECIAL_KINDS, SYMBOL_SIZE, EVENT_STATES, EVENT_LABEL, SHOW_MODES };
})();
root.SCHEMA = SCHEMA;
if (typeof module !== 'undefined' && module.exports) module.exports = SCHEMA;
})(typeof window !== 'undefined' ? window : globalThis);
