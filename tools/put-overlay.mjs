// tools/put-overlay.mjs
// Uploads the SERVER-OWNED overlay files that a deploy deliberately never
// touches: the environment's .htaccess, plus robots.txt on test and qa.
//
//   npm run put-overlay:test|qa|prod   [-- --dry-run]
//   npm run maintenance:test|qa|prod   [-- --dry-run] [--until=22:00]
//
// `maintenance:<env>` (--maintenance) uploads the maintenance variant for a
// cutover (#515): the same .htaccess with config/htaccess/maintenance.htaccess
// inserted, plus maintenance.html, a protected path of the deploy. It needs
// MAINTENANCE_SECRET and SITE_URL in .env.<env>; --until=22:00 makes the page
// say when the site is back. Maintenance goes off with a
// plain `put-overlay:<env>`. maintenance.html stays on the server, harmless:
// the normal rules answer it with the SPA like any unknown path.
//
// The files are generated at run time from the checked-out
// config/htaccess/site.htaccess and staging/<env>/, through the same
// generateOverlay() that `npm run build:overlay` uses. Nothing is read from
// dist/overlay/: that directory is git-ignored and can hold a branch's
// template long after the branch is gone (#427).
// The tool refuses while any of those sources has uncommitted changes, and
// prints the commit it generated from.
//
// Why this is not part of tools/deploy/cli.mjs: there, the root .htaccess is an
// exact PROTECTED_PATHS entry, and that protection is load-bearing — it is what
// stops a --relist run deleting server files the tool never placed. (Exact
// paths, not basenames at any depth: the nested _api/.htaccess and
// _api/public/.htaccess are unprotected on purpose, so they deploy.)
//
// This tool uploads a few named files and deletes nothing, which is what
// makes it safe to run in the seconds after a deploy, when the site is
// mid-cutover.
//
// It does NOT upload .htpasswd, even when one exists locally: that is
// credentials, and re-uploading it during a cutover window is a way to lock
// yourself out for no gain. It stays hand-placed, once per server — see
// staging/README.md.
//
// Exit codes: 0 ok, 1 failure, 2 refused by a guard.
import ftp from 'basic-ftp';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { Readable } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { generateOverlay, maintenanceProblem, overlaySources } from './build-overlays.mjs';
import { loadDotEnv } from './dotenv.mjs';
import { TARGETS, checkTargetDir, isNotFound } from './deploy/preflight.mjs';

// A refusal is a deliberate guard stop (exit 2), distinct from a genuine
// transport/auth/timeout failure (exit 1) — mirrors tools/deploy/cli.mjs's
// Refusal class.
class Refusal extends Error {
  constructor(message) {
    super(message);
    this.exitCode = 2;
  }
}

export function parseArgs(argv) {
  const flags = { dryRun: false, maintenance: false };
  let target = null;
  for (const a of argv) {
    if (a === '--dry-run') {
      flags.dryRun = true;
    } else if (a === '--maintenance') {
      flags.maintenance = true;
    } else if (a.startsWith('--until=')) {
      flags.until = a.slice('--until='.length);
    } else if (a.startsWith('--')) {
      return { error: `Unknown flag: ${a}` };
    } else if (target) {
      return { error: `Unexpected argument: ${a}` };
    } else {
      target = a;
    }
  }
  if (!target || !TARGETS.includes(target)) {
    return {
      error:
        `Usage: npm run put-overlay:<${TARGETS.join('|')}> [-- --dry-run]\n` +
        `       npm run maintenance:<${TARGETS.join('|')}> [-- --dry-run] [--until=22:00]`,
    };
  }
  if (flags.until !== undefined && !flags.maintenance) {
    return { error: '--until belongs to the maintenance overlay: npm run maintenance:<env> -- --until=22:00' };
  }
  return { target, ...flags };
}

/**
 * The maintenance variant's `{ secret, host, until }`, from MAINTENANCE_SECRET
 * and SITE_URL in `env` and the optional `--until`, or `{ error }` saying what
 * to fix.
 */
export function maintenanceSettings(target, env = process.env, until = undefined) {
  let host;
  try {
    host = new URL(env.SITE_URL).hostname;
  } catch {
    host = undefined;
  }
  const settings = { secret: env.MAINTENANCE_SECRET, host, ...(until === undefined ? {} : { until }) };
  const problem = maintenanceProblem(settings);
  if (!problem) return settings;
  return { error: problem.startsWith('--until') ? problem : `${problem} Set it in .env.${target}.` };
}

/**
 * True when the overlay's AuthUserFile still holds the build-time token, which
 * would 500 the whole environment.
 *
 * Matches the QUOTED DIRECTIVE form specifically. generateOverlay()
 * substitutes only `"__HTPASSWD_PATH__"` and deliberately leaves the bare token
 * in its explanatory NOTE comment, so matching the bare token would refuse
 * every correctly built test/qa overlay.
 */
