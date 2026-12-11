// tools/put-overlay.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync, execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { generateOverlay } from './build-overlays.mjs';
import {
  parseArgs,
  hasUnsubstitutedAuthPath,
  hasPostCutoverRules,
  overlayToUpload,
  uncommittedSources,
  backupFilePath,
  putOverlay,
  maintenanceSettings,
} from './put-overlay.mjs';

test('parseArgs: accepts a valid target with no flags', () => {
  assert.deepEqual(parseArgs(['test']), { target: 'test', dryRun: false, maintenance: false });
});

test('parseArgs: accepts --dry-run', () => {
  assert.deepEqual(parseArgs(['qa', '--dry-run']), {
    target: 'qa',
    dryRun: true,
    maintenance: false,
  });
});

test('parseArgs: accepts --maintenance', () => {
  assert.deepEqual(parseArgs(['prod', '--maintenance', '--dry-run']), {
    target: 'prod',
    dryRun: true,
    maintenance: true,
  });
});

test('parseArgs: takes --until with the maintenance overlay only', () => {
  assert.equal(parseArgs(['qa', '--maintenance', '--until=22:30']).until, '22:30');
  assert.match(parseArgs(['qa', '--until=22:30']).error, /--until belongs to the maintenance overlay/);
});

test('maintenanceSettings: passes a valid --until on and refuses another', () => {
  const env = { MAINTENANCE_SECRET: 'abcdefghijklmnopqrstuvwx1234', SITE_URL: 'https://qa.example.org' };
  assert.equal(maintenanceSettings('qa', env, '22:30').until, '22:30');
  assert.match(maintenanceSettings('qa', env, '25:00').error, /--until takes a time of day/);
});

test('maintenanceSettings: takes the secret from MAINTENANCE_SECRET and the host from SITE_URL', () => {
  const secret = 'abcdefghijklmnopqrstuvwx1234';
  assert.deepEqual(
    maintenanceSettings('qa', { MAINTENANCE_SECRET: secret, SITE_URL: 'https://qa.example.org/' }),
    {
      secret,
      host: 'qa.example.org',
    }
  );
});

test('maintenanceSettings: refuses a missing or weak secret and a missing SITE_URL', () => {
  const secret = 'abcdefghijklmnopqrstuvwx1234';
  for (const env of [
    { SITE_URL: 'https://qa.example.org' },
    { MAINTENANCE_SECRET: 'CHANGE_ME', SITE_URL: 'https://qa.example.org' },
    { MAINTENANCE_SECRET: `${secret}&x=1`, SITE_URL: 'https://qa.example.org' },
    { MAINTENANCE_SECRET: secret },
    { MAINTENANCE_SECRET: secret, SITE_URL: 'not a url' },
  ]) {
    assert.match(maintenanceSettings('qa', env).error ?? '', /\.env\.qa/, JSON.stringify(env));
  }
});

test('parseArgs: refuses a missing target', () => {
  assert.match(parseArgs([]).error, /Usage: npm run put-overlay:/);
});

test('parseArgs: refuses an unknown target', () => {
  assert.match(parseArgs(['docker']).error, /Usage: npm run put-overlay:/);
});

test('parseArgs: refuses an unknown flag', () => {
  assert.match(parseArgs(['test', '--force']).error, /Unknown flag: --force/);
});

test('parseArgs: refuses a second positional', () => {
  assert.match(parseArgs(['test', 'qa']).error, /Unexpected argument: qa/);
});

test('hasUnsubstitutedAuthPath: catches the unsubstituted directive', () => {
  const text = 'AuthType Basic\nAuthUserFile "__HTPASSWD_PATH__"\nRequire valid-user\n';
  assert.equal(hasUnsubstitutedAuthPath(text), true);
});

test('hasUnsubstitutedAuthPath: a substituted directive is fine', () => {
  const text = 'AuthUserFile "/home/site/.htpasswd"\nRequire valid-user\n';
  assert.equal(hasUnsubstitutedAuthPath(text), false);
});

// generateOverlay() substitutes ONLY the quoted directive value and leaves the
// bare token in its NOTE comment. A bare-token check would refuse every
// correctly built test/qa overlay — the exact bug this test locks out.
test('hasUnsubstitutedAuthPath: the bare token in a comment is NOT a refusal', () => {
  const text =
    '# NOTE: the real path is injected from HTPASSWD_PATH, replacing the\n' +
    '#       __HTPASSWD_PATH__ token below.\n' +
    'AuthUserFile "/home/site/.htpasswd"\n';
  assert.equal(hasUnsubstitutedAuthPath(text), false);
});

