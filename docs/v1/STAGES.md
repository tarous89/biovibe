# Stages 2 to 10: what each one decides

**Approved on 23 December 2026 and built the same week.** It replaces the older decisions written for one invented disease. The number of decisions per stage stays the same, so timers, costs and the simulation keep working.

Every question is about the player's own technology, target and disease. Every option gets a [style](SETBACKS.md#decisions), an animated scene, a cause for the risk list and an "In real life" line. Every step gets its own game.

| Stage | The big question | Decisions | New in the game |
| --- | --- | --- | --- |
| 2 Discovery | Is the biology real? | **2.1** Which cells prove the target matters? **2.2** How do you search for a drug: screen thousands, start from a known one, or let AI design it? **2.3** Which hit do you keep: strongest, cleanest or easiest to make? **2.4** Who repeats the result? **2.5** One lead, or a backup too? | First setbacks. They name the stage 1 choice behind them. Shortcuts |
| 3 Candidate | Is this a drug? | **3.1** What do you fix first: strength, safety or how it is taken? **3.2** Which disease model do you trust? **3.3** Which molecule gets the name, and when do you file the patent? | Sign-up, running out of money, selling the drug |
| 4 Preclinical | Is it safe enough to try? | **4.1** Which safety studies, and in which species? **4.2** An animal has a strange finding. Repeat, explain or move on? **4.3** What is the first dose in people? | The drug can die. Second drug. AGI |
| 5 CMC | Can you make it twice? | **5.1** Who makes it: big factory, small factory or you? **5.2** Pill, injection or freezer? **5.3** How much do you make before you know it works? | Two stages at the same time |
| 6 Trial filing | Will they let you? | **6.1** Which country first? **6.2** Who may join the trial? **6.3** The agency has questions. Argue, change the plan or wait? | A regulator who remembers what you said |
| 7 Phase I | Is it safe in people? | **7.1** Healthy volunteers or patients? **7.2** How fast do you raise the dose? **7.3** Two people feel sick. Go on, lower the dose or pause? | First people. Their wellbeing comes first |
| 8 Phase II | Does it work? | **8.1** What do you measure? **8.2** Compare with placebo or with today's treatment? **8.3** The result is mixed. Stop, repeat or go on? | The most likely place to lose the drug |
| 9 Phase III | Does it work for everyone? | **9.1** Which countries and how many hospitals? **9.2** Do you look at the data early? **9.3** Which claim can you defend? | Biggest bills, longest waits |
| 10 Approval | Does anyone get it? | **10.1** File now or wait for more data? **10.2** The inspector finds a mistake. Fix it, explain it or look for more? **10.3** Which label and which price? | All endings |

Earlier choices return. The disease from 1.2 sets who can join in 6.2 and what is measured in 8.1. The patients asked in 1.3 make 7.1 faster. The backup from 2.5 decides how much a dead drug hurts.

## Order of building

**Owner's decision, 23 December 2026:** build the full game end to end with full content and logic. Accounts and Stripe come later. Pushing to `main` deploys to Render.

1. **Stages 2 and 3**, with setbacks, shortcuts and running out of money. This tests whether risk feels fair.
2. **Server and a real test inside X** on iPhone and Android. Sharing is the main way people find the game, so it cannot wait until the end.
3. **Stages 4 to 6**, with dead drugs, two stages at once and AGI.
4. **Stages 7 to 10**, with all endings.
5. **One pass over graphics, animation and sound** for the whole game.
6. **Store, rankings, expert check, launch.**

## Graphics later

Rules, texts and pictures are separate, so any scene can be redrawn later without touching the game. Three things are decided before stage 4, because changing them later means redoing every scene: the size and style of characters, the shape of a card picture, and how much motion an ordinary phone can handle. Until the final pass, each new card gets one clear joke and simple motion.
