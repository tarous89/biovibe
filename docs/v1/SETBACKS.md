# Setbacks, shortcuts and endings

The message of the game: you can do everything right and biology can still say no. The card text is in [events.json](events.json).

## Four sizes of trouble

| Size | What happens | Hype | Example |
| --- | --- | ---: | --- |
| Everyday | A funny card. Sometimes the job takes up to 20% longer. | 0 or −1 | The CRO responded with a scope for a different company's drug. |
| Medium | Repeat the last job of the stage. | −6 | These are not your cells. |
| Bad | Repeat the whole stage. | −12 | Clinical hold. |
| Dead drug | Start a new drug at stage 3 with a backup, or stage 2 without one. | −20 | It did nothing, precisely. |

A setback has only these two effects: hype falls and work is repeated. The repeated job charges its study cost again. The badge for a lost stage stays in the collection, crossed out, and can be earned again.

The company calendar also moves. Each job adds the months it would take in real life, about 12 years in total. "You lost 26 months" is part of the joke and costs nothing extra.

## When it happens

Each stage ends with one readout. The result is drawn when the last job is booked and never changes afterwards. The three causes are added together:

| Stage | Medium | Bad | Dead drug |
| --- | ---: | ---: | ---: |
| 1 | 0% | 0% | 0% |
| 2 | 14% | 0% | 0% |
| 3 | 12% | 4% | 0% |
| 4 | 10% | 6% | 6% |
| 5 | 12% | 6% | 0% |
| 6 | 12% | 4% | 0% |
| 7 | 10% | 6% | 6% |
| 8 | 10% | 8% | 12% |
| 9 | 8% | 7% | 8% |
| 10 | 10% | 10% | 0% |

- **Biology** is the table above. Money, staff and hype never change it.
- **Decisions** add 10 points to the medium risk of that stage for each choice the evidence did not support.
- **Shortcuts** are checked first. See below.
- **A repeated stage has half the risk.** The team knows more the second time.

Before booking the last job, the card shows the risk split into "biology" and "your decisions". An open shortcut shows as "something in the closet". The result card names the real cause, so bad luck never looks like a mistake and a mistake never looks like bad luck.

**Sleeping is safe.** Everyday trouble delays a job and never stops it. Handling it while the job runs halves the delay. A readout waits for the player. Nothing expires overnight.

## Decisions

Each of the 34 decisions has a supported option, a reason and a later callback, listed in [decisions.json](decisions.json). The cheap option is right 11 times, the funded one 11 times, and 12 depend on earlier results. No pattern can be learned.

After a medium setback the job runs again without repeating the question. After a bad setback the player walks through the stage again and may change earlier choices, now knowing what happened. Repeated choices give no hype. A new drug has its own story.

## Shortcuts

Fourteen decisions offer a third option that looks great. It pays 1.5 times the study cost of that job and gives 8 hype. It then goes into **the closet**, a private list the player can open at any time.

- Each shortcut has a fixed stage at which it can surface, with a 35% chance. The result depends on the shortcut: medium, bad or a dead drug.
- **Come clean** at any time before that. Pay back what it gave, lose 4 hype, and it is gone. The achievement for this is one of the kindest cards in the game.
- **Three shortcuts that surface in one company end it.** "Congratulations, you built Theranope. The office was beautiful. The magazine cover is still up. Nobody has found the machine."

One or two shortcuts slightly help a player in trouble. Making a habit of it almost always ends the company. The simulation confirms both.

A shortcut is always a business or reporting trick. It never invites the player to hurt someone, and the card explains what the practice does in real life.

## Good surprises

Windfalls balance the bad luck: a rival fails, a factory slot opens, a lab that dislikes you repeats your result. They appear at most once every two stages and give 3 to 6 hype or halve one job's remaining wait. They never give cash and never change a readout.

## Endings

| Ending | When |
| --- | --- |
| Approved | Stage 10 cleared. Separate cards for the first drug and for the third or later. |
| Sold | Out of cash, the drug is sold and the company goes on. |
| Wound down | Out of cash, the player closes the company. |
| Theranope | Three shortcuts have surfaced. |

A new company keeps the player's collection of cards and badges. It starts with a fresh $3,000. "Worth a billion on paper" and "Still operating" are special cards, not endings.

## Rules for writing more

1. It must be something that happens in real drug development. Add one plain sentence that explains it.
2. The joke is about the situation, the paperwork or the founder. Never about patients or harm.
3. Say what happened, then stop. No exclamation marks.
4. Only mention people and firms that exist in this player's history.
5. Private companies get invented names. Universities and agencies may be named, without logos.
