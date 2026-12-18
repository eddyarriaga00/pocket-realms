# PocketRealms: the plan

> **Status, December 2026 (v2.37).** Written for the 2D prototype. The pillars, the survival loop and the no-shop rule still hold. The game is now 3D and portrait-first, opens with the Eclipse story, and has a city layer this plan never described. For the present state read [ROADMAP.md](ROADMAP.md) and [LOST-FOREST.md](LOST-FOREST.md).

> **Survive the Hollow.** A pixel survival MMO for your phone. Everyone washes up on the same frozen island. Gather by
> day, keep a fire lit through the night, and band together when the Hollow comes out of the north.

Stage: **v0.4 "Ashgrove", Floors 1 and 2**. Playable at [play.html](../play.html). This document is the
source of truth for what we are building and in what order. The evidence behind it is in [RESEARCH.md](RESEARCH.md).

---


## 0. Direction from v0.3: an anime virtual world you dive into

PocketRealms now leans into the anime "trapped in a game" genre: you **dive in** to a virtual world, the world is a
stack of **floors** you climb one boss at a time, and you fight with named **sword arts** that glow. It borrows the
genre's shape, not anyone's content: every name, character, place and screen is our own. No borrowed titles, heroes,
skill names or UI layouts.

**What makes it feel like the genre (and where it lives in the code)**

| Ingredient | Ours |
|---|---|
| The dive | a light-tunnel intro, then a system banner: FLOOR 1 · FROSTMERE |
| Avatars | anime-proportioned sprites with a creator (hair, eyes, coat, scarf) |
| Sword skills | **sword arts**: wind-up glow, light ribbons, a called-out name, a cooldown, unlocked by level |
| Death of a foe | it shatters into glowing shards |
| Lock-on | floating HP bars, names and a target cursor |
| System UI | translucent holographic panels, party frames, LEVEL UP and VICTORY banners |
| Floors | each floor is its own island with a boss; beating it opens the way up |

### The floors

| Floor | Name | Biome | Floor boss | New foes | New sword arts |
|---|---|---|---|---|---|
| **1** | **Frostmere** ✅ | frozen isle, pinewood, crags | **the Hollow** | slimes, shades, wolves, hares | Comet Thrust, Gale Whirl, Sixfold Rush |
| **2** | **Ashgrove** ✅ (v0.4) | burnt forest, ember vents, lava | **the Cinder Stag** | ember sprites, char boars | Flare Rise; Cross Ember |
| 3 | The Sunken Arcade | drowned ruins, tide pools | the Tide Archon | eels, shell knights | a parry art; a water-step dash art |
| 4 | Glasspeak | crystal mountain, mirrors | the Prism Knight (a duel) | shard bats, mirror copies of you | a 4-hit chain art |
| 5 | Starfall Spire | a tower above the clouds | the Last Lantern | everything, remixed | the finisher art |

**How climbing works:** beating a floor boss opens the **Ascent Gate** at that floor's shrine. Your level, arts, gear and
feats come with you; camps and fires stay on the floor you built them. Each floor adds 2 to 3 foes, one boss, 1 to 2 arts
and a crafting tier. With M3's servers, floor bosses become **raids** for a party, and the first group to clear a floor
on a shard gets their names on the gate.

