'use strict';
// Startet nur den Server, ohne Electron (Aufruf: npm run web). Danach im Browser öffnen.
const path = require('path');
const server = require('./server');

server.start({ dataDir: path.join(__dirname, '..', 'data') }).then(({ port }) => {
  console.log(`Spielleiter läuft: http://127.0.0.1:${port}/`);
}).catch(err => {
  console.error('Start fehlgeschlagen:', err.message);
  process.exit(1);
});

const stop = () => { server.stop(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
