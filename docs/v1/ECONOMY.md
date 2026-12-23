# Money

All numbers live in [balance.json](balance.json). [simulate.py](simulate.py) plays the whole game thousands of times with them. Rerun it after any change.

## How money moves

- **Every job has a study cost.** It pays for materials, labs, clinics and overheads. The only free one is 1.1. Doing the work yourself saves the labor fee, not the study cost.
- **Labor is optional.** You, a scientist, an expert or AGI can lead, with up to five AI agents. See [TEAMS.md](TEAMS.md).
- **Nothing is charged while the player is away.** No payroll timer, and hype stands still when no work is running. The cost of time appears when work has to be repeated.
- **Optional spending is blocked when it would leave the stage's own study costs unpaid.** Nobody goes broke in the first ten minutes over a report.
- **Reports cost money** and give a clue, 3 hype and 2 points less risk. A rough one gives 1 hype and 1 point more risk. The answer is still explained.

| Stage | Waiting, alone | Study cost | Reports | Round | Minimum | Maximum |
| --- | ---: | ---: | ---: | --- | ---: | ---: |
| 1 Research strategy | 4 min | $900 | $1,450 | Friends and family | $1,500 | $3,000 |
| 2 Discovery | 20 min | $6,000 | $1,600 | Pre-seed | $11,000 | $22,000 |
| 3 Candidate development | 1 h | $12,000 | $2,800 | Seed | $21,000 | $37,000 |
| 4 Preclinical | 2 h | $27,000 | $5,600 | Series A | $61,000 | $107,000 |
| 5 CMC and supply | 2 h | $27,000 | $3,800 | shares Series A | | |
| 6 Trial authorization | 3 h | $45,000 | $7,000 | Series A extension | $48,000 | $84,500 |
| 7 Phase I | 4.5 h | $85,000 | $12,500 | Series B | $92,000 | $162,000 |
| 8 Phase II | 6 h | $165,000 | $23,000 | Series C | $195,000 | $343,000 |
| 9 Phase III | 9 h | $330,000 | $42,000 | IPO | $370,000 | $650,000 |
| 10 Approval | 12 h | $300,000 | $40,000 | Follow-on | $240,000 | $422,000 |

## Fundraising

1. **A round opens when you reach a milestone and closes for good.** It stays open until you close it or book the last job of the stage, and then closes by itself. Series A stays open until stages 4 and 5 are both done. Players can read reports first to raise hype, then pitch.
2. **The milestone guarantees the lead investor.** That check is the minimum. A bad pitch costs pride, not the round.
3. **Hype adds seats.** A second investor joins at 20 hype, then at 40, 60 and 75. Each one adds a quarter of the gap between minimum and maximum.
4. **One pitch per seat.** A good pitch gets the full check. A missed one gets half. A networking introduction lets the player redo one missed pitch per round.
5. **Closing spends attention.** Each extra investor signed costs 5 hype.
6. **Early calls.** In stage 1, an angel calls at 35 hype for $500, a seed fund at 45 for $750 and a tier-one fund at 55 for $1,500. They expect fast news in return, which adds 1, 2 and 5 points of risk. Later rounds get the same idea, with amounts set when they are built.
7. **A second drug raises less.** A milestone the company already raised on pays 45%. A new milestone pays in full.

There is no other repeatable source of cash.

## Hype

