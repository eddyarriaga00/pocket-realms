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

## Aetheris and the lower archive

Serve the repo root on port 8175. Run each isolated touch suite on Chromium and WebKit with Playwright installed. Set CHROMIUM to a local executable if needed.

```sh
node tools/college.mjs
for suite in archive tutorials fieldwork; do
  node "tools/$suite.cjs" || exit 1
  WEBKIT=1 node "tools/$suite.cjs" || exit 1
done
```

These checks cover 320×568, 435×640, 594×368 and 951×585 CSS pixels. The archive test advances a controlled clock and records sound cue names. It checks capture, retry, practice, pause, the fourth shelf and the iron door. The fieldwork and tutorial suites use isolated scenes.

For Chromium integration checks, run each command separately.

```sh
node tools/settlement-touch.cjs --college --reload-archive
node tools/settlement-touch.cjs --college --paper --reload-archive
node tools/settlement-touch.cjs --chapter3 --paper --reload-archive
node tools/term-evidence.cjs http://127.0.0.1:8175 --reload --archive
```

The first two runs reload after the escape decision and follow Sen’s report. The --chapter3 run starts at the age-eighteen exam and carries the earned result, last meal and departure into the College on the same save. Omit --paper to take the cuff route. The last run starts at Ilsa, tries the forgery, binds the authentic account and reloads before Bram. It pairs the cuff with the lamp and the paper with the well. Omit --archive for legacy reports. The harness moves between stations and advances assignment objectives directly.

On hardware, play through without skipping travel. Check safe areas after rotating, listen for one low and two high chimes, background the app mid-chase and verify that Resume restores a full cue. Check frame pacing during the lunge and when returning to the city.

### Chapters 1–3 placement

Run a local server on port 8175 from the repository root, then run the following checks with Playwright browsers installed.

```sh
node tools/chapter-placement.mjs
node tools/ride.cjs --cliff
node tools/practical.cjs http://127.0.0.1:8175
```

The placement check searches the chapter footprints for reachable doors and interaction points, then samples NPC routes against furniture. The browser runs check the live collision query, the climb and return, the seasonal bench, the exam cart and both reverse views of the south gate. Set SHOTS=1 for the cliff screenshots. The route search uses authored geometry and does not simulate every encounter or camera angle.

On device, walk from the loom across to the spring. Follow the deer path to Gull Rock, then turn the camera toward the sea. In the ward, walk around the school bench and follow the footprints beyond the arch. Check that neither the pillars nor the trees obscure the traveler.

## Calendar and weather checks

Free roam starts in spring. Each season lasts seven game days, with a new day counted at 06:00. Winter sun rises later and sets earlier. Check the journal against the sky, especially when sleeping through a change of season. Longer days doubles a full cycle from six to twelve minutes. Lighter weather effects reduces particles while keeping gameplay effects.

Story walks remember their own time. Check the rescue rain, winter tracks, spring thaw and College vigil separately from the free-roam calendar. On a phone, compare heavy precipitation with lighter effects in portrait and landscape and check that the journal times fit.

Run `node tools/calendar.mjs` and `node tools/atlas-weather.mjs`. With the local game served, use `node tools/ride.cjs --calendar` to test settings and a saved story walk across a reload.

## Night at the spring

[WebKit reference, 435 × 640](qa/cottage-spring.jpg) · Run `SHOTS=1 node tools/cottage-light.cjs` with the local server on port 8175. The fixture uses the white wick in “A place to stand” and a high camera looking over the spring toward the cottage. Check that the stone arch, spout and water stay visible, the quest glow does not cut through the slope, and the lantern frame remains distinct. On device, orbit behind the lamp and cottage to check that the yard stays lit when the camera hides their models.

### Story camera rule

Keep the opening prologue illustrated. Every subsequent story page, including single lines, long narration, choices and object inspections, must play in the live world with a moving camera. Prefer shots of the action and reactions. Keep motion bounded while the reader waits and respect Reduced Motion. Leave diagrams available as reference material. Check that the renderer continues drawing under the subtitles even when gameplay is paused.

Run `node tools/director.mjs` for camera coverage and `node tools/live-scene.cjs http://127.0.0.1:8175` against a local server with Playwright WebKit. The latter checks the spring insert, the cut to Kasumi and camera movement late in the reply at 435 × 640.

Optional in-person visits also need a live frame. Check the Between Bells menu, task and reply, plus Quill at the post. Journal-only reviews may suspend the renderer. Keep playable diagrams and controls visible. Time camera moves in elapsed seconds so slower frames do not stretch a shot (see [Three.js MathUtils.damp](https://threejs.org/docs/pages/MathUtils.html#damp)).

With the local server running, use `node tools/live-visits.cjs` to compare actual camera positions during the tea recipe, its reply and the night post. Use `node tools/visits-layout.cjs` for touch sizes and overlap in both orientations.

### Physical action in story scenes

For each line, check the verbs against the rendered performance. Stage the actor, prop contact and the other character’s reaction. Moving the camera alone cannot convey an action. Leave simulation coordinates and quest state unchanged. Check the moment of contact, a later pose and early advancement. Keep the opening prologue intact.

Run `node tools/rail-scene.cjs` against the same local server to check the first meeting, drink, burr removal and return from the ferry in WebKit. Inspect the hand at both ends of the stroke, the salt falling, and the mare reaching into the pail. Reduced Motion holds a readable pose and skips the automatic cut to the ears.
