'use strict';
// Expliziter Inhaltsabgleich. Liest den Quellordner; verändert keine Live-App.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..');
const source=process.argv[2];
if(!source){console.error('Aufruf: node scripts/snapshot.cjs QUELLORDNER [--replace]');process.exit(1);}
const file=path.join(path.resolve(source),'data/abenteuer/98fe981f00e5.json');
const raw=fs.readFileSync(file),adv=JSON.parse(raw.toString('utf8'));
delete adv.state;delete adv.sessions;
const target=path.join(root,'kampagne/wien-1898.json');
if(fs.existsSync(target)&&!process.argv.includes('--replace')){console.error('Vorhandener Inhalt bleibt erhalten. Diffs/Entscheidungen prüfen, danach bewusst --replace verwenden.');process.exit(1);}
const media=new Set();
function refs(v){if(typeof v==='string'&&/^[a-f0-9]{12}\.(png|jpg|jpeg|webp|gif)$/i.test(v))media.add(v);else if(Array.isArray(v))v.forEach(refs);else if(v&&typeof v==='object')Object.values(v).forEach(refs);}
refs(adv);
// Erst alle Medien prüfen, dann schreiben.
for(const n of media)if(!fs.existsSync(path.join(source,'data/medien',n)))throw Error('Medium fehlt: '+n);
fs.writeFileSync(target,JSON.stringify(adv,null,2)+'\n');
for(const n of media)fs.copyFileSync(path.join(source,'data/medien',n),path.join(root,'kampagne/medien',n));
fs.writeFileSync(path.join(root,'dokumentation/letzter-inhaltsabgleich.json'),JSON.stringify({captured:new Date().toISOString(),id:adv.id,rev:adv.rev,updated:adv.updated,sha256Original:crypto.createHash('sha256').update(raw).digest('hex'),note:'Manuelle Statusdokumente und App-Code wurden nicht aktualisiert.'},null,2)+'\n');
console.log('Inhalt übernommen. Jetzt render/check ausführen, Diffs und Zusammenfassungen prüfen.');