test('hasUnsubstitutedAuthPath: tolerates extra spacing around the directive', () => {
  assert.equal(hasUnsubstitutedAuthPath('  AuthUserFile   "__HTPASSWD_PATH__"'), true);
});

test('hasUnsubstitutedAuthPath: an overlay with no auth block is fine (prod)', () => {
  assert.equal(hasUnsubstitutedAuthPath('RewriteEngine on\nRewriteRule ^ index.html [L]\n'), false);
});

// Pins the guard to the real tracked template, not just inline fixtures: if
// someone ever unquotes the AuthUserFile directive in staging/test/.htaccess,
// generateOverlay() silently stops substituting it AND this guard silently
// stops catching it — with every test above still green, since none of them
// reads the actual file.
test('hasUnsubstitutedAuthPath: matches the real tracked staging/test/.htaccess template', () => {
  const text = readFileSync('staging/test/.htaccess', 'utf8');
  assert.equal(hasUnsubstitutedAuthPath(text), true);
});

test('hasPostCutoverRules: a real post-cutover overlay (dispatch + SPA fallback) passes', () => {
  const text =
    'RewriteRule ^api(/|$) _api/public/index.php [L]\n' +
    'RewriteRule ^sanctum(/|$) _api/public/index.php [L]\n' +
    'RewriteRule ^ index.html [L]\n';
  assert.equal(hasPostCutoverRules(text), true);
});

// The old front-controller shape still contains the substring "index.php"
// (via the legacy .php redirect target), so checking for that alone would
// wrongly pass a stale, pre-cutover overlay — the exact outage this guard
// exists to prevent.
test('hasPostCutoverRules: an old front-controller-only overlay (no SPA fallback) fails', () => {
  const text = 'RedirectMatch 301 ^/(?:index\\.php|accueil\\.(?:php|html))$ /\n';
  assert.equal(hasPostCutoverRules(text), false);
});

test('hasPostCutoverRules: the API dispatch alone, without the SPA fallback, still fails', () => {
  const text = 'RewriteRule ^api(/|$) _api/public/index.php [L]\n';
  assert.equal(hasPostCutoverRules(text), false);
});

/** A copy of the overlay sources in a fresh directory, standing in for a checkout. */
function sourceTree() {
  const root = mkdtempSync(path.join(tmpdir(), 'lc-put-overlay-src-'));
  for (const file of [
    'config/htaccess/site.htaccess',
    'staging/test/.htaccess',
    'staging/test/robots.txt',
    'config/htaccess/maintenance.htaccess',
    'config/htaccess/maintenance.html',
    'web/public/assets/img/Les_Canetons_Fribourg_logo_2.jpg',
  ]) {
    mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
    cpSync(file, path.join(root, file));
  }
  return root;
}

// #427: dist/overlay/ is git-ignored and any test run rewrites it, so the
// file there may come from another branch's template.
test('overlayToUpload: ignores a stale dist/overlay/ and uses what the sources generate', () => {
  const root = sourceTree();
  mkdirSync(path.join(root, 'dist/overlay/prod'), { recursive: true });
  writeFileSync(path.join(root, 'dist/overlay/prod/.htaccess'), '# a branch experiment\n');

  const { files } = overlayToUpload('prod', { root });

  assert.equal(files['.htaccess'], readFileSync('config/htaccess/site.htaccess', 'utf8').trimEnd() + '\n');
});

test('overlayToUpload: test gets .htaccess and robots.txt, with HTPASSWD_PATH filled in', () => {
  const { files } = overlayToUpload('test', {
    root: sourceTree(),
    htpasswdPath: '/home/x/.htpasswd',
  });

  assert.deepEqual(Object.keys(files).sort(), ['.htaccess', 'robots.txt']);
  assert.ok(files['.htaccess'].includes('AuthUserFile "/home/x/.htpasswd"'));
  assert.equal(hasUnsubstitutedAuthPath(files['.htaccess']), false);
  assert.ok(hasPostCutoverRules(files['.htaccess']));
});

