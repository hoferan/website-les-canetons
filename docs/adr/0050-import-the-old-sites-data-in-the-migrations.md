---
status: accepted
date: 2026-12-01
decision-makers: André Hofer
---

# Import the old site's members, events and answers in the migrations

## Context and Problem Statement

[ADR-0015](0015-one-roster-every-member-has-an-account.md) said nothing would carry
over from the old site: the roster would be typed in again, and QA and PROD would
start empty at their cutover. The first request after the overlay runs the
migrations, and `2026_09_05_000001_drop_legacy_domain_tables` drops the old
`users`, `instruments`, `events`, `responses` and `signups`.

Typing in about fifty members again is an afternoon's work. Losing the planning
costs more: the members would log in to the new site and find none of the
rehearsals and gigs they had already answered. On 2026-11-30 André decided that
the members, every event, past and upcoming, and the answers come over. The old
bookings (`signups`) stay behind, because they belong to a booking model that no
longer exists.

The host has no shell and no remote MySQL access. Only the migrations reach a
server's database, run by the first request after a deploy or by `npm run
dbmigrate:<env>`.

How does the old data reach the new tables?

## Considered Options

- Migrations that set the old tables aside and import them
- A script run by hand in the hosting control panel after the cutover
- Entering everything again by hand

## Decision Outcome

Chosen option: "Migrations that set the old tables aside and import them",
because converting existing rows in the migrations that replace their schema is
the usual way to move data to a new schema, and here the migrations are the one
thing that reaches the server's database. Nobody has to remember a manual step,
and the data never leaves the server.

Two migrations do it. `2026_09_04_000001` sorts before the drop and renames the
four old tables to `legacy_*`, but only while each still has the old site's
shape. `2026_12_03_000001` runs after every table it writes to exists, imports
the rows and drops the `legacy_*` tables. On TEST, in CI and on a fresh database
there are no old tables, and both do nothing.

At a cutover they run by hand, not on a visitor's request. André chose this on
2026-12-10, to decide himself when the data moves: the server's `_api/.env` holds
`AUTO_MIGRATE=false` until `npm run dbmigrate:<env>` has applied them and the
checks have passed ("Cutting a server over" in `staging/README.md`). The
migrations stay the only code that moves the data, so nothing is written by hand
and the rehearsal on a local copy of the export runs the same code.

- Every old user becomes a `members` row with the baseline role `member`, which
  lets every member answer
  ([ADR-0051](0051-every-member-answers-a-switch-decides-who-is-expected.md)). The
  old committee, whose instrument was "Comite", also gets the `committee` role.
- The register comes from the old instrument, matched to `sections` by name. The
  make-up team ("Maquillage") goes into an équipe of that name, and any other
  instrument that is no register leaves the member without one. The old site
  stored no names, so first and last names are split from the username, and the
  committee corrects them.
- `takes_part` is on, except for a member with no register who never answered
  on the old site. André decided on 2026-12-02 that they are probably not taking
  part; the log names them, so the committee can switch anyone back on.
- Old password hashes and the other old roles stay behind. The committee issues
  every password ([ADR-0016](0016-the-committee-issues-every-password.md)) and
  grants the other roles. Keeping the old passwords was weighed on 2026-12-10 and
  turned down. The old hashes are bcrypt (`$2y$`, the shape `LegacyImportTest` copies from QA's
  export) and this site verifies argon2id only, so
  they could convert at each member's first login, or be wrapped in argon2id at
  the import, but either way an old password, weak or reused, would still open
  the account, and the login would carry extra code for it. André chose new
  passwords as the most secure option, accepting the 48 handovers on PROD.
- Every old event becomes a published `events` row. Its times are read as
  Europe/Zurich wall-clock time and stored in UTC like every other event, and an
  event the old site flagged `weekend` ends on the following day.
- Every old answer becomes an `attendance` row: `participate` is `yes`,
  `notparticipate` is `no`.
- What does not come over as it was goes to the Laravel log as a warning, one
  line per old row.

The one-roster model of ADR-0015 stays as it is. Every imported member has an
account, and a member who leaves is still deleted.

### Consequences

- Good, because the band keeps its planning and its answers through the cutover.
  The one manual step is the `dbmigrate` run, and until it happens the old tables
  are still there.
- Good, because the import is safe to run again, as every migration here must be
  (ADR-0008). Members are matched by username, events by title and start, answers
  by event and member; the writes share one transaction, and the old tables are
  dropped only after it commits.
- Bad, because a failure in the import fails the `dbmigrate` run that applies
  it, and the site stays down until it is fixed or rolled back. The export from
  step 1 of the cutover is the way back, and `AUTO_MIGRATE=false`, already set
  for the cutover, keeps the site serving meanwhile (ADR-0030).
- Bad, because between switching the routing and the `dbmigrate` run, a visitor
  reaches the new site against the old database and meets errors. The cutover
  keeps that window short.
- Bad, because nobody can log in as an imported member until the committee has
  set their password.
- Bad, because the names taken from usernames are rough ("AnnaE" becomes Anna E)
  until the committee corrects them.
- Bad, because a username that already exists on the server counts as the same
  person. That account stays as it is, and the old answers attach to it.
- Bad, because the rest of what the import could not bring over as it was is
  only in `_api/storage/logs/laravel.log`, which has to be fetched over FTP.

### Confirmation

`LegacyImportTest` builds the old tables in the shape QA's export has, runs both
migrations, and checks the members, roles, events and answers. It also checks
that a run cut off before the drop changes nothing when it runs again. Both
migrations are also in `MigrationsRunAgainTest`.

## Pros and Cons of the Options

### A script run by hand in the hosting control panel after the cutover

- Good, because the migrations would stay as they were.
- Bad, because the old tables are gone by then, so the script would carry the
  data itself, generated on somebody's machine from the export.
- Bad, because it is one more step in the cutover, and forgetting it loses the
  data for good once the export is gone.

### Entering everything again by hand

- Good, because it needs no code.
- Bad, because every answer already given would be lost, and the members would
  have to answer the upcoming events again.

## More Information

Issue #514. This record amends ADR-0015; ADR-0016 still decides passwords.
