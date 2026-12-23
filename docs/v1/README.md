# BioVibe v1 scope

**Revision 2, 23 December 2026.** This is the build brief for the full launch game. It replaces revision 1 and overrides the prototype, the campaign reader and the workbook wherever they differ.

You name a company, get $3,000 and a garage, and try to take a drug to approval before the money runs out. Progress is fast at first and then slows down, as it does in real life. Good decisions matter, and biology can still say no. When a drug dies the company can start another one, if it has the runway.

| Read | For |
| --- | --- |
| [APP.md](APP.md) | Screens, first five minutes, waiting, sharing, store, sign-up |
| [SETBACKS.md](SETBACKS.md) | How drugs fail, how shortcuts come back, what a setback costs |
| [ECONOMY.md](ECONOMY.md) | Fundraising, prices and the simulation results |
| [TEAMS.md](TEAMS.md) | You, scientists, experts, AI agents, AGI and the leaderboards |
| [ANALYTICS.md](ANALYTICS.md) | What is recorded, how changes ship and how Claude helps iterate |
| [BACKEND.md](BACKEND.md) | API, saves, payments, loading speed, operations |
| [REVIEW.md](REVIEW.md) | Build order and acceptance tests |
| [REFERENCES.md](REFERENCES.md) | Sources and what they do not prove |

Data files: [balance.json](balance.json) holds every number, [events.json](events.json) holds 137 written event cards, [decisions.json](decisions.json) gives each of the 34 decisions a consequence, and [schema.sql](schema.sql) defines the database.

## Decisions

| Topic | v1 |
| --- | --- |
| Length | 40 hours of waiting if you do everything yourself. Stage 1 takes 4 minutes of waiting, stage 10 takes 12 hours. Waits never shrink from one job to the next on the main path. |
| Speed-ups | People and AI shorten work for game cash. Nothing is instant. The best possible team still needs 10% of the time. |
| Failure | Every stage from 2 onward can go wrong through biology, a poor decision or an old shortcut. A dead drug does not close the company. |
| Odds | About 72% of drugs survive the biology in this game. The real figure from Phase I to approval is about 8%. |
| Setback effects | Two only. Hype drops, and work has to be repeated. Repeating work costs money and time. |
| Money | A free player who decides well and has no bad luck can finish. One bad event is survivable with luck. Two usually are not. |
| Fundraising | One round per milestone, then it closes. The milestone sets the minimum. Hype adds investors, up to five. |
| Packs | US$4.99, 9.99, 19.99 and 49.99. The $9.99 pack always equals one medium round at the player's current stage. |
| Sharing | Every event, setback and achievement can be shared as its own picture. The link always opens the game. |
| Start | Play as a guest at once. Sign-up is required before stage 3, a purchase or a public ranking. |
| Data | Gameplay is recorded from the first screen, under the terms and privacy notice. Every number and text can be changed without a code release. |
| Name | The game is **BioVibe**. The player names the company. |
| Real names | Universities and public bodies such as Harvard and the FDA may appear by name, without logos, and the joke lands on the founder. Private companies always get invented names. |
| Sales region | No sales in the EU. See [the store](APP.md#store). |

Not in v1: native apps, multiplayer, automatic posting, prizes, trading, a daily challenge.

## What exists and what is still to be made

| Content | Have | Launch needs |
| --- | ---: | ---: |
| Decisions, first drug | 34 | 34 |
| Decisions, second and third drug (stages 2–10) | 0 | 58 |
| Reports that state the fact a decision depends on | 0 | 10 per drug |
| Research reports | 24 with two answers | 66 with three answers |
| Pitch, hiring and networking questions | 88, mostly two answers | 88 with three answers |
| Event, setback, shortcut, ending and achievement cards | 137 | 250 |
| Shareable card layouts | 0 | 6 |

The second and third drug need their own stories. Without them, a player who loses a drug would answer the same questions again.

## Needs your decision

1. **Name.** A web search found no game called BioVibe. It did find a live US trademark filing for BIOVIBE in cosmetics. Have a lawyer check games and entertainment classes before launch.
2. **Players in the EU and UK.** Not selling there does not remove privacy law there. Agreeing to terms does not count as consent for extra tracking in those countries. The scope records normal gameplay for everyone and asks EU and UK players separately about extra screen tracking. The alternative is not to offer the game there.
3. **Countries for sale.** The store needs a list of countries it sells to. Start with the US and add others on advice.

## Checks

```sh
python3 docs/v1/check_scope.py     # rules, content links and money targets
python3 docs/v1/simulate.py        # full simulation tables
python3 docs/v1/build_review.py    # writes the interactive review sheet
```

The schema was also loaded on PostgreSQL 16. These checks do not test locking under load, live payments, sign-in providers or whether real players enjoy it. The last question is what the first playable build is for.
