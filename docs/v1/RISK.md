# Risk, evidence and instruments

Asked for by the owner on 26 December 2026. Built since full-v22. The numbers are in [balance.json](balance.json) under `risk`, `tools` and `odds`.

## Three meters

- **Hype** is how much people talk about the company. **Evidence** is 10 for every finished stage. Their average unlocks investors, as before.
- **Risk** makes the checks smaller: up to 10% off every check when nobody has done anything about it, nothing when the stage is as safe as it gets.

## Risk

Every stage starts with an **inherited risk**. It is the most a stage has before anybody makes a mistake, highest at the start and lower with every stage.

| Stage | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|
| Before full-v22 | 14 | 12 | 10 | 12 | 12 | 10 | 10 | 8 | 10 |
| Now | 65 | 55 | 45 | 40 | 35 | 35 | 30 | 25 | 15 |

- A full team on every step takes half of it away, less points take less. Contractors count like employees.
- Right choices, reports and honest pitches take off a little more, wrong ones add. It never falls below a quarter of what the stage started with and never rises above 95%.
- This is the risk of a **medium setback**. The last step runs again and costs half. Dead drugs and stages that start again keep their own odds ([SETBACKS.md](SETBACKS.md)).
- In real life about 92 of 100 drugs that enter Phase I never reach patients ([source](REFERENCES.md#the-places-in-the-park)). With those odds for a dead drug 1 to 3% of players would win, so the game does not use them.

## Instruments

A step can need an instrument. Without it the step does not start.

| Step | Instrument | Price, once | Who can run it |
|---|---|---|---|
| 2.2 | Cell incubator | $30,000 | Anybody |
| 3.1 | Chromatograph | $40,000 | Discovery lab |
| 3.2 | Freezer, minus 80 | $20,000 | Discovery lab |
| 4.1 | Mouse rooms | $135,000 | Animal studies |
| 5.3 | Production tank | $140,000 | Manufacturing |
| 6.1 | The archive | $150,000 | Regulatory and legal |
| 7.1 | Heart monitor | $400,000 | Clinical trials |
| 8.1 | Scanner | $900,000 | Clinical trials |
| 9.2 | The locked data | $2,000,000 | Data and statistics |
| 10.1 | The printer | $900,000 | Anybody |

- **Bought once, no running costs, kept for the next drug.** A running cost of 1% of the price an hour was simulated: it changes nothing for people who play, and takes about $4M from somebody who is often away.
- To buy one, the company needs an employee of that department. Hiring them can be the way to get it.
- **A contractor who knows the step brings their own**, so nobody gets stuck. It leaves with them. AI agents cannot.
- The park shows an empty plot with the outline until it is bought. Then it stands next to the garage, or inside the building.
- Companies from before own the instruments of the stages they have reached.

## Money

Rounds are 7% bigger, and a repeated last step costs half, to make up for the higher risk and the instruments. Wins without buying anything, 1,200 companies played by `app/check.js` and the bots in `app/bot.js`:

| | Before | Now |
|---|---|---|
| Careful | 48% | 47% |
| Average | 46% | 40% |
| Founder without a team | 34% | 15 to 20% |

A founder alone has it harder on purpose: people and firms lower the risk. Setbacks in the first three stages happen about twice as often as before. Many players leave early, so watch this after a release.