// .htpasswd is credentials and stays hand-placed; a local copy must not pull
// it into the upload set.
test('overlayToUpload: never includes .htpasswd, even when one exists locally', () => {
  const root = sourceTree();
  writeFileSync(path.join(root, 'staging/test/.htpasswd'), 'user:hash\n');

  assert.ok(generateOverlay('test', { root }).files['.htpasswd'], 'the fixture must carry a .htpasswd');
  assert.equal(overlayToUpload('test', { root }).files['.htpasswd'], undefined);
});

/** sourceTree() committed into a throwaway git repository. */
function committedSourceTree() {
  const root = sourceTree();
  const git = (...args) =>
    execFileSync('git', ['-c', 'user.name=t', '-c', 'user.email=t@example.invalid', ...args], {
      cwd: root,
      stdio: 'ignore',
    });
  git('init', '-q');
  git('add', '-A');
  git('commit', '-q', '-m', 'sources');
  return root;
}

test('overlayToUpload: the maintenance variant adds maintenance.html, and the rules still pass the cutover check', () => {
  const { files } = overlayToUpload('test', {
    root: sourceTree(),
    htpasswdPath: '/home/x/.htpasswd',
    maintenance: { secret: 'abcdefghijklmnopqrstuvwx1234', host: 'test.example.org' },
  });
  assert.deepEqual(Object.keys(files).sort(), ['.htaccess', 'maintenance.html', 'robots.txt']);
  assert.ok(hasPostCutoverRules(files['.htaccess']));
  assert.equal(hasUnsubstitutedAuthPath(files['.htaccess']), false);
});

test('uncommittedSources: a change to the maintenance page counts only for the maintenance variant', () => {
  const root = committedSourceTree();
  writeFileSync(path.join(root, 'config/htaccess/maintenance.html'), '<!-- edited -->\n', {
    flag: 'a',
  });
  assert.deepEqual(uncommittedSources('prod', { cwd: root }), []);
  assert.equal(uncommittedSources('prod', { cwd: root, maintenance: true }).length, 1);
});

test('uncommittedSources: clean after a commit, and names a changed template', () => {
  const root = committedSourceTree();
  assert.deepEqual(uncommittedSources('test', { cwd: root }), []);

  writeFileSync(path.join(root, 'config/htaccess/site.htaccess'), '# edited\n', { flag: 'a' });
  const dirty = uncommittedSources('test', { cwd: root });
  assert.equal(dirty.length, 1);
  assert.match(dirty[0], /config\/htaccess\/site\.htaccess/);
});

test("uncommittedSources: a change to another environment's auth block does not count", () => {
  const root = committedSourceTree();
  writeFileSync(path.join(root, 'staging/test/.htaccess'), '# edited\n', { flag: 'a' });

  assert.equal(uncommittedSources('test', { cwd: root }).length, 1);
  assert.deepEqual(uncommittedSources('prod', { cwd: root }), []);
});

/** Runs the real CLI in `cwd` with no FTP settings in reach. */
function runCli(cwd, target, ...flags) {
  const env = { ...process.env };
  for (const key of [
    'FTP_HOST',
    'FTP_USER',
    'FTP_PASS',
    'FTP_DIR',
    'HTPASSWD_PATH',
    'MAINTENANCE_SECRET',
    'SITE_URL',
  ])
    delete env[key];
  return spawnSync(process.execPath, [path.resolve('tools/put-overlay.mjs'), target, ...flags], {
    cwd,
    env,
    encoding: 'utf8',
  });
}

test('CLI: exits 2 when the template has uncommitted changes', () => {
  const root = committedSourceTree();
  writeFileSync(path.join(root, 'config/htaccess/site.htaccess'), '# edited\n', { flag: 'a' });

  const run = runCli(root, 'prod');
  assert.equal(run.status, 2, run.stderr);
  assert.match(run.stderr, /uncommitted changes/);
});

test('CLI: exits 2 when staging/<env>/.htaccess has uncommitted changes', () => {
  const root = committedSourceTree();
  writeFileSync(path.join(root, 'staging/test/.htaccess'), '# edited\n', { flag: 'a' });

  const run = runCli(root, 'test');
  assert.equal(run.status, 2, run.stderr);
  assert.match(run.stderr, /staging\/test\/\.htaccess/);
});

// The other side of the two tests above: with clean sources the guard lets the
// run through, which then stops on the missing FTP settings.
test('CLI: clean sources pass the guard', () => {
  const run = runCli(committedSourceTree(), 'test');
  assert.equal(run.status, 1, run.stderr);
  assert.match(run.stderr, /Missing FTP settings/);
});

