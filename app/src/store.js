'use strict';
// Ablage: ein Abenteuer = eine JSON-Datei.
// Jede Änderung wird sofort und atomar geschrieben (temporäre Datei + Umbenennen), bevor der Server antwortet.
// Schlägt das Schreiben fehl, wird der Zustand im Speicher zurückgerollt und der Fehler weitergereicht.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const VALIDATE = require('../public/validate.js');

let dirs = null;
const cache = new Map();     // id -> Abenteuer
const backedUp = new Set();  // "id|datum" – heute schon gesichert

// Für Tests: Schreibfehler simulieren (z. B. volle Platte, fehlende Rechte)
const faults = { write: false };

const ID_RE = /^[a-z0-9-]{1,48}$/i;

class SaveError extends Error {
  constructor(msg, cause) { super(msg); this.code = 'SAVE_FAILED'; this.cause = cause; }
}

function init(dataDir) {
  dirs = {
    root: dataDir,
    adv: path.join(dataDir, 'abenteuer'),
    backup: path.join(dataDir, 'sicherungen'),
    trash: path.join(dataDir, 'papierkorb'),
    media: path.join(dataDir, 'medien')
  };
  for (const d of Object.values(dirs)) fs.mkdirSync(d, { recursive: true });
  cache.clear();
  backedUp.clear();
}

function newId() { return crypto.randomBytes(6).toString('hex'); }
function validId(id) { return typeof id === 'string' && ID_RE.test(id); }
function file(id) { return path.join(dirs.adv, id + '.json'); }

function writeAtomic(p, data) {
  if (faults.write) throw new Error('Simulierter Schreibfehler');
  const tmp = p + '.tmp';
  fs.writeFileSync(tmp, data, 'utf8');
  fs.renameSync(tmp, p);
}

function list() {
  const out = [];
  for (const name of fs.readdirSync(dirs.adv)) {
    if (!name.endsWith('.json')) continue;
    const id = name.slice(0, -5);
    if (!validId(id)) continue;
    const a = get(id);
    if (a) out.push({ id: a.id, title: a.title, updated: a.updated, entries: a.entries.length });
  }
  out.sort((x, y) => (y.updated || '').localeCompare(x.updated || ''));
  return out;
}

function get(id) {
  if (!validId(id)) return null;
  if (cache.has(id)) return cache.get(id);
  let a;
  try {
    a = JSON.parse(fs.readFileSync(file(id), 'utf8'));
  } catch (err) {
    if (err.code !== 'ENOENT') console.error(`Abenteuer ${id} nicht lesbar:`, err.message);
    return null;
  }
  a.id = id;
  if ((a.format || 1) < VALIDATE.FORMAT) {
    // Dokumentierte Migration: vorher eine Kopie ablegen
    try {
      const dest = path.join(dirs.backup, `${id}-vor-format-${VALIDATE.FORMAT}.json`);
      if (!fs.existsSync(dest)) fs.copyFileSync(file(id), dest);
      VALIDATE.migrate(a);
      writeAtomic(file(id), JSON.stringify(a, null, 2));
    } catch (err) {
      console.error(`Migration von ${id} fehlgeschlagen:`, err.message);
      VALIDATE.migrate(a); // im Speicher trotzdem nutzbar; gespeichert wird beim nächsten Schreiben
    }
  } else {
    VALIDATE.migrate(a);
  }
  cache.set(id, a);
  return a;
}

function backupOnce(id) {
  const day = new Date().toISOString().slice(0, 10);
  const key = id + '|' + day;
  if (backedUp.has(key)) return;
  const src = file(id);
  if (!fs.existsSync(src)) { backedUp.add(key); return; }
  try {
    const dest = path.join(dirs.backup, `${id}-${day}.json`);
    if (!fs.existsSync(dest)) fs.copyFileSync(src, dest);
    const mine = fs.readdirSync(dirs.backup).filter(n => n.startsWith(id + '-') && /\d{4}-\d{2}-\d{2}\.json$/.test(n)).sort();
    for (const old of mine.slice(0, Math.max(0, mine.length - 14))) fs.unlinkSync(path.join(dirs.backup, old));
    backedUp.add(key);
  } catch (err) {
    console.error(`Tagessicherung für ${id} fehlgeschlagen:`, err.message); // blockiert das Speichern nicht
  }
}

