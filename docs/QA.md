# Pocket Realms QA

Baseline commit 6124d07. Work on codex/realms-qa. Record the reproduction, change, tests and gaps for each pass. Use disposable browser profiles for save tests.

## Reproduce the smoke test

From the repository root, run `python3 -m http.server 8100 --bind 127.0.0.1`. In another terminal with Playwright available, run `node tools/smoke.cjs`. Set CHROMIUM to a local Chromium executable if needed. Software WebGL can take several minutes.

The test seeds a sibling cache and an old Realms cache, registers the worker explicitly on localhost, retrieves release data offline, then opens the 360 × 640 touch UI with the cinematic skipped. It checks the version, all six portraits and entry into play. This covers one cached resource. A complete offline reload requires separate testing.

## First pass

- The decorative particle container occupied a grid row, pushing the loading title down. Take it out of flow and scale the title on narrow displays. Checked static layout at 320 × 568, 360 × 640, 568 × 320 and 1280 × 720.
- The picker showed identical temporary models while VRMs loaded. Use initials until each model resolves. Draw each loaded portrait once. Removed the two hidden canvas draws and periodic portrait refresh. Frame rate remains to be measured.
- Restrict cache cleanup and fallback to Realms. Pocket City, Pocket Soccer and Pocket Survival also delete unrelated caches on activation in their current main branches. Updates there can still evict Realms data on a shared origin. No sibling projects changed.

## Remaining passes in priority order

1. Save and resume, slot isolation, malformed data, import and export, background and reload.
2. Title, help and settings, keyboard, touch, orientation and short screens. Check long names and reduced motion.
3. First quest, dialogue, movement, inventory, crafting, survival, death and respawn.
4. Floor transitions, progression, rewards, economy, achievements and daily reset.
5. Travel, rides, vehicle exits, minigames and interrupted activities.
6. Multiple tabs, online and offline transitions, complete cached launch and update behavior.
7. Measure startup and frame times, memory across repeated scene changes and slow asset failures. Compare against the baseline using identical browser settings.
8. Review landing page and documentation against actual controls and release notes. Format touched code, rerun regressions and record remaining device gaps.

## Save and recovery pass

Run `node --test tools/saves.test.mjs` for the five storage tests. With the same server and Chromium setup as the smoke test, run `node tools/recovery.cjs`. This second browser test holds the 3D module pending to isolate title-screen behavior. It covers corrupt JSON, restoring a Unicode player name, switching to an empty slot and back, and startup when browser storage is blocked.

The WebGL smoke test now creates a journey, reloads to the returning-player screen, checks the name and verifies that an incomplete backup leaves the saved bytes unchanged.

- Fixed the legacy fallback so only slot one inherits a v1 save. Deleting slot one also clears its legacy fallback.
- Validate core player fields and camp coordinates before replacing a slot. Unreadable saves remain available to export or delete. This validation does not cover every nested minigame field.
- Reuse parsed data during startup and apply saved boss stats before inferring cleared floors.
- Warn about failed writes. Blocked storage permits a temporary session with a warning on the title screen.

Next check title controls, settings and short landscape layouts. Later tests should cover returning to active gameplay after a reload, real legacy fixtures, concurrent tabs and restoring advanced quests.

## Title, controls and settings pass

Run `node tools/title.cjs` with the same server, Playwright and CHROMIUM setup. It uses a returning player, a pending renderer and placeholder portrait canvases to exercise the real DOM and keyboard handlers. The WebGL smoke test covers actual model loading separately.

- At 568 × 320 the title overlapped the returning player's name and the bottom action was below the viewport. At 844 × 390 the Help button intercepted Shuffle. The compact landscape layout separates title and player information and places the name and action side by side. The toolbar hides while picking.
- Checked hit targets, title overlap, focus and Escape at 568 × 320, 667 × 375, 844 × 390, 320 × 568, 360 × 640 and 1280 × 720. Physical device keyboards and notches remain untested.
- Dismounting with K previously triggered a 0.7 second dash cooldown. K now controls the board, Shift controls dash and sprint, Q or L triggers Burst, and N opens the journal. Checked journal toggling and left-handed layout and mute persistence after reload.
- Next cover the first quest, dialogue, movement and inventory. Keep the renderer-independent tests separate from visual and frame-rate checks.

## First chapter, movement and inventory pass

Run `node tools/quest.cjs` with the server and Chromium setup above. The test uses the real simulation, save code and DOM with a lightweight renderer stub and skips the initial dive. It places the player in a clearing, spawns three regular slimes in sequence and attacks with J. It then places the player near Ilsa. It does not test natural spawn rates, pathfinding or cinematic camera quality.

