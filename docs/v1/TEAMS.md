# People, AI and rankings

## Who does the work

Every job has one lead and up to five AI agents. Everybody but the founder gets one fee per stage, a share of what the studies of that stage cost.

| Lead | Time | Fee for a stage, share of its studies | Everyday trouble | Available |
| --- | ---: | ---: | ---: | --- |
| You | 100% | Free | 6% | From the start |
| Scientist or service provider | 70% | 20% | 16% | From the start |
| Expert | 45% | 40% to 60% | 7% | From the start |
| AGI | 15% | 125% | 3% | After 3.3, with at least 90 hype when booking |

AI agents all cost the same, 5% of the studies each. Each one helps less than the one before.

| Agents | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| You | 100% | 85% | 76% | 71% | 68% | 66% |
| Scientist | 70% | 60% | 53% | 50% | 48% | 46% |
| Expert | 45% | 38% | 34% | 32% | 31% | 30% |
| AGI | 15% | 13% | 11% | 11% | 10% | 10% |

- **An expert always costs money and is the most expensive person.** One fee for every stage. The price depends on the city, the technology, the hype and the stage. See [ECONOMY.md](ECONOMY.md#what-people-cost).
- **An expert alone beats a scientist with five agents.** An expert with agents is the best normal team.
- **Agents need supervision.** Each one adds 2 points of everyday trouble unless an expert or AGI leads.
- **AGI beats everyone and costs two to three experts.** It never changes the biology.
- **Without heavy help nothing goes below 10% of the time.** With AGI and five agents wherever allowed, a full run still takes about 9 hours of waiting.
- Agents unlock one at a time after 1.1, 1.5, 2.5, 3.3 and 6.3. Each one is **recruited** like a person and gets a fee per stage like a person. Nobody joins by themselves.

## Heavy help

Asked by the owner on 25 December 2026: players had money but no way to use it against a wait, and most of them left during one. So every stage has one big house that can be signed for any step, before it starts or while it runs. It works under whoever leads, on top of agents, needs no slot and changes neither the risk nor the science.

| Stage | House | Time left of a step | Fee, share of the studies still to do |
| ---: | --- | ---: | ---: |
| 1 | Institute of Knowing, experts, a lawyer and a small lab | 20% | 45% |
| 2 | Forty Arms, robot lab | 20% | 60% |
| 3 | Moonlight Chemistry, discovery CRO | 15% | 60% |
| 4 | Noah and Daughters, safety CRO | 12% | 60% |
| 5 | Stainless, drug factory | 12% | 60% |
| 6 | Comma and Partners, regulatory house | 10% | 60% |
| 7 | Hotel Phase One, clinic | 10% | 60% |
| 8 | Everywhere Clinical, global CRO | 10% | 40% |
| 9 | The Whole Army, largest CRO | 8% | 38% |
| 10 | The War Room, filing team | 8% | 38% |

- A founder with heavy help waits 3 to 18 seconds a step in stage 1, 24 to 72 seconds in stage 2, 1.5 to 4.5 minutes in stage 3 and 17 to 22 minutes in stage 10. With an expert it is less than half of that.
- One fee for the rest of the stage, repeats included, multiplied by the city like every person. A new drug signs again.
- **Paying to finish at once does not exist.** The help is somebody who does the work.
- Every person, agent and house shows the time it saves next to its price.
- The share falls in late stages because there the studies eat most of a round. With the same share all the way, nobody could pay for help where the waits are longest.

## Other big ways to spend

Asked by the owner on 25 December 2026: players must always have a way to spend big on speed, it must be expensive, possible in real life at that stage, and serve the goal of the stage. The time saved may be exaggerated. Each one was checked against [sources](REFERENCES.md#big-ways-to-spend) and is offered only at the steps where it would really help. The list is `big` in `app/content.js`.

| Stage | Offer | Steps | Price, share of all studies of the stage |
| ---: | --- | --- | ---: |
| 2, 3 | Arms and Brains, an AI company with a robot lab, **bought for good** | 2.1, 2.2, 2.3, 2.5, 3.1 | 160% |
| 3 | The Mouse Hotel, a ready animal colony | 3.2 | 60% |
| 4 | The Whole Corridor, reserved study rooms and animals | 4.1, 4.2 | 60% |
| 5 | The Other Factory, a second plant in parallel | 5.1, 5.3 | 60% |
| 6 | The Formers, retired agency reviewers | 6.1, 6.3 | 60% |
| 7, 8, 9 | Yours Truly Clinical, a whole CRO, **bought for good** | every step | 160% |
| 8 | The Long Memory, a real-world control arm | 8.2 | 60% |
| 9 | Six More Flags, more countries | 9.1 | 60% |
| 10 | The Golden Ticket, a priority review voucher | 10.1 | 60% |

- **The first big one, house or not, leaves 8 to 20% of the wait. Every further one halves what is left.** Never below 3 seconds.
- What is bought for good works by itself in every step it fits, without another fee, also for the next drug. The price is the one of the stage in which it is bought.
- The city does not change these prices.
- They never change the science, the risk or which decision is right, and must not contradict what a decision teaches. That is why these are **not** offered: starting in Australia (6.1 teaches not to pick a country for speed or tax), an own factory (5.1), a control arm of old records only (8.2), a safety study and a factory before the result (helps the next stage), a genetics company in stage 1 (sells seconds).
- 1.4, 1.5, 2.4, 3.3, 4.3, 5.2, 6.2, 10.2 and 10.3 have only the big house. An own lab may not repeat its own result, so it does not help in 2.4.
- **Everything big stands in the yard at HQ** as its own pixel object with a name, at most four at a time. A tap tells what it does and what is true about it. What was rented leaves with its stage.

## Rules

1. At the start only the founder works here. The booking screen lists the founder, everyone recruited so far and a card to recruit someone. AI agents are cards like everyone else. Time and cost update on every tap.
2. Agents and people can be added while a job runs. Work already done stays done. A faster person takes over the lead. Extra risk of everyday trouble is drawn when an agent joins.
3. One lead per job and one job per lead. You can pitch, read reports and do every other activity while leading. Only one activity at a time.
4. **Hires.** People can be recruited from the first minute. Whoever joins is paid for the open stage and works on every step left in it, repeats included. In the next stage they are on the list with their new fee, and are paid when the player picks them. **Letting go:** anybody but the founder can be let go when they are not leading a job. It costs 3 hype, 1 for a machine, they never come back, and risk rises if the steps they are good at come in this stage or the next. Every new name moves hype and risk. Up to three employees can join the company, after 1.1, 1.5 and 3.3. A hire takes the scientist or expert role at 40% less than a freelancer. **Hype discount:** whoever joins at 25, 50 or 75 hype works for 5%, 10% or 15% less, for good. It also lowers the retainer. AI agents and AGI always cost the same. They can lead one job at a time. At the end of each stage there is a 10% chance that one of them graduates or gets poached. Never in the middle of a job.
5. The lead changes speed, price and everyday trouble. The lead never changes a readout.

```text
time = solo time × max(0.10, lead × agents) × big help, never less than 3 seconds
fee for a stage = studies still to do in the stage × share × city × (1 − hype discount), for an expert also × technology
a step costs  = its study + the fees of people who are not paid for this stage yet
```

## Rankings

The ranking is time from founding to approval, including nights and setbacks. Being active is an advantage, and that is intended.

- **Bootstrapped** lists companies that spent no purchased cash. It is the default board.
- **Open** lists everyone. Before purchased cash is spent for the first time, the game says the company will leave the Bootstrapped board.
- Players choose whether to appear and under which name. Show the top 100 and the player's own place. One best result per player.
- The server calculates every time from its own records. The browser never sends a score.
- A rank gives no cash or prizes.
- Changing prices, waits, odds or questions starts a new ranking season.
