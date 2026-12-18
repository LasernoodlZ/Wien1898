'use strict';
// Prüfung, Reparatur und Migration von Abenteuerdaten; Abgleich für Aktualisierungen.
// Stufen: 'fehler' (Import unmöglich), 'korrektur' (Daten werden verändert – muss bestätigt werden),
// 'hinweis' (nur zur Information).
(function (root) {
  const SCHEMA = root.SCHEMA || require('./schema.js');
  const MD = root.MD || require('./md.js');
  const REL = root.REL || require('./relations.js');

  const ID_RE = /^[a-z0-9-]{1,48}$/i;
  const FORMAT = 2;
  const PLAY_KEYS = { hinweis: ['gefunden'], erkenntnis: ['verstanden'], uhr: ['stand'] };

  // ---------- Migration auf Format 2 ----------
  // Format 1 hatte den Spielstand in den Feldern (gefunden, verstanden, stand).
  // Format 2 trennt ihn nach abenteuer.state.entries[id] und vergibt Versionen.
  function migrate(a) {
    const notes = [];
    if (!a || typeof a !== 'object') return notes;
    a.entries = Array.isArray(a.entries) ? a.entries : [];
    a.sessions = Array.isArray(a.sessions) ? a.sessions : [];
    a.overview = a.overview && typeof a.overview === 'object' ? a.overview : {};
    if (!a.state || typeof a.state !== 'object') a.state = {};
    if (!a.state.entries || typeof a.state.entries !== 'object') a.state.entries = {};
    if ((a.format || 1) >= FORMAT) return notes;
    let moved = 0;
    for (const e of a.entries) {
      if (!e || typeof e !== 'object') continue;
      e.f = e.f && typeof e.f === 'object' ? e.f : {};
      const s = a.state.entries[e.id] || {};
      if (e.type === 'hinweis' && 'gefunden' in e.f) { if (e.f.gefunden) { s.zustand = 'gefunden'; moved++; } delete e.f.gefunden; }
      if (e.type === 'erkenntnis' && 'verstanden' in e.f) { if (e.f.verstanden) { s.verstanden = true; moved++; } delete e.f.verstanden; }
      if (e.type === 'uhr' && 'stand' in e.f) {
        const v = Number(e.f.stand);
        if (Number.isFinite(v)) { if (e.f.start === undefined) e.f.start = v; s.stand = v; moved++; }
        delete e.f.stand;
      }
      if (Object.keys(s).length) a.state.entries[e.id] = s;
      if (!Number.isFinite(e.v)) e.v = 1;
    }
    for (const s of a.sessions) if (s && !Number.isFinite(s.v)) s.v = 1;
    if (!Number.isFinite(a.metaV)) a.metaV = 1;
    a.format = FORMAT;
    notes.push(`Auf Datenformat ${FORMAT} umgestellt${moved ? ` (${moved} Spielstand-Angaben in den getrennten Spielstand verschoben)` : ''}.`);
    return notes;
  }

  // ---------- Karten ----------
  const MEDIA_RE = /^[a-z0-9-]{1,48}\.(png|jpe?g|webp|gif)$/i;
  const num01 = v => { const n = Number(v); return Number.isFinite(n) ? Math.round(Math.max(0, Math.min(1, n)) * 10000) / 10000 : null; };
  // Markierungen bereinigen. resolveOrt(id) → Eintrag oder null; newId für fehlende IDs.
  // Ergebnis: { list, problems: [Text] }
  function cleanMarkers(raw, resolveOrt, newId) {
    const problems = [];
    const list = [];
    if (!Array.isArray(raw)) { if (raw !== undefined && raw !== null && raw !== '') problems.push('Markierungen unlesbar – entfernt'); return { list, problems }; }
    const ids = new Set();
    raw.forEach((m, i) => {
      if (!m || typeof m !== 'object') { problems.push(`Markierung Nr. ${i + 1} unlesbar – entfernt`); return; }
      // Ohne Position (x und y fehlen beide): „noch zu platzieren“ – steht nicht auf der Karte
      const unplaced = (m.x === undefined || m.x === null) && (m.y === undefined || m.y === null);
      const x = num01(m.x), y = num01(m.y);
      if (!unplaced && (x === null || y === null || m.x === null || m.y === null)) { problems.push(`Markierung Nr. ${i + 1} mit unlesbarer Position – entfernt`); return; }
      const out = { id: typeof m.id === 'string' && ID_RE.test(m.id) && !ids.has(m.id) ? m.id : newId(), ...(unplaced ? {} : { x, y }) };
      ids.add(out.id);
      if (m.ort) {
        const o = resolveOrt(m.ort);
        if (o && (o.type === 'ort' || o.type === 'szene')) out.ort = o.id;
        else problems.push(`Markierung Nr. ${i + 1} verweist auf keinen Schauplatz – Verweis entfernt`);
      }
      const name = typeof m.name === 'string' ? m.name.trim().slice(0, 120) : '';
      if (name) out.name = name;
      if (!out.ort && !out.name) out.name = 'Ohne Namen';
      out.icon = SCHEMA.MARKER_ICONS.includes(m.icon) ? m.icon : 'haus';
      // Eigenes Bildsymbol (Datei in data/medien); das eingebaute Symbol bleibt als Ersatz
      if (m.bild !== undefined && m.bild !== null && m.bild !== '') {
        if (typeof m.bild === 'string' && MEDIA_RE.test(m.bild)) out.bild = m.bild;
        else problems.push(`Markierung Nr. ${i + 1}: Bildsymbol „${String(m.bild).slice(0, 40)}“ ist kein gültiger Dateiname – entfernt`);
      }
      const sicht = SCHEMA.MARKER_SICHT.includes(m.sicht) ? m.sicht : (out.ort ? 'bekannt' : 'manuell');
      out.sicht = sicht === 'bekannt' && !out.ort ? 'manuell' : sicht;
      list.push(out);
    });
    return { list, problems };
  }

  // Größe (z. B. der Bildsymbole): Zahl mit einer Nachkommastelle innerhalb der Grenzen des Feldes
  function cleanSize(v, f) {
    const t = typeof v === 'string' ? v.replace(',', '.').replace(/[^\d.-]/g, '') : v;
    const n = Number(t);
    if (t === '' || v === null || typeof v === 'boolean' || typeof v === 'object' || !Number.isFinite(n)) return null;
    return Math.round(Math.max(f.min ?? 0, Math.min(f.max ?? Infinity, n)) * 10) / 10;
  }

  // Eigene Symbole einer Karte: [{ id, name, datei }]
  function cleanSymbols(raw, newId) {
    const problems = [];
    const list = [];
    if (!Array.isArray(raw)) { if (raw !== undefined && raw !== null && raw !== '') problems.push('Symbole unlesbar – entfernt'); return { list, problems }; }
    const ids = new Set();
    raw.forEach((s, i) => {
      if (!s || typeof s !== 'object' || typeof s.datei !== 'string' || !MEDIA_RE.test(s.datei)) { problems.push(`Symbol Nr. ${i + 1} ohne gültige Bilddatei – entfernt`); return; }
      const out = { id: typeof s.id === 'string' && ID_RE.test(s.id) && !ids.has(s.id) ? s.id : newId(), name: (typeof s.name === 'string' && s.name.trim() ? s.name.trim() : 'Symbol ' + (i + 1)).slice(0, 60), datei: s.datei };
      ids.add(out.id);
      list.push(out);
    });
    return { list, problems };
  }

  // ---------- Prüfen und reparieren ----------
  // validate(roh, { newId }) → { data, issues: [{ level, msg }], critical }
  function validate(input, opts) {
    const newId = (opts && opts.newId) || (() => Math.random().toString(16).slice(2, 14));
    const issues = [];
    const add = (level, msg) => issues.push({ level, msg });
    if (!input || typeof input !== 'object' || Array.isArray(input)) {
      add('fehler', 'Die Datei enthält kein Abenteuer (erwartet wird ein Objekt mit „title“ und „entries“).');
      return { data: null, issues, critical: true };
    }
    if (!Array.isArray(input.entries)) {
      add('fehler', 'Die Datei hat keine Liste „entries“ – das ist keine Spielleiter-Sicherung.');
      return { data: null, issues, critical: true };
    }
    const a = JSON.parse(JSON.stringify(input));
    for (const n of migrate(a)) add('hinweis', n);
    if (typeof a.title !== 'string' || !a.title.trim()) { add('korrektur', 'Kein Titel – „Importiertes Abenteuer“ gesetzt.'); a.title = 'Importiertes Abenteuer'; }
    a.title = a.title.trim().slice(0, 200);

    // 1. Einträge: Form, Art, ID
    const ids = new Set();
    const remap = new Map();
    const out = [];
    a.entries.forEach((e, i) => {
      if (!e || typeof e !== 'object' || Array.isArray(e)) { add('korrektur', `Eintrag Nr. ${i + 1} ist kein Objekt und wird nicht übernommen.`); return; }
      const name = typeof e.title === 'string' && e.title.trim() ? e.title.trim() : '';
      const who = name ? `„${name}“` : `Eintrag Nr. ${i + 1}`;
      if (!name) add('korrektur', `${who} hat keinen Titel – „Ohne Titel“ gesetzt.`);
      e.title = (name || 'Ohne Titel').slice(0, 300);
      if (!e.f || typeof e.f !== 'object' || Array.isArray(e.f)) { if (e.f !== undefined) add('korrektur', `${who}: Felder unlesbar, ersetzt durch leere Felder.`); e.f = {}; }
      if (!SCHEMA.types[e.type]) {
        add('korrektur', `${who}: unbekannte Art „${e.type}“ – wird als Notiz übernommen, Inhalte landen im Text.`);
        const dump = Object.entries(e.f).filter(([, v]) => v !== '' && v != null).map(([k, v]) => `**${k}:** ${typeof v === 'object' ? JSON.stringify(v) : v}`).join('\n\n');
        e.f = { text: dump };
        e.type = 'notiz';
        e.parent = null;
      }
      const oldId = e.id;
      if (typeof e.id !== 'string' || !ID_RE.test(e.id) || ids.has(e.id)) {
        const nid = newId();
        add('korrektur', `${who}: ${typeof e.id !== 'string' || !e.id ? 'fehlende' : ids.has(e.id) ? `doppelte` : 'ungültige'} ID${e.id ? ` „${String(e.id).slice(0, 40)}“` : ''} – neue ID vergeben.`);
        if (typeof oldId === 'string' && oldId && !ids.has(oldId) && !remap.has(oldId)) remap.set(oldId, nid);
        e.id = nid;
      }
      ids.add(e.id);
      e.order = Number.isFinite(e.order) ? e.order : (i + 1) * 10;
      e.v = Number.isFinite(e.v) ? e.v : 1;
      out.push(e);
    });
    a.entries = out;
    const byId = new Map(out.map(e => [e.id, e]));
    const mapId = v => (typeof v === 'string' && remap.has(v)) ? remap.get(v) : v;
    const note = (e, txt) => { e.f.notizen = [e.f.notizen, txt].filter(Boolean).join('\n\n'); };

    // 2. Zugehörigkeit, Verweisfelder, Feldwerte
    for (const e of out) {
      const t = SCHEMA.types[e.type];
      if (e.parent !== undefined && e.parent !== null && e.parent !== '') {
        e.parent = mapId(e.parent);
        const p = byId.get(e.parent);
        if (!t.parents.length) { add('korrektur', `„${e.title}“ (${t.label}) kann nirgends untergeordnet sein – Zuordnung entfernt.`); e.parent = null; }
        else if (!p) { add('korrektur', `„${e.title}“ gehört zu einem Eintrag, den es nicht gibt – Zuordnung entfernt.`); e.parent = null; }
        else if (!t.parents.includes(p.type)) { add('korrektur', `„${e.title}“ (${t.label}) kann nicht unter „${p.title}“ (${SCHEMA.types[p.type].label}) liegen – Zuordnung entfernt.`); e.parent = null; }
      } else e.parent = null;
      for (const f of t.fields) {
        let v = e.f[f.key];
        if (v === undefined || v === null || v === '') { delete e.f[f.key]; continue; }
        if (f.kind === 'ref') {
          v = mapId(v);
          const target = byId.get(v);
          if (typeof v !== 'string' || !target) { add('korrektur', `„${e.title}“: ${f.label} verweist auf einen Eintrag, den es nicht gibt – Verweis entfernt.`); note(e, `${f.label}: (ungültiger Verweis ${String(v).slice(0, 60)})`); delete e.f[f.key]; }
          else if (!f.refTypes.includes(target.type)) { add('korrektur', `„${e.title}“: ${f.label} zeigt auf „${target.title}“ (${SCHEMA.types[target.type].label}), erlaubt ist ${f.refTypes.map(x => SCHEMA.types[x].label).join(' oder ')} – Verweis entfernt.`); note(e, `${f.label}: [[${target.title}]]`); delete e.f[f.key]; }
          else e.f[f.key] = v;
        } else if (f.kind === 'refs') {
          const list = Array.isArray(v) ? v : typeof v === 'string' ? v.split(/[,;\s]+/).filter(Boolean) : null;
          if (!list) { add('korrektur', `„${e.title}“: ${f.label} unlesbar – entfernt.`); delete e.f[f.key]; continue; }
          const keep = [];
          for (const raw of list) {
            const id = mapId(raw);
            const target = typeof id === 'string' ? byId.get(id) : null;
            if (!target) { add('korrektur', `„${e.title}“: ${f.label} verweist auf einen Eintrag, den es nicht gibt („${String(raw).slice(0, 60)}“) – Verweis entfernt.`); note(e, `${f.label}: (ungültiger Verweis ${String(raw).slice(0, 60)})`); continue; }
            if (!f.refTypes.includes(target.type)) { add('korrektur', `„${e.title}“: ${f.label} zeigt auf „${target.title}“ (${SCHEMA.types[target.type].label}), erlaubt ist ${f.refTypes.map(x => SCHEMA.types[x].label).join(' oder ')} – Verweis entfernt.`); note(e, `${f.label}: [[${target.title}]]`); continue; }
            if (!keep.includes(target.id)) keep.push(target.id);
          }
          if (keep.length) e.f[f.key] = keep; else delete e.f[f.key];
        } else if (f.kind === 'phase') {
          e.f[f.key] = String(v).trim().slice(0, 40);
          if (!e.f[f.key]) delete e.f[f.key];
        } else if (f.kind === 'select') {
          if (!f.options.includes(v)) { add('korrektur', `„${e.title}“: „${v}“ ist kein gültiger Wert für ${f.label} (erlaubt: ${f.options.join(', ')}) – in die Notizen verschoben.`); note(e, `${f.label}: ${v}`); delete e.f[f.key]; }
        } else if (f.kind === 'num') {
          const n = Number(v);
          if (!Number.isFinite(n)) { add('korrektur', `„${e.title}“: ${f.label} „${v}“ ist keine Zahl – entfernt.`); delete e.f[f.key]; }
          else { const c = Math.max(f.min ?? -Infinity, Math.min(f.max ?? Infinity, Math.round(n))); if (c !== n) add('korrektur', `„${e.title}“: ${f.label} ${n} auf ${c} begrenzt.`); e.f[f.key] = c; }
        } else if (f.kind === 'markers') {
          const r = cleanMarkers(v, id => byId.get(mapId(id)) || null, newId);
          for (const pr of r.problems) add('korrektur', `„${e.title}“: ${pr}.`);
          if (r.list.length) e.f[f.key] = r.list; else delete e.f[f.key];
        } else if (f.kind === 'symbols') {
          const r = cleanSymbols(v, newId);
          for (const pr of r.problems) add('korrektur', `„${e.title}“: ${pr}.`);
          if (r.list.length) e.f[f.key] = r.list; else delete e.f[f.key];
        } else if (f.kind === 'size') {
          const n = cleanSize(v, f);
          if (n === null) { add('korrektur', `„${e.title}“: ${f.label} „${String(v).slice(0, 20)}“ ist keine Zahl – entfernt.`); delete e.f[f.key]; }
          else { if (n !== Number(v)) add('korrektur', `„${e.title}“: ${f.label} auf ${n} begrenzt.`); e.f[f.key] = n; }
        } else if (f.kind === 'image') {
          if (typeof v !== 'string' || !MEDIA_RE.test(v)) { add('korrektur', `„${e.title}“: ${f.label} „${String(v).slice(0, 60)}“ ist kein gültiger Dateiname – entfernt.`); delete e.f[f.key]; }
        } else if (f.kind === 'bool') {
          if (typeof v !== 'boolean') { add('korrektur', `„${e.title}“: ${f.label} „${v}“ als ${v ? 'ja' : 'nein'} gelesen.`); e.f[f.key] = !!v; }
        } else if (typeof v !== 'string') {
          add('korrektur', `„${e.title}“: ${f.label} war kein Text und wurde umgewandelt.`);
          e.f[f.key] = typeof v === 'object' ? JSON.stringify(v) : String(v);
        }
      }
    }

    // 3. Zyklen in der Zugehörigkeit
    for (const e of out) {
      const seen = new Set([e.id]);
      let p = e.parent ? byId.get(e.parent) : null;
      while (p) {
        if (seen.has(p.id)) { add('korrektur', `Zugehörigkeit von „${e.title}“ bildet einen Kreis – Zuordnung entfernt.`); e.parent = null; break; }
        seen.add(p.id);
        p = p.parent ? byId.get(p.parent) : null;
      }
    }

    // 4. Spielstand und Sitzungen
    const stIn = a.state.entries;
    a.state.entries = {};
    for (let [k, v] of Object.entries(stIn || {})) {
      const id = mapId(k);
      if (!byId.has(id) || !v || typeof v !== 'object') continue;
      if ('ereignis' in v && (byId.get(id).type !== 'ereignis' || !SCHEMA.EVENT_STATES.includes(v.ereignis))) {
        add('korrektur', `Spielstand von „${byId.get(id).title}“: Ereigniszustand „${String(v.ereignis).slice(0, 30)}“ ungültig – entfernt.`);
        v = { ...v }; delete v.ereignis;
      }
      // Freigaben fürs Spielerfenster: nur ausdrücklich true und nur bei der passenden Art
      for (const [k, t] of [['inventar', 'gegenstand'], ['handout', 'hinweis']]) {
        if (k in v && (byId.get(id).type !== t || v[k] !== true)) {
          add('korrektur', `Spielstand von „${byId.get(id).title}“: Freigabe „${k}“ ungültig – entfernt.`);
          v = { ...v }; delete v[k];
        }
      }
      if (Object.keys(v).length) a.state.entries[id] = v;
    }
    // Präsentation im Spielerfenster: nur bekannte Modi, ein Fundstück nur als vorhandener Gegenstand
    if ('anzeige' in a.state) {
      const v = a.state.anzeige;
      const ok = v && typeof v === 'object' && SCHEMA.SHOW_MODES.includes(v.modus);
      if (!ok) { if (v !== null && v !== undefined) add('korrektur', 'Spielstand: unbekannte Anzeige im Spielerfenster – entfernt.'); delete a.state.anzeige; }
      else {
        const g = v.modus === 'fundstueck' ? byId.get(mapId(v.fundstueck)) : null;
        if (v.modus === 'fundstueck' && (!g || g.type !== 'gegenstand')) { add('korrektur', 'Spielstand: Anzeige verweist auf keinen Gegenstand – entfernt.'); delete a.state.anzeige; }
        else a.state.anzeige = { modus: v.modus, n: Number.isInteger(v.n) && v.n >= 0 ? v.n : 0, ...(g ? { fundstueck: g.id } : {}) };
      }
    }
    const sids = new Set();
    a.sessions = a.sessions.filter((s, i) => {
      if (!s || typeof s !== 'object') { add('korrektur', `Sitzung Nr. ${i + 1} ist unlesbar und wird nicht übernommen.`); return false; }
      if (typeof s.id !== 'string' || !ID_RE.test(s.id) || sids.has(s.id)) { add('korrektur', `Sitzung ${s.nr || i + 1}: ungültige oder doppelte ID – neue ID vergeben.`); s.id = newId(); }
      sids.add(s.id);
      if (!Array.isArray(s.log)) s.log = [];
      if (s.szene) s.szene = mapId(s.szene);
      return true;
    });

    // 5. Hinweise zur Vorbereitung
    const idx = REL.createIndex(a);
    const titles = new Map();
    for (const e of out) {
      const k = REL.norm(e.title) + '|' + e.type;
      if (titles.has(k)) add('hinweis', `Der Titel „${e.title}“ kommt bei ${SCHEMA.types[e.type].plural} mehrfach vor.`);
      titles.set(k, e);
    }
    for (const amb of idx.ambiguous) {
      add('hinweis', `Der Name „${amb.name}“ passt zu ${amb.entries.length} Einträgen (${amb.entries.map(x => x.title).join(', ')}). Verweise darauf gehen an „${amb.entries[0].title}“.`);
    }
    const missing = new Map();
    const scan = (txt, where) => {
      for (const t of MD.links(txt)) if (!REL.resolve(idx, t).entry) {
        if (!missing.has(REL.norm(t))) missing.set(REL.norm(t), { t, where: new Set() });
        missing.get(REL.norm(t)).where.add(where);
      }
    };
    for (const v of Object.values(a.overview)) if (typeof v === 'string') scan(v, 'Abenteuer');
    for (const e of out) for (const v of Object.values(e.f)) if (typeof v === 'string') scan(v, e.title);
    for (const m of missing.values()) add('hinweis', `[[${m.t}]] zeigt auf keinen Eintrag (in: ${[...m.where].slice(0, 3).join(', ')}).`);
    const phases = REL.times(a);
    for (const ev of out.filter(e => e.type === 'ereignis')) {
      if (!ev.f.phase) add('hinweis', `Ereignis „${ev.title}“ hat keine Tageszeit bei „Fällig ab“ – es wird nie von selbst fällig.`);
      else if (REL.phaseIndex(a, ev.f.phase) < 0) add('hinweis', `Ereignis „${ev.title}“: „${ev.f.phase}“ ist keine der Tageszeiten (${phases.join(', ')}) – es wird nie von selbst fällig.`);
    }
    for (const er of out.filter(e => e.type === 'erkenntnis')) {
      const c = REL.insightCheck(idx, er.id);
      if (!c.ok) add('hinweis', `Erkenntnis „${er.title}“: ${c.problems.join(', ')}. Faustregel: drei Hinweise an verschiedenen Fundorten.`);
    }

    a.format = FORMAT;
    return { data: a, issues, critical: issues.some(i => i.level === 'fehler') };
  }

  // ---------- Abgleich für Aktualisierungen ----------
  // Vergleicht ein bestehendes Abenteuer mit importierten Daten (beide geprüft).
  // Zuordnung über die ID, sonst über Art + Titel (wird als solche gekennzeichnet).
  const same = (x, y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
  function diffUpdate(existing, incoming, newId) {
    newId = newId || (() => Math.random().toString(16).slice(2, 14));
    const exById = new Map(existing.entries.map(e => [e.id, e]));
    const exByTitle = new Map();
    for (const e of existing.entries) {
      const k = e.type + '|' + REL.norm(e.title);
      exByTitle.set(k, exByTitle.has(k) ? null : e); // null = mehrdeutig
    }
    const exportedAt = Date.parse(incoming.exportedAt || '') || null;
    const matched = new Set();
    const added = [], changed = [], unchanged = [];
    const idMap = new Map(); // importierte ID → bestehende ID (bei Titelzuordnung)
    for (const inc of incoming.entries) {
      let cur = exById.get(inc.id), by = 'id';
      if (cur && cur.type !== inc.type) cur = null;
      if (!cur) { const t = exByTitle.get(inc.type + '|' + REL.norm(inc.title)); if (t && !matched.has(t.id)) { cur = t; by = 'titel'; } }
      if (!cur || matched.has(cur.id)) {
        if (exById.has(inc.id)) { const nid = newId(); idMap.set(inc.id, nid); inc.id = nid; }
        added.push({ incoming: inc });
        continue;
      }
      matched.add(cur.id);
      if (by === 'titel') idMap.set(inc.id, cur.id);
      changed.push({ current: cur, incoming: inc, by });
    }
    // Verweise der importierten Daten auf bestehende IDs umschreiben
    const fix = v => idMap.get(v) || v;
    for (const inc of incoming.entries) {
      if (inc.parent) inc.parent = fix(inc.parent);
      const t = SCHEMA.types[inc.type];
      for (const f of t.fields) {
        if (f.kind === 'ref' && inc.f[f.key]) inc.f[f.key] = fix(inc.f[f.key]);
        if (f.kind === 'refs' && Array.isArray(inc.f[f.key])) inc.f[f.key] = inc.f[f.key].map(fix);
        if (f.kind === 'markers' && Array.isArray(inc.f[f.key])) inc.f[f.key] = inc.f[f.key].map(m => m.ort ? { ...m, ort: fix(m.ort) } : m);
      }
    }
    const out = [];
    for (const c of changed) {
      const inc = { ...c.incoming, id: c.current.id };
      const fields = [];
      if (!same(c.current.title, inc.title)) fields.push('title');
      if (!same(c.current.parent || null, inc.parent || null)) fields.push('parent');
      const keys = new Set([...Object.keys(c.current.f), ...Object.keys(inc.f)]);
      for (const k of keys) if (!same(c.current.f[k], inc.f[k])) fields.push(k);
      if (!fields.length) { unchanged.push(c.current); continue; }
      const localNewer = !!(exportedAt && c.current.updated && Date.parse(c.current.updated) > exportedAt);
      out.push({ current: c.current, incoming: inc, by: c.by, fields, conflict: localNewer });
    }
    const missing = existing.entries.filter(e => !matched.has(e.id));
    const overviewChanged = Object.keys({ ...existing.overview, ...incoming.overview }).filter(k => !same(existing.overview[k], incoming.overview[k]));
    return { added, changed: out, unchanged, missing, overviewChanged, titleChanged: existing.title !== incoming.title, exportedAt };
  }

  const api = { validate, migrate, diffUpdate, cleanMarkers, cleanSymbols, cleanSize, FORMAT, ID_RE, MEDIA_RE };
  root.VALIDATE = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
