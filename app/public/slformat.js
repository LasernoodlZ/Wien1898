'use strict';
// Spielleiter-Textformat: Abenteuer als Markdown mit festen Überschriften.
//   # Art: Titel        beginnt einen Eintrag
//   Feld: Wert          kurze Angaben direkt darunter
//   ## Feld             längere Texte bis zur nächsten Überschrift
// parse(text) liest das Format tolerant ein und meldet alles Unklare als Hinweis.
// toMarkdown(abenteuer) schreibt ein Abenteuer zurück in dasselbe Format.
(function (root) {
  const SCHEMA = () => root.SCHEMA || require('./schema.js');
  const ID_RE = /^[a-z0-9-]{1,48}$/i;

  // Lockere Normalisierung für Namen von Arten, Feldern und Verweisen
  const loose = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[–—\-_/&·.,;:!?()"'„“”‚‘’*]/g, ' ').replace(/\s+/g, ' ').trim();
  // Wie die App Verweise auflöst (nur Groß/klein und Umlaute)
  const strict = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').trim();

  const NOTES = ['Notizen', 'notizen', 'Notiz', 'Anmerkungen', 'Sonstiges'];
  const ALIASE = ['Aliase', 'aliase', 'Alias', 'Weitere Namen', 'Auch genannt', 'Spitzname', 'Spitznamen'];
  const TAGESZEITEN = ['Je nach Tageszeit', 'tageszeiten', 'Tageszeiten', 'Tageszeit', 'Zu verschiedenen Tageszeiten'];
  // Spielstand gehört nicht in die Vorlage; alte Dateien werden trotzdem verstanden
  const PLAY = { hinweis: { gefunden: 'zustand' }, erkenntnis: { verstanden: 'verstanden' }, uhr: { stand: 'stand', aktuell: 'stand', gefullt: 'stand' } };

  // Je Art: Name im Format, weitere erlaubte Namen, Felder [Name im Format, Schlüssel, weitere Namen…]
  const DEF = {
    abenteuer: {
      name: 'Abenteuer', aliases: ['Kampagne', 'Szenario', 'Modul', 'One-Shot', 'Oneshot'],
      fields: [
        ['Regelwerk', 'regelwerk', 'System', 'Spielsystem'],
        ['Gruppe', 'gruppe', 'Spieler', 'Spielerzahl', 'Zielgruppe'],
        ['Ton', 'ton', 'Stimmung', 'Ton & Stimmung', 'Genre'],
        ['Tageszeiten', 'zeitabschnitte', 'Zeitabschnitte', 'Tagesabschnitte'],
        ['Aufhänger', 'aufhaenger', 'Hook', 'Einstieg', 'Auftakt'],
        ['Wahrheit', 'wahrheit', 'Was wirklich geschah', 'Hintergrund', 'Die Wahrheit', 'Geheimnis', 'Hintergrund für die Spielleitung'],
        ['Verlauf', 'verlauf', 'Grober Verlauf', 'Ablauf', 'Handlung', 'Überblick'],
        ['Enden', 'enden', 'Mögliche Enden', 'Ende', 'Ausgang', 'Ausgänge', 'Auflösung'],
        NOTES,
        ['Einstieg Vorlesetext', 'einstiegtext', 'Einstieg: Vorlesetext', 'Vorlesetext zum Einstieg'],
        ['Einstieg Ablauf', 'einstiegablauf', 'Einstieg: Ablauf'],
        ['Einstieg Fundstück', 'einstiegfundstueck', 'Einstieg: Fundstück'],
        ['Spielertitel', 'spielertitel'],
        ['Spieler-Untertitel', 'spieleruntertitel', 'Spieleruntertitel'],
        ['Spieler-Datum', 'spielerdatum', 'Spielerdatum']
      ]
    },
    kapitel: {
      name: 'Kapitel', aliases: ['Akt', 'Teil', 'Abschnitt'],
      fields: [
        ['Ziel', 'ziel', 'Worum es geht', 'Worum es in diesem Kapitel geht', 'Zusammenfassung', 'Überblick'],
        ['Einstieg', 'einstieg', 'Start', 'Auftakt', 'Beginn'],
        ['Ablauf', 'ablauf', 'Verlauf', 'Handlung'],
        ['Abschluss', 'abschluss', 'Übergang', 'Abschluss & Übergang', 'Ende'],
        NOTES
      ]
    },
    ort: {
      name: 'Schauplatz', aliases: ['Ort', 'Location', 'Örtlichkeit'],
      parents: { Kapitel: ['kapitel'], 'Gehört zu': ['kapitel'], 'Teil von': ['kapitel'] },
      fields: [
        ['Kurz', 'kurz', 'Kurzbeschreibung', 'Zusammenfassung'],
        ['Stimmung', 'stimmung', 'Stimmung & Musik', 'Musik', 'Atmosphäre'],
        ['Vorlesetext', 'vorlesen', 'Vorlesen', 'Zum Vorlesen', 'Beschreibung zum Vorlesen'],
        ['Beschreibung', 'beschreibung', 'Für die Spielleitung', 'SL', 'SL Info', 'Details', 'Hintergrund'],
        TAGESZEITEN,
        NOTES
      ]
    },
    szene: {
      name: 'Szene', aliases: ['Bereich', 'Raum', 'Begegnung', 'Station'],
      parents: { Schauplatz: ['ort'], Ort: ['ort'], Kapitel: ['kapitel'], 'Gehört zu': ['ort', 'szene', 'kapitel'], 'Teil von': ['ort', 'szene', 'kapitel'], 'Liegt in': ['ort', 'szene', 'kapitel'] },
      fields: [
        ['Kennung', 'kennung', 'Nummer', 'Nr', 'Raumnummer'],
        ['Kurz', 'kurz', 'Kurzbeschreibung'],
        ['Vorlesetext', 'vorlesen', 'Vorlesen', 'Zum Vorlesen'],
        ['Beschreibung', 'beschreibung', 'Was hier ist', 'Was passiert', 'Was hier ist / was passiert', 'Für die Spielleitung', 'Details', 'Ablauf'],
        TAGESZEITEN,
        ['Proben', 'proben', 'Proben & Hindernisse', 'Hindernisse', 'Herausforderungen', 'Probe'],
        ['Fundstücke', 'fundstuecke', 'Schätze', 'Beute', 'Gegenstände', 'Fundstueck'],
        ['Weiter', 'ausgaenge', 'Wie es weitergehen kann', 'Ausgänge', 'Ausgang', 'Übergänge', 'Weiterführung'],
        NOTES
      ]
    },
    karte: {
      name: 'Karte', aliases: ['Landkarte', 'Stadtplan', 'Plan', 'Lageplan'],
      fields: [
        ['Bild', 'bild', 'Kartenbild', 'Datei'],
        ['Markierungen', 'marker', 'Marker', 'Orte auf der Karte'],
        ['Symbole', 'symbole', 'Eigene Symbole', 'Bildsymbole'],
        ['Symbolgröße', 'symbolgroesse', 'Symbolgroesse', 'Größe der Symbole'],
        ['Beschreibung', 'beschreibung', 'Details'],
        NOTES
      ]
    },
    nsc: {
      name: 'NSC', aliases: ['NPC', 'Person', 'Figur', 'Nichtspielercharakter'],
      fields: [
        ['Rolle', 'rolle', 'Beruf', 'Funktion'],
        ['Auffällig', 'merkmal', 'Merkmal', 'Auffälliges Merkmal', 'Erkennungsmerkmal'],
        ['Sprechweise', 'sprechweise', 'Stimme', 'Sprache', 'Sprachmuster'],
        ['Haltung', 'haltung', 'Haltung zur Gruppe', 'Einstellung'],
        ['Status', 'status', 'Zustand'],
        ['Ort', 'ort', 'Anzutreffen', 'Aufenthalt', 'Aufenthaltsort', 'Wo'],
        ['Fraktion', 'fraktion', 'Gruppierung', 'Zugehörigkeit'],
        ['Hebel', 'hebel', 'Druckmittel', 'Schwachstelle'],
        ['Will', 'will', 'Ziel', 'Ziele', 'Motivation', 'Was er will', 'Was sie will'],
        ['Weiß', 'weiss', 'Wissen', 'Weiß – und wann er es verrät', 'Was er weiß', 'Was sie weiß'],
        ['Geheimnis', 'geheimnis', 'Geheimnisse'],
        ['Zeitplan', 'zeitplan', 'Tagesablauf', 'Wann wo', 'Aufenthalt nach Tageszeit'],
        ['Erscheinung', 'erscheinung', 'Aussehen', 'Beschreibung'],
        ['Werte', 'werte', 'Spielwerte', 'Statistiken', 'Stats', 'Fähigkeiten'],
        NOTES
      ]
    },
    fraktion: {
      name: 'Fraktion', aliases: ['Organisation', 'Gruppierung', 'Bande', 'Orden'],
      fields: [
        ['Haltung', 'haltung', 'Haltung zur Gruppe', 'Einstellung'],
        ['Anführung', 'anfuehrer', 'Anführer', 'Anführerin', 'Leitung', 'Kopf'],
        ['Ziel', 'ziel', 'Ziele', 'Will'],
        ['Mittel', 'mittel', 'Mittel & Methoden', 'Methoden', 'Ressourcen'],
        NOTES
      ]
    },
    hinweis: {
      name: 'Hinweis', aliases: ['Spur', 'Indiz', 'Clue'],
      fields: [
        ['Art', 'art', 'Typ'],
        ['Fundort', 'fundort', 'Quelle', 'Ort', 'Wo', 'Fundort / Quelle'],
        ['Führt zu', 'erkenntnis', 'Erkenntnis', 'Führt zur Erkenntnis', 'Zeigt'],
        ['Bedingung', 'bedingung', 'Wie man ihn findet', 'Probe', 'Wie'],
        ['Inhalt', 'inhalt', 'Was die Spieler erfahren', 'Text', 'Beschreibung'],
        ['Abschnitt', 'abschnitt', 'Abschnitt im Fundstück', 'Seite'],
        ['Spielertext', 'spielertext', 'Text für die Spieler', 'Handout', 'Handouttext'],
        ['Darstellung', 'darstellung', 'Darstellung im Spielerfenster'],
        NOTES
      ]
    },
    erkenntnis: {
      name: 'Erkenntnis', aliases: ['Schlussfolgerung', 'Erkenntnisse', 'Revelation'],
      fields: [
        ['Aussage', 'aussage', 'Was die Spieler verstehen sollen', 'Inhalt', 'Beschreibung'],
        ['Wozu', 'wozu', 'Wozu sie gebraucht wird', 'Warum wichtig', 'Bedeutung'],
        ['Notfall', 'notfall', 'Notfallweg', 'Notfallweg, falls sie festhängen', 'Plan B'],
        NOTES
      ]
    },
    uhr: {
      name: 'Uhr', aliases: ['Countdown', 'Zeitleiste', 'Fortschrittsuhr'],
      fields: [
        ['Segmente', 'segmente', 'Schritte gesamt', 'Länge', 'Felder'],
        ['Start', 'start', 'Startwert', 'Beginnt bei'],
        ['Beschreibung', 'beschreibung', 'Was hier tickt', 'Was tickt'],
        ['Schritte', 'schritte', 'Was bei den Schritten passiert', 'Stufen', 'Eskalation'],
        ['Ende', 'ende', 'Wenn die Uhr voll ist', 'Wenn voll', 'Folge'],
        NOTES
      ]
    },
    ereignis: {
      name: 'Ereignis', aliases: ['Event', 'Zeitereignis', 'Termin', 'Vorfall'],
      fields: [
        ['Fällig ab', 'phase', 'Fällig', 'Tageszeit', 'Auslöser', 'Zeitpunkt', 'Ab'],
        ['Quelle', 'quelle', 'Von', 'Wer', 'Herkunft'],
        ['Hinweise', 'hinweise', 'Verknüpfte Hinweise', 'Hinweis'],
        ['Erinnerung', 'erinnerung', 'Erinnerung an die Spielleitung', 'Text', 'Inhalt'],
        ['Weitergabe', 'weitergabe', 'Wie die Nachricht die Gruppe erreicht', 'Übermittlung', 'Zustellung'],
        ['Danach', 'folgen', 'Folgen'],
        NOTES
      ]
    },
    gegenstand: {
      name: 'Gegenstand', aliases: ['Objekt', 'Item', 'Artefakt', 'Schatz'],
      fields: [
        ['Fundort', 'fundort', 'Ort', 'Wo', 'Besitzer', 'Wo / bei wem'],
        ['Beschreibung', 'beschreibung', 'Aussehen'],
        ['Regeln', 'regeln', 'Werte', 'Regeln & Werte', 'Wirkung'],
        ['Spielername', 'spielername', 'Name für die Spieler', 'Öffentlicher Name'],
        ['Spielerbeschreibung', 'spielertext', 'Beschreibung für die Spieler', 'Öffentliche Beschreibung'],
        ['Illustration', 'spielerbild', 'Spielerbild', 'Bild'],
        NOTES
      ]
    },
    sc: {
      name: 'Spielercharakter', aliases: ['SC', 'PC', 'Held', 'Heldin', 'Charakter'],
      fields: [
        ['Spieler', 'spieler', 'Gespielt von', 'Spielerin'],
        ['Konzept', 'konzept', 'Kurz'],
        ['Haken', 'haken', 'Haken aus der Vorgeschichte', 'Vorgeschichte', 'Aufhänger'],
        ['Ziele', 'ziele', 'Ziel'],
        ['Schwächen', 'schwaechen', 'Schwächen & Ängste', 'Ängste', 'Schwäche'],
        ['Werte', 'werte', 'Wichtige Werte', 'Spielwerte'],
        NOTES
      ]
    },
    tabelle: {
      name: 'Zufallstabelle', aliases: ['Tabelle', 'Zufall', 'Liste', 'Würfeltabelle'],
      fields: [
        ['Einträge', 'zeilen', 'Einträge (einer pro Zeile)', 'Zeilen', 'Ergebnisse'],
        NOTES
      ]
    },
    notiz: {
      name: 'Notiz', aliases: ['Notizen', 'Anhang', 'Info'],
      fields: [['Text', 'text', 'Inhalt', 'Beschreibung']]
    }
  };

  for (const [type, d] of Object.entries(DEF)) if (type !== 'abenteuer') d.fields.splice(d.fields[0][1] === 'kennung' ? 1 : 0, 0, ALIASE);

  // Nachschlagetabellen
  const TYPE_BY = new Map();
  const FIELD_BY = {};
  const PARENT_BY = {};
  for (const [type, d] of Object.entries(DEF)) {
    for (const n of [d.name, type, ...d.aliases]) if (!TYPE_BY.has(loose(n))) TYPE_BY.set(loose(n), type);
    FIELD_BY[type] = new Map();
    for (const [name, key, ...al] of d.fields) for (const n of [name, key, ...al]) if (!FIELD_BY[type].has(loose(n))) FIELD_BY[type].set(loose(n), key);
    PARENT_BY[type] = new Map();
    for (const [n, types] of Object.entries(d.parents || {})) PARENT_BY[type].set(loose(n), types);
  }

  function fieldDef(type, key) {
    const s = SCHEMA();
    if (type === 'abenteuer') return s.overviewFields.find(f => f.key === key);
    return (s.types[type] ? s.types[type].fields : []).find(f => f.key === key);
  }
  function formatName(type, key) { const f = DEF[type].fields.find(x => x[1] === key); return f ? f[0] : key; }

  const OPTION_SYN = {
    verbundet: 'verbündet', verbuendet: 'verbündet', alliiert: 'verbündet', verbuendete: 'verbündet', freund: 'freundlich', positiv: 'freundlich',
    neutral: 'neutral', unentschlossen: 'neutral', misstrauisch: 'misstrauisch', skeptisch: 'misstrauisch', vorsichtig: 'misstrauisch',
    feindlich: 'feindlich', feind: 'feindlich', feindselig: 'feindlich', negativ: 'feindlich',
    aktiv: 'aktiv', lebt: 'aktiv', lebendig: 'aktiv', verschwunden: 'verschwunden', vermisst: 'verschwunden', gefangen: 'gefangen', entfuhrt: 'gefangen', tot: 'tot', verstorben: 'tot',
    echt: 'echt', wahr: 'echt', richtig: 'echt', falsch: 'falsche Fährte', 'falsche fahrte': 'falsche Fährte', 'red herring': 'falsche Fährte', irrefuhrend: 'falsche Fährte', ablenkung: 'falsche Fährte'
  };
  function matchOption(f, raw) {
    const n = loose(raw);
    const direct = f.options.find(o => loose(o) === n);
    if (direct) return direct;
    const syn = OPTION_SYN[n] || OPTION_SYN[n.split(' ')[0]];
    return syn && f.options.includes(syn) ? syn : null;
  }
  function parseBool(raw) {
    const n = loose(raw);
    if (['ja', 'j', 'true', 'wahr', 'x', '✓', 'yes', '1', 'erledigt'].includes(n) || raw.trim() === '✓') return true;
    if (['nein', 'n', 'false', 'falsch', 'no', '0', '', 'offen'].includes(n)) return false;
    return null;
  }

  // KI-Antworten stecken oft in einem Codeblock mit Text davor und danach: dann zählt nur der Block.
  function stripFences(src) {
    const lines = src.split('\n');
    const fences = [];
    lines.forEach((l, i) => { if (/^\s*```/.test(l)) fences.push(i); });
    if (fences.length >= 2) {
      const inner = lines.slice(fences[0] + 1, fences[fences.length - 1]);
      if (inner.some(l => /^#\s+\S/.test(l))) return lines.map((l, i) => (i > fences[0] && i < fences[fences.length - 1] && !/^\s*```/.test(l)) ? l : '').join('\n');
    }
    return lines.map(l => /^\s*```/.test(l) ? '' : l).join('\n');
  }

  // ---------------- Einlesen ----------------
  // parse(text, newId) → { data, stats, warnings: [{ level, line, msg }] } oder { error }
  // Stufen wie bei VALIDATE: 'korrektur' = Inhalt wird verändert/umgelegt, 'hinweis' = nur Information.
  function parse(text, newId) {
    const warnings = [];
    const W = (line, msg, level) => warnings.push({ level: level || 'hinweis', line: line || 0, msg: line ? `Zeile ${line}: ${msg}` : msg });
    const K = (line, msg) => W(line, msg, 'korrektur');
    let src = String(text || '').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
    src = stripFences(src);
    const lines = src.split('\n');

    // Kopfzeile „Art: Titel“ deuten. Erlaubt auch „Szene 3: Titel“ oder „Kapitel 2: Titel“.
    const headType = head => {
      const hm = head.replace(/\*\*/g, '').match(/^([^:]{1,40}?)\s*:\s*(.+)$/);
      if (!hm) return null;
      const lt = loose(hm[1]);
      if (TYPE_BY.has(lt)) return { type: TYPE_BY.get(lt), title: hm[2].trim() };
      const sp = lt.match(/^(.+?)\s+([a-z]?\d+[a-z]?|[ivx]+)$/i);
      if (sp && TYPE_BY.has(sp[1])) {
        const type = TYPE_BY.get(sp[1]);
        const num = hm[1].trim().split(/\s+/).pop();
        return { type, title: hm[2].trim(), kennung: type === 'szene' ? num : null };
      }
      return null;
    };

    // In Blöcke zerlegen. „# …“ beginnt immer einen Block; „## Art: Titel“ (bis ####) nur,
    // wenn „Art“ eine bekannte Art ist und kein Feldname des laufenden Eintrags.
    const blocks = [];
    let cur = null, skipped = 0;
    lines.forEach((ln, i) => {
      const m1 = ln.match(/^#\s+(.+?)\s*#*\s*$/);
      let start = m1 ? m1[1].trim() : null;
      if (!start && cur) {
        const m2 = ln.match(/^#{2,4}\s+(.+?)\s*#*\s*$/);
        if (m2) {
          const ht = headType(m2[1]);
          const fieldName = loose(m2[1].split(':')[0]);
          const curType = cur.ht ? cur.ht.type : 'abenteuer';
          if (ht && !FIELD_BY[curType].has(fieldName) && !PARENT_BY[curType].has(fieldName)) start = m2[1].trim();
        }
      }
      if (start !== null) { cur = { head: start, line: i + 1, body: [], ht: headType(start) }; blocks.push(cur); }
      else if (cur) cur.body.push({ t: ln, n: i + 1 });
      else if (ln.trim() && !/^(-{3,}|\*{3,})$/.test(ln.trim())) skipped++;
    });
    const NOT_FORMAT = 'Freies Markdown wird nicht inhaltlich eingeordnet – die App erkennt nur Überschriften der Form „# Art: Titel“ (z. B. „# Schauplatz: St. Severin“). Lass den Text mit der Formatvorlage umschreiben.';
    if (!blocks.length) return { error: 'Keine Überschrift der Form „# Art: Titel“ gefunden. ' + NOT_FORMAT };
    const known = blocks.filter(b => b.ht && b.ht.type !== 'abenteuer').length;
    const unknown = blocks.filter((b, i) => !b.ht && i > 0).length;
    if (!known) return { error: `Das sieht nicht nach dem Spielleiter-Format aus: keiner der ${blocks.length} Abschnitte beginnt mit einer bekannten Art. ` + NOT_FORMAT };
    if (unknown > known) K(0, `${unknown} von ${blocks.length} Abschnitten haben keine bekannte Art und würden nur als Notizen übernommen. Vermutlich ist der Text nicht im Spielleiter-Format. ${NOT_FORMAT}`);
    if (skipped) W(0, `${skipped} Zeile(n) vor der ersten Überschrift wurden ignoriert.`);

    const adv = { title: '', overview: {}, entries: [], sessions: [], state: { entries: {}, zeit: '' } };
    const items = [];
    let advSeen = false;

    for (const b of blocks) {
      let type = null, title = '', kennung = null;
      if (b.ht) ({ type, title } = b.ht), kennung = b.ht.kennung || null;
      else if (!advSeen && b === blocks[0]) { type = 'abenteuer'; title = b.head.replace(/^[^:]{1,40}:\s*/, '').trim(); W(b.line, `„${b.head}“ als Titel des Abenteuers gelesen.`); }
      else {
        type = 'notiz'; title = b.head.trim();
        K(b.line, `Unbekannte Art in „${b.head}“ – als Notiz übernommen. Erlaubt: ${Object.values(DEF).map(d => d.name).join(', ')}.`);
      }
      title = title.replace(/^\*\*(.+)\*\*$/, '$1').trim();
      if (type === 'abenteuer') {
        if (advSeen) W(b.line, 'Zweiter „# Abenteuer:“-Block – Inhalt wird ergänzt.');
        advSeen = true;
        if (!adv.title) adv.title = title;
      }

      // Rumpf: zuerst Feld: Wert, dann ## Abschnitte
      const kv = [], sections = [], intro = [];
      let sec = null;
      for (const { t, n } of b.body) {
        const h = t.match(/^(#{2,4})\s+(.+?)\s*:?\s*#*\s*$/);
        if (h && (h[1] === '##' || FIELD_BY[type].has(loose(h[2])))) { sec = { name: h[2].replace(/\*\*/g, '').trim(), line: n, lines: [] }; sections.push(sec); continue; }
        if (sec) { sec.lines.push(t); continue; }
        if (!t.trim()) continue;
        const clean = t.replace(/^\s*[-*•]\s+/, '').replace(/^\*\*([^*:]+):\*\*/, '$1:').replace(/^\*\*([^*:]+)\*\*\s*:/, '$1:').replace(/^_([^_:]+)_\s*:/, '$1:');
        const m = clean.match(/^([A-Za-zÄÖÜäöüß][^:\n]{0,40}?)\s*:\s*(.*)$/);
        if (m && m[1].trim().split(/\s+/).length <= 5) kv.push({ k: m[1].trim(), v: m[2].trim(), n });
        else intro.push({ t, n });
      }

      const it = { type, title, line: b.line, f: {}, parentRaw: undefined, refs: [], extra: [], id: null, play: {} };
      if (kennung) it.f.kennung = kennung;
      const map = FIELD_BY[type];
      const put = (key, raw, line, fromSection) => {
        const fd = fieldDef(type, key);
        if (!fd) return;
        let v = raw;
        if (fd.kind === 'ref') { const r = String(raw).trim().split('\n')[0].replace(/^\[\[|\]\]$/g, '').trim(); if (r) it.refs.push({ key, raw: r, line }); return; }
        if (fd.kind === 'refs') {
          // [[Titel]] beliebig oft, sonst eine Angabe je Zeile bzw. durch ; oder , getrennt
          const txt = String(raw);
          const links = [...txt.matchAll(/\[\[([^\]]+)\]\]/g)].map(m => m[1].trim());
          const names = links.length ? links : txt.split(/[\n;,]/).map(x => x.replace(/^\s*(?:[-*•]\s+)?/, '').trim());
          for (const r of names) if (r) it.refs.push({ key, raw: r, line, multi: true });
          return;
        }
        if (fd.kind === 'select') {
          const o = matchOption(fd, String(raw).trim());
          if (o) it.f[key] = o;
          else if (String(raw).trim()) { K(line, `„${raw.trim()}“ ist kein gültiger Wert für ${formatName(type, key)} (erlaubt: ${fd.options.join(', ')}). In die Notizen übernommen.`); it.extra.push(`${formatName(type, key)}: ${raw.trim()}`); }
          return;
        }
        if (fd.kind === 'bool') {
          const bv = parseBool(String(raw));
          if (bv === null) K(line, `„${raw}“ bei ${formatName(type, key)} verstehe ich nicht (ja/nein) – nicht übernommen.`); else if (bv) it.f[key] = true;
          return;
        }
        if (fd.kind === 'num') {
          const nv = parseInt(String(raw).replace(/[^\d-]/g, ''), 10);
          if (Number.isFinite(nv)) it.f[key] = nv; else { K(line, `${formatName(type, key)} braucht eine Zahl, nicht „${raw}“ – in die Notizen übernommen.`); it.extra.push(`${formatName(type, key)}: ${raw}`); }
          return;
        }
        if (fd.kind === 'size') {
          const nt = String(raw).replace(',', '.').replace(/[^\d.-]/g, ''), nv = Number(nt);
          if (nt && Number.isFinite(nv)) it.f[key] = nv; else { K(line, `${formatName(type, key)} braucht eine Zahl, nicht „${raw}“ – in die Notizen übernommen.`); it.extra.push(`${formatName(type, key)}: ${raw}`); }
          return;
        }
        if (fd.kind === 'markers') { it.markerRaw = { raw: String(raw), line }; return; }
        if (fd.kind === 'symbols') {
          // Zeilen „- Name = datei.png“
          const list = [];
          for (const l of String(raw).split('\n')) {
            const t = l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
            if (!t) continue;
            const m = t.match(/^(.*?)\s*=\s*(\S+)\s*(?:\|\s*#(\S+))?$/);
            if (m) list.push({ name: m[1].trim(), datei: m[2], ...(m[3] ? { id: m[3] } : {}) });
            else { K(line, `Symbol „${t.slice(0, 60)}“ unlesbar (erwartet: „Name = datei.png“) – in die Notizen übernommen.`); it.extra.push('Symbol: ' + t); }
          }
          if (list.length) it.f[key] = list;
          return;
        }
        if (fd.kind === 'image') { const f = String(raw).trim().split(/\s+/)[0]; if (f) it.f[key] = f; return; }
        if (fd.kind === 'lines') {
          v = String(raw).split('\n').map(l => l.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim()).filter(Boolean).join('\n');
        } else if (fd.kind === 'text' || fd.kind === 'phase') {
          v = String(raw).replace(/\s*\n\s*/g, ' ').trim();
        } else {
          v = String(raw).replace(/^\n+|\s+$/g, '');
        }
        if (!v) return;
        if (it.f[key] && fromSection) it.f[key] += '\n\n' + v;
        else it.f[key] = v;
      };

      for (const { k, v, n } of kv) {
        const lk = loose(k);
        if (lk === 'id' && type !== 'abenteuer') { it.id = { raw: v.trim(), line: n }; continue; }
        if (type === 'abenteuer' && (lk === 'exportiert' || lk === 'exportiert am' || lk === 'stand vom')) { adv.exportedAt = v.trim(); continue; }
        if (PLAY[type] && PLAY[type][lk]) { it.play[PLAY[type][lk]] = { raw: v, line: n }; continue; }
        if (map.has(lk)) { put(map.get(lk), v, n, false); continue; }
        if (PARENT_BY[type].has(lk)) { it.parentRaw = { raw: v.replace(/^\[\[|\]\]$/g, '').trim(), types: PARENT_BY[type].get(lk), line: n }; continue; }
        K(n, `Unbekanntes Feld „${k}“ bei ${DEF[type].name} – in die Notizen übernommen.`);
        it.extra.push(`${k}: ${v}`);
      }
      if (intro.length) {
        const fd = DEF[type].fields.map(x => fieldDef(type, x[1])).find(x => x && (x.kind === 'md' || x.kind === 'read' || x.kind === 'lines'));
        const txt = intro.map(x => x.t).join('\n').trim();
        if (fd && !it.f[fd.key]) { put(fd.key, txt, intro[0].n, true); W(intro[0].n, `Freier Text bei „${title}“ als „${formatName(type, fd.key)}“ übernommen.`); }
        else { it.extra.push(txt); K(intro[0].n, `Freier Text bei „${title}“ ohne Feldnamen – in die Notizen übernommen.`); }
      }
      for (const s of sections) {
        const content = s.lines.join('\n').replace(/^\s*\n/, '').replace(/\s+$/, '');
        const lk = loose(s.name);
        if (map.has(lk)) { put(map.get(lk), content, s.line, true); continue; }
        K(s.line, `Unbekannter Abschnitt „## ${s.name}“ bei ${DEF[type].name} – in die Notizen übernommen.`);
        if (content) it.extra.push(`**${s.name}**\n${content}`);
      }
      items.push(it);
    }

    // Einträge anlegen; IDs aus „ID:“ übernehmen, wenn gültig und eindeutig
    const keyMap = new Map();   // lockere Schlüssel (Titel, Kennung, Aliase) -> Eintrag
    const idMap = new Map();
    const entries = [];
    for (const it of items) {
      if (it.type === 'abenteuer') {
        for (const [k, v] of Object.entries(it.f)) adv.overview[k] = adv.overview[k] ? adv.overview[k] + '\n\n' + v : v;
        if (it.extra.length) adv.overview.notizen = [adv.overview.notizen, ...it.extra].filter(Boolean).join('\n\n');
        if (it.refs.length) W(it.line, 'Verweisfelder beim Abenteuer werden ignoriert.');
        continue;
      }
      let id = null;
      if (it.id) {
        if (ID_RE.test(it.id.raw) && !idMap.has(it.id.raw)) id = it.id.raw;
        else K(it.id.line, `ID „${it.id.raw.slice(0, 40)}“ von „${it.title}“ ist ${idMap.has(it.id.raw) ? 'doppelt' : 'ungültig (erlaubt: Buchstaben, Ziffern, Bindestrich)'} – neue ID vergeben.`);
      }
      const e = { id: id || newId(), type: it.type, title: it.title, parent: null, order: 0, f: it.f };
      it.entry = e;
      entries.push(e);
      idMap.set(e.id, e);
      const keys = [e.title];
      if (e.type === 'szene' && e.f.kennung) keys.push(e.f.kennung, e.f.kennung + ' ' + e.title);
      for (const al of String(e.f.aliase || '').split(',')) if (al.trim()) keys.push(al.trim());
      for (const k of keys) {
        const lk = loose(k);
        if (!keyMap.has(lk)) keyMap.set(lk, e);
      }
    }
    if (!adv.title) { adv.title = 'Importiertes Abenteuer'; K(0, 'Kein „# Abenteuer: Titel“ gefunden – Titel „Importiertes Abenteuer“ gesetzt.'); }

    const find = (raw, types) => {
      if (idMap.has(raw) && (!types || types.includes(idMap.get(raw).type))) return idMap.get(raw);
      const cands = [raw, raw.replace(/^(?:der|die|das|den|dem)\s+/i, '')];
      for (const c of cands) {
        const e = keyMap.get(loose(c));
        if (e && (!types || types.includes(e.type))) return e;
      }
      return null;
    };

    // Zugehörigkeit (explizit oder aus der Reihenfolge) und Verweise
    let lastKap = null, lastOrt = null;
    const orderBy = new Map();
    for (const it of items) {
      const e = it.entry;
      if (!e) continue;
      if (e.type === 'kapitel') { lastKap = e; lastOrt = null; }
      if (e.type === 'ort' || e.type === 'szene') {
        let parent = null, none = false;
        if (it.parentRaw) {
          if (/^(-|–|keins?|keine|nichts|ohne)$/i.test(it.parentRaw.raw)) none = true;
          else {
            parent = find(it.parentRaw.raw, it.parentRaw.types);
            if (parent === e) parent = null;
            if (!parent) K(it.parentRaw.line, `„${it.parentRaw.raw}“ (Zugehörigkeit von „${e.title}“) nicht gefunden – nach Reihenfolge zugeordnet.`);
          }
        }
        if (!parent && !none) parent = e.type === 'ort' ? lastKap : (lastOrt || lastKap);
        e.parent = parent ? parent.id : null;
        if (e.type === 'ort') lastOrt = e;
      }
      const pk = e.parent || '';
      const o = (orderBy.get(pk + '|' + e.type) || 0) + 10;
      orderBy.set(pk + '|' + e.type, o);
      e.order = o;

      for (const r of it.refs) {
        const fd = fieldDef(e.type, r.key);
        const hit = find(r.raw, fd.refTypes);
        if (hit && r.multi) { e.f[r.key] = e.f[r.key] || []; if (!e.f[r.key].includes(hit.id)) e.f[r.key].push(hit.id); }
        else if (hit) e.f[r.key] = hit.id;
        else {
          const other = find(r.raw);
          K(r.line, other
            ? `${formatName(e.type, r.key)} von „${e.title}“: „${r.raw}“ ist ein(e) ${DEF[other.type].name}, erwartet wird ${fd.refTypes.map(t => DEF[t].name).join(' oder ')}. In die Notizen übernommen.`
            : `${formatName(e.type, r.key)} von „${e.title}“: „${r.raw}“ gibt es nicht als Eintrag. In die Notizen übernommen.`);
          it.extra.push(`${formatName(e.type, r.key)}: [[${r.raw}]]`);
        }
      }
      // Alter Spielstand in der Datei → getrennter Spielstand
      const ps = {};
      for (const [key, { raw, line }] of Object.entries(it.play)) {
        if (key === 'stand') {
          const nv = parseInt(String(raw).replace(/[^\d-]/g, ''), 10);
          if (Number.isFinite(nv)) { ps.stand = nv; if (e.f.start === undefined) e.f.start = nv; }
        } else {
          const bv = parseBool(String(raw));
          if (bv) ps[key] = key === 'zustand' ? 'gefunden' : true;
        }
        W(line, `„${e.title}“: Angabe zum Spielstand gehört nicht in die Vorlage – als aktueller Spielstand übernommen.`);
      }
      if (Object.keys(ps).length) adv.state.entries[e.id] = ps;
      if (it.markerRaw) e.f.marker = parseMarkers(it, e, find, K);
      if (it.extra.length) e.f.notizen = [e.f.notizen, ...it.extra].filter(Boolean).join('\n\n');
      if (e.type === 'notiz' && e.f.notizen) { e.f.text = [e.f.text, e.f.notizen].filter(Boolean).join('\n\n'); delete e.f.notizen; }
    }
    // Fehlende [[Verweise]], doppelte Titel, Mehrdeutigkeiten und der Drei-Hinweise-Check
    // kommen aus VALIDATE.validate, das die App auf das Ergebnis anwendet.

    adv.entries = entries;
    adv.format = 2;
    const stats = {};
    for (const e of entries) stats[e.type] = (stats[e.type] || 0) + 1;
    return { data: adv, stats, warnings };
  }

  // Markierungen: eine Zeile je Markierung, Position in Prozent von links / von oben
  //   - [[St. Severin]] @ 42.3 / 61.1 | kirche | bekannt | #a1b2c3
  //   - [[St. Severin]] = Die Kirche @ 42.3 / 61.1     (eigener Name auf der Karte)
  //   - Alte Mühle @ 10 / 20 | haus | immer             (ohne Schauplatz)
  function parseMarkers(it, e, find, K) {
    const out = [];
    const S = SCHEMA();
    let line = it.markerRaw.line;
    for (const raw of it.markerRaw.raw.split('\n')) {
      line++;
      const t = raw.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
      if (!t) continue;
      let m = t.match(/^(.+?)\s*@\s*(-?\d+(?:[.,]\d+)?)\s*%?\s*[\/;]\s*(-?\d+(?:[.,]\d+)?)\s*%?\s*(?:\|(.*))?$/);
      // Ohne „@“: noch nicht platziert („- [[Ort]] | kirche | bekannt“) – nur mit Verweis oder Angaben, nicht bei bloßem Text
      if (!m && !t.includes('@') && (/^\[\[/.test(t) || t.includes('|'))) { const u = t.match(/^([^|]+?)\s*(?:\|(.*))?$/); if (u) m = [t, u[1], null, null, u[2]]; }
      if (!m) { K(line, `Markierung „${t.slice(0, 60)}“ bei „${e.title}“ ohne lesbare Position (erwartet: „Name @ x / y“ in Prozent, oder ohne „@“ für noch nicht platziert) – in die Notizen übernommen.`); it.extra.push('Markierung: ' + t); continue; }
      const mk = m[2] === null ? {} : { x: Number(m[2].replace(',', '.')) / 100, y: Number(m[3].replace(',', '.')) / 100 };
      const nm = m[1].trim().match(/^\[\[(.+?)\]\](?:\s*=\s*(.+))?$/);
      if (nm) {
        const hit = find(nm[1].trim(), ['ort', 'szene']);
        if (hit) mk.ort = hit.id; else K(line, `Markierung „${nm[1]}“ bei „${e.title}“: kein solcher Schauplatz – nur als Name übernommen.`);
        const name = (nm[2] || '').trim() || (hit ? '' : nm[1].trim());
        if (name) mk.name = name;
      } else mk.name = m[1].trim();
      for (const tok of String(m[4] || '').split('|').map(s => s.trim()).filter(Boolean)) {
        const lt = loose(tok);
        if (tok.startsWith('#')) mk.id = tok.slice(1);
        else if (/^bild\s*[=:]/i.test(tok)) mk.bild = tok.replace(/^bild\s*[=:]\s*/i, '').trim();
        else if (S.MARKER_ICONS.includes(lt)) mk.icon = lt;
        else if (S.MARKER_SICHT.includes(lt)) mk.sicht = lt;
        else K(line, `Markierung bei „${e.title}“: „${tok}“ ist weder Symbol (${S.MARKER_ICONS.join(', ')}) noch Sichtbarkeit (${S.MARKER_SICHT.join(', ')}) – ignoriert.`);
      }
      out.push(mk);
    }
    return out;
  }
  const pct = v => String(Math.round(v * 1000) / 10);

  // ---------------- Schreiben ----------------
  function toMarkdown(a) {
    const byId = new Map(a.entries.map(e => [e.id, e]));
    const out = [];
    const safe = v => String(v).replace(/^(#{1,2})(?=\s)/gm, '###');
    const block = (type, title, f, extraKv) => {
      out.push('', `# ${DEF[type].name}: ${title}`);
      const kvs = [...(extraKv || [])];
      const secs = [];
      for (const [name, key] of DEF[type].fields) {
        const fd = fieldDef(type, key);
        const v = f[key];
        if (!fd || v === undefined || v === null || v === '' || v === false) continue;
        if (fd.kind === 'ref') { const r = byId.get(v); if (r) kvs.push(`${name}: ${r.title}`); continue; }
        if (fd.kind === 'bool') { kvs.push(`${name}: ja`); continue; }
        if (fd.kind === 'num' || fd.kind === 'select' || fd.kind === 'size') { kvs.push(`${name}: ${v}`); continue; }
        if ((fd.kind === 'text' || fd.kind === 'phase') && !String(v).includes('\n')) { kvs.push(`${name}: ${v}`); continue; }
        if (fd.kind === 'refs') {
          const names = (Array.isArray(v) ? v : []).map(id => byId.get(id)).filter(Boolean);
          if (names.length) secs.push(`## ${name}\n` + names.map(r => `- [[${r.title}]]`).join('\n'));
          continue;
        }
        if (fd.kind === 'image') { kvs.push(`${name}: ${v}`); continue; }
        if (fd.kind === 'markers') {
          if (!Array.isArray(v) || !v.length) continue;
          secs.push(`## ${name}\n` + v.map(m => {
            const o = m.ort && byId.get(m.ort);
            const label = o ? `[[${o.title}]]${m.name ? ' = ' + m.name : ''}` : (m.name || 'Ohne Namen');
            const pos = Number.isFinite(m.x) && Number.isFinite(m.y) ? ` @ ${pct(m.x)} / ${pct(m.y)}` : '';
            return `- ${label}${pos} | ${m.icon || 'haus'} | ${m.sicht || (o ? 'bekannt' : 'manuell')}${m.bild ? ' | bild=' + m.bild : ''} | #${m.id}`;
          }).join('\n'));
          continue;
        }
        if (fd.kind === 'symbols') {
          if (Array.isArray(v) && v.length) secs.push(`## ${name}\n` + v.map(s => `- ${s.name} = ${s.datei} | #${s.id}`).join('\n'));
          continue;
        }
        if (fd.kind === 'lines') { secs.push(`## ${name}\n${String(v).split('\n').filter(Boolean).map(l => '- ' + l).join('\n')}`); continue; }
        secs.push(`## ${name}\n${safe(String(v).trim())}`);
      }
      // Felder, die das Format nicht kennt (z. B. aus älteren Fassungen): nicht weglassen,
      // sondern als eigenen Abschnitt ausgeben – beim Einlesen landen sie gemeldet in den Notizen.
      const known = new Set(DEF[type].fields.map(x => x[1]));
      for (const [k, v] of Object.entries(f || {})) {
        if (known.has(k) || v === undefined || v === null || v === '' || v === false) continue;
        secs.push(`## ${k}\n${safe(typeof v === 'object' ? JSON.stringify(v) : String(v).trim())}`);
      }
      const parts = [];
      if (kvs.length) parts.push(kvs.join('\n'));
      parts.push(...secs);
      out.push(parts.join('\n\n'));
      out.push('');
    };

    block('abenteuer', a.title, a.overview || {}, [`Exportiert: ${new Date().toISOString()}`]);

    const sortSib = l => l.sort((x, y) => (x.order || 0) - (y.order || 0) || String(x.f.kennung || '').localeCompare(String(y.f.kennung || ''), 'de', { numeric: true }) || x.title.localeCompare(y.title, 'de'));
    const kids = id => sortSib(a.entries.filter(e => (e.parent || null) === id && (e.type === 'ort' || e.type === 'szene')));
    const done = new Set();
    const emitTree = e => {
      if (done.has(e.id)) return;
      done.add(e.id);
      const p = e.parent ? byId.get(e.parent) : null;
      const extra = [`ID: ${e.id}`];
      if (p && (e.type === 'ort' || e.type === 'szene')) extra.push(`${p.type === 'kapitel' ? 'Kapitel' : p.type === 'ort' ? 'Schauplatz' : 'Gehört zu'}: ${p.title}`);
      block(e.type, e.title, e.f, extra);
      for (const c of kids(e.id)) emitTree(c);
    };
    for (const k of sortSib(a.entries.filter(e => e.type === 'kapitel'))) emitTree(k);
    for (const e of sortSib(a.entries.filter(e => (e.type === 'ort' || e.type === 'szene') && !done.has(e.id) && !(e.parent && byId.get(e.parent))))) emitTree(e);
    for (const e of a.entries.filter(e => (e.type === 'ort' || e.type === 'szene') && !done.has(e.id))) emitTree(e);

    for (const type of SCHEMA().order) {
      if (type === 'kapitel' || type === 'ort' || type === 'szene') continue;
      for (const e of a.entries.filter(x => x.type === type).sort((x, y) => x.title.localeCompare(y.title, 'de'))) block(type, e.title, e.f, [`ID: ${e.id}`]);
    }
    return out.join('\n').replace(/\n{3,}/g, '\n\n').trim() + '\n';
  }

  const api = { parse, toMarkdown, DEF };
  root.SLFORMAT = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
