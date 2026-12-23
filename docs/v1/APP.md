# Mobile product and interaction specification

## The first minute

A link shared on X lands on a live garage scene with the line **You have $3,000. Your first hire wants $420.** Show **Start a company**, **Try one decision** and a quiet **Sign in** for returning players. Load the first scene and controls immediately, then fetch the remaining art. The illustrated shell should fit 320–430 CSS-pixel screens, with comfortable 48-pixel controls, clear focus indicators, safe-area padding and vertical scrolling at larger text sizes.

1. The optional preview is a single static scenario. “Two clinics share a waiting list. One reports 80 eligible people, the other 60. What goes in the forecast?” Let the player choose “140 customers” or “A range until we check overlap.” A wrong answer gets “You sold two subscriptions to the same insomnia patient. Neither helped them sleep.” Explain the overlap, then offer **Start my company**. Do not create a guest run, award hype, or transfer the answer into the paid study. Use a different question in the actual study for preview visitors.
2. Before starting a campaign or resuming a signed-out save, offer **Continue with X**, **Continue with Google** and **Email me a code**. On a shared X link, surface X first, with email clearly visible. On other supported browsers lead with Google. Include terms, privacy, a change-email action, resend cooldown and expired-code recovery. Use the same entry for new and existing accounts. In embedded browsers where a provider cannot complete a redirect, keep email available and offer **Open in browser**. Hide embedded Google sign-in in unsupported webviews. Never report success based solely on a redirect.
3. New player sees the nine human portraits, fictional name, character age and gender. Preselect a playable founder. After verified X authorization offer **Use @handle** to fill an editable name. Keep a fictional name if declined. Public standings require a separate alias confirmation. These are cosmetic. The age field describes the character only. Then show education, city and starting IP in the existing order with cost, remaining funds and hype previews. Default to self-taught, Kraków and small molecule. Incorporation cannot spend more than the $3,000 grant. The full balance is visible before acceptance. A returning player goes directly to HQ.
4. Highlight one opening question and reveal costs only after a strategy choice. A basic approach has a free founder route. The funded strategy adds $600 before discounts. On 1.1 the $420 specialist or $160 AI-assisted review frees the founder. While it runs, present one useful suggestion, **Pitch a backer**. If self-assigned, show **Pause & pitch** with progress retained.
5. The first return shows one summary of completed work, the most urgent issue and the next decision. Avoid a chain of popups.

### Sign-in experiment

Default to the above preview plus sign-in before the first saved turn. A clean comparison is A, direct sign-in from the landing screen, versus B, the same screen with the optional preview. Keep the same sign-in gate, provider order within each source and traffic mix. This measures the preview only. If sign-in remains the largest measured loss, test C separately with a single provisional milestone and account linking before 1.2. C requires short-lived server state, an explicit choice when an account already owns a run, and no purchases before authentication.

For consented first-time eligible visitors, randomize by stable first-party visit key. Keep each variant fixed, record exposure once, exclude staff and bots and report consent coverage. Primary metric is a signed-in first milestone completed within 24 hours per unique eligible landing. Compare next-day returns per landing, sign-in failure by browser, seven-day net receipts per landing and duplicate saves. A provisional definition of substantial is at least 10% relative lift with a 95% confidence interval excluding zero, no meaningful loss of next-day returns or revenue and no lost saves. Set sample size after measuring baseline, cover at least two full weeks and wait for cohorts to mature. Low traffic means inconclusive. Keep the simpler gate if evidence is weak.

## Navigation

Persistent header shows the selected portrait, game cash, hype with the next decay tick and alerts. Tapping the portrait opens settings. Cash opens Books. No extra permanent meters. Keep all four tabs accessible while work runs.

