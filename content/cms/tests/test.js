const {chromium}=require('playwright');
const S=require('os').tmpdir() + '/';
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const ok=(n,c)=>console.log((c?'OK  ':'FAIL')+' '+n);
await p.goto('http://localhost:8765/cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();});
await p.reload();await p.waitForSelector('.cms-liste button');
await p.click('[data-id="333-kff"]');
// 1 Tippen ohne Verlassen -> gesichert
await p.fill('[data-k="sub"]','Testuntertitel');await p.waitForTimeout(900);
ok('Tippen gesichert',(await p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')).projekte['333-kff'].sub))==='Testuntertitel');
// 2 Bild hochladen, Esc testet, dann übernehmen
await p.setInputFiles('[data-upload="foto"]',require('path').join(__dirname, '../../../assets/img/atelier.jpg'));
await p.waitForSelector('.cms-dlg');await p.keyboard.press('Escape');await p.waitForTimeout(300);
ok('Esc schliesst Dialog',!(await p.$('.cms-dlg')));
await p.setInputFiles('[data-upload="foto"]',require('path').join(__dirname, '../../../assets/img/atelier.jpg'));
await p.waitForSelector('.cms-dlg');await p.click('[data-ok]');await p.waitForTimeout(800);
const n1=await p.$$eval('.cms-bilder li',l=>l.length);
await p.reload();await p.waitForSelector('.cms-liste button');await p.click('[data-id="333-kff"]');await p.waitForTimeout(800);
const neu=await p.$$eval('.cms-bilder li',l=>{const x=l[l.length-1].querySelector('img');return [l.length,x.src.startsWith('blob:'),x.naturalWidth]});
ok('Bild nach Neuladen da ('+neu+')',neu[0]===n1&&neu[1]&&neu[2]>0);
ok('Status zählt Datei',/neue Datei/.test(await p.textContent('.cms-status')));
// 3 Prüfung: Projekt ausblenden, das in Startbildern ist
await p.check('[data-k="versteckt"]');await p.waitForTimeout(300);
await p.click('[data-tab="veroeffentlichen"]');await p.waitForTimeout(300);
const pr=await p.textContent('.cms-pruef').catch(()=>'');
ok('Prüfung meldet Fehler',/ausgeblendet/.test(pr));
ok('Knopf gesperrt',await p.$eval('[data-pub]',x=>x.disabled));
await p.screenshot({path:S+'pub.png'});
// 4 Nachführen: Basis alt, Entwurf = Basis für 319 -> wird verworfen; 308 eigene Änderung bleibt
await p.evaluate(()=>{const b={projekte:{'319-sag':{name:'Alt'}},neu:{},startseite:{},seiten:{}};localStorage.setItem('apb-cms-entwurf-basis',JSON.stringify(b));
 const d=JSON.parse(JSON.stringify(b));d.projekte['308-mzu']={name:'Meins'};localStorage.setItem('apb-cms-entwurf',JSON.stringify(d));});
await p.reload();await p.waitForSelector('.cms-liste button');await p.waitForTimeout(500);
const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')).projekte);
ok('Nachführen',!d['319-sag']&&d['308-mzu']&&d['308-mzu'].name==='Meins');
console.log('ERR',errs.join(' | '));await b.close();})();