test('backupFilePath: lands outside dist/overlay/, timestamped and filesystem-safe', () => {
  const now = new Date('2026-08-31T12:34:56.789Z');
  assert.equal(
    backupFilePath('test', false, now),
    'dist/htaccess-backups/test-2026-08-31T12-34-56-789Z.htaccess'
  );
});

test('backupFilePath: different targets never collide', () => {
  const now = new Date('2026-08-31T12:34:56.789Z');
  assert.notEqual(backupFilePath('test', false, now), backupFilePath('qa', false, now));
});

// This is the exact bug flagged against the old fixed path: a --dry-run
// backup must never be able to overwrite a real cutover's backup.
test('backupFilePath: two runs a millisecond apart never collide', () => {
  const a = backupFilePath('test', false, new Date('2026-08-31T12:00:00.000Z'));
  const b = backupFilePath('test', false, new Date('2026-08-31T12:00:00.001Z'));
  assert.notEqual(a, b);
});

test('backupFilePath: a dry-run path lands in its own dry-run/ subdirectory', () => {
  const now = new Date('2026-08-31T12:34:56.789Z');
  assert.equal(
    backupFilePath('test', true, now),
    'dist/htaccess-backups/dry-run/test-2026-08-31T12-34-56-789Z.htaccess'
  );
});

// A dry-run backup that landed in the SAME namespace as real backups would,
// after a real cutover, download the NEW .htaccess and become the newest file
// there — so a rollback picking "the most recent backup" would restore the
// very file being rolled back from. The subdirectory is what prevents that.
test('backupFilePath: a dry-run path and a real path never collide, even for the same target and instant', () => {
  const now = new Date('2026-08-31T12:34:56.789Z');
  assert.notEqual(backupFilePath('test', false, now), backupFilePath('test', true, now));
});

const HTACCESS_CONTENT = '# fixture .htaccess\n';
const HTACCESS_SIZE = Buffer.byteLength(HTACCESS_CONTENT);
const FILES = { '.htaccess': HTACCESS_CONTENT, 'robots.txt': 'User-agent: *\n' };

async function drain(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  return Buffer.concat(chunks).toString('utf8');
}

// A stub standing in for basic-ftp's Client: records every call in order,
// fails on demand. `sizes` maps a remote path to what `size()` answers; any
// other path answers the size of what was last uploaded or renamed there.
function fakeClient({ failDownload = null, failUpload = null, failRename = false, sizes = {} } = {}) {
  const calls = [];
  const remote = new Map();
  return {
    calls,
    remote,
    async downloadTo(local, from) {
      if (failDownload === 'notfound') {
        const err = new Error('550 No such file or directory.');
        err.code = 550;
        throw err;
      }
      // Same FTP reply CODE as 'notfound' (RFC 959 overloads 550 for both "no
      // such file" and "permission denied") but different reply TEXT — this is
      // exactly the case the message-pattern check exists to tell apart.
      if (failDownload === 'permission') {
        const err = new Error('550 Permission denied.');
        err.code = 550;
        throw err;
      }
      if (failDownload === 'transport') {
        throw new Error('ECONNRESET: connection reset by peer');
      }
      calls.push({ op: 'download', local, remote: from });
    },
    async uploadFrom(source, to) {
      if (failUpload && to.endsWith(failUpload)) {
        throw new Error('ECONNRESET: connection reset by peer');
      }
      calls.push({ op: 'upload', remote: to });
      remote.set(to, await drain(source));
    },
    async rename(from, to) {
      if (failRename) {
        throw new Error('553 Rename failed.');
      }
      calls.push({ op: 'rename', from, to });
      remote.set(to, remote.get(from));
      remote.delete(from);
    },
    async size(at) {
      return at in sizes ? sizes[at] : Buffer.byteLength(remote.get(at) ?? '');
    },
  };
}

const noop = () => {};
const writesTo = (client, target) =>
  client.calls.filter((c) => (c.op === 'upload' && c.remote === target) || (c.op === 'rename' && c.to === target));

