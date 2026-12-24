# Money

All numbers live in [balance.json](balance.json). [simulate.py](simulate.py) plays the whole game thousands of times with them. Rerun it after any change.

## How money moves

- **Every job has a study cost.** It pays for materials, labs, clinics and overheads. The only free one is 1.1. Doing the work yourself saves the labor fee, not the study cost.
- **Labor is optional.** You, a scientist, an expert or AGI can lead, with up to five AI agents. See [TEAMS.md](TEAMS.md).
- **Nothing is charged while the player is away.** No payroll timer, and hype stands still when no work is running. The cost of time appears when work has to be repeated.
- **Optional spending is blocked when it would leave the stage's own study costs unpaid.** Nobody goes broke in the first ten minutes over a report.
- **Reports cost money** and give a clue, 3 hype and 2 points less risk. A rough one gives 1 hype and 1 point more risk. The answer is still explained.

| Stage | Waiting, alone | Study cost | Reports | Round | Minimum | Maximum |
| --- | ---: | ---: | ---: | --- | ---: | ---: |
| 1 Research strategy | 4 min | $90,000 | $145,000 | Friends and family | $150,000 | $300,000 |
| 2 Discovery | 20 min | $600,000 | $160,000 | Pre-seed | $1,100,000 | $2,200,000 |
| 3 Candidate development | 1 h | $1,200,000 | $280,000 | Seed | $1,900,000 | $3,400,000 |
| 4 Preclinical | 2 h | $2,700,000 | $560,000 | Series A | $6,100,000 | $10,700,000 |
| 5 CMC and supply | 2 h | $2,700,000 | $380,000 | shares Series A | | |
| 6 Trial authorization | 3 h | $4,500,000 | $700,000 | Series A extension | $4,500,000 | $7,800,000 |
| 7 Phase I | 4.5 h | $8,500,000 | $1,250,000 | Series B | $9,200,000 | $16,200,000 |
| 8 Phase II | 6 h | $16,500,000 | $2,300,000 | Series C | $19,500,000 | $34,300,000 |
| 9 Phase III | 9 h | $33,000,000 | $4,200,000 | IPO | $37,000,000 | $65,000,000 |
| 10 Approval | 12 h | $30,000,000 | $4,000,000 | Follow-on | $24,000,000 | $42,200,000 |

## Fundraising

1. **A round opens when you reach a milestone and closes for good.** It stays open until you close it or book the last job of the stage, and then closes by itself. Series A stays open until stages 4 and 5 are both done. Players can read reports first to raise hype, then pitch.
2. **The milestone guarantees the lead investor.** That check is the minimum. A bad pitch costs pride, not the round.
3. **Hype adds seats.** A second investor joins at 20 hype, then at 40, 60 and 75. Each one adds a quarter of the gap between minimum and maximum.
4. **One pitch per seat.** A good pitch gets the full check. A missed one gets half. A networking introduction lets the player redo one missed pitch per round.
5. **Closing spends attention.** Each extra investor signed costs 5 hype in stage 1 and 9 hype from stage 2 on.
6. **Early calls.** In stage 1, an angel calls at 35 hype for $50,000, a seed fund at 45 for $75,000 and a tier-one fund at 55 for $150,000. They expect fast news in return, which adds 1, 2 and 5 points of risk. In later rounds one investor of the next round calls early at 88 hype and offers a quarter of what the four extra seats bring together, for 3 points of risk.
7. **A second drug raises less.** A milestone the company already raised on pays 50%. A new milestone pays in full.

