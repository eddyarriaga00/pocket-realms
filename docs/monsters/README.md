The isolated model in maw.png uses tools/maw.cjs. The two mobile captures show the live game renderer with a staged enemy held in its attack pose beside the player for inspection. This encounter does not spawn during the opening story.

## Char Boar and Ember

The portraits in boar.png and ember.png use the enemy rigs in their attack windups. The forest capture in encounter.png stages the same enemies in the opening area for a lighting and scale check. The story spawn list is unchanged.

With the repo served on port 8175, run `node tools/predators.cjs` in Chromium and `BROWSER=webkit node tools/predators.cjs` in WebKit. The test steps the animation states, checks geometry sharing and material isolation, and renders four mobile canvas sizes. Use `BROWSER=webkit node tools/poses.cjs http://127.0.0.1:8175` for hand and foot placement.

| Enemy | Previous calls | Current calls | Previous triangles | Current triangles |
| --- | ---: | ---: | ---: | ---: |
| Char Boar | 28 | 7 | 1,992 | 2,404 |
| Ember | 10 | 4 | 502 | 1,312 |

These are single-model colour passes without the world, UI, light effects or shadow passes. Measure sustained frame times on a physical phone in a crowded encounter before drawing conclusions about frame rate.
