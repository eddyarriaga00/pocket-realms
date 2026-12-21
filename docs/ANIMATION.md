# Animation

How characters move, and where to change it. Current as of v2.38.

## The rig

Every person in the game is a clone of one skeleton from `models/eclipse/growth.glb`: 53 Rigify deform bones
(`DEF-hips`, three spine bones, neck, head, shoulder / upper arm / forearm / hand and a full set of fingers per side,
thigh / shin / foot / toe). In code the dots are dropped, so `DEF-upper_arm.R` is `ch.bones['DEF-upper_armR']`.

- Bones run along their local **+Y**. For both hands **+Z** is the thumb side. The back of the right hand is +X; the back of the left is −X.
- Fingers curl about their own local **+X** on both hands. Thumbs mirror.
- The actor's frame: **+Z ahead, +Y up, +X to their left**. The right hand lives at −X.
- Six hero wardrobes (`avatar` 1–6) and the story meshes are fitted to this rig in `js/r3d/knight.js`. Ages 12, 15, 16, 17 and 18 scale the limbs, head and palms in `makeCharacter`. `knight.glb` carries geometry only.

## Clips

`Idle_Loop`, `Idle_Talking_Loop`, `Walk_Loop`, `Jog_Fwd_Loop`, `Sprint_Loop`, `Jump_Loop`, `Jump_Start`, `Jump_Land`,
`Crouch_Idle_Loop`, `Crouch_Fwd_Loop`, `Dance_Loop`, `Punch_Jab`, `Hit_Chest`, `Spell_Simple_Shoot`.

No clip keys the fingers, so a finger pose stays until code changes it. `Crouch_Fwd_Loop` is not used yet.

Clips are bound lazily: a passer-by binds only what it plays. `tools/stride.cjs` holds that, and that walk, jog and
sprint stay locked to one stride phase.

## One frame, in order

`animate(ch, dt, state)` in `js/r3d/character.js`:

1. Pick and blend the locomotion clips from `state.speed`; sample the jump by its real arc.
2. One-shot overlays: a jab (`punch`), a push-off, a landing or a flinch (`react`, `flinch`). The push-off plays when a jump starts from standing or a walk, and the landing when `state.air` ends after a real fall.
3. `mixer.update`.
4. Layers over the clip, each aimed in the actor's frame: head and gaze, seated legs, story work (`state.chore`), skating arms, then weapons.
5. Cloth, mouth, eyes and blink.

`person()` in `js/r3d/world3d.js` owns the root: position, facing, and the lean into turns and starts (`c.bank`, `c.tilt`). The rig pivots at the soles.

## Hands and weapons — `js/r3d/pose.js`

| Function | What it does |
|---|---|
| `fist(ch, side, k, thumb)` | Curl one hand, 0 open to 1 closed. Only writes when the value changes. |
| `reach(ch, side, point, w, pole)` | Two-bone solve: put a wrist on a world point, elbow toward `pole`. |
| `plant(ch, side, point, w, pole)` | The same for an ankle. |
| `turnHand(ch, side, quat, w)` | Give a hand a world orientation and let the forearm take most of the roll. |
| `startCut` / `cutPose` | The sword combo. |
| `carryPose` | Blade low at a walk, trailing on a sprint. |
| `shoulderGun` / `support` | Long gun to the shoulder, or a pistol pushed out on the midline; off hand to the fore-end or under the grip. |
| `hookPose` | Blows two and three of the fist combo: a straight left, then a right from the hip. `punch(ch, blow)` picks. |
| `dashPose` | Chest low and both arms swept back while `state.dash` is set. |

**Grip.** A blade, bat or staff sits at `hiltLocal` with rotation `HILT`: the grip crosses the palm, the blade leaves
by the thumb and leans toward the knuckles. Guns keep the frame their models were built in (`palmLocal`, in
`grip.js`), and turn over in the fist when shouldered.

**The combo.** `swing(ch, dur, dir, cut)` starts cut 0, 1 or 2; the game passes `P.combo`. Called without a cut, as companions and rivals do, blows that follow closely step through the combo on their own. Each cut is a short list of
keys in `CUTS`: where the wrist is from the right shoulder in arm lengths, where the blade points, how far the chest
turns and bows, how far the hips travel, and where the off hand goes. From those, each frame:

1. hips sink and shift, and both feet are planted back where they were (standing only; on the run the stride keeps the legs);
2. the three spine bones share the turn and the bow, and the head counters it;
3. the right wrist is solved to its point, then the hand is turned so the blade lies on its line, with a roll so the edge leads;
4. the off hand goes out for balance, or onto the pommel when the cut is marked `two`.

A cut started while the last is still on screen begins from that pose. The strike lands inside `dur`; follow-through
and recovery run to `dur × 1.9`.

**Riding.** With `state.grip` set both fists close, and `world3d.js` solves each wrist to a bar end (`userData.bar` on the bike and the jet ski) after the rider is posed, so the hands follow the steering and the lean.

**Story work.** `HOLDS` in `character.js` lists which hand closes for each chore (lantern, bell line, ladle, pen and
so on). Add a line there when a new chore holds a tool.

## The pose lab

`tools/anim-lab.html` is a still stage. Nothing moves on its own:

```
tools/anim-lab.html?cast=a1,a3@12,hero      a<avatar>[@age], or hero / girl / plain for the older toon looks
lab.step(i, state, seconds, hz)             advance character i
lab.CH.swing(lab.chars[0], .3, 1, 2)        start the finisher
lab.cam(x, y, z, tx, ty, tz); lab.render()
lab.bone(i, 'DEF-handR')                    world position
```

`node tools/poses.cjs <base url>` drives it on Chromium and checks that fingers wrap the grip, an empty hand hangs
open, each cut sweeps an arc with the feet planted and hands back cleanly, the off hand meets the pommel, and the off
hand finds a rifle's fore-end. Run it with `tools/stride.cjs`, `tools/sword-clearance.cjs` and `tools/kit-clearance.cjs`
after any change to posing.

## Known gaps

- No hands on the skiff's tiller or the cart. Drivers are hidden inside cars, so the wheel needs none.
- At twelve, the off hand falls a little short of a long gun's fore-end.

## Look-at, swimming and falls (2.39.0)

- **Look-at.** `animate` takes `st.look`, a world point. The turn is shared
  by chest (18%), neck (30%) and head (50%), yaw clamped to ±1.05 and pitch
  to about ±.4, eased in and out (`ch.lookW`). A point more than 100° round
  is ignored, so nobody cranes backwards. It is off while aiming, casting,
  dancing, skating, swinging, in the air or moving fast. `person()` feeds it:
  anyone standing within about four tiles of the hero looks at them, and the
  hero looks at whoever they are facing in a conversation.
- **Swimming.** `swimPose(ch, dt, moving, w)` in `pose.js`. `moving` 1 is a
  front crawl (hands half a turn apart, flutter kick, face lifted); 0 is
  treading water (hands scull out to the sides, legs pedal). The world leans
  the body 1.16 rad under way and eases the depth between the two. The sword
  is sheathed in the water.
- **Falls.** `st.down` is now 0…1. `person()` eases the tip-back over about
  half a second with one small settle, and `downPose` opens the arms, bends
  one knee and rolls the head.
- `tools/poses.cjs` checks all three.

## Fight stances (2.39.1)

`stancePose(ch, guard, wind, stag, t)` in `pose.js`, driven by `st.stance`
(`'guard' | 'wind' | 'stag'`). The Crimson Fang brawlers pass their state
through it, flinch when `hit` rises, and step through the jab / cross / hook
set instead of repeating the jab. Stances yield to a swing or punch in
progress.

## Boats and backing up (2.39.2)

- A ride model can carry `userData.seat` (how far back the rider sits, in
  model units) and `userData.tiller` (a model-space point for the right
  hand). The skiff has both; the jet ski has a seat and its bar.
- `st.back` runs the walk, jog and sprint strides in reverse. `person()` sets
  it when someone moves against the way they face, with hysteresis.
- A melee weapon is sheathed on any ride; guns stay in hand.
- The cart (2.39.3) has a wheel on a raked column; its driver uses the
  seated pose on the bench with both hands on the rim.
- Still open: `Crouch_Fwd_Loop` is unused (there is no sneak).

## Sidestep (2.40.0)