test('putOverlay: backs up the live .htaccess before uploading anything, and reports both flags true', async () => {
  const client = fakeClient();
  const backupPath = 'dist/htaccess-backups/test-fixture.htaccess';
  const root = '/public_html/staging/test.lescanetons.org';
  const result = await putOverlay({ client, remoteRoot: root, files: FILES, backupPath, dryRun: false, log: noop });

  assert.deepEqual(client.calls[0], {
    op: 'download',
    local: backupPath,
    remote: `${root}/.htaccess`,
  });
  assert.deepEqual(client.calls.slice(1), [
    { op: 'upload', remote: `${root}/robots.txt` },
    { op: 'upload', remote: `${root}/.htaccess.new` },
    { op: 'rename', from: `${root}/.htaccess.new`, to: `${root}/.htaccess` },
  ]);
  assert.equal(client.remote.get(`${root}/.htaccess`), HTACCESS_CONTENT);
  assert.equal(client.remote.get(`${root}/robots.txt`), FILES['robots.txt']);
  assert.deepEqual(result, { htaccessUploaded: true, backedUp: true });
});

// #427: the live .htaccess is the one file that takes the whole site down.
// A connection dropped mid-upload must leave it as it was.
test('putOverlay: a failure mid-upload never writes to the live .htaccess', async () => {
  const client = fakeClient({ failUpload: '.htaccess.new' });
  await assert.rejects(
    putOverlay({
      client,
      remoteRoot: '/root',
      files: FILES,
      backupPath: 'dist/htaccess-backups/test-midupload.htaccess',
      dryRun: false,
      log: noop,
    }),
    (err) => {
      assert.equal(err.htaccessUploaded, false);
      assert.equal(err.backedUp, true);
      return true;
    }
  );
  assert.deepEqual(writesTo(client, '/root/.htaccess'), []);
});

// This host is known to truncate transfers (see tools/deploy/ftp.mjs's verify
// phase). A short .htaccess.new is caught before it can replace the live one.
test('putOverlay: a truncated .htaccess.new is never renamed over the live file', async () => {
  const client = fakeClient({ sizes: { '/root/.htaccess.new': HTACCESS_SIZE - 1 } });
  await assert.rejects(
    putOverlay({
      client,
      remoteRoot: '/root',
      files: FILES,
      backupPath: 'dist/htaccess-backups/test-truncated.htaccess',
      dryRun: false,
      log: noop,
    }),
    (err) => {
      assert.match(err.message, /size mismatch/);
      assert.match(err.message, /was not touched/);
      assert.equal(err.htaccessUploaded, false);
      return true;
    }
  );
  assert.deepEqual(writesTo(client, '/root/.htaccess'), []);
});

test('putOverlay: a refused rename leaves the live file alone and says so', async () => {
  const client = fakeClient({ failRename: true });
  await assert.rejects(
    putOverlay({
      client,
      remoteRoot: '/root',
      files: FILES,
      backupPath: 'dist/htaccess-backups/test-rename.htaccess',
      dryRun: false,
      log: noop,
    }),
    (err) => {
      assert.match(err.message, /refused to rename \.htaccess\.new over \.htaccess/);
      assert.match(err.message, /553 Rename failed/);
      assert.equal(err.htaccessUploaded, false);
      return true;
    }
  );
  assert.deepEqual(writesTo(client, '/root/.htaccess'), []);
});

// After the rename the live file is measured again: a server that "renamed"
// without replacing would otherwise pass unnoticed.
test('putOverlay: a live .htaccess of the wrong size after the rename names the backup', async () => {
  const client = fakeClient({ sizes: { '/root/.htaccess': 3 } });
  const backupPath = 'dist/htaccess-backups/test-after-rename.htaccess';
  await assert.rejects(
    putOverlay({ client, remoteRoot: '/root', files: FILES, backupPath, dryRun: false, log: noop }),
    (err) => {
      assert.ok(err.message.includes(backupPath));
      assert.equal(err.htaccessUploaded, true);
      return true;
    }
  );
});

// A brand-new server has no live .htaccess yet — a real, documented
// first-time-per-server operation, not an error condition. The raw server
// reply is logged too, so an operator sees exactly what the server said
// rather than trusting this tool's interpretation of it.
test('putOverlay: a missing live .htaccess (new environment) logs the raw reply and proceeds', async () => {
  const client = fakeClient({ failDownload: 'notfound' });
  const logs = [];
  const result = await putOverlay({
    client,
    remoteRoot: '/root',
    files: { '.htaccess': HTACCESS_CONTENT },
    backupPath: 'dist/htaccess-backups/new-env.htaccess',
    dryRun: false,
    log: (m) => logs.push(m),
  });
  assert.ok(logs.some((m) => /no live \.htaccess on the server/.test(m)));
  assert.ok(logs.some((m) => m.includes('550 No such file or directory.')));
  assert.equal(client.remote.get('/root/.htaccess'), HTACCESS_CONTENT);
  assert.deepEqual(result, { htaccessUploaded: true, backedUp: false });
});

