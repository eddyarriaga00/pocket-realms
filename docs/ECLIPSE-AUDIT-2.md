# Pocket Realms · Ten priorities after the woodland update

26 December 2026 · Eclipse v3.8.11 · [First development review](DEVELOPMENT-REVIEW.md)

**Start with the Gate break.** Imagine reaching the ford after giving up the bridge. A porter recognizes you. He has been taking the long road with the clinic cart. Now a pack is moving down that road. You can help, warn him, or keep walking. When you come back, his account of that evening depends on what he actually saw.

The opening example was the original pitch. The first implementation is described below. Checks use isolated saves. The ten priorities are ranked by their effect on the player, with a way to verify each one.

## 1. Give a Gate break a place, a witness and a consequence

[The raid code](../js/game.js) announces a pack in the wilds and rewards a nearby player after a win. Compare that with [The Split Pine](../js/eclipse/term.js), where a shield has a history and someone wants to see it. Put the nearest threatened landmark and a local voice in the warning. Let someone acknowledge a rescue, an attempted intervention or a road that had to close. Keep the event optional.

**Check** · Walk away, help, arrive late and reload just after victory. The cart route must respect the saved bridge choice. No repeated payout, invented blame, collision with the Aetheris assignment or forced return to the main quest. Use [branching and rejoining](https://www.inklestudios.com/inklewriter/) to keep the next quest playable.

### Delivered in 3.8.12 · Road watch

In Standard free roam from age twelve on the first island, ask Bram, Kaji, Ilsa, Pell, Mei or Nettle to stand watch. A midday alarm can also find you. One watch per day. The Tasks page can mark shelter or the fight. A signal moves the keeper under cover. The travelers’ fate is conveyed through the keeper and journal. There is no physical cart escort in this pass.

* Signal only and the travelers shelter while freight waits. A living player earns 20 base XP.
* Fight beyond the ward and help finish all three waves nearby for 60 base XP, 25 mon and a tonic. The two rewards do not stack.
* A failed defense and a missed alarm are recorded separately. Neither erases earlier aid. Local complaints still take precedence.
* An assisted district gets one permanent relief vote, separate from its construction project. Bridgewrights add supplies and 30 seconds to future local watches. Hearthkeepers improve local trade terms and relay a signal from the fight. Both affect guild influence. Patronage, complaints and funding retain their existing rules.
* Bram’s cart can come up with Daniel at thirteen. Bram, Pell and Nettle can refer to past aid in the first term. No missing choices are inferred for later starts.

[Outcome tests](../tools/road-watch.mjs) exercise six posts, guild benefits, claims and story callbacks. [WebKit checks](../tools/road-watch.cjs) tap through the two relief paths, reload an unfinished wave, fast-forward the fight through the damage handler, and verify a new alarm the following day. Run with the same BASE, WEBKIT and NODE_PATH as the other mobile checks.

## 2. Smooth the last seconds before play

[Forest startup](../tools/forest-boot.cjs) recorded a 159 ms gap at 85% on a fresh start and 182 ms at 94% on resume. These are gaps between frames in one local run. Their cause still needs profiling. Add timing marks around asset decoding, scene assembly, shader preparation and the first visible draw before splitting any work.

**Check** · Compare five cold and five resumed loads of the same save. Report the slowest interval, time to input and missing objects on the opening frame. Aim to bring each stall below 100 ms without extending the wait or dropping visual detail. Follow [long task guidance](https://web.dev/articles/optimize-long-tasks).

### Delivered in 3.8.13 · Loading and returning

The terrain now accumulates its lighting normals directly from height samples. [The comparison test](../tools/terrain-normals.mjs) checks the result against the original Three.js triangle order, down to each Float32 bit. The world keeps its original geometry, materials, resolution and effects. The renderer schedules linking separately from populating the scene, prepares [texture uploads](https://threejs.org/docs/pages/WebGLRenderer.html#initTexture) and shader validation in small batches, then prepares equipment thumbnails during the existing fade.

The opening ink Chronicle now prepares the south meadow from the gameplay camera while its pages are up. The storm's 3D Chronicle retains exclusive use of the canvas. After a tab returns via [pageshow](https://developer.mozilla.org/en-US/docs/Web/API/Window/pageshow_event) or visibility change, a single new frame replaces the prior request. This avoids waiting for the watchdog when WebKit drops that request.

| Age 12 test | Median longest gap, ms | Worst gap, ms | Median tap to first story input, ms |
| --- | ---: | ---: | ---: |
| Fresh | 117 → 88 | 131 → 101 | 2,111 → 1,925 |
| Resume | 160 → 81 | 176 → 88 | 2,270 → 2,116 |

Local mobile WebKit, bff75f0 → this release. Five isolated browser launches per build. Each started at the age-twelve prologue, advanced one line and reloaded the same save. Run `WIDTH=435 HEIGHT=640 node tools/forest-boot.cjs "$BASE"` with the test environment, alternating 435×640, 640×435, 390×844, 435×640 and 640×435 at DPR 1. Frame gaps include page startup. The tap is the final selection or Continue. Timing varies with concurrent work and the GPU. These measurements do not predict a specific phone's frame rate.

[The Duo opening test](../tools/duo-opening.cjs) uses both orientations at DPR 2. It checks the seven-year-old hero and terrain, reloads mid-Chronicle, skips into the meadow, drops a scheduled callback, delivers overlapping resume events and restores a lost graphics context where supported. Run `node tools/duo-opening.cjs` with BASE set. Optional SHOTS points to an existing screenshot directory.

## 3. Put a short memory of the last decision in the field guide

[The guide](../js/eclipse/field-guide.js) explains the next action. A returning player may need to know why Daniel is walking the long way. Give them one optional sentence drawn from the last confirmed choice. For an older starting age, describe the situation without attributing a choice to the player.

**Check** · Save on each bank, wander away, skip a conversation and return. Repeat with direct starts at twelve and sixteen and a save missing optional history. No spoilers or extra HUD panels. See [guidance on narrative summaries](https://gameaccessibilityguidelines.com/if-using-a-long-overarching-narrative-provide-summaries-of-progress/).

### Delivered in 3.8.14 · Where I left off

Open **Pause → Field guide → Where I left off** or **Settings → Help → Field guide**. The optional sentence reads the current journey when the menu opens. It uses the story sequence and chapter-specific answers already stored in the slot. It does not write saves, replay rewards or run in the frame loop. If the answer is missing, a short note can explain the situation. This is a chapter reminder, not a chronological record of side errands.

- [Field guide checks](../tools/field-guide.mjs) cover the early years, both crossings, family, exam, Aetheris, shortcut presets, old completion flags and unknown answers.
- In [crossing-return](../tools/crossing-return.cjs), choose either route, advance quickly or reload mid-conversation, support Daniel at the lamp, walk away and return after a reload. Both branches retained the right account and gesture.
- [Age starts](../tools/duo-ages.cjs) and [returning slots](../tools/field-guide.cjs) cover unplayed years, a handle carved for Leo, a saved map pin, larger text and both Duo layouts. [First term](../tools/term-guide.cjs) checks the guide in Help, assignment targets and pinning a side task.
- Local mobile WebKit with synthetic slots, 435 × 640 and 640 × 435. During movement and combat in rain, 120 frames per layout at DPR 1 measured 17 ms median, 19 ms p95 and 24/23 ms maximum with the same quality settings. Physical phone performance remains unverified.

## 4. Give each household a different version of what happened

[The conversation bank](../js/eclipse/voices.js) contains five small stories for each of 29 voices. Preserve the saved order. Add follow-ups that distinguish what Elena saw, what Lily heard later and what a stranger could reasonably know. Use [Arlen relationships](../js/eclipse/arlen-bonds.js) to let trust affect a concrete offer, such as who asks for help first.

**Check** · Compare the same conversation after a rescue, a refusal and no encounter. Skip through the response, reload and revisit. The offered action must match the witness and the player should earn credit once. Use [branch testing](https://www.inklestudios.com/inklewriter/) to verify the paths meet again.

### Delivered in 3.8.15 · What the river carried

Ask about **The old crossing**. Elena and Daniel were there. Their children have their own memories of the aftermath. Six road users know the route. Telling one what you cut leaves that account with the listener. The six road keepers can also answer **How are you?** about a watch at their post.

During the Arlen years, **Visit → The clinic run** at the washhouse or Chat with the person asking. The rescue or actual aid to the clinic cart makes it available. Positive advice and personal trust determine who asks first. A strained relationship takes someone out of consideration. With two points of trust they hand over medicine, otherwise linen. **Another time** leaves it open. Saying no ends the offer for this journey. Meet them at the well before the farewell supper. Only a successful delivery awards trust. The farewell calls back to it within the existing scene.

- [Branch coverage](../tools/ward-memory.mjs) exercises both cuts, five requesters, skipped years, personal disclosures, broken trust, missed alarms, reloads and one-time credit.
- [Duo playthrough](../tools/ward-memory.cjs) checks the washhouse, Chat, returning to the well, declining and interruptions in disposable existing slots. [Road users](../tools/crossing-witness.cjs) checks Bram and Ilsa across a reload and rotation.
- Conversation indices and graphics settings remain unchanged. Tests use desktop WebKit in mobile mode. A physical device remains unverified.

## 5. Carry physical gestures across interruptions

[The crossing tests](../tools/crossing-return.cjs) already distinguish a hand on the shoulder from the song choice. Both passed. Sample the frames immediately around a pause, fast advance and orientation change too. Check the hand, strap and flask through the whole motion, especially as control returns.

**Check** · Record contact over time in both orientations. Keep the hand close only on the intended branch. Background the game mid-gesture and resume without skipping to the end, repeating sound or drawing a weapon. Use the [page visibility lifecycle](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).

## 6. Make the road feel different in bad weather

The new woodland materials react to rain and frost. The next useful contrast is between a wet doorstep and the boards protected by the porch. Check the cottage, well, Arlen yard and infirmary together. Use [the landmark material probe](../tools/landmark-maps.cjs) to locate shared materials before changing them. A low count of oak textures alone is no reason to add wood to stone.

**Check** · Compare dry, storm and thaw views from the same position. Shelter should remain visible, the red thread should stay readable and moving the camera should never move the grain. Preserve the existing batches and check [texture color spaces](https://threejs.org/manual/pages/color-management.html).

## 7. Let wildlife remember a safe spot

[The new hare rig](../js/r3d/companions.js) can lower its head, listen and bound. Give wild animals a nearby patch of cover to return to when the road is quiet. Keep pets, wild animals and the scripted shore encounter separate. Avoid adding work for distant animals on every frame.

**Check** · Approach slowly, sprint past, wait and revisit. No running into the crossing, entering a cutscene or replacing the story hare. Compare active actor counts and draw calls with [the model study](../tools/woodland-study.cjs). Consider [instancing](https://threejs.org/docs/pages/InstancedMesh.html) for repeated static cover.

## 8. Check real phone heat and sustained combat

[The short frame test](../tools/duo-frames.cjs) uses a pixel ratio of one. A dense display and a warm device can behave differently. Test the storm, the hunter chase and the school crowd for fifteen minutes on a phone, with the same graphics settings. Record [frame budget](../js/r3d/frame-budget.js) changes separately.

**Check** · Compare the opening and final minutes for frame time, stalls, drawing-buffer dimensions and lost contexts. Repeat after rotating. Count hidden reductions in quality as a failed comparison. See [WebGL performance practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).

## 9. Show what is actually recoverable

The persistence request in [game startup](../js/game.js) catches errors silently. A local checkpoint, [a browser backup](../js/vault.js) and a file the player exported protect against different problems. Put the last successful backup and any actionable failure in Journeys. Keep the small in-game save indicator quiet.

**Check** · In a disposable profile deny persistence, simulate a failed write, then restore a Standard export into an empty slot. Do not overwrite another journey or offer forbidden Hardcore recovery. Verify the status with the keyboard open using [VisualViewport](https://developer.mozilla.org/en-US/docs/Web/API/VisualViewport) and distinguish [persistent storage](https://web.dev/articles/persistent-storage) from an external copy.

## 10. Finish isolating Classic dependencies

The first review removed 18 scripts from campaign loading. [Game startup](../js/game.js) still imports and initializes Metro and Empire. Their presence in the source does not establish that a player can see a city. Trace every consumer before moving more code out of the campaign. Keep shared save fields round-trippable.

**Check** · Compare the script list and transferred bytes. Use [edition switching tests](../tools/edition-launch.cjs) for Eclipse → Classic → Eclipse, failed downloads and legacy recovery. Verify coordinates, inventory and quest history. Follow [module loading guidance](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules).

## What was verified in this release

The woodland pass changes ground color near roots and rocks, leaf lighting, wet bark and stone, stream glints, bank stones, the collapsed ford, coastal light and the common hare. The shore story keeps its own actor. The save format and Hardcore rules are unchanged.

| Local WebKit run | Median before → after | 95th percentile before → after | Longest after |
| --- | --- | --- | --- |
| 435 × 640 | 17 → 16.5 ms | 20 → 20 ms | 25 ms |
| 640 × 435 | 17 → 17 ms | 19 → 19 ms | 24 ms |

120 frame intervals per orientation in the rain, with movement and attacks. These short samples showed no interval over 50 ms. Camera paths and actor timing varied slightly. They cannot establish a speed increase or sustained performance on a physical phone.

The repository suite passed 57/57. Selected WebKit checks covered the crickets, the shore and detour, both ford outcomes, combat, restored journeys, first-term choices, weather, viewport coverage and model poses. The detour test had moved the player during a scripted hop. It now clears motion when placing the test character. These checks cover specific paths and synthetic saves. They do not cover every possible playthrough.
