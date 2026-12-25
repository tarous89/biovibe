# Money

All numbers live in [balance.json](balance.json). [simulate.py](simulate.py) plays the whole game thousands of times with them. Rerun it after any change.

## How money moves

- **Every job has a study cost.** It pays for materials, labs, clinics and overheads. The only free one is 1.1. Doing the work yourself does not save it.
- **People are paid by the hour.** Everybody who signed is on the payroll until the player lets them go, whoever leads the job. The hourly rate stands for a monthly salary. Only the founder is free. See [TEAMS.md](TEAMS.md).
- **Pay runs only while work runs.** Nothing is charged while no job is running, so a player who is away between jobs loses nothing, and hype stands still too. A job can only be booked when its study cost and the payroll for its whole length, a delay included, are in the bank. Pay that could not be paid is taken from the next money that comes in.
- **Letting somebody go** stops their pay at once. It costs 3 hype, 1 for a machine, and they never come back. If the steps they are good at are still ahead in this stage or the next, risk rises by 4 points in stage 1 up to 9 in stage 10, and a later failure names the empty desk.
- **Marketing and networking can be done at any time and always cost money.** The second time in the same stage costs double, the third four times as much. A new stage starts at the first price again.
- **Optional spending is blocked when it would leave the stage's own study costs unpaid.** Nobody goes broke in the first ten minutes over a report.
- **Reports cost money** and give a clue, 3 hype and 2 points less risk. A rough one gives 1 hype and 1 point more risk. The answer is still explained.

| Stage | Waiting, alone | Study cost | Reports | Round | Minimum | Maximum | Medium round pays for |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 Research strategy | 4 min | $90,000 | $145,000 | Friends and family | $150,000 | $300,000 | 2.50 × the work |
| 2 Discovery | 20 min | $600,000 | $160,000 | Pre-seed | $1,100,000 | $2,200,000 | 2.75 × the work |
| 3 Candidate development | 1 h | $1,200,000 | $280,000 | Seed | $1,800,000 | $3,200,000 | 2.08 × the work |
| 4 Preclinical | 2 h | $2,700,000 | $560,000 | Series A | $6,650,000 | $11,650,000 | 1.65 × the work |
| 5 CMC and supply | 2 h | $2,850,000 | $380,000 | shares Series A | | |  |
| 6 Trial authorization | 3 h | $3,300,000 | $700,000 | Series A extension | $3,800,000 | $6,600,000 | 1.58 × the work |
| 7 Phase I | 4.5 h | $8,500,000 | $1,250,000 | Series B | $9,500,000 | $16,500,000 | 1.53 × the work |
| 8 Phase II | 6 h | $18,000,000 | $2,300,000 | Series C | $19,200,000 | $33,400,000 | 1.46 × the work |
| 9 Phase III | 9 h | $42,000,000 | $4,200,000 | IPO | $41,500,000 | $72,500,000 | 1.36 × the work |
| 10 Approval | 12 h | $28,000,000 | $4,600,000 | Follow-on | $24,500,000 | $42,700,000 | 1.20 × the work |

The last column is the squeeze. It falls a little with every stage from 2 on, and `check_scope.py` fails if a step is not downwards or is too big.

## What people cost

Reviewed on 25 December 2026 on the owner's request. The numbers are in `experts`, `wages`, `hires` and `leads` in [balance.json](balance.json).

| Who | To sign | Pay for an hour of running work, share of the stage's rate |
| --- | --- | --- |
| Freelancer or service provider | Nothing | 40% × city |
| Employee | Half of their pay for an average job of the stage | 24% × city |
| **Expert** | A quarter of their pay for an average job. Never free | 100% × city × technology × stage |
| AI agent | Nothing | 10% |
| AGI | Nothing | 300% |

Hype takes 5, 10 or 15% off for people who join at 25, 50 or 75 hype. The discount stays with them. Everybody's pay follows the stage the company is in, so the same person costs more later.

| What changes an expert's price | Lowest | Others |
| --- | --- | --- |
| City. The same for all people | Warsaw −15% | Berlin −5%, London +5%, Zurich and Boston +15%, San Francisco +25% |
| Technology. Experts only | Small molecule 0% | Novel target +5%, antibody +10%, ADC +15%, RNA +20%, cell and gene therapy +30% |
| Stage. Experts only, on top of the higher rate | Stage 1 0% | 5 points more in every stage, +45% in stage 10 |