- The downtown introduction and Ilsa's offer could appear simultaneously. Wait for the introduction to finish and check the current quest state before greeting. Prevent the backpack and gameplay shortcuts from interrupting story scenes. Space and Enter advance the dialogue, and Escape closes it.
- A lost key release left movement active after focus loss. Clear held keyboard, mouse and touch controls on blur and when hidden.
- At Ilsa's location E could open a food stall instead of handing in the completed chapter. Prioritize ready requests over nearby stalls and benches. Checked acceptance, hand-in, two cooked meals and progress after reload.
- The backpack consumed a tonic at full health and bypassed its cooldown. Reuse the quick-slot checks and save food consumption immediately. Tested full health, a repeated drink and eating the reward.

Next cover crafting, hunger, warmth, death and respawn. Separate follow-ups should verify actual slime defeat credit, controller behavior and cinematic timing on mobile hardware.

## Crafting, survival and recovery pass

Run `node tools/survival.cjs` with the same Playwright, server and CHROMIUM setup. This and the quest test share a renderer stub. The simulation and DOM run normally. The test seeds supplies, moves the player between the cold and the shrine, sets the clock, lowers HP to trigger starvation and places a helper nearby.

- At 95 HP, crafting five bandages consumed ten berries and ten gel. The batch now stops at full health after one bandage. A separate two-tonic batch checks normal ingredient deductions. Blocked camp placement no longer awards crafting experience.
- Reloading at zero HP previously bypassed recovery with 30 HP. New saves preserve the pending choice and hospital fee. On reload, the player can still respawn or request help without a second death or bill. Living players keep their low HP instead of receiving a 30 HP minimum.
- Checked cold damage, warming up at the shrine, starvation, keeping tonics through respawn, recovering materials without gathering credit, and helper revival. Grave pickup and revival save immediately. Backups with malformed grave inventories are rejected.
- At 568 × 320 the respawn button began at y=419. It now sits beside the summary, within the viewport. Checked the two action bounds and reviewed a screenshot.

Next cover floor transitions and progression. Remaining survival cases include a built bed, repeated deaths before a grave pickup, a distant helper blocked by terrain, and real device input.

## Floor transitions and progression pass

Run `node tools/floors.cjs` with the same server and Playwright setup. Add `--webgl` for the rendered Floor 1 to Floor 2 transition. Set FLOOR_SHOT to a PNG path for a screenshot of the gate menu or rendered destination.

- Reproduced a reload on Floor 1 after visiting Floor 3 because the launch URL still specified floor=1. Remove that parameter on travel and preserve other parameters. Save journal entries and new skill flags when the transition finishes.
- Escape left the gate open. The new modal pauses the simulation, blocks gameplay shortcuts, supports Escape and shows the current floor. Checked the four destination buttons and Stay here at 568 × 320.
- The simulation test starts with a sealed gate, seeds individual boss clears, visits all five floors, checks the two Floor 2 skill unlocks and returns to the Floor 1 camp sign after a reload. The WebGL test rendered Ashgrove without context loss. Boss fights and the other three rendered destinations remain untested.
- The Ashgrove screenshot showed crowded touch controls and overlapping player labels at 568 × 320. Check the in-game HUD at short landscape sizes next. Also verify that the tracked quest points to a reachable objective on each floor.

## Landscape HUD and name tags

Run `node tools/hud.cjs` with the Playwright and server setup above. The renderer stub places the player at the gate, then projects characters onto one shared point for a separate canvas test.

- At 568 × 320 the Phone button hit a skill, two party portraits hit Attack and the extra action was at y = −94. Reorganized the top row, moved zoom to the lower corner and grouped nearby actions above the skill buttons. Landscape interface enlargement is capped to fit the available space.
- Checked control bounds and center hit targets at 568 × 320, 667 × 375, 844 × 390 and 915 × 412, in both handedness modes at 85%, 100%, 115% and 130%. These are emulated viewports. Physical notches, gamepads and vehicle-specific controls remain untested.
- Names and speech reserve screen space in three rows near the speaker. Speech has priority. Extra labels are omitted when no row fits. Context actions, portraits, the map and Phone have cached exclusion rectangles.
- Next investigate quest tracking. The rendered Floor 2 scene still showed the Floor 1 slime task with the seeded test progress. Check the objective text and navigation target together, including the parked-car task in mainTarget.

## Quest navigation pass

Run `node tools/navigation.cjs` with the same server, Chromium and Playwright setup. The test starts with an active Chapter 1 request, seeds a floor unlock, and injects hunt candidates and progress to isolate navigation.

