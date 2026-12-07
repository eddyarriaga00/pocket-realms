# Roadmap

| Milestone | Status | Version |
|---|---|---|
| **M0 · Prototype** | ✅ done | 0.1.0 |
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

## How to test a build

1. Open https://eddyarriaga00.github.io/pocket-realms/play.html on your phone.
2. Name yourself, pick a scarf, enter.
3. Hit trees and rocks until you have 6 wood and 3 stone. Open **BAG** and craft a campfire.
4. Wait for night (or play about 2.5 minutes). Stand by the fire: shades shouldn't come in.
5. Walk to the bell beside the shrine and tap **Ring**. Fight the Hollow and use ⚡ when it glows.
6. Shortcut for testing: `play.html?boss` starts straight into a boss fight.
7. Open a second tab: you should see the other tab's hero with a green name.

## Rollback

Every version is a commit on `main`. To roll back, revert the commit and push; Pages redeploys in about a minute.
