# Chapter 3 playthrough check

Tested the game at `1e5ea37` in a fresh Chromium profile with mobile touch input. See [Duo QA](../DUO-QA.md) for commands. These tests move the player between stations and explicitly render selected frames to reduce software GPU load. They exercise prompts, choices and save state. They cannot measure sustained frame rate, physical device usability or a continuous walk between stations.

## Original cinematic gaps

| Scene | Capture and finding | What to check after staging |
| --- | --- | --- |
| Promise at the well | [Daniel](ch3-daniel.jpg) remains standing next to the well while the narration says he sits on the rim. | Stage a seated pose and frame the rim and his face together. |
| Last meal | [Lily and the letter](ch3-meal.jpg) shows the letter on the table. The letter is built into the table mesh in `makeSupper` and never turns over. | Separate the letter, animate the flip and reveal all five names. |
| School register | [Bookshelf](ch3-register.jpg) shows closed books while the player reads the admission list. | Show the open register and the player following the entries. |
| At the well | [Well](ch3-well.jpg) shows bright water. The two shadows and a hand taking the handle are missing from this view. | Frame the suspended bucket, show the grip, and keep the shadows readable when the player works the winch. |
| First field report | [Cuff route](ch3-sen-cuff.jpg) frames Sen with empty hands while the text describes winding thread around a watch. | Show the thread winding and the hands reversing. The [paper route](ch3-sen-paper.jpg) also lacks a readable watch. Its hands must stay stopped. |

The interactive dials, evidence controls and archive pursuit are separate from these world shots. A successful interaction does not establish that the corresponding physical action is visible.

## Results

- The continuous paper route earned 99/100 at the exam, completed the household departure, entered the hall, aligned three pins, took the glass oath, followed the clues and reached the archive. Reloading after the escape restored the decision. Sen accepted the report and the campaign set both college and completion flags.
- A separate run starting at the gate cut the cuff and also reached the city register.
- Isolated pursuit tests passed capture, pause, retry and escape at widths 320, 435, 594 and 951. The fieldwork tests passed at those widths as well.
- The exam logic suite passed 18 routes. Only the successful exam route above was played through to the register in this check.
- The separate first-term test passed all seven interactions for both the lamp and well records, including a reload after registration.

## Follow-up on the five shots

- [Daniel at the well](ch3-rim-after.jpg) settles onto the rim as he speaks.
- Lily [turns the letter](ch3-turn-after.jpg) and the camera moves in on [five signatures](ch3-names-after.jpg).
- The [school register](ch3-register-after.jpg) opens in front of the shelf. A ribbon tracks down to the player's name. The other entries are illustrative.
- [The well](ch3-well-after.jpg) stays in frame while the player reaches for the handle. Two shadows fall on the water.
- Sen's [cuff route](ch3-cuff-after.jpg) winds thread around the watch and reverses its hands. The [paper route](ch3-paper-after.jpg) leaves it stopped.

Run with the game served on port 8175 and Playwright installed.

```sh
SHOTS=1 node tools/settlement-touch.cjs --chapter3
SHOTS=1 node tools/settlement-touch.cjs --chapter3 --paper
```

The capture checks sample specific scene times. Review the images for hand placement and framing, especially on a phone. The automated checks cover scene state and prop visibility, not finger contact throughout the motion.

## The seventh shadow

Open the compass in Aetheris to inspect the [hall plan](ch3-hall-plan.jpg). Read either register and compare the witness account at any desk. Check the bearings on the plan as you turn the brass sun. After the oath, leave through the south door.

The [field book](ch3-field-book.jpg) follows the post, well, lane and arch. An optional investigation opens after the oath. Sort the linen at the washhouse and read the intake book in the infirmary, in either order. The [two slips](ch3-slips.jpg) give you a choice about what Sen receives. The decision changes Sen’s report dialogue and Pell’s later conversation. Earlier visits to the same furniture don't resolve this investigation.

### Checks

- Run `node tools/college.mjs` for the two evidence orders, both decisions, archive branches, chalk endpoints and hall progression.
- With the game served on port 8175, run `node tools/college-map.cjs` in Chromium and `WEBKIT=1 node tools/college-map.cjs` in WebKit. This opens each map at four sizes and tests the label buttons.
- Run `SHOTS=1 node tools/settlement-touch.cjs --college --slips` for the infirmary-first, copied-stitch and cut-cuff route. Use `--college --paper` for the direct route. The runner moves between stations and taps the game controls. It doesn't measure performance on phone hardware.