- The journal pinned quest IDs while the arrow expected a character ID. The backpack and journal now use quest IDs, persist the selection, and clear it on completion or abandonment. The HUD displays the pinned goal and switches to a return instruction when ready.
- The car task previously fell through to an iron ore search. It now points to the nearest available parked car. Hunt markers ignore dead creatures. Missing targets no longer point at an unrelated story character.
- Off-floor requests route to the gate. The introductory objectives account for floor-specific slimes, hares, ore, cinderite, ember sprites and boss bells. Refresh the map pin, arrow and distance on simulation time instead of counting frames. Removed a duplicate HUD refresh.
- Checked journal pinning, reload, live target selection, a trip to Ashgrove and back, hand-in guidance, backpack unpinning and cinderite targeting. The test checks destination selection, not a walking path around obstacles. Not every request has a spatial target.

Next test actual slime defeat credit, quest progression and rewards without injecting the kill counter. Also check combat input while menus are open.

## Chapter 1 combat and menu input

Run `node tools/input.cjs` and `node tools/quest.cjs` with the server and Chromium setup above. Both use the renderer stub.

- J attacked immediately in the journal. Holding J through dismissal of the journal, backpack, map or phone also triggered combat on resume. Each menu now consumes its own keys and clears held controls, queued actions and charge on entry.
- The input test checks all four menus and interrupts a charge with the backpack. It also simulates disconnecting a controller with A and D-pad right held. Movement must stop without firing a charged attack. Physical controllers and reconnect behavior still need testing.
- The quest test checks one credit per slime, gel loot, the return objective, hand-in and saved rewards without editing the kill count.

Next check shop prices, insufficient funds, repeated purchase inputs and inventory persistence after reload.

## Shop pricing and touch layout

Run `node tools/shop.cjs` with the same Playwright setup. The test uses the renderer stub and opens Ada's catalog at Pell's location to exercise the trade UI without unlocking later floors.

- Repeated essence purchases from Ada at $7 followed by sales at $8 earned $1 per cycle. Discounts also made other essence listings profitable. Keep the resale payout and use it as the minimum purchase price for both display and checkout. Check every catalog at all five standing ranks.
- Verify the Champion rod price, duplicate rod rejection, insufficient pet funds, gel sale and buyback, then reload to check coins and inventory. Buyback history remains session-only by design.
- The 26px icons exceeded their 18px columns. Size the column to the icon and allow item names to wrap. Check Pell's rows for overflow and icon overlap at 320 and 390 CSS pixels.

Next test daily job rollover, reward claims and persistence across midnight.

## Daily commissions

Run `node --test tools/daily.test.mjs` with Node 24 and `node tools/daily.cjs` with the Chromium setup above. These cover phone commissions, separate from the repeating job board.

- A reload during the 1.6-second relic delay could leave the bonus marked paid without granting the relic. Grant it immediately and delay only the banner. The Daily screen now lists Star Glass and the relic.
- Save each fresh list with its starting counters. The simulated local clock crosses midnight and verifies four distinct tasks with no retroactive payout.
- Replace an impossible Sky Shard task when the starting count already covers the Floor 1 collection. Keep the original task if the player just collected the last shard. Outside Floor 1, defer the check until the shard total is available.
- The browser test seeds completion counters with the renderer stub, checks the saved relic before reload, then opens the 320 × 568 Daily screen. The unit test checks $340, 210 XP, 140 Star Glass and one relic across repeated ticks and reload. Real completion of each activity and a full relic bag remain untested.

Next check the repeating Agency job board, delivery costs, replacement jobs and rewards after reload.

## Agency job board

Run `node tools/jobs.cjs` with the Chromium setup above. The renderer stub exposes the board opener at the player's location. The test seeds three Floor 1 jobs and 28 Agency points.

- Claiming a delivery that promoted the player to Rank E displayed $7 and paid $8. Quote the promotion rate in advance and keep the $25 rank prize separate. Check that nine wood is insufficient, ten are consumed once, one iron is awarded and only the completed job is replaced. Check the wallet, inventory, rank points and tasks again after reload.
- The idle board rebuilt its list four times per second. Skip unchanged markup so the same Claim button survives successive HUD updates.
- At 568 × 320 the header was 229 pixels above the viewport. Bound the board on short screens and scroll the job list independently. Verify the board bounds and hit targets for Close and the last job at 568 × 320, 844 × 390, 1280 × 720 and 320 × 568.

Next check weekly bounty tracking before first opening the board, week rollover and repeated claims. Physical touch scrolling and later-floor job pools still need coverage.

## Weekly Agency bounties

Run `node tools/bounty.cjs` with the same Chromium setup. The test uses the renderer stub, a simulated UTC clock, seeded counters and a board opener at the player's location.

- Fourteen campfire feeds before opening the board showed 0/15. Record the starting count when play begins and when the week changes. Preserve existing same-week progress. Earlier actions without a recorded baseline cannot be reconstructed.
- Check 14/15 and a disabled claim, then the final feed. Verify one $60 payout, 40 Agency points and one trinket after replaying a stale claim and reloading.
- Advance through Monday 00:00 UTC with the board closed. Verify the saved fishing baseline, 3/8 progress and the new countdown. The board and journal now show hours during the final day.
- The test changes counters directly. Full trinket pouches, other weekly objectives and collecting the last available map discoveries remain uncovered.

