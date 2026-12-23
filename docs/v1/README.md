# Lab Life · commercial mobile web v1

**Scope for implementation, 23 December 2026.** This is the build brief for BioVibe. It supersedes conflicting prototype and workbook rules. The [Garage playtest](../../game/README.md) remains runnable as a separate prototype. Nothing in this directory enables real accounts or charges.

- [App screens, decisions and playtests](APP.md)
- [Backend, HTTP contracts, content administration and operations](BACKEND.md)
- [Relational schema](schema.sql) and [repeatable constraint and pacing checks](check_scope.py)
- [Comparable games and technical sources](REFERENCES.md)

## Product decisions

**Requested constraints.** Mobile web, a solo founder, an animated HQ, four tabs, two visible resources, stage-specific science, sarcastic educational feedback, and three execution quotes. Stripe sells game cash only. Google or email sign-in is preferred before play.

**Recommended baseline.** Keep that account boundary for the real campaign. Let a visitor preview one decision without creating a save. Put the founder in a small garage with $3,000 of earned game cash, zero hype, no employees or cards. Use the existing ten stages, 34 mandatory decisions, 24 optional reports and five founder activities. Make mistakes recoverable. The one goal is approval for a defined use. Give players a reason to compare how they got there.

**Proposals for testing.** The preview, wording, pack prices, hire capacity, timing adjustments, experiment thresholds and stack below are recommendations. Treat them as configurable defaults. No conversion effect or willingness to pay has been established.

| Area | Ship in v1 | Defer |
| --- | --- | --- |
| Access | Google or six-digit email code, cross-device save, one live company, archived endings | Guest campaign migration, native apps, X login |
| Gameplay | Branching decisions, queued deadlines, evidence holds, two compatible parallel stages, up to three hired people | Multiplayer, base-building economy, second disease campaign |
| Shop | Optional one-time cash packages via Stripe Checkout, receipts and recovery | Time skips, hype sales, subscriptions, loot boxes and ad rewards |
| Social | Deliberate sharing, fiction label, local personal bests based on saved runs | Automatic posting, social rewards, public leaderboards, paid rankings |
| Operations | Private content editor, validated release, rollback, event reports and payment reconciliation | Arbitrary game scripting, third-party mod marketplace |

## Order of work and acceptance

| Slice | Deliver together | Exit test |
| --- | --- | --- |
| 1 · First session | Preview, auth, onboarding, frozen release, saves, mobile HQ and first decision | Open from an X-style browser, use email fallback, assign, close the tab, resume on another device. No duplicate job. |
| 2 · Strategy | Versioned jobs, quotes, roster, parallelism, incidents and founder games | Pause the founder, pitch, resume, simulate a worker quitting and finish with zero cash. Competing commands cannot book the same person twice. |
| 3 · Campaign | All ten stages, report retries, badges, reviews, ending, restart and share | Every milestone has a reachable free route. Both parallel stages must clear. Retry pays once. Archived cards never reroll. |
| 4 · Operate | Editor, role separation, telemetry, retention reports, settings, recovery | Publish changed costs and a new incident. Old saves retain old rules. Roll back new starts. With analytics off, no optional telemetry leaves the browser. |
| 5 · Commercial beta | Disabled-by-default shop, Checkout in test mode, ledger, disputes and support | Duplicate events, browser return before webhook, abandoned checkout, late settlement after restart, refund and dispute tests all pass. |
| 6 · Launch | Mobile device tests, restore rehearsal, monitoring, support and switch controls | Reconcile every payment against a unique credit or an owned exception. Demonstrate a complete free run and restore from backup before enabling live checkout. |

## Baseline checks

Run `python3 docs/v1/check_scope.py` from the repository root. The script exercises relational invariants on SQLite, reads the actual Garage content and compares 1,000 deterministic trials per execution policy. It does not test a PostgreSQL deployment, simulate conversion, or predict human retention.

A founder doing all 34 basic jobs sequentially needs 144,070 scheduled seconds (40h 01m 10s). In the no-fundraising stress test a $3,000 founder favoring specialists can cover just five paid bookings, then falls back to self-work. Total time saved averages under five minutes across the whole run. The useful early advantage is freeing the founder to pitch. Show that benefit at the first assignment. Do not promise that buying a small pack shortens the whole game materially.

Keep earlier scenario files available for editorial work. [Garage content](../../game/content.json) supplies v1 starting data. Import into the versioned catalogue, reconcile differences against this document, and make the published release authoritative. Do not serve the prototype's private answer keys to production clients.

