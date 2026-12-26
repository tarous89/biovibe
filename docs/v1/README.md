# BioVibe v1 scope

**Revision 2, 23 December 2026.** This is the build brief for the full launch game. It replaces revision 1 and overrides the prototype, the campaign reader and the workbook wherever they differ.

You name a company, get $300,000 and a garage, and try to take a drug to approval before the money runs out. Progress is fast at first and then slows down, as it does in real life. Good decisions matter, and biology can still say no. When a drug dies the company can start another one, if it has the runway.

| Read | For |
| --- | --- |
| [DESIGN-RULES.md](DESIGN-RULES.md) | How the game must feel. Applies to everything new |
| [STAGES.md](STAGES.md) | What stages 2 to 10 decide and the order of building |
| [APP.md](APP.md) | Screens, first five minutes, waiting, sharing, store, sign-up |
| [SETBACKS.md](SETBACKS.md) | How drugs fail, how shortcuts come back, what a setback costs |
| [ECONOMY.md](ECONOMY.md) | Fundraising, prices and the simulation results |
| [TEAMS.md](TEAMS.md) | You, scientists, experts, AI agents, AGI and the leaderboards |
| [ANALYTICS.md](ANALYTICS.md) | What is recorded, how changes ship and how Claude helps iterate |
| [GROWTH.md](GROWTH.md) | What ads and players teach us, goals per iteration, decisions and outcomes |
| [BACKEND.md](BACKEND.md) | API, saves, payments, loading speed, operations |
| [REVIEW.md](REVIEW.md) | Build order and acceptance tests |
| [DECISIONS.md](DECISIONS.md) | Every decision, accepted risks and remaining actions |
| [REFERENCES.md](REFERENCES.md) | Sources and what they do not prove |

Data files: [balance.json](balance.json) holds every number, [events.json](events.json) holds the 250 written event cards, [decisions.json](decisions.json) gives each of the 34 decisions a consequence, and [schema.sql](schema.sql) is the planned database. The one in use is in [server/migrations](../../server/migrations).

## Decisions

| Topic | v1 |
| --- | --- |
| Length | About 16 hours to approval with a team, setbacks included, and far longer alone. Stage 1 takes 4 minutes of waiting. |
| Speed-ups | Employees by the real hour, contracts for one step. Everybody brings points, and twice the points take half the time ([TEAMS](TEAMS.md)). Late steps need tens of people. A step never takes less than 3 seconds. |
| Failure | Every stage from 2 onward can go wrong through biology, a poor decision or an old shortcut. A dead drug does not close the company. |
| Odds | About 72% of drugs survive the biology in this game. The real figure from Phase I to approval is about 8%. |
| Hype and risk | Every choice changes both. The effect stays hidden until the choice is made. Risk is stored with its cause and can come back as a setback. |
| Setback effects | Two only. Hype drops, and work has to be repeated. Repeating work costs money and time. |
| Money | A free player who decides well and has no bad luck can finish. One bad event is survivable with luck. Two usually are not. |
| Fundraising | No rounds. Raise at any time from whoever the score unlocks, the average of evidence and hype. Five investments per stage, one investor always says yes. Going public from a score of 70. |
| Grants | Switched off for now, kept for later. When the money is gone, up to stage 6: hours of waiting instead of cash, at most twice. |
| Packs | US$4.99, 9.99, 19.99, 49.99 and 99.99 for $1M, $3M, $8M, $25M and $80M of game cash, the same at every stage. |
| Sharing | Every event, setback and achievement can be shared as its own picture. The link always opens the game. |
| Start | Play as a guest at once. Sign-up is only required for a purchase or a public ranking. A grant rewards it. |
| Data | Gameplay is recorded from the first screen, for everyone, as part of the terms. Every number and text can be changed without a code release. |
| Name | The game is **BioVibe**. The player names the company. |
| Real names | Universities, public bodies such as the FDA and the places in the park (hospitals, conferences, investor offices, the stock exchange) appear by name, without logos, and the joke lands on the founder. Companies that can be hired always get invented names. |
| Sales region | No sales in the EU. See [the store](APP.md#store). |

Not in v1: native apps, multiplayer, automatic posting, prizes, trading, a daily challenge.

## What exists

| Content | Written |
| --- | ---: |
| Decisions for the first, second and third drug | 92, filled in for 7 technologies, 21 targets and 63 pairs of target and disease |
| Reports, pitch, hiring and networking questions with three answers | All stages |
| Event, setback, shortcut, ending and achievement cards | 250 |
| Games | 42 |
| Share card layouts | 6, each wide and tall |

Later drugs start with stage 2 or later, so their stories have 29 decisions each. An expert has not checked the science yet. The [checklist](REFERENCES.md#what-a-drug-development-expert-still-has-to-check) says what to look at.

## Decisions and open actions

The scope is approved. [DECISIONS.md](DECISIONS.md) records every choice, the accepted risks and what is still to do, by the owner and by the build.

## Checks

```sh
npm run check                      # rules, content, scenes, whole companies and the server
sh tools/play/run.sh 390 800       # the browser tests
python3 docs/v1/check_scope.py     # rules, content links and money targets
python3 docs/v1/simulate.py        # full simulation tables
python3 docs/v1/build_review.py    # writes the interactive review sheet
```

These checks do not test load, real phones, X's own browser, or whether real players enjoy it.
