# The Lost Forest opening

[The story bible](STORY_BIBLE_HANDOFF.md) governs the rewrite. In an empty slot, open Choose a hero and select **Age 12 · Storm** above the portraits. **Age 7 · Cottage** remains the default for the full childhood prologue. The shortcut `play.html?canon` preselects Storm. Never clear a save for this preview. The launch flag only applies on creation. The save’s `lostForest.dawn` marker selects the new route on subsequent loads.

The preview covers the Chronicle, waking beneath the cedars, the first instinctive cut, the wayside lamp and the shortened measuring-post memory. The wooden fish is an unexplained story detail. The reaching hand is a scripted interaction. Free movement connects these scenes. The optional supper detour starts at the post. After touching the thread, enter the cottage to play the breach. The household years, seasons, public exam and College induction continue from the breach.

## Carryover decisions

| Existing work | Place in the rewrite |
| --- | --- |
| Kasumi, mount controls, gallop and hoofbeats | Care for her at the settlement before riding the nearby trails. Save the two-horse ride with Elias for a memory. |
| Chronicle | Keep the ink plates, touch navigation and accessibility controls. Each new page gives one fact and leaves one question. |
| Ride to the sea | Let the player discover the burned ferry during Chapter 1. Pay off the question on the second plate at the water’s edge. |
| Flour map | Revisit the crossing at the household table after the ride. Keep Elias’s part as a remembered lesson. |
| Duo layout | Check the journal, choices, captions and controls at compact and unfolded sizes for each new scene. |

## Before switching the default

- Done in 3.7.0 for new age-twelve saves (`dawn.road`): the long road in `js/eclipse/hunt.js` and `js/r3d/long-road.js`. Pursuit evidence, rain, gathering, the fallen cedar, a physical reach, a timed cut and the escape to the lamp. Older saves keep the short trail.
- Finish physical staging for the reaching limb and Elias’s final moments. The cut uses an interactive close-up. Check grips and crowding on hardware.
- Check the new household scenes in continuous play. Keep Elias in memories and letters after his death.
- Verify save recovery at each transition, then run the mobile and performance checks in the bible.

## Interactive cuts and camera work

The preview now uses the outdoor 3D world for narrative dialogue, with a camera selected when the page opens. The cast stays at the objective the player reached during settlement and college dialogue. The six Chronicle scenes borrow the game renderer and restore its canvas after the fade. Reduced motion holds each shot still. Ink plates remain available on legacy routes and as a fallback. Optional room readings frame the furniture where the player found the note. Portraits and dedicated close-up object puzzles still use artwork. Some shots still frame the protagonist while the text describes an event. These need dedicated blocking, props and action.

Precision lessons share one gesture. Drag across the subject or change the depth control, then commit the cut. Practice moves from a pear to a pine splint. Amelia uses a binding at the practice post, and the porter asks for the paper seal at the gate. Each lesson allows retries. The attempt counts in `lostForest.dawn.lessons` affect later dialogue. Preserve these when the chapter transitions move.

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

At fifteen, Talk at the washhouse opens the offer. The family field records accept, time or elias. Asking for time leaves the form unsigned. Existing register saves keep their earlier values. New responses start bench practice at fifteen. Existing school saves resume at their previous checkpoint. Run node tools/years.mjs, then CHROMIUM=/usr/bin/chromium node tools/settlement-touch.cjs --years for a staged touch run starting just after the fever ward.

## Years measured in seasons

The new foster response sets lostForest.seasons. A damaged bench, a clamp and a precision cut lead into the first school term. Two post strikes unlock the autumn assessment. A missed span adds a correction with Leo. Submit the paper, go home for results, care for Leo and work the winter shift. The exam fee is still step 17. The branch records the repair attempt count in dawn.lessons.shaving and results in seen. Winter reuses the frost renderer and adds a temporary cape without changing saved gear.

Run node tools/seasons.mjs for both routes, legacy stops and recovery. Run CHROMIUM=/usr/bin/chromium node tools/settlement-touch.cjs --seasons for staged touch controls through fee collection. The test places the player at each interaction and limits rendering. Check continuous walking, cinematography and sustained frame rate on hardware separately.

## Public exam and departure

Answering Sen in a seasons save sets publicExam. Existing saves past that answer retain the original cart and register. At eighteen, assign the wardens in the lane and correct the count at the post if needed. After checking the cart, follow the bells through the south arch. The road opens only during this rescue. Use Eclipse to free the sleeve and escort the child to the arch before sealing the ward.

The seal commits the entrance grade. The written answer, corrected guard assignment, rescue, seal and precision attempts contribute up to ten points over a base of ninety. Combined school and entrance scores below 197 require an oral defense. Both routes lead to the scholarship. The discussion with Daniel, promise at the well, letter, final supper and walk with Amelia use step 20. At step 21 the brass key opens the College induction for publicExam saves.

Run node tools/exam.mjs for branch and restored-state tests. With the root served on port 8175, run CHROMIUM=/usr/bin/chromium node tools/settlement-touch.cjs --exam and repeat with --review. These tests stage positions, check collision samples through the south arch and stop at the brass key. They do not measure sustained device performance.

## Chapter 3 · The brass sun

After opening the envelope, choose Inside at the north arch. The register shelves, desks, orrery and oath lead to the first assignment. Sen walks the west aisle and can repeat the current instruction. The rotating instrument stores each quarter turn and locked pin in lostForest.hall. Indoor saves return to the arch, so enter again and go directly to the instrument to resume. The camera follows the instrument while solving and cuts to the side of the altar for the oath.

Read the post, investigate the well, mark the lane and report at the arch. The last choice changes Ilsa’s opening line. The report triggers the existing arrival rewards and daily course system. Older saves without publicExam keep their original handoff. The induction never spends lecture slots.

Run node tools/college.mjs and CHROMIUM=/usr/bin/chromium node tools/settlement-touch.cjs --college with port 8175 serving the root. The touch test stages the start at the gate and positions the player at each station. It checks storage after locking the first pin, then follows the report through arrival. SHOTS=1 captures the instrument, oath and field sites.

Run `node tools/chronicle.cjs` against the local server on port 8175 for portrait and repeat with `CALM=1` for reduced-motion landscape. The test saves all six frames in /tmp and checks page navigation, canvas restoration and the campaign handoff. The College touch route also reopens the register to check its inspection camera.


## The cottage step in the storm

Before entering the cottage for the breach, choose **Flour map** beside **Inside**. Return leaves the memory without recording an answer. Finishing the board saves the first bridge under `dawn.firstBridge`. The journal carries its clue until the ride to the burned ferry, where the child recognizes either the chisel marks or the short steps. The original age-seven version keeps its supper and parent dialogue.

Run `node tools/story-start.cjs` for the starting picker and old-slot guard. Run `PICK=1 RESUME=1 LOGIC_ONLY=1 node tools/canon.cjs` for the new-slot route and reload. Run `LOGIC_ONLY=1 node tools/cellar-touch.cjs --memory` for cancel, retry, completion, saving and the breach. These last two tests suppress continuous world rendering after launch and do not measure device performance.
