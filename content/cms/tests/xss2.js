// XSS in den neuen Feldern: Team, Kontakt, Kennzahlen, SEO, Alt-Text, Pläne, Beteiligte, Englisch (Projekt und Texte)
// Aufruf: node xss2.js          -> nur CMS
//         node xss2.js seite    -> zusätzlich gebaute Seiten prüfen (vorher Seite mit <tmp>/xss2-daten.json als assets/data/cms.json bauen, danach zurücksetzen)
const {chromium}=require('playwright'), fs=require('fs');
const U='http://localhost:8765/', X='<img src=x onerror="window.__x=1">', Q='"><img src=x onerror="window.__x=2">';
const daten={projekte:{'333-kff':{name:X,sub:X,team:[[X,Q],['Bauingenieur',X]],seo:{titel:X,text:Q,bild:Q},
  bilder:[{src:'assets/img/p2/333-kff/01',cap:X,alt:Q}],plaene:[{src:'assets/img/p2/333-kff/plan-01',cap:'Grundriss '+X}],
  en:{name:X,'seo.titel':Q,'alt.0':X,_quelle:{name:X,'seo.titel':X},_hand:{name:true,[Q]:true}}}},neu:{},
  startseite:{kennzahlen:[[1996,X,Q],[1,'+',X],[2,'+',X],[3,'+',X]]},seiten:{},
  buero:{team:[{id:Q,name:X,ausbildung:Q,funktion:X,bild:Q}],kontakt:{telefon:Q,email:X}},
  en_texte:{[X]:Q},en_hand:{[X]:true}};
fs.writeFileSync(require('os').tmpdir()+'/xss2-daten.json',JSON.stringify(daten));
(async()=>{const b=await chromium.launch();const p=await b.newPage();const hit=[];p.on('dialog',d=>{hit.push('dialog');d.dismiss();});
let fail=0;const chk=async n=>{const x=await p.evaluate(()=>window.__x||0);console.log((x?'FAIL ':'OK   ')+n+(x?' '+x:''));if(x)fail=1;};
await p.route(/wmts\.geo\.admin\.ch/,r=>r.fulfill({status:204}));
await p.goto(U+'cms.html');
await p.evaluate(d=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();localStorage.setItem('apb-cms-entwurf',JSON.stringify(d));},daten);
await p.reload();await p.waitForSelector('.cms-liste button');
await p.click('[data-id="333-kff"]');await p.waitForTimeout(900);await chk('CMS Projekt');
await p.click('[data-vorschau]');await p.waitForTimeout(1500);
await chk('CMS Vorschau (Rahmen)');const fx=await p.frames()[1].evaluate(()=>window.__x||0).catch(()=>0);console.log((fx?'FAIL ':'OK   ')+'Vorschau-Seite '+(fx||''));if(fx)fail=1;
await p.keyboard.press('Escape');
for(const t of ['startseite','buero','veroeffentlichen']){await p.click('[data-tab="'+t+'"]');await p.waitForTimeout(400);await chk('CMS '+t);}
if(process.argv[2]==='seite') for(const u of ['index.html','buero.html','kontakt.html','projekt-333-kinderhospiz-flamingo-faellanden.html','en/index.html','en/buero.html','en/projekt-333-kinderhospiz-flamingo-faellanden.html']){
  await p.goto(U+u);await p.waitForTimeout(1200);await chk(u);}
console.log(hit.length?'FAIL Dialog':'OK   kein Dialog');await b.close();process.exitCode=fail||hit.length?1:0;})();
