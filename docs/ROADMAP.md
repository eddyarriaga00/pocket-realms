# Roadmap

## Direction (set by the owner, 19 December 2026)

- **Setting: Japan in the 1800s, with magic.** Horses, not cars. Katana, paired swords and bows. Combat and magic should feel like Elden Ring: weighty, stamina and timing, paired blades, spells that cost focus.

PocketRealms is a **medieval anime magic story game**. The opening (Lost Forest, Arlen years) leads to the main game: **Aetheris College of Magic**, and navigating college life in full: classes, exams, dorm, friends, rivals, money, the breach under the school.

Working rules that follow from this:

- One hero for the whole story. No swapping characters mid-game.
- Spoken lines are subtitles at the foot of the screen (Witcher 3 / Elden Ring), never a corner log.
- New work should fit a medieval magic world. Modern-city systems from the old game (cars, phones, guns, konbini) are legacy: do not extend them, and move them off the story path as college content replaces them.
- Build first. Run the story and bug checks about once an hour, not on every change.

### The beginning comes first (owner, 19 December 2026)

The owner wants chapters 1 to 7 of the screenplay ([ECLIPSE.md](ECLIPSE.md)) perfected and playing well before anything later. The hero's name in the story is Shibu. State of the 3D opening against the screenplay:

| Screenplay | In the 3D opening |
|---|---|
| 1 Why we leave a light (age 7) | Told as the opening plates and memories at the red post. Not playable as a seven-year-old. |
| 2 The night you arrived | Memories at the red post (the hundred bells). |
| 3 The house on stilts (7 to 11) | Not playable. Elias's lessons appear only as notes. |
| 4 One more mark | Playable: the bell, the thread, the north window, the promise. No memorial under the pine with the spare cloak yet. |
| 5 Two places at the table | Playable: the second cup. Keepsake choice added in 2.43.0 (`f.keepsake`: bell, thread, book). |
| 6 Eclipse | Differs: the game awakens against a bound shade at the buried sword, the screenplay against a glassback in the white ravine with a broken bow and an escape down the river. The private system window was added in 2.43.0. |
| 7 The empty chair | Winter quests are playable. Study choice and the pear added in 2.43.0 (`f.study`: bridge, healing). The pear is told, not played. |

**2.44.0 Childhood.** Chapters 1 to 3 are playable before the age-twelve opening (`js/eclipse/childhood.js`, glue in `js/game.js` under "Childhood", state `f.child = {beat, i, said, done}`). Sixteen beats: title cards, painted scenes, walks, a row of tracking marks, four table games (flint, flour map, anatomy, measuring thread), the bell chase played as Elias, and the drill to the birches. New characters get it unless the page is opened with `?nochild`, which every tool in `tools/` now passes. Still to do there: generated art for the table games, Elias carrying a visible bundle, a real night sky for the chase, the cottage interior instead of the doorstep, and a pass on pacing on a real phone.

**2.45.0 The director.** `G.storyCam` (in `js/game.js`) returns a framing `{id, at, yaw, orbit, dist, pitch, y, k}` for the current story moment and `world3d.js` blends it in ("story shots"). Used for chapter cards, table games, the chase, the drill and the private window. Chapter cards (`chapterCard`) run on game time. Names are fixed: `P.name` is the chosen hero's name from `PARTY.HEROES`.

Next for the beginning: a playable white ravine awakening, the memorial under the pine, a playable childhood lesson with Elias, and a pear-cut precision exercise.

### College so far

- 2.42.0: lecture hall (`js/eclipse/college.js`, shown through `js/civic.js` when enrolled). Five courses, three lectures each, two a day, marks and grades, a benefit per course.
- Next: term exams, dorm room 306 with Niko, a daily timetable with set hours, clubs, tuition and the stipend, rivals, and the breach under the college. The lecture hall still sits in the old city Academy building; it needs its own medieval college grounds.

## Where the game is now (v2.37, 18 December 2026)

