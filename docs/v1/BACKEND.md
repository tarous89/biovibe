# Backend

## As built, 24 December 2026

The first server is smaller than the plan below and keeps its rules. The [server guide](../../server/README.md) describes it.

| Planned | Built |
| --- | --- |
| TypeScript client, API, worker, Supabase Auth, CDN | One Node process in plain JavaScript with PostgreSQL. No worker: a company catches up when it is opened |
| 40 tables | 14 tables and 8 report views in `server/migrations`. A company is one document plus logs of its actions, results and events. Its drugs (`asset`) and their diseases (`program`) have tables of their own, any number of each |
| Guests | Built. Random key in a secure cookie, only its hash stored, limits per address |
| Commands with idempotency, server time and secret chance | Built. The browser also sends a short fingerprint of its state, and the server replies with its own state when they differ |
| Share cards | Built. Page, preview tags and picture per card, wide and tall |
| Rankings | Built, one board |
| Records, export, deletion | Built. Records are removed after 13 months |
| Sign-in by email code, Google and X, two companies that meet | Built, in `server/auth.js` |
| Store with Stripe Checkout, refunds, disputes | Built, in `server/store.js` |
| Dashboard | Built, in `server/stats.js` |
| Publishing tools, experiments, alerts, staging | Not built |

The rest of this page is the target for later.

## Stack

TypeScript web client, one API on the same domain, one background worker from the same code, managed PostgreSQL. Supabase Auth handles X, Google and email codes. Stripe-hosted Checkout handles payments. Static files and card pictures sit behind a CDN. A Postgres outbox runs background effects. Add other services only when measured load requires it.

The game rules live in one shared package. The client uses it to respond at once and the server uses it to decide. The [reference schema](schema.sql) defines the tables and loads on PostgreSQL 16. Separate database roles cover migrations, runtime, publishing and read-only reporting. Browsers never reach the database. Staging and production are fully separate, including Stripe modes.

| Group | Tables |
| --- | --- |
| People | player, preference, permission_log, staff_role, public_profile |
| Content and tuning | draft_item, content_release, campaign_channel, live_setting, experiment, experiment_assignment, audit_log |
| Company | company, asset, inventory, award, feed_entry, share_card, command_log |
| Work | quote, offer, job, job_progress, incident, support_quote, staffing_change, resource_reservation |
| Trouble | readout, closet |
| Funding and activities | funding_round, funding_seat, attempt, answer |
| Commerce | store_pack, purchase, provider_event, adjustment, payment_hold, balance, ledger_entry |
| Rankings | competition_state, finish_result, board_report |
| Operations and data | outbox, play_event, metric_daily |

## Speed: never wait for the network

1. **Load before play.** The landing page shows the garage within 2.5 seconds on an ordinary 4G phone, with at most 500 KB downloaded. While the player reads it, the client fetches the rules, text and art for stages 1 and 2, at most 1.5 MB more. Later stages load in the background one stage ahead.
2. **Respond first, confirm after.** A tap updates the screen within 100 ms from the shared rules. The command goes to the server in the background, in order, with a unique key.
3. **Survive bad connections.** Commands wait in a local queue and are resent. The screen shows a small "saving" mark after 3 seconds. If the server disagrees, the client loads the server's state and explains the change in one sentence.
4. **Results arrive early.** The server draws mishaps and readouts when work is booked. It sends a result with the booking for jobs under five minutes, and otherwise 30 seconds before it is due. The client asks again when the player returns.
5. **Answers for the current question are sent with it,** so the reveal is immediate. The server still scores the answer itself. Someone who inspects traffic could look answers up, which gains no more than asking a friend.
6. **Only these wait for the server:** sign-in, payment, the first purchase-cash warning and publishing a ranking.
7. **Images.** The current 6.9 MB of PNG files shrink to about 0.8 MB as WebP. Use content-hashed names and permanent caching. Use a service worker where the browser supports one and normal caching elsewhere, because X's browser may not support it.

An early result could be read by someone who inspects traffic. The draw cannot be changed or repeated, so the effect is small. Rankings use server time and server rules.

## Identity

