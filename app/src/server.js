'use strict';
// Lokaler HTTP-Server: liefert die Oberfläche aus und speichert Abenteuer.
// Standard: nur dieser Rechner (127.0.0.1). Mit "Zugriff im WLAN" auch das iPad, dann mit PIN.
//
// Speichern: Jede Änderung wird geschrieben, bevor geantwortet wird (store.commit).
// Konflikte: Bearbeitungen schicken ihren Ausgangsstand („base“) mit. Der Server führt Änderungen an
// verschiedenen Feldern zusammen und meldet 409, wenn dasselbe Feld inzwischen anders geändert wurde.
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const store = require('./store');
const SCHEMA = require('../public/schema.js');
const VALIDATE = require('../public/validate.js');

const PUB = path.join(__dirname, '..', 'public');
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon',
  '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.webmanifest': 'application/manifest+json',
  '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif'
};
const REL = require('../public/relations.js');

let settings = null;
let server = null;
const sockets = new Set();
const streams = new Set();
const failures = new Map(); // ip -> { n, until }

class HttpError extends Error {
  constructor(status, body) { super(body && body.error || 'Fehler'); this.status = status; this.body = body; }
}
const conflict = body => { const e = new HttpError(409, { error: 'Konflikt', ...body }); e.code = 'CONFLICT'; return e; };
const invalid = (msg, extra) => { const e = new HttpError(422, { error: msg, ...extra }); e.code = 'INVALID'; return e; };

function loadSettings() {
  settings = store.readJson('einstellungen.json', null) || {};
  let dirty = false;
  if (!settings.port) { settings.port = 4780; dirty = true; }
  if (typeof settings.lan !== 'boolean') { settings.lan = false; dirty = true; }
  if (!/^\d{6}$/.test(settings.pin || '')) { settings.pin = String(crypto.randomInt(0, 1e6)).padStart(6, '0'); dirty = true; }
  if (!Array.isArray(settings.tokens)) { settings.tokens = []; dirty = true; }
  if (dirty) store.writeJson('einstellungen.json', settings);
}

function lanAddresses() {
  const out = [];
  for (const list of Object.values(os.networkInterfaces())) {
    for (const ni of list || []) if (ni.family === 'IPv4' && !ni.internal) out.push(ni.address);
  }
  return out;
}

function isLocal(req) {
  const a = req.socket.remoteAddress || '';
  return a === '127.0.0.1' || a === '::1' || a === '::ffff:127.0.0.1';
}

