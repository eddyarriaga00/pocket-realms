# PocketRealms: the plan

> **Survive the Hollow.** A pixel survival MMO for your phone. Everyone washes up on the same frozen island. Gather by
> day, keep a fire lit through the night, and band together when the Hollow comes out of the north.

Stage: **M0 prototype (v0.1.0)**. Playable at [play.html](../play.html). This document is the source of truth for
what we are building and in what order.

---

## 1. Pillars

| | Pillar | What it means in practice | What we refuse |
|---|---|---|---|
| 🔥 | **Survival that bites** | Hunger and warmth always matter. Night is dangerous. Fire is life. | Survival meters you can ignore |
| 🏝️ | **One shared island** | Small shards of real people on one seeded map. Camps, raids, trades. | A lobby with a "play" button |
| ⚡ | **Storm-blade combat** | One thumb: swing, dash, call lightning. Every hit fills the storm meter. | Auto-battle, tap-to-win |
| 🚫 | **Nothing for sale** | No energy, no timers, no pay-to-win. Nothing bad happens while you're away. | Gacha, speed-ups, ads |

## 2. The core loop

```mermaid
flowchart LR
    G[🪵 Gather<br/>wood · stone · berries] --> C[🛠 Craft<br/>fires · gear · bandages]
    C --> F[🔥 Light a fire<br/>warmth + safety]
    F --> N[🌙 Survive the night<br/>shades hunt]
    N --> H[👁 Hunt the Hollow<br/>every 3rd night]
    H --> U[⚔ Upgrade<br/>blades · cloak · camp]
    U --> G
```

**Session shape:** a phone session is 5 to 15 minutes, which is one to three in-game days in the prototype. The real
game runs a ~20-minute day so a commute covers one day.

## 3. Survival systems

| Stat | Drains when | Refills from | At zero |
|---|---|---|---|
| ❤️ HP | hits, starving, freezing | regen when fed and warm, bandages, fires | you fall: wake at the shrine, drop half your wood and stone |
| 🍖 Food | always (slowly) | frostberries, slime gel, (M2) cooked meat and fish | HP drains |
| 🌡️ Warmth | night, snowfields (always) | daylight, campfires, the shrine | HP drains |

- **Fire** is the centre of everything: warmth, light in the dark, and shades refuse to enter it.
- **The Storm Cloak** halves warmth loss: the first real "I'm safer now" upgrade.
- **Death is soft but felt.** You keep gear, lose half your raw materials. (M4 adds a corpse bag others can loot only in
  marked PvP zones; the default island has no PvP.)

## 4. Day and night

```mermaid
gantt
    dateFormat  X
    axisFormat  %s
    title One prototype day (240 s)
    section Sky
    Dawn            :0, 12
    Day (gather)    :12, 144
    Dusk            :144, 163
    Night (shades)  :163, 240
```

Every third night is a **Hollow night**: the boss rises near the brightest light. Players can also ring the
**Hollow Bell** at a shrine to call it on purpose, which is how groups will farm it.

## 5. Combat

- **Swing** (hold to keep swinging): short arc, aim-assist toward the nearest foe within ~44 px.
- **Dash**: 0.16 s burst with i-frames, 0.75 s cooldown.
- **Storm strike**: the meter fills from hits (more from foes than trees). At 100%, a bolt comes down from the sky
  into your blade and chains through up to 5 foes (7 with the Stormglass Blade).
