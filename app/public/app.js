'use strict';
(() => {
  const T = SCHEMA.types;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = MD.esc;
  const clientId = rid();

  const S = {
    list: [],
    adv: null,
    route: {},
    editing: null,   // { kind: 'entry'|'overview'|'session', id }
    dirty: false,
    pick: null,      // Szenenauswahl über die Suche
    rolls: {},       // tabellenId -> { i, text }
    modalCtx: null,
    lastRouteKey: '',
    openCards: new Set() // aufgeklappte NSC-Karten
  };
  let IDX = null;

  // ---------------- Hilfen ----------------
  function rid() {
    const b = new Uint8Array(6); crypto.getRandomValues(b);
    return [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  }
  const norm = s => String(s || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* */ } }
  };
  const fmtTime = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' }); };
  const today = () => new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });

  function toast(msg, kind, ms) {
    const el = document.createElement('div');
    el.className = 'toast ' + (kind || '');
    el.innerHTML = msg;
    $('#toasts').appendChild(el);
    const all = $$('#toasts .toast');
    if (all.length > 3) all.slice(0, all.length - 3).forEach(t => t.remove());
    setTimeout(() => el.classList.add('out'), ms || 3200);
    setTimeout(() => el.remove(), (ms || 3200) + 500);
  }

  // Fehler vom Server mit Status und Antwort (409 Konflikt, 422 ungültig, 500 nicht gespeichert)
  class ApiError extends Error {
    constructor(status, body) { super((body && body.error) || ('Fehler ' + status)); this.status = status; this.body = body || {}; }
  }

  // Speicherstatus: gespeichert / speichert / fehlgeschlagen – immer sichtbar
  const SAVE = { pending: 0, failed: null, last: null };
  function showSave() {
    const el = $('#savestate'); if (!el) return;
    if (SAVE.pending) { el.className = 'ss pending'; el.textContent = 'Speichert …'; }
    else if (SAVE.failed) { el.className = 'ss bad'; el.textContent = 'Nicht gespeichert: ' + SAVE.failed; el.title = SAVE.failed; }
    else if (SAVE.last) { el.className = 'ss ok'; el.textContent = 'Gespeichert ' + fmtTime(SAVE.last); el.title = ''; }
    else { el.className = 'ss'; el.textContent = ''; }
  }

  async function api(method, url, body) {
    const write = method !== 'GET';
    if (write) { SAVE.pending++; showSave(); }
    let r;
    try {
      r = await fetch('/api/' + url, {
        method,
        headers: { 'Content-Type': 'application/json', 'X-Client': clientId },
        body: body === undefined ? undefined : JSON.stringify(body)
      });
    } catch {
      if (write) { SAVE.pending--; SAVE.failed = 'Server nicht erreichbar'; showSave(); }
      throw new ApiError(0, { error: 'Server nicht erreichbar – es wurde nichts gespeichert.' });
    }
    const j = await r.json().catch(() => ({}));
    if (write) {
      SAVE.pending--;
      if (r.ok) { SAVE.failed = null; SAVE.last = new Date().toISOString(); }
      else SAVE.failed = r.status === 409 ? 'Konflikt mit einer anderen Änderung' : (j.error || ('Fehler ' + r.status));
      showSave();
    }
    if (r.status === 401) { location.href = '/login.html'; throw new ApiError(401, j); }
    if (!r.ok) throw new ApiError(r.status, j);
    return j;
  }
  // Für schnelle Aktionen am Spieltisch: bei Fehlern Meldung und Stand vom Server neu laden
  async function safe(p, msg) {
    try { return await p; } catch (err) {
      toast(esc((msg || 'Nicht gespeichert') + ': ' + err.message), 'bad');
      reloadAdv();
      throw err;
    }
  }
  const clone = x => JSON.parse(JSON.stringify(x));
  const same = (x, y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);

  // ---------------- Index ----------------
  function entryLabel(e) {
    if (!e) return '';
    return (e.type === 'szene' && e.f && e.f.kennung ? e.f.kennung + ' · ' : '') + e.title;
  }
  function byId(id) { return IDX && IDX.byId.get(id); }

  function reindex() {
    const a = S.adv;
    if (!a) { IDX = null; return; }
    // Namensauflösung (Titel, Kennung, Aliase) und Baum kommen aus relations.js
    const idx = REL.createIndex(a);
    idx.back = new Map(); idx.missing = []; idx.docs = [];
    IDX = idx;

    const addBack = (target, source) => {
      if (!target || target.id === source) return;
      if (!idx.back.has(target.id)) idx.back.set(target.id, new Set());
      idx.back.get(target.id).add(source);
    };
    const scan = (src, sourceId, label) => {
      for (const t of MD.links(src)) {
        const hit = resolve(t);
        if (hit) addBack(hit, sourceId); else idx.missing.push({ target: t, source: sourceId, label });
      }
    };
    for (const e of a.entries) {
      const t = T[e.type]; if (!t) continue;
      for (const f of t.fields) {
        const v = e.f[f.key];
        if (!v) continue;
        if (f.kind === 'ref') addBack(byId(v), e.id);
        else if (f.kind === 'refs' && Array.isArray(v)) { for (const id of v) addBack(byId(id), e.id); }
        else if (f.kind === 'markers' && Array.isArray(v)) { for (const m of v) if (m.ort) addBack(byId(m.ort), e.id); }
        else if (typeof v === 'string') scan(v, e.id, entryLabel(e));
      }
    }
    for (const f of SCHEMA.overviewFields) scan(a.overview[f.key], 'overview', 'Überblick');
    for (const s of a.sessions) {
      scan(s.rueckblick, 'session:' + s.id, sessionName(s));
      scan(s.plan, 'session:' + s.id, sessionName(s));
      for (const l of s.log || []) scan(l.text, 'session:' + s.id, sessionName(s));
    }

    // Suchdokumente
    for (const e of a.entries) {
      const t = T[e.type]; if (!t) continue;
      const parts = [];
      for (const f of t.fields) {
        const v = e.f[f.key];
        if (v === undefined || v === null || v === '' || f.kind === 'bool' || f.kind === 'num' || f.kind === 'image' || f.kind === 'size') continue;
        if (f.kind === 'ref') { const r = byId(v); if (r) parts.push(r.title); }
        else if (f.kind === 'refs') { if (Array.isArray(v)) parts.push(v.map(id => entryLabel(byId(id))).filter(Boolean).join(', ')); }
        else if (f.kind === 'markers') { if (Array.isArray(v)) parts.push(v.map(m => REL.markerName(a, m)).join(', ')); }
        else parts.push(MD.plain(v));
      }
      const raw = parts.join(' · ');
      const nt = norm([entryLabel(e), ...REL.aliasesOf(e)].join(' '));
      idx.docs.push({ id: e.id, type: e.type, title: entryLabel(e), nt, raw, nx: norm(raw), href: hrefE(e) });
    }
    const ov = SCHEMA.overviewFields.map(f => MD.plain(a.overview[f.key])).filter(Boolean).join(' · ');
    idx.docs.push({ id: 'overview', type: 'overview', title: 'Überblick: ' + a.title, nt: norm('Überblick ' + a.title), raw: ov, nx: norm(ov), href: `#/a/${a.id}` });
    for (const s of a.sessions) {
      const raw = [s.rueckblick, s.plan, ...(s.log || []).map(l => l.text)].map(MD.plain).filter(Boolean).join(' · ');
      idx.docs.push({ id: 'session:' + s.id, type: 'session', title: sessionName(s), nt: norm(sessionName(s)), raw, nx: norm(raw), href: `#/a/${a.id}/s`, sid: s.id });
    }
  }

  function resolve(target) {
    if (!IDX) return null;
    return REL.resolve(IDX, target).entry;
  }
  const sortSiblings = REL.sortSiblings;

  // Spielstand (getrennt vom Inhalt)
  const hintState = id => REL.hintState(S.adv, id);
  const understood = id => REL.understood(S.adv, id);
  const stOf = id => REL.st(S.adv, id);
  const nowTime = () => REL.currentTime(S.adv);
  function childrenOf(id) { return (IDX.children.get(id || '') || []); }
  function ofType(type) { return S.adv.entries.filter(e => e.type === type); }
  function sortedOfType(type) {
    const l = ofType(type);
    return T[type] && T[type].tree ? sortSiblings(l) : l.sort((a, b) => a.title.localeCompare(b.title, 'de', { numeric: true }));
  }
  function where(type, key, id) { return S.adv.entries.filter(e => e.type === type && e.f[key] === id); }

  // ---------------- Links & Darstellung ----------------
  const hrefE = e => `#/a/${S.adv.id}/e/${e.id}`;
  function linkFn(target, label) {
    const r = IDX ? REL.resolve(IDX, target) : { entry: null, candidates: [] };
    const e = r.entry;
    if (e && r.candidates.length > 1) {
      return `<a class="wl t-${e.type} amb" href="${hrefE(e)}" data-pv="${e.id}" title="Mehrdeutig: ${esc(r.candidates.map(entryLabel).join(' / '))} – führt zu „${esc(entryLabel(e))}“">${esc(label || target)}<sup>?</sup></a>`;
    }
    if (e) return `<a class="wl t-${e.type}" href="${hrefE(e)}" data-pv="${e.id}">${esc(label || target)}</a>`;
    return `<a class="wl missing" href="#" data-act="createFrom" data-title="${esc(target)}" title="Noch kein Eintrag – klicken zum Anlegen">${esc(label || target)}</a>`;
  }
  const md = src => MD.render(src, linkFn);
  const mdInline = src => MD.inline(src, linkFn);
  function link(e, text) {
    if (!e) return '<span class="muted">–</span>';
    return `<a class="wl t-${e.type}" href="${hrefE(e)}" data-pv="${e.id}">${esc(text || entryLabel(e))}</a>`;
  }
  const badge = type => type === 'overview' ? '<span class="badge t-overview">Üb</span>'
    : type === 'session' ? '<span class="badge t-session">Sitz</span>'
    : `<span class="badge t-${type}" title="${esc(T[type] ? T[type].label : type)}">${esc(T[type] ? T[type].badge : '?')}</span>`;

  function crumbs(e) {
    const chain = [];
    let p = e.parent ? byId(e.parent) : null;
    let guard = 0;
    while (p && guard++ < 10) { chain.unshift(p); p = p.parent ? byId(p.parent) : null; }
    if (!chain.length) return `<div class="crumbs"><a href="#/a/${S.adv.id}/t/${e.type}">${esc(T[e.type] ? T[e.type].plural : '')}</a></div>`;
    return `<div class="crumbs">${chain.map(c => link(c)).join(' <span class="sep">›</span> ')}</div>`;
  }

  function sessionName(s) { return `Sitzung ${s.nr || '?'}${s.titel ? ' – ' + s.titel : ''}`; }
  function sortedSessions() { return [...S.adv.sessions].sort((a, b) => (a.nr || 0) - (b.nr || 0)); }
  function activeSession() {
    if (!S.adv || !S.adv.sessions.length) return null;
    const id = ls.get('sl.sess.' + S.adv.id, null);
    return S.adv.sessions.find(s => s.id === id) || sortedSessions().slice(-1)[0];
  }

  // ---------------- Laden ----------------
  async function loadList() { S.list = await api('GET', 'adventures'); }
  async function loadAdv(id) {
    try {
      S.adv = await api('GET', 'adventures/' + id);
      ls.set('sl.lastAdv', id);
    } catch {
      S.adv = null;
      toast('Abenteuer nicht gefunden.', 'bad');
      location.replace('#/');
    }
    reindex();
  }
  async function reloadAdv() {
    if (!S.adv) return;
    try { S.adv = await api('GET', 'adventures/' + S.adv.id); reindex(); render(); } catch { /* */ }
  }

  // ---------------- Speichern ----------------
  // Gespeichert wird erst auf dem Server; die Ansicht übernimmt danach dessen Antwort.
  // base = Stand, von dem die Bearbeitung ausging (null = neu). Der Server führt verschiedene
  // Felder zusammen und meldet 409, wenn dasselbe Feld inzwischen anders geändert wurde.
  function applyEntry(e) {
    const i = S.adv.entries.findIndex(x => x.id === e.id);
    if (i >= 0) S.adv.entries[i] = e; else S.adv.entries.push(e);
    reindex();
  }
  async function putEntry(e, base) {
    const r = await api('PUT', `adventures/${S.adv.id}/entries/${e.id}`, { entry: e, base: base || null });
    S.adv.rev = r.rev;
    applyEntry(r.entry);
    return r.entry;
  }
  async function setField(id, key, val) {
    const e = byId(id); if (!e) return;
    const upd = clone(e); upd.f[key] = val;
    await safe(putEntry(upd, e));
    render();
  }
  function applySession(s) {
    const i = S.adv.sessions.findIndex(x => x.id === s.id);
    if (i >= 0) S.adv.sessions[i] = s; else S.adv.sessions.push(s);
    reindex();
  }
  async function putSession(s, base) {
    const r = await api('PUT', `adventures/${S.adv.id}/sessions/${s.id}`, { session: s, base: base || null });
    S.adv.rev = r.rev;
    applySession(r.session);
    return r.session;
  }
  // Schnelle Sitzungsaktionen (Mitschrift, Szene, Rampenlicht) ohne Konfliktprüfung: sie addieren nur
  async function sessionOp(s, op) {
    const r = await api('POST', `adventures/${S.adv.id}/sessions/${s.id}/ops`, op);
    S.adv.rev = r.rev;
    applySession(r.session);
    return r.session;
  }
  async function putMeta(title, overview, base) {
    const r = await api('PUT', `adventures/${S.adv.id}/meta`, { title, overview, base });
    S.adv.rev = r.rev;
    S.adv.title = r.title; S.adv.overview = r.overview;
    reindex();
    const l = S.list.find(x => x.id === S.adv.id); if (l) l.title = S.adv.title;
  }
  // Spielstand: Hinweiszustand, verstanden, Uhrstand, bekannt/besucht, Tageszeit
  function setState(id, vals, zeit) { return setStates(id ? { [id]: vals } : null, zeit); }
  // Mehrere Einträge in einem Schritt (z. B. Ereignis mitgeteilt + Hinweis erzählt)
  async function setStates(entries, zeit) {
    const before = clone(S.adv.state);
    const body = {};
    if (entries) {
      body.entries = entries;
      for (const [id, vals] of Object.entries(entries)) {
        const s = { ...(S.adv.state.entries[id] || {}) };
        for (const [k, v] of Object.entries(vals)) { if (v === null) delete s[k]; else s[k] = v; }
        S.adv.state.entries[id] = s;
      }
    }
    if (zeit !== undefined) { body.zeit = zeit; S.adv.state.zeit = zeit; }
    render();
    try {
      const r = await api('PATCH', `adventures/${S.adv.id}/state`, body);
      S.adv.rev = r.rev; S.adv.state = r.state;
      if (zeit !== undefined) render(); // vom Server gespeicherte fällige Ereignisse übernehmen
    } catch (err) {
      S.adv.state = before;
      toast('Spielstand nicht gespeichert: ' + esc(err.message), 'bad');
      render();
      throw err;
    }
  }

  function defaultsFor(type) {
    const f = {};
    for (const fd of T[type].fields) if (fd.def !== undefined) f[fd.key] = fd.def;
    if (type === 'hinweis') f.art = 'echt';
    if (type === 'nsc') { f.status = 'aktiv'; f.haltung = 'neutral'; }
    return f;
  }
  async function createEntry(type, title, parent, extra) {
    const sibs = childrenOf(parent).filter(x => x.type === type);
    const order = sibs.reduce((m, x) => Math.max(m, x.order || 0), 0) + 10;
    const e = { id: rid(), type, title: title || T[type].label, parent: parent || null, order, f: { ...defaultsFor(type), ...(extra || {}) } };
    return safe(putEntry(e, null), 'Nicht angelegt');
  }

  // ---------------- Routing ----------------
  function routeKey() { const r = S.route; return [r.adv, r.view, r.id].join('/'); }
  let ignoreHash = false;
  async function onHash() {
    if (ignoreHash) { ignoreHash = false; return; }
    if (S.dirty) {
      if (!confirm('Ungespeicherte Änderungen verwerfen?')) {
        ignoreHash = true;
        history.back();
        return;
      }
    }
    S.dirty = false; S.editing = null;
    await route();
  }
  async function route() {
    const p = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean);
    S.route = p[0] === 'a' ? { adv: p[1], view: p[2] || 'overview', id: p[3] ? decodeURIComponent(p[3]) : null } : {};
    if (!S.route.adv) {
      const last = ls.get('sl.lastAdv', null);
      const target = S.list.find(x => x.id === last) || S.list[0];
      if (target) { location.replace(`#/a/${target.id}`); return; }
      S.adv = null; IDX = null;
      render();
      return;
    }
    if (!S.adv || S.adv.id !== S.route.adv) await loadAdv(S.route.adv);
    if (!S.adv) return;
    const key = routeKey();
    const moved = key !== S.lastRouteKey;
    S.lastRouteKey = key;
    if (moved) { navFollow(); S.qv = null; }
    render();
    if (moved) { const act = $('#sidebar nav .tn.active'); if (act) act.scrollIntoView({ block: 'nearest' }); }
    if (moved) { $('#main').scrollTop = 0; document.body.classList.remove('sb-open'); hidePreview(); }
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  // Wie go, wartet aber, bis die Seite steht (für Aktionen, die danach weiterarbeiten)
  async function navigate(hash) {
    if (location.hash !== hash) { ignoreHash = true; location.hash = hash; }
    S.dirty = false; S.editing = null;
    await route();
  }

  // ---------------- Rendering ----------------
  function render() { applySb(); renderSidebar(); renderMain(); updatePlayerBtn(); renderQuick(); }

  // Seitenleiste ein- oder ausklappen: getrennt gemerkt für Vorbereitung und Sitzung (dort anfangs zu,
  // damit die Szene Platz hat). Schmale Fenster zeigen sie als Überlagerung (sb-open).
  const narrow = () => matchMedia('(max-width: 980px)').matches;
  const sbKey = () => 'sl.sbHidden.' + (S.route && S.route.view === 's' ? 's' : 'p');
  const sbHidden = () => !!ls.get(sbKey(), !!(S.route && S.route.view === 's'));
  function applySb() {
    const hidden = !!S.adv && sbHidden();
    document.body.classList.toggle('sb-hidden', hidden);
    const b = $('#navBtn');
    if (b) {
      b.hidden = !S.adv;
      const open = narrow() ? document.body.classList.contains('sb-open') : !hidden;
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.title = open ? 'Navigation ausblenden' : 'Navigation einblenden';
    }
  }

  // ---------------- Seitenleiste: Reiter und Unterreiter ----------------
  // Inhaltlich Zusammengehöriges liegt unter einem Reiter; jede Eintragsart hat genau einen Platz.
  const NAV = [
    { k: 'handlung', label: 'Handlung', subs: [
      { k: 'plot', label: 'Kapitel & Orte', tree: true },
      { k: 'ereignis', label: 'Ereignisse', type: 'ereignis' },
      { k: 'uhr', label: 'Uhren', type: 'uhr' }] },
    { k: 'figuren', label: 'Figuren', subs: [
      { k: 'nsc', label: 'NSC', type: 'nsc' },
      { k: 'fraktion', label: 'Fraktionen', type: 'fraktion' },
      { k: 'sc', label: 'Spieler', type: 'sc' }] },
    { k: 'spuren', label: 'Spuren', subs: [
      { k: 'hinweis', label: 'Hinweise', type: 'hinweis' },
      { k: 'erkenntnis', label: 'Erkenntnisse', type: 'erkenntnis' },
      { k: 'gegenstand', label: 'Gegenstände', type: 'gegenstand' }] },
    { k: 'material', label: 'Material', subs: [
      { k: 'karte', label: 'Karten', type: 'karte' },
      { k: 'tabelle', label: 'Tabellen', type: 'tabelle' },
      { k: 'notiz', label: 'Notizen', type: 'notiz' }] }
  ];
  const TREE_TYPES = ['kapitel', 'ort', 'szene'];
  // Gruppierungen je Liste; die erste ist die Vorgabe
  const NAV_GROUPS = {
    hinweis: [['ort', 'nach Schauplatz'], ['erk', 'nach Erkenntnis'], ['az', 'A–Z']],
    gegenstand: [['ort', 'nach Schauplatz'], ['az', 'A–Z']],
    nsc: [['ort', 'nach Schauplatz'], ['fraktion', 'nach Fraktion'], ['az', 'A–Z']],
    erkenntnis: [['stand', 'offen / verstanden'], ['az', 'A–Z']],
    ereignis: [['phase', 'nach Tageszeit'], ['az', 'A–Z']]
  };
  const navState = Object.assign({ tab: 'handlung', sub: {}, group: {} }, ls.get('sl.nav', {}));
  let navFilter = '';
  const saveNav = () => ls.set('sl.nav', navState);
  function navPosOf(type) {
    for (const t of NAV) for (const s of t.subs) if (s.type === type || (s.tree && TREE_TYPES.includes(type))) return [t.k, s.k];
    return null;
  }
  function navCur() {
    const tab = NAV.find(t => t.k === navState.tab) || NAV[0];
    const sub = tab.subs.find(s => s.k === navState.sub[tab.k]) || tab.subs[0];
    return { tab, sub };
  }
  function navGroupMode(type) {
    const opts = NAV_GROUPS[type];
    if (!opts) return 'az';
    const m = navState.group[type];
    return opts.some(o => o[0] === m) ? m : opts[0][0];
  }
  // Reihenfolge der Schauplätze wie im Handlungsbaum
  function placeRank() {
    const rank = new Map(); let i = 0;
    const walk = id => { for (const k of sortSiblings(childrenOf(id).filter(x => TREE_TYPES.includes(x.type)))) { rank.set(k.id, i++); walk(k.id); } };
    walk(null);
    for (const e of S.adv.entries) if (TREE_TYPES.includes(e.type) && !rank.has(e.id)) rank.set(e.id, i++);
    return rank;
  }
  // [Schlüssel, Überschrift, Rang] der Gruppe, in der ein Eintrag steht
  function navGroupOf(e, mode, rank) {
    const LAST = 1e9;
    if (mode === 'ort') {
      const p = REL.rootPlace(IDX, e.type === 'hinweis' ? e.f.fundort : e.id);
      return p ? [p.id, entryLabel(p), rank.get(p.id) ?? LAST - 1] : ['', 'Ohne Schauplatz', LAST];
    }
    if (mode === 'fraktion' || mode === 'erk') {
      const x = byId(mode === 'erk' ? e.f.erkenntnis : e.f.fraktion);
      return x ? [x.id, x.title, 0] : ['', mode === 'erk' ? 'Ohne Erkenntnis' : 'Ohne Fraktion', LAST];
    }
    if (mode === 'stand') return understood(e.id) ? ['ja', 'Verstanden', 1] : ['nein', 'Noch offen', 0];
    if (mode === 'phase') {
      const i = REL.phaseIndex(S.adv, e.f.phase);
      return i >= 0 ? [String(i), REL.times(S.adv)[i], i] : ['', 'Ohne Tageszeit', LAST];
    }
    return ['', '', 0];
  }
  const navMatch = (e, q) => !q || norm([entryLabel(e), ...REL.aliasesOf(e)].join(' ')).includes(q);

  function navItem(e, depth, extra) {
    const r = S.route, cur = activeSession();
    return `<div class="tn d${depth || 0} ${r.view === 'e' && r.id === e.id ? 'active' : ''} ${cur && cur.szene === e.id ? 'current' : ''}"><span class="tw-sp"></span>
      <a href="${hrefE(e)}" data-pv="${e.id}">${sideDeco(e)}${e.type === 'szene' && e.f.kennung ? `<b class="kn">${esc(e.f.kennung)}</b> ` : ''}${esc(e.title)}${extra || ''}</a></div>`;
  }
  function navList() {
    const { sub } = navCur();
    const r = S.route;
    const collapsed = new Set(ls.get('sl.collapsed', []));
    const q = norm(navFilter);
    if (sub.tree) {
      if (q) {
        const hits = sortSiblings(S.adv.entries.filter(e => TREE_TYPES.includes(e.type) && navMatch(e, q)));
        const rank = placeRank();
        hits.sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
        return hits.length ? hits.map(e => { const p = byId(e.parent); return navItem(e, 0, p ? `<span class="path">${esc(entryLabel(p))}</span>` : ''); }).join('') : '<div class="empty-s">Nichts gefunden.</div>';
      }
      const curScene = (activeSession() || {}).szene;
      const node = (e, depth) => {
        const kids = childrenOf(e.id).filter(k => T[k.type] && T[k.type].tree);
        const open = !collapsed.has(e.id);
        const active = r.view === 'e' && r.id === e.id;
        let s = `<div class="tn d${depth} ${active ? 'active' : ''} ${curScene === e.id ? 'current' : ''}">
          ${kids.length ? `<button class="tw ${open ? 'open' : ''}" data-act="toggleNode" data-id="${e.id}" aria-label="auf- oder zuklappen">▸</button>` : '<span class="tw-sp"></span>'}
          <a href="${hrefE(e)}" data-pv="${e.id}">${e.type === 'szene' && e.f.kennung ? `<b class="kn">${esc(e.f.kennung)}</b> ` : ''}${esc(e.title)}</a></div>`;
        if (kids.length && open) s += kids.map(k => node(k, depth + 1)).join('');
        return s;
      };
      const kapitel = sortSiblings(ofType('kapitel').filter(e => !e.parent));
      const loose = sortSiblings(S.adv.entries.filter(e => (e.type === 'ort' || e.type === 'szene') && (!e.parent || !byId(e.parent))));
      let h = kapitel.map(k => node(k, 0)).join('');
      if (loose.length) h += `<div class="tn-sub">Ohne Kapitel</div>` + loose.map(e => node(e, 0)).join('');
      return h || `<div class="empty-s">Noch keine Kapitel.</div>`;
    }
    const type = sub.type;
    const items = sortedOfType(type).filter(e => navMatch(e, q));
    if (!items.length) return `<div class="empty-s">${q ? 'Nichts gefunden.' : `Noch keine ${esc(T[type].plural)}.`}</div>`;
    const mode = navGroupMode(type);
    if (mode === 'az') return items.map(e => navItem(e)).join('');
    const rank = placeRank();
    const groups = new Map();
    for (const e of items) {
      const [k, label, rk] = navGroupOf(e, mode, rank);
      if (!groups.has(k)) groups.set(k, { k, label, rk, list: [] });
      groups.get(k).list.push(e);
    }
    const curPlace = (() => { const c = activeSession(); const p = c && c.szene && REL.rootPlace(IDX, c.szene); return p ? p.id : null; })();
    return [...groups.values()].sort((a, b) => a.rk - b.rk || a.label.localeCompare(b.label, 'de', { numeric: true })).map(g => {
      const id = `gg:${type}:${mode}:${g.k}`;
      const open = q || !collapsed.has(id);
      return `<button class="tn-grp ${mode === 'ort' && g.k && g.k === curPlace ? 'current' : ''}" data-act="toggleNode" data-id="${esc(id)}" aria-expanded="${open ? 'true' : 'false'}"><span>${open ? '▾' : '▸'}</span> <span class="gl">${esc(g.label)}</span> <span class="cnt">${g.list.length}</span></button>`
        + (open ? g.list.map(e => navItem(e)).join('') : '');
    }).join('');
  }
  function renderNavList() { const nav = $('#sidebar nav'); if (nav && S.adv) nav.innerHTML = navList(); }
  // Beim Öffnen eines Eintrags springt die Seitenleiste an seinen Platz und klappt ihn auf
  function navFollow() {
    const r = S.route;
    const e = r.view === 'e' ? byId(r.id) : null;
    const type = e ? e.type : (r.view === 't' ? r.id : null);
    const pos = type && navPosOf(type);
    if (!pos) return;
    if (navState.tab !== pos[0] || navState.sub[pos[0]] !== pos[1]) navFilter = '';
    navState.tab = pos[0]; navState.sub[pos[0]] = pos[1]; saveNav();
    if (!e) return;
    const set = new Set(ls.get('sl.collapsed', []));
    let changed = false;
    const open = id => { if (set.delete(id)) changed = true; };
    if (TREE_TYPES.includes(e.type)) REL.ancestors(IDX, e.id).forEach(a => open(a.id));
    else if (NAV_GROUPS[e.type]) { const mode = navGroupMode(e.type); if (mode !== 'az') open(`gg:${e.type}:${mode}:${navGroupOf(e, mode, placeRank())[0]}`); }
    if (changed) ls.set('sl.collapsed', [...set]);
  }

  function renderSidebar() {
    const sb = $('#sidebar');
    const keepScroll = (sb.querySelector('nav') || {}).scrollTop || 0;
    const a = S.adv;
    const advOpts = S.list.map(x => `<option value="${x.id}" ${a && x.id === a.id ? 'selected' : ''}>${esc(x.title)}</option>`).join('');
    const hadFocus = document.activeElement && document.activeElement.matches && document.activeElement.matches('.sb-filter');
    let h = `<div class="sb-top">
      <div class="brand"><span class="seal"></span>Spielleiter</div>
      <select class="adv-sel" data-change="switchAdv" aria-label="Abenteuer wählen">
        ${advOpts || '<option value="">– kein Abenteuer –</option>'}
        <option value="__new">+ Neues Abenteuer…</option>
        <option value="__import">↧ Importieren…</option>
      </select>
    </div>`;
    if (a) {
      const r = S.route;
      const cur = activeSession();
      const { tab, sub } = navCur();
      const count = s => s.tree ? a.entries.filter(e => TREE_TYPES.includes(e.type)).length : ofType(s.type).length;
      const due = REL.eventsOf(a).some(e => REL.eventStatus(a, e) === 'faellig');
      const dueDot = '<span class="due" title="Ein Ereignis ist fällig"></span>';
      const tools = sub.tree
        ? `<button class="add" data-act="newEntry" data-type="kapitel" title="Neues Kapitel">+ Kapitel</button>
           <button class="add" data-act="newEntry" data-type="ort" title="Neuer Schauplatz">+ Ort</button>`
        : `<a class="add" href="#/a/${a.id}/t/${sub.type}" title="Alle als Tabelle" aria-label="Alle ${esc(sub.label)} als Tabelle">≡</a>
           <button class="add" data-act="newEntry" data-type="${sub.type}" title="${esc(T[sub.type].label)} anlegen" aria-label="${esc(T[sub.type].label)} anlegen">+</button>`;
      h += `<div class="sb-fix">
        <a class="nav-item ${r.view === 'overview' ? 'active' : ''}" href="#/a/${a.id}">Überblick</a>
        ${hasIntro() ? `<a class="nav-item ${r.view === 'einstieg' ? 'active' : ''}" href="#/a/${a.id}/einstieg">Einstieg</a>` : ''}
        <a class="nav-item lead ${r.view === 's' ? 'active' : ''}" href="#/a/${a.id}/s">Sitzung leiten${cur ? ` <span class="muted">· ${esc(String(cur.nr || ''))}</span>` : ''}</a>
        <div class="sb-tabs" role="tablist" aria-label="Bereiche">${NAV.map(t => `<button role="tab" class="sbt ${t === tab ? 'on' : ''}" aria-selected="${t === tab}" data-act="navTab" data-tab="${t.k}">${t.label}${t.k === 'handlung' && due ? dueDot : ''}</button>`).join('')}</div>
        <div class="sb-subs" role="tablist" aria-label="${esc(tab.label)}">${tab.subs.map(s => `<button role="tab" class="sbs ${s === sub ? 'on' : ''}" aria-selected="${s === sub}" data-act="navSub" data-sub="${s.k}"><span class="sl">${esc(s.label)}</span> <span class="cnt">${count(s) || ''}</span>${s.type === 'ereignis' && due ? dueDot : ''}</button>`).join('')}</div>
        <div class="sb-tools"><input type="search" class="sb-filter" data-input="navFilter" value="${esc(navFilter)}" placeholder="Liste filtern: ${esc(sub.label)}" aria-label="Diese Liste filtern (nicht die globale Suche)">${tools}</div>
        ${!sub.tree && NAV_GROUPS[sub.type] ? `<label class="sb-order"><span>Ordnen</span><select class="sb-group" data-change="navGroup" data-type="${sub.type}">${NAV_GROUPS[sub.type].map(o => `<option value="${o[0]}" ${o[0] === navGroupMode(sub.type) ? 'selected' : ''}>${esc(o[1])}</option>`).join('')}</select></label>` : ''}
      </div>`;
      h += `<nav aria-label="${esc(sub.label)}">${navList()}</nav>`;
    } else {
      h += '<nav></nav>';
    }
    h += `<div class="sb-foot">
      <button data-act="settings" title="Einstellungen & iPad">⚙ Einstellungen</button>
      <button data-act="fs" data-d="-1" title="Schrift kleiner">A−</button>
      <button data-act="fs" data-d="1" title="Schrift größer">A+</button>
      <button data-act="theme" title="Hell / Dunkel">◐</button>
    </div>`;
    sb.innerHTML = h;
    const nav = sb.querySelector('nav'); if (nav) nav.scrollTop = keepScroll;
    if (hadFocus) { const f = sb.querySelector('.sb-filter'); if (f) { f.focus(); f.setSelectionRange(f.value.length, f.value.length); } }
  }

  function sideDeco(e) {
    if (e.type === 'hinweis') { const z = hintState(e.id); return `<span class="dot hs-${norm(z)}" title="${esc(z)}"></span>`; }
    if (e.type === 'erkenntnis') return `<span class="dot ${understood(e.id) ? 'ok' : ''}" title="${understood(e.id) ? 'verstanden' : 'noch nicht verstanden'}"></span>`;
    if (e.type === 'nsc') return `<span class="dot h-${norm(e.f.haltung || 'neutral')} ${e.f.status === 'tot' ? 'dead' : ''}"></span>`;
    if (e.type === 'karte') return REL.shownMap(S.adv) === e ? '<span class="dot ok" title="Die Spieler sehen diese Karte"></span>' : '<span class="dot"></span>';
    if (e.type === 'uhr') return `<span class="mini">${REL.clockStand(S.adv, e)}/${+e.f.segmente || 6}</span> `;
    if (e.type === 'ereignis') { const z = REL.eventStatus(S.adv, e); return `<span class="dot ev-${z}" title="${esc(SCHEMA.EVENT_LABEL[z])}"></span>`; }
    return '';
  }

  function renderMain() {
    const m = $('#main');
    if (S.editing && $('#editForm') && $('#editForm').dataset.key === editKey()) return; // Formular nicht überschreiben
    const scroll = m.scrollTop;
    let h;
    if (!S.adv) h = viewStart();
    else if (S.editing) h = viewEdit();
    else if (S.route.view === 'e') {
      const e = byId(S.route.id);
      h = e ? `<article class="page ${e.type === 'karte' ? 'mappage' : ''}">${viewEntry(e)}</article>` : `<div class="page"><p class="muted">Dieser Eintrag existiert nicht mehr.</p></div>`;
    }
    else if (S.route.view === 's') h = viewSession();
    else if (S.route.view === 'einstieg') h = viewIntro();
    else if (S.route.view === 't') h = viewList(S.route.id);
    else h = viewOverview();
    m.innerHTML = h;
    m.scrollTop = scroll;
    if (S.editing) initEditForm();
    renderEvNote();
  }

  // ---------------- Startseite ----------------
  function viewStart() {
    return `<div class="page start">
      <h1><span class="seal"></span>Spielleiter</h1>
      <p class="lede">Dein Abenteuer, übersichtlicher als das Buch: Kapitel, Schauplätze, Szenen, NSC und Hinweise – alles verknüpft und durchsuchbar.</p>
      <div class="start-actions">
        <button class="btn primary" data-act="newAdv">Neues Abenteuer anlegen</button>
        <button class="btn" data-act="exampleAdv">Beispielabenteuer ansehen</button>
        <button class="btn" data-act="importAdv">Abenteuer importieren…</button>
      </div>
      <div class="howto">
        <h2>So ist es gedacht</h2>
        <ul>
          <li><b>Handlung:</b> Kapitel → Schauplätze → Szenen oder nummerierte Bereiche, wie im Abenteuerbuch.</li>
          <li><b>Verknüpfen:</b> Schreib <code>[[Name]]</code> in einen Text, dann wird daraus ein Verweis mit Vorschau beim Darüberfahren.</li>
          <li><b>Hinweise → Erkenntnisse:</b> Die App zeigt, wo zu wenige Hinweise zu einer wichtigen Erkenntnis führen.</li>
          <li><b>Sitzung leiten:</b> aktuelle Szene, Mitschrift, Uhren, Rampenlicht und Zufallstabellen auf einem Bildschirm.</li>
          <li><b>Suchen:</b> <kbd>Strg K</kbd> findet alles, auch Text in Szenen und Mitschriften.</li>
          <li><b>Mit KI schreiben:</b> Unter „Abenteuer importieren“ → „Format für die KI“ steht eine Anleitung, die du in ChatGPT oder Claude einfügst. Das Ergebnis kopierst du einfach zurück.</li>
        </ul>
      </div>
    </div>`;
  }

  // ---------------- Überblick ----------------
  // Einstieg: drei klare Wege (Sitzung, Vorbereiten, Spieleransicht), darunter die Abenteuerinformationen
  // gegliedert und einklappbar, am Ende der Vorbereitungscheck nach Gewicht.
  function viewOverview() {
    const a = S.adv, o = a.overview;
    const facts = SCHEMA.overviewFields.filter(f => f.kind === 'text' && !f.intro && o[f.key]);
    const s = activeSession();
    const scene = s && byId(s.szene);
    const chk = prepData();
    const items = REL.playerItems(a).fundstuecke.length;
    const map = REL.shownMap(a);
    const mk = map ? markersOf(map) : [];
    const mkOn = map ? mk.filter(m => REL.markerPlaced(m) && REL.markerShown(a, map, m)).length : 0;
    const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
    let h = `<article class="page">
      <header class="ehead">
        <div class="crumbs">Abenteuer</div>
        <div class="etitle"><h1>${esc(a.title)}</h1></div>
        <div class="eactions">
          <button class="btn" data-act="editOverview" title="Bearbeiten (E)">Bearbeiten</button>
          <button class="btn ghost" data-act="exportAdv">Exportieren</button>
          <button class="btn ghost danger" data-act="deleteAdv">Löschen</button>
        </div>
      </header>
      <div class="starts">
        ${hasIntro() ? `<a class="start-c" href="#/a/${a.id}/einstieg">
          <b>Einstieg vorlesen</b>
          <span>Vorlesetext, Ablauf, Spielertitel${REL.introHints(a).length ? ' und ' + esc(REL.introHints(a).map(x => pubTxt((byId(x.f.fundort) || { f: {} }).f.spielername)).join(', ')) : ''}</span></a>` : ''}
        <a class="start-c main" href="#/a/${a.id}/s">
          <b>${s ? `${esc(sessionName(s))} fortsetzen` : 'Erste Sitzung beginnen'}</b>
          <span>${s ? `${scene ? esc(entryLabel(scene)) : 'noch kein Schauplatz'} · ${nowTime() ? esc(nowTime()) : 'Tageszeit egal'}` : 'Szene, Mitschrift und Freigaben an einem Ort'}</span></a>
        <button class="start-c" data-act="jump" data-to="ov-check">
          <b>Abenteuer vorbereiten</b>
          <span>${chk.problems.length ? plural(chk.problems.length, 'Lücke', 'Lücken') + ' zu beheben' : 'keine Lücken'} · ${plural(chk.open.length, 'offene Angabe', 'offene Angaben')} · ${plural(chk.tips.length, 'Empfehlung', 'Empfehlungen')}</span></button>
        <button class="start-c" data-act="mapWindow">
          <b>Spieleransicht prüfen</b>
          <span>${map ? `Karte: ${mkOn} von ${mk.length} Orten sichtbar` : 'keine Karte gezeigt'} · ${plural(items, 'Fundstück', 'Fundstücke')} im Inventar</span></button>
      </div>`;
    if (facts.length) h += `<dl class="facts">${facts.map(f => `<div><dt>${esc(f.label)}</dt><dd>${mdInline(o[f.key])}</dd></div>`).join('')}</dl>`;
    let any = false;
    const openDef = { aufhaenger: true, wahrheit: true, verlauf: true };
    for (const f of SCHEMA.overviewFields) {
      if (f.kind !== 'md' || f.intro || !o[f.key]) continue;
      any = true;
      const open = ls.get('sl.ovfold.' + f.key, !!openDef[f.key]);
      h += `<details class="ovfold ${f.secret ? 'secret' : ''}" data-ovfold="${f.key}" ${open ? 'open' : ''}><summary><span class="fold-l">${esc(f.label)}</span>${f.secret ? ' <span class="tag secretk">nur für dich</span>' : ''}</summary><div class="md">${md(o[f.key])}</div></details>`;
    }
    if (!any && !facts.length) h += `<p class="muted empty">Hier steht später, worum es geht: Aufhänger, was wirklich geschah, mögliche Enden. <a href="#" data-act="editOverview">Jetzt ausfüllen</a></p>`;

    // Kapitelübersicht
    const kap = sortSiblings(ofType('kapitel'));
    if (kap.length) {
      h += `<section class="fld ov-kap"><h3>Kapitel</h3><ol class="toc">${kap.map(k => {
        const kids = childrenOf(k.id);
        return `<li>${link(k)}${k.f.ziel ? `<div class="muted small">${esc(MD.plain(k.f.ziel).slice(0, 160))}</div>` : ''}
          ${kids.length ? `<div class="toc-kids">${kids.map(c => link(c)).join(' · ')}</div>` : ''}</li>`;
      }).join('')}</ol></section>`;
    }
    h += checksHtml(chk);
    h += '</article>';
    return h;
  }

  // Prüfungen aus relations.js plus Verweise ins Leere und mehrdeutige Namen (aus dem Index der Oberfläche)
  function prepData() {
    const c = REL.prepCheck(IDX, FUNDSTUECKE.placeholders);
    for (const amb of IDX.ambiguous) c.problems.push({ kind: 'mehrdeutig', amb });
    const seen = new Set();
    for (const m of IDX.missing) {
      const k = norm(m.target) + '|' + m.source;
      if (seen.has(k)) continue; seen.add(k);
      c.problems.push({ kind: 'verweis', m });
    }
    return c;
  }
  function checksHtml(c) {
    if (!S.adv.entries.length) return '';
    const P = {
      'hw-ohne-fundort': x => `${link(x.e)} hat keinen Fundort.`,
      'hw-ohne-erkenntnis': x => `${link(x.e)} führt zu keiner Erkenntnis (oder als „falsche Fährte“ markieren).`,
      'erk-ohne-hinweis': x => `${link(x.e)}: kein Hinweis führt hierher.`,
      mehrdeutig: x => `Mehrdeutiger Name „${esc(x.amb.name)}“: ${x.amb.entries.map(y => link(y)).join(', ')}. Verweise darauf führen zu ${link(x.amb.entries[0])}. Abhilfe: einen der Namen ändern oder als weiteren Namen entfernen.`,
      verweis: x => {
        const m = x.m;
        const src = m.source === 'overview' ? `<a href="#/a/${S.adv.id}">Überblick</a>`
          : m.source.startsWith('session:') ? `<a href="#/a/${S.adv.id}/s">${esc(m.label)}</a>` : link(byId(m.source));
        return `Verweis ins Leere: <a class="wl missing" href="#" data-act="createFrom" data-title="${esc(m.target)}" title="Klicken legt den Eintrag an">${esc(m.target)}</a> in ${src}`;
      },
      platzhalter: x => `${link(x.e)}: im Text für die Spieler noch offen ${x.list.map(p => `<mark class="ph">${esc(p)}</mark>`).join(' ')}`,
      'spielername-fehlt': x => `${link(x.e)} hat Spielerinhalte, aber keinen Namen für die Spieler – kann nicht ins Gruppeninventar.`,
      'erk-wenige': x => `${link(x.e)} <span class="muted small">${x.n} ${x.n === 1 ? 'Hinweis' : 'Hinweise'} · ${x.sources} ${x.sources === 1 ? 'Fundort' : 'Fundorte'}</span>`,
      'erk-fundorte': x => `${link(x.e)} <span class="muted small">${x.n} Hinweise, aber nur ${x.sources} ${x.sources === 1 ? 'Fundort' : 'Fundorte'}</span>`
    };
    const li = x => `<li>${P[x.kind](x)}</li>`;
    const tipsOpen = ls.get('sl.ovfold.tips', false);
    return `<section class="check2" id="ov-check" tabindex="-1">
      <h2>Vorbereitungs-Check</h2>
      <div class="chk-grp ${c.problems.length ? 'bad' : 'ok'}">
        <h3>${c.problems.length ? `<span class="sym" aria-hidden="true">!</span> Zu beheben <span class="cnt">${c.problems.length}</span>` : '<span class="sym" aria-hidden="true">✓</span> Keine Lücken: Hinweise, Erkenntnisse und Verweise hängen zusammen'}</h3>
        ${c.problems.length ? `<ul>${c.problems.map(li).join('')}</ul>` : ''}
      </div>
      <div class="chk-grp ${c.open.length ? 'open' : 'ok'}">
        <h3>${c.open.length ? `<span class="sym" aria-hidden="true">◐</span> Offene Angaben in Spielerinhalten <span class="cnt">${c.open.length}</span>` : '<span class="sym" aria-hidden="true">✓</span> Spielerinhalte ohne offene Angaben'}</h3>
        ${c.open.length ? `<p class="muted small">Bevor solche Texte gezeigt werden, fragt die App nach.</p><ul>${c.open.map(li).join('')}</ul>` : ''}
      </div>
      ${c.tips.length ? `<details class="chk-grp tip" data-ovfold="tips" ${tipsOpen ? 'open' : ''}>
        <summary><span class="sym" aria-hidden="true">i</span> Empfehlungen (optional) <span class="cnt">${c.tips.length}</span> <span class="muted small">Erkenntnisse mit weniger als drei Hinweisen oder Fundorten</span></summary>
        <p class="muted small">Faustregel: Mit drei Hinweisen an verschiedenen Fundorten bleibt eine Gruppe seltener hängen. Weniger ist kein Fehler – etwa wenn die Erkenntnis ohnehin erzählt wird oder ein Notfallweg vorbereitet ist.</p>
        <ul>${c.tips.map(li).join('')}</ul></details>` : ''}
    </section>`;
  }

  // ---------------- Eintrag ----------------
  const SHORT = new Set(['text', 'select', 'ref', 'refs', 'phase', 'bool']);

  function factItem(e, f) {
    const v = e.f[f.key];
    if (f.kind === 'bool') {
      return `<div><dt>${esc(f.label)}</dt><dd><button class="toggle ${v ? 'on' : ''}" data-act="toggleBool" data-id="${e.id}" data-key="${f.key}">${v ? 'ja' : 'nein'}</button></dd></div>`;
    }
    if (v === undefined || v === null || v === '') return '';
    if (f.kind === 'ref') return `<div><dt>${esc(f.label)}</dt><dd>${link(byId(v))}</dd></div>`;
    if (f.kind === 'refs') {
      const items = (Array.isArray(v) ? v : []).map(byId).filter(Boolean);
      if (!items.length) return '';
      return `<div class="wide"><dt>${esc(f.label)}</dt><dd>${items.map(x => x.type === 'hinweis' ? `<span class="refrow">${link(x)} ${hintStateCtl(x)}</span>` : link(x)).join('')}</dd></div>`;
    }
    if (f.kind === 'phase') return `<div><dt>${esc(f.label)}</dt><dd><span class="chip">${esc(v)}</span>${REL.phaseIndex(S.adv, v) < 0 ? ' <span class="tag warn" title="Keine der Tageszeiten des Abenteuers – wird nie von selbst fällig">unbekannte Tageszeit</span>' : ''}</dd></div>`;
    if (f.kind === 'select') return `<div><dt>${esc(f.label)}</dt><dd><span class="chip v-${norm(v).replace(/\s+/g, '-')}">${esc(v)}</span></dd></div>`;
    return `<div><dt>${esc(f.label)}</dt><dd>${mdInline(v)}</dd></div>`;
  }

  // Zeilen „abends: …“ mit Hervorhebung der aktuellen Tageszeit
  function timedHtml(text) {
    const now = norm(nowTime());
    const lines = REL.timedLines(S.adv, text);
    return `<ul class="timed">${lines.map(l => `<li class="${l.time && norm(l.time) === now ? 'now' : ''}">${l.time ? `<b>${esc(l.time)}</b> ` : ''}${mdInline(l.time ? l.text : l.line)}</li>`).join('')}</ul>`;
  }

  // Tageszeit wählen (gehört zum Spielstand und gilt für alle Ansichten)
  function timeBar(compact) {
    const cur = nowTime();
    const list = REL.times(S.adv);
    return `<div class="timebar ${compact ? 'compact' : ''}"><span class="lbl">Tageszeit</span>${list.map(t => `<button class="chipbtn ${norm(t) === norm(cur) ? 'on' : ''}" data-act="setTime" data-t="${esc(t)}">${esc(t)}</button>`).join('')}<button class="chipbtn ${cur ? '' : 'on'}" data-act="setTime" data-t="" title="Ohne Tageszeit: alle Personen an ihrem Standardort">egal</button></div>`;
  }

  function viewEntry(e, opts) {
    opts = opts || {};
    const t = T[e.type];
    if (!t) return `<p class="muted">Unbekannte Art: ${esc(e.type)}</p>`;
    let h = '';
    const isPlace = e.type === 'ort' || e.type === 'szene';
    if (!opts.compact) {
      const isTree = t.tree;
      const sess = activeSession();
      const al = REL.aliasesOf(e);
      h += `<header class="ehead">
        ${crumbs(e)}
        <div class="etitle">${badge(e.type)}<h1>${e.type === 'szene' && e.f.kennung ? `<span class="kn">${esc(e.f.kennung)}</span> ` : ''}${esc(e.title)}</h1></div>
        ${al.length ? `<div class="aka muted">auch: ${al.map(esc).join(' · ')}</div>` : ''}
        <div class="eactions">
          <button class="btn" data-act="editEntry" data-id="${e.id}" title="Bearbeiten (E)">Bearbeiten</button>
          ${isTree ? `<button class="btn ${sess && sess.szene === e.id ? 'on' : ''}" data-act="setScene" data-id="${e.id}" title="In der Sitzungsansicht als aktuellen Schauplatz zeigen">${sess && sess.szene === e.id ? '● Aktueller Schauplatz' : 'Als aktuellen Schauplatz'}</button>
            <button class="btn ghost icon" data-act="move" data-id="${e.id}" data-d="-1" title="Nach oben">↑</button>
            <button class="btn ghost icon" data-act="move" data-id="${e.id}" data-d="1" title="Nach unten">↓</button>` : ''}
        </div>
      </header>`;
    } else if (!opts.quick) {
      h += `<div class="chead">${badge(e.type)}<h2>${link(e)}</h2>${e.f.stimmung ? `<span class="muted small">♪ ${esc(e.f.stimmung)}</span>` : ''}</div>`;
    }
    // Sitzung: Vorlesetext und Beschreibung des Ortes ganz oben, offen
    const lead = isPlace && opts.lead ? ['vorlesen', 'beschreibung'].filter(k => e.f[k]) : [];
    // In der Sitzung stehen bekannt/besucht und der Schalter für die Spielerkarte ganz oben, vor dem Vorlesetext
    if (isPlace && opts.lead) h += placeStatus(e, opts);
    for (const k of lead) {
      const f = t.fields.find(x => x.key === k);
      h += f.kind === 'read' ? `<aside class="readaloud lead"><div class="ra-label">Vorlesen</div><div class="md">${md(e.f[k])}</div></aside>`
        : `<section class="fld lead f-${k}"><h3>${esc(f.label)}</h3><div class="md">${md(e.f[k])}</div></section>`;
    }
    if (isPlace && !opts.lead) h += placeStatus(e, opts);
    if (e.type === 'karte' && !opts.compact) h += mapHtml(e);
    const full = !opts.compact || opts.quick;
    if (e.type === 'gegenstand' && full) h += itemPanel(e) + '<h2 class="sec-title">Für die Spielleitung</h2>';
    if (e.type === 'hinweis' && full) h += handoutLine(e);

    // Name und Beschreibung für die Spieler stehen beim Gegenstand im Fundstück-Kasten, nicht doppelt
    const inPanel = k => e.type === 'gegenstand' && full && (k === 'spielername' || k === 'spielertext');
    const facts = t.fields.filter(f => SHORT.has(f.kind) && f.key !== 'aliase' && !inPanel(f.key) && !(e.type === 'szene' && f.key === 'kennung') && !(opts.compact && f.key === 'stimmung'));
    const fh = facts.map(f => factItem(e, f)).filter(Boolean).join('');
    if (fh) h += `<dl class="facts">${fh}</dl>`;
    if (e.type === 'uhr') h += clockHtml(e);
    if (e.type === 'ereignis') h += `<div class="hint-state-row"><span class="lbl">Im Spiel</span>${eventCtl(e)}</div>`;
    if (e.type === 'hinweis') h += `<div class="hint-state-row"><span class="lbl">Im Spiel</span>${hintStateCtl(e)}</div>`;
    if (e.type === 'erkenntnis') h += `<div class="hint-state-row"><span class="lbl">Bei der Gruppe</span><label class="und">${understoodBox(e)} ${understood(e.id) ? 'verstanden' : 'noch nicht verstanden'}</label></div>`;

    let filled = !!fh;
    let texts = ''; // Schauplätze: lange Texte kommen einklappbar nach der Übersicht
    for (const f of t.fields) {
      const v = e.f[f.key];
      if (f.kind === 'lines') { h += tableHtml(e); filled = true; continue; }
      if (!v || (f.kind !== 'md' && f.kind !== 'read')) continue;
      filled = true;
      if (inPanel(f.key)) continue;
      if (lead.includes(f.key)) continue;
      if (isPlace && f.key !== 'tageszeiten') { texts += foldHtml(f, v); continue; }
      if (f.kind === 'read') h += `<aside class="readaloud"><div class="ra-label">Vorlesen</div><div class="md">${md(v)}</div></aside>`;
      else if (f.key === 'tageszeiten' || f.key === 'zeitplan') h += `<section class="fld f-${f.key}"><h3>${esc(f.label)}</h3>${timedHtml(v)}</section>`;
      else if (f.key === 'weiss' && e.type === 'nsc' && where('hinweis', 'fundort', e.id).length) h += foldHtml({ ...f, label: f.label + ' (Freitext)' }, v, 'Ergänzend zu den gepflegten Hinweisen unten');
      else if (f.key === 'spielertext' && e.type === 'hinweis') {
        const ph = FUNDSTUECKE.placeholders(v);
        h += `<section class="fld f-spielertext"><h3>${esc(f.label)}${ph.length ? ` <span class="tag warn" title="Die Spieler würden die Klammern lesen – vor dem Zeigen klären">offen: ${esc(ph.join(', '))}</span>` : ''}</h3><div class="fs-mini">${FUNDSTUECKE.textHtml(v, { mark: true })}</div></section>`;
      }
      else if (f.key === 'geheimnis') h +=`<section class="fld secret f-${f.key}"><h3>${esc(f.label)}</h3><div class="md">${md(v)}</div></section>`;
      else h += `<section class="fld f-${f.key}"><h3>${esc(f.label)}</h3><div class="md">${md(v)}</div></section>`;
    }
    if (!filled && !opts.compact && e.type !== 'karte') h += `<p class="muted empty">Noch leer. <a href="#" data-act="editEntry" data-id="${e.id}">Jetzt ausfüllen</a></p>`;

    if (isPlace) {
      // Reihenfolge: Übersicht (Bereiche, Personen, Hinweise, Gegenstände …) zuerst, dann die Texte
      h += placeHtml(e, opts);
      if (texts) h += `<section class="rel texts"><h3>Texte <button class="btn ghost small" data-act="foldAll" data-open="1">alle auf</button><button class="btn ghost small" data-act="foldAll" data-open="">alle zu</button></h3>${texts}</section>`;
    } else h += relationsHtml(e, opts);
    if (!opts.compact) h += backlinksHtml(e, shownHere(e));
    return h;
  }

  // Einklappbarer Text an Schauplätzen. Ob auf oder zu, merkt sich die App je Feldart
  // (z. B. „Vorlesetext“ für alle Schauplätze); die Zusammenfassung zeigt den Anfang.
  function foldHtml(f, v, note) {
    const open = !!ls.get('sl.fold.' + f.key, false);
    const peek = MD.plain(v).replace(/\s+/g, ' ').trim();
    const cls = f.kind === 'read' ? 'fold read' : f.key === 'geheimnis' ? 'fold secret' : 'fold';
    const body = f.kind === 'read' ? `<aside class="readaloud"><div class="md">${md(v)}</div></aside>` : `<div class="md">${md(v)}</div>`;
    return `<details class="${cls}" data-fold="${f.key}" ${open ? 'open' : ''}>
      <summary><span class="fold-l">${esc(f.kind === 'read' ? 'Vorlesen' : f.label)}</span><span class="fold-p muted">${note ? esc(note) : esc(peek.slice(0, 220)) + (peek.length > 220 ? ' …' : '')}</span></summary>
      ${body}</details>`;
  }

  // Bekannt / besucht und Tageszeit oben an Schauplätzen
  function placeStatus(e, opts) {
    const s = stOf(e.id);
    return `<div class="placebar">
      <button class="toggle ${s.bekannt ? 'on' : ''}" data-act="togglePlace" data-id="${e.id}" data-k="bekannt" title="Die Spieler wissen von diesem Ort">${s.bekannt ? '✓ ' : ''}bekannt</button>
      <button class="toggle ${s.besucht ? 'on' : ''}" data-act="togglePlace" data-id="${e.id}" data-k="besucht" title="Die Gruppe war schon hier">${s.besucht ? '✓ ' : ''}besucht</button>
      ${mapChips(e)}
      <span class="grow"></span>${opts.lead ? '' : timeBar(opts.compact)}</div>`;
  }
  // Spielerkarte am Schauplatz: Schalter je Markierung (auch für den übergeordneten Ort einer Szene).
  // Bei „wenn der Ort bekannt ist“ ist das derselbe Zustand wie „bekannt“ – kein zweiter Entdeckungszustand.
  function mapChips(place) {
    const out = [];
    const ids = [place.id, ...REL.ancestors(IDX, place.id).map(p => p.id)];
    for (const k of ofType('karte')) for (const m of markersOf(k)) {
      if (!ids.includes(m.ort)) continue;
      const on = REL.markerShown(S.adv, k, m);
      const placed = REL.markerPlaced(m);
      const who = m.ort !== place.id ? esc(REL.markerName(S.adv, m)) + ' · ' : '';
      const how = m.sicht === 'immer' ? 'immer sichtbar' : m.sicht === 'manuell' ? 'von Hand freigegeben' : 'folgt „bekannt“';
      const tip = !placed ? 'Noch nicht auf der Karte platziert – die Spieler sehen den Ort erst, wenn er platziert ist.'
        : m.sicht === 'immer' ? 'Immer sichtbar – änderbar unter „Markierungen bearbeiten“.'
        : m.sicht === 'manuell' ? 'Blendet Symbol und Namen auf der Spielerkarte ein oder aus.'
        : `Schaltet „bekannt“ für ${REL.markerName(S.adv, m)}: Symbol und Name erscheinen oder verschwinden gemeinsam.`;
      out.push(`<span class="mapctl ${on && placed ? 'on' : ''}"><button class="maptog ${on ? 'on' : ''}" data-act="mapToggle" data-id="${k.id}" data-mid="${m.id}" title="${esc(tip)}" ${m.sicht === 'immer' ? 'disabled' : ''}>
        <span class="mc-i ${m.bild ? 'img' : ''}">${mkIconHtml(m)}</span>${who}Spielerkarte: <b>${on ? (placed ? 'sichtbar' : 'freigegeben') : 'verborgen'}</b></button>
        <a href="${hrefE(k)}" class="mc-k" title="${esc(k.title)} – ${how}">${placed ? 'Karte' : 'noch nicht platziert'}</a></span>`);
    }
    return out.join('');
  }

  // ---------------- Zustände ----------------
  // Drei getrennte Dinge, auch optisch getrennt:
  //   Im Spiel      Fortschritt eines Hinweises (vorbereitet → gefunden → erzählt), angezeigt als offen/gefunden/erzählt
  //   Spielerfenster  Sichtbarkeit für die Spieler (Inventar, Abschnitte, Karte) – Augensymbol, eigene Farbe
  //   Verstanden    eine Erkenntnis ist bei der Gruppe angekommen – Häkchenfeld
  const HS_LABEL = { vorbereitet: 'offen', gefunden: 'gefunden', 'erzählt': 'erzählt' };
  const HS_TIP = { vorbereitet: 'Noch nicht gefunden (vorbereitet). Ändert nichts im Spielerfenster.', gefunden: 'Die Gruppe hat es gefunden. Ändert nichts im Spielerfenster.', 'erzählt': 'Ausgespielt bzw. den Figuren weitergegeben. Ändert nichts im Spielerfenster.' };
  const EYE = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>';
  const EYE_OFF = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2" opacity=".55"/><path d="M4 20L20 4" stroke="currentColor" stroke-width="2"/></svg>';
  // Kleine Zustandsmarke für die Sichtbarkeit (Text + Symbol, nicht nur Farbe)
  const pubTag = (on, text) => `<span class="pubtag ${on ? 'on' : ''}">${on ? EYE : EYE_OFF}${esc(text)}</span>`;

  function hintStateCtl(hw) {
    const z = hintState(hw.id);
    return `<span class="hstate" role="group" aria-label="Im Spiel">${SCHEMA.HINT_STATES.map(s => `<button class="${s === z ? 'on' : ''} s-${norm(s)}" aria-pressed="${s === z}" data-act="hintState" data-id="${hw.id}" data-s="${s}" title="${esc(HS_TIP[s])}">${s === z ? '<span aria-hidden="true">✓ </span>' : ''}${HS_LABEL[s]}</button>`).join('')}</span>`;
  }

  // Hinweiskarte: Titel und Inhalt in voller Breite, Herkunft als Zusatzzeile, Aktionen in einer eigenen Fußzeile.
  // ctx.path   Quellpfad aus der Ortsübersicht (Sitzung)
  // ctx.showSource  Quelle mit Schauplatz zeigen
  // ctx.section     als Abschnitt eines Fundstücks (Gegenstandsseite): Überschrift und Spielertext
  // ctx.open        Inhalt immer offen
  function hintCard(hw, ctx) {
    ctx = ctx || {};
    const er = byId(hw.f.erkenntnis);
    const src = byId(hw.f.fundort);
    const z = hintState(hw.id);
    const g = itemOfHint(hw);
    const rp = src ? REL.rootPlace(IDX, src.id) : null;
    const fake = hw.f.art === 'falsche Fährte';
    const from = ctx.path ? ctx.path.map(p => link(p)).join(' <span class="arrow">›</span> ')
      : ctx.showSource && src ? link(src) + (rp && rp.id !== src.id ? ` <span class="muted">· ${link(rp)}</span>` : '') : '';
    const title = ctx.section ? `<b class="sec-l">${esc(secLabel(hw))}</b> <span class="sec-h">${link(hw)}</span>` : link(hw);
    const plain = hw.f.inhalt ? MD.plain(hw.f.inhalt).replace(/\s+/g, ' ').trim() : '';
    const cardKey = 'hi:' + hw.id;
    let content = '';
    if (hw.f.inhalt) {
      content = ctx.open || plain.length <= 240
        ? `<div class="hint-txt"><span class="lbl">Was die Spieler erfahren</span><div class="md">${md(hw.f.inhalt)}</div></div>`
        : `<details class="more" data-card="${cardKey}" ${S.openCards.has(cardKey) ? 'open' : ''}><summary><span class="lbl">Was die Spieler erfahren</span> <span class="peek">${esc(plain.slice(0, 110))} …</span></summary><div class="hint-txt"><div class="md">${md(hw.f.inhalt)}</div></div></details>`;
    }
    const st = pubTxt(hw.f.spielertext);
    const ph = FUNDSTUECKE.placeholders(st);
    let pub = '';
    // Abschnitt eines Gegenstands: steht der Spielertext schon da, Inhalt nicht doppelt zeigen.
    if (ctx.section && st && hw.f.inhalt) {
      const same = MD.plain(st).replace(/\s+/g, ' ').trim() === plain;
      content = same ? '' : `<details class="more" data-card="${cardKey}" ${S.openCards.has(cardKey) ? 'open' : ''}><summary><span class="lbl">Was die Spieler erfahren (Fassung der Spielleitung)</span> <span class="peek">${esc(plain.slice(0, 110))}${plain.length > 110 ? ' …' : ''}</span></summary><div class="hint-txt"><div class="md">${md(hw.f.inhalt)}</div></div></details>`;
    }
    if (ctx.section) {
      pub = st ? `<div class="hint-pub"><span class="lbl">Text für die Spieler</span>${ph.length ? ` <span class="tag warn" title="Die Spieler würden die Klammern lesen">offen: ${esc(ph.join(', '))}</span>` : ''}<div class="fs-mini">${FUNDSTUECKE.textHtml(st, { mark: true })}</div></div>`
        : '<p class="muted small hint-pub">Kein Text für die Spieler – dieser Hinweis bleibt intern und kann nicht gezeigt werden.</p>';
    }
    const showPub = g && (st || handoutOn(hw.id));
    return `<article class="hint z-${norm(z)} ${fake ? 'fake' : ''}" data-hint="${hw.id}">
      <header class="hint-h">${title}${fake ? ' <span class="tag warn">falsche Fährte</span>' : ''}</header>
      ${from || er ? `<div class="hint-meta">${from ? `<span><span class="lbl">Quelle</span> ${from}</span>` : ''}${er ? `<span><span class="lbl">Führt zu</span> ${link(er)}</span>` : ''}</div>` : ''}
      <div class="hint-cond"><span class="lbl">Wie man ihn findet</span> ${hw.f.bedingung ? mdInline(hw.f.bedingung) : '<span class="muted">frei erhältlich – keine Bedingung angegeben</span>'}</div>
      ${content}${pub}
      <footer class="hint-act">
        <div class="act-grp"><span class="lbl">Im Spiel</span>${hintStateCtl(hw)}</div>
        ${showPub ? `<div class="act-grp pub"><span class="lbl">Spielerfenster</span>${handoutBtn(hw)}${!ctx.section && ph.length && !handoutOn(hw.id) ? ` <span class="tag warn" title="Vor dem Zeigen klären">offen: ${esc(ph.join(', '))}</span>` : ''}</div>` : ''}
      </footer>
    </article>`;
  }

  // NSC-Karte: kurz im Kopf, aufklappbar mit Will, Wissen, Geheimnis, Hebel.
  // ctx.session: die Hinweise der Person stehen vollständig in der Hinweisliste der Szene – hier nur als Sprungmarken.
  function nscCard(n, ctx) {
    ctx = ctx || {};
    const bits = [n.f.rolle, n.f.merkmal, n.f.sprechweise ? '„' + n.f.sprechweise + '“' : ''].filter(Boolean).map(x => esc(x));
    const knows = where('hinweis', 'fundort', n.id);
    const open = S.openCards.has(n.id);
    const whereTxt = ctx.at && ctx.place && ctx.at.id !== ctx.place.id ? `in ${link(ctx.at)}` : '';
    const knowList = ctx.session
      ? `<div class="know-jump">${knows.map(h => `<button class="jumpchip z-${norm(hintState(h.id))}" data-act="jumpHint" data-id="${h.id}" title="Zur Hinweiskarte in dieser Szene springen">${esc(h.title)} <span class="st">${HS_LABEL[hintState(h.id)]}</span></button>`).join('')}</div>`
      : knows.map(h => `<div class="know z-${norm(hintState(h.id))}"><div>${link(h)}${h.f.bedingung ? ` <span class="muted">· wenn: ${mdInline(h.f.bedingung)}</span>` : ''}</div>${hintStateCtl(h)}</div>`).join('');
    return `<details class="npc ${n.f.status === 'tot' ? 'dead' : ''}" data-card="${n.id}" ${open ? 'open' : ''}>
      <summary>
        <div class="npc-h"><span class="dot h-${norm(n.f.haltung || 'neutral')}" title="Haltung: ${esc(n.f.haltung || 'neutral')}"></span> ${link(n)} ${n.f.status && n.f.status !== 'aktiv' ? `<span class="tag">${esc(n.f.status)}</span>` : ''}
          ${whereTxt ? `<span class="muted small">${whereTxt}</span>` : ''}${ctx.bySchedule ? ' <span class="tag" title="laut Zeitplan">Zeitplan</span>' : ''}</div>
        ${bits.length ? `<div class="npc-bits">${bits.join(' · ')}</div>` : ''}
        <div class="npc-sum small">${n.f.will ? `<b>Will:</b> ${esc(MD.plain(n.f.will).slice(0, 120))}` : ''}${knows.length ? ` <span class="tag">${knows.length} ${knows.length === 1 ? 'Hinweis' : 'Hinweise'}</span>` : ''}${n.f.geheimnis ? ' <span class="tag secret">Geheimnis</span>' : ''}</div>
      </summary>
      <div class="npc-body">
        ${n.f.will ? `<div><h4>Will</h4><div class="md small">${md(n.f.will)}</div></div>` : ''}
        ${knows.length ? `<div><h4>Kann weitergeben</h4>${knowList}</div>` : ''}
        ${n.f.weiss ? (knows.length
          ? `<details class="more"><summary><span class="lbl">Weiß – Freitext</span> <span class="peek">ergänzend zu den Hinweisen oben</span></summary><div class="md small">${md(n.f.weiss)}</div></details>`
          : `<div><h4>Weiß – und wann es herauskommt</h4><div class="md small">${md(n.f.weiss)}</div></div>`) : ''}
        ${n.f.geheimnis ? `<div class="secretbox"><h4>Geheimnis</h4><div class="md small">${md(n.f.geheimnis)}</div></div>` : ''}
        ${n.f.hebel ? `<div><h4>Hebel</h4><div class="small">${mdInline(n.f.hebel)}</div></div>` : ''}
      </div>
    </details>`;
  }

  // Wie viele Hinweise, Fundorte und Schauplätze stehen hinter einer Erkenntnis?
  function sourceSummary(info) {
    const n = info.real.length;
    const p = info.places.filter(x => x.e).length;
    return `<span class="muted small">${n} ${n === 1 ? 'Hinweis' : 'Hinweise'} · ${info.sources.length} ${info.sources.length === 1 ? 'Fundort' : 'Fundorte'} · ${p} ${p === 1 ? 'Schauplatz' : 'Schauplätze'}</span>`;
  }

  // Ortsübersicht: alles, was an diesem Schauplatz (inkl. Unterbereichen) relevant ist.
  // opts.session: in „Sitzung leiten“ (Sprungziele, Hinweise der Personen nur als Sprungmarken)
  function placeHtml(e, opts) {
    const ov = REL.placeOverview(IDX, e.id, { time: nowTime() });
    if (!ov) return '';
    const add = (type, extra, label) => opts.compact ? '' :
      `<button class="btn ghost small" data-act="newEntry" data-type="${type}" ${extra}>+ ${esc(label || T[type].label)}</button>`;
    let h = '';
    const time = ov.time;
    const sid = k => opts.session ? ` id="sc-${k}"` : '';

    // Bereiche (kommen nach Personen, Hinweisen und Gegenständen)
    let rooms = '';
    if (ov.rooms.length || !opts.compact) {
      rooms = `<section class="rel"${sid('bereiche')}><h3>${e.type === 'ort' ? 'Bereiche & Szenen' : 'Unterbereiche'} <span class="cnt">${ov.rooms.length || ''}</span></h3>
        ${ov.rooms.length ? `<ul class="kids rooms">${ov.rooms.map(r => `<li style="--d:${r.depth - 1}">${badge(r.e.type)} ${link(r.e)}${r.e.f.kurz ? ` <span class="muted">– ${esc(r.e.f.kurz)}</span>` : ''}${stOf(r.e.id).besucht ? ' <span class="tag">besucht</span>' : ''}</li>`).join('')}</ul>` : ''}
        <div class="rel-add">${add('szene', `data-parent="${e.id}"`, e.type === 'ort' ? 'Szene / Bereich' : 'Unterbereich')}</div></section>`;
    }

    // Personen
    h += `<section class="rel"${sid('personen')}><h3>Personen hier${time ? ` <span class="tag">${esc(time)}</span>` : ''} <span class="cnt">${ov.people.length || ''}</span></h3>
      ${ov.people.length ? `<div class="cards">${ov.people.map(p => nscCard(p.e, { at: p.at, place: e, bySchedule: p.bySchedule, session: opts.session })).join('')}</div>` : `<p class="muted small">${time ? `Zur Tageszeit „${esc(time)}“ ist niemand hier.` : 'Niemand ist hier als anzutreffen eingetragen.'}</p>`}
      ${ov.otherTimes.length ? `<p class="small others"><span class="lbl">Zu anderen Zeiten</span> ${ov.otherTimes.map(o => `${link(o.e)} <span class="muted">${esc(o.time)}${o.at.id !== e.id ? ' · ' + esc(entryLabel(o.at)) : ''}</span>`).join(' · ')}</p>` : ''}
      ${ov.elsewhere.length ? `<p class="small others"><span class="lbl">Gerade woanders</span> ${ov.elsewhere.map(o => `${link(o.e)} <span class="muted">${o.at ? '→ ' + esc(entryLabel(o.at)) : esc(o.raw || '')}</span>`).join(' · ')}</p>` : ''}
      <div class="rel-add">${add('nsc', `data-fkey="ort" data-fval="${e.id}"`, 'NSC hier')}</div></section>`;

    // Hinweise (direkt, aus Unterbereichen, bei Personen, an Gegenständen)
    const cnt = { vorbereitet: 0, gefunden: 0, 'erzählt': 0 };
    for (const x of ov.hints) cnt[x.state]++;
    const got = cnt.gefunden + cnt['erzählt'];
    h += `<section class="rel"${sid('hinweise')}><h3>Hinweise an diesem Ort ${ov.hints.length ? `<span class="cnt">${got} von ${ov.hints.length} gefunden</span>` : ''}</h3>
      ${ov.hints.length ? ov.hints.map(x => hintCard(x.e, { path: x.path })).join('') : '<p class="muted small">Hier gibt es keine Hinweise.</p>'}
      <div class="rel-add">${add('hinweis', `data-fkey="fundort" data-fval="${e.id}"`, 'Hinweis')}</div></section>`;

    // Gegenstände: was es ist, wo es liegt, was die Spieler davon sehen
    if (ov.items.length) {
      h += `<section class="rel"${sid('gegenstaende')}><h3>Gegenstände <span class="cnt">${ov.items.length}</span></h3><ul class="kids items">${ov.items.map(i => {
        const pub = pubTxt(i.e.f.spielername) || inInv(i.e.id);
        return `<li><span class="it-thumb">${i.e.f.spielerbild ? `<img src="${mediaUrl(i.e.f.spielerbild)}" alt="">` : badge('gegenstand')}</span>
          <span class="it-main">${link(i.e)}${i.holder && i.holder.id !== e.id ? ` <span class="muted">· ${i.holder.type === 'nsc' ? 'bei' : 'in'} ${link(i.holder)}</span>` : ''}
          ${pub ? `<span class="it-sum">${itemStatus(i.e).map(x => pubTag(x.on, x.text)).join('')}</span>` : ''}</span>
          ${pub ? invBtn(i.e, true) : ''}</li>`;
      }).join('')}</ul></section>`;
    }

    h += rooms;

    // Erkenntnisse
    if (ov.insights.length) {
      h += `<section class="rel"${sid('erkenntnisse')}><h3>Erkenntnisse, die hier zu holen sind</h3><ul class="erk">${ov.insights.map(i => {
        const all = REL.insightSources(IDX, i.e.id);
        return `<li class="${i.understood ? 'ok' : ''}">${understoodBox(i.e)}${link(i.e)} <span class="muted small">${i.here.length} von ${all.real.length} Hinweisen hier</span></li>`;
      }).join('')}</ul></section>`;
    }

    // Weiterführend
    if (ov.exits.length) h += `<section class="rel"${sid('weiter')}><h3>Führt weiter zu</h3><div class="backs">${ov.exits.map(x => link(x.e)).join('')}</div></section>`;
    return h;
  }
  // „Verstanden“ als Häkchenfeld mit zugänglichem Namen
  function understoodBox(er) {
    const u = understood(er.id);
    return `<button class="chk" data-act="toggleUnderstood" data-id="${er.id}" aria-pressed="${u}" aria-label="${esc(er.title)}: ${u ? 'verstanden' : 'noch nicht verstanden'}" title="${u ? 'Verstanden – klicken nimmt den Haken weg' : 'Hat die Gruppe das verstanden?'}">${u ? '✓' : ''}</button>`;
  }

  function relationsHtml(e, opts) {
    let h = '';
    const add = (type, extra, label) => opts.compact ? '' :
      `<button class="btn ghost small" data-act="newEntry" data-type="${type}" ${extra} >+ ${esc(label || T[type].label)}</button>`;

    if (e.type === 'kapitel') {
      const kids = childrenOf(e.id);
      if (kids.length || !opts.compact) {
        h += `<section class="rel"><h3>Schauplätze & Szenen</h3>
          ${kids.length ? `<ul class="kids">${kids.map(k => `<li>${badge(k.type)} ${link(k)}${k.f.kurz ? ` <span class="muted">– ${esc(k.f.kurz)}</span>` : ''}</li>`).join('')}</ul>` : ''}
          <div class="rel-add">${add('ort', `data-parent="${e.id}"`)}${add('szene', `data-parent="${e.id}"`)}</div></section>`;
      }
    }
    if (e.type === 'nsc') {
      const sched = REL.schedule(IDX, e);
      const now = REL.locationAt(IDX, e, nowTime());
      h += `<section class="rel"><h3>Wo anzutreffen</h3>
        <p>${nowTime() ? `<span class="tag">${esc(nowTime())}</span> ` : ''}${now.loc ? link(now.loc) : '<span class="muted">unbekannt</span>'}${now.bySchedule ? ' <span class="muted small">laut Zeitplan</span>' : e.f.ort ? ' <span class="muted small">Standardort</span>' : ''}</p>
        ${sched.length ? `<ul class="timed">${sched.map(s => `<li class="${norm(s.time) === norm(nowTime()) ? 'now' : ''}"><b>${esc(s.time)}</b> ${s.loc ? link(s.loc) : `${mdInline(s.raw)} <span class="tag warn" title="Kein Schauplatz mit diesem Namen">?</span>`}</li>`).join('')}</ul>` : ''}
      </section>`;
    }
    if (e.type === 'nsc' || (e.type === 'gegenstand' && opts.compact && !opts.quick)) {
      const hints = where('hinweis', 'fundort', e.id);
      if (hints.length || !opts.compact) h += `<section class="rel"><h3>Hinweise ${e.type === 'nsc' ? 'von dieser Person' : 'an diesem Gegenstand'}</h3>${hints.map(x => hintCard(x, {})).join('')}<div class="rel-add">${add('hinweis', `data-fkey="fundort" data-fval="${e.id}"`, 'Hinweis')}</div></section>`;
    }
    if (e.type === 'nsc') {
      const items = where('gegenstand', 'fundort', e.id);
      if (items.length) h += `<section class="rel"><h3>Trägt bei sich</h3><ul class="kids">${items.map(i => `<li>${link(i)}</li>`).join('')}</ul></section>`;
    }
    if (e.type === 'erkenntnis') {
      const c = REL.insightCheck(IDX, e.id);
      const info = c.info;
      const fake = info.all.filter(x => x.f.art === 'falsche Fährte');
      h += `<section class="rel"><h3>Hinweise, die dahin führen <span class="cnt">${info.states.gefunden + info.states['erzählt']}/${info.real.length} gefunden</span></h3>
        <p class="srcsum">${sourceSummary(info)}${info.places.length ? ` <span class="muted small">– ${info.places.map(p => p.e ? `${link(p.e)} (${p.n})` : `ohne Schauplatz (${p.n})`).join(', ')}</span>` : ''}</p>
        ${!c.ok ? `<p class="warnline">${esc(c.problems.join(', '))}. Mit drei Hinweisen an verschiedenen Fundorten bleiben die Spieler nicht hängen.</p>` : ''}
        ${info.real.map(x => hintCard(x, { showSource: true })).join('')}
        ${fake.length ? `<h4 class="muted">Falsche Fährten</h4>${fake.map(x => hintCard(x, { showSource: true })).join('')}` : ''}
        <div class="rel-add">${add('hinweis', `data-fkey="erkenntnis" data-fval="${e.id}"`, 'Hinweis')}</div></section>`;
    }
    if (e.type === 'fraktion') {
      const mem = where('nsc', 'fraktion', e.id);
      if (mem.length || !opts.compact) h += `<section class="rel"><h3>Mitglieder</h3>${mem.length ? `<div class="cards">${mem.map(m => nscCard(m)).join('')}</div>` : ''}<div class="rel-add">${add('nsc', `data-fkey="fraktion" data-fval="${e.id}"`, 'Mitglied')}</div></section>`;
    }
    return h;
  }

  // Einträge, die auf dieser Seite schon vollständig stehen (fürs „Erwähnt in“ nicht noch einmal)
  function shownHere(e) {
    if (e.type === 'nsc' || e.type === 'gegenstand') return new Set(where('hinweis', 'fundort', e.id).map(x => x.id));
    if (e.type === 'erkenntnis') return new Set(where('hinweis', 'erkenntnis', e.id).map(x => x.id));
    return new Set();
  }
  function backlinksHtml(e, skip) {
    const set = IDX.back.get(e.id);
    if (!set || !set.size) return '';
    const items = [...set].filter(sid => !(skip && skip.has(sid))).map(sid => {
      if (sid === 'overview') return `<a href="#/a/${S.adv.id}">${badge('overview')} Überblick</a>`;
      if (sid.startsWith('session:')) {
        const s = S.adv.sessions.find(x => 'session:' + x.id === sid);
        return s ? `<a href="#/a/${S.adv.id}/s" data-act="openSession" data-sid="${s.id}">${badge('session')} ${esc(sessionName(s))}</a>` : '';
      }
      const src = byId(sid);
      return src ? `<a href="${hrefE(src)}" data-pv="${src.id}">${badge(src.type)} ${esc(entryLabel(src))}</a>` : '';
    }).filter(Boolean);
    if (!items.length) return '';
    return `<section class="rel back"><h3>Erwähnt in</h3><div class="backs">${items.join('')}</div></section>`;
  }

  function clockHtml(e, small) {
    const n = clamp(+e.f.segmente || 6, 2, 12);
    const k = clamp(REL.clockStand(S.adv, e), 0, n);
    const segs = Array.from({ length: n }, (_, i) => `<span class="seg ${i < k ? 'on' : ''}"></span>`).join('');
    return `<div class="clock ${k >= n ? 'full' : ''} ${small ? 'small' : ''}">
      <button class="btn ghost icon" data-act="clock" data-id="${e.id}" data-d="-1" title="Zurück">−</button>
      <div class="segs">${segs}</div>
      <button class="btn ghost icon" data-act="clock" data-id="${e.id}" data-d="1" title="Weiter">+</button>
      <span class="clock-n">${k}/${n}</span></div>`;
  }

  function tableLines(e) { return String(e.f.zeilen || '').split('\n').map(s => s.trim()).filter(Boolean); }
  function tableHtml(e) {
    const lines = tableLines(e);
    const r = S.rolls[e.id];
    if (!lines.length) return `<p class="muted">Noch keine Einträge.</p>`;
    return `<section class="fld"><h3>Einträge <button class="btn small" data-act="roll" data-id="${e.id}">Würfeln (1–${lines.length})</button></h3>
      <ol class="table-lines">${lines.map((l, i) => `<li class="${r && r.i === i ? 'hit' : ''}">${mdInline(l)}</li>`).join('')}</ol></section>`;
  }

  // ---------------- Liste ----------------
  function viewList(type) {
    const t = T[type];
    if (!t) return '<div class="page"><p>Unbekannt.</p></div>';
    const items = sortedOfType(type);
    const cols = t.fields.filter(f => SHORT.has(f.kind)).slice(0, 5);
    return `<div class="page wide">
      <header class="ehead"><div class="crumbs">Liste</div><div class="etitle">${badge(type)}<h1>${esc(t.plural)}</h1></div>
      <div class="eactions"><input class="filter" placeholder="Filtern…" data-input="filterList"><button class="btn" data-act="newEntry" data-type="${type}">+ ${esc(t.label)}</button></div></header>
      ${items.length ? `<table class="list"><thead><tr><th>Name</th>${cols.map(c => `<th>${esc(c.label)}</th>`).join('')}</tr></thead><tbody>
      ${items.map(e => `<tr data-q="${esc(norm(entryLabel(e) + ' ' + cols.map(c => e.f[c.key] || '').join(' ')))}"><td>${link(e)}</td>${cols.map(c => {
        const v = e.f[c.key];
        if (c.kind === 'bool') return `<td><button class="toggle ${v ? 'on' : ''}" data-act="toggleBool" data-id="${e.id}" data-key="${c.key}">${v ? 'ja' : 'nein'}</button></td>`;
        if (c.kind === 'ref') return `<td>${v ? link(byId(v)) : ''}</td>`;
        if (c.kind === 'refs') return `<td>${(Array.isArray(v) ? v : []).map(byId).filter(Boolean).map(x => link(x)).join(', ')}</td>`;
        if (c.kind === 'select') return `<td>${v ? `<span class="chip v-${norm(v).replace(/\s+/g, '-')}">${esc(v)}</span>` : ''}</td>`;
        return `<td>${v ? mdInline(v) : ''}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table>` : `<p class="muted empty">Noch keine ${esc(t.plural)}.</p>`}
    </div>`;
  }

  // ---------------- Fundstücke (Spielerinventar) ----------------
  // Gegenstand: inventar (im Spielerfenster unter „Fundstücke“), Hinweis mit Gegenstand als Quelle: handout
  // (Abschnitt dieses Fundstücks). Beides liegt im Spielstand; die Texte sind eigene öffentliche Felder.
  const pubTxt = v => typeof v === 'string' ? v.trim() : '';
  const inInv = id => stOf(id).inventar === true;
  const handoutOn = id => stOf(id).handout === true;
  const itemOfHint = h => { const g = byId(h && h.f.fundort); return g && g.type === 'gegenstand' ? g : null; };
  const secLabel = h => pubTxt(h.f.abschnitt) || 'ohne Überschrift';

  // Was die Spieler von einem Gegenstand sehen, als Liste von { on, text }:
  // „Nicht im Gruppeninventar · Vorderseite verborgen · Rückseite verborgen“
  function itemStatus(g) {
    const out = [{ on: inInv(g.id), text: inInv(g.id) ? 'Im Gruppeninventar' : 'Nicht im Gruppeninventar' }];
    for (const h of REL.itemSections(S.adv, g.id)) {
      if (!pubTxt(h.f.spielertext) && !handoutOn(h.id)) continue;
      const vis = REL.sectionShown(S.adv, h);
      out.push({ on: vis, text: `${secLabel(h)} ${vis ? 'sichtbar' : handoutOn(h.id) ? 'freigegeben, wartet auf den Gegenstand' : 'verborgen'}` });
    }
    return out;
  }
  function invBtn(g, small) {
    const on = inInv(g.id), ok = REL.itemPublic(S.adv, g);
    const tip = !ok && !on ? 'Erst einen Namen für die Spieler eintragen'
      : on ? 'Die Spieler sehen dieses Fundstück im Spielerfenster – klicken nimmt es wieder heraus'
      : 'Spielerfreigabe: Name, Illustration und Spielerbeschreibung erscheinen im Spielerfenster unter „Fundstücke“. Abschnitte bleiben verborgen.';
    return `<button class="pubbtn ${on ? 'on' : ''} ${small ? 'small' : ''}" data-act="invToggle" data-id="${g.id}" aria-pressed="${on}" title="${esc(tip)}" ${!ok && !on ? 'disabled' : ''}>${on ? EYE + 'Im Gruppeninventar' : EYE_OFF + 'Ins Gruppeninventar geben'}</button>`;
  }
  function handoutBtn(h) {
    const g = itemOfHint(h); if (!g) return '';
    const on = handoutOn(h.id), has = !!pubTxt(h.f.spielertext);
    const vis = REL.sectionShown(S.adv, h);
    const sec = pubTxt(h.f.abschnitt) || 'Abschnitt';
    const label = on ? (vis ? `${sec} sichtbar` : `${sec} freigegeben – Gegenstand verborgen`) : `${sec} zeigen`;
    const tip = !has && !on ? 'Noch kein Text für die Spieler – im Hinweis unter „Text für die Spieler“ eintragen'
      : on ? 'Klicken nimmt nur diesen Abschnitt aus dem Spielerfenster; der Fortschritt im Spiel bleibt'
      : `Spielerfreigabe: Abschnitt „${secLabel(h)}“ von „${pubTxt(g.f.spielername) || g.title}“ im Spielerfenster zeigen. Der Fortschritt im Spiel bleibt unverändert.`;
    return `<button class="pubbtn ${on ? 'on' : ''} ${on && !vis ? 'wait' : ''}" data-act="handoutToggle" data-id="${h.id}" aria-pressed="${on}" title="${esc(tip)}" ${!has && !on ? 'disabled' : ''}>${on ? EYE : EYE_OFF}${esc(label)}</button>`;
  }

  // Wie die Spieler das Fundstück sehen würden. all: alle vorbereiteten Abschnitte, sonst nur das Freigegebene
  function previewItem(g, all) {
    if (!all) return REL.playerItems(S.adv).fundstuecke.find(x => x.id === REL.publicKey(g.id)) || null;
    return {
      id: REL.publicKey(g.id), name: pubTxt(g.f.spielername) || '(kein Name für die Spieler)',
      ...(g.f.spielerbild ? { bild: g.f.spielerbild } : {}), text: pubTxt(g.f.spielertext),
      abschnitte: REL.itemSections(S.adv, g.id).filter(h => pubTxt(h.f.spielertext)).map(h => ({ id: REL.publicKey(h.id), titel: pubTxt(h.f.abschnitt), text: pubTxt(h.f.spielertext), _h: h }))
    };
  }

  // Gegenstandsseite: der Spielerbereich als eine Einheit – Illustration, Name, Beschreibung, Freigabestand –
  // und darunter jeder Hinweis an diesem Gegenstand genau einmal (als Abschnitt mit Fortschritt und Freigabe).
  function itemPanel(g) {
    const secs = REL.itemSections(S.adv, g.id);
    const name = pubTxt(g.f.spielername), desc = pubTxt(g.f.spielertext);
    const ph = FUNDSTUECKE.placeholders(desc);
    return `<section class="fsl" aria-label="Für die Spieler">
      <header class="fsl-head"><h3>Für die Spieler</h3><span class="pubsum" aria-label="Freigabestand">${itemStatus(g).map(x => pubTag(x.on, x.text)).join('')}</span></header>
      <div class="fsl-grid">
        <figure class="fsl-art">${g.f.spielerbild ? `<span class="fsl-img"><img src="${mediaUrl(g.f.spielerbild)}" alt="Illustration für die Spieler" data-fs-img></span>` : '<span class="fsl-img fs-none muted small">Keine Illustration – die Spieler sehen eine ruhige Ersatzdarstellung.</span>'}
          <figcaption class="fsl-imgbar"><button class="btn ghost small" data-act="itemImage" data-id="${g.id}" title="Gibt nichts frei">${g.f.spielerbild ? 'Illustration ersetzen …' : 'Illustration wählen …'}</button>${g.f.spielerbild ? `<button class="btn ghost small" data-act="itemImageDel" data-id="${g.id}" title="Gibt nichts frei; die Bilddatei bleibt im Datenordner">Entfernen</button>` : ''}</figcaption></figure>
        <div class="fsl-main">
          <div class="fsl-name">${name ? `<span class="lbl">Name</span><b>${esc(name)}</b>` : '<span class="warnline">Kein Name für die Spieler – ohne Namen kann der Gegenstand nicht ins Gruppeninventar.</span>'}</div>
          <div class="fsl-desc"><span class="lbl">Beschreibung</span>${ph.length ? ` <span class="tag warn">offen: ${esc(ph.join(', '))}</span>` : ''}${desc ? `<div class="fs-mini">${FUNDSTUECKE.textHtml(desc, { mark: true })}</div>` : '<span class="muted">keine</span>'}</div>
          <div class="fsl-acts">${invBtn(g)}<button class="btn" data-act="itemPreview" data-id="${g.id}" title="Zeigt nur an, gibt nichts frei">Spielervorschau</button><button class="btn ghost" data-act="editEntry" data-id="${g.id}">Name und Beschreibung bearbeiten</button></div>
        </div>
      </div>
      <div class="fsl-secs">
        <h4>Abschnitte und Hinweise an diesem Gegenstand <span class="cnt">${secs.length || ''}</span></h4>
        <p class="muted small">Jeder Hinweis mit diesem Gegenstand als Quelle. Hat er einen Text für die Spieler, lässt er sich einzeln als Abschnitt zeigen – zuerst muss der Gegenstand im Gruppeninventar sein.</p>
        ${secs.map(h => hintCard(h, { section: true })).join('')}
        <div class="rel-add"><button class="btn ghost small" data-act="newEntry" data-type="hinweis" data-fkey="fundort" data-fval="${g.id}">+ Abschnitt / Hinweis</button></div>
      </div></section>`;
  }
  // Hinweisseite: zu welchem Fundstück der Abschnitt gehört
  function handoutLine(h) {
    const g = itemOfHint(h); if (!g) return '';
    return `<div class="placebar fsl-line"><span class="muted small">Abschnitt „${esc(secLabel(h))}“ von ${link(g)}</span>${handoutBtn(h)}</div>`;
  }

  function itemPreviewModal(id, mode) {
    const g = byId(id); if (!g) return;
    mode = mode || 'jetzt';
    const it = previewItem(g, mode === 'alles');
    const body = it ? `${FUNDSTUECKE.detailHtml(it, { back: false, mark: true, partNote: mode === 'alles' ? a => ` <span class="tag ${REL.sectionShown(S.adv, a._h) ? 'ok' : ''}">${REL.sectionShown(S.adv, a._h) ? 'sichtbar' : handoutOn(a._h.id) ? 'freigegeben, Gegenstand verborgen' : 'verborgen'}</span>` : null })}`
      : '<p class="fs-empty">Die Spieler sehen dieses Fundstück noch nicht – es ist nicht im Gruppeninventar.</p>';
    modal(`<h2>Spielervorschau</h2>
      <div class="pv-mode" role="tablist" aria-label="Was zeigen?">
        <button role="tab" aria-selected="${mode === 'jetzt'}" class="${mode === 'jetzt' ? 'on' : ''}" data-act="itemPreview" data-id="${id}" data-mode="jetzt"><b>Jetzt sichtbar</b><small>genau das, was das Spielerfenster gerade bekommt</small></button>
        <button role="tab" aria-selected="${mode === 'alles'}" class="${mode === 'alles' ? 'on' : ''}" data-act="itemPreview" data-id="${id}" data-mode="alles"><b>Alles Vorbereitete</b><small>auch verborgene Abschnitte – so sähe es nach vollständiger Freigabe aus</small></button>
      </div>
      <p class="muted small">Nur eine Vorschau – sie gibt nichts frei. Gelb markiert: offene Angaben, die vorher geklärt werden sollten.</p>
      <div class="fs-scope fs-preview ${mode === 'alles' ? 'all' : ''}">${mode === 'alles' ? '<div class="pv-stamp">Vorschau · nicht alles davon ist freigegeben</div>' : ''}${body}</div>
      <div class="ed-bar"><button class="btn" data-act="closeModal">Schließen</button></div>`, 'wide');
    FUNDSTUECKE.fixImages($('#modal'));
  }

  async function invToggle(id) {
    const g = byId(id); if (!g) return;
    if (inInv(id)) {
      await setState(id, { inventar: null }).catch(() => {});
      toast(`„${esc(pubTxt(g.f.spielername) || g.title)}“ aus dem Gruppeninventar genommen. Freigegebene Abschnitte bleiben markiert und erscheinen erst wieder mit dem Gegenstand.`);
      return;
    }
    if (!REL.itemPublic(S.adv, g)) { toast('Erst einen Namen für die Spieler eintragen.', 'warn'); return; }
    await setState(id, { inventar: true }).catch(() => {});
    toast(`„${esc(pubTxt(g.f.spielername))}“ ist im Gruppeninventar. Abschnitte bleiben verborgen, bis du sie einzeln zeigst.`);
  }
  async function handoutToggle(id) {
    const h = byId(id); const g = itemOfHint(h); if (!h || !g) return;
    if (handoutOn(id)) {
      await setState(id, { handout: null }).catch(() => {});
      toast(`Abschnitt „${esc(secLabel(h))}“ im Spielerfenster verborgen. Der Fortschritt im Spiel bleibt unverändert.`);
      return;
    }
    if (!pubTxt(h.f.spielertext)) { toast('Kein Text für die Spieler eingetragen.', 'warn'); return; }
    const ph = FUNDSTUECKE.placeholders(h.f.spielertext);
    const needItem = !inInv(g.id);
    if (needItem || ph.length) {
      // Rückfrage: Gegenstand mit freigeben und/oder offene Angaben
      const ok = REL.itemPublic(S.adv, g);
      modal(`<h2>„${esc(secLabel(h))}“ im Spielerfenster zeigen?</h2>
        ${ph.length ? `<p class="warnline">Enthält noch offene Angaben: ${esc(ph.join(', '))}. Die Spieler würden die Klammern lesen.</p>` : ''}
        ${needItem ? (ok ? `<p>Der Gegenstand „${esc(pubTxt(g.f.spielername))}“ ist noch nicht im Gruppeninventar. <b>Er kommt mit hinein</b> (Name, Illustration, Beschreibung) – sonst sähen die Spieler den Abschnitt nicht. Andere Abschnitte bleiben verborgen.</p>`
          : '<p class="err">Der Gegenstand hat noch keinen Namen für die Spieler und kann deshalb nicht ins Gruppeninventar. Nichts wurde freigegeben.</p>') : ''}
        <div class="fs-scope fs-preview"><section class="fs-part">${pubTxt(h.f.abschnitt) ? `<h3>${esc(h.f.abschnitt)}</h3>` : ''}<div class="fs-text">${FUNDSTUECKE.textHtml(h.f.spielertext, { mark: true })}</div></section></div>
        ${hintState(id) !== 'erzählt' ? '<label class="small fsl-chk"><input type="checkbox" id="ho-told"> Im Spiel zugleich als „erzählt“ markieren <span class="muted">(Fortschritt, unabhängig von der Freigabe)</span></label>' : ''}
        <div class="ed-bar">${needItem && !ok ? '' : `<button class="btn primary" data-act="handoutApply" data-id="${id}">${needItem ? 'Ins Gruppeninventar geben und „' + esc(secLabel(h)) + '“ zeigen' : 'Trotzdem zeigen'}</button>`}<button class="btn" data-act="closeModal">Abbrechen</button></div>`);
      return;
    }
    await handoutApply(id, false);
  }
  async function handoutApply(id, told) {
    const h = byId(id); const g = itemOfHint(h); if (!h || !g) return;
    const ch = { [id]: { handout: true, ...(told ? { zustand: 'erzählt' } : {}) } };
    if (!inInv(g.id)) ch[g.id] = { inventar: true };
    try { await setStates(ch); } catch { return; }
    toast(`Abschnitt „${esc(secLabel(h))}“ ist im Spielerfenster sichtbar.${!told && hintState(id) !== 'erzählt' ? ` <button class="btn small" data-act="hintState" data-id="${id}" data-s="erzählt">Auch als erzählt markieren</button>` : ''}`, '', 8000);
  }
  async function itemImage(id) {
    const file = await chooseFile(); if (!file) return;
    let d, t, body = file;
    try { d = await decodeImage(file); t = SYMBOLBOGEN.transparency(d.data, d.w, d.h); } catch (err) { toast(esc(err.message), 'bad'); return; }
    // Transparente Illustration auf ihren Inhalt zuschneiden; deckende Bilder bleiben, wie sie sind
    const b = t.verdict === 'kein' ? null : SYMBOLBOGEN.contentBox(d.data, d.w, d.h);
    if (b && (b.w < d.w || b.h < d.h)) {
      const c = document.createElement('canvas'); c.width = b.w; c.height = b.h;
      c.getContext('2d').drawImage(d.cv, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
      body = await new Promise(ok => c.toBlob(ok, 'image/png'));
    }
    let datei;
    try { datei = await uploadMedia(body); } catch (err) { toast('Bild nicht gespeichert: ' + esc(err.message), 'bad'); return; }
    try { await setField(id, 'spielerbild', datei); toast('Illustration gespeichert.'); } catch { /* Meldung kommt von safe() */ }
  }
  async function itemImageDel(id) {
    const g = byId(id); if (!g || !confirm('Illustration entfernen? Die Bilddatei bleibt im Datenordner.')) return;
    const upd = clone(g); delete upd.f.spielerbild;
    try { await safe(putEntry(upd, g)); render(); } catch { /* gemeldet */ }
  }

  // ---------------- Karten ----------------
  // Zwei Modi: „Spielen“ (Klick blendet Markierungen für die Spieler ein/aus) und
  // „Markierungen bearbeiten“ (Klick setzt neue, Ziehen verschiebt, Auswahl zeigt die Einstellungen).
  const SICHT_LABEL = { bekannt: 'wenn der Ort bekannt ist', manuell: 'wenn ich sie freigebe', immer: 'immer' };
  const mapZoom = id => clamp(+ls.get('sl.mapzoom.' + id, 100) || 100, 50, 400);
  const markersOf = k => Array.isArray(k.f.marker) ? k.f.marker : [];
  const symbolsOf = k => Array.isArray(k.f.symbole) ? k.f.symbole : [];
  const mediaUrl = datei => '/api/medien/' + encodeURIComponent(datei);
  // Eigenes Bildsymbol oder eingebautes Symbol
  const mkIconHtml = m => m.bild ? `<img class="mk-img" src="${mediaUrl(m.bild)}" alt="" draggable="false">` : KARTENSYMBOLE.svg(m.icon);

  const symSize = k => Number.isFinite(k.f.symbolgroesse) ? k.f.symbolgroesse : SCHEMA.SYMBOL_SIZE;

  function mapHtml(k) {
    const edit = S.mapEdit === k.id;
    const shown = REL.shownMap(S.adv) === k;
    const list = markersOf(k);
    const placed = list.filter(REL.markerPlaced);
    const unplaced = list.filter(m => !REL.markerPlaced(m));
    const sel = edit ? list.find(m => m.id === S.mapSel) : null;
    const z = mapZoom(k.id);
    let h = `<section class="map ${edit ? 'editing' : ''}" data-map="${k.id}">
      <div class="mapbar">
        <span class="hstate mapmode" role="group" aria-label="Modus">
          <button class="${edit ? '' : 'on'}" aria-pressed="${!edit}" data-act="mapMode" data-id="${k.id}" data-edit="" title="Klick auf eine Markierung blendet sie für die Spieler ein oder aus">Spielmodus: zeigen</button>
          <button class="${edit ? 'on' : ''}" aria-pressed="${edit}" data-act="mapMode" data-id="${k.id}" data-edit="1" title="Platzieren, verschieben, Symbole wählen – gibt nichts für die Spieler frei">Bearbeiten: platzieren</button>
        </span>
        <button class="btn small" data-act="mapImage" data-id="${k.id}">${k.f.bild ? 'Bild ersetzen …' : 'Kartenbild wählen …'}</button>
        <span class="grow"></span>
        <span class="zoom"><button class="btn ghost small icon" data-act="mapZoom" data-id="${k.id}" data-d="-25" title="Verkleinern">−</button><button class="btn ghost small" data-act="mapZoom" data-id="${k.id}" data-d="0" title="Ganze Breite">${z} %</button><button class="btn ghost small icon" data-act="mapZoom" data-id="${k.id}" data-d="25" title="Vergrößern">+</button></span>
        <button class="btn small ${shown ? 'on' : ''}" data-act="mapShow" data-id="${k.id}" title="Diese Karte im Spielerfenster zeigen">${shown ? '● Spieler sehen diese Karte' : 'Den Spielern zeigen'}</button>
        <button class="btn small primary" data-act="mapWindow" title="Eigenes Fenster für die Spieler – auf den zweiten Bildschirm ziehen, dann Vollbild (F)">Spielerfenster ↗</button>
      </div>
      <p class="maphint muted small">${edit
        ? (sel ? `<b>„${esc(REL.markerName(S.adv, sel))}“ ist ausgewählt.</b> ${REL.markerPlaced(sel) ? 'Klick auf die Karte versetzt die Markierung dorthin, oder mit der Maus ziehen.' : 'Klick auf die Karte setzt sie dorthin.'} Platzieren und Symbolwechsel geben nichts für die Spieler frei.`
          : 'Ort aus „Noch zu platzieren“ wählen und auf die Karte klicken – oder ihn direkt auf die Karte ziehen. Gesetzte Markierungen lassen sich ziehen; ein Klick wählt sie aus. Platzieren gibt nichts für die Spieler frei.')
        : '<b>Spielmodus:</b> Ein Klick auf eine Markierung zeigt sie den Spielern oder verbirgt sie wieder. Ist sie an „wenn der Ort bekannt ist“ gekoppelt, schaltet derselbe Klick den Ort auf „bekannt“ (und umgekehrt). Durchscheinende, gestrichelte Markierungen sehen die Spieler nicht.'}</p>`;
    let stage;
    if (!k.f.bild) {
      stage = `<div class="mapempty"><p>Noch kein Kartenbild.</p><button class="btn primary" data-act="mapImage" data-id="${k.id}">Kartenbild wählen …</button><p class="muted small">PNG, JPG, WebP oder GIF, höchstens 40 MB. Das Bild wird im Datenordner abgelegt, nicht im Abenteuer selbst.</p></div>`;
    } else {
      stage = `<div class="mapview"><div class="mapstage" data-map="${k.id}" style="width:${z}%;--sym:${symSize(k)}"><img src="/api/medien/${encodeURIComponent(k.f.bild)}" alt="" draggable="false">
        ${placed.map(m => {
          const on = REL.markerShown(S.adv, k, m);
          return `<button class="gmk ${on ? 'on' : 'off'} ${m.bild ? 'img' : ''} ${sel && sel.id === m.id ? 'sel' : ''}" data-mid="${m.id}" ${edit ? '' : `data-act="mapToggle" data-id="${k.id}"`} style="left:${m.x * 100}%;top:${m.y * 100}%" title="${esc(REL.markerName(S.adv, m))} – ${on ? 'für die Spieler sichtbar' : 'für die Spieler verborgen'}${edit ? ' · ziehen zum Verschieben' : on ? ' · Klick: verbergen' : ' · Klick: den Spielern zeigen'}" aria-label="${esc(REL.markerName(S.adv, m))}: ${on ? 'für die Spieler sichtbar' : 'für die Spieler verborgen'}"><span class="gmk-n">${esc(REL.markerName(S.adv, m))}</span><span class="gmk-p ${m.bild ? 'img' : ''}">${mkIconHtml(m)}</span></button>`;
        }).join('')}
      </div></div>`;
    }
    if (edit) {
      // Bearbeiten: Karte links, rechts „Noch zu platzieren“ und die Einstellungen der Auswahl
      const free = ['ort', 'szene'].flatMap(rt => sortedOfType(rt)).filter(x => !list.some(m => m.ort === x.id));
      h += `<div class="mapedit">${stage}<aside class="mapside">
        <div class="unpl"><h3>Noch zu platzieren <span class="cnt">${unplaced.length || ''}</span></h3>
          ${unplaced.length ? `<ul>${unplaced.map(m => `<li><button class="unpl-i ${sel && sel.id === m.id ? 'sel' : ''}" data-mid="${m.id}" data-map="${k.id}" title="Auswählen, dann auf die Karte klicken – oder direkt auf die Karte ziehen"><span class="mk-i ${m.bild ? 'img' : ''}">${mkIconHtml(m)}</span><span>${esc(REL.markerName(S.adv, m))}</span>${m.bild ? '' : '<small class="muted">ohne Bildsymbol</small>'}</button></li>`).join('')}</ul>`
            : `<p class="muted small">${list.length ? 'Alle Orte stehen auf der Karte.' : 'Noch keine Orte.'}</p>`}
          <label class="fi"><span>Schauplatz hinzufügen</span><select data-change="mkAdd" data-id="${k.id}"><option value="">– Schauplatz wählen –</option>${free.map(x => `<option value="${x.id}">${esc(entryLabel(x))}</option>`).join('')}<option value="-">Markierung ohne Schauplatz</option></select></label>
        </div>
        ${sel ? markerForm(k, sel) : ''}
        ${k.f.bild ? `<label class="fi symsize"><span>Größe der Bildsymbole <b data-symsize-out>${String(symSize(k)).replace('.', ',')} %</b> der Kartenbreite</span><input type="range" min="1" max="15" step="0.5" value="${symSize(k)}" data-input="symSizeLive" data-change="symSize" data-id="${k.id}"></label>` : ''}
      </aside></div>`;
    } else h += stage;
    h += `<div class="mklist"><h3>Markierungen <span class="cnt">${placed.filter(m => REL.markerShown(S.adv, k, m)).length}/${list.length} sichtbar</span></h3>
      ${list.length ? `<ul>${list.map(m => {
        const on = REL.markerShown(S.adv, k, m);
        const o = byId(m.ort);
        const pl = REL.markerPlaced(m);
        return `<li class="${sel && sel.id === m.id ? 'sel' : ''}"><span class="mk-i ${m.bild ? 'img' : ''}">${mkIconHtml(m)}</span>
          <span class="mk-t">${edit ? `<a href="#" data-act="mapSelect" data-id="${k.id}" data-mid="${m.id}">${esc(REL.markerName(S.adv, m))}</a>` : o && !m.name ? link(o) : esc(REL.markerName(S.adv, m))}
          ${o && (edit || m.name) ? ` <span class="muted small">→ ${link(o)}</span>` : ''} <span class="muted small">· sichtbar ${esc(SICHT_LABEL[m.sicht] || '')}</span>${pl ? '' : ' <span class="tag">noch nicht platziert</span>'}${m.bild ? '' : ' <span class="tag">Standardsymbol</span>'}</span>
          <button class="toggle ${on ? 'on' : ''}" data-act="mapToggle" data-id="${k.id}" data-mid="${m.id}" aria-pressed="${on}" ${m.sicht === 'immer' ? 'disabled title="Immer sichtbar – in der Bearbeitung änderbar"' : ''}>${on ? (pl ? 'Für Spieler sichtbar' : 'Freigegeben, noch nicht platziert') : 'Für Spieler verborgen'}</button></li>`;
      }).join('')}</ul>` : `<p class="muted small">Noch keine. Wechsle zu „Markierungen bearbeiten“ und füge einen Schauplatz hinzu.</p>`}</div>`;
    if (edit || symbolsOf(k).length) h += symbolsHtml(k, edit);
    return h + '</section>';
  }

  function markerForm(k, m) {
    const places = ['ort', 'szene'].map(rt => {
      const items = sortedOfType(rt);
      return items.length ? `<optgroup label="${esc(T[rt].plural)}">${items.map(x => `<option value="${x.id}" ${x.id === m.ort ? 'selected' : ''}>${esc(entryLabel(x))}</option>`).join('')}</optgroup>` : '';
    }).join('');
    const o = byId(m.ort);
    const syms = symbolsOf(k);
    return `<div class="mkform" data-map="${k.id}" data-mid="${m.id}">
      <h3>${esc(REL.markerName(S.adv, m))}</h3>
      <p class="muted small">${REL.markerPlaced(m) ? 'Steht auf der Karte. Klick auf die Karte versetzt sie, oder ziehen.' : '<b>Noch nicht platziert:</b> auf die Karte klicken.'}</p>
      <div class="fi"><span>Bildsymbol</span>
        ${syms.length ? `<div class="iconpick imgs">${syms.map(sy => `<button type="button" class="${m.bild === sy.datei ? 'on' : ''}" data-act="mkSym" data-datei="${esc(sy.datei)}" title="${esc(sy.name)}"><img src="${mediaUrl(sy.datei)}" alt=""><small>${esc(sy.name)}</small></button>`).join('')}</div>`
          : '<p class="muted small">Noch keine Bildsymbole – unten unter „Eigene Symbole“ hochladen oder einen Symbolbogen zerlegen.</p>'}
      </div>
      <details class="mk-std" ${m.bild ? '' : 'open'}><summary class="small">Standardsymbol${m.bild ? ' statt Bild' : ''}</summary>
        <div class="iconpick">${SCHEMA.MARKER_ICONS.map(i => `<button type="button" class="${!m.bild && i === m.icon ? 'on' : ''}" data-act="mkIcon" data-icon="${i}" title="${esc(KARTENSYMBOLE.ICONS[i].label)}">${KARTENSYMBOLE.svg(i)}</button>`).join('')}</div></details>
      <label class="fi"><span>Schauplatz</span><select data-change="mkSet" data-k="ort"><option value="">– keiner –</option>${places}</select></label>
      <label class="fi"><span>Name auf der Karte</span><input type="text" data-change="mkSet" data-k="name" value="${esc(m.name || '')}" placeholder="${esc(o ? o.title : 'Name')}"></label>
      <label class="fi"><span>Für die Spieler sichtbar</span><select data-change="mkSet" data-k="sicht">${SCHEMA.MARKER_SICHT.filter(s => s !== 'bekannt' || m.ort).map(s => `<option value="${s}" ${s === m.sicht ? 'selected' : ''}>${esc(SICHT_LABEL[s])}</option>`).join('')}</select></label>
      <div class="mkform-bar">${REL.markerPlaced(m) ? '<button type="button" class="btn ghost small" data-act="mkUnplace">Von der Karte nehmen</button>' : ''}<button type="button" class="btn ghost small danger" data-act="mkDel">Löschen</button><button type="button" class="btn small" data-act="mapSelect" data-id="${k.id}" data-mid="">Fertig</button></div>
    </div>`;
  }

  // Eigene Symbole der Karte: Liste mit Namen, Hochladen, Symbolbogen zerlegen
  function symbolsHtml(k, edit) {
    const syms = symbolsOf(k);
    const used = new Set(markersOf(k).map(m => m.bild).filter(Boolean));
    return `<div class="symlist"><h3>Eigene Symbole <span class="cnt">${syms.length || ''}</span></h3>
      ${syms.length ? `<ul>${syms.map(sy => `<li><span class="sym-i"><img src="${mediaUrl(sy.datei)}" alt=""></span>
        ${edit ? `<input type="text" value="${esc(sy.name)}" data-change="symName" data-id="${k.id}" data-sid="${sy.id}" aria-label="Name des Symbols">` : `<span>${esc(sy.name)}</span>`}
        <span class="muted small">${used.has(sy.datei) ? markersOf(k).filter(m => m.bild === sy.datei).length + '× benutzt' : 'unbenutzt'}</span>
        ${edit ? `<button class="btn ghost small" data-act="symDel" data-id="${k.id}" data-sid="${sy.id}" ${used.has(sy.datei) ? 'disabled title="Wird von Markierungen benutzt"' : ''}>entfernen</button>` : ''}</li>`).join('')}</ul>`
        : '<p class="muted small">Noch keine. Eigene Symbole ersetzen auf der Karte den runden Standardmarker; der Name steht darüber.</p>'}
      ${edit ? `<div class="symbar"><button class="btn small" data-act="symUpload" data-id="${k.id}">Bildsymbol hochladen …</button><button class="btn small" data-act="symSheet" data-id="${k.id}">Symbolbogen zerlegen …</button>
        <span class="muted small">Am besten PNG mit transparentem Hintergrund.</span></div>` : ''}</div>`;
  }

  // Datei oder Blob in die Medienverwaltung hochladen → Dateiname
  async function uploadMedia(body) {
    SAVE.pending++; showSave();
    try {
      const res = await fetch('/api/medien', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream', 'X-Client': clientId }, body });
      const r = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(r.error || 'Fehler ' + res.status);
      return r.datei;
    } finally { SAVE.pending--; showSave(); }
  }
  function chooseFile(accept) {
    return new Promise(resolve => {
      const inp = document.createElement('input');
      inp.type = 'file'; inp.accept = accept || 'image/png,image/jpeg,image/webp,image/gif';
      inp.onchange = () => resolve(inp.files[0] || null);
      inp.click();
    });
  }
  // Bild in ein Canvas laden, um Transparenz zu prüfen und Ausschnitte zu bilden
  async function decodeImage(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error('Bild nicht lesbar')); i.src = url; });
      const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
      const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0);
      return { cv, data: cx.getImageData(0, 0, cv.width, cv.height).data, w: cv.width, h: cv.height };
    } finally { URL.revokeObjectURL(url); }
  }
  const TRANS_TEXT = {
    ok: 'Transparenter Hintergrund erkannt.',
    wenig: 'Nur wenig Transparenz – Ecken oder Hintergrund sind teilweise deckend.',
    kein: 'Kein transparenter Hintergrund: Das Bild ist vollständig deckend (z. B. schwarzer oder weißer Grund).'
  };
  async function addSymbols(kid, items) {
    return saveMapField(kid, 'symbole', list => [...list, ...items.map(it => ({ id: rid(), name: it.name, datei: it.datei }))]);
  }
  async function symUpload(kid) {
    const file = await chooseFile(); if (!file) return;
    let t, d;
    try { d = await decodeImage(file); t = SYMBOLBOGEN.transparency(d.data, d.w, d.h); }
    catch (err) { toast(esc(err.message), 'bad'); return; }
    if (t.verdict !== 'ok' && !confirm(TRANS_TEXT[t.verdict] + '\n\nTrotzdem als Symbol verwenden?')) return;
    // Leere durchsichtige Ränder abschneiden, damit das Symbol auf der Karte nicht unnötig klein wirkt
    let body = file;
    const b = t.verdict === 'kein' ? null : SYMBOLBOGEN.contentBox(d.data, d.w, d.h);
    if (b && (b.w < d.w || b.h < d.h)) {
      const c = document.createElement('canvas'); c.width = b.w; c.height = b.h;
      c.getContext('2d').drawImage(d.cv, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h);
      body = await new Promise(ok => c.toBlob(ok, 'image/png'));
    }
    let datei;
    try { datei = await uploadMedia(body); } catch (err) { toast('Bild nicht gespeichert: ' + esc(err.message), 'bad'); return; }
    const name = file.name.replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 60) || 'Symbol';
    if (await addSymbols(kid, [{ name, datei }])) toast(`Symbol „${esc(name)}“ gespeichert. ${esc(TRANS_TEXT[t.verdict])}`);
  }
  // Symbolbogen: Motive finden, Vorschau mit Namen, dann einzeln hochladen. Das Original bleibt unverändert.
  async function symSheet(kid) {
    const file = await chooseFile('image/png,image/webp,image/gif'); if (!file) return;
    let d;
    try { d = await decodeImage(file); } catch (err) { toast(esc(err.message), 'bad'); return; }
    const t = SYMBOLBOGEN.transparency(d.data, d.w, d.h);
    S.sheet = { kid, d, t, gap: SYMBOLBOGEN.DEFAULT_GAP, file: file.name, names: {}, skip: {} };
    if (t.verdict === 'kein') {
      modal(`<h2>Symbolbogen zerlegen</h2><p class="err">${esc(TRANS_TEXT.kein)}</p>
        <p>Die Motive lassen sich nur an durchsichtigen Zwischenräumen sicher trennen. Bitte die PNG-Fassung mit transparentem Hintergrund verwenden. Nichts wurde gespeichert.</p>
        <div class="ed-bar"><button class="btn" data-act="closeModal">Schließen</button></div>`);
      return;
    }
    sheetRender();
  }
  const SHEET_GAPS = [0, 0.25, 0.5, 1, 2, 4, 8];
  // Ausschnitt i als Canvas, nur mit den Pixeln dieses Motivs (Nachbarn werden durchsichtig)
  function sheetCanvas(sh, i) {
    const p = sh.parts[i];
    const c = document.createElement('canvas'); c.width = p.w; c.height = p.h;
    c.getContext('2d').putImageData(new ImageData(SYMBOLBOGEN.cutPart(sh.d.data, sh.d.w, sh.d.h, sh.parts, i), p.w, p.h), 0, 0);
    return c;
  }
  function sheetRender() {
    const sh = S.sheet; if (!sh) return;
    sh.parts = SYMBOLBOGEN.findParts(sh.d.data, sh.d.w, sh.d.h, { gap: sh.gap });
    const prev = sh.parts.map((p, i) => {
      const c = sheetCanvas(sh, i);
      return `<div class="sheet-p ${sh.skip[i] ? 'skip' : ''}"><div class="sheet-img"><img src="${c.toDataURL('image/png')}" alt=""></div>
        <input type="text" value="${esc(sh.names[i] ?? 'Symbol ' + (i + 1))}" data-input="sheetName" data-i="${i}" aria-label="Name">
        <span class="muted small">${p.w} × ${p.h} px</span>
        ${p.touches ? '<span class="tag warn" title="Das Motiv reicht bis an den Bildrand – vielleicht ist es schon im Original angeschnitten">Rand prüfen</span>' : ''}
        <label class="small"><input type="checkbox" data-change="sheetSkip" data-i="${i}" ${sh.skip[i] ? '' : 'checked'}> übernehmen</label></div>`;
    }).join('');
    modal(`<h2>Symbolbogen zerlegen</h2>
      <p class="muted small">${esc(sh.file)} · ${sh.d.w} × ${sh.d.h} px · ${esc(TRANS_TEXT[sh.t.verdict])} ${Math.round(sh.t.share * 100)} % durchsichtig.</p>
      <p>${sh.parts.length} Motive gefunden, von links nach rechts. Jedes wird freigestellt als eigene transparente PNG-Datei gespeichert, ohne Teile der Nachbarmotive; das Original bleibt unverändert. Zu viele Teile: „weiter zusammenfassen“. Zwei Motive in einem Ausschnitt: „enger trennen“.</p>
      <div class="sheet-bar"><button class="btn small" data-act="sheetGap" data-d="-1">enger trennen</button><span class="muted small">Abstand ${sh.gap} %</span><button class="btn small" data-act="sheetGap" data-d="1">weiter zusammenfassen</button></div>
      <div class="sheet-grid">${prev || '<p class="muted">Keine Motive gefunden.</p>'}</div>
      <div class="ed-bar"><button class="btn primary" data-act="sheetApply" ${sh.parts.length ? '' : 'disabled'}>Als Symbole speichern</button><button class="btn" data-act="closeModal">Abbrechen</button></div>`, 'wide');
  }
  async function sheetApply() {
    const sh = S.sheet; if (!sh) return;
    const items = [];
    try {
      for (const [i, p] of sh.parts.entries()) {
        if (sh.skip[i]) continue;
        const c = sheetCanvas(sh, i);
        const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
        items.push({ name: String(sh.names[i] ?? 'Symbol ' + (i + 1)).trim().slice(0, 60) || 'Symbol ' + (i + 1), datei: await uploadMedia(blob) });
      }
    } catch (err) { toast('Nicht gespeichert: ' + esc(err.message), 'bad'); return; }
    if (!items.length) return;
    closeModal();
    if (await addSymbols(sh.kid, items)) toast(`${items.length} Symbole gespeichert.`);
    S.sheet = null;
  }

  // Feld einer Karte ändern: ganzes Feld mit Ausgangsstand an den Server (Konflikte werden gemeldet)
  function saveMarkers(kid, fn) { return saveMapField(kid, 'marker', fn); }
  async function saveMapField(kid, key, fn) {
    const k = byId(kid); if (!k) return false;
    const upd = clone(k);
    upd.f[key] = fn(clone(key === 'marker' ? markersOf(k) : symbolsOf(k)));
    try { await putEntry(upd, k); }
    catch (err) {
      toast((err.status === 409 ? 'Die Karte wurde inzwischen anders geändert – neu geladen. ' : 'Nicht gespeichert: ') + esc(err.message), 'bad');
      await reloadAdv();
      return false;
    }
    renderMain(); renderSidebar();
    return true;
  }
  async function toggleMarker(kid, mid) {
    const k = byId(kid); if (!k) return;
    const m = markersOf(k).find(x => x.id === mid); if (!m) return;
    if (m.sicht === 'immer') { toast('Diese Markierung ist immer sichtbar. Ändern unter „Markierungen bearbeiten“.'); return; }
    if (m.sicht !== 'manuell' && m.ort) {
      const on = !!stOf(m.ort).bekannt;
      await setState(m.ort, { bekannt: on ? null : true }).catch(() => {});
      return;
    }
    const cur = { ...(stOf(k.id).sichtbar || {}) };
    if (cur[mid]) delete cur[mid]; else cur[mid] = true;
    await setState(k.id, { sichtbar: Object.keys(cur).length ? cur : null }).catch(() => {});
  }
  async function setShownMap(kid) {
    const before = S.adv.state.karte;
    S.adv.state.karte = kid; render();
    try { const r = await api('PATCH', `adventures/${S.adv.id}/state`, { karte: kid }); S.adv.rev = r.rev; S.adv.state = r.state; }
    catch (err) { S.adv.state.karte = before; toast('Nicht gespeichert: ' + esc(err.message), 'bad'); }
    render();
  }
  // Spielerfenster (Karte und Fundstücke): ein Fenster, ein Klick; ist es schon offen, kommt es nach vorn
  let playerWin = null;
  const playerOpen = () => { try { return !!(playerWin && !playerWin.closed); } catch { return false; } };
  function openPlayerWindow() {
    if (!S.adv) return;
    const url = `/karte.html?a=${encodeURIComponent(S.adv.id)}`;
    if (playerOpen()) {
      try { if (!playerWin.location.href.includes(url)) playerWin.location.href = url; playerWin.focus(); } catch { /* */ }
    } else {
      playerWin = window.open(url, 'sl-karte', 'width=1280,height=800');
      if (playerWin) try { playerWin.focus(); } catch { /* */ }
    }
    updatePlayerBtn();
  }
  function updatePlayerBtn() {
    const b = $('#playerBtn'); if (!b) return;
    b.hidden = !S.adv;
    const open = playerOpen();
    if (b.classList.contains('open') === open && b.innerHTML) return;
    b.classList.toggle('open', open);
    b.innerHTML = `<span class="pd"></span>${open ? 'Spielerfenster offen' : 'Spielerfenster öffnen'}<kbd>P</kbd>`;
    b.title = open ? 'Das Fenster für die Spieler ist offen – Klick holt es nach vorn' : 'Fenster für die Spieler (Karte und Fundstücke) öffnen – auf den zweiten Bildschirm ziehen';
  }
  setInterval(updatePlayerBtn, 1500);
  async function pickMapImage(kid) {
    const file = await chooseFile(); if (!file) return;
    let datei;
    try { datei = await uploadMedia(file); } catch (err) { toast('Bild nicht gespeichert: ' + esc(err.message), 'bad'); return; }
    await setField(kid, 'bild', datei);
    toast('Kartenbild gespeichert.');
  }

  // Ziehen und Setzen im Bearbeitungsmodus
  let drag = null;
  function stagePos(stage, ev) {
    const r = stage.getBoundingClientRect();
    return { x: clamp((ev.clientX - r.left) / r.width, 0, 1), y: clamp((ev.clientY - r.top) / r.height, 0, 1) };
  }
  document.addEventListener('pointerdown', ev => {
    // Aus „Noch zu platzieren“ direkt auf die Karte ziehen (ohne Bewegung: nur auswählen)
    const un = ev.target.closest('.unpl-i');
    if (un && ev.button === 0) {
      ev.preventDefault();
      drag = { unpl: true, kid: un.dataset.map, mid: un.dataset.mid, el: null, src: un, x0: ev.clientX, y0: ev.clientY, moved: false };
      return;
    }
    const stage = ev.target.closest('.mapstage');
    if (!stage || ev.button !== 0 || S.mapEdit !== stage.dataset.map) return;
    ev.preventDefault();
    const mk = ev.target.closest('.gmk');
    drag = { stage, kid: stage.dataset.map, mid: mk ? mk.dataset.mid : null, el: mk, x0: ev.clientX, y0: ev.clientY, moved: false };
    stage.setPointerCapture(ev.pointerId);
  });
  document.addEventListener('pointermove', ev => {
    if (drag && drag.unpl) {
      if (!drag.moved && Math.abs(ev.clientX - drag.x0) + Math.abs(ev.clientY - drag.y0) > 6) {
        drag.moved = true;
        drag.ghost = document.createElement('div'); drag.ghost.className = 'mk-ghost';
        drag.ghost.innerHTML = drag.src.querySelector('.mk-i').innerHTML;
        document.body.appendChild(drag.ghost);
      }
      if (drag.ghost) { drag.ghost.style.left = ev.clientX + 'px'; drag.ghost.style.top = ev.clientY + 'px'; }
      return;
    }
    if (!drag || !drag.el) return;
    if (Math.abs(ev.clientX - drag.x0) + Math.abs(ev.clientY - drag.y0) > 4) drag.moved = true;
    if (!drag.moved) return;
    const p = stagePos(drag.stage, ev);
    drag.el.style.left = p.x * 100 + '%'; drag.el.style.top = p.y * 100 + '%';
    drag.el.classList.add('dragging');
  });
  document.addEventListener('pointerup', async ev => {
    const d = drag; drag = null;
    if (!d) return;
    // Platzieren und Verschieben ändern nur die Position – nie „bekannt“ oder die Freigabe
    const place = (kid, mid, p) => saveMarkers(kid, list => list.map(m => m.id === mid ? { ...m, x: p.x, y: p.y } : m));
    if (d.unpl) {
      if (d.ghost) d.ghost.remove();
      if (!d.moved) { S.mapSel = S.mapSel === d.mid ? null : d.mid; renderMain(); return; }
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      const stage = under && under.closest(`.mapstage[data-map="${d.kid}"]`);
      if (stage) { S.mapSel = d.mid; await place(d.kid, d.mid, stagePos(stage, ev)); }
      return;
    }
    const p = stagePos(d.stage, ev);
    if (d.mid && d.moved) { await place(d.kid, d.mid, p); return; }
    if (d.mid) { S.mapSel = d.mid; renderMain(); return; }
    // Klick auf freie Kartenfläche: ausgewählte Markierung dorthin setzen
    if (S.mapSel && markersOf(byId(d.kid) || { f: {} }).some(m => m.id === S.mapSel)) { await place(d.kid, S.mapSel, p); return; }
    toast('Erst einen Ort auswählen – rechts unter „Noch zu platzieren“ oder auf der Karte.');
  });

  // ---------------- Zeitleiste und Ereignisse ----------------
  // Die Tageszeit (state.zeit) ist die einzige Zeitangabe. Ereignisse werden fällig, sobald die
  // Spielleitung ihre Phase einstellt oder überspringt. Der Server speichert das dauerhaft;
  // eine Erinnerung ist noch keine Mitteilung an die Figuren.
  const evStatus = e => REL.eventStatus(S.adv, e);
  const evSeen = new Set(); // auf diesem Gerät schon gezeigte Erinnerungen (nur für die Animation)

  function timeline() {
    const list = REL.times(S.adv);
    const cur = REL.phaseIndex(S.adv, nowTime());
    const evs = REL.eventsOf(S.adv);
    const segs = list.map((t, i) => {
      const here = evs.filter(e => REL.phaseIndex(S.adv, e.f.phase) === i);
      const dots = here.map(e => { const z = evStatus(e); return `<span class="tl-ev ev-${z}" title="${esc(e.title)} · ${esc(SCHEMA.EVENT_LABEL[z])}"></span>`; }).join('');
      const cls = cur < 0 ? '' : i < cur ? 'past' : i === cur ? 'now' : '';
      return `<li class="tl-seg ${cls}"><button data-act="setTime" data-t="${esc(t)}" ${i === cur ? 'aria-current="true"' : ''}><span class="tl-n">${esc(t)}</span>${dots ? `<span class="tl-evs">${dots}</span>` : ''}</button></li>`;
    }).join('');
    return `<div class="tline" role="group" aria-label="Tageszeit">
      <span class="tl-l">Tageszeit</span>
      <button class="tl-step" data-act="timeStep" data-d="-1" title="Eine Tageszeit zurück" ${cur <= 0 ? 'disabled' : ''}>‹</button>
      <ol class="tl-track">${segs}</ol>
      <button class="tl-step" data-act="timeStep" data-d="1" title="Nächste Tageszeit" ${cur >= list.length - 1 ? 'disabled' : ''}>›</button>
      <button class="tl-egal ${cur < 0 ? 'on' : ''}" data-act="setTime" data-t="" title="Ohne Tageszeit: alle Personen an ihrem Standardort, keine Ereignisse">egal</button>
    </div>`;
  }

  // Fällige Erinnerungen über der aktuellen Szene, zurückgestellte als schmale Zeile darunter
  function eventPops() {
    const evs = REL.eventsOf(S.adv);
    const due = evs.filter(e => evStatus(e) === 'faellig');
    const later = evs.filter(e => evStatus(e) === 'zurueckgestellt');
    let h = due.map(e => {
      const neu = !evSeen.has(e.id); evSeen.add(e.id);
      const hints = REL.eventHints(S.adv, e);
      const q = byId(e.f.quelle);
      return `<section class="card evpop ${neu ? 'neu' : ''}" aria-live="polite">
        <div class="ev-h"><span class="ev-tag">Erinnerung${e.f.phase ? ' · ab ' + esc(e.f.phase) : ''}</span><h3>${link(e)}</h3><span class="ev-only">nur für dich · noch nicht mitgeteilt</span></div>
        ${e.f.erinnerung ? `<div class="md ev-text">${md(e.f.erinnerung)}</div>` : ''}
        ${q || hints.length ? `<div class="ev-meta">${q ? `<span><span class="lbl">Quelle</span> ${link(q)}</span>` : ''}${hints.map(x => `<span class="refrow"><span class="lbl">Hinweis</span> ${link(x)} ${hintStateCtl(x)}</span>`).join('')}</div>` : ''}
        ${e.f.weitergabe ? `<details class="ev-way" ${ls.get('sl.evway', true) ? 'open' : ''} data-toggle="evway"><summary>Wie die Nachricht die Gruppe erreicht</summary><div class="md">${md(e.f.weitergabe)}</div></details>` : ''}
        <div class="ev-act">
          <button class="btn primary" data-act="evTold" data-id="${e.id}" title="${hints.length ? 'Markiert ' + esc(hints.map(x => x.title).join(', ')) + ' als erzählt und notiert es in der Mitschrift' : 'Notiert es in der Mitschrift'}">Den Figuren mitgeteilt</button>
          <button class="btn" data-act="evSet" data-id="${e.id}" data-s="zurueckgestellt" title="Aus dem Weg räumen; bleibt unter „Zurückgestellt“ erreichbar">Später</button>
          <button class="btn ghost" data-act="evSet" data-id="${e.id}" data-s="entfaellt" title="Wird nicht ausgespielt (lässt sich auf der Ereignisseite zurücksetzen)">Entfällt</button>
        </div></section>`;
    }).join('');
    if (later.length) h += `<div class="evlater"><span class="lbl">Zurückgestellt</span>${later.map(e => `<span class="evl-i">${link(e)}<button class="btn ghost small" data-act="evSet" data-id="${e.id}" data-s="faellig" title="Wieder als Erinnerung zeigen">zeigen</button><button class="btn ghost small" data-act="evTold" data-id="${e.id}">mitgeteilt</button></span>`).join('')}</div>`;
    return h;
  }

  // Übersicht in der Seitenleiste der Sitzung
  function eventCard() {
    const evs = REL.eventsOf(S.adv);
    if (!evs.length) return '';
    const row = e => {
      const z = evStatus(e);
      const act = z === 'offen' ? `<button class="btn ghost small" data-act="evSet" data-id="${e.id}" data-s="faellig" title="Schon jetzt als Erinnerung zeigen (vormerken)">jetzt</button>`
        : z === 'mitgeteilt' || z === 'entfaellt' ? ''
        : z === 'zurueckgestellt' ? `<button class="btn ghost small" data-act="evSet" data-id="${e.id}" data-s="faellig">zeigen</button>` : '';
      return `<li class="ev-${z}"><span class="dot ev-${z}"></span>${link(e)} <span class="muted small">${e.f.phase ? esc(e.f.phase) + ' · ' : ''}${esc(SCHEMA.EVENT_LABEL[z])}</span>${act}</li>`;
    };
    const open = evs.filter(e => !['mitgeteilt', 'entfaellt'].includes(evStatus(e)));
    const done = evs.filter(e => ['mitgeteilt', 'entfaellt'].includes(evStatus(e)));
    return `<section class="card evcard"><h3>Ereignisse <span class="cnt">${done.length}/${evs.length}</span></h3>
      <ul class="evs">${open.map(row).join('')}${done.map(row).join('')}</ul></section>`;
  }

  // Zustand auf der Seite des Ereignisses, auch zum Korrigieren
  function eventCtl(e) {
    const z = evStatus(e);
    const stored = stOf(e.id).ereignis;
    const btn = (s, label, tip) => `<button class="${z === s ? 'on' : ''} s-${s}" data-act="${s === 'mitgeteilt' ? 'evTold' : 'evSet'}" data-id="${e.id}" data-s="${s}" title="${tip}">${label}</button>`;
    return `<span class="hstate evstate" role="group" aria-label="Ereignis">
        ${btn('faellig', 'fällig', 'Als Erinnerung in „Sitzung leiten“ zeigen')}${btn('zurueckgestellt', 'zurückgestellt', 'Später; bleibt erreichbar')}${btn('mitgeteilt', 'mitgeteilt', 'Den Figuren tatsächlich weitergegeben')}${btn('entfaellt', 'entfällt', 'Wird nicht ausgespielt')}</span>
      ${z === 'offen' ? `<span class="muted small">noch nicht fällig${e.f.phase ? ' – erscheint ab „' + esc(e.f.phase) + '“' : ''}</span>` : ''}
      ${stored ? `<button class="btn ghost small" data-act="evSet" data-id="${e.id}" data-s="" title="Zustand löschen: das Ereignis richtet sich wieder nur nach der Tageszeit">zurücksetzen</button>` : ''}`;
  }

  // Außerhalb von „Sitzung leiten“: kleiner Hinweis auf fällige Erinnerungen
  function renderEvNote() {
    let el = $('#evnote');
    const n = S.adv && S.route.view !== 's' && !S.editing ? REL.eventsOf(S.adv).filter(e => evStatus(e) === 'faellig').length : 0;
    if (!n) { if (el) el.remove(); return; }
    if (!el) { el = document.createElement('a'); el.id = 'evnote'; document.body.appendChild(el); }
    el.href = `#/a/${S.adv.id}/s`;
    el.textContent = `${n} fällige Erinnerung${n > 1 ? 'en' : ''} · Sitzung leiten`;
  }

  // ---------------- Einstieg ----------------
  // Vorlesetext und Ablauf nur für die Spielleitung. Öffnen und Lesen ändern nichts: kein Spielstand, keine Freigabe,
  // keine Sitzung, keine Tageszeit. Nur die Knöpfe wechseln das Spielerfenster bzw. geben die Einladung frei.
  const hasIntro = () => !!(S.adv && (pubTxt(S.adv.overview.einstiegstext) || REL.introHints(S.adv).length));
  const SHOW_LABEL = { titel: 'das Titelbild', karte: 'die Karte', fundstuecke: 'die Fundstücke', fundstueck: 'ein Fundstück' };
  async function setShow(anzeige, entries) {
    const before = clone(S.adv.state);
    try {
      const r = await api('PATCH', `adventures/${S.adv.id}/state`, { anzeige, ...(entries ? { entries } : {}) });
      S.adv.rev = r.rev; S.adv.state = r.state;
    } catch (err) {
      S.adv.state = before;
      toast('Spielerfenster nicht umgeschaltet: ' + esc(err.message), 'bad');
      render();
      throw err;
    }
    render();
  }
  // Umschalter für das Spielerfenster (Einstieg und Sitzung). Zeigt die letzte Aktion der Spielleitung –
  // die Spieler können danach selbst zwischen Karte und Fundstücken wechseln.
  function showCtl() {
    const st = REL.showState(S.adv), m = st ? (st.modus === 'fundstueck' ? 'fundstuecke' : st.modus) : null;
    const b = (k, label, tip) => `<button class="${m === k ? 'on' : ''}" data-act="showMode" data-m="${k}" aria-pressed="${m === k}" title="${esc(tip)}">${label}</button>`;
    return `<span class="showctl" role="group" aria-label="Spielerfenster umschalten"><span class="lbl">Spieler</span>${b('titel', 'Titel', 'Titelbild mit öffentlichem Titel und Datum zeigen – gibt nichts frei')}${b('karte', 'Karte', 'Spielerfenster auf die Karte schalten – gibt nichts frei')}${b('fundstuecke', 'Fundstücke', 'Spielerfenster auf das Gruppeninventar schalten – gibt nichts frei')}</span>`;
  }
  async function showMode(m) {
    if (!SCHEMA.SHOW_MODES.includes(m) || m === 'fundstueck') return;
    try { await setShow({ modus: m }); } catch { return; }
    toast(`Das Spielerfenster zeigt jetzt ${SHOW_LABEL[m]}.${playerOpen() ? '' : ' <button class="btn small" data-act="mapWindow">Spielerfenster öffnen</button>'}`, '', 6000);
  }
  function introBtn(h) {
    const g = itemOfHint(h), name = pubTxt(g.f.spielername) || g.title;
    const vis = REL.sectionShown(S.adv, h);
    const tip = vis ? `„${name}“ ist schon sichtbar – öffnet den Brief im Spielerfenster erneut`
      : `Gibt „${name}“ und nur den Abschnitt „${secLabel(h)}“ frei und öffnet ihn im Spielerfenster. Andere Fundstücke und Abschnitte bleiben, wie sie sind.`;
    return `<button class="btn ${vis ? '' : 'primary'}" data-act="introShow" data-id="${h.id}" title="${esc(tip)}">${vis ? EYE : EYE_OFF}${esc(name)} zeigen${vis ? ' <span class="muted small">· sichtbar</span>' : ''}</button>`;
  }
  async function introShow(hid) {
    const h = byId(hid), g = h && itemOfHint(h);
    if (!h || !g) return;
    if (!REL.itemPublic(S.adv, g) || !pubTxt(h.f.spielertext)) { toast('Name oder Text für die Spieler fehlt – nichts freigegeben.', 'warn'); return; }
    const ph = FUNDSTUECKE.placeholders(h.f.spielertext);
    if (ph.length && !confirm(`Der Text enthält noch offene Angaben (${ph.join(', ')}). Trotzdem zeigen?`)) return;
    // Genau dieser Abschnitt und sein Gegenstand; alle anderen Freigaben bleiben unverändert
    const entries = {};
    if (!handoutOn(h.id)) entries[h.id] = { handout: true };
    if (!inInv(g.id)) entries[g.id] = { inventar: true };
    try { await setShow({ modus: 'fundstueck', fundstueck: g.id }, Object.keys(entries).length ? entries : null); } catch { return; }
    toast(`„${esc(pubTxt(g.f.spielername))}“ ist im Spielerfenster geöffnet.${playerOpen() ? '' : ' <button class="btn small" data-act="mapWindow">Spielerfenster öffnen</button>'}`, '', 7000);
  }
  // Zur Sitzung: die laufende fortsetzen; nur wenn es noch keine gibt, die erste anlegen
  async function introSession() {
    if (activeSession()) go(`#/a/${S.adv.id}/s`); else await newSession();
  }
  function viewIntro() {
    const a = S.adv, o = a.overview, t = REL.playerTitle(a), s = activeSession();
    const hints = REL.introHints(a);
    const st = REL.showState(a);
    const showing = st ? `Zuletzt ins Spielerfenster geschaltet: ${SHOW_LABEL[st.modus]}.` : 'Das Spielerfenster wurde von hier noch nicht umgeschaltet.';
    const acts = `<button class="btn" data-act="showMode" data-m="titel" title="Titelbild mit „${esc([t.titel, t.untertitel].filter(Boolean).join(' – '))}“${t.datum ? ' und „' + esc(t.datum) + '“' : ''} – gibt nichts frei">Spielertitel zeigen</button>
        ${hints.map(introBtn).join('')}
        <span class="grow"></span>
        <button class="btn ${hints.length ? '' : 'primary'}" data-act="introSession" title="${s ? 'Die laufende Sitzung fortsetzen – legt keine neue an' : 'Legt die erste Sitzung an'}">Zur Sitzung${s ? ` <span class="muted small">· ${esc(sessionName(s))}</span>` : ''} ›</button>`;
    return `<article class="page intro">
      <header class="ehead">
        <div class="crumbs"><a href="#/a/${a.id}">Überblick</a> <span class="sep">›</span> Einstieg</div>
        <div class="etitle"><h1>${esc(t.titel)}</h1></div>
        <div class="eactions"><button class="btn ghost" data-act="editOverview" title="Vorlesetext, Ablauf und Spielertitel stehen im Überblick">Bearbeiten</button></div>
      </header>
      ${t.untertitel || t.datum ? `<p class="intro-sub">${t.untertitel ? `<span class="intro-u">${esc(t.untertitel)}</span>` : ''}${t.datum ? `<span class="intro-d">${esc(t.datum)}</span>` : ''}</p>` : ''}
      <div class="intro-bar" role="toolbar" aria-label="Einstieg">${acts}</div>
      <p class="muted small intro-note"><span class="tag secretk">nur für dich</span> Lesen und Öffnen dieser Seite geben nichts frei. ${esc(showing)}</p>
      ${o.einstiegstext ? `<section class="intro-read" aria-label="Vorlesetext"><div class="ra-label">Vorlesen</div><div class="md">${md(o.einstiegstext)}</div></section>`
        : `<p class="muted">Noch kein Vorlesetext. <a href="#" data-act="editOverview">Im Überblick eintragen</a> („Vorlesetext zum Einstieg“).</p>`}
      ${o.einstiegsablauf ? `<section class="intro-flow"><h3>Ablauf</h3><div class="md">${md(o.einstiegsablauf)}</div></section>` : ''}
      <div class="intro-bar end" role="toolbar" aria-label="Einstieg">${acts}</div>
    </article>`;
  }

  // ---------------- Sitzung ----------------
  // Die aktuelle Szene bekommt die Fläche. Rechts eine schmale Werkzeugspalte (Mitschrift, Ereignisse, Uhren …);
  // Erkenntnisse und – in schmalen Fenstern – die Mitschrift öffnen sich in der Schnellansicht.
  function viewSession() {
    const a = S.adv;
    const s = activeSession();
    if (!s) {
      return `<div class="page"><header class="ehead"><div class="etitle"><h1>Sitzung leiten</h1></div></header>
        <p class="lede">Hier leitest du am Spieltisch: aktuelle Szene, Mitschrift, Uhren, Erkenntnisse, Rampenlicht und Zufallstabellen auf einem Bildschirm.</p>
        <button class="btn primary" data-act="newSession">Erste Sitzung anlegen</button></div>`;
    }
    const scene = byId(s.szene);
    const opts = sortedSessions().map(x => `<option value="${x.id}" ${x.id === s.id ? 'selected' : ''}>${esc(sessionName(x))}${x.datum ? ' · ' + esc(x.datum) : ''}</option>`).join('');
    const clocks = sortedOfType('uhr');
    const erk = sortedOfType('erkenntnis');
    const pcs = sortedOfType('sc');
    const tables = sortedOfType('tabelle');
    const spot = s.spotlight || {};
    const minSpot = pcs.length ? Math.min(...pcs.map(p => spot[p.id] || 0)) : 0;
    const shownMap = REL.shownMap(a);

    return `<div class="sess">
      <div class="sess-main">
        <div class="sess-head">
          <select data-change="pickSession" aria-label="Sitzung wählen">${opts}</select>
          <button class="btn ghost" data-act="editSession">Sitzung bearbeiten</button>
          <button class="btn ghost" data-act="newSession">+ Neue Sitzung</button>
          ${hasIntro() ? `<a class="btn ghost" href="#/a/${a.id}/einstieg" title="Vorlesetext und Einstiegsaktionen – ändert nichts am Spielstand">Einstieg</a>` : ''}
          <span class="grow"></span>
          ${showCtl()}
          ${erk.length ? `<button class="btn" data-act="qvOpen" data-kind="erk" aria-haspopup="dialog" title="Alle Erkenntnisse mit Haken für „verstanden“">Erkenntnisse <span class="cnt">${erk.filter(x => understood(x.id)).length}/${erk.length}</span></button>` : ''}
          <button class="btn sess-logbtn" data-act="qvOpen" data-kind="log" aria-haspopup="dialog">Mitschrift <kbd>N</kbd></button>
          ${shownMap ? `<a class="btn ghost" href="${hrefE(shownMap)}" data-qv-full title="Karte mit Markierungen öffnen">Karte</a>` : ''}
        </div>
        <div class="sess-sticky">
          <div class="here" aria-hidden="true"><span class="here-l">Hier</span><b>${scene ? esc(entryLabel(scene)) : '–'}</b></div>
          ${timeline()}
        </div>
        ${eventPops()}
        ${s.rueckblick || s.plan ? `<details class="card recap" ${ls.get('sl.recapOpen', true) ? 'open' : ''} data-toggle="recap"><summary>Rückblick & Plan</summary>
          ${s.rueckblick ? `<div class="md">${md(s.rueckblick)}</div>` : ''}
          ${s.plan ? `<h4>Plan für heute</h4><div class="md">${md(s.plan)}</div>` : ''}</details>` : ''}
        <section class="scene" aria-label="Aktueller Schauplatz">
          ${scene ? sceneHtml(scene) : `<p class="muted">Noch kein Schauplatz gewählt. <button class="btn" data-act="pickScene">Schauplatz wählen <kbd>W</kbd></button></p>`}
        </section>
      </div>
      <aside class="sess-side" aria-label="Werkzeuge der Sitzung">
        <section class="card logcard">${logHtml(s)}</section>
        ${eventCard()}
        ${clocks.length ? `<section class="card"><h3>Uhren</h3>${clocks.map(c => `<div class="clock-row">${link(c)}${clockHtml(c, true)}</div>`).join('')}</section>` : ''}
        ${pcs.length ? `<section class="card"><h3>Rampenlicht <button class="btn ghost small" data-act="spotReset">zurücksetzen</button></h3>
          <div class="spot">${pcs.map(p => `<button class="spot-b ${(spot[p.id] || 0) === minSpot ? 'low' : ''}" data-act="spot" data-id="${p.id}" title="Klick: war gerade im Mittelpunkt">${esc(p.title)}<span>${spot[p.id] || 0}</span></button>`).join('')}</div></section>` : ''}
        ${tables.length ? `<section class="card"><h3>Zufall</h3>${tables.map(t => {
          const r = S.rolls[t.id];
          return `<div class="roll-row"><button class="btn small" data-act="roll" data-id="${t.id}">🎲 ${esc(t.title)}</button>${r ? `<div class="roll-res">${mdInline(r.text)} <button class="btn ghost small" data-act="rollLog" data-id="${t.id}">→ Mitschrift</button></div>` : ''}</div>`;
        }).join('')}</section>` : ''}
      </aside>
    </div>`;
  }

  // Mitschrift: Eingabe und die letzten Einträge (in der Seitenspalte und in der Schnellansicht)
  function logHtml(s, inPanel) {
    if (!s) return '<p class="muted">Keine Sitzung.</p>';
    const log = [...(s.log || [])].reverse();
    return `${inPanel ? '' : '<h3>Mitschrift <kbd>N</kbd></h3>'}
      <form data-submit="logAdd" class="logform"><textarea class="ac" rows="2" name="t" placeholder="Was ist passiert?" aria-label="Notiz für die Mitschrift"></textarea>
        <div class="logbar"><span class="muted small">Enter speichert · Umschalt+Enter neue Zeile · <code>[[</code> verknüpft</span><button class="btn small primary" type="submit">Notieren</button></div></form>
      <ul class="log">${log.map(l => `<li class="${l.auto ? 'auto' : ''}"><time>${fmtTime(l.t)}</time><span>${mdInline(l.text)}</span><button class="x" data-act="logDel" data-lid="${l.id}" title="Eintrag entfernen" aria-label="Eintrag entfernen">×</button></li>`).join('') || '<li class="muted">Noch nichts notiert.</li>'}</ul>`;
  }

  // Die aktuelle Szene: Kopf, Status, Sprungleiste, Vorlesetext, dann Personen, Hinweise, Gegenstände …
  // Lange Hintergrundtexte sind einklappbar; nichts wird durch Lesen oder Aufklappen als gefunden markiert.
  function sceneHtml(e) {
    const t = T[e.type];
    const ov = REL.placeOverview(IDX, e.id, { time: nowTime() });
    const parent = e.parent ? byId(e.parent) : null;
    let h = `<header class="scene-h">
      <div class="scene-k"><span class="now-l">Aktueller Schauplatz</span>${parent ? `<span class="muted">in ${link(parent)}</span>` : ''}</div>
      <div class="scene-t">${badge(e.type)}<h2 id="scene-title">${e.type === 'szene' && e.f.kennung ? `<span class="kn">${esc(e.f.kennung)}</span> ` : ''}${esc(e.title)}</h2></div>
      ${e.f.kurz ? `<p class="scene-kurz">${mdInline(e.f.kurz)}</p>` : ''}
      ${e.f.stimmung ? `<p class="scene-mood"><span class="lbl">Stimmung</span> ${esc(e.f.stimmung)}</p>` : ''}
      <div class="scene-acts"><button class="btn" data-act="pickScene" title="Einen anderen Schauplatz zum aktuellen machen">Ort wechseln <kbd>W</kbd></button><a class="btn ghost" href="${hrefE(e)}" data-qv-full title="Vollständige Seite dieses Schauplatzes">Ganze Seite</a></div>
    </header>`;
    h += placeStatus(e, { lead: true });
    const rest = t.fields.filter(f => (f.kind === 'md' || f.kind === 'read') && e.f[f.key] && !['vorlesen', 'beschreibung', 'tageszeiten'].includes(f.key));
    const nHints = ov ? ov.hints.length : 0;
    const gotHints = ov ? ov.hints.filter(x => x.state !== 'vorbereitet').length : 0;
    const jumps = [
      e.f.vorlesen && ['vorlesen', 'Vorlesen'],
      e.f.beschreibung && ['sl', 'Für die Spielleitung'],
      ov && ['personen', `Personen <span class="cnt">${ov.people.length}</span>`],
      ov && ['hinweise', `Hinweise <span class="cnt">${gotHints}/${nHints}</span>`],
      ov && ov.items.length && ['gegenstaende', `Gegenstände <span class="cnt">${ov.items.length}</span>`],
      ov && ov.rooms.length && ['bereiche', `Bereiche <span class="cnt">${ov.rooms.length}</span>`],
      ov && ov.insights.length && ['erkenntnisse', `Erkenntnisse <span class="cnt">${ov.insights.length}</span>`],
      ov && ov.exits.length && ['weiter', 'Führt weiter'],
      rest.length && ['texte', 'Weitere Texte']
    ].filter(Boolean);
    h += `<nav class="jump" aria-label="Springen in dieser Szene">${jumps.map(([k, l]) => `<button data-act="jump" data-to="sc-${k}">${l}</button>`).join('')}</nav>`;
    if (e.f.vorlesen) h += `<aside class="readaloud lead" id="sc-vorlesen" aria-label="Vorlesetext"><div class="ra-label">Vorlesen</div><div class="md">${md(e.f.vorlesen)}</div></aside>`;
    if (e.f.beschreibung) h += `<div id="sc-sl">${foldHtml({ key: 's-beschreibung', label: 'Für die Spielleitung', kind: 'md' }, e.f.beschreibung)}</div>`;
    if (e.f.tageszeiten) h += `<section class="fld"><h3>Je nach Tageszeit</h3>${timedHtml(e.f.tageszeiten)}</section>`;
    h += placeHtml(e, { compact: true, session: true });
    if (rest.length) h += `<section class="rel texts" id="sc-texte"><h3>Weitere Texte <button class="btn ghost small" data-act="foldAll" data-open="1">alle auf</button><button class="btn ghost small" data-act="foldAll" data-open="">alle zu</button></h3>${rest.map(f => foldHtml(f, e.f[f.key])).join('')}</section>`;
    return h;
  }

  // ---------------- Schnellansicht ----------------
  // Nachschlagen während der Sitzung, ohne die Szene zu verlassen: ein Seitenpanel, kein Stapel von Dialogen.
  // Links im Panel ersetzen seinen Inhalt (mit „Zurück“); Schließen führt zur unveränderten Szene zurück.
  function openQuick(item, push) {
    if (!S.adv) return;
    if (!S.qv) S.qv = { stack: [], ret: returnTarget(document.activeElement) };
    if (push && S.qv.stack.length) S.qv.stack.push(item); else S.qv.stack = [item];
    S.qvFilter = '';
    hidePreview();
    renderQuick(true);
  }
  function closeQuick() {
    if (!S.qv) return;
    const ret = S.qv.ret;
    S.qv = null;
    renderQuick();
    // Fokus zurück an die auslösende Stelle (auch wenn die Ansicht inzwischen neu gezeichnet wurde)
    let el = ret && ret.el && ret.el.isConnected ? ret.el : null;
    if (!el && ret && ret.sel) el = $$(ret.sel, $('#main'))[ret.i || 0] || null;
    if (el) el.focus({ preventScroll: true }); else $('#main').focus({ preventScroll: true });
  }
  function returnTarget(el) {
    if (!el || !el.closest || !el.closest('#main')) return null;
    let sel = null;
    if (el.getAttribute('href')) sel = `a[href="${el.getAttribute('href')}"]`;
    else if (el.dataset.act) sel = `[data-act="${el.dataset.act}"]${el.dataset.kind ? `[data-kind="${el.dataset.kind}"]` : ''}${el.dataset.id ? `[data-id="${el.dataset.id}"]` : ''}`;
    return { el, sel, i: sel ? $$(sel, $('#main')).indexOf(el) : 0 };
  }
  function quickBody(e) {
    let h = '';
    if (e.type === 'ort' || e.type === 'szene' || e.type === 'kapitel') {
      const cur = activeSession();
      h += cur && cur.szene === e.id ? '<p class="qv-note">Das ist der aktuelle Schauplatz.</p>'
        : `<p class="qv-note">Nur nachgeschlagen – der aktuelle Schauplatz bleibt. ${e.type !== 'kapitel' ? `<button class="btn small" data-act="setScene" data-id="${e.id}" data-qv-close="1">Hierher wechseln</button>` : ''}</p>`;
    }
    if (e.type === 'hinweis') {
      h += hintCard(e, { showSource: true, open: true });
      if (itemOfHint(e) && pubTxt(e.f.spielertext)) h += `<section class="fld"><h3>Text für die Spieler</h3><div class="fs-mini">${FUNDSTUECKE.textHtml(e.f.spielertext, { mark: true })}</div></section>`;
      if (e.f.notizen) h += foldHtml(T.hinweis.fields.find(f => f.key === 'notizen'), e.f.notizen);
      return h;
    }
    return h + viewEntry(e, { compact: true, quick: true });
  }
  function insightsPanel() {
    const erk = sortedOfType('erkenntnis');
    const row = x => {
      const info = REL.insightSources(IDX, x.id);
      const got = info.states.gefunden + info.states['erzählt'];
      return `<li class="${understood(x.id) ? 'ok' : ''}" data-q="${esc(norm(entryLabel(x)))}">${understoodBox(x)}${link(x)} <span class="muted small" title="Hinweise gefunden oder erzählt / insgesamt">${got}/${info.real.length} Hinweise</span></li>`;
    };
    const open = erk.filter(x => !understood(x.id)), done = erk.filter(x => understood(x.id));
    return `<p class="muted small">Haken = die Gruppe hat es verstanden. Das ist unabhängig davon, welche Hinweise gefunden wurden, und gibt nichts im Spielerfenster frei.</p>
      ${erk.length > 8 ? `<input type="search" class="qv-filter" data-input="qvFilter" placeholder="Erkenntnisse filtern…" aria-label="Erkenntnisse filtern" value="${esc(S.qvFilter || '')}">` : ''}
      <h3 class="qv-h">Noch offen <span class="cnt">${open.length}</span></h3>${open.length ? `<ul class="erk">${open.map(row).join('')}</ul>` : '<p class="muted small">Alles verstanden.</p>'}
      ${done.length ? `<h3 class="qv-h">Verstanden <span class="cnt">${done.length}</span></h3><ul class="erk">${done.map(row).join('')}</ul>` : ''}`;
  }
  function renderQuick(focus) {
    const box = $('#qv'); if (!box) return;
    if (!S.qv || !S.adv) { box.hidden = true; box.innerHTML = ''; document.body.classList.remove('qv-open'); return; }
    const it = S.qv.stack[S.qv.stack.length - 1];
    let title = '', body = '', full = '';
    if (it.kind === 'e') {
      const e = byId(it.id);
      if (!e) { title = 'Nicht mehr vorhanden'; body = '<p class="muted">Dieser Eintrag existiert nicht mehr.</p>'; }
      else { title = `${badge(e.type)}<span>${esc(entryLabel(e))}</span>`; body = quickBody(e); full = hrefE(e); }
    } else if (it.kind === 'erk') { title = 'Erkenntnisse'; body = insightsPanel(); }
    else if (it.kind === 'log') { title = 'Mitschrift'; body = logHtml(activeSession(), true); }
    // Eingaben, Fokus und Leseposition über das Neuzeichnen retten
    const oldBody = box.querySelector('.qv-body');
    const scroll = oldBody && !focus ? oldBody.scrollTop : 0;
    const ta = box.querySelector('textarea'), draft = ta ? ta.value : '';
    const act = document.activeElement && box.contains(document.activeElement) ? (document.activeElement.matches('textarea') ? 'textarea' : document.activeElement.matches('.qv-filter') ? '.qv-filter' : null) : null;
    box.innerHTML = `<div class="qv-head">
        ${S.qv.stack.length > 1 ? '<button class="btn ghost small" data-act="qvBack" title="Zur vorigen Schnellansicht">← Zurück</button>' : ''}
        <h2 id="qv-t" tabindex="-1">${title}</h2>
        ${full ? `<a class="btn small" href="${full}" data-qv-full>Ganze Seite</a>` : ''}
        <button class="btn ghost small qv-x" data-act="qvClose" aria-label="Schnellansicht schließen" title="Schließen (Esc)">✕</button>
      </div><div class="qv-body">${body}</div>`;
    box.hidden = false;
    document.body.classList.add('qv-open');
    const nb = box.querySelector('.qv-body'); nb.scrollTop = scroll;
    const nta = box.querySelector('textarea'); if (nta && draft) nta.value = draft;
    if (S.qvFilter) applyQvFilter();
    FUNDSTUECKE.fixImages(box);
    if (focus) {
      const target = it.kind === 'log' ? box.querySelector('textarea') : box.querySelector('#qv-t');
      if (target) target.focus({ preventScroll: true });
    } else if (act) { const el = box.querySelector(act); if (el) { el.focus(); if (el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length); } }
  }
  function applyQvFilter() {
    const q = norm(S.qvFilter || '');
    $$('#qv .erk li').forEach(li => { li.hidden = q && !li.dataset.q.includes(q); });
  }

  // Beim Herunterscrollen zeigt die Zeitleiste den aktuellen Schauplatz an (der Titel ist dann nicht mehr sichtbar)
  function stickyHere() {
    const st = $('.sess-sticky'), t = $('#scene-title');
    if (!st || !t) return;
    st.classList.toggle('stuck', t.getBoundingClientRect().bottom < st.getBoundingClientRect().bottom);
  }

  async function newSession() {
    const prev = sortedSessions().slice(-1)[0];
    const nr = prev ? (prev.nr || 0) + 1 : 1;
    let rueckblick = '';
    if (prev && prev.log && prev.log.length) {
      rueckblick = 'Letztes Mal:\n' + prev.log.filter(l => !l.auto).map(l => '- ' + l.text).join('\n');
    }
    const s = { id: rid(), nr, titel: '', datum: today(), rueckblick, plan: '', szene: prev ? prev.szene || null : null };
    await safe(putSession(s, null), 'Sitzung nicht angelegt');
    ls.set('sl.sess.' + S.adv.id, s.id);
    go(`#/a/${S.adv.id}/s`);
    toast(`Sitzung ${nr} angelegt.${rueckblick ? ' Der Rückblick ist aus der letzten Mitschrift vorbereitet.' : ''}`);
  }

  // Wirft bei Fehlern, damit der Aufrufer den Text wiederherstellen kann
  async function logAdd(text, auto) {
    const s = activeSession(); if (!s || !text.trim()) return;
    await sessionOp(s, { op: 'log', id: rid(), text: text.trim(), auto: !!auto });
  }

  async function setScene(id) {
    let s = activeSession();
    if (!s) { await newSession(); s = activeSession(); }
    const e = byId(id); if (!e || !s) return;
    if (s.szene === id) return;
    try {
      await sessionOp(s, { op: 'scene', value: id });
      await logAdd('Schauplatz: [[' + e.title + ']]', true);
    } catch (err) { toast('Nicht gespeichert: ' + esc(err.message), 'bad'); reloadAdv(); return; }
    render();
    toast(`Aktueller Schauplatz: ${esc(entryLabel(e))}`);
  }

  // ---------------- Bearbeiten ----------------
  // S.editing = { kind, id, base, draft?, conflicts?, error? }
  //   base     Stand beim Öffnen (geht als Ausgangsstand an den Server)
  //   draft    Werte, die das Formular zeigen soll (nach Konflikt oder Wiederherstellung)
  // Das Formular schließt sich erst, wenn der Server das Speichern bestätigt hat.
  function editKey() { return S.editing ? S.editing.kind + ':' + (S.editing.id || '') : ''; }
  const draftKey = () => S.adv ? `sl.draft.${S.adv.id}.${editKey()}` : '';

  // Flache Sicht auf das, was bearbeitet wird (für Zusammenführen und Konfliktanzeige)
  const SESSION_KEYS = ['nr', ...SCHEMA.sessionFields.map(f => f.key)];
  function flatOf(kind, obj) {
    if (!obj) return {};
    if (kind === 'entry') return { ...obj.f, title: obj.title, parent: obj.parent || null, order: obj.order };
    if (kind === 'overview') return { ...obj.overview, title: obj.title };
    const o = {}; for (const k of SESSION_KEYS) o[k] = obj[k]; return o;
  }
  function currentDoc(kind, id) {
    if (kind === 'entry') return byId(id);
    if (kind === 'overview') return { title: S.adv.title, overview: S.adv.overview };
    return S.adv.sessions.find(x => x.id === id);
  }
  function fieldLabel(kind, key, type) {
    if (key === 'title') return 'Titel';
    if (key === 'parent') return 'Gehört zu';
    if (key === 'order') return 'Reihenfolge';
    const list = kind === 'entry' ? (T[type] ? T[type].fields : []) : kind === 'overview' ? SCHEMA.overviewFields : SCHEMA.sessionFields;
    const f = list.find(x => x.key === key);
    return f ? f.label : key;
  }

  function fieldInput(f, v) {
    const name = `f.${f.key}`;
    const hint = f.hint ? `<div class="hint-t">${esc(f.hint)}</div>` : '';
    if (f.kind === 'md' || f.kind === 'read' || f.kind === 'lines') {
      return `<label class="fi ${f.kind === 'read' ? 'fi-read' : ''}"><span>${esc(f.label)}${f.kind === 'read' ? ' <em>(wird als Kasten zum Vorlesen gezeigt)</em>' : ''}</span>${hint}
        <textarea name="${name}" class="ac grow" rows="${f.kind === 'lines' ? 8 : 3}">${esc(v || '')}</textarea></label>`;
    }
    if (f.kind === 'select') {
      return `<label class="fi short"><span>${esc(f.label)}</span><select name="${name}"><option value="">–</option>${f.options.map(o => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    }
    if (f.kind === 'phase') {
      const list = REL.times(S.adv);
      const all = v && !list.some(t => norm(t) === norm(v)) ? [...list, v] : list;
      return `<label class="fi short" title="${esc(f.hint || '')}"><span>${esc(f.label)}</span><select name="${name}"><option value="">–</option>${all.map(o => `<option ${norm(o) === norm(v || '') ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`;
    }
    if (f.kind === 'refs') {
      const sel = Array.isArray(v) ? v : [];
      const items = f.refTypes.flatMap(rt => sortedOfType(rt));
      items.sort((x, y) => (sel.includes(y.id) ? 1 : 0) - (sel.includes(x.id) ? 1 : 0));
      return `<fieldset class="fi refs"><legend>${esc(f.label)} <span class="muted small">${sel.length ? sel.length + ' gewählt' : ''}</span></legend>${hint}
        ${items.length > 8 ? '<input type="search" class="refs-filter" placeholder="Filtern…" data-input="refsFilter">' : ''}
        <div class="refs-box">${items.map(x => `<label class="refs-i" data-q="${esc(norm(entryLabel(x)))}"><input type="checkbox" name="${name}" value="${x.id}" data-multi="1" ${sel.includes(x.id) ? 'checked' : ''}> ${esc(entryLabel(x))}</label>`).join('') || '<span class="muted small">Noch keine angelegt.</span>'}</div></fieldset>`;
    }
    if (f.kind === 'ref') {
      const groups = f.refTypes.map(rt => {
        const items = sortedOfType(rt);
        if (!items.length) return '';
        return `<optgroup label="${esc(T[rt].plural)}">${items.map(x => `<option value="${x.id}" ${x.id === v ? 'selected' : ''}>${esc(entryLabel(x))}</option>`).join('')}</optgroup>`;
      }).join('');
      return `<label class="fi short"><span>${esc(f.label)}</span><select name="${name}"><option value="">–</option>${groups}</select></label>`;
    }
    if (f.kind === 'bool') return `<label class="fi short check"><input type="checkbox" name="${name}" ${v ? 'checked' : ''}> <span>${esc(f.label)}</span></label>`;
    if (f.kind === 'num') return `<label class="fi short"><span>${esc(f.label)}</span>${hint}<input type="number" name="${name}" min="${f.min ?? ''}" max="${f.max ?? ''}" value="${esc(v ?? f.def ?? '')}"></label>`;
    return `<label class="fi ${f.short ? 'short' : ''} ${f.key === 'aliase' ? 'wide' : ''}"><span>${esc(f.label)}</span>${hint}<input type="text" name="${name}" class="ac" value="${esc(v || '')}"></label>`;
  }

  function parentOptions(type, current, selfId) {
    const pts = T[type].parents;
    if (!pts.length) return '';
    const opts = pts.map(pt => `<optgroup label="${esc(T[pt].plural)}">${sortedOfType(pt).filter(x => x.id !== selfId).map(x => `<option value="${x.id}" ${x.id === current ? 'selected' : ''}>${esc(entryLabel(x))}</option>`).join('')}</optgroup>`).join('');
    return `<label class="fi short"><span>Gehört zu</span><select name="parent"><option value="">– nichts –</option>${opts}</select></label>`;
  }

  function viewEdit() {
    const ed = S.editing;
    let title = '', fields = [], values = {}, head = '', extra = '', del = '', type = null;
    const cur = currentDoc(ed.kind, ed.id);
    if (ed.kind === 'entry') {
      const e = ed.draft || cur || ed.base;
      if (!e) { S.editing = null; return viewOverview(); }
      type = e.type;
      const t = T[e.type];
      title = e.title; values = e.f; fields = t.fields;
      head = `${badge(e.type)} ${esc(t.label)} bearbeiten`;
      extra = parentOptions(e.type, e.parent, e.id);
      if (cur) del = `<button type="button" class="btn ghost danger" data-act="deleteEntry" data-id="${e.id}">Löschen</button>`;
    } else if (ed.kind === 'overview') {
      const o = ed.draft || cur;
      title = o.title; values = o.overview; fields = SCHEMA.overviewFields;
      head = 'Überblick bearbeiten';
    } else if (ed.kind === 'session') {
      const s = ed.draft || cur || ed.base;
      if (!s) { S.editing = null; return viewSession(); }
      values = s; fields = SCHEMA.sessionFields; head = `Sitzung ${s.nr} bearbeiten`;
      if (cur) del = `<button type="button" class="btn ghost danger" data-act="deleteSession" data-sid="${s.id}">Sitzung löschen</button>`;
    }
    let notice = '';
    if (ed.error) notice += `<div class="ed-alert bad"><b>Nicht gespeichert.</b> ${esc(ed.error)} Deine Eingaben sind noch da – versuche es erneut oder kopiere wichtige Texte.</div>`;
    if (ed.deleted) notice += `<div class="ed-alert bad"><b>Auf einem anderen Gerät gelöscht.</b> Beim Speichern wird der Eintrag mit deinen Eingaben neu angelegt.</div>`;
    if (ed.conflicts && ed.conflicts.length) {
      notice += `<div class="ed-alert warn"><b>Inzwischen auf einem anderen Gerät geändert.</b> Das Formular zeigt deine Fassung; zum Vergleich die andere:
        <dl class="cmp">${ed.conflicts.map(c => `<dt>${esc(fieldLabel(ed.kind, c.key, type))}</dt><dd>${esc(showVal(c.key, c.theirs)) || '<i>leer</i>'}</dd>`).join('')}</dl>
        Speichern übernimmt deine Fassung für diese Felder.</div>`;
    }
    if (ed.restorable) notice += `<div class="ed-alert"><b>Ungespeicherter Entwurf</b> vom ${esc(new Date(ed.restorable.t).toLocaleString('de-DE'))} gefunden. <button type="button" class="btn small" data-act="restoreDraft">Wiederherstellen</button> <button type="button" class="btn ghost small" data-act="dropDraft">Verwerfen</button></div>`;
    // Gliederung: Grundangaben → Texte → Für die Spieler → Notizen und weitere Namen.
    // Nur die Anzeige ist gegliedert; alle Felder stehen weiter im selben Formular und werden gleich gespeichert.
    const editable = fields.filter(f => !SCHEMA.SPECIAL_KINDS.includes(f.kind));
    const isLong = f => f.kind === 'md' || f.kind === 'read' || f.kind === 'lines';
    const PLAYER = new Set(['spielername', 'spielertext', 'abschnitt']);
    const EXTRA = new Set(['aliase', 'notizen']);
    const main = editable.filter(f => !PLAYER.has(f.key) && !EXTRA.has(f.key));
    const player = editable.filter(f => PLAYER.has(f.key));
    const more = editable.filter(f => EXTRA.has(f.key));
    const has = list => list.some(f => { const v = values[f.key]; return Array.isArray(v) ? v.length : v !== undefined && v !== null && v !== ''; });
    const fundIsItem = type === 'hinweis' && byId(values.fundort) && byId(values.fundort).type === 'gegenstand';
    const playerOpen = type !== 'hinweis' || fundIsItem || has(player);
    const playerHtml = player.length ? `<details class="ed-sec pub" ${playerOpen ? 'open' : ''}><summary>Für die Spieler <span class="muted small">${type === 'hinweis' ? 'nur nötig, wenn die Quelle ein Gegenstand ist' : 'erscheint im Spielerfenster erst nach ausdrücklicher Freigabe'}</span></summary>
        <div class="ed-short">${player.filter(f => !isLong(f)).map(f => fieldInput(f, values[f.key])).join('')}</div>${player.filter(isLong).map(f => fieldInput(f, values[f.key])).join('')}</details>` : '';
    const moreHtml = more.length ? `<details class="ed-sec" ${has(more) ? 'open' : ''}><summary>${more.map(f => esc(f.label)).join(' und ')}</summary>
        ${more.filter(f => !isLong(f)).map(f => fieldInput(f, values[f.key])).join('')}${more.filter(isLong).map(f => fieldInput(f, values[f.key])).join('')}</details>` : '';
    const basics = extra + main.filter(f => !isLong(f)).map(f => fieldInput(f, values[f.key])).join('');
    return `<form class="page edit" id="editForm" data-key="${editKey()}" data-submit="saveEdit" autocomplete="off">
      <div class="ed-head muted">${head}</div>
      ${notice}
      ${ed.kind !== 'session' ? `<input name="title" class="ed-title" value="${esc(title)}" placeholder="Titel" required aria-label="Titel">` : ''}
      ${basics ? `<fieldset class="ed-grp"><legend>Grundangaben</legend><div class="ed-short">${basics}</div></fieldset>` : ''}
      ${main.filter(isLong).map(f => fieldInput(f, values[f.key])).join('')}
      ${playerHtml}${moreHtml}
      <div class="ed-bar">
        <button type="submit" class="btn primary" ${ed.busy ? 'disabled' : ''}>${ed.busy ? 'Speichert …' : 'Speichern'}</button>
        <button type="button" class="btn" data-act="cancelEdit">Abbrechen</button>
        <span class="muted small">Strg+S speichert · Esc bricht ab · <code>[[</code> verknüpft · **fett** · *kursiv* · - Liste</span>
        <span class="grow"></span>${del}
      </div>
    </form>`;
  }
  function showVal(key, v) {
    if (v === undefined || v === null) return '';
    if (key === 'parent' || (typeof v === 'string' && /^[a-f0-9]{12}$/.test(v) && byId(v))) return entryLabel(byId(v)) || v;
    return String(v).length > 300 ? String(v).slice(0, 300) + ' …' : String(v);
  }

  function readForm() {
    const form = $('#editForm'); if (!form) return null;
    const fd = {};
    for (const el of form.elements) {
      if (!el.name) continue;
      if (el.type === 'checkbox' && el.dataset.multi) { fd[el.name] = fd[el.name] || []; if (el.checked) fd[el.name].push(el.value); }
      else if (el.type === 'checkbox') fd[el.name] = el.checked;
      else if (el.type === 'number') fd[el.name] = el.value === '' ? '' : Number(el.value);
      else fd[el.name] = el.value;
    }
    return fd;
  }
  function fillForm(fd) {
    const form = $('#editForm'); if (!form) return;
    for (const el of form.elements) {
      if (!el.name || !(el.name in fd)) continue;
      if (el.type === 'checkbox' && el.dataset.multi) el.checked = Array.isArray(fd[el.name]) && fd[el.name].includes(el.value);
      else if (el.type === 'checkbox') el.checked = !!fd[el.name]; else el.value = fd[el.name];
    }
    $$('textarea.grow', form).forEach(autoGrow);
  }

  let draftTimer = null;
  function initEditForm() {
    const f = $('#editForm'); if (!f) return;
    $$('textarea.grow', f).forEach(autoGrow);
    const remember = () => {
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => { const fd = readForm(); if (fd && S.editing) ls.set(draftKey(), { t: new Date().toISOString(), fd }); }, 400);
    };
    // Beim Speichern wird das fokussierte Feld entfernt; der Browser meldet dann noch ein „change“ – das darf nichts mehr als ungespeichert markieren.
    f.addEventListener('input', ev => { if (!S.editing || !f.isConnected) return; S.dirty = true; remember(); if (ev.target.matches('textarea.grow')) autoGrow(ev.target); });
    f.addEventListener('change', () => { if (!S.editing || !f.isConnected) return; S.dirty = true; remember(); });
    if (S.editing.fillWith) { fillForm(S.editing.fillWith); S.editing.fillWith = null; }
    const first = f.querySelector('.ed-title') || f.querySelector('textarea, input');
    if (first && !S.editing.noFocus) { first.focus(); if (first.select && S.editing.fresh) first.select(); }
    S.editing.noFocus = true;
  }
  function autoGrow(ta) { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight + 2, 900) + 'px'; }
  function rerenderEdit() { $('#main').innerHTML = ''; renderMain(); }

  // Formular → neuer Stand (ohne zu speichern)
  function collectEdit(fd) {
    const ed = S.editing;
    const collect = fields => {
      const out = {};
      for (const f of fields) {
        let v = fd['f.' + f.key];
        if (typeof v === 'string') v = f.kind === 'text' || f.kind === 'phase' ? v.trim() : v.replace(/\s+$/, '');
        if (Array.isArray(v) && !v.length) v = '';
        if (v !== '' && v !== undefined && v !== false) out[f.key] = v;
      }
      return out;
    };
    if (ed.kind === 'entry') {
      const src = ed.draft || byId(ed.id) || ed.base;
      const t = T[src.type];
      const kept = {};
      // unbekannte Felder und solche, die nicht im Formular stehen (Kartenbild, Markierungen), behalten
      for (const [k, v] of Object.entries(ed.base.f)) if (!t.fields.some(f => f.key === k && !SCHEMA.SPECIAL_KINDS.includes(f.kind))) kept[k] = v;
      const upd = { id: src.id, type: src.type, title: (fd.title || '').trim() || src.title, parent: ed.base.parent || null, order: ed.base.order, f: { ...kept, ...collect(t.fields.filter(f => !SCHEMA.SPECIAL_KINDS.includes(f.kind))) } };
      if ('parent' in fd) {
        let p = fd.parent || null;
        for (let x = p, i = 0; x && i < 20; x = (byId(x) || {}).parent, i++) if (x === upd.id) { p = ed.base.parent || null; toast('Ein Eintrag kann nicht in sich selbst liegen.', 'bad'); break; }
        if (p !== (ed.base.parent || null)) {
          const sibs = childrenOf(p).filter(x => x.type === upd.type && x.id !== upd.id);
          upd.order = sibs.reduce((m, x) => Math.max(m, x.order || 0), 0) + 10;
        }
        upd.parent = p;
      }
      return upd;
    }
    if (ed.kind === 'overview') {
      return { title: (fd.title || '').trim() || S.adv.title, overview: { ...Object.fromEntries(Object.entries(ed.base.overview).filter(([k]) => !SCHEMA.overviewFields.some(f => f.key === k))), ...collect(SCHEMA.overviewFields) } };
    }
    const vals = collect(SCHEMA.sessionFields);
    const s = { ...ed.base };
    for (const f of SCHEMA.sessionFields) s[f.key] = vals[f.key] || '';
    return s;
  }

  async function sendEdit(ed, doc) {
    if (ed.kind === 'entry') return putEntry(doc, ed.deleted ? null : ed.base);
    if (ed.kind === 'overview') return putMeta(doc.title, doc.overview, ed.base);
    return putSession(doc, ed.deleted ? null : ed.base);
  }

  async function saveEdit() {
    const ed = S.editing;
    if (!ed || ed.busy) return;
    const fd = readForm(); if (!fd) return;
    let doc = collectEdit(fd);
    // Umbenennen: alten Namen als weiteren Namen behalten, damit bestehende Verweise weiter funktionieren
    let renamed = null;
    if (ed.kind === 'entry' && ed.base && doc.title !== ed.base.title) {
      const refs = linkUses(ed.base.title, ed.id);
      if (refs.total && !REL.aliasesOf(doc).some(a => norm(a) === norm(ed.base.title))) {
        doc = { ...doc, f: { ...doc.f, aliase: [...REL.aliasesOf(doc), ed.base.title].join(', ') } };
        renamed = { from: ed.base.title, to: doc.title, id: ed.id, refs };
      }
    }
    ed.busy = true; ed.error = null;
    const btn = $('#editForm button[type=submit]'); if (btn) { btn.disabled = true; btn.textContent = 'Speichert …'; }
    try {
      const saved = await sendEdit(ed, doc);
      ls.set(draftKey(), null);
      S.dirty = false; S.editing = null;
      toast('Gespeichert.');
      if (ed.kind === 'entry' && saved && location.hash !== hrefE(saved)) go(hrefE(saved)); else render();
      if (renamed) renameNotice(renamed);
    } catch (err) {
      ed.busy = false;
      editFailed(ed, doc, err);
    }
  }

  // Speichern ging schief: Formular bleibt offen, Eingaben bleiben erhalten
  function editFailed(ed, doc, err) {
    const b = err.body || {};
    if (err.status === 409 && b.reason === 'fields') {
      const current = b.current && ed.kind === 'overview' ? { title: b.current.title, overview: b.current.overview } : b.current;
      conflictDialog(ed, doc, current, b.conflicts || []);
      return;
    }
    if (err.status === 409 && b.reason === 'deleted') {
      ed.deleted = true; ed.draft = doc; ed.error = null;
      rerenderEdit();
      toast('Der Eintrag wurde inzwischen auf einem anderen Gerät gelöscht.', 'warn');
      return;
    }
    if (err.status === 409 && b.reason === 'exists') {
      ed.base = b.current; ed.draft = doc;
      return saveEdit();
    }
    ed.error = err.message; ed.draft = doc; ed.fillWith = null;
    rerenderEdit();
  }

  // Meine Änderungen (gegenüber dem Ausgangsstand) auf einen anderen Stand anwenden
  function applyMine(kind, base, mine, current) {
    const b = flatOf(kind, base), m = flatOf(kind, mine), c = flatOf(kind, current);
    const out = { ...c };
    for (const k of new Set([...Object.keys(b), ...Object.keys(m)])) if (!same(m[k], b[k])) { if (m[k] === undefined || m[k] === '') delete out[k]; else out[k] = m[k]; }
    if (kind === 'entry') {
      const { title, parent, order, ...f } = out;
      return { id: current.id, type: current.type, title, parent: parent || null, order, f };
    }
    if (kind === 'overview') { const { title, ...ov } = out; return { title, overview: ov }; }
    return { ...current, ...out };
  }

  function conflictDialog(ed, doc, current, conflicts) {
    S.conflict = { ed, doc, current, conflicts };
    const type = ed.kind === 'entry' ? doc.type : null;
    modal(`<h2>Gleichzeitig geändert</h2>
      <p>Während du bearbeitet hast, wurde auf einem anderen Gerät dasselbe geändert. Deine übrigen Änderungen gehen nicht verloren.</p>
      <table class="cmp-t"><thead><tr><th>Feld</th><th>Deine Fassung</th><th>Andere Fassung</th></tr></thead><tbody>
      ${conflicts.map(c => `<tr><th>${esc(fieldLabel(ed.kind, c.key, type))}</th><td>${esc(showVal(c.key, c.mine)) || '<i>leer</i>'}</td><td>${esc(showVal(c.key, c.theirs)) || '<i>leer</i>'}</td></tr>`).join('')}
      </tbody></table>
      <div class="ed-bar"><button class="btn primary" data-act="conflictMine">Meine Fassung speichern</button>
      <button class="btn" data-act="conflictEdit">Weiter bearbeiten</button>
      <span class="grow"></span><button class="btn ghost" data-act="conflictTheirs">Andere Fassung übernehmen</button></div>`, 'wide');
  }

  // Wo wird ein Name als [[Verweis]] benutzt (und führt zu diesem Eintrag)?
  const LINK_RE = /\[\[([^\]|\n]+?)(\|[^\]\n]+?)?\]\]/g;
  function linkUses(name, id) {
    const n = norm(name);
    const hits = (txt) => { let c = 0; String(txt || '').replace(LINK_RE, (m, t) => { if (norm(t) === n) c++; return m; }); return c; };
    const entries = [];
    let overview = 0, sessions = 0;
    for (const e of S.adv.entries) {
      if (e.id === id) continue;
      let c = 0;
      for (const v of Object.values(e.f)) if (typeof v === 'string') c += hits(v);
      if (c) entries.push(e);
    }
    for (const v of Object.values(S.adv.overview)) if (typeof v === 'string') overview += hits(v);
    for (const s of S.adv.sessions) { sessions += hits(s.rueckblick) + hits(s.plan); for (const l of s.log || []) sessions += hits(l.text); }
    return { entries, overview, sessions, total: entries.length + overview + sessions };
  }
  function renameNotice(r) {
    S.rename = r;
    const parts = [];
    if (r.refs.entries.length) parts.push(`${r.refs.entries.length} ${r.refs.entries.length === 1 ? 'Eintrag' : 'Einträgen'}`);
    if (r.refs.overview) parts.push('dem Überblick');
    if (r.refs.sessions) parts.push('Sitzungen/Mitschriften');
    modal(`<h2>Umbenannt</h2>
      <p>„${esc(r.from)}“ heißt jetzt „${esc(r.to)}“. Verweise in ${parts.join(', ')} benutzen noch den alten Namen. Damit sie nicht ins Leere zeigen, bleibt „${esc(r.from)}“ als <b>weiterer Name</b> erhalten.</p>
      ${r.refs.entries.length || r.refs.overview ? `<p class="muted small">Du kannst die Verweise in Einträgen${r.refs.overview ? ' und im Überblick' : ''} auch auf den neuen Namen umschreiben lassen. Mitschriften werden nicht verändert.</p>` : ''}
      <div class="ed-bar">${r.refs.entries.length || r.refs.overview ? '<button class="btn primary" data-act="rewriteLinks">Verweise umschreiben</button>' : ''}<button class="btn" data-act="closeModal">So lassen</button></div>`);
  }
  async function rewriteLinks() {
    const r = S.rename; if (!r) return;
    closeModal();
    const n = norm(r.from);
    const fix = txt => String(txt).replace(LINK_RE, (m, t, lab) => norm(t) === n ? `[[${r.to}${lab || ''}]]` : m);
    let ok = 0, failed = 0;
    for (const e of r.refs.entries) {
      const cur = byId(e.id); if (!cur) continue;
      const upd = clone(cur);
      for (const [k, v] of Object.entries(upd.f)) if (typeof v === 'string') upd.f[k] = fix(v);
      try { await putEntry(upd, cur); ok++; } catch { failed++; }
    }
    if (r.refs.overview) {
      const base = { title: S.adv.title, overview: clone(S.adv.overview) };
      const ov = clone(S.adv.overview);
      for (const [k, v] of Object.entries(ov)) if (typeof v === 'string') ov[k] = fix(v);
      try { await putMeta(S.adv.title, ov, base); ok++; } catch { failed++; }
    }
    // Alias nur entfernen, wenn nichts mehr den alten Namen braucht
    const left = linkUses(r.from, r.id);
    const me = byId(r.id);
    if (!left.total && me && !failed) {
      const upd = clone(me);
      const rest = REL.aliasesOf(me).filter(a => norm(a) !== n);
      if (rest.length) upd.f.aliase = rest.join(', '); else delete upd.f.aliase;
      try { await putEntry(upd, me); } catch { /* Alias bleibt, schadet nicht */ }
    }
    render();
    toast(failed ? `${ok} umgeschrieben, ${failed} nicht gespeichert – der alte Name bleibt als weiterer Name.` : `${ok} ${ok === 1 ? 'Stelle' : 'Stellen'} umgeschrieben.${left.total ? ' Mitschriften nutzen weiter den alten Namen; er bleibt als weiterer Name.' : ''}`, failed ? 'bad' : '');
  }

  function startEdit(kind, id, fresh) {
    const cur = kind === 'overview' ? { title: S.adv.title, overview: S.adv.overview } : currentDoc(kind, id);
    if (!cur) return;
    S.editing = { kind, id, fresh: !!fresh, base: clone(cur) };
    S.dirty = false;
    const d = ls.get(draftKey(), null);
    if (d && d.fd) S.editing.restorable = d;
    hidePreview();
    rerenderEdit();
    $('#main').scrollTop = 0;
  }
  function cancelEdit() {
    if (S.dirty && !confirm('Änderungen verwerfen?')) return;
    if (S.editing) ls.set(draftKey(), null);
    S.dirty = false; S.editing = null;
    hideAc();
    renderMain();
  }

  // ---------------- [[ Autovervollständigung ----------------
  let acState = null;
  function caretXY(ta) {
    const div = document.createElement('div');
    const cs = getComputedStyle(ta);
    for (const p of ['fontFamily', 'fontSize', 'fontWeight', 'lineHeight', 'letterSpacing', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'borderTopWidth', 'borderLeftWidth', 'boxSizing', 'width']) div.style[p] = cs[p];
    Object.assign(div.style, { position: 'absolute', visibility: 'hidden', whiteSpace: 'pre-wrap', wordWrap: 'break-word', top: '0', left: '-9999px', borderStyle: 'solid' });
    div.textContent = ta.value.slice(0, ta.selectionStart);
    const span = document.createElement('span'); span.textContent = '​'; div.appendChild(span);
    document.body.appendChild(div);
    const r = ta.getBoundingClientRect();
    const lh = parseFloat(cs.lineHeight) || 20;
    const xy = { x: r.left + span.offsetLeft - ta.scrollLeft, y: r.top + span.offsetTop - ta.scrollTop + lh };
    div.remove();
    return xy;
  }
  function acUpdate(ta) {
    const before = ta.value.slice(0, ta.selectionStart);
    const m = before.match(/\[\[([^\]\n|]*)$/);
    if (!m || !S.adv) return hideAc();
    const q = norm(m[1]);
    const items = S.adv.entries
      .map(e => ({ e, l: entryLabel(e), n: norm(entryLabel(e)) }))
      .filter(x => !q || x.n.includes(q))
      .sort((a, b) => (b.n.startsWith(q) - a.n.startsWith(q)) || a.l.localeCompare(b.l, 'de'))
      .slice(0, 8);
    acState = { ta, start: before.length - m[1].length, items, sel: 0, q: m[1] };
    const box = $('#ac');
    box.innerHTML = (items.length ? items.map((x, i) => `<div class="ac-i ${i === 0 ? 'sel' : ''}" data-i="${i}">${badge(x.e.type)} ${esc(x.l)}</div>`).join('')
      : `<div class="ac-none muted">Kein Treffer – „${esc(m[1])}“ wird als neuer Verweis angelegt</div>`);
    const xy = caretXY(ta);
    box.hidden = false;
    box.style.left = Math.min(xy.x, innerWidth - 340) + 'px';
    box.style.top = Math.min(xy.y + 4, innerHeight - box.offsetHeight - 8) + 'px';
  }
  function acPick(i) {
    if (!acState) return;
    const { ta, start, items } = acState;
    const x = items[i]; if (!x) return hideAc();
    const after = ta.value.slice(ta.selectionStart).replace(/^[^\]\n]*\]\]/, '');
    const ins = x.e.title + ']]';
    ta.value = ta.value.slice(0, start) + ins + after;
    const pos = start + ins.length;
    ta.setSelectionRange(pos, pos);
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    hideAc();
    ta.focus();
  }
  function hideAc() { acState = null; const b = $('#ac'); if (b) b.hidden = true; }

  // ---------------- Suche ----------------
  let searchState = { q: '', type: '', sel: 0, results: [] };
  function openSearch(pick) {
    if (!S.adv) return;
    S.pick = pick || null;
    searchState = { q: '', type: '', sel: 0, results: [] };
    const ov = $('#overlay');
    const types = pick ? pick.types : ['', ...SCHEMA.order];
    ov.innerHTML = `<div class="search" role="dialog" aria-label="Suche">
      <input id="sq" placeholder="${pick ? esc(pick.title) : 'Alles durchsuchen: Titel, Texte, Mitschriften…'}" autocomplete="off">
      ${pick ? '' : `<div class="sfilter">${types.map(t => `<button class="chipbtn ${t === '' ? 'on' : ''}" data-act="sType" data-type="${t}">${t ? esc(T[t].plural) : 'Alles'}</button>`).join('')}</div>`}
      <div id="sres" class="sres"></div>
      <div class="sfoot muted small">↑↓ wählen · Enter öffnen · Esc schließen</div></div>`;
    ov.hidden = false;
    const inp = $('#sq');
    inp.addEventListener('input', () => { searchState.q = inp.value; searchState.sel = 0; runSearch(); });
    inp.focus();
    runSearch();
  }
  function closeSearch() { $('#overlay').hidden = true; $('#overlay').innerHTML = ''; S.pick = null; }

  function runSearch() {
    const st = searchState;
    const toks = norm(st.q).split(/\s+/).filter(Boolean);
    let docs = IDX.docs;
    if (S.pick) docs = docs.filter(d => S.pick.types.includes(d.type));
    else if (st.type) docs = docs.filter(d => d.type === st.type);
    let res;
    if (!toks.length) {
      res = S.pick ? docs.filter(d => d.type !== 'overview' && d.type !== 'session').map(d => ({ d, s: 0 }))
        : docs.filter(d => byId(d.id)).sort((a, b) => (byId(b.id).updated || '').localeCompare(byId(a.id).updated || '')).slice(0, 12).map(d => ({ d, s: 0 }));
      if (S.pick) { const ord = new Map(); let i = 0; const walk = id => { for (const c of childrenOf(id)) { ord.set(c.id, i++); walk(c.id); } }; walk(''); res.sort((a, b) => (ord.get(a.d.id) ?? 1e9) - (ord.get(b.d.id) ?? 1e9)); }
    } else {
      res = [];
      for (const d of docs) {
        let s = 0, ok = true;
        for (const t of toks) {
          const inT = d.nt.includes(t), inX = d.nx.includes(t);
          if (!inT && !inX) { ok = false; break; }
          s += inT ? (d.nt.startsWith(t) ? 30 : 15) : 1;
        }
        if (!ok) continue;
        if (d.nt === toks.join(' ')) s += 100;
        res.push({ d, s });
      }
      res.sort((a, b) => b.s - a.s || a.d.title.localeCompare(b.d.title, 'de'));
      res = res.slice(0, 60);
    }
    st.results = res;
    st.sel = clamp(st.sel, 0, Math.max(0, res.length - 1));
    const rx = toks.length ? new RegExp('(' + st.q.trim().split(/\s+/).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'gi') : null;
    const snippet = d => {
      if (!d.raw) return '';
      let i = 0;
      if (toks.length) { const p = d.nx.indexOf(toks[0]); i = p > 0 ? p : 0; }
      const from = Math.max(0, i - 50);
      let sn = (from > 0 ? '…' : '') + d.raw.slice(from, from + 170) + (d.raw.length > from + 170 ? '…' : '');
      sn = esc(sn);
      return rx ? sn.replace(rx, '<mark>$1</mark>') : sn;
    };
    const ttl = d => rx ? esc(d.title).replace(rx, '<mark>$1</mark>') : esc(d.title);
    const box = $('#sres');
    if (!box) return;
    box.innerHTML = res.length ? res.map((r, i) => `<a class="sr ${i === st.sel ? 'sel' : ''}" href="${r.d.href}" data-i="${i}" data-act="sOpen">
      <div class="sr-t">${badge(r.d.type)} ${ttl(r.d)}${crumbText(r.d)}</div>
      ${toks.length ? `<div class="sr-s">${snippet(r.d)}</div>` : ''}</a>`).join('')
      : `<div class="muted sr-none">Nichts gefunden.${st.q.trim() && !S.pick ? ` <a href="#" data-act="createFrom" data-title="${esc(st.q.trim())}">„${esc(st.q.trim())}“ anlegen</a>` : ''}</div>`;
    const sel = box.querySelector('.sel'); if (sel) sel.scrollIntoView({ block: 'nearest' });
  }
  function crumbText(d) {
    const e = byId(d.id); if (!e || !e.parent) return '';
    const p = byId(e.parent); return p ? ` <span class="muted small">· ${esc(entryLabel(p))}</span>` : '';
  }
  function searchOpen(i) {
    const r = searchState.results[i]; if (!r) return;
    const pick = S.pick;
    closeSearch();
    if (pick) { pick.cb(r.d.id); return; }
    if (r.d.sid) ls.set('sl.sess.' + S.adv.id, r.d.sid);
    go(r.d.href);
  }

  // ---------------- Vorschau beim Darüberfahren ----------------
  let pvTimer = null, pvFor = null;
  const canHover = matchMedia('(hover: hover)').matches;
  function showPreview(a) {
    const e = byId(a.dataset.pv); if (!e) return;
    const t = T[e.type];
    const pv = $('#preview');
    let body = '';
    const facts = t.fields.filter(f => SHORT.has(f.kind) && f.kind !== 'bool').map(f => {
      const v = e.f[f.key]; if (!v) return '';
      const txt = f.kind === 'ref' ? entryLabel(byId(v)) || '' : f.kind === 'refs' ? (Array.isArray(v) ? v : []).map(id => entryLabel(byId(id))).filter(Boolean).join(', ') : MD.plain(v);
      return `<span><b>${esc(f.label)}:</b> ${esc(txt)}</span>`;
    }).filter(Boolean).slice(0, 5);
    if (facts.length) body += `<div class="pv-facts">${facts.join('')}</div>`;
    if (e.type === 'uhr') body += clockHtml(e, true);
    if (e.type === 'ereignis') body += `<div class="pv-facts"><span><b>Spielstand:</b> ${esc(SCHEMA.EVENT_LABEL[REL.eventStatus(S.adv, e)])}</span></div>`;
    const firstLong = t.fields.find(f => (f.kind === 'md' || f.kind === 'read') && e.f[f.key]);
    if (firstLong) body += `<div class="md ${firstLong.kind === 'read' ? 'pv-read' : ''}">${md(e.f[firstLong.key])}</div>`;
    pv.innerHTML = `<div class="pv-h">${badge(e.type)} <b>${esc(entryLabel(e))}</b></div>${body || '<div class="muted small">Noch leer.</div>'}`;
    pv.hidden = false;
    const r = a.getBoundingClientRect();
    const w = pv.offsetWidth, h = pv.offsetHeight;
    let x = r.left, y = r.bottom + 6;
    if (x + w > innerWidth - 10) x = innerWidth - w - 10;
    if (y + h > innerHeight - 10) y = Math.max(10, r.top - h - 6);
    pv.style.left = x + 'px'; pv.style.top = y + 'px';
  }
  function hidePreview() { clearTimeout(pvTimer); pvFor = null; const p = $('#preview'); if (p) p.hidden = true; }

  // ---------------- Dialoge ----------------
  function modal(html, cls) {
    const m = $('#modal');
    m.innerHTML = `<div class="modal-box ${cls || ''}" role="dialog">${html}</div>`;
    m.hidden = false;
    const f = m.querySelector('input, select, textarea, button'); if (f) f.focus();
  }
  function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; S.modalCtx = null; }

  function newEntryDialog(ctx) {
    S.modalCtx = ctx;
    const t = T[ctx.type];
    const typeSel = ctx.typeChoice ? `<label class="fi short"><span>Art</span><select name="type" data-change="newEntryType">${SCHEMA.order.map(k => `<option value="${k}" ${k === ctx.type ? 'selected' : ''}>${esc(T[k].label)}</option>`).join('')}</select></label>` : '';
    let parentSel = '';
    if (t.parents.length) {
      const opts = t.parents.map(pt => `<optgroup label="${esc(T[pt].plural)}">${sortedOfType(pt).map(x => `<option value="${x.id}" ${x.id === ctx.parent ? 'selected' : ''}>${esc(entryLabel(x))}</option>`).join('')}</optgroup>`).join('');
      parentSel = `<label class="fi short"><span>Gehört zu</span><select name="parent"><option value="">– nichts –</option>${opts}</select></label>`;
    }
    modal(`<form data-submit="newEntrySubmit">
      <h2>${badge(ctx.type)} ${esc(t.label)} anlegen</h2>
      ${typeSel}
      <label class="fi"><span>Titel</span><input name="title" value="${esc(ctx.title || '')}" required placeholder="${esc(t.label)}"></label>
      ${ctx.type === 'szene' ? `<label class="fi short"><span>Kennung (optional)</span><input name="kennung" placeholder="z. B. A3"></label>` : ''}
      ${parentSel}
      <div class="ed-bar"><button class="btn primary" type="submit">Anlegen</button><button class="btn" type="button" data-act="closeModal">Abbrechen</button>
      <label class="small muted"><input type="checkbox" name="edit" ${ctx.noEdit ? '' : 'checked'}> gleich ausfüllen</label></div>
    </form>`);
    const ti = $('#modal input[name=title]'); if (ti) { ti.focus(); ti.select(); }
  }

  function contextParent(type) {
    const cur = S.route.view === 'e' ? byId(S.route.id) : null;
    if (!cur) return null;
    const allowed = T[type].parents;
    if (allowed.includes(cur.type)) return cur.id;
    if (cur.parent && allowed.includes((byId(cur.parent) || {}).type)) return cur.parent;
    return null;
  }

  async function settingsDialog() {
    let st;
    try { st = await api('GET', 'settings'); } catch (err) { toast(esc(err.message), 'bad'); return; }
    const urls = st.addresses.map(a => `http://${a}:${st.port}`);
    modal(`<h2>Einstellungen</h2>
      <section class="set">
        <h3>iPad als zweiter Bildschirm</h3>
        <label class="fi short check"><input type="checkbox" data-change="setLan" ${st.lan ? 'checked' : ''}> <span>Zugriff im WLAN erlauben</span></label>
        ${st.lan ? `<p>Am iPad in Safari öffnen:</p><ul class="urls">${urls.map(u => `<li><code>${esc(u)}</code></li>`).join('') || '<li class="muted">Kein WLAN gefunden.</li>'}</ul>
          <p>PIN: <b class="pin">${esc(st.pin)}</b> <button class="btn ghost small" data-act="newPin">Neue PIN</button></p>
          <p class="muted small">Eine neue PIN meldet alle Geräte ab. Beim ersten Einschalten fragt Windows eventuell nach der Firewall: „Private Netzwerke“ erlauben.</p>`
          : `<p class="muted small">Ausgeschaltet: Die App ist nur auf diesem Laptop erreichbar.</p>`}
      </section>
      <section class="set">
        <h3>Daten</h3>
        <p class="muted small">Jedes Abenteuer liegt als JSON-Datei im Ordner <code>data/abenteuer</code>. Täglich wird eine Sicherung in <code>data/sicherungen</code> abgelegt (die letzten 14 Tage).</p>
      </section>
      <div class="ed-bar"><button class="btn" data-act="closeModal">Schließen</button></div>`);
  }

  // ---------------- Import & Export ----------------
  function fileBase() { return (S.adv.title.replace(/[^\wäöüÄÖÜß -]+/g, '').trim().replace(/\s+/g, '-') || 'Abenteuer'); }
  function download(name, content, type) {
    const blob = new Blob([content], { type: type + ';charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Kopiert.'); return; } catch { /* unsicherer Kontext, z. B. iPad im WLAN */ }
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); toast('Kopiert.'); } catch { toast('Kopieren nicht möglich – bitte von Hand markieren.', 'warn'); }
    ta.remove();
  }
  // Einlesen → prüfen (VALIDATE) → Vorschau. Gespeichert wird erst nach Bestätigung.
  function importText(text, name) {
    const trimmed = String(text || '').trim();
    let data, issues = [], stats = {};
    if (/\.json$/i.test(name || '') || trimmed.startsWith('{')) {
      let raw;
      try { raw = JSON.parse(trimmed); } catch (err) { toast('Die JSON-Datei ist beschädigt: ' + esc(err.message), 'bad'); return; }
      data = raw;
      S.pendingImport = { kind: 'json' };
    } else {
      const r = SLFORMAT.parse(text, rid);
      if (r.error) {
        modal(`<h2>Das passt noch nicht</h2><p>${esc(r.error)}</p>
          <div class="ed-bar"><button class="btn primary" data-act="importAdv">Zurück</button><button class="btn ghost" data-act="formatGuide">Format für die KI</button></div>`);
        return;
      }
      data = r.data;
      issues = r.warnings.map(w => ({ level: w.level, msg: w.msg }));
      S.pendingImport = { kind: 'md' };
    }
    const v = VALIDATE.validate(data, { newId: rid });
    issues = [...issues, ...v.issues];
    if (v.data) for (const e of v.data.entries) stats[e.type] = (stats[e.type] || 0) + 1;
    Object.assign(S.pendingImport, { data: v.data, issues, stats, critical: issues.some(i => i.level === 'fehler'), ack: false });
    importPreview();
  }
  function issueGroups(issues) {
    const g = { fehler: [], korrektur: [], hinweis: [] };
    for (const i of issues) (g[i.level] || g.hinweis).push(i.msg);
    const block = (list, cls, title, note) => list.length ? `<h3 class="lv-${cls}">${title} <span class="cnt">${list.length}</span></h3>${note ? `<p class="muted small">${note}</p>` : ''}<ul class="warns lv-${cls}">${list.slice(0, 300).map(m => `<li>${esc(m)}</li>`).join('')}${list.length > 300 ? `<li class="muted">… und ${list.length - 300} weitere</li>` : ''}</ul>` : '';
    return block(g.fehler, 'fehler', 'Fehler – Import nicht möglich', '')
      + block(g.korrektur, 'korrektur', 'Korrekturen', 'Diese Stellen werden beim Import verändert. Nichts wird verworfen: Unklares landet in den Notizen des jeweiligen Eintrags.')
      + block(g.hinweis, 'hinweis', 'Hinweise', 'Nur zur Information – der Import ändert hier nichts.');
  }
  function importPreview() {
    const p = S.pendingImport;
    const nKorr = p.issues.filter(i => i.level === 'korrektur').length;
    const total = Object.values(p.stats).reduce((x, y) => x + y, 0);
    const blocked = p.critical || (nKorr && !p.ack);
    modal(`<h2>Vorschau: ${esc((p.data && p.data.title) || 'Ohne Titel')}</h2>
      ${p.data ? `<div class="stats">${SCHEMA.order.filter(t => p.stats[t]).map(t => `<span>${badge(t)} ${p.stats[t]} ${esc(p.stats[t] === 1 ? T[t].label : T[t].plural)}</span>`).join('') || '<span class="muted">keine Einträge</span>'}</div>` : ''}
      ${p.kind === 'json' && p.data && p.data.sessions.length ? `<p class="muted small">Dazu ${p.data.sessions.length} Sitzung(en) mit Mitschrift.</p>` : ''}
      ${p.kind === 'md' ? '<p class="muted small">Die App liest nur das Spielleiter-Format (<code># Art: Titel</code>, <code>Feld: Wert</code>, <code>## Abschnitt</code>). Freies Markdown wird <b>nicht</b> inhaltlich eingeordnet – es gibt keine KI-Auswertung. Was keinem Feld zugeordnet werden kann, steht unten als Korrektur.</p>' : ''}
      ${p.issues.length ? issueGroups(p.issues) : `<p class="okline">${total} Einträge, alles sauber erkannt.</p>`}
      ${nKorr && !p.critical ? `<label class="ack"><input type="checkbox" data-change="ackRepairs" ${p.ack ? 'checked' : ''}> Ich habe die ${nKorr} Korrekturen gesehen und will so importieren.</label>` : ''}
      <div class="ed-bar"><button class="btn primary" data-act="importConfirm" ${blocked ? 'disabled' : ''}>Als neues Abenteuer importieren</button>
      ${S.adv && !p.critical ? `<button class="btn" data-act="importUpdate" ${blocked ? 'disabled' : ''} title="Neue, geänderte und fehlende Einträge vergleichen – Sitzungen und Spielstand bleiben unberührt">„${esc(S.adv.title)}“ aktualisieren …</button>` : ''}
      <button class="btn ghost" data-act="importAdv">Zurück</button>
      <span class="grow"></span>${p.issues.length ? '<button class="btn ghost" data-act="copyWarnings">Meldungen kopieren</button>' : ''}</div>`, 'wide');
  }

  // Aktualisieren eines bestehenden Abenteuers: Abgleich über IDs (sonst Art + Titel)
  function updatePreview() {
    const p = S.pendingImport;
    const d = VALIDATE.diffUpdate(S.adv, clone(p.data), rid);
    S.pendingUpdate = d;
    const fl = (c) => c.fields.map(k => esc(fieldLabel('entry', k, c.current.type))).join(', ');
    const row = (kind, i, label, extra, checked) => `<label class="uprow"><input type="checkbox" data-up="${kind}" data-i="${i}" ${checked ? 'checked' : ''}> <span>${label}</span>${extra ? ` <span class="muted small">${extra}</span>` : ''}</label>`;
    modal(`<h2>Aktualisieren: ${esc(S.adv.title)}</h2>
      <p class="muted small">Zuordnung über die ID jedes Eintrags, sonst über Art und Titel. <b>Sitzungen, Mitschriften und der Spielstand bleiben unverändert.</b> Gelöscht wird nur, was du unten ausdrücklich ankreuzt. Vorher wird eine Sicherung angelegt.</p>
      ${d.titleChanged || d.overviewChanged.length ? `<h3>Überblick</h3>${row('overview', 0, 'Überblick übernehmen', [d.titleChanged ? 'Titel' : '', ...d.overviewChanged.map(k => fieldLabel('overview', k))].filter(Boolean).join(', '), true)}` : ''}
      <h3>Neu <span class="cnt">${d.added.length}</span></h3>
      ${d.added.map((a, i) => row('added', i, `${badge(a.incoming.type)} ${esc(entryLabel(a.incoming))}`, '', true)).join('') || '<p class="muted small">Keine neuen Einträge.</p>'}
      <h3>Geändert <span class="cnt">${d.changed.length}</span></h3>
      ${d.changed.map((c, i) => row('changed', i, `${badge(c.current.type)} ${esc(entryLabel(c.current))}`, `${fl(c)}${c.by === 'titel' ? ' · per Titel zugeordnet' : ''}${c.conflict ? ' · <b class="warn">hier nach dem Export geändert – prüfen</b>' : ''}`, !c.conflict)).join('') || '<p class="muted small">Nichts geändert.</p>'}
      <p class="muted small">${d.unchanged.length} Einträge unverändert.</p>
      <h3>Fehlt in der Datei <span class="cnt">${d.missing.length}</span></h3>
      ${d.missing.length ? `<p class="muted small">Diese Einträge gibt es hier, aber nicht in der Datei. Sie bleiben erhalten, außer du kreuzt „löschen“ an.</p>${d.missing.map((m, i) => row('missing', i, `löschen: ${badge(m.type)} ${esc(entryLabel(m))}`, '', false)).join('')}` : '<p class="muted small">Nichts.</p>'}
      <div class="ed-bar"><button class="btn primary" data-act="updateConfirm">Ausgewählte Änderungen übernehmen</button><button class="btn" data-act="importBack">Zurück</button></div>`, 'wide');
  }
  async function updateConfirm(accept) {
    const d = S.pendingUpdate, p = S.pendingImport; if (!d || !p) return;
    const checked = kind => $$(`#modal input[data-up="${kind}"]`).filter(x => x.checked).map(x => +x.dataset.i);
    const body = accept && S.updateBody ? { ...S.updateBody, acceptRepairs: true } : {
      upserts: [...checked('added').map(i => d.added[i].incoming), ...checked('changed').map(i => d.changed[i].incoming)],
      deletes: checked('missing').map(i => d.missing[i].id)
    };
    if (!accept && checked('overview').length) { body.title = p.data.title; body.overview = p.data.overview; }
    S.updateBody = body;
    if (!body.upserts.length && !body.deletes.length && !body.overview) { toast('Nichts ausgewählt.', 'warn'); return; }
    try {
      const r = await api('POST', `adventures/${S.adv.id}/update`, body);
      S.pendingImport = null; S.pendingUpdate = null; S.updateBody = null; S.importDraft = '';
      closeModal();
      await reloadAdv(); await loadList(); renderSidebar();
      toast(`Aktualisiert: ${body.upserts.length} übernommen${body.deletes.length ? `, ${body.deletes.length} gelöscht` : ''}.${r.issues && r.issues.length ? ` ${r.issues.length} Hinweise.` : ''}`);
    } catch (err) {
      if (err.status === 422 && err.body.needsAccept) {
        modal(`<h2>Die Auswahl würde Daten verändern</h2><p>Einige Einträge verweisen auf Einträge, die du nicht ausgewählt hast, oder passen sonst nicht zusammen:</p>
          ${issueGroups(err.body.issues || [])}
          <div class="ed-bar"><button class="btn primary" data-act="updateAccept">Trotzdem übernehmen</button><button class="btn" data-act="importUpdate">Auswahl ändern</button></div>`, 'wide');
      } else if (err.status === 422) {
        modal(`<h2>Aktualisieren nicht möglich</h2><p>${esc(err.message)}</p>${issueGroups(err.body.issues || [])}<div class="ed-bar"><button class="btn" data-act="importUpdate">Zurück</button></div>`, 'wide');
      } else toast('Nicht aktualisiert: ' + esc(err.message), 'bad');
    }
  }

  // ---------------- Aktionen ----------------
  const ACT = {
    toggleSidebar() {
      if (narrow()) document.body.classList.toggle('sb-open');
      else { ls.set(sbKey(), !sbHidden()); applySb(); }
    },
    search() { openSearch(); },
    sType(el) { searchState.type = el.dataset.type; $$('.sfilter .chipbtn').forEach(b => b.classList.toggle('on', b === el)); searchState.sel = 0; runSearch(); $('#sq').focus(); },
    sOpen(el) { searchOpen(+el.dataset.i); },
    closeModal,
    qvOpen(el) { openQuick({ kind: el.dataset.kind }); },
    qvClose() { closeQuick(); },
    qvBack() { if (S.qv && S.qv.stack.length > 1) { S.qv.stack.pop(); renderQuick(true); } },
    jump(el) {
      const t = document.getElementById(el.dataset.to); if (!t) return;
      const d = t.matches('details') ? t : t.querySelector('details.fold');
      if (d && !d.open) d.open = true;
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
      t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true });
    },
    jumpHint(el) {
      if (S.qv) closeQuick();
      const t = $('#main .hint[data-hint="' + el.dataset.id + '"]');
      if (!t) { openQuick({ kind: 'e', id: el.dataset.id }); return; }
      t.scrollIntoView({ behavior: 'smooth', block: 'center' });
      t.classList.remove('flash'); void t.offsetWidth; t.classList.add('flash');
      const b = t.querySelector('.hstate button.on'); if (b) b.focus({ preventScroll: true });
    },
    navTab(el) {
      if (navState.tab !== el.dataset.tab) navFilter = '';
      navState.tab = el.dataset.tab; saveNav(); renderSidebar();
      const nav = $('#sidebar nav'); if (nav) nav.scrollTop = 0;
    },
    navSub(el) {
      const { tab } = navCur();
      if (navState.sub[tab.k] !== el.dataset.sub) navFilter = '';
      navState.sub[tab.k] = el.dataset.sub; saveNav(); renderSidebar();
      const nav = $('#sidebar nav'); if (nav) nav.scrollTop = 0;
    },
    toggleNode(el) {
      const set = new Set(ls.get('sl.collapsed', []));
      const id = el.dataset.id;
      if (set.has(id)) set.delete(id); else set.add(id);
      ls.set('sl.collapsed', [...set]);
      renderSidebar();
    },
    newEntry(el) {
      const type = el.dataset.type;
      const f = el.dataset.fkey ? { [el.dataset.fkey]: el.dataset.fval } : null;
      newEntryDialog({ type, parent: el.dataset.parent || contextParent(type), f });
    },
    createFrom(el) { closeSearch(); newEntryDialog({ type: 'nsc', title: el.dataset.title, typeChoice: true }); },
    editEntry(el) { startEdit('entry', el.dataset.id); },
    editOverview() { startEdit('overview'); },
    editSession() { const s = activeSession(); if (s) startEdit('session', s.id); },
    cancelEdit,
    async deleteEntry(el) {
      const e = byId(el.dataset.id); if (!e) return;
      const kids = childrenOf(e.id).length;
      if (!confirm(`„${entryLabel(e)}“ löschen?${kids ? `\n${kids} untergeordnete Einträge bleiben erhalten und landen unter „Ohne Kapitel“.` : ''}`)) return;
      try { await api('DELETE', `adventures/${S.adv.id}/entries/${e.id}`); }
      catch (err) { toast('Nicht gelöscht: ' + esc(err.message), 'bad'); return; }
      if (S.editing) ls.set(draftKey(), null);
      S.dirty = false; S.editing = null;
      S.adv.entries = S.adv.entries.filter(x => x.id !== e.id);
      for (const x of S.adv.entries) if (x.parent === e.id) x.parent = null;
      delete S.adv.state.entries[e.id];
      reindex();
      toast('Gelöscht.');
      go(e.parent && byId(e.parent) ? hrefE(byId(e.parent)) : `#/a/${S.adv.id}`);
    },
    async deleteSession(el) {
      const s = S.adv.sessions.find(x => x.id === el.dataset.sid); if (!s) return;
      if (!confirm(`${sessionName(s)} mit ihrer Mitschrift löschen?`)) return;
      try { await api('DELETE', `adventures/${S.adv.id}/sessions/${s.id}`); }
      catch (err) { toast('Nicht gelöscht: ' + esc(err.message), 'bad'); return; }
      if (S.editing) ls.set(draftKey(), null);
      S.dirty = false; S.editing = null;
      S.adv.sessions = S.adv.sessions.filter(x => x.id !== s.id);
      reindex();
      render();
    },
    async toggleBool(el) { const e = byId(el.dataset.id); if (e) await setField(e.id, el.dataset.key, !e.f[el.dataset.key]); },
    async hintState(el) {
      const id = el.dataset.id, z = el.dataset.s;
      if (hintState(id) === z) return;
      await setState(id, { zustand: z === 'vorbereitet' ? null : z }).catch(() => {});
    },
    async toggleUnderstood(el) { const id = el.dataset.id; await setState(id, { verstanden: understood(id) ? null : true }).catch(() => {}); },
    async togglePlace(el) { const id = el.dataset.id, k = el.dataset.k; await setState(id, { [k]: stOf(id)[k] ? null : true }).catch(() => {}); },
    async setTime(el) { if (el.dataset.t !== nowTime()) await setState(null, null, el.dataset.t).catch(() => {}); },
    async timeStep(el) {
      const list = REL.times(S.adv);
      const i = clamp(REL.phaseIndex(S.adv, nowTime()) + (+el.dataset.d || 0), 0, list.length - 1);
      if (list[i] && list[i] !== nowTime()) await setState(null, null, list[i]).catch(() => {});
    },
    async evSet(el) {
      const id = el.dataset.id, z = el.dataset.s || null;
      await setState(id, { ereignis: z }).catch(() => {});
    },
    // Ausdrückliche Bestätigung: erst jetzt werden die verknüpften Hinweise als erzählt markiert
    async evTold(el) {
      const e = byId(el.dataset.id); if (!e) return;
      const hints = REL.eventHints(S.adv, e);
      const changes = { [e.id]: { ereignis: 'mitgeteilt' } };
      for (const x of hints) if (hintState(x.id) !== 'erzählt') changes[x.id] = { zustand: 'erzählt' };
      try { await setStates(changes); } catch { return; }
      await logAdd(`Den Figuren mitgeteilt: [[${e.title}]]${hints.length ? ' (' + hints.map(x => '[[' + x.title + ']]').join(', ') + ' erzählt)' : ''}`, true).catch(() => {});
      toast(`„${esc(e.title)}“ als mitgeteilt gespeichert${hints.length ? ', Hinweis' + (hints.length > 1 ? 'e' : '') + ' als erzählt markiert' : ''}.`);
    },
    async clock(el) {
      const e = byId(el.dataset.id); if (!e) return;
      const n = clamp(+e.f.segmente || 6, 2, 12);
      const before = REL.clockStand(S.adv, e);
      const v = clamp(before + (+el.dataset.d), 0, n);
      if (v === before) return;
      try { await setState(e.id, { stand: v }); } catch { return; }
      if (v >= n) toast(`<b>${esc(e.title)}</b> ist voll.${e.f.ende ? ' ' + esc(MD.plain(e.f.ende).slice(0, 160)) : ''}`, 'warn');
      if (S.route.view === 's') await logAdd(`Uhr [[${e.title}]]: ${v}/${n}`, true).then(render).catch(err => toast('Mitschrift nicht gespeichert: ' + esc(err.message), 'bad'));
    },
    roll(el) {
      const e = byId(el.dataset.id); if (!e) return;
      const lines = tableLines(e); if (!lines.length) return;
      const i = Math.floor(Math.random() * lines.length);
      S.rolls[e.id] = { i, text: lines[i] };
      renderMain();
      toast(`🎲 ${i + 1}: ${mdInline(lines[i])}`);
    },
    async rollLog(el) {
      const e = byId(el.dataset.id); const r = S.rolls[el.dataset.id]; if (!e || !r) return;
      try { await logAdd(`${e.title}: ${r.text}`); } catch (err) { toast('Nicht gespeichert: ' + esc(err.message), 'bad'); return; }
      delete S.rolls[e.id];
      render();
    },
    async setScene(el) { if (el.dataset.qvClose) closeQuick(); await setScene(el.dataset.id); },
    pickScene() { openSearch({ types: ['szene', 'ort', 'kapitel'], title: 'Szene oder Schauplatz suchen…', cb: id => setScene(id) }); },
    newSession() { newSession(); },
    openSession(el) { ls.set('sl.sess.' + S.adv.id, el.dataset.sid); },
    async logDel(el) {
      const s = activeSession(); if (!s) return;
      await safe(sessionOp(s, { op: 'logDel', id: el.dataset.lid })).catch(() => {});
      render();
    },
    async spot(el) {
      const s = activeSession(); if (!s) return;
      await safe(sessionOp(s, { op: 'spot', id: el.dataset.id })).catch(() => {});
      renderMain();
    },
    async spotReset() { const s = activeSession(); if (!s) return; await safe(sessionOp(s, { op: 'spotReset' })).catch(() => {}); renderMain(); },
    async move(el) {
      const e = byId(el.dataset.id); if (!e) return;
      const sibs = childrenOf(e.parent).filter(x => x.type === e.type);
      const i = sibs.indexOf(e), j = i + (+el.dataset.d);
      if (j < 0 || j >= sibs.length) return;
      [sibs[i], sibs[j]] = [sibs[j], sibs[i]];
      try {
        for (const [k, x] of sibs.entries()) {
          const o = (k + 1) * 10;
          if (x.order === o) continue;
          const r = await api('PATCH', `adventures/${S.adv.id}/entries/${x.id}`, { order: o });
          S.adv.rev = r.rev; applyEntry(r.entry);
        }
      } catch (err) { toast('Reihenfolge nicht gespeichert: ' + esc(err.message), 'bad'); reloadAdv(); return; }
      render();
    },
    async conflictMine() {
      const c = S.conflict; if (!c) return;
      closeModal();
      const resolved = applyMine(c.ed.kind, c.ed.base, c.doc, c.current);
      c.ed.base = clone(c.current); c.ed.conflicts = null; c.ed.draft = resolved;
      rerenderEdit();
      S.conflict = null;
      await saveEdit();
    },
    conflictEdit() {
      const c = S.conflict; if (!c) return;
      closeModal();
      c.ed.draft = applyMine(c.ed.kind, c.ed.base, c.doc, c.current);
      c.ed.base = clone(c.current); c.ed.conflicts = c.conflicts;
      S.conflict = null;
      rerenderEdit();
    },
    async conflictTheirs() {
      const c = S.conflict; if (!c) return;
      closeModal();
      // Für die strittigen Felder gilt die andere Fassung, alle übrigen eigenen Änderungen bleiben
      const keys = new Set(c.conflicts.map(x => x.key));
      const mineFlat = flatOf(c.ed.kind, c.doc), baseFlat = flatOf(c.ed.kind, c.ed.base);
      for (const k of keys) { if (baseFlat[k] === undefined) delete mineFlat[k]; else mineFlat[k] = baseFlat[k]; }
      let mine;
      if (c.ed.kind === 'entry') { const { title, parent, order, ...f } = mineFlat; mine = { ...c.doc, title, parent, order, f }; }
      else if (c.ed.kind === 'overview') { const { title, ...overview } = mineFlat; mine = { title, overview }; }
      else mine = { ...c.doc, ...mineFlat };
      c.ed.draft = applyMine(c.ed.kind, c.ed.base, mine, c.current);
      c.ed.base = clone(c.current); c.ed.conflicts = null;
      S.conflict = null;
      rerenderEdit();
      await saveEdit();
    },
    restoreDraft() { const ed = S.editing; if (!ed || !ed.restorable) return; ed.fillWith = ed.restorable.fd; ed.restorable = null; S.dirty = true; rerenderEdit(); },
    dropDraft() { const ed = S.editing; if (!ed) return; ls.set(draftKey(), null); ed.restorable = null; rerenderEdit(); },
    rewriteLinks() { rewriteLinks(); },
    foldAll(el) {
      const open = !!el.dataset.open;
      const box = el.closest('.texts');
      for (const d of $$('details[data-fold]', box)) { d.open = open; ls.set('sl.fold.' + d.dataset.fold, open); }
    },
    mapMode(el) { S.mapEdit = el.dataset.edit ? el.dataset.id : null; S.mapSel = null; renderMain(); },
    mapImage(el) { pickMapImage(el.dataset.id); },
    mapZoom(el) {
      const id = el.dataset.id, d = +el.dataset.d;
      ls.set('sl.mapzoom.' + id, d ? clamp(mapZoom(id) + d, 50, 400) : 100);
      renderMain();
    },
    mapShow(el) { if (REL.shownMap(S.adv) !== byId(el.dataset.id) || S.adv.state.karte !== el.dataset.id) setShownMap(el.dataset.id); },
    mapWindow() { openPlayerWindow(); },
    showMode(el) { showMode(el.dataset.m); },
    introShow(el) { introShow(el.dataset.id); },
    introSession() { introSession(); },
    mapToggle(el) { toggleMarker(el.dataset.id, el.dataset.mid); },
    invToggle(el) { invToggle(el.dataset.id); },
    handoutToggle(el) { handoutToggle(el.dataset.id); },
    handoutApply(el) { const told = !!($('#ho-told') && $('#ho-told').checked); closeModal(); handoutApply(el.dataset.id, told); },
    itemPreview(el) { itemPreviewModal(el.dataset.id, el.dataset.mode); },
    itemImage(el) { itemImage(el.dataset.id); },
    itemImageDel(el) { itemImageDel(el.dataset.id); },
    mapSelect(el) { S.mapSel = el.dataset.mid || null; renderMain(); },
    mkUnplace(el) {
      const f = el.closest('.mkform'); if (!f) return;
      saveMarkers(f.dataset.map, list => list.map(m => { if (m.id !== f.dataset.mid) return m; const n = { ...m }; delete n.x; delete n.y; return n; }));
    },
    mkIcon(el) {
      const f = el.closest('.mkform'); if (!f) return;
      saveMarkers(f.dataset.map, list => list.map(m => { if (m.id !== f.dataset.mid) return m; const n = { ...m, icon: el.dataset.icon }; delete n.bild; return n; }));
    },
    mkSym(el) {
      const f = el.closest('.mkform'); if (!f) return;
      saveMarkers(f.dataset.map, list => list.map(m => m.id === f.dataset.mid ? { ...m, bild: el.dataset.datei } : m));
    },
    symUpload(el) { symUpload(el.dataset.id); },
    symSheet(el) { symSheet(el.dataset.id); },
    async symDel(el) {
      const k = byId(el.dataset.id); const sy = k && symbolsOf(k).find(x => x.id === el.dataset.sid);
      if (!sy || !confirm(`Symbol „${sy.name}“ aus der Liste entfernen? Die Bilddatei bleibt im Datenordner.`)) return;
      await saveMapField(k.id, 'symbole', list => list.filter(x => x.id !== sy.id));
    },
    sheetGap(el) {
      if (!S.sheet) return;
      const i = SHEET_GAPS.indexOf(S.sheet.gap);
      S.sheet.gap = SHEET_GAPS[clamp((i < 0 ? 1 : i) + (+el.dataset.d), 0, SHEET_GAPS.length - 1)];
      sheetRender();
    },
    sheetApply() { sheetApply(); },
    async mkDel(el) {
      const f = el.closest('.mkform'); if (!f) return;
      const k = byId(f.dataset.map); const m = k && markersOf(k).find(x => x.id === f.dataset.mid);
      if (!m || !confirm(`Markierung „${REL.markerName(S.adv, m)}“ löschen?`)) return;
      S.mapSel = null;
      await saveMarkers(k.id, list => list.filter(x => x.id !== m.id));
    },
    importUpdate() { updatePreview(); },
    importBack() { importPreview(); },
    updateConfirm() { updateConfirm(false); },
    updateAccept() { updateConfirm(true); },
    newAdv() {
      modal(`<form data-submit="newAdvSubmit"><h2>Neues Abenteuer</h2>
        <label class="fi"><span>Titel</span><input name="title" required placeholder="z. B. Das Schweigen von Moorbach"></label>
        <div class="ed-bar"><button class="btn primary" type="submit">Anlegen</button><button class="btn" type="button" data-act="closeModal">Abbrechen</button></div></form>`);
    },
    async exampleAdv() {
      let a;
      try { a = await api('POST', 'adventures', { beispiel: true }); } catch (err) { toast('Nicht angelegt: ' + esc(err.message), 'bad'); return; }
      await loadList();
      go(`#/a/${a.id}`);
    },
    importAdv() {
      modal(`<h2>Abenteuer importieren</h2>
        <p class="muted">Als Text im Spielleiter-Format (<code>.md</code> oder <code>.txt</code>, z. B. mit einer KI geschrieben) oder als Sicherung (<code>.json</code>). Vor dem Import siehst du eine Vorschau mit allen Auffälligkeiten.</p>
        <div class="choice"><button class="btn" data-act="importFile">Datei wählen …<small>.md, .txt oder .json</small></button></div>
        <h3>Oder Text einfügen</h3>
        <textarea class="paste" id="pasteIn" placeholder="# Abenteuer: …" spellcheck="false">${esc(S.importDraft || '')}</textarea>
        <div class="ed-bar"><button class="btn primary" data-act="importPaste">Prüfen</button><button class="btn" data-act="closeModal">Abbrechen</button>
        <span class="grow"></span><button class="btn ghost" data-act="formatGuide">Format für die KI</button></div>`, 'wide');
    },
    importFile() {
      const inp = document.createElement('input');
      inp.type = 'file';
      inp.accept = '.md,.markdown,.txt,.json,text/markdown,text/plain,application/json';
      inp.onchange = async () => {
        const file = inp.files[0]; if (!file) return;
        importText(await file.text(), file.name);
      };
      inp.click();
    },
    importPaste() {
      const t = $('#pasteIn') ? $('#pasteIn').value : '';
      if (!t.trim()) { toast('Füge zuerst den Text des Abenteuers ein.', 'warn'); return; }
      S.importDraft = t;
      importText(t, '');
    },
    async importConfirm() {
      const p = S.pendingImport; if (!p || p.critical) return;
      try {
        const a = await api('POST', 'adventures', { import: p.data, acceptRepairs: !!p.ack });
        S.pendingImport = null; S.importDraft = '';
        closeModal();
        await loadList();
        go(`#/a/${a.id}`);
        toast(`„${esc(a.title)}“ importiert.`);
      } catch (err) {
        if (err.status === 422) { p.issues = err.body.issues || p.issues; p.critical = p.issues.some(i => i.level === 'fehler'); p.ack = false; importPreview(); }
        toast('Import fehlgeschlagen: ' + esc(err.message), 'bad');
      }
    },
    copyWarnings() {
      const p = S.pendingImport; if (!p) return;
      copyText('Beim Import ins Spielleiter-Format gab es diese Meldungen. Bitte korrigiere das Dokument entsprechend und gib es vollständig neu aus:\n\n' + p.issues.map(w => `- [${w.level}] ${w.msg}`).join('\n'));
    },
    exportAdv() {
      modal(`<h2>Exportieren</h2>
        <div class="choice">
          <button class="btn" data-act="exportMd">Als Text (.md)<small>Spielleiter-Format: lesbar, mit einer KI weiterschreibbar und über „Importieren → aktualisieren“ wieder einspielbar (IDs bleiben erhalten). Ohne Sitzungen und Spielstand.</small></button>
          <button class="btn" data-act="exportJson">Als Sicherung (.json)<small>Vollständig, mit Sitzungen, Mitschriften und Spielstand.</small></button>
        </div>
        <div class="ed-bar"><button class="btn" data-act="closeModal">Schließen</button><span class="grow"></span><button class="btn ghost" data-act="formatGuide">Format für die KI</button></div>`);
    },
    exportMd() { download(fileBase() + '.md', SLFORMAT.toMarkdown(S.adv), 'text/markdown'); closeModal(); },
    exportJson() { download(fileBase() + '.json', JSON.stringify({ ...S.adv, exportedAt: new Date().toISOString() }, null, 2), 'application/json'); closeModal(); },
    async formatGuide() {
      let txt;
      try { const r = await fetch('abenteuer-format.md', { cache: 'no-store' }); txt = await r.text(); } catch { toast('Anleitung nicht gefunden.', 'bad'); return; }
      S.formatText = txt;
      modal(`<h2>Format für die KI</h2>
        <p>Kopiere diese Anleitung in deinen KI-Chat und schreib dazu, was du möchtest, z. B. <em>„Schreib mir nach diesem Format ein Abenteuer für einen Abend: …“</em>. Das Ergebnis fügst du hier unter <b>Importieren</b> ein.</p>
        <textarea class="paste" readonly spellcheck="false" style="min-height:46vh">${esc(txt)}</textarea>
        <div class="ed-bar"><button class="btn primary" data-act="copyFormat">Anleitung kopieren</button><button class="btn" data-act="downloadFormat">Als Datei speichern</button><span class="grow"></span><button class="btn" data-act="closeModal">Schließen</button></div>`, 'wide');
    },
    copyFormat() { if (S.formatText) copyText(S.formatText); },
    downloadFormat() { if (S.formatText) download('Spielleiter-Abenteuerformat.md', S.formatText, 'text/markdown'); },
    async deleteAdv() {
      if (!confirm(`Abenteuer „${S.adv.title}“ löschen?\nEs wird in den Ordner data/papierkorb verschoben und lässt sich von dort zurückholen.`)) return;
      try { await api('DELETE', 'adventures/' + S.adv.id); } catch (err) { toast('Nicht gelöscht: ' + esc(err.message), 'bad'); return; }
      S.adv = null; IDX = null;
      await loadList();
      go('#/');
    },
    settings() { settingsDialog(); },
    async newPin() {
      if (!confirm('Neue PIN erzeugen? Alle Geräte müssen sich neu anmelden.')) return;
      try { await api('PUT', 'settings', { newPin: true }); } catch (err) { toast(esc(err.message), 'bad'); return; }
      settingsDialog();
    },
    fs(el) {
      const cur = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fs')) || 16;
      const v = clamp(cur + (+el.dataset.d), 13, 22);
      document.documentElement.style.setProperty('--fs', v + 'px');
      ls.set('sl.fs', v);
    },
    theme() {
      const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = t;
      try { localStorage.setItem('sl.theme', t); } catch { /* */ }
    }
  };

  const CHANGE = {
    navGroup(el) { navState.group[el.dataset.type] = el.value; saveNav(); renderNavList(); },
    symName(el) {
      const name = el.value.trim().slice(0, 60); if (!name) return;
      saveMapField(el.dataset.id, 'symbole', list => list.map(x => x.id === el.dataset.sid ? { ...x, name } : x));
    },
    sheetSkip(el) { if (S.sheet) { S.sheet.skip[el.dataset.i] = !el.checked; el.closest('.sheet-p').classList.toggle('skip', !el.checked); } },
    async switchAdv(el) {
      const v = el.value;
      if (v === '__new') { el.value = S.adv ? S.adv.id : ''; ACT.newAdv(); return; }
      if (v === '__import') { el.value = S.adv ? S.adv.id : ''; ACT.importAdv(); return; }
      if (v) go(`#/a/${v}`);
    },
    symSize(el) { saveMapField(el.dataset.id, 'symbolgroesse', () => clamp(Math.round(+el.value * 10) / 10, 1, 20)); },
    // Vorhandenen Schauplatz als Markierung aufnehmen – noch ohne Position und verborgen
    async mkAdd(el) {
      const kid = el.dataset.id, ort = el.value; el.value = '';
      if (!ort) return;
      const id = rid();
      const m = ort === '-' ? { id, name: 'Neuer Ort', icon: 'haus', sicht: 'manuell' } : { id, ort, icon: 'haus', sicht: 'bekannt' };
      if (await saveMarkers(kid, list => [...list, m])) { S.mapSel = id; renderMain(); }
    },
    mkSet(el) {
      const f = el.closest('.mkform'); if (!f) return;
      const key = el.dataset.k, val = el.value.trim();
      saveMarkers(f.dataset.map, list => list.map(m => {
        if (m.id !== f.dataset.mid) return m;
        const n = { ...m };
        if (key === 'ort') {
          const old = byId(m.ort);
          if (val) {
            n.ort = val;
            if (n.name === 'Neuer Ort') delete n.name;       // Name kommt vom Schauplatz
            if (!m.ort && n.sicht === 'manuell') n.sicht = 'bekannt';
          } else {
            delete n.ort;
            if (!n.name) n.name = old ? old.title : 'Ohne Namen';
            if (n.sicht === 'bekannt') n.sicht = 'manuell';
          }
        } else if (key === 'name') { if (val) n.name = val; else delete n.name; }
        else n[key] = val;
        return n;
      }));
    },
    pickSession(el) { ls.set('sl.sess.' + S.adv.id, el.value); render(); },
    ackRepairs(el) { if (S.pendingImport) { S.pendingImport.ack = el.checked; importPreview(); } },
    newEntryType(el) {
      const form = el.closest('form');
      const ctx = { ...S.modalCtx, type: el.value, title: form.elements.title.value };
      ctx.parent = T[ctx.type].parents.length ? contextParent(ctx.type) : null;
      newEntryDialog(ctx);
    },
    async setLan(el) {
      try { await api('PUT', 'settings', { lan: el.checked }); } catch (err) { toast(esc(err.message), 'bad'); }
      setTimeout(settingsDialog, 400);
    }
  };

  const SUBMIT = {
    saveEdit() { saveEdit(); },
    async newEntrySubmit(form) {
      const ctx = S.modalCtx || {};
      const el = form.elements;
      const type = el.type ? el.type.value : ctx.type;
      const title = el.title.value.trim(); if (!title) return;
      const parent = el.parent ? el.parent.value || null : null;
      const extra = { ...(ctx.f || {}) };
      if (el.kennung && el.kennung.value.trim()) extra.kennung = el.kennung.value.trim();
      const wantEdit = el.edit ? el.edit.checked : true;
      let e;
      try { e = await createEntry(type, title, parent, extra); } catch { return; } // Dialog bleibt offen
      closeModal();
      if (wantEdit) { await navigate(hrefE(e)); startEdit('entry', e.id, true); }
      else render();
    },
    async newAdvSubmit(form) {
      const title = form.elements.title.value.trim(); if (!title) return;
      let a;
      try { a = await api('POST', 'adventures', { title }); } catch (err) { toast('Nicht angelegt: ' + esc(err.message), 'bad'); return; }
      closeModal();
      await loadList();
      await navigate(`#/a/${a.id}`);
      startEdit('overview');
    },
    async logAdd(form) {
      const ta = form.t;
      const v = ta.value;
      if (!v.trim()) return;
      ta.value = '';
      autoGrow(ta);
      try { await logAdd(v); }
      catch (err) {
        toast('Notiz nicht gespeichert: ' + esc(err.message) + ' – der Text steht wieder im Feld.', 'bad');
        ta.value = v; autoGrow(ta); ta.focus();
        return;
      }
      const inQv = !!form.closest('#qv');
      render();
      const nt = inQv ? $('#qv .logform textarea') : $('.sess-side .logform textarea'); if (nt) nt.focus();
    }
  };

  // ---------------- Ereignisse ----------------
  document.addEventListener('click', ev => {
    // Links in der Sitzung und in der Schnellansicht öffnen die Schnellansicht, statt die Seite zu wechseln.
    // Strg/Cmd-Klick und „Ganze Seite“ wechseln wie gewohnt.
    const qa = ev.target.closest && ev.target.closest('a[href^="#/a/"]');
    if (qa && S.adv && !qa.dataset.act && !qa.hasAttribute('data-qv-full') && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && !ev.altKey && ev.button === 0) {
      const m = qa.getAttribute('href').match(/^#\/a\/[^/]+\/e\/(.+)$/);
      const target = m && byId(decodeURIComponent(m[1]));
      const inQv = !!qa.closest('#qv'), inSess = S.route.view === 's' && !!qa.closest('#main');
      if (target && target.type !== 'karte' && (inQv || inSess)) { ev.preventDefault(); openQuick({ kind: 'e', id: target.id }, inQv); return; }
    }
    if (ev.target.closest && ev.target.closest('[data-qv-full]') && S.qv) S.qv = null;
    const acI = ev.target.closest('.ac-i');
    if (acI) { ev.preventDefault(); acPick(+acI.dataset.i); return; }
    const el = ev.target.closest('[data-act]');
    if (el && ACT[el.dataset.act]) {
      if (el.tagName === 'A' && el.dataset.act !== 'sOpen' && el.dataset.act !== 'openSession') ev.preventDefault();
      if (el.dataset.act === 'sOpen') { ev.preventDefault(); }
      ACT[el.dataset.act](el, ev);
      return;
    }
    if (ev.target.id === 'overlay') closeSearch();
    if (ev.target.id === 'modal') closeModal();
    if (!ev.target.closest('#ac')) hideAc();
    hidePreview();
  });
  document.addEventListener('change', ev => {
    const el = ev.target.closest('[data-change]');
    if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el, ev);
  });
  document.addEventListener('toggle', ev => {
    if (ev.target.dataset && ev.target.dataset.toggle === 'recap') ls.set('sl.recapOpen', ev.target.open);
    if (ev.target.dataset && ev.target.dataset.toggle === 'evway') ls.set('sl.evway', ev.target.open);
    if (ev.target.dataset && ev.target.dataset.fold) ls.set('sl.fold.' + ev.target.dataset.fold, ev.target.open);
    if (ev.target.dataset && ev.target.dataset.ovfold) ls.set('sl.ovfold.' + ev.target.dataset.ovfold, ev.target.open);
    if (ev.target.dataset && ev.target.dataset.card) { if (ev.target.open) S.openCards.add(ev.target.dataset.card); else S.openCards.delete(ev.target.dataset.card); }
  }, true);
  document.addEventListener('submit', ev => {
    const f = ev.target.closest('[data-submit]');
    if (!f) return;
    ev.preventDefault();
    if (SUBMIT[f.dataset.submit]) SUBMIT[f.dataset.submit](f, ev);
  });
  document.addEventListener('input', ev => {
    const el = ev.target;
    if (el.matches && el.matches('textarea.ac, input.ac')) acUpdate(el);
    if (el.dataset && el.dataset.input === 'sheetName' && S.sheet) S.sheet.names[el.dataset.i] = el.value;
    if (el.dataset && el.dataset.input === 'symSizeLive') {
      const st = $(`.mapstage[data-map="${el.dataset.id}"]`); if (st) st.style.setProperty('--sym', el.value);
      const o = $('[data-symsize-out]'); if (o) o.textContent = String(el.value).replace('.', ',') + ' %';
    }
    if (el.dataset && el.dataset.input === 'navFilter') { navFilter = el.value; renderNavList(); }
    if (el.dataset && el.dataset.input === 'qvFilter') { S.qvFilter = el.value; applyQvFilter(); }
    if (el.dataset && el.dataset.input === 'refsFilter') {
      const q = norm(el.value);
      $$('.refs-i', el.closest('fieldset')).forEach(x => { x.hidden = q && !x.dataset.q.includes(q); });
    }
    if (el.dataset && el.dataset.input === 'filterList') {
      const q = norm(el.value);
      $$('table.list tbody tr').forEach(tr => { tr.hidden = q && !tr.dataset.q.includes(q); });
    }
    if (el.matches && el.matches('.logform textarea')) autoGrow(el);
  });
  document.addEventListener('mouseover', ev => {
    if (!canHover) return;
    const a = ev.target.closest('[data-pv]');
    if (!a || a === pvFor) return;
    if (a.closest('#preview')) return;
    pvFor = a;
    clearTimeout(pvTimer);
    pvTimer = setTimeout(() => { if (pvFor === a) showPreview(a); }, 380);
  });
  document.addEventListener('mouseout', ev => {
    const a = ev.target.closest('[data-pv]');
    if (a && !a.contains(ev.relatedTarget)) hidePreview();
  });
  document.addEventListener('mouseup', ev => {
    if (ev.button === 3) { ev.preventDefault(); history.back(); }
    if (ev.button === 4) { ev.preventDefault(); history.forward(); }
  });

  document.addEventListener('keydown', ev => {
    const k = ev.key;
    const inField = ev.target.matches && ev.target.matches('input, textarea, select');

    // Autovervollständigung
    if (acState && !$('#ac').hidden) {
      const n = acState.items.length;
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        ev.preventDefault();
        if (!n) return;
        acState.sel = (acState.sel + (k === 'ArrowDown' ? 1 : -1) + n) % n;
        $$('#ac .ac-i').forEach((x, i) => x.classList.toggle('sel', i === acState.sel));
        return;
      }
      if ((k === 'Enter' || k === 'Tab') && n) { ev.preventDefault(); acPick(acState.sel); return; }
      if (k === 'Escape') { ev.preventDefault(); hideAc(); return; }
    }

    // Suche
    if (!$('#overlay').hidden) {
      const st = searchState, n = st.results.length;
      if (k === 'Escape') { ev.preventDefault(); closeSearch(); return; }
      if (k === 'ArrowDown' || k === 'ArrowUp') {
        ev.preventDefault();
        if (!n) return;
        st.sel = (st.sel + (k === 'ArrowDown' ? 1 : -1) + n) % n;
        $$('#sres .sr').forEach((x, i) => x.classList.toggle('sel', i === st.sel));
        const sel = $('#sres .sel'); if (sel) sel.scrollIntoView({ block: 'nearest' });
        return;
      }
      if (k === 'Enter') { ev.preventDefault(); searchOpen(st.sel); return; }
      return;
    }

    if (!$('#modal').hidden) { if (k === 'Escape') { ev.preventDefault(); closeModal(); } return; }
    if (S.qv && k === 'Escape') { ev.preventDefault(); closeQuick(); return; }

    if ((ev.ctrlKey || ev.metaKey) && (k === 'k' || k === 'K')) { ev.preventDefault(); openSearch(); return; }
    if ((ev.ctrlKey || ev.metaKey) && (k === 's' || k === 'S')) { ev.preventDefault(); if (S.editing) saveEdit(); return; }
    if (ev.altKey && k === 'ArrowLeft') { ev.preventDefault(); history.back(); return; }
    if (ev.altKey && k === 'ArrowRight') { ev.preventDefault(); history.forward(); return; }

    if (S.editing) {
      if (k === 'Escape') { ev.preventDefault(); cancelEdit(); }
      return;
    }
    // Mitschrift: Enter speichert, Umschalt+Enter macht neue Zeile
    if (ev.target.matches && ev.target.matches('.logform textarea') && k === 'Enter' && !ev.shiftKey) {
      ev.preventDefault();
      ev.target.form.requestSubmit();
      return;
    }
    if (inField || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    if (k === '/') { ev.preventDefault(); openSearch(); }
    else if (k === 'e' || k === 'E') {
      if (S.route.view === 'e' && byId(S.route.id)) { ev.preventDefault(); startEdit('entry', S.route.id); }
      else if (S.route.view === 'overview' && S.adv) { ev.preventDefault(); startEdit('overview'); }
    }
    else if ((k === 'w' || k === 'W') && S.route.view === 's') { ev.preventDefault(); ACT.pickScene(); }
    else if ((k === 'p' || k === 'P') && S.adv) { ev.preventDefault(); openPlayerWindow(); }
    else if (k === 'n' || k === 'N') {
      if (S.route.view === 's') {
        ev.preventDefault();
        const t = $$('.logform textarea').find(x => x.offsetParent);
        if (t) t.focus(); else openQuick({ kind: 'log' });
      }
    }
    else if (k === 'Escape') { hidePreview(); document.body.classList.remove('sb-open'); }
  });

  window.addEventListener('beforeunload', ev => { if (S.dirty) { ev.preventDefault(); ev.returnValue = ''; } });
  window.addEventListener('hashchange', onHash);
  $('#main').addEventListener('scroll', () => { hidePreview(); stickyHere(); }, { passive: true });
  window.addEventListener('resize', applySb);

  // ---------------- Live-Abgleich zwischen Laptop und iPad ----------------
  function listen() {
    let es;
    try { es = new EventSource('/api/events'); } catch { return; }
    es.onmessage = async msg => {
      let d; try { d = JSON.parse(msg.data); } catch { return; }
      if (d.list) { await loadList().catch(() => {}); renderSidebar(); if (d.removed && S.adv && d.removed === S.adv.id) { S.adv = null; go('#/'); } }
      if (d.adv && S.adv && d.adv === S.adv.id && d.by !== clientId && d.rev !== S.adv.rev) {
        try {
          S.adv = await api('GET', 'adventures/' + S.adv.id);
          reindex();
          if (S.editing) { renderSidebar(); toast('Auf einem anderen Gerät wurde etwas geändert. Beim Speichern werden die Änderungen zusammengeführt.'); }
          else render();
        } catch { /* */ }
      }
    };
  }

  // ---------------- Start ----------------
  (async () => {
    try { await loadList(); } catch (err) { $('#main').innerHTML = `<div class="page"><p class="err">Server nicht erreichbar: ${esc(err.message)}</p></div>`; return; }
    await route();
    listen();
  })();
})();
