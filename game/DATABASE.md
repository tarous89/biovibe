# Content and playtest database

## Scope

The server runs SQLite locally with foreign keys, WAL and one writer transaction per publication or receipt. See [schema.sql](schema.sql). **Live now** are the content catalogue, immutable snapshots, release pointer, event ingestion and SQL views. Browser storage owns gameplay in this prototype. The normalized gameplay tables are executable DDL for the next backend. They are intentionally empty in this playtest. Analytics is observational, never proof of money, entitlement or publication.

## Editing the game

Run `python3 game/server.py init`. The initial import reads [content.json](content.json) once. A collection sets its shape. Each definition has a collection kind, stable reference, sort order and typed JSON payload. Jobs use IDs such as 1.1, levels use 1 through 10, object entries use their property names. Other arrays use zero-based indexes. The default DB is game/playtest.sqlite. Set GAME_DB for a separate experiment.

Example SQL for a draft in a disposable database

```sql
BEGIN;
UPDATE definition SET body='2400' WHERE kind='rules' AND ref='cash';
UPDATE definition SET body=json_set(body,'$.seconds',55,'$.choice[2]','Start in one clinic')
 WHERE kind='jobs' AND ref='1.1';
INSERT INTO definition VALUES('events','queue',50,
 '{"title":"Your slot is gone.","copy":"A bigger company paid on time.","fix":"Rebook","delay":12}');
INSERT INTO definition VALUES('workers','analyst',50,
 '{"name":"Remote analyst","cost":0.6,"factor":0.5,"risk":8,"riskText":"Queue","event":"queue","icon":1}');
UPDATE definition SET body=json_set(body,'$.routes[2]','analyst')
 WHERE kind='jobs' AND ref='1.1';
SELECT * FROM assignment_options WHERE task='1.1';
COMMIT;
```

Run `python3 game/server.py publish` with the same GAME_DB. This validates key references, assembles one public JSON document, stores its content hash and atomically switches the live row. A failed publish leaves the last version live. To roll back, set live.version to a prior release.id in one transaction. Draft edits are separate and will reappear if republished. Keep a versioned seed export in source control for accepted balance changes.

On boot the server responds to one GET for content.json with an ETag and revalidation. A matching version gets 304. Gameplay uses the in-memory document with no database round trips per click. Images and fonts load separately. Static HTML uses its embedded seed. A tab retains its release until reload. Each release has its own local save, so a new release starts a separate run. For live accounts retain a run's original release until completion or migrate with a tested ID mapping. Cache public content by release and locale. Keep secrets, server rolls, private profiles and authoritative reward calculations out of the public bundle.

## Catalogue contract

| Collection | Fields and meaning |
| --- | --- |
| levels | Ordered id, name, short map name, requires array, completionHype, fundCap, choiceFee. Earlier IDs only in prerequisites. Levels 4 and 5 share prerequisite 3. Level 6 waits for both. |
| jobs | id, stage, title, role, base cost, seconds, three routes, choice text, clue IDs, bonus wildcard and hype per branch. Stored order within a level determines the next task. |
| jobs.choice | Indexes 0–6 hold question, context, lean name, lean detail, funded name, funded detail and milestone punchline. The renderer fills the supported lead, backup, target and starting-IP tokens. |
| workers | Key, name, duration factor, cost factor, incident chance in percent, risk text, icon index and event link. Founder occupies slot zero. Hire replaces slot one. Choose a third specialist or tool in slot two. |
| events | Incident title, copy, fix label and extra seconds. A single risk roll lives with the job. The quit handler also releases the hire. |
| config | Three ordered menus for education, city and IP. Each entry holds display name, upfront price, starting hype, helper text. Keep citySpend aligned. |
| staff | Swipe candidates with name, role, retainer, legacy duration, risk summary, quote and explanation. Match hire0–2 for actual per-job speed and risk. |
| studies, reportClues | Stage, name, price, hype, observations, question, best answer, distractor, satire, explanation. One contextual clue per study at the same index. Answers shuffle on display. |
| G, Q | Activity title and metadata plus question pools. Networking entries alternate options with their own wrong feedback. Other pools hold prompt, answer, distractor, joke and explanation. The first stored answer is correct. |
| badgePeople, wordsNew | Memory-game guest list and pairs of misleading and supportable marketing phrases. |
| cards | Label, effect copy, satire, portrait. Effects use known engine IDs for intros, delay protection, hire discounts, trend, cash, hype and free networking. |
| investors, hypeBands | Investor names, cap, unlock milestone or hype, reward and line. Hype bands set staff discount and fundraising bonus. |
| rules | Starting cash/persona, decay, spend forecasts, entry fees, pitch factors, study discount and cap, backup surcharge, risk timing, hire discounts, grants, card hype, marketing and game rotation. |
| activities, stories, copy | Activity names, reusable narrative lines and interface labels. |

