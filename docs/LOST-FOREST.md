# Eclipse in the 3D campaign

Every new character in play.html begins with Eclipse. Pick a hero and choose **Begin Eclipse**. Continue resumes the last saved objective or line. Save slots created before this change retain their original campaign and can play the earlier forest memory through **Journal → Story**.

## Reading the map

Tap the minimap or press **M** during a playable chapter. North is up. White marks your position, gold marks your objective and the dotted boundary shows the limit of the ward. Select a label to see its notes and walking route. Distances show straight-line metres. **Pin on compass** adds a teal marker alongside the objective until you remove it or advance to the next step. **Journal** opens the current story record.

The Lost Forest chart follows the road from the crossing to the cottage. The crossing changes with your rescue decision. In the Arlen Ward, use the well and the practice yard to orient yourself on the way to the college. Sir Iven and Quill appear on the chart while available.

Run `node tools/story-atlas.cjs` against the local development server to test both wards at two portrait sizes. Pass a base URL as the first argument to test a deployment.

## Playable opening

The ward keeps a new character on the forest road while the story unfolds. The objective opens a chapter journal. The phone button opens settings and backpack tabs. Travel, building and city apps unlock after admission to Aetheris. Ordinary monster spawns pause during the opening so the two scripted encounters have room to play out.

1. **The road wars.** The last bridge explains the keepers’ oath. At twelve, check the wire beside the lamp. Free the hare immediately or follow the frost and free it at the beacon.
2. **A dark lamp.** Light the wick. Read the engraving or remember Elias’s instructions. Touch the red post for the story of the hundred bells and the last morning at home.
3. **The north window.** Knock at the cottage. Make a promise to Elias. Follow the measuring thread back to the lamp, turn and choose what to do with the loose end. The breach closes with Elias inside.
4. **The oath.** Draw the buried sword under the red banners. Strike to cut through the bound shade’s attack. This first stroke has no timer. Defeat the shade using ordinary attacks and dodges. Eclipse adds one point of blade damage every three levels.
5. **The second cup.** Leave the tea at the lamp. Practice three cuts beside the red post.
6. **Three winters.** Rest at the cottage. Stay twelve to try the ten winter quests, or explicitly advance to fifteen. Follow the cries south and use **Look**.
7. **The rescue.** Choose the roots or the bridge. Fight the wolf. Help Daniel at the lamp and lead the couple to shelter.
8. **The sixth place, age 15.** Find the Arlen washhouse. Sort sheets with Amelia, deliver them to Elena, fetch water with Leo and sign the family register at home.
9. **School, age 16.** Count the posts on Amelia’s diagram and practice two controlled cuts. The answer changes your mathematics grade and district average.
10. **The fee, age 17.** Draw water and join Amelia on the night shift at the infirmary.
11. **The scholarship, age 18.** Collect your fee at home and answer Sen’s question at the gates. Light the signal at the well. Check the cart and decide how to bring in the last traveler. Strike beside the red school post, then seal the ward and collect your results.
12. **First assignment.** Enter Aetheris in the illustrated sequence, then speak to Ilsa in the original city. Your notebook remains in the journal. Playable college interiors are future work.

## Difficulty and saves

Standard returns a fallen character to the cottage or the washhouse. Walk over the grave to recover lost materials. The Arlens carry any outstanding bag across the two one-way region changes. Hardcore is an explicit new-slot choice. Death replaces the slot with a memorial. **Journeys → Archive** frees the slot while keeping the entry in the local Hall of Remembrance. Hardcore disables transfer codes. Clearing site data also clears local memorials.

New saves use `stats.lostForest.edition = 1`. Interludes keep the surrounding chapter number, a page index and a separate marker. `seen` records their answers. The original 22 chapter numbers remain stable. The ten winter quests and both keeper puzzles are optional.

## Verification

Run a local server at 127.0.0.1 port 8175 with Playwright available to Node. Run `HERO=4 node tools/forest.cjs` and `HERO=1 COMPACT=1 node tools/forest.cjs` for both rescue routes. Run `tools/story-pages.cjs`, `tools/opening-touch.cjs`, `tools/opening-views.cjs`, `tools/eclipse-death.cjs`, `tools/selection.cjs`, `tools/winter.cjs`, `tools/keepers.cjs` and `tools/forest-return.cjs` with Node for layout, input, saves, optional encounters and compatibility.

## Save compatibility

2.30 heroes who already reached Aozora can choose **Journal → Story → Continue Eclipse** outdoors on Floor 1. Their location and hour are restored on completion and the 50 XP award does not repeat. Older coast heroes retain their optional short memory. Run tools/forest.cjs in WebKit with and without COMPACT=1, tools/arlen-return.cjs for the upgrade and tools/forest-return.cjs for the original memory.

## Art source

Editable scenes live in models/eclipse. Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build` from the project root with Blender on PATH. Pass one or more asset names to regenerate just those scenes. The local stdio MCP server accepts cottage, beacon, oath, post, arlen, infirmary, font, college, iven and quill. Rebuilding rewrites the generated Blender files and GLBs. Keep hand-edited variants separately. The game requests only runtime GLBs. The ward is a story-specific section of Floor 1, separate from the old city layout.

## The last watch

Sir Iven stands just east of the lamp outside combat. Choose Speak and turn the three seals. A correct oath grants one ward. A monster hit consumes it after the usual invulnerability and dodge checks. A perfect dodge restores it. After leaving the forest, an unfinished oath is available as a rubbing in the story journal.

Quill waits on the western side of the street between the washhouse and the well. The night post puzzle requires one continuous route from Gate to Home via Ink, Paper and Seal. Undo removes a step. Reset starts the route over. The companion can fetch monster remains up to four tiles away on foot, using the regular loot action. Pockets, player deposits and street containers retain their original reach. Call or rest Quill in the story journal. After admission, an undelivered letter gives access to the route if missed.

The two encounters save into the current slot’s lostForest.iven and lostForest.quill records. They do not advance the story. Run tools/keepers.cjs on the local server at port 8175 to exercise the puzzles, charge and recharge, collection and persistence. Pass a base URL as the first argument to test a published build.

### Asset pipeline

- Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build iven quill snowhare` for the three articulated Blender figures. The export joins components at their joint origins and bakes palette values into vertex colors. Each source keeps its separate editable pieces.
- Run `uv run --with numpy --with pillow tools/realm/surfaces.py` for the six procedural WebP swatches. Surface IDs are the Blender material names in js/r3d/masonry.js.
- The campaign loads figures as needed. The street and forest share materials. Paving follows the local ground slope. Each verge uses one instanced batch for leaves.

## First term at Aetheris

After the scholarship decision, Ilsa opens the first field assignment. **Forest lamp** and **Ward well** both accept it. **Not now** keeps the field book blank. The choice travels with the character in `lostForest.entry`. It changes the notebook, Bram’s account of the two pins and the message Pell uncovers. Older accepted assignments without an entry use the examination account. Quest IDs, counters, rewards and the requirements to advance remain the same.

Run `node tools/term.cjs` with a base URL to exercise both choices on portrait screens and check persistence across reloads. The test seeds a separate browser profile, then uses the game’s registration dialogue. The two full routes in `tools/forest.cjs` cover the journey to that offer.
