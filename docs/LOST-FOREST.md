# Eclipse in the 3D campaign

Open play.html and choose **Eclipse · Lost Forest** for a new slot or an eligible Floor 1 character. From the coast, open the objective chip, choose **Story**, then **Begin Eclipse**. Use the same page to leave or rejoin between memories.

## Playable opening

The player keeps their chosen hero, inventory, combat bindings and camera. The opening is a memory of age twelve. The illustrated screenplay remains a longer draft. The current 3D chapter runs through the first manifestation of Eclipse.

1. **The road wars.** Elias carries the orphan across the last bridge. At the end of the memory, control passes to the player on the forest road.
2. **A dark lamp.** Walk to the beacon and use **Light**. Its missing flame and the bell inside it establish that something is wrong at home.
3. **The north window.** Follow the road to the cottage. **Knock** at the steps. The breach wants the child and Elias holds it shut. The player’s last words to Elias change his answer and the ending.
4. **The oath.** Walk south past the lamp. Find the red pennants and use **Draw** at the sword. Fight the bound shade using ordinary attacks and dodges. The next memory waits for this particular enemy to fall.
5. **The second cup.** Return to the first lamp. Use **Leave tea**. The shelter oath passes to the player through an act they perform. Finish to earn 50 XP and return to the original position.

## Proposed continuation

- **Winters alone.** Make the abandoned cottage a shelter with a working hearth. Check snares and track a wounded glassback. A scar on its flank should identify the same creature three years later. Let the player decide when to leave age twelve.
- **The logging bridge.** Put Daniel and Elena physically on the crossing. A pack of fever root draws the beast. Aim Eclipse at the pack straps or the bridge ropes. Keep the chosen route or the medicine in the world afterward.
- **The sixth place.** Ride the coach to the walled city. Carry the first load of washing with Amelia before the family supper. Establish the relationship before the foster papers appear.
- **Aetheris.** Use the actual bridge layout for a warding exam. The earned scholarship takes the player to the east wing. Evacuate the dormitory before opening Room 306.

## Art source

Editable scenes live in models/eclipse. Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build` from the project root with Blender on PATH. The local stdio MCP server exposes one tool restricted to cottage, beacon and oath. Rebuilding rewrites the generated Blender files and GLBs. Keep hand-edited variants separately. The game requests only GLBs near the clearing. Test with tools/forest.cjs and tools/forest-return.cjs in WebKit.
