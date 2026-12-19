const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage();let hit=[];p.on('dialog',d=>{hit.push('dialog');d.dismiss()});
for(const u of ['index.html','aktuell.html','karriere.html','projekt-333-kinderhospiz-flamingo-faellanden.html','projekt.html?p=333-kff','en/aktuell.html','en/karriere.html','projekte.html']){
 await p.goto('http://localhost:8765/'+u);await p.waitForTimeout(700);
 await p.evaluate(()=>{document.querySelectorAll('a').forEach(a=>{if(/^javascript:/i.test(a.getAttribute('href')||''))window.__jslink=(window.__jslink||0)+1})});
 const r=await p.evaluate(()=>[window.__x||0,window.__jslink||0]);console.log(u,r[0]||r[1]?'FAIL '+r:'OK');}
// CMS mit präpariertem Entwurf
await p.goto('http://localhost:8765/cms.html');await p.evaluate(()=>{sessionStorage.setItem('apb-cms','76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d');
 const X='<img src=x onerror="window.__x=9">';localStorage.setItem('apb-cms-entwurf',JSON.stringify({projekte:{'333-kff':{name:X,ort:X,bilder:[{src:'x"><img src=x onerror="window.__x=10">',cap:X}],plaene:[{src:'y',cap:X}],facts:[[X,X]],desc:[[X,X]],quellen:[[X,X]],en:{name:X,_quelle:{}}}},neu:{['1"><img src=x onerror="window.__x=11">']:{name:X,bilder:[],plaene:[],cats:[]}},startseite:{hero:[X]},seiten:{},aktuell:[{id:X,titel:X,text:X,art:X,datum:'2026-01',link:X,linktext:X}],stellen:{liste:[{id:X,label:X,titel:X,pensum:X,abschnitte:[X]}],lehre:{}},en_texte:{[X]:X}}))});
await p.reload();await p.waitForTimeout(800);
for(const t of ['projekte','medien','startseite','aktuell','stellen','veroeffentlichen']){await p.click('[data-tab="'+t+'"]');await p.waitForTimeout(300);
 const first=await p.$('.cms-liste li button');if(first&&t!=='veroeffentlichen'){await first.click();await p.waitForTimeout(400);}}
await p.click('[data-tab="projekte"]');await p.click('[data-id="333-kff"]');await p.waitForTimeout(400);
console.log('CMS',(await p.evaluate(()=>window.__x||0))?'FAIL '+await p.evaluate(()=>window.__x):'OK', hit.join());
await b.close();})();
