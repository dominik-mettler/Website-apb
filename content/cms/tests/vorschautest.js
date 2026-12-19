// Vorschau Desktop/Handy im CMS: zeigt den Entwurf (?cms=1) in der echten Seite
const {chromium}=require('playwright');
const U=process.argv[2]||'http://localhost:8765/';
const ok=(n,c)=>{console.log((c?'OK  ':'FAIL')+' '+n);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch();
for (const w of [1280,375]) {
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto(U+'cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();});
await p.reload();await p.waitForSelector('.cms-liste button');await p.click('[data-id="333-kff"]');await p.waitForTimeout(300);
await p.fill('[data-k="sub"]','Vorschau-Testuntertitel');await p.click('[data-vorschau]');
await p.waitForSelector('.cms-vs iframe');
const f=p.frameLocator('.cms-vs iframe');
await f.locator('.p-hero').waitFor();
ok(w+': Entwurf in Vorschau (getippt, ohne Verlassen des Felds)',/Vorschau-Testuntertitel/.test(await f.locator('body').textContent()));
ok(w+': Hinweis Entwurf',/noch nicht veröffentlicht/.test(await f.locator('.cms-vorschau-badge').textContent()));
const breite=()=>p.$eval('.cms-vs iframe',i=>i.getBoundingClientRect().width);
const b1=await breite();await p.click('.cms-vs [data-w="375"]');await p.waitForTimeout(200);const b2=await breite();
ok(w+': Handy schmaler als Desktop ('+Math.round(b1)+' → '+Math.round(b2)+')',b2<b1||w<=375&&b2<=b1);
ok(w+': Iframe innen 375 px',await p.$eval('.cms-vs iframe',i=>i.style.width==='375px'));
await p.keyboard.press('Escape');await p.waitForTimeout(200);
ok(w+': Esc schliesst, Fokus zurück',!(await p.$('.cms-vs'))&&await p.evaluate(()=>document.activeElement.hasAttribute('data-vorschau')));
ok(w+': keine JS-Fehler '+errs.join('|'),!errs.length);await p.close();}
await b.close();})();
