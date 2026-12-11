# Servers: layout, deployment and recovery

The runbook for the three servers on `easy-hebergement.net`. The folders here
hold the hand-managed access-control layer that sits in front of TEST and QA.
They are not part of the `npm run build` payload. PROD has no folder: it gets
the plain site template, with no auth block and no `robots.txt`.

| Server | Local folder    | Server folder (`public_html/staging/…`) | URL                 | Deployed                          |
| ------ | --------------- | --------------------------------------- | ------------------- | --------------------------------- |
| TEST   | `staging/test/` | `<test-host>/`                          | https://<test-host> | automatically, on merge to `main` |
| QA     | `staging/qa/`   | `<qa-host>/`                            | https://<qa-host>   | by dispatching `Deploy QA`        |
| PROD   | none            | `<prod-host>/`                          | https://<prod-host> | by dispatching `Deploy PROD`      |

On the server the directories are named after the hostname, which is what the
absolute `AuthUserFile` path in each `.htaccess` points at. Keep that path in
step with the real server folder, not the local name.

## What lives on a server

A server folder holds two layers in the same directory.

1. **The application payload**, the output of `npm run build`: the SPA shell at
   the root (`index.html`, `assets/`) and the Laravel project at `_api/`. The
   same bytes go to every environment, and `_api/.env` is never among them.