function cookie(req, name) {
  const m = (req.headers.cookie || '').match(new RegExp('(?:^|;\\s*)' + name + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
}

function send(res, status, body, type) {
  const isObj = body !== null && typeof body === 'object' && !Buffer.isBuffer(body);
  res.writeHead(status, {
    'Content-Type': type || (isObj ? MIME['.json'] : 'text/plain; charset=utf-8'),
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(isObj ? JSON.stringify(body) : body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > 25 * 1024 * 1024) { reject(new HttpError(413, { error: 'Zu groß' })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch { reject(new HttpError(400, { error: 'Ungültiges JSON' })); }
    });
    req.on('error', reject);
  });
}

// Rohdaten (Bilder); erkennt das Format am Dateianfang, nicht an der Angabe des Browsers
function readRaw(req, limit) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', c => {
      size += c.length;
      if (size > limit) { reject(new HttpError(413, { error: `Das Bild ist zu groß (höchstens ${Math.round(limit / 1048576)} MB).` })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}
function imageType(b) {
  if (b.length > 8 && b[0] === 0x89 && b.toString('ascii', 1, 4) === 'PNG') return 'png';
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'jpg';
  if (b.length > 12 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (b.length > 6 && /^GIF8[79]a$/.test(b.toString('ascii', 0, 6))) return 'gif';
  return null;
}

function broadcast(msg) {
  const line = `data: ${JSON.stringify(msg)}\n\n`;
  for (const res of streams) { try { res.write(line); } catch { /* geschlossen */ } }
}

// Änderung ausführen, schreiben, anderen Geräten melden
function mutate(req, advId, what, fn) {
  const result = store.commit(advId, fn);
  const a = store.get(advId);
  broadcast({ adv: advId, rev: a.rev, by: req.headers['x-client'] || '', what });
  return { ok: true, rev: a.rev, ...(result || {}) };
}

// ---------- Zusammenführen ----------
const same = (x, y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
const empty = v => v === undefined || v === null || v === '';
function pick3(key, b, m, c, conflicts) {
  if (same(m, b)) return c;                 // ich habe es nicht geändert
  if (same(c, b) || same(c, m)) return m;   // nur ich habe es geändert (oder gleich)
  conflicts.push({ key, mine: m ?? null, theirs: c ?? null });
  return c;
}
function mergeFields(base, mine, cur, keys, conflicts) {
  const out = { ...cur };
  for (const k of keys) {
    const v = pick3(k, base[k], mine[k], cur[k], conflicts);
    if (empty(v)) delete out[k]; else out[k] = v;
  }
  return out;
}

// ---------- statische Dateien ----------
function serveStatic(req, res, pathname) {
  let rel = pathname === '/' ? '/index.html' : pathname;
  try { rel = decodeURIComponent(rel); } catch { return send(res, 400, 'Ungültiger Pfad'); }
  const full = path.normalize(path.join(PUB, rel));
  if (!full.startsWith(PUB + path.sep)) return send(res, 403, 'Verboten');
  fs.readFile(full, (err, data) => {
    if (err) return send(res, 404, 'Nicht gefunden');
    res.writeHead(200, {
      'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(data);
  });
}

// ---------- Anmeldung für Geräte im WLAN ----------
function authorized(req) {
  if (isLocal(req)) return true;
  if (!settings.lan) return false;
  const t = cookie(req, 'sl_token');
  return !!t && settings.tokens.includes(t);
}

async function handleLogin(req, res) {
  const ip = req.socket.remoteAddress || '?';
  const f = failures.get(ip);
  if (f && f.until > Date.now()) return send(res, 429, { error: 'Zu viele Versuche. Bitte kurz warten.' });
  const body = await readBody(req);
  if (!settings.lan) return send(res, 403, { error: 'Zugriff im WLAN ist ausgeschaltet.' });
  if (String(body.pin || '') !== settings.pin) {
    const n = (f ? f.n : 0) + 1;
    failures.set(ip, { n, until: n >= 5 ? Date.now() + 60_000 : 0 });
    return send(res, 401, { error: 'PIN falsch.' });
  }
  failures.delete(ip);
  const token = crypto.randomBytes(24).toString('hex');
  const tokens = [...settings.tokens, token].slice(-20);
  store.writeJson('einstellungen.json', { ...settings, tokens });
  settings.tokens = tokens;
  res.setHeader('Set-Cookie', `sl_token=${token}; Path=/; Max-Age=31536000; HttpOnly; SameSite=Strict`);
  send(res, 200, { ok: true });
}

// ---------- Einträge ----------
function cleanEntry(b, id) {
  if (!b || typeof b !== 'object') throw invalid('Eintrag ungültig');
  if (!SCHEMA.types[b.type]) throw invalid(`Unbekannte Art „${String(b.type).slice(0, 40)}“`);
  return {
    id,
    type: b.type,
    title: String(b.title || 'Ohne Titel').trim().slice(0, 300) || 'Ohne Titel',
    parent: b.parent && store.validId(b.parent) ? b.parent : null,
    order: Number.isFinite(b.order) ? b.order : 0,
    f: b.f && typeof b.f === 'object' && !Array.isArray(b.f) ? b.f : {}
  };
}

function checkParent(a, e) {
  if (!e.parent) return;
  const t = SCHEMA.types[e.type];
  const p = a.entries.find(x => x.id === e.parent);
  if (!p) throw invalid('Der übergeordnete Eintrag existiert nicht (mehr).');
  if (!t.parents.includes(p.type)) throw invalid(`${t.label} kann nicht unter ${SCHEMA.types[p.type].label} liegen.`);
  let x = p, guard = 0;
  while (x && guard++ < 100) {
    if (x.id === e.id) throw invalid('Ein Eintrag kann nicht in sich selbst liegen.');
    x = x.parent ? a.entries.find(y => y.id === x.parent) : null;
  }
}

function putEntry(a, eid, body) {
  const mine = cleanEntry(body.entry, eid);
  const idx = a.entries.findIndex(e => e.id === eid);
  const cur = idx >= 0 ? a.entries[idx] : null;
  const now = new Date().toISOString();
  if (!body.base) {
    if (cur) throw conflict({ reason: 'exists', current: cur, message: 'Diesen Eintrag gibt es schon.' });
    const e = { ...mine, v: 1, created: now, updated: now };
    checkParent(a, e);
    cleanSpecial(a, e);
    a.entries.push(e);
    return { entry: e };
  }
  if (!cur) throw conflict({ reason: 'deleted', message: 'Der Eintrag wurde auf einem anderen Gerät gelöscht.' });
  if (cur.type !== mine.type) throw invalid('Die Art eines Eintrags lässt sich nicht ändern.');
  const base = cleanEntry({ ...body.base, type: cur.type }, eid);
  const conflicts = [];
  const top = mergeFields(base, mine, cur, ['title', 'parent', 'order'], conflicts);
  const keys = new Set([...Object.keys(base.f), ...Object.keys(mine.f), ...Object.keys(cur.f || {})]);
  const f = mergeFields(base.f, mine.f, cur.f || {}, [...keys], conflicts);
  if (conflicts.length) throw conflict({ reason: 'fields', conflicts, current: cur });
  const e = { ...cur, title: top.title || cur.title, parent: top.parent || null, order: top.order ?? cur.order, f, v: (cur.v || 1) + 1, updated: now };
  checkParent(a, e);
  cleanSpecial(a, e);
  a.entries[idx] = e;
  return { entry: e };
}

// Kartenbild, Markierungen, Verweislisten und Tageszeit: Form prüfen, Verweise nur auf vorhandene Einträge
function cleanSpecial(a, e) {
  for (const f of SCHEMA.types[e.type].fields) {
    const v = e.f[f.key];
    if (v === undefined) continue;
    if (f.kind === 'image' && (typeof v !== 'string' || !VALIDATE.MEDIA_RE.test(v))) throw invalid(`Ungültige Bilddatei: ${f.label}.`);
    if (f.kind === 'markers') {
      const r = VALIDATE.cleanMarkers(v, id => a.entries.find(x => x.id === id) || null, store.newId);
      if (r.problems.length) throw invalid('Markierungen ungültig: ' + r.problems.join(', '));
      if (r.list.length) e.f[f.key] = r.list; else delete e.f[f.key];
    }
    if (f.kind === 'size') {
      const n = VALIDATE.cleanSize(v, f);
      if (n === null) throw invalid(`${f.label}: Zahl erwartet.`);
      e.f[f.key] = n;
    }
    if (f.kind === 'symbols') {
      const r = VALIDATE.cleanSymbols(v, store.newId);
      if (r.problems.length) throw invalid('Symbole ungültig: ' + r.problems.join(', '));
      if (r.list.length) e.f[f.key] = r.list; else delete e.f[f.key];
    }
    if (f.kind === 'refs') {
      if (!Array.isArray(v)) throw invalid(`${f.label}: Liste erwartet.`);
      const keep = [];
      for (const id of v) {
        const t = typeof id === 'string' && a.entries.find(x => x.id === id);
        if (!t || !f.refTypes.includes(t.type)) throw invalid(`${f.label}: unbekannter oder unpassender Eintrag.`);
        if (!keep.includes(id)) keep.push(id);
      }
      if (keep.length) e.f[f.key] = keep; else delete e.f[f.key];
    }
    if (f.kind === 'phase') {
      if (typeof v !== 'string') throw invalid(`${f.label}: Text erwartet.`);
      e.f[f.key] = v.trim().slice(0, 40);
      if (!e.f[f.key]) delete e.f[f.key];
    }
  }
}

// ---------- Spielstand ----------
const STATE_KEYS = {
  zustand: v => SCHEMA.HINT_STATES.includes(v),
  verstanden: v => typeof v === 'boolean',
  bekannt: v => typeof v === 'boolean',
  besucht: v => typeof v === 'boolean',
  stand: v => Number.isInteger(v) && v >= 0 && v <= 12,
  // Ereignisse: fällig, zurückgestellt, mitgeteilt, entfällt
  ereignis: v => SCHEMA.EVENT_STATES.includes(v),
  // Karten: von Hand freigegebene Markierungen { markierungsId: true }
  sichtbar: v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.entries(v).every(([k, x]) => store.validId(k) && x === true),
  // Spielerfenster „Fundstücke“: Gegenstand im Gruppeninventar, Hinweis als Handout-Abschnitt freigegeben
  inventar: v => v === true,
  handout: v => v === true
};
const STATE_TYPES = { ereignis: 'ereignis', inventar: 'gegenstand', handout: 'hinweis' };
function patchState(a, body) {
  const changes = body.entries && typeof body.entries === 'object' ? body.entries : {};
  for (const [id, vals] of Object.entries(changes)) {
    const target = a.entries.find(e => e.id === id);
    if (!target) throw invalid('Unbekannter Eintrag im Spielstand.');
    if (vals && 'ereignis' in vals && target.type !== 'ereignis') throw invalid('Nur Ereignisse haben einen Ereigniszustand.');
    for (const [k, t] of Object.entries(STATE_TYPES)) if (vals && k in vals && vals[k] !== null && target.type !== t) throw invalid(`„${k}“ gibt es nur bei ${SCHEMA.types[t].plural}.`);
    const s = { ...(a.state.entries[id] || {}) };
    for (const [k, v] of Object.entries(vals || {})) {
      if (!STATE_KEYS[k]) throw invalid(`Unbekannter Spielstand „${k}“.`);
      if (v === null) delete s[k];
      else if (!STATE_KEYS[k](v)) throw invalid(`Ungültiger Wert für „${k}“.`);
      else s[k] = v;
    }
    if (Object.keys(s).length) a.state.entries[id] = s; else delete a.state.entries[id];
  }
  if ('zeit' in body) {
    // Ereignisse, deren Tageszeit erreicht oder übersprungen ist, dauerhaft als fällig speichern –
    // auch solche, die schon zur bisherigen Zeit fällig waren. So gehen sie beim Zurückstellen
    // der Uhr nicht verloren, und erledigte lösen nie erneut aus.
    const zeit = typeof body.zeit === 'string' ? body.zeit.slice(0, 40) : '';
    // Was in derselben Anfrage ausdrücklich gesetzt wurde (z. B. zurückgesetzt), hat Vorrang vor der bisherigen Zeit.
    const due = [...REL.eventsDueAt(a, a.state.zeit || '').filter(e => !(changes[e.id] && 'ereignis' in changes[e.id])), ...REL.eventsDueAt(a, zeit)];
    for (const e of due) a.state.entries[e.id] = { ...(a.state.entries[e.id] || {}), ereignis: 'faellig' };
    a.state.zeit = zeit;
  }
  if ('karte' in body) {
    if (body.karte && !a.entries.some(e => e.id === body.karte && e.type === 'karte')) throw invalid('Unbekannte Karte.');
    if (body.karte) a.state.karte = body.karte; else delete a.state.karte;
  }
  if ('anzeige' in body) setShown(a, body.anzeige);
  return { state: a.state };
}
// Präsentation im Spielerfenster (Titelbild, Karte, Fundstücke). Reine Ansicht: ändert keine Freigabe.
// n zählt jede Anweisung, damit das Spielerfenster auch eine wiederholte erkennt.
function setShown(a, v) {
  if (v === null) { delete a.state.anzeige; return; }
  if (!v || typeof v !== 'object' || !SCHEMA.ANZEIGE_MODI.includes(v.modus)) throw invalid('Ungültige Ansicht für das Spielerfenster.');
  const next = { modus: v.modus, n: ((a.state.anzeige && a.state.anzeige.n) || 0) + 1 };
  if (v.modus === 'fund' && v.fund) {
    if (!a.entries.some(e => e.id === v.fund && e.type === 'gegenstand')) throw invalid('Unbekannter Gegenstand.');
    next.fund = v.fund;
  }
  a.state.anzeige = next;
}
// „Einladung zeigen“: gibt genau den Einstiegs-Gegenstand und seine Abschnitte mit Spielertext frei
// und öffnet ihn im Spielerfenster. Andere Freigaben bleiben unverändert.
function showIntroItem(a) {
  const g = REL.introItem(a);
  if (!g) throw invalid('Im Überblick ist kein Einstiegs-Fundstück eingetragen.');
  if (!REL.itemPublic(a, g)) throw invalid('Der Einstiegs-Gegenstand hat keinen Namen für die Spieler.');
  const released = [g.id];
  a.state.entries[g.id] = { ...(a.state.entries[g.id] || {}), inventar: true };
  for (const h of REL.itemSections(a, g.id)) {
    if (typeof h.f.spielertext !== 'string' || !h.f.spielertext.trim()) continue;
    a.state.entries[h.id] = { ...(a.state.entries[h.id] || {}), handout: true };
    released.push(h.id);
  }
  setShown(a, { modus: 'fund', fund: g.id });
  return { state: a.state, released };
}

// ---------- Sitzungen ----------
const SESSION_FIELDS = ['nr', 'titel', 'datum', 'rueckblick', 'plan'];
function putSession(a, sid, body) {
  const mine = body.session && typeof body.session === 'object' ? body.session : null;
  if (!mine) throw invalid('Sitzung ungültig');
  const idx = a.sessions.findIndex(s => s.id === sid);
  const cur = idx >= 0 ? a.sessions[idx] : null;
  if (!body.base) {
    if (cur) throw conflict({ reason: 'exists', current: cur });
    const s = { id: sid, v: 1, log: [], spotlight: {}, szene: null, created: new Date().toISOString() };
    for (const k of SESSION_FIELDS) if (!empty(mine[k])) s[k] = mine[k];
    if (mine.szene && a.entries.some(e => e.id === mine.szene)) s.szene = mine.szene;
    a.sessions.push(s);
    return { session: s };
  }
  if (!cur) throw conflict({ reason: 'deleted', message: 'Die Sitzung wurde auf einem anderen Gerät gelöscht.' });
  const conflicts = [];
  const merged = mergeFields(body.base, mine, cur, SESSION_FIELDS, conflicts);
  if (conflicts.length) throw conflict({ reason: 'fields', conflicts, current: cur });
  const s = { ...merged, id: sid, log: cur.log, spotlight: cur.spotlight, szene: cur.szene, v: (cur.v || 1) + 1 };
  a.sessions[idx] = s;
  return { session: s };
}
function sessionOp(a, sid, op) {
  const s = a.sessions.find(x => x.id === sid);
  if (!s) throw conflict({ reason: 'deleted', message: 'Die Sitzung gibt es nicht mehr.' });
  s.log = Array.isArray(s.log) ? s.log : [];
  s.spotlight = s.spotlight && typeof s.spotlight === 'object' ? s.spotlight : {};
  switch (op && op.op) {
    case 'log': {
      const text = String(op.text || '').trim().slice(0, 4000);
      if (!text) throw invalid('Leere Notiz');
      const id = store.validId(op.id) ? op.id : store.newId();
      if (!s.log.some(l => l.id === id)) s.log.push({ id, t: new Date().toISOString(), text, ...(op.auto ? { auto: true } : {}) });
      break;
    }
    case 'logDel': s.log = s.log.filter(l => l.id !== op.id); break;
    case 'scene':
      if (op.value && !a.entries.some(e => e.id === op.value)) throw invalid('Unbekannte Szene');
      s.szene = op.value || null;
      break;
    case 'spot': {
      const n = (s.spotlight[op.id] || 0) + (op.d === -1 ? -1 : 1);
      s.spotlight[op.id] = Math.max(0, n);
      break;
    }
    case 'spotReset': s.spotlight = {}; break;
    default: throw invalid('Unbekannte Sitzungsaktion');
  }
  s.v = (s.v || 1) + 1;
  return { session: s };
}

// ---------- Import und Aktualisierung ----------
function checkImport(data, acceptRepairs) {
  const r = VALIDATE.validate(data, { newId: store.newId });
  if (r.critical) throw invalid('Der Import ist nicht möglich.', { issues: r.issues });
  const repairs = r.issues.filter(i => i.level === 'korrektur');
  if (repairs.length && !acceptRepairs) throw invalid('Der Import müsste Daten verändern. Bitte die Korrekturen prüfen und bestätigen.', { issues: r.issues, needsAccept: true });
  return r;
}

function applyUpdate(a, body) {
  const upserts = Array.isArray(body.upserts) ? body.upserts : [];
  const deletes = new Set(Array.isArray(body.deletes) ? body.deletes : []);
  const candidate = JSON.parse(JSON.stringify({ title: a.title, overview: a.overview, entries: a.entries, state: { entries: {} }, sessions: [], format: VALIDATE.FORMAT }));
  if (typeof body.title === 'string' && body.title.trim()) candidate.title = body.title.trim();
  if (body.overview && typeof body.overview === 'object') candidate.overview = body.overview;
  candidate.entries = candidate.entries.filter(e => !deletes.has(e.id));
  const now = new Date().toISOString();
  for (const u of upserts) {
    if (!u || typeof u !== 'object' || !store.validId(u.id)) throw invalid('Aktualisierung enthält einen Eintrag ohne gültige ID.');
    const i = candidate.entries.findIndex(e => e.id === u.id);
    if (i >= 0) {
      const cur = candidate.entries[i];
      candidate.entries[i] = { ...cur, type: u.type, title: u.title, parent: u.parent || null, order: Number.isFinite(u.order) ? u.order : cur.order, f: u.f || {}, v: (cur.v || 1) + 1, updated: now };
    } else {
      candidate.entries.push({ id: u.id, type: u.type, title: u.title, parent: u.parent || null, order: u.order || 0, f: u.f || {}, v: 1, created: now, updated: now });
    }
  }
  const r = checkImport(candidate, body.acceptRepairs);
  // Sicherung vor der Aktualisierung
  store.writeBackup(`${a.id}-vor-aktualisierung-${now.replace(/[:.]/g, '-')}.json`, a);
  a.title = r.data.title;
  a.overview = r.data.overview;
  a.entries = r.data.entries;
  // Spielstand und Sitzungen bleiben unangetastet; nur Spielstand gelöschter Einträge entfällt
  const ids = new Set(a.entries.map(e => e.id));
  for (const id of Object.keys(a.state.entries)) if (!ids.has(id)) delete a.state.entries[id];
  return { issues: r.issues };
}

// ---------- API ----------
async function api(req, res, parts) {
  const m = req.method;

  if (parts[0] === 'events' && m === 'GET') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 2000\n\n');
    streams.add(res);
    const ping = setInterval(() => { try { res.write(': ping\n\n'); } catch { /* */ } }, 25000);
    req.on('close', () => { clearInterval(ping); streams.delete(res); });
    return;
  }

  if (parts[0] === 'settings') {
    if (!isLocal(req)) return send(res, 403, { error: 'Nur am Laptop änderbar.' });
    if (m === 'GET') return send(res, 200, { lan: settings.lan, pin: settings.pin, port: settings.port, addresses: lanAddresses() });
    if (m === 'PUT') {
      const b = await readBody(req);
      const next = { ...settings };
      let relisten = false;
      if (typeof b.lan === 'boolean' && b.lan !== settings.lan) { next.lan = b.lan; relisten = true; }
      if (b.newPin) { next.pin = String(crypto.randomInt(0, 1e6)).padStart(6, '0'); next.tokens = []; }
      store.writeJson('einstellungen.json', next);
      settings = next;
      send(res, 200, { lan: settings.lan, pin: settings.pin, port: settings.port, addresses: lanAddresses() });
      if (relisten) setTimeout(() => listen().catch(err => console.error('Neustart des Servers fehlgeschlagen:', err.message)), 50);
      return;
    }
  }

  // Bilder hochladen und ausliefern
  if (parts[0] === 'medien') {
    if (m === 'POST' && parts.length === 1) {
      const buf = await readRaw(req, 40 * 1024 * 1024);
      const ext = imageType(buf);
      if (!ext) return send(res, 415, { error: 'Unbekanntes Bildformat. Möglich sind PNG, JPG, WebP und GIF.' });
      return send(res, 200, { datei: store.saveMedia(buf, ext) });
    }
    if (m === 'GET' && parts.length === 2) {
      const full = store.mediaPath(parts[1]);
      if (!full) return send(res, 404, { error: 'Nicht gefunden' });
      return fs.readFile(full, (err, data) => {
        if (err) return send(res, 404, { error: 'Nicht gefunden' });
        res.writeHead(200, { 'Content-Type': MIME[path.extname(full).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'private, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
        res.end(data);
      });
    }
  }

  // Spielerfenster: eigens zusammengestellte Daten (nur sichtbare Markierungen, Name, Symbol, Position)
  if (parts[0] === 'spieler' && parts[1] === 'karte' && m === 'GET') {
    const a = store.get(parts[2]);
    if (!a) return send(res, 404, { error: 'Abenteuer nicht gefunden' });
    return send(res, 200, REL.playerMap(a, store.validId(parts[3]) ? parts[3] : null));
  }

  // Spielerfenster „Fundstücke“: nur freigegebene Gegenstände und Abschnitte, nur öffentliche Felder
  if (parts[0] === 'spieler' && parts[1] === 'fundstuecke' && m === 'GET') {
    const a = store.get(parts[2]);
    if (!a) return send(res, 404, { error: 'Abenteuer nicht gefunden' });
    return send(res, 200, REL.playerItems(a));
  }

  // Spielerfenster „Titel“ und Präsentationswunsch der Spielleitung: nur öffentliche Titelfelder und Ansicht
  if (parts[0] === 'spieler' && parts[1] === 'anzeige' && m === 'GET') {
    const a = store.get(parts[2]);
    if (!a) return send(res, 404, { error: 'Abenteuer nicht gefunden' });
    return send(res, 200, REL.playerShow(a));
  }

  if (parts[0] !== 'adventures') return send(res, 404, { error: 'Unbekannt' });

  if (parts.length === 1) {
    if (m === 'GET') return send(res, 200, store.list());
    if (m === 'POST') {
      const b = await readBody(req);
      let data;
      if (b.beispiel) data = require('./beispiel')(store.newId);
      else if (b.import !== undefined) {
        const r = checkImport(b.import, b.acceptRepairs);
        data = r.data;
        delete data.id;
      } else data = { title: String(b.title || 'Neues Abenteuer').slice(0, 200) };
      const a = store.create(data);
      broadcast({ list: true });
      return send(res, 200, a);
    }
  }

  const id = parts[1];
  if (!store.get(id)) return send(res, 404, { error: 'Abenteuer nicht gefunden' });

  if (parts.length === 2) {
    if (m === 'GET') return send(res, 200, store.get(id));
    if (m === 'DELETE') { store.remove(id); broadcast({ list: true, removed: id }); return send(res, 200, { ok: true }); }
  }

  if (parts[2] === 'meta' && m === 'PUT') {
    const b = await readBody(req);
    const r = mutate(req, id, 'meta', a => {
      const mine = { title: typeof b.title === 'string' && b.title.trim() ? b.title.trim().slice(0, 200) : a.title, ...(b.overview || {}) };
      const cur = { title: a.title, ...a.overview };
      const base = b.base ? { title: b.base.title, ...(b.base.overview || {}) } : cur;
      const conflicts = [];
      const keys = new Set([...Object.keys(mine), ...Object.keys(cur), ...Object.keys(base)]);
      const merged = mergeFields(base, mine, cur, [...keys], conflicts);
      if (conflicts.length) throw conflict({ reason: 'fields', conflicts, current: { title: a.title, overview: a.overview } });
      a.title = merged.title || a.title;
      delete merged.title;
      a.overview = merged;
      a.metaV = (a.metaV || 1) + 1;
      return { title: a.title, overview: a.overview };
    });
    broadcast({ list: true });
    return send(res, 200, r);
  }

  if (parts[2] === 'entries' && store.validId(parts[3])) {
    const eid = parts[3];
    if (m === 'PUT') { const b = await readBody(req); return send(res, 200, mutate(req, id, 'entry', a => putEntry(a, eid, b))); }
    if (m === 'PATCH') {
      // Nur Reihenfolge (Verschieben); Inhalte laufen über PUT mit Ausgangsstand
      const b = await readBody(req);
      return send(res, 200, mutate(req, id, 'entry', a => {
        const e = a.entries.find(x => x.id === eid);
        if (!e) throw conflict({ reason: 'deleted', message: 'Der Eintrag wurde gelöscht.' });
        if (!Number.isFinite(b.order)) throw invalid('Reihenfolge fehlt');
        e.order = b.order;
        e.v = (e.v || 1) + 1;
        return { entry: e };
      }));
    }
    if (m === 'DELETE') {
      return send(res, 200, mutate(req, id, 'entry', a => {
        const idx = a.entries.findIndex(e => e.id === eid);
        if (idx < 0) return { already: true };
        const gone = a.entries.splice(idx, 1)[0];
        for (const e of a.entries) if (e.parent === eid) e.parent = null; // Kinder bleiben erhalten
        // Markierungen auf Karten behalten ihren Namen, verlieren aber den Verweis
        for (const k of a.entries) if (k.type === 'karte' && Array.isArray(k.f.marker) && k.f.marker.some(m => m.ort === eid)) {
          k.f.marker = k.f.marker.map(m => m.ort === eid ? { ...m, ort: undefined, name: m.name || gone.title, sicht: m.sicht === 'bekannt' ? 'manuell' : m.sicht } : m)
            .map(m => JSON.parse(JSON.stringify(m)));
          k.v = (k.v || 1) + 1;
        }
        // Verweislisten (z. B. Hinweise eines Ereignisses) verlieren den gelöschten Eintrag
        for (const k of a.entries) for (const f of SCHEMA.types[k.type].fields) {
          if (f.kind === 'refs' && Array.isArray(k.f[f.key]) && k.f[f.key].includes(eid)) {
            k.f[f.key] = k.f[f.key].filter(x => x !== eid);
            if (!k.f[f.key].length) delete k.f[f.key];
            k.v = (k.v || 1) + 1;
          }
        }
        if (a.state.karte === eid) delete a.state.karte;
        delete a.state.entries[eid];
        return {};
      }));
    }
  }

  if (parts[2] === 'state') {
    if (m === 'PATCH') { const b = await readBody(req); return send(res, 200, mutate(req, id, 'state', a => patchState(a, b))); }
    if (m === 'POST' && parts[3] === 'einladung') return send(res, 200, mutate(req, id, 'state', a => showIntroItem(a)));
    if (m === 'POST' && parts[3] === 'reset') {
      return send(res, 200, mutate(req, id, 'state', a => {
        store.writeBackup(`${a.id}-spielstand-${new Date().toISOString().replace(/[:.]/g, '-')}.json`, { title: a.title, state: a.state, sessions: a.sessions });
        a.state = { entries: {}, zeit: '' };
        return { state: a.state };
      }));
    }
  }

  if (parts[2] === 'sessions' && store.validId(parts[3])) {
    const sid = parts[3];
    if (m === 'PUT') { const b = await readBody(req); return send(res, 200, mutate(req, id, 'session', a => putSession(a, sid, b))); }
    if (m === 'POST' && parts[4] === 'ops') { const b = await readBody(req); return send(res, 200, mutate(req, id, 'session', a => sessionOp(a, sid, b))); }
    if (m === 'DELETE') return send(res, 200, mutate(req, id, 'session', a => { a.sessions = a.sessions.filter(s => s.id !== sid); return {}; }));
  }

  if (parts[2] === 'update' && m === 'POST') {
    const b = await readBody(req);
    const r = mutate(req, id, 'update', a => applyUpdate(a, b));
    broadcast({ list: true });
    return send(res, 200, r);
  }

  return send(res, 404, { error: 'Unbekannt' });
}

// ---------- Anfragen ----------
async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  try {
    if (p === '/api/login' && req.method === 'POST') return await handleLogin(req, res);
    if (!authorized(req)) {
      if (!settings.lan && !isLocal(req)) return send(res, 403, 'Zugriff im WLAN ist ausgeschaltet.');
      if (p.startsWith('/api/')) return send(res, 401, { error: 'Anmeldung nötig' });
      if (p === '/login.html' || p === '/app.css' || p.startsWith('/fonts/')) return serveStatic(req, res, p);
      res.writeHead(302, { Location: '/login.html' });
      return res.end();
    }
    if (p.startsWith('/api/')) return await api(req, res, p.slice(5).split('/').filter(Boolean));
    return serveStatic(req, res, p);
  } catch (err) {
    if (res.headersSent) return;
    if (err instanceof HttpError) return send(res, err.status, err.body);
    if (err.code === 'SAVE_FAILED') { console.error(err.message); return send(res, 500, { error: err.message, code: 'SAVE_FAILED' }); }
    console.error(err);
    send(res, 500, { error: err.message });
  }
}

function closeServer() {
  return new Promise(resolve => {
    if (!server) return resolve();
    for (const s of streams) { try { s.end(); } catch { /* */ } }
    streams.clear();
    for (const s of sockets) s.destroy();
    sockets.clear();
    server.close(() => resolve());
    server = null;
  });
}

async function listen() {
  await closeServer();
  server = http.createServer(handle);
  server.on('connection', s => { sockets.add(s); s.on('close', () => sockets.delete(s)); });
  await new Promise((resolve, reject) => {
    server.once('error', err => reject(err.code === 'EADDRINUSE'
      ? new Error(`Port ${settings.port} ist schon belegt. Läuft die App bereits?`) : err));
    server.listen(settings.port, settings.lan ? '0.0.0.0' : '127.0.0.1', resolve);
  });
}

async function start({ dataDir, port }) {
  store.init(dataDir);
  loadSettings();
  if (port !== undefined) settings.port = port; // für Tests: anderer Port (0 = frei), ohne die Einstellungen zu verändern
  await listen();
  return { port: server.address().port };
}

function stop() { return closeServer(); }

module.exports = { start, stop, store };