| Layer | State |
|---|---|
| **Eclipse opening** | Playable start to finish in 3D: the Lost Forest at twelve, the oath, ten optional winter quests, the rescue, the Arlen years at fifteen to seventeen, the scholarship at eighteen. Two rescue routes, Standard and Hardcore. See [LOST-FOREST.md](LOST-FOREST.md). |
| **Aetheris** | The arrival is an illustrated sequence; Ilsa's first assignment hands over to the city. Playable college interiors are future work. |
| **The city and beyond** | Open world with travel, building, phone apps, vehicles, jobs, weather and wayfinding, Relay roadside life and the Lantern Coast. |
| **Characters** | Six hero wardrobes on one rig, ages 12 to 18, plus story meshes for the cast. Hands grip, the sword has a three-cut combo, long guns shoulder. See [ANIMATION.md](ANIMATION.md). |
| **Online** | Simulated players only. Real servers remain the largest gap ([MISSING.md](MISSING.md) §1). |

### Recent releases

| Version | Name |
|---|---|
| 2.38 | Eclipse · Jab, cross, hook |
| 2.37 | Eclipse · Steel in hand, then 2.37.1 · Both hands and 2.37.2 · Hands on the bars |
| 2.36 | Eclipse · The road home |
| 2.35 | Eclipse · The measuring thread |
| 2.34 | Eclipse · Six silhouettes |
| 2.33 | Eclipse · First winter |
| 2.32 | Eclipse · The last watch |
| 2.31 | Eclipse · The Arlen years |
| 2.30 | Eclipse · The Lost Forest |
| 2.24–2.29 | First Light, Sakura Streets, Smoother City, Pocket Kit, Lighter loading, City light |
| 2.17–2.23 | Safe Streets, Choose Your Hero, Field Notes, At Your Pace, Global Lounge, Behind the Wheel, Street Life |
| 2.12–2.16 | City Signals, The Fourth Note, Weather & Wayfinding, The Lantern Coast, Relay |

Every release is listed with its notes in [`updates.json`](../updates.json), which the in-game **What's new** reads.

### Next for animation

Done in 2.39.x: look-at for everyone, a swim stroke and treading, eased falls, enemy guard / wind-up / stagger stances, backward stride, the skiff tiller, a seated cart driver with a wheel, and the plaza and quest route taken off gold.

Still open: a sneak that uses `Crouch_Fwd_Loop`, a brace for the off hand when a child shoulders a long gun, sideways strafing steps, and a phone feel-test of cut, dash and landing timing.

## Early milestones

The table and notes below are the original roadmap from the 0.x prototype, kept for history.

| Milestone | Status | Version |
|---|---|---|
| **M0 · Prototype** | ✅ done | 0.1.0 |
| **v0.2 · The Long Night** | ✅ done | 0.2.0 |
| **v0.2.1 · Light and shadow** | ✅ done | 0.2.1 |
| **v0.3 · Sword Arts** (Floor 1 · Frostmere) | ✅ done | 0.3.0 |
| **v0.4 · Ashgrove** (Floor 2, the Cinder Stag) | ✅ done | 0.4.0 |
| Floors 3–5 | planned, see [PLAN §0](PLAN.md) | 0.5+ |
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

## v0.3.0 · Sword Arts

The anime virtual-world direction (see [PLAN §0](PLAN.md)). Original names, characters and screens throughout.

- [x] Avatars: 24×31 anime-style sprites drawn in code (big head, eyes with highlights, 4 hair styles, 8 hair colours, 6 eye, coat and scarf colours), auto-outlined
- [x] Character creator on the start screen with a preview that turns and walks; the look is saved and sent to other tabs
- [x] Sword arts with pre / act / post phases and movement lock: Comet Thrust (Lv 1, 5 s, a 64 px piercing lunge), Gale Whirl (Lv 3, 7 s, 2 spins, 3 hits around you), Sixfold Rush (Lv 5, 11 s, 6 cuts, the last ×3)
- [x] Light ribbons with a white core, a glowing raised blade during the wind-up, art light in the night light map, name callouts
- [x] Shatter deaths for every foe and the Hollow; expanding rings
- [x] Floating HP bars, names and a target cursor
- [x] Holographic HUD: player frame with HP colour and numbers, party frames, art buttons with cooldown sweeps and locks, a boss bar that takes the party slot
- [x] The dive intro (skipped with `?nodive`, `?boss` or reduced motion), queued system banners: FLOOR 1 · FROSTMERE, LEVEL UP, VICTORY
- [x] Sim players take damage, regenerate, and fire their own arts in boss fights
- [x] Bigger pines and oaks to match the new scale

## v0.4.0 · Ashgrove

