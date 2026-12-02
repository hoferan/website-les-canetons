---
status: accepted
date: 2026-09-05
decision-makers: André Hofer
---

# Authorize by permission, never by role

## Context and Problem Statement

The old site had three roles in a hierarchy: `user`, `moderator` and `admin`. `admin`
could manage events and see the summary, and therefore could not say whether they were
coming. `moderator` was identical to `user`. `admin` was a shared account that nobody
owned.

A band needs people who play and organise at once, a committee that only reads
bookings, and a direction that manages everything and plays nothing. How is access
granted so that all three can be expressed?

## Considered Options

- Permissions defined in code and checked by middleware, with roles as data that group
  them
- A hierarchy of roles, as on the old site
- Answering an event as a permission

## Decision Outcome

Chosen option: "Permissions defined in code, with roles as data", because a hierarchy
cannot express people who play and organise at once.

A permission is a case of the PHP enum `App\Support\Permission`, and exists only if
middleware checks it. A role is data: rows in `roles` and `role_permissions`, assigned
through `member_roles`. A member's effective permissions are the union of their roles'
(`EffectivePermissions`). There are no grants to a single member.

Enforcement is the `permission:<name>` route middleware (`RequirePermission`), always
paired with `auth:sanctum` so an anonymous caller gets 401 and not 403. Nothing
compares a role key. `roleKeys` in `/me` is for display. The SPA's guards and nav
mirror the permissions for convenience only. The nav leaves out an entry the member
cannot use, and a guarded route refuses in place rather than redirecting.

Read and write are separate permissions per domain, so a role that only looks cannot
destroy: `registrations.view` and `registrations.manage`, `messages.view` and
`messages.manage`, `attendance.view_all` and `attendance.record_for_others`.

Answering an event is a permission, `attendance.respond`, held through the
`musician` role. It was not one until 2026-09-29: it was derived from having a
register, and the register could therefore decide who is counted. Since #191 a
register only groups and displays, and holding `attendance.respond` is also what
puts somebody on the chase list and into the planning's counts. The planning and
one's own password are permissions too, so `/logout`, `/me` and the inbox are the
only routes that need a session and nothing else. Every account also holds the
baseline `member` role (`events.view`, `account.manage`), marked by
`roles.is_baseline` and fixed: its grants cannot be edited and it cannot be
deleted (enforced by #193). The seeded `demo.both`, who plays and manages, is
still the case that breaks if anyone brings an either/or back.

_Amended by [ADR-0051](0051-every-member-answers-a-switch-decides-who-is-expected.md):
the baseline role grants `attendance.respond`, so every member may answer, and
`musician` is retired. Who is put on the chase list and into the counts is
`members.takes_part`, a switch per person, and no longer a permission._

Adding a permission before its middleware exists is forbidden. `system.manage` waits
for the editor.

### Consequences

- Good, because a role's permissions are seeded only when the role is new, so edits
  are never overwritten.
- Good, because every privileged change is written to `audit_log` through
  `App\Support\Audit`.
- Bad, because which roles exist and what each grants is changed by hand in the
  database until a role editor is built.
- Bad, because that editor carries a safety gap. `AccessIntegrity` stops anyone
  deleting or demoting the last holder of `members.manage`, but nothing yet guards
  editing what a role grants, so an editor shipped without that check could strip
  `members.manage` from `direction` and lock the band out, with no shell to repair it.
- Bad, because a new permission needs its own additive grant migration, or every
  screen behind it answers 403 on existing servers.
- Bad, because `events.view`, `attendance.respond` and `account.manage` existed for
  one release before any middleware checked them (#190 shipped the data, #191 the
  checks), an exception to "a permission exists only if middleware checks it".
- Bad, because a register without `musician` is now a real state, and a player
  added without the role is silently never asked to answer. The roster form
  pre-ticks the role when a register is chosen and warns when one is set without
  it (#192). _Superseded by ADR 0051: no role decides who is asked, so the
  pre-tick and the warning are gone._

Registers and roles are reference data seeded by migrations, since there is no shell to
run a seeder. Registers and roles have an immutable `key`, and the SPA translates the
name by that key. When the editor arrives they gain per-locale labels stored as data.

## Pros and Cons of the Options

### A hierarchy of roles, as on the old site

- Bad, because `admin` could manage events and see the summary, and therefore could
  not say whether they were coming.
- Bad, because it cannot express people who play and organise at once, a committee
  that only reads bookings, and a direction that manages everything and plays nothing.

### Answering an event as a permission

- Bad, because making it a grant was what locked `admin` out before. That objection no
  longer applies, because roles are additive: an organiser simply also holds `musician`.
