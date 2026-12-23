# Lab Life · Garage Edition

This mobile playtest revises the Campus prototype. The campaign reader and balance workbook remain historical references. For this build, the shipped seed and a published database version take precedence.

## Start

Run `python3 game/server.py` from the repository root. Open [the local game](http://127.0.0.1:8000/). Python 3.10+ and SQLite 3.38+ suffice. The server binds to loopback. Keep it local. See [the data design](DATABASE.md) before hosting.

For a portable demo run `python3 game/build.py` and open Lab-Life-Garage.html. This bundles the repository seed and all images. The portable copy never transmits telemetry. To play a published database revision, use the local server. Progress lives in the current browser when local storage is available.

## Rules under test

- One founder, one rented garage, $3,000, zero hype, zero cards and no staff. Pick a name, age, gender and any of nine portraits. These choices do not affect odds. The opening education, city and starting asset cost cash or remain at their free defaults. Starting in Kraków with a small-molecule idea preserves cash. The monthly burn shown in Books is a forecast.
- At HQ or Roadmap choose a decision and tap one of three quotes. The total includes strategy and execution. For the first basic choice the founder takes 40 seconds free, an analyst takes 18 seconds for $420 with a 9% schedule risk, and an AI-assisted review takes 28 seconds for $160 with a 24% citation risk. The first funded option adds $600 before discounts.
- All 34 decisions have assignments. The founder can pause a job to pitch. A specialist, lab, clinic or tool works while the founder plays. Research remains an instant-start founder activity with a paid report and free retries. A recruited teammate replaces the specialist slot and charges a smaller job fee after an upfront retainer. One hire slot in this prototype.
- Both manufacturing and preclinical work can run after nomination. Only one job per stage and per executor. Both stages must finish before trial filing. A risk is rolled once at acceptance and checked after 55% of scheduled time. An incident pauses the timer until fixed. Resolving it adds the displayed delay. Jobs progress while away. No charge or new risk roll on resume.
- Marketing offers a free first copy-editing game per stage. Catch three human readers after correcting an exaggerated draft for +2 hype once that stage. Later marketing costs $100. Networking costs $75 unless covered. A pitch can be made without cash. Investors reopen when a stage clears.
- Tapping a feed item opens the simplified share card. Share on X opens an editable draft. System sharing or copying is available separately. No account connection, post tracking, background posting or automatic public action is enabled.
- Settings include audio, reduced motion, larger type, in-game completion alerts, opt-in playtest data, clearing the local queue, help and a confirmed restart. Recommended later additions are cloud saves with recovery, language selection, a deletion request flow and explicit account disconnect if social sign-in ships.

## X decision

Keep rewards independent of external publication. Giving repeatable rewards for public posts risks duplicate game promotions and incentivized amplification. X's [authenticity rules](https://help.x.com/en/rules-and-policies/authenticity) cover manipulation and repetitive content. See also [automation and express consent](https://help.x.com/en/rules-and-policies/x-automation) and the [create-post API](https://docs.x.com/x-api/posts/manage-tweets/quickstart).

If verified sharing becomes a requirement, offer a separate, revocable connection and explicit post preview. Use OAuth user context and a server-side write with a unique request ID. Store the returned post ID only after success, scoped to the connected account. If necessary confirm authorship via a permitted lookup. A popup closing, a redirect or a share menu returning cannot prove publication. An ambiguous timeout goes to unknown for reconciliation. Never retry a write blindly. Keep secrets server-side. Review the current policies before enabling any posting incentive.

## Checks

Run `python3 game/check_db.py` for the catalogue and reports. The browser test requires Playwright with Chromium installed, a running server and a disposable database. Use `GAME_DB=/tmp/garage-test.sqlite python3 game/server.py` in one terminal and `python3 game/check_browser.py` in another. Set CHROMIUM to override the executable. It advances a test clock, forces risk outcomes, completes the 34 decisions, and opts in to generate test telemetry. Never point it at real player analytics.

