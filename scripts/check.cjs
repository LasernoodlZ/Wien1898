'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const adv=JSON.parse(fs.readFileSync(path.join(root,'kampagne/wien-1898.json'),'utf8'));
const tasks=JSON.parse(fs.readFileSync(path.join(root,'planung/aufgaben.json'),'utf8'));
const validate=require('../app/public/validate.js');
const format=require('../app/public/slformat.js');
const rel=require('../app/public/relations.js');
let failures=[];
function assert(ok,msg){if(!ok)failures.push(msg);}
assert(!('state'in adv)&&!('sessions'in adv),'Inhaltsquelle enthält Spielstand/Sitzungen');
const checked=validate.validate(adv);
assert(!checked.critical,'Importprüfung enthält kritische Fehler');
assert(checked.issues.filter(i=>i.level==='korrektur').length===0,'Import benötigt Datenkorrekturen');
assert(new Set(adv.entries.map(e=>e.id)).size===adv.entries.length,'Doppelte Eintrags-ID');
const taskIds=new Set(tasks.map(t=>t.id));
assert(taskIds.size===tasks.length,'Doppelte Aufgaben-ID');
for(const t of tasks){assert(['P0','P1','P2'].includes(t.priority),`Priorität ${t.id}`);assert(['offen','in_arbeit','blockiert','erledigt','zurueckgestellt'].includes(t.status),`Status ${t.id}`);for(const dep of t.dependsOn)assert(taskIds.has(dep),`Unbekannte Abhängigkeit ${t.id}/${dep}`);}
const visiting=new Set(),done=new Set();
function visit(id){if(visiting.has(id)){failures.push(`Zyklische Aufgabenabhängigkeit ${id}`);return;}if(done.has(id))return;visiting.add(id);for(const d of tasks.find(t=>t.id===id)?.dependsOn||[])visit(d);visiting.delete(id);done.add(id);}
for(const t of tasks)visit(t.id);
const media=new Set();
function walk(v){if(typeof v==='string'&&/^[a-f0-9]{12}\.(png|jpg|jpeg|webp|gif)$/i.test(v))media.add(v);else if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')Object.values(v).forEach(walk);}
walk(adv);for(const n of media)assert(fs.existsSync(path.join(root,'kampagne/medien',n)),`Medium fehlt: ${n}`);
// Abschriften in session/EINSTIEG.md müssen der Inhaltsquelle entsprechen (Issue #27)
const einstieg=fs.readFileSync(path.join(root,'session/EINSTIEG.md'),'utf8');
const quote=t=>String(t||'').split('\n').map(l=>l?'> '+l:'>').join('\n');
const letter=adv.entries.find(e=>e.id==='hw-einladung-leitner');
assert(adv.overview.einstiegtext&&einstieg.includes(quote(adv.overview.einstiegtext)),'EINSTIEG.md: Vorlesetext weicht von overview.einstiegtext ab');
assert(letter&&einstieg.includes(quote(letter.f.spielertext)),'EINSTIEG.md: Einladung weicht von hw-einladung-leitner ab');
assert(rel.introItem(adv)?.id==='obj-einladung-leitner','Einstiegs-Fundstück nicht auflösbar');
const prep=rel.prepCheck(rel.createIndex(adv));
assert(prep.problems.length===0,'Strukturelle Probleme im Vorbereitungscheck');
const text=fs.readFileSync(path.join(root,'kampagne/ABENTEUER.md'),'utf8');
const withoutExport=s=>s.replace(/^Exportiert: .*$/m,'Exportiert: ZEITSTEMPEL');
assert(withoutExport(text)===withoutExport(format.toMarkdown(adv)),'ABENTEUER.md nicht aktuell; render ausführen');
const parsed=format.parse(text);
const parsedEntries=parsed.entries||parsed.data?.entries||parsed.adventure?.entries;
assert(Array.isArray(parsedEntries)&&parsedEntries.length===adv.entries.length,'Markdown-Rückimport verliert Einträge');
function files(dir){return fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);}
for(const file of files(root).filter(p=>p.endsWith('.md')&&!p.includes(path.sep+'app'+path.sep))){const s=fs.readFileSync(file,'utf8');assert(!s.includes('\ufffd'),`Unicode-Ersatzzeichen: ${path.relative(root,file)}`);for(const m of s.matchAll(/!?\[[^\]\n]*\]\(([^)\s]+)\)/g)){const target=m[1];if(/^(https?:|#|mailto:)/.test(target))continue;const part=decodeURIComponent(target.split('#')[0]);assert(fs.existsSync(path.resolve(path.dirname(file),part)),`Linkziel fehlt: ${path.relative(root,file)} -> ${target}`);}}
console.log(JSON.stringify({entries:adv.entries.length,media:media.size,tasks:tasks.length,importIssueLevels:checked.issues.reduce((o,i)=>(o[i.level]=(o[i.level]||0)+1,o),{}),structuralProblems:prep.problems.length,optionalTips:prep.tips.length,markdownParsedEntries:parsedEntries?.length,failures},null,2));
if(failures.length)process.exitCode=1;
