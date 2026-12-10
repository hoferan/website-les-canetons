# Architecture decision records

One file per decision that shaped this project and would otherwise have to be pieced
together from guesswork. Each records the context, the options that were weighed, the
one chosen, and what it costs.

They explain why, not how. The code is the authority on how, and it changes; a record
that described the implementation would be wrong within a release. Where a test, a type
or a comment already enforces a decision, the record points at it rather than
repeating it.

Superpowers specs and plans are not committed, and nothing in the repository refers to
them. [0001](0001-keep-working-documents-out-of-the-repository.md) says why and where a
decision goes instead.

## Format

[MADR 4](https://adr.github.io/madr/), as [ADR-0000](0000-use-markdown-architectural-decision-records.md)
decides. Copy [`adr-template.md`](adr-template.md), name the file
`NNNN-title-with-dashes.md` with the next free number, and add a row below.

## Records

|                                                                          | Decision                                                                                                     |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| [0000](0000-use-markdown-architectural-decision-records.md)              | Use Markdown Architectural Decision Records                                                                  |
| [0001](0001-keep-working-documents-out-of-the-repository.md)             | Keep working documents out of the repository                                                                 |
| [0002](0002-one-origin-laravel-api-and-react-spa.md)                     | Serve a Laravel API and a React SPA from one origin                                                          |
| [0003](0003-laravel-inside-the-document-root-behind-htaccess.md)         | Put Laravel in the document root as `_api/`, behind one `.htaccess`                                          |
| [0004](0004-deploy-by-mirroring-over-ftp.md)                             | Deploy by mirroring over FTP against a content-hash manifest                                                 |
| [0005](0005-server-owned-files-never-travel-with-a-deploy.md)            | Keep server-owned files out of every deploy                                                                  |
| [0006](0006-deploy-test-on-merge-promote-by-tag.md)                      | Deploy TEST on merge and promote QA and PROD by tag                                                          |
| [0007](0007-one-build-for-every-environment.md)                          | Build once for every environment and read configuration at runtime                                           |
| [0008](0008-migrate-on-the-first-request-after-a-deploy.md)              | Migrate on the server, on the first request after a deploy                                                   |
| [0009](0009-no-scheduler-and-no-queue.md)                                | Work without a scheduler or a queue                                                                          |
| [0010](0010-session-cookie-is-the-only-credential.md)                    | Authenticate with the same-origin session cookie only                                                        |
| [0011](0011-generate-the-contract-from-the-code.md)                      | Generate the API description from the code, and the client from it                                           |
| [0012](0012-errors-are-problem-documents-without-language.md)            | Report errors as problem documents that carry no language                                                    |
| [0013](0013-hold-the-api-to-public-standards.md)                         | Hold the API to public-API standards                                                                         |
| [0014](0014-authorize-by-permission-never-by-role.md)                    | Authorize by permission, never by role (amended by ADR 0051)                                                 |
| [0015](0015-one-roster-every-member-has-an-account.md)                   | Keep one roster, where every member has an account (amended by ADRs 0050 and 0051)                           |
| [0016](0016-the-committee-issues-every-password.md)                      | Let the committee issue every password                                                                       |
| [0017](0017-trust-the-session-for-destructive-actions.md)                | Trust the session for destructive administrator actions                                                      |
| [0018](0018-attendance-rules.md)                                         | Answer in one tap, withdraw with a reason, undo for five minutes                                             |
| [0019](0019-guard-anonymous-writes.md)                                   | Guard anonymous writes with a honeypot, a signed timing token and a throttle                                 |
| [0020](0020-registration-is-a-property-of-an-event.md)                   | Make public registration a property of an event                                                              |
| [0021](0021-compute-the-committee-inbox.md)                              | Compute the committee inbox at read time                                                                     |
| [0022](0022-one-light-theme-and-vendored-components.md)                  | Use one light theme, "Scène", with vendored components that alias it                                         |
| [0023](0023-locale-in-the-path-text-in-typed-catalogues.md)              | Put the locale in the URL and every string in two typed catalogues (amended by ADR 0041)                     |
| [0024](0024-lay-out-every-list-as-cards.md)                              | Lay out every list as cards, at every width                                                                  |
| [0025](0025-icons-on-controls.md)                                        | Give a control an icon only where the icon says one thing (amended by ADR 0040)                              |
| [0026](0026-user-typed-content-carries-its-own-translations.md)          | Store user-typed content in both languages, and fall back per entry                                          |
| [0027](0027-draft-events.md)                                             | Write events as drafts and publish them as a separate act                                                    |
| [0028](0028-photos-live-in-the-database-in-sizes-made-by-the-browser.md) | Keep photos in the database, in three sizes the browser makes (amended by ADR 0048)                          |
| [0029](0029-the-carnival-look.md)                                        | Give the public pages a carnival look: poster heroes, scalloped edges and raised cards (amended by ADR 0040) |
| [0030](0030-auto-migrate-off-keeps-serving.md)                           | Keep serving when AUTO_MIGRATE is off, because it is the outage switch                                       |
| [0031](0031-cap-an-option-under-a-lock.md)                               | Cap how many of an option can be booked, counting under a lock on the event                                  |
| [0032](0032-compose-a-booking-form-from-blocks.md)                       | Compose an event's booking form from blocks the committee assembles                                          |
| [0033](0033-a-booking-form-opens-with-its-own-switch.md)                 | Open a booking form with its own switch, and let it ask for address and table                                |
| [0034](0034-members-book-on-the-same-form.md)                            | Let members book a form with their account, in the same table as guests                                      |
| [0035](0035-shared-read-marks-and-a-booking-change-journal.md)           | Track booking changes in a journal, and mark a guest list read once for the whole committee                  |
| [0036](0036-a-booking-form-shows-its-tables.md)                          | Let guests pick a table from the ones already booked, on the public form                                     |
| [0037](0037-flag-public-submissions-that-look-like-spam.md)              | Flag public bookings and messages that carry a link or markup                                                |
| [0038](0038-public-pages-are-content-blocks-edited-in-place.md)          | Edit the public pages block by block, over defaults the code ships (amended by ADR 0048)                     |
| [0039](0039-move-the-website-between-servers.md)                         | Move the public website between servers as one file, imported all at once                                    |
| [0040](0040-one-button-system.md)                                        | Build every button from one system of role variants and three components                                     |
| [0041](0041-switch-language-in-place.md)                                 | Switch language in place, keeping the locale in the path                                                     |
| [0042](0042-toasts-and-notices.md)                                       | Confirm an action in a toast with a level and a visible time, and keep page-bound messages inline            |
| [0043](0043-one-action-bar-for-every-edit-control.md)                    | Give every edit control one action bar, with the main action labelled and the rest behind it                 |
| [0044](0044-design-system-as-an-in-app-module.md)                        | Keep the design system in an in-app module behind `@ds`, without versioning                                  |
| [0045](0045-design-tokens-in-css-with-a-semantic-tier.md)                | Keep design tokens in Tailwind's CSS, with a semantic tier over the palette                                  |
| [0046](0046-design-system-boundaries-enforced-by-lint.md)                | Enforce the design system's layers and public API with ESLint and dependency-cruiser                         |
| [0047](0047-storybook-and-component-tests.md)                            | Document components in Storybook, test them with Vitest and axe, and add visual regression later             |
| [0048](0048-gaps-in-public-content-show-only-in-edit-mode.md)            | Show the gaps in the public content only in edit mode                                                        |
| [0049](0049-inline-styles-as-a-markdown-subset.md)                       | Store bold and italic in block texts as a Markdown subset                                                    |
| [0050](0050-import-the-old-sites-data-in-the-migrations.md)              | Import the old site's members, events and answers in the migrations                                          |
| [0051](0051-every-member-answers-a-switch-decides-who-is-expected.md)    | Let every member answer events, and decide per person who is expected                                        |
