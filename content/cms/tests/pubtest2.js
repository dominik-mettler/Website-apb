// Baustatus, «online», Versionen wiederherstellen – gegen die GitHub-Nachbildung (alle API-Aufrufe abgefangen, nichts geht an GitHub)
const {chromium} = require('playwright'), {execFileSync} = require('child_process');
const REPO = process.argv[2], U = 'http://localhost:8765/', LIVE = 'claude/apb-website-redesign-jmiwyv';
const git = a => execFileSync('git', a, {cwd: REPO, encoding: 'utf8'});
const ok = (n, c) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + n); if (!c) process.exitCode = 1; };
(async () => {
  try { git(['rev-parse', '--verify', 'refs/heads/' + LIVE]); } catch (e) { git(['branch', LIVE, 'claude/cms-test']); }
  const mock = require(__dirname + '/ghmock.js')(REPO);
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1280, height: 900}});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.route('https://api.github.com/**', r => mock.handle(r));
  let liveAus = true;   // «ausgelieferte» cms.json = Stand des Branches, sobald der Bau fertig ist
  await p.route('**/assets/data/cms.json?t=*', r => liveAus ? r.continue() : r.fulfill({contentType: 'application/json', body: git(['show', LIVE + ':assets/data/cms.json'])}));
  await p.goto(U + 'cms.html');
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('apb-cms', '76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d'); sessionStorage.setItem('apb-cms-token', 'github_pat_TESTTESTTESTTESTTESTTEST1234'); });
  liveAus = false; await p.reload(); await p.waitForSelector('.cms-liste button'); liveAus = true;
  const publizieren = async () => { await p.click('[data-tab="veroeffentlichen"]'); await p.click('[data-pub]'); await p.waitForFunction(() => /Gespeichert\.|Nicht veröffentlicht/.test(document.querySelector('.cms-pub-log').textContent), null, {timeout: 20000}); };
  // 1. Veröffentlichen -> läuft -> fertig -> online
  await p.click('[data-id="333-kff"]'); await p.click('[data-k="sel"]'); await p.waitForTimeout(200);
  await publizieren();
  await p.waitForSelector('.cms-lauf.laeuft', {timeout: 5000}).catch(() => {});
  ok('Balken: läuft',/aktualisiert/.test(await p.textContent('.cms-lauf')) && await p.isVisible('.cms-lauf.laeuft'));
  mock.runs[0].status = 'completed'; mock.runs[0].conclusion = 'success'; liveAus = false;
  await p.waitForSelector('.cms-lauf.ok', {timeout: 25000});
  ok('Balken: online + Live ansehen', /online/.test(await p.textContent('.cms-lauf')) && !!(await p.$('.cms-lauf a[href="index.html"]')));
  // 2. Fehlgeschlagener Bau
  liveAus = true; await p.click('[data-tab="projekte"]'); await p.click('[data-id="333-kff"]'); await p.click('[data-k="sel"]'); await p.waitForTimeout(200);
  await publizieren(); mock.runs[0].status = 'completed'; mock.runs[0].conclusion = 'failure';
  await p.waitForSelector('.cms-lauf.fehler', {timeout: 25000});
  ok('Balken: Fehler verständlich + Protokoll', /nicht neu gebaut.*gespeichert/.test(await p.textContent('.cms-lauf')) && !!(await p.$('.cms-lauf a[href^="https://github.com/"]')));
  // 3. Versionen
  await p.click('[data-tab="veroeffentlichen"]'); await p.click('[data-vers]'); await p.waitForSelector('[data-zurueck]');
  const n = await p.$$eval('.cms-vers li', l => l.length);
  ok('Versionen gelistet (' + n + ')', n >= 3 && /aktuell online/.test(await p.textContent('.cms-vers li:first-child')));
  await p.click('.cms-vers li:nth-child(2) [data-zurueck]'); await p.waitForTimeout(500);
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem('apb-cms-entwurf')).projekte['333-kff']);
  const v2 = JSON.parse(git(['show', LIVE + '^:assets/data/cms.json'])).projekte['333-kff'];
  ok('Version als Entwurf geladen', JSON.stringify(d) === JSON.stringify(v2) && /1 Änderung/.test(await p.textContent('.cms-status')));
  // 4. Abgelaufener Schlüssel
  await p.evaluate(() => sessionStorage.setItem('apb-cms-token', 'ghp_x_abgelaufen_aaaaaaaaaaaaaaaaaaaa'));
  await publizieren();
  ok('Schlüssel-Fehler verständlich', /ungültig oder abgelaufen/.test(await p.textContent('.cms-pub-log')));
  console.log('ERR', errs.join(' | ')); await b.close();
})();
