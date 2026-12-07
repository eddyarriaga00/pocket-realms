# PocketRealms

<img src="icons/icon-192.png" alt="" width="96" align="right">

**Survive the Hollow. A pixel survival MMO for your phone: one shared island, nights that bite, storm-blade combat,
and nothing for sale.**

**▶ Play the prototype:** https://eddyarriaga00.github.io/pocket-realms/play.html
**Concept board:** https://eddyarriaga00.github.io/pocket-realms/

> **Stage: v0.2.1 “The Long Night”, with the light-and-shadow graphics pass.** The whole loop is playable with a guided questline: gather, hunt, cook, keep
> your fire fed, survive wolves and blizzards, forge iron, and drive back the Hollow. Online play is simulated for now (5 sim players, plus every open tab shares the world). Real servers come
> at milestone M3. See [docs/PLAN.md](docs/PLAN.md).

A Pocket game, alongside [PocketSurvival](https://github.com/eddyarriaga00/pocket-survival),
[PocketSoccer](https://github.com/eddyarriaga00/pocket-soccer) and [PocketFall](https://github.com/eddyarriaga00/pocketfall).

## How to play

| | Phone | Keyboard |
|---|---|---|
| Move | drag anywhere on the left | WASD / arrows |
| Swing (hold) | ⚔ | Space / J |
| Dash | DASH | Shift / K |
| Storm strike | ⚡ (when it glows) | Q / L |
| Use: eat, cook, feed fire, ring bell | the gold button (its label changes) | E |
| Bag, crafting and feats | BAG | B / C |
| Map | tap the minimap | M |

Follow the quest panel and the **yellow arrow**. Keep a **campfire** fed with wood through the night; every third night
the Hollow comes on its own, or ring the **Hollow Bell** next to the shrine. Add `?boss` to the address to jump straight into the boss fight.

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

Plain JavaScript modules and Canvas 2D, with no build step. The world renders at a low resolution and is scaled up
with crisp pixels. Every sprite (the hero, slimes, shades, hares, wolves, the Hollow, trees, icons) is drawn in code in
[`js/art.js`](js/art.js), and every sound and all the music are synthesised in [`js/audio.js`](js/audio.js); `tools/icons.py` makes the app icons. It's a PWA with a network-first service worker and is
hosted on GitHub Pages from `main`.

The world, names and art are all its own and fictional.
