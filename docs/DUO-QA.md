# Pocket Realms 3.6.3 review

Reviewed main at ed659d2. Its 316 commits since 6124d07 diverge from the earlier QA branch. This pass starts from main, preserving the new story and renderer. See the [complete comparison](https://github.com/eddyarriaga00/pocket-realms/compare/6124d07...ed659d2) and [release notes](../updates.json).

## What changed

- Startup now separates the save picker from the game download. Save mirroring, offline caching, battery saver and renderer recovery changed substantially.
- The campaign added childhood chapters, Elias, the forest crossing and burial, the keeper's oath and Aetheris lessons. The modern city and vehicles were removed from the opening world in 2.62.
- Combat and traversal added archery, seals, stamina, hunting, sound-sensitive enemies, crouching, crawling and pickup poses.
- Duo work covered the title picture, folded and unfolded HUD, split view, subtitle placement, panel controls and safe areas. The newest releases add the illustrated Chronicle, Kasumi's lesson, mounting, galloping, the paddock and the deer path to the sea.

## Regression checks

Serve the repository with `python3 -m http.server 8175 --bind 127.0.0.1`. Install Playwright and its browsers. Set CHROMIUM to a Chromium executable for Chromium runs.

- Run `node tools/duo.cjs` with CHROMIUM unset for WebKit and set for Chromium. It isolates the actual Chronicle and styles from game startup. It checks six pages while resizing through 382 × 580, 594 × 368, 669 × 867, 951 × 585, 385 × 571, 669 × 951 and 951 × 669. It checks text bounds, button spacing, replay keyboard activation and touch dismissal.
- Run `node tools/ride.cjs` in Chromium. The game starts on a 382 × 580 touch viewport. The test enters the lesson directly, skips the mount animation and positions the player at the first stop. It uses the game's interaction and save paths, reloads the page and checks position, objective, saddle state and ride count. Before the fix, the index reset to zero and the count doubled.
- The settlement test found two obsolete city counters and five boulders obstructing lanes. Check the surviving counters against the grid, object and building lists. Keep boulders in their assigned cells. Coast tests now use the old city coordinates for route planning on the opening floor, where the city road network is intentionally absent. The startup snapshots were regenerated after the terrain changes. Both builders must reproduce the same five worlds.

The tests use browser emulation. Physical folding, real safe areas, iOS suspension, battery drain, all story branches and a full ride using only touch remain unverified.

## Tree visibility

Low pine branches and trunks could cover the rider because the old check assumed a fixed canopy height. Tree materials now clear the sightline to the player or the subject of a camera cutaway each frame. The same rule covers near, distant and procedural trees. The northern firs now draw separately from the mountain ridge so the rocks stay opaque. Placement, collision and shadows stay unchanged.

Run `CHROMIUM=/usr/bin/chromium node tools/tree-camera.cjs` against the local server. The WebGL test measures a 24 × 36 pixel region at player depth for pine, broadleaf, twisted and dead trees, plus the eastern, western and northern firs at Keeper valley. It checks portrait and offset landscape views, verifies obstruction with clearance disabled at both lower heights, checks foreground and lens clearance, and compares background coverage before and after moving the tree.

## Childhood scenes and riding

With the local server on port 8175, run `node tools/duo-scenes.cjs` in WebKit and again with CHROMIUM set. It uses live dialogue layout over a blank backdrop and checks speaker, header, text and button bounds across seven viewport sizes. The two smallest orientations also trace the flour river with pointer input.

Run `node tools/childhood.mjs` for story branches and speed checks. Run `CHROMIUM=/usr/bin/chromium node tools/ride.cjs --shore` to exercise the in-game shoreline choice, return objective and first-light interactions. Set SHOTS=1 for captures in /tmp. The harness places the player at waypoints. Use the normal ride test and --chapters separately for checkpoint reloads. These checks do not measure device frame rates or replace a touch playthrough.

## Last evening

Run `CHROMIUM=/usr/bin/chromium node tools/ride.cjs --evening` for the seated map, hand choice and transition to the second chapter. This uses scripted pointer events on the board. The separate `tools/duo-scenes.cjs` test traces the river and taps both bridges with browser input, including a wrong guess and recovery, in both short phone orientations. Use `node tools/childhood.mjs` to check both supper questions and each response at the cottage.
