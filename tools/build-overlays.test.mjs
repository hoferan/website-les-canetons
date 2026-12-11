import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';

import { generateOverlay, maintenanceProblem, overlaySources } from './build-overlays.mjs';

// Every run writes into a temporary directory, so `npm run test:js` leaves
// dist/overlay/ as the last `build:overlay` wrote it (#427).
const outRoot = mkdtempSync(path.join(tmpdir(), 'lc-build-overlays-'));
const run = (...args) =>
  execFileSync(process.execPath, ['tools/build-overlays.mjs', `--out-dir=${outRoot}`, ...args], {
    encoding: 'utf8',
  });

test('the CLI writes only into --out-dir', () => {
  const stdout = run('all');
  const built = stdout.split('\n').filter((line) => line.startsWith('Built '));

  assert.equal(built.length, 3);
  for (const line of built) {
    assert.ok(line.startsWith(`Built ${outRoot}/`), `${line} is outside --out-dir`);
  }
});

test('the docker target is the plain front controller', () => {
  run('docker');

  const out = readFileSync(path.join(outRoot, 'docker', '.htaccess'), 'utf8');
  const frontController = readFileSync('config/htaccess/site.htaccess', 'utf8').trimEnd();

  // The Laravel dispatch block lives in the template now, so there is nothing
  // left to merge: the local Docker document root gets exactly what prod gets.
  assert.equal(out, `${frontController}\n`);
});

test('the site .htaccess template dispatches /api and /sanctum into Laravel with [L], never the END flag', () => {
  const frontController = readFileSync('config/htaccess/site.htaccess', 'utf8');

  assert.match(frontController, /^RewriteRule \^api\(\/\|\$\) _api\/public\/index\.php \[L\]$/m);
  assert.match(frontController, /^RewriteRule \^sanctum\(\/\|\$\) _api\/public\/index\.php \[L\]$/m);

  // The END flag is Apache 2.3.9+; an unknown RewriteRule flag is a syntax
  // error, so on a 2.2 host it would 500 EVERY request to the whole site.
  // Check directive LINES, not prose — the comment above those two rules
  // deliberately explains why that flag is not used here.
  const directives = frontController.split('\n').filter((line) => !line.trimStart().startsWith('#'));
  assert.ok(
    !directives.some((line) => line.includes('[END]')),
    'no directive may use the Apache 2.4-only [END] flag'
  );
});

test('the header-forwarding rules precede the dispatch rules in the template', () => {
  // If a reorder ever put the dispatch first, [L] would end the pass before
  // Authorization was forwarded and every token-authenticated request would
  // silently look anonymous. Match actual directive LINES, not prose — the
  // explanatory comments mention these same names.
  const frontController = readFileSync('config/htaccess/site.htaccess', 'utf8');

  const authRule = frontController.match(/^RewriteRule .*E=HTTP_AUTHORIZATION.*$/m);
  const xsrfRule = frontController.match(/^RewriteRule .*E=HTTP_X_XSRF_TOKEN.*$/m);
  const firstDispatch = frontController.match(/^RewriteRule .*_api\/public\/index\.php.*$/m);
  assert.ok(authRule, 'the E=HTTP_AUTHORIZATION RewriteRule must be present');
  assert.ok(xsrfRule, 'the E=HTTP_X_XSRF_TOKEN RewriteRule must be present');
  assert.ok(firstDispatch, 'a dispatch RewriteRule into _api/ must be present');
  assert.ok(
    authRule.index < firstDispatch.index,
    'the Authorization forwarding rule must precede the first dispatch rule'
  );
  assert.ok(
    xsrfRule.index < firstDispatch.index,
    'the X-XSRF-Token forwarding rule must precede the first dispatch rule'
  );
});

test('the dispatch rules precede the SPA fallback', () => {
  // The fallback matches every path, so if it came first the dispatch would
  // never run at all.
  const frontController = readFileSync('config/htaccess/site.htaccess', 'utf8');

  const firstDispatch = frontController.match(/^RewriteRule .*_api\/public\/index\.php.*$/m);
  const fallback = frontController.match(/^RewriteRule \^ index\.html \[L\]$/m);
  assert.ok(firstDispatch, 'a dispatch RewriteRule into _api/ must be present');
  assert.ok(fallback, 'the SPA fallback to index.html must be present');
  assert.ok(firstDispatch.index < fallback.index, 'dispatch must precede the fallback');
});