| Stage | Expert, an hour | Expert, to sign | Freelancer, an hour | Employee, an hour | AI agent, an hour | Study cost, average job | Marketing, first time | Networking, first time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | $2,000,000 | $6,667 | $800,000 | $480,000 | $200,000 | $18,000 | $2,000 | $4,000 |
| 2 | $2,520,000 | $42,000 | $960,000 | $576,000 | $240,000 | $120,000 | $4,000 | $8,000 |
| 3 | $3,080,000 | $256,667 | $1,120,000 | $672,000 | $280,000 | $400,000 | $8,000 | $15,000 |
| 4 | $3,680,000 | $613,333 | $1,280,000 | $768,000 | $320,000 | $900,000 | $12,000 | $25,000 |
| 5 | $3,960,000 | $660,000 | $1,320,000 | $792,000 | $330,000 | $950,000 | $15,000 | $30,000 |
| 6 | $4,625,000 | $1,156,250 | $1,480,000 | $888,000 | $370,000 | $1,100,000 | $20,000 | $40,000 |
| 7 | $5,980,000 | $2,242,500 | $1,840,000 | $1,104,000 | $460,000 | $2,833,333 | $30,000 | $60,000 |
| 8 | $8,370,000 | $4,185,000 | $2,480,000 | $1,488,000 | $620,000 | $6,000,000 | $45,000 | $90,000 |
| 9 | $11,480,000 | $8,610,000 | $3,280,000 | $1,968,000 | $820,000 | $14,000,000 | $70,000 | $140,000 |
| 10 | $12,760,000 | $12,760,000 | $3,520,000 | $2,112,000 | $880,000 | $9,333,333 | $100,000 | $200,000 |

A small molecule in a city with average pay and no hype. An hour means an hour of waiting with work running. In stage 1 a job takes under a minute, so an expert costs about $12,000 for it. In Phase III a job takes hours.

**What this changes for the player.** A big team is fast and expensive for every hour of work, also for the people who are not on the job. Keeping an expert from stage 3 through a stage where nothing fits them costs real money, so letting people go is a real choice. It replaces the fee per job that was charged until 25 December 2026.

## Compared with real companies

The game is much cheaper than reality. What should be right is one cost next to another.