| Destination | First view | Tap or gesture |
| --- | --- | --- |
| HQ | Garage, founder, actual hires and active contractors, clocks, one decision and latest event | Tap a person or tool to inspect progress, issue, previous result, pause or resume. Tap the garage for Books, raised funds, spending and cash forecast. Expand feed by date. |
| Roadmap | Ten connected stages, locks, active work, last achievement and Leaderboard | Current node opens the decision immediately. Locked nodes explain the prerequisite and allow a free preview. Finished nodes show prior decisions and reports. Both 4 and 5 gate 6. |
| Resources | One list of people, tools, providers and locks with fee, time, availability, issue and next unlock | Hire an employee, license an AI agent, assign help to running work, resolve a hold or replay a result. No unused staff wandering around HQ. |
| Action | Research plus four activity icons, entry cost and available cards | Tap once to enter the stage-appropriate challenge. If the founder is busy, offer to pause first. No additional launcher or duplicate buttons. |

**Cards.** Center one animated card over a full-viewport backdrop. Use a human portrait, large headline, one joke, a concrete outcome and the needed action. Scientific facts remain literal. On a replay show only close and share options. Preserve focus and Escape dismissal. A modal may scroll internally. Never replace a live answer with an unrelated completion. Queue it in the feed instead. Use native share, copy and optional X draft. Public text contains a fictional-game label and omits account identifiers, purchase history and raw profile fields.

## Decisions and capacity

Every milestone uses one question, two strategy choices and exactly three compatible execution routes. The founder, a specialist or assigned hire, and a tool or outside provider fill the slots. Quotes show total cash including strategy fee, duration, percent risk, likely obstruction, founder availability and any prerequisite. Show **Add help** inline on the same quote and on active job cards. Preview the savings and total price using [the staffing rules](TEAMS.md). Grey out unaffordable routes with the shortfall. No deduction until a valid assignment. A paid strategy may have no affordable executor. Always allow returning to the basic strategy.

| Unlock | Proposed change | Gameplay consequence |
| --- | --- | --- |
| Incorporation | Founder, first hire slot and basic contractors | Book help or forgo other activities while working. |
| 1.5 | Shared lab bench, second hire slot and specialist pool | A hire can run a project while another takes a compatible optional report review for a clue. The player still interprets the evidence. |
| 3.3 | Third hire slot, clinic and manufacturing partners | Run one job on each open branch in parallel. Each executor has one reservation. |
| 6.3 | Trial office and senior reviewers | Handle site or documentation incidents through alternative providers. |
| 10.3 | Approval card and postmortem | Review choices, elapsed time, funds raised, reports and setbacks. Archive and replay with a different starting asset. |

Show growth through the HQ scene. Avoid a separate construction currency. A hired teammate has a retainer and visible per-job fee. Let the player swap the preferred hire before quoting. Release only idle hires and explicitly disclose lost retainer. Time runs offline. One interruption roll at booking, triggered at the saved checkpoint. If Leo leaves for Pfister, offer a free handover with a delay or a compatible available replacement with its quote. Never erase completed work. Preserve progress on pauses, reassignment and reconnects. A paused employee remains reserved. A paused founder may run a founder activity but cannot accept a second development job.

**Decision memory.** Keep at least one visible consequence per stage. Clinic choice changes the later outcome discussion. Failing to retain a backup at 1.5 adds $1,400 to the later backup option. The toxicity report changes the wording at 2.3. Reconcile unresolved records at 7.3, 8.3, 9.3 and 10.2 when flagged. Correcting a discrepancy is free. More money cannot change a scientific finding. Use conditional evidence and operational interpretation of fictional reports.

## Activities and recovery

| Activity | Player action and reward |
| --- | --- |
| Fundraising | Stop an attention meter, then answer a market or business question. A missed window lowers the offer. Wrong answer gets a specific roast, explanation and retry. A signed check closes its slot. |
| Networking | Pay $75, match clinical or operational questions to people, or remember badges. Award an introduction, protection or deliberately useless card. Show its purpose before play. |
| Recruitment | Swipe or use accessible pass and shortlist buttons, then interview or check references. Browsing is free. Deduct the quoted retainer only on hire. |
| Research | Show the study price before tap. Start directly. Pay once per report, retry free and resume later. Award the study badge, clue, hype and 20 percentage points off that stage’s funded strategies per correct report. Full package covers the final strategy fee. No fee changes to booked jobs. |
| Marketing | First in-game post per stage is free. Fix the claims, catch three human readers for +2 hype once. Repeat challenges cost $100. Public sharing never gates the reward. |

