# Working on BioVibe

A funny, educational mobile web game about taking a drug to approval. The owner's decisions are binding and are written down.

- **Read [docs/v1/DESIGN-RULES.md](docs/v1/DESIGN-RULES.md) before changing any screen, text, picture or rule.** New features and later stages follow it too.
- [docs/v1/README.md](docs/v1/README.md) is the scope. [docs/v1/DECISIONS.md](docs/v1/DECISIONS.md) logs every decision and what is left to do. Add new decisions there.
- **Never add a step before the company is founded**, also not as a test: one start page, one button (DESIGN-RULES rule 31).
- The game is in `app/`. Numbers live in `docs/v1/balance.json` and are repeated in `app/content.js`. Change both.
- The server is in `server/` ([guide](server/README.md)). It runs the same `app/engine.js`. Never let the browser send an amount or a result. Change tables only with a new numbered file in `server/migrations`.
- After changing balance, events, content or people run `node tools/build-data.js`.
- After changing `app/style.css` run `python3 tools/build-themes.py`. Light or dark changes the look only, never rules, texts or records (DESIGN-RULES rule 32). `LOOK='theme=dark'` in front of a browser test runs it in the dark theme.
- **Every graphic follows [docs/v1/GRAPHICS.md](docs/v1/GRAPHICS.md)**: pixel art, light and dark, with measured contrast. After a change to pictures or colors run `node tools/play/contrast.js`, `node tools/play/contrast.js 320 568` and `node tools/play/pictures.js pixel-dark`, and look at the sheets.
- **Pixel is the only style. Do not add 3D pictures, a second style or code for one.** The owner retired the two 3D styles on 25 December 2026. They are complete in the branch `keep-3d-styles`: never delete it, never merge it. How to bring them back is in GRAPHICS.md.
- `game/`, `campaigns/` and the workbook in `docs/` are older material.

Run all seven before committing:

```sh
node app/check.js                # rules, content and 4,000 random companies
node app/journeys.js             # odd players from every opening to an ending, looks for dead ends
node app/scenes.js               # draws every scene through its whole length, checks that every small game has its instruction card
node server/check.js             # the server with its own throwaway database
node server/check2.js            # accounts, the store and the dashboard, against stand-ins
python3 docs/v1/check_scope.py   # scope, schema and money targets
python3 tools/check_campaign.py  # first campaign
```

Browser tests: `sh tools/play/run.sh 390 800` and `sh tools/play/run.sh 320 568`. They open every screen and card, play with the real server, sign in, buy, open the dashboard and play single stages. `FULL=1` in front also plays a win, a dead drug, going broke and Theranope from start to end, about 7 minutes.

Then open the app at 390 × 800 and 320 × 568 and look at what changed.