test('the site rules carry no legacy RedirectMatch', () => {
  // Deleted 2026-09-07 with their targets: every URL is English now and the
  // rebuild owes no backwards compatibility (ADR 0003). They carried both
  // of the template's negative-lookahead landmines, so a re-added rule needs
  // its own assertions — see the note left in site.htaccess.
  const template = readFileSync('config/htaccess/site.htaccess', 'utf8');

  assert.ok(
    !/^\s*RedirectMatch/m.test(template),
    'a RedirectMatch was re-added without the fcgi-prefix assertions that made the old ones safe',
  );
});

test('content-hashed assets are cached immutably, and that includes the fonts', () => {
  // Fonts were missing from this block until 2026-08-31 and so came back from
  // the server with NO Cache-Control at all — they match neither the css/js
  // block nor the image block. Vite content-hashes them exactly like the JS and
  // CSS, so they are equally safe to freeze.
  const frontController = readFileSync('config/htaccess/site.htaccess', 'utf8');

  const immutable = frontController.match(/<FilesMatch "([^"]+)">\s*\n\s*Header set Cache-Control "public, max-age=31536000, immutable"/);
  assert.ok(immutable, 'an immutable Cache-Control FilesMatch must be present');

  // Compile the real pattern and run actual built filenames through it, rather
  // than asserting on its spelling — the same lesson as the .php redirect test.
  const pattern = new RegExp(immutable[1]);
  // Representative Vite output names. The hashes are deliberately synthetic:
  // real ones change whenever a font or bundle changes, and this test is about
  // the extensions the rule covers, not about any particular build.
  for (const name of [
    'index-A1b2C3d4.js',
    'index-A1b2C3d4.css',
    'bungee-latin-400-normal-A1b2C3d4.woff2',
    'bungee-latin-ext-400-normal-A1b2C3d4.woff',
    'karla-latin-wght-normal-A1b2C3d4.woff2',
  ]) {
    assert.ok(pattern.test(name), `${name} must be cached immutably (it is content-hashed)`);
  }

  // The shell must NOT be frozen — it is the one file that must be re-fetched
  // for a deploy to be picked up at all.
  assert.ok(!pattern.test('index.html'), 'index.html must never be immutable');
});

test('woff2 has an explicit MIME type, or this host serves it as text/plain', () => {
  // Observed on TEST: no woff2 mapping on the host, so fonts came back as
  // text/plain. Browsers sniff font data, which is why it went unnoticed.
  const frontController = readFileSync('config/htaccess/site.htaccess', 'utf8');

  assert.match(frontController, /^\s*AddType font\/woff2 \.woff2$/m, 'woff2 needs an AddType');
  assert.match(frontController, /^\s*AddType font\/woff \.woff$/m, 'woff needs an AddType');
  // The x-font-* forms are deprecated; RFC 8081 registered font/*.
  assert.doesNotMatch(frontController, /AddType\s+application\/x-font/, 'use the RFC 8081 font/* types');
});

