# BioVibe, stage 1

Third playable version. Found a company with a technology, test and choose a real target and a real disease, run a first experiment, pitch relatives, recruit people and share the result. Every choice moves hype and risk. Every activity is a small game. It follows the [design rules](../docs/v1/DESIGN-RULES.md). Plain HTML, CSS and JavaScript, no build step.

- **Run:** `python3 -m http.server` in this folder, then open the address it prints.
- **Check:** `node check.js` compares the numbers and decisions with [`docs/v1`](../docs/v1/README.md) and plays 4,000 random companies to the end. `node scenes.js` draws every scene through its whole length.

| File | Holds |
|---|---|
| `content.js` | Every text and number of stage 1 |
| `engine.js` | The rules, without any screen |
| `games.js` | The twelve games |
| `game.js` | Screens, cards, saving, gameplay records |
| `stage.js` | The characters and every animated scene, drawn on small canvases |
| `art.js` | Pixel icons and passers-by, drawn in code |
| `cards.js` | Share pictures |
| `assets/` | Characters (`actors.webp`, 29 people with three faces each) and five places |

## The games

| Activity | Game | What the player does |
|---|---|---|
| 1.1 Pick a target | Lights out | Finds nine test results for three targets with a flashlight, then chooses |
| 1.2 Choose the disease | Disease dating | Spends seven questions on three diseases, then chooses |
| 1.3 Define what the drug must do | The waiting room | Taps what a drug could fix |
| 1.4 Check freedom to operate | Freedom to operate | Steers between patent claims |
| 1.5 First experiment | Steady hands | Fills five wells to the line and gets a dose curve |
| Report: count the patients | Same patient, twice | Finds people on both lists |
| Report: trace the evidence | Paper trail | Stamps papers that share a source |
| Report: read the patent | The fine print | Highlights the claims that matter |
| Fundraising | Pitch | Lands three slides, then answers a question |
| Networking | Badge blackout | Remembers who can help with the next step |
| Hiring | Swipe to hire | Keeps or shreds CVs by their reference |
| Marketing | Legal is typing | Decides how true a post should be, then answers people, not bots |

Playing your part of a step saves up to 15% of its time, and three stars win a wildcard. Leaving a game costs nothing. The decision, not the game, sets the scientific result.

## Risk in this version

Stage 1 has no failure events of its own. The risk meter collects every cause and becomes the chance of trouble in stage 2, Discovery. The events that use it arrive with stage 2.

## What this version does not do

- Results are calculated in the browser, so a determined player can cheat. The [server](../docs/v1/BACKEND.md) comes before rankings or payments.
- Sign-up works with a Claude account, inside the artifact only. X, Google and email need the server.
- No store, ranking or notifications.
- Posting on X opens a post with text. The player adds the picture. Automatic picture previews need our own web address.
- Stages 2 to 10 are listed but not playable.

## Gameplay records

Everyone is recorded from the first screen, as the terms in the game say. As a published artifact, signed-in players with permission to contribute save their records in `runs/<player>/games/<session>`, readable by the page's editors. Company names are not included. Other players' records stay in their own browser. Settings has playtest tools; using one is recorded as `tool`, so those sessions can be left out of the numbers.