**Next for arts:** art chaining (start a second art within 0.25 s of the first ending for a damage bonus and no
wind-up), art mastery (use raises an art's rank: faster wind-up, then a bigger ribbon), and a two-player link art in M3.

## 0.1 v0.2 "The Long Night": what we built and why

Ranked by impact for the effort, from the [research](RESEARCH.md). Every line answers a finding.

| # | Feature | Why (finding) | Design numbers |
|---|---|---|---|
| 1 | **Sound**: ~30 synthesised SFX, day/night/boss music, mute | v0.1 was silent | compressor on master, ±8% pitch variation, iOS audio session = playback |
| 2 | **Hit-stop + trauma shake + directional kick** | the top game-feel upgrade in every source | 40 ms hit, 100 ms finisher/crit, 250 ms boss kill; shake = trauma² × 6 px |
| 3 | **3-hit combo + 120 ms input buffer** | one swing felt flat | 0.25 / 0.30 / 0.45 s; 3rd hit: wider arc, ×1.6 dmg, big knockback |
| 4 | **Crits, kill pops, marks left on the ground** | kill feedback | 12% crit ×2; marks fade over 25 s |
| 5 | **Canopy fade + thinner forests + open shrine clearing** | hero vanished, forest was a maze | trees at 45% alpha when you're behind them; pinewood 42% → 22% |
| 6 | **Objective tracker: a 10-step first questline with a direction arrow** | no goal after the first tip | one goal on screen at all times; each step gives XP |
| 7 | **XP and levels** | progress you can feel | level n needs 30 + 25n XP; +6 max HP per level |
| 8 | **Fire fuel**: fires burn wood, light radius = fuel; feed them | "light as a hard safe zone with a fuel gauge" | 100 fuel ≈ 170 s; +25 per wood; radius 34–64 px |
| 9 | **Rested buff** after 8 s by your fire | Valheim comfort | 150 s: ×2 regen, −40% warmth loss, +20% storm charge |
| 10 | **Gravestone death + sim-player revive** | loot loss is the #1 quit reason; revives make death social | gear is kept; materials go in a grave you walk back to; a nearby sim player can revive you at 50% HP |
| 11 | **Hollow rework**: 45 s warning with an edge arrow, charge-up tells, phase 2 at 50% | readable bosses, warning stings | orb rings wind up 0.6 s; slam 1.0 s; phase 2 summons shades + spiral |
| 12 | **Tool tiers**: Stone Pick → iron ore in the crags → Iron Blade → Stormglass (needs the Hollow's charm) | boss- and tool-gated progression | blade dmg 2 / 3 / 4 / 5; ore rocks are speckled orange |
| 13 | **Snow hares (meat, hide) + cooking** | berries were the only food | cooked meat +32 food; raw +6 and a little damage |
| 14 | **Wolves at night**: packs, howl, a 0.45 s crouch tell, then a lunge | telegraphs you can read | 8 HP, 10 dmg, drop hide + meat |
| 15 | **Building**: wooden walls (block foes), bedroll (your respawn point) | comfort, a reason to build | walls snap to the 16 px grid, 40 max |
| 16 | **Blizzard nights** | weather, tension | 35% of nights from night 2: −50% warmth faster, wind streaks |
| 17 | **Better controls**: joystick dead zone 12% remapped, base follows the thumb, 20 px edge guard, aim cone ±40° with target memory, camera look-ahead | research numbers | see RESEARCH §4 |
| 18 | **Full-screen map** with markers (you, fires, bell, grave, bed, quest target) | where am I, where's the bell | tap the minimap |
| 19 | **Feats** (achievements) | collections are respected; streaks are not | 12 feats, never expire, no daily anything |
| 20 | **Fixed 60 Hz step** | first step toward a shared sim for M3 | accumulator, max 5 steps a frame |

**Explicitly not in v0.2:** real servers (M3), chests, PvP, classes, daily rewards (never).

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
6. **Library:** plain Node `ws` and our own protocol (we already have the `Net` seam). Self-hosted Colyseus is plan B
   if rooms and reconnection get painful. Firebase RTDB and Supabase Realtime were ruled out for gameplay (relay
   only, and their quotas run out within hours at 50 players). Hathora and Deno Deploy shut down in 2026.
7. **Hosting:** Fly.io, one 512 MB machine in one region (~$0–4 a month). Cloudflare Durable Objects (~$5 a month) is the
   zero-ops alternative. The static client stays on GitHub Pages.
8. **Messages** (JSON first, binary later behind a codec):
   `{"t":"in","seq":812,"tick":4410,"mx":-1,"my":0,"act":1}` up, and
   `{"t":"snap","tick":4412,"ack":812,"ents":[[17,1032,877,3,90]],"rm":[22]}` down. Positions are fixed-point ×16.
9. **Do now in the client:** fixed-step sim (done in v0.2), then in M1: move the sim into `shared/` with seeded
   randomness and tick-based cooldowns; local, bot and remote heroes all driven by one `applyInput`; numeric
   entity IDs; a LoopbackNet with fake latency for testing; world changes as an event log on top of the seed.

**What exists today:** `js/net.js` is the transport seam. It uses BroadcastChannel so every open tab shares the
world, and five **simulated players** fill the island so the shared-world feel can be tuned before the server exists.
The UI always says which players are simulated.

**Social, in order:** chat (M3) → parties and shared XP (M3) → trading post at the shrine (M4) → guild camps with a
shared fire and chest (M4) → shrine raids where the Hollow attacks a camp (M4).

## 8. Art direction

| | Rule |
|---|---|
| Grid | 16 px tiles, 24×31 anime-proportioned avatars (from v0.3), bosses 3 to 6 tiles tall |
| Palette | cool sky blues and pinewood greens, with three accent colours: **ember** (fire, warmth), **shade green** (the Hollow, danger), **storm blue** (your power) |
| Light | dithered, stepped light pools at night; no smooth gradients in the world |
| Sword arts | each art has one colour (comet blue, gale orange, rush violet); ribbons are white-hot at the blade and cool to that colour |
| System UI | translucent navy glass, thin cyan edges, cut corners; one pixel font |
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
| **M0** | Prototype ✅ v0.1 | the loop is playable on a phone in under a minute | done |
| M1 | Feel and art | **v0.2 ships the feel, sound, questline and progression half (see §0)**; still to come: 4-way attack frames, autotiling, sim/client split | 2–3 wks |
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
