# Risk, and in-house or outsourced

Asked for by the owner on 26 December 2026, built since full-v23. The numbers are in [balance.json](balance.json) under `risk`, `tools`, `investors.seed` and `odds`.

## What the meters do

- **Hype and evidence unlock investors.** Hype stands at the top. Evidence is 10 for every finished stage and only stands on the investor page.
- **Risk alone decides how big the checks are.** A good team and good results bring it down. The game says only "Lower your risk to get bigger checks" and never shows the sum.
- A wrong answer in a pitch still halves that one check.

## Risk

Every stage starts with an inherited risk, highest at the start and lower with every stage.

| Stage | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Starts at | 90% | 85% | 80% | 75% | 65% | 55% | 45% | 35% | 25% | 15% |

- A full team on every step takes half of it away, less points take less. Contractors count like a team. In stage 1, where the founder works alone, the work takes away a fifth.
- Right choices, reports and honest pitches take off a little more, wrong ones add. It never falls below a quarter of the start and never rises above 99%.
- **Checks.** In stage 1 the risk counts for the whole check: $350,000 less the risk, never under $50,000 or over $150,000. From stage 2 on it takes up to 20%.
- **Setbacks.** The chance of a medium setback is 70% of the risk. The last step then runs again for half the price. Dead drugs and stages that start again keep their own odds ([SETBACKS.md](SETBACKS.md)).

## In-house or outsourced

The page "Who does it?" starts with two ways, next to each other, each with what it needs, its price and its time. Below stands one row for everything it takes, with its price and the labels "Required", "Saves time", "Lowers risk" or "More delays". The first row is the step itself, such as animals, patients or fees (`C.items`), and costs the same both ways. "Lowers risk" stands on everybody who adds points while the step has fewer than a good team brings. Risk has no number on that page.

- **In-house:** the company's equipment, the founder, the employees and AI agents.
- **Outsourced:** freelancers, firms and big tickets. They bring their own equipment, and the fee is for one step. The company's own team does not count, and stays free for the other stage when two run at the same time.

A fee never depends on whether the company owns the equipment.

| Equipment | Steps | Price, once | Cheapest contractors for the same steps | Who can run it |
|---|---|---:|---:|---|
| Cell incubator | 2.1, 2.2, 2.4 | $30,000 | $300,000 | Anybody |
| Freezer, minus 80 | 5.2, 7.2 | $20,000 | $6,000,000 | Discovery lab |
| Chromatograph | 2.3, 2.5, 3.1 | $40,000 | $600,000 | Discovery lab |
| Mouse rooms | 3.2, 4.1, 4.2, 4.3 | $135,000 | $780,000 | Animal studies |
| Production tank | 5.1, 5.3, 10.2 | $140,000 | $1,300,000 | Manufacturing |
| The archive | 6.1, 6.2, 6.3 | $150,000 | $4,200,000 | Regulatory and legal |
| Heart monitor | 7.1, 7.3 | $300,000 | $600,000 | Clinical trials |
| Scanner | 8.1, 8.2, 9.1 | $900,000 | $26,400,000 | Clinical trials |
| The locked data | 8.3, 9.2, 9.3 | $1,500,000 | $35,500,000 | Data and statistics |
| The printer | 10.1, 10.3 | $300,000 | $1,000,000 | Anybody |

- Bought once, no running costs, kept for the next drug. Buying costs at most half of outsourcing, `app/check.js` checks it.
- To buy it, the company needs an employee of that department.
- Freelancers cost more since full-v23, up to the owner's limit of $500,000. Steps without equipment: stage 1 and 3.3.
- The park shows an empty plot with the outline until it is bought. Then it stands next to the garage, or inside the building.
- Companies from before own the equipment of the stages they have reached.

## Money

Rounds are 17% bigger than in full-v22, to make up for the higher risk. Wins without buying anything, played by the bots through the real rules:

| | full-v22 | Now |
|---|---|---|
| Careful | 48% | 50% |
| Average | 46% | 42% |
| Founder without a team | 34% | about 13% |

A founder alone has it harder on purpose: people and firms lower the risk.
