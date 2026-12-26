# Graphics standards

Every picture in the game meets these seven standards. The owner asked for them on 25 December 2026: one standard for graphics, and every single piece meets it.

The game has one style, Pixel, in light and dark. There were two 3D styles as well. The owner retired them on 25 December 2026 ([why](DECISIONS.md), [numbers](GROWTH.md)). **Design and draw for Pixel only.**

## The standards

1. **Pixel art everywhere.** Hard edges, whole pixels, the ink outline `#172e47`, Jersey 15 letters. No smoothed, rendered or 3D pictures. Shared cards look the same, because they are the brand.
2. **Contrast is measured.** Against the surface it really stands on, in light and in dark:

   | What | At least |
   | --- | --- |
   | Text | 4.5 to 1 |
   | Big text (24 px, or 18.5 px bold) and switched off controls | 3 to 1 |
   | Outline of an icon | 3 to 1 |
   | Letters inside a picture | 3 to 1 |

3. **Dark lines need a light edge on dark surfaces.** Icons switch their outer line to `#c3d4f2`, choice pictures get a glow of that color. The surface decides, not the theme: a yellow button in the dark theme still carries the icon with the dark line.
4. **The surroundings change with the theme, the things do not.** At night the ground of a small game becomes dark. What the player taps, catches or avoids keeps its color. Red is red in both themes, and the instruction card can say “the red bars”.
5. **Scenes carry their own background**, so they look the same in light and in dark.
6. **Color is never the only sign.** Right and wrong also have ✓ and ✕, a movement or a word.
7. **Nothing is cut off or overlaps** at 390 × 800 and 320 × 568.

## Where each kind of picture comes from

| Pictures | Source |
| --- | --- |
| 58 icons | drawn in `app/art.js` |
| 107 people and animals (86 to 106 are the investors and in-laws, drawn by `tools/investors.py`) | `actors.webp`, `actors2.webp`, made by `tools/faces.py` |
| Small people (twins, badges, the door) | drawn in `app/art.js` |
| 98 scenes, 29 choice pictures and 19 big objects for the yard | `app/stage.js`, `app/gags.js` |
| Stills of the start page | `start-*.webp`, made from the scenes by `node tools/build-start.js`. They stand until the game is there and the scene moves |
| Clips of real play on the start page | `start-hire`, `start-decide` and `start-regret`, light and dark, a still and a `-clip` each, filmed by `node tools/build-clips.js`. Film them again after a change to the hiring game, decisions or setback cards |
| Headquarters and the start page | `garage.webp`, at night the same picture under a blue evening (`app/themes.hand.css`) |
| 3 company buildings (120 × 104) and the walls of 8 rooms (176 × 44) | the views at the end of `app/gags.js`, `Stage.view()` |
| The rooms behind the places of the park (195 × 140, every pixel twice as big on a phone 390 wide): 5 for money, 4 conferences, 7 hospitals, 2 agencies, the factory and one for each instrument | `app/inside.js` |
| 16 buildings (104 × 92) and 10 instruments (64 × 56) for the draggable park | `app/places.js` |
| The park behind a building | `park.webp`: `garage.webp` with trees where the garage was |
| 4 rooms of small games | `attic`, `pitch`, `conference`, `lab` |
| Canvas games | `paint()` in `app/games.js` |
| Everything else on a page | `app/style.css` |

## Adding a picture

- **Icon:** draw it in `app/art.js`.
- **Scene:** use the tools of the kit (`B`, `R`, `O`, `L`, `T`, `tag`, `icon`, `A`, `room`). They keep to whole pixels.
- **Canvas game:** put every color of the surroundings through `sh()` and lines on the ground through `line()`. `text()` picks dark or light letters by itself and reports what stays below 4.5 to 1.
- **Surface:** give it a plain `background`. `tools/build-themes.py` then decides whether its text and icons are the dark or the light ones.

## The checks

| Command | What it finds |
| --- | --- |
| `node app/scenes.js` | a scene that breaks, a game without an instruction card, a card that is too long |
| `node tools/play/contrast.js [w h]` | text and icons below the standard, titles that overlap, cards that are too tall, in every small game in light and dark |
| `node tools/play/pictures.js [look]` | letters inside pictures that are hard to read. It also makes a sheet with every picture: look at it |
| `sh tools/play/run.sh`, also with `LOOK='theme=dark'` | the same contrast rules on every other screen and on all cards |
| `node tools/play/looks.js` | nothing by itself: it photographs every small game in light and dark, to be looked at |

## Bringing 3D back

Only if the owner asks. The branch `keep-3d-styles` is the last complete game with 3D: “Your eyes” and “From above”, 86 figures, icons, rooms, the living room at headquarters, the tools that render them (`tools/look3d`, `tools/room3d`) and its own version of this page with the 3D standards.

1. Never merge the branch as it is. It would also bring back old rules, prices and texts.
2. Bring over what the commit “Retire the two 3D styles” took out: `git revert` of that commit on a new branch from `main` is the shortest way. Solve what conflicts by hand.
3. Icons, people, scenes and small games added since then have no 3D version. `app/scenes.js` of that branch lists them.
4. Run every check in the 3D looks before it goes live.