`twistHips(ch, angle)` turns `DEF-hips` toward the direction of travel and
turns `DEF-spine001` back by the same amount, about the actor's up axis.
Neither bone is keyed by every clip, so the function removes its own turn
from the previous frame before applying the new one. `person()` passes
`st.twist`: the signed angle between travel and facing, measured from the
backward direction when `st.back` is set, clamped to ±1.05.

## Off the ground (2.40.1)

`aerialPose(ch, kind, dt, w)` with `st.aerial` = `'hang'` (glider, zip
line), `'dive'` (plunge), `'climb'` or `'ride'` (astride the elk or the
dragon: knees out, shins down, hands low on the reins; added in 2.40.2). The hero maps `P.pk.mode` to these.
The base clip is held at idle so the legs do not walk on air.

## Seats, saddles and rods (2.40.2 – 2.40.4)

- Benches and the cart use the `seated` pose; the old squat is only for the
  bike, jet ski and skiff.
- Fishing: `makeTackle().draw(..., hand)` draws a rod from the right hand to
  the tip. `world3d.js` solves both hands onto the rod each frame.
- Weapons are sheathed while swimming, riding, sitting, fishing, climbing,
  gliding and when down.

## Impact (2.40.5)

`G.hitStop` exposes the fight's hit-stop timer. While it runs, `person()`
feeds `animate` 12% of the frame time, so every pose holds on the blow.

## Bow, stride and footing (2.50.0 – 2.51.0)

- **Bow.** `bowModel()` hangs on the left hand at `BOW_GRIP`. `bowPose(ch, dt, draw, aiming)` turns the body side-on,
  holds the bow arm straight at the target and brings the string hand to the nock; `userData.setDraw(d)` bends the
  string and slides the arrow. The game sets `ch.bowDraw` and `ch.bowAim` from `G.bow`; arrows in flight and arrows
  stuck in wood come from `G.arrows` and `G.stuck`.
- **Stride.** `GAIT` in `character.js` holds the ground speed of each loop at its own pace. The gait mix and its
  cadence are chosen so a planted foot travels at ground speed; idle in the mix shortens the step below a full walk.
  `person()` divides speed by the actor's height, so short legs take short steps. `tools/footing.cjs` prints the
  ratio of foot speed to ground speed for twelve paces: all should sit near 1.
- **Slopes.** After `animate`, `person()` samples the ground under each foot, lowers the root to the lower one and
  lifts the other ankle with `plant()`. Hero and people within nine tiles, outdoors and on their feet only.
- **Footwork.** `STEPS` in `pose.js` gives each sword cut a place for both feet, in leg lengths. `cutPose` eases the
  feet there with a small lift and brings them home as the cut releases. Standing cuts only.

- **Paired swords (2.53.0).** `ch.twin` is set by `setWep('twin')`. The short sword hangs in the left hand at `HILT_L`;
  in `cutPose` the left arm runs the same cut mirrored and 0.17 of the swing late, or together on the finisher.
- **Horse (2.53.0).** `horse().tick` runs a four-beat walk that closes into a gallop above three tiles a second.

## Checking changes

- `tools/poses.cjs` is the pose regression (grip, cuts, look-at, swim, fall,
  guard, sidestep, hang).
- `tools/guidance.cjs` replays the route arrows against commit `167d956`;
  it recolours that reference to the current pink before comparing.
- The other tools launch WebKit. Where only Chromium is installed, set
  `BROWSER=chromium` for those that read it, and expect software rendering
  to need much longer timeouts.

## Crouch and crawl (3.3.0)

- **Controls.** Tap Ctrl or the Crouch button to keep low, tap again to
  stand. Hold either for about 0.4 s to drop to hands and knees; hold again
  to come back up to a crouch. A jump, roll, blow, cast, mount, swim or
  death stands you up.