- [x] The Ascent Gate beside the shrine: sealed until the Hollow falls, then **Ascend** with the use button; a dive, then FLOOR 2 · ASHGROVE. **Descend** goes back
- [x] Floor 2 world from its own seed: lava rivers with a crust edge that glow in the light map, black sand, ash meadows, charred wood, cinderfields, basalt crags with ember seams
- [x] Props: charred trees, ember oaks, basalt rocks, cinderite (red-veined ore), ember bushes (emberberries), smoking vents that keep you warm
- [x] Ash fall and rising embers; a warm smoky ambient; no cold or blizzards on Floor 2, a softer night drain
- [x] Ember sprites (drift, flash, spit fireballs) and char boars (scrape, charge, crash and get dazed for double damage)
- [x] The Cinder Stag: lane-telegraphed charges that leave burning ground, flare rings and ember volleys from its antlers, 3-ring stomp shockwaves you dash through, rage at half HP (chained charges, summons ember sprites)
- [x] Sword arts Flare Rise (Lv 6, 3 fire geysers) and Cross Ember (Lv 8, an X that bursts), keys 4 and 5; a loadout in MENU puts any art on buttons 1 to 3
- [x] Cinderplate (+30 max HP, immune to burning ground) and the Emberbrand (damage 7, flame slashes, needs the Cinder antler)
- [x] 6 more quests, 4 more feats; per-floor saves (fires, walls, bed, grave stay on their floor); peers only see players on the same floor
- [x] Dev: `?floor=2`

## v0.5 · Building (a Minecraft / Terraria mix, top-down)

- [x] B1 Build mode: tile-snapped ghost, piece bar, floor / wall / door / window, remove with refund, saved per floor
- [x] B2a Indoors: an enclosed room (up to 60 tiles) counts as shelter: Home buff, warmth, lamplight at night
- [x] B2b Log walls with a top face that join up; shingled roofs over floored rooms that lift away when you step in; foes don't spawn in rooms
- [x] B3a Stone walls and slab floors, standing torches that light the night, tables; furniture stands on floors
- [x] B3b Workbench (needed nearby to build a chest) and chests that store your items
- [x] B4a Farm plots: plant a berry, watch it grow, pick three
- [x] B4b Stone paths you walk faster on, and fences that join up and keep foes out
- [ ] B4c Shaping the land: dig and place dirt and stone tiles
- [x] B5a Beds you sleep in to skip the night and wake at, chairs, lanterns
- [x] B5b Signs you can write on, a furnace that cooks all your meat and smelts stone into iron
- [x] B6a Bridges that reach out over water (and lava) from a bank, gates in fences
- [ ] B6b A second storey and stairs, painting walls, boats

## How to test a build

1. Open https://eddyarriaga00.github.io/pocket-realms/play.html on your phone.
2. Make your avatar, name yourself, dive in.
3. Follow the quest panel and the yellow arrow: chop, mine, craft a campfire, hunt a hare, cook and eat.
4. Wait for night (about 3.5 minutes). Feed the fire with the gold button; stand in its light and shades and wolves stay out.
5. Walk to the bell beside the shrine and tap **Ring**. Fight the Hollow and use ⚡ when it glows.
6. Let yourself die once: your materials should be in a grave you can walk over, or choose to be revived.
7. Shortcut for testing: `play.html?boss` starts straight into a boss fight.
8. Open a second tab: you should see the other tab's hero with a green name.

## Rollback

Every version is a commit on `main`. To roll back, revert the commit and push; Pages redeploys in about a minute.

## 2.46.0: the Eastern Forest (map, step one)

- Walking bounds for the whole forest story are now `CHILD_BOUNDS` (x 428–481, y 132–312) at every age; the old clearing bounds only size the painted chart.
- Childhood beats are spread out: chase from the forest edge (445,296), tracking to the eastern shore (470.5,209.5), measuring in the south meadow (437,250).
- Off the painted chart the minimap falls back to the world minimap and the map button opens `openRegion()` (crop of the world atlas, named sites).
- Still to do for an open-world feel: move age-12 objectives out of the clearing, give each area its own look and landmarks, new regions beyond the eastern landmass (the world is 498×498 tiles), remove the yellow road tile colour from the atlas.

## 2.47.0: story cards shot in the game

