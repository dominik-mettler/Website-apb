// Veröffentlichen End-to-End gegen die GitHub-Nachbildung auf einem lokalen Klon von claude/cms-test
const {chromium} = require('playwright'), {execFileSync} = require('child_process');
const REPO = process.argv[2], U = 'http://localhost:8765/', B = 'claude/cms-test';
const git = a => execFileSync('git', a, {cwd: REPO, encoding: 'utf8'});
const ok = (n, c) => { console.log((c ? 'OK  ' : 'FAIL') + ' ' + n); if (!c) process.exitCode = 1; };
(async () => {
  const mock = require(__dirname + '/ghmock.js')(REPO);
  const b = await chromium.launch(), p = await b.newPage({viewport: {width: 1280, height: 900}});
  const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('dialog', d => d.accept());
  await p.route('https://api.github.com/**', r => mock.handle(r));
  await p.goto(U + 'cms.html');
  await p.evaluate(() => { localStorage.clear(); sessionStorage.setItem('apb-cms', '76ca705cf50bdf7e8fadd4c47ebe6ee61c84d5c7ef99a57abb565d18ad04ef8d'); });
  await p.reload(); await p.waitForSelector('.cms-liste button');
  // Ziel-Branch auf Test stellen, Schlüssel eintragen
  await p.click('[data-tab="veroeffentlichen"]');
  await p.click('.cms-test-ein summary'); await p.fill('[data-ziel]', B); await p.click('[data-ziel-ok]'); await p.waitForTimeout(200);
  ok('Testband sichtbar', await p.isVisible('.cms-testband') && /claude\/cms-test/.test(await p.textContent('.cms-testband')));
  await p.fill('[data-tok]', 'falsch'); await p.click('[data-tok-ok]');
  ok('Falscher Schlüssel abgewiesen', /sieht nicht wie/.test(await p.textContent('.cms-meldung')));
  await p.fill('[data-tok]', 'github_pat_TESTTESTTESTTESTTESTTEST1234'); await p.click('[data-tok-ok]');
  ok('Schlüssel nur in sessionStorage', await p.evaluate(() => !localStorage.getItem('apb-cms-token') && !!sessionStorage.getItem('apb-cms-token')));
  // Änderungen: Bilder 333 tauschen, Meldung mit eigenem Bild
  await p.click('[data-tab="projekte"]'); await p.click('[data-id="333-kff"]');
  await p.click('.cms-bilder li:nth-child(2) [data-schieb="-1"]'); await p.waitForTimeout(200);
  await p.click('[data-tab="aktuell"]'); await p.click('[data-neu]');
  await p.fill('[data-n="titel"]', 'Testmeldung nur Test-Branch'); await p.press('[data-n="titel"]', 'Tab');
  await p.fill('[data-n="text"]', 'Nur zum Testen.'); await p.press('[data-n="text"]', 'Tab');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('[data-bildart] [data-v="eigen"]')]);
  await fc.setFiles(require('path').join(__dirname, '../../../assets/img/atelier.jpg')); await p.waitForSelector('.cms-dlg'); await p.click('[data-ok]'); await p.waitForTimeout(500);
  // Inzwischen veröffentlicht jemand anderes eine andere Änderung (direkt auf dem Branch)
  const alt = JSON.parse(git(['show', B + ':assets/data/cms.json']));
  alt.projekte['319-sag'] = {sel: false}; alt.stand = 'fremd';
  require('fs').writeFileSync(REPO + '/fremd.json', JSON.stringify(alt, null, 1));
  const blob = git(['hash-object', '-w', REPO + '/fremd.json']).trim();
  const idx = REPO + '/.git/idx-t'; const env = Object.assign({}, process.env, {GIT_INDEX_FILE: idx});
  execFileSync('git', ['read-tree', B], {cwd: REPO, env}); execFileSync('git', ['update-index', '--cacheinfo', '100644,' + blob + ',assets/data/cms.json'], {cwd: REPO, env});
  const tree = execFileSync('git', ['write-tree'], {cwd: REPO, env, encoding: 'utf8'}).trim();
  const fremd = execFileSync('git', ['commit-tree', tree, '-p', B, '-m', 'fremde Änderung'], {cwd: REPO, encoding: 'utf8', env: Object.assign({}, process.env, {GIT_AUTHOR_NAME: 'X', GIT_AUTHOR_EMAIL: 'x@x', GIT_COMMITTER_NAME: 'X', GIT_COMMITTER_EMAIL: 'x@x'})}).trim();
  git(['update-ref', 'refs/heads/' + B, fremd]);
  // Veröffentlichen
  await p.click('[data-tab="veroeffentlichen"]'); await p.click('[data-pub]');
  await p.waitForFunction(() => /Veröffentlicht \(Commit|Fehler:/.test(document.querySelector('.cms-pub-log').textContent), null, {timeout: 20000});
  const logt = await p.textContent('.cms-pub-log'); console.log('   Log:', logt.replace(/\s+/g, ' ').slice(0, 300));
  ok("Veröffentlicht", /Veröffentlicht \(Commit/.test(logt));
  const neu = JSON.parse(git(['show', B + ':assets/data/cms.json']));
  ok('Fremde Änderung erhalten', neu.projekte['319-sag'] && neu.projekte['319-sag'].sel === false);
  ok('Eigene Änderungen drin', !!neu.projekte['333-kff'] && neu.aktuell[0].titel === 'Testmeldung nur Test-Branch');
  const bild = neu.aktuell[0].bild + '-orig.jpg';
  ok('Bild im Commit (' + bild + ')', git(['cat-file', '-t', B + ':' + bild]).trim() === 'blob');
  ok('Elternteil = fremder Commit', git(['rev-parse', B + '^']).trim() === fremd);
  ok('Entwurf danach leer', /Alles veröffentlicht/.test(await p.textContent('.cms-status')));
  ok('Live-Branch unberührt', !mock.log.some(l => /apb-website-redesign/.test(l) && !/^GET/.test(l)));
  console.log('ERR', errs.join(' | ')); await b.close();
})();