function create(data) {
  const id = newId();
  const now = new Date().toISOString();
  const a = { ...(data || {}), id, title: (data && data.title) || 'Neues Abenteuer', created: now, updated: now, rev: 1, format: VALIDATE.FORMAT };
  VALIDATE.migrate(a);
  a.format = VALIDATE.FORMAT;
  try {
    writeAtomic(file(id), JSON.stringify(a, null, 2));
  } catch (err) {
    throw new SaveError('Das Abenteuer konnte nicht gespeichert werden: ' + err.message, err);
  }
  cache.set(id, a);
  return a;
}

// Führt eine Änderung aus und schreibt sie. Bei einem Schreibfehler bleibt der alte Stand erhalten.
function commit(id, mutate) {
  const a = get(id);
  if (!a) throw new Error('Abenteuer nicht gefunden');
  const snapshot = JSON.stringify(a);
  let result;
  try {
    result = mutate(a);
    a.rev = (a.rev || 0) + 1;
    a.updated = new Date().toISOString();
    backupOnce(id);
    writeAtomic(file(id), JSON.stringify(a, null, 2));
  } catch (err) {
    cache.set(id, JSON.parse(snapshot));
    if (err.code === 'CONFLICT' || err.code === 'INVALID') throw err;
    throw new SaveError('Die Änderung konnte nicht gespeichert werden: ' + err.message, err);
  }
  return result;
}

function remove(id) {
  const a = get(id);
  if (!a) return false;
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  try {
    if (faults.write) throw new Error('Simulierter Schreibfehler');
    fs.renameSync(file(id), path.join(dirs.trash, `${id}-${stamp}.json`));
  } catch (err) {
    throw new SaveError('Das Abenteuer konnte nicht in den Papierkorb verschoben werden: ' + err.message, err);
  }
  cache.delete(id);
  return true;
}

function writeBackup(name, data) {
  writeAtomic(path.join(dirs.backup, name), JSON.stringify(data, null, 2));
}

function readJson(name, fallback) {
  try { return JSON.parse(fs.readFileSync(path.join(dirs.root, name), 'utf8')); } catch { return fallback; }
}
function writeJson(name, data) {
  try { writeAtomic(path.join(dirs.root, name), JSON.stringify(data, null, 2)); } catch (err) { throw new SaveError('Einstellungen konnten nicht gespeichert werden: ' + err.message, err); }
}

// Bilder (Karten): eigene Dateien mit zufälligem Namen, unabhängig vom Abenteuer,
// damit ein Import derselben Sicherung die Bilder weiter findet
const MEDIA_RE = /^[a-z0-9-]{1,48}\.(png|jpe?g|webp|gif)$/i;
function saveMedia(buf, ext) {
  const name = newId() + '.' + ext;
  try { writeAtomicBuf(path.join(dirs.media, name), buf); } catch (err) { throw new SaveError('Das Bild konnte nicht gespeichert werden: ' + err.message, err); }
  return name;
}
function mediaPath(name) { return MEDIA_RE.test(String(name || '')) ? path.join(dirs.media, name) : null; }
function writeAtomicBuf(p, buf) {
  if (faults.write) throw new Error('Simulierter Schreibfehler');
  fs.writeFileSync(p + '.tmp', buf);
  fs.renameSync(p + '.tmp', p);
}

// Alter Name, bleibt für Aufrufer erhalten: es gibt nichts mehr nachzuschreiben
function flushAll() {}

module.exports = { init, list, get, create, commit, remove, newId, validId, readJson, writeJson, writeBackup, flushAll, saveMedia, mediaPath, faults, SaveError };
