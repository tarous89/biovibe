# Money

All numbers live in [balance.json](balance.json). [simulate.py](simulate.py) plays the whole game thousands of times with them. Rerun it after any change.

## How money moves

- **Every job has a study cost.** It pays for materials, labs, clinics and overheads. The only free one is 1.1. Doing the work yourself does not save it.
- **People get one fee per stage.** Whoever is paid for a stage works on every step of it, repeats included, without another charge. Joining later costs less, because only the studies still to do count. The contract ends with the stage. Only the founder is free. See [TEAMS.md](TEAMS.md).
- **Time costs nothing.** There is no pay by the hour or month, so waiting, a delay or being away never costs money.
- **Every price is shown before the tap that spends it**, and it is the amount that is charged (DESIGN-RULES rule 33).
- **Letting somebody go** gives no refund. It costs 3 hype, 1 for a machine, and they never come back. If the steps they are good at are still ahead in this stage or the next, risk rises by 4 points in stage 1 up to 9 in stage 10, and a later failure names the empty desk. It frees a desk or a place for another agent.
- **Marketing and networking can be done at any time and always cost money.** The second time in the same stage costs double, the third four times as much. A new stage starts at the first price again.
- **Optional spending is blocked when it would leave the stage's own study costs unpaid.** Nobody goes broke in the first ten minutes over a report.
- **Reports cost money** and give a clue, 3 hype and 2 points less risk. A rough one gives 1 hype and 1 point more risk. The answer is still explained.

| Stage | Waiting, alone | Study cost | Reports | Comparable round | First investor | Everybody | Everybody pays for |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 Research strategy | 4 min | $90,000 | $145,000 | Friends and family | $150,000 | $225,000 | 2.50 × the work |
| 2 Discovery | 20 min | $600,000 | $160,000 | Pre-seed | $1,100,000 | $1,650,000 | 2.75 × the work |
| 3 Candidate development | 1 h | $1,200,000 | $280,000 | Seed | $1,800,000 | $2,500,000 | 2.08 × the work |
| 4 Preclinical | 2 h | $2,700,000 | $560,000 | Series A | $6,650,000 | $9,150,000 | 1.65 × the work |
| 5 CMC and supply | 2 h | $2,850,000 | $380,000 | shares Series A | | |  |
| 6 Trial authorization | 3 h | $3,300,000 | $700,000 | Series A extension | $3,800,000 | $5,200,000 | 1.58 × the work |
| 7 Phase I | 4.5 h | $8,500,000 | $1,250,000 | Series B | $9,500,000 | $13,000,000 | 1.53 × the work |
| 8 Phase II | 6 h | $18,000,000 | $2,300,000 | Series C | $19,200,000 | $26,300,000 | 1.46 × the work |
| 9 Phase III | 9 h | $42,000,000 | $4,200,000 | IPO | $41,500,000 | $57,000,000 | 1.36 × the work |
| 10 Approval | 12 h | $28,000,000 | $4,600,000 | Follow-on | $24,500,000 | $33,600,000 | 1.20 × the work |

The last column is the squeeze. It falls a little with every stage from 2 on, and `check_scope.py` fails if a step is not downwards or is too big.

## What people cost

Reviewed on 25 December 2026 on the owner's request. The numbers are in `fees`, `wages` and `hires` in [balance.json](balance.json).

| Who | One fee for a whole stage, share of what its studies cost |
| --- | --- |
| Freelancer, service provider or CRO | 20% × city |
| Employee | 12% × city |
| **Expert** | 40% in stage 1, rising to 60% in stage 10, × city × technology |
| AI agent | 5% |
| AGI | 125% |

Hype takes 5, 10 or 15% off for people who join at 25, 50 or 75 hype. The discount stays with them.

| What changes an expert's fee | Lowest | Others |
| --- | --- | --- |
| City. The same for all people | Warsaw −15% | Berlin −5%, London +5%, Zurich and Boston +15%, San Francisco +25% |
| Technology. Experts only | Small molecule 0% | Novel target +5%, antibody +10%, ADC +15%, RNA +20%, cell and gene therapy +30% |
| Stage | 40% of the studies | 60% in stage 10 |