Next profile rendered gameplay and HUD updates with the existing WebGL harness. Separate simulation cost from software rendering overhead.

## HUD and minimap profiling

Run `node tools/profile.cjs` and then `node tools/profile.cjs --webgl` separately with the Chromium setup above. The harness instruments the served module in memory. It skips six warmup frames and measures 90 frames with the stub or 12 with software WebGL at 568 × 320. JavaScript call times exclude asynchronous GPU execution. The simulation may step multiple times per frame.

- Reading the minimap width after HUD updates forced a layout check every frame. Observe the CSS size instead and continue drawing at the full frame rate. Keep the width fallback for browsers without ResizeObserver and continue checking pixel density on every draw.
- The stub sample went from 1.9 ms median per minimap call to 0.4–0.5 ms. The health label went from 90 child list changes to zero while idle. Also skip unchanged level, name, cash and player count writes.
- The regression checks one map draw per frame, a CSS resize to 64 pixels, and health text following the live value after taking damage. Timing samples are diagnostic and have no pass threshold.
- The SwiftShader minimap median fell from 2.5 to 0.7 ms. Total sample time was 14.18 s before and 13.74 s after. The separate HUD call varied from 0.9 to 1.2 ms. Software rendering dominated both samples, so these numbers cannot establish a hardware frame rate improvement.

Next profile rendering cost by scene and quality setting, including pixel ratio and shadow settings. Verify visual tradeoffs before changing defaults.

## Adaptive WebGL quality

Run `node --test tools/quality.test.mjs` and `node tools/quality.cjs` with the same Chromium setup. The WebGL harness feeds compressed frame timing sequences into the monitor on a touch viewport. It checks the live canvas resolution, post-processing flag and sun shadow flag while SwiftShader renders the scene.

- At 8 FPS all frames exceeded the old 100 ms cutoff. A 30-second sequence left quality at full resolution. Now each visible frame contributes up to 100 ms after the six-second warmup. Stable 30 FPS drains accumulated pressure from isolated stalls.
- Resolution now changes in exact tenths. Previously 0.6000000000000001 could trigger another resize before reducing effects. The minimum remains 60% on touch devices and 80% on desktop. Sustained fast frames restore effects before increasing resolution.
- The 568-pixel canvas stepped through 511, 454, 397 and 340 pixels. Post-processing turned off at tier 1, shadows turned off at tier 3, and both returned during recovery. No graphics defaults changed. These checks do not measure frame rates on physical devices or validate visual quality across scenes.

Next check mobile graphics persistence across reload and orientation changes, including saved reduced quality and a hidden tab returning to gameplay.

## Rotation and background tabs

Run `node tools/viewport.cjs` and `node tools/viewport.cjs --webgl` separately using the Chromium setup above.

- With animation frames still arriving, the simulation advanced about 0.4 seconds during a synthetic 350 ms hidden interval. Skip hidden frames and reset the simulation and renderer clocks on visibility changes. The stub verifies that simulation time holds and resumes.
- A rotation followed by a redundant resize notification wrote the HUD canvas width three times. Both canvases now resize once per dimension change. Update WebGL size and density together to avoid allocating an intermediate buffer.
- SwiftShader retained the seeded 60% scale and tier 3 across reload. Verify the drawing buffer and count width writes in both 320 × 568 and 568 × 320 orientations.
- The input test missed its charge interruption window once under simultaneous WebGL load and passed alone. Poll the charge indicator each animation frame. Two sequential reruns passed. Physical Safari background behavior and operating system suspension remain unverified.

Next test recovery from WebGL context loss during a journey, including save retention and input after the renderer returns.

## WebGL context loss during gameplay

Run `node tools/context.cjs` with the same server, Chromium and Playwright setup. The test uses SwiftShader and WEBGL_lose_context on the main game canvas with a returning-player fixture at 60% scale, tier 3.

- During a forced loss, the clock advanced, the backpack opened and storage still held 12 wood after the test set inventory to 123. Save immediately, release controls, suspend the simulation and show a modal until WebGL returns. Reset both frame clocks on restoration.
- Check that the clock holds, keyboard input is blocked, storage contains 123 wood and the modal appears. After restoration, verify time advances, the framebuffer has more than 30 distinct pixel values, inventory is intact and the backpack responds again.
- This verifies a recoverable loss. Actual GPU resets, permanent failures, blocked storage during loss and loss mid-transition are untested. The recovery message explains the reload fallback when storage is available.

Remaining release checks include physical devices, multiplayer, complete offline launch, vehicles and minigames, and a full campaign without seeded progress.
