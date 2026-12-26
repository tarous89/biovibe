# Money

All numbers live in [balance.json](balance.json). [simulate.py](simulate.py) plays the whole game thousands of times with them. Rerun it after any change.

## How money moves

- **Every job has a study cost.** It pays for materials, labs, clinics and overheads. The only free one is 1.1. Doing the work yourself does not save it.
- **Employees are paid by the real hour**, from the moment they join, also when idle and while the player is away. So is the lease of the office. The run rate is shown per day. See [TEAMS.md](TEAMS.md).
- **Everybody else has a contract for one step** and is paid once, when it is signed.
- **Every price is shown before the tap that spends it**, and it is the amount that is charged (DESIGN-RULES rule 33). A rate per hour always stands next to a name, and the run rate it leads to stands above the hire button.
- **The money can run out.** Then everybody leaves and the founder goes on alone. Nothing else is lost.
- **Bought money pays salaries too**, also while the player is away. The pack page says so.
- **Letting somebody go is free and final.** It costs 3 hype, 1 for loyal people, and risk if nobody else knows the job.
- **Marketing and networking can be done at any time and always cost money.** The second time in the same stage costs double, the third four times as much. A new stage starts at the first price again.
- **Optional spending is blocked when it would leave the stage's own study costs unpaid.** Nobody goes broke in the first ten minutes over a report.
- **Reports cost money** and give a clue, 3 hype and 2 points less risk. A rough one gives 1 hype and 1 point more risk. The answer is still explained.

| Stage | Waiting, alone | Study cost | Reports | Comparable round | First investor | Everybody | Everybody pays for |
| --- | ---: | ---: | ---: | --- | ---: | ---: | ---: |
| 1 Research strategy | 4 min | $90,000 | $145,000 | Friends and family | $50,000 | $150,000 | a check, three at most |
| 2 Discovery | 20 min | $781,000 | $160,000 | Pre-seed | $1,680,000 | $2,520,000 | 0.48 × the work |
| 3 Candidate development | 1 h | $840,000 | $280,000 | Seed | $3,400,000 | $5,050,000 | 1.20 × the work |
| 4 Preclinical | 2 h | $2,700,000 | $560,000 | Series A | $22,900,000 | $31,200,000 | 1.41 × the work |
| 5 CMC and supply | 2 h | $2,850,000 | $380,000 | shares Series A | | |  |
| 6 Trial authorization | 3 h | $3,300,000 | $700,000 | Series A extension | $6,900,000 | $9,500,000 | 1.30 × the work |
| 7 Phase I | 4.5 h | $8,500,000 | $1,250,000 | Series B | $12,750,000 | $17,200,000 | 1.11 × the work |
| 8 Phase II | 6 h | $18,000,000 | $2,300,000 | Series C | $23,200,000 | $31,450,000 | 1.14 × the work |
| 9 Phase III | 9 h | $42,000,000 | $4,200,000 | IPO | $54,800,000 | $75,500,000 | 1.35 × the work |
| 10 Approval | 12 h | $28,000,000 | $4,600,000 | Follow-on | $25,500,000 | $35,200,000 | 1.07 × the work |