| Stage | All studies | Expert | Share | Service provider | Employee | AI agent | AGI | Marketing, first time | Networking, first time |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | $90,000 | $36,000 | 40% | $18,000 | $10,800 | $4,500 | $112,500 | $2,000 | $4,000 |
| 2 | $600,000 | $252,000 | 42% | $120,000 | $72,000 | $30,000 | $750,000 | $4,000 | $8,000 |
| 3 | $1,200,000 | $528,000 | 44% | $240,000 | $144,000 | $60,000 | $1,500,000 | $8,000 | $15,000 |
| 4 | $2,700,000 | $1,242,000 | 46% | $540,000 | $324,000 | $135,000 | $3,375,000 | $12,000 | $25,000 |
| 5 | $2,850,000 | $1,368,000 | 48% | $570,000 | $342,000 | $142,500 | $3,562,500 | $15,000 | $30,000 |
| 6 | $3,300,000 | $1,650,000 | 50% | $660,000 | $396,000 | $165,000 | $4,125,000 | $20,000 | $40,000 |
| 7 | $8,500,000 | $4,420,000 | 52% | $1,700,000 | $1,020,000 | $425,000 | $10,625,000 | $30,000 | $60,000 |
| 8 | $18,000,000 | $9,720,000 | 54% | $3,600,000 | $2,160,000 | $900,000 | $22,500,000 | $45,000 | $90,000 |
| 9 | $42,000,000 | $23,940,000 | 57% | $8,400,000 | $5,040,000 | $2,100,000 | $52,500,000 | $70,000 | $140,000 |
| 10 | $28,000,000 | $16,800,000 | 60% | $5,600,000 | $3,360,000 | $1,400,000 | $35,000,000 | $100,000 | $200,000 |

A small molecule in a city with average fees and no hype, joining at the first step. Stages 4 and 5 are two projects and cost two fees.

## Compared with real companies

The game is much cheaper than reality. What should be right is one cost next to another.

