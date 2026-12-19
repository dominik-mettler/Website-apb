// Beteiligte, Standort per Karte, Suchmaschinen (Titel/Beschreibung/Vorschaubild mit Google-Vorschau)
const {chromium}=require('playwright');
const U=process.argv[2]||'http://localhost:8765/';
const ok=(n,c)=>{console.log((c?'OK  ':'FAIL')+' '+n);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch();
for (const w of [1280,375]) {
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.route(/wmts\.geo\.admin\.ch/,r=>r.fulfill({status:204}));
await p.goto(U+'cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();});
await p.reload();await p.waitForSelector('.cms-liste button');await p.click('[data-id="333-kff"]');
await p.waitForSelector('.cms-karte .leaflet-marker-icon');
const draft=()=>p.evaluate(()=>(JSON.parse(localStorage.getItem('apb-cms-entwurf')||'{}').projekte||{})['333-kff']||{});
const n0=await p.$$eval('[data-liste="team"] li',l=>l.length);
ok(w+': Beteiligte geladen ('+n0+')',n0>2);
await p.click('[data-plus="team"]');
const li='[data-liste="team"] li:last-child';
await p.fill(li+' [data-z="0"]','Landschaftsarchitektur');await p.dispatchEvent(li+' [data-z="0"]','change');
await p.fill(li+' [data-z="1"]','Testfirma AG, Uster');await p.dispatchEvent(li+' [data-z="1"]','change');
ok(w+': Beteiligte im Entwurf',(await draft()).team.slice(-1)[0][1]==='Testfirma AG, Uster');
ok(w+': Rollen-Vorschläge',await p.$eval('#cms-rollen',d=>d.options.length>5));
const box=await p.$eval('.cms-karte',e=>{const r=e.getBoundingClientRect();return [r.x+r.width*0.3,r.y+r.height*0.3];});
await p.mouse.click(box[0],box[1]);await p.waitForTimeout(300);
const g=(await draft()).geo;ok(w+': Klick in Karte setzt Standort '+g,Array.isArray(g)&&g.length===2);
ok(w+': Koordinaten angezeigt',(await p.textContent('.cms-geo'))===g[0].toFixed(5)+', '+g[1].toFixed(5));
ok(w+': Google-Vorschau Standardtitel',/Kinderhospiz Flamingo|, .* – apb architekten ag/.test(await p.textContent('.cms-g-titel')));
await p.fill('[data-seo="titel"]','Kinderhospiz Flamingo, Fällanden – Architektur für Familien und noch viel mehr Text');
await p.dispatchEvent('[data-seo="titel"]','change');
ok(w+': Zähler warnt bei zu langem Titel',/zu lang/.test(await p.textContent('[data-zahl="titel"]')));
ok(w+': Vorschau gekürzt',/…$/.test(await p.textContent('.cms-g-titel')));
await p.click('.cms-seo-bild label:nth-child(3)');
const d=await draft();ok(w+': SEO im Entwurf (Titel + Bild)',/Familien/.test(d.seo.titel)&&!!d.seo.bild);
ok(w+': Englisch-Zeile für SEO-Titel',await p.$$eval('[data-en="seo.titel"]',l=>l.length)===1);
ok(w+': kein Überlauf',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
ok(w+': keine JS-Fehler '+errs.join('|'),!errs.length);await p.close();}
await b.close();})();
