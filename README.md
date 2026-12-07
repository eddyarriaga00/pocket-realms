# PocketRealms

<img src="icons/icon-192.png" alt="" width="96" align="right">

**Survive the Hollow. A pixel survival MMO for your phone: one shared island, nights that bite, storm-blade combat,
and nothing for sale.**

**▶ Play the prototype:** https://eddyarriaga00.github.io/pocket-realms/play.html
**Concept board:** https://eddyarriaga00.github.io/pocket-realms/

> **Stage: prototype (v0.1.0).** The whole loop is playable: gather, craft, light fires, survive the night, fight the
> Hollow. Online play is simulated for now (5 sim players, plus every open tab shares the world). Real servers come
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
| Eat / ring the bell | Eat / Ring | E |
| Bag and crafting | BAG | B / C |

Gather wood and stone, craft a **campfire** before night, and when you're ready, ring the **Hollow Bell** next to the
shrine. Add `?boss` to the address to jump straight into the boss fight.

## Docs

| | |
|---|---|
| [PLAN.md](docs/PLAN.md) | Pillars, loop, survival, combat, world, MMO architecture, art, milestones, risks |
| [ROADMAP.md](docs/ROADMAP.md) | Status, what's in each build, test steps, rollback |

## Run it locally

```
python3 tools/serve.py        # http://localhost:48252/
```

## How it is built

Plain JavaScript modules and Canvas 2D, with no build step. The world renders at a low resolution and is scaled up
with crisp pixels. Every sprite (the hero, slimes, shades, the Hollow, trees, icons) is drawn in code in
[`js/art.js`](js/art.js); `tools/icons.py` makes the app icons. It's a PWA with a network-first service worker and is
hosted on GitHub Pages from `main`.

The world, names and art are all its own and fictional.
