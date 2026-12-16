'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const adv=JSON.parse(fs.readFileSync(path.join(root,'kampagne/wien-1898.json'),'utf8'));
const tasks=JSON.parse(fs.readFileSync(path.join(root,'planung/aufgaben.json'),'utf8'));
const format=require('../app/public/slformat.js');
function write(p,s){const f=path.join(root,p);fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,s,'utf8');}
const labels={ort:'Schauplätze',szene:'Räume und Bereiche',nsc:'Nichtspielerfiguren',hinweis:'Hinweise',erkenntnis:'Erkenntnisse',gegenstand:'Gegenstände',notiz:'Spielleitungsnotizen',ereignis:'Ereignisse',karte:'Karten'};
const provenancePath=path.join(root,'dokumentation/quellenstand.json');
const provenance=JSON.parse(fs.readFileSync(provenancePath,'utf8'));
if(!provenance.export.capturedAt){provenance.export.capturedAt=new Date().toISOString();write('dokumentation/quellenstand.json',JSON.stringify(provenance,null,2)+'\n');}
write('kampagne/ABENTEUER.md',format.toMarkdown(adv).replace(/^Exportiert: .*$/m,'Exportiert: '+provenance.export.capturedAt));
const lines=['# Inhaltsverzeichnis des Abenteuers','','Automatisch erzeugt aus wien-1898.json. Enthält Spoiler. Keine pauschale Bestätigung aller Entwürfe.','','[Vollständige App-Lesefassung](ABENTEUER.md) · [Strukturierte Inhaltsquelle](wien-1898.json)',''];
for(const [type,label] of Object.entries(labels)){
 const entries=adv.entries.filter(e=>e.type===type);
 lines.push(`## ${label} · ${entries.length}`,'',`[Alle ${label} lesen](texte/${type}.md)`,'');
 let body=`# ${label}\n\nAutomatisch erzeugte Lesefassung; alle Felder unverändert aus der Inhaltsquelle. IDs und Felder nicht direkt hier bearbeiten.\n\n`;
 for(const e of entries){lines.push(`- [${e.title}](texte/${type}.md#${e.id}) · \`${e.id}\``);body+=`<a id="${e.id}"></a>\n\n## ${e.title}\n\nID: \`${e.id}\` · übergeordnet: ${e.parent||'–'}\n\n`;for(const [k,v] of Object.entries(e.f||{})){if(v==null||v==='')continue;body+=`### ${k}\n\n${typeof v==='string'?v:'```json\n'+JSON.stringify(v,null,2)+'\n```'}\n\n`;}}
 write(`kampagne/texte/${type}.md`,body);lines.push('');
}
write('kampagne/INDEX.md',lines.join('\n')+'\n');
write('planung/AUFGABEN.md','# Aufgaben bis zur Sitzung und danach\n\nStand: 17.12.2026 · Ziel: Freitag, 18.12.2026.\n\nAutomatisch erzeugt aus aufgaben.json. P0 = vor dem Spiel klären; P1 = spielrelevant nach Route; P2 = später.\n\n'+tasks.map(t=>`## ${t.id} · ${t.title}\n\n- [${t.status==='erledigt'?'x':' '}] **${t.priority} · ${t.kind} · ${t.status}**\n\n${t.action}\n\n**Fertig, wenn:** ${t.acceptance}\n\n**Abhängigkeiten:** ${t.dependsOn.join(', ')||'keine'}\n\n**Bezug:** ${t.references.map(x=>'`'+x+'`').join(', ')||'Organisation / allgemeine Vorbereitung'}\n${t.evidence?'\n**Nachweis:** '+t.evidence+'\n':''}`).join('\n'));
const placeholders=[];
for(const e of adv.entries)for(const[k,v]of Object.entries(e.f||{})){if(typeof v!=='string')continue;const found=[...v.matchAll(/(?<!\[)\[(?!\[)[^\[\]\r\n]+\](?!\])/g)].map(m=>m[0]);if(found.length)placeholders.push({id:e.id,title:e.title,field:k,placeholders:[...new Set(found)]});}
write('planung/platzhalter.json',JSON.stringify(placeholders,null,2)+'\n');
write('planung/PLATZHALTER.md','# Noch offene Platzhalter\n\nAutomatisch aus allen Textfeldern erhoben; zusätzlich zur App-Prüfung, die vor allem explizite Spielerfelder berücksichtigt. Nicht jede Klammer muss ein Fehler sein: z. B. kann eine Signatur als Gestaltungshinweis gemeint sein. Im Handout trotzdem konkret prüfen.\n\n| Eintrag | Feld | Angaben |\n|---|---|---|\n'+placeholders.map(p=>`| ${p.title} (\`${p.id}\`) | ${p.field} | ${p.placeholders.map(x=>'`'+x+'`').join(', ')} |`).join('\n')+'\n');
const media=fs.readdirSync(path.join(root,'kampagne/medien'));
const roles={'31cc16ef2345.png':'Wiener Stadtplan','042d3a2931e6.png':'Bürgerhaus-Symbol','1ed1fc9b461a.png':'Ladenschild-Symbol','17396c7904c8.png':'Arzttaschen-Symbol','80246fb652c1.png':'Kirchen-Symbol','217e041c98f2.png':'Haus-mit-Garten-Symbol','19f5f40e2cf4.png':'Landhaus-Symbol','8ecee3f03a8f.png':'Einladungsillustration'};
write('kampagne/MEDIEN.md','# Medienbestand\n\nDateinamen erhalten, da sie im Abenteuer referenziert werden. Originale der in der App verwendeten Dateien, keine neu generierten Bilder.\n\n'+media.map(n=>`## ${roles[n]||n}\n\nDatei: [${n}](medien/${n})\n\n![${roles[n]||n}](medien/${n})\n`).join('\n'));
console.log(`Lesefassungen erzeugt: ${adv.entries.length} Einträge, ${tasks.length} Aufgaben, ${placeholders.length} Felder mit Platzhaltern.`);
