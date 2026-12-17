# Eclipse in the 3D campaign

Every new character in play.html begins with Eclipse. Pick a hero and choose **Begin Eclipse**. Continue resumes the last saved objective or line. Save slots created before this change retain their original campaign and can play the earlier forest memory through **Journal → Story**.

## Playable opening

The ward keeps a new character on the forest road while the story unfolds. The objective opens a chapter journal. The phone button opens settings and backpack tabs. Travel, building and city apps unlock after admission to Aetheris. Ordinary monster spawns pause during the opening so the two scripted encounters have room to play out.

1. **The road wars.** Elias carries the orphan across the last bridge. At the end of the memory, control passes to the player on the forest road.
2. **A dark lamp.** Choose to remember Elias’s instructions or read the bell. The engraving returns in the scholarship practical. Walk to the beacon and use **Light**. Its missing flame and the bell inside it establish that something is wrong at home.
3. **The north window.** Follow the road to the cottage. **Knock** at the steps. The breach wants the child and Elias holds it shut. The player’s last words to Elias change his answer and the ending.
4. **The oath.** Walk south past the lamp. Find the red pennants and use **Draw** at the sword. Fight the bound shade using ordinary attacks and dodges. The next memory waits for this particular enemy to fall.
5. **The second cup.** Return to the first lamp. Use **Leave tea**. The shelter oath passes to the player through an act they perform. Make three cuts beside the red training post with the attack button. Each strike saves independently.
6. **Three winters.** Return to the cottage and choose **Rest** to advance from age twelve to fifteen. Follow the cries to the pennants and use **Look**.
7. **The rescue.** Choose which to cut in the illustrated crossing scene. Save the roots or the bridge. Defeat the wolf in the clearing, then go to the cottage and use **Shelter**.
8. **The sixth place, age 15.** Find Amelia at the washhouse, carry linen to the infirmary, draw water with Leo and return to Elena. Come home and tell the registrar who belongs on your form.
9. **School, age 16.** Meet Amelia in the yard. Practice two controlled cuts, then take your marks home.
10. **The fee, age 17.** Work a winter shift at the infirmary to earn the entrance fee.
11. **The scholarship, age 18.** At the twin spires answer Sen’s question, signal the last cart at the well and seal the school ward. Return for your admission letter. The answer changes the score. The full scholarship is guaranteed on completing the practical.
12. **First assignment.** Enter Aetheris in the illustrated sequence, then speak to Ilsa in the original city. The school interior and east wing are future work.

## Save compatibility

2.30 heroes who already reached Aozora can choose **Journal → Story → Continue Eclipse** outdoors on Floor 1. Their location and hour are restored on completion and the 50 XP award does not repeat. Older coast heroes retain their optional short memory. Run tools/forest.cjs in WebKit with and without COMPACT=1, tools/arlen-return.cjs for the upgrade and tools/forest-return.cjs for the original memory.

## Art source

Editable scenes live in models/eclipse. Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build` from the project root with Blender on PATH. Pass one or more asset names to regenerate just those scenes. The local stdio MCP server accepts cottage, beacon, oath, post, arlen, infirmary, font, college, iven and quill. Rebuilding rewrites the generated Blender files and GLBs. Keep hand-edited variants separately. The game requests only runtime GLBs. The ward is a story-specific section of Floor 1, separate from the old city layout.

## The last watch

Sir Iven stands just east of the lamp outside combat. Choose Speak and turn the three seals. A correct oath grants one ward. A monster hit consumes it after the usual invulnerability and dodge checks. A perfect dodge restores it. After leaving the forest, an unfinished oath is available as a rubbing in the story journal.

Quill waits on the western side of the street between the washhouse and the well. The night post puzzle requires one continuous route from Gate to Home via Ink, Paper and Seal. Undo removes a step. Reset starts the route over. The companion can fetch monster remains up to four tiles away on foot, using the regular loot action. Pockets, player deposits and street containers retain their original reach. Call or rest Quill in the story journal. After admission, an undelivered letter gives access to the route if missed.

The two encounters save into the current slot’s lostForest.iven and lostForest.quill records. They do not advance the story. Run tools/keepers.cjs on the local server at port 8175 to exercise the puzzles, charge and recharge, collection and persistence. Pass a base URL as the first argument to test a published build.

### Asset pipeline

- Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build iven quill` for the two articulated Blender figures. The export joins components at their joint origins and bakes palette values into vertex colors. Each source keeps its separate editable pieces.
- Run `uv run --with numpy --with pillow tools/realm/surfaces.py` for the six procedural WebP swatches. Surface IDs are the Blender material names in js/r3d/masonry.js.
- The campaign loads figures as needed. The street and forest share materials. Paving follows the local ground slope. Each verge uses one instanced batch for leaves.