2. **The server-owned files**, different on every server, set once and never
   uploaded by a deploy:
   - `.htaccess`: the site rules, plus HTTP Basic Auth and `noindex` on TEST
     and QA.
   - `robots.txt`: `Disallow: /` on TEST and QA.
   - `.htpasswd`: the Basic Auth credentials on TEST and QA.
   - `_api/.env`: the API's whole configuration (see
     [Laravel's server-side `.env`](#laravels-server-side-env)).
   - `config.php`: dead. It configured the old front end and still holds live
     database credentials. Delete it by hand, once per server. HTTP cannot tell
     you whether it is there, because the catch-all answers every path with the
     SPA shell, so check with an FTP listing.
   - `maintenance.html`: the page visitors get during a cutover, placed by
     `npm run maintenance:<env>` (see [Cutting a server over](#cutting-a-server-over)).
     It stays afterwards and does no harm: with maintenance off, its URL gets
     the SPA like any other.

`PROTECTED_PATHS` in `tools/deploy/preflight.mjs` names seven exact paths,
relative to the deploy root: these six and `.sync-state.json`, the deploy's
own record of what it put there. The mirror never uploads or deletes any of
them.

### The authorization boundary around `_api/`

The FTP account is chrooted to the web root, so the Laravel project sits inside
the document root rather than beside it. Two `.htaccess` files travel with the
code to keep it unreachable:

- `api/.htaccess` (ships as `_api/.htaccess`): `Require all denied` over the
  whole Laravel tree, so `.env`, `vendor/` and `app/` cannot be fetched.
- `api/public/.htaccess` (ships as `_api/public/.htaccess`): `Require all
  granted`, re-granting the one directory meant to be reachable. With
  `AuthMerging` at its default of `Off`, the innermost `Require` replaces the
  inherited one.

Each is written twice, for Apache 2.4's `Require` and for 2.2's `Order`/`Deny`,
selected by `<IfModule mod_authz_core.c>`. This host's Apache version is
unresolved (it 500s on `<RequireAny>`, which leans 2.2), and a directive it does
not understand 500s every request in that directory. Do not collapse either file
to one block.

Authorization runs during Apache's directory walk, before mod_rewrite's
per-directory rules, so `/_api/.env` gets a real **403** and the SPA fallback
never sees the request. `npm run smoke` asserts exactly 403 on `/_api/.env` and
`/_api/vendor/autoload.php` locally.

**Assume the boundary is absent on a server until `/_api/.env` there answers
403.** A server gets the two files on its first deploy of the current code, and
nothing back-fills a server that has not been deployed to. A 500 there means
Apache rejected a directive; the SPA shell means the files are not there or not
being read.

If this host ever 500s on them, FTP-deleting both files brings the API back in
the moment, but a `--relist`, `--force` or bootstrap deploy uploads them again.
The durable rollback is to delete them from `api/` in the repository and
redeploy.

The SPA fallback's catch-all in `config/htaccess/site.htaccess` is a security
control in its own right. The deny-all covers only `_api/`; the catch-all is
what keeps everything outside it, `config.php` included, from being served as
itself. Adding an `!-f`/`!-d` guard or narrowing its pattern would expose those
files.

## Deploying

```bash
npm run build           # dist/build/: index.html, assets/, _api/ (no .env)
npm run build:overlay   # dist/overlay/{test,qa,prod}/: the server-owned files, to read
```

`npm run put-overlay:<env>` places that environment's `.htaccess` and, on TEST
and QA, its `robots.txt`. Run it again when `config/htaccess/site.htaccess` or
the auth block changes. The `/api/*` dispatch lives in that template, so a
server with an older overlay answers every `/api/*` call from the SPA fallback
instead. `npm run maintenance:<env>` places the maintenance variant for a
cutover, with `maintenance.html`; `put-overlay:<env>` ends it.

`put-overlay` generates the files itself from the checked-out commit, prints
that commit, and refuses (exit 2) while the template or `staging/<env>/` has
uncommitted changes. It does not read `dist/overlay/`, which may hold another
branch's template. It saves the live `.htaccess` to
`dist/htaccess-backups/<env>-<time>.htaccess` first. The new `.htaccess` goes
up as `.htaccess.new`, its size is checked, and only then is it renamed over
the live file, so a dropped connection leaves the live one as it was.

**Do not place the current overlay on a server that still runs the old
server-rendered site**, except as steps 2 and 7 of
[Cutting a server over](#cutting-a-server-over). The template falls back to
`index.html`, which such a server does not have. A server whose
`GET /api/v1/config` answers HTML has not been cut over.

### Through CI (the normal path)

A merge to `main` deploys to TEST once every check passes. QA and PROD are
promoted by hand:

```
… checks … ─→ deploy-test        Tag Release ──┬─→ Deploy TEST (manual)
              (auto on main)                    ├─→ Deploy QA (manual)
                                                 └─→ Deploy PROD (manual, checks QA)
```

- **Tag Release** (`tag-release.yml`): dispatch it on the commit you verified on
  TEST. With no input it creates `YYYY-MM-DD-<short-sha>`, or does nothing if
  that commit is already tagged; a custom `tag_name` refuses rather than moving
  an existing tag.
- **Deploy TEST / QA / PROD** (`deploy-test.yml`, `deploy-qa.yml`,
  `deploy-prod.yml`): dispatch with a tag picked from GitHub's ref selector,
  never a typed ref. All three call `_deploy.yml`. Each has `dry_run` and
  `force` inputs, and there is no reviewer gate: dispatching is the decision.
- **Deploy PROD** first checks, through the GitHub Deployments API, that the
  newest deployment to `qa` succeeded with the same commit, and refuses
  otherwise, even with `dry_run` (`tools/deploy/qa-gate.mjs`). A dry run
  records no deployment, so a QA dry run can neither pass this check nor
  block it.
- **Rollback** is redeploying an older tag. Rolling PROD back means
  redeploying that tag to QA first.
- Each environment needs the secrets `FTP_HOST`, `FTP_USER`, `FTP_PASS` and its
  own `FTP_DIR`.

### By hand

```bash
npm run status:<env>               # what is deployed there, no build
npm run deploy:<env> -- --dry-run  # the full plan, nothing changed
npm run deploy:<env>
```

`<env>` is `test`, `qa` or `prod`. Credentials come from a git-ignored
`.env.<env>` (falling back to `.env`; see `.env.example`). Never call
`node tools/deploy/cli.mjs` directly. **Always `--dry-run` the first deploy to a
new environment.**

Flags after `--`: `--dry-run`, `--force` (re-upload everything),
`--force-delete` (override the safety brake), `--relist` (rebuild the state
from a full remote listing), `--no-delete` (upload, delete nothing),
`--verbose`, `--prebuilt` (skip the build and mirror the `dist/build/` already
on disk; it refuses an incomplete tree). Exit codes: 0 ok, 1 failure,
2 refused by a guard or the brake.

What the deploy does:

- **It mirrors.** It uploads new and changed files (changed means a different
  sha256), deletes remote files the build no longer has, and removes emptied
  directories deepest first.
- **It diffs against `.sync-state.json`** at the site root: each deployed path
  with its size and hash. A routine deploy reads that one file instead of
  listing the server, and an aborted deploy can be resumed. The full parallel
  listing runs only on the first deploy (no state file) or with `--relist`, and
  only those runs can see, and delete, files this tool did not deploy.
- **It refuses** unless `FTP_DIR` names the target environment, since one FTP
  account reaches all three, and unless it starts with `/`.
- **It brakes** (exit 2) when it would delete more than 50 files and more than
  20% of the remote tree. Read the plan, then pass `--force-delete`.
- **It fans out** over `FTP_CONCURRENCY` connections (default 6, clamped 1 to
  8), reconnecting with exponential backoff, because this host drops
  connections under load.
- **It writes `deployment.json`** at the site root (commit, ref, time, run URL).
  The catch-all answers that URL with the SPA shell, so read it through
  `GET /api/health`, which also says whether the database answers and which
  migrations are pending. Any status but 200 means unhealthy. Its `limits`
  block shows the host's `upload_max_filesize`, `post_max_size` and
  `max_allowed_packet`, which decide whether a photo upload fits
  (`docs/traps.md`).

The protected paths are exact. **A rename of the deployed `_api/` directory has
to be mirrored in `PROTECTED_PATHS`**, or the next `--relist` or bootstrap
deploy treats every server's `_api/.env` as stale and deletes it.

One ordering property: uploads are grouped by directory and the groups run
concurrently, so on a run that uploads both access files, `_api/.htaccess` (deny)
can land seconds before `_api/public/.htaccess` (grant), and `/api/*` answers
403 in between. That only happens on a bootstrap, `--force` or `--relist` run.
If it ever matters, upload the grant last the way `tools/put-overlay.mjs`
uploads `.htaccess` last, rather than serialising the whole deploy.

### Hand-copying with WinSCP

Exclude the server-owned files with a mask anchored to the root:

```
| /.htaccess; /robots.txt; /.htpasswd; /config.php; /_api/.env
```

A name-only mask (`| .htaccess; robots.txt; …`) matches at any depth and also
drops `_api/.htaccess` and `_api/public/.htaccess`. Check afterwards that both
landed. `.htpasswd` and `_api/.env` exist nowhere else, and losing `.htpasswd`
makes Apache answer 500 to every request, the diagnostic ones included.

## Laravel's server-side `.env`

`_api/.env` is server-owned, hand-placed, never in the artifact and never
uploaded or deleted. `tools/build.mjs` leaves it out of `dist/build/_api/`, and
it is a protected path. Nothing recreates it: a server without it answers 500 to
every `/api/*` request ("No application encryption key has been specified",
hidden behind `APP_DEBUG=false`).

**Provisioning, once per server:**

1. Start from `api/.env.example`. It lists every key the API reads, with the
   traps commented.
2. Fill in every `CHANGE_ME`:
   - `APP_ENV`: `test`, `qa` or `production`. `/api/migrate` reports it, so a
     wrong value shows up during a migration.
   - `APP_DEBUG=false`, on every server.
   - `APP_URL`: the site's public base URL.
   - `DB_*`: from the hosting control panel, or from that server's `config.php`
     before you delete it.
   - `SANCTUM_STATEFUL_DOMAINS`: the hostname, no scheme. A mismatch does not
     error; logins answer `400 stateful_request_required` and cookie-authed
     calls 401.
   - `CACHE_STORE=database`. `array` is per process and `file` per server, and
     the shape check below cannot see a wrong value.
   - `MAIL_*`: `MAIL_SCHEME=smtps` with `MAIL_PORT=465`.
     `MAIL_COMMITTEE_ADDRESS` must be a mailbox the committee reads, not
     `MAIL_FROM_ADDRESS`; `api/.env.example` says why.
   - `MIGRATE_TOKEN`: the same value as in the `.env.<env>` of the machine that
     runs `npm run dbmigrate:<env>`. There is no CI secret for it.
   - `BOOTSTRAP_ADMIN_USERNAME` and `BOOTSTRAP_ADMIN_PASSWORD`: the first
     account that can manage members, which the first migration run creates.
     The password needs at least 12 characters, and its owner must change it
     at the first login. `api/.env.example` ships both blank, so a search
     for `CHANGE_ME` misses them. While either is blank or the password is
     short, the migration refuses to finish: every `/api/*` request answers
     503 and `laravel.log` names the key. Fix the value and the next request
     creates the account. A
     server that ran this migration before #423 with blank keys recorded it
     and created nobody; there, also delete the
     `2026_09_07_000002_bootstrap_first_administrator` row from the
     `migrations` table in the control panel.
   - `AUTO_MIGRATE`: `true` (the default), except while a server is cut over,
     where it is `false` until the migrations have run by hand. See
     [Migrations](#migrations-and-recovery) and
     [Cutting a server over](#cutting-a-server-over).
3. Generate a fresh `APP_KEY` for that server. The host has no shell, so run
   it locally. Never reuse another environment's, and never the public one in
   `docker/api/env.docker`: any secret taken from that file can be forged by
   anyone who reads this repository.

   ```bash
   npm run artisan -- key:generate --show   # paste the whole base64:… string
   ```

4. Upload it as `<docroot>/_api/.env`, and make `_api/storage/` and
   `_api/bootstrap/cache/` writable by the web user.
5. Verify with `npm run dbmigrate:<env> -- --dry-run`. A JSON body with the
   right `environment` proves dispatch, boot, `.env` and the database. A 500
   means `.env` is missing or wrong; a 403 with JSON means only the token is.
   On a server that still runs the old site, `/api/migrate` is not routed to
   Laravel until step 2 of [Cutting a server over](#cutting-a-server-over).

### The shape check

Before uploading anything, the deploy fetches the target's `_api/.env` and
compares its **key set** with `api/.env.example`. Values are never read or
logged. Drift in either direction refuses the deploy with exit 2 and names the
keys:

```
FAILED at Preflight: TEST's _api/.env has drifted from api/.env.example
  (1 missing, 0 extra keys — listed above).
    _api/.env on TEST is MISSING key: SOME_NEW_FLAG
```

Nothing has been uploaded or deleted at that point. Fix the server's `.env` by
hand and re-run. `--dry-run` reports the drift without refusing, and a server
with no `.env` at all only warns.

So adding a key is a manual step on every server: add it to `api/.env.example`
in the same commit as the code that reads it, and the next deploy to each server
names it. A key on a server that `api/.env.example` no longer lists refuses just
the same, which is why an optional setting belongs in `api/config/*.php`, never
in `api/.env.example`.

## Migrations and recovery

Laravel owns the schema; migrations live in `api/database/migrations/`. CI
never runs them and cannot, because the host firewalls the GitHub runners: a
runner can push files over FTP but never reaches the site over HTTP.

**Automatically, on the first request.** `App\Http\Middleware\RunPendingMigrations`
is prepended to the `api` and `web` middleware groups. When migrations are
pending it takes a MySQL advisory lock (`GET_LOCK('lescanetons_migrate')`), runs
`artisan migrate --force` and releases it. `AUTO_MIGRATE` gates it and defaults
to `true`.

**By hand, to preview pending migrations or to watch them run:**

```bash
npm run dbmigrate:<env> -- --dry-run   # lists pending, changes nothing
npm run dbmigrate:<env>                # APPLIES
```

**With no flag it applies.** Only the endpoint defaults to a dry run. Both POST
to `<SITE_URL>/api/migrate` with the token in the `X-Migrate-Token` header and
answer with `applied[]` and `pending[]`; a non-2xx answer or a `status` other
than `ok` exits non-zero. On TEST and QA, set `BASIC_AUTH_USER` and
`BASIC_AUTH_PASS` in `.env.<env>` to the `.htpasswd` credentials (a per-path
exemption in `.htaccess` needs `<RequireAny>`, which this host 500s on).

The request-path runner has no timeout of its own. A long `ALTER` holds a
PHP-FPM worker until `max_execution_time` stops it halfway, and the next request
retries from wherever it stopped. Running it by hand does not help: the
migration file only reaches the server with a deploy, and `POST /api/migrate`
runs under the same PHP time limit. It skips `RunPendingMigrations` but takes
the same lock, so the two never run a migration at once. For a
heavy migration, ship it in a deploy of its own, ahead of the code that needs
it, and run `npm run dbmigrate:<env>` right after that deploy so you are the
request that runs it.

**A failing migration is a total outage.** `RunPendingMigrations` refuses to
serve against a schema it cannot vouch for, so every `/api/*` request and
`/sanctum/csrf-cookie` answer 503, and the SPA renders only "Le site n’a pas pu
démarrer" because it cannot load `GET /api/v1/config`. The migration is retried
on every request. To recover:

1. `npm run dbmigrate:<env>` runs the failing migration once more and answers
   with the `error` and `output` the 503 does not carry; `-- --dry-run` only
   lists what is pending. `_api/storage/logs/laravel.log` has the stack trace.
2. To bring the site back before you have a fix, set `AUTO_MIGRATE=false` in
   that server's `_api/.env`. Requests are served again, against the
   half-applied schema. That is deliberate (ADR 0030): this host has no shell,
   and this switch is the only way to stop the loop.
3. Fix the migration, deploy, run `dbmigrate:<env>`, and set `AUTO_MIGRATE`
   back to `true`.

That is why every migration must be idempotent and backward compatible: the
previous code has to survive a half-applied schema, and the failing migration
is retried from the top.

## Cutting a server over

QA and PROD still run the old server-rendered site. This is how a server moves
from it to this code: back it up, empty it, deploy the new site by hand, and
run the migrations by hand.

A visitor must never meet the half built site. From step 2 until step 7, every
visitor gets a maintenance page with `503`, while you reach the site yourself
with a secret cookie. **No server is cut over without it**, QA included, where
the cutover is rehearsed. Until step 5 the database is untouched, so going back
means emptying the folder and uploading the backup from step 1. From step 5 on
it also needs
the database export: the migrations copy the old site's members, events and
answers into the new tables and drop every old table (ADR 0050), and the old
bookings, passwords and roles do not come over. `AUTO_MIGRATE=false` keeps a
request from running them, so they run in step 5, by hand, once everything
before it has worked.

A cutover runs by hand, from a clean checkout of the tag you mean to put there,
with that server's `.env.<env>` (see [By hand](#by-hand)). A deploy by hand
skips Deploy PROD's QA check, so before PROD, confirm with `npm run status:qa`
that QA runs the same commit.

1. **Prepare.**
   - Back up the server before changing anything on it. Download the whole
     server folder over FTP, the server-owned files included (`.htaccess`,
     `.htpasswd`, `config.php`), and export the database from the hosting
     control panel. Keep both out of the repository: the export holds
     members' personal data. Once step 5 is done, the export is the only copy
     of the old site's data.
   - Write `_api/.env` as described in
     [Laravel's server-side `.env`](#laravels-server-side-env), with
     `BOOTSTRAP_ADMIN_USERNAME` and `BOOTSTRAP_ADMIN_PASSWORD` filled in and
     `AUTO_MIGRATE=false`. The first migration run creates that account, and
     without it nobody can log in to create the others.
   - Rehearse steps 5 and 6 locally on the export: load it into the dev
     stack's database and run `npm run artisan -- migrate`. The counts and
     warnings you get there are what step 6 should show.
   - On QA, check that `HTPASSWD_PATH` in `.env.qa` names the `.htpasswd` on
     the server.
   - Put a new `MAINTENANCE_SECRET` in `.env.<env>`, at least 24 letters and
     digits (`.env.example` shows a command that makes one), and check that
     `SITE_URL` there is the server's address.

2. **Maintenance on.**

   ```bash
   npm run maintenance:<env> -- --dry-run --until=22:00
   npm run maintenance:<env> -- --until=22:00
   ```

   `--until` is optional: the page then tells visitors when the site is back
   ("Retour prévu vers 22 h"). The command uploads `maintenance.html` and an
   `.htaccess` that answers every visitor with `503` and that page, `/api/*`
   included, and saves the old `.htaccess` to
   `dist/htaccess-backups/<env>-<time>.htaccess`, which goes back with the
   folder backup if you undo the cutover. On TEST and QA,
   Basic Auth still comes first. Open `<SITE_URL>/?maintenance=<secret>`
   once in each browser you check from, your phone included: it sets a
   cookie that lets that browser through to the real site.
   `npm run dbmigrate:<env>` sends the same cookie by itself.

   Check both sides before going on: a private window gets the maintenance
   page for `/` and for a deep link, and your browser gets through. On a
   server that still runs the old site, "through" leads to errors until
   step 4, because the new rules route to files the old site does not have.

   The rules work on Apache 2.2 and 2.4 (`config/htaccess/maintenance.htaccess`
   explains how). If the site answers 500 instead, run
   `npm run put-overlay:<env>` on TEST, or upload the saved `.htaccess` on
   QA or PROD, and stop.

3. **Empty the server folder.** Over FTP, delete everything the old site put
   there, `config.php` included, but keep `.htaccess`, `.htpasswd` and
   `maintenance.html`: they keep the maintenance page, and on QA Basic Auth,
   in front of the folder. If the host keeps folders of its own there, leave
   them too; the backup from step 1 shows what was there. Then create
   `_api/` and upload the `_api/.env` from step 1, so the deploy's shape
   check compares it.

4. **Deploy.**

   ```bash
   npm run deploy:<env> -- --dry-run
   npm run deploy:<env>
   ```

   The first deploy to a server has no state file, so it lists the whole
   server. The dry run should plan uploads only: the files left from step 3
   are protected paths. If it plans deletions, step 3 left something behind;
   read the list before going on. Afterwards make `_api/storage/` and
   `_api/bootstrap/cache/` writable by the web user. With
   `AUTO_MIGRATE=false` no request runs the migrations, and you alone reach
   the new site, against the old database, so it meets errors until step 5.

5. **Migrate by hand.**

   ```bash
   npm run dbmigrate:<env> -- --dry-run
   npm run dbmigrate:<env>
   ```

   The dry run lists every migration as pending, the bootstrap administrator
   and the import (`2026_12_03_000001_import_the_old_sites_data`) among them,
   and changes nothing. The second run applies them and answers with
   `applied[]`. A first run applies every migration in one request, so if
   the PHP time limit stops it, run it again: each migration is safe to run
   again, and the import writes in one transaction. If it fails, read its
   `error` and `output` and
   `_api/storage/logs/laravel.log`, then go back as described under step 6.

6. **Check**, from the browser that holds the maintenance cookie. A `curl`
   needs it too while maintenance is on: `-b "lc_maintenance=<secret>"`.
   - `GET /api/health` answers 200, with the database up and no migration
     pending.
   - `/_api/.env` answers 403.
   - The `BOOTSTRAP_ADMIN_USERNAME` account logs in and is asked to change
     its password.
   - The old site's members are on `/members` and its events in the planning,
     with their answers. Every imported member holds `member`, so all of them
     can answer, and the old committee also holds `Comité`. The old make-up
     team is in the équipe "Maquillage" on `/teams`. Nobody can log in as one
     until the committee sets their password there (ADR 0016). Their names are
     split from the old usernames ("AnnaE" is Anna E), so correct them too. A
     username the server already had, such as the `BOOTSTRAP_ADMIN_USERNAME`
     account, counts as the same person and gets that person's answers.
   - `_api/storage/logs/laravel.log`, downloaded over FTP, lists as warnings
     what did not come over as it was: members whose old instrument is no
     register, the old moderators and admin, whose other roles you grant by
     hand, and the members imported with "Participe aux événements" off,
     because they have no register and never answered on the old site. Switch
     it on for anyone among them who takes part.
   - The cookie checks in
     [Checking a server after a cutover](#checking-a-server-after-a-cutover).
   - When everything passes, set `AUTO_MIGRATE=true` in `_api/.env` again, so
     later deploys migrate on their first request.

7. **Maintenance off.**

   ```bash
   npm run put-overlay:<env>
   ```

   It uploads the normal `.htaccess`, and every visitor gets the new site
   from the next request on. The cookie no longer does anything.
   `maintenance.html` stays on the server for the next time.

**To go back**, at any step, empty the server folder over FTP and upload the
folder backup from step 1. Its `.htaccess` is the old site's, so the backup
also ends maintenance. If step 5 has run, even in part, also empty the
database and import the export from step 1. The old site then answers as
before.

A deploy by hand records no GitHub deployment. Once QA is cut over, dispatch
`Deploy QA` with the same tag, so that `Deploy PROD` has a QA deployment to
check.

## Checking a server after a cutover

Two checks need no account and no browser, and between them prove that Laravel
booted, reached its database and sets its session cookies as intended:

```bash
npm run dbmigrate:<env> -- --dry-run
#   -> status ok, applied [], pending []

curl -si -u "USER:PASS" https://<host>/sanctum/csrf-cookie | grep -i "^set-cookie"
```

The session cookie should be Secure, HttpOnly and `SameSite=strict`;
`XSRF-TOKEN` Secure and strict but not HttpOnly, since the SPA reads it.
Sanctum forces `lax` on `/api` requests, and
`App\Http\Middleware\EnforceAbsoluteSessionLifetime` restores the configured
value, so `strict` here is the check that the fix works on the host. Then
`/_api/.env` should answer 403 (see above). `GET /api/v1/config` sets no cookie
for a bare curl, because Sanctum only starts a session for an `Origin` in
`SANCTUM_STATEFUL_DOMAINS`.

## Moving the website from QA to PROD

The public website is set up and approved on QA, then carried to PROD as one
file (ADR 0039). There is no shell on the host, so this is the only way content
moves between servers. Members, events, bookings, roles, registers, committee
seats and event tags do not travel. PROD's members, events and answers come
from its own old site when it is cut over.

1. On QA, as an account holding `content.manage`, `images.manage` and
   `history.manage` (the `direction` role), open **Site web** under the avatar
   and press **Télécharger le site**. The `.zip` holds the content blocks, every photo of
   the library, where each is shown, and the history.
2. On PROD, with the same permissions, open **Site web** and pick the file with
   **Choisir le fichier .zip…**. Check that it says it was exported from QA's
   host on the day you expect, and check the counts. If PROD's current site is
   worth keeping, press **Télécharger le site actuel** first: that file is the
   way back. Then press **Remplacer le site** and type `REMPLACER`.
3. Read the result. A register photo whose register does not exist on PROD
   under the same French name is listed there and not placed; create the
   register on `/registers` and import again.

The import replaces PROD's content blocks, photo slots and history in one transaction:
a refused import changes nothing, and it can be run again. Photos are uploaded
one per request before that, so no request comes near the host's upload limit,
and they stay in the library if the import is refused. Library photos are never
deleted, and an event's poster is never touched.

## `.htaccess` and `.htpasswd`

Edit the tracked sources here (`staging/<env>/.htaccess`, `robots.txt`).
`npm run build:overlay` generates the `.htaccess` that ships, merging the auth
block onto `config/htaccess/site.htaccess`, so nothing is assembled by hand.
That template carries the `RewriteCond %{ENV:REDIRECT_STATUS} ^$` guard without
which the SPA fallback re-matches its own output on this FastCGI host and loops
into a 500; keep it.

Set the absolute server path of `.htpasswd` as `HTPASSWD_PATH` in `.env.test`
and `.env.qa`. `build:overlay` substitutes it for the `__HTPASSWD_PATH__` token,
so nothing host-specific is committed.

`.htpasswd` is git-ignored: `$apr1$` hashes are brute-forcible offline and the
usernames are exposed. Generate it in APR1 (MD5) format, with
[web2generators](https://www.web2generators.com/apache-tools/htpasswd-generator)
or offline:

```bash
htpasswd -c staging/test/.htpasswd <username>   # -c creates or overwrites
htpasswd    staging/test/.htpasswd <another>    # adds a user

openssl passwd -apr1   # no htpasswd binary: prints the hash for "<username>:<hash>"
```

The usernames are `test` (TEST) and `qa` (QA). Keep the passwords in the team
password manager, not here.
