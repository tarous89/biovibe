# Growth log

What we learn from ads and players, what we changed because of it, and what happened next. Claude keeps this page. The owner decides.

This repository is public. Amounts of money, buyers and business plans are kept in the owner's private project files and never here. No player is described here, only counts.

## How it works

| When | What happens |
| --- | --- |
| Every $10 of ad spend | The ads are reviewed and at most three changes suggested |
| Every 50 new players | The game is reviewed: where people stop, what they finish, how long they play |
| An error blocks players, ads, payments or tracking | It is reported at once |

Checks run every 3 hours. Each review adds one entry to the [log](#log) with what was seen, how many people are behind it, the conclusion and the suggestion. When the owner decides, the entry gets the decision. The next review adds the outcome.

**Rules**

- One main measure per iteration. The others are watched, not chased.
- One change to the game and one to the ads at a time, so we know what helped.
- Small numbers are called small. With 50 players, a share of 40% can really be anything from 27% to 54%.
- A player is somebody who founded a company. Our own test play is left out.
- The only thing an ad network is told is that a visitor came and founded a first company, and only X. See [Data and iteration](ANALYTICS.md#campaign-links).

## Iterations

The next iteration starts when the goal is reached, or when the evidence says that another problem is bigger. The goals are starting guesses, except where a source is named. They are replaced by our own numbers as soon as we have them.

| | Question | Main measure | Goal | Judge after |
| --- | --- | --- | --- | --- |
| 1 | Do the ads bring people who really arrive? | Game visits per ad click | 80% | 50 clicks |
| 2 | Do visitors start? | Visitors who found a company | 40% | 100 visitors |
| 3 | Is it fun beyond the joke? | Players who finish two stages | 25% | 100 players |
| 4 | Do they come back? | Players back the next day, and after a week | 30% and 7% | 200 players |
| 5 | Will they pay? | Players who buy a pack | 2% | 500 players |
| 6 | Does it grow without ads? | New players from shared cards per 100 players | 20 | 500 players |

The return goals are about the best quarter of mobile games: [just above 30% the next day and 6 to 7% after a week](https://gamedevreports.substack.com/p/gameanalytics-mobile-and-pc-game) (GameAnalytics, 2026). The median after a week is just under 4%.

Watched in every review: hours played, stages finished, crashes and which ad each player came from.

## Log

### 0 · Start, 24 December 2026

**Setup.** Five jokes, each as a square and a vertical video: p-value, 8 percent, Theranope, CRO reply, lab life. Two ad groups with the same budget, one for square videos in the timeline, search and profiles, one for vertical videos in the media viewer. Audience: interest in biotech or words such as "biotech" and "pharma", English, ten countries, phones only. Every ad has its own link.

| Seen | People | Conclusion |
| --- | --- | --- |
| A first campaign bought views instead of clicks. No clicks in its first 527 views | 527 views | Too few to judge the video. The aim was wrong for finding players |
| Ad links carried no tag | | A player could not be traced to an ad |
| Only test play in the database | 0 players | No conclusion about the game yet |

| Decision by the owner | Outcome |
| --- | --- |
| Replace the campaign for views with one for website visits | Live on 24 December, 10:03 UTC. All ten ads accepted |
| Give each ad its own link | Done. The dashboard should show, for example, "traffic / pvalue-square" |
| Start broad, then narrow the audience with results | Running |
| Compare square with vertical | Running |

**Next.** Iteration 1. The first review comes after $10.

### 1 · First visitors leave the start page, 24 December 2026

An early look, before the first review, because almost nobody started. Our own visits are left out.

| Seen | People | Conclusion |
| --- | --- | --- |
| 22 ad clicks, 16 visits | 22 clicks | 73%, close to the goal of 80%. Some short visits are missing, see below |
| 1 of 16 visitors started. That player founded a company and reached step 1.2 | 16 visitors | Far below the goal of 40%, even for so few people. The true share is probably between 1% and 28% |
| 3 left before or just as the page finished loading. The game was usually ready 1.2 to 2 seconds after the tap, twice after 5 to 6 seconds | 16 visitors | Loading costs some visitors, but not most |
| 5 stayed between 1 and 15 seconds (rounded) and did not tap Start | 16 visitors | They saw the page and it did not win them |
| 7 show no time at all | 16 visitors | **A recording gap, not proof that they left at once.** See the test |
| No crash reports. In tests at the visitors' phone sizes the page and the Start button were visible | | No sign of a broken page. Phones held sideways see only half the button |

**Test.** On a copy of the game, a visitor who stayed 20 seconds and then lost the page was recorded with 0 seconds. One who stayed 3 seconds was not recorded at all. The arrival is first sent after up to six seconds, and time on the start page only when the visitor moves on or the browser announces that it closes. The browser inside X probably often does not.

**Not known.** Why people do not tap Start. The first screen does not mention the joke they tapped on, which is our best guess.

**Suggested**

1. Record the arrival at once, and the time on the start page every few seconds.
2. Let the start page continue the joke of the ad that brought the visitor.

| Decision by the owner | Outcome |
| --- | --- |
| Do both, 24 December 2026 | 1 has been live since 11:35 UTC. In the same test a visit of 20 seconds is now recorded with 18, and one of 4 seconds with 3. 2 was built and shown to the owner |
| Put the five start pages live, 24 December 2026 | Live from about 13:00 UTC. Before them, 2 of 25 ad visitors started. Compared again after about 100 visitors with the new pages |

### 2. Another look for the game, 24 December 2026

The owner asked for a second version with new graphics, to run beside this one. Five pictures were drawn as clay, cartoon, paper and comic.

| Seen | Conclusion |
| --- | --- |
| The owner sees none of the four as an upgrade | The pixel art stays |
| Recent hits with dry or dark humor and simple rules look very different from each other. [Balatro](https://icon-era.com/statistics/roguelike-sales) is pixel art, [Schedule I](https://mobidictum.com/steam-crime-games-gta-vi-schedule-i/) a rough 3D cartoon, [Mewgenics](https://wnhub.io/news/finance/item-52695) a hand-drawn cartoon | No style explains success. They share an idea that fits in one sentence. This is our reading, not a measurement, and most of them are paid PC games |

**Suggested.** Do not build a second version yet. If one theme is tested, make it an old lab computer screen over the same pixel art, and test it on the start page first. Telling 8% starting from 16% takes about 260 visitors for each look.

| Decision by the owner | Outcome |
| --- | --- |
| Keep today's look over the four concepts, 24 December 2026 | Nothing in the game changed |
| Test several start pages, their look as well as their content and hook, 24 December 2026 | See the next entry |

### 3. Four start pages, 24 December 2026

**Iteration 2.** Main measure: ad visitors who found a company.

| Seen | People | Conclusion |
| --- | --- | --- |
| Everybody who tapped Start also finished the five founding screens | 3 of 3 | The start page is where we lose people, not the founding |
| About 3 ad visitors an hour since midday, after a burst of 24 clicks in the first hour | 30 | A test has to be small. More than two questions would take weeks |
| Web games on one large game site aim for [at least 65%](https://defold.com/2026/11/03/Good-practices-for-web-games-on-Poki/) of visitors who begin to play. One that removed its start menu [reached 81%](https://poki.com/blog/how-we-made-cannon-clash-load-fast-and-boosted-conversion), among other changes | | Let people play at once. Visitors from ads are colder, so we expect less |

**The test.** Each visitor from an ad gets one of four pages by chance and keeps it.

| | Look of the game | Old lab computer |
| --- | --- | --- |
| **Tells** the joke, then Start | `tell-game`, the page of today | `tell-lab` |
| **Asks** for a decision, shows what happens, then Start | `ask-game` | `ask-lab` |

Everybody counts for both questions: asking against telling, and one look against the other. Words and pictures are the same in both looks. No ad, price or rule changes during the test.

**Decided before the start**

- Judge after about 520 counted visitors, 260 on each side of each question. That is enough to tell 8% from 16%. Smaller differences will stay unclear.
- One look in between, after about 260. Stop early only if a page is broken or one side is at least three times as good with 20 or more companies in total.
- If asking wins, the first real decision of the game moves closer to the start. If the lab computer wins, it is tried on one more screen before anything else is redrawn. If nothing wins, the simplest page stays.
- Next in line: the way from the start page to the first task, with fewer founding screens before it, and then the first sentence.

This replaces the comparison of the five ad pages with the 2 of 25 before them. That number stays as a rough reference.

| Decision by the owner | Outcome |
| --- | --- |
| Test several start pages, Claude decides what and when, 24 December 2026 | Live since 13:41 UTC. The other three pages joined the page of today, which stays in the test |

### 4. Is it believable, and does it get harder? 24 December 2026

The owner asked for a check of all content and of the difficulty. One of the first players had just stayed for about 40 minutes.

| Observation | Conclusion |
| --- | --- |
| All ten stages, 92 decisions, 66 reports, 250 cards and all questions read against real drug development | The path is realistic. The mistakes were in the details: thousand-patient trials for rare diseases, pill texts for injections and gene therapies, and two facts that 2026 changed |
| Waits grow from 15 seconds to 4.5 hours. Working alone, stage 2 starts after about 12 minutes and stage 3 after about 42 | The wall comes after 30 to 60 minutes, as in other building games. No change |
| Mistakes cost the same in every stage, and money was loosest in stage 3 | The game did not get steadily harder. Changed |
| Nobody can hurry forever: always booking the fastest team ended most simulated companies | No infinite money. But a player who hurried went broke in stage 2 or 3 with no patient way out. Added: grants, which cost hours instead of cash |

**Goal.** Of the players who reach stage 3, more finish it, and more come back the next day. Look again after 50 players who reached stage 3.

**The start page test is not affected.** It counts visitors who found a company, and that happens before any of this.

| Decision by the owner | Outcome |
| --- | --- |
| Check realism and difficulty, 24 December 2026 | Texts, trial sizes, mistakes, money and grants changed the same day. Details in [DECISIONS.md](DECISIONS.md#realism-and-difficulty-check-24-december-2026) |
| Free grant: good idea, leave it for later optimization, 24 December 2026 | Switched off the same day, after less than an hour. Everything else from the check stays |

### 5. Do visitors see the start page at all? 24 December 2026

| Observation | Conclusion |
| --- | --- |
| Of the first 27 visitors in the start page test, 2 stayed three seconds or more and none started a game | Too few to compare the pages, but low enough to look for a fault |
| At least 3 of those pages had loaded in the background and came into view later | Some arrivals may not be people looking at the page. The records could not tell |
| All four pages work in a simulated iPhone, in Chromium. Apple's own browser is not tested | A fault that only iPhones have is still possible |

**Change.** The arrival now records whether the page was in view (`seen` in `landing_opened`), and time on the start page is first sent after one second instead of three. Players see no difference, and the four pages stay as they are. Visits before this change have no `seen`.

**Next.** Compare arrivals in view with arrivals in the background. If most are in the background, count only pages that were seen. If most are in view and leave within a second, the problem is loading or the page itself.

### 6. First ads review, 24 December 2026

143 ad clicks, 98 ad visits, 5 players (3 from ads), 17:17 UTC.

| Seen | People | Conclusion |
| --- | --- | --- |
| For almost the same money, square videos brought 116 clicks and vertical ones 27 | 143 clicks | Solid. Square is about four times cheaper per click |
| The 8 percent joke brought 68 clicks. P-value and lab life brought 10 each, for about half the money each | 88 clicks | Solid. CRO reply (30) and Theranope (25) are too close to the leader to rank. Our guess: a plain number and a challenge need no expert knowledge |
| 98 visits from 143 clicks, 69% | 143 clicks | Below the goal of 80% for iteration 1 |
| Of 35 arrivals since `seen` is recorded, 14 loaded in the background and 11 of those never came into view | 35 visits | Many arrivals are not people looking at the page. Part of the missing starts is not the page's fault |
| Of the 21 who saw the page on arrival, 18 stayed a second, 16 stayed three seconds and 3 pressed Start | 21 visits | The page works on real phones. The next problem is the step from looking to starting. Small numbers |
| Start page test: 69 counted visitors, 1 company founded | 69 visitors | Too early |

**Suggested.** Move part of the daily budget from vertical to square, with the same total. This does not disturb the start page test, because every visitor gets a page by chance whichever ad they came from.

| Decision by the owner | Outcome |
| --- | --- |
| Move budget from vertical to square, same total, 24 December 2026 | Live since 17:22 UTC. Square now gets four fifths. Next review: does the price per click stay low with more money? |

**Counting from now on.** The start page test is also read for pages that were seen, next to all arrivals.

### 7. Do still images work as well as videos? 24 December 2026

Only 17% of square video views last three seconds and 3% reach the end, so most people never see the punchline. A still image shows the whole joke at once.

**The test.** Three images (8 percent, CRO reply, Theranope) and a carousel of all three run next to the square videos, with the same audience. Every ad has its own link. Replies are open on the images. Vertical videos are paused. Measured on the price of a click and on games started, because cheap clicks can be accidents. First look at about 50 clicks a side.

| Decision by the owner | Outcome |
| --- | --- |
| Publish the images and pause vertical videos, 24 December 2026 | Live since 18:08 UTC. All four accepted |

### 8. Wrong visitors or wrong first page? 24 December 2026

| Seen | People | Conclusion |
| --- | --- | --- |
| Ad visits: 82 had the page on screen, 48 stayed 3 seconds, 17 stayed 10, 5 pressed Start, 3 founded a company | 161 | Most people are lost before they read the page |
| 3 of all 5 players finished stage 1 | 5 | Those who start seem to like it. Very few people |
| Poland brought the most clicks, the United States almost none. More than half of the clicks are from people aged 18 to 24 | 220 clicks | The ads buy the cheapest clicks, not the biotech community. The keyword "bio" and automatic audience widening probably add to it |
| Start pages: 2 starts on the pages that ask, 0 on those that tell | 131 | Too early |

**Suggested.** One ad group for the United States and the United Kingdom, for people like the followers of biotech news accounts, without "bio" and without automatic widening. Judged on starts, not on the price of a click. Optimizing the ads for starts comes later: there are too few of them, and it needs X's tracking on the site and a change of the privacy policy.

| Decision by the owner | Outcome |
| --- | --- |
| Test the biotech audience, 24 December 2026 | Live since 19:01 UTC with the 8 percent, Theranope and CRO reply videos. Budget moved from the other square videos, same total. Links end in `-biotech`. X estimates 80,000 to 90,000 people |

### 9. New main measure, 24 December 2026

| Decision by the owner | What it changes |
| --- | --- |
| Judge ads by the cost per company founded, not by the cost per click, 24 December 2026 | Ads, audiences and formats are compared on companies founded for the money spent. With few companies, presses on Start are the early sign. A group is called better or worse only after about 10 companies on each side, or when one has spent three times the average cost of a company without a single one |
| Count every company as coming from the ads unless it is clearly a test, 24 December 2026 | Some people open the X profile first and use the link there, so they arrive without a label. They count in the total cost per company. Only labeled ones can be used to compare ads |

**Correction.** One of the 5 players counted so far was a test by the owner. There were 4 real players, and 3 of them finished stage 1.

### 10. One page, one button, 24 December 2026

**What was wrong.** Two of the four start pages asked a question first. That put a step between the visitor and the company. The owner ended them. The pages were a mistake of design, not a finding of the test: a test may compare words, pictures and looks, never add a step. This is now [rule 31](DESIGN-RULES.md).

**Where the old test stood**, 21:09 UTC. Too few people to call any difference.

| Page | Visitors | Started | Companies |
| --- | --- | --- | --- |
| Asked a question first, both looks | 115 | 5 | 3 |
| Told the joke, both looks | 90 | 1 | 1 |
| Look of the game, both kinds | 102 | 5 | 3 |
| Old lab computer, both kinds | 103 | 2 | 1 |

**The new test.** Every page has the same button, “Start your biotech”, and nothing in front of it. The message and the look are each given by chance, so every visitor counts for both.

| Message | Words | True because |
| --- | --- | --- |
| `joke` | The joke of the ad the visitor tapped. It covers the CRO and the drug that failed | About 8% of drugs that enter trials are approved: [BIO, 2011 to 2020](https://www.bio.org/clinical-development-success-rates-and-contributing-factors-2011-2020) |
| `garage` | You have $300K, a garage and a drug that might work | |
| `viagra` | Viagra was meant to be a heart drug. It disappointed. Then volunteers reported a side effect | Studied for angina, looked less promising by 1993, volunteers reported erections: [Nature Reviews Drug Discovery](https://www.nature.com/articles/nrd2030) |
| `startup` | A startup bought a drug for $5M and grew to $2.6B. Then the trial failed | $5 million up front, a company worth more than $2.6 billion, a failed phase 3 trial in 2017: [STAT](https://www.statnews.com/2017/09/26/axovant-intepirdine-trial/) |

| Look | |
| --- | --- |
| `game` | Today’s pixel art |
| `lab` | The same art on a dark, glowing screen |

**Decided before the start.** Main measure: companies founded per visitor. A side is called better after about 10 companies on each side. A message with no company while the others together have 10 is dropped. Visitors who came before this test see the joke and are not counted.

### 11. Which ads bring companies, 24 December 2026

| Ads | Clicks | Companies | Conclusion |
| --- | --- | --- | --- |
| Images, live for three hours | 84 | 3, two of them from the carousel | Ahead for the money spent. Too few companies to call |
| Square videos | 209 | 2 | |
| Vertical videos, paused | 30 | 1 | |
| Biotech audience, live for two hours | 13 | 0 | Too early |

One more company came without a label. That makes 7 in all.

**Suggested.** Change nothing yet. If images still lead clearly at the next review, move money from the square videos to them, with the same total.

### 12. The player chooses the look, 24 December 2026

| Decision by the owner | What it changes |
| --- | --- |
| The look is the player’s choice, from a gear on every screen, and a link can set it for an ad | The start page test no longer gives a dark page by chance. It compares the four messages only, under the names `joke`, `garage`, `viagra` and `startup`. Results are counted from this change on, because the menu that shows itself once could change how many people start |

Each visit records its look. Looks are compared by the companies their ads bring. What players switch to shows taste only, because only curious people switch.

### 13. Two 3D styles, 24 December 2026

- **What changed.** The player can now pick “Your eyes” (first person) or “From above” (isometric), each light or dark, next to Pixel. Only the start page, the founders and headquarters are 3D. Rules, texts and records are the same.
- **Why.** The owner wants to know from data whether another look brings more companies and longer play. A link per style lets an ad in 3D open the game in 3D.
- **Metric.** Per `look`: visitors who start a company, and players who finish stage 1. Also how many players switch (`style_changed`) and to what.
- **Goal.** A verdict at about 10 companies per look. Until an ad sends people to a 3D link, almost everyone starts in Pixel, so the first numbers will mostly show who switches by hand.

### 14. A five second tour of the tabs, 24 December 2026

- **What changed.** Right after the first card, the four tabs show themselves once, 1.3 seconds each, with one line. Any tap ends it. Unopened tabs keep a dot.
- **Why.** New players did not find the roadmap, the team and the actions. Sources: Apple, “Onboarding for Games” (teach in short pieces, let players skip), and Chameleon’s product tour benchmarks (three and four step tours are finished by about three in four people, seven steps by one in six).
- **Metric.** Share of new companies that finish stage 1, before and after. Also `tour` ended `done` against `skipped`, and how many players open each tab in the first session.
- **Goal.** No drop in stage 1 completion, and more first sessions that open Roadmap and Resources. Remove the tour if stage 1 completion falls.

### 15. What the first day of ads taught us, 25 December 2026

9 real companies, about 500 ad clicks. Every group is far below the 10 companies we need for a verdict, so these are leads to test, not results.

**Format**

| Ads | Share of spend | Clicks | Companies | Learning |
| --- | --- | --- | --- | --- |
| Carousel of three images | 17% | 191 | 4 | Best so far. All four finished stage 1 and two finished stage 2 |
| Single images | 6% | 18 | 1 | Hardly shown, because X gave the carousel almost all views in the same ad group. Not a fair test |
| Square videos | 32% | 232 | 2 | Clicks are cheap, companies are not |
| Vertical videos | 17% | 30 | 1 | Few clicks |
| Square videos, biotech audience | 28% | 35 | 0 | Did not work yet. Tried with videos only, so the audience is not ruled out |

One more company came without a label.

**Message**, single ads in all formats, without the biotech audience

| Message | Share of spend | Clicks | Companies | Learning |
| --- | --- | --- | --- | --- |
| Theranope: “This shortcut saves you $75,000. Nobody is checking. Take it?” | 10% | 42 | 3 | Most companies for the spend. But two of the three stopped in the first minutes |
| 8 percent: “About 8% of drugs that enter trials get approved. Think yours would?” | 18% | 111 | 1 | Most clicks, few companies |
| CRO reply | 12% | 70 | 0 | Gets clicks, no company |
| Lab life | 8% | 36 | 0 | |
| P-value | 8% | 21 | 0 | Few clicks |

The carousel shows 8 percent, CRO reply and Theranope, in that order, under “Drug development, in three pictures.” We cannot tell which picture brought its four companies.

**Conclusions**

- Clicks do not predict companies. 8 percent wins on clicks, Theranope on companies.
- A decision the reader has to make may beat a fact or an inside joke. This is a guess from three companies.
- Two ads in one ad group are not a fair comparison, because X picks a favorite early. Each side of a test gets its own ad group and the same budget.

**The game and the start page**

| Seen | Conclusion |
| --- | --- |
| 7 of 9 companies finished stage 1, 3 finished stage 2. Median about 20 minutes | Those who start seem to like it |
| Of visitors with the page on screen, 20 of 116 stayed 10 seconds before the start page changed on 24 December at 21:10 UTC, and 4 of 86 after | The new page may hold fewer people. Late evening and another mix of ads may explain part of it. Look again in the daytime |
| 7 saw the offer to sign in after stage 1, none signed in there | The offer gives no reason to say yes. An email when a job is done could be one |
| 4 players came back after an hour or more, 1 played on | Nothing calls players back |

**Suggested for the next campaign.** Square images only. The same carousel twice, each in its own ad group with the same budget: once in Pixel, opening the game in Pixel, and once in a 3D style, opening the game in that style. Same words, same audience, so only the style differs. After that, test the carousel with Theranope first against 8 percent first.

| Decision by the owner | Outcome |
| --- | --- |
| Pause all ads until all styles are ready, 25 December 2026 | Paused since 00:00 UTC |

### 16. Four looks, first reading, 25 December 2026

The same six pictures run in four ad groups with the same budget and audience since 13:18 UTC. Each ad opens the game in its own look. Main measure: cost per company.

| Look | Companies after two and a half hours |
| --- | --- |
| Pixel, dark | 3 |
| Pixel, light | 2 |
| 3D, light | 0 |
| 3D, dark | 0 |

62 visits, 5 companies. The start favors Pixel, but five companies are far too few to name a winner. Verdict at about 10 companies a side.

| Decision by the owner | Outcome |
| --- | --- |
| Publish the four looks, 25 December 2026 | Live, all four get views and open in the right look |
| Stop both 3D ads and give their budget to Pixel, 25 December 2026 | Done at 16:55 UTC |

### 17. Pixel light against Pixel dark, 25 December 2026

Five hours after the start, 18:22 UTC. Measure: cost per company.

| Look of the ad | Visitors | Tapped Start | Companies |
| --- | --- | --- | --- |
| Pixel, dark | 72 | 13 | 10 |
| Pixel, light | 142 | 11 | 9 |
| 3D, light (stopped) | 20 | 1 | 0 |
| 3D, dark (stopped) | 15 | 0 | 0 |

- **A tie between light and dark.** Both cost about the same per company. Light brings twice the visitors, dark visitors found a company about twice as often. That second difference is a hint, not proof.
- **3D as an ad does not bring companies.** 35 visitors, one start. This says nothing about 3D for people who already play.
- 9 of the 19 have finished stage 1 and 2 have finished stage 2. Several are still playing.
- One of these visitors changed the look.
- X counted 14 of the 19 companies. Our own database stays the truth.

**Suggested.** Replace the light ad by a copy of the dark one that X aims at founding a company instead of link clicks, same budget.

| Decision by the owner | Outcome |
| --- | --- |
| Not now: the current result is good enough, 25 December 2026 | Both Pixel ads stay as they are. Suggest it again only if the cost per company clearly rises |

### 19. Eight hours of the four looks, 25 December 2026

21:22 UTC. Measure: cost per company.

| Look of the ad | Visitors | Companies |
| --- | --- | --- |
| Pixel, dark | 181 | 17 |
| Pixel, light | 334 | 13 |

- **Dark visitors found a company more than twice as often**, 9% against 4%. That is unlikely to be chance. Light visitors cost less each, so the cost per company is still close: dark is ahead, but not by enough to decide.
- **New players leave much sooner.** The 12 who founded after 18:22 UTC played 2.5 minutes in the middle, the 19 before them 14 minutes. 9 of the 12 stopped before 5 minutes, at different places and without an error in the records.
- **Two things changed at once**, so the cause is open: visitors became cheaper and founded less often from about 18:00 UTC, and the game went through five versions.
- 13 of the 31 finished stage 1 and 2 finished stage 2.
- 12 of all 41 founders have opened the packs, 2 tapped one, nobody tapped Pay.
- 3 of the visitors since 18:22 UTC changed the theme, all of them to dark.

**Suggested.** When the changes that are being built now are live, keep the game as it is for about 30 new companies. Without that no version gets enough players to be judged.

### 20. Companies get rarer, 26 December 2026

00:22 UTC. Measure: cost per company, both Pixel ads on the same budget.

| Ad | Visitors | Companies |
| --- | --- | --- |
| Pixel, dark | 281 | 22 |
| Pixel, light | 474 | 15 |

- **The cost per company has clearly risen** since the first five hours. 8 more people founded a company since 21:22 UTC: 5 from the dark ad, 2 from the light one, 1 from Google.
- **Dark visitors still found more than twice as often**, 8% against 3%.
- **Playing time looks better again:** 6 minutes in the middle for the last 8, after 2.5 for the 12 before. 8 people are too few to call it a recovery.
- 16 of the 39 finished stage 1 and 4 finished stage 2.
- The packs: 12 of 49 founders opened them, 2 tapped one, nobody tapped Pay. One more visitor changed the theme, to dark.

**Suggested.** Stop the light ad and give its budget to a copy of the dark one that X aims at founding a company. This was put aside as long as the cost was low.

| Decision by the owner | Outcome |
| --- | --- |
| Leave the ads as they are, 26 December 2026 | Unchanged |

**Messages on the start page**, visitors from the two Pixel ads, one of four at random:

| Message | Visitors | Companies | Finished stage 1 |
| --- | --- | --- | --- |
| viagra | 179 | 12 | 6 |
| joke | 191 | 10 | 4 |
| startup | 189 | 8 | 1 |
| garage | 199 | 7 | 4 |

The order may still be chance. People over 45 click two to three times as often as people under 35, but X does not say who founds a company by age or country.

### 21. Which countries found companies? 26 December 2026

**Why.** The ads ran in ten countries and most views went where they are cheapest. Nobody could say where the founders come from.

| Group | Countries |
| --- | --- |
| US | United States, half of the budget |
| UK and others | United Kingdom, Ireland, Switzerland |
| Central and North Europe | Germany, Netherlands, Belgium, Denmark, Sweden, Norway |

**The same in every group:** people over 18, English, interest in biotech, the light and the dark ad together. Poland and the keyword "bio" are out. Each group has its own link, so companies are counted per group. Since the same night the game also keeps the country of each visit ([how](ANALYTICS.md)).

**Metric and goal.** Cost per company in each group, compared at about 10 companies a group, or earlier when a group spends three times the average without one. Also watched: stages finished, and whether X still shows the dark ad enough.

| Decision by the owner | Outcome |
| --- | --- |
| Compare three groups of countries, 26 December 2026 | Starts at 08:00 UTC |
| Pause the earlier ads right away, 26 December 2026 | Paused at 00:45 UTC |
| Let the earlier ads finish their day, 26 December 2026 | On again at 01:14 UTC, paused at 07:00 UTC by the owner |
| Start the comparison after 14:00 in Warsaw, 26 December 2026 | Starts at 13:00 UTC instead. No ads run from 07:00 to 13:00 UTC |
| Pause until the release is complete, 26 December 2026 | All ads paused at 12:51 UTC, before the comparison started. It starts after the release |
| Start after the five fixes, 26 December 2026 | On at 16:31 UTC with full-v30, more of the budget for the United States |

### 22. Why so few visitors found a company, 26 December 2026

The two Pixel ads, 25 December 13:18 UTC to 26 December 01:00 UTC.

| Step | People |
| --- | --- |
| Clicked the ad (counted by X) | 1,045 |
| Page loaded | 729 |
| Page on screen | 583 |
| Stayed 1 second | 416 |
| Stayed 10 seconds | 122 |
| Pressed Start | 48 |
| Founded a company | 38 |

- **Most people are lost before they read the page.** Of those who press Start, 8 in 10 found a company.
- **48 more visits were machines** and are left out: device `computer`, a 400 × 400 screen, gone after 4 seconds.
- The page showed only the name until the whole game had loaded, typically 1.6 seconds. Then the light and dark menu opened by itself over the picture. 4 people ever changed the look.

| Decision by the owner | Outcome |
| --- | --- |
| Repair both, 26 December 2026 | With full-v19. The menu no longer opens by itself on the start page, only once on the first founding screen. The picture, the words and the button stand before the game has loaded, and an early tap is kept. No step was added |

**Metric.** Companies per page load (`landing_opened`), before and after full-v19, within the same ads. New: `page_shown` also counts those who leave while the game loads.

### 23. First game review: the first minute loses the most players, 26 December 2026

03:22 UTC, 54 players. Measure: players who finish two stages. Goal: 25%, to be judged at 100 players.

| Reached | Players of 54 |
| --- | --- |
| Finished the first small game | 43 |
| Made the first decision | 38 |
| Finished stage 1 | 25 |
| Finished stage 2 | 7 |
| Finished stage 4 | 2 |

- **Finishing two stages is at 13%.** 11.2 hours played in total, 7.7 minutes by the player in the middle.
- **16 of the 29 who did not finish stage 1 were gone before their first decision.** 11 of them had not finished the first small game, and 7 of those 11 had not opened one. Before any play a new player gets a card and the tour of the four tabs.
- **Stage 1 completion fell after the tour.** Entry 14 set the rule: remove the tour if completion falls. Before it 7 of 9 finished stage 1 and none left before the first small game. Since then 18 of 45 finished and 11 left before it. This is a warning, not proof: 9 players are few, and the ads and the game changed too.
- Packs: 12 opened them, 2 tapped one, nobody tapped Pay. Theme: 2 of the 54 changed it.
- Start page since the repair of entry 22: 4 companies from 56 page loads, against 37 of 705 before. Too few to judge.
- Countries are known for the newest visits only: one founder each from Poland, Norway, Switzerland, the Netherlands and the United Kingdom.

**Suggested.** Take the tour out of the first minute: after the first card the player goes straight to the first job, and each tab explains itself in one line when it is first opened. Measure: players who finish the first small game, 34 of 45 since the tour. Goal: 90%, judged after 40 new companies. Waiting for the owner.

### 24. The look of the ad makes no difference, 26 December 2026

09:22 UTC, 60 players. This is the final reading of the light and dark ads, which ended at 07:00 UTC. Measure: cost per company.

| Look of the ad | Page loads | Companies |
| --- | --- | --- |
| Pixel, dark | 339 | 23 |
| Pixel, light | 604 | 25 |

- **A tie.** Both looks had almost the same budget and brought almost the same number of companies. Dark visitors found a company more often, light visitors cost less, and the two cancel out. The early lead of dark in entries 19 and 20 did not hold.
- **The four messages are close too:** Viagra 15 companies of 230 loads, garage 12 of 248, startup 11 of 236, joke 10 of 229. That can be chance.
- **The start page repair of entry 22 shows no gain so far.** Before it 38 of 732 loads founded a company, since then 10 of 211. About 430 loads are needed to judge.
- 28 of the 60 finished stage 1 and 8 finished stage 2. 12.4 hours played. Packs: 12 opened them, 2 tapped one, nobody tapped Pay. Theme: 2 changed it.

**Suggested.** Change nothing in the ads. The country comparison starts at 13:00 UTC with both looks in every group, and is judged at about 10 companies a group.

### 25. Trial of the small games, 26 December 2026

**Known.** Players rarely quit inside a small game: per minute they leave for good about ten times less often than elsewhere. Of 42 games 16 had never been played by a real player.

**Changed.** With full-v21 two or three games share each step from 1.3 to 3.3, by chance per company. Nine faults are repaired, and time won in a game always counts.

**Metric.** Drop rate per game against the other games of the same step, from 30 times shown. Rules: [ANALYTICS](ANALYTICS.md#the-game-trial).

### 26. Four start pages at the same time, 26 December 2026

**Known.** Of 1,041 visits from ads since 25 December, 437 were never on the screen for a second, 340 left within five seconds, 200 stayed longer without starting and 64 tapped Start. Only 16 left on the founding screens. The start page loses the visitors, not the choices after it. It shows one of four messages that have nothing to do with the picture in the ad, and none says that this is a game.

**Changed.** The four messages of entry 10 end. A visitor from an ad gets one of four pages by chance, a quarter each, and keeps it. Everything after the button is the same: every founding screen stays.

| Page | Picture | Words |
| --- | --- | --- |
| `today` | The heart drug in its crate, as before | Viagra was meant to be a heart drug |
| `ad` | The first picture of the ads: 8% of drugs that enter trials get approved ([BIO, 2011 to 2020](https://www.bio.org/clinical-development-success-rates-and-contributing-factors-2011-2020)) | Would yours make it? |
| `play` | Three short clips of real play: hiring, a decision, a setback | Hire. Decide. Regret it. |
| `board` | Companies started, furthest stage, drugs approved: the live numbers of all players | Nobody has got a drug approved yet |

**Why these.** `ad` keeps the promise of the ad: one company matched the headline to the ad and forms filled in rose from 12.2% to 17.0% ([Optimizely](https://support.optimizely.com/hc/en-us/articles/27733955310733-Inspiration-for-Personalization)). `play` shows what a visitor gets. `board` makes the difficulty the reason to try. Their words change with the numbers: once a drug is approved, the page says so.

**Decided before the start.**

- Main number: companies founded per visit, machines left out. Visits that never reached the screen stay in: they fall on all four pages alike. Check number: companies that start their first job, so that a page does not win with people who leave right after founding.
- About 650 visits per page. That is enough to see a doubling, from about 4.4% to 8.8%, in four out of five cases, with three comparisons against `today` (5% in total). Smaller differences stay unproven, and we say so.
- No winner before that. A page stops early only if it is broken.
- Ads, pictures and budgets stay as they are during the test. Every page runs in every country at the same time, so a change outside hits all four alike.
- If the main number is a tie, `today` stays.

### 27. American visitors found companies most often, 26 December 2026

21:22 UTC, almost five hours into the country test. Measure: cost per company, judged at about 10 companies a group.

| Group | Ad clicks | Companies | Companies per 100 clicks |
| --- | --- | --- | --- |
| United States | 62 | 7 | 11 |
| United Kingdom, Ireland, Switzerland | 113 | 2 | 2 |
| Germany, Netherlands, Belgium, Denmark, Sweden, Norway | 141 | 3 | 2 |

- **An American visitor founds a company about five times as often** as the others together: 7 of 62 clicks against 5 of 254. That is unlikely to be chance. American clicks also cost much more, so the cost per company is close in all three groups and no group has won yet.
- **X shows the light ad far more than the dark one.** 277 of the 316 clicks and all 12 companies came from light. Dark had only 39 clicks, too few to judge.
- 75 players in total, 33 finished stage 1 and 9 finished stage 2. 16.5 hours played.
- Since the grant for every sign-up (18:07 UTC) 2 players signed up, and both took the grant. Packs: nobody tapped one in this test. Theme: one visitor changed it, to dark.
- Two of 339 page loads since 08:22 UTC broke before the game was up. The first had files of two versions and loaded again by itself. The cause of the second is unknown.

**Suggested.** Change nothing. The groups run on to about 10 companies each, and the start page test of entry 26 needs unchanged ads.

## Ideas for later

| Idea | Why | When to try it |
| --- | --- | --- |
| A free grant for players who run out of money: wait 15 minutes to 3 hours, at most twice per company | Gives patient players a way out and a reason to come back. It could also replace some early purchases | When enough players run out of money to compare returning and buying with and without it. It is built and tested. `grant.maxPerCompany` in `balance.json` switches it on |

### 18. 3D is retired, 25 December 2026

Everything recorded since the ads restarted, read at 18:21 UTC, just before the decision.

| | Pixel | 3D |
| --- | --- | --- |
| Visits | 225 | 35 |
| Saw the start page | 173 | 22 |
| Stayed 10 seconds | 46 | 1 |
| Companies | 19 | 0 |

- **Players did not want it either.** Only two players with a company switched to 3D. One went back to Pixel or left within seconds, after 17 minutes in Pixel.
- **The owner’s decision.** Retire 3D and work on Pixel only, in light and dark. Every new picture, character and room needed a 3D version, and full tests covered six looks instead of two.
- **What we do not know.** 35 visits are few, and all came from ads. The result says that 3D did not help here, not that no 3D game would.
- **For later ads.** Only Pixel pictures, and links with `theme=light` or `theme=dark`. The 3D ad pictures are not used.
