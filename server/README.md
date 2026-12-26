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
| `RESEND_API_KEY` | Sends the sign-in codes and the order confirmations. Without it there is no email button and no confirmation |
| `MAIL_FROM` | Optional sender. `BioVibe <hello@biovibe.fun>` otherwise |
| `MAIL_SAMPLE_TO` | Optional. Sends one sample of the job mail to this address at every new version. Remove it after looking |
| `X_CLIENT_ID`, `X_CLIENT_SECRET` | Sign-in with X. The callback is `https://biovibe.fun/v1/auth/x/callback` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Sign-in with Google, from the Google Auth Platform, type web application. The callback is `https://biovibe.fun/v1/auth/google/callback`. Without both there is no Google button |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | The store. It stays closed unless both are there |
| `STORE_COUNTRIES` | Not set: the store sells everywhere. Country codes with commas limit it, `none` closes it |
| `X_PIXEL_TOKEN` | Conversion API token of the X pixel, from Events Manager in X Ads. With it the server tells X about first companies. Without it only the browser does |
| `X_PIXEL_WHERE` | Who the X pixel counts: `all` (default on the live site), `outside-europe` (leaves out the EU, EEA, UK and Switzerland) or `off` (default everywhere else) |
| `ANALYTICS_PIN` | Opens `/analytics`. At least 8 characters, or the page stays closed |
| `DB_SCHEMA`, `DB_POOL` | Optional. Schema name and number of connections |

| File | Holds |
| --- | --- |
| `index.js` | Files, routes, cookies, limits, health check, share pages |
| `play.js` | Companies, actions, results, rankings, records, export, deletion |
| `db.js`, `migrations/` | Connection and tables. Add a new numbered file, never change an old one |
| `names.js`, `lists/` | Company and drug names nobody else has |
| `landscape.js` | The competition landscape of a disease, its switch, and hiding a typed name |
| `cards.js`, `fonts/` | Draws share pictures with the same code as the browser |
| `auth.js` | Sign-in by email code, Google and X, two companies that meet, signing out |
| `mail.js` | Sends one email through Resend |
| `push.js` | Notifications, and two rounds every minute: who has something waiting, and who has been away for 1, 2, 3 or 7 days (`rate_at` is the time of the next message, `rates` how many went out, `said` which ones). Kinds in this order: `dry`, `runway`, `rival`, `poach`, `call`, `spend`, `idle`; each once per absence. Email only with `player.mail` and `player.news`. The pictures in `server/mail` come from `tools/build-mail.js` |
| `remind.js` | The mails that a job is finished and what salaries cost, their links and their switch |
| `store.js` | Orders, Stripe Checkout, webhook, refunds and disputes |
| `pixel.js` | The X pixel on the pages and the report of a first company to X |
| `stats.js`, `analytics/` | The dashboard and its PIN |
| `check.js`, `check2.js`, `testdb.js`, `fakes.js` | The tests. They start their own database and stand-ins for Resend, X, Google and Stripe, and remove them |

## How it stays fair

- The browser sends what the player did, never an amount or a result. The server runs it again and keeps its own answer.
- Chance comes from a secret per company that never leaves the server. Results of a stage are drawn when the last step starts and recorded in `readout`.
- An action has an id. Sent twice, it counts once. Actions of one company run one after the other.
- The browser's clock can lag by at most ten minutes and never run ahead.
- Only a hash of the player's key is stored. The key sits in a cookie that scripts cannot read.

## Payments

1. The server picks the pack, the price and the amount. The browser only names the pack.
2. Stripe reserves the money. The server compares the order with the payment, and the countries if a limit is set, then takes the money or lets it go.
3. The company is credited once, no matter how often Stripe calls or the player reloads. Every 15 minutes the server looks for payments whose call got lost.

In Stripe, the webhook `https://biovibe.fun/v1/webhooks/stripe` needs these events: `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`, `charge.dispute.created`, `charge.dispute.closed`.

At every start the server log says whether the key is a live or a test key and whether this webhook is complete. With a test key the store opens only in browsers with playtest tools.

To stop selling at once: `insert into biovibe.setting (key, value) values ('store', 'false') on conflict (key) do update set value = excluded.value;` Open orders still settle. The key `signin_from` holds the stage from which an account is needed, and `0` removes that limit. The limit only applies while email sign-in works, so nobody without X gets stuck.

## Health

`/healthz` answers 200 with the number of applied migrations when the database works, and 503 when it does not.

## Looking at the data

The views `report_funnel`, `report_endings`, `report_readouts`, `report_programs`, `report_decisions`, `report_games`, `report_shares` and `report_days` hold totals without identities. Example: `select * from biovibe.report_funnel;`

To start a new ranking season: `insert into biovibe.setting (key, value) values ('season', '2') on conflict (key) do update set value = excluded.value;` The keys `sharing` and `rankings` set to `false` switch those parts off.
