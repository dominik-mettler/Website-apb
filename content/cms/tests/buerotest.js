// Büro: Team (bearbeiten, Porträt quadratisch, entfernen mit Namen), Kontakt mit Prüfung; Startseite: Kennzahlen
const {chromium}=require('playwright'), path=require('path');
const U=process.argv[2]||'http://localhost:8765/', IMG=path.join(__dirname,'../../../assets/img/atelier.jpg');
const ok=(n,c)=>{console.log((c?'OK  ':'FAIL')+' '+n);if(!c)process.exitCode=1;};
(async()=>{const b=await chromium.launch();
for (const w of [1280,375]) {
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
const dlg=[];p.on('dialog',d=>{dlg.push(d.message());d.accept();});
await p.goto(U+'cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();});
await p.reload();await p.waitForSelector('.cms-liste button');
const draft=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')||'{}'));
await p.click('[data-tab="buero"]');await p.waitForSelector('.cms-team li');
ok(w+': 8 Personen',(await p.$$eval('.cms-team li',l=>l.length))===8);
ok(w+': unverändert = keine Änderung',/Alles veröffentlicht/.test(await p.textContent('.cms-status')));
ok(w+': Standardtexte nicht als «wird übersetzt»',!(await p.$('.cms-buero .cms-en-st.offen')));
await p.fill('.cms-team li:nth-child(3) [data-t="funktion"]','Planung, Wettbewerbe');await p.dispatchEvent('.cms-team li:nth-child(3) [data-t="funktion"]','change');
ok(w+': Funktion im Entwurf',(await draft()).buero.team[2].funktion==='Planung, Wettbewerbe');
const [fc]=await Promise.all([p.waitForEvent('filechooser'),p.click('.cms-team li:nth-child(3) [data-bild]')]);
await fc.setFiles(IMG);await p.waitForSelector('.cms-dlg');
ok(w+': Zuschnitt ohne Formatwahl (quadratisch)',await p.$eval('.cms-dlg .cms-seg',e=>e.hidden));
await p.click('[data-ok]');await p.waitForTimeout(700);
ok(w+': Porträt gesetzt',/^assets\/img\/cms\/team\//.test((await draft()).buero.team[2].bild)&&await p.$eval('.cms-team li:nth-child(3) img',i=>i.src.startsWith('blob:')));
await p.fill('[data-k="telefon"]','044 12');await p.dispatchEvent('[data-k="telefon"]','change');
ok(w+': falsche Nummer abgelehnt',!(await p.$eval('.cms-feldfehler',e=>e.hidden))&&!((await draft()).buero.kontakt));
await p.fill('[data-k="telefon"]','044 944 60 99');await p.dispatchEvent('[data-k="telefon"]','change');
ok(w+': richtige Nummer übernommen',(await draft()).buero.kontakt.telefon==='044 944 60 99');
await p.click('.cms-team li:nth-child(8) [data-weg]');await p.waitForTimeout(200);
ok(w+': Entfernen nennt Namen',dlg.some(m=>/«Claudia Wintsch» aus dem Team entfernen/.test(m))&&(await draft()).buero.team.length===7);
await p.click('[data-tab="startseite"]');await p.waitForSelector('.cms-kz-z');
await p.fill('.cms-kz-z:nth-child(2) [data-kz="0"]','120');await p.dispatchEvent('.cms-kz-z:nth-child(2) [data-kz="0"]','change');
ok(w+': Kennzahl im Entwurf',(await draft()).startseite.kennzahlen[1][0]===120);
await p.fill('.cms-kz-z:nth-child(2) [data-kz="0"]','-5');await p.dispatchEvent('.cms-kz-z:nth-child(2) [data-kz="0"]','change');
ok(w+': ungültige Zahl abgelehnt',(await draft()).startseite.kennzahlen[1][0]===120);
await p.click('[data-tab="veroeffentlichen"]');await p.waitForTimeout(300);
ok(w+': Änderungsliste nennt Büro',/Büro/.test(await p.textContent('.cms-aend')));
ok(w+': kein Überlauf',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
ok(w+': keine JS-Fehler '+errs.join('|'),!errs.length);await p.close();}
await b.close();})();
