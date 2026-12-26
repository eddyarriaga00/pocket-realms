# Pocket Realms · Eclipse development review

26 December 2026 · Baseline `41fef69` · First change in v3.8.0

## Where the game stands

The long campaign begins in the south meadow at seven. The walk home, cottage routines and playable memories of Elias establish the people, signals and places that matter in the storm at twelve. The breach, the shore and the move to the Arlen household lead into repairs at thirteen, the well at fourteen, the family conversation at fifteen, school at sixteen, Leo’s fever at seventeen and the exam at eighteen. Aetheris and its assignments carry the player beyond the exam. The later starting ages are shortcuts into that story. Ages eight through eleven belong to the childhood route.

You can leave a quest between scenes, earn experience and supplies, and come back to its landmark. That freedom makes three questions especially important. Where am I going? What did I decide? What will the game remember if I leave now?

The campaign has five fantasy regions. Older Classic saves still have their own rules and dependencies. Any work to reduce that code has to keep the original save readable. The priorities below weigh how often the player encounters a problem, how much progress is at stake and how strong the evidence is. The first two were directly visible. The rest are design gaps or risks to investigate, with a test for each.

## 1. Give the player a reliable starting point · completed

The public page directed new players toward cars and repairs. The title and in-game help also needed to distinguish the first action of a new chapter from the current task of a returning player.

The new front page uses real scenes. It and How to play share the eight chapter previews with character creation through [the opening list](../js/eclipse/starts.js). Previewing a year never selects an age or writes to the slot. The [field guide](../js/eclipse/field-guide.js) pairs the live goal with advice about the current mechanic. In free roam you can mark the return point, decline replacement of a personal mark, or resume on foot when you reach the spot. The guide separates Standard backups from Hardcore rules.

