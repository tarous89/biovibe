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

## Technical references

- [Poki web onboarding](https://developers.poki.com/guide/easy-access) and [Android onboarding guidance](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding) inform first-load and sample design. These are design references, not requirements for this standalone website.
- [Google sign-in guidance](https://developers.google.com/identity/siwg/best-practices) covers embedded webview limitations. [Email codes](https://supabase.com/docs/guides/auth/auth-email-passwordless), [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking) and [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) inform the suggested identity provider design.
- Review [Stripe business restrictions](https://stripe.com/legal/restricted-businesses) for the merchant's jurisdiction. The operator exception for selling its own game currency does not by itself establish approval. Keep the product limited to the operator’s game.
- [Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment), [webhooks](https://docs.stripe.com/webhooks), [refunds](https://docs.stripe.com/refunds) and [disputes](https://docs.stripe.com/disputes/how-disputes-work) inform the commerce flow. Recheck provider behavior against the pinned API version before launch.


## X sign-in

[Supabase's X integration guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-twitter) covers the OAuth 2.0 provider, callback and email setting. [X's authenticated user endpoint](https://docs.x.com/x-api/users/get-my-user) documents the provider ID and username. The design treats a handle as an optional name suggestion and asks separately before publishing scores. Authorization is initiated by the player. A referral does not establish identity. Measure successful sign-ins from shared links by browser and provider. Do not promise one-tap success or a specific conversion lift.

## Drug development

[BIO's study of 2011 to 2020](https://www.bio.org/clinical-development-success-rates-and-contributing-factors-2011-2020) puts the chance of approval from Phase I at 7.9%. BioVibe is much kinder on purpose and says so in the game. The causes of failure in [events.json](events.json) are based on general industry knowledge. An expert must check each explanation before launch.

The real-life times on the roadmap are rounded. Sources: [FDA on clinical research](https://www.fda.gov/patients/drug-development-process/step-3-clinical-research) for the size and length of Phases I to III, [EMA on trial evaluation times](https://ema.europa.eu/documents/other/clinical-trial-information-system-ctis-evaluation-timelines_en.pdf) for the EU review, [a review of antibody timelines](https://pmc.ncbi.nlm.nih.gov/articles/PMC8986202) for CMC, and [Paul and others, 2010](https://www.nature.com/articles/nrd3078), through a [summary](https://umbrex.com/benchmarks/pharmaceutical-industry/development-timelines/), for stages 2 to 4. The times for stages 1 and 10 are general industry knowledge and still need a source.

## Sharing on X

X takes the preview picture from tags in the linked page, as described in [X's card markup reference](https://developer.x.com/cards/markup). It stores previews, so one address cannot show many pictures. That is why every card has its own code. [Buffer's analysis](https://buffer.com/resources/links-on-x/) found that link posts from accounts without Premium received almost no engagement. X disputes that it holds links back. Because of this, sending the picture itself matters as much as the link. Text placement, sizes and storage times come from third-party sources and must be confirmed in checkpoint 1A.

## Name

Searches in December 2026 found no game called BioVibe. They found an active US filing for [BIOVIBE in cosmetics](https://markinton.com/trademark/biovibe-99169768) and a company called [Vibe Bio](https://convention.bio.org/exhibitors/vibe-bio) that funds drug development. A lawyer should assess both before money is spent on the brand.

## Privacy and sales region

The owner has decided to track everyone under the terms for now. See [DECISIONS.md](DECISIONS.md#accepted-risks).

EU and UK rules on consent and device storage apply to visitors there whether or not anything is sold to them. A box that accepts the terms is not valid consent for optional tracking. This is a reading of public guidance, not legal advice. [Stripe Radar rules](https://docs.stripe.com/radar/rules/reference) can refuse cards by country, which supports the sales limit in [APP.md](APP.md#store).

## What none of this proves

The simulation uses invented players. It shows that the rules are consistent and that money is tight. It cannot show that the game is funny, that people return or that anyone pays. The first playable build exists to find out.
