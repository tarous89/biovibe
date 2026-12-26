# Risk, and what a step needs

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

- Contracts that cut the risk take away up to 75% of it when every step of the stage has them, and up to 20% in stage 1. Employees do not change it.
- Right choices, reports and honest pitches take off a little more, wrong ones add. It never falls below a quarter of the start and never rises above 99%.
- **Checks.** In stage 1 the risk counts for the whole check: $350,000 less the risk, never under $50,000 or over $150,000. From stage 2 on it takes up to 20%.
- **Setbacks.** The chance of a medium setback is 60% of the risk. The last step then runs again for half the price. Dead drugs and stages that start again keep their own odds ([SETBACKS.md](SETBACKS.md)).

## What a step needs

The page "Start step 4.1" has three parts, in this order:

1. **Must have.** What the step uses up, such as animals, patients or fees (`C.items`), one piece of equipment, and a small [team](TEAMS.md#the-team-a-step-needs). Each row says "Required" and is picked from the start. Starting the step buys the equipment that is missing (`book`). Missing people are hired before, with the button on the team card. Whatever the company has already is shown as "Yours" or "Free".
2. **Save time,** if the player likes. Three options.
3. **Cut the risk,** if the player likes. Three options, see [three ways each](TEAMS.md#three-ways-each).

Every row has its price and does one thing. The time, the risk and the money in hand stand above the button as icons with their numbers. The button names the full price, starts the step and does nothing else. It stays inactive until the team is complete and the money is there. There are no two ways "in-house" and "outsourced" any more.

| Equipment | Steps | Price, once | Every hour |
|---|---|---:|---:|
| Cell incubator | 2.1, 2.2, 2.4 | $30,000 | $150 |
| Chromatograph | 2.3, 2.5, 3.1 | $40,000 | $250 |
| The patent safe | 3.3 | $20,000 | $50 |
| Freezer, minus 80 | 5.2, 7.2 | $20,000 | $100 |
| Mouse rooms | 3.2, 4.1, 4.2, 4.3 | $135,000 | $600 |
| Production tank | 5.1, 5.3, 10.2 | $140,000 | $900 |
| The archive | 6.1, 6.2, 6.3 | $150,000 | $400 |
| Heart monitor | 7.1, 7.3 | $300,000 | $800 |
| Scanner | 8.1, 8.2, 9.1 | $900,000 | $2,500 |
| The locked data | 8.3, 9.2, 9.3 | $1,500,000 | $3,000 |
| The printer | 10.1, 10.3 | $300,000 | $500 |

- It comes with somebody who runs it. Nobody has to be hired first.
- It costs money every hour, also while the player is away and while it is not used, until it is sold. It is kept for the next drug.
- It can be sold for 50% of its price, not while a running step uses it. When the money runs out, it is sold for the same price.
- Stage 1 has none on purpose. Every step after it has one, `app/check.js` checks it.
- The park shows an empty plot with the outline until it is bought. Then it stands next to the garage, or inside the building.
- Companies from before own the equipment of the stages they have reached, without running costs.

## Money

Rounds are 25% bigger than in full-v22, to make up for the higher risk and the running costs. Wins without buying anything, played by the bots through the real rules:

| | full-v22 | Now |
|---|---|---|
| Careful | 48% | 46% |
| Average | 46% | 42% |
| Only what a step must have, no contracts | | 44 to 50%, in twice the time |

Running costs of equipment are about $0.4M of the $120M a company spends. Whoever stays away for days pays more.
