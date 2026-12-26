# People, AI and rankings

Rebuilt on 26 December 2026 from the owner's plan. What was decided: [DECISIONS.md](DECISIONS.md#paid-by-the-hour-points-and-offices-26-december-2026). Numbers: `wages`, `team`, `tasks` and `firing` in [balance.json](balance.json). People: `app/staff.js` and `app/content.js`.

## Two kinds of help

| | Employees | Contracts |
| --- | --- | --- |
| Who | 60 people, and nobody else ever | Freelancers, data sets, AI agents, firms, the big house of the stage, big tickets |
| Paid | By the real hour, $100 to $5,000, also when idle and while the player is away | Once, for **one step** |
| Do | The step itself. More people, faster steps | One thing: **cut the risk** or **save time** |
| Needed | Yes, a small team for every step | Never |
| At HQ | Always, inside the building once there is one | Outside, until the step is done |
| Can say no | Yes, with a reason. They can be asked again in the next stage | No |
| Can be let go | Yes. It costs nothing, but they never come back | No |

## The team a step needs

The founder counts. A step does not start with fewer people. Whoever is there is shown as "Free". If somebody is missing, the button leads to hiring and back to the step. When nobody is left to hire, the step starts with the people there are.

Prices of one contract:

| Stage | Team | Freelancer or data set | AI agent | Firm | Big house | Big ticket |
| ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | $10,000 | $10,000 | $100,000 | $100,000 | $300,000 |
| 2 | 2 | $40,000 | $10,000 | $100,000 | $150,000 | $500,000 |
| 3 | 3 | $80,000 | $15,000 | $160,000 | $400,000 | $1,200,000 |
| 4 | 5 | $150,000 | $25,000 | $400,000 | $1,000,000 | $3,000,000 |
| 5 | 6 | $150,000 | $25,000 | $400,000 | $1,000,000 | $3,000,000 |
| 6 | 8 | $200,000 | $40,000 | $800,000 | $2,000,000 | $6,000,000 |
| 7 | 11 | $300,000 | $80,000 | $2,000,000 | $5,000,000 | $15,000,000 |
| 8 | 14 | $400,000 | $120,000 | $6,000,000 | $15,000,000 | $45,000,000 |
| 9 | 17 | $500,000 | $200,000 | $20,000,000 | $50,000,000 | $80,000,000 |
| 10 | 20 | $500,000 | $200,000 | $20,000,000 | $50,000,000 | $80,000,000 |

## Time

Everybody on the payroll brings points, 1 to 9, and half as much again at what they are good at.

```text
time = solo time × work of the stage × 5 / points of the team, never less than 3 seconds
```

- **Contracts that save time** take a part of it: an AI agent 15%, a firm 35%, the big house 60%, a big ticket 95%. Each takes its part of what the others leave. They can also be signed while the step runs. There the player taps one or more, sees the new time left and pays once with the button. A tap on a row never buys anything.
- **Contracts that cut the risk** are signed before the step starts. They take away a part of that step's risk: a freelancer or data set 50%, a firm 80%, a big ticket all of it ([RISK.md](RISK.md)).
- Nobody does both. The label on the row says which one and how much.
- Two steps at the same time share the team. Contracts count only for their own step.
- **Nobody brings better biology.** No contract changes a readout.
- The first two steps are for the founder alone. Hiring, contracts and points appear with step 1.3.
- The most expensive big tickets are out of reach for free players on purpose. The owner: "these are made for buying funding".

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

Salaries and the lease run day and night. At zero everybody leaves, the company is back in the garage and running work goes on at the founder's speed. Nothing else is lost, and the people can be asked again. There is no safety stop, because the owner did not want one. Instead the run rate stands on the money page and at HQ, and the [messages to absent players](../../server/README.md) after 1, 2, 3 and 7 days say what a day costs and how long the money lasts. One of them can be that another company made an employee an offer: the player pays 10% more an hour or the person leaves for good. Nobody leaves before the answer.

## Three ways each

The page "Start step" offers at most three contracts to save time and three to cut the risk (`offers` in `app/engine.js`): a small, a medium and a big one. The owner's rule of 26 December 2026: each next one costs more and does more, about $10K, $100K and $500K at the beginning.

| | Small | Medium | Big |
| --- | --- | --- | --- |
| Save time | Freelancer or AI agent, 15% | Firm 35%, or the big house of the stage 60% | Big ticket, 95% |
| Cut the risk | Freelancer or data set, half of what is possible | Firm, 80% of it | Big ticket, all of it |

Every step has at least one freelancer, a person with a funny name and a funny job title such as Russ Hour, "Freelancer, already late for the next job". A freelancer who saves time costs as much as an AI agent. The 21 freelancers are in `app/staff.js`, `app/people.js` and `app/content.js`, each with a face of their own.

If several fit, the company's own dice pick one, so that the next company meets somebody else. The three stay the same while a step is open or runs. `app/check.js` checks all steps.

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
