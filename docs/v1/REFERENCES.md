# Design evidence and limits

Reviewed 23 December 2026. These precedents support specific mechanics. They do not predict this game's conversion rates, optimal prices or retention.

| Reference | Observed pattern | Recommendation for Lab Life |
| --- | --- | --- |
| [Game Dev Tycoon](https://store.steampowered.com/app/239820/Game_Dev_Tycoon/) | A garage business grows into an office with staff and research. | Make the team and premises reflect the last earned achievement. Keep the garage sparse until someone is hired. |
| [Two Point Hospital](https://store.steampowered.com/app/535930/Two_Point_Hospital/) | Individual personalities and skills affect operations. | Give each hire a concrete trade-off and a visible intervention. Use satire in the event and plain language for the fix. |
| [Clash of Clans builders](https://support.supercell.com/clash-of-clans/en/articles/builders-4.html) | One starting builder and additional capacity as play advances. | Unlock useful staffing capacity at 1.5 and 3.3. Show the next use before asking players to hire. |
| [AdVenture Capitalist](https://store.steampowered.com/app/346900/AdVenture_Capitalist/) | Managers automate progress and progress continues offline. | Delegation frees attention. Summarize completed work at return. Never automate a scientific choice or silently consume cash overnight. |
| [Reigns](https://store.steampowered.com/app/474750/Reigns/) | Short decisions can have later consequences. | Make the backup decision affect a later option. At the consequence, link back to the choice. Add replay through branching and optional constraints. |
| [Big Pharma](https://store.steampowered.com/app/344850/Big_Pharma/) | A pharmaceutical business can carry a management game. | Make the business problem playable while scientific conclusions stay grounded in the fictional evidence. |
| [SimCity BuildIt](https://help.ea.com/en/articles/simcity/simcity-buildit/beginner-guide/) | Achievements and play provide in-game currency alongside store purchases. | Keep an earned route visible wherever an optional real-money purchase is offered. Price experiments belong in the economy model. |
| [Hay Day account saving](https://support.supercell.com/hay-day/en/articles/saving-your-account-to-supercell-id.html) and [Supercell play without ID](https://support.supercell.com/supercell-id/en/articles/how-to-start-a-new-game.html) | Email codes and accounts for progress protection coexist with play without an ID. | Frame sign-in as preserving a company. Test a sample first, and measure completed milestones rather than raw signups. |

## Technical references

- [Poki web onboarding](https://developers.poki.com/guide/easy-access) and [Android onboarding guidance](https://developer.android.com/design/ui/mobile/guides/patterns/onboarding) inform first-load and sample design. These are design references, not requirements for this standalone website.
- [Google sign-in guidance](https://developers.google.com/identity/siwg/best-practices) covers embedded webview limitations. [Email codes](https://supabase.com/docs/guides/auth/auth-email-passwordless), [identity linking](https://supabase.com/docs/guides/auth/auth-identity-linking) and [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls) inform the suggested identity provider design.
- Review [Stripe business restrictions](https://stripe.com/legal/restricted-businesses) for the merchant's jurisdiction. The operator exception for selling its own game currency does not by itself establish approval. Keep the product limited to the operator’s game.
- [Checkout fulfillment](https://docs.stripe.com/checkout/fulfillment), [webhooks](https://docs.stripe.com/webhooks), [refunds](https://docs.stripe.com/refunds) and [disputes](https://docs.stripe.com/disputes/how-disputes-work) inform the commerce flow. Recheck provider behavior against the pinned API version before launch.
- See the [Garage X decision](../../game/README.md#x-decision). Sharing remains voluntary. No automatic public action, referral purchase or external engagement incentive is in the first release.


## X sign-in

[Supabase's X integration guide](https://supabase.com/docs/guides/auth/social-sign-in/auth-twitter) covers the OAuth 2.0 provider, callback and email setting. [X's authenticated user endpoint](https://docs.x.com/x-api/users/get-my-user) documents the provider ID and username. The chosen design treats a handle as an optional name suggestion and asks separately before publishing scores. Authorization is initiated by the player. A referral does not establish identity. Measure successful sign-ins from shared links by browser and provider. Do not promise one-tap success or a specific conversion lift.

