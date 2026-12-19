// Bedienung: Tabs per Pfeiltasten, Fokus bleibt im Dialog, Pflichtfeld-Prüfung beim Verlassen, Beschriftungen, kein Datenverlust beim Neuladen
const {chromium}=require('playwright');
const U=process.argv[2]||'http://localhost:8765/';
const ok=(n,c)=>{console.log((c?'OK  ':'FAIL')+' '+n);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch();
for (const w of [1280,375]) {
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();});
await p.reload();await p.waitForSelector('.cms-liste button');
await p.focus('[data-tab="projekte"]');await p.keyboard.press('ArrowRight');await p.waitForTimeout(200);
ok(w+': Pfeil rechts → Medien aktiv und fokussiert',await p.evaluate(()=>document.activeElement.dataset.tab==='medien'&&document.activeElement.getAttribute('aria-selected')==='true'));
await p.keyboard.press('End');await p.waitForTimeout(200);
ok(w+': Ende → Veröffentlichen',await p.evaluate(()=>document.activeElement.dataset.tab==='veroeffentlichen'));
ok(w+': nur aktiver Tab in Tab-Reihenfolge',await p.$$eval('.cms-tabs button',l=>l.filter(x=>x.tabIndex===0).length===1));
await p.keyboard.press('Home');await p.waitForTimeout(300);
await p.click('[data-id="333-kff"]');await p.waitForTimeout(400);
ok(w+': Pfeil-Knöpfe beschriftet',await p.$$eval('[data-schieb]',l=>l.length>0&&l.every(x=>x.getAttribute('aria-label')||x.title)));
ok(w+': Fakten-Felder beschriftet',await p.$$eval('[data-liste="facts"] input',l=>l.every(x=>x.getAttribute('aria-label'))));
await p.fill('[data-k="name"]','');await p.focus('[data-k="ort"]');await p.waitForTimeout(150);
ok(w+': leerer Name → Hinweis am Feld',await p.$eval('[data-k="name"]',x=>x.getAttribute('aria-invalid')==='true'&&/darf nicht leer/.test(x.nextElementSibling.textContent)));
await p.fill('[data-k="name"]','Kinderhospiz Flamingo');await p.focus('[data-k="ort"]');await p.waitForTimeout(150);
ok(w+': Hinweis verschwindet',await p.$eval('[data-k="name"]',x=>x.getAttribute('aria-invalid')==='false'&&!document.querySelector('.cms-feldfehler.pf')));
await p.click('[data-vorschau]');await p.waitForSelector('.cms-vs');
for(let i=0;i<8;i++) await p.keyboard.press('Tab');
ok(w+': Fokus bleibt in der Vorschau',await p.evaluate(()=>document.querySelector('.cms-vs').contains(document.activeElement)));
await p.keyboard.press('Shift+Tab');ok(w+': Shift+Tab bleibt drin',await p.evaluate(()=>document.querySelector('.cms-vs').contains(document.activeElement)));
await p.keyboard.press('Escape');await p.waitForTimeout(150);
await p.fill('[data-k="sub"]','Sofort neu geladen');await p.reload();await p.waitForSelector('.cms-liste button');
ok(w+': Tippen und sofort Neuladen: nichts verloren',(await p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')).projekte['333-kff'].sub))==='Sofort neu geladen');
ok(w+': keine JS-Fehler '+errs.join('|'),!errs.length);await p.close();}
await b.close();})();
