# BioVibe

A mobile web game about taking a drug to approval before the money runs out. Good decisions help. Biology can still say no.

The full game is in [app](app/README.md) and its server in [server](server/README.md). It has all ten stages, saved companies, sign-in by email or X, rankings, share links, a store and a [dashboard](docs/v1/ANALYTICS.md#the-dashboard). This repository also holds the scope, an older prototype and the first written campaign.

## The launch scope

[Start here](docs/v1/README.md). The [design rules](docs/v1/DESIGN-RULES.md) say how everything must feel. It links to the [screens](docs/v1/APP.md), [setbacks](docs/v1/SETBACKS.md), [money and simulation results](docs/v1/ECONOMY.md), [team and rankings](docs/v1/TEAMS.md), [data](docs/v1/ANALYTICS.md), [backend](docs/v1/BACKEND.md) and [build order](docs/v1/REVIEW.md).

```sh
python3 docs/v1/check_scope.py     # checks rules, content links and money targets
python3 docs/v1/simulate.py        # plays the game thousands of times
python3 docs/v1/build_review.py    # writes BioVibe-Review.html, an interactive review sheet
```

## The prototype

Decisions and remaining actions are in the [decision log](docs/v1/DECISIONS.md).

The [garage prototype](game/README.md) still uses its old working title, Lab Life, and the old rules. It shows the look and the first jobs. Run `python3 game/server.py` and open [the local game](http://127.0.0.1:8000/). The [database guide](game/DATABASE.md) covers its content editing.

## Background material

| To explore | Open |
| --- | --- |
| The first campaign, its decisions and its evidence | [Campaign 01 guide](campaigns/01/README.md) |
| The thinking behind the design | [Game design principles](docs/game-design.md) |
| The narrator, fictional firms and decision writing | [Editorial guidelines](docs/editorial-guidelines.md) |
| Original design workbook, historical | [Design workbook](docs/Biotech-Founder-Design.html) |
| Interactive reports, cards, cases and debrief | [Campaign reader](campaigns/01/Biotech-Founder-Campaign.html) |
| Structured content for implementation | [Campaign JSON](campaigns/01/Biotech-Founder-Content.json) |

## Preview locally

Download the repository and open either HTML file in a browser. GitHub’s file view displays source. Both previews are self-contained. To serve the repository locally, run the following in its root.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open the [campaign reader](http://127.0.0.1:8000/campaigns/01/Biotech-Founder-Campaign.html) or the [design workbook](http://127.0.0.1:8000/docs/Biotech-Founder-Design.html). Try switching the starting asset to Novel target, changing the decision at 1.2 and comparing the reports at 2.2.

## Maintain the content

For the original campaign reader, treat the JSON as the source for campaign text, choices and balance data. The reader embeds a copy to support offline use. The original design workbook is a historical reference for the broader game and its initial balance assumptions. Where a campaign-specific detail differs, use the JSON.

Run `python3 tools/check_campaign.py` from the repository root to verify the content and reader. See the [editing workflow](campaigns/01/README.md#editing-workflow) before changing files.

The conditions, outcomes, firms and numerical assumptions are fictional. The educational material illustrates how to interpret evidence. It does not provide medical advice or a real development plan.
