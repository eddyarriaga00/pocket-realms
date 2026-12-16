# Pocket Realms 2.15 · The Lantern Coast

Open **Map → Coast**, tap **Crane Orchard**, then choose **Track**. Compare the route on foot and in a parked car. At the orchard, look for a pink light, the striped flag, a cache and a waypoint. The mint ring on the map means you have the stamp.

## A longer trip out of town

Each of the five floors now measures 498 × 498 tiles, up from 352 × 352. That doubles the total area including water, from 123,904 to 248,004 tiles. The original island stays in the same coordinate system. New eastern and southern roads link to the old towns. They curve across channels on raised shoulders. Shorelines vary with the seed, with shallows, beaches, pools and groves.

| Stop | Landscape | Light |
| --- | --- | --- |
| Glassbell Summit | Frost and snow | Ice blue |
| Crane Orchard | Blossom trees | Pink |
| Amber Narrows | Autumn maples | Amber |
| Moonpool Head | Pine woods | Mint |
| Sunwheel Downs | Steppe | Gold |
| Iris Sound | Flower fields and pools | Lilac |
| Heron Fen | Willow marsh | Cyan |
| Last Light Cape | Birch meadow | Coral |

Each lookout has a short local story, a cache and a lantern tower. Look closely for alternating deck boards, three stone steps, brass collars, crossed braces, lit side lamps, a stepped roof and a diamond finial. Count the flag stripes from top to bottom as 1, 2, 4 and 8. Add the marked values for the stop number. Tower height and roof alignment vary along the route. Placement checks for clear ground beside the road.

The Coast filter fits all eight stops, tracks visits by floor and shows a note when you select a beacon. The first seven stamps pay 25 XP each. The eighth pays 200 XP. Floor 1 also has eight new waypoints to attune for return trips. New groves contain harvestable berries, timber, rocks and ore.

## Navigation

The GPS reads your current activity, including while stopped. Switching mode invalidates the old route and updates the turn display. The map estimates trip time using a typical speed for that activity. Delays and traffic can change actual arrival time.

- Walk favours paths and shortcuts. Drive and Bike favour paved roads. Ride and Skate apply different road preferences and rerouting distances.
- Boat uses water. Swim allows water and land. Fly, Glide and Transit show a direct bearing. Transit does not predict station stops.
- A disconnected destination gets a direct distance and a warning. Select a water destination when boating.
- The route search uses a reusable indexed priority queue, weighted diagonal distance and obstacle checks. Removing the previous 40,000-iteration cutoff lets it reach distant headlands. It favours responsive routing without guaranteeing the mathematically shortest trip.
- Map labels avoid covering other markers. The portrait zoom controls move away from the coast. The map remembers the filter and fits the coast again when reopened.

## Presentation and mobile performance

- Original sunset lighthouse illustration on the loading screen and phone. The title uses a live character view, new lettering, cooler shadows and a brighter start button. Save controls and the character setup screen share the new palette.
- Loading reports island preparation, hero loading, lighting and readiness. Percentages reflect milestones, not bytes. The title waits for the renderer. A slow character load can finish after the title appears. The progress bar exposes its value to assistive technology. Reduced motion settings suppress decorative transitions on these screens.
- The phone shell now fits within 320 × 660 CSS pixels, down from 352 × 730, with extra adjustments for short screens. Smaller icons, forecast spacing, search, dock and app headers make more room for the game. Map cards use dark backgrounds and mint actions.
- The map texture uses fewer pixels per tile and defers creation until needed. Empty world cells share storage. Lantern parts share geometry and render in two batches per tower. Old terrain geometry and instance buffers are released on rebuild. No new model downloads, external services or runtime packages.
- Old region discoveries convert once to the wider grid. Original spawn coordinates remain unchanged. The service worker cache version advances to 249.

## Verification

Run tools/coast.mjs with Node for 200 land routes, ten mode detections, tower clearance and all five spawn points. With a local server and Playwright, tools/coast-ui.cjs checks the parked-car switch, repeat save migration and all eight saved stamps using deterministic game logic. The separate phone-stress and recovery scripts exercise the 3D browser build. Mobile checks use Chromium emulation. Physical devices may have different memory limits.

## Design references

The distinction between road and pedestrian costs follows [Mapbox routing profiles](https://docs.mapbox.com/api/navigation/directions/). The implementation uses local game tiles and draws on Red Blob Games’ guides to [graph search](https://www.redblobgames.com/pathfinding/a-star/introduction.html) and [noise-shaped islands](https://www.redblobgames.com/maps/terrain-from-noise/).

The loading sequence draws on [Apple’s loading guidance](https://developer.apple.com/design/human-interface-guidelines/loading) and [MDN’s progress reference](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/progress). The compact controls and transitions were informed by W3C guidance on [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [motion preferences](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).

For graphics and memory use, see [Three.js instancing](https://threejs.org/docs/pages/InstancedMesh.html) and [MDN WebGL best practices](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices).
