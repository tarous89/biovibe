# BioVibe, the game

All ten stages, from the garage to approval or one of the other endings. It follows the [design rules](../docs/v1/DESIGN-RULES.md).

- **Run with the server:** see the [server guide](../server/README.md).
- **Run without one:** `python3 -m http.server` in this folder, then open the address it prints. The company is then saved only in that browser, and rankings, links and moving to another device are off.
- **Check:** `node check.js` compares numbers and texts with [`docs/v1`](../docs/v1/README.md) and plays thousands of companies to the end. `node scenes.js` draws every scene through its whole length.

| File | Holds |
|---|---|
| `content.js`, `story1.js` to `story3.js`, `people.js` | Texts: technologies, targets, diseases, decisions for three drugs, reports, investors, crew |
| `data.js` | Made from `docs/v1` by `node tools/build-data.js`. Do not edit |
| `engine.js` | The rules, shared with the server |
| `say.js` | Turns an event into a card: title, text, cause, fact, scene |
| `net.js` | Talks to the server, keeps a queue without a connection |
| `game.js` | Screens |
| `games.js`, `games2.js` | The games |
| `stage.js`, `gags.js`, `art.js` | Characters, animated scenes, pixel icons |
| `cards.js` | The six share pictures, drawn in the browser or on the server |
| `bot.js` | Plays companies without a screen, for the tests |
| `assets/`, `fonts/` | Characters, places, fonts |

Playing your part of a step saves up to 15% of its time, and three stars win a wildcard. Leaving a game costs nothing. The decision, not the game, sets the scientific result.
