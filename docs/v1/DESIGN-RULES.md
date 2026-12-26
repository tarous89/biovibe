# Design rules

What the owner decided about how the game must feel. They apply to every stage, screen and card. Check new work against this page. If a new decision changes a rule, edit the rule here and log it in [DECISIONS.md](DECISIONS.md).

## Player freedom

1. **Nothing is decided for the player.** Starting choices describe what the technology can do. The player picks the target and the disease in the game, after testing them.
2. **Nobody appears unasked.** Every person, partner and AI agent is recruited by the player before they show up at HQ or in Resources.
3. **No extra buttons.** Once a decision is made, the task starts. Never ask the player to press Play for something they already chose.

## Every choice counts twice

4. **Every choice moves hype and risk.** Decisions, marketing, hiring, research, networking and pitches all do.
5. **The effect is hidden until the choice is made.** Then it pops up on screen. A hint such as "this is risky" before the choice is not allowed. The founding steps are purchases, so a selected one shows the hype it buys.
6. **Hype applies at once. Risk is stored with the name of its cause.** Risk sits next to hype and has a warning sign. Tapping it lists every cause, without numbers. Hype and evidence unlock investors, risk alone changes their checks, and the game only says "Lower your risk to get bigger checks" ([RISK.md](RISK.md)).
7. **A later failure names the choice behind it.** "Biology" is a cause too, and nobody's fault.
8. **Flashy options pay now and cost later.** They must be tempting. Good decisions must still win in the simulation.

## Screens

