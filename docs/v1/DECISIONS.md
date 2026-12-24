# Decisions and remaining actions

The record of what the owner decided, and what is left to do. Newest decisions win. Update this page with every new decision.

## Decided on 23 December 2026

| Topic | Decision |
| --- | --- |
| Scope | Revision 2 is approved. Stage 1 is built first. |
| Difficulty | An average free player reaches approval about 35% of the time. Keep this for the first test and tune with real data. |
| Tracking | Everything is recorded for every player in every country, from the first screen. It is part of the terms and conditions. There is no separate question for EU and UK players for now. |
| Name | BioVibe. Go ahead without waiting for the trademark check. |

## Decided earlier

| Topic | Decision |
| --- | --- |
| Length | Fast first five minutes, about 40 hours of waiting in total. Never instant, always possible to speed up with game cash. |
| Failure | As many true ways to fail as possible, mostly setbacks. Some are nobody's fault. A dead drug does not close the company. |
| Odds | Kinder than real life, where about 8% get from Phase I to approval. |
| Setbacks | Two effects only: less hype and repeated work. |
| Shortcuts | They pay now and may come back. Three that surface end the company as Theranope. |
| Money | Very scarce. One bad event may be survivable, two usually are not. |
| Fundraising | One round per milestone, then it closes. The milestone sets the minimum, hype adds investors. |
| Packs | US$4.99 to 49.99. The $9.99 pack equals one medium round. |
| Team | AI agents all cost the same and each helps less. Expert with agents is the best normal team. AGI is better, very expensive and needs hype. |
| Questions | No silly wrong answers. |
| Sharing | Every card is its own funny picture. The link always opens the game. |
| Start | Guest first, sign-up required later. |
| Rankings | Elapsed time, including nights. Rewarding activity is fine. |
| Daily challenge | Not in v1. |
| Backend | Full data collection and full control without code releases. The server recalculates every result. |
| Loading | Load ahead so players never wait for the network. |
| Real names | Universities and public bodies may be named. Private companies get invented names. |
| Sales region | No sales in the EU. |

## Decided after the first playtest, 23 December 2026

| Topic | Decision |
| --- | --- |
| First page | Two buttons: sign up, or start as a guest. |
| Founders | Six faces, never used for anyone else in the game. |
| Cities | Warsaw replaces Kraków. |
| Science | The player starts with a technology, learns what it can do, then chooses a real disease that fits. This replaces the invented Lumen syndrome. |
| People | Everyone who works for the company is a resource in one list: freelancers, experts, partners, CROs, employees and AI agents. Each shows its task, time and cost. |
| AI agents | Chosen like anyone else, not with plus and minus. |
| Actions | Five: research, fundraising, networking, hiring, marketing. Plus wildcards. |
| Playing | Every activity is a game that fits the current step. Skill saves time or wins wildcards. It never changes the science. |
| Cards | Events and achievements fill the screen and move. Jokes appear there, not on the map. |
| Money | Green for money coming in, black for costs. |
| Roadmap | A map with numbered stages. Tap one to see its steps. |

## Decided after the second playtest, 23 December 2026

The general rules that follow from these are in [DESIGN-RULES.md](DESIGN-RULES.md).

| Topic | Decision |
| --- | --- |
| Start | The technology is chosen at the start. The target and the disease are tested and chosen in the game, in 1.1 and 1.2. |
| Names | More than 100 funny company names. |
| Choices | Every choice with a picture animates when pointed at and when selected. |
| Hype and risk | Every choice changes both. Hidden before the choice, shown right after. Hype counts at once, risk leads to failure events later. |
| Risk on screen | A third meter next to cash and hype. It lists every cause. |
| Marketing | Bold claims give more hype and more risk. |
| People | Everyone is recruited before they appear, AI included. |
| Screens | Full screens for everything. Pop-ups only for events, achievements and updates, covering most of the screen. |
| Running tasks | Full screen. Resources can be added while the work runs. |
| After a decision | The task or its game starts by itself. |
| Games | Short instruction, time limit and countdown over the playing field. No start page. |
| Cards | A written, funny animation for each. Text in the bottom 30 to 40%. |
| Hiring | Portraits in the founders' quality. Kept people celebrate, rejected CVs are shredded. |
| Investors | A list of all investors by stage and hype. Early hype can reach later investors. |
| Roadmap | Abstract. No scenery. |
| Header and tabs | Bell next to hype. Tabs static, in one color. |
| In real life | On every decision and card. |

## Decided after the third playtest, 23 December 2026

