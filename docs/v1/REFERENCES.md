# Design evidence and limits

Reviewed 23 December 2026. These precedents support specific mechanics. They do not predict this game's conversion rates, optimal prices or retention.

| Reference | Observed pattern | Use in BioVibe |
| --- | --- | --- |
| [Game Dev Tycoon](https://store.steampowered.com/app/239820/Game_Dev_Tycoon/) | A garage business grows into an office with staff and research. | Make the team and premises reflect the last earned achievement. Keep the garage sparse until someone is hired. |
| [Two Point Hospital](https://store.steampowered.com/app/535930/Two_Point_Hospital/) | Individual personalities and skills affect operations. | Give each hire a concrete trade-off and a visible intervention. Use satire in the event and plain language for the fix. |
| [Clash of Clans builders](https://support.supercell.com/clash-of-clans/en/articles/builders-4.html) | One starting builder and additional capacity as play advances. | Unlock agents and hires over time. Show the next use before asking players to pay. |
| [AdVenture Capitalist](https://store.steampowered.com/app/346900/AdVenture_Capitalist/) | Managers automate progress and progress continues offline. | Delegation frees attention. Summarize completed work at return. Never automate a scientific choice or silently consume cash overnight. |
| [Reigns](https://store.steampowered.com/app/474750/Reigns/) | Short decisions can have later consequences. | Make the backup decision affect a later option. At the consequence, link back to the choice. Add replay through branching and optional constraints. |
| [Big Pharma](https://store.steampowered.com/app/344850/Big_Pharma/) | A pharmaceutical business can carry a management game. | Make the business problem playable while scientific conclusions stay grounded in the fictional evidence. |
| [SimCity BuildIt](https://help.ea.com/en/articles/simcity/simcity-buildit/beginner-guide/) | Achievements and play provide in-game currency alongside store purchases. | Keep an earned route visible wherever an optional real-money purchase is offered. Price experiments belong in the economy model. |
| [Hay Day account saving](https://support.supercell.com/hay-day/en/articles/saving-your-account-to-supercell-id.html) and [Supercell play without ID](https://support.supercell.com/supercell-id/en/articles/how-to-start-a-new-game.html) | Email codes and accounts for progress protection coexist with play without an ID. | Let people play as guests first. Frame sign-up as saving the company. |

## Pacing

Read on 24 December 2026 before changing difficulty and money.

| Source | What it says | Use in BioVibe |
| --- | --- | --- |
| [Unity's guide to game economies](https://unity.com/en/resources/game-economy-design-guide) | Give early rewards fast, then slow down. Keep power earnable by playing. A tight economy is easier to loosen than a loose one is to tighten | Minutes in stages 1 and 2, pressure from stage 3. Money is tight on purpose |
| [The fundamentals of game economy design](https://www.gamedeveloper.com/business/the-fundamentals-of-game-economy-design) | Income and spending should nearly cancel out in each part of the game | Each round covers its stage and a few mistakes, never a fortune |
| [Clash of Clans, what skipping time costs](https://gamedeveloper.com/business/clash-of-clans-time-monetization-formulas-demistifyed) | Waits grow from seconds to days, and a second costs less to skip the longer the wait | Waits grow at every stage. People cost a share of the stage, not of the hour |


- [Poki web onboarding](https://developers.poki.com/guide/easy-access) and [Android onboarding guidance](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding) inform first-load and sample design. These are design references, not requirements for this standalone website.
- [Google sign-in guidance](https://developers.google.com/identity/siwg/best-practices) covers embedded webview limitations. [Email codes](https://supabase.com/docs/guides/auth/auth-email-passwordless), [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking) and [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) inform the suggested identity provider design.
- Review [Stripe business restrictions](https://stripe.com/legal/restricted-businesses) for the merchant's jurisdiction. The operator exception for selling its own game items does not by itself establish approval. Keep the product limited to the operator’s game.
- [Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment), [webhooks](https://docs.stripe.com/webhooks), [refunds](https://docs.stripe.com/refunds) and [disputes](https://docs.stripe.com/disputes/how-disputes-work) inform the commerce flow. Recheck provider behavior against the pinned API version before launch.


## X sign-in

[Supabase's X integration guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-twitter) covers the OAuth 2.0 provider, callback and email setting. [X's authenticated user endpoint](https://docs.x.com/x-api/users/get-my-user) documents the provider ID and username. The design treats a handle as an optional name suggestion and asks separately before publishing scores. Authorization is initiated by the player. A referral does not establish identity. Measure successful sign-ins from shared links by browser and provider. Do not promise one-tap success or a specific conversion lift.

## Drug development

[BIO's study of 2011 to 2020](https://www.bio.org/clinical-development-success-rates-and-contributing-factors-2011-2020) puts the chance of approval from Phase I at 7.9%. BioVibe is much kinder on purpose and says so in the game. The causes of failure in [events.json](events.json) are mostly based on general industry knowledge. The [checklist below](#what-a-drug-development-expert-still-has-to-check) says what an expert must look at.

The real-life times on the roadmap are rounded. Sources: [FDA on clinical research](https://www.fda.gov/patients/drug-development-process/step-3-clinical-research) for the size and length of Phases I to III, [EMA on trial evaluation times](https://ema.europa.eu/documents/other/clinical-trial-information-system-ctis-evaluation-timelines_en.pdf) for the EU review, [a review of antibody timelines](https://pmc.ncbi.nlm.nih.gov/articles/PMC8986202) for CMC, and [Paul and others, 2010](https://www.nature.com/articles/nrd3078), through a [summary](https://umbrex.com/benchmarks/pharmaceutical-industry/development-timelines/), for stages 2 to 4. The times for stages 1 and 10 are general industry knowledge and still need a source.

### Facts checked for the full build

Looked up by web search on 23 and 24 December 2026, mostly through abstracts and official summaries. It is a source for each claim, not an expert review.

| Claim in the game | Source |
| --- | --- |
| About 8 to 10% of drugs reach approval from Phase I. Fewer than a third pass Phase II | [BIO, 2011 to 2020](https://www.bio.org/clinical-development-success-rates-and-contributing-factors-2011-2020): 7.9% and 28.9%. The older edition said 9.6% |
| About half pass Phase I, a bit more than half pass Phase III | [Umbrex summary of the BIO data](https://umbrex.com/benchmarks/pharmaceutical-industry/probability-of-success/): 52% and 58%. Second-hand |
| 53 landmark studies, six confirmed | [Begley and Ellis, 2012](https://www.doi.org/10.1038/483531A) |
| The FDA has 30 days to object | [FDA on clinical holds](https://www.fda.gov/drugs/investigational-new-drug-ind-application/ind-application-procedures-clinical-hold) |
| Manufacturing gaps are among the most common reasons for a hold | [FDA analysis of quality holds](https://www.fda.gov/science-research/fda-stem-outreach-education-and-engagement/analysis-pharmaceutical-quality-deficiencies-responsible-clinical-holds-investigational-new-drug) and a [review of 2013 applications](https://www.pubmed.gov/26911627/). The game first said safety data. That was wrong and is corrected |
| Up to 106 days in the EU | [EMA evaluation timelines](https://ema.europa.eu/documents/other/clinical-trial-information-system-ctis-evaluation-timelines_en.pdf), [BfArM](https://www.bfarm.de/EN/Medicinal-products/Clinical-trials/CTIS-Clinical-Trials-Information-System/_node.html). A proposal to shorten this is under discussion, so check it again |
| First dose from the highest safe animal dose, divided by ten or more | [FDA guidance, 2005](https://fda.gov/media/72309/download) |
| Two species, and only relevant ones for antibodies | [ICH S6(R1)](https://www.ema.europa.eu/en/documents/scientific-guideline/ich-s6r1-preclinical-safety-evaluation-biotechnology-derived-pharmaceuticals-step-5_en.pdf) |
| Some sites enroll nobody | [Tufts, 2013](https://www.fiercebiotech.com/biotech/new-research-from-tufts-center-for-study-of-drug-development-characterizes-effectiveness): 11% |
| About half do not take long-term medicine as prescribed | [WHO, 2003](https://www.who.int/news/item/01-07-2003-failure-to-take-prescribed-medicine-for-chronic-diseases-is-a-massive-world-wide-problem). Old but still the usual figure |
| Early stops overstate the effect | [Bassler and others, 2010](https://jamanetwork.com/journals/jama/fullarticle/186204). Its method was criticized in letters |
| 20 years of patent, up to five more | [FDA](https://www.fda.gov/drugs/cder-small-business-industry-assistance-sbia/small-business-assistance-frequently-asked-questions-patent-term-restoration-program), [EPO](https://epo.org/en/searching-for-patents/helpful-resources/patent-knowledge-news/protection-beyond-20-years-data-spcs) |
| FDA review about a year, EU 210 days without answer time | [FDA](https://www.fda.gov/patients/fast-track-breakthrough-therapy-accelerated-approval-and-priority-review/priority-review), [EMA](https://www.ema.europa.eu/en/human-regulatory/marketing-authorisation/evaluation-medicines-step-step) |
| Half of the founders were no longer the CEO after three years, 212 start-ups | [Noam Wasserman, The Founder's Dilemma, Harvard Business Review 2008](https://pubmed.ncbi.nlm.nih.gov/18314638/), repeated by [Entrepreneur](https://www.entrepreneur.com/business-news/by-year-three-half-of-founders-are-no-longer-ceo-heres-how-to-be-in-the-other-half) |
| A founder went to prison over a blood test | [US Department of Justice](https://www.justice.gov/usao-ndca/pr/elizabeth-holmes-sentenced-more-11-years-defrauding-theranos-investors-hundreds). The game names nobody |
| CD44v6: an earlier ADC was stopped for skin toxicity | [Phase I report](https://www.pubmed.gov/17062682/) |
| Dystrophin: patients have died after gene therapy | [FDA, 2025](https://www.fda.gov/news-events/press-announcements/fda-approves-new-safety-warning-and-revised-indication-limits-use-elevidys-following-reports-fatal) |
| Huntingtin: a large trial was stopped | [Roche, 2021](https://www.roche.com/media/releases/med-cor-2021-03-22b.htm) |
| BCMA: two approved cell therapies | [NCI, 2021](https://www.cancer.gov/news-events/cancer-currents-blog/2021/fda-ide-cel-car-t-multiple-myeloma) and [2022](https://www.cancer.gov/news-events/cancer-currents-blog/2022/fda-carvykti-multiple-myeloma) |
| IGF-1R: hearing and blood sugar | [US label](https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=3e6c54a1-cefd-4a5b-a855-ab9f268b6cce) |
| Amyloid beta: brain swelling and bleeding | [FDA safety communication](https://www.fda.gov/drugs/drug-safety-communications/fda-recommend-additional-earlier-mri-monitoring-patients-alzheimers-disease-taking-leqembi-lecanemab) |

### Big ways to spend

Checked on 25 December 2026. "Own figures" means the company that sells it says so.

| Offer in the game | What is real |
| --- | --- |
| AI company with a robot lab | One reports 12 to 18 months to a candidate instead of 2.5 to 4 years, [own figures](https://www.eurekalert.org/news-releases/1073344). Two such companies [became one](https://ir.recursion.com/news-releases/news-release-details/recursion-and-exscientia-two-leaders-ai-drug-discovery-space) |
| Ready animal colony | A frozen line takes [14 to 16 weeks](https://www.taconic.com/landing/gen-august24) to deliver |
| Reserved study rooms and animals | Start after 2 to 3 months while others waited [up to 12](https://altasciences.com/e-bulletin/faster-start-nonhuman-primate-studies-meet-planned-ind-filing-timelines), own figures, 2022. A CRO paid [$510M](https://www.fiercebiotech.com/cro/charles-river-inks-510m-deal-bring-primate-supply-house) for an animal supplier |
| Second factory in parallel | First batch at a second plant after [90 days](https://pharmasource.global/content/podcast/how-to-complete-a-dual-site-biologics-tech-transfer-in-90-days/), own figures. Late customers can wait [nearly six months](https://www.biopharma-reporter.com/Article/2019/09/23/Biologics-contract-manufacturing-by-reservations) for a slot |
| Retired agency reviewers | Firms sell [reviews before filing](https://www.thefdagroup.com/services/ind). The time saved is a guess |
| A whole CRO | A clinic unit with 200 beds was sold for [$45M](https://www.fiercebiotech.com/cro/fortrea-boosts-early-phase-platform-45-million-cro-acquisition). One drug maker runs [all its trials itself](https://www.clinicalleader.com/doc/beigene-moves-fast-stays-in-house-to-conduct-its-cancer-clinical-trials-0001). Against it: 133 trials showed [no way clearly faster](https://www.clinicalleader.com/doc/does-your-outsourcing-model-really-matter-tufts-csdd-findings-say-no-0001) |
| Real-world control arm | Preferred [beside a randomized control group](https://www.gov.uk/government/publications/mhra-guidance-on-the-use-of-real-world-data-in-clinical-studies-to-support-regulatory-decisions/mhra-guideline-on-the-use-of-external-control-arms-based-on-real-world-data-to-support-regulatory-decisions). One design needed [two thirds fewer control patients](https://medidata.com/en/medicenna-synthetic-control-arm-case-study) |
| More countries | 44,000 people in four months at [150 sites in six countries](https://www.appliedclinicaltrialsonline.com/view/how-did-clinical-trials-move-at-the-speed-of-covid). No source shows that more countries alone are faster |
| Priority review voucher | 6 months instead of 10, sold for [$150M to $205M](https://www.fiercepharma.com/pharma/rocket-lands-priority-review-voucher-sale-180m-back-gene-therapy-kresladis-approval) |
| Nobel laureates as advisors | Scientific boards are common in young biotechs, and [some were there for show](https://www.businessinsider.in/a-renowned-harvard-geneticist-and-macarthur-genius-were-among-the-75-scientist-advisors-for-embattled-600-million-poop-testing-startup-ubiome-but-they-were-pretty-much-there-for-show-/amp_articleshow/69666547.cms) |
| Crystals on a space station | Merck grew pembrolizumab crystals there ([paper](https://pubmed.ncbi.nlm.nih.gov/31815178/)). NASA says the work [informed](https://www.nasa.gov/missions/station/iss-research/space-station-research-informs-new-fda-approved-cancer-therapy) the version for injection |
| Cell therapy by plane | Couriers move them frozen and [track every shipment](https://www.insights.bio/cell-and-gene-therapy-insights/journal/article/501/key-considerations-of-cell-and-gene-therapy-cold-chain-logistics) |
| Overnight stays in Phase I | European [guideline](https://www.ema.europa.eu/en/strategies-identify-and-mitigate-risks-first-human-and-early-clinical-trials-investigational-medicinal-products-scientific-guideline) on first trials in people. The ship is invented |
| Digital twins | The European agency [qualified one method](https://www.ema.europa.eu/documents/regulatory-procedural-guideline/qualification-opinion-prognostic-covariate-adjustment-procovatm_en.pdf) in 2022. The rest of the control group stays |
| AI in trials | An NIH tool [matches volunteers to trials](https://www.nih.gov/news-events/news-releases/nih-developed-ai-algorithm-matches-potential-volunteers-clinical-trials). A CRO without people is invented |
| A former commissioner | The [law](https://www.fda.gov/about-fda/ethics/post-employment-restrictions) limits what former officials may do. The voucher and the reviewers stand above |
| Eight Second Opinions | Payments to doctors are public in the US: [Open Payments](https://openpaymentsdata.cms.gov) |
| Worst Case Labs | The list of 44 proteins by four companies: [Bowes and others, 2012](https://www.nature.com/articles/nrd3845) |
| Four Hundred Eyes | [FDA guidance on risk-based monitoring](https://www.hhs.gov/guidance/sites/default/files/hhs-guidance-documents/FDA/10555fnlPRAupdate11-21-22.pdf) |
| The Pocket Patient | [FDA Modernization Act 2.0](https://pubmed.ncbi.nlm.nih.gov/36762462/) |
| One Bed, Six Doctors | The [London trial of 2006](https://pmc.ncbi.nlm.nih.gov/articles/PMC4386939) and what changed after it |
| The Cell Atlas | [Human Cell Atlas](https://www.humancellatlas.org) |
| Once More, Please | 6 of 53 landmark studies confirmed, [Nature, 2012](https://doi.org/10.1038/483531a) |
| The Cold Look | [Nobel Prize in Chemistry 2017](https://www.nobelprize.org/prizes/chemistry/2017/press-release/) |
| The Library of Regrets | [FDA list of drugs ranked by liver risk](https://www.fda.gov/science-research/liver-toxicity-knowledge-base-ltkb/drug-induced-liver-injury-rank-dilirank-dataset) |
| Everybody Before You | [FDA on natural history studies and registries](https://www.fda.gov/drugs/news-events-human-drugs/natural-history-studies-and-registries-development-rare-disease-treatments-05132024) |
| Watches for Everyone | [European qualification of a walking measure in Duchenne](https://www.ema.europa.eu/en/documents/scientific-guideline/qualification-opinion-stride-velocity-95th-centile-primary-endpoint-studies-ambulatory-duchenne_en.pdf) |
| The Nosy Sensor, Dress Rehearsal, The Quiet Table | General industry knowledge, no source checked yet |
| The patent safe | [Dated notebooks help to prove who invented something](https://www.finnegan.com/en/insights/blogs/prosecution-first/record-keeping-and-proving-inventorship.html) |
| All AI agents at once, AGI, Bruce Loose | Invented. The text on the card says what is true |

### Facts that changed in 2026

- Lowering lipoprotein(a) did not prevent heart attacks. In [Lp(a)HORIZON](https://newsroom.heart.org/news/lp-a-horizon-trial-lp-a-fell-by-78-but-cardiovascular-outcomes-unexpectedly-neutral), reported in November 2026, pelacarsen lowered it by 78% and cardiovascular events stayed the same. LPA is now a tempting target with a problem.
- Hypothalamic obesity has a treatment. The FDA [approved setmelanotide](https://www.ajmc.com/view/fda-approves-setmelanotide-for-adult-and-pediatric-patients-with-acquired-hypothalamic-obesity) for it in March 2026. Trials in the game now compare with it.
- Public grants for small companies exist in the US ([NIH small business programs](https://seed.nih.gov/small-business-funding/small-business-program-basics/understanding-sbir-sttr)) and in Europe. The waiting time on the card is a rough figure.

### The investors

Checked on 26 December 2026. The names in the game are invented, the stories are real. Each one became a small game.

| In the game | Stereotype and game | Source |
| --- | --- | --- |
| Your parents | Family money comes first. Fix their video call | Common knowledge, no figure given |
| Gwynna Paltry | Wellness products that sound invented. Really sold or made up? | [Vice](https://vice.com/amp/en_us/article/9km3gy/the-most-dubious-things-goops-new-fact-checker-should-look-into), [IFLScience](https://www.iflscience.com/goop-is-selling-psychic-vampire-repellent-because-nope-no-idea-43805), [the $145,000 settlement](https://www.bloomberg.com/news/articles/2018-09-05/gwyneth-paltrow-s-goop-settles-claims-over-vaginal-egg-benefits) |
| Cathie Would | Buys more when it falls. Buy at the bottom | [Seeking Alpha](https://seekingalpha.com/news/4563025-cathie-wood-buys-the-dip-in-gene-editing-firm-crispr-therapeutics) |
| Satoshi Nakamaybe | Never sells. Hold the button | [Origin of “hodl”](https://www.tomshardware.com/tech-industry/cryptocurrency/hodlers-began-hodling-bitcoin-12-years-ago-iconic-whisky-fuelled-investment-strategy-would-have-turned-usd523-into-over-usd87-000-a-16-666-percent-gain) |
| Why Combinator | Ten minutes, no jargon. Delete the buzzwords | [Y Combinator](https://ycombinator.com/interviews), [Paul Graham](https://paulgraham.com/ace.html) |
| Mr. Wonderfee | Always wants a royalty. Take the better offer | [Sportskeeda](https://www.sportskeeda.com/us/reality-tv/classic-mr-wonderful-royalty-situation-when-kevin-o-leary-won-bidding-war-lori-shark-tank) |
| SoftBonk | Unicorns that fall into a valley and fly out. Fly over the valley | [TechCrunch](https://techcrunch.com/2020/05/18/softbanks-q1-2020-earnings-presentation-mixes-comedy-and-drama) |
| a15z | Software eats everything. Eat eight things | [a16z](https://a16z.com/when-software-eats-bio/) |
| Sequel Capital | Fell in love with a founder who was playing a video game. Play and say “Yes!” | [Yahoo News](https://news.yahoo.com/sam-bankman-fried-once-caught-183314308.html) |
| Paper Tiger Capital | A deal a day, homework by consultants. Sign the white papers | [The Generalist](https://generalist.com/briefing/tiger-global) |
| Peter Thrill | Contrary by profession. Do the opposite | [Fortune](https://fortune.com/2014/09/04/peter-thiels-contrarian-strategy) |
| Melinda Gives | Charity that earns royalties. Catch the cookies, dodge the galas | [Scientific American](https://www.scientificamerican.com/article/cystic-fibrosis-charity-sells-drug-rights-to-pharma-for-3-3-billion/) |
| Enormous Pharma AG | Nine departments that must agree at once. Get nine times “Yes” | Common knowledge, no figure given |
| Barren Wuffett | Breakfast by market mood, in exact change. Pay the exact amount | [Yahoo Finance](https://finance.yahoo.com/news/warren-buffett-eats-same-thing-163906080.html) |
| Sovereign Dune Fund | Cities drawn as a line and a cube. Trace the plan | [Building Design](https://bdonline.co.uk/news/saudi-arabia-to-scale-back-plans-for-the-line-say-reports/5128833.article), [Middle East Eye](https://www.middleeasteye.net/news/mukaab-saudi-arabia-suspends-construction-controversial-cube-structure) |
| The stock market | The opening bell. Swing it | Common knowledge, no figure given |

### What a drug development expert still has to check

Everything else in the game rests on general industry knowledge without a source. Please check in this order:

1. **The 21 targets and 63 target and disease pairs** in `app/content.js`: the three ratings and sentences of each target, and the rating of each disease. FRα and the eyes, HAO1, LPA, factor IX, the retina gene and lupus with CD19 have no source here yet.
2. **Which option counts as supported by evidence** in the 92 decisions of the three drug stories, and the reason given afterwards. Several are judgment calls that a good team could make differently.
3. **The cause and the "In real life" line of every setback** in [events.json](events.json), above all liver signals, Phase II failure, clinical holds and placebo response.
4. **Trial conduct**: dose steps, sentinel dosing, blinding, consent, stopping rules, who may join.
5. **Manufacturing**: stability, impurities, batch release, comparability, transfer.
6. **Approval, label and price**: inspections, committee questions, differences between the US and the EU.
7. **Times on the roadmap** for stages 1 and 10, and statements with "most", "usually" or "often".

The odds in the game are deliberately kinder than reality. That is a design choice, not a fact to correct.

## Sharing on X

X takes the preview picture from tags in the linked page, as described in [X's card markup reference](https://developer.x.com/cards/markup). It stores previews, so one address cannot show many pictures. That is why every card has its own code. [Buffer's analysis](https://buffer.com/resources/links-on-x/) found that link posts from accounts without Premium received almost no engagement. X disputes that it holds links back. Because of this, sending the picture itself matters as much as the link. Text placement, sizes and storage times come from third-party sources and must be confirmed in checkpoint 1A.

## Name

Searches in December 2026 found no game called BioVibe. They found an active US filing for [BIOVIBE in cosmetics](https://markinton.com/trademark/biovibe-99169768) and a company called [Vibe Bio](https://convention.bio.org/exhibitors/vibe-bio) that funds drug development. A lawyer should assess both before money is spent on the brand.

## Privacy and sales region

The owner has decided to track everyone under the terms for now. See [DECISIONS.md](DECISIONS.md#accepted-risks).

EU and UK rules on consent and device storage apply to visitors there whether or not anything is sold to them. A box that accepts the terms is not valid consent for optional tracking. This is a reading of public guidance, not legal advice. [Stripe Radar rules](https://docs.stripe.com/radar/rules/reference) can refuse cards by country, which would support a sales limit if one is ever set.

## The places in the park

- MD Anderson, trials and patients: [institutional profile](https://mdanderson.org/about-md-anderson/facts-history/institutional-profile.html)
- Mayo Clinic, the bells on the roof: [carillon](https://history.mayoclinic.org/carillon)
- J.P. Morgan week in San Francisco: [healthcare conference](https://jpmorgan.com/global/healthcareconference)
- How many drugs move on from each phase: [probability of success, 2011 to 2020](https://umbrex.com/benchmarks/pharmaceutical-industry/probability-of-success/), phase 1 52%, phase 2 29%, phase 3 58%, filing 91%, from phase 1 to approval 7.9%

## What none of this proves

The simulation uses invented players. It shows that the rules are consistent and that money is tight. It cannot show that the game is funny, that people return or that anyone pays. The first playable build exists to find out.
