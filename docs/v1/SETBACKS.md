# Setbacks, shortcuts and endings

The message of the game: you can do everything right and biology can still say no. The card text is in [events.json](events.json).

## Four sizes of trouble

| Size | What happens | Hype | Example |
| --- | --- | ---: | --- |
| Everyday | A funny card. Sometimes the job takes up to 20% longer. | 0 or −1 | The CRO responded with a scope for a different company's drug. |
| Medium | Repeat the last job of the stage. | −6 | These are not your cells. |
| Bad | Repeat the whole stage. | −12 | Clinical hold. |
| Dead drug | Start a new drug at stage 3. The team keeps what it learned. | −20 | It did nothing, precisely. |

A setback has only these two effects: hype falls and work is repeated. The repeated job charges half of its study cost, and a repeated stage all of it again. The badge for a lost stage stays in the collection, crossed out, and can be earned again.

The company calendar also moves. Each job adds the months it would take in real life, about 12 years in total. "You lost 26 months" is part of the joke and costs nothing extra.

## When it happens

Each stage ends with one readout. The result is drawn when the last job is booked and never changes afterwards. The three causes are added together:

| Stage | Risk at the start | Bad | Dead drug |
| --- | ---: | ---: | ---: |
| 1 | 0% | 0% | 0% |
| 2 | 85% | 0% | 0% |
| 3 | 80% | 6% | 0% |
| 4 | 75% | 8% | 6% |
| 5 | 65% | 8% | 0% |
| 6 | 55% | 6% | 0% |
| 7 | 45% | 8% | 6% |
| 8 | 35% | 10% | 12% |
| 9 | 25% | 9% | 8% |
| 10 | 15% | 12% | 0% |

- **A medium setback** happens with 70% of the risk. The table shows the risk anybody has done any work. Money, staff and hype never change the bad and dead-drug odds.
- **The player's own choices** move the medium risk of that stage. A choice the evidence did not support adds 8 points in stages 1 and 2, 10 in stage 3, 12 in stages 4 and 5, 14 in stage 6, 16 in stages 7 and 8 and 18 in stages 9 and 10. Early mistakes are forgiven more easily than late ones. Good work, such as a checked report or an honest pitch, takes off 1 or 2, and a full team takes off half ([RISK.md](RISK.md)). A quarter of the number always stays. The total never exceeds 99%. Stage 1 has no setbacks, so everything done there counts in stage 2.
- **Shortcuts** are checked first. See below.
- **A repeated stage has half the risk.** The team knows more the second time.

The **risk meter** next to hype shows this number at all times. Tapping it lists everything that moved it, by name. Before booking the last job, the same list is shown again. An open shortcut shows as "something in the closet". The result card names the real cause, so bad luck never looks like a mistake and a mistake never looks like bad luck.

**Sleeping is safe.** Everyday trouble delays a job and never stops it. Handling it while the job runs halves the delay. A readout waits for the player. Nothing expires overnight.

## Two tracks and new drugs

- Stages 4 and 5 both open after stage 3 and can run at the same time. Stage 6 needs both.
- If the drug dies in stage 4, running and finished stage 5 work goes with it. Nothing is refunded.
- A sold drug also ends all its work. The next one starts at stage 2.
- The first three drugs have their own stories. From the fourth on, stories return with new facts and a different order.
- Cards match the drug type, so a cell therapy never fails because of a crystal. A novel target counts as a small molecule.

## Decisions

Each of the 34 decisions has a supported option, a reason and a later callback, listed in [decisions.json](decisions.json). Each option also has one of four styles. The player sees the result only after choosing.

| Style | Supported | Hype now | Risk later |
| --- | --- | ---: | ---: |
| Smart | Yes | +3 | −1 |
| Careful | Yes | −1 | −2 |
| Flashy | No | +4 | +8 to +18, by stage |
| Dull | No | −3 | +8 to +18, by stage |

The first two decisions follow the player's technology: three real targets for each, then three real diseases for each target, all in [content.js](../../app/content.js). The cheap option is right 11 times, the funded one 11 times, and 12 depend on something the player can find out: the bank balance, an earlier choice, or a fact stated in that stage's report. Twelve decisions have a third ordinary option, right in five of twelve cases. Callbacks are text. They never change a number.

After a medium setback the job runs again for half the price, without repeating the question. After a bad setback the player walks through the stage again and may change earlier choices, now knowing what happened. Repeated choices give no hype. A new drug has its own story.

## Shortcuts

Fourteen decisions offer a third option that looks great. It pays 1.5 times the study cost of that job and gives 8 hype. It then goes into **the closet**, a private list the player can open at any time.

- A shortcut replaces the choice, so it does not also count as unsupported.
- Each shortcut has a fixed stage at which it can surface, with a 35% chance. The result depends on the shortcut: medium, bad or a dead drug.
- **Come clean** at any time until the last job of that stage is booked. Pay back double, lose 10 hype, and it is gone. The achievement for this is one of the kindest cards in the game. Using shortcuts as a loan does worse in the simulation than never taking them.
- When a drug dies or is sold, its closet closes with it. The count of shortcuts that surfaced stays with the company.
- **Three shortcuts that surface in one company end it.** "Congratulations, you built Theranope. The office was beautiful. The magazine cover is still up. Nobody has found the machine."

One or two shortcuts slightly help a player in trouble. Making a habit of it almost always ends the company. The simulation confirms both.

A shortcut is always a business or reporting trick. It never puts a patient at risk, and the card explains what the practice does in real life.

## Good surprises

Windfalls balance the bad luck: a rival fails, a factory slot opens, a lab that dislikes you repeats your result. From stage 2 each stage has a 20% chance of one, at most once every two stages. It gives 3 to 6 hype or halves one job's remaining wait. They never give cash and never change a readout.

## Endings

| Ending | When |
| --- | --- |
| Approved | Stage 10 cleared. Separate cards for the first drug and for the third or later. |
| Fired | Below 50% of the company, and hype less than 20 points above risk at the end of two steps. See [who owns the company](ECONOMY.md#who-owns-the-company). |
| Sold | Switched off since 26 December 2026. Older companies still show it. |
| Wound down | Out of cash, the player closes the company. |
| Theranope | Three shortcuts have surfaced. |

A new company keeps the player's collection of cards and badges. It starts with a fresh $300,000, or after being fired with the money the founder left with. "Worth a billion on paper" and "Still operating" are special cards, not endings.

## Rules for writing more

1. It must be something that happens in real drug development. Add one plain sentence that explains it.
2. The joke is about the situation, the paperwork or the founder. Never about patients or harm.
3. Say what happened, then stop. No exclamation marks.
4. Only mention people and firms that exist in this player's history.
5. Private companies get invented names. Universities and agencies may be named, without logos.
