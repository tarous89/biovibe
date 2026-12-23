# Staffing, acceleration and fair competition

[Balance data](balance.json) is the editable seed for the planned version. The four USD prices and the 90% total time-reduction ceiling are fixed requirements. Cash grants, fees, milestones, number of slots and the intermediate curve are initial tuning values for review 1B. No cash pack grants an exclusive resource.

## Buying time through staffing

Keep the three primary quotes. A player can start immediately with the lead alone. A compact **Add help** control on the same quote or active job opens available employees and AI licences in Resources. Select helpers, compare old and new finish times, review the one-time incremental fee, and confirm once. Show a lock reason and next unlock for unavailable choices. No separate store for seconds. Show occupied helpers and the job they support on HQ.

- **Employees** are recruited through the existing swipe flow. A hire can lead or assist one job at a time. An idle hire can be released. The founder can lead, never assist. A lead remains responsible for incidents. A supporting employee does not generate a second incident roll.
- **AI agents** are company licences purchased in Resources with game cash. Paper Reader unlocks after 1.1 at $350, Data Checker after 1.5 at $1,400, Dossier Assistant after 3.3 at $7,500. Each provides a single reusable instance. Existing AI-assisted lead quotes include a contracted analyst and do not silently consume an owned licence. AI cannot make a scientific decision, alter evidence or remove a review.
- **Capacity** is one helper per job after 1.1, two after 1.5, three after 2.5, four after 3.3, five after 6.3. Up to three employees and three AI licences exist in the roster. A lead cannot also occupy a helper slot. Reserve each instance globally across a company's open jobs. Concurrency is a real choice, especially during parallel stages 4 and 5.
- **Cost** per job is 8% of its published base fee per employee and 10% per agent, rounded up individually to whole game dollars. The lead cost and retainer are separate. No extra hype discount on assistance. Mid-job additions are prorated by the unfinished work fraction. Display the exact total and net seconds saved, including any rounding. Reject an addition saving less than one displayed second or exceeding capacity. Both earned and purchased cash work identically.
- An accepted helper stays with that job until work ends. Pausing and incidents retain reservations. No passive fees. Release helpers when work reaches 100%, even if a separate evidence question remains. A paid licence stays in this company. Explicitly disclose before restart that only unspent purchased cash carries over.

## Scheduling contract

Let B be the original unassisted founder duration. Let F be the quoted lead time factor, after applying unassisted floors of 0.58 and 0.67 in stages 1 and 2. Later stages use the catalogue factor. For N helpers, use the reduction below. F is locked before helper additions.

| Additional people or agents | Reduction from lead time before cap | Fresh 60-minute founder job |
| ---: | ---: | ---: |
| 0 | 0% | 60 min |
| 1 | 20% | 48 min |
| 2 | 40% | 36 min |
| 3 | 60% | 24 min |
| 4 | 75% | 15 min |
| 5 | 90% | 6 min |

```text
effectiveFactor = max(0.10, F × (1 − reduction[N]))
fullDuration = B × effectiveFactor
secondsLeft = ceil((1 − completedFraction) × fullDuration)
newHelperFee = ceil(baseFee × helperRate × (1 − completedFraction))
```

A faster lead can reach the limit with fewer helpers. A 0.28 lead with three helpers takes 11.2% of base time. A fourth reaches 10%, and a fifth is disabled. Never stack reductions past the floor. Five helpers on a founder job make the rate ten times as fast. This saves at most 90% of the original work time. Costs, delays, assessment waits and interruptions are separate.

At each change, reconcile due events and advance completed work under the **old** rate up to server time. Use fixed-point fractions or rational arithmetic, ceiling only at the quoted deadline. Do not lose partial work each time a player opens HQ. Recompute the outstanding 55% checkpoint from work completed, not elapsed wall time. Resolve a checkpoint before accepting a simultaneous addition. A processed checkpoint stays processed. No new roll, early payout, or retroactive shortening of completed work. Freeze progress during a pause, incident or mandatory review. Additions are allowed only while running or in the initial quote. A free handover keeps existing progress, lead speed and helpers. An accepted replacement may change the lead factor prospectively, subject to the same floor and original risk history.