There is no other repeatable source of cash. Grants would pay only what is missing, but they are switched off for now. See [Running out](#running-out).

## Hype

Hype runs from 0 to 100. It brings investors, access to AGI and a small [discount on new people](TEAMS.md#rules).

It fades only while work is running, and faster the higher it is: one point every 4 hours below 50, every 2 hours from 50, and every hour from 75. Faster teams therefore keep more hype. Every choice changes it. Decisions give −3 to +4, reports 1 to 3, a pitch −1 or +1, one in-game post per stage 2 or more, and finishing a stage 3 to 8. In the simulation, careful players enter most rounds from Series A extension onward with 40 to 50 hype. That means about three investors. The fifth almost always takes a lucky event or a shortcut, which is the joke.

## Running out

If the next study cost cannot be paid and the round is closed, the company is out of runway. No timer runs. The screen lists three choices in this order:

1. **Sell the asset.** A larger company buys the drug. The company keeps its name, people and badges and starts a new drug at stage 2. The price is 70% of a medium round, at least $2,500,000, and the sale costs 20 hype. Two sales per company. After that this option is gone.
2. **Close the company.** Get the ending card and start a new one.
3. **Find more runway.** Opens the store.

**Grants, switched off.** Built and live for half an hour on 24 December 2026, then kept for later by the owner. A grant pays the study costs left in this stage, rounded up to $10,000, and nothing more. The wait is 15 minutes in stage 1, 30 minutes in stage 2, 1 hour in stage 3, 2 hours in stages 4 and 5 and 3 hours in stage 6. It costs 4 hype. Two per company and none from Phase I on. `grant.maxPerCompany` in `balance.json` switches them on (2) or off (0). A grant already applied for is still paid.

## Packs

| Pack | Price | Gives | At Pre-seed | At Series B | At IPO |
| --- | ---: | --- | ---: | ---: | ---: |
| Wedding Envelope | $4.99 | 45% of a medium round | $742,500 | $5,715,000 | $22,950,000 |
| Family Office | $9.99 | One medium round | $1,650,000 | $12,700,000 | $51,000,000 |
| The Favorite Child | $19.99 | 2.2 medium rounds | $3,630,000 | $27,940,000 | $112,200,000 |
| Early Inheritance | $49.99 | 6 medium rounds | $9,900,000 | $76,200,000 | $306,000,000 |

A medium round is the lead investor plus two more with full checks. All four packs are for sale from the start. Stage 5 uses Series A. A pack bought before stage 1 is finished uses Friends and family. The amount follows the current milestone, so a pack is never worthless late in the game. Before Series A the store says that the same pack brings more later. The exact dollar and game amounts are fixed before payment.

## Simulation results

5,000 runs each. The model includes the hype and risk of every decision, report, pitch and post. *Careful* picks the supported option 92% of the time, reads every report and takes no shortcuts. *Average* picks it 72% of the time, reads 60% of reports and takes some shortcuts. *Reckless* guesses and takes most shortcuts.

| Player | Approved | Waiting | Days | Average spend |
| --- | ---: | ---: | ---: | ---: |
| Careful, free | 46% | 43 h | 2.6 | $0 |
| Average, free | 29% | 45 h | 4.5 | $0 |
| Reckless, free | 11% | 53 h | 5.3 | $0 |
| Careful, free, checks a few times a day | 46% | 43 h | 8.0 | $0 |
| Careful, free, takes every shortcut and confesses in time | 29% | 53 h | 3.4 | $0 |
| Careful, free, sells and restarts up to twice | 65% | 44 h | 3.0 | $0 |
| Average, free, sells and restarts up to twice | 43% | 48 h | 5.0 | $0 |
| Average, may buy one $9.99 pack when broke | 62% | 50 h | 5.0 | $7 |
| Average, may buy three $9.99 packs when broke | 86% | 54 h | 5.3 | $11 |
| Average, expert and 3 agents on every job | 90% | 18 h | 3.1 | $111 |
| Average, AGI and 5 agents whenever allowed | 91% | 17 h | 3.1 | $186 |

Days assume someone who checks the game all day, except in the row that says otherwise. Checking less often takes longer and costs nothing else.

What one bad event does, with the number of setbacks fixed in advance (5,000 runs each):

| What went wrong | Careful, free | Average, free | Average with one $9.99 pack |
| --- | ---: | ---: | ---: |
| Nothing | 100% | 100% | 100% |
| 1 medium | 100% | 97% | 100% |
| 2 medium | 98% | 85% | 100% |
| 3 medium | 92% | 60% | 100% |
| 1 bad | 56% | 34% | 100% |
| 1 bad and 1 medium | 42% | 20% | 98% |
| 2 bad | 3% | 1% | 67% |
| 1 dead drug | 57% | 26% | 98% |
| 1 dead drug and 1 bad | 7% | 2% | 60% |

Every skill counts for a careful player. Choosing well only 60% of the time lowers approval from about 49% to 32%, and poor pitching lowers it to 39%. Reports pay for themselves through better choices, which the model does not link: without them it stays at 49%, but only if the player still picks as well. Taking every shortcut without confessing lowers it to 4%.

**It is tight on purpose, so small changes matter.** Rounds 10% smaller drop a careful player from about 49% to 38%. Rounds 10% larger lift them to 68%. Setback odds a quarter higher give 38%, a quarter lower give 62%. Treat these as starting values and tune them with real data. The figures in this paragraph and the one above were measured with grants switched on. Without them they are up to about three points lower.

**It gets harder on purpose, a little at every stage.** A choice the evidence does not support costs 8 points of risk in stages 1 and 2 and 18 in stages 9 and 10. Waits grow from 15 seconds to 4.5 hours. Money covers less of each stage: the rounds of stages 3 and 6 were a little smaller from 24 December 2026, so the squeeze starts around stage 3 and no longer lets go in stage 6.

**Hurrying is a choice, not a cheat code.** `node app/bot.js` can also play somebody who always books the fastest team they can pay for. With 300 companies each, before grants a careful player who always hurries reached approval 14% of the time, against 55% for one who does the work. One in four of them was broke before the end of stage 3. That is the game of today. With grants, which are switched off for now, it was about 23%. Speed costs money at some point, and it can't go on forever. `app/check.js` fails if hurrying becomes as good as working.

| Alone | Starts after | Wait per step |
| --- | ---: | ---: |
| Stage 2 | 12 min | 4 min |
| Stage 3 | 42 min | 20 min |
| Stages 4 and 5 | 1.8 h | 40 min |
| Stage 6 | 6 h | 1 h |
| Stage 7 | 10 h | 1.5 h |
| Stage 8 | 14 h | 2 h |
| Stage 9 | 21 h | 3 h |
| Stage 10 | 31 h | 4 h |

These are middle values for an average player who needs 29 seconds for each action.

## Opening choices

Background, city and first asset cost cash and give starting hype. Expensive cities also raise every study cost by up to 3.5%. All 60 affordable combinations land between 44% and 55% for a careful player, so the choice is about style. The values are in `start` in [balance.json](balance.json).

## Limits of the model

Player types, reading times and pitching skill are assumptions. `node app/bot.js 800` plays the same three players through the real rules of the game and gives 52%, 35% and 8%. The model runs jobs one after another. Players who run stages 4 and 5 together finish sooner and risk losing the stage 5 money if the drug dies in stage 4. It leaves out hires, networking and windfalls, which help players a little. It says nothing about how many people will pay.
