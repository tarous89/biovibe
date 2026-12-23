# Working on BioVibe

A funny, educational mobile web game about taking a drug to approval. The owner's decisions are binding and are written down.

- **Read [docs/v1/DESIGN-RULES.md](docs/v1/DESIGN-RULES.md) before changing any screen, text, picture or rule.** New features and later stages follow it too.
- [docs/v1/README.md](docs/v1/README.md) is the scope. [docs/v1/DECISIONS.md](docs/v1/DECISIONS.md) logs every decision and what is left to do. Add new decisions there.
- The game is in `app/`. Numbers live in `docs/v1/balance.json` and are repeated in `app/content.js`. Change both.
- `game/`, `campaigns/` and the workbook in `docs/` are older material.

Run all four before committing:

```sh
node app/check.js                # rules, content and 4,000 random companies
node app/scenes.js               # draws every scene through its whole length
python3 docs/v1/check_scope.py   # scope, schema and money targets
python3 tools/check_campaign.py  # first campaign
```

Browser tests: `sh tools/play/run.sh 390 800` and `sh tools/play/run.sh 320 568`. They play stage 1, open every card and test leaving, sharing and restoring.

Then open the app at 390 × 800 and 320 × 568 and look at what changed.
