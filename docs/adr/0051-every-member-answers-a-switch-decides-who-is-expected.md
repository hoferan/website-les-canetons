---
status: accepted
date: 2026-12-02
decision-makers: André Hofer
---

# Let every member answer events, and decide per person who is expected

## Context and Problem Statement

Answering an event is the permission `attendance.respond`, and until now only the
`musician` role granted it ([ADR-0014](0014-authorize-by-permission-never-by-role.md)).
Holding it also put somebody on the chase list and into the planning's counts. So
whether the band waits for your answer depended on a role named after playing.

That does not fit the band. Mask makers answer events and play nothing. A moniteur may
teach without playing. One person can make masks and play. On the old site every
member answered: in QA's export, 13 of 53 members have no register (9 committee, 4
make-up) and 7 of them answered events. Every event is for the whole band; nobody is
invited per register or per group.

Two kinds of account must never be chased: one that only administers the site, and a
member on a break. Both stay on the roster and keep their rights.

Band apps keep these questions apart. In Konzertmeister, roles such as leader or
secretary decide what you may do, never who is invited; who is asked comes from
membership, with absences per person.

Who is asked to answer, and what decides it?

## Considered Options

- Everybody may answer, and a per-person switch, `members.takes_part`, decides who is
  expected
- Keep `musician`, and have the import and the roster form give it to everybody who
  answers
- One role per thing people do (musician, mask maker, moniteur), each granting
  `attendance.respond`

## Decision Outcome

Chosen option: "Everybody may answer, and a per-person switch decides who is
expected", because whether somebody is expected changes with their circumstances (a
break, an account that only administers), and roles hold rights.

The model has four questions, each with one place to answer it:

| Question                         | Where                                                                          | Changed by       |
| -------------------------------- | ------------------------------------------------------------------------------ | ---------------- |
| Is this a person of the band?    | the `members` row ([ADR-0015](0015-one-roster-every-member-has-an-account.md)) | `members.manage` |
| What do they do?                 | functions: register, moniteur, committee seat, and the équipes of #520         | `members.manage` |
| Are they expected at events now? | `members.takes_part`, "Participe aux événements", default on                   | `members.manage` |
| What may they do on the site?    | roles                                                                          | `roles.manage`   |

Roles grant rights and nothing else. The baseline role `member` grants
`attendance.respond`, so every account may answer. Functions grant nothing, as
registers already did.

The chase list and the planning's two counts take every member with `takes_part` on,
plus anybody switched off who answered anyway. Such an answer counts like any other,
on the chase list and on both sides of the planning's fraction, but only for the event
it was given for. A member switched off is never shown as missing, and their own
planning puts no event under "À répondre", though they can answer any of them.

`musician` is retired. Four migrations move every server over without changing any
chase list: they add the column, switch it off for everybody who could not
answer the day before, grant `attendance.respond` to the baseline, and delete
`musician` if it still grants exactly that. Where the committee has changed what it
grants, it stays, and the Laravel log says so.

This amends [ADR-0014](0014-authorize-by-permission-never-by-role.md), which gave
answering to `musician` and let holding it decide who is counted. It also amends
[ADR-0015](0015-one-roster-every-member-has-an-account.md), which has no `active`
flag. `takes_part` is not such a flag: it does not decide membership, and a member
switched off keeps their login, their roles and their place on the roster.

### Consequences

- Good, because a mask maker, a moniteur who does not play, or a committee member
  answers without anybody having to invent a role for them.
- Good, because a break is one switch, undone with one switch, and touches nobody's
  rights.
- Good, because the roster form no longer guesses a role from the register, and the
  warning about a register without an answering role is gone with the mistake it
  caught.
- Bad, because a new member is expected by default, so an administration-only account
  has to be switched off by hand when it is created.
- Bad, because an answer left by somebody who lost `musician` before this change now
  shows on that event's chase list, where `main` hid it. The old site's import produces
  no such row, so only TEST and local databases can hold one.
- Bad, because `not_answerable` can now be produced only by a hand edit that removes
  the baseline role. It stays as the on-behalf route's guard.

### Confirmation

`EveryMemberAnswersMigrationTest` rebuilds a database as `main` left it and checks
that every chase list and count reads the same before and after the migrations, that
`musician` goes only where it still grants exactly `attendance.respond`, and that
every migration runs twice. `ChaseListTest` and `EventCountsTest` pin the rule for a
member switched off who answered.

## Pros and Cons of the Options

### Keep `musician` and give it to everybody who answers

- Good, because nothing changes in the code.
- Bad, because a role named after playing would be held by people who do not play, and
  the name would mislead everybody who edits roles.
- Bad, because a break would mean taking a role away and remembering to give it back,
  which ends sessions and writes to the audit log.

### One role per thing people do

- Good, because what people do would be recorded.
- Bad, because a role is a bundle of rights. What people do grants nothing, so it
  belongs in functions, beside the register.
- Bad, because a break would still mean taking roles away.

## More Information

Issue #519. #520 adds the équipes, and #514 imports the old site's members with
`takes_part` on, after these migrations.
