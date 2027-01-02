# Sculpt and review workflow

Use the [armory](http://127.0.0.1:8175/tools/knight.html) to compare all six heroes at 12, 15, 16, 17 and 18. The game and the armory share the same mesh and material. Inspect a full turn in close-up, then check the rear view at gameplay distance and the longest stride. Render comparisons with the same camera. The [credits and build notes](credits.md) cover source rights, the editable rigs and the packed GLB.

## What informed the changes

- [Blender Studio’s character sculpting course](https://studio.blender.org/training/stylized-character-workflow/) starts with head planes and proportions. In `anatomy.py`, fit the orbit, cheek, chin, mouth and nose to the licensed Heist topology. Set the fits for Shino through Fumiriya in `orders.py` and the first fit in `knight.py`. Adjust the shape independently of portrait UVs. Inspect the three-quarter view for a doubled scar, hair projected on the jaw or a stretched mouth corner.
- [Epic’s eye shading notes](https://dev.epicgames.com/documentation/en-us/unreal-engine/digital-humans?application_version=4.27) explain why contact at the eyelid and reflections on the cornea matter. The mobile approximation uses a convex eye closure and a mask aligned with each portrait. The shader darkens the iris rim, lights the lower iris and fades the highlight during a blink. Gaze and lashes are still painted. True eye tracking requires separate eyeballs, lids and clean skin beneath them.
- [This artist’s hair breakdown](https://80.lv/articles/stylized-character-breakdown-sculpting-in-zbrush-anisotropic-hair) emphasizes the overall flow from multiple viewpoints. [Blender’s clump guides](https://docs.blender.org/manual/en/3.6/modeling/geometry_nodes/hair/guides/clump_hair_curves.html) and [normal editing](https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/normal_edit.html) informed the procedural equivalent in `hair.py`. Block in a continuous volume. Trace larger locks over it. Use a small number of loose ends for silhouette. Shape the cheek-facing strands separately. The ponytail follows arcs on the skull toward its tie. Hair UVs carry strand direction. Blender blends local normals toward the underlying head, and the runtime filters strand detail at distance.
- [Valery Klishevich’s knight breakdown](https://80.lv/articles/001agt-002mrs-004adk-knight-production-with-valery-klishevich) describes how metal reads through varying reflections. The game uses a cheap view-dependent rim and varies Phong highlights with material and surface brightness. Inspect the rolled shoulder edges, raised scrolls, rivets and visor from the side. The lighting baked into the front reference still limits how metal looks as it turns. A future art pass should bake a dedicated tangent-space normal map and separate material masks off a high-resolution sculpt.
- [Blender’s glTF documentation](https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html) and the [meshoptimizer extension](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Vendor/EXT_meshopt_compression/README.md) inform the game export. Keep the buffers shared. The encoder tests the runtime decoder against every uncompressed buffer view. The model includes all six orders. Each character draws its own index range.

## Build and inspect with MCP

Run from the project root with Blender, Node, uv, Playwright WebKit and cwebp available. Install the build dependency as described in the credits. Serve the repo on 127.0.0.1 port 8175 for previews. If Playwright is installed elsewhere set NODE_PATH to its node_modules directory. Preserve manual sculpt work in another file before running the build.

```sh
uv run --with 'mcp>=1,<2' tools/realm/studio.py build knight
uv run --with 'mcp>=1,<2' tools/realm/studio.py inspect
uv run --with 'mcp>=1,<2' tools/realm/studio.py preview profiles > /tmp/profiles.png
node tools/lineup.cjs
node tools/knight.cjs
node tools/growth.cjs --icons
node tools/lineup.cjs http://127.0.0.1:8175 --portraits
node tools/selection.cjs
node tools/portrait-cache.cjs
node tools/offline-cache.cjs
```

Running the same Python entry point without arguments starts the stdio server. The [Blender MCP project](https://github.com/ahujasid/mcp-for-blender) is useful background on interactive scene inspection. Eclipse Atelier uses three focused operations with fixed project paths. This keeps the Blender session reproducible and avoids a separate listening socket.

- `render_realm` rebuilds the selected recipe. Choose knight for the six orders.
- `inspect_cast` opens the saved Blender scene with automatic scripts disabled and returns [structured MCP results](https://py.sdk.modelcontextprotocol.io/servers/structured-output/). The [Blender BVH](https://docs.blender.org/api/current/mathutils.bvhtree.html) checks 992 upper-scalp rays per rig. Misses, visible face material on the upper scalp, nonfinite positions, unweighted vertices, more than two influences and unnormalized weights fail the CLI check. The test skips the forehead and lower hairline intentionally. It covers the rest pose. It cannot certify a perfect silhouette or animation.
- `preview_cast` uses WebKit to render the current game assets and returns a PNG. Select cast, forest, faces, youth, profiles, nape, back or run. The run view caught a scabbard fitting accidentally animated as coat trim and showed cross-leg stretching. Cloth edges now have their own material tag. The train is hip-led, with limited thigh influence and a speed-dependent opening.

After changing the model or portraits, update CAST_REVISION in sw.js. Existing cached copies are replaced after the refreshed asset is saved successfully. This preserves an offline fallback during the transition.

## Next review

Check a real phone during scene changes and under sustained load. The desktop WebKit test covers rendering and gameplay logic. It cannot measure thermal throttling on an iPhone. The hardest remaining art problems are eyelid deformation, regular spacing in the hair, nape shading, cloth intersections during extreme poses and fabric stretching at the sides. Prioritize a hand-authored side and rear reference for each outfit before adding more geometry.


## Connected neck and portrait checks

The fitted head now continues through its 50-edge neck opening into five lower rings. The first joint is the head and the second joint is the neck. Weight moves toward the neck as each ring approaches the collar. Keep the rim winding intact. Check both profile views and a side turn during dialogue. The eye highlights and hair tangents share the existing character shader. Inspect the crown while rotating to catch discontinuities.

The selector uses the armory close-up render by default and the game's full figure render for Outfits. The view switches without a WebGL context. Each player sees their current story age. When the child atlas is absent the original face and age-specific geometry remain available. The editable Blender view opens on the older outfits. The six Forest collections are hidden by default. The game applies age scaling. Check early and intermediate appearances in the armory.


## Forest continuity

Run these checks from the game root. The MCP asset build overwrites the corresponding generated files.

```sh
uv run --with 'mcp>=1,<2' tools/realm/studio.py build bound oath
node tools/bound.cjs
node tools/story-pages.cjs
HERO=1 COMPACT=1 node tools/forest.cjs
HERO=4 node tools/forest.cjs
HERO=5 COMPACT=1 SLOW_SHADE=1 node tools/forest.cjs
```

- In the opening, verify a dark lamp, an empty sword hand, no scabbard and no belt bell. Check that the brass bell appears after lighting the wick. Resume from the cottage choice and inspect the same belt again. The sword comes out of the stone at step 3. Drawing and sheathing use one shared index buffer per hero. The short scabbard and hilt index lists repeat so every outfit renders in one contiguous body draw.
- The two regular forest tests travel by different rescue routes through the scholarship and Aetheris. The slow encounter test delays the beast file until the fallback is visible and ends after the first combat.
- The illustrated story test checks both sets of dialogue variants at three mobile sizes and decodes each illustration. Screenshots use the system font settings of the test device. Also check with larger text on a real phone.
- The beast preview records idle, wind-up, lunge and side views. The draw count includes a test floor. Check paw contact on uneven ground in the game. Only the shade beside the banners uses this model. The later wolf and ordinary shades use their own models.

## Red mantle

The red knight uses the player's supplied full-length portrait. The current adult reference pose and the moving hero share the same rig. The presentation helmet is attached to the wrist in the armory and portraits. The hand is free for weapons during play.

Run the knight build after changes to `redmantle.py`. The recipe runs after the shared armor and before `apprentice.py` assigns wardrobe layers. Shibu's hair carries through childhood. His extra armor, diagonal belt and visor stay out of the age-12 set. The older outfit uses the same plate curve for the top shell, lames and rim. The breastplate leaves interpolate its 36-column grid. Check those coordinates when reshaping the torso.

Run `node tools/turntable.cjs /tmp/Shibu.mp4` with a new destination, WebKit and FFmpeg. Set FFMPEG to an absolute executable path if necessary. The 12-second review renders the real WebGL mesh at 720 by 1080. It samples a full rotation, close-up and moving pose. The encoder runs outside the game. The frame rate of the video cannot measure live phone performance.

## Field plate

The adult body with the sword drawn measures 63,948 triangles, up from 61,816. The complete Blender collection with the detached helmet and sheathed fittings has 66,168. The six-character GLB is 4,357,760 bytes. The earlier version was 4,299,984 bytes.

- `cordwainer.py` builds the common leather boots from transverse sections. Keep the tongue, sole, toe seam and laces on the same foot joint and in the COMMON group in `apprentice.py`. Adjust the guard weights across the ankle separately.
- The two halves of the riding coat use the thigh on their own side. Watch the raised thigh at 10.5 seconds in the turntable and the extended leg at 9.3 seconds. Watch the shoulder flap from behind at full turn.
- Use the intersection of the active hero mask and the garment mask in `grid`. Otherwise hero six's sleeve covers the chain mail on Shibu. Panel 23 selects aged shoulder steel and panel 24 selects arm mail. Both share the body draw and belong to adult Shibu only.
- The revised crown and inner cap leave space for the loose locks. Run the Blender inspections again after changing the underlying cap. The portraits and offline cache use `mantle-2`.

 The render still uses a projected portrait for skin and part of the armor. Inspect the side hair, grip and cloth intersections after animation changes.

## Elias at the cottage

Open `tools/knight.html?story=Elias` on the local game server to rotate the keeper. In Blender, enable the hidden Elias collection. His groom in `elias.py` samples the adult jaw with a BVH. Update the sampling transform if the adult head shape changes in the vertex shader. Inspect his profile during speech as well as the resting pose.

Panel 25 has an empty player mask. Only Elias adds these triangles to his own index buffer. His body shares player vertex buffers and excludes the blade buried at the red banners. The WebKit tests in `tools/knight.cjs` check these boundaries. The forest test also waits for the rendered actor before entering the cottage.

## The Arlens

Use `tools/knight.html?story=Elena` or `tools/knight.html?story=Daniel` for inspection. The editable rigs are in hidden Blender collections beside Elias. Elena carries the dressings she uses at the infirmary. Daniel's tool roll foreshadows the repaired boots at the exam.

In `arlens.py`, assign the story owner number in `story_switch` for each non-hair vertex that changes membership. A zero player mask adds an accessory exclusively to the story outfit. Existing player pieces with the switch are omitted from that outfit. The upper bits of panel 3 are reserved for hair tangents. Keep every triangle's membership uniform. The runtime collects the exclusive accessories at startup. It creates and caches the combined index buffer when the corresponding actor first appears. The Blender scene uses the same membership rules. Run the rig inspections and `tools/knight.cjs` after a rebuild to check that character-specific equipment stays isolated.

The school and household previews accept `?story=Amelia`, `?story=Sen`, `?story=Leo` and `?story=Lily`. Amelia uses the age-16 fit. Sen uses the adult robe. Leo and Lily use the childhood base without quest pickups. Their owner numbers are 7 and 8 respectively, so sharing a base with Elias or Sen does not transfer equipment between characters. The in-world height multipliers are applied in chapterCast. Armory renders use a consistent framing for inspection.

## Childhood sleeve fit

The innermost sleeve ring sits inside the jerkin and follows the chest. The next rings gradually transfer weight to the upper arm. Keep the inner cap wound opposite its neighboring ring. The only open edges allowed on each gathered sleeve are at the leather bracer, 0.469 units out from the center. Blender inspection checks this on all six children, Leo and Lily. The WebKit knight test checks the bracer seam and joint weights after export.

For a clay view, run `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay 'Shibu • Forest' 35 shoulders > /tmp/shoulders.png`. Compare it with `node tools/lineup.cjs "$base" youth-run` using the local server URL as `base`. The latter renders animated in-game proportions. To refresh only childhood assets after a rebuild, run these commands from the repository root.

```sh
node tools/lineup.cjs "$base" --portraits --age=12
node tools/lineup.cjs "$base" --speakers Leo,Lily
node tools/growth.cjs "$base" --icons --age=12
```

The top scarf fold blends toward the neck joint. Keep the lower scarf and pin attached to the chest. The shader reads fold locations in three-pixel increments down from atlas row 220. If you change the section in `apprentice.py`, check the UV rows and the fold shading in `js/r3d/knight.js` together. The Blender check casts rays through all 24 points on the clasp backing to confirm it sits inside the wool on both mirrored outfits. The WebKit test checks for both the mobile upper fold and the fixed clasp after packing.

## Hair clearance during movement

Use `node tools/lineup.cjs "$base" --stride 3` to render Vivi at three points in a sprint. The top row in `/tmp/eclipse-stride-3.png` shows age 12 and the lower row shows age 18. Substitute another hero number to compare hair, cloak and shoulder fit. Check the side and rear views together. The ponytail tie stays fixed to the head and only the loose length receives extra lift at speed.

## Scholar wrap and packing

Shino and Amelia share the capelet profile in `scholar_wrap`. Sample the silver ornament guides against this surface so the ends stay on the fabric. Keep the front of the wrap clear of the book and brooch and test the high arm swing with `--stride 2`. Check the reverse view for pleats protruding above the silver trim.

The atelier stages the knight GLB on the same filesystem as the game, then replaces the live mesh after the runtime decoder has validated the packed asset. Vertex attributes must match byte for byte. Meshoptimizer can cyclically rotate the starting index of a triangle. Compare each face at the same position in the stream and reject changes to its vertices or winding. All three corners of a face must share the same panel and wardrobe membership because the loader selects ranges using the first corner.

## Checking shoulder fit

Run `node tools/lineup.cjs "$base" --shoulders --age=12` for a comparison of all six children at rest and in motion. The first two rows in `/tmp/eclipse-shoulders-12.png` show the armory pose. The bottom two show the same actors at staggered points of the running cycle. Repeat with `--age=18` to see how the adult armor, cloaks and long hair overlap the arms.

The forest sleeve extends into the jerkin. The Blender inspector casts a ray outward from every point of the inner cap on the six children, Leo and Lily. The cloth needs at least 0.005 bind-space units of overlap there. The leather binding follows rings 5 and 6 of the 18-sided sleeve. If the topology changes, update the binding samples too. For Vita, check `--stride 4` as well. The cloak and the hair move independently in the character shader, so a clay render alone cannot show their clearance at speed.

## Vita and Examiner Sen

Inspect the shoulder pin and college insignia from the side. The Blender cast check measures both wing studs against Vita’s fitted bodice. It also checks Sen’s stole and the backing ring of the college seal against the robe. Vita’s feathers use the local sweep coordinates from `orders.py` to draw the bright quill, rim and engraved ribs. Changing those coordinates will change the engraving.

The examiner shares Vita’s base hair vertices. The head joint folds those lengths into a pinned knot for Sen alone. Keep the fold in `atelier.py` consistent with the `keeper==4.` branch in `js/r3d/knight.js`. Check the nape and both temples in `tools/knight.html?story=Sen` and verify that the loose hair still streams behind Vita with `node tools/lineup.cjs "$base" --stride 4`.

## Vivi’s pauldron and cloak

The four curved plates share the upper arm joint. Each plate uses local UVs from zero to one. The material reads the first axis around the arc and the second along the arm to place the rubbed edge, recessed inlay and chevrons. The brass rivets sample the same surface. Check the inside of the raised arm with `node tools/lineup.cjs "$base" --stride 3`. The three fireglass bottles share the pelvis joint. Panels 25 and above are reserved for story actors and the mesh build rejects those tags on player vertices.

The short corner of the asymmetric cape used to fold its last rows back over each other. The cut now caps the rate of rise along each pleat. The bronze bands interpolate toward the next row to stay on the cloth. The build checks every column before export. Use `node tools/lineup.cjs "$base" back` to compare the hems of all six adult outfits.

### Cowl and shoulder seam

Keep the cowl's 15 ring heights in sync with the fold shading in js/r3d/knight.js. Row r samples the wool at pixel y = 224 − 3r on the 1280px atlas. Changing the spacing shifts the painted shadows off the sculpted valleys. Fit each Sun clasp to its own side of the winding because the two shoulders have different slopes. The cast inspection checks for contact within 3 mm on each rim.

Shibu's wrap starts at the last 81 samples of the cloak. Keep their positions and skin weights identical even though they use separate UV islands. Inspect the rear stride as well as the front portrait after changing the shoulders. Check the alternate sleeves on Fumiriya and Daniel and the story portrait of Elias before updating icons.

Run `node tools/lineup.cjs "$base" --turnaround 1` to compare Shibu at all five ages in WebKit. Substitute another player number from 1 through 6 for the other faces. The sheet in `/tmp/eclipse-turnaround-1.png` uses the game's age-specific pose and framing, with front, both three-quarter angles, profile and rear views. It leaves runtime icons untouched.

### Shibu's hair and full-length checks

The knight has a shorter inner crown than the other five heroes. Keep the two crown masks disjoint. Only the knight's cap should turn inward above the ear. In hair.py the lining sits inside the loose back layers, with extra coverage at the centre of the nape. In redmantle.py the brow locks use denser cross sections than the rear locks. Check Elias and Leo after changing these curves because they inherit the same cut under their story styling.

Use `node tools/lineup.cjs "$base" --plate 1 --age=18` for an 852 × 1280 full-length render at the reference angle. The file is /tmp/eclipse-plate-1-18.png. Repeat at 12 and 15 to see changes to height and equipment without reframing the camera. Use the turnaround sheet to check the part, the silhouette above the ear and gaps between locks behind the head.

### Jaw and neck

Shibu's age-dependent facial planes live in knightMaterial. Keep the adult offsets in atelier.py (college_face) aligned with the shader when editing the brow, nose or jaw. The Blender preview shows those offsets in bind space before head scaling. The shader interpolates them through the school years and leaves the forest child and story faces distinct.

The neck has five loops with 50 samples each. The upper loop follows the jaw perimeter closely. The lower ones spread the samples evenly as more weight transfers onto the neck. Keep each row below the previous one, especially at the front of Fumiriya's throat. inspect_cast.py checks continuity and vertical order on the finished Blender actors, including the college sculpt. Check both head turns and close views after adjusting the animation or rig. These checks cover the bind pose.

### Footwear and ground contact

The shared boot uses closed cross sections along the heel-to-toe axis. The two shells have outward-facing sides and opposite end caps. The Blender inspection checks winding, positive volume and degenerate panels on both uppers and both soles. Keep the heel and ball of the foot at −0.024 in bind space. The armory pose uses this height when seating the sole after the age-specific shin and foot scales are applied. The pose correction only runs for portraits. The animated boots use the shaft weights in cordwainer.py.

- Inspect an untextured boot with `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay Shibu 35 boots > /tmp/boots.png`.
- Render the six heroes at rest and mid-stride with `node tools/lineup.cjs "$base" --boots --age=18`. Check /tmp/eclipse-boots-18.png, then repeat at age 12.
- Run `node tools/knight.cjs "$base"` after changes. It checks heel and forefoot contact on the finished skinned portrait meshes for all 30 age and hero combinations, with 0.5 mm tolerance.

### Knee articulation

The shin pivot in growth.glb sits at height 0.616888 in bind space. In poleyn.py the upper knee cop and its rounded backing are rigid parts of the thigh. The lower two sliding plates rotate with the shin. Keep each rim and its backing on the same joint. Mixing thigh and shin weights on the same rigid plate previously collapsed the knee at full flexion.

The calf straps sample the greave profile, including its central ridge. Fit the side buckles to that same surface when changing the width. The Blender check measures the trim against the plate on its own joint, so proximity to an adjacent plate cannot hide a detached edge.

- For the bind pose run `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay Shibu 26 knees > /tmp/knees.png`.
- For the sprint run `node tools/lineup.cjs "$base" --knees 1` and repeat with 6. Check /tmp/eclipse-knees-1.png and /tmp/eclipse-knees-6.png at ages 15 and 18. The camera follows the shin pivot.

### Elias’s sword and belt fit

Keep the sheathed sword in scabbard.py aligned with the drawn prop in js/r3d/oath.js. Panel 5 uses atlas U values 85, 255, 426, 597 and 768 to distinguish cord, bronze, gold, dark inlay and glass. Keep all twelve birthday marks on the removable hilt. The case and its suspension stay at the hip when the sword is drawn. The childhood bell uses the layer 3 flow byte for motion. Check its clearance against the guard before and after drawing.

- Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay Shibu -32 waist > /tmp/waist-new.png` for the untextured fit.
- Run `node tools/lineup.cjs "$base" --waist --age=12` and repeat at 18. Compare the six belts and empty scabbard mouths in /tmp/eclipse-waist-12.png and /tmp/eclipse-waist-18.png.

### The armory helmet and gauntlet

Shibu's helmet lives at the local origin on panel 4, layer 6. Keep it off the childhood and story outfits. The inspection pose attaches it to wrist 29. The hand plates move with the wrist in gameplay. Use finger_reach from knight.py for the lining and shell so the little finger stays shorter.

- Run `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay Shibu -32 helm > /tmp/helm.png` for the isolated Blender mesh. The visor is built in armet.py. Its recessed backing uses atlas U 802, with brass at 625. The Blender inspector casts rays through the sight and each of the ten vents and checks the metal between them. Keep the inner skull clear of the outermost vents.
- Run `node tools/lineup.cjs "$base" --helm` for /tmp/eclipse-helm.png. Check the silhouette from both sides, grip and tilt at ages 15 and 18. Run tools/knight.cjs to verify wrist attachment, finish tags and age exclusions.

## Shino and Amelia

The bob uses a shared foundation in hair.py. The off-centre part, curved fringe and cheek locks are in scholar.py. The two paths either side of the part have different lengths. Keep the shorter side clear of Amelia’s red ribbon. Her coiled knot, pinned waves and blue stop are exclusive to the ward outfit in arlens.py. The ends of both bobs follow the stride below the spectacle hinges.

The wire, pads, curved bridge and hinge pins in orders.py share head joint 6. The age correction in knightMaterial follows the sides of the nose. Keep check_spectacles in inspect_cast.py aligned with the shader when changing the face or wire. It measures hair clearance in the bind pose, then projects the rim and pads onto the face at all five ages and on Amelia. The rim needs space for the brow while both pads rest against the nose.

- Inspect the fringe and bridge with `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay Shino -30 head > /tmp/shino.png`. Check Amelia at 145 degrees for the back knot.
- Use `node tools/lineup.cjs "$base" --turnaround 2` and check /tmp/eclipse-turnaround-2.png for hairline gaps and age-specific frame fit. Check the practice ribbons on tools/knight.html?story=Amelia.
- Refresh full figures with `node tools/growth.cjs "$base" --icons=2`, selection faces with `node tools/lineup.cjs "$base" --portraits 2` and the dialogue crop with `node tools/lineup.cjs "$base" --speakers Amelia`.

## Vivi’s swept crown and tail

The pole of Vivi’s cap sits under the tie in ember.py. Its columns supply the tangents for the hair highlights and guide the looser locks. Keep this crown out of the generic cap in knight.py. Tie leather, rolled rims and the two enamel pins share the Ponytail tie group, which keeps them visible at twelve. The gather uses an inclined sleeve axis. Restrict it to the roots because that axis also crosses the falling length.

The cast inspector probes 24 directions at three stations through each sleeve and checks that the ends still trail the shoulders. The shader uses vertical drop to determine swing and lift. Sampling the curve by depth made the tips hook sharply during a sprint. Compare the two rows of `node tools/lineup.cjs "$base" --stride 3` and inspect ages 15–17 with `node tools/lineup.cjs "$base" --turnaround 3`.

The turntable recorder accepts a hero number and story age after the base URL. For example, `node tools/turntable.cjs /tmp/vivi-child.mp4 "$base" 3 12` records Vivi at twelve. Supported ages are 12, 15, 16, 17 and 18. Omitting both arguments keeps the original adult Shibu view. The turntable checks the loaded avatar, age and helmet before encoding.

Vita, Sen and Lily share the silver waves built in moon.py. Fit the diadem against the adult front locks and check the brow in profile. Keep both folds in atelier.py synchronized with the keeper branches in js/r3d/knight.js (4 for Sen’s pinned knot, −2 for Lily’s shorter ends). Inspect the rear collar as well as the jewel side after changing the embroidery atlas. Check the shoulder wings at full reach with `node tools/lineup.cjs "$base" --stride 4`, compare all five ages with `--turnaround 4` and refresh dialogue art with `--speakers Sen,Lily`.

Seren’s hairline is one continuous plait from ear to ear in laurel.py. The hanging plaits, cuff cores and quiver belong to orders.py. Keep new shaft details in the Arrow or Fletching group so Elena takes them off with the quiver. Her temple flower sits on joint 6 in arlens.py. The adult cowl reads the shoulder of the fabric atlas and rolls over the neck joint. Check both the long cloak and the thinner forest scarf after a rig change.

Use `node tools/lineup.cjs "$base" --rest 5` and `node tools/lineup.cjs "$base" --collar 5` to compare idle and moving fastenings at ages 12 and 18. These views follow the head through three angles. Compare to `--stride 5` for the rear quiver clearance. The idle view samples the walk rig at zero speed. The armory pose alone can hide a ferrule clipping through the mantle.

Fumiriya's hood, lining, red pin and face covering live in veil.py. The hood and mask are head-bound except for the lining on joint 5. The neck fold rises during a run. Check the chin at age twelve and eighteen with `node tools/lineup.cjs "$base" --collar 6` and compare against `--rest 6`. Keep the group names in apprentice.py and arlens.py aligned. They let the child keep the clasp and remove it from Daniel. The Daniel fringe tuck in atelier.py follows the keeper 2 branch of knight.js. The scalp test also inspects Daniel, whose swept side part exposes more of the cap.

Run `node tools/lineup.cjs "$base" --likeness` to compare the childhood and adult reference tiles with front-facing WebKit captures in /tmp/eclipse-likeness-12.png and /tmp/eclipse-likeness-18.png. Each pair has the source on the left and the rig on the right. Crops are fixed by age with a separate vertical offset for the taller adult Shibu. Use these for face proportions and expression. Compare stature in the full figure sheets instead.

### Facial proportions and expression checks

The inspector uses the adult face atlas to locate the two pupils and the centre of the lips. It interpolates the UV landmarks inside the triangles and keeps the outermost hit. Its portrait field reports the vertical eye-to-lip distance divided by pupil spacing for both the bind pose and the original tile. This catches compression of the lower face even when the face and neck are watertight. The tolerance is 8% to leave room for stylisation. The check covers the five adults with visible mouths. Fumiriya’s veil, the story characters and the childhood poses need visual inspection. The ratio measures one aspect of the fit and cannot establish overall likeness.

Run `node tools/lineup.cjs "$base" --expression 1` or supply a speaker such as Elias. The four columns show rest, partial blink and speech, full jaw motion, and closed eyelids at a fixed head angle. Playable rows are ages 12, 15 and 18. The script uses the same uniforms as gameplay. Check frames against the opening and inspect the beard, glasses, veil and chin during motion.

For a moving close-up, run `node tools/turntable.cjs /tmp/speech.mp4 "$base" 1 12 --speech` or `node tools/turntable.cjs /tmp/keeper.mp4 "$base" 1 18 --speech=Elias`. Use a fresh destination each time. A named role selects its own age and model. Each six-second recording plays the game’s talk and listening poses at 24 fps with two timed blinks. The speech rhythm is procedural and has no audio track. Check for a smooth return to neutral during the listening interval from 2.7 to 4.4 seconds.

Use `node tools/lineup.cjs "$base" --fringe 1` with an avatar number from 1 through 6. This renders the running rig at twelve and eighteen in three successive poses, with the camera tracking the head. Inspect `/tmp/eclipse-fringe-1.png` for tips crossing the eyes, forehead gaps, visible scalp behind the ear and interference with glasses or headwear. The standard scalp rays exclude ears, forehead and nape. Compare with `--turnaround 1` at rest.

For the storm flap use `node tools/lineup.cjs "$base" --yoke 1`. The camera follows the upper spine through three running poses, showing both side returns and the rear of the shoulder wrap. Use `--fringe 1` for a grazing angle across the top seam. In redmantle.py the flap shares the mantle’s 81 columns. The upper edge matches row 18, the folded underside returns to row 15, and the raised rows inherit drape weights. Do not bind the entire flap to the upper spine. That separates its lower edge from the pleats as the torso bends. The Blender inspector compares the two seams, weights and intervening clearance.

The silver wave profile in moon.py is shared with two story characters. Keep the shorter nape curl in atelier.py aligned with the Lily branch of knight.js. The chignon core, spiral and brass pin belong to Sen alone. The inspector checks the pin shaft against the centre of the knot and the finial. For five views of either story rig run `node tools/lineup.cjs "$base" --turnaround Sen` or use Lily. These previews preserve their story age and write only to /tmp. Inspect the silver tips beneath the running head with `--stride 4` as well as `--yoke 4`. A continuous edge in the inner layer is especially visible from below.

Amelia uses keeper −3 in knightMaterial for the jaw and cheek pigment. Mirror the lower jaw in atelier.py, keeping it below the bridge and pads. Her ribbon slide runs from the temple hair to the blue knot. The inspector checks barrette contact and measures the loose ends against the spectacle rims. Review both sides in `node tools/lineup.cjs "$base" --turnaround Amelia` and compare with Shino at twelve and eighteen. The rounded childhood ends should grow out below the jaw while the upper locks stay clear of the hinges.

Seren’s upper side layers in laurel.py gather beneath the crown plait. Check the shallow angle with `uv run --with 'mcp>=1,<2' tools/realm/studio.py clay Seren 55 head` and save its PNG output. Elena’s flower has five curved linen petals on a pin through the temple hair. The inspector checks the stem, enamel centre and petal roots. The gameplay expression test is `node tools/lineup.cjs "$base" --expression Elena`.

The Heartwood PNG in the Blender landmark files is a preview. For materials assigned the runtime oak swatch, the landmark loader skips that embedded base-colour image before texture resolution. External maps and other materials are untouched. Run `node tools/landmark-maps.cjs "$base"` to load both districts in WebKit and check the oak UVs, shared texture and object URL count. If a new prop intentionally needs its baked wood, give its material a distinct name outside the oak recipe.

The hood lip in veil.py uses duplicate vertices so the turned facing can have its own texture coordinates. Keep those two rows coincident and preserve the centre line at u = 0.5 in the hood pattern for the running stitch. The inspector checks the lip and both of Daniel's tool roll tabs. Use `node tools/lineup.cjs "$base" --waist Daniel,Elena` for three angles at rest and in stride. The original `--waist --age=18` still compares all six heroes.

Daniel’s tool roll and Elena’s remedy case use one spine weight pair per kit. To change a mount, edit the fit_kit call in arlens.py, then check the hangers in profile. Keep Daniel’s saddle stitch in knight.js aligned with his flap. Run `node tools/kit-clearance.cjs "$base"` after rebuilding. It steps the posed WebKit mesh through 24 phases each at walk, jog and two running speeds, transforming thigh and armor triangles into case space. The box test excludes shader-driven skirts and uses the old hip locations as positive controls. It checks leg clearance only. For the full body and stride use `node tools/turntable.cjs /tmp/elena.mp4 "$base" 5 18 --story=Elena` with FFMPEG set.

The Oath scabbard, hilt and both straps use the CASE and HILT layers. On these layers the second tangent byte holds the suspension weight. Values 2 through 63 run from the fixed buckle to the rigid blade. The renderer rotates the vertices and normals together as the hero starts walking. Keep the pivot, roll and offsets in scabbard.py, knight.js and tools/sword-clearance.cjs aligned. Confirm the twelve guard marks survive both equipment states. Run `node tools/sword-clearance.cjs "$base"` for left arm and thigh intersections at rest and in sustained motion. The script applies the shader transform to centerline probes on the CPU. The probes cover the shaft and curved guard. They cannot detect all surface or fabric contacts, so check `node tools/turntable.cjs /tmp/sword.mp4 "$base" 1 12 --sword` in WebKit as well. The young Blender inspection outfit shows the bell before the blade is recovered.

The thigh ends around the .617 knee pivot. The lower leg follows the shin, with a short overlap hidden inside the rounded knee. Keep the cap winding opposite the adjoining strip and project the end onto a patch of the atlas with knee_uv. A single UV scanline across the pole pinches into a dark spot. The inspector checks the lower boundaries on the leggings, soft knee inserts and plate backing. Run `node tools/lineup.cjs "$base" --flex 1` through hero 6 to inspect a fixed high step from three angles at 12 and 18. Use `--knees 1` for the separate 15 and 18 stride samples. Keep both thigh indices on the forest tunic even at zero influence. The shader uses the second index to distinguish the moving hem, piping and stitches from the rest of the jerkin.

### Age studies and spectacle fit

The exported head stays neutral. In the editable scene, stage_face applies the local face offsets from knightMaterial before head placement and skeletal motion. Compare Vivi and "Vivi • Forest" at 51 degrees in the head crop to judge the line from the cheek to the chin. Check the posed result with `node tools/lineup.cjs "$base" --turnaround 3`. The intermediate rows are 15, 16 and 17. The lower cheek uses a curved growth weight, while the painted features still blend on their original schedule.

Keep the Shino mesh attribute “Spectacle bind” in the working scene. It holds the undeformed face positions so the inspector can fit the wire and pads at every age without applying childhood offsets twice. The inspector compares both endpoint studies against its own projection with a tolerance of 0.00001 model units. When changing the jaw, update the WebKit shader, stage_face and the inspector projection together.

### Eye motion

Use `node tools/lineup.cjs "$base" --gaze 6` for the hood or substitute a different avatar or a speaker such as Elias. Rows show the forest, foster and college poses for playable characters. Each column changes the pupils alone. WebKit compares each half of the first and third frames to catch frozen eyes and accidental whole-face texture motion. Use `--expression` for lid closure and speech.

The gaze vector is measured in atlas pixels. Apply its horizontal component with the appropriate sign in mirrored eye coordinates. The iris rings travel with the pupil, the two corneal reflections share a light direction and the lids stay attached to the skull. The neutral portrait pose precedes the first fixation. Exercise the state changes with tools/knight.cjs, including listening, running and reduced motion.

### Elias and the cottage illustration

Compare icons/eclipse/measure.webp and breach.webp with the long hair on the keeper. The facial hair, temple and nape guides live in elias.py on the exclusive panel 25. Their surface coordinates follow the curves. The panel uses a separate fibre shader because its story ownership already occupies the packed bits used for the player hair tangents. Keep the upper beard attached to the head. Blend the lower chin locks toward chest joint 4 as they cross the folded cowl. The long hair behind the ear bends with neck joint 5.

Run `node tools/beard-clearance.cjs "$base"` after changes to the face, beard, scarf or rig. It samples the front of the cowl in chest space and compares the closest wool surface with the skinned beard vertices across 96 talking, listening, walking and running poses. It checks projected vertices of the weighted locks only. Verify sideburns, shoulders, wisps, the lip opening and back hair visually with `node tools/lineup.cjs "$base" --turnaround Elias` and a moving clip from `node tools/turntable.cjs /tmp/roadkeeper.mp4 "$base" 1 18 --story=Elias`.

### Keeper’s travelling coat

Elias’s wool is panel 31 in arlens.py. The story switch hides the arm plates, links, chest engraving, cuirass and tassets together. The keeper keeps his field boots, gauntlets, greaves and belt. In the editable scene, inspect the sleeve, shoulder, doublet and skirt groups in the Elias collection. The bell cuffs fold back to a narrow wrist, and the two skirt panels follow different thigh joints. The seam has two coincident columns so the stitched pattern can wrap without interpolating across a whole repeat.

The gold stems and leaves come from keeperBorder in knight.js. The sleeve repeats six times around the arm, the doublet runs its design along the centre opening and the cape reads the existing hem coordinates. Blender clay shows the cloth shapes. Check the embroidery and how it recedes at normal viewing distance in WebKit. The inspector checks seam positions, weights and removal of the old fittings. The knight test checks wardrobe isolation and attachment to the forearms and thighs after compression.

## Silver and Thread

Elias uses Shibu’s hair cap under his own swept locks. In the exported `_rig` attribute, bits 19–21 select the equipment layer. A fractional quarter marks loose strands to omit when building the keeper’s index buffer. Use an integer for the shared cap and keep the full tangent in `_flow`. Shibu and Leo still need the fringe. Run `node tools/knight.cjs "$base"` to check those three cuts together.

After edits to the eyes, hair or trim, run `node tools/hero-finish.cjs "$base"` and inspect moving close-ups at dusk and indoors. Check Shino’s flower against her glasses from both sides and follow the silver border across her shoulders. Rebuild the dialogue, face and outfit portraits after changing the exported mesh or materials, then refresh the offline manifest.
