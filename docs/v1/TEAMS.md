# People, AI and rankings

## Who does the work

Every job has one lead and up to five AI agents. Everybody but the founder gets one fee per stage, a share of what the studies of that stage cost.

| Lead | Time | Fee for a stage, share of its studies | Everyday trouble | Available |
| --- | ---: | ---: | ---: | --- |
| You | 100% | Free | 6% | From the start |
| Scientist or service provider | 70% | 20% | 16% | From the start |
| Expert | 45% | 40% to 60% | 7% | From the start |
| AGI | 15% | 125% | 3% | After 3.3, with at least 60 hype when booking |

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
- **Nothing goes below 10% of the time.** With AGI and five agents wherever allowed, a full run still takes about 12 to 15 hours of waiting.
- Agents unlock one at a time after 1.1, 1.5, 2.5, 3.3 and 6.3. Each one is **recruited** like a person and gets a fee per stage like a person. Nobody joins by themselves.

## Rules

1. At the start only the founder works here. The booking screen lists the founder, everyone recruited so far and a card to recruit someone. AI agents are cards like everyone else. Time and cost update on every tap.
2. Agents and people can be added while a job runs. Work already done stays done. A faster person takes over the lead. Extra risk of everyday trouble is drawn when an agent joins.
3. One lead per job and one job per lead. You can pitch, read reports and do every other activity while leading. Only one activity at a time.
4. **Hires.** People can be recruited from the first minute. Whoever joins is paid for the open stage and works on every step left in it, repeats included. In the next stage they are on the list with their new fee, and are paid when the player picks them. **Letting go:** anybody but the founder can be let go when they are not leading a job. It costs 3 hype, 1 for a machine, they never come back, and risk rises if the steps they are good at come in this stage or the next. Every new name moves hype and risk. Up to three employees can join the company, after 1.1, 1.5 and 3.3. A hire takes the scientist or expert role at 40% less than a freelancer. **Hype discount:** whoever joins at 25, 50 or 75 hype works for 5%, 10% or 15% less, for good. It also lowers the retainer. AI agents and AGI always cost the same. They can lead one job at a time. At the end of each stage there is a 10% chance that one of them graduates or gets poached. Never in the middle of a job.
5. The lead changes speed, price and everyday trouble. The lead never changes a readout.

```text
time = solo time × max(0.10, lead × agents)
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
