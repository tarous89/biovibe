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

## Accepted risks

- **Tracking in the EU and UK.** Accepting the terms does not count as consent for optional tracking there, whether or not anything is sold. The exposure starts when people in those countries play. Revisit before public launch. A consent question or a country block can be switched on with the `extra_analytics` setting.
- **Name.** There is a live US filing for BIOVIBE in cosmetics and a biotech company called Vibe Bio. Revisit before spending on the brand.

## Remaining actions

### Only the owner can do these

| Action | Needed for |
| --- | --- |
| Connect Render to Claude, or share the service's build, start and database settings | Full build |
| Buy the domain | 1A, links on X |
| Open X and Google developer accounts | 1A sign-in |
| Choose hosting and open a Supabase project | 1A, real server |
| Apply to Stripe for selling game cash | 4B |
| Lawyer: terms, privacy, age rules, name | Public launch |
| Name the countries for the store | 4B |
| Find a drug development expert for the fact check | 3C |
| Find 10 to 20 first players | After 1B |

### Build work, in order

1. **Server for stage 1.** Guest accounts, saves, commands and results calculated on the server. The [first version](../../app/README.md) calculates them in the browser.
2. **X test (1A).** Real card links with their own picture. Test opening, saving, sign-in and sharing inside X on iPhone and Android.
3. **Reporting.** Move playtest data into the database and build the first dashboard.
4. **Stages 2 and 3 (1C).** Setbacks, shortcuts, sign-up, running out of money.
5. **Look and feel, whole game, launch.** As listed in [REVIEW.md](REVIEW.md).

### Content still to write

The decisions of stages 2 to 10 were written for one invented disease. They must be rewritten as proposed in [STAGES.md](STAGES.md) to follow the technology, target and disease the player chose, and every option needs one of the four [styles](SETBACKS.md#decisions). This comes before building stage 2.

Also: 58 decisions for the second and third drug, 104 event cards, new three-answer versions of the remaining reports and questions, and six share layouts, of which three exist.
