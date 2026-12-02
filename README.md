# Les Canetons de Fribourg — Website

[![CI](https://github.com/hoferan/website-les-canetons/actions/workflows/ci.yml/badge.svg)](https://github.com/hoferan/website-les-canetons/actions/workflows/ci.yml)
[![TEST](https://img.shields.io/github/deployments/hoferan/website-les-canetons/test?label=TEST)](https://github.com/hoferan/website-les-canetons/deployments)
[![QA](https://img.shields.io/github/deployments/hoferan/website-les-canetons/qa?label=QA)](https://github.com/hoferan/website-les-canetons/deployments)
[![PROD](https://img.shields.io/github/deployments/hoferan/website-les-canetons/prod?label=PROD)](https://github.com/hoferan/website-les-canetons/deployments)

Public website and members' area for the Guggenmusik **Les Canetons de Fribourg**,
a Fribourg carnival brass band. The public pages present the band (history,
registers, committee, agenda, contact) and take bookings for events such as the
souper. Behind a login, members answer events (participate or not), and the
people whose roles allow it manage events, members, photos and history, chase
answers, and read the guest lists and the contact inbox. The interface is in
French at `/` and German under `/de/`.

## Tech stack

- **React + TypeScript**, built by **Vite 8** and styled with **Tailwind 4**.
  The build output _is_ the document root: `index.html` plus hashed bundles.
- **Laravel 13** on **PHP 8.4**, owning the whole JSON API and the database
  schema, deployed as `_api/` inside that document root. The SPA talks to it
  through a client generated from the OpenAPI document, never by hand.
- **MariaDB 10.3**, matching production.
- **Apache** with `.htaccess`, which splits the traffic before either
  application runs: `/api/*` and `/sanctum/*` reach Laravel, everything else
  gets `index.html`.
- Hosted on `easy-hebergement.net` shared hosting. `npm run build` assembles the
  deploy artifact into `dist/build/`; merges to `main` auto-deploy it to **TEST**
  via CI, while **QA** and **PROD** are promoted independently via tag-based
  `workflow_dispatch` workflows (see "Deployment" below).

## Quick start (local dev)

Requires **Docker** and **Node** (PHP/Composer are not needed locally — the PHP
tooling runs in containers).

```bash
npm install     # everything; there is no separate PHP install step
npm run dev     # generate the docker .htaccess overlay, then bring the stack up
npm run dev:web # Vite dev server on :5173 — where you actually work
```

**Never `docker compose up` directly** — the stack needs a generated overlay file in
place first, which `npm run dev` handles for you (see [CLAUDE.md](CLAUDE.md) for why).

| URL                   | What                                                            |
| --------------------- | --------------------------------------------------------------- |
| http://localhost:5173 | Vite dev server (HMR), proxying `/api` and `/sanctum` to :8090  |
| http://localhost:8090 | Apache serving the **built** artifact — parity checks           |
| http://localhost:8091 | DbGate — DB UI, opens straight into `lescanetons` with no login |
| http://localhost:8025 | Mailpit (catches outgoing mail)                                 |

The :8090 stack serves whatever `npm run build` last produced; it does not pick
up source edits. That is the point — it is the parity check.

Seeded test logins (synthetic data, all passwords `demo`). Every member has an
account, because the roster is the people the band tracks for events. Roles are
editable data grouping permissions, so what a login can do is listed rather than
named. Every account holds the baseline `member` role (see the events, answer
them, manage one's own account). A register only groups and displays; whether
somebody is expected at events is their "Participe aux événements" switch,
which the seeder turns off only for `demo.direction`.

| Username         | What they can do                                                                                                                                                           |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `demo.direction` | Holds `direction`, which grants every permission except the three account-level ones. Has no register and takes no part in events, so never appears in an attendance list. |
| `demo.player`    | Plays in Cloches and answers for events, and nothing more.                                                                                                                 |
| `demo.both`      | Plays in Trompettes and holds `direction`, so answers for events and manages them. The case an either/or role matrix cannot express.                                       |
| `demo.committee` | Plays in Trombones and holds `committee`, which grants `registrations.view` and `messages.view`: the guest lists and the inbox, read only.                                 |
| `demo.young`     | Plays in Batteurs. The account a parent uses on the child's behalf.                                                                                                        |

A sixth account, `comite.local`, is created on a fresh database by the
`bootstrap_first_administrator` migration rather than by the seeder — migrations
run first, so without it nobody would hold `members.manage`.

```bash
npm run smoke     # HTTP smoke checks against the built artifact (12 checks)
npm run dev:down  # stop
```

## Project structure

```
web/           React + TypeScript SPA (Vite, Tailwind). The public site and members' area.
api/            Laravel 13 — the whole JSON API and the database schema. Its own Composer project.
dist/build/     Generated FTP deploy payload (npm run build). Git-ignored; never hand-edited.
config/htaccess/ The site .htaccess template, merged per environment by tools/build-overlays.mjs
docker/         Local dev stack (web Dockerfile + Apache config, env.docker, empty-DB init)
tools/          Cross-platform dev scripts (build, deploy, secret guard)
docs/           How-to guides (docs/how-to/), decision records (docs/adr/), traps, web-session notes
.github/        CI workflows, PR & issue templates
```

`web/` and `api/` are the source you edit. `dist/build/` is what gets deployed,
and `npm run deploy:<env>` rebuilds it before every upload.

## Development

```bash
npm run check   # typecheck, Pint, both test suites, eslint, stylelint, prettier, secret guard
npm run fix     # auto-fix
```

`npm run check` does not run the Laravel suite, because it needs a live
database, and it does not run the browser specs either:

```bash
npm run test:api  # Laravel suite, against the stack's database
npm run test:e2e  # Playwright, against the MSW-mocked backend; no Docker needed
```

`npm run dev:mock` serves the SPA against that same mocked backend, with its own
fixture accounts, when you want to click through without the stack.
`npm run screenshots` photographs every route at desktop and phone width into
`dist/screenshots/`, with an `index.html` that shows them all on one page.
`npm run build:preview -- <number>` builds the same mocked SPA for GitHub
Pages. CI publishes one for every pull request and links it from a comment on
the PR, at `https://hoferan.github.io/website-les-canetons/pr-<number>/`.

PHP commands run in the compose `php` service when the stack is up:
`npm run artisan -- <command>`, `npm run composer -- <command>`,
`npm run php -- <args>`.

A Husky pre-commit hook lints staged files automatically. **[docs/how-to/](docs/how-to/README.md)**
explains the routine work step by step: a new endpoint, a migration, a deploy,
and what each guard in the build protects. See **[CLAUDE.md](CLAUDE.md)** for
architecture details and conventions.

## Configuration

Laravel's `api/.env` holds the DB credentials, `APP_KEY` and the migrate token,
and is **git-ignored**. Local Docker mounts `docker/api/env.docker` in its place
automatically, so there is nothing to create for local dev. Each server's copy
is placed **by hand, once** — see [staging/README.md](staging/README.md); a
server without it 500s every `/api/*` request.

## Deployment

`ci.yml` auto-deploys **TEST** on every merge to `main`. **QA** and **PROD** are
promoted independently via tag-based `workflow_dispatch` workflows, not gated
approvals in that same run:

- **`Tag Release`** — dispatch once you've verified a commit on TEST; it tags
  that commit `YYYY-MM-DD-<short-sha>` (no-ops if already tagged).
- **`Deploy QA`** / **`Deploy PROD`** — dispatch either by picking a tag from
  GitHub's native ref selector. `Deploy PROD` first checks, via the GitHub
  Deployments API, that QA's newest deployment succeeded with the same commit,
  and refuses otherwise. A dry run records no deployment, so it never counts.
  Rolling back is redeploying an older tag, and a PROD rollback goes to QA
  first; there is no separate rollback mechanism.
- Each deploy writes a `deployment.json` to the site root recording the deployed
  commit, ref, time and run URL. The site's catch-all answers that URL with the
  SPA shell, so read it through `GET /api/health`, which also reports whether
  the database answers and which migrations are pending. Per-env status is also
  on the badges above.

The server-owned files (`.htaccess`, `robots.txt`, `_api/.env`) are never
uploaded, so promotion never touches a server's config. For the full server
layout, the access-control overlay, and manual/WinSCP fallbacks, see
[staging/README.md](staging/README.md).

To build the artifact locally without deploying:

```bash
npm run build   # -> dist/build/ (regenerated fresh; never edit by hand)
```
