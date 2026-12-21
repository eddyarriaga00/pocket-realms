# The Lost Forest opening

[The story bible](STORY_BIBLE_HANDOFF.md) governs the rewrite. The existing campaign remains the default during the transition. Start `play.html?canon` in a fresh browser profile or an empty slot. Never clear a save for this preview. The launch flag only applies on creation. The save’s `lostForest.dawn` marker selects the new route on subsequent loads.

The preview covers the Chronicle, waking beneath the cedars, the first instinctive cut, the wayside lamp and the shortened measuring-post memory. The wooden fish is an unexplained story detail. The reaching hand is a scripted interaction. Free movement connects these scenes. The optional supper detour starts at the post. After touching the thread, enter the cottage to play the breach. Later chapters still use the earlier chronology.

## Carryover decisions

| Existing work | Place in the rewrite |
| --- | --- |
| Kasumi, mount controls, gallop and hoofbeats | Care for her at the settlement before riding the nearby trails. Save the two-horse ride with Elias for a memory. |
| Chronicle | Keep the ink plates, touch navigation and accessibility controls. Each new page gives one fact and leaves one question. |
| Ride to the sea | Let the player discover the burned ferry during Chapter 1. Pay off the question on the second plate at the water’s edge. |
| Flour map | Revisit the crossing at the household table after the ride. Keep Elias’s part as a remembered lesson. |
| Duo layout | Check the journal, choices, captions and controls at compact and unfolded sizes for each new scene. |

## Before switching the default

- Replace the scripted attack with a physical reach, timed cut and escape. Add pursuit evidence, rain, gathering and traversal to the longer trail.
- Finish physical staging for the reaching limb and Elias’s final moments. The cut uses an interactive close-up. Check grips and crowding on hardware.
- Check the new household scenes in continuous play. Keep Elias in memories and letters after his death.
- Gate the seasons of Chapter 2 on player actions and earn admission at eighteen. Verify save recovery at each transition, then run the mobile and performance checks in the bible.

## Interactive cuts and camera work

The preview now uses the outdoor 3D world for narrative dialogue, with a camera selected when the page opens. The cast stays at the objective the player reached during settlement and college dialogue. The illustrated Chronicle, indoor stills, portraits, and special object inspections are separate systems. Some shots still frame the protagonist while the text describes an event. These need dedicated blocking, props and action.

Three precision lessons use the same gesture. Drag across the subject or change the depth control, then commit the cut. The first winter uses a pear, Amelia uses a binding at the practice post, and the porter asks for the paper seal at the gate. Each lesson allows retries. The attempt counts in `lostForest.dawn.lessons` affect later dialogue. Preserve these when the chapter transitions move.

Run `node tools/precision.cjs` and `node tools/duo-scenes.cjs` in WebKit and again with CHROMIUM pointing to the installed executable. The server should serve the repository root on port 8175. The Chromium-only `tools/shot-check.cjs` captures the two waking shots while limiting redraws for software GPUs.

## The cottage breach

During supper, talk to the family before checking the post. During the alarm, move to Elias to help, a family member to warn, the writing desk to search, or the south mat to freeze. Each choice grants one trust point in `dawn.trust` and a keepsake in `household.escapeItem`. The response is stored once in `household.response`. Helping starts the cord task directly. Otherwise, return to Elias for instructions. The family evacuates while the player fetches the cord.

Bind the thread, hold the cellar door, answer Elias and leave by the north window. Pull twice at the lamp, cut the limb without severing the measuring thread, and choose where to keep the thread. The white-edged fracture persists at the cottage. Earlier campaigns retain the Knock shortcut.

Run `node tools/cellar.mjs` for collision, branch and restored state tests. With Chromium and port 8175 configured, `node tools/cellar-touch.cjs` stages the player at interaction points for a touch playthrough of the search branch. It limits renders on software GPUs. `tools/precision.cjs` also tests the escape cut and survivor dialogue.

## The settlement road

After the third practice cut, bring water to Kasumi, tend her, follow the deer path to the burned ferry and groom her at the rail. Winter errands can still be paused before packing. At twelve, rescue the Arlens at the bridge and take the road into the ward. Listen at the well and build shelter before entering the washhouse. Daniel can supply rope if you warned him or recorded the tide.

The route uses dawn saves and records decisions in lostForest.seen. Run node tools/settlement.mjs for save and choice checks. With the local server on 8175, run CHROMIUM=/usr/bin/chromium node tools/settlement-touch.cjs for staged mobile interactions. It moves between objectives and skips combat, so continuous navigation and device performance need separate testing.

## A place at the table

After the fever ward, step 13 uses four fragments on the settlement route. Return to Elena for the coat, help Daniel at the post, trace the ward with Amelia at the well and meet Lily in the lane. The last response of each fragment saves progress. Ages thirteen and fourteen scale the younger rig and its stride while reusing the existing portrait. The coat alteration is described in dialogue. The repaired bucket moves to the well.

At fifteen, Talk at the washhouse opens the offer. The family field records accept, time or elias. Asking for time leaves the form unsigned. Existing register saves keep their earlier values. Step 14 still opens school at sixteen. Run node tools/years.mjs, then CHROMIUM=/usr/bin/chromium node tools/settlement-touch.cjs --years for a staged touch run starting just after the fever ward.