- `tools/studio.cjs` + `tools/studio-shots.cjs` stage each card (hero, cast by name, foes, hour, camera) through `__game.studio` and write `icons/eclipse/<id>.webp`. `OUT=dir` writes proofs only. Re-run one card with `node tools/studio.cjs <id>` while a server is on :48252.
- Substitutions where the game has no model yet: the glassback is a shade, Mara is Elena with a lantern, Niko is Leo, the bus/letter/form/spoon/pear cards are location shots, interiors are shot outside the building.
- Next: shoot the table cards inside the cottage rooms, give the hero an empty hand in child shots, a real glassback model.

## 2.48.0: Chapter 1 script

Chapter 1 is one evening, and it is the anniversary of the night the child arrived, which is why Elias tells the story tonight.
Beats 0–5: card, the seventh mark (red post, white thread tied on the wrist), follow Elias to the lamp (boot lace, lock and lamp), light the lamp, walk home (bolts, bent nail, the tin on the shelf), the kitchen table.
Seeds planted for later chapters: the marks are yearly (Ch4 "One More Mark"), the white thread on the wrist (Ch4), the bent nail and the bell in the tin (Ch3 bell above the door, Ch5 keepsake), the anatomy book (Ch3, Ch5), "everything that grows has a mark it will not pass" (Ch6 growth limit).
Invented beyond the story document, to confirm with the author: Elias was the king's archmage who kept the last bridge shut for eleven winters, then opened it, and was exiled for it; the mother stood beside him that night; the river is called the Aozora; marks are cut on the arrival night.
Beats may carry `say:[[seconds,'line']]`, spoken by Elias as subtitles while the beat is active. Saves from before 2.48 shift by one beat (`child.v`).

## 2.49.0: Chapter 1 music and the lamp

- Each childhood beat names its cue (`cue:` in `childhood.js`, read by `storyCue`). New cues `lamp` (One Flame) and `wars` (Sixty Winters) are composed in `tools/eclipse-score.py`; `python3 tools/eclipse-score.py lamp wars` renders only those.
- `f.child.lit` is set when the flint game is won; the wayside lamp glass, flame and light follow it while the childhood is active.
- The music API account had no credits, so generated music was not used.

## 2.50.0 – 2.51.0: bow, stride, footing

- Hunting bow (`WEP.bow`): hold to draw, release to loose; arrows are real projectiles (`bowTick`) that stick in what they hit. The story allows only fist, sword and bow (`OF_THE_AGE`).
- Stride matched to ground speed (`GAIT`), per-foot slope footing in `person()`, sword footwork (`STEPS`), a sharpening step in `post.js`. See `docs/ANIMATION.md`.
- Still open: the story does not yet hand over the bow in a scene (Chapter 3 hunting lesson is the place); feet do not pitch to match a slope; modern legacy systems (cars, phone, shops) remain outside the Lost Forest.

## 2.52.0: story fixes

- Story stills carry a cache revision in `sw.js` (`STILLS_REVISION`); bump it whenever `icons/eclipse/*.webp` cards are reshot.
- The Chapter 2 chase names Elias as the one you play and shows the baby (`gear.baby` in `world3d.js`).
- Chapter 1 text moved to the Japanese setting. Other chapters still say kings and soldiers in places.

## 2.53.0: horse and paired swords

- `horse()` in `props.js`; `stable()` gives the campaign a horse after the childhood; `#bRide` whistles for it; attacks keep you mounted on a horse (not on the elk).
- `WEP.twin`: the off-hand blade hangs at `HILT_L`, `cutPose` mirrors the cut for the left arm, and `twinTick` lands the second hit.
- Still open for the Elden Ring direction: stamina, guard and guard counter, focus points and sorceries, a mounted cut animation of its own, lock-on camera.

## 2.54.0: stamina, focus, foxfire

- `spend(n)` and `tires()` in `game.js`: costs are fist 5, cut 9, finisher 14, paired cut 11, bow 10, dodge 16, sprint 5 a second; rest 0.75 s, then 36 a second.
- `WEP.charm` and `castCharm()`: foxfire rides the `arrows` list with `fire:1` and homes; `P.fp` refills at 2.5 a second.
- Not yet done from the Elden Ring list: guard and guard counter, heavy charged cut, lock-on camera, flasks, more spells, enemy poise.

## Monster references (for the next monster pass)

Monsters are to be drawn from Japanese yokai as Edo-period artists showed them, not from generic fantasy. Primary picture sources: Toriyama Sekien's *Gazu hyakki yagyo* (1776), the *Bakemono no e* scroll, and Yoshitoshi's prints.