**Zero balance.** A basic founder route stays available at every mandatory gate. No forced bankruptcy, idle payroll deductions, expiring purchased cash or paid recovery. The runway number is a forecast. If all investor slots close, surface a small community pitch, capped at one $500 rescue per stage for a balance under $350. No repeated income loop. If the pitch fails, allow a free retry. Later add an opt-in hard mode only after measuring the base game.

Hype stays between 0 and 100 and drops one point every four hours on the original incorporation clock. Use current Garage hype bands. Apply them only to future quotes. Keep investor firm caps and progression caps. Reopening an opportunity via a qualifying introduction or first-ever threshold crossing cannot reset that round’s remaining room. Branches 4 and 5 share one financing round. Track funds raised separately from paid cash.

**Baseline pacing.** Before optional helpers, target stage 1 at 5–10 minutes and stage 2 at 15–30 minutes of scheduled work. Clamp execution factors to a minimum of 0.58 and 0.67 respectively, rounding each job up to the nearest second. This gives 5m04s–8m40s and 15m05s–22m30s. These floors apply to the lead alone. Added helpers can take the job below the baseline. For later stages keep the existing solo durations in the first beta. Surface the next checkpoint before a long wait. Start with in-game alerts and a single offline summary. Test optional completion reminders later. No lost streaks. Keep risk and pricing meaningful when two hires reach the same speed floor.

## Store

Use **Buy more runway** as the action and **Rich In-Laws** as the shop name. Opening line “They passed on the science. They liked the wedding photos.” Always show the exact real charge, the game cash amount and a free fundraising alternative. A purchase never triggers an actual funding round, improves evidence or creates a family debt mechanic.

| One-time SKU | USD price | Initial game cash | Eligibility |
| --- | ---: | ---: | --- |
| Wedding Envelope | US$4.99 | $12,000 | Complete 1.1 |
| Family Office | US$9.99 | $32,000 | Complete 1.5 |
| The Favorite Child | US$19.99 | $75,000 | Complete 3.3 |
| Early Inheritance | US$49.99 | $210,000 | Complete 6.3 |

Prices are fixed for the initial USD launch. Quantities and unlocks are tunable in [balance.json](balance.json). At zero hype, the first free full-attention family check offers $3,000. The opening pack is four times that amount. Show what a pack can cover at today's quote. Always offer a free alternative. Never infer willingness to pay from age or balance. Show the authoritative price, currency and applicable tax before final confirmation. No pack automatically shortens any job.

Earned or purchased cash can fund AI licences, employee retainers and deployment fees. Before a first paid-cash debit disclose its leaderboard consequence and allow the player to choose earned-only spending. See [eligibility and public aliases](TEAMS.md#leaderboard).

Books exposes **Buy more runway** after eligibility. A shortfall screen offers **Do it myself**, **Raise money** and an optional store link. No automatic checkout, purchase prompts at login or fake countdowns. The user chooses a pack, reviews the total, then goes to Stripe. On return show pending, credited, cancelled or support-required status from the server. Display the single combined cash total, split earned and purchased cash in Books. Spend earned cash first. Unspent purchased cash carries over on restart. A new company’s setup uses the free grant only. No cash-out, gifting, resale or direct purchase of time, hype, results, badges or random rewards.

## Settings and acceptance

Account recovery, editable name, public alias and leaderboard consent, earned-only spending lock, sign-out, session management, save status, purchase history and support, privacy and optional telemetry controls, account deletion, sound, reduced motion, larger text, in-app alerts, concise help and confirmed restart. Restart states the earned cash and progress lost and the purchased amount retained. Account deletion is a separate verified workflow. Check a narrow phone, large text, screen reader controls, swipe alternatives, interrupted redirects, resume after a full day, low bandwidth, stale tabs and a failed save. Test a new player from a shared link through the first correct study without any prior biology knowledge.

