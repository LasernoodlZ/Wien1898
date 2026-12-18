'use strict';
// Beziehungen im Abenteuer, ohne Darstellung: Namensauflösung mit Aliassen, Ortsübersicht
// (Unterräume, anwesende Personen, deren Hinweise, Gegenstände), Tageszeiten und Spielstand.
// Wird von der Oberfläche, vom Server (Prüfungen) und von den Tests benutzt.
(function (root) {
  const SCHEMA = root.SCHEMA || require('./schema.js');
  const MD = root.MD || require('./md.js');

  const norm = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  const PLACE = new Set(['ort', 'szene']);

  function aliasesOf(e) {
    return String((e && e.f && e.f.aliase) || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
  }
  function label(e) {
    if (!e) return '';
    return (e.type === 'szene' && e.f && e.f.kennung ? e.f.kennung + ' · ' : '') + e.title;
  }
  function sortSiblings(list) {
    return list.sort((x, y) => (x.order || 0) - (y.order || 0)
      || String((x.f && x.f.kennung) || '').localeCompare(String((y.f && y.f.kennung) || ''), 'de', { numeric: true })
      || String(x.title).localeCompare(String(y.title), 'de', { numeric: true }));
  }

  // ---------- Index und Namensauflösung ----------
  function createIndex(adv) {
    const idx = { adv, byId: new Map(), children: new Map(), keys: new Map(), ambiguous: [] };
    const entries = (adv && adv.entries) || [];
    const addKey = (k, e, prio) => {
      const n = norm(k);
      if (!n) return;
      if (!idx.keys.has(n)) idx.keys.set(n, []);
      const list = idx.keys.get(n);
      const have = list.find(x => x.e === e);
      if (have) { have.prio = Math.min(have.prio, prio); return; }
      list.push({ e, prio, via: k });
    };
    for (const e of entries) {
      e.f = e.f || {};
      idx.byId.set(e.id, e);
      addKey(e.title, e, 0);
      if (e.type === 'szene' && e.f.kennung) {
        addKey(e.f.kennung, e, 0);
        addKey(e.f.kennung + ' ' + e.title, e, 0);
        addKey(label(e), e, 0);
      }
      for (const a of aliasesOf(e)) addKey(a, e, 1);
    }
    for (const e of entries) {
      const p = e.parent && idx.byId.has(e.parent) ? e.parent : '';
      if (!idx.children.has(p)) idx.children.set(p, []);
      idx.children.get(p).push(e);
    }
    for (const l of idx.children.values()) sortSiblings(l);
    for (const [k, list] of idx.keys) {
      list.sort((a, b) => a.prio - b.prio);
      if (list.length > 1) idx.ambiguous.push({ key: k, name: list[0].via, entries: list.map(x => x.e) });
    }
    return idx;
  }

  // Liefert { entry, candidates }. Bei Mehrdeutigkeit gewinnt ein echter Titel vor einem Alias.
  function resolve(idx, name) {
    const list = idx.keys.get(norm(String(name || '').replace(/^\[\[|\]\]$/g, '')));
    if (!list || !list.length) return { entry: null, candidates: [] };
    return { entry: list[0].e, candidates: list.map(x => x.e) };
  }

  function childrenOf(idx, id) { return idx.children.get(id || '') || []; }
  function ancestors(idx, id) {
    const out = [];
    let e = idx.byId.get(id);
    let guard = 0;
    while (e && e.parent && guard++ < 50) {
      const p = idx.byId.get(e.parent);
      if (!p || out.includes(p)) break;
      out.push(p);
      e = p;
    }
    return out;
  }
  function descendants(idx, id) {
    const out = [];
    const walk = (pid, depth) => {
      for (const c of childrenOf(idx, pid)) {
        if (!PLACE.has(c.type) || out.some(x => x.e === c)) continue;
        out.push({ e: c, depth });
        walk(c.id, depth + 1);
      }
    };
    walk(id, 1);
    return out;
  }
  // Oberster Schauplatz eines Ortes, einer Person oder eines Gegenstands
  function rootPlace(idx, id, guard) {
    guard = (guard || 0) + 1;
    if (guard > 20) return null;
    const e = idx.byId.get(id);
    if (!e) return null;
    if (PLACE.has(e.type)) {
      const chain = [e, ...ancestors(idx, e.id)].filter(x => x.type === 'ort');
      return chain.length ? chain[chain.length - 1] : e;
    }
    if (e.type === 'nsc') return e.f.ort ? rootPlace(idx, e.f.ort, guard) : null;
    if (e.type === 'gegenstand') return e.f.fundort ? rootPlace(idx, e.f.fundort, guard) : null;
    return null;
  }

  // ---------- Spielstand (getrennt vom Inhalt) ----------
  function st(adv, id) { return (adv && adv.state && adv.state.entries && adv.state.entries[id]) || {}; }
  function hintState(adv, id) { return st(adv, id).zustand || 'vorbereitet'; }
  function understood(adv, id) { return !!st(adv, id).verstanden; }
  function clockStand(adv, e) {
    const s = st(adv, e.id).stand;
    return Number.isFinite(s) ? s : (Number.isFinite(+e.f.start) ? +e.f.start : 0);
  }
  function currentTime(adv) { return (adv && adv.state && adv.state.zeit) || ''; }

  // ---------- Tageszeiten ----------
  function times(adv) {
    const raw = adv && adv.overview && adv.overview.zeitabschnitte;
    const list = String(raw || '').split(/[,;\n]/).map(s => s.trim()).filter(Boolean);
    return list.length ? list : SCHEMA.DEFAULT_TIMES.slice();
  }
  // Zeilen „abends: …“ → [{ time, text }]; Zeilen ohne bekannte Tageszeit bekommen time = ''
  function timedLines(adv, text) {
    const known = new Map(times(adv).map(t => [norm(t), t]));
    return String(text || '').split('\n').map(line => {
      const m = line.match(/^\s*(?:[-*•]\s*)?([^:]{1,30}):\s*(.*)$/);
      const t = m && known.get(norm(m[1]));
      return t ? { time: t, text: m[2], line } : { time: '', text: line, line };
    }).filter(x => x.line.trim());
  }
  // Zeitplan einer Person → [{ time, loc, raw }]
  function schedule(idx, nsc) {
    return timedLines(idx.adv, nsc.f.zeitplan).filter(x => x.time).map(x => {
      const raw = x.text.trim();
      let loc = resolve(idx, raw.replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1')).entry;
      if (!loc) { const l = MD.links(raw)[0]; if (l) loc = resolve(idx, l).entry; }
      return { time: x.time, loc: loc && PLACE.has(loc.type) ? loc : null, raw };
    });
  }
  // Wo ist die Person zur Tageszeit time? Ohne Zeitplan-Eintrag gilt „Anzutreffen“.
  function locationAt(idx, nsc, time) {
    if (time) {
      const hit = schedule(idx, nsc).find(s => norm(s.time) === norm(time));
      if (hit) return { loc: hit.loc, bySchedule: true, raw: hit.raw };
    }
    return { loc: idx.byId.get(nsc.f.ort) || null, bySchedule: false };
  }

  // ---------- Ortsübersicht ----------
  // Fasst einen Schauplatz oder eine Szene zusammen: Räume, Personen (jetzt und zu anderen Zeiten),
  // Hinweise (direkt, aus Unterräumen, bei Personen, an Gegenständen), Gegenstände, Erkenntnisse, Ausgänge.
  function placeOverview(idx, placeId, opts) {
    const adv = idx.adv;
    const time = (opts && opts.time !== undefined) ? opts.time : currentTime(adv);
    const place = idx.byId.get(placeId);
    if (!place) return null;
    const rooms = descendants(idx, placeId);
    const scope = new Map([[place.id, place], ...rooms.map(r => [r.e.id, r.e])]);
    const entries = adv.entries;

    const people = [], elsewhere = [], otherTimes = [];
    for (const n of entries.filter(e => e.type === 'nsc')) {
      const now = locationAt(idx, n, time);
      const here = now.loc && scope.has(now.loc.id);
      if (here) people.push({ e: n, at: now.loc, bySchedule: now.bySchedule });
      else if (!time && n.f.ort && scope.has(n.f.ort)) people.push({ e: n, at: idx.byId.get(n.f.ort), bySchedule: false });
      else if (time && n.f.ort && scope.has(n.f.ort)) elsewhere.push({ e: n, at: now.loc, raw: now.raw });
      for (const s of schedule(idx, n)) {
        if (s.loc && scope.has(s.loc.id) && norm(s.time) !== norm(time) && !(here && s.loc.id === now.loc.id && !time)) {
          otherTimes.push({ e: n, time: s.time, at: s.loc });
        }
      }
    }

    // Gegenstände in diesen Räumen oder bei den anwesenden Personen
    const holders = new Map([...scope.values()].map(x => [x.id, x]));
    for (const p of people) holders.set(p.e.id, p.e);
    const items = entries.filter(e => e.type === 'gegenstand' && holders.has(e.f.fundort))
      .map(e => ({ e, holder: holders.get(e.f.fundort) }));
    for (const it of items) holders.set(it.e.id, it.e);

    // Quelle → Pfad (ohne den Schauplatz selbst)
    const pathOf = srcId => {
      const src = idx.byId.get(srcId);
      if (!src || src.id === place.id) return [];
      if (PLACE.has(src.type)) {
        const chain = [src, ...ancestors(idx, src.id)];
        const cut = chain.findIndex(x => x.id === place.id);
        return chain.slice(0, cut < 0 ? 1 : cut).reverse();
      }
      if (src.type === 'nsc') {
        const p = people.find(x => x.e.id === src.id);
        return [...(p && p.at && p.at.id !== place.id ? pathOf(p.at.id) : []), src];
      }
      if (src.type === 'gegenstand') {
        const it = items.find(x => x.e.id === src.id);
        return [...(it && it.holder ? pathOf(it.holder.id) : []), src];
      }
      return [src];
    };

    // Reihenfolge der Quellen: Ort, Räume (Baumreihenfolge), Personen, Gegenstände
    const order = [place.id, ...rooms.map(r => r.e.id), ...people.map(p => p.e.id), ...items.map(i => i.e.id)];
    const seen = new Set();
    const hints = [];
    for (const srcId of order) {
      for (const h of entries.filter(e => e.type === 'hinweis' && e.f.fundort === srcId)) {
        if (seen.has(h.id)) continue;
        seen.add(h.id);
        hints.push({ e: h, source: idx.byId.get(srcId), path: pathOf(srcId), state: hintState(adv, h.id) });
      }
    }

    const insightMap = new Map();
    for (const h of hints) {
      const er = idx.byId.get(h.e.f.erkenntnis);
      if (!er) continue;
      if (!insightMap.has(er.id)) insightMap.set(er.id, { e: er, here: [], understood: understood(adv, er.id) });
      insightMap.get(er.id).here.push(h);
    }

    // Weiterführende Orte: Verweise in den Texten des Bereichs und der Erkenntnisse
    const exits = new Map();
    const scanTexts = (e, fields) => {
      for (const k of fields) {
        for (const t of MD.links(e.f[k])) {
          const hit = resolve(idx, t).entry;
          if (hit && PLACE.has(hit.type) && !scope.has(hit.id) && !exits.has(hit.id)) exits.set(hit.id, { e: hit, via: e });
        }
      }
    };
    for (const s of scope.values()) scanTexts(s, ['ausgaenge', 'beschreibung', 'tageszeiten', 'proben']);
    for (const i of insightMap.values()) scanTexts(i.e, ['aussage', 'wozu', 'notfall']);
    for (const h of hints) scanTexts(h.e, ['inhalt']);

    return {
      place, time, rooms, people, elsewhere, otherTimes,
      items, hints, insights: [...insightMap.values()], exits: [...exits.values()], pathOf
    };
  }

  // ---------- Erkenntnisse: Hinweise und Quellen ----------
  function insightSources(idx, erkId) {
    const adv = idx.adv;
    const all = adv.entries.filter(h => h.type === 'hinweis' && h.f.erkenntnis === erkId);
    const real = all.filter(h => h.f.art !== 'falsche Fährte');
    const sources = new Map(), places = new Map();
    let noSource = 0;
    for (const h of real) {
      const src = idx.byId.get(h.f.fundort);
      if (!src) { noSource++; continue; }
      if (!sources.has(src.id)) sources.set(src.id, { e: src, n: 0 });
      sources.get(src.id).n++;
      const rp = rootPlace(idx, src.id);
      const key = rp ? rp.id : '';
      if (!places.has(key)) places.set(key, { e: rp, n: 0 });
      places.get(key).n++;
    }
    const states = { vorbereitet: 0, gefunden: 0, erzählt: 0 };
    for (const h of real) states[hintState(adv, h.id)]++;
    return { all, real, sources: [...sources.values()], places: [...places.values()], noSource, states };
  }

  // Vorbereitungsprüfung für eine Erkenntnis: { ok, text }
  function insightCheck(idx, erkId) {
    const s = insightSources(idx, erkId);
    const problems = [];
    if (s.real.length < 3) problems.push(`nur ${s.real.length} ${s.real.length === 1 ? 'Hinweis' : 'Hinweise'}`);
    else if (s.sources.length < 3) problems.push(`alle ${s.real.length} Hinweise an nur ${s.sources.length} ${s.sources.length === 1 ? 'Fundort' : 'Fundorten'}`);
    if (s.noSource) problems.push(`${s.noSource} ohne Fundort`);
    return { ok: !problems.length, problems, info: s };
  }

  // ---------- Vorbereitungscheck ----------
  // Ordnet die Prüfungen nach Gewicht, damit Empfehlungen nicht wie Fehler aussehen:
  //   problems  etwas fehlt oder ist kaputt (Hinweis ohne Fundort oder Erkenntnis, Erkenntnis ohne jeden Hinweis)
  //   open      unfertige Spielerinhalte: offene [Platzhalter] in Spielertexten, Spielerinhalte ohne Spielernamen
  //   tips      optional: Erkenntnisse mit weniger als drei Hinweisen oder Fundorten (Faustregel, kein Fehler)
  // placeholders(text) liefert die offenen Angaben eines Textes (FUNDSTUECKE.placeholders).
  function prepCheck(idx, placeholders) {
    const adv = idx.adv, entries = (adv && adv.entries) || [];
    const out = { problems: [], open: [], tips: [] };
    const ph = t => (placeholders && typeof t === 'string' ? placeholders(t) : []);
    for (const e of entries) {
      if (e.type === 'hinweis') {
        if (!idx.byId.get(e.f.fundort)) out.problems.push({ kind: 'hw-ohne-fundort', e });
        // Erzählerischer Auftakt (Zum Einstieg zeigen) braucht keine Erkenntnis
        if (e.f.art !== 'falsche Fährte' && e.f.einstieg !== true && !idx.byId.get(e.f.erkenntnis)) out.problems.push({ kind: 'hw-ohne-erkenntnis', e });
        const list = ph(e.f.spielertext);
        if (list.length) out.open.push({ kind: 'platzhalter', e, list });
      }
      if (e.type === 'erkenntnis') {
        const s = insightSources(idx, e.id);
        if (!s.real.length) { out.problems.push({ kind: 'erk-ohne-hinweis', e }); continue; }
        if (s.real.length < 3) out.tips.push({ kind: 'erk-wenige', e, n: s.real.length, sources: s.sources.length, info: s });
        else if (s.sources.length < 3) out.tips.push({ kind: 'erk-fundorte', e, n: s.real.length, sources: s.sources.length, info: s });
      }
      if (e.type === 'gegenstand') {
        const list = ph(e.f.spielertext);
        if (list.length) out.open.push({ kind: 'platzhalter', e, list });
        const hasPub = !!pubText(e.f.spielertext) || !!e.f.spielerbild || itemSections(adv, e.id).some(h => pubText(h.f.spielertext));
        if (hasPub && !pubText(e.f.spielername)) out.open.push({ kind: 'spielername-fehlt', e });
      }
    }
    return out;
  }

  // ---------- Karten ----------
  // Ist die Markierung für die Spieler sichtbar? Hängt vom Spielstand ab, nicht vom Inhalt.
  function markerShown(adv, karte, m) {
    if (m.sicht === 'immer') return true;
    if (m.sicht !== 'manuell' && m.ort) return !!st(adv, m.ort).bekannt;
    return !!(st(adv, karte.id).sichtbar || {})[m.id];
  }
  // Steht die Markierung schon auf der Karte? (Ohne Position: „noch zu platzieren“)
  function markerPlaced(m) { return Number.isFinite(m.x) && Number.isFinite(m.y); }
  function markerName(adv, m) {
    if (m.name) return m.name;
    const o = m.ort && adv.entries.find(e => e.id === m.ort);
    return o ? o.title : 'Ohne Namen';
  }
  // Karte, die den Spielern gezeigt wird: die gewählte, sonst die erste
  function shownMap(adv) {
    const maps = adv.entries.filter(e => e.type === 'karte');
    const id = adv.state && adv.state.karte;
    return maps.find(e => e.id === id) || sortSiblings(maps)[0] || null;
  }
  // Was das Spielerfenster bekommt – ausschließlich diese Felder (Positivliste)
  function playerMap(adv, karteId) {
    const k = karteId ? adv.entries.find(e => e.id === karteId && e.type === 'karte') : shownMap(adv);
    if (!k) return { karte: null };
    const list = Array.isArray(k.f.marker) ? k.f.marker : [];
    return {
      karte: {
        id: k.id,
        titel: k.title,
        bild: typeof k.f.bild === 'string' ? k.f.bild : null,
        symbolgroesse: Number.isFinite(k.f.symbolgroesse) ? k.f.symbolgroesse : SCHEMA.SYMBOL_SIZE,
        // Positivliste: Name und Symbol erscheinen nur gemeinsam, nur bei sichtbaren und platzierten Markierungen
        marker: list.filter(m => markerPlaced(m) && markerShown(adv, k, m)).map(m => ({ id: m.id, name: markerName(adv, m), icon: m.icon, ...(m.bild ? { bild: m.bild } : {}), x: m.x, y: m.y }))
      }
    };
  }

  // ---------- Fundstücke (Spielerinventar) ----------
  // Freigabe im Spielstand: gegenstand → inventar: true, hinweis → handout: true.
  // Ein Abschnitt gehört zu einem Gegenstand über hinweis.f.fundort; gezeigt wird nur, was beides hat:
  // Freigabe und einen ausdrücklich öffentlichen Text.
  const pubText = v => typeof v === 'string' ? v.trim() : '';
  const MEDIA_FILE = /^[a-z0-9-]{1,48}\.(png|jpe?g|webp|gif)$/i; // wie VALIDATE.MEDIA_RE
  function itemSections(adv, itemId) {
    return sortSiblings(adv.entries.filter(h => h.type === 'hinweis' && h.f.fundort === itemId));
  }
  function itemPublic(adv, g) { return g && g.type === 'gegenstand' && !!pubText(g.f.spielername); }
  function itemShown(adv, g) { return itemPublic(adv, g) && st(adv, g.id).inventar === true; }
  function sectionShown(adv, h) {
    const g = adv.entries.find(e => e.id === h.f.fundort);
    return h.type === 'hinweis' && itemShown(adv, g) && st(adv, h.id).handout === true && !!pubText(h.f.spielertext);
  }
  // Kurzer, nicht sprechender Schlüssel statt der internen ID (IDs können aus Titeln entstehen)
  function publicKey(id) {
    let x = 2166136261;
    for (let i = 0; i < id.length; i++) { x ^= id.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    return 'f' + x.toString(36);
  }
  // Was das Spielerfenster bekommt – ausschließlich diese Felder (Positivliste)
  function playerItems(adv) {
    const items = sortSiblings(adv.entries.filter(g => g.type === 'gegenstand' && itemShown(adv, g)));
    return {
      fundstuecke: items.map(g => ({
        id: publicKey(g.id),
        name: pubText(g.f.spielername),
        ...(typeof g.f.spielerbild === 'string' && MEDIA_FILE.test(g.f.spielerbild) ? { bild: g.f.spielerbild } : {}),
        text: pubText(g.f.spielertext),
        abschnitte: itemSections(adv, g.id).filter(h => sectionShown(adv, h))
          .map(h => ({ id: publicKey(h.id), titel: pubText(h.f.abschnitt), text: pubText(h.f.spielertext) }))
      }))
    };
  }

  // ---------- Präsentation im Spielerfenster ----------
  // state.anzeige = { modus, fundstueck?, n }. n zählt jede ausdrückliche Präsentationsaktion der Spielleitung;
  // das Spielerfenster wechselt nur, wenn sich n ändert. Sonst bleibt die Ansicht, die die Spieler gewählt haben.
  function showState(adv) {
    const s = adv && adv.state && adv.state.anzeige;
    return s && typeof s === 'object' && SCHEMA.SHOW_MODES.includes(s.modus) ? s : null;
  }
  // Öffentlicher Titel: nur diese drei Angaben aus dem Überblick (nie Aufhänger, Wahrheit, Einstiegstext …)
  function playerTitle(adv) {
    const o = (adv && adv.overview) || {};
    return { titel: pubText(o.spielertitel) || pubText(adv && adv.title), untertitel: pubText(o.spieleruntertitel), datum: pubText(o.spielerdatum) };
  }
  // Was das Spielerfenster über die Präsentation erfährt – ausschließlich diese Felder (Positivliste).
  // Ein Fundstück wird nur genannt, wenn es sichtbar ist; sonst zeigt das Fenster das Inventar.
  function playerShow(adv) {
    const s = showState(adv);
    if (!s) return { modus: null, n: 0 };
    const out = { modus: s.modus, n: Number.isInteger(s.n) ? s.n : 0 };
    if (s.modus === 'titel') out.titel = playerTitle(adv);
    if (s.modus === 'fundstueck') {
      const g = adv.entries.find(e => e.id === s.fundstueck);
      if (itemShown(adv, g)) out.fundstueck = publicKey(g.id); else out.modus = 'fundstuecke';
    }
    return out;
  }
  // Hinweise, die in der Einstiegsansicht als eigene Aktion angeboten werden (mit Gegenstand und Spielertext)
  function introHints(adv) {
    return sortSiblings(((adv && adv.entries) || []).filter(h => h.type === 'hinweis' && h.f.einstieg === true && pubText(h.f.spielertext)
      && adv.entries.some(g => g.id === h.f.fundort && g.type === 'gegenstand')));
  }

  // ---------- Ereignisse ----------
  // Position einer Tageszeit in der Reihenfolge des Abenteuers (-1 = unbekannt / „egal“)
  function phaseIndex(adv, name) {
    const n = norm(name);
    if (!n) return -1;
    return times(adv).findIndex(t => norm(t) === n);
  }
  // Hat die eingestellte Tageszeit die Phase des Ereignisses erreicht (auch übersprungen)?
  function eventReached(adv, e, zeit) {
    const p = phaseIndex(adv, e && e.f && e.f.phase);
    const c = phaseIndex(adv, zeit === undefined ? currentTime(adv) : zeit);
    return p >= 0 && c >= 0 && c >= p;
  }
  // offen | faellig | zurueckgestellt | mitgeteilt | entfaellt
  // Der gespeicherte Zustand hat Vorrang: Zurückstellen der Tageszeit macht nichts rückgängig.
  function eventStatus(adv, e) {
    const s = st(adv, e.id).ereignis;
    if (SCHEMA.EVENT_STATES.includes(s)) return s;
    return eventReached(adv, e) ? 'faellig' : 'offen';
  }
  function eventsOf(adv) {
    const list = ((adv && adv.entries) || []).filter(e => e.type === 'ereignis');
    return list.sort((x, y) => {
      const px = phaseIndex(adv, x.f.phase), py = phaseIndex(adv, y.f.phase);
      return (px < 0 ? 99 : px) - (py < 0 ? 99 : py) || (x.order || 0) - (y.order || 0) || String(x.title).localeCompare(String(y.title), 'de');
    });
  }
  // Ereignisse, die beim Wechsel auf zeit fällig werden und noch keinen Zustand haben.
  // Der Server speichert sie dann dauerhaft als „faellig“.
  function eventsDueAt(adv, zeit) {
    return eventsOf(adv).filter(e => !st(adv, e.id).ereignis && eventReached(adv, e, zeit));
  }
  function eventHints(adv, e) {
    const ids = Array.isArray(e && e.f && e.f.hinweise) ? e.f.hinweise : [];
    const all = (adv && adv.entries) || [];
    return ids.map(id => all.find(x => x.id === id)).filter(x => x && x.type === 'hinweis');
  }

  const api = {
    phaseIndex, eventReached, eventStatus, eventsOf, eventsDueAt, eventHints,
    markerShown, markerPlaced, markerName, shownMap, playerMap,
    itemSections, itemPublic, itemShown, sectionShown, playerItems, publicKey,
    showState, playerTitle, playerShow, introHints,
    norm, aliasesOf, label, sortSiblings, createIndex, resolve, childrenOf, ancestors, descendants, rootPlace,
    st, hintState, understood, clockStand, currentTime, times, timedLines, schedule, locationAt,
    placeOverview, insightSources, insightCheck, prepCheck, PLACE
  };
  root.REL = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
