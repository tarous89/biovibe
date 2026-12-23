# Lab Life · commercial mobile web v1

**Final scope for implementation, 23 December 2026.** This is the build brief for BioVibe. It supersedes conflicting prototype and workbook rules. The [Garage playtest](../../game/README.md) remains runnable as a separate prototype. Nothing in this directory enables real accounts or charges.

- [App screens, decisions and playtests](APP.md)
- [Backend, HTTP contracts, content administration and operations](BACKEND.md)
- [Relational schema](schema.sql) and [repeatable constraint and pacing checks](check_scope.py)
- [Comparable games and technical sources](REFERENCES.md)

## Final v1 decisions

Start development at **[1A · First five minutes](REVIEW.md)**. The existing Garage playtest is a reference. Keep it usable while each new checkpoint is reviewed. The order below governs implementation even though the backend contracts are written now.

| Stage | What the reviewer receives | Gate |
| --- | --- | --- |
| 1 · Gameplay structure | Playable local loops with simple shapes, time controls, resource contention, provisional content, simulated purchases and rankings | Validate pacing, economics, recovery and a complete run |
| 2 · UI and graphics | Phone layouts, visual sample, final art and animation in sequence | Approve interactions before producing all assets |
| 3 · Content | Editorial sample, three campaign batches, question sets and balance pass | Verify science, jokes, consequences and costs in the approved screens |
| 4 · Backend and database | Staging accounts, cloud saves, authoritative simulation, editorial tools, commerce, public scores and launch rehearsal | Test consistency, live-service failure paths and rollback before launch |

The [review sequence](REVIEW.md) defines individual demos, versioning and acceptance tests. The [team and leaderboard contract](TEAMS.md) takes precedence on acceleration, eligibility and staffing. The [editable balance file](balance.json) supplies launch tuning defaults.

- Open one optional no-account preview. Sign in before the first saved turn. Show X first for X traffic, Google first for supported standard browsers elsewhere, and email code access throughout. An X handle is an editable suggestion. Public display requires separate consent.
- Start in a garage with $3,000 in game cash, zero hype, no hires, AI licences or wildcards. Retain four tabs, ten stages, 34 mandatory choices, 24 optional reports and five founder activities.
- Stripe sells game cash at US$4.99, US$9.99, US$19.99 and US$49.99. Buy resources with earned or purchased cash. Assigning additional people and agents shortens remaining work. Maximum total reduction is 90% against founder time. No purchasable seconds, direct hype, scientific outcomes or paid-only resources.
- Include two opt-in fastest-approval leaderboards under Roadmap. Bootstrapped accepts runs without paid cash expenditure. Open accepts all qualifying runs. Private personal bests remain available.
- Preserve the earlier access, recovery, replay, editorial, analytics and monetization safeguards. Defer guest migration, native apps, automatic social posting, financial prizes, additional disease campaigns and multiplayer.

Cash quantities, helper rates, unlock thresholds, leaderboard tie rules and suggested provider stack are initial implementation defaults for review. The four price points, staffing mechanism, reduction ceiling and review order are requirements.

## Baseline checks

Run `python3 docs/v1/check_scope.py` from the repository root. The script exercises relational invariants on SQLite, reads the actual Garage content and compares 1,000 deterministic trials per execution policy. It does not test a PostgreSQL deployment, simulate conversion, or predict human retention.

A founder doing all 34 basic jobs sequentially needs 144,070 scheduled seconds (40h 01m 10s). In the no-fundraising stress test a $3,000 founder favoring specialists can cover just five paid bookings, then falls back to self-work. Total time saved averages under five minutes across the whole run. This baseline excludes the new helper system. Show the value of delegating the first job and the projected time saved by adding help. The tests separately verify the acceleration ceiling, pack prices and leaderboard rules.

Keep earlier scenario files available for editorial work. [Garage content](../../game/content.json) supplies v1 starting data. Import into the versioned catalogue, reconcile differences against this document, and make the published release authoritative. Do not serve the prototype's private answer keys to production clients.