| | Real life | Game |
| --- | --- | --- |
| Phase I : II : III | 1 : 3 : 12.6 ([Sertkaya 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11214120/)), 1 : 2.7 : 10 ([Paul 2010](https://www.nature.com/articles/nrd3078.pdf)) | 1 : 2.1 : 4.9. Flatter, so that prices rise gradually |
| Most expensive part | Phase III | Phase III. It used to be only 10% above approval |
| Trial authorization | Mostly paperwork, less than the animal studies and the manufacturing before it | $3.3M against $5.55M. It used to be $4.5M |
| Submission and launch | About a quarter of Phase III (Paul). The FDA fee alone is [$4.6 million](https://www.raps.org/resource/fda-unveils-fy-2027-user-fee-rates.html) | Two thirds of Phase III. More than in reality, so that the last stage is not the easiest |
| Expert next to a mid-level consultant | $400 to $1,000 an hour against $200 to $400 ([NIH SEED](https://seed.nih.gov/sites/default/files/2024-12/Regulatory-and-Manufacturing-Consulting-for-Life-Sciences.pdf)), about 2 to 3 times | Twice in stage 1, three times in stage 10 |
| Rare technologies | Gene therapy and biologics specialists command premiums (same source) | Up to +30%. The size is our estimate |
| City | Published pay differs widely between sources, with the US and Switzerland highest and Eastern Europe lowest | −15% to +25%. Much flatter than reality, so that no city is a mistake |

A fee per project is one of the ways CROs really charge: [one flat fee for a trial](https://vial.com/blog/articles/what-is-fixed-fee-pricing-and-how-does-it-benefit-sponsors/). Others bill [by the hour or per activity](https://intuitionlabs.ai/articles/evaluate-cro-cost-clinical-trial). The shares are our estimates. The fee is the price of speed: if it were small, hurrying would be free in the late game.

## Fundraising

There are no rounds since 26 December 2026. The names in the table above only show where the amounts come from. Numbers: `investors` and `ipo` in `balance.json`, `C.investors` in `app/content.js`.

1. **The score** is the average of evidence and hype. Evidence is 10 points for every finished stage. A company in Phase I (evidence 60) with 40 hype has 50.
2. **Every investor unlocks at a score:** parents 0, Gwynna Paltry 3, Cathie Would 5, Satoshi Nakamaybe 9, Why Combinator 13, Anna Windfall 19, SoftBonk 25, a15z 30, Sequel Capital 37, Impatient Capital 45, Crossover & Out 52, Melinda Gives 59, Enormous Pharma AG 66, the stock market 70, Barren Wuffett 73, Sovereign Dune Fund 80. Whoever is too small for the company has left: their level is below half of the evidence.
3. **Five investments per stage, each investor once per stage.** The same investor can come back in the next one. Stages 4 and 5 count as one.
4. **One investor always says yes**, whatever the hype, and writes the big check, the minimum in the table. A bad pitch costs pride there, not money. If the player never asks, this check arrives with the last step of the stage.
5. **Every further investor writes 28% of the gap** between the two amounts in the table, half of it after a missed pitch. A networking introduction lets the player redo one missed pitch.
6. **Funding is news.** Every further yes adds 1 hype on top of the pitch. After venture money arrives, media coverage of a startup rises by 26% ([Harvard Business School](https://www.library.hbs.edu/working-knowledge/baik-investor-media-2025)).
7. **Going public** is possible once, from stage 2 on and from a score of 70. It pays 50% of the next stage's money at 70 and all of it at 80, today. That stage then brings no new money. In the last stage it pays a quarter of the full amount as an extra. Afterwards the stock market is always the first investor. Below 25 hype it pays 20% less, and setbacks cost 1.5 times the hype.
8. **A second drug raises less.** A milestone the company already raised on pays 52%. A new milestone pays in full.
9. **The wedding gift**, $18,750, is there once while stage 1 runs.

There is no other repeatable source of cash. Grants would pay only what is missing, but they are switched off for now. See [Running out](#running-out).

## Hype

Hype runs from 0 to 100. It brings investors, access to AGI and a small [discount on new people](TEAMS.md#rules).

It fades only while work is running, and faster the higher it is: one point every 48 minutes below 50, every 24 minutes from 50, and every 12 minutes from 75. News gets old: that is the brake on hype, now that raising money adds to it. Faster teams therefore keep more hype. Every choice changes it. Decisions give −3 to +4, reports 1 to 3, a pitch −1 or +1, one in-game post per stage 2 or more, and finishing a stage 3 to 8. In the simulation, careful players sign four to five investors in most stages.

## Short of money, and lucky

- **The grant, then an investor.** Somebody who has not taken the [grant for signing up](#running-out) sees it as the big button, with the investors below. Otherwise: if the next step cannot be paid and an investor would pick up, "Raise money" is the big button at HQ, in the decision and on the staff screen.
- **Nobody left?** The investor page says so and shows what can be done for free. Below stand the Rich In-Laws and everybody out of reach with their score.
- **Free things to do** from stage 2: coffee with somebody, the bench, a paper. Each is a small game, rests for 100 seconds and gives 1 hype, at most 5 in a stage.
- **Lucky finds.** Two stars or more bring one in 30% of the cases, and the third good game in a row without one always does. At most three in a stage. A find takes 15% off the longest wait or brings a wildcard. A well read report and a conference bring one in 20% of the cases. Numbers: `side` in `balance.json`. Texts: `find` in `events.json`, each with a true story.

## Running out

If the next study cost cannot be paid, nobody would invest any more and going public is not possible, the company is out of runway. No timer runs. The screen lists three choices in this order:

1. **Sell the asset.** A larger company buys the drug. The company keeps its name, people and badges and starts a new drug at stage 2. The price is 70% of all the money of the stage, at least $2,500,000, and the sale costs 20 hype. Two sales per company. After that this option is gone.
2. **Close the company.** Get the ending card and start a new one.
3. **Find more runway.** Opens the store.

**The grant for signing up.** Since 25 December 2026. The Foundation for Hopeless Molecules pays a founder with an account $200,000 in stages 1 and 2 and $500,000 from stage 3 on, from the first minute on. The bigger amount replaced the required sign-up before stage 3 on 26 December 2026. In 1,000 simulated games each, careful players win 52% with the grant in stage 1, 53% when they wait for stage 3 and 52% without it. At once, no hype, once per founder, checked by the server. It stands first on the investor page, and it is the big button at HQ, in the decision, on the staff screen and at the end of the runway whenever it is enough for the step that is too expensive. In 600 simulated games each, careful players win 50% and average ones 36%, within the noise of the 52% and 36% before. Until 21:30 UTC that day it was 30% of a medium round ($500K in stage 2), from stage 2 on and only when short of money. `grant.signup` in `balance.json`.

**Grants, switched off.** Built and live for half an hour on 24 December 2026, then kept for later by the owner. A grant pays the study costs left in this stage, rounded up to $10,000, and nothing more. The wait is 15 minutes in stage 1, 30 minutes in stage 2, 1 hour in stage 3, 2 hours in stages 4 and 5 and 3 hours in stage 6. It costs 4 hype. Two per company and none from Phase I on. `grant.maxPerCompany` in `balance.json` switches them on (2) or off (0). A grant already applied for is still paid.

## Packs

| Pack | In the game | Price | Gives | Careful, one pack when broke | Average, one pack when broke |
| --- | --- | ---: | ---: | ---: | ---: |
| Wedding Envelope | Kris Jenerous | $4.99 | $1,000,000 | 53% | 48% |
| Family Office | The Family Office | $9.99 | $3,000,000 | 55% | 50% |
| The Favorite Child | Park Zuckerberg | $19.99 | $8,000,000 | 63% | 58% |
| Early Inheritance | Marie Antoinetworth | $49.99 | $25,000,000 | 81% | 75% |
| The Whole Estate | Beff Jezos | $99.99 | $80,000,000 | 98% | 88% |

The amounts are the owner's and the same at every stage. The two last columns are the share of companies that reach approval, 300 each through the real rules; the same companies without a pack reach 51% and 45%. All five packs are for sale from the start. The funny names stand only in the game, never on the payment page, the receipt or in an ad. What is left from a closed company moves on with the same amount.

## Simulation results

1,500 runs each, with the rules of 26 December 2026. The model includes the hype and risk of every decision, report, pitch and post. *Careful* picks the supported option 92% of the time, reads every report and takes no shortcuts. *Average* picks it 72% of the time, reads 60% of reports and takes some shortcuts. *Reckless* guesses and takes most shortcuts.

| Player | Approved | Waiting | Days | Average spend |
| --- | ---: | ---: | ---: | ---: |
| Careful, free | 51% | 43 h | 3.0 | $0 |
| Average, free | 39% | 46 h | 5.0 | $0 |
| Reckless, free | 10% | 54 h | 5.3 | $0 |
| Careful, free, checks a few times a day | 51% | 43 h | 8.0 | $0 |
| Careful, free, takes every shortcut and confesses in time | 32% | 50 h | 3.2 | $0 |
| Careful, free, sells and restarts up to twice | 65% | 44 h | 3.0 | $0 |
| Average, free, sells and restarts up to twice | 53% | 49 h | 5.2 | $0 |
| Average, may buy one $9.99 pack when broke | 46% | 47 h | 5.0 | $5 |
| Average, may buy three $9.99 packs when broke | 55% | 48 h | 5.0 | $14 |
| Average, expert and 3 agents on every job | 91% | 18 h | 3.1 | $196 |
| Average, AGI and 5 agents whenever allowed | 89% | 10 h | 2.4 | $402 |

Days assume someone who checks the game all day, except in the row that says otherwise. Checking less often takes longer and costs nothing else.

What one bad event does, with the number of setbacks fixed in advance (750 runs each):

| What went wrong | Careful, free | Average, free | Average with one $9.99 pack |
| --- | ---: | ---: | ---: |
| Nothing | 100% | 100% | 100% |
| 1 medium | 100% | 100% | 100% |
| 2 medium | 98% | 97% | 99% |
| 3 medium | 94% | 89% | 94% |
| 1 bad | 47% | 48% | 63% |
| 1 bad and 1 medium | 43% | 45% | 56% |
| 2 bad | 5% | 7% | 22% |
| 1 dead drug | 66% | 59% | 60% |
| 1 dead drug and 1 bad | 25% | 19% | 23% |

The next two paragraphs were measured before funding began to raise hype on 25 December 2026. The directions still hold, the exact figures do not.

Every skill counts for a careful player. Choosing well only 60% of the time lowers approval from about 47% to 29%, and poor pitching lowers it to 33%. Reports pay for themselves through better choices, which the model does not link: without them it is 46%, but only if the player still picks as well. Taking every shortcut without confessing lowers it to 4%.

**It is tight on purpose, so small changes matter.** Rounds 10% smaller drop a careful player from about 47% to 34%. Rounds 10% larger lift them to 64%. Setback odds a quarter higher give 36%, a quarter lower give 59%. Treat these as starting values and tune them with real data.

**It gets harder on purpose, a little at every stage.** A choice the evidence does not support costs 8 points of risk in stages 1 and 2 and 18 in stages 9 and 10. Waits grow from 15 seconds to 4.5 hours. Money covers less of each stage. Until 25 December 2026 it went up and down: a medium round paid for 1.37 times the work in stage 6, 1.63 times in Phase II and only 1.10 times at approval. Now it falls step by step from 2.75 to 1.20.

**Hurrying is a choice, not a cheat code.** `node app/bot.js` can also play somebody who always books the fastest team they can pay for. With 300 companies, a careful player who always hurries reaches approval 12% of the time, against 48% for one who does the work. More than one in four is broke before the end of stage 3. Speed costs money at some point, and it can't go on forever. `app/check.js` fails if hurrying becomes as good as working.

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

### With heavy help, 25 December 2026

`app/bot.js`, 200 to 300 companies each, nobody buys packs. Somebody who signs the big house in every stage it can pay for finishes in about 14 hours instead of about 43, setbacks included, and wins about 30% of the time with careful decisions instead of about 50%. Speed costs safety, so the choice stays a choice.

### With everything big, 25 December 2026

Measured again after funding started to raise hype. `node app/bot.js`, 300 to 500 careful companies each.

| Who | Approved | Hours to approval |
| --- | ---: | ---: |
| Pays for nothing big | 53% | 50 |
| Signs the house in every stage they can | about 23% | 22 |
| Buys everything big they can, nobody pays real money | about 18% | 23 |
| The same with half an ordinary round of extra money per stage | 53% | 13 |
| The same with one ordinary round more per stage | 82% | 10 |

The hours include the time until the player comes back. The house costs 60% instead of 45% in stages 2 to 7, because it was cheaper than one expert. At 90% it was no gain: companies that used it won 19%, and in stage 5 half as many could pay. In stages 8 to 10 the share stays, or nobody could pay. From free money almost nobody can buy the robot lab or the CRO. With one ordinary round of extra money about half own the CRO in stage 7 and nearly all in stage 8.

## Opening choices

Background, city and first asset cost cash and give starting hype. Expensive cities also raise every study cost by up to 3.5%. The city also changes what people charge, and the technology what experts charge. All 60 affordable combinations land between 42% and 50% for a careful player, so the choice is about style. The values are in `start` in [balance.json](balance.json).

## Limits of the model

**Is there always a way on?** `node app/journeys.js` plays 1,440 whole companies from all 60 openings with six players who do not play sensibly: they tap everything, spend everything on experts, pay nobody, never raise more than they must, or live on AGI and packs. After every step it checks that the player can still do something. Every company ends in approval, bankruptcy or Theranope. On 25 December 2026 it was run with 3,408 companies and found no dead end, before and after the new prices.

Player types, reading times and pitching skill are assumptions. `node app/bot.js 800` plays the same three players through the real rules of the game and gives 52%, 35% and 10%. The model runs jobs one after another. Players who run stages 4 and 5 together finish sooner and risk losing the stage 5 money if the drug dies in stage 4. It leaves out hires, networking and windfalls, which help players a little. It says nothing about how many people will pay.
