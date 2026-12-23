# BioVibe, stage 1

The first playable version: found a company, make the five research strategy decisions, raise the friends and family round, share the result. Plain HTML, CSS and JavaScript, no build step.

- **Run:** `python3 -m http.server` in this folder, then open the address it prints.
- **Check:** `node check.js` compares the numbers and decisions with [`docs/v1`](../docs/v1/README.md) and plays 4,000 random companies to the end.

| File | Holds |
|---|---|
| `content.js` | Every text and number of stage 1 |
| `engine.js` | The rules, without any screen |
| `game.js` | Screens, saving, gameplay records |
| `cards.js` | Share pictures |

## What this version does not do

- Results are calculated in the browser, so a determined player can cheat. The [server](../docs/v1/BACKEND.md) comes before rankings or payments.
- No sign-in, store, ranking or notifications.
- Posting on X opens a post with text. The player adds the picture. Automatic picture previews need our own web address.
- Stages 2 to 10 are listed but not playable.

## Gameplay records

Everyone is recorded from the first screen, as the terms in the game say. As a published artifact, signed-in players with permission to contribute save their records in `runs/<player>/games/<session>`, readable by the page's editors. Company names are not included. Other players' records stay in their own browser. Settings has playtest tools; using one is recorded as `tool`, so those sessions can be left out of the numbers.
