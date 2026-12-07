# Roadmap

| Milestone | Status | Version |
|---|---|---|
| **M0 · Prototype** | ✅ done | 0.1.0 |
| **v0.2 · The Long Night** | ✅ done | 0.2.0 |
| **v0.2.1 · Light and shadow** | ✅ done | 0.2.1 |
| M1 · Feel and art | ⏭ next | 0.2.x |
| M2 · Survival depth | planned | 0.3.x |
| M3 · Online alpha | planned | 0.4.x |
| M4 · Shared world | planned | 0.5.x |
| M5 · Seasons | planned | 0.6+ |
| M6 · Launch | planned | 1.0 |

## M0 · Prototype: what's in v0.1.0

- [x] Seeded 128×128 island: shore, meadow, pinewood, frostfield, crag, water
- [x] Hero movement: floating joystick (phone) and WASD (keyboard), 4 directions, streaming scarf
- [x] Swing (hold to keep swinging), dash with i-frames, storm strike with chain lightning
- [x] Gather: trees → wood, rocks → stone, bushes → frostberries; everything regrows
- [x] HP, food and warmth; daylight, snow and fire change warmth
- [x] Crafting: campfire, bandage, Spark Blade, Storm Cloak, Stormglass Blade
- [x] Day and night cycle (240 s), dithered light pools, dusk tint, snow
- [x] Foes: frost slimes and shades (fear firelight); the Hollow boss with 3 attacks
- [x] Hollow Bell at the shrine to summon the boss
- [x] 5 simulated players who chat, chop, fight and join boss fights
- [x] Shared world between browser tabs over BroadcastChannel (the `Net` seam)
- [x] Minimap, chat log, boss bar, bag sheet, local save
- [x] PWA: installable, plays offline once loaded

## v0.2.0 · The Long Night

Built from the playtest audit and research in [RESEARCH.md](RESEARCH.md).

- [x] 11-step questline with a tracker panel, an on-screen arrow and a minimap marker
- [x] XP and levels (+6 max HP each), 12 feats in the bag
- [x] Combat feel: 3-hit combo, 12% crits, hit-stop, trauma shake with directional kick, 120 ms input buffer, aim cone with target memory
- [x] Fixed 60 Hz simulation step; camera look-ahead; canopy fade when you're behind a tree
- [x] Sound: ~30 synthesised effects, day/night/boss music, mute button, iOS audio unlock
- [x] Snow hares (meat, hide) and frost wolf packs (stalk, crouch, lunge; fear fire and walls)
- [x] Fire fuel and feeding, cooking, Rested buff, blizzards, dusk warning
- [x] Stone pick, iron ore, Iron Blade; wooden walls; bedroll respawn
- [x] Graves hold your materials; a nearby player can revive you
- [x] The Hollow: wind-ups, a 45 s warning, a rage phase that summons shades; sim players only chip in
- [x] Full-screen map; thinner forests and a clearing around the shrine; 6-minute day
- [x] Save v2 (migrates v1 saves)

## v0.2.1 · Light and shadow (graphics pass)

- [x] Ambient colour by time of day, multiplied over the scene; coloured lights; the light map is ordered-dithered into bands, anchored to the world
- [x] Cast shadows for trees, rocks, bushes, walls, players and creatures, skewed by the sun's angle and length; cloud shadows
- [x] Terrain terraces: lit rims, south-facing faces (crag cliffs, snow ledges, dirt and sand banks) and shadows beneath
- [x] Water depth bands and animated foam from per-tile shoreline lists
- [x] Swaying pines, round meadow oaks, richer ground detail, a better campfire with smoke
- [x] Fireflies, butterflies, birds with shadows, footprints, impact sparks, glowing eyes, vignette

## How to test a build

1. Open https://eddyarriaga00.github.io/pocket-realms/play.html on your phone.
2. Name yourself, pick a scarf, enter.
3. Follow the quest panel and the yellow arrow: chop, mine, craft a campfire, hunt a hare, cook and eat.
4. Wait for night (about 3.5 minutes). Feed the fire with the gold button; stand in its light and shades and wolves stay out.
5. Walk to the bell beside the shrine and tap **Ring**. Fight the Hollow and use ⚡ when it glows.
6. Let yourself die once: your materials should be in a grave you can walk over, or choose to be revived.
7. Shortcut for testing: `play.html?boss` starts straight into a boss fight.
8. Open a second tab: you should see the other tab's hero with a green name.

## Rollback

Every version is a commit on `main`. To roll back, revert the commit and push; Pages redeploys in about a minute.
