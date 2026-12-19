// Nachbildung der GitHub-REST-API (Git-Daten, Contents, Commits, Actions) auf einem lokalen Git-Repository – für Playwright-Tests.
const {execFileSync} = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
module.exports = function (repo) {
  const git = (args, opt = {}) => execFileSync('git', args, {cwd: repo, encoding: opt.enc === null ? null : 'utf8', input: opt.input, env: Object.assign({}, process.env, opt.env || {}), maxBuffer: 1 << 28});
  const log = [];
  const runs = [];
  return {log, runs, async handle(route) {
    const req = route.request(), u = new URL(req.url()), m = req.method();
    const p = u.pathname.replace(/^\/repos\/[^/]+\/[^/]+/, '');
    const body = req.postData() ? JSON.parse(req.postData()) : null;
    const auth = req.headers()['authorization'] || '';
    log.push(m + ' ' + p + u.search);
    const ok = (j, st = 200) => route.fulfill({status: st, contentType: 'application/json', body: JSON.stringify(j)});
    if (!/^Bearer github_pat_/.test(auth)) return ok({message: 'Bad credentials'}, 401);
    try {
      let x;
      if (m === 'GET' && (x = p.match(/^\/git\/ref\/heads\/(.+)$/))) return ok({object: {sha: git(['rev-parse', 'refs/heads/' + decodeURIComponent(x[1])]).trim()}});
      if (m === 'GET' && (x = p.match(/^\/git\/commits\/(\w+)$/))) return ok({sha: x[1], tree: {sha: git(['rev-parse', x[1] + '^{tree}']).trim()}});
      if (m === 'POST' && p === '/git/blobs') { const f = path.join(os.tmpdir(), 'b' + Math.random()); fs.writeFileSync(f, Buffer.from(body.content, 'base64')); const sha = git(['hash-object', '-w', f]).trim(); fs.unlinkSync(f); return ok({sha}, 201); }
      if (m === 'POST' && p === '/git/trees') {
        const idx = path.join(os.tmpdir(), 'i' + Math.random()), env = {GIT_INDEX_FILE: idx};
        git(['read-tree', body.base_tree], {env});
        body.tree.forEach(e => e.sha === null ? git(['update-index', '--force-remove', e.path], {env}) : git(['update-index', '--add', '--cacheinfo', e.mode + ',' + e.sha + ',' + e.path], {env}));
        const sha = git(['write-tree'], {env}).trim(); fs.unlinkSync(idx); return ok({sha}, 201);
      }
      if (m === 'POST' && p === '/git/commits') return ok({sha: git(['commit-tree', body.tree, ...body.parents.flatMap(x => ['-p', x]), '-m', body.message], {env: {GIT_AUTHOR_NAME: 'CMS-Test', GIT_AUTHOR_EMAIL: 'cms@test', GIT_COMMITTER_NAME: 'CMS-Test', GIT_COMMITTER_EMAIL: 'cms@test'}}).trim()}, 201);
      if (m === 'PATCH' && (x = p.match(/^\/git\/refs\/heads\/(.+)$/))) {
        const ref = 'refs/heads/' + decodeURIComponent(x[1]), alt = git(['rev-parse', ref]).trim();
        try { git(['merge-base', '--is-ancestor', alt, body.sha]); } catch (e) { return ok({message: 'Update is not a fast forward'}, 422); }
        git(['update-ref', ref, body.sha]); runs.unshift({id: runs.length + 1, head_sha: body.sha, status: 'queued', conclusion: null, created_at: new Date().toISOString(), html_url: 'https://github.com/x/actions/runs/' + (runs.length + 1)});
        return ok({object: {sha: body.sha}});
      }
      if (m === 'GET' && (x = p.match(/^\/contents\/(.+)$/))) {
        const ref = u.searchParams.get('ref') || 'HEAD', f = decodeURIComponent(x[1]);
        let buf; try { buf = git(['show', ref + ':' + f], {enc: null}); } catch (e) { return ok({message: 'Not Found'}, 404); }
        return ok({content: buf.toString('base64'), encoding: 'base64', path: f});
      }
      if (m === 'GET' && p === '/commits') {
        const sha = u.searchParams.get('sha'), f = u.searchParams.get('path'), n = +(u.searchParams.get('per_page') || 30);
        const out = git(['log', '-n', String(n), '--format=%H%x09%an%x09%aI%x09%s', sha, '--', f]).trim();
        return ok(out ? out.split('\n').map(l => { const [s, a, d, msg] = l.split('\t'); return {sha: s, html_url: 'https://github.com/x/commit/' + s, commit: {message: msg, author: {name: a, date: d}}}; }) : []);
      }
      if (m === 'GET' && p === '/actions/runs') return ok({workflow_runs: runs});
      return ok({message: 'Not Found (Testnachbildung: ' + m + ' ' + p + ')'}, 404);
    } catch (e) { return ok({message: String(e.message).slice(0, 300)}, 500); }
  }};
};
