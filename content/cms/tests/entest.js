// Englisch Feld für Feld: Vorschlag / von Hand / Deutsch geändert; Zusammenführen behält Handkorrekturen
const {chromium}=require('playwright'), fs=require('fs');
const U=process.argv[2]||'http://localhost:8765/';
const ok=(n,c)=>console.log((c?'OK  ':'FAIL')+' '+n);
const src=fs.readFileSync(__dirname+'/../../../assets/js/cms.js','utf8');
const fn=src.slice(src.indexOf('  function enMischen('),src.indexOf('  function enUebernehmen('));
const enMischen=new Function('clone',fn+';return enMischen;')(x=>JSON.parse(JSON.stringify(x)));
const A={name:'N',sub:'S',_quelle:{name:'Name',sub:'Sub'}};
let r=enMischen(A,{name:'N',sub:'S2',_quelle:{name:'Name',sub:'Sub2'}},{name:'Hand',sub:'S',_quelle:{name:'Name',sub:'Sub'},_hand:{name:true}});
ok('Mischen: Hand bleibt, neue Automatik kommt',r.name==='Hand'&&r.sub==='S2'&&r._hand.name===true&&r._quelle.sub==='Sub2');
r=enMischen({_quelle:{},_hand:{name:false}},{name:'EN neu',_quelle:{name:'Name'}},{_quelle:{},_hand:{name:false}});
ok('Mischen: neu übersetzt nach Veröffentlichen wird übernommen',r.name==='EN neu'&&!r._hand);
r=enMischen(A,A,{sub:'S',_quelle:{sub:'Sub'},_hand:{name:false}});
ok('Mischen: «neu übersetzen» entfernt alte Fassung',!('name' in r)&&r._hand.name===false);
(async()=>{const b=await chromium.launch();
for (const w of [1280,375]) {
const p=await b.newPage({viewport:{width:w,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
await p.goto(U+'cms.html');
await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');localStorage.clear();
 localStorage.setItem('apb-cms-entwurf',JSON.stringify({projekte:{'333-kff':{name:'Testname',sub:'Testsub',en:{name:'Test name',sub:'Test sub',_quelle:{name:'Testname',sub:'Testsub'}}}},neu:{},startseite:{},seiten:{}}));});
await p.reload();await p.waitForSelector('.cms-liste button');await p.click('[data-id="333-kff"]');await p.waitForTimeout(500);
const info=k=>p.textContent(`[data-en="${k}"] + .cms-en-info`);
ok(w+': Vorschlag markiert',/Vorschlag/.test(await info('name')));
await p.fill('[data-en="name"]','My name');await p.dispatchEvent('[data-en="name"]','change');await p.waitForTimeout(300);
ok(w+': von Hand nach Bearbeiten',/von Hand/.test(await info('name')));
await p.fill('[data-k="name"]','Testname 2');await p.dispatchEvent('[data-k="name"]','change');await p.waitForTimeout(200);
await p.click('[data-tab="veroeffentlichen"]');await p.waitForTimeout(300);
ok(w+': Prüfung meldet «Englisch prüfen»',/Englisch prüfen/.test(await p.textContent('body')));
await p.click('[data-tab="projekte"]');await p.waitForTimeout(300);await p.click('[data-id="333-kff"]');await p.waitForTimeout(400);
ok(w+': Warnung «Deutsch geändert»',/Englisch prüfen/.test(await info('name')));
await p.click('[data-en-ok="name"]');await p.waitForTimeout(200);
ok(w+': «Ist so richtig» → von Hand',/von Hand/.test(await info('name'))&&!/prüfen/.test(await info('name')));
await p.click('[data-en-neu="name"]');await p.waitForTimeout(200);
ok(w+': «Neu übersetzen» → offen',/wird beim Veröffentlichen übersetzt/.test(await info('name'))&&await p.inputValue('[data-en="name"]')==='');
const d=await p.evaluate(()=>JSON.parse(localStorage.getItem('apb-cms-entwurf')).projekte['333-kff'].en);
ok(w+': Entwurf: _hand.name=false, kein name',d._hand.name===false&&!('name' in d)&&d.sub==='Test sub');
ok(w+': kein Überlauf',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
ok(w+': keine JS-Fehler '+errs.join('|'),!errs.length);await p.close();}
await b.close();})();