| | Real life | Game |
| --- | --- | --- |
| Phase I : II : III | 1 : 3 : 12.6 ([Sertkaya 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11214120/)), 1 : 2.7 : 10 ([Paul 2010](https://www.nature.com/articles/nrd3078.pdf)) | 1 : 2.1 : 4.9. Flatter, so that prices rise gradually |
| Most expensive part | Phase III | Phase III. It used to be only 10% above approval |
| Trial authorization | Mostly paperwork, less than the animal studies and the manufacturing before it | $3.3M against $5.55M. It used to be $4.5M |
| Submission and launch | About a quarter of Phase III (Paul). The FDA fee alone is [$4.6 million](https://www.raps.org/resource/fda-unveils-fy-2027-user-fee-rates.html) | Two thirds of Phase III. More than in reality, so that the last stage is not the easiest |
| Expert next to a mid-level consultant | $400 to $1,000 an hour against $200 to $400 ([NIH SEED](https://seed.nih.gov/sites/default/files/2024-12/Regulatory-and-Manufacturing-Consulting-for-Life-Sciences.pdf)), about 2 to 3 times | 2.5 times in stage 1, 3.6 times in stage 10 |
| Rare technologies | Gene therapy and biologics specialists command premiums (same source) | Up to +30%. The size is our estimate |
| City | Published pay differs widely between sources, with the US and Switzerland highest and Eastern Europe lowest | −15% to +25%. Much flatter than reality, so that no city is a mistake |

One thing is not realistic on purpose: an expert costs about as much as the work itself, also in Phase III. The fee is the price of speed. If it were a small part of the trial, hurrying would be free in the late game.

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
| Wedding Envelope | $4.99 | 45% of a medium round | $742,500 | $5,850,000 | $25,650,000 |
| Family Office | $9.99 | One medium round | $1,650,000 | $13,000,000 | $57,000,000 |
| The Favorite Child | $19.99 | 2.2 medium rounds | $3,630,000 | $28,600,000 | $125,400,000 |
| Early Inheritance | $49.99 | 6 medium rounds | $9,900,000 | $78,000,000 | $342,000,000 |

A medium round is the lead investor plus two more with full checks. All four packs are for sale from the start. Stage 5 uses Series A. A pack bought before stage 1 is finished uses Friends and family. The amount follows the current milestone, so a pack is never worthless late in the game. Before Series A the store says that the same pack brings more later. The exact dollar and game amounts are fixed before payment.

## Simulation results

5,000 runs each. The model includes the hype and risk of every decision, report, pitch and post. *Careful* picks the supported option 92% of the time, reads every report and takes no shortcuts. *Average* picks it 72% of the time, reads 60% of reports and takes some shortcuts. *Reckless* guesses and takes most shortcuts.

| Player | Approved | Waiting | Days | Average spend |
| --- | ---: | ---: | ---: | ---: |
| Careful, free | 48% | 43 h | 2.6 | $0 |
| Average, free | 28% | 45 h | 4.4 | $0 |
| Reckless, free | 10% | 53 h | 5.3 | $0 |
| Careful, free, checks a few times a day | 48% | 43 h | 8.0 | $0 |
| Careful, free, takes every shortcut and confesses in time | 27% | 49 h | 3.2 | $0 |
| Careful, free, sells and restarts up to twice | 68% | 44 h | 3.0 | $0 |
| Average, free, sells and restarts up to twice | 42% | 48 h | 5.0 | $0 |
| Average, may buy one $9.99 pack when broke | 61% | 49 h | 5.0 | $7 |
| Average, may buy three $9.99 packs when broke | 86% | 54 h | 5.3 | $11 |
| Average, expert and 3 agents on every job | 91% | 18 h | 3.2 | $113 |
| Average, AGI and 5 agents whenever allowed | 90% | 17 h | 3.1 | $189 |

Days assume someone who checks the game all day, except in the row that says otherwise. Checking less often takes longer and costs nothing else.

What one bad event does, with the number of setbacks fixed in advance (5,000 runs each):

| What went wrong | Careful, free | Average, free | Average with one $9.99 pack |
| --- | ---: | ---: | ---: |
| Nothing | 100% | 100% | 100% |
| 1 medium | 99% | 93% | 100% |
| 2 medium | 95% | 78% | 100% |
| 3 medium | 87% | 56% | 100% |
| 1 bad | 55% | 42% | 100% |
| 1 bad and 1 medium | 46% | 27% | 98% |
| 2 bad | 7% | 2% | 73% |
| 1 dead drug | 47% | 29% | 92% |
| 1 dead drug and 1 bad | 8% | 4% | 56% |

Every skill counts for a careful player. Choosing well only 60% of the time lowers approval from about 47% to 29%, and poor pitching lowers it to 33%. Reports pay for themselves through better choices, which the model does not link: without them it is 46%, but only if the player still picks as well. Taking every shortcut without confessing lowers it to 4%.

**It is tight on purpose, so small changes matter.** Rounds 10% smaller drop a careful player from about 47% to 34%. Rounds 10% larger lift them to 64%. Setback odds a quarter higher give 36%, a quarter lower give 59%. Treat these as starting values and tune them with real data.

**It gets harder on purpose, a little at every stage.** A choice the evidence does not support costs 8 points of risk in stages 1 and 2 and 18 in stages 9 and 10. Waits grow from 15 seconds to 4.5 hours. Money covers less of each stage. Until 25 December 2026 it went up and down: a medium round paid for 1.37 times the work in stage 6, 1.63 times in Phase II and only 1.10 times at approval. Now it falls step by step from 2.75 to 1.20.

**Hurrying is a choice, not a cheat code.** `node app/bot.js` can also play somebody who always books the fastest team they can pay for. With 300 companies, a careful player who always hurries reaches approval 13% of the time, against 49% for one who does the work. More than one in four is broke before the end of stage 3. Speed costs money at some point, and it can't go on forever. `app/check.js` fails if hurrying becomes as good as working.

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

Background, city and first asset cost cash and give starting hype. Expensive cities also raise every study cost by up to 3.5%. The city also changes what people charge, and the technology what experts charge. All 60 affordable combinations land between 42% and 50% for a careful player, so the choice is about style. The values are in `start` in [balance.json](balance.json).

## Limits of the model

**Is there always a way on?** `node app/journeys.js` plays 1,440 whole companies from all 60 openings with six players who do not play sensibly: they tap everything, spend everything on experts, pay nobody, never raise more than they must, or live on AGI and packs. After every step it checks that the player can still do something. Every company ends in approval, bankruptcy or Theranope. On 25 December 2026 it was run with 3,408 companies and found no dead end, before and after the new prices.

Player types, reading times and pitching skill are assumptions. `node app/bot.js 800` plays the same three players through the real rules of the game and gives 49%, 32% and 9%. The model runs jobs one after another. Players who run stages 4 and 5 together finish sooner and risk losing the stage 5 money if the drug dies in stage 4. It leaves out hires, networking and windfalls, which help players a little. It says nothing about how many people will pay.
