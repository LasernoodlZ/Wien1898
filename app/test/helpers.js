'use strict';
// Startet den Server mit einem eigenen, leeren Datenordner (nie die echten Daten).
const fs = require('fs');
const os = require('os');
const path = require('path');

async function startServer() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spielleiter-test-'));
  const server = require('../src/server');
  const { port } = await server.start({ dataDir: dir, port: 0 });
  const base = `http://127.0.0.1:${port}/api/`;
  const call = async (method, url, body, client) => {
    const r = await fetch(base + url, {
      method,
      headers: { 'Content-Type': 'application/json', 'X-Client': client || 'test' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    let json = null;
    try { json = await r.json(); } catch { /* */ }
    return { status: r.status, body: json };
  };
  // Rohdaten senden (Bilder) bzw. abrufen, ohne JSON
  const raw = async (method, url, buf) => {
    const r = await fetch(base + url, { method, headers: { 'Content-Type': 'application/octet-stream' }, body: buf });
    let json = null;
    try { json = await r.json(); } catch { /* */ }
    return { status: r.status, body: json };
  };
  const rawGet = async url => {
    const r = await fetch(base + url);
    return { status: r.status, type: r.headers.get('content-type'), bytes: Buffer.from(await r.arrayBuffer()) };
  };
  const advFile = id => path.join(dir, 'abenteuer', id + '.json');
  const readFile = id => JSON.parse(fs.readFileSync(advFile(id), 'utf8'));
  const stop = async () => { await server.stop(); fs.rmSync(dir, { recursive: true, force: true }); };
  return { dir, call, raw, rawGet, advFile, readFile, stop, store: server.store };
}

module.exports = { startServer };
