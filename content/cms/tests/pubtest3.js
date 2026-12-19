// Gleichzeitige Änderungen: verschiedene Felder werden zusammengeführt, dasselbe Feld wird nie stillschweigend überschrieben
const {chromium} = require('playwright'), {execFileSync} = require('child_process');
const REPO = process.argv[2], U = 'http://localhost:8765/', B = 'claude/cms-test';
const git = (a, env) => execFileSync('git', a, {cwd: REPO, encoding: 'utf8', env: Object.assign({}, process.env, env || {})});
const ok = (n, c) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + n); if (!c) process.exitCode = 1; };
function fremdVeroeffentlichen(fn) {   // jemand anderes veröffentlicht direkt auf dem Branch
  const j = JSON.parse(git(['show', B + ':assets/data/cms.json'])); fn(j); j.stand = 'fremd-' + Date.now();
  require('fs').writeFileSync(REPO + '/f.json', JSON.stringify(j, null, 1));
  const blob = git(['hash-object', '-w', REPO + '/f.json']).trim(), env = {GIT_INDEX_FILE: REPO + '/.git/idx-f'};
  git(['read-tree', B], env); git(['update-index', '--cacheinfo', '100644,' + blob + ',assets/data/cms.json'], env);
  const t = git(['write-tree'], env).trim();
  const c = git(['commit-tree', t, '-p', B, '-m', 'fremd'], {GIT_AUTHOR_NAME: 'X', GIT_AUTHOR_EMAIL: 'x@x', GIT_COMMITTER_NAME: 'X', GIT_COMMITTER_EMAIL: 'x@x'}).trim();
  git(['update-ref', 'refs/heads/' + B, c]);
}
(async () => {
  const mock = require(__dirname + '/ghmock.js')(REPO);
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1280, height: 900}});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.route('https://api.github.com/**', r => mock.handle(r));
  // Ausgangslage im Browser = Stand des Test-Branches
  await p.route('**/assets/data/cms.json?t=*', r => r.fulfill({contentType: 'application/json', body: git(['show', B + ':assets/data/cms.json'])}));
  await p.goto(U + 'cms.html');
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); sessionStorage.setItem('apb-cms', '76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d'); sessionStorage.setItem('apb-cms-token', 'github_pat_TESTTESTTESTTESTTESTTEST1234'); sessionStorage.setItem('apb-cms-ziel', 'claude/cms-test'); });
  await p.reload(); await p.waitForSelector('.cms-liste button');
  await p.unroute('**/assets/data/cms.json?t=*');
  const pub = async () => { await p.click('[data-tab="veroeffentlichen"]'); await p.click('[data-pub]'); await p.waitForFunction(() => /Gespeichert\.|Nicht veröffentlicht/.test(document.querySelector('.cms-pub-log').textContent + document.querySelector('.cms-meldung').textContent), null, {timeout: 20000}); await p.waitForTimeout(300); };
  // A: ich ändere den Ort von 341, jemand anderes den Untertitel von 341
  await p.click('[data-tab="projekte"]'); await p.click('[data-id="341-spu"]');
  await p.fill('[data-k="ort"]', 'Uster ZH'); await p.press('[data-k="ort"]', 'Tab');
  fremdVeroeffentlichen(j => { j.projekte['341-spu'] = Object.assign({}, j.projekte['341-spu'], {sub: 'Fremder Untertitel'}); });
  await pub();
  let j = JSON.parse(git(['show', B + ':assets/data/cms.json']));
  ok('A: verschiedene Felder zusammengeführt', j.projekte['341-spu'].ort === 'Uster ZH' && j.projekte['341-spu'].sub === 'Fremder Untertitel');
  // B: beide ändern den Kurztext von 341
  await p.click('[data-tab="projekte"]'); await p.click('[data-id="341-spu"]');
  await p.fill('[data-k="text"]', 'Mein Kurztext'); await p.press('[data-k="text"]', 'Tab');
  fremdVeroeffentlichen(j => { j.projekte['341-spu'].text = 'Fremder Kurztext'; });
  await pub();
  j = JSON.parse(git(['show', B + ':assets/data/cms.json']));
  ok('B: nicht veröffentlicht, fremde Fassung bleibt', j.projekte['341-spu'].text === 'Fremder Kurztext');
  ok('B: Konflikt unter Prüfung mit Entscheid', /Kurztext.*jemand anderem/.test(await p.textContent('.cms-pruef')) && !!(await p.$('[data-konf][data-fremd]')));
  ok('B: Veröffentlichen gesperrt', await p.$eval('[data-pub]', x => x.disabled));
  await p.click('[data-konf][data-fremd]'); await p.waitForTimeout(300);
  const d = await p.evaluate(() => JSON.parse(localStorage.getItem('apb-cms-entwurf')).projekte['341-spu'].text);
  ok('B: neuere Fassung übernommen', d === 'Fremder Kurztext');
  ok('B: nach Entscheid kein Konflikt mehr', !(await p.$('[data-konf]')));
  // C: Konflikt «Meine Fassung behalten» – ausdrücklicher Entscheid
  await p.click('[data-tab="projekte"]'); await p.click('[data-id="341-spu"]');
  await p.fill('[data-k="text"]', 'Mein zweiter Kurztext'); await p.press('[data-k="text"]', 'Tab');
  fremdVeroeffentlichen(j => { j.projekte['341-spu'].text = 'Noch ein fremder'; });
  await pub(); await p.click('[data-konf]:not([data-fremd])'); await p.waitForTimeout(300); await pub();
  j = JSON.parse(git(['show', B + ':assets/data/cms.json']));
  ok('C: nach ausdrücklichem Entscheid meine Fassung', j.projekte['341-spu'].text === 'Mein zweiter Kurztext' && j.projekte['341-spu'].ort === 'Uster ZH');
  console.log('ERR', errs.join(' | ')); await b.close();
})();
