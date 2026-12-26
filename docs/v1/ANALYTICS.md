# Data and iteration

Aim: see exactly where players laugh, stop, fail and pay, change one thing, and know whether it helped.

## What is recorded

**From the first screen, for everyone.** The server needs these records to run the game: company created, job booked, answer given, investor signed, setback drawn, card opened, purchase made. They cover almost everything we need.

**Screen detail:** every screen opened and how long it was in use, choices, skips, scores, device and source. On for everyone in every country, as part of the terms. There is no question and no switch. This is the owner's decision of 23 and 24 December 2026. See the [accepted risks](DECISIONS.md#accepted-risks).

The table below is the target. Scroll depth, buttons looked at, slow frames and experiment arms are not recorded yet.

| Area | Events |
| --- | --- |
| Arrival | landing opened, source, card code, browser, load time, start or leave |
| Start | guest started, name rolled, name typed, opening choices, first job |
| Decisions | shown, read time, clue available, option, supported or not, shortcut offered, taken, confessed |
| Work | booking opened, lead and agents compared, booked, agents added, paused, finished, collected |
| Money | investor page opened, score, pitch answered, going public, shortfall, out of runway, choice made |
| Setbacks | kind, event, cause, time to read, next action, left the game within 10 minutes |
| Humor | card opened, reread, shared, share method, visits and new players from that card |
| Learning | question, first answer, explanation opened, later question on the same idea |
| Return | time away, alert that brought them back, unfinished work |
| Sign-up and store | prompt shown, provider, error, completed, store opened, pack tapped, Pay tapped, checkout, back from the payment page, paid, refunded |
| Quality | failed request, retry, save conflict, crash, slow frame |

Every event carries company, drug, stage, cash, hype, release and experiment arm. No names, email, post content, payment details or typed text. Player identities stay out of the reporting tables.

**The start page** is recorded more closely, because browsers inside other apps often close without telling the page. The arrival is sent as soon as the page is ready, and the first 30 seconds in steps of three. Before 24 December 2026 a short visit could show no time or be missing.

**Before the game has loaded.** Since full-v19 the start page stands before the game does ([start.js](../../app/start.js)) and sends two records of its own. `page_shown`: the page was drawn, with the words, look, link tags, whether it was in view (`seen`) and after how many `ms`. `early_tap`: a button (`act`) was tapped before the game was there. A visit with nothing but these two is in `play_event` but not in `visit`, so visitors are counted as before. `page_shown` without `landing_opened` in the same `sid` is somebody who left while the game was loading. Such a visit also has `load_left`, `load_slow` (still loading after eight seconds) or `load_failed` (a `file` did not arrive or broke, `why`), each at most once: how many `files` had arrived, the one it was waiting `at`, `ms`, the kind of connection (`net`, Android only), and `drawn` if only the answer of the server was missing. When a file broke and the game did not come up, the page gets that file afresh and loads once more by itself, one time per visit: `load_again`. It stays the same visit (`sid`) on the same start page, so `page_shown` and the visit count once. The records of the second load have numbers from 900011 on, and its other records start at 1001. `load_again` with `landing_opened` after it means the repair worked. Like `page_shown` they make no `visit`.

**The start page test.** `landing_opened` and `guest_started` carry the page a visitor from an ad was given: `today`, `ad`, `play` or `board` ([growth log](GROWTH.md), entry 26). [insights.sql](insights.sql) counts them under `start_test`, in total and by country, without machines. A link with `&try=board` shows one page and is not counted. `start_pages` also holds the older tests: `joke`, `garage`, `viagra` and `startup` ended with this one, names with `-game` or `-lab` are from before the player could choose the look, and names that begin with `tell` or `ask` from the test that ended on 24 December 2026.

**Shares.** `offer_shown`, `offer_signed` and `offer_declined` have `who`, the `amount`, the `part` they take and what the founder has left (`own`). `owners_opened` is the cap table. `founding_step` and `company_founded` carry `again` when a fired founder starts over; leave these out of the founding funnel.

