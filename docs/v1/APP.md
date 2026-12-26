# Screens and play

Portrait phone first, 320 to 430 px wide. Four tabs: **HQ**, **Roadmap**, **Resources**, **Action**. The header shows the founder (profile and achievements), cash, risk, hype and settings (light or dark, sound). The footer also opens **Updates**, the notifications, with the number of new cards. The look follows the owner's Garage prototype: bright pixel world, thick outlines, animated characters. All screens follow the [design rules](DESIGN-RULES.md).

## The first five minutes

A link from X opens the garage with **You have $300K, a garage and a drug that might work. It will not be enough.** One button: **Start as a guest**. One line below: "By starting, you agree to the Terms. We record how you play. Privacy Policy." Both are links to `/terms` and `/privacy`. Below that, small: **I already have an account** and **I have a code**. There is no box to tick.

1. **While that screen is up**, the game loads everything needed for stages 1 and 2. A short loading line appears only if the player taps before it is done.
2. **Found the company.** Five full screens: founder, name, technology, education, city. One scene above them grows with every choice. More than 100 names, such as Placebo Domingo, Series Eh and Mostly Mice. Each step has a free default, so **Next** is enough.
3. **First job.** 1.1 starts with a flashlight game that finds the test results of three targets. The step itself takes 15 seconds if you do it yourself. The five jobs take 15, 30, 45, 60 and 90 seconds.
4. **While something runs, there is something to do.** First pitch, first report, first hire, first in-game post.
5. **By minute five or so** the player has finished stage 1, closed a round, met an everyday disaster and seen a new room open at HQ.

Stage 2 slows to 2 to 6 minutes per job. Stage 3 is an hour. After that, waits run from half an hour to 4.5 hours.

| Player time | They have usually seen |
| --- | --- |
| 5 minutes | Stage 1 done, first round, first hire offer |
| 30 minutes | Stage 2 done, first possible setback, sign-up |
| Day 1 | A candidate, two tracks running, first job left overnight |
| Days 2–4 | Clinic, first real disaster, choice between waiting and paying |
| Week 1–2 | Approval, being fired or Theranope |

- The books show the balance, the last four entries and then all four packs. Every pack can be bought from the start. Up to stage 3 a line says that the same pack brings more in later stages. The full list of entries opens on request.

## The garage

A tap on the garage or its sign at HQ opens **In the garage**: jobs running now with their time left and open trouble, steps waiting for the player, the side activities of each open stage, and the team with what each person is doing. Every row leads to its own page. The sign itself says how many jobs are running.

## Coming back

On return, show one summary: what finished, what went wrong, what needs a decision. Then the next decision. Everything else waits in the feed. Before a long wait, offer useful things: reports, a pitch, hiring, activities for the next stage. In-game alerts are in v1. Email reminders are offered at sign-up and are off until the player says yes.

## Sign-up

| Moment | What happens |
| --- | --- |
| Start | Guest company saved on the server and tied to this browser |
| After 1.5 | Friendly offer: "Save Placebo Domingo before your browser forgets it" |
| Before 3.1, a purchase or a public ranking | Required |

Offer **email code**, **Google** and **X**. A button without a key on the server is not shown. Signing up keeps the company, its cash and its cards. If the account already has a company, the player chooses which one stays active. The moment sign-up is required can be changed without a release.

## Decisions

A decision shows a short situation, any clue from filed reports, and two or three options with their price. Shortcuts look like normal options with better numbers. After choosing, the player picks who does the work and sees the time and price. Pressing **Start** opens the running task, shows what the choice did to hype and risk, and starts the game of that step.

In 1.1 and 1.2 the options are compared in a grid. It shows only the test results the player found. Before a choice is confirmed, nothing on the screen may reveal its effect on hype or risk.