export function hasUnsubstitutedAuthPath(text) {
  return /^\s*AuthUserFile\s+"__HTPASSWD_PATH__"/m.test(text);
}

/**
 * True only when the overlay carries BOTH halves of the cutover: the API
 * dispatch into Laravel and the SPA fallback. The overlay is generated from
 * whatever is checked out, so a checkout of a pre-cutover commit would route
 * every /api/* request at the deleted front controller, which is exactly the
 * outage this tool exists to prevent. Checking for either rule alone is not
 * enough: a pre-cutover template can still contain "index.php" (the legacy
 * redirect target), so the fallback's presence is what actually distinguishes
 * "post-cutover" from "old front controller".
 */
export function hasPostCutoverRules(text) {
  return text.includes('_api/public/index.php') && text.includes('index.html');
}

const REQUIRED = '.htaccess';
// The live .htaccess is never written to directly. The new one lands here
// first, is checked, and is then renamed over the live name, so a dropped
// connection leaves the live file as it was.
const STAGED = '.htaccess.new';

/**
 * The files to upload for `target`, generated from the sources under `root`.
 * .htpasswd is dropped even when one exists locally: see the header.
 */
export function overlayToUpload(target, { root = '.', htpasswdPath, maintenance } = {}) {
  const { files, warnings } = generateOverlay(target, { root, htpasswdPath, maintenance });
  delete files['.htpasswd'];
  return { files, warnings };
}

/**
 * The overlay sources for `target` that differ from HEAD, as `git status
 * --porcelain` lines; an empty list means the upload matches a commit.
 * Untracked counts too: a source git does not know is not in any commit.
 */
export function uncommittedSources(target, { cwd = '.', maintenance = false } = {}) {
  const out = execFileSync(
    'git',
    ['status', '--porcelain', '--untracked-files=all', '--', ...overlaySources(target, { maintenance })],
    { cwd, encoding: 'utf8' }
  );
  return out.split('\n').filter((line) => line.trim() !== '');
}

/**
 * Where to save a backup of the live .htaccess before overwriting it.
 *
 * Deliberately OUTSIDE dist/overlay/<env>/: build-overlays.mjs does
 * `rmSync(outDir, { recursive: true, force: true })` at the top of every
 * `npm run build:overlay` run, which would silently destroy the only copy of
 * the live .htaccess the next time someone rebuilds the overlay — and the
 * whole rollback story depends on that file existing. dist/htaccess-backups/
 * is never touched by build-overlays.mjs or by Vite.
 *
 * A dry-run backup gets its own dist/htaccess-backups/dry-run/ subdirectory,
 * not just a distinct filename in the same directory: after a real cutover, a
 * later --dry-run would otherwise download the NEW .htaccess into the same
 * namespace and become the newest file there, so a human restoring "the most
 * recent backup" would restore the very file being rolled back from.
 *
 * Each call also gets its own timestamped file (colons and dots stripped so
 * the name is filesystem-safe on Windows too), so two real runs can never
 * collide either. `dryRun` and `now` are both parameters rather than read from
 * ambient state, so this stays pure and testable without depending on the
 * real clock or a hidden mode flag.
 */
export function backupFilePath(target, dryRun = false, now = new Date()) {
  const timestamp = now.toISOString().replace(/[:.]/g, '-');
  const dir = dryRun ? 'dist/htaccess-backups/dry-run' : 'dist/htaccess-backups';
  return `${dir}/${target}-${timestamp}.htaccess`;
}

// isNotFound() tells a 550 "no such file" from a 550 "permission denied". Only
// the former means "nothing to back up". The latter is a real problem on a
// server that DOES have a live .htaccess, and treating it as "new environment"
// would overwrite that file with no backup, defeating the one guarantee this
// function exists to give.

/** A byte stream of `content`, which basic-ftp's uploadFrom() accepts. */
const streamOf = (content) => Readable.from([Buffer.from(content, 'utf8')], { objectMode: false });

