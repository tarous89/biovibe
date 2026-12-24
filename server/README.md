# The BioVibe server

One Node process serves the game's files, runs its rules and talks to PostgreSQL. It uses the same `app/engine.js` as the browser. The browser answers at once, the server decides.

```sh
npm ci
DATABASE_URL=postgres://… npm start
```

Tables are created or updated at every start, in their own schema `biovibe`. Anything else in the database stays untouched.

| Setting | Meaning |
| --- | --- |
| `DATABASE_URL` | Required. The server stops with a message if it is missing |
| `PORT` | Set by the host. 3000 otherwise |
| `PUBLIC_URL` | Address used in share links. `https://biovibe.fun` in production |
| `PLAYTEST_KEY` | Optional. Opening `/?tools=KEY` once shows the playtest tools in that browser for 30 days. Companies that use them stay out of the rankings |
| `DB_SCHEMA`, `DB_POOL` | Optional. Schema name and number of connections |

| File | Holds |
| --- | --- |
| `index.js` | Files, routes, cookies, limits, health check, share pages |
| `play.js` | Companies, actions, results, rankings, records, export, deletion |
| `db.js`, `migrations/` | Connection and tables. Add a new numbered file, never change an old one |
| `cards.js`, `fonts/` | Draws share pictures with the same code as the browser |
| `auth.js`, `store.js` | Empty places for sign-in and payments. They answer "not enabled" and the game shows no buttons for them |
| `check.js`, `testdb.js` | The tests. They start their own database and remove it |

## How it stays fair

- The browser sends what the player did, never an amount or a result. The server runs it again and keeps its own answer.
- Chance comes from a secret per company that never leaves the server. Results of a stage are drawn when the last step starts and recorded in `readout`.
- An action has an id. Sent twice, it counts once. Actions of one company run one after the other.
- The browser's clock can lag by at most ten minutes and never run ahead.
- Only a hash of the player's key is stored. The key sits in a cookie that scripts cannot read.

## Health

`/healthz` answers 200 with the number of applied migrations when the database works, and 503 when it does not.

## Looking at the data

The views `report_funnel`, `report_endings`, `report_readouts`, `report_programs`, `report_decisions`, `report_games`, `report_shares` and `report_days` hold totals without identities. Example: `select * from biovibe.report_funnel;`

To start a new ranking season: `insert into biovibe.setting (key, value) values ('season', '2') on conflict (key) do update set value = excluded.value;` The keys `sharing` and `rankings` set to `false` switch those parts off.
