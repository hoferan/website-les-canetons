// Generates the overlay files that sit on top of the shared code artifact —
// mostly the per-environment server files (test / qa / prod) that differ per
// server and therefore must NOT travel with the promoted code artifact
// (public/), plus one local-only target (docker). Output goes to
// dist/overlay/<env>/, or to the directory given with --out-dir=<dir>.
//
//   test / qa : .htaccess = staging auth block + the current site.htaccess
//               front controller (auto-merged), staging robots.txt (noindex),
//               and .htpasswd if one exists locally.
//   prod      : plain site.htaccess, no auth and no robots.txt.
//   docker    : .htaccess = plain site.htaccess, same as prod; a local build
//               artifact (feeds the local Docker document root), not a server
//               overlay — never uploaded anywhere.
//
// tools/put-overlay.mjs does not read this tool's output. It calls
// generateOverlay() itself at upload time, so a server always gets what the
// checked-out template generates (#427).
//
// config.php is deliberately NOT emitted — it is server-owned and set by hand.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

import { loadDotEnv } from './dotenv.mjs';

export const ENVS = ['test', 'qa', 'prod'];
// `docker` is not a server. It generates the local Docker document root's
// .htaccess into dist/overlay/docker/, which docker-compose.yml bind-mounts.
// It used to merge a Laravel API dispatch block onto the template; that block
// now lives in the template itself, so this target emits the plain front
// controller — exactly what prod gets. It stays because docker-compose.yml
// mounts that path, and because generating it keeps the local document root a
// faithful stand-in for a deployed one.
//
// It is never part of a default or `all` run: those emit server overlays you
// upload, and this one is a local build artifact. Ask for it by name.
const LOCAL = ['docker'];
const ALL = [...ENVS, ...LOCAL];

const TEMPLATE = 'config/htaccess/site.htaccess';
const MAINTENANCE_BLOCK = 'config/htaccess/maintenance.htaccess';
const MAINTENANCE_PAGE = 'config/htaccess/maintenance.html';
// Inlined into the page as data: URLs, because during a cutover the server
// holds no other file. The logo is the site's own; the font is the display
// face the site uses, from the locked @fontsource/bungee.
const MAINTENANCE_LOGO = 'web/public/assets/img/Les_Canetons_Fribourg_logo_2.jpg';
const MAINTENANCE_FONT = createRequire(import.meta.url).resolve(
  '@fontsource/bungee/files/bungee-latin-400-normal.woff2'
);

// The www. redirect's rule line. The maintenance block goes right after it, so
// the canonical-host redirect stays first and the block precedes the dispatch.
const WWW_REDIRECT_RULE = 'RewriteRule ^(.*)$ https://%1/$1 [R=301,L]';

/** Environments whose overlay carries a staging auth block and robots.txt. */
const isStaging = (env) => env === 'test' || env === 'qa';

/**
 * The tracked files an environment's overlay is generated from, relative to
 * the repository root. put-overlay refuses to upload while any of them has
 * uncommitted changes. .htpasswd and the .env files are left out: they are
 * git-ignored by design.
 */
export function overlaySources(env, { maintenance = false } = {}) {
  const sources = isStaging(env)
    ? [TEMPLATE, `staging/${env}/.htaccess`, `staging/${env}/robots.txt`]
    : [TEMPLATE];
  return maintenance ? [...sources, MAINTENANCE_BLOCK, MAINTENANCE_PAGE, MAINTENANCE_LOGO] : sources;
}

/**
 * Why `secret` and `host` cannot go into the maintenance block, or null when
 * they can. The secret is written into regular expressions and a cookie, so
 * it is letters and digits only; the host becomes the cookie's domain.
 */
export function maintenanceProblem({ secret, host, until } = {}) {
  if (until !== undefined && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(until)) {
    return '--until takes a time of day such as 22:00 or 9:30.';
  }
  if (!secret || !/^[A-Za-z0-9]{24,}$/.test(secret)) {
    return 'MAINTENANCE_SECRET must be at least 24 letters and digits, nothing else.';
  }
  if (!host || !/^[a-z0-9.-]+$/i.test(host)) {
    return 'the maintenance cookie needs the site host, read from SITE_URL.';
  }
  return null;
}

/**
 * The maintenance page with its tokens filled: the logo and the font as data:
 * URLs, and the "back around" line in both languages, or no such line when
 * `until` is not given.
 */
function maintenancePage(page, logo, font, until) {
  let filled = page
    .split('__LOGO_JPG__')
    .join(`data:image/jpeg;base64,${logo.toString('base64')}`)
    .split('__BUNGEE_WOFF2__')
    .join(`data:font/woff2;base64,${font.toString('base64')}`);
  if (!until) {
    return filled.replace(/<!--until-->[\s\S]*?<!--\/until-->\s*/g, '');
  }
  const [hour, minute] = until.split(':').map(Number);
  const mm = String(minute).padStart(2, '0');
  const fr = minute ? `${hour} h ${mm}` : `${hour} h`;
  const de = minute ? `${hour}.${mm} Uhr` : `${hour} Uhr`;
  filled = filled.split('__UNTIL_FR__').join(fr).split('__UNTIL_DE__').join(de);
  return filled.replace(/<!--\/?until-->/g, '');
}

