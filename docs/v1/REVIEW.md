# Build order and review checkpoints

The current task freezes the scope. Development starts at **1A**. Keep the existing Garage preview intact as a reference. Review builds are independent of live credentials. Real identity, database writes, paid orders and public scores belong to stage 4.

Run `python3 docs/v1/build_review.py` from the repository root to generate `Lab-Life-Review.html`. Open it locally to compare staffing costs, adjust trial cash grants and export review notes. Edits stay in the browser where supported. Export before switching devices or clearing storage. The worksheet cannot modify the repo or any live offer.

## How to iterate

1. Give each checkpoint its own short branch, preview URL or downloadable local build, versioned sample save and small change log. Keep the last accepted build accessible.
2. Supply a resettable scenario picker, a test clock, one normal path and one failure path. For each checkpoint record the build, reviewer, accepted elements, requested edits, owner and a repeatable check. Exclude these controls and test data from release bundles.
3. Demonstrate one checkpoint at a time. Reviewers can mark each item **Keep**, **Change** or **Defer** and attach a note. Revise the same checkpoint until accepted before moving into dependent work. Do not treat silence as acceptance.
4. Save decisions in the repo with the new build and recheck previously accepted flows. A change to pacing reopens the relevant gameplay test, without reopening unrelated graphics or rewrites.
5. Keep a single game engine behind interfaces for identity, time, randomness, catalogue, saves, money, standings and event logging. Stages 1–3 use local fixtures. Stage 4 moves authority to the server using the same domain rules. No parallel rewrite of the game.

## 1 · Gameplay structure

| Checkpoint | Playable review | Edit here | Acceptance test |
| --- | --- | --- | --- |
| 1A · First five minutes | Start with one founder and $3,000. Play 1.1–1.5 with plain shapes, a local profile and provisional text. Pick a strategy, book one of three routes, pause, pitch, resume and add one helper. | Click count, first job length, cost clarity, free route, first staffing decision | After 1.1 compare the 85-second 1.2 founder job with a 68-second assisted job. A busy founder cannot pitch. A delegated job continues while pitching. Reload and collect once. |
| 1B · Staff and money | Simulate hires, AI licences, roster conflicts, a worker exit, late helpers, zero cash and four pretend purchases. Include a late-stage fixture with five unlocked helpers. | Speed curve, fees, availability, incident recovery and pack value | A fresh 60-minute founder job reaches six minutes at maximum. Double booking, rerolls and free duplicates fail. Free play remains viable. No Stripe requests. |
| 1C · Whole loop | Play all ten stage shells with placeholder outcomes. Run all five founder activities, concurrent 4 and 5, evidence gates, the ending, replay and private sample standings. | Branches, difficulty, retention, recovery and ranking | Approval requires every prerequisite. Paid cash use affects board eligibility. A no-purchase run can win. Skip time with the test clock only. |

## 2 · UI and graphics

| Checkpoint | Review | Acceptance test |
| --- | --- | --- |
| 2A · Interaction layout | Greyscale mobile screens for preview, sign-in, founder setup, HQ, Roadmap, Resources, Action, store and standings. | One tap into each available activity. Four footer tabs only. Tap a worker to adjust the team and see the exact fee and revised deadline. Test 320, 390 and 430 px widths. |
| 2B · Visual language | Approve a single finished garage scene and one incident card before producing the remaining assets. | One human founder, no pre-populated campus. Clearly distinguish employees from AI tools. Full-screen centered cards have a readable title and outcome. |
| 2C · Animation | Add lab, clinic and trial-office progression, animated jobs, reactions, minigames and optional sharing. | The job state matches the animation. No interruption over a question. Reduced motion, keyboard and tap alternatives work. Review cold load from a mobile shared link. |

## 3 · Content

| Checkpoint | Review | Acceptance test |
| --- | --- | --- |
| 3A · Editorial sample | One early and one late decision, a study, a wrong answer, a worker incident and an approval card. | Non-specialists can explain the choice. Keep the evidence serious. Direct jokes at management, incentives and overclaiming. |
| 3B · Campaign | Review 1–2, then 3–6, then 7–10 in separate batches. Attach a content diff and deep links to examples. | Cover 34 decisions and 24 optional reports. Every decision reflects relevant history, includes a free route and has exactly three execution quotes. Check all unlocks and holds. |
| 3C · Variety and balance | Five activity pools, contextual questions, fictional firms, cards, incidents, leaderboard copy and store copy. | Dry-run prices, earned cash, pacing, retries and every reward. No real company names in satire. No public identity or purchase details in share cards. Freeze a first release candidate. |

## 4 · Backend and database

| Checkpoint | Review | Acceptance test |
| --- | --- | --- |
| 4A · Accounts and saves | Private staging database, managed X/Google/email sign-in, profile, release import and resumable saves. | Test X's iOS and Android browsers, denied consent, email fallback, a changed handle and two devices. A single account retains its run. |
| 4B · Authoritative simulation | Server-side assignments, timers, roster locks, evidence, outbox, editorial publish and rollback. | Replay the stage 1 fixture suite against the API. Concurrent tabs cannot alter earned balances, speed or awards twice. A pinned save survives a new release. |
| 4C · Commerce and ranking | Stripe test mode, paid wallet and reconciliations, opt-in telemetry, opt-in boards and moderation. | Test four prices, delayed and duplicate events, refunds, assisted eligibility, ties, hidden handles, opt-out and deletion. Never publish test scores. |
| 4D · Launch review | Closed beta on real phones, retention and payment reports, operational alerts, restore rehearsal and release checklist. | Verify a full free run, no outstanding payment discrepancies, rollback and opt-out. Enable external features separately only after their launch checks. |

## Decision record template

| Build / checkpoint | Review link | Keep | Change | Defer | Owner / next check | Status |
| --- | --- | --- | --- | --- | --- | --- |
| 1A | Pending | | | | First playable loop | Ready to build |

Start provider enrollment and reserve redirect domains in parallel if lead times warrant it. No frontend review requires a production account. Each acceptance test is a future delivery requirement, separate from the design checks shipped with this scope.

