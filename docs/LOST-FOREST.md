# Eclipse in the 3D campaign

Every new character in play.html begins with Eclipse. Pick a hero and choose **Begin Eclipse**. Continue resumes the last saved objective or line. Save slots created before this change retain their original campaign and can play the earlier forest memory through **Journal → Story**.

## Playable opening

The ward keeps a new character on the forest road while the story unfolds. The objective opens a chapter journal. The phone button opens settings and backpack tabs. Travel, building and city apps unlock on reaching Aozora. Ordinary monster spawns pause during the opening so the two scripted encounters have room to play out.

1. **The road wars.** Elias carries the orphan across the last bridge. At the end of the memory, control passes to the player on the forest road.
2. **A dark lamp.** Walk to the beacon and use **Light**. Its missing flame and the bell inside it establish that something is wrong at home.
3. **The north window.** Follow the road to the cottage. **Knock** at the steps. The breach wants the child and Elias holds it shut. The player’s last words to Elias change his answer and the ending.
4. **The oath.** Walk south past the lamp. Find the red pennants and use **Draw** at the sword. Fight the bound shade using ordinary attacks and dodges. The next memory waits for this particular enemy to fall.
5. **The second cup.** Return to the first lamp. Use **Leave tea**. The shelter oath passes to the player through an act they perform.
6. **Three winters.** Return to the cottage and choose **Rest** to advance from age twelve to fifteen. Follow the cries to the pennants and use **Look**.
7. **The rescue.** Choose which to cut in the illustrated crossing scene. Save the roots or the bridge. Defeat the wolf in the clearing, then go to the cottage and use **Shelter**.
8. **The road to Aozora.** Travel with the Arlens. Earn 50 XP and meet Ilsa at the register. Her offer remembers the rescue, even after a reload.

## Proposed continuation

- **The logging bridge.** Replace the illustrated crossing with a physical bridge, visible travelers and a targetable pack and ropes.
- **The sixth place.** Ride the coach to the walled city. Carry the first load of washing with Amelia before the family supper. Establish the relationship before the foster papers appear.
- **Aetheris.** Use the actual bridge layout for a warding exam. The earned scholarship takes the player to the east wing. Evacuate the dormitory before opening Room 306.

## Art source

Editable scenes live in models/eclipse. Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build` from the project root with Blender on PATH. The local stdio MCP server exposes one tool restricted to cottage, beacon and oath. Rebuilding rewrites the generated Blender files and GLBs. Keep hand-edited variants separately. The game requests only GLBs near the clearing. Test with tools/forest.cjs and tools/forest-return.cjs in WebKit.
