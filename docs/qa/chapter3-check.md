# Chapter 3 playthrough check

Tested the game at `1e5ea37` in a fresh Chromium profile with mobile touch input. See [Duo QA](../DUO-QA.md) for commands. These tests move the player between stations and explicitly render selected frames to reduce software GPU load. They exercise prompts, choices and save state. They cannot measure sustained frame rate, physical device usability or a continuous walk between stations.

## Cinematic gaps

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
