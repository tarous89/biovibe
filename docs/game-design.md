# Game design principles

The [v1 build brief](v1/README.md) takes precedence. [App flows](v1/APP.md) and [backend contracts](v1/BACKEND.md) define the proposed commercial version. Legacy workbook amounts and shop items are historical.

## The fantasy

You run a small biotech with one asset. The goal is approval for a defined use. An expensive background, a full investor calendar and a famous adviser make work easier to finance. None of them changes what the results show.

The core decision is whether to spend your remaining cash on a faster team or do the work yourself and lose time you could spend fundraising. A free route must always exist for a broke founder to recover.

## A session on a phone

1. Open on the next meaningful decision. Show cash, hype, the next decay tick and the founder’s availability.
2. Present a short, serious evidence brief with enough context to choose. Show how earlier commitments affect the options.
3. Choose a strategy, then book one of exactly three execution routes per job. Show cost, time, supervision and possible disruptions before confirmation.
4. While work runs, pitch an investor, network, market, do research or recruit. When the founder works on a development task, pause it before starting a founder action.
5. Read the actual findings. Ask the player what the evidence supports. Explain mistakes and allow a free retry.
6. Award the milestone, apply its unlocks and save a replayable event. Show which decision or action is now possible.

The first useful decision should happen within a minute. Introduce a hire, a pitch and an interruption before the first long wait. Campaign 01 targets 5–10 minutes for research strategy and 15–30 minutes for discovery. These are execution times before assigning extra helpers. Reading, decisions, fundraising and interruptions add time.

## Onboarding and economy

Start with $3,000 and zero hype before city, education and IP choices. Let players compare the full opening balance before they commit. The introductory biography is flavor. The city changes the monthly forecast and initial hype. Education buys initial visibility. IP changes the starting question, setup cost and hype. A founder with target rights still needs a modality. A platform founder needs a target. A small molecule start is available without an IP purchase.

Keep two balances, **cash and hype**. Time advances offline. Milestones, staff availability, achievements and cards are persistent state. There is no separate credibility, influence or founder energy meter.

| Hype | Booking discount | Pitch bonus |
| --- | ---: | ---: |
| 0–10 | 0% | 0% |
| 11–25 | 5% | 10% |
| 26–50 | 10% | 25% |
| 51–75 | 20% | 50% |
| 76–90 | 30% | 75% |
| 91–100 | 40% | 100% |

- Lose one point every four hours from incorporation, floored at zero. Gains never reset the clock. Process completions before decay on a tie.
- Quote new work at current terms. Lock the lead cost and rate at booking. Adding employees or AI agents can shorten the remaining work, with total savings capped at 90% of solo founder time. A later publicity event cannot reprice work in progress.
- Hype may come from onboarding, milestones, a hire, a pitch, publicity or a card. Trendy Tech is a temporary card. Repetition should have diminishing returns.
- Show a price breakdown. An earlier choice can make a later job more expensive or more prone to a contractor incident. A provider can affect delivery speed or disruption risk. The same evidence must lead to the same scientific conclusion regardless of spending.
- Use upfront retainers and per-job rates. Display monthly spend as a forecast. Pause only the affected task at a checkpoint. Preserve work and the original incident on cancellation or reassignment. Do not penalize a returning player for failing to tap while asleep.

## People, tools and founder activities

Use one roster. Put compatible and affordable entries first, with locked entries revealing the precise badge or card that opens access. Unlock a useful team before its first required assignment. A one-use early hire may fill a compatible slot. Keep prerequisites intact.

| Choice | How it feels during play |
| --- | --- |
| Founder | Saves the fee but blocks simultaneous founder actions. |
| Intern | Stops for review at 25% and 75%, with a possible extra checkpoint. |
| PhD student | A departure can interrupt delivery. Show warning and replacement options. |
| AI agent | A plausible citation can require verification. A librarian reduces the delay. |
| CRO or consultant | A scope change forces a concrete time-versus-fee choice. |
| Premium team | Faster progress still leaves a possibility of handoff problems. |

Keep all five founder activities visible. The first in-game marketing challenge and a pitch are free. Public sharing is optional. Networking and repeated marketing cost game cash. Research charges once per report with free retries. Candidate browsing is free. Every completed action produces a card, often a useless but memorable observation. An extra press release cannot establish efficacy.

### Investors

Separate identity from economic slot. A recurring fictional firm inherits its slot’s cap, minimum progress, hype threshold and timing. A pitch uses the available opportunity. New milestones, compatible introductions or a fresh all-time hype threshold can reactivate it. A new stage resets the round. Track used room so repeat introductions cannot create unlimited cash.

Show the smaller of the firm and progression caps, then the expected check and remaining room. At zero available contacts, offer a fresh small community backer for a free pitch. Never imply that payment is the only way forward.

## Mobile interface and sharing

Use portrait layouts first. The game has four main destinations. The campaign reader’s extra tabs serve content review.

- **HQ** shows balances, availability, deadlines, alerts and the next decision.
- **Roadmap** shows dependencies, active work, parallel branches and opt-in leaderboards. Both nonclinical and manufacturing work must finish before the submission gate.
- **Resources** combines people, tools, providers and compatible cards.
- **Action** opens the five activities and holds wildcards. The expandable feed lives in HQ, and achievements live on the Roadmap.

Use seconds for short tasks, minutes for medium ones and hours for long ones. Aim for 48-pixel tap targets. Avoid hover-only help and color-only distinctions. Respect reduced motion. Show one offline summary with the next blocker instead of replaying every interruption.

Routine updates stay in the feed. A decision can open a dismissible sheet. Major milestones get a full-screen moment. Store the original result, employer, amount, time and choice with the event. Replaying a card must never reroll or charge anything. Offer a deliberate share action with a fiction label. Omit receipts and personal information.

## Monetization and trust

Sell only game cash via one-time Stripe Checkout. Preserve a free route to the end. The store cannot sell seconds, hype, scientific findings, paid draws or skipped choices. See the [four cash packages](v1/APP.md#store) and [team and ranking rules](v1/TEAMS.md).

The production service should reconcile server time on resume, reject duplicate state transitions and credit a payment receipt only once. The saved previews do not operate real payments or accounts.

## Playtest questions

- Can a new player explain why paying an intern might be cheaper than doing the work personally?
- Does the first interruption produce a useful decision and a clear way to recover?
- Can the most expensive starting profile progress using cheaper contracts and ordinary investors?
- Do the late-stage caps leave enough scarcity to make a faster quote a meaningful choice?
- Will someone return after the first long wait, and did they understand what would happen offline?

The [design workbook](Biotech-Founder-Design.html) includes the original scenarios and baseline funding stress test. Its modeled results are not observations from live players.
