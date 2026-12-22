The isolated model in maw.png uses tools/maw.cjs. The two mobile captures show the live game renderer with a staged enemy held in its attack pose beside the player for inspection. This encounter does not spawn during the opening story.

## Char Boar and Ember

The portraits in boar.png and ember.png use the enemy rigs in their attack windups. The forest capture in encounter.png stages the same enemies in the opening area for a lighting and scale check. The story spawn list is unchanged.

With the repo served on port 8175, run `node tools/predators.cjs` in Chromium and `BROWSER=webkit node tools/predators.cjs` in WebKit. The test steps the animation states, checks geometry sharing and material isolation, and renders four mobile canvas sizes. Use `BROWSER=webkit node tools/poses.cjs http://127.0.0.1:8175` for hand and foot placement.

| Enemy | Previous calls | Current calls | Previous triangles | Current triangles |
| --- | ---: | ---: | ---: | ---: |
| Char Boar | 28 | 7 | 1,992 | 2,404 |
| Ember | 10 | 4 | 502 | 1,312 |

These are single-model colour passes without the world, UI, light effects or shadow passes. Measure sustained frame times on a physical phone in a crowded encounter before drawing conclusions about frame rate.

## Wolves and shades

The wolf and Bound Shade windup portraits use the campaign assets in `tools/bound.cjs`. The pilgrim strike uses `tools/pilgrim.cjs`. The forest view stages a wolf and a wandering shade together during a portrait lighting test.

Run `node tools/pounces.mjs` to check damage, dodge distance, windup cues and recovery in an isolated arena at four update rates. With the repo served on port 8175, run `node tools/pilgrim.cjs` and `BROWSER=webkit node tools/pilgrim.cjs` for the three rigs at four canvas sizes.

The pilgrim's idle colour pass changed from 73 calls and 1,508 triangles to 10 calls and 2,926 triangles. The beast portraits include a separate floor. With that floor the wolf and Bound Shade each changed from 13 to 15 calls. Their teeth are built once per template. These counts exclude the full game's lighting and shadow passes.
