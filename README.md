# BioVibe

A mobile web strategy game about getting one fictional drug approved before the company runs out of cash. You can do the work yourself for free. You are also the only person who can raise money.

This repository contains the design, complete first campaign and interactive previews. The original files use the working title **Biotech Founder**. There is no production game server, live checkout or account system here.

## Commercial v1 scope

[Start with the product scope](docs/v1/README.md) for the next build. The [mobile experience](docs/v1/APP.md), [backend contract](docs/v1/BACKEND.md), [database schema](docs/v1/schema.sql) and [design references](docs/v1/REFERENCES.md) cover the proposed launch. Follow the [review checkpoints](docs/v1/REVIEW.md) in order, starting with the first playable loop. X, Google or email sign-in protects saved campaigns. Stripe sells game cash. [Staffing and rankings](docs/v1/TEAMS.md) define how helpers shorten jobs and which runs qualify for each leaderboard. These are specifications. The Garage demo does not sign in or take payments.

## Current playable build

Start with [Lab Life · Garage Edition](game/README.md). Run `python3 game/server.py` and open [the local game](http://127.0.0.1:8000/). The [database guide](game/DATABASE.md) covers editing, publishing a cached snapshot and interpreting playtest drop-offs. The historical campaign materials below remain available.

## Start here

| To explore | Open |
| --- | --- |
| The first campaign, its decisions and its evidence | [Campaign 01 guide](campaigns/01/README.md) |
| The player experience, economy and mobile interface | [Game design principles](docs/game-design.md) |
| The narrator, fictional firms and decision writing | [Editorial guidelines](docs/editorial-guidelines.md) |
| Original design, balance model and quote calculator | [Design workbook](docs/Biotech-Founder-Design.html) |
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
