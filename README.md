# PocketRealms

<img src="icons/icon-192.png" alt="" width="96" align="right">

**Survive the Hollow. A pixel survival MMO for your phone: one shared island, nights that bite, storm-blade combat,
and nothing for sale.**

**▶ Play the prototype:** https://eddyarriaga00.github.io/pocket-realms/play.html
**Concept board:** https://eddyarriaga00.github.io/pocket-realms/

> **Stage: v0.4 “Ashgrove”.** An anime-style virtual world you dive into: make your avatar, land on Floor 1 · Frostmere, and play the whole loop
> with a guided questline: gather, hunt, cook, keep your fire fed, survive wolves and blizzards, level up into sword arts, and drive back the Hollow.
> Then climb the Ascent Gate to **Floor 2 · Ashgrove**, a burnt wood over lava, and take on **the Cinder Stag**. Online play is simulated for now (5 sim players, plus every open tab shares the world). Real servers come
> at milestone M3. See [docs/PLAN.md](docs/PLAN.md).

A Pocket game, alongside [PocketSurvival](https://github.com/eddyarriaga00/pocket-survival),
[PocketSoccer](https://github.com/eddyarriaga00/pocket-soccer) and [PocketFall](https://github.com/eddyarriaga00/pocketfall).

## How to play

| | Phone | Keyboard |
|---|---|---|
| Move | drag anywhere on the left | WASD / arrows |
| Swing (hold) | ⚔ | Space / J |
| Dash | DASH | Shift / K |
| Sword arts on buttons 1–3 (pick which in MENU) | ➹ ✺ ✦ (Comet Thrust Lv 1, Gale Whirl Lv 3, Sixfold Rush Lv 5) | 1 2 3 (or U I O) |
| Floor 2 arts: Flare Rise, Cross Ember | put them on a button in MENU → Sword arts | 4 5 |
| Storm strike | ⚡ (when it glows) | Q / L |
| Use: eat, cook, feed fire, ring bell, climb the gate | the gold button (its label changes) | E |
| Bag, crafting, sword arts and feats | ☰ MENU | B / C |
| Map | tap the minimap | M |

Follow the quest panel and the **yellow arrow**. Keep a **campfire** fed with wood through the night; every third night
the Hollow comes on its own, or ring the **Hollow Bell** next to the shrine. Beat the Hollow and the **Ascent Gate** beside the shrine opens to Floor 2. Add `?boss` to the address to jump straight into the boss fight, `?floor=2` to start in Ashgrove, or `?nodive` to skip the intro.

## Docs

| | |
|---|---|
| [PLAN.md](docs/PLAN.md) | Pillars, loop, survival, combat, world, MMO architecture, art, milestones, risks |
| [RESEARCH.md](docs/RESEARCH.md) | Playtest audit, genre findings, game-feel numbers, sound, online options |
| [ROADMAP.md](docs/ROADMAP.md) | Status, what's in each build, test steps, rollback |

## Run it locally

```
python3 tools/serve.py        # http://localhost:48252/
```

## How it is built

Plain JavaScript modules with no build step. The world is drawn in 3D with Three.js ([`js/r3d`](js/r3d)); the game
rules live in [`js/game.js`](js/game.js). Item icons, portraits and the map are drawn in code in
[`js/art.js`](js/art.js), and every sound and all the music are synthesised in [`js/audio.js`](js/audio.js); `tools/icons.py` makes the app icons. It's a PWA with a network-first service worker and is
hosted on GitHub Pages from `main`.

The world, names and art are all its own and fictional.

## Credits

The Eclipse cast uses original costumes and hair, Quaternius CC0 animation clips and adapted head geometry from [Blender Studio’s Project Heist](https://studio.blender.org/training/realistic-human-research/use-of-base-meshes/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). See the [character credits and modifications](tools/realm/credits.md). The six orders share one rig and one runtime file in `models/eclipse/growth.glb`. Their outfit numbers match existing save slots’ avatar IDs. Rebuild the cast and First Winter scenery with Blender and `uv run --with 'mcp>=1,<2' tools/realm/studio.py build cast still spring chimes resin loom`.

To try First Winter, finish the three practice cuts at age 12, open the tracked objective and choose **Begin this task**. Pausing a task keeps its progress. Resting at the cottage advances the story to age 15 and closes unfinished winter quests.

City buildings, street lights, traffic lights and cars in `models/city.glb` are CC0, from Kenney's [City Kit (Commercial)](https://kenney.nl/assets/city-kit-commercial), [City Kit (Suburban)](https://kenney.nl/assets/city-kit-suburban), [City Kit (Industrial)](https://kenney.nl/assets/city-kit-industrial), [City Kit (Roads)](https://kenney.nl/assets/city-kit-roads) and [Car Kit](https://kenney.nl/assets/car-kit), packed by `tools/build_city.mjs`.

Recorded sounds in `sounds/` are CC0, trimmed and converted to mono MP3: [RPG Sound Pack](https://opengameart.org/content/50-rpg-sound-effects) and [Interface Sounds](https://opengameart.org/content/interface-sounds) by Kenney, [80 CC0 RPG SFX](https://opengameart.org/content/80-cc0-rpg-sfx), [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) and [100 CC0 SFX #2](https://opengameart.org/content/100-cc0-sfx-2) by rubberduck, and the [RPG Sound Pack](https://opengameart.org/content/rpg-sound-pack) by artisticdude, all on OpenGameArt.

Surface textures in `textures/` are repainted greyscale detail maps made from CC0 [Poly Haven](https://polyhaven.com) textures: clay plaster, brown planks 05, castle wall slates, roof tiles, cliff side and bark brown 02. The leaf atlas is drawn in code (`js/r3d/surf.js`).

Trees, bushes, rocks, ferns, flowers and mushrooms (`models/nature.glb`), the town's house pieces (`models/village.glb`) and its stalls, barrels, crates and anvil (`models/townprops.glb`) are from [Quaternius](https://quaternius.com)' CC0 Stylized Nature, Medieval Village and Fantasy Props MegaKits. They are rescaled, simplified, recoloured and packed for phones by `tools/build_nature.mjs`, `tools/build_village.mjs` and `tools/build_props.mjs`; `js/r3d/kit.js` and `js/r3d/village.js` place them. Packed with [meshoptimizer](https://github.com/zeux/meshoptimizer) (MIT), whose decoder is in `js/vendor/addons/libs/`.