[Valve’s store description guidance](https://partner.steamgames.com/doc/store/page/description?l=english) informed the short opening pitch. [Xbox’s objective clarity guidance](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109) informed the reminder after a break.

**Checked** · Preview every age, keep the original save intact, decline a pin replacement, accept one, reload, approach the marker and resume cricket three. See [the WebKit test](../tools/field-guide.cjs) and [the advice tests](../tools/field-guide.mjs).

## 2. Keep the next action readable · completed

At 382 × 580 in mobile WebKit, the age-thirteen prompt ends at “Choose Mend to fix the…” and the age-seventeen prompt at “Check on Leo before taking the…”. The full text exists in the game. The [compact HUD](../css/eclipse.css) clamps it to two lines.

In v3.8.1 the chosen adaptive HUD shows the complete instruction for at least seven seconds, then keeps the objective title and live direction. Reading time scales with word count. Tapping opens the journal and restores the full instruction on return. [Xbox guideline 109](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/109) supports making the current objective easy to retrieve.

**Checked** · [Age 13 and 17](../tools/adaptive-hud.cjs) with safe areas, subtitles, pause and journal return. [Story and free roam](../tools/duo-controls.cjs) with both hands. [Aetheris](../tools/term-controls.cjs) with equipment, simultaneous actions, dialogue, focus and canceled input. On a stationary age-thirteen objective, 100 refreshes produced zero changes to the tracker DOM, down from 100 text replacements. This measures display updates only. Physical device performance still needs measurement.

## 3. Make the last safe checkpoint clear · completed

A checked page appears in the Pause target for four seconds after the slot write succeeds. The timestamp travels with the save. Pause and Settings distinguish a failed save, a changed slot, a backup in progress and a completed on-device backup. [The vault](../js/vault.js) confirms the latter on [transaction completion](https://developer.mozilla.org/en-US/docs/Web/API/IDBTransaction/complete_event). Frequent writes share a timer and [backgrounding](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilitychange_event) forces a flush. A timestamp-only flush retains the previous distinct Standard checkpoint.

[Startup](../js/launch.js) keeps looking after the title timeout. Missing slots wait for discovery, existing saves remain authoritative and deleted slots keep their markers. A recovery blocked by storage space protects the backup. Hardcore has no rewind. Both stores share the device, so keep a separate Standard backup code before clearing site data.

**Checked** · [Mobile WebKit](../tools/save-feedback.cjs) covers six layouts, failed writes and aborted transactions. [Vault tests](../tools/vault.cjs) cover missing and corrupt data, manual restore, slow discovery, competing progress, recovery after freeing space, deletion and Hardcore death across reloads. [Aetheris choices](../tools/term-record.cjs) verify rewards on return. Physical device verification remains open.

## 4. Give characters memories that belong to this playthrough · v3.8.3

[Later starts](../js/eclipse/starts.js) distinguish completed background events from player answers. In older saves with a recorded starting age, only matching defaults from skipped years are neutralized. Without that marker, keep the recorded history. Progress, trust and equipment are independent.

[Five Arlen conversations](../js/eclipse/arlen-bonds.js) can begin in Chat or during a visit. Each has two paths. Accepting saves a destination. Returning settles the promise once and earns trust. The family’s responses affect visits, the summer bench, school, the farewell and a letter or visit home during the first term. A falling-out can suspend help until the player makes amends. [Ink’s visit tracking](https://github.com/inkle/ink/blob/master/Documentation/WritingWithInk.md) informed the separation of having seen a scene from choosing an answer.

**Check** · Run `node tools/arlen-bonds.mjs` for the ten paths and `node tools/arlen-memory.cjs` with mobile WebKit for interruptions, an old school slot, the red post with eight activities, and the rematch. Promises close at farewell supper. A later save can carry recorded memories forward without rewinding to play missed errands.

## 5. Make hits, blocks and misses easy to read · v3.8.5

[Contact timing](../js/eclipse/contact.js) drives the attacking pose, damage check and recovery on one simulation clock. A glancing guard recoils, a missed swing carries through and a clean hit briefly holds the pose. The timing draws on [Game Developer’s animation breakdown](https://media.gdcvault.com/GD_Mag_Archives/GDM_JuneJuly_2010.pdf#page=19) and [Sakurai’s discussion of hit stop](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/).

In Standard field combat and the first term, a dodge or weapon switch can interrupt preparation. Paired swords share one action, so an interrupted follow-up cannot hit later. In practice bouts the tap determines whether the timing was right. The foe must still be in reach at contact. Classic, Hardcore and scripted lessons keep their own timing. No extra save fields are needed.

**Check** · Run `node tools/contact.mjs` for 30 Hz, 60 Hz and uneven display intervals. With a local server at BASE, run `node tools/field-fight.cjs` for movement, six punches, arts and reload. Repeat with `CONTACT_ONLY=1` for the 180° pivot, contact, guard, shield, whiff, interruptions and a buffered sword finisher. For bouts run `node tools/duo-rivals.cjs "$BASE"` once normally and again with `STEEL=1`. These are isolated WebKit sessions. Display timing traces do not measure GPU performance on a phone.

**Second pass** · Ordinary wolves, boars and shades can be caught in Standard field combat. Guard spends 12 stamina for one incoming blow. Parry within 290 ms of contact to recover that cost. Attack within 850 ms to answer the same foe. Contact determines the reward. A missed lane or interrupted attack gives no counter credit. Stagger finishers check reach again at impact. The enemy loop selects the earliest threat without a second search or new onscreen control.

Run `node tools/field-guard.mjs` to exercise the timing and exclusions. Run `GUARD_ONLY=1 node tools/field-fight.cjs` in the isolated WebKit setup to tap through all three weapon types, test ward preservation, let a rush through and interrupt finishers.

## 6. Keep both people in the shot · v3.8.6

[Camera clearance](../js/r3d/camera-clearance.js) checks obstacles. A collision-free camera can still frame a shelf instead of a face, or miss the hand and red thread at a critical moment. [Cinemachine’s collider](https://docs.unity3d.com/ja/Packages/com.unity.cinemachine%402.6/api/Cinemachine.CinemachineCollider.html) treats visibility as a measure of shot quality. [CD Projekt Red’s dialogue presentation](https://www.gdcvault.com/play/1022988/) also connects camera work with animation.

**Pass when** · Review the height mark, cottage window, outside landing, thread pull and a foster-family exchange. Capture the frame before and after each cut, skip and reload, including reduced motion. The important face or object stays visible and the player regains the intended view.

The seventh mark cuts to the wrist, then back to both faces. The cottage exterior has a hinged sash. The camera follows the fall while the save keeps the safe landing position. At the birches the first pull holds on the hand, the second rises to the face and reduced motion keeps one framing. At supper, portrait and landscape frame the handoffs and Leo’s signal separately.

For repeat checks, use `tools/duo-mark.cjs`, `tools/cellar-touch.cjs` and `tools/exam-interrupt.cjs meal boots` with isolated WebKit contexts. Set `GENTLE=1` for reduced motion. `tools/director.mjs` checks the trajectory and camera continuity. These runs don't establish physical phone performance.

## 7. Measure demanding scenes on a phone · v3.8.7 · device check pending

Earlier Spire Garden snapshots recorded 175 draw calls and 855,713 triangles in portrait and 219 calls and 901,091 triangles in landscape. Those are scene counts, not a frame-rate result. Follow [MDN’s WebGL guidance](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) on batching repeated work.

**Pass when** · Repeat the same walk with rain, moving actors and combat on the same device. Compare median and 95th-percentile frame times, long frames, draw calls and matched screenshots. Keep the same resolution, lighting, foliage and character detail. Reject changes that introduce visible popping or slower worst-case frames.

[Duo frame probe](../tools/duo-frames.cjs) · Run with `BASE` pointing to the game server and `WEBKIT` to the WebKit executable. The probe loads an isolated age-15 save beside the cottage. Each layout records 120 rendered frames of rain, walking, moving actors and three sword inputs. Set `SHOTS` to an existing directory for screenshots. Arrays give median, p95 and maximum. Use `DETAIL=1` for a separate draw breakdown after timing.

Mobile WebKit on Mac, DPR 1, tier 0. Two runs per build and layout, in old/new/new/old order against cecf051. Values below average the run medians. Weather and live actors can shift counts.

| View | Submitted triangles before → after | Draw calls before → after | Median ms before → after | p95 ms before → after |
| --- | --- | --- | --- | --- |
| 435 × 640 | 682,722 → 611,029 | 227.5 → 197.5 | 17 → 17 | 19 → 19 |
| 640 × 435 | 753,589 → 685,523 | 260.5 → 242.75 | 16.75 → 17 | 19 → 19 |

No frames above 50 ms. Peak frames were 22 → 23 ms in portrait and 23 → 22 ms in landscape. This measures reduced geometry work. It does not demonstrate a frame rate increase or sustained device thermals. Repeat on a physical Duo before drawing hardware conclusions.

`tools/grove-view.cjs` and `tools/meadow-view.cjs` compared 48 views against all resident instances with zero differing RGB pixels. The tests include moving light, wind, cached shadow coverage and interrupted grass uploads. Full caster coverage stays enabled when a shadow map spans multiple frames.

## 8. Test thumbs in motion · v3.8.8 · device check pending

[The Duo layout checks](../tools/duo-controls.cjs) are a useful baseline. They cannot tell us whether a player can hold the stick, drag the camera and reach a changing action prompt comfortably. [Apple’s game controls guidance](https://developer.apple.com/design/human-interface-guidelines/game-controls?changes=__5_2) puts touch alongside other supported input methods.

**Pass when** · Hold movement while turning, use an interaction, rotate the device and background the browser. Exercise both hands and both orientations with browser controls open and closed. No stuck input, double action, covered character or bottom gap.

**What changed** · A touch keeps its job when it crosses the screen. Pinching needs two camera contacts. Lifting either lets the other keep turning. Cancelling a swipe drops its momentum, and cancelling movement clears sprint. A hidden or expired prompt cannot spend food. Rotation releases held inputs while a toolbar height change leaves them alone.

[The WebKit gesture test](../tools/duo-thumbs.cjs) drives both handed layouts in portrait and landscape. It combines simulated contacts with a browser tap at the seventh mark and checks the number of interactions and the state of each control. [First-term checks](../tools/term-controls.cjs) cover a second finger landing on the scrolling weapon belt. Confirm grip comfort, OS gesture interruptions and physical safe areas on a Duo.

## 9. Make danger readable with sound off · v3.8.9 · physical device check pending

The meadow introduces the raised palm for stillness. The Hunter uses the same palm while listening between strikes. The jar, bell, lightning bolt and double chevron distinguish actions at a glance. A line beneath Soothe, Hush and Strike echo follows the encounter clock, including pauses. [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/ensure-that-all-important-supplementary-information-eg-the-direction-you-are-being-shot-from-conveyed-by-audio-is-replicated-in-text-visuals/) recommends a visual equivalent for important audio cues.

Elias raises his guard against the open hand. The camera keeps both actors in view as the echo leaves his palm and the Hunter recoils. Reduced motion holds the framing and suppresses the travelling rings and pulsing vignette. The existing recovery, earned hits and Hardcore rules still govern play.

With the local server and WebKit configured, run `QUIET=1 node tools/crickets.cjs`, repeat with `WIDE=1 PIP=1`, then run `QUIET=1 node tools/hush-run.cjs`. These use isolated saves, grayscale, mute and reduced motion. They stage proximity and use real inputs for catches, soothing, decoys and counters. The tests cover a missed hand, noisy and silent responses, a reload before the opposite hand, retry, and the Hardcore exception. Check thumb reach and sustained frame pacing on hardware.

## 10. Stop loading Classic systems on the campaign path · v3.8.10 · physical device check pending

The journey picker now starts the [Classic modules](../js/classic.js) only when the selected save belongs to The Long Dive. The download runs alongside game and renderer startup. Eclipse skips setup and input binding for 18 activities, including skating, golf, Relay, pursuit and city transport. Shared world and room code remains in the main runtime. [MDN’s JavaScript modules guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules) covers loading modules on demand.

On a cold launch and warm reload of the same age-15 Eclipse save, mobile WebKit recorded 235 scripts each time, down from 253. The 18 omitted files contain 145,509 bytes of uncompressed JavaScript. Transfer size and startup time vary by device and cache. The save format is unchanged.

With the local server and WebKit configured, run `node tools/edition-launch.cjs` to switch editions through Journeys, check inventory, position, activity records and controls, and exercise v1 recovery, a failed module download and another tab replacing the selected slot. Run `node tools/forest-boot.cjs http://127.0.0.1:8203` for a fresh start and resume. Check frame pacing separately with `node tools/duo-frames.cjs`.

## Verification limits

The first pass used isolated browser profiles, synthetic saved states, targeted gameplay checks and the repository regression suite. Mobile WebKit emulates the requested viewport and input. Physical Duo behavior, thermal performance, every dialogue combination and uninterrupted full-length playthroughs remain unverified.