**Raising money.** Since full-v14. `fund_opened` has where from, the `score` and `evidence`, who is `open` (a list of names such as `a15z`), and whether the `ipo`, the wedding `gift` and the `inlaws` were there. `pitch_opened` and `pitch_answered` have `who`, whether they are the `lead`, and what it was `worth` or the `amount`; `pitch_left` means closed before the end. `locked_tapped` is a tap on somebody out of reach, with their `level` and the player's `score`. `gift_taken`, `ipo_opened`, `ipo_later` and `ipo_done` are the other buttons. `round_closed` ends with full-v13. The time on the pages is in `screen` as `fund`, `inlaws` and `ipo`.

**Back button.** Since full-v16. `back_pressed` is a press of the phone’s or browser’s back button: `s` is the screen it closed, named as in `screen`. With `leaving` it was at HQ and the player was told that the next press leaves. Presses on the start page are not recorded. `leave_asked` has the `game` and `stay`: 1 for Keep playing, 0 for Leave.

**The park.** Since full-v23. `place_opened` has the `place` a player tapped at HQ (a hospital, an office, an instrument). In the same version `equipped` has the `tool` and its `cost`, `tool_hire` the `tool` somebody was looked for, `way` the `step` and the way that was tapped, `in` or `out`.

**Store.** `store_opened` has where from (`hq`, `staff`, or the name of the screen with the button). `pack_picked` has the pack, `store_left` the one that was picked when the player went away. From full-v14 on `store_opened` also has `need`, what the next step still lacks. `pay_tapped` has the pack and what came `next`: `age` or `agree` when a box was not ticked, `sign_in` for a guest, `stripe` when the payment page was asked for. `pay_failed` says why it did not open, `pay_back` whether the player came back with or without paying. Stage and cash are in each of them. The server adds `checkout`, `paid` and `payment_cancelled`, and only the server's word counts for money. The dashboard shows it under Store: the way from a look to a payment, each pack, and every look with player number, stage, cash and time.

**Light and dark.** Since the two 3D styles were retired on 25 December 2026, new records only carry `pixel-light` or `pixel-dark`. `eyes` and `above` stay in the reports for the days before. `landing_opened`, `returned` and `guest_started` carry `look`: `pixel`, `eyes` or `above`, then `-light` or `-dark`, such as `pixel-dark`. `style_changed` is recorded when the player switches between light and dark, with the new look and where it happened (`start`, `founding`, `settings`). `screen` carries `look` too since 25 December 2026, so the playing time per look is known. The dashboard shows all of it under Choices, “Style and theme”; since 25 December 2026 the ads open the game in their own look (`?style=…&theme=…`), so read “Came in with”, “Founded” and “Changed it” for which look brings companies, and “Kept by choice” and time played for what people like. `looks_given` in `insights.sql` is the same by first look. Records without `look` come from pages loaded before 24 December, 22:39 UTC, or from a player only switching back to the tab. Nothing else in the records depends on the style. `docs/v1/insights.sql` reports it twice: `looks` counts each visitor under the look they had last, with how many chose it themselves, started and founded a company, and `look_switches` counts the switches by look and place.

**Tour of the tabs.** `tour` is recorded once per browser when the tour of the four tabs ends, with `end` (`done` or `skipped`) and `step` (1 to 4, where it ended). The pages the tour shows are not recorded as `tab`, so `tab` still means a tap by the player.

## The game trial

Since 26 December 2026. Aim: keep the best small games, repair or drop the weak ones. Before it a step always had the same game, so the 21 games of stages 4 to 10 had almost no players.

**Same place, different game.** Eleven steps of stages 1 to 3 share 22 games (`TRIAL` in app/game.js). The company’s seed decides, evenly, and nobody gets a game twice while another one is left. Compare only games that stand in the same step, because a later step has more patient players.

**Later steps.** Since full-v26 a step of stages 4 to 10 whose own game was already played in the trial takes one that this company has not seen (`gameOf` in app/game.js). The picks of the trial itself did not change.