**Review example.** At minute 30 of an originally 60-minute founder task with no prior assistance, adding five available helpers leaves three minutes of work. With a $2,500 base fee and three employees plus two AI agents, the charge is $550. Total elapsed work time is 33 minutes. The 55% checkpoint moves to 18 seconds after acceptance. An unresolved interruption can still delay completion.

## Leaderboard

Put **Leaderboard** beside achievements on Roadmap and offer it on the approval card. No fifth footer tab. Rank completed runs by elapsed server time from incorporation to the recorded approval event, including offline time, pauses, holds and time spent making decisions. An automatic finish uses its actual due timestamp even if the worker wakes later. Required human reviews use the acceptance timestamp. Split by campaign and competitive ruleset. Change the ruleset whenever speed, economy, prerequisites or answer difficulty change.

- **Bootstrapped** is the default board. Only runs with zero purchased cash debited are eligible. Hiring five helpers with earned funds remains valid. Merely buying cash or bringing an unused paid balance into a run never disqualifies it.
- **Open** accepts every eligible completion. Spending bought cash permanently removes the current run from Bootstrapped, including after a refund. Before the first such debit show the amount and consequence. Allow cancellation and an earned-only spending lock. The user can retry in a fresh company. Open entries do not identify who paid.
- Private personal bests work without publication. Joining a public board requires explicit opt-in and a confirmed alias. Default to an autogenerated alias. Prefill an X handle only if requested. No automatic social link, photo, external identifier or verified badge. Do not publicly show founder age, spending, purchases, cash, email or provider. Include report, moderation, alias change, hide and account-deletion paths.
- Show the top 100 plus the caller's own position. Use one best valid completion per player per board. Equal millisecond durations share a competition rank (1, 1, 3). Order equal rows deterministically by finish timestamp then stable entry ID. Display rank, alias, elapsed time and optional approved portrait. Share a result only when requested. A withdrawal removes all public rows and invalidates caches. A newly enabled profile does not publish old runs without selection.
- Only server-issued results count. Exclude sandbox, debug time, migrated preview saves and administratively modified runs. Verify all mandatory awards and chronological plausibility. Quarantine questionable results for review. Never reward rank with cash, financial prizes or scientific wins. Separate public board consent from optional analytics consent.

## API and storage delta

- POST /v1/companies/{id}/quotes accepts optional helper instance IDs per lead slot. Each of three offers includes eligible slots, chosen IDs, itemized charges, cash source split, work saved, deadlines and board impact. Reservations begin at commitment only. The first spend involving purchased cash requires explicit confirmation bound to that quote and split. Apply this to research, licences, hires and every spend action too.
- POST /v1/companies/{id}/support-quotes accepts jobId, revision and additions. A short-lived support quote freezes the requested set, fee ceiling, current progress and saved time. The server recomputes from current progress on acceptance. Never charge above the approved fee. Refresh if an incident, deadline, paid-cash split, lock or changed job revision invalidates it.
- Commands **licenseAgent** and **addSupport** use the same idempotency, ledger and revision transaction as assign. Store purchasable resources in inventory. Reserve leads, support and occupied report reviewers in resource_reservation. Release previous reservations before replacing a lead. Keep immutable staffing_change records. Every availability check and balance update must share the same transaction. Retrying never charges twice.
- GET /v1/standings?campaign=01&ruleset=v1&track=bootstrapped returns the top 100 and caller position. PATCH /v1/me/board-profile changes alias, consent or visibility. POST /v1/companies/{id}/publish-result accepts selected tracks and checks ownership and qualification. DELETE /v1/companies/{id}/published-result withdraws it. POST /v1/standings/{entryId}/report enters moderation. No endpoint accepts a claimed rank, finish time or eligibility from the browser.
- Ledger entries debiting paid_cash for gameplay must reference the consuming company and use the game_spend kind. Set the sticky first-paid-spend timestamp atomically. Derive board eligibility from the authoritative ledger and result, with a second check at publication. Keep the board views private to the API. Suppress every row for a hidden or deleted profile, including cached pages.
- Telemetry adds helper impression, helper addition, cap reached, blocked assignment, roster conflict, board opened, publish confirmed and result withdrawn. Capture count, role, time saved and fees for opted-in sessions. No alias, raw handle, payment identity or login token in analytics.

