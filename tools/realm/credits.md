# Character art credits

The head topology in `heist-head.json` comes from [Realistic Human Base, Project Heist, Blender Studio](https://studio.blender.org/training/realistic-human-research/use-of-base-meshes/), published by Julien Kaspar under [Creative Commons Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). [Original Blender file](https://studio.blender.org/download-source/files/eb/ebd2128a8f2d5c7e625f6ed6ffb32ebf/ebd2128a8f2d5c7e625f6ed6ffb32ebf.blend).

Pocket Realms extracted the head region from GEO-body, reshaped its skull, eyes, nose, jaw and facial features, fitted the five ages to the game skeleton, smoothed and simplified the surface and added character-specific deformation and shading. These changes are included in growth.blend and growth.glb. The six heads in knight.blend and knight.glb use the same licensed source, refitted by anatomy.py with closed sockets, individual proportions and portrait UVs. Blender Studio does not endorse this adaptation.

The motion tracks use Quaternius CC0 mannequin animations. The wardrobe, hair, colouring and accessories are original Pocket Realms designs.

## Rebuild

From the repository root run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build cast` with Blender on PATH. The project MCP tool launches a separate Blender process. It does not require an interactive Blender session.

Serve the game locally on port 8175 and run `node tools/growth.cjs --icons` with Playwright, WebKit and cwebp available. Without the flag the test checks the existing icons. It also saves age comparisons in the system temporary directory.

## Six playable orders

See [Sculpt and review workflow](sculpt.md) for face fitting, hair guides, research, MCP checks and preview commands.

The player supplied a single 853 × 1280 knight reference for Pocket Realms. Its unchanged JPEG is the texture atlas at `textures/eclipse/shibu.jpg`. The same image is packed in the editable Blender file. The source image has no separate redistribution license recorded here. Review rights before public distribution.

The original generated face sheet in `textures/eclipse/faces.webp` provides one frontal face per character. The matching childhood reference in `textures/eclipse/childhood.webp` was generated from the adult face sheet for this game. The shader reads separate pupil, nose and mouth landmarks for each sheet and blends the aligned faces as the character ages. The generated outfit sheet in `textures/eclipse/tailoring.webp` provides separate fabric, leather and plate references for Shino, Vivi, Vita and Victoria. All three are 1536 × 1024 WebP textures. The build uses the pixel landmarks in `knight.py`, `tailoring.py` and `js/r3d/knight.js` to align them. Rear and side details are inferred. The game maps these textures onto moving geometry.

`orders.py` defines profiles, hair and accessories. `tailoring.py` defines four separate sets of clothing and body proportions. The game keeps the existing animation skeleton, with separate character stature and age adjustments. The face and outfit materials share the character draw call.

### Build and inspect

1. Install the locked build dependency with `npm ci --prefix tools/realm --ignore-scripts`. Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py build knight` in the repository root. The local Eclipse Atelier MCP server invokes headless Blender. The recipe regenerates both files in `models/eclipse` and will overwrite manual edits to those two files.
2. Serve the repository root on port 8175. Visit [the armory](http://127.0.0.1:8175/tools/knight.html). Select any hero and age. Drag to rotate or choose Turn. Face toggles close-up framing. Run switches from the helmet pose to the sprint clip. The age selector covers every campaign milestone.
3. Open [the game](http://127.0.0.1:8175/play.html) and choose Shibu in an empty slot. The default character selection and existing saves remain unchanged.
4. Run `node tools/knight.cjs` with Playwright WebKit available. It records multiple angles and a fresh age-12 forest start in the temporary directory. It checks all six heroes at five ages, finite bone matrices during actions, blink state, equipment and shared buffers. Run `node tools/growth.cjs --icons` after changing art and `SHIBU=1 COMPACT=1 node tools/forest.cjs` to test progression.

### Mesh and runtime

After the game export, `atelier.py` assembles twelve independent character collections in `models/eclipse/knight.blend`. Each mesh has a separate armature modifier, garment groups and bone weights. The six Forest collections sit at the same coordinates as the older outfits. Hide the older collection and enable its Forest counterpart to inspect childhood clothing. The rigs start hidden and in Rest Position. To preview animation in Blender, unhide a rig, set it to Pose Position and select a clip from the Action Editor. The file contains the three base texture sheets and 14 actions. Game shading, scaling and cloth motion run in Three.js, so check the armory for the final look. Keep manual edits in a copy before rebuilding. The GLB is a game-specific geometry payload. The game supplies the skeleton and clips from growth.glb, the material and the posed helmet placement. A generic GLB viewer will omit these.

The custom point attribute `_rig` packs two joint indices and a weight in its low 19 bits as `(first * 64 + second) * 128 + percent`. Bits 19–21 carry the wardrobe layer from `apprentice.py`. Each triangle uses one panel tag. Bits 0–4 of `_panel` identify the surface. Bits 5–10 select the heroes who wear it. Bits 11–23 store the octahedrally encoded hair guide direction in the GLB. The game unpacks it into two bytes per vertex, with one additional byte for the surface. The Blender file separates the layers by hero.

| Panel | Surface |
| --- | --- |
| 0 | Plate, fittings and leather |
| 1 | Moving cape |
| 2 | Face and connected neck |
| 3 | Hair |
| 4 | Helmet held during inspection |
| 5 | Sword grip, guard and pommel while sheathed |
| 6 | Scarf and shoulder cloth |
| 7 | Trim and raised metalwork |
| 8 | Gorget |
| 9 | Boots and soles |
| 10 | Chain mail |
| 11 | Tailored cloth |
| 12 | Mantle edging |
| 13 | Gemstone |
| 14 | Parchment |
| 15 | Leather |
| 16 | Decorative plate |
| 17 | Leaf and arrow details |
| 18 | Individually fitted clothing, sleeves and boots |
| 19 | Animated coat panels |
| 20 | Coat edging, animated independently of rigid fittings |
| 21 | Forest tunic, placket and linen with filtered quilt stitching |
| 22 | Shibu’s aged metal rims, engraving, studs and strap hardware |

The Three.js loader arranges contiguous index ranges for the body, sword fittings and helmet. Each age shares those buffers and four texture sheets, including the optional childhood portraits. Pose, age, blink, speech and running state remain independent per character. The cape uses weighted joints and a vertex shader. Extreme poses can still intersect fabric. If the knight asset cannot load, the corresponding fallback outfit remains available from the shared cast.


### Wardrobe

At 12, each hero wears the Lost Forest outfit with a travel cloak, strapped boots, a pouch and a stitched tunic. The bell and sword come from campaign state. The later wardrobe starts at 15. The common mesh region includes hair, the head and selected accessories.

- Shibu wears engraved plate and a red mantle. The inspection pose includes a visored helmet.
- Shino wears a split scholar coat, spectacles and a bound notebook.
- Vivi has a high ponytail, an asymmetric fire mantle, flame scales and a belt of vials.
- Vita wears a diadem, a fan of metal feathers and an asymmetric overskirt.
- Victoria has two braids, leaf ornaments, a deep green cloak and a quiver.
- Fumiriya wears a hood, veil, leather doublet and belt pouches.

Run `node tools/lineup.cjs` for adult, childhood, rear and close-up comparisons. Refresh the 30 close-ups after art changes with `node tools/lineup.cjs http://127.0.0.1:8175 --portraits` and verify both selection modes with `node tools/selection.cjs`. The MCP build runs `pack.mjs` after Blender. Meshoptimizer compresses the vertex and index data and checks each decoded view against the original bytes with the game's own decoder before replacement. The encoder is only required when building assets.


### Forest encounter

The Bound Shade is an original articulated Blender asset built against the game's existing `beast.webp` and `slash.webp` story illustrations. The Blender file preserves the editable parts. The GLB combines them into twelve sections with baked vertex colours. The Three.js rig adds the head and leg hierarchy and animates it using the encounter timers. The stone and sword in `oath.blend` use the same twelve marks depicted on the hand-scale version in `js/r3d/oath.js`. The inventory draws the held mesh.
