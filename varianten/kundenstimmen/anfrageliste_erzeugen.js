// Erzeugt ANFRAGELISTE.md und anfrageliste.csv: node varianten/kundenstimmen/anfrageliste_erzeugen.js (im Repo-Hauptordner)
global.window={};require(process.cwd()+'/assets/js/data.js');const fs=require('fs');
const P=window.APB.projects.filter(p=>p.status==='Realisiert').sort((a,b)=>(b.year||0)-(a.year||0)||b.nr.localeCompare(a.nr));
const f=(p,k)=>(p.facts.find(x=>x[0]==k)||[])[1]||'';
const pl=p=>(p.team||[]).filter(t=>/Projektleit/i.test(t[0])).map(t=>t[1]).join(', ');
const typ=b=>/^Private/.test(b)?'privat':/Stiftung/.test(b)?'privat (Stiftung)':/Baugesellschaft|RAK AG|Konsortium/.test(b)?'Investor':/Genossenschaft/.test(b)?'Genossenschaft':/SBB/.test(b)?'öffentlich (Bundesbetrieb)':'öffentlich';
const norm=b=>b.replace(/,? v\. d\..*/,'').replace(/,? (Bern|Zürich)$/,'').replace(/^SBB AG.*/,'SBB AG').replace(/Römisch - Katholische/,'Röm.-Kath.').replace(/, Liegenschaftsabteilung|, Primarschulpflege|, Hombrechtikon$/,'').trim();
const rows=P.map(p=>{const b=f(p,'Bauherr');return {nr:p.nr,pr:`${p.name}, ${p.ort}`,j:p.year,b,bn:norm(b),t:typ(b),pl:pl(p)}});
let md=`# Anfrageliste Kundenstimmen

Aus \`assets/js/data.js\` (nur realisierte Projekte), neueste zuerst. Stand ${new Date().toISOString().slice(0,10)}, ${rows.length} Projekte.

> **Achtung, öffentliches Repo:** Diese Datei ist im Internet lesbar. Kontaktpersonen, E-Mail-Adressen, Status
> («angefragt», «abgelehnt») und Antworten **nicht hier eintragen**, sondern in der internen Kopie
> (\`anfrageliste.csv\` herunterladen, in Excel bei apb führen). Hier bleibt nur die leere Vorlage.

- **Typ:** öffentlich = Gemeinde, Stadt, Schulgemeinde, Kirchgemeinde (öffentlich-rechtlich → Neutralität beachten, Vorlage «öffentlich»).
  SBB = Bundesbetrieb, untersteht dem Beschaffungsrecht → wie öffentlich behandeln. Investor = Bau-/Immobiliengesellschaft, Konsortium.
  Private Bauherrschaften sind in den Daten bewusst anonym («Private Bauherrschaft») – Namen kennt apb.
- **Kontakt bei apb:** Projektleitung laut Projektdaten; leer = in den Daten nicht angegeben. Peter Brader (Gründer) bei älteren Projekten → wer fragt an?
- **Kontaktperson Bauherrschaft:** bewusst leer – apb ergänzt intern.

## A · Pro Bauherrschaft (eine Anfrage je Bauherrschaft, neuestes Projekt zuerst)

| # | Bauherrschaft | Typ | Projekte (neuestes zuerst) | Neuestes Jahr | Kontakt bei apb | Kontaktperson Bauherrschaft | Status |
|---|---|---|---|---|---|---|---|
`;
const g=new Map();rows.forEach(r=>{const k=r.bn==='Private Bauherrschaft'?r.bn+' '+r.nr:r.bn;if(!g.has(k))g.set(k,[]);g.get(k).push(r)});
let i=0;for(const [k,v] of g){i++;md+=`| ${i} | ${v[0].bn==='Private Bauherrschaft'?'Private Bauherrschaft':k} | ${v[0].t} | ${v.map(r=>`${r.nr} ${r.pr} (${r.j||"–"})`).join('; ')} | ${v[0].j||'–'} | ${[...new Set(v.map(r=>r.pl).filter(Boolean))].join(', ')} |  | offen |\n`}
md+=`
## B · Alle Projekte

| Nr. | Projekt | Jahr | Bauherrschaft (laut Daten) | Typ | Kontakt bei apb | Status |
|---|---|---|---|---|---|---|
`+rows.map(r=>`| ${r.nr} | ${r.pr} | ${r.j||'–'} | ${r.b} | ${r.t} | ${r.pl} | offen |`).join('\n')+'\n';
fs.writeFileSync('varianten/kundenstimmen/ANFRAGELISTE.md',md);
const q=s=>'"'+String(s??'').replace(/"/g,'""')+'"';
fs.writeFileSync('varianten/kundenstimmen/anfrageliste.csv','\ufeff'+['Nr;Projekt;Jahr;Bauherrschaft;Typ;Kontakt bei apb;Kontaktperson Bauherrschaft;E-Mail;Status (offen/angefragt/zugesagt/abgelehnt);Angefragt am;Antwort am;Variante (Zitat/Sachaussage/Referenzauskunft);Einwilligung erhalten am;Bemerkungen'].concat(rows.map(r=>[r.nr,r.pr,r.j,r.b,r.t,r.pl,'','','offen','','','','',''].map(q).join(';'))).join('\r\n'));
console.log(g.size,'Bauherrschaften')
