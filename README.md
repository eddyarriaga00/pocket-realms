# PocketRealms

<img src="icons/icon-192.png" alt="" width="96" align="right">

**Grow up with Elias in the Lost Forest, ride to the eastern shore and earn a place at Aetheris.
Pocket Realms is a 3D action RPG for mobile and desktop browsers.**

**▶ Play:** https://eddyarriaga00.github.io/pocket-realms/play.html
**Front page:** https://eddyarriaga00.github.io/pocket-realms/

> **Eclipse** follows one child from age seven in the Lost Forest through the breach at twelve,
> the Arlen household and the entrance exam at eighteen. The College continues with an investigation
> at Aetheris. Other players are simulated for now.

A Pocket game, alongside [PocketSurvival](https://github.com/eddyarriaga00/pocket-survival),
[PocketSoccer](https://github.com/eddyarriaga00/pocket-soccer) and [PocketFall](https://github.com/eddyarriaga00/pocketfall).

## Play offline

While connected, open **Play offline** on the title screen and choose **Download game**. Keep the game open until it says **Ready offline**. Pause and resume from the same menu. Open the game from the same browser or installed Home Screen app you used for the download. Each may have its own storage.

Local journeys work without signing in. Reconnect for sign-in, live chat and updates. After the first installation, opening the game on a detected Wi-Fi connection updates just changed or missing files. Data Saver pauses automatic updates. If your browser hides the connection type, **Play offline → Automatic updates** allows background updates on those connections, which may use cellular data. Keep that switch off for manual approval. Return to **Play offline** to update or repair the download. Browsers can reclaim storage, so keep a backup of important saves before clearing site data.

## How to play

Choose Age 7 for the full journey. The other seven starting points cover the storm at twelve
and each year from thirteen through the exam at eighteen. Preview them in **How to play**.
In the meadow, tap Listen, follow the glow, crouch and catch three crickets. Tap the objective
for the journal or the minimap for the chart.

| | Phone | Keyboard (rebind in Settings) |
|---|---|---|
| Move | drag the stick, bottom left | W A S D |
| Look | drag anywhere else; pinch to zoom | V puts the camera behind you |
| Attack | the big button, bottom right. Three taps make a combo: with the sword a cut from the shoulder, a backhand and a two-handed finisher; bare-handed a jab, a cross and a hook. Hold to charge | Space / J |
| Dash | » | Shift |
| Jump | ↥ | X |
| Action, talk, inspect | the labelled button that appears near things | E |
| Burst | ⚡ when it glows | Q |
| Red tonic | hotbar | H |
| Backpack · Map · Menu | pause or satchel button, minimap | B · M · P |

During the journey, open **Pause → Field guide** for help with the current scene. If you wander
off between quests, the guide can mark your return point on the first floor. Walk back on foot
and choose **Resume story**. At Aetheris, open the satchel to check assignments and supplies.

On a Standard journey, step away from the story to explore. The gold diamond on the compass
points to the story objective. A turquoise pin marks a destination you chose on the map.
Hunters can hear you in daylight, too. Stop when one listens and sidestep when it reaches.
At night, look for a cot near the woodpile or in the south meadow. When it’s safe, choose
**Sleep** to wake at dawn. The remaining rested time carries over when you reload.

Saves stay on this device. **Journeys → Backup & restore** lets you keep a private copy of a
Standard slot. Hardcore has one life and no backup transfers.

## Docs

| | |
|---|---|
| [ECLIPSE.md](docs/ECLIPSE.md) | The Eclipse screenplay: cast, continuity and all sixteen scenes |
| [LOST-FOREST.md](docs/LOST-FOREST.md) | How Eclipse plays in 3D: chapters, map, saves, difficulty, how to test it |
| [ANIMATION.md](docs/ANIMATION.md) | The character rig, clips, hand and sword posing, the pose lab and its checks |
| [RELAY.md](docs/RELAY.md) · [LANTERN-COAST.md](docs/LANTERN-COAST.md) · [WEATHER-AND-WAYFINDING.md](docs/WEATHER-AND-WAYFINDING.md) · [THE-FOURTH-NOTE.md](docs/THE-FOURTH-NOTE.md) · [CITY-SIGNALS.md](docs/CITY-SIGNALS.md) | Historical reference for pre-Eclipse saves only |
| [ROADMAP.md](docs/ROADMAP.md) | Where the game is now, release history, how to test and roll back |
| [STORY.md](docs/STORY.md) · [PLAN.md](docs/PLAN.md) · [RESEARCH.md](docs/RESEARCH.md) · [MISSING.md](docs/MISSING.md) | Earlier design papers. Each opens with a note on what still holds |

## Run it locally

```
python3 tools/serve.py        # http://localhost:48252/  (caching off)
```

Checks live in `tools/` and run against that server with Playwright, for example
`node tools/poses.cjs http://127.0.0.1:48252` or `HERO=4 node tools/forest.cjs http://127.0.0.1:48252`.
Most were written for WebKit; `tools/poses.cjs`, `tools/city.cjs` and `tools/opening-touch.cjs` run on Chromium.

## How it is built

Plain JavaScript modules with no build step. The world is drawn in 3D with Three.js ([`js/r3d`](js/r3d)); the game
rules live in [`js/game.js`](js/game.js) and the Eclipse story in [`js/eclipse`](js/eclipse). Every character shares
one skeleton and fourteen animation clips ([`models/eclipse/growth.glb`](models/eclipse)); hands, sword cuts and gun
stances are posed in code on top of them ([`js/r3d/pose.js`](js/r3d/pose.js)). Story scenery is authored in Blender
through `tools/realm/studio.py`. It's a PWA with a network-first service worker, hosted on GitHub Pages from `main`.
Release notes are in [`updates.json`](updates.json) and the version line is in [`js/launch.js`](js/launch.js).

The world, names and art are all its own and fictional.

## Credits

The Eclipse cast uses original costumes and hair, Quaternius CC0 animation clips and adapted head geometry from [Blender Studio’s Project Heist](https://studio.blender.org/training/realistic-human-research/use-of-base-meshes/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [character credits and modifications](tools/realm/credits.md). The six orders share one rig and one runtime file in `models/eclipse/growth.glb`. Their outfit numbers match existing save slots’ avatar IDs. Rebuild the cast and First Winter scenery with Blender and `uv run --with 'mcp>=1,<2' tools/realm/studio.py build cast still spring chimes resin loom`.

To try First Winter, finish the three practice cuts at age 12, open the tracked objective and choose **Begin this task**. Pausing a task keeps its progress. Resting at the cottage advances the story to age 15 and closes unfinished winter quests.

City buildings, street lights, traffic lights and cars in `models/city.glb` are CC0, from Kenney's [City Kit (Commercial)](https://kenney.nl/assets/city-kit-commercial), [City Kit (Suburban)](https://kenney.nl/assets/city-kit-suburban), [City Kit (Industrial)](https://kenney.nl/assets/city-kit-industrial), [City Kit (Roads)](https://kenney.nl/assets/city-kit-roads) and [Car Kit](https://kenney.nl/assets/car-kit), packed by `tools/build_city.mjs`.

Recorded sounds in `sounds/` are CC0, trimmed and converted to mono MP3: [RPG Sound Pack](https://opengameart.org/content/50-rpg-sound-effects) and [Interface Sounds](https://opengameart.org/content/interface-sounds) by Kenney, [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx), [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) and [100 CC0 SFX #2](https://opengameart.org/content/100-cc0-sfx-2) by rubberduck, and the [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) by artisticdude, all on OpenGameArt.

Surface textures in `textures/` are repainted greyscale detail maps made from CC0 [Poly Haven](https://polyhaven.com) textures: clay plaster, brown planks 05, castle wall slates, roof tiles, cliff side and bark brown 02. The leaf atlas is drawn in code (`js/r3d/surf.js`).

Trees, bushes, rocks, ferns, flowers and mushrooms (`models/nature.glb`), the town's house pieces (`models/village.glb`) and its stalls, barrels, crates and anvil (`models/townprops.glb`) are from [Quaternius](https://quaternius.com)' CC0 Stylized Nature, Medieval Village and Fantasy Props MegaKits. They are rescaled, simplified, recoloured and packed for phones by `tools/build_nature.mjs`, `tools/build_village.mjs` and `tools/build_props.mjs`; `js/r3d/kit.js` and `js/r3d/village.js` place them. Packed with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT), whose decoder is in `js/vendor/addons/libs/`.


## Regression checks

After changing any shipped game files, run `node tools/offline-manifest.mjs` and include the updated `offline-files.json` and `offline-version.json` in the same release. The regression suite checks for stale entries. With Playwright installed, run `node tools/offline-world.cjs` and `BROWSER=chromium node tools/offline-world.cjs` for a disconnected playthrough. Run `node tools/offline-launch.cjs` and `BROWSER=chromium node tools/offline-launch.cjs` to check the title screen, network changes and update permissions. Run `node tools/offline-pack.cjs` for file reuse, storage errors and updates with other game tabs open.

Run `node tools/regression.mjs` from the repository root with Node 24. It runs each suite in a fresh process and reports all failures. It skips art and story generators.

For browser checks, serve this directory on port 8175 and install Playwright. Run `node tools/ride.cjs --chapters` for bridge and chase recovery, `--combat` for hit resolution, `--cliff` for ascent and descent, and `--calendar` for settings and reload. Set `CHROMIUM` to the Chromium executable or use `WEBKIT=1` for Playwright WebKit. Use a physical phone to check frame pacing and interrupted gestures.

Run `node tools/vault.cjs` in the same browser setup to exercise IndexedDB recovery with three isolated slots. Run `node tools/ride.cjs --floors` to check that builds survive a return trip and pending attacks stay on their original floor. The runtime suite also covers simulation ticks between 12 and 120 Hz, the five-tick catch-up limit and interrupted saves.

Run `node tools/trail-rest.cjs` to sleep at the woodpile cot and reload an isolated journey.
The test checks dawn, health, warmth, rested time and the held story. Set `SHOTS` to an existing
directory to keep rendering active and capture the cot prompt.