/**
 * Back up the live .htaccess, then upload the overlay `files` (name → content).
 *
 * Returns `{ htaccessUploaded, backedUp }`, and attaches the same two fields
 * to any error it throws. This is deliberately NOT inferred by the caller
 * from the prose passed to `log` — a human-readable log line is not a machine
 * contract, and matching one is exactly the pattern
 * tools/build-overlays.test.mjs's "check directive LINES, not prose" comment
 * warns against. `main()` reads these fields to report, on failure, the one
 * thing an operator needs immediately in this window: did the routing already
 * flip?
 *
 * .htaccess goes LAST, robots.txt first, since .htaccess is the file that
 * flips routing. It is uploaded to .htaccess.new, its remote size compared
 * with the local one (this host is known to truncate transfers, see
 * tools/deploy/ftp.mjs's verify phase), and only then renamed over .htaccess.
 * A failed or short upload therefore leaves the live file untouched. That is
 * NOT the same as the site being fine: during a cutover, "untouched" usually
 * means "still broken", because a deploy has already deleted the old app.
 *
 * If the server refuses to rename over an existing file, the live .htaccess
 * is unchanged and .htaccess.new is left on the server.
 *
 * The backup is mandatory whenever there is something to back up. A rollback
 * needs both the old code artifact and the old server-owned .htaccess;
 * without this copy, redeploying an old tag leaves the site in exactly the
 * broken state this tool exists to resolve. A brand-new server has no live
 * .htaccess yet, though — a real, documented first-time-per-server operation —
 * so an FTP 550 whose reply text actually says "not found" is treated as
 * "nothing to back up" and this proceeds; any other backup failure (auth,
 * timeout, transport, or a 550 that means permission-denied) still refuses
 * hard, because then we genuinely cannot tell whether there was a file to
 * protect.
 */
export async function putOverlay({ client, remoteRoot, files, backupPath, dryRun, log }) {
  let backedUp = false;
  let htaccessUploaded = false;

  try {
    await client.downloadTo(backupPath, `${remoteRoot}/${REQUIRED}`);
    backedUp = true;
    log(`backed up the live .htaccess -> ${backupPath}`);
  } catch (err) {
    if (isNotFound(err)) {
      log(`no live .htaccess on the server — nothing to back up (new environment). Server said: ${err.message}`);
    } else {
      throw Object.assign(
        new Refusal(
          `could not back up the live .htaccess (${err.message}). ` +
            `Refusing to overwrite it without a copy to roll back to.`
        ),
        { htaccessUploaded, backedUp }
      );
    }
  }

  try {
    const names = Object.keys(files);
    const ordered = [...names.filter((f) => f !== REQUIRED), REQUIRED];
    for (const name of ordered) {
      if (dryRun) {
        log(`(dry-run) would upload ${name}${name === REQUIRED ? ` as ${STAGED}, then rename it` : ''}`);
        continue;
      }
      if (name !== REQUIRED) {
        await client.uploadFrom(streamOf(files[name]), `${remoteRoot}/${name}`);
        log(`uploaded ${name}`);
        continue;
      }

      const localSize = Buffer.byteLength(files[REQUIRED], 'utf8');
      await client.uploadFrom(streamOf(files[REQUIRED]), `${remoteRoot}/${STAGED}`);
      const stagedSize = await client.size(`${remoteRoot}/${STAGED}`);
      if (stagedSize !== localSize) {
        throw new Error(
          `uploaded ${STAGED} size mismatch (local ${localSize} bytes, remote ${stagedSize} bytes) — ` +
            `this host is known to truncate transfers. The live ${REQUIRED} was not touched.`
        );
      }
      log(`uploaded ${STAGED}: ${localSize} bytes match on the server`);

      try {
        await client.rename(`${remoteRoot}/${STAGED}`, `${remoteRoot}/${REQUIRED}`);
      } catch (err) {
        throw new Error(
          `the server refused to rename ${STAGED} over ${REQUIRED} (${err.message}). ` +
            `The live ${REQUIRED} was not touched; ${STAGED} is left on the server.`
        );
      }
      htaccessUploaded = true;

      const liveSize = await client.size(`${remoteRoot}/${REQUIRED}`);
      if (liveSize !== localSize) {
        throw new Error(
          `${REQUIRED} after the rename is ${liveSize} bytes, expected ${localSize}. ` +
            `The site may now be on the wrong ${REQUIRED}. Restore ${backupPath} immediately.`
        );
      }
      log(`renamed ${STAGED} over ${REQUIRED}, ${localSize} bytes`);
    }
  } catch (err) {
    throw Object.assign(err, { htaccessUploaded, backedUp });
  }

  return { htaccessUploaded, backedUp };
}

