# Research (December 2026)

> **Status, December 2026 (v2.37).** Research for the first builds. The game-feel numbers and the online options are still the reference; the playtest audit describes the old 2D prototype.

What the genre gets right and wrong, how to make a phone action game *feel* good, and how to put the "MMO" in it
without a budget. Each section ends with **→ for us**: what changes in PocketRealms because of it.

Three research passes (genre and players, game feel and mobile controls, online architecture), plus a playtest audit
of v0.1. Sources are at the bottom of each section. Numbers marked *(rule of thumb)* are practitioner guidance rather
than measured.

---

## 1. Our own playtest of v0.1

| Finding | Severity | Fix in v0.2 |
|---|---|---|
| The hero disappears behind pine canopies (only the name tag shows) | 🔴 | Canopy fade when you're behind a tree |
| Pinewood at 42% density: in 2.5 s of walking you get about 2 tiles | 🔴 | Thin forests to ~22%, open clearing around the shrine |
| After the first tip there's no goal | 🔴 | Objective tracker with a 10-step first questline and a direction arrow |
| No sound at all | 🔴 | Synthesised SFX for every action + day/night/boss music |
| The 5 simulated players do ~7 dps and can kill the Hollow without you | 🟠 | Sim players chip in, you carry the fight |
| Tips appear mid-screen over the hero | 🟠 | Tips move under the HUD |
| One swing, no hit-stop, no combo | 🟠 | 3-hit chain, hit-stop, trauma shake |
| Death takes half your wood and stone instantly, with no way back | 🟠 | Gravestone you can walk back to |
| Only 5 recipes, berries are the only food | 🟡 | Tools, iron, hares, cooking, walls, bedroll |

## 2. The genre: what players love and hate

**Hated (and common):**
- **Energy and travel gates.** Last Day on Earth charges energy to travel between map locations (about $1 per 70 energy, or 15 per ad); Grim Soul and Westland reviews call it "pay to progress".
- **Losing everything on death**, especially to a crash, on a phone.
- **Offline raiding.** "Logged in to find my base looted" drives quits in every game that allows it.
- **Streaks that reset, login pop-ups, FOMO timers, notification spam.**
- **Joysticks that snag on objects; inventories that block movement** (Don't Starve: Pocket Edition's main complaints).

**Loved:**
- **Fair difficulty.** Grim Soul is "a masterpiece of atmosphere", and players blame the grind on monetisation, not on difficulty.
- **Boss-gated progression.** Valheim and Core Keeper: each boss drops the key or material for the next tier, so the world opens in steps.
- **Death as a co-op moment.** In Don't Starve Together you become a ghost and a friend revives you; Valheim's tombstone gives your gear back plus a buff.
- **Comfort rewards.** Valheim's *Rested* buff (7 min + 1 min per comfort point) makes a cosy base worth building.
- **Community.** Tibia and Graal players stayed for years because their friends were there, not for content.
- **Fair business.** Soul Knight's one-off purchases and monthly updates were called "extremely fair".

**Numbers:**

| | Don't Starve | Minecraft | Terraria | Stardew | Valheim | **PocketRealms v0.2** |
|---|---|---|---|---|---|---|
| Day length | 8 min | 20 | 24 | ~14 | ~30 | **6 min** (4 day + 2 night) |
| Inventory | 15 + pack | 36 | 50 | 12–36 | 32 | **stacks, no slots yet** |
| Mobile session (median) | | | | | | **5–6 min** (GameAnalytics); top quarter 8–9 |

**→ for us:**
1. No gates, ever (confirmed as the series rule).
2. A gravestone instead of loot loss.
3. A friend (or a sim player) can revive you.
4. Bosses gate the next tier.
5. A *Rested* buff by your own fire.
6. One clear goal at all times.
7. Any challenge must be finishable inside one 6-minute session.