| Topic | Decision |
| --- | --- |
| Colors | Hype is always orange like fire. Risk is always red. Plus and minus only show the direction. |
| Roadmap | Follows the owner's Garage prototype: green board, dashed route, numbered tiles, stages 4 and 5 side by side. Replaces the plain line. |
| Roadmap times | How long a stage takes real companies. Never the waiting time in the game. |
| Roadmap tab | A folded map as the icon. |
| Hype and hiring | Hype makes new people cheaper: 5% from 25 hype, 10% from 50, 15% from 75. The discount is set on the day they join and stays. AI agents always cost the same. |

## Full build, 23 December 2026

| Topic | Decision |
| --- | --- |
| Stage plan | [STAGES.md](STAGES.md) is approved. |
| Scope | Full game, all ten stages, full content and logic, with a server, saved games and share links. |
| Later | X, Google and email sign-in, and Stripe. Build so they can be added without changing saves. |
| Deployment | Push to `main`. Render deploys automatically and replaces the earlier app. |

## Asked by the owner, 24 December 2026

| Topic | Decision |
| --- | --- |
| Drug names | Every drug gets a code made from the company name, without a question in the onboarding. Placebo & Sons starts with PLS-101. The backup of the same idea is PLS-102, a new idea PLS-201. The code shows on the roadmap, the garage sign, cards, gravestones, the list of drugs and the end. |
| Several drugs and diseases | The database holds any number of drugs per company (`asset`) and of diseases per drug (`program`) at the same time, each with its own stage, status and results. The rules still let the player develop one drug for one disease at a time. Playing several at once is a later decision about the game. |

## Made while building the full game, 23 and 24 December 2026

Nobody was asked about these. Change any of them.

| Topic | Choice |
| --- | --- |
| Step cards | Show the task ("Search for a drug"), not the joke title, because the joke gave the answer away. |
| Options | Shown in a different order for each company. |
| Next drug | Always three different ideas, and at least one the evidence supports. If no idea without a weakness is left, the best one on a target the technology can reach counts as supported. |
| Hype and rounds | Closing a round costs 9 hype per extra investor from stage 2 on, 5 in stage 1 (`seatCost`, `laterSeatCost`). |
| Balance check | Whole games in `app/check.js`: a careful player should be approved in 42 to 64% of companies, an average one in 25 to 46%. Today it is 57% and 40%. |
| Investors | Every round has its own invented investors. Stages 4 and 5 share one round, as in [ECONOMY.md](ECONOMY.md). |
| People | More recruits with their own faces and robots for the AI agents. |
| Games | Every step has its own game. Reports and activities have theirs too. |
| Fonts | Served by us, not by an outside service. |
| Sign-up before stage 3 | Not enforced, because sign-in comes later. Guests can play to the end. A code moves a company to another device. |
| Rankings | One board, because nothing can be bought yet. The second board starts together with the store. Companies that used playtest tools are left out. |
| Database | Own schema `biovibe`, so older tables stay untouched. |
| Server | One plain Node process instead of the larger stack in [BACKEND.md](BACKEND.md). It holds the same rules. |

## Accepted risks

- **Tracking in the EU and UK.** Accepting the terms does not count as consent for optional tracking there, whether or not anything is sold. The exposure starts when people in those countries play. Revisit before public launch. A consent question or a country block can be switched on with the `extra_analytics` setting.
- **Name.** There is a live US filing for BIOVIBE in cosmetics and a biotech company called Vibe Bio. Revisit before spending on the brand.

## Remaining actions

### Only the owner can do these

| Action | Needed for |
| --- | --- |
| Connect Render to Claude. The live site is a static page today, and the game needs a web service with a database ([settings](../../render.yaml)) | Going live |
| Decide on a paid web service and database, or accept that the free ones sleep and that the free database is deleted after a while | Real players |
| Open X and Google developer accounts | 1A sign-in |
| Apply to Stripe for selling game cash | 4B |
| Lawyer: terms, privacy, age rules, name | Public launch |
| Name the countries for the store | 4B |
| Find a drug development expert for the fact check | 3C |
| Find 10 to 20 first players | After 1B |

### Build work, in order

1. **Go live** on biovibe.fun, then play it there and test a share link on X, on iPhone and Android.
2. **Expert check** of the science ([checklist](REFERENCES.md#what-a-drug-development-expert-still-has-to-check)).
3. **Watch real players** with the reports in the database, then adjust.
4. **Sign-in** with X, Google and email in `server/auth.js`.
5. **Store** with Stripe in `server/store.js`, and the second board.
6. **Tools to change texts and numbers without a release**, experiments and alerts.
