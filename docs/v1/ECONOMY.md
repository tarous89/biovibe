# Money

All numbers live in [balance.json](balance.json). [simulate.py](simulate.py) plays the whole game thousands of times with them. Rerun it after any change.

## How money moves

- **Every job has a study cost.** It pays for materials, labs, clinics and overheads. The only free one is 1.1. Doing the work yourself saves the labor fee, not the study cost.
- **Labor is optional.** You, a scientist, an expert or AGI can lead, with up to five AI agents. See [TEAMS.md](TEAMS.md).
- **Nothing is charged while the player is away.** No payroll timer and no cost for being asleep. The cost of time appears when work has to be repeated.
- **Reports cost money** and give a clue and 3 hype. A wrong first answer earns a third of the hype. The answer is still explained.

| Stage | Waiting, alone | Study cost | Reports | Round | Minimum | Maximum |
| --- | ---: | ---: | ---: | --- | ---: | ---: |
| 1 Research strategy | 4 min | $900 | $1,450 | Friends and family | $1,500 | $3,000 |
| 2 Discovery | 20 min | $6,000 | $1,600 | Pre-seed | $11,000 | $22,000 |
| 3 Candidate development | 1 h | $12,000 | $2,800 | Seed | $21,000 | $42,000 |
| 4 Preclinical | 2 h | $27,000 | $5,600 | Series A | $61,000 | $122,000 |
| 5 CMC and supply | 2 h | $27,000 | $3,800 | shares Series A | | |
| 6 Trial authorization | 3 h | $45,000 | $7,000 | Series A extension | $48,000 | $96,000 |
| 7 Phase I | 4.5 h | $85,000 | $12,500 | Series B | $92,000 | $184,000 |
| 8 Phase II | 6 h | $165,000 | $23,000 | Series C | $195,000 | $390,000 |
| 9 Phase III | 9 h | $330,000 | $42,000 | IPO | $370,000 | $740,000 |
| 10 Approval | 12 h | $300,000 | $40,000 | Follow-on | $240,000 | $480,000 |

## Fundraising

1. **A round opens when you reach a milestone and closes for good.** It stays open until you close it or finish the stage. Players can read reports first to raise hype, then pitch.
2. **The milestone guarantees the lead investor.** That check is the minimum. A bad pitch costs pride, not the round.
3. **Hype adds seats.** A second investor joins at 25 hype, then 50, 75 and 90. Each one adds a quarter of the gap between minimum and maximum.
4. **One pitch per seat.** A good pitch gets the full check. A missed one gets half. No retries.
5. **Closing spends attention.** Each extra investor signed costs 5 hype.
6. **A second drug raises less.** A milestone the company already raised on pays 50%. A new milestone pays in full.

There is no other repeatable source of cash.

## Hype

Hype runs from 0 to 100. It buys investors and access to AGI. It no longer discounts work.

It fades faster the higher it is: one point every 4 hours below 50, every 2 hours from 50, and every hour from 75. Gains come from decisions (1), reports (3), one in-game post per stage (2) and finishing a stage (3 to 8). In the simulation, careful players enter most rounds from Series A onward with about 65 to 70 hype and average players with about 55.

## Running out

If the next study cost cannot be paid and the round is closed, the company is out of runway. No timer runs. The screen lists three choices in this order:

1. **Sell the asset.** A larger company buys the drug. The company keeps its name, people and badges and starts a new drug at stage 2. The price is 70% of a medium round, at least $25,000.
2. **Close the company.** Get the ending card and start a new one.
3. **Find more runway.** Opens the store.

## Packs

| Pack | Price | Gives | At Seed | At Series B | At IPO |
| --- | ---: | --- | ---: | ---: | ---: |
| Wedding Envelope | $4.99 | 45% of a medium round | $14,175 | $62,100 | $249,750 |
| Family Office | $9.99 | One medium round | $31,500 | $138,000 | $555,000 |
| The Favorite Child | $19.99 | 2.2 medium rounds | $69,300 | $303,600 | $1,221,000 |
| Early Inheritance | $49.99 | 6 medium rounds | $189,000 | $828,000 | $3,330,000 |

A medium round is the lead investor plus two more. The amount follows the current milestone, so a pack is never worthless late in the game. The exact dollar and game amounts are fixed before payment.

## Simulation results

10,000 runs each. *Careful* picks the supported option 92% of the time, reads every report and takes no shortcuts. *Average* picks it 72% of the time, reads 60% of reports and takes some shortcuts. *Reckless* guesses and takes most shortcuts.

| Player | Approved | Waiting | Days | Average spend |
| --- | ---: | ---: | ---: | ---: |
| Careful, free | 49% | 43 h | 3.0 | $0 |
| Average, free | 29% | 45 h | 4.4 | $0 |
| Reckless, free | 9% | 52 h | 5.2 | $0 |
| Careful, free, sells and restarts up to twice | 65% | 45 h | 3.0 | $0 |
| Average, free, sells and restarts up to twice | 38% | 46 h | 4.5 | $0 |
| Average, may buy one $9.99 pack when broke | 61% | 48 h | 5.0 | $7 |
| Average, may buy three $9.99 packs when broke | 85% | 52 h | 5.2 | $11 |
| Average, expert and 3 agents on every job | 91% | 17 h | 3.1 | $115 |
| Average, AGI and 5 agents whenever allowed | 91% | 14 h | 3.0 | $232 |

Days assume someone who checks the game all day. A careful player who notices finished work about four hours late takes about 8 days and succeeds 40% of the time.

What one bad event does, with the number of setbacks fixed in advance (5,000 runs each):

| What went wrong | Careful, free | Average, free | Average with one $9.99 pack |
| --- | ---: | ---: | ---: |
| Nothing | 100% | 100% | 100% |
| 1 medium | 100% | 99% | 100% |
| 2 medium | 99% | 84% | 100% |
| 3 medium | 95% | 43% | 100% |
| 1 bad | 68% | 22% | 100% |
| 1 bad and 1 medium | 39% | 9% | 99% |
| 2 bad | 3% | 0% | 49% |
| 1 dead drug | 67% | 19% | 96% |
| 1 dead drug and 1 bad | 15% | 1% | 36% |

Every skill counts for a careful player. Skipping all reports lowers approval from 48% to 37%. Poor choices lower it to 32%, and so does poor pitching. Taking every shortcut lowers it to 3%.

**It is tight on purpose, so small changes matter.** Rounds 10% smaller drop a careful player from 49% to 32%. Rounds 10% larger lift them to 70%. Setback odds a quarter higher give 36%, a quarter lower give 62%. Treat these as starting values and tune them with real data.

## Opening choices

Background, city and first asset cost cash and give starting hype. Expensive cities also raise every study cost by up to 3.5%. All 60 affordable combinations land between 44% and 53% for a careful player, so the choice is about style. The values are in `start` in [balance.json](balance.json).

## Limits of the model

Player types, reading times and pitching skill are assumptions. The model runs jobs one after another, so real players who run stages 4 and 5 together will be somewhat faster. It leaves out hires, networking, windfalls and coming clean about shortcuts. It says nothing about how many people will pay.
