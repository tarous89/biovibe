# Graphics standards

Every picture in the game meets these eight standards. The owner asked for them on 25 December 2026: one standard for graphics, and every single piece meets it.

The game has three styles (Pixel, Your eyes, From above), each in light and dark. The two 3D styles share all pictures except the room at headquarters.

## The standards

1. **Two versions, one drawing.** Every picture exists in pixels and in 3D, and shows the same thing in both. A smoothed or enlarged pixel picture is not a 3D version.
2. **One style on a screen.** In Pixel: hard edges, whole pixels, the ink outline `#172e47`, Jersey 15 letters. In 3D: round shapes, light from the upper left, a thin dark teal rim, a soft shadow, Nunito letters, and never a visible pixel. Shared cards are always pixel, because they are the brand.
3. **Contrast is measured.** Against the surface it really stands on, in light and in dark:

   | What | At least |
   | --- | --- |
   | Text | 4.5 to 1 |
   | Big text (24 px, or 18.5 px bold) and switched off controls | 3 to 1 |
   | Outline of a pixel icon | 3 to 1 |
   | 3D icon | 3 to 1 along 45% of its outline, or on a third of its area |
   | Letters inside a picture | 3 to 1 |

4. **Dark lines need a light edge on dark surfaces.** Pixel icons switch their outer line to `#c3d4f2`, choice pictures get a glow of that color. The surface decides, not the theme: a yellow button in the dark theme still carries the icon with the dark line.
5. **The surroundings change with the theme, the things do not.** At night the ground of a small game becomes dark. What the player taps, catches or avoids keeps its color. Red is red in both themes, and the instruction card can say “the red bars”.
6. **Scenes carry their own background**, so they look the same in light and in dark. Rooms behind small games have a day and a night picture.
7. **Color is never the only sign.** Right and wrong also have ✓ and ✕, a movement or a word.
8. **Nothing is cut off or overlaps** at 390 × 800 and 320 × 568.

## Where each kind of picture comes from

| Pictures | Pixel | 3D |
| --- | --- | --- |
| 30 icons | drawn in `app/art.js` | `3d-icons.webp`, made by `node tools/look3d/build.js icons` |
| 86 people and animals | `actors.webp`, `actors2.webp` | `3d-act0…85.webp` in scenes, made by `node tools/look3d/build.js acts`, and `3d-who0…85.webp` as portraits, from the same figures (`tools/room3d/cast.js`) |
| Small people (twins, badges, the door) | drawn in `app/art.js` | `3d-people.webp`, four layers, `node tools/look3d/build.js people` |
| 98 scenes and 29 choice pictures | `app/stage.js`, `app/gags.js` | the same code with soft tools (`softNow`), 3D people, icons and rooms |
| 4 rooms of small games | `attic`, `pitch`, `conference`, `lab` | `3d-<room>.webp` and `3d-<room>-n.webp`, `node tools/look3d/build.js attic` and so on |
| Canvas games | `paint()` in `app/games.js` | the same tools: `box`, `ball`, `pic`, `face`, `text` |
| Everything else on a page | `app/style.css` | `.s3d` in `app/themes.hand.css` |

## Adding a picture

- **Icon:** draw it in `app/art.js`, add its name to `NAMES3D` and its model to `tools/look3d/art3d.js`, build the sheet, and change `background-size` and the divisor in the `.s3d .ico` rule.
- **Scene:** use only the tools of the kit (`B`, `R`, `O`, `L`, `T`, `tag`, `icon`, `A`, `room`). They draw both versions. Do not call the canvas directly for blocks or text.
- **Canvas game:** put every color of the surroundings through `sh()` and lines on the ground through `line()`. `text()` picks dark or light letters by itself and reports what stays below 4.5 to 1.
- **Surface:** give it a plain `background`. `tools/build-themes.py` then decides whether its text and icons are the dark or the light ones.

## The checks

| Command | What it finds |
| --- | --- |
| `node app/scenes.js` | a picture without a 3D version, a game without an instruction card, a card that is too long |
| `node tools/play/contrast.js [w h]` | text and icons below the standard, titles that overlap, cards that are too tall, in every small game in four looks |
| `node tools/play/pictures.js <look>` | letters inside pictures that are hard to read. It also makes a sheet with every picture: look at it |
| `sh tools/play/run.sh`, also with `LOOK=…` | the same contrast rules on every other screen and on all cards |
| `node tools/play/looks.js` | nothing by itself: it photographs every small game in four looks, to be looked at |