/** `frontController` with the maintenance block inserted after the www. redirect. */
function withMaintenance(frontController, block, { secret, host }) {
  const parts = frontController.split(WWW_REDIRECT_RULE);
  if (parts.length !== 2) {
    throw new Error(
      `${TEMPLATE} must hold the www. redirect rule exactly once; the maintenance block goes after it.`
    );
  }
  const filled = block
    .trimEnd()
    .split('__MAINTENANCE_SECRET__')
    .join(secret)
    .split('__MAINTENANCE_HOST__')
    .join(host);
  return `${parts[0]}${WWW_REDIRECT_RULE}\n\n${filled}\n${parts[1]}`;
}

/** Appends the built front controller, with its generated-from banner, after `block`. */
function withFrontController(block, frontController) {
  return (
    `${block.trimEnd()}\n\n` +
    '# ---------------------------------------------------------------------------\n' +
    '# Front controller + cache policy (generated from config/htaccess/site.htaccess\n' +
    '# by tools/build-overlays.mjs — do not edit here; edit the template)\n' +
    '# ---------------------------------------------------------------------------\n' +
    `${frontController}\n`
  );
}

/**
 * The overlay for one environment, in memory: `files` maps each file name to
 * its content. `htpasswdPath` fills the AuthUserFile placeholder of the
 * test/qa auth block; without it the placeholder stays and `warnings` says so.
 * `root` is the repository root the sources are read from.
 *
 * `maintenance`, as `{ secret, host, until? }`, generates the maintenance variant
 * (#515): the same overlay with config/htaccess/maintenance.htaccess inserted
 * after the www. redirect, plus maintenance.html, which says the site is back
 * around `until` ("22:30") when that is given. Throws when
 * maintenanceProblem() refuses the values.
 */
export function generateOverlay(env, { root = '.', htpasswdPath, maintenance } = {}) {
  const read = (file) => readFileSync(path.join(root, file), 'utf8');
  let frontController = read(TEMPLATE).trimEnd();
  const warnings = [];
  const extra = {};

  if (maintenance) {
    const problem = maintenanceProblem(maintenance);
    if (problem) {
      throw new Error(problem);
    }
    frontController = withMaintenance(frontController, read(MAINTENANCE_BLOCK), maintenance);
    extra['maintenance.html'] = maintenancePage(
      read(MAINTENANCE_PAGE),
      readFileSync(path.join(root, MAINTENANCE_LOGO)),
      readFileSync(MAINTENANCE_FONT),
      maintenance.until
    );
  }

  if (!isStaging(env)) {
    // prod and docker: no robots.txt. prod is meant to be crawled, and with
    // none on disk the SPA fallback lets /robots.txt answer a real 404, which a
    // crawler reads as "nothing disallowed". The local stack is not crawled.
    return { files: { '.htaccess': `${frontController}\n`, ...extra }, warnings };
  }

  let auth = read(`staging/${env}/.htaccess`).trimEnd();
  if (auth.includes('__HTPASSWD_PATH__')) {
    if (htpasswdPath) {
      // Replace only the quoted directive value (AuthUserFile "__HTPASSWD_PATH__"),
      // leaving the bare token in the explanatory NOTE comment intact.
      auth = auth.split('"__HTPASSWD_PATH__"').join(`"${htpasswdPath}"`);
    } else {
      warnings.push(
        `HTPASSWD_PATH not set in .env.${env} — leaving __HTPASSWD_PATH__ ` +
          `placeholder in ${env}/.htaccess (set it there, or fill the path on the server).`
      );
    }
  }

  const files = {
    '.htaccess': withFrontController(auth, frontController),
    'robots.txt': read(`staging/${env}/robots.txt`),
    ...extra,
  };
  const htpasswd = `staging/${env}/.htpasswd`;
  if (existsSync(path.join(root, htpasswd))) {
    files['.htpasswd'] = read(htpasswd);
  }
  return { files, warnings };
}

/**
 * HTPASSWD_PATH as `.env.<env>` (then `.env`) sets it. Deletes first: this tool
 * processes several envs in one run and loadDotEnv is first-wins, so a value
 * loaded for a previous env in the loop would otherwise stick.
 */
function htpasswdPathFor(env) {
  delete process.env.HTPASSWD_PATH;
  loadDotEnv(`.env.${env}`);
  loadDotEnv('.env');
  return process.env.HTPASSWD_PATH;
}

function main(argv) {
  let outRoot = 'dist/overlay';
  const requested = [];
  for (const arg of argv) {
    if (arg.startsWith('--out-dir=')) {
      outRoot = arg.slice('--out-dir='.length);
    } else if (arg !== 'all') {
      requested.push(arg);
    }
  }
  const targets = requested.length ? requested : ENVS;

  const unknown = targets.filter((e) => !ALL.includes(e));
  if (unknown.length) {
    console.error(
      `Unknown environment(s): ${unknown.join(', ')}. ` +
        `Use: ${ENVS.join(' | ')} | all (servers), or ${LOCAL.join(' | ')} (local Docker document root)`
    );
    process.exit(1);
  }

  for (const env of targets) {
    const outDir = `${outRoot}/${env}`;
    rmSync(outDir, { recursive: true, force: true });
    mkdirSync(outDir, { recursive: true });

    const { files, warnings } = generateOverlay(env, {
      htpasswdPath: isStaging(env) ? htpasswdPathFor(env) : undefined,
    });
    for (const warning of warnings) {
      console.warn(`  ! ${warning}`);
    }
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(`${outDir}/${name}`, content);
    }

    console.log(`Built ${outDir}/ (${readdirSync(outDir).sort().join(', ')})`);
  }

  if (targets.some((env) => ENVS.includes(env))) {
    console.log(
      '\nThese are for reading. `npm run put-overlay:<env>` generates its own copy and ignores them.'
    );
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2));
}
