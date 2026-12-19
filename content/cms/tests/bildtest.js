// Alt-Text (Pflicht bei neuen Fotos), Planart, Projekt löschen mit Namen
const {chromium}=require('playwright'), path=require('path');
const U=process.argv[2]||'http://localhost:8765/', IMG=path.join(__dirname,'../../../assets/img/atelier.jpg');
const ok=(n,c)=>{console.log((c?'OK  ':'FAIL')+' '+n);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch();
for (const w of [1280,375]) {
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.type()==='prompt'?d.accept('399-tst'):d.accept();});
await p.goto(U+'cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();indexedDB.deleteDatabase('apb-cms');});
await p.reload();await p.waitForSelector('.cms-liste button');
await p.click('[data-neu]');await p.waitForTimeout(400);
await p.fill('[data-k="name"]','Testbau');await p.dispatchEvent('[data-k="name"]','change');
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('.cms-drop:has([data-upload="foto"])')]);
await fc.setFiles(IMG);await p.waitForSelector('.cms-dlg');await p.click('[data-ok]');await p.waitForTimeout(800);
ok(w+': Alt-Feld als fehlend markiert',await p.$eval('[data-alt="0"]',x=>x.classList.contains('fehlt')&&/Pflicht/.test(x.placeholder)));
await p.click('[data-tab="veroeffentlichen"]');await p.waitForTimeout(300);
ok(w+': Prüfung: Fehler Alt-Text',/ohne Bildbeschreibung/.test(await p.textContent('body')));
await p.click('[data-tab="projekte"]');await p.waitForTimeout(300);await p.click('[data-id="399-tst"]');await p.waitForTimeout(400);
await p.fill('[data-alt="0"]','Atelier mit langem Arbeitstisch');await p.dispatchEvent('[data-alt="0"]','change');
ok(w+': Alt gesetzt',!(await p.$eval('[data-alt="0"]',x=>x.classList.contains('fehlt'))));
const [fc2]=await Promise.all([p.waitForEvent('filechooser'),p.click('.cms-drop:has([data-upload="plan"])')]);
await fc2.setFiles(IMG);await p.waitForSelector('[data-art="0"]');
ok(w+': Plan ohne Planart (Dateiname «atelier» verworfen)',await p.inputValue('[data-art="0"]')===''&&await p.inputValue('[data-zusatz="0"]')==='');
await p.selectOption('[data-art="0"]','Grundriss');await p.fill('[data-zusatz="0"]','Erdgeschoss');await p.dispatchEvent('[data-zusatz="0"]','change');
const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')).neu['399-tst']);
ok(w+': Entwurf: alt + Plan «Grundriss Erdgeschoss»',d.bilder[0].alt==='Atelier mit langem Arbeitstisch'&&d.plaene[0].cap==='Grundriss Erdgeschoss');
ok(w+': Englisch-Zeile für Alt-Text',await p.$$eval('[data-en^="alt."]',l=>l.length)===1);
ok(w+': kein Überlauf',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
await p.click('[data-loeschen]');await p.waitForTimeout(300);
ok(w+': Bestätigung nennt Namen',dlg.some(m=>/«Testbau» löschen/.test(m)));
ok(w+': gelöscht',!(await p.$('[data-id="399-tst"]'))&&!(await p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')).neu['399-tst'])));
ok(w+': keine JS-Fehler '+errs.join('|'),!errs.length);await p.close();}
await b.close();})();
