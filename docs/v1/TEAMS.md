# People, AI and rankings

Rebuilt on 26 December 2026 from the owner's plan. What was decided: [DECISIONS.md](DECISIONS.md#paid-by-the-hour-points-and-offices-26-december-2026). Numbers: `wages`, `team`, `tasks` and `firing` in [balance.json](balance.json). People: `app/staff.js` and `app/content.js`.

## Two kinds of help

| | Employees | Contracts |
| --- | --- | --- |
| Who | 60 people, and nobody else ever | Freelancers, AI agents, firms, the big house of the stage, big tickets |
| Paid | By the real hour, $100 to $5,000, also when idle and while the player is away | Once, for **one step** |
| Work on | Every step that runs | That step. Then they leave |
| At HQ | Always, inside the building once there is one | Outside, until the step is done |
| Can say no | Yes, with a reason. They can be asked again in the next stage | No |
| Can be let go | Yes. It costs nothing, but they never come back | No |

## Points

Everybody brings points. A step has work in it, and twice the points take half the time.

```text
time = solo time × work of the stage × 5 / points, never less than 3 seconds
in-house   = founder 5 + employees, half as much again at what they are good at + AI agents
outsourced = founder 5 + contracts
```

Every step is done [in-house or outsourced](RISK.md). Two steps in-house at the same time share the team. Contracts count only for their own step. "A good team has" on the booking screen is the second column. Nobody has to reach it.

Points and price of one contract:

| Stage | A good team | Freelancer | AI agent | Firm | Big house | Big ticket |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 5 | 2, $10,000 | 1, $10,000 | 3, $100,000 | 8, $100,000 | 95, $300,000 |
| 2 | 8 | 3, $40,000 | 2, $10,000 | 5, $100,000 | 12, $150,000 | 150, $500,000 |
| 3 | 15 | 5, $80,000 | 3, $15,000 | 9, $160,000 | 23, $400,000 | 285, $1,200,000 |
| 4 | 25 | 9, $150,000 | 5, $25,000 | 15, $400,000 | 38, $1,000,000 | 475, $3,000,000 |
| 5 | 25 | 9, $150,000 | 5, $25,000 | 15, $400,000 | 38, $1,000,000 | 475, $3,000,000 |
| 6 | 40 | 14, $200,000 | 7, $40,000 | 24, $800,000 | 60, $2,000,000 | 760, $6,000,000 |
| 7 | 70 | 25, $300,000 | 12, $80,000 | 42, $2,000,000 | 105, $5,000,000 | 1330, $15,000,000 |
| 8 | 100 | 35, $400,000 | 17, $120,000 | 60, $6,000,000 | 150, $15,000,000 | 1900, $45,000,000 |
| 9 | 145 | 50, $500,000 | 25, $200,000 | 87, $20,000,000 | 218, $50,000,000 | 2750, $80,000,000 |
| 10 | 145 | 50, $500,000 | 25, $200,000 | 87, $20,000,000 | 218, $50,000,000 | 2750, $80,000,000 |

- **Late steps need tens of employees,** or an expensive firm, or a mix. An employee brings 1 to 9 points, 4.5 on average.
- **A big ticket saves about 95%** even next to a full team, and costs several times a firm. The most expensive ones are out of reach for free players on purpose. The owner: "these are made for buying funding".
- **Nobody brings better biology.** Points change the time, never a readout. Somebody who knows the step makes everyday trouble rarer, and every AI agent adds 2 points of it.
- Freelancers and firms are offered only at the steps they are good at. The big house works on every step of its stage.
- The first two steps are for the founder alone. Hiring, contracts and points appear with step 1.3.

## Offices

| Employees | Place | Lease |
| ---: | --- | ---: |
| Up to 3 | The garage | Free |
| 4 to 10 | An office | $500 an hour |
| 11 to 30 | A building | $4,000 an hour |
| 31 and more | Headquarters | $20,000 an hour |

The move happens by itself with the hire that needs it, and the hiring screen shows the new run rate before the tap. Fewer people, smaller place.

## Hiring and letting go

1. **An offer can be refused.** 35% say no at 0 hype, 5% at 100. The reason is their own. The answer is fixed for the stage, so asking twice does not help.
2. **Hype lowers wages:** 5, 10 or 15% less for whoever joins at 25, 50 or 75 hype. The city changes them by −15 to +25%. Nobody ever costs less than $100 or more than $5,000.
3. **Letting go is final and free.** It costs 3 hype, 1 for loyal people such as Enzo, and risk rises if nobody else knows the steps they are good at. Everybody reacts in their own way.
4. At the end of each stage there is a 10% chance that one of them leaves.

## When the money runs out

Salaries and the lease run day and night. At zero everybody leaves, the company is back in the garage and running work goes on at the founder's speed. Nothing else is lost, and the people can be asked again. There is no safety stop, because the owner did not want one. Instead the run rate stands on the money page and at HQ, and [one message a day](../../server/README.md) tells absent players what it costs, for up to two weeks.

## Big tickets

One step, once. The list is `big` in `app/content.js`, each with a true sentence and [sources](REFERENCES.md#big-ways-to-spend). They never change the science or which decision is right, and must not contradict what a decision teaches. That is why these are **not** offered: starting in Australia (6.1), an own factory (5.1), a control arm of old records only (8.2). Bruce Loose also brings 5 hype.

Every one stands in front of the building as its own pixel object while it works. A tap tells what it does and what is true about it.

## Companies from before 26 December 2026

Whoever was paid for an open stage works on it to its end without another charge, and a robot lab or CRO that was bought for good stays bought. Nobody is on the payroll until the player hires somebody.

## Rankings

The ranking is time from founding to approval, including nights and setbacks. Being active is an advantage, and that is intended.

- **Bootstrapped** lists companies that spent no purchased cash. It is the default board.
- **Open** lists everyone. Before purchased cash is spent for the first time, the game says the company will leave the Bootstrapped board.
- Players choose whether to appear and under which name. Show the top 100 and the player's own place. One best result per player.
- The server calculates every time from its own records. The browser never sends a score.
- A rank gives no cash or prizes.
- Changing prices, waits, odds or questions starts a new ranking season.