- **Rules.** Crouched: 13% of the run speed (about a walk), no sprint,
  footsteps 1.5x apart, and creatures notice you at 1/1.4 of the range.
  Crawling: 7% (a slow creep), steps 1.9x apart, notice range 1/1.8. Kept
  low, he stops against an obstacle instead of hopping it or climbing it,
  which would stand him up. Both take noise down to the same level as
  holding Ctrl in the hunt. This follows Elden Ring's crouch, which is
  quieter and hides you in grass, and the stealth-design trade of speed for
  being seen and heard
  ([Game Rant](https://gamerant.com/elden-ring-stealth-system-sneak-crouch),
  [Fextralife](https://eldenring.wiki.fextralife.com/Stealth),
  [Crit Points](https://critpoints.net/2016/02/13/slow-stealth-games/)).
- **Crouch clips.** `Crouch_Idle_Loop` and `Crouch_Fwd_Loop` (Quaternius
  UAL, CC0). The crouch-walk plays at `speed / 0.41`, clamped to .55-2.6.
  The 0.41 is measured with tools/footing.cjs (`crouch:true`): planted foot
  speed against ground speed is 0.9-1.0 from 0.6 to 1.2. The old 1.15 left
  it at 0.37, so the feet skated. The clip
  and runs backwards when you back up. Hip heights in every clip are kept
  relative to the clip's first frame, which threw away the crouch's drop and
  left crouching people hovering. The two crouch clips now measure from the
  standing idle, scaled 1.3x for this rig's longer legs (the armature is
  z-up, so this is the third value of the hips track).
- **Crawl (procedural).** No crawl clip exists in the library this rig
  loads, so `crawlPose` builds it on top of the crouch. The hips go down to
  thigh height and pitch 1.05 rad forward; the chest, neck and head come
  back up so he looks ahead. The knees (foot IK, ankle trailing behind) and
  hands (arm IK, under the shoulders) step as diagonal pairs, right knee
  with left hand. That is the trot-like pattern of hands-and-knees
  crawling. Hand stance is longer than knee stance (duty .62 against .5),
  following human crawling studies
  ([PMC4321575](https://pmc.ncbi.nlm.nih.gov/articles/PMC4321575),
  [PMC3378364](https://pmc.ncbi.nlm.nih.gov/articles/PMC3378364),
  [Frontiers 2015](https://www.frontiersin.org/journals/neurology/articles/10.3389/fneur.2015.00017/full)).
  Some clips carry no hips or spine track, so the mixer leaves the last
  frame's values in place. The layer puts back anything still holding what
  it wrote, so the pitch never piles up.

## Pickups (3.3.1)

- Taking something off the ground (a dropped item, a street find, a body's
  pack) plays a 0.8 s pickup. `animate` drops into `Crouch_Idle_Loop` for
  the first 60%, and `pickPose` tips the back forward and reaches the free
  left hand to the find (the right keeps the sword), closing it as it
  rises. Wood, stone and berries still come from blows.
- The game sets `P.pickAt` (a `performance.now()` stamp) and
  `P.pickX/pickY`. world3d turns these into `st.pick` (0..1) and
  `st.pickAt` (a world point used if within 0.9 m).
- Leg IK is not used for the squat: the thigh bones carry a non-uniform
  scale (`LEG`), which throws a deep knee bend solved in world space well
  off target. The crouch clip already keeps the feet on the ground.
- `layerRestore` / `layerKeep` guard the hips, spine, neck and head for
  both body layers (crawl and pickup), since some clips leave those bones
  untouched.

## Crawl, rebuilt (3.3.3)

- **Planted limbs.** Each hand and knee is held at a world point for its
  stance and swings from where it lifted to a spot just ahead of its rest
  place. Before, they were fixed relative to the body: they skated, and
  swung round with every turn.
- **Cycle from ground covered.** The phase advances by the root's actual
  travel (plus turning on the spot at 0.24 m a radian) over a stride
  `S = 0.3 * thigh/0.43`. That holds at any age, speed or frame rate, up to
  1.9 cycles a second.
- **Knees by aim, not IK.** The thigh is turned straight at the planted
  knee and the shin laid flat behind it (`aimAt`). The two-bone solver
  flipped the knee once it fell behind the hips.
- **At rest.** Limbs settle under the body, the hips breathe, and the head
  slowly looks about. Crouched and still, the head and neck sweep the
  same way (`crouchLife`).
- **Check.** In the lab, moving at 0.5 m/s with a turn: the worst planted
  hand or knee moves 0.4-0.9 m/s in a single frame. Before, single-frame
  jumps reached 22 m/s.