First investor and everybody are the amounts before risk. Risk takes its whole share of every check, so with 85% risk 15% is left. The last column is what all five investors together pay for when nobody has cut the risk: a quarter of stage 2, a third of stage 3 ([the bottleneck](#the-bottleneck-in-stages-2-and-3)), and a bit more than the work from stage 4 on. `check_scope.py` fails if that changes.

## What people cost

| Who | Price | For |
| --- | --- | --- |
| Employee | $100 (Enzo) to $5,000 (a Harvard professor) an hour, × city, less up to 15% for hype | Every step, day and night |
| Freelancer | $10,000 to $500,000 | One step |
| AI agent | $10,000 to $200,000 | One step |
| Firm, big house | $100,000 to $50,000,000 | One step |
| Big ticket | $300,000 to $80,000,000 | One step |

All teams and prices per stage: [TEAMS.md](TEAMS.md#the-team-a-step-needs). The team a step of Phase III needs is 17 people, the founder included. While somebody plays, the team costs less than half a million until approval. It gets expensive for whoever goes away and leaves it running. Equipment costs up to $3,000 an hour on top ([RISK.md](RISK.md#what-a-step-needs)).

## Compared with real companies

The game is much cheaper than reality. What should be right is one cost next to another.

| | Real life | Game |
| --- | --- | --- |
| Phase I : II : III | 1 : 3 : 12.6 ([Sertkaya 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11214120/)), 1 : 2.7 : 10 ([Paul 2010](https://www.nature.com/articles/nrd3078.pdf)) | 1 : 2.1 : 4.9. Flatter, so that prices rise gradually |
| Most expensive part | Phase III | Phase III. It used to be only 10% above approval |
| Trial authorization | Mostly paperwork, less than the animal studies and the manufacturing before it | $3.3M against $5.55M. It used to be $4.5M |
| Submission and launch | About a quarter of Phase III (Paul). The FDA fee alone is [$4.6 million](https://www.raps.org/resource/fda-unveils-fy-2027-user-fee-rates.html) | Two thirds of Phase III. More than in reality, so that the last stage is not the easiest |
| Hourly rates | A mid-level consultant takes $200 to $400 an hour, an expert $400 to $1,000 ([NIH SEED](https://seed.nih.gov/sites/default/files/2024-12/Regulatory-and-Manufacturing-Consulting-for-Life-Sciences.pdf)) | $100 to $5,000. The order is right, the size is the owner's |
| City | Published pay differs widely between sources, with the US and Switzerland highest and Eastern Europe lowest | −15% to +25%. Much flatter than reality, so that no city is a mistake |

A fee per project is one of the ways CROs really charge: [one flat fee for a trial](https://vial.com/blog/articles/what-is-fixed-fee-pricing-and-how-does-it-benefit-sponsors/). The wages are far above real ones, because an hour in the game stands for weeks of work.

## Fundraising

There are no rounds since 26 December 2026. The names in the table above only show where the amounts come from. Numbers: `investors` and `ipo` in `balance.json`, `C.investors` in `app/content.js`.

1. **The score** is the average of evidence and hype. Evidence is 10 points for every finished stage. A company in Phase I (evidence 60) with 40 hype has 50.
2. **Every investor unlocks at a score:** parents 0, Gwynna Paltry 3, Cathie Would 5, Satoshi Nakamaybe 9, Why Combinator 13, Mr. Wonderfee 19, SoftBonk 25, a15z 30, Sequel Capital 37, Paper Tiger Capital 45, Peter Thrill 52, Melinda Gives 59, the stock market 65, Enormous Pharma AG 66, Barren Wuffett 73, Sovereign Dune Fund 80. Whoever is too small for the company has left: their level is below half of the evidence.
3. **Five investments per stage, three in stage 1, each investor once per stage.** The same investor can come back in the next one. Stages 4 and 5 count as one.
4. **In stage 1 every check is between $50,000 and $150,000**, whoever signs it, and three investors sign at most. Risk starts at 90% there and counts for the whole check: $500,000 less the risk. A company that brings it to 75% gets $125,000 from each. From stage 2 on **one investor always says yes**, whatever the hype, and writes the big check, the minimum in the table less the risk. A bad pitch costs pride there, not money. If the player never asks, this check arrives with the last step of the stage.
5. **Every further investor writes 28% of the gap** between the two amounts in the table less the risk, half of it after a missed pitch. A networking introduction lets the player redo one missed pitch.
6. **Funding is news.** Every further yes adds 1 hype on top of the pitch. After venture money arrives, media coverage of a startup rises by 26% ([Harvard Business School](https://www.library.hbs.edu/working-knowledge/baik-investor-media-2025)).
7. **Going public** is possible once, from stage 2 on and from a score of 65. It pays 50% of the next stage's money, less the usual risk of that stage, at 65 and all of it at 75, today. That stage then brings no new money. In the last stage it pays a quarter of the full amount as an extra. Afterwards the stock market is always the first investor. Below 25 hype it pays 20% less, and setbacks cost 1.5 times the hype.
8. **A second drug raises less.** A milestone the company already raised on pays 52%. A new milestone pays in full.
9. **The wedding gift**, $18,750, is there once while stage 1 runs.

There is no other repeatable source of cash. Grants would pay only what is missing, but they are switched off for now. See [Running out](#running-out).

### The bottleneck in stages 2 and 3

The owner's decisions of 26 December 2026: risk cuts every check in full, and more than 60% need the grant in stage 2. In the evening the owner corrected us: there is **one grant per company**, not one per stage. Its amount depends on the stage in which it is taken: $500,000, $750,000, then $1,000,000. With the amounts of full-v32 and a single grant nobody won, 0 of 400. So the steps of stages 2 and 3 cost 30% less, and the checks before risk are 1.4 times as big in stage 2, 2.2 times in stage 3, 1.15 times in stage 6 and 1.2 times in stage 9.

Simulated through the real rules with the backstories real players pick, 400 games per case. The grant is taken when the next step cannot be paid:

| | Careful | Average |
| --- | ---: | ---: |
| Broke in stage 2 without the grant | 65% | 91% |
| Broke by the end of stage 3 without the grant | 81% | 96% |
| Broke in stage 2 with the grant | 4% | 26% |
| Approved with the grant | 43% | 14% |
| Approved without the grant | 7% | 2% |
| Approved with the grant, free or $10,000 backstory | 25% | 6% |
| Approved with the grant, one expensive choice ($150,000 to $200,000) | 66% | 23% |
| Approved with the grant, two expensive choices | 83% | 33% |

**An expensive backstory pays off late.** What it cost, as a share of $250,000, lowers the inherited risk: by 3% in stage 1, 10% in stage 4, 65% in stage 10 (`risk.backstory`). From stage 4 to stage 10 it also brings up to 50% bigger checks and up to 50% cheaper people (`late`). Early on it is a burden, because the money is missing.

## Who owns the company

Owner, 26 December 2026. Numbers: `equity` in `balance.json`. Only companies founded since then have a cap table (`cap` in the company).

| Who | Part, each time |
| --- | --- |
| Founder | starts with 100% |
| Each of the first ten employees | 1%, kept when they leave |
| Why Combinator, SoftBonk | 3% |
| Mr. Wonderfee, a15z, Sequel Capital, Enormous Pharma AG, Dune | 2% |
| Every other investor | 1% |
| The stock market | 10%, once |
| Grants, the wedding gift, bought cash | nothing |

- **Every investment takes its part again.** The first check that arrives by itself does so too. A second meeting after an introduction takes nothing more. Nobody brings the founder below 10%.
- **An investor makes an offer first** (`hear`): what the player gets, what they take, what the player keeps. The money comes with the signature (`pitch`). An offer that was turned down stays the same until the stage is over, so asking again earns nothing.
- **The board.** When a step ends from stage 6 on, a founder below 50% needs hype 10 points above risk. The first time is a warning. Still below at the end of a step that started after the warning, and the founder is out. A dead drug clears the warning. Before stage 6 the board waits, because the next drug after a dead one always starts with low hype and high risk.
- **Fired.** The founder leaves with $20,000 per percent, at least $500,000, and starts over with a company name and a technology. That money takes the place of the savings. School, city and face stay. The server takes the amount from the last company.

Through the real rules, 600 companies each, with backstories that real players picked, nobody reacting to a warning: careful players are below 50% in 72 of 100 companies, mostly from stage 7 on, warned in 2 and fired in fewer than 1. Average players: 36, 7 and 2. A player who guesses, ignores reports and never cuts the risk: 50, 28 and 13, or 8 if they react to the warning. Winners keep 23% in the middle.

## Hype

Hype runs from 0 to 100. It brings investors, fewer refusals and a small [discount on new people](TEAMS.md#hiring-and-letting-go).

It fades by one point for every 6 hours since the player's last action, at every level, whether or not work is running or the player is there (`hype.fadeHours`; owner, 26 December 2026). Every action starts the 6 hours again: a decision, a hire, a pitch, a small game. Opening the app, reading a card or changing a setting does not. Only the hype page says so. **Hype hardly goes beyond 80** (owner, the same evening): from 60 on every point counts for less, at 70 about half, at 81 nothing (`hype.hard`). Losses always count in full. The screen shows what was really added. Every choice changes it. Decisions give −3 to +4, reports 1 to 3, a pitch −1 or +1, one in-game post per stage 2 or more, and finishing a stage 3 to 8. In the simulation, careful players sign four to five investors in most stages.

## Short of money, and lucky

- **One way to money.** If the next step cannot be paid and there is a [grant](#running-out) or an investor would pick up, "Raise money" is the big button at HQ, in the decision, on the staff screen and at the end of the runway. It opens the investor page, where the grant always stands first, marked "equity free". Nothing else offers the grant directly when money is short (owner, 26 December 2026).
- **Nobody left?** The investor page says so and shows what can be done for free. Below stand the Rich In-Laws and everybody out of reach with their score.
- **Free things to do** from stage 2: coffee with somebody, the bench, a paper. Each is a small game, rests for 100 seconds and gives 1 hype, at most 5 in a stage.
- **Lucky finds.** Two stars or more bring one in 30% of the cases, and the third good game in a row without one always does. At most three in a stage. A find takes 15% off the longest wait or brings a wildcard. A well read report and a conference bring one in 20% of the cases. Numbers: `side` in `balance.json`. Texts: `find` in `events.json`, each with a true story.

## Running out

If the next study cost cannot be paid, nobody would invest any more and going public is not possible, the company is out of runway. No timer runs. The screen lists the ways to more money and the end:

1. **Find more runway.** Opens the store. Before it stand an open introduction, marketing and unused equipment, each if there is one.
2. **Close the company.** Get the ending card and start a new one.

**Selling the drug, switched off.** The owner took it out on 26 December 2026: it was a way out without a grant or a pack. It may come back for more advanced players. `sale.maxPerCompany` in `balance.json` is 0. It used to pay 70% of the money of the stage less its usual risk, at least $500,000, twice per company, and the company went on in stage 2 with a new drug.

**The grant for signing up.** The Foundation for Hopeless Molecules pays a founder with an account once per company: $500,000 in stage 1, $750,000 in stage 2 and $1,000,000 from stage 3 on. Taken once, it never comes back, so waiting makes it bigger. At once, equity free, no hype, checked by the server. It stands first on the investor page. In full-v32 to v34 there was one for every stage: companies that took any of those have had theirs. `grant.signup` in `balance.json`, `given` in the company.

**Grants, switched off.** Built and live for half an hour on 24 December 2026, then kept for later by the owner. A grant pays the study costs left in this stage, rounded up to $10,000, and nothing more. The wait is 15 minutes in stage 1, 30 minutes in stage 2, 1 hour in stage 3, 2 hours in stages 4 and 5 and 3 hours in stage 6. It costs 4 hype. Two per company and none from Phase I on. `grant.maxPerCompany` in `balance.json` switches them on (2) or off (0). A grant already applied for is still paid.

## Packs

| Pack | In the game | Price | Gives | Careful, one pack when broke | Average, one pack when broke |
| --- | --- | ---: | ---: | ---: | ---: |
| Wedding Envelope | Kris Jenerous | $4.99 | $1,000,000 | 59% | 48% |
| Family Office | The Family Office | $9.99 | $3,000,000 | 66% | 50% |
| The Favorite Child | Park Zuckerberg | $19.99 | $8,000,000 | 75% | 58% |
| Early Inheritance | Marie Antoinetworth | $49.99 | $25,000,000 | 86% | 77% |
| The Whole Estate | Beff Jezos | $99.99 | $80,000,000 | 99% | 83% |

The amounts are the owner's and the same at every stage. The two last columns are the share of companies that reach approval, 100 each through the real rules of full-v23; the same companies without a pack reach 57% and 42%. All five packs are for sale from the start. The funny names stand only in the game, never on the payment page, the receipt or in an ad. What is left from a closed company moves on with the same amount.

## Simulation results

### Through the real rules

`app/bot.js`, 100 companies each, with the rules and prices of full-v23 (risk and instruments, [RISK.md](RISK.md)). Nobody buys a pack. Hours include the time until the player comes back. The numbers of today are in [RISK.md](RISK.md#money); the rows below show how the ways compare and are older than the list of 26 December (must have, cut the risk, save time).

| How the company works | Careful, approved | Average, approved | Hours to approval |
| --- | ---: | ---: | ---: |
| Hires nobody, signs nobody | 13% | 8% | 277 |
| Hires a sensible team | 46% | 49% | 17 |
| Hires a team three times as expensive | 57% |  | 18 |
| Contracts only, nobody on the payroll | 15% |  | 234 |
| Team and a lot of big tickets | 33% | 38% | 17 |
| Sensible team, looks every 5 hours | 53% |  | 178 |
| Sensible team, away for most of a day after every step | 37% |  | 548 |

With 100 companies a difference of less than 14 points can be chance. The last player ran out of money in 46 of 100 companies. Only the team is lost then, but a lost team also means more risk.

- **Alone is possible, slow and risky.** Nobody takes the risk down.
- **A team is the normal way.** About 28 people at the peak.
- **Big tickets buy time, not safety.** From free money they cost wins.

### Model

[simulate.py](simulate.py), 1,500 runs each, nobody takes the grant. *Careful* picks the supported option 92% of the time, reads every report and takes no shortcuts. *Average* picks it 72% of the time, reads 60% of reports and takes some shortcuts. *Reckless* guesses and takes most shortcuts. All hire the team a step needs and buy its equipment.

| Player | Approved | Waiting | Days |
| --- | ---: | ---: | ---: |
| Careful, free | 44% | 19 h | 1.4 |
| Average, free | 30% | 20 h | 3.1 |
| Reckless, free | 11% | 23 h | 3.4 |
| Careful, checks a few times a day | 38% | 19 h | 7 |
| Careful, takes every shortcut and confesses in time | 39% | 24 h | 1.6 |
| Average, may buy one $9.99 pack when broke | 44% | 21 h | 3.2 |
| Average, may buy three $9.99 packs when broke | 53% | 21 h | 3.2 |
| Careful, only the must-haves | 51% | 20 h | 1.4 |
| Average, only the must-haves | 37% | 21 h | 3.3 |

What one bad event does, with the number of setbacks fixed in advance (700 runs each):

| What went wrong | Careful, free | Average, free | Average with one $9.99 pack |
| --- | ---: | ---: | ---: |
| Nothing | 100% | 98% | 100% |
| 1 medium | 100% | 94% | 100% |
| 2 medium | 100% | 92% | 99% |
| 3 medium | 99% | 90% | 99% |
| 1 bad | 51% | 33% | 61% |
| 1 bad and 1 medium | 42% | 25% | 58% |
| 2 bad | 5% | 2% | 18% |
| 1 dead drug | 72% | 58% | 62% |
| 1 dead drug and 1 bad | 13% | 8% | 22% |

Contracts buy time and calm, not wins: whoever takes only what a step must have wins at least as often, and waits longer in the real rules.

**It gets harder on purpose, a little at every stage.** A choice the evidence does not support costs 8 points of risk in stages 1 and 2 and 18 in stages 9 and 10. From stage 3 on money covers less of each stage, step by step from 3.10 to 1.50 times the work.

## Opening choices

Background, city and first asset cost cash and give starting hype. The most expensive single choice costs $200,000 (owner, 26 December 2026, before $260,000), so two good ones fit into the $300,000. Expensive cities also raise every study cost by up to 3.5%. The city also changes what employees earn. Since full-v32 an expensive opening is a burden early and wins about twice as often with every grant ([numbers](#the-bottleneck-in-stages-2-and-3)). The values are in `start` in [balance.json](balance.json).

## Limits of the model

**Is there always a way on?** `node app/journeys.js` plays 1,440 whole companies from all 60 openings with six players who do not play sensibly: they tap everything, hire everybody, pay nobody, never raise more than they must, or live on big tickets and packs. After every step it checks that the player can still do something. Every company ends in approval, bankruptcy or Theranope. On 26 December 2026 it was run with 1,680 companies under the new rules and found no dead end.

Player types, reading times and pitching skill are assumptions. `node app/bot.js 800` plays the same three players through the real rules of the game and gives 49%, 46% and about 10%. The model runs jobs one after another. Players who run stages 4 and 5 together finish sooner and risk losing the stage 5 money if the drug dies in stage 4. It leaves out hires, networking and windfalls, which help players a little. It says nothing about how many people will pay.