**Investors.** Since full-v26 each of the 16 investors has a game of their own (app/games3.js), so the key `pitch` ends there. The new keys are `vcall`, `goop`, `dips`, `hodl`, `jargon`, `offers`, `sling`, `eats`, `twojobs`, `papers`, `contrary`, `bake`, `align`, `change`, `megaplan` and `bells`. `again` is only the question, for an investor whose game this company has finished. `pitch_opened` and `pitch_answered` say so with `again`. An investor’s game stands in no step, so compare it with the other investors’ games of about the same level.

**What every game records.** `game_shown` when its card opens, `game_started` with the `ms` spent on the card, `game_closed` with `end` (`done`, `left` after Start, `card` before Start), `ms` played, `stars` and `at` (`card`, `play`, `end` or `question`: where they were). Since full-v26 `game_result` comes at the moment the playing is over, with `stars` and the `ms` of play alone, also when somebody leaves on the pages after it. `crash` says on which screen or in which game (`s`) it happened. `game_opened` also has the `job` and the seconds `left` on it. A game that is shown and never closed means that the app was closed.

**Drop rate** = left on the card, left in the game, or app closed during it or within a minute after it without coming back within the hour, out of all times it was shown. Each showing counts once. See `games` in insights.sql and Activities in the dashboard. Records from before are under `games_before_trial`.

**Played on** = still playing five minutes after the game ended, out of the times it was shown more than an hour ago. It is the best sign that a game was fun, because the owner does not want players to be asked.

**When to decide.** Not below 30 times shown. Weak: the drop rate is 10 points or more above the other games in its step. A weak game is repaired once and measured again. If it is still weak, it leaves the steps. Strong: fewer leave and more play on than at the other games of its group. Build more games like those. The dashboard says so in the column Verdict, one table for the investors’ games and one for all others.

**Test before release.** `node tools/play/audit.js 390x685 fast`, then `human`, `slow`, `idle`, `mash` and `storm` (leaves, comes back, turns the phone, taps twice), plays all 58 games as different kinds of player and reports hangs, errors, covered buttons and pages that do not fit. `node tools/play/touch.js 320 568` and `… 390 685 slow` play the canvas games of the investors with real touches, also on a phone six times slower.

## The dashboard

`/analytics` opens with the PIN from `ANALYTICS_PIN`. Five wrong tries lock an address out for 15 minutes. Without a PIN of at least 8 characters the page stays closed.

| Tab | Shows |
| --- | --- |
| Overview | Visitors, companies, sign-ups, time played, who came back, approvals, sales, sources, countries, campaigns and devices, per day |
| Drop-out | Every founding screen and all 34 steps: who got there, who finished, who is there now and who left |
| Choices | Every option with how often it was taken and what it led to, plus the opening choices and endings |
| Investors | Every button on the investor page, where players came from with which score, and every investor: who saw, tapped, convinced and could not reach them |
| Store | Players from a look at the packs to a payment, each pack, and every look by player |
| Activities | Mini-games, time per screen, shares, feedback and everything else players did |
| Players | One line per player, and on tap the full log |

**It does not slow the game.** The browser collects events and sends them every six seconds in the background. The dashboard reads through its own single connection, keeps each answer for a minute, and a query that takes too long is stopped.

**What it leaves out.** Players are numbers, companies are drug codes. No names, addresses, X profiles, IP addresses or post texts.

**Countries.** Since 26 December 2026 every visit keeps its country, two letters in `visit.country`, taken from the header Cloudflare puts on each request (`cf-ipcountry`). A person is based where most of their visits came from. Without a known country it stays empty. There is no city and no address, and a VPN shows its own country. In insights.sql: `countries`.

## Campaign links

Every post and ad gets its own link: `https://biovibe.fun/?utm_source=x&utm_campaign=founders&utm_content=video1`. The campaign and the ad are kept with the visit (`visit.campaign`), and a player belongs to the first campaign that brought them. We do not store click numbers of ad networks. The only thing sent back is the first company of a player, to X: `server/pixel.js` and the X pixel on the pages. No other record goes there. What a campaign cost is only known to the network.