Add a level by appending a contiguous level id, valid earlier prerequisites, a positive fee cap and at least one uniquely keyed job with routes. Additional levels appear below the ten-node illustrated map. Append reports and clues together. Add a worker and incident together and reference the worker in a job. New entries using existing mechanics load from data. New gesture types, new effect operators, arbitrary branching scripts, the fixed map geometry, some presentation strings and portrait files still require code or assets. Do not execute code from data. Treat catalogue writes as trusted editorial operations. Add role-gated editing, preview diffs, schema-version checks, automated visual snapshots and a separate approval role before opening an editor to other users.

## Durable runtime contract

| Record | Purpose |
| --- | --- |
| game_run | Run version, revision counter, setup and preferences, active state and decay watermark. Keep identity separate from telemetry. |
| command | Idempotent request per run with expected revision, action verb, target, request and result. Includes setup edits, purchases, redirects, pause, resolve and choices. |
| ledger | Signed entries with cause and nonnegative balances per command. Use integer game dollars and integer hype. Charge once on assignment, never on a retry. |
| inventory | Each hired worker, held or active card, tool, investor round and protection. Track available, reserved, paused, spent or expired status. |
| work | Task, choice, owner, frozen quote, deadlines, risk draw and status. Unique live locks prevent two simultaneous jobs on the same executor or stage. |
| attempt, response | Every game, paid study, question, offered order, chosen answer, time, score, outcome and retry. A paid report remains resumable. |
| unlock, feed | Unique earned milestone, study, badge or new privilege. Preserve each rendered event with a source and seen state for later replay. |
| share_intent | Consent, revocation, source, channel, state and unique external post ID. No credentials in this table. |

For a hosted game, authenticate the run owner and begin a write transaction. Replay existing request IDs. Reject stale revisions. Advance due jobs against server time, validate prerequisites and available funds, lock the worker, snapshot the offer and make the ledger entries. Persist work, feed, unlocks and revised balances atomically. Return the resulting revision and enqueue analytics after commit. Reconcile scheduled jobs on both worker wake-up and player return. Restrict campaign reads to the public projection. Keep test and live event stores separate. A paid store additionally needs provider receipt verification, a unique provider transaction ID, entitlement and refund journals before enabling purchases.

## Understanding exits

Tracking starts when the player enables Playtest data. Missing consent means there is no record, including the earliest onboarding exits. To measure that first screen, recruit consenting testers before the session and report consent coverage separately.

- Log session start, screen/modal views, tab visibility, form change type, button actions, draft choices, offer exposure, job starts, pauses, incidents, fixes, completion, quiz attempts, swipes, pitch timing, post editing, recruitment, research, retries, share attempts and settings. The click dispatcher captures previous and next context, task, question, balance deltas, selected action and correctness. Job events add worker, branch, risk, time and quote. Never infer a verified post from a click.
- The queue is capped at 1,200 records, delivered in batches of 40 with session and sequence deduplication. Retain the queue on failure and flush periodically and on visibility changes. Offline HTML stays local. A server accepts an allowlist of fields. Names, ages, profile values, free text, public posts, IP addresses and browser fingerprints are excluded. Purge after 30 days at startup and ingestion. Clearing the queue does not remove prior server records.
- Run `python3 game/server.py report` to see the funnel, quiet runs and first research answers. Compare by release and milestone, counting runs once. Use assignment impressions as the denominator for start rate. Compare worker uptake by offer cost versus cash and incident recovery by worker. Compare research wrong-answer rates on first attempts. Exclude preview-only opens when estimating the active funnel.
- A quiet run is a candidate for investigation after 24 hours with no active unfinished job. Check paused and incident-stalled runs separately. A job can finish while the browser is closed and is only reconciled on return. Do not label every missing completion as churn. Filter completed runs and old test builds before reporting retention.

Example analysis of worker choices

```sql
SELECT version, task, worker,
 sum(action IN ('offer_0','offer_1','offer_2')) AS impressions,
 sum(action='job_start') AS starts,
 sum(action='job_issue') AS incidents,
 sum(action='job_fix') AS recoveries
FROM activity WHERE worker<>'' GROUP BY version,task,worker;
```

Before public rollout add authenticated ingestion, rate limits, privacy notice and deletion controls, clock-skew handling, server-side completion events, monitoring of rejected batches, retention jobs, and event-version compatibility tests.