- **Guests.** Starting creates a player, a company and a random key in a secure, HttpOnly cookie. Only a hash is stored. Limit new guests per address and check for bots without a puzzle.
- **Sign-up.** Attach a verified provider identity to the same player. If that identity already owns a player, ask which company stays active, archive the other, mark the guest player merged and keep all purchases with the identity. Never match accounts by a typed email or an X handle. An address counts only when a code or Google has just proved it. If Google does not run the mailbox itself, the account that has the address asks for a code before Google is added.
- **Providers.** Use the authorization code flow with PKCE and state. Rotate the session on sign-in. Email codes are six digits, short-lived and single use, with the same answer for known and unknown addresses. An X handle is only a suggestion for a public name. Request no posting rights.
- **X's browser.** Google is hidden where embedded browsers block it (`boxed` in `app/office.js`). Its address opens the same account there with a code. Offer "Open in browser" with a one-time code that carries the guest company over. Never put a login token in a link.

## API

All paths are under `/v1`. Writes carry an idempotency key and the expected company revision. Every record is found through the session, never through an ID alone. Errors have a stable code and a readable message.

| Method and path | Purpose |
| --- | --- |
| POST /guest | Accept terms version, create guest and company |
| GET /auth/{provider}/start, /callback, POST /auth/email/start, /auth/email/verify, /auth/logout | Sign in and out |
| GET /bootstrap | Player, settings, company state, release, pending results, server time |
| GET /releases/{digest} | Public rules and text, cached permanently |
| POST /companies, GET /companies/{id} | Found a company, read state |
| POST /companies/{id}/quotes | Prices and times for every available lead with 0 to 5 agents, valid for 60 seconds |
| POST /companies/{id}/commands | Every game action, singly or in an ordered batch |
| GET /companies/{id}/feed | Cards and achievements |
| POST /cards | Create the share code and picture for a feed entry |
| GET /c/{code} | Landing page with this card's preview tags |
| GET /cards/{digest}.png | Card picture, cached permanently |
| GET /store, POST /orders, GET /orders | Packs for this milestone and country, checkout, history |
| POST /webhooks/stripe | Signed provider events |
| GET /standings, PATCH /me/board-profile, POST and DELETE /companies/{id}/published-result, POST /standings/{entry}/report | Rankings |
| PATCH /me/preferences, POST /me/export, POST /me/delete | Settings and privacy |
| POST /events | Extra screen events in batches |
| /admin/drafts, /validate, /preview, /publish, /rollback, /settings, /experiments, /reports, /orders | Staff tools with roles, MFA and an audit trail |

### Commands

| Command | Server rule |
| --- | --- |
| assign | Check quote, cash, lead, agents and stage. Charge once. Draw everyday trouble. On the last job of a stage, also draw the readout and store its odds. |
| addAgents | Charge the unfinished share, draw their extra trouble, apply the new speed from now on. |
| pause, resume | Keep progress. The lead stays reserved while paused, except you. |
| handleTrouble | Halve the remaining delay once. |
| openReadout | Reveal the stored result, apply hype and repeats, revoke badges or end the drug. |
| takeShortcut, comeClean | Add or settle a closet entry. Refuse confession once the last job of its stage is booked. |
| pitchSeat, closeRound | One answer per seat. The round closes permanently. |
| startActivity, playTurn, suspendActivity | One activity at a time. The first answer sets the reward. |
| hire, release, useCard, markRead | As in [TEAMS.md](TEAMS.md) and [APP.md](APP.md). |
| sellAsset, foldCompany | Selling needs an empty bank, a closed round and fewer than two earlier sales. Folding is always possible with confirmation and converts unspent purchased cash. |

### Rules every command follows

1. Lock the player, then the company, balances and jobs in a fixed order. A repeated key returns the first answer. The same key with different content is refused.
2. First bring the company up to the current server time: finish jobs, apply delays, fade hype for the time since the player's last action. The worker and a returning player use the same code.
3. Check the revision, then write the change, ledger lines, badges, feed entry and outbox effects in one transaction.
4. Never accept an amount, time, result, score or eligibility from the browser.
5. A readout is drawn once per drug, stage and attempt. Paying, reconnecting or reloading cannot draw it again.
6. A round exists once per drug and milestone. Its floor and cap are fixed when it opens.
7. Use whole game dollars, basis points and UTC milliseconds. Round up only at the shown price or deadline.

## Share cards

Creating a card stores a code and draws the picture on the server from the feed snapshot and the layout version. The preview appears in the share sheet, so the picture is ready before a post can be sent. Target under one second.

`/c/{code}` returns the landing page with status 200, not a redirect, because a redirect would show X the landing page's own picture. It sets `twitter:card` to `summary_large_image` along with the image, title and alternative text. X stores previews for days, so a changed layout gets a new code. Codes are random. Hidden or deleted cards show the default picture and still open the game. Company names pass a word and real-company check before drawing.