Sources: [pocketgamer.biz: LDoE monetisation](https://www.pocketgamer.biz/how-does-last-day-on-earth-survival-monetise/) · [Grim Soul review](https://androidguys.com/reviews/grim-soul-review/) · [Don't Starve PE review](https://www.pocketgamer.com/dont-starve-pocket-edition/review) · [DS clock](https://dontstarve.wiki.gg/wiki/Clock) · [DST ghosts](https://dontstarve.wiki.gg/wiki/Ghost_Characters) · [Valheim deep dive](https://bottomfeeder.substack.com/p/design-deep-dive-valheim) · [Valheim rested](https://mobalytics.gg/gamebase/guides/valheim-comfort-rested-guide) · [Core Keeper skills](https://core-keeper.fandom.com/wiki/Skills) · [Necesse review](https://exploringthegames.substack.com/p/necesse-survival-colony-sim-review-fair-games-aps) · [Graal](https://mmohuts.com/review/graal-online-classic) · [Tibia](https://massivelyop.com/2022/01/15/the-game-archaeologist-talking-25-year-old-tibia-with-cipsoft/) · [Soul Knight review](https://toucharcade.com/2017/03/10/soul-knight-review/) · [GameAnalytics benchmarks](https://gamedevreports.substack.com/p/gameanalytics-mobile-gaming-benchmarks) · [Rust wipes](https://www.gamespot.com/articles/rust-force-wipes-schedule-explained/1100-6505244/) · [Once Human seasons](https://www.pcgamer.com/games/survival-crafting/once-human-season-reset)

## 3. The first ten minutes

- **Put the most fun mechanic first.** Give a goal that can be finished in one session, and end the session on a high (Unity, Roblox onboarding guides).
- **Measure onboarding as a funnel.** One unverified source claims players who fail in the first minute churn at much higher rates.
- **Rewards people respect:** progress tracks that never expire, achievements, collections, cosmetics earned in play (Deep Rock Galactic).

**→ for us:** a 10-step first questline. Each step has a direction arrow, and step 6 is "survive your first night".

```mermaid
flowchart LR
  A[Chop 5 wood] --> B[Mine 3 stone] --> C[Light a campfire] --> D[Hunt a hare] --> E[Cook and eat]
  E --> F[Survive the night] --> G[Craft a stone pick] --> H[Mine 3 iron] --> I[Forge the iron blade] --> J[Drive back the Hollow]
```

## 4. Game feel: the numbers

| Technique | Value | Source |
|---|---|---|
| Hit-stop, light hit | 30–50 ms | Vlambeer used ~20 ms; Smash scales with damage |
| Hit-stop, finisher / crit | 80–140 ms | critpoints, SSB wiki |
| Screen shake | trauma 0–1, offset = trauma² × 6 px, decay ~1.8/s | Eiserloh (GDC), Bevy example |
| Directional kick | shake *away* from the hit | Nijman, "Art of Screenshake" |
| 3-hit chain | hits at 0 / 250 / 550 ms; next press accepted from 60% of the swing; reset after 450 ms | *(rule of thumb)* |
| Input buffer | 100–150 ms | Celeste uses ~83 ms of forgiveness |
| Dash i-frames | first ~75% of the dash | Enter the Gungeon *(player claim)* |
| Post-hit i-frames | 600–1000 ms, blink 60–80 ms | *(rule of thumb)* |
| Telegraph wind-up | ≥400 ms normal, 600–900 ms heavy; pose + flash + rising sound | human reaction ≈250 ms (WPI study) |
| Joystick | floating, dead zone 10–15% remapped, travel 40–55 px, base follows past 1.3× | Apple HIG, Game Developer |
| Buttons | ≥44 pt; main attack 64–80 pt; arc around attack | Apple HIG, Material |
| Camera | `k = 1 − e^(−8·dt)`, look-ahead 20–30 px, whole-pixel snap | Keren, "Scroll Back" |

**→ for us:** all of the above in v0.2, plus:
- Crits (12%) with big yellow numbers.
- Kill pops that leave marks on the ground.
- Aim-assist cone (±40°) with target memory.
- Canopy fade.

## 5. Sound

- Use a DynamicsCompressor on the master bus. Vary pitch by ±5–10%. Cap voices.
- Schedule music ahead with a lookahead scheduler (Chris Wilson, "A Tale of Two Clocks").
- **iOS:**
  - Unlock audio on touch (touchstart *and* touchend).
  - Set `navigator.audioSession.type = 'playback'` so the silent switch doesn't mute the game.
  - Re-check the audio state after the app returns from the background.
- `navigator.vibrate` **does not work on iOS Safari**. Haptics are Android only.

**→ for us:** `js/audio.js` synthesises about 30 SFX and three music moods (day, night, boss) with no audio files.

## 6. Going online: what it costs and how

| Option | Server-authoritative fit | ~50 players | Solo-dev effort | Verdict |
|---|---|---|---|---|
| **Node + `ws` on Fly.io** | excellent; can reuse our sim modules | ~$0–4/mo | low–medium | ✅ **M3 pick** |
| Colyseus (self-hosted) | very good; rooms, deltas, reconnect | free + host | medium | plan B |
| Cloudflare Durable Objects | workable; one object per shard | ~$5/mo | medium, lock-in | zero-ops option |
| Nakama | good | DB + ops | high | too heavy |
| Firebase RTDB / Supabase Realtime | relay only, not authoritative | quotas blow up | low | ❌ for gameplay |
| Hathora / Deno Deploy | shut down in 2026 | | | ❌ |

**Netcode for a 2D action game:**
- 20 Hz sim, 10–20 Hz snapshots.
- Draw other players ~100 ms in the past.
- Predict and reconcile your own movement.
- Only send what's near you: 16×16-tile chunks, a 3×3 window.

**Bandwidth (our own estimate):** ~3 KB/s per player in binary, ~12 KB/s in JSON. Start with JSON.

**Anti-cheat:**
- Clients send **inputs only**; the server owns movement, damage, drops and crafting.
- Verify the Firebase ID token in the first message.

**Persistence:**
- Players save on disconnect, death and trade, and every 60–120 s.
- World changes save per chunk as a log on top of the seed.

**→ for us now (M1):**
- Fixed-step simulation and a `Net` interface with connect/status. *(v0.2 adds the fixed step.)*
- Later in M1: move the sim into `shared/`, with seeded randomness and tick counters.
- World changes as events.

Sources: [Colyseus pricing](https://colyseus.io/pricing) · [Fly.io pricing](https://fly.io/docs/about/pricing/) · [Durable Objects pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) · [Hathora shutdown](https://gamesbeat.com/hathora-acquired-will-exit-game-infrastructure-biz-and-hand-over-customers-to-nitrado/) · [Deno Deploy migration](https://docs.deno.com/deploy/migration_guide/) · [Firebase RTDB limits](https://firebase.google.com/docs/database/usage/limits) · [Supabase Realtime quotas](https://supabase.com/docs/guides/realtime/quotas) · [Gambetta: client-server](https://www.gabrielgambetta.com/client-server-game-architecture.html) · [Gaffer: snapshot interpolation](https://gafferongames.com/post/snapshot_interpolation/) · [Valve: Source networking](https://developer.valvesoftware.com/wiki/Source_Multiplayer_Networking)

Game-feel sources: [critpoints: hit-stop](https://critpoints.net/2017/05/17/hitstophitfreezehitlaghitpausehitshit/) · [SSB hitlag](https://ssbwiki.com/Hitlag) · [Vlambeer advice](https://gamedeveloper.com/design/vlambeer-co-founder-shares-advice-on-building-better-action-games) · [Celeste forgiveness](https://maddymakesgames.com/articles/celeste_and_forgiveness/) · [Telegraphing](https://gamedeveloper.com/design/enemy-attacks-and-telegraphing) · [Reaction time study](https://web.cs.wpi.edu/~claypool/papers/reaction-time/paper.pdf) · [Thumbstick dead zones](https://www.gamedeveloper.com/disciplines/doing-thumbstick-dead-zones-right) · [Apple HIG game controls](https://developer.apple.com/design/human-interface-guidelines/game-controls) · [vibrate support](https://caniuse.com/mdn-api_navigator_vibrate) · [WebKit audio session bug](https://bugs.webkit.org/show_bug.cgi?id=251532) · [web.dev audio scheduling](https://web.dev/articles/audio-scheduling) · [Red Blob autotiles](https://www.redblobgames.com/articles/autotile/claude/) · [Canvas memory on iOS](https://pqina.nl/blog/total-canvas-memory-use-exceeds-the-maximum-limit/)

## 7. World of Warcraft: what to learn from it (December 2026)

The player asked for this one. PocketRealms stays its own game with its own world, names and art; these are design lessons, not things to copy.

**What made it work**

- **Quests replace grinding.** Before it, the fastest way to level was to camp one monster spawn. It made a large number of simple quests the main road, so every kill has a reason and the game always tells you where to go next. This came out of a playtest where newcomers ran out of quests at once and had no idea what to do.
- **Depth first, then accessibility.** The team designed the deep game, then made it approachable: a clear interface, and the whole level range playable alone.
- **Vary the asks.** Its own designers later called "four kill quests in a row, then four collection quests in a row" bad design.
- **Art reads at a glance.** Strong silhouettes, exaggerated shapes and bright but controlled colour, so you recognise a creature or a place from far away. This also ages well.
- **Bosses stay simple.** Dungeon bosses are usually held to two phases and about three mechanics at once, and should leave the player choices rather than a script.
- **Housing is social.** Its new housing puts homes in neighbourhoods, with shared goals that level the neighbourhood up and unlock more, and furniture earned from quests, feats and vendors.

**What PocketRealms could take**

1. A quest board in each camp with many short, mixed tasks (hunt, gather, deliver, build, explore, escort), never two of the same kind in a row, so there is always a next thing to do.
2. A marker on the map and compass for the current quest.
3. Rested bonus: sleeping in your own bed gives bonus XP for a while. We already have beds and "Rested"; this gives the house a purpose in the levelling loop.
4. A small dungeon per floor: a few rooms, one boss with two phases and no more than three attacks.
5. Roles when online: gear or sword arts that lean toward guarding, mending or striking, so a party of three has jobs.
6. Furniture as rewards: trophies and decorations from bosses, feats and quests, placed in your house.
7. Neighbours: when online, homes near each other form a hamlet with a shared goal.
8. Keep checking every new sprite as a black silhouette at game size. If you cannot tell what it is, redraw it.

Sources: gamedeveloper.com "Learning from World of Warcraft's quest design mistakes"; raphkoster.com notes on Rob Pardo's AGC keynote; pcgamer.com "Five ways World of Warcraft changed MMOs forever" and its piece on the questing playtest; 80.lv "The strings of environment design"; wowhead.com BlizzCon 2017 "Design a dungeon boss"; Blizzard "Come home to Azeroth with housing"; icy-veins.com neighbourhoods guide.