Every option must sound reasonable to a smart person. See [how decisions pay off](SETBACKS.md#decisions).

**Questions** in reports, pitches and activities follow the same rule:

- Three plausible answers, in random order.
- In at least a third of them the confident answer is right. Caution is not a strategy.
- No joke answers among the options. The joke comes after the choice.
- The first answer decides the reward. The explanation is always shown.

Example, replacing the current first report:

> Two clinics share a waiting list. One reports 80 eligible people, the other 60. What goes in the forecast?
>
> **At least 80, up to 140** · 140, since both lists were checked · 80, the larger clinic only
>
> *Correct is the first. The overlap could be anything from nobody to all 60.*

Example where the bold answer is right:

> Eight of eight animals on the drug improved. None of eight on placebo did. The study was blinded. What can you say?
>
> **There is a clear effect in this model** · Nothing until a larger study · It might be chance
>
> *Correct is the first. Eight of eight against none of eight is very unlikely to be luck. Whether it holds in people is another question.*

## Activities

Every activity is a short game about the player's own drug, disease and next step. The list for stage 1 is in the [app notes](../../app/README.md#the-games).

| Activity | What it does |
| --- | --- |
| Steps on the roadmap | The games of 1.1 and 1.2 come before the choice, because they find the evidence. Later games start by themselves. Playing saves up to 15% of the step's time. Three stars win a wildcard. Leaving has no penalty. |
| Fundraising | A list of all investors, grouped by stage, with the hype each one wants. Pitch each open seat once: three slides, then one question |
| Research | Paid reports, each a small case, with a clue and hype |
| Hiring | Swipe through five CVs, keep or shred, check references, choose one. Freelancers, experts, partners, employees and AI agents are all recruited here |
| Networking | At any time, for a price that rises with the stage and doubles with every visit in the same stage. A conference, an investor dinner, a patient group meeting, an advisory board. Finding two of three useful people wins an introduction. |
| Marketing | At any time, for a price that rises with the stage and doubles with every post in the same stage. A true post gives 2 hype and lowers risk by 1. Each false claim left in it adds 2 hype and 3 risk. |

**Wildcards:** warm introduction (pitch one missed investor again), night shift (a fifth off the running step), second opinion (cross out one weak option), good press (3 hype and 1 risk).

**Rule:** skill changes time and wildcards. It never changes the scientific result of a decision.

## Cards

Events, achievements and updates are the only pop-ups. A card covers most of the screen. The top shows a short written scene with the player's own founder and the people involved. The text covers the bottom 30 to 40%: title, joke, what it changed, and one real-life fact. Cards wait while a game or another screen is open. Everyday trouble can be fixed on its card by tapping the scene. Money coming in is green, costs are black.

## Sharing

Sharing is about the moments: the setback, the ridiculous reply, the badge. Every card in the feed has two buttons.

- **Post on X** opens a draft with one short line and a link. X shows the card's picture under the post.
- **Send picture** opens the phone's share menu with the image itself, for WhatsApp, Instagram or an X post without a link.

**How one game link shows a different picture each time.** X takes the picture from the page behind the link. So each card gets a short code, such as `/c/7Kq2`. That address opens the normal landing page, and the only difference is the picture it tells X to show. Players always land in the game, never on a page with only the image. A single identical address cannot do this, because X would show the same picture every time.

**The picture must be funny without a click.** It contains the company name, the title, the joke, a small stamp such as "Phase II · Year 7 · −$16.5M", the character's face, and "BioVibe · satire". It uses at most 40 words and stays readable at phone width. The lower left corner stays empty because X may place text there. Sizes: 1200 × 628 for links and 1080 × 1350 for sending.

| Layout | Used for |
| --- | --- |
| Memo | Everyday events, such as the CRO's reply |
| Incident report | Medium and bad setbacks |
| Obituary | A dead drug: name, years, cause, survived by the invoices |
| Certificate | Achievements |
| Front page | Approval, IPO, Theranope |
| Closet | A shortcut that came back |

Agency cards never copy a real letterhead. Company names are checked for slurs and for names of real companies before a card can be shared. Sharing is always voluntary and never pays hype or cash.

## Store

The shop is **Rich In-Laws**. "They passed on the science. They liked the wedding photos." Packs and amounts are in [ECONOMY.md](ECONOMY.md#packs).

- Each pack shows the real price, the game cash and what it covers now: "One full Series B".
- **The packs stand in the books, right under the balance.** One tap on the money, one on a pack, then pay on the same page. There is no separate store page.
- Father-in-law stands at HQ from the start, and the cash in the header can be tapped. Both open the books. So do a job the player cannot afford and the out-of-runway screen, where the free ways out come first. The packs never appear on a setback card and never use a countdown.
- A guest who signs in on the way to paying comes back to the same pack.
- Purchased cash can pay for anything earned cash can. It cannot change the biology, reveal an answer or make anything instant.
- Earned cash is spent first. Unspent purchased cash moves to the next company at the same value in rounds. Half a Series B becomes half a Friends and family round. The game shows the new amount before the player closes a company.
- Game cash is a fictional token with no value outside the game. Purchases are final, without refunds. The buyer agrees to that with a box before each payment and gets a confirmation by email.
- Buying requires an account and an age confirmation of 18 or over.
- **Sales are open in every country**, since the owner’s decision of 24 December 2026. `STORE_COUNTRIES` can limit them to a list. The game then checks the visitor’s location, the billing country and the card’s country, and a mismatch cancels the payment.

## Settings

Account, company name, public name and ranking choice, spend-earned-cash-only switch, purchase history, sound, reduced motion, larger text, alerts, export, delete account, help, close company.

## Ready to launch when

A new player on a phone opens a link inside X on iPhone and Android, starts as a guest, finishes stage 1, shares a card whose picture appears on X, returns the next day to the same company, signs up, survives a setback, runs out of money, sells the drug, and starts another. All of that without help, a stuck screen or a wait for the network.