## How Claude reads it

[insights.sql](insights.sql) returns everything in one read-only query, without our own test games. Claude runs it on the game's database through the Render connector. It needs no PIN. Look before proposing a change to the game or a campaign, name the number of people behind each finding, and do not conclude anything from a handful.

## Questions the first dashboard answers

1. How many visitors start, finish 1.1, finish stage 1, reach sign-up and return the next day?
2. At which decision, wait or setback do people leave for good? Waiting for a long job does not count as leaving.
3. Which cards are shared, and which bring new players?
4. Which questions are too easy, too hard or misleading?
5. Does reality match the [simulation](ECONOMY.md#simulation-results): approval rate, cash at each stage, hype at each round?
6. Who buys, at what moment, and do they keep playing?

## What can change without a code release

Prices, waits, odds, hype, rounds, packs, unlocks, sign-up moment, event text, questions, decisions, card layouts, experiment arms and switches for each feature.

- **Text fixes** reach everyone at once.
- **Balance changes** apply to new companies. A running company keeps its rules, so nobody's odds change halfway.
- **Emergency switches** can turn off the store, sharing, sign-up requirements or one broken event immediately.
- Every release can be rolled back.

## How a change is made

1. **Look.** Claude reads the reporting tables through a read-only account and writes a weekly summary: what moved, where players leave, which cards work.
2. **Propose.** Claude edits a draft with the reason and the expected effect.
3. **Check.** The draft must pass [check_scope.py](check_scope.py) and the simulation. The before and after tables are stored with the release.
4. **Approve.** A person approves it. Claude cannot publish, change prices or see identities.
5. **Test.** Release to part of the new players when the effect is uncertain. Decide the main measure and the sample size before starting.
6. **Decide.** Keep, change or roll back, and record why.

Do not run two money experiments on the same players. With few players, prefer clear fixes over experiments, because small samples mostly show noise.

## Keeping it safe

Raw events are kept for 13 months and then only as totals. Players can export or delete their data. Deleting an account removes the link to past events. The privacy notice lists everything above in plain words. A lawyer reviews the notice and the age rules before launch.

**Notifications.** `push` from the browser with `step`: `asked`, `granted` is not recorded but `on`, `denied`, `default` (closed without an answer), `no` (No thanks), `failed`, and `kinds` when a switch changes; `where` is `settings` or `job`. `push_sent` from the server with `kind` (`job`, `event`, `offer`) and `n`, the count while the player stays away. A visit that starts from a notification has `utm_source=push`.

**Resources, since full-v20.** `decided` carries `with` (contracts signed for the step), `team` (employees) and `burn` (dollars an hour) instead of `lead` and `help`. `push_sent` and `mail_sent` with `kind` `dry`, `runway`, `rival`, `poach`, `call`, `spend` or `idle` are the messages after 1, 2, 3 and 7 days (since full-v29, before that no such message was live), `n` says which of the four. `visit.utm_content` has the same word when somebody comes back through one. `bid` with `who` and `yes`: the answer to an offer from another company. `called_back`: the investor's voicemail. Events `dry` and `moved`: the money ran out, a new office.

**Mail and sign-up offers.** `signin_shown`, `signin_later`, `signin_code`, `signin_google` and `signin_x` carry `why`: `offer` (pop-up after stage 1, until 25 December 2026), `first` (pop-up after the first good result, live for a few minutes that day), `wait` (the button on a running job, tapped: `mail_asked`), `gate` (before stage 3), `grant` (the foundation’s grant, seen: `grant_shown` with `from` = `fund`, since full-v35 only there and as `success`, the congratulations card after a good result, once per stage; before also `hq`, `decide`, `staff` or `runway`, once per place and visit; tapped: `grant_opened` with `from`; turned down on the card: `grant_later`; paid: `grant_taken`), `board`, `store`, `settings`, `have`. `signin_shown` has `google: true` where the browser can use the Google button. `mail_sent` from the server means one mail about a finished job. `mail` is the switch in the settings. A visit from the mail has `utm_source=mail`.