## Payments

What is sold is a fictional game token that works only in this game. Purchases are final. Before launch verify the merchant account, intended markets, Stripe eligibility, tax handling, consumer disclosures and support ownership. Treat approval as a launch prerequisite. No value outside the game, no transfer, no payout, no wagering. Staff can disable new orders while allowing outstanding ones to settle.

1. Finance publishes immutable SKU and Stripe Price pairs per currency and mode. A price change creates a new SKU revision. The API reads the Price, checks eligibility and country, calculates the game cash from the pack's share of a standard medium round at the company's current milestone, and freezes both amounts on the order. A later milestone or balance release never changes an open order. For the first release use one fixed currency with the final payable price known before redirect. If taxes alter the final amount, validate against a separate authoritative tax-inclusive quote before enabling that configuration.
2. Create the pending order locally. Create a one-time hosted Checkout Session with the official SDK, quantity one, provider idempotency key derived from the order, and internal order ID in metadata. Persist the session ID. Return to the same order on retry. Do not send profile data in metadata. Never use a client-supplied Price or store card details.
3. Verify the raw webhook using the official SDK, endpoint secret and expected mode. Reject invalid signatures. Persist the unique event ID and durable processing reference, then acknowledge promptly. Handle checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed and checkout.session.expired. Retrieve the current session server-side, validate merchant context, session, order association, final total, currency, quantity and Price. Credit only a confirmed paid order. Redirects and client analytics cannot grant cash. Refuse a session whose billing or card country is outside the approved list, and refund it automatically if it was already captured. Keep the country list in live settings and mirror it in Stripe Radar.
4. Lock the player and purchase. Inside one transaction record a single purchase of game cash for the player, update the balance, payment intent, receipt, state and revision, and emit the outbox effect. Unique ledger constraints cover differently identified events for the same order. Resolve a late payment after restart to the owning account. A mismatched amount, unknown order or closed account goes to review. A browser cancellation alone does not establish a failed payment.
5. We offer no refunds. Still handle payments reversed in Stripe or by a bank, disputes and reinstatements, using verified provider state. Track the cumulative successful refunded amount, compute the proportional cumulative target in integer game dollars and apply only its difference from prior reversals. Cap reversals at the original purchase. Freeze disputed unspent paid funds pending review. Under the player lock validate that each hold belongs to that player’s purchase. Subtract active holds from spendable paid cash and release holds exactly once when settled. If the paid balance is insufficient, quarantine further paid spending and open a review. Never debit earned funds, make a negative balance or undo an evidence result. On a won dispute restore only the net amount previously held or reversed. Do not double reverse a disputed refund. When a company closes, convert unspent purchased cash to the new company's milestone in one ledger entry and record the unspent share of each purchase. Refunds use that share, not the converted dollar amount.
6. Reconcile pending sessions and unmatched provider events every 15 minutes. Compare receipts, grants and reversals daily. Page on a duplicate credit, a paid order with no credit after reconciliation, persistent signature failures or an unmatched adjustment. Test out-of-order webhooks and two concurrent workers. Use a kill switch for new purchases.

## Publishing

Import the Garage content once with stable IDs, then edit in the admin tools. A release contains public text, private rules and its simulation result. Publishing requires valid links, a complete path through all stages, a cause for every possible setback, a free route at every job except its study cost, passing money targets, and approval by a second authorized person. Until there is a second person, the owner confirms twice and the audit log records it.

Companies stay on the balance release they started with. Text fixes reach running companies. Rollback moves the pointer for new companies.

## Data

Game commands write their own analytics rows in the same transaction, so nothing is lost when a browser closes. Extra screen events are sent in batches, deduplicated by session and sequence, and marked `extra`. Hourly jobs fill `metric_daily`. The reporting role reads totals and pseudonymous events. It cannot read identities, emails or payment references. See [ANALYTICS.md](ANALYTICS.md).

## Before launch

Tested: two tabs, two devices, lost connections, late and repeated webhooks, restored backup, rollback, provider outage, expired guest cookie, merged accounts, X's browser on both platforms. In place: rate limits, redacted logs, secret storage, alerts for failed saves, stalled jobs, unmatched payments, missing card pictures and unusual setback rates. Stop writes and reconcile Stripe before resuming after a restore.
