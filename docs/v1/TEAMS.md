# People, AI and rankings

## Who does the work

Every job has one lead and up to five AI agents. "Labor" is a fee per job that grows with the stage.

| Lead | Time | Labor fee | Everyday trouble | Available |
| --- | ---: | ---: | ---: | --- |
| You | 100% | Free | 6% | From the start |
| Scientist or service provider | 70% | 40% | 16% | From the start |
| Expert | 45% | 100% to 145%, plus signing | 7% | From the start |
| AGI | 15% | 300% | 3% | After 3.3, with at least 60 hype when booking |

AI agents all cost the same, 10% of labor each. Each one helps less than the one before.

| Agents | 0 | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| You | 100% | 85% | 76% | 71% | 68% | 66% |
| Scientist | 70% | 60% | 53% | 50% | 48% | 46% |
| Expert | 45% | 38% | 34% | 32% | 31% | 30% |
| AGI | 15% | 13% | 11% | 11% | 10% | 10% |

- **An expert always costs money and is the most expensive person.** Paid once to sign and then for every job. The price depends on the city, the technology, the hype and the stage. See [ECONOMY.md](ECONOMY.md#what-people-cost).
- **An expert alone beats a scientist with five agents.** An expert with agents is the best normal team.
- **Agents need supervision.** Each one adds 2 points of everyday trouble unless an expert or AGI leads.
- **AGI beats everyone and costs three experts.** It never changes the biology.
- **Nothing goes below 10% of the time.** With AGI and five agents wherever allowed, a full run still takes about 12 to 15 hours of waiting.
- Agents unlock one at a time after 1.1, 1.5, 2.5, 3.3 and 6.3. Each one is **recruited** like a person and then works per job, so there is nothing to manage. Nobody joins by themselves.

## Rules

1. At the start only the founder works here. The booking screen lists the founder, everyone recruited so far and a card to recruit someone. AI agents are cards like everyone else. Time and cost update on every tap.
2. Agents and people can be added while a job runs. The fee covers only the unfinished part, and work already done stays done. A faster person takes over the lead. Extra risk of everyday trouble is drawn when an agent joins.
3. One lead per job and one job per lead. You can pitch, read reports and do every other activity while leading. Only one activity at a time.
4. **Hires.** People can be recruited from the first minute. Freelancers and partners cost nothing until they work. Experts are paid to sign: 60% of what they charge for one job. Every new name moves hype and risk. Up to three employees can join the company, after 1.1, 1.5 and 3.3. A hire takes the scientist or expert role at 40% off every job after a one-time retainer of half that stage's labor. **Hype discount:** whoever joins at 25, 50 or 75 hype works for 5%, 10% or 15% less, for good. It also lowers the retainer. AI agents and AGI always cost the same. They can lead one job at a time. At the end of each stage there is a 10% chance that one of them graduates or gets poached. Never in the middle of a job.
5. The lead changes speed, price and everyday trouble. The lead never changes a readout.

```text
time = solo time × max(0.10, lead × agents)
fee  = labor × (lead fee × city × (1 − hype discount) + 0.10 × agents)
       for an expert also × technology × stage
fee for agents added later = labor × 0.10 × new agents × unfinished share
```

## Rankings

The ranking is time from founding to approval, including nights and setbacks. Being active is an advantage, and that is intended.

- **Bootstrapped** lists companies that spent no purchased cash. It is the default board.
- **Open** lists everyone. Before purchased cash is spent for the first time, the game says the company will leave the Bootstrapped board.
- Players choose whether to appear and under which name. Show the top 100 and the player's own place. One best result per player.
- The server calculates every time from its own records. The browser never sends a score.
- A rank gives no cash or prizes.
- Changing prices, waits, odds or questions starts a new ranking season.