- **Tiers:** Old Blade (2) → Spark Blade (3) → Stormglass Blade (4, needs the Hollow's charm).

### Bestiary (prototype)

| Foe | When | Behaviour | Drops |
|---|---|---|---|
| Frost slime | always | hops toward the nearest person | gel |
| Shade | night | floats in, fears firelight, fades at dawn | essence |
| **The Hollow** | 3rd nights, or the bell | soul-orb rings, aimed volleys, telegraphed ground slam; faster as it weakens | 20 essence + Hollow charm |

**Planned:** a Crag golem (stone biome boss, M2), the Drowned Lantern (frozen lake, M5), cave packs (M5).

## 6. The world

- One seeded island (seed `20261207`), 128 × 128 tiles of 16 px. Biomes: shore, meadow, pinewood, frostfield, crag,
  water. The north is frozen; that's where the Hollow comes from.
- The **shrine** is the spawn, a safe warm zone, and the home of the bell.
- Trees, rocks and berry bushes regrow so the shared world never runs dry.
- **M2+:** the island grows to 256², with hand-placed landmarks on top of the noise, plus caves.

## 7. The MMO part

```mermaid
flowchart LR
    subgraph Phone["📱 Phone (PWA)"]
      R[Canvas renderer] --- I[Touch input]
      I --> PR[Client prediction<br/>own movement]
    end
    subgraph Zone["🖥 Zone server (Node + WebSocket)"]
      SIM[Authoritative sim<br/>20 ticks/s] --- AI[AI · loot · bosses]
      SIM --- AOI[Interest management<br/>only send what's near]
    end
    DB[(🗄 Saves<br/>accounts · bags · camps)]
    PR -- inputs --> SIM
    SIM -- snapshots --> R
    SIM -- every 30 s + on events --> DB
```

**Decisions**

1. **Server-authoritative.** Phones send inputs, never positions or damage. That makes cheating hard from day one.
2. **Shards of ~60 players** per island copy. Big enough to feel alive, small enough for one cheap Node process.
3. **20 Hz snapshots** with interpolation for everyone else, and prediction plus reconciliation for your own hero.
4. **Interest management:** a player only receives entities within ~1.5 screens.
5. **Persistence:** accounts on the series' shared Firebase project (same as the other Pocket games), and world state
   (camps, chests) in Postgres when we get there. Saves every 30 s and on important events.
6. **Library:** start with plain `ws` and our own protocol (we already have the `Net` seam). Move to Colyseus only if
   rooms and matchmaking get painful.
7. **Hosting:** Fly.io or Railway, one region to start. The static client stays on GitHub Pages.

**What exists today:** `js/net.js` is the transport seam. It uses BroadcastChannel so every open tab shares the
world, and five **simulated players** fill the island so the shared-world feel can be tuned before the server exists.
The UI always says which players are simulated.

**Social, in order:** chat (M3) → parties and shared XP (M3) → trading post at the shrine (M4) → guild camps with a
shared fire and chest (M4) → shrine raids where the Hollow attacks a camp (M4).

## 8. Art direction

| | Rule |
|---|---|
| Grid | 16 px tiles, 12×16 heroes, bosses 3 to 6 tiles tall |
| Palette | cool sky blues and pinewood greens, with three accent colours: **ember** (fire, warmth), **shade green** (the Hollow, danger), **storm blue** (your power) |
| Light | dithered, stepped light pools at night; no smooth gradients in the world |
| Motion | scarves and capes stream with movement; hit flash plus a short screen shake; lightning lasts 2 to 4 frames |
| Pipeline | today, every sprite is drawn in code (`js/art.js`). From M1: Aseprite sheets → JSON atlas, with the code sprites kept as placeholders |

The poster on the landing page is the target mood: a tiny hero, a towering hooded shade, and a sword full of
lightning.

## 9. Monetisation

**None.** That's the series rule. If servers ever need paying for, the only acceptable options are an optional
one-time "supporter" purchase with cosmetic scarves, or a tip jar. That is an open question for M6, not a plan.

## 10. Tech

- Plain JavaScript modules, no build step, Canvas 2D at low resolution scaled up with `image-rendering: pixelated`.
- PWA with a network-first service worker (same as PocketSurvival and PocketSoccer). Hosted on GitHub Pages from `main`.
- Files: `art.js` (sprites), `world.js` (map gen), `net.js` (transport), `game.js` (the sim and rendering),
  `scene.js` + `board.js` (this landing page).
- **When it outgrows one file (M1):** split `game.js` into `sim/` (pure, deterministic, shareable with the server)
  and `client/` (render, input, HUD). The sim split is what makes M3 cheap: the server runs the same code.

## 11. Milestones

| # | Name | Done when | Size |
|---|---|---|---|
| **M0** | Prototype ✅ | the loop is playable on a phone in under a minute | done |
| M1 | Feel and art | 4-way attack frames, SFX and music, autotiling, sim/client split, 60 fps on an iPhone 11 | 2–3 wks |
| M2 | Survival depth | walls, chests, beds (respawn points), cooking, tool tiers, blizzards, the Crag golem | 3–4 wks |
| M3 | Online alpha | `ws` server on Fly.io, accounts, one shard, chat, parties, reconnect | 4–6 wks |
| M4 | Shared world | persistent camps, trading post, guild camps, shrine raids | 4–6 wks |
| M5 | Seasons | caves, 2 new bosses, the *Long Night* season finale that resets the island | ongoing |
| M6 | Launch | Capacitor builds for iOS and Android, moderation, reports, more shards | 3–4 wks |

## 12. Risks

| Risk | Mitigation |
|---|---|
| MMO scope creep | Shards are small; ship M3 with exactly one island and chat |
| Server cost | No server until M3; one process per shard; free tier first |
| Empty world at launch | Simulated players stay in as "wanderers" and are clearly labelled; fewer, fuller shards |
| Mobile performance | Low-res canvas, cached ground, culling; budget 4 ms per frame for the sim |
| Griefing | No PvP on the main island; camps only open to your party or guild |

## 13. Open questions

1. Classes, or weapons only? (Leaning: weapons only. Your blade and cloak are your build.)
2. How long is a season before the Long Night reset? (Leaning: 6 weeks.)
3. Should the Hollow be able to snuff out campfires on raid nights?
4. Portrait only, or landscape too? (The prototype supports both; tuned for portrait.)
5. The name: *PocketRealms* is the working title.