test('docker is not part of the default (server) run', () => {
  const stdout = run();
  assert.doesNotMatch(stdout, /\/docker\//);
  assert.match(stdout, /\/prod\//);
});

test('docker is not part of an `all` run either', () => {
  const stdout = run('all');
  assert.doesNotMatch(stdout, /\/docker\//);
  assert.match(stdout, /\/prod\//);
});

test('only a server run prints the put-overlay hint', () => {
  assert.match(run('prod'), /put-overlay:<env>/);
  assert.doesNotMatch(run('docker'), /put-overlay:<env>/);
});

/** The RewriteCond lines bound to the SPA fallback, nearest first. */
const fallbackGuards = () => {
  const lines = readFileSync('config/htaccess/site.htaccess', 'utf8').split(/\r?\n/);
  const fallback = lines.findIndex((line) => /^RewriteRule \^ index\.html \[L\]/.test(line));
  assert.notEqual(fallback, -1, 'the SPA fallback rule is gone');

  // A RewriteCond applies only to the rule that follows it, so only the
  // unbroken run of conditions IMMEDIATELY above counts: a blank line or
  // another rule in between silently detaches them.
  const guards = [];
  for (let i = fallback - 1; i >= 0 && lines[i].startsWith('RewriteCond '); i--) guards.push(lines[i]);
  return guards;
};

test('the SPA fallback keeps its guards', () => {
  // The REDIRECT_STATUS guard is what stops the fallback re-matching its own
  // output and looping until Apache gives up with "Request exceeded the limit
  // of 10 internal redirects" — on EVERY url of the site, not one page. The
  // !^/assets/ guard is what lets the hashed bundles be served as files.
  //
  // Neither had a test until 2026-09-07. That gap came to light while this
  // file's other assertions were being deleted.
  const guards = fallbackGuards();

  assert.match(guards[0], /^RewriteCond %\{ENV:REDIRECT_STATUS\} \^\$/);
  assert.ok(
    guards.some((line) => /^RewriteCond %\{REQUEST_URI\} !\^\/assets\//.test(line)),
    'the !^/assets/ guard is gone or detached'
  );
});

test('the SPA fallback lets /robots.txt through, and nothing else by that name', () => {
  // Without the exclusion the catch-all answers /robots.txt with the shell, and
  // no crawler reads a server's own robots.txt (issue #113). It must stay an exact
  // path: anything looser re-opens the fallback to files that must not be
  // served, which is the reason it is a catch-all at all.
  //
  // Compile the real condition and run paths through it, rather than assert
  // on its spelling.
  const robots = fallbackGuards()
    .map((line) => line.match(/^RewriteCond %\{REQUEST_URI\} !(\S+)$/)?.[1])
    .filter(Boolean)
    .map((pattern) => new RegExp(pattern))
    .filter((pattern) => pattern.test('/robots.txt'));
  assert.equal(robots.length, 1, 'no fallback guard excludes /robots.txt');

  for (const path of ['/robots.txt.bak', '/robotsXtxt', '/de/robots.txt', '/robots.txt/x', '/config.php']) {
    assert.ok(!robots[0].test(path), `${path} must still get the SPA shell`);
  }
});

test('the canonical-host redirect fires only on the browser pass, and only for www.', () => {
  // A mod_rewrite rule, deliberately: mod_alias sees internal paths on the
  // re-entered pass, including this host's /cgi-bin/php5.fcgi/ prefix, which
  // is what made the three legacy 301s dangerous.
  //
  // Mutation-tested: drop either RewriteCond and this fails.
  const template = readFileSync('config/htaccess/site.htaccess', 'utf8');
  const lines = template.split(/\r?\n/);

  const rule = lines.findIndex((line) => /^RewriteRule \^\(\.\*\)\$ https:\/\/%1\/\$1 \[R=301,L\]/.test(line));
  assert.notEqual(rule, -1, 'the canonical-host redirect is gone');

  // Both conditions must be the two lines IMMEDIATELY above: a RewriteCond
  // binds only to the rule that follows it.
  assert.match(lines[rule - 1], /^RewriteCond %\{HTTP_HOST\} \^www\\.\(\.\+\)\$ \[NC\]/);
  assert.match(lines[rule - 2], /^RewriteCond %\{ENV:REDIRECT_STATUS\} \^\$/);

  // The host condition must come SECOND. %1 is the last matching condition's
  // capture, and the REDIRECT_STATUS guard captures nothing — swap them and
  // the redirect targets https:///$1.
  assert.ok(
    lines[rule - 1].includes('HTTP_HOST'),
    'the host condition must be the one immediately above the rule, or %1 is not the host'
  );

  // It must run before the dispatch, so /api/* on a www. host is redirected
  // rather than answered.
  const dispatch = lines.findIndex((line) => /^RewriteRule \^api\(\/\|\$\)/.test(line));
  assert.ok(rule < dispatch, 'the canonical redirect must precede the API dispatch');

  // [END] does not exist on Apache 2.2 and an unknown flag is a syntax error,
  // which is a 500 on every request to the whole site.
  assert.ok(!/\[R=301,END\]/.test(template), 'never the END flag');
});

// --- The maintenance variant (#515) -----------------------------------------

const SECRET = 'abcdefghijklmnopqrstuvwx1234';
const maintenance = { secret: SECRET, host: 'qa.example.org' };

/** The generated maintenance .htaccess as lines, and its directive lines only. */
const maintenanceLines = (env) => {
  const { files } = generateOverlay(env, { htpasswdPath: '/x/.htpasswd', maintenance });
  const lines = files['.htaccess'].split(/\r?\n/);
  return { files, lines, directives: lines.filter((line) => !line.trimStart().startsWith('#')) };
};

/** The unbroken run of RewriteCond lines immediately above line `rule`, top first. */
const conditionsAbove = (lines, rule) => {
  const conds = [];
  for (let i = rule - 1; i >= 0 && lines[i].startsWith('RewriteCond '); i--) conds.unshift(lines[i]);
  return conds;
};

const indexOf = (lines, pattern) => {
  const at = lines.findIndex((line) => pattern.test(line));
  assert.notEqual(at, -1, `no line matches ${pattern}`);
  return at;
};

test('maintenance: the block sits after the www. redirect and before the dispatch and the fallback', () => {
  // Mutation-tested: inserting the block before the www. rule, or at the end of
  // the template, fails this.
  for (const env of ['test', 'qa', 'prod']) {
    const { lines } = maintenanceLines(env);
    const www = indexOf(lines, /^RewriteRule \^\(\.\*\)\$ https:\/\/%1\/\$1 \[R=301,L\]/);
    const bypass = indexOf(lines, /^RewriteRule \^ - \[CO=lc_maintenance:/);
    const marker = indexOf(lines, /^RewriteRule \^ maintenance-503 \[L\]$/);
    const dispatch = indexOf(lines, /^RewriteRule \^api\(\/\|\$\)/);
    const fallback = indexOf(lines, /^RewriteRule \^ index\.html \[L\]/);
    assert.ok(
      www < bypass && bypass < marker && marker < dispatch && dispatch < fallback,
      `${env}: wrong order`
    );

    if (env !== 'prod') {
      // On TEST and QA Basic Auth still comes first, for visitors and operator alike.
      assert.ok(indexOf(lines, /^Require valid-user/) < www, `${env}: auth must precede the rules`);
    }
  }
});

test('maintenance: both rules act only on the browser pass', () => {
  // Without the guard the ErrorDocument pass for maintenance.html, or the
  // operator's pass into index.html, would be caught again and loop.
  const { lines } = maintenanceLines('prod');
  for (const rule of [/^RewriteRule \^ - \[CO=lc_maintenance:/, /^RewriteRule \^ maintenance-503 \[L\]$/]) {
    const conds = conditionsAbove(lines, indexOf(lines, rule));
    assert.match(conds[0] ?? '', /^RewriteCond %\{ENV:REDIRECT_STATUS\} \^\$$/, `${rule} lost its guard`);
  }
});

test('maintenance: only the exact secret, in the query or in the cookie, lets a request through', () => {
  // Compile the real conditions and run values through them.
  const { lines } = maintenanceLines('prod');
  const pattern = (line) => new RegExp(line.match(/^RewriteCond %\{\w+\} !?(\S+)/)[1]);

  const bypassConds = conditionsAbove(lines, indexOf(lines, /^RewriteRule \^ - \[CO=lc_maintenance:/));
  const query = pattern(bypassConds.find((line) => line.includes('QUERY_STRING')));
  for (const ok of [`maintenance=${SECRET}`, `a=1&maintenance=${SECRET}`, `maintenance=${SECRET}&b=2`]) {
    assert.ok(query.test(ok), `${ok} must let the operator in`);
  }
  for (const no of [
    `maintenance=${SECRET}x`,
    `xmaintenance=${SECRET}`,
    `maintenance=${SECRET.slice(1)}`,
    '',
  ]) {
    assert.ok(!query.test(no), `${no} must not let anybody in`);
  }

  const markerConds = conditionsAbove(lines, indexOf(lines, /^RewriteRule \^ maintenance-503 \[L\]$/));
  const cookieLine = markerConds.find((line) => line.includes('HTTP_COOKIE'));
  assert.ok(cookieLine.includes(' !'), 'the cookie condition must be negated: a cookie lets through');
  assert.ok(markerConds.some((line) => /^RewriteCond %\{ENV:LC_MAINTENANCE_BYPASS\} !=1$/.test(line)));
  const cookie = pattern(cookieLine);
  for (const ok of [
    `lc_maintenance=${SECRET}`,
    `a=1; lc_maintenance=${SECRET}`,
    `lc_maintenance=${SECRET}; b=2`,
  ]) {
    assert.ok(cookie.test(ok), `${ok} must let the operator in`);
  }
  for (const no of [`xlc_maintenance=${SECRET}`, `lc_maintenance=${SECRET}x`, `other=${SECRET}`]) {
    assert.ok(!cookie.test(no), `${no} must not let anybody in`);
  }
});

test('maintenance: the marker path answers 503 through mod_alias, never through [R=503]', () => {
  const { directives } = maintenanceLines('prod');
  const redirect = directives.find((line) => line.startsWith('RedirectMatch '));
  assert.match(redirect ?? '', /^RedirectMatch 503 \S+$/);
  const marker = new RegExp(redirect.split(' ')[2]);
  assert.ok(marker.test('/maintenance-503'));
  assert.ok(marker.test('/cgi-bin/php5.fcgi/maintenance-503'), 'mod_alias may see a prefixed internal path');
  assert.ok(!marker.test('/events'));
  assert.ok(directives.includes('ErrorDocument 503 /maintenance.html'));

  // The 2.2 manual allows R only 300-399; <If> and expr= do not exist on 2.2.
  // Any of them could 500 every request on this host.
  for (const line of directives) {
    assert.ok(!/\[[^\]]*R=[^3]/.test(line), `${line}: a non-3xx R flag`);
    assert.ok(!/<If\b|expr=|\[END\]|RequireAny/.test(line), `${line}: not Apache 2.2`);
  }
});

test('maintenance: the secret and host are filled in and the page travels with the overlay', () => {
  const { files } = maintenanceLines('test');
  assert.ok(!files['.htaccess'].includes('__MAINTENANCE_'), 'a placeholder is left');
  assert.ok(files['.htaccess'].includes(`CO=lc_maintenance:${SECRET}:qa.example.org:`));
  assert.ok(!/__[A-Z_]+__/.test(files['maintenance.html']), 'a page token is left');
  assert.ok(files['robots.txt'], 'the staging robots.txt still travels');
});

test('maintenance: the page stands alone, in both languages', () => {
  // During a cutover the folder holds nothing else, so everything the page
  // shows is inlined. Mutation-tested: linking the logo by path fails this.
  const { files } = maintenanceLines('prod');
  const page = files['maintenance.html'];
  assert.ok(!/<(link|script)\b/i.test(page), 'the page links a stylesheet or a script');
  const refs = [...page.matchAll(/(?:src=|url\()"?([^")\s]+)/g)].map((m) => m[1]);
  assert.ok(refs.length >= 2, 'the logo and the font are gone');
  for (const ref of refs) assert.match(ref, /^data:(image\/jpeg|font\/woff2);base64,/, `${ref.slice(0, 40)} is not inlined`);
  assert.match(page, /<html lang="fr-CH">/);
  assert.match(page, /lang="de-CH"/);
  assert.match(page, /<meta name="robots" content="noindex"/);
});

test('maintenance: the page says when the site is back only when --until gave a time', () => {
  const page = (until) =>
    generateOverlay('prod', { maintenance: { ...maintenance, ...(until ? { until } : {}) } }).files['maintenance.html'];

  const none = page();
  assert.ok(!/Retour prévu|Zurück gegen|__UNTIL|<!--\/?until-->/.test(none), 'a "back around" line without a time');

  assert.match(page('22:00'), /Retour prévu vers 22 h</);
  assert.match(page('22:00'), /Zurück gegen 22 Uhr</);
  assert.match(page('9:05'), /Retour prévu vers 9 h 05</);
  assert.match(page('9:05'), /Zurück gegen 9\.05 Uhr</);
});

test('maintenance: the normal overlay carries none of it', () => {
  for (const env of ['test', 'qa', 'prod']) {
    const { files } = generateOverlay(env, { htpasswdPath: '/x/.htpasswd' });
    assert.ok(!('maintenance.html' in files));
    assert.ok(!files['.htaccess'].includes('maintenance'), `${env}: the normal overlay mentions maintenance`);
  }
});

test('maintenance: a weak secret or a missing host is refused before anything is generated', () => {
  for (const secret of [
    undefined,
    '',
    'short1',
    `${SECRET.slice(0, 23)}`,
    `${SECRET}!`,
    `${SECRET}$`,
    `${SECRET} x`,
  ]) {
    assert.ok(maintenanceProblem({ secret, host: 'qa.example.org' }), `${secret} must be refused`);
    assert.throws(() => generateOverlay('prod', { maintenance: { secret, host: 'qa.example.org' } }));
  }
  for (const until of ['24:00', '22', '22h', '7:5', 'soon']) {
    assert.ok(maintenanceProblem({ secret: SECRET, host: 'qa.example.org', until }), `${until} must be refused`);
  }
  assert.equal(maintenanceProblem({ secret: SECRET, host: 'qa.example.org', until: '23:59' }), null);
  for (const host of [undefined, '', 'qa.example.org:443', 'qa.example.org/x']) {
    assert.ok(maintenanceProblem({ secret: SECRET, host }), `${host} must be refused`);
  }
  assert.equal(maintenanceProblem({ secret: SECRET, host: 'qa.example.org' }), null);
});

test('maintenance: its two files count as overlay sources only for the maintenance variant', () => {
  assert.deepEqual(overlaySources('prod'), ['config/htaccess/site.htaccess']);
  assert.deepEqual(overlaySources('prod', { maintenance: true }), [
    'config/htaccess/site.htaccess',
    'config/htaccess/maintenance.htaccess',
    'config/htaccess/maintenance.html',
    'web/public/assets/img/Les_Canetons_Fribourg_logo_2.jpg',
  ]);
});
