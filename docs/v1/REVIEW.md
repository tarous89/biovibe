# Build order

The launch is the full game. It is built in the order below so that you can play and correct each part early. Accounts, data and saves are real from the first build, because they are hard to add later and because the data starts the learning.

Each checkpoint has a playable link, a test clock, a way to force any event, and a short list of what changed. You mark items **Keep**, **Change** or **Defer**. Work that depends on a checkpoint starts after you accept it.

Run `python3 docs/v1/build_review.py` for an interactive sheet with these steps, the team calculator and the packs.

## 1 · First playable

| Checkpoint | You get | Look at | Accepted when |
| --- | --- | --- | --- |
| 1A · Opens anywhere | The garage, guest start, one job, one shared card, opened from a real X post | Loading, look inside X, card picture | On real iPhones and Android phones inside X's browser: the game opens, saves, survives closing, opens the share draft, shows the picture, and completes X and email sign-in. |
| 1B · Stage 1 | All of stage 1 with founding, first round, reports, hiring, everyday events and full recording | The first five minutes | A new player finishes stage 1 in 5 to 8 minutes including reading. Every tap appears in the data. No screen waits for the network. |
| 1C · Trouble | Stages 2 and 3 with setbacks, a shortcut, sign-up and running out of money | Tension, fairness, humor | Each setback size can be forced and recovered from. Closing the phone overnight costs nothing. Guest progress survives sign-up. |

## 2 · Look and feel

| Checkpoint | You get | Look at | Accepted when |
| --- | --- | --- | --- |
| 2A · Screens | Every screen as a working grey layout | Clarity, number of taps | Works at 320, 390 and 430 px, with large text and a screen reader. |
| 2B · Art | One finished scene, one setback, one character set | Style before mass production | You approve the style. |
| 2C · Cards and motion | Six share layouts, HQ growth, animations, sound | Is it funny without the game? | Five people who have not played understand and laugh at the pictures alone. |

## 3 · The whole game

| Checkpoint | You get | Look at | Accepted when |
| --- | --- | --- | --- |
| 3A · Stages 4–6 | Two tracks, dead drugs, second drug, AGI | Decisions under pressure | A company can lose a drug, restart and reach stage 6. |
| 3B · Stages 7–10 | Clinic, approval, all endings | Long waits, late money | A full free run and a Theranope ending both work with the test clock. |
| 3C · Content and balance | Three drug stories, all questions, 250 cards | Humor and accuracy | A drug development expert checks every fact. The simulation meets its targets. |

## 4 · Launch

| Checkpoint | You get | Look at | Accepted when |
| --- | --- | --- | --- |
| 4A · Accounts | Google sign-in, recovery, export, deletion, two devices | Nothing gets lost | One account keeps one company on every device. |
| 4B · Store | Stripe with four packs and the country limit | Clear prices | Delayed, repeated, refunded and disputed payments all settle correctly. EU cards are refused. |
| 4C · Rankings and experiments | Two boards, publishing tools, dashboards, weekly report | Control without code | You change a price, a wait and a joke yourself and roll them back. |
| 4D · Launch review | Closed test on real phones | Everything | Restore from backup works, alerts work, the legal checks are done, and a full free run finishes. |

## After 1B

Give the stage 1 build to a small group and watch before finishing 1C. The questions are simple: do they finish, do they laugh, do they share, and do they want stage 2? Use the answers to adjust the plan above, not to shrink the launch.

## Start early

X and Google developer accounts, Stripe approval for selling game cash, the domain, the trademark check, and the privacy and terms review all take time. Start them during step 1.

## Decision record

| Checkpoint | Link | Keep | Change | Defer | Status |
| --- | --- | --- | --- | --- | --- |
| Scope, revision 2 | This folder | All | | | Approved 23 December 2026 |
| 1B, first version | [app](../../app/README.md) | | | | Ready to play. Results are still calculated in the browser. |
| 1A | Pending | | | | Needs domain, hosting and developer accounts |
| Full game | [server guide](../../server/README.md) | | | | Built and tested on a test server. Waits for Render access to go live |