- Oni: red or blue skin, two or more horns, tusks, tiger-skin loincloth, iron club (kanabo). The current Red Oni wears indigo cloth; a tiger skin would be closer.
- Tengu: Sekien draws a large bird of prey, not the later long-nosed mountain priest. Good for a flying enemy.
- Kappa: in the Edo period a hairy, otter-like river creature, not the modern green cartoon. Good for the river and the eastern shore.
- Nue: a hybrid of several animals (monkey face, tiger limbs, snake tail in the usual telling). A candidate boss.
- Tsuchigumo (earth spider), jorogumo, gashadokuro: still to be looked up before modelling.
- The Glassback and the Hunter are the story's own breach creatures and stay invented.

## Witcher 3 mechanics: what is in and what is next

In (2.54 to 2.61): stamina and focus; five seals standing for the five signs (Kaen/Igni, Kaze/Aard, Mamori/Quen, Kekkai/Yrden, Shizume/Axii); the Sight (hold the minimap or V) for witcher senses; a bestiary that opens on first kill and names each thing's weak seal and oil; blade oils; meditation; monster contracts with a marked lair and a purse; a horse you whistle for.

Next: a notice board in the world to take contracts from, and a tracking stage (follow prints with the Sight) before the fight; potions with a toxicity bar, refilled by meditating; bombs; fast and strong attack as separate inputs; guard and counter; lock-on; adrenaline that builds as you land hits and powers stronger seals; timed dialogue choices; points of interest marked "?" on the map.

## Eclipse UI and Chapter 1 pass (2.62 to 2.67)

Done:
- Modern world removed at world generation (city, cars, signals); modern systems are off, not deleted.
- Story look in `css/eclipse.css`: ink, bone and blood palette; Cinzel and EB Garamond (OFL, in `fonts/`). Covers HUD, pause screen, menus, story pages, choices, subtitles, lesson cards, title, loading and chapter cards.
- Pause screen (`openPause` in `js/game.js`) replaces the phone in the story.
- No Japanese characters in the UI; seals are Fire, Gale, Ward, Circle, Hush with icons.
- Chapter 1 beats now: card, crickets (new), home from the meadow with the seventh-mark game (new), follow Elias, flint, walk home, supper and the map on the step. Saves migrate with `child.v = 3`.
- "Look" points on walk beats (`look:[[x,y,name,text]]`), sitting on the step (`sit:STEP`), dusk insects and owl.
- Windows and lamp panes recoloured to lit paper at load in `js/r3d/forest.js`.

Next for Chapter 1:
- The cottage and wayside lamp models are still European in shape. They need rebuilding as a raised farmhouse and a stone lantern.
- Stage the bootlace scene and the supper in the world, not only on pages.
- Elias should react when you wander off or stand idle.
- Journal, map and bestiary pages still use the older look.
- "Rest on the cottage steps" before fifteen should use the sitting pose.

## Forest research (Witcher 3, Elden Ring) and what it means here

Sources: CD Projekt's world-building write-up on 80.lv, SpeedTree's notes on the Witcher 3 forests, Game Developer's
"Art tips for building forests", an Unreal forum breakdown of Witcher-style per-tree fading, and reports of
FromSoftware's CEDEC talks on Elden Ring's environments.

Done in 2.78.0 and 2.79.0
- Crowns lifted onto tall trunks so the camera sits under the canopy (kit.js `CROWN`).
- Per-tree see-through uses the crown's real width and leaves a tree solid when the sightline only meets its trunk.
- Height mix: about one tree in seven is a giant, so young and towering trees stand together (Witcher 3).
- About one pine in twelve stands dead and bare: more trunks without more roof (Game Developer).

Still to do, in order of value
1. Cluster and clear: dense stands with real gaps between them instead of an even scatter; clearings, water or a rise
   to break every long walk (Witcher 3).
2. Undergrowth at eye level: ferns and shrubs at the base of trunks, fallen logs, stumps, a tree leaning on another.
3. A painted, slightly unreal palette per region rather than natural greens everywhere; fog and sky carry the mood
   (Elden Ring moved away from desaturated realism because it was forgettable).
4. Distance colour: far trees drift toward the sky colour so near trunks read dark against them.
5. Moving canopy shadows on the ground at low sun; birds crossing in the distance.
6. One landmark tree per region that can be seen from far off (the Erdtree lesson: a silhouette you steer by).