async function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.error) {
    console.error(parsed.error);
    process.exit(1);
  }
  const { target, dryRun } = parsed;
  const label = target.toUpperCase();

  // What gets uploaded must be what a commit generates, or nobody can tell
  // later which rules a server is running.
  const dirty = uncommittedSources(target, { maintenance: parsed.maintenance });
  if (dirty.length) {
    console.error(
      `The ${target} overlay's sources have uncommitted changes. Commit or revert them first:\n` +
        dirty.map((line) => `  ${line}`).join('\n')
    );
    process.exit(2);
  }
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();

  // Env-specific first, shared rest from .env — loadDotEnv never overwrites an
  // already-set var, so .env.<target> wins. Same order as the deploy CLI.
  loadDotEnv(`.env.${target}`);
  loadDotEnv('.env');
  const missing = ['FTP_HOST', 'FTP_USER', 'FTP_PASS', 'FTP_DIR'].filter((k) => !process.env[k]);
  if (missing.length) {
    console.error(
      `Missing FTP settings: ${missing.join(', ')} — set them in .env.${target}.`
    );
    process.exit(1);
  }
  const remoteRoot = process.env.FTP_DIR;

  // The one FTP account reaches every environment; refuse unless the target
  // path clearly names the intended env.
  const guard = checkTargetDir(target, remoteRoot);
  if (!guard.ok) {
    console.error(guard.message);
    process.exit(2);
  }

  // The maintenance variant (#515) needs the operator's secret and the host the
  // cookie is set for. Without them it would upload placeholders, or a rule
  // nobody can get past.
  let maintenance;
  if (parsed.maintenance) {
    maintenance = maintenanceSettings(target, process.env, parsed.until);
    if (maintenance.error) {
      console.error(`Refusing the maintenance overlay: ${maintenance.error}`);
      process.exit(2);
    }
  }

  const { files } = overlayToUpload(target, {
    htpasswdPath: process.env.HTPASSWD_PATH,
    maintenance,
  });
  const htaccess = files[REQUIRED];
  if (hasUnsubstitutedAuthPath(htaccess)) {
    console.error(
      `The ${target} .htaccess still has AuthUserFile "__HTPASSWD_PATH__". Uploading it would ` +
        `500 the whole ${label} site. Set HTPASSWD_PATH in .env.${target} and re-run.`
    );
    process.exit(2);
  }

  if (!hasPostCutoverRules(htaccess)) {
    console.error(
      `The ${target} .htaccess generated at ${commit} does not look like a post-cutover overlay ` +
        `(missing the API dispatch to _api/public/index.php and/or the SPA fallback to index.html). ` +
        `Check out a commit with the current template.`
    );
    process.exit(2);
  }

  const backupPath = backupFilePath(target, dryRun);
  mkdirSync(dirname(backupPath), { recursive: true });
  console.log(
    `PUT-OVERLAY ${target} → ${process.env.FTP_HOST} ${remoteRoot}${dryRun ? '  (dry-run)' : ''}`
  );
  console.log(`  generated from ${commit}: ${Object.keys(files).join(', ')}`);

  const client = new ftp.Client();
  let result;
  try {
    await client.access({
      host: process.env.FTP_HOST,
      user: process.env.FTP_USER,
      password: process.env.FTP_PASS,
      secure: false,
    });
    result = await putOverlay({
      client,
      remoteRoot,
      files,
      backupPath,
      dryRun,
      log: (m) => console.log(`  ${m}`),
    });
  } catch (err) {
    // Read structured state off the error rather than inferring it from log
    // prose — see putOverlay's docstring for why that distinction matters.
    const htaccessUploaded = err.htaccessUploaded ?? false;
    console.error(
      htaccessUploaded
        ? `\n${label}: FAILED after .htaccess was already replaced — the site IS on the new ` +
            `routing. Previous .htaccess is backed up at ${backupPath}.`
        : `\n${label}: FAILED before .htaccess was replaced — the site is UNCHANGED (still on its ` +
            `previous routing, which may itself be mid-cutover and broken). Backup of the previous ` +
            `.htaccess, if one existed, is at ${backupPath}.`
    );
    console.error(`\nput-overlay FAILED: ${err.message}`);
    process.exitCode = err.exitCode ?? 1;
    return;
  } finally {
    client.close();
  }

  // "Backed up" is only true when the server actually had a live .htaccess to
  // copy — a first-time-per-server upload legitimately takes none, and
  // naming a backupPath that was never written would send a rollback looking
  // for a file that does not exist.
  console.log(
    dryRun
      ? `\n(dry-run) ${label}: nothing uploaded.` +
          (result.backedUp
            ? ` Backup of the live .htaccess is at ${backupPath}.`
            : ' No live .htaccess existed to back up.')
      : result.backedUp
        ? `\n${label}: overlay in place. Previous .htaccess saved at ${backupPath} — keep it for rollback.`
        : `\n${label}: overlay in place. No live .htaccess existed to back up (new environment) — nothing to roll back to.`
  );
  if (maintenance && !dryRun) {
    // The secret stays out of the output: this may be a shared terminal or a log.
    console.log(
      `\nMaintenance is ON: every visitor gets the 503 page. To get through, open\n` +
        `  ${process.env.SITE_URL.replace(/\/$/, '')}/?maintenance=<MAINTENANCE_SECRET from .env.${target}>\n` +
        `once in each browser. npm run dbmigrate:${target} sends the cookie itself.\n` +
        `Maintenance off: npm run put-overlay:${target}`
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`\nput-overlay FAILED: ${err.message}`);
    process.exit(err.exitCode ?? 1);
  });
}
