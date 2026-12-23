# Implementation contract

## Deployment and trust

Proposed stack for a small team. Use a TypeScript mobile web client, a same-origin API, one background worker built from the same package and managed PostgreSQL. Supabase Auth is the proposed managed issuer for X OAuth 2.0, Google and email codes. Use Stripe-hosted Checkout in payment mode. Keep the existing Python/SQLite server as a local reference. Place static versioned assets behind a CDN. Start with a Postgres outbox and a due-job index. Add a separate queue only if measured load requires it.

Only the API and worker access the private game schema. Use separate database roles for migrations, runtime, content publishing and read-only reports. Revoke browser-role access, including inherited defaults. Run queries in an authenticated player context and enforce ownership even for unguessable IDs. Admin access requires role checks, MFA and audited mutations. Keep credentials in the deployment secret manager. Isolate staging and production databases, Stripe modes, email redirects and analytics. No service credentials, full private rules, correct answers, incident rolls or webhook secrets in public assets.

The [staffing and standings API delta](TEAMS.md#api-and-storage-delta) is part of the v1 contract. Apply its reservation, fee and timing logic to every affected command. The [reference DDL](schema.sql) defines the application tables. Use an empty private PostgreSQL schema. Provision database roles, grants, managed auth, migrations, backup and recovery separately. Use UTC epoch milliseconds, integer game dollars, integer hype, integer basis points and minor units of real currency. Generate IDs server-side. Validate JSON structures per schema version. Restrict changes to releases, ledger lines, decisions and audit records through grants. Enforce cross-row rules in the transaction service as well as constraints. The local harness checks the portable subset. Run the migrations and locking tests against PostgreSQL before deployment.

### Record ownership

| Group | Tables | Contract |
| --- | --- | --- |
| Identity | player, preference, permission_log, staff_role, public_profile | One verified provider subject maps to one player. Provider owns emails, codes and identity links. Account preferences survive restarts. Store time and policy version for preference changes. |
| Content | draft_item, content_release, campaign_channel, audit_log | Mutable drafts, immutable public/private projections, one live pointer per channel and an audit trail. |
| Campaign | company, command_log, inventory, award, feed_entry | One active company per player, frozen release, revision, founder selections, retained resources, unique milestones, feed snapshots and idempotent writes. |
| Work | quote, offer, job, incident, job_progress, support_quote, resource_reservation, staffing_change | Three ordered slots per quote, locked funds and timings, one job per task, stage and executor locks, durable checkpoints and resolution. |
| Activities | attempt, answer, investor_round | One foreground game, ordered prompts and responses, one paid research attempt per stable study ID, caps and spent slots per financing round. |
| Commerce | store_pack, purchase, provider_event, adjustment, payment_hold, balance, ledger_entry | Price snapshot, provider inbox, adjustments and auditable balances. Only purchased cash belongs to the account. |
| Competition | competition_state, finish_result, board_report, standings | First paid spend, verified results, publication choices, moderated and filtered public projections. |
| Operations | outbox, play_event | Retryable effects independent of optional measurements. Analytics cannot grant rewards or substantiate purchases. |

## Authentication and account continuity

Use provider-supported Google and X authorization code flows with PKCE and validated state on an allowlisted HTTPS callback. Use provider libraries to verify token issuer, audience, signature and expiry. Exchange credentials server-side. Rotate the first-party secure, HttpOnly, SameSite session cookie on authentication, revoke it on logout, and apply CSRF and origin checks on writes. Use the provider’s supported session refresh and revocation path. The identity key is the verified issuer and subject, never a caller-provided address. Keep the provider project fixed per environment. Test same-address Google and email login with verified identities. Never implement an email-string merge of existing balances. For different subjects require recent proof of both identities and a reviewed recovery path.

Use a six-digit email code template with short expiry, attempt throttling, resend cooldown and single use. Respond identically for existing and new emails. Rate-limit by recipient, request source and account. Use a verified sending domain and track failed delivery without logging codes. In an embedded X browser allow email access. Google needs a supported browser. Any browser handoff should use a short-lived opaque navigation reference and repeat authentication in that browser. Never move a login token in a share link. Preserve only an allowlisted relative return route. On success resume the active run or open onboarding. Start the optional sample without an account and with zero persistent economic effects.

### X traffic and identity

Use the Supabase OAuth 2.0 provider key `x`. Create an X developer app, configure the managed callback, enable the provider-required email request, register policy and website URLs, and store the client ID and secret in the managed provider configuration. Use different callback allowlists for staging and production. Keep access limited to required identity/profile and email reads. No write permission, contact import or background posting. A referral or URL parameter controls presentation only. It never authenticates anyone.

Use the verified X identity from the managed callback. If it contains a username, offer that as an editable founder name. Otherwise use a permitted user-context GET /2/users/me if access and budget allow, or skip enrichment. Never block a valid session on username lookup. Stop retaining the provider access token after use. Let managed auth bind its provider ID to the fixed issuer and subject. Handles change and can be reassigned. Never look up saves by handle. When email permission is missing or authentication fails, offer a retry, an external browser or an email code. Confirm linking to an existing account through authenticated recovery.

Account display, character name and public board alias have different purposes. An imported name is plain text within the existing character limit. Do not auto-update public aliases after handle changes. Public display is opt-in. The alias conveys no control of an X account. Never assume a player can silently reuse an X session. Test denied permissions, blocked redirects, account switching, missing email and provider downtime on physical devices.

## HTTP surface

All paths below are under /v1. JSON requests and responses except provider redirects and signed raw webhooks. Private state uses Cache-Control no-store. Now, version, revision and request ID accompany mutable results. Every owner is resolved through the session. Use an Idempotency-Key on writes and If-Match for existing resource revisions. Return 401 for unauthenticated, 403 for denied, 404 for inaccessible run, 409 for conflicting revisions or key reuse with a different payload, 422 for invalid actions, 429 with Retry-After for throttling, and retryable 503 for transient unavailability. Errors carry a stable code, safe message and retry guidance.

| Method and path | Request | Result |
| --- | --- | --- |
| GET /preview | Optional campaign slug | Public teaser and an isolated question, no saved run |
| POST /auth/email/start and /auth/email/verify | Email then challenge reference and code | Generic accepted response, then session |
| GET /auth/{provider}/start and /auth/{provider}/callback | Google or X, allowlisted return path, then provider response | Verified session and redirect |
| POST /auth/logout | This session or all sessions | Revoked session |
| GET /bootstrap | Session | Profile, settings, pinned release URL, state, pending orders, server time and unread count |
| GET /releases/{digest} | If-None-Match | Immutable public bundle or 304 |
| POST /companies | Founder persona, setup IDs, release and optional prior run to retire | New company, grants, opening ledger and feed |
| GET /companies/{id} | Optional last revision | Reconciled state, deadlines, eligibility, owner-only balances and blockers |
| POST /companies/{id}/quotes | Task, choice, preferred executor, helpers and revision | Expiring quote with three itemized offers and reasons for disabled slots |
| POST /companies/{id}/commands | Tagged command and entity references below | Committed state delta, next revision, award and feed IDs |
| GET /companies/{id}/feed | Cursor, kind and limit | Stable paginated snapshots, including achievements |
| GET /store and /orders/{id} | Session, no trusted amount | Eligible packs or owner-only payment state |
| POST /orders | SKU and company ID | Purchase ID and hosted Checkout URL for that order |
| GET /orders | Cursor | Purchase and adjustment history |
| POST /webhooks/stripe | Raw payload and Stripe-Signature, no player cookie | Durable receipt or retryable failure |
| PATCH /me/preferences | Supported preference fields and revision | New preferences and consent history |
| POST /me/export and /me/delete | Recent authentication and explicit intent | Tracked export or closure request |
| POST /events | Up to 40 pseudonymous events, 64 KB maximum | Accepted sequence range, only for opted-in sessions |
| GET /admin/drafts and PATCH /admin/drafts/{kind}/{key} | Authorized editor and draft revision | Draft and change audit |
| POST /admin/validate, /admin/preview, /admin/publish, /admin/rollback | Campaign, draft digest or prior release, reason | Validation report, isolated playtest or audited pointer change |
| GET /admin/reports and /admin/orders/{id} | Role-bound filters | Aggregate funnels or redacted payment trace |

### Command vocabulary

| Verb | Required input | Server behavior |
| --- | --- | --- |
| assign | quoteId, slot, paid-spend confirmation if needed | Check ownership, revision, eligibility, funds and expiry. Reserve one lead and all accepted helpers, debit once and persist one risk draw. |
| pause / resume | jobId | Preserve remaining duration and checkpoint. Resume shifts both by actual pause length. Reject a busy founder. |
| resolve | jobId, checkpoint, resolutionId, optional replacement quote | Apply one free fix or an accepted replacement. Preserve work and the original draw. Update current executor while retaining the original quote through incident history. |
| startActivity | activity, optional targetId | Verify founder availability, select one eligible game and freeze the round. Pay any fee once. Resume an existing paid report. |
| playTurn | attemptId, turn, input | Validate a selected option, swipe, memory match, pitch stop, corrected phrase or captured reader against the stored prompt. Derive correctness, feedback and rewards on the server. |
| suspendActivity / resumeActivity | attemptId | Save a turn without issuing a new reward. No second foreground action. |
| hire / release | Candidate or instance ID | Check shortlist, capacity, role, unlock and retainer. Never release a reserved hire. |
| useCard | Instance and compatible target | Check lock, expiry and uses. Atomically consume once and apply the declared effect. |
| review | Job and selected evidence interpretation | Block flagged gates until reconciled. A wrong answer gives feedback and a free retry. |
| markRead | Feed IDs | Update read timestamps without replaying rewards. |
| archive | Company ID and confirmation | Retire the run, preserve unspent bought cash and leave the ledger intact. Never resume retired timers. |

Example request to the company commands endpoint

```json
{"verb":"assign","quoteId":"q_42","slot":1}
```

With a fresh $3,000 company at zero hype and the basic 1.1 strategy, the expected response includes a $420 debit, $2,580 remaining, a reserved analyst, a 9% disclosed incident probability, an available founder and an absolute deadline. The proposed early pacing floor makes the quote 24 seconds. The existing Garage prototype quotes 18 seconds. The server never takes amount, reward, remaining time or outcome from the client.

### Transaction invariants

1. Authenticate and lock the player, then the active company, then relevant balances and jobs in stable ID order. A committed request key and matching canonical verb, target and input digest returns its saved receipt without rerunning anything. Mismatched reuse returns 409. Never persist authentication credentials or Checkout redirect secrets in command logs.
2. Reconcile elapsed milestones, risk checks and hype ticks in chronological order. Complete work before decay on a tie. Deduplicate effect keys. Advance the decay watermark by whole intervals even at zero. A background worker and a reconnect must use the same path. Commit reconciliation even if it makes an action stale.
3. Recheck revision, locked release, prerequisites, availability, remaining room and quoted terms. A conflict returns the newest projection and requires the player to confirm material changes. Quotes expire after 60 seconds. Preserve exact prices after booking. Lock the founder across both activity and work checks.
4. Insert the business change, source-keyed ledger lines and updated balances, award, event snapshots, command receipt and outbox effects in one database transaction. Record both positive and negative changes. One operation can debit earned then paid balances. No account can spend another player’s balance. Derive cash in the header by summing the two. Increment the active company revision when a payment changes available funds.
5. The worker claims due records with a lease and bounded retries. Use job and checkpoint as the unique processing key. Give stalled effects a visible support queue. Reconstruct the next deadline on reconnect. While disconnected allow reading the last snapshot and animating estimates. Disable purchases and speculative irreversible decisions until synchronized.

On replacement, retain job.booked_executor and change job.executor. Save the replacement quote and prior owner in incident.resolution_details. Release and acquire inventory under lock. Check the service's active reservation set as well as database uniqueness. No free slot becomes available until the change commits.

## Stripe and commercial controls

Only the game operator issues and accepts the credits. Before launch verify the merchant account, intended markets, Stripe eligibility, tax handling, consumer disclosures, refund process and support ownership. Treat approval as a launch prerequisite. No cash value, transfer, external acceptance or wagering. Staff can disable new orders while allowing outstanding ones to settle.

1. Finance publishes immutable SKU and Stripe Price pairs per currency and mode. A price change creates a new SKU revision. The API reads the Price, confirms the game cash quantity and eligibility, and freezes the exact expected amount. For the first release use one fixed currency with the final payable price known before redirect. If taxes alter the final amount, validate against a separate authoritative tax-inclusive quote before enabling that configuration.
2. Create the pending order locally. Create a one-time hosted Checkout Session with the official SDK, quantity one, provider idempotency key derived from the order, and internal order ID in metadata. Persist the session ID. Return to the same order on retry. Do not send profile data in metadata. Never use a client-supplied Price or store card details.
3. Verify the raw webhook using the official SDK, endpoint secret and expected mode. Reject invalid signatures. Persist the unique event ID and durable processing reference, then acknowledge promptly. Handle checkout.session.completed, checkout.session.async_payment_succeeded, checkout.session.async_payment_failed and checkout.session.expired. Retrieve the current session server-side, validate merchant context, session, order association, final total, currency, quantity and Price. Credit only a confirmed paid order. Redirects and client analytics cannot grant cash.
4. Lock the player and purchase. Inside one transaction record a single purchase_credit to the player's paid wallet, update its balance, payment intent, receipt, state and revision, and emit the outbox effect. Unique ledger constraints cover differently identified events for the same order. Resolve a late payment after restart to the owning account. A mismatched amount, unknown order or closed account goes to review. A browser cancellation alone does not establish a failed payment.
5. Support full and partial refunds, disputes and reinstatements using verified provider state. Track the cumulative successful refunded amount, compute the proportional cumulative target in integer game dollars and apply only its difference from prior reversals. Cap reversals at the original purchase. Freeze disputed unspent paid funds pending review. Under the player lock validate that each hold belongs to that player’s purchase. Subtract active holds from spendable paid cash and release holds exactly once when settled. If the paid balance is insufficient, quarantine further paid spending and open a review. Never debit earned funds, make a negative balance or undo an evidence result. On a won dispute restore only the net amount previously held or reversed. Do not double reverse a disputed refund.
6. Reconcile pending sessions and unmatched provider events every 15 minutes. Compare receipts, grants and reversals daily. Page on a duplicate credit, a paid order with no credit after reconciliation, persistent signature failures or an unmatched adjustment. Test out-of-order webhooks and two concurrent workers. Use a kill switch for new purchases.

## Content and operations

Import Garage collections using stable identifiers for options, questions, reports and cards. Resolve legacy numeric indexes during import. Each job requires a stage, two branch definitions, exactly three routes, prices, time, risk, references, feedback, prerequisites and reward rules. Provide editors for levels, jobs, unlocks, workers, tools, reports and questions, incidents, investors, wildcards, founder presets, artwork references, copy, notifications and experiment values. Put business content and answer feedback in data. Whitelist typed predicates and effects. New game engines or gesture mechanics still require code.

Validate links, acyclic prerequisites, affordable starter combinations, complete stage paths, at least one free recovery, locked answers, nonnegative prices, translations, missing portraits, balance caps and timed checkpoints. Preview using disposable data and disabled payments. A second authorized publisher reviews the diff. Compile a public projection and private rules atomically. Rollback switches the new-run pointer. No live run is silently migrated. Load one public definition bundle per release into memory with ETag and immutable caching, lazy-load art, and fetch fresh private state on resume. Never cache authenticated HTML, payment status or session responses publicly.

For opted-in analytics record landing, sample start and result, auth shown, method, attempt and outcome, setup selections by option ID, first assignment, offer exposure, insufficient funds, pause, issue, resolution, completion, activity turns, repeat attempts, unlocks, free pitch, shop exposure, SKU selection, checkout start, return, credit, share intent, return session and archive. Use pseudonymous IDs, deduplicate session plus sequence and join provider results through a private aggregate pipeline. No emails, names, character age, payment IDs, raw text or keystrokes in event properties. Apply a 30-day raw playtest retention default subject to review. Keep required security and transaction records separate. Process opt-out, account closure and retention exceptions deliberately.

Dashboard filters include release, browser context, acquisition source, stage and variant. Compare exposed to selected offers, failed quizzes by first attempt, hires, incident recovery time, repeated studies, returns after a scheduled deadline, signed-in completions per landing and net receipts per landing. Segment completed games, legitimate pending timers and unresolved incidents separately. A 24-hour quiet window flags a possible exit. Do not classify a player still waiting for a long job as churn.

Before production require reviewed secrets and permissions, PostgreSQL concurrency tests, verified email and callback domains, accessibility and device checks, rate limits, privacy and support pages, structured redacted logs, staged rollback and a tested backup restore. Alert on save failures, queue lag, stalled jobs, login failures and ledger mismatches. Stop new writes before a restore and reconcile Stripe receipts before resuming.