// Any OTHER backup failure (auth, timeout, transport) is not the "new
// environment" case and must still refuse hard — and as a guard refusal, not
// a plain failure, it exits 2. It also carries htaccessUploaded/backedUp so
// main() can report state without parsing log prose.
test('putOverlay: a genuine backup failure (not "no such file") refuses and uploads nothing', async () => {
  const client = fakeClient({ failDownload: 'transport' });
  await assert.rejects(
    putOverlay({
      client,
      remoteRoot: '/root',
      files: FILES,
      backupPath: 'dist/htaccess-backups/test.htaccess',
      dryRun: false,
      log: noop,
    }),
    (err) => {
      assert.match(err.message, /could not back up the live \.htaccess/);
      assert.equal(err.exitCode, 2);
      assert.equal(err.htaccessUploaded, false);
      assert.equal(err.backedUp, false);
      return true;
    }
  );
  assert.deepEqual(client.calls, []);
});

// A 550 reply is ALSO used for "permission denied" (RFC 959 does not give it
// its own code). Reading only err.code would wrongly treat a server that DOES
// have a live .htaccess — just one this account cannot read — as a "new
// environment" and overwrite it with no backup. The reply TEXT is what tells
// the two apart.
test('putOverlay: a 550 that reads like permission-denied still refuses hard, not "new environment"', async () => {
  const client = fakeClient({ failDownload: 'permission' });
  await assert.rejects(
    putOverlay({
      client,
      remoteRoot: '/root',
      files: FILES,
      backupPath: 'dist/htaccess-backups/test-permission.htaccess',
      dryRun: false,
      log: noop,
    }),
    (err) => {
      assert.match(err.message, /could not back up the live \.htaccess/);
      assert.equal(err.exitCode, 2);
      assert.equal(err.htaccessUploaded, false);
      assert.equal(err.backedUp, false);
      return true;
    }
  );
  assert.deepEqual(client.calls, []);
});

test('putOverlay: dry-run backs up but uploads nothing and skips the size checks', async () => {
  // Sizes that would fail both checks if they ran.
  const client = fakeClient({ sizes: { '/root/.htaccess.new': 1, '/root/.htaccess': 1 } });
  const result = await putOverlay({
    client,
    remoteRoot: '/root',
    files: FILES,
    backupPath: 'dist/htaccess-backups/dry-run/test-fixture.htaccess',
    dryRun: true,
    log: noop,
  });
  assert.deepEqual(client.calls.map((c) => c.op), ['download']);
  assert.deepEqual(result, { htaccessUploaded: false, backedUp: true });
});

// .htaccess goes LAST: robots.txt landing first is harmless, but .htaccess is
// what flips the routing.
test('putOverlay: a failed robots.txt upload rejects before .htaccess is ever attempted', async () => {
  const client = fakeClient({ failUpload: 'robots.txt' });
  await assert.rejects(
    putOverlay({
      client,
      remoteRoot: '/root',
      files: FILES,
      backupPath: 'dist/htaccess-backups/test-fail-robots.htaccess',
      dryRun: false,
      log: noop,
    }),
    (err) => {
      // The routing has NOT flipped — the operator-facing banner must say
      // "UNCHANGED", not "the site IS on the new routing".
      assert.equal(err.htaccessUploaded, false);
      assert.equal(err.backedUp, true);
      return true;
    }
  );
  assert.equal(client.calls.some((c) => c.op !== 'download'), false);
});

test('CLI: the maintenance variant exits 2 without MAINTENANCE_SECRET and SITE_URL', () => {
  // Stops before any FTP setting is read for the upload: a maintenance
  // overlay nobody can get past must never reach a server.
  const root = committedSourceTree();
  const env = { ...process.env, FTP_HOST: 'h', FTP_USER: 'u', FTP_PASS: 'p', FTP_DIR: '/x/prod' };
  for (const key of ['MAINTENANCE_SECRET', 'SITE_URL']) delete env[key];
  const run = spawnSync(process.execPath, [path.resolve('tools/put-overlay.mjs'), 'prod', '--maintenance'], {
    cwd: root,
    env,
    encoding: 'utf8',
  });
  assert.equal(run.status, 2, run.stderr);
  assert.match(run.stderr, /Refusing the maintenance overlay/);
});
