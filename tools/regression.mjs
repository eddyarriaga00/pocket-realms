// Explicit list excludes asset builders and script generators. Run from repo root.
import {spawnSync} from 'node:child_process';
// Fail before the longer play tests if a release would strand offline players.
const pack = spawnSync(process.execPath, ['tools/offline-manifest.mjs', '--check'], {stdio:'inherit'});
if (pack.status !== 0) process.exit(1);
const suites = [
  'hud-layout','line-time','eclipse-lines','child-voice','chapter-card','chapter-flow','narrator-voice','well-lamp','cast-voice','voices-only','trail-voice','chat-voice','dialogue-modes','speech-taps','passing-voice','chapter-one-voice','chapter-voice-coverage','chapter-story-voice','chapter-story-triggers','chapter-chats','chapter-one-replies','voice-gaps',
  'talk-performance','hero-stride','demeanor','night-watch','rest','furniture','candles','physical-touches','memorials','physical-poses','hitboxes','window-views','echoes','reedbank','forest-secrets','trail-memory','red-deer','woodland-fauna','pet-reach','pet-care','companion-models','swords','field-craft','camera-clearance','camera-handoff','walk-in','field-combat','field-guard','contact','field-guide','objective-hud','save-status','workplaces','rivalries','armour','runtime','hold-input','checkpoint','calendar','atlas-weather','cellar','chapter-placement','childhood','flashback',
  'cinderfall','lodgings','coast','college','director','door-clearance','door-entry','cottage-place','walk-doors','sunwheel','storm-helper','spawn-staging','stick-follow','stick-zone','exam','first-night','held-progress','return-landmarks','landmark-memory','hunt-flow','hunter-cues','hunter-run-cues','hunter-miss','hunter-catch','storm-walk','sill-farewell','seal-vigil','house-fall','morning-entrance','first-meal-frame','first-linen','linen-walk','cart-board','arlen-spoons','arlen-family','red-post','spring-walk','branch-walk','rail-drink','bundle-layout','bundle-mesh','packing-action','conversations','footprints','bootprints','pawprints','winter-breath','frame-budget','game-viewport','hero-names',
  'map-index','mini-terrain','roam-map','road-lamps','road-stories','road-voice','watchers-thread','hollow','meadow','meadow-stops','woodland','story-mood','sky-light','foliage-light','menu-motion','menu-sfx','story-sfx','outland-routes','maw','monorail','navigation-social','parkour','pounces','resource-timers',
  'standing','charters','timber-writ','wayhouse','road-watch','ridge','crag-terrain','far-range','pine-boughs','worn-trail','trodden','river-banks','floe','gravel','seasons','settlement','settlements','spatial-queries','skate-physics','visits','arlen-bonds','ward-memory','world-startup','terrain-normals','stream-bubble','struct-stream','district-sight','tree-caps','years','winter-memories','winter-scenes','night-carry','supper-wedge','lamp-lace','porch','deeds','deed-transitions','handwork','cricket-jar','head-gear','story-hands','trail-routes','trail-safety','duo-hud','trail-discovery','hud-lookups','trail-tags','hud-vitals','hud-classes','sprint-dash','story-kit','camp-kit','neutral-choice','art-cooldown','joinery','melee-tempo','villains','frame-churn','hero-reply','clearing-cache'
];
const failed = [];
for (const name of suites) {
  const result = spawnSync(process.execPath, ['tools/' + name + '.mjs'], {stdio:'inherit'});
  if (result.status !== 0) failed.push(name);
}
console.log(suites.length - failed.length + '/' + suites.length + ' suites passed');
if (failed.length) {
  console.error('Failed', failed);
  process.exitCode = 1;
}