Hype runs from 0 to 100. It brings investors, access to AGI and a small [discount on new people](TEAMS.md#rules).

It fades only while work is running, and faster the higher it is: one point every 4 hours below 50, every 2 hours from 50, and every hour from 75. Faster teams therefore keep more hype. Every choice changes it. Decisions give −3 to +4, reports 1 to 3, a pitch −1 or +1, one in-game post per stage 2 or more, and finishing a stage 3 to 8. In the simulation, careful players enter most rounds from Series A extension onward with about 65 hype and average players with about 53. That means four investors for a careful player and three for an average one. The fifth almost always takes a lucky event or a shortcut, which is the joke.

## Running out

If the next study cost cannot be paid and the round is closed, the company is out of runway. No timer runs. The screen lists three choices in this order:

1. **Sell the asset.** A larger company buys the drug. The company keeps its name, people and badges and starts a new drug at stage 2. The price is 70% of a medium round, at least $25,000, and the sale costs 20 hype. Two sales per company. After that this option is gone.
2. **Close the company.** Get the ending card and start a new one.
3. **Find more runway.** Opens the store.

## Packs

| Pack | Price | Gives | At Pre-seed | At Series B | At IPO |
| --- | ---: | --- | ---: | ---: | ---: |
| Wedding Envelope | $4.99 | 45% of a medium round | $7,425 | $57,150 | $229,500 |
| Family Office | $9.99 | One medium round | $16,500 | $127,000 | $510,000 |
| The Favorite Child | $19.99 | 2.2 medium rounds | locked | $279,400 | $1,122,000 |
| Early Inheritance | $49.99 | 6 medium rounds | locked | $762,000 | $3,060,000 |

A medium round is the lead investor plus two more with full checks. The packs unlock after 1.1, stage 1, stage 3 and stage 6. Stage 5 uses Series A. A pack bought before stage 1 is finished uses Friends and family. The amount follows the current milestone, so a pack is never worthless late in the game. The exact dollar and game amounts are fixed before payment.

## Simulation results

10,000 runs each. The model includes the hype and risk of every decision, report, pitch and post. *Careful* picks the supported option 92% of the time, reads every report and takes no shortcuts. *Average* picks it 72% of the time, reads 60% of reports and takes some shortcuts. *Reckless* guesses and takes most shortcuts.

| Player | Approved | Waiting | Days | Average spend |
| --- | ---: | ---: | ---: | ---: |
| Careful, free | 54% | 43 h | 3.0 | $0 |
| Average, free | 31% | 45 h | 4.5 | $0 |
| Reckless, free | 11% | 53 h | 5.3 | $0 |
| Careful, free, checks a few times a day | 54% | 43 h | 8.2 | $0 |
| Careful, free, takes every shortcut and confesses in time | 40% | 53 h | 3.4 | $0 |
| Careful, free, sells and restarts up to twice | 70% | 45 h | 3.0 | $0 |
| Average, free, sells and restarts up to twice | 44% | 47 h | 5.0 | $0 |
| Average, may buy one $9.99 pack when broke | 62% | 48 h | 5.0 | $7 |
| Average, may buy three $9.99 packs when broke | 85% | 53 h | 5.2 | $11 |
| Average, expert and 3 agents on every job | 90% | 18 h | 3.1 | $103 |
| Average, AGI and 5 agents whenever allowed | 90% | 15 h | 3.0 | $162 |

Days assume someone who checks the game all day, except in the row that says otherwise. Checking less often takes longer and costs nothing else.

What one bad event does, with the number of setbacks fixed in advance (5,000 runs each):

| What went wrong | Careful, free | Average, free | Average with one $9.99 pack |
| --- | ---: | ---: | ---: |
| Nothing | 100% | 100% | 100% |
| 1 medium | 100% | 96% | 100% |
| 2 medium | 99% | 80% | 100% |
| 3 medium | 94% | 52% | 99% |
| 1 bad | 77% | 29% | 100% |
| 1 bad and 1 medium | 56% | 14% | 97% |
| 2 bad | 11% | 0% | 55% |
| 1 dead drug | 72% | 25% | 92% |
| 1 dead drug and 1 bad | 20% | 2% | 44% |

Every skill counts for a careful player. Skipping all reports lowers approval from about 51% to 38%. Choosing well only 60% of the time lowers it to 39%, and poor pitching to 35%. Taking every shortcut without confessing lowers it to 4%.

**It is tight on purpose, so small changes matter.** Rounds 10% smaller drop a careful player from about 51% to 34%. Rounds 10% larger lift them to 72%. Setback odds a quarter higher give 40%, a quarter lower give 65%. Treat these as starting values and tune them with real data.

## Opening choices

Background, city and first asset cost cash and give starting hype. Expensive cities also raise every study cost by up to 3.5%. All 60 affordable combinations land between 49% and 58% for a careful player, so the choice is about style. The values are in `start` in [balance.json](balance.json).

## Limits of the model

Player types, reading times and pitching skill are assumptions. The model runs jobs one after another. Players who run stages 4 and 5 together finish sooner and risk losing the stage 5 money if the drug dies in stage 4. It leaves out hires, networking and windfalls, which help players a little. It says nothing about how many people will pay.