9. **Screens are full screens.** Decisions, staffing, running tasks, lists, settings and games fill the phone.
10. **A pop-up card is only for news that matters:** the result of a step, a setback, a delay, a lucky find, or the answer to something the player just did. Achievements, new people, filed reports and everyday papers are a short note at the top or a line on the next result.
11. **On a card the picture leads.** The text covers the bottom 30 to 40%, and never much more than half on the smallest phones.
12. **Tabs are static and quiet.** One color, no motion. The header shows the founder, cash, risk, hype and settings. The founder’s face opens the profile: the company, the account and the achievements. The gear opens the settings of the game. Notifications are in the footer, with the number of new ones.
13. **The roadmap is the board from the owner's prototype.** Green board, dashed route, numbered tiles. No trees or houses. Times are what real companies need, never the waiting time in the game.
14. **A running task has its own full screen**, where the player can add people, agents, big help and wildcards at any time. Everybody shows the time they save.
14c. **Big spending is real and visible.** Whatever is sold for speed must exist in real life, serve the goal of its stage, be offered only at the steps where it helps, and have a source. It must not contradict what a decision teaches. It shows its full price and the time it saves before the tap, and then stands at HQ as an object ([TEAMS](TEAMS.md#other-big-ways-to-spend)).
14a. **There is always something to do.** While work runs, HQ and the running task list up to three things. At least one of them is free from stage 2 on.
14b. **Money short means an investor.** If one would invest, “Raise money” is the big button. The Rich In-Laws are one glowing yellow button on the investor page, below “Might invest now”, with the words “Buy from $4.99”. Behind it stand the five packs, each with its exact amount and price. The same button stands at the bottom of the books. There is none at HQ, and no other screen leads to the packs.

## Pictures and motion

15. **Every picture tells a joke with a beginning and an end.** A desk loses a leg. A mug swings on a rope. A letter crosses the garden by snail. Parts that move at random are not animation.
16. **Every choice with a picture reacts** when the player points at it and when they select it. The scene above the options changes with the selection.
17. **Keeping and passing must be fun.** A kept CV cheers. A rejected one goes through the shredder. Both say something.
18. **Portraits share one quality**, that of the six founders. The founders' faces are never used for anyone else.
33. **Every graphic meets [the graphics standards](GRAPHICS.md)**: pixel art, readable in light and in dark, checked by the tests. There is no 3D version to make.

## Sound

30. **Every sound is a thing from the story**: a pipette, a rubber stamp, a shredder, a cash register. All are short, retro and made in code in `app/sound.js`. Approval, a dead drug and an empty bank account each have a sound of their own. No music. The sound switch and the phone's silent mode always win.

## Games

19. **Every small game starts with an instruction card.** It covers the lower half, the real field stays in view above it, and it waits for the player to press Start. It says in direct words what to do (“Find 9 folders”, “Dodge the red bars”), shows the real things to tap and to leave, the gesture, the time limit and what three stars take. No joke on the card. After Start 3, 2, 1 if there is a clock. The same line stays at the top while they play. All cards are in `app/howto.js`. A game without one fails `app/scenes.js`.
20. **Every activity is its own game** and is about the player's own drug, disease and step. Skill saves time or wins wildcards. It never changes the science. **Nobody gets the same small game twice with one drug**: a step whose game was already played takes another one, and every investor has a game of their own.

## Writing

21. **Funny because it is true.** Dry, realistic, a little mean. No silly answers among the options.
22. **Every decision and card has an "In real life" line.** One or two plain sentences, accurate. On a result card it stays in sight and is the only extra note (rule 38).
23. **Company names must be funny.** Suggest one, let the player edit it, and offer another with "Generate randomly". Never a list.
24. **Places in the park have real names, people and hired companies have invented ones.** Hospitals, conferences, agencies, the stock exchange and investor offices may be named, in plain letters and without logos. The joke is always on the player, never on the place, and what is said about it under "In real life" is true and has a source. Nobody real sits behind the desk. CROs, suppliers and everybody who can be hired stay invented. Real names of companies never go into ads.
25. **The investor page has three lists**: Might invest now (the grant on top in light green, marked “equity free”; nobody who has invested in this stage; when money is short every button leads here), the Rich In-Laws, and Out of reach with everybody else and the stock market. Above them stands the score, the average of evidence (10 per finished stage) and hype. Everybody says at which score they unlock. No names of rounds and no empty seats. **Every investor is one stereotype** taken from a real story (sources in [REFERENCES.md](REFERENCES.md#the-investors)), and that story is their game, their joke and their "In real life" line. Whoever meets the same investor again goes straight to the question.
26. **One update at a time.** After a card the player is back at HQ. The next one waits about three seconds, and a small pill says how many are left. A result that waits opens before the next decision, never after it.
27. **Every card says what it is** in a large label with an icon: Task completed, Achievement!, Setback. Whatever happens together shares one card: the most important news has it, the rest are lines on it. A finished stage goes straight to its party. Nothing is shown twice. One exception, wished for by the owner: once per stage a good result is followed by a card that offers the grant, until it is taken. It waits for a later result if other news is in line.
28. **Colors mean one thing.** Hype is orange, risk is red, money coming in is green, costs are black.
29. **Money is short, and exact where it is close.** Amounts use K and M with three digits: $35K, $1.65M, $16.5M. The books, the end of the runway and every "not enough" message show the full amount, so nobody sees $1.3M next to a $1.3M price and is refused. `Say.usd` is short, `Say.full` is exact.

## Costs

33. **No surprise costs.** Every price is the full amount of that tap, shown before it: on the option, on the person and again as the total on the button. Never "more than" something the player has not seen, never "or so". The only rate in the game is pay by the hour, for employees and the lease (the owner, 26 December 2026). It always says "an hour", and the run rate per day stands on the same screen before the tap. If it is too expensive, the option says so before it is picked.
34. **Nothing is paid twice.** Employees work on every step without another price. A contract is for one step, and every place that offers one says which.
35. **Help never leaves the player worse off than alone.** After any hire or contract the game allows, the founder can still do the next step. When the money runs out, only the team is lost. `app/check.js` tries everybody in every step and compares each price with what is charged. `tools/play/lib.js` reads the prices off the screens while it plays.

## Who owns the company

39. **Shares show once an investor has said yes, not before.** From then on the founder's part stands at HQ under the company sign and on the founder page with the cap table. An offer names three numbers before the signature: you get, they get, you keep. Everybody who takes a part says so first, also employees and the stock market. The cap table says only why it matters: below 50% you lose control, and then the board can fire you if hype gets low or risk gets high.

## The way back

36. **Nobody leaves by accident, and every page has a way back at the bottom.** `show()` draws it: “Back to work” alone, or a small “Back” left of the main button. Pages that need an answer have none. The sign-up page has only Cancel, the code page only Back. ‹, the button and the phone’s back button do the same: they lead to the page the player came from, otherwise to the tab below. At HQ the phone’s back button first says that the next press leaves. A small game that has started waits and asks. The start page never holds anybody.

## How much text

38. **Short enough to be read.** Players close a result card after about 6 seconds and tap on a decision after about 11. `app/check.js` counts the words for every drug.
    - A decision asks one question. The background is behind the “i”, so the question and the options must make sense without it. Every option has its own icon on the right, and no second icon, its name, the price as a tag and one line of 9 words at most. “Ask someone about this” appears under the option that is picked.
    - A result card has a title, one text and the “In real life” line. The one text says what the choice was worth and carries the joke, 30 words at most. A tick or a cross shows which it was. A weak choice has its own joke (`x` in the story files) where the usual one would not fit.

## Before the company exists

31. **Never add a step before the company is founded.** Somebody who opens the game sees one page with one button that starts a company. No question, choice, extra screen or intro in front of it, also not as a test. A test of that page changes its words, its picture or its look. A change that adds a tap before the company is wrong even if it is fun.
32. **Light or dark changes the look and nothing else.** Rules, texts, saved companies and the records of play are the same in both. Pixel is the only style. The player chooses light or dark in settings. Before the company exists, the same gear opens a small menu that shows itself once on each of the first two screens, never covers the start button and never asks for a tap. A link can set where it starts (`?theme=dark`). Old links with `?style=` open Pixel. The player’s own choice wins over the link.
33. **A step shows what it must have, then who saves time, then who cuts the risk.** Must have: what it uses up, one piece of equipment from stage 2 on, and a small team, each marked "Required" in quiet small text. All of it is picked from the start, also equipment the company does not own yet: starting the step buys it. What the company has is shown as "Yours" or "Free". Missing people are hired with a button on the team card, and the player comes back to the step. The two lists below are optional and paid once, for this step. Each has at most three rows, small, medium and big: more money, more effect. At least one row of the page is a freelancer with a funny name. A firm has an object or a building as its picture, never a person, and its kind is written out: "Contract research organization (CRO)". One row does one thing. The button at the bottom is only for the final decision. It names the full price and stays inactive until everything required is there, with one line that says what is missing. Above it stand the time, the risk and the money in hand, as icons with their numbers. The cost is not repeated there. A tap on a row never spends money. Every cost has a plain name ("Animals and lab tests", never "study"). No second list of costs, no tabs for in-house and outsourced. Equipment comes with somebody who runs it, costs money every hour and can be sold. In both lists a row has only the name, one short description, the effect and the price. What they do in detail (`does`) stands on their own page, which opens from the map. Nobody is selected in advance on the page with job offers, and after hiring the player is back on the page of the step at once.

**Picture files.** Browsers keep everything in `app/assets` for a day under the same address. The two files with the faces carry a number made from their content (`SHEETS` in app/data.js, written by `tools/build-data.js`), so new faces show at once. Whoever changes another picture there gives it a new file name. On 25 December 2026 the new investors were blank for everybody who had played before, for this reason.
