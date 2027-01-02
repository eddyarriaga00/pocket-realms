import {treeScale,rockScale,deadPine} from '../footprints.js';
import {icePlate,frostGlass} from './floe.js';
import {gravelShader} from './gravel.js';
import {winterBreath} from './winter-breath.js';
import {bootprints} from './bootprints.js';
import {pawprints,pawSurface} from './pawprints.js';
import {restCamera,restPose,makeCover} from './rest.js';
import {coverlet} from './coverlet.js';
import {bedside} from './bedside.js';
import {tideGate} from './tide-gate.js';
import {buildWayhouse} from './wayhouse.js';
import {parcel,settleBench} from '../eclipse/wayhouse-site.js';
import {wayhouseView} from '../eclipse/wayhouse.js';
import {measure as measureSleeper,sleepPose} from './sleep.js';
import {createSleep,performSleep,endSleep,sleepCamera} from './sleep.js';
import {makeCarving} from './carving.js';
import {linenHeading,firstMealPoints,fitFirstMeal,releaseFirstMeal,mealSpoonOffset} from './first-meal.js';
import {bindTouchLook,makeStickFollow} from './touch-look.js';
import {sillFall,sillWeight} from '../eclipse/director.js';
import {cricketSettle,cricketHop,cricketView} from '../eclipse/cricket-jar.js';
import {roseCourt} from './cinderfall.js';
import {lanternPose} from '../eclipse/house-fall.js';
import {meridian,lensRoom} from './meridian.js';
import {firingRoom,kilnPaving,tideLanding,chartHouse} from './cinderfall.js';
import {bladeTrail} from './blade-trails.js';
import {insertCamera} from './inserts.js';
import {noticeSuperior} from '../eclipse/standing.js';
import {railHare,hareClock} from '../eclipse/echoes.js';
import {cutterStep,catchReady} from '../eclipse/reedbank.js';
import {wornArmour} from '../eclipse/armour.js';
import {wildWood} from './woodland-fauna.js';
import {redDeer} from './red-deer.js';
import {animalFooting,cottagePets,trailLife,patrol,deliveries,deliverySpots,quietRoad,deliver,greetings,shyAnimal,observeStag,kilnShift,companion} from '../eclipse/trail-life.js';
import {demeanor,attend,regard,passingGlance,spoke,faceToward,familiarity,neighborLine,gearRemark} from '../eclipse/demeanor.js';
import {streamOutlands} from './outlands.js';
import {approach,surveyCaves} from '../eclipse/cave-map.js';
import {caveView,quartz} from './cave-view.js';
import {caveRock} from './cave-rock.js';
import {CameraClearance,CameraHandoff,orbitBack,TRUNK_SLACK as SLACK} from './camera-clearance.js';
import {sceneDialog,sceneSeconds as carvingSeconds,landmarks,borough as wardSites,gatePiers,trailX} from '../eclipse/forest.js';
import {districts as cameraDistricts,outposts,outlandClutter,nearbyStreet,wornGround} from '../eclipse/outlands.js';
import {fieldLeg} from '../eclipse/first-class.js';
import {collegeActions} from './college-action.js';
import {groundStride,stridePose} from './travel-motion.js';
import {createPetCare,startCare,stepCare,careReach,careActions} from './pet-care.js';
import {railAction,drinkBeat,ferryHands} from './rail-action.js';
import {makeLace,advanceLace,performLace,tieBoot,SEAT} from './lamp-lace.js';
import {ford,deckLift,riverGround,districtInSight} from '../eclipse/ford.js';
import {waysideTea} from './wayside-tea.js';
import {walkingPitcher,walkingBasket,deliveryBasket,performLinen} from './laundry.js';
import {makeWardArrival} from './ward-arrival.js';
import {frameAdmission,makeAdmission} from './admission.js';
import {frameSupper,performSupper} from './supper.js';
import {frameCare,performCare} from './winter-care.js';
import {restWedge,performWedge} from './supper-wedge.js';
import {meadowBurr,cartMemory,supperCloth,familyCart,familyFlask,cedarSeat,feverPack,packHandle,fordSpray,stableYard,makeBucket,springPail,springIce,recipeTin,ferryBones,ferryLanding,ferryNotebook,clinicMarker,tideLace} from './handcraft.js';
import {packMark,branchMark,branchFace,branchGesture,shoreFace,shoreMark,shoreYaw,shoreLift} from '../eclipse/spring-walk.js';
import {solarTime} from '../eclipse/calendar.js';
import {gullRock} from './gull-rock.js';
import {headland,deerPath,crag,cragRise,cragRoof,stoneSurface} from '../eclipse/ridge.js';
import {roadside as buildRoadside} from './roadside.js';
import {woodBounds,woodClutter,woodPath,roadStumps} from '../eclipse/woodland-layout.js';
import {hollow as shelterSite,hollowBounds,hollowClutter,hollowPath} from '../eclipse/hollow.js';
import {woodSites,woodPeople,woodWorld} from '../eclipse/woodland.js';
import {meadowStops} from '../eclipse/meadow-stops.js';
import {collapsedHome} from '../eclipse/house-fall.js';
import {troddenEdge} from './trodden.js';
import {meadowClutter,meadowFootprints,meadowLane} from '../eclipse/meadow-layout.js';
import {lodgeRise} from '../eclipse/sunwheel.js';
import {Meadow,GrassWindow,forestBed,bedAt,clearingCache,plantMatrix,grassFade} from './meadow.js';
import {FrameBudget,worldRatio} from './frame-budget.js';
import {cartOutside,resultsStage,countingAgain,atThorns,wellLamp} from '../eclipse/exam.js';
import {schoolWinter,schoolBeat} from '../eclipse/seasons.js';
import {makeShelter,makeBench,makePineRoad,makeEchoTrail} from './shelter.js';
import {waitingMare,carryingPail} from '../eclipse/settlement.js';
import {cupFlask} from '../eclipse/winter.js';
import {makeLongRoad} from './long-road.js';
import {onRoad,ROAD,MISS} from '../eclipse/hunt.js';
import {walkHome,arrivingByCart,chapterShot,sceneVisit,lampCatch,roadside as restMark} from '../eclipse/director.js';
import {rainshade,holdShade} from './raincraft.js';
import {paving,bunting,tintPosts} from './causeway.js';
import {streetLight} from './lanework.js';
import {keepers as roadside} from '../eclipse/keepers.js';
import {termCast} from '../eclipse/term.js';
import {makeRegister,mountMeasure,registerShot} from './register.js';
import {heroAge} from '../eclipse/growth.js';
import {SNARE} from '../eclipse/passage.js';
import {onBenchDuty,keepOpen,nearSite,inWard,wardClutter,inClearing,clearingClutter,onPractical} from '../eclipse/forest.js';
import { makeRide, makeTackle } from './harbor.js';
import {shoreMask} from './shore-mask.js';
import { rainRipples, reflectTrails, wetLeaves, rainfall, walker } from './wet-surfaces.js';
import {groundItems} from './ground-items.js';
import { createGuidance } from './guidance.js';
import { streetBatch } from './street-batch.js';
import { structStream } from './struct-stream.js';
import { createSky, createRain, createSplash, farDrop, reflection } from './atmosphere.js';
import {storyMood,forestBalance} from './story-mood.js';
import {sports,accessories} from './kitbag.js';
import {flow, safeCross, follow, sidewalk, trafficReport} from '../citylife.js';
import {townWalk,townLoopLength} from '../town-walk.js';
import {roadPath} from '../settlements.js';
import { coastLights } from './coast.js';
import { relayDoors } from './doorways.js';
// PocketRealms 3D: the world renderer. The game still runs as it always did (positions in pixels on a flat map);
// this module reads that state every frame and draws it as a third-person 3D scene with Three.js.
// Game (x, y) in pixels becomes (x / 16, height, y / 16); 16 px (one tile) is one unit, and a person is about 1.7 units tall.
import * as T from 'three';
import {choirHollow} from './choir-hollow.js';
import {mountBowl,bowlShot} from './stair-bowl.js';
import {silverDouble,mirrorShot} from './silver-double.js';
import {tideKeeper,tideShot} from './tide-keeper.js';
import {cinderStag,antlerShot} from './cinder-stag.js';
import {makeWestGate,gateShot} from './west-gate.js';
import {winterCottage} from '../eclipse/interiors.js';
import {frameKeepsake} from './cottage-keepsakes.js';
import { mergeGeometries as mergeGeo } from 'three/addons/utils/BufferGeometryUtils.js';
import {armoryPose} from "./knight.js";
import {carryBundle} from './last-bundle.js';
import {bundleLook} from './bundle-layout.js';
import {flintKit} from './flint.js';
import {palmWorld} from './grip.js';
import {spoonTick} from './spoon-handoff.js';
import {sill,sillHands,keeperReply,keeperHands} from './sill-farewell.js';
import {makePorch,makeLampMoth,makeReunion,recallGaze} from './porch.js';
import {makeTouches,coinCount} from './touches.js';
import {tributes,hasTribute,tributeReady} from '../eclipse/touches.js';
import {clerkAt} from '../eclipse/touches.js';
import {makeDeeds,showFitting} from './deeds.js';
import {deedKneel,palmKneel,DOORSTEP} from '../eclipse/deeds.js';
import {plantSteps} from './story-hands.js';
import {sealVigil,sealFacing,sealWindow} from './seal-vigil.js';
import { reach, fist, plant, stepOnto, turnHand, gripFrame, holdAt, plantFlat } from './pose.js';
import {choiceHands} from './story-hands.js';
import {MARE} from '../eclipse/childhood.js';
import { loadCharacters, makeCharacter, nonPlayerLook, weaponModel, animate, swing, punch, flinch, GRAD, patchAnime, patchValleyTrees, patchFade, CAMFADE, CAMFADE_B, COMPANION_FADE, CAMHERO, TREE_FOCUS, TREE_VERTICAL, HAIR_T, MOONLIT, SCENIC } from './character.js';
import { clone as skClone2 } from 'three/addons/utils/SkeletonUtils.js';
import './horrors.js';
import { box as stepPlank, cyl as flour, LEAF, birchGeo, willowGeo, fernGeo, reedGeo, shroomGeo, NATURE, pineGeo, oakGeo, charredGeo, stumpGeo, rockGeo, bushGeo, tuftGeo, flowerGeo, buildStruct, bake, CREATURE, FAUNA, stag, horse, hollow, h2, gm, rnd, carMods, GLOW_MATS, tm } from './props.js';
import { createPost } from './post.js';
import { buildKonbini, buildAtm } from './konbini3d.js';
import { buildStation, buildTrain, nameTex, paintBoard } from './subway3d.js';
import { buildHome, paintTv } from './home3d.js';
import { buildRoom } from './rooms3d.js';
import {cottageSite,inCottage,indoorScale,porchRise,porchTread,doorPull,inDoorFrame} from '../eclipse/cottage-place.js';
import { buildBus, buildStop } from './bus3d.js';
import { leafTex, surfPatch, DETAIL } from './surf.js';
import { KIT, woodlandWet, canopyFrost as frost } from './kit.js';
import { Grove, buildShadowHull } from './grove.js';
import { VILLAGE, villageLoad } from './village.js';
import {roomCache} from './room-cache.js';
import { Chunks, CH, terrainNormals } from './chunks.js';
import { CITY, cityLoad, cityPiece, NIGHT, CTIME, WET } from './city.js';
import { ridgePaint, alpinePaint, settleCrags } from './far-range.js';
import { carLights, tickGlow, warmBillboard } from './signs.js';
import { someInBox, N, tileColors, DEEP, WATER, SHORE, GRASS, FOREST, SNOW, STONE } from '../world.js';
import { HAIR_COLS, COAT_COLS } from '../art.js';

const TS = 16, HK = 0.064, WL = -0.22;
const pickPt = new T.Vector3(); /* where the hero's hand goes for a find */
const PS = 0.64; // people stand 1.15 units tall in a world of 1-unit tiles, so houses, trees and hills are properly bigger than they are
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const DIRS = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
const SKY = { 1: ['#0765ed', '#9bf3ff'], 2: ['#4a2420', '#f08a4a'], 3: ['#2a6670', '#a8d4cc'], 4: ['#6fa0e0', '#f0f6fc'], 5: ['#1c1244', '#d49ac8'] };
const BASE_H = [-1.5, -0.62, 0.05, 0.22, 0.3, 0.52, 1.2];
const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy); return (h2(xi, yi) * (1 - u) + h2(xi + 1, yi) * u) * (1 - v) + (h2(xi, yi + 1) * (1 - u) + h2(xi + 1, yi + 1) * u) * v; };
const lerpAng = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;
const sC = (c, r, g, b) => c.setRGB(r, g, b, T.SRGBColorSpace);

const NPC_AV = { ilsa: 2, bram: 6, pell: 6, nettle: 3, ada: 5, sable: 1, wren: 2, vara: 1 }; // which full model each of the camp folk wears
export function look3(l = {}, o = {}) { // a saved look (palette names) as colours for the 3D body
  const hc = HAIR_COLS[l.hair] || HAIR_COLS.silver, cc = COAT_COLS[l.coat] || COAT_COLS.night;
  return { style: l.style || 'spiky', hair: hc[0], coat: cc[0], trim: cc[2], legs: cc[1], boots: '#2e2622', eye: l.eye || '#3b7be0', scarf: l.scarf ? l.scarf[0] : null, avatar: l.avatar | 0, ...o };
}

export async function createR3D(G) {
  // Load the shared cast and movement clips, before terrain construction.
  performance.mark('realms:cast-start');
  const ensemble=await loadCharacters('models/');
  performance.mark('realms:cast-ready');
  // Decoder, context creation and the island distance fields otherwise
  // share one uninterrupted task on cached mobile launches.
  const openingFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  if(G.openingStage)await openingFrame();
  const suit=ensemble.knight?.[1];
  // Give the cast atlases priority during the driver's shader-link wait.
  const warmMaps=suit?[suit.faces,suit.tailoring,suit.childhood].filter(Boolean):[];
  const scheduledMaps=new WeakSet(warmMaps);
  const cv = document.createElement('canvas'); cv.id = 'gl'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:var(--app-h,100%);display:block';
  document.body.insertBefore(cv, document.getElementById('ui'));
  // Start at full quality on every device. Only an explicit saver choice or crash recovery
  // uses smaller allocations for resources created once with the scene.
  const recovering = !!G.interrupted;
  const lean = G.saver || recovering;
  const R = new T.WebGLRenderer({ canvas: cv, antialias: !lean, powerPreference: 'high-performance' });
  if(G.openingStage)await openingFrame();
  const maxTex = R.capabilities.maxTextureSize || 4096; // the street texture is sized to what this GPU can hold
  R.shadowMap.enabled = true;
  // Shadow and bloom targets allocate on first use. Saver never draws
  // these passes, so configure them for the quality needed on resume.
  R.shadowMap.type = recovering ? T.PCFShadowMap : T.PCFSoftShadowMap;
  const scene = new T.Scene(); scene.fog = new T.Fog(0xc4e4f6, 26, 62);
  const camera = new T.PerspectiveCamera(48, 1, 0.3, 600);
  const hemi = new T.HemisphereLight(0xffffff, 0x8899aa, 1.4); scene.add(hemi);
  const sun = new T.DirectionalLight(0xfff2dd, 2); sun.castShadow = true; let shadowsLive = true; sun.shadow.mapSize.setScalar(recovering ? 1024 : 2048);
  { const sb = recovering ? 18 : 26; Object.assign(sun.shadow.camera, { left: -sb, right: sb, top: sb, bottom: -sb, near: 1, far: 120 }); }
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04; scene.add(sun, sun.target);
  const draft={value:new T.Vector3()};
  const UT = { value: 0 }, waterTime={value:0}, foliageTime = { value: 0 }, UP = { value: new T.Vector3() };
  const mobileSurface=matchMedia('(pointer: coarse)').matches;
  const budget=new FrameBudget();
  let prK = 1, showing = 0, startedAt = 0, cineRes = false, cutHideE = null;
  // Never carry a temporary frame-rate dip into a future session.
  const STEPS = [[1,0],[.9,0],[.8,0],[.8,1],[.8,2],[.7,3]];
  const recoveryTier = G.interrupted ? 4 : 0;
  let saving = G.saver, tier = 0, lvl = recoveryTier;
  // Actor detail is reversible without recreating the renderer or its textures.
  // Keep recovery limits independent of the player's battery preference.
  const fullActors = { range:40, skins:14, outline:20, shadow:26, detail:11, bird:18, pet:26, umbrellas:7 };
  const lightActors = { range:26, skins:6, outline:5, shadow:9, detail:3.5, bird:12, pet:18, umbrellas:4 };
  let actors = lean ? lightActors : fullActors;
  [prK, tier] = saving ? STEPS.at(-1) : STEPS[lvl];
  let upNeed = 5, lastUp = -1e9, warmHold = 0; /* a step back up that had to be undone within 20 s makes the next one wait twice as long, so quality never flickers */
  const perfStep = d => { const now = performance.now(); if (d < 0) lastUp = now; else if (now - lastUp < 20000) upNeed = Math.min(80, upNeed * 2); lvl += d; const k = STEPS[lvl][0]; tier = STEPS[lvl][1]; budget.reset(); warmHold = now + 1200; if (k !== prK) { prK = k; resize(); } };
  R.info.autoReset = false; let infoLast = { calls: 0, triangles: 0 };
  const post = /[?&]nopost\b/.test(location.search) ? null : createPost(R, recovering), _sz = new T.Vector2();
  // Transient HDR, depth and bloom attachments are recreated by the next draw.
  function suspendEffects() {
    if (!R.getContext().isContextLost()) post?.release();
  }
  addEventListener('pagehide', suspendEffects);
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspendEffects(); });
  let previousSize = '';
  function resize() { const w = innerWidth, h = G.viewportHeight;
    if (!w || !h) return;
    const ratio = worldRatio(w,h,devicePixelRatio,mobileSurface,saving||recovering,prK);
    const size = [w, h, ratio].join('/');
    if (size === previousSize) return;
    previousSize = size;
    showing = showing ? -1 : 0; R.setDrawingBufferSize(w, h, ratio); if (post) { R.getDrawingBufferSize(_sz); post.setSize(_sz.x, _sz.y); } camera.aspect = w / h; camera.fov = camera.userData.fov0 = w < h ? 60 : 48; camera.updateProjectionMatrix(); }
  // A phone search keyboard can generate a stream of viewport sizes.
  // Keep the WebGL targets intact until play resumes.
  let pendingSize = false, showingChronicle = false;
  addEventListener('realmsviewport', () => {
    if (showingChronicle || document.body.classList.contains('phone-on') || document.querySelector('#map.open')) pendingSize = true;
    else resize();
  }); resize();

  const {sky, uniforms: skyU, weather} = createSky(rnd);
  scene.add(sky);
  const cloudCol = new T.Color(), cloudShade = new T.Color();

  /* ---------- the land ---------- */
  const STEP_SIT = -.3;
  const liveCity = () => { const c = world && world.town && world.town.city; return c && !c.gone ? c : null; }; /* the city is gone from the story; nothing is drawn for it */
  let world = null, FL = 1, pal = NATURE[1], Ht = null, cave = null, caveLid = null, caverns = null, caveK = 0, H = null;
  const BMUL = { 3: new T.Color(1.04, 1.1, 0.9), 5: new T.Color(1.34, 0.98, 0.6), 6: new T.Color(1.14, 0.98, 1.1), 7: new T.Color(0.72, 0.84, 0.64), 11: new T.Color(1.36, 1.18, 0.68) }; let bcol = null, stones = null, stoneC = null, ferns = null, reeds = null, shrooms = null;
  function chronicle(project,art,calm){
    const restore=()=>{
      showingChronicle=false;
      previousSize='';
      pendingSize=false;
      resize();
    };
    const stage=project(R,art,calm||G.gentle,G.saver,restore);
    showingChronicle=true;
    return stage;
  }
  const api = { suspendEffects, chronicle }, farMat = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  let lookout=null,arch=null;
  // Melt the feet of the range into the same haze as the open sea, with a
  // ragged upper edge and one painted-rock sample. The mist colour is shared.
  const forestRidges={value:0};
  farMat.onBeforeCompile = s => {
    Object.assign(s.uniforms,{uForestRidges:forestRidges,uMist:{value:scene.fog.color},
      uDB:DETAIL.B,uRain:WET,uRadiance:reflection.uRadiance});
    ridgePaint(s,N);
  };
  // Only the Lost Forest massifs have a slope field. Share the sky tint
  // with the silhouettes and let the moving sun pick out the snow shelves.
  const alpine = new T.MeshBasicMaterial({vertexColors:true, fog:false});
  alpine.color = farMat.color;
  alpine.onBeforeCompile = s => {
    Object.assign(s.uniforms,{uMist:{value:scene.fog.color},uDB:DETAIL.B,uRain:WET,
      uSolar:reflection.uSolar,uRadiance:reflection.uRadiance,uZenith:reflection.uZenith});
    alpinePaint(s,N);
  };
  let farMesh = null; // the distant low-detail land; hidden inside a home, shop or room, whose pocket of the map it would otherwise cover
  let terrain = null, chunks = null, water = null, waterU = null, tileCol = null;
  const land = new T.Group(); scene.add(land);
  const lights = coastLights(); scene.add(lights.group);
  const doors = relayDoors(); scene.add(doors.group);
  const hRaw = (x, z) => { x = clamp(x, 0, N - 0.001); z = clamp(z, 0, N - 0.001); const i = x | 0, j = z | 0, u = x - i, v = z - j, n1 = N + 1; return (H[j * n1 + i] * (1 - u) + H[j * n1 + i + 1] * u) * (1 - v) + (H[(j + 1) * n1 + i] * (1 - u) + H[(j + 1) * n1 + i + 1] * u) * v; };
  /* the stream bridge on the logging road is a real deck: feet stand on the planks, with the stone steps as a ramp at each end */
  const deckY=(x,z)=>{
    if(FL!==1||!G.eclipseTerrain||Math.abs(z-ford.z)>3.12||Math.abs(x-ford.x)>1.32)return 0;
    return deckLift(x-ford.x,z-ford.z,G.P?.stats.lostForest?.rescue==='bridge');
  };
  let loftView=null,cottageFloor=null;
  // Rooms built in the forest stand on their own boards, sea rooms on the tide.
  const cottageY=()=>Math.max(hRaw(cottageSite.x,cottageSite.z),WL+.04)+cottageSite.floor;
  const roomY=v=>v?.placed?cottageY():WL+.04;
  // Async scenery must stand on the terrain even when a nearby player
  // has already activated the raised porch or an upstairs walking surface.
  const terrainY = (px, py) => {
    const b = Math.max(hRaw(px / TS, py / TS), WL + 0.04), k = deckY(px / TS, py / TS); return k ? Math.max(b, b + (hRaw(440.5, 222) + .425 - b) * k) : b; }; // where feet stand: the ground, or just over the water on a bridge
  const gy = (px, py) => {
    if(cottageFloor!==null){
      const x=px/TS,z=py/TS;
      if(inCottage(x,z))return cottageFloor;
      // The porch meets the actual floor at the head of the steps. Sample
      // the same surface for the camera, feet and companions on either side.
      const u=porchRise(x,z)/cottageSite.floor;
      if(u){
        const ground=Math.max(hRaw(x,z),WL+.04);
        return ground+(cottageFloor-ground)*u;
      }
    }
    if(loftView&&px>=loftView.x*TS&&px<=(loftView.x+14)*TS&&py>=loftView.y*TS&&py<=(loftView.y+10)*TS)
      return WL+.04+lodgeRise(px/TS-loftView.x,py/TS-loftView.y);
    return terrainY(px,py);
  };
  // Boots at the door stand on the drawn stones, not on the walking ramp between them.
  const doorFloor=(x,z)=>{
    const tread=cottageFloor===null?null:porchTread(x,z);
    return tread===null?terrainY(x*TS,z*TS):cottageFloor+tread;
  };
  globalThis.__heightAt = (x, z) => [hRaw(x, z), deckY(x, z), gy(x * TS, z * TS), FL, !!G.eclipseTerrain];
  const NAT = {}, natMat = tree => {
    const m = new T.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD, map: leafTex, alphaTest: 0.5, side: T.DoubleSide });
    m.customProgramCacheKey = () => 'nat' + tree;
    m.onBeforeCompile = s => { patchAnime(s, false, tree); surfPatch(s, 'attr'); s.uniforms.uT = UT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n float sw = max(0.0, position.y - 0.9); transformed.x += sin(uT * 1.5 + instanceMatrix[3].x * 0.5 + instanceMatrix[3].z * 0.3) * 0.03 * sw; transformed.z += cos(uT * 1.1 + instanceMatrix[3].x * 0.3) * 0.02 * sw;\n#endif'); }; return m; };
  const MAT_N = natMat(false), MAT_TREE = natMat(true), DEPTH_N = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: leafTex, alphaTest: 0.5, side: T.DoubleSide }); // leaves cast leaf-shaped shadows
  const canopyLight={value:0};
  let bedShade=null;
  const crowns={value:null}, hull={value:new T.Vector4()};
  const GRASSN = lean ? 6000 : 15000;
  const tufts = new Meadow(GRASSN), flowerPatch = new Meadow(1400);
  function meadowMesh(geometry, patch) {
    const capacity = patch.matrices.length / 16;
    const mesh = new T.InstancedMesh(geometry, grassMat, capacity);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.receiveShadow = patch === tufts;
    mesh.count = 0;
    land.add(mesh);
    return mesh;
  }
  const grassMat = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
  grassMat.onBeforeCompile = s => {
    s.uniforms.uFrost=frost;
    s.fragmentShader='uniform float uFrost;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      // Cool contact shade at the roots, warm light toward the tips.
      diffuseColor.rgb*=mix(vec3(.68,.8,1.),vec3(1.17,1.09,.88),vBlade);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.54,.74,.85)+.25*diffuseColor.rgb,.76*uFrost);`)
      .replace('#include <opaque_fragment>',`
      #if NUM_DIR_LIGHTS > 0
        float throughBlade=max(0.,dot(-directionalLights[0].direction,geometryViewDir));
        outgoingLight+=directLight.color*diffuseColor.rgb*RECIPROCAL_PI*vec3(.34,.25,.08)*throughBlade*throughBlade*vBlade*(1.-uFrost);
      #endif
      #include <opaque_fragment>`);
    wetLeaves(s,WET,reflection,'vBlade');
    s.fragmentShader='varying float vBlade;\n'+s.fragmentShader;
    s.uniforms.uDraft=draft; s.uniforms.uT = foliageTime; s.uniforms.uP = UP; s.vertexShader = 'uniform vec3 uDraft; uniform float uT; uniform vec3 uP; varying float vBlade;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
    vBlade=smoothstep(.03,.42,position.y);
    #ifdef USE_INSTANCING
      vec3 ip = instanceMatrix[3].xyz; float k = position.y * position.y * 4.0;
      // Keep the lens clear on grassy slopes. The roots stay fixed and
      // the blades recover smoothly as the camera backs out of the verge.
      vec2 eyeDelta=ip.xz-cameraPosition.xz;
      transformed.y*=.18+.82*smoothstep(.14,3.55,dot(eyeDelta,eyeDelta));
      // Project the world gust onto each randomly rotated tuft.
      vec2 localWind=(vec4(uDraft.x,0.,uDraft.y,0.)*instanceMatrix).xz;
      float ripple=sin(uT*2.1+ip.x*.64+ip.z*.38);
      transformed.xz+=localWind*(.13+.09*ripple)*k;
      // The player is in world space. Rotate the push back into each
      // plant's own axes, leaving its roots fixed and the center stable.
      vec2 aw=ip.xz-uP.xz;
      float d2=dot(aw,aw);
      if(d2<.81){
        vec2 localPush=(vec4(aw.x,0.,aw.y,0.)*instanceMatrix).xz;
        transformed.xz+=localPush*inversesqrt(max(dot(localPush,localPush),.0004))*
          (.46*k*(1.-smoothstep(.03,.81,d2)));
      }
    #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);'); };
  let grass = null, flowers = null, kitIn = false, vilIn = false, cityIn = false, cityG = null, cityW = null, roadMaterial = null;
  function nat(key, geo, cap, tree = false) {
    const s = new T.InstancedMesh(geo, tree ? MAT_TREE : MAT_N, cap);
    s.customDepthMaterial = DEPTH_N;
    s.castShadow = s.receiveShadow = true;
    s.frustumCulled = false;
    s.count = 0;
    land.add(s);
    NAT[key] = { s, n: 0, cap };
  }

  function* build() {
    // The land sweep releases the plane geometry. Its custom sampler
    // and material belong to this floor alone, including lava floors.
    if (water) {
      waterU.uMask.value.dispose();
      waterU.uSkyline?.value.dispose();
      water.material.dispose();
      water = waterU = null;
    }
    if(arch){arch.geometry.dispose();arch.material.dispose();arch=null}
    if(lookout){lookout.geometry.dispose();lookout.material.dispose();lookout=null}
    if (farMesh) for (const m of farMesh.children) m.geometry.dispose();
    if (terrain) {
      for (const m of terrain.children) m.geometry.dispose();
      terrain.children[0]?.material.dispose();
    }
    world = G.world; FL = G.FLOOR; pal = NATURE[FL] || NATURE[1];
    releaseFoliage();
    caverns?.dispose(); caverns=null; caveK=0;
    for(const c of [...land.children]){
      land.remove(c);
      if(c.isInstancedMesh){
        c.dispose();
        // Grass and flowers reuse grassMat. Cave crystals own their material.
        if(c!==grass && c!==flowers)c.material.dispose();
      }
      c.geometry?.dispose();
    }
    for (const m of props.values()) if (m) {
      m.userData.releaseVigil?.();
      scene.remove(m);
    }
    props.clear(); structs.clear(); preload.length=0; structFog=-1; scanI = 0; tileMap.clear(); lastGrass.set(1e9, 0, 0);
    const cols = tileColors(FL).map(c => new T.Color(c[0])), tiles = world.tiles, tl = (i, j) => i < 0 || j < 0 || i >= N || j >= N ? DEEP : tiles[j * N + i];
    const sea = cols[SHORE].clone().lerp(cols[WATER], 0.45); tileCol = cols;
    // each biome tints its ground: rust under the maples, pink under the blossom, olive in the marsh, gold on the steppe
    const bc = {}; const roadC = [null, new T.Color(FL === 2 ? '#8a7a70' : '#b7a592'), new T.Color(FL === 2 ? '#9a8a80' : '#c9ccd6'), new T.Color('#4a505c'), new T.Color('#c3c8d0')]; bcol = (k, t, raw) => { if (!raw && world.road && world.road[k]) return roadC[world.road[k]]; const b = world.biome ? world.biome[k] : 0, m = BMUL[b]; if (!m) return cols[t]; const key = b * 8 + t; return bc[key] || (bc[key] = cols[t].clone().multiply(m)); };
    const n1 = N + 1; H = new Float32Array(n1 * n1); const pos = new Float32Array(n1 * n1 * 3), col = new Float32Array(n1 * n1 * 3), c = new T.Color(), aW = new Float32Array(n1 * n1 * 4);
    // The lie of the land. The tiles say what the ground is; these fields say how high it stands: how far inland a tile is
    // (hills grow away from the shore), how deep into the cold highland, and how deep into the crags, which rise into peaks.
    // Four-connected distance on an unobstructed grid. Two scans give
    // exact Manhattan distances without building queues of every tile.
    const dist = pred => {
      const d = new Int16Array(N*N), far = N*2;
      let found = false;
      for (let k=0; k<d.length; k++) {
        if (!pred(tiles[k])) { found = true; continue; }
        d[k] = Math.min(k%N ? d[k-1]+1 : far, k>=N ? d[k-N]+1 : far);
      }
      if (!found) return d.fill(-1);
      for (let k=d.length-1; k>=0; k--) {
        if (!d[k]) continue;
        if (k%N !== N-1) d[k] = Math.min(d[k], d[k+1]+1);
        if (k+N<d.length) d[k] = Math.min(d[k], d[k+N]+1);
      }
      return d;
    };
    const dSh = dist(t => t > WATER), dHi = dist(t => t >= SNOW);
    yield .05;
    const dSt = dist(t => t === STONE), dTo = dist(t => t !== STONE);
    yield .09;
    const sm = (v, a, b) => { const k = clamp((v - a) / (b - a)); return k * k * (3 - 2 * k); };
    // caves: through every big crag runs a winding tunnel, three tiles wide, with a chamber at its heart
    cave = new Uint8Array(N * N); caveLid = new Uint8Array(N * N);
    { const seen = new Uint8Array(N * N); let ri = 0;
      for (let k0 = 0; k0 < N * N; k0++) { if (tiles[k0] !== STONE || seen[k0]) continue; const reg = [k0]; seen[k0] = 1; for (let h = 0; h < reg.length; h++) { const k = reg[h], x = k % N, y = (k / N) | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = (y + b) * N + x + a; if (x + a >= 0 && x + a < N && y + b >= 0 && y + b < N && tiles[m] === STONE && !seen[m]) { seen[m] = 1; reg.push(m); } } }
        if (reg.length < 28) continue; ri++; let x0 = N, x1 = 0, y0 = N, y1 = 0, cx = 0, cy = 0; for (const k of reg) { const x = k % N, y = (k / N) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); cx += x; cy += y; } cx = Math.round(cx / reg.length); cy = Math.round(cy / reg.length);
        const mark = (x, y) => { if (x > 1 && y > 1 && x < N - 2 && y < N - 2 && tiles[y * N + x] === STONE) cave[y * N + x] = 1; };
        for (let x = x0 - 1; x <= x1 + 1; x++) { const y = Math.round(cy + Math.sin(x * 0.42 + ri * 2.1) * 1.8); for (let b = -1; b <= 1; b++) mark(x, y + b); }
        if (reg.length > 110) for (let y = y0 - 1; y <= cy; y++) { const x = Math.round(cx + Math.sin(y * 0.5 + ri) * 1.6); for (let a = -1; a <= 1; a++) mark(x + a, y); }
        for (let b = -2; b <= 2; b++) for (let a = -3; a <= 3; a++) if (a * a / 9 + b * b / 4 <= 1.1) mark(cx + a, cy + b); } }
    const spire = k => { const x = k % N, y = (k / N) | 0, d = dSt[k], n = vn(x * 0.21 + 3, y * 0.21), n2 = vn(x * 0.07 + 9, y * 0.07 + 4); return 0.9 + (2.6 + n2 * 3.2) * (1 - Math.exp(-d * 1.2)) + Math.min(d, 9) * 0.22 + n * 0.9; };
    const coastalRise=FL===1&&G.eclipseTerrain;
    housePad=coastalRise?parcel(world,TS):null;
    const peak = !coastalRise ? spire : k => {
      const x=k%N, y=(k/N)|0;
      return cragRise(dSt[k], vn(x*.07+9,y*.07+4), vn(x*.17+31,y*.13+7), vn(x*.33+5,y*.33+19));
    };
    const mossC=cols[FOREST].clone().lerp(cols[GRASS],.3), talusC=cols[STONE].clone().lerp(new T.Color('#85745c'),.4), cragC=new T.Color();
    bedShade=coastalRise?forestBed(world.objects,N,TS):null;
    const elev = (i, j) => { const t = tl(i, j); if (t <= WATER) return BASE_H[t]; const k = j * N + i, inl = sm(dSh[k], 1, 8);
      const hill = inl === 0 ? 0 : (sm(vn(i * 0.035 + 11, j * 0.035 + 5), 0.3, 0.85) * 2.4 + vn(i * 0.09, j * 0.09) * 0.7) * inl, high = sm(dHi[k], 0, 7) * 2.6 + (dHi[k] > 0 ? 0.3 : 0);
      const shoulder = t >= GRASS ? sm(5 - dTo[k], 0, 5) * 0.9 * inl : 0; // the land climbs towards every crag
      return (t === SHORE ? 0.05 : 0.22) + hill + high + shoulder + (coastalRise&&i>445&&i<472?headland(i+.5,j+.5)*inl:0) + (t !== STONE ? 0 : cave[k] ? 0.25 : peak(k)); };
    const CY = liveCity(), grade=CY||world.town?.timber, flats = [grade ? [grade.si + 0.5, grade.sj + 0.5, grade.EXT + 3.5, grade.EXT + 11, 1] : [world.spawn.x / TS, world.spawn.y / TS, world.town ? 17 : 5, world.town ? 24 : 10, 0]]; if (world.trial) flats.push([world.trial.x / TS, world.trial.y / TS, 5, 9, 0]); for (const h of (world.town && world.town.hamlets) || []) flats.push([h.i + 0.5, h.j + 0.5, 15.5, 25, 0]); // each outlying town stands on its own level ground // the city is built on one flat square
    // Give each trading house one level foundation. Where the beacon's
    // coastal shelf overlaps it, meet the existing ground at the yard
    // centre so the apron cannot end up above the player or under a hill.
    const houses=[];
    for(const q of world.sites){
      const pad=[q.x/TS,q.y/TS+2,4.8,7,1];
      flats.push(pad);houses.push(pad);
    }
    const shelf=flats.length;
    for(const q of world.coast)flats.push([q.i+.5,q.j+.5,7,11,1]);
    const shelves=flats.length;
    if(coastalRise)for(const pad of houses){
      let y=elev(pad[0]|0,pad[1]|0);
      for(let k=shelf;k<shelves;k++){
        const [x,z,a,b]=flats[k],dist=Math.max(Math.abs(pad[0]-x),Math.abs(pad[1]-z));
        if(dist<b){
          const h=elev(x|0,z|0);
          y=h+(y-h)*sm(dist,a,b);
        }
      }
      flats.push([pad[0],pad[1],4.6,6.4,1,y]);
    }
    if(housePad){
      const {x,z}=housePad;
      // Tie the apron to the neighbouring beacon's stone foundation.
      const coast=world.coast.find(q=>q.id===2);
      flats.push([x,z,2.6,3.35,1,coast?elev(coast.i,coast.j):elev(x|0,z|0)]);
    }
    // Include the shop, sign footing and both pump islands in one grade.
    for(const h of world.town?.hamlets || [])if(h.fuel)flats.push([h.fuel.x,h.fuel.y,4.25,7,1]);
    // Keep the old town grade outside the chapter. Across the ward the
    // hall, clinic, well and cobbles must meet the same ground plane.
    if(FL===1 && G.eclipseTerrain){
      for(const site of outposts)flats.push([site.x,site.z,site.ruin?3:9,site.ruin?5:11,1]);
      // Cut a bench into the hillside so the bed and oar shelf stay level.
      if(woodWorld(G.P.stats.lostForest)&&!inWard(G.P.stats.lostForest))
        flats.push([shelterSite.x,shelterSite.z,2.15,4.5,1]);
      flats.push([416.5,199,11.5,15,1],[440.5,224,3.8,7,1]);
    }
    // Preserve the order of overlapping plateaus. Most rows meet only one or two.
    const rowFlats=Array.from({length:n1},()=>[]);
    for(const f of flats){
      if(f.length===5)f.push(elev(f[0]|0,f[1]|0));
      for(let j=Math.max(0,Math.floor(f[1]-f[3]));j<=Math.min(N,f[1]+f[3]);j++)rowFlats[j].push(f);
    }
    // Each sample is shared by four vertices. Two rows keep the exact double
    // precision heights and avoid allocating a second full-island height field.
    const rows=[new Float64Array(N+2),new Float64Array(N+2)];
    const sampleRow=j=>{
      const row=rows[(j+1)&1];
      for(let i=-1;i<=N;i++)row[i+1]=elev(i,j);
    };
    yield .12;
    sampleRow(-1);
    const snowWeight = (i,j,n) => SNOWY && n > 5.2 ? sm(n + vn(i * 0.4, j * 0.4) * 1.6, 5.6, 7.6) : 0;
    Ht = new Float32Array(n1 * n1); const colT = new Float32Array(n1 * n1 * 3), cT = new T.Color(), rockD = cols[STONE].clone().multiplyScalar(0.42), snowC = new T.Color(pal.snow), SNOWY = FL === 1 || FL === 4;
    const topC = FL === 2 ? cols[STONE] : SNOWY ? cols[SNOW] : cols[GRASS].clone().lerp(cols[STONE], 0.25);
    // Keep the inner loop synchronous. Each strip consumes the preceding
    // strip's last sample row, exactly as in the full sweep.
    function strip(start,end){
      for (let j=start;j<end;j++) for (let i=0;i<=N;i++) {
        if(i===0)sampleRow(j);
        let a = 0, at = 0, was = 0, st = 0, cn = 0, wR = 0, wS = 0, wP = 0, wN = 0; c.setRGB(0, 0, 0);
        // the vertex colour is the living ground only (grass, forest floor, snow, rock); roads and sand are painted over it in the shader from these weights, so their edges can be crisp and irregular
        // Keep the original addition order without unpacking four pairs per vertex.
        for (let y=j-1;y<=j;y++) for(let x=i-1;x<=i;x++) {
          const t=tl(x,y), k=y*N+x;
          a+=rows[(y+1)&1][x+1]/4;
          if(t===STONE){
            st+=.25;
            if(cave[k]){
              at+=(peak(k)-.25)/4;
              if(coastalRise)was+=(spire(k)-.25)/4;
            }
          }
          if (t <= SHORE) { wS += 0.25; continue; } const rd = world.road ? world.road[k] : 0; if (rd === 1) wR += 0.25; else if (rd >= 2) wP += 0.25; if (t === SNOW) wN += 0.25;
          let kc;
          if(coastalRise && t===STONE && !cave[k]){
            const moss=sm(vn(x*.37+2,y*.37),.32,.68)*(dSt[k]>1 ? .96 : .78);
            kc=cragC.copy(talusC).lerp(mossC,moss);
          }else kc=t===STONE && !cave[k] && dSt[k]>1 ? topC : bcol(k,t,true);
          c.r += kc.r; c.g += kc.g; c.b += kc.b; cn++; }
        if (cn) c.multiplyScalar(1 / cn); else c.copy(cols[SHORE]);
        if (a > 0.02) {
          // Only vertices bordering stone receive either octave of rock relief.
          const relief=st ? st * (vn(i * 0.55, j * 0.55) * 0.5 + vn(i * 0.23, j * 0.23) * 0.5) * (at > 0 ? 0.2 : coastalRise ? .44 : 1) : 0;
          a += (vn(i * 0.19, j * 0.19) - 0.5) * 0.16 * Math.min(1, a * 3) + relief;
          for (const flat of rowFlats[j]) {
            const dx=Math.abs(i-flat[0]), r1=flat[3];
            if(dx>=r1)continue;
            const dz=Math.abs(j-flat[1]), d=flat[4]?Math.max(dx,dz):Math.hypot(dx,dz);
            if(d<r1){
              const k=sm(d,flat[2],r1);
              a=flat[5]+(a-flat[5])*k;
              at*=k; was*=k;
            }
          }
        }
        if (coastalRise && at) at = cragRoof(at, was);
        const top=a+Math.max(0,at), q=j*n1+i, snow=coastalRise&&i>445&&i<=472&&j>=189&&j<=222?snowWeight(i,j,a-headland(i,j)):snowWeight(i,j,a);
        cT.copy(c).lerp(snowC,top===a?snow:snowWeight(i,j,top)); colT[q * 3] = cT.r; colT[q * 3 + 1] = cT.g; colT[q * 3 + 2] = cT.b;
        if(bedShade&&bedShade[q]&&cn&&wN===0){
          const shade=bedShade[q]/255;
          c.r*=1-.39*shade; c.g*=1-.56*shade; c.b*=1-.42*shade;
        }
        if (at > 0.3) c.lerp(rockD, 0.7); else c.lerp(snowC, snow); aW[q * 4] = wR; aW[q * 4 + 1] = wS; aW[q * 4 + 2] = wP; aW[q * 4 + 3] = Math.max(wN, snow);
        const jit = 0.94 + h2(i * 1.7, j * 2.3) * 0.12; H[q] = a; Ht[q] = top; pos[q * 3] = i; pos[q * 3 + 1] = a; pos[q * 3 + 2] = j; col[q * 3] = c.r * jit; col[q * 3 + 1] = c.g * jit; col[q * 3 + 2] = c.b * jit;
      }
    }
    for(let j=0;j<n1;j+=64){
      strip(j,Math.min(j+64,n1));
      yield .12+.5*Math.min(j+64,n1)/n1;
    }
    if(coastalRise){
      const bed=H[ford.z*n1+Math.floor(ford.x)];
      for(let j=ford.z-6;j<=ford.z+4;j++)for(let i=426;i<=455;i++){
        const q=j*n1+i;
        if(Ht[q]!==H[q])continue;
        H[q]=Ht[q]=pos[q*3+1]=riverGround(i,j,H[q],bed);
      }
    }
    // the mountain over each cave: a rock hillside with an open mouth, over a dark ceiling. It fades when you walk in.
    const vq = (i, j) => j * n1 + i;
    const lidOk = (i, j) => { if (!cave[j * N + i]) return false; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) if (Ht[vq(i + a, j + b)] - H[vq(i + a, j + b)] < 1.9) return false; return true; };
    for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) if (lidOk(i, j)) caveLid[j * N + i] = 1;
    const caveBuild = caveRock({ N, H, Ht, lid: caveLid, cave, road: world.road, noise: vn, hash: h2, grade:coastalRise, access: e=>approach(world,e) });
    let built=caveBuild.next();
    while(!built.done){yield .62+.04*built.value;built=caveBuild.next();}
    const hill=built.value,roofed=hill.roofed;
    surveyCaves(world,hill.mouths);
    for(const [q] of hill.cuts)pos[3*q+1]=H[q];
    const shaded=new Set();
    for(const [k] of hill.ids){
      const q=(k/N|0)*n1+k%N;
      for(const v of [q,q+1,q+n1,q+n1+1])if(!shaded.has(v)){
        shaded.add(v);
        col[3*v]*=.38;col[3*v+1]*=.45;col[3*v+2]*=.53;
      }
    }
    yield .66;
    const normals = terrainNormals(H,n1);
    const tg = new T.BufferGeometry(); tg.setAttribute('position', new T.BufferAttribute(pos, 3)); tg.setAttribute('color', new T.BufferAttribute(col, 3)); tg.setAttribute('aW', new T.BufferAttribute(aW, 4)); tg.setAttribute('normal', new T.BufferAttribute(normals, 3));
    // The needle beds already stamped one byte per vertex. Share that array.
    if(bedShade)tg.setAttribute('aBed', new T.BufferAttribute(bedShade, 1, true));
    yield .7;
    // Share the needle-bed bytes across all terrain chunks and release
    // the GPU copy with the terrain when changing worlds.
    crowns.value=null;
    if(bedShade){
      const crownMap=crowns.value=new T.DataTexture(bedShade,n1,n1,T.RedFormat);
      crownMap.minFilter=crownMap.magFilter=T.LinearFilter;
      crownMap.needsUpdate=true;
    }
    const rock = cols[STONE].clone().lerp(new T.Color(FL === 2 ? '#4a3c40' : '#b9b2ac'), FL === 2 ? 0.3 : 0.55), mkT = o => { const tmat = new T.MeshLambertMaterial({ vertexColors: true, ...o });
    if(coastalRise){
      tmat.defines={...tmat.defines,WOODLAND_BED:1};
      const crownMap=crowns.value;
      tmat.addEventListener('dispose',()=>crownMap.dispose());
    }
    tmat.onBeforeCompile = s => { s.uniforms.uCanopy=canopyLight; s.uniforms.uFrost=frost; s.uniforms.uTex = { value: paintTex() }; s.uniforms.uBlade = { value: bladeTex() }; s.uniforms.uRock = { value: rock }; s.uniforms.uRoad = { value: roadC[1] }; s.uniforms.uPlaza = { value: roadC[2] }; s.uniforms.uSand = { value: cols[SHORE] }; s.uniforms.uSea = { value: sea }; s.uniforms.uDB = DETAIL.B; s.uniforms.uWet = WET;
      s.vertexShader = 'attribute vec4 aW; varying vec4 vW; varying vec3 vWp; varying vec3 vNw;\n#ifdef WOODLAND_BED\nattribute float aBed; varying float vBed;\n#endif\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = position; vNw = normal; vW = aW;\n#ifdef WOODLAND_BED\nvBed = aBed;\n#endif');
      s.fragmentShader = `varying vec4 vW; varying vec3 vWp; varying vec3 vNw;
        #ifdef WOODLAND_BED
          varying float vBed;
        #endif
        uniform sampler2D uTex, uBlade, uDB; uniform vec3 uRock, uRoad, uPlaza, uSand, uSea; uniform float uWet, uFrost, uCanopy;
        float hsh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        ${gravelShader}
        void gravel(inout vec3 ground, vec2 p, float dens, vec3 base, float soft){
          vec4 seed = stoneSeed(floor(p));
          if(seed.x>=dens)return;
          float s=.1+.255*seed.y*seed.y;
          vec2 d=fract(p)-.5-(seed.zw-.5)*(.92-2.*s);
          vec2 axis=normalize(fract(seed.wz*11.7)-.4999);
          vec2 r=mat2(axis,vec2(-axis.y,axis.x))*d/vec2(s,s*(.54+.42*seed.w));
          float facet=dot(r,vec2(.91,.54));
          float reach=max(length(r)*.91,max(abs(r.y)*1.11,abs(facet+.12)));
          float cover=1.-smoothstep(1.-soft,1.+soft,reach);
          float buried=fract(seed.x*37.);
          float shade=1.-smoothstep(.74,1.37,length(d-vec2(.12,.23)*s)/s);
          ground*=1.-.44*(1.-buried)*shade*(1.-cover);
          float light=clamp(1.-.32*(d.x+d.y)/s,.68,1.34);
          light+=.18*(1.-smoothstep(-.68,-.47,facet))-.15*smoothstep(.41,.82,reach);
          vec3 stone=base*mix(vec3(.52,.54,.59),vec3(1.45,1.37,1.26),fract(seed.y*7.7));
          ground=mix(ground,stone*light,cover*(1.-buried*.56));
        }
        vec2 cobble(vec2 p){ vec2 ip = floor(p), fp = fract(p); float m1 = 8.0, m2 = 8.0, id = 0.0; for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = vec2(float(i), float(j)), o = vec2(hsh(ip + g), hsh(ip + g + 17.3)) * 0.6 + 0.2; float d = length(g + o - fp); if (d < m1) { m2 = m1; m1 = d; id = hsh(ip + g + 3.1); } else if (d < m2) m2 = d; } return vec2(m2 - m1, id); }
        \n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        float t1 = texture2D(uTex, vWp.xz * 0.29).r, t2 = texture2D(uTex, vWp.zx * 0.063 + 0.37).r;
        float steep = (1.0 - smoothstep(0.66, 0.86, normalize(vNw).y)) * step(0.12, vWp.y);
        float band = vWp.y * 1.15 + t2 * 1.4 + sin(vWp.x * 0.35 + vWp.z * 0.27) * 0.35, bf = fract(band);
        vec3 rk = uRock * (0.74 + t1 * 0.3 + smoothstep(0.0, 0.12, bf) * (1.0 - smoothstep(0.7, 1.0, bf)) * 0.2 + step(0.5, fract(band * 0.5)) * 0.07);
        float t3 = texture2D(uTex, vWp.xz * 0.021 + 0.11).r, t4 = texture2D(uTex, vWp.xz * 0.9 + 0.5).r, edge = (t1 - 0.5) * 0.7 + (t4 - 0.5) * 0.35;
        vec3 floorPaint=texture2D(uBlade, vWp.xz*.62).rgb;
        float bl=floorPaint.r;
        // living ground: brushed with short blade strokes, in broad lighter and deeper patches
        vec3 gr = diffuseColor.rgb * (0.8 + bl * 0.42 + t2 * 0.1);
        gr = mix(gr, gr * vec3(1.06, 1.1, 1.0) + vec3(0.0, 0.025, 0.012), smoothstep(0.5, 0.6, t3)); gr = mix(gr, gr * vec3(0.8, 0.88, 0.94), (1.0 - smoothstep(0.36, 0.47, t3)));
        // Reuse the same terrain samples for silver grass tips and warm
        // patches of leaf mould. No additional fragment texture reads.
        gr *= mix(vec3(.78,.84,.87),vec3(1.07,1.06,1.01),smoothstep(.33,.6,t1+edge*.35));
        gr += vec3(.036,.024,.006)*smoothstep(.54,.69,t4+.28*(t2-.5))*smoothstep(.36,.66,bl);
        // Broad shafts interrupted by smaller leaf shadows. Reuse terrain
        // noise so the pattern stays anchored when the camera turns.
        float leaves=smoothstep(.42,.65,t2+.36*(t1-.5)+.14*(t4-.5));
        gr*=mix(vec3(1.),mix(vec3(.76,.85,.97),vec3(1.53,1.27,.94),leaves),uCanopy);
        #ifdef WOODLAND_BED
          // The blade map packs curled leaves and their contact shadows.
          // Cluster litter at the scale of the grove, not the texture tile.
          float litter=smoothstep(.39,.61,t2+.58*(t3-.5)+.29*(t1-.5));
          gr*=mix(vec3(.72,.76,.84),vec3(1.16,1.09,.97),leaves);
          gr*=1.-max(0.,bl-floorPaint.b)*litter;
          vec3 leaf=mix(vec3(.12,.047,.013),vec3(.58,.28,.058),t1);
          gr=mix(gr,leaf,clamp((floorPaint.g-bl)*2.4,0.,1.)*litter);
          // Shed needles lie under each crown, with a ragged ring of moss
          // where the shade opens. Snow and roads below still cover both.
          float bed=smoothstep(.05,.62,vBed+vBed*(.6*(t4-.5)+.5*(t1-.5)));
          float needle=smoothstep(.4,.6,bl);
          gr*=mix(vec3(1.),mix(vec3(.72,.7,.74),vec3(1.66,1.32,.9),needle),bed*.85);
          float moss=smoothstep(.46,.62,t3+.55*(t4-.5))*smoothstep(.08,.34,bed)*(1.-smoothstep(.56,.92,bed));
          gr=mix(gr,gr*vec3(.86,1.45,.96)+vec3(.003,.022,.01)*(.4+bl),moss*.82);
        #endif
        // snow: blue hollows and a glitter of ice
        float sn = smoothstep(0.35, 0.65, vW.w + edge * 0.5);
        vec3 snc = diffuseColor.rgb * (0.86 + t1 * 0.14 + (t4 - 0.5) * 0.12 + sin((vWp.x * 0.8 - vWp.z) * 3.2 + t2 * 7.0) * 0.035) * mix(vec3(0.76, 0.84, 1.0), vec3(1.0), smoothstep(0.4, 0.62, t3 + (t2 - 0.5) * 0.6)) + step(0.985, hsh(floor(vWp.xz * 18.0))) * smoothstep(0.35, 0.1, length(fract(vWp.xz * 18.0) - 0.5)) * 0.3;
        gr = mix(gr, snc, sn);
        // scuffed earth and grit showing through the turf in ragged, unrepeated patches
        float scuff = smoothstep(0.6, 0.82, t2 + (t3 - 0.5) * 0.6 + (t4 - 0.5) * 0.55 + (t1 - 0.5) * 0.3) * (1.0 - sn);
        gr = mix(gr, gr * vec3(1.2, 0.98, 0.8), scuff * 0.55);
        // dirt road: packed earth with worn stretches, heaped gravel, bare gaps and a ragged shoulder that spills into the grass
        float pixel = length(fwidth(vWp.xz));
        float wr = vW.x + edge * 0.55;
        if (vW.x > 0.001) {
          float stretch = gravelDrift(vWp.xz * 0.27 + 7.0), heap = smoothstep(0.34, 0.72, gravelDrift(vWp.xz * 1.45 + 31.0) + (t4 - 0.5) * 0.3);
          wr += (gravelDrift(vWp.xz * 1.1 + 3.0) - 0.5) * 0.32;
          float rd = smoothstep(0.4, 0.5, wr), crown = smoothstep(0.55, 0.85, wr), worn = smoothstep(0.45, 0.75, stretch) * crown;
          vec3 rc = uRoad * (0.86 + t1 * 0.2 + t2 * 0.1) * mix(0.8, 1.0, smoothstep(0.5, 0.68, wr));
          rc *= mix(vec3(0.86, 0.86, 0.89), vec3(1.14, 1.11, 1.05), smoothstep(0.25, 0.72, stretch)) * (1.0 + worn * 0.06);
          // Small ridges of dry earth and darker grit catch the light between chips.
          rc *= 1.0 + (t4 - .5)*.48 + (t1 - .5)*.18 - heap*.075;
          gr = mix(gr, rc, rd);
          float near = 1.0 - smoothstep(0.045, 0.11, pixel);
          float shoulder = smoothstep(0.14, 0.34, wr) * (1.0 - smoothstep(0.55, 0.75, wr));
          if (near > 0.0 && wr > 0.14) {
            vec3 bits = gr;
            float load = (rd * (1.0 - 0.85 * worn) + shoulder * 0.8) * heap;
            gravel(bits, vWp.xz * 4.6, load * 0.5 + rd * 0.025, uRoad, min(0.6, pixel * 14.0));
            gravel(bits, mat2(0.8, -0.6, 0.6, 0.8) * vWp.xz * 10.5, load * 0.75 + rd * 0.04 * (1.0 - worn), uRoad, min(0.7, pixel * 30.0));
            gr = mix(gr, bits, near * (1.0 - sn * 0.8));
          }
        }
        float rd = smoothstep(0.4, 0.5, wr);
        // the plaza: fitted cobbles with dark joints
        float wp = vW.z + edge * 0.3, pz = smoothstep(0.42, 0.5, wp);
        if (pz > 0.0) { vec2 cq = vWp.xz * 3.4, cb = cobble(cq), cb2 = cobble(cq + vec2(0.06, 0.06)); float sid = cb.y, dome = smoothstep(0.02, 0.3, cb.x);
          vec3 pc = uPlaza * mix(vec3(1.05, 0.99, 0.92), vec3(0.9, 0.96, 1.06), sid) * (0.84 + fract(sid * 7.3) * 0.2 + t1 * 0.08);
          pc *= 0.9 + dome * 0.14 + clamp((cb.x - cb2.x) * 3.0, -0.12, 0.12); // each stone rounded, lit from the upper left
          vec3 joint = mix(uPlaza * 0.52, gr * 0.8, smoothstep(0.7, 0.82, t2 + t4 * 0.3) * 0.8); // moss and grass in some joints
          pc = mix(joint, pc, smoothstep(0.015, 0.07, cb.x)); pc = mix(pc, pc * vec3(0.85, 0.92, 0.86), step(0.9, sid) * 0.5); gr = mix(gr, pc, pz); }
        // sand: wind ripples, a dark wet band at the water, and the sea's colour below it
        float ws = vW.y + edge * 0.5, sd = smoothstep(0.4, 0.52, ws);
        if (sd > 0.0) { vec3 sc = uSand * (0.86 + t1 * 0.16 + (t4 - 0.5) * 0.14 + sin((vWp.x + vWp.z * 0.55) * 5.5 + t2 * 9.0) * 0.07 + (hsh(floor(vWp.xz * 52.0)) - 0.5) * 0.09 + step(0.93, hsh(floor(vWp.xz * 16.0))) * smoothstep(0.4, 0.2, length(fract(vWp.xz * 16.0) - 0.5)) * 0.1);
          #ifdef WOODLAND_BED
            float tide=smoothstep(-.27,.07,vWp.y+.036*edge+.033*(t4-.5));
            float shingle=smoothstep(.54,.69,t4+.27*(t1-.5));
            sc*=mix(vec3(.38,.54,.62),vec3(1.11,1.015,.87),tide);
            sc*=.85+.21*t2+.15*bl;
            sc=mix(sc,vec3(.15,.12,.097),shingle*.42);
          #endif
          sc *= mix(0.74, 1.0, smoothstep(${(WL + 0.02).toFixed(2)}, ${(WL + 0.2).toFixed(2)}, vWp.y)); sc = mix(mix(uSea, sc, 0.35), sc, smoothstep(${(WL - 0.5).toFixed(2)}, ${(WL - 0.02).toFixed(2)}, vWp.y)); gr = mix(gr, sc, sd); }
        if (steep > 0.01) { vec3 an = abs(vNw); // painted cliff rock, from the side the cliff faces most; only where rock shows
          float cr = texture2D(uDB, an.x > an.z ? vWp.zy * vec2(0.28, 0.42) : vWp.xy * vec2(0.28, 0.42)).g; rk *= mix(1.0, cr * 1.18, 0.8);
          #ifdef WOODLAND_BED
            // Use the existing side sample for ledges and the damp moss line.
            float seams = smoothstep(.17,.27,bf)*(1.-smoothstep(.55,.96,bf));
            float moss = smoothstep(.46,.68,t2+.26*(t4-.5)+.32*(cr-.5)+.08*seams);
            rk *= (.65+.38*cr+.27*seams);
            rk = mix(rk, gr*vec3(.51,.78,.49), moss*.78);
            // Break up the dark contour lines that run down vertical faces.
            t1=mix(t1,cr,steep*.78);
          #endif
        }
        rk *= (0.88 + t4 * 0.24) * mix(0.7, 1.0, smoothstep(0.0, 0.035, abs(t1 - 0.52))) * mix(0.82, 1.0, smoothstep(0.0, 0.05, abs(t2 - 0.5))); // weathering, and cracks along the grain of the paint
        // rock shows on the steep; grass creeps a little way down it
        steep *= smoothstep(-0.25, 0.25, steep - 0.5 + edge * 0.9) ;
        diffuseColor.rgb = mix(gr, rk, clamp(steep, 0.0, 1.0));
        // Darken recessed patches between stones and pick out exposed
        // ridges using the existing world-space terrain samples.
        float relief=smoothstep(.29,.69,t1*.58+t4*.42);
        diffuseColor.rgb*=mix(vec3(.84,.89,.96),vec3(1.12,1.08,1.02),relief);
        float puddle = smoothstep(.50,.64,t2+t4*.11) * max(rd,pz);
        diffuseColor.rgb *= 1.0 - uWet * (.14 + .16*max(rd,pz)+.08*puddle);
        #ifndef WOODLAND_BED
          diffuseColor.rgb += vec3(.026,.045,.064) * puddle * uWet;
        #endif
        // Snow pools in hollows first. Reuse the terrain's four noise
        // samples so accumulating powder needs no extra texture fetches.
        if(uFrost>0.0){
          float drift=.48*t1+.32*t3+.20*t4;
          float cover=smoothstep(.64,1.02,drift+.84*uFrost);
          vec3 powder=mix(vec3(.44,.59,.77),vec3(.91,.96,1.),smoothstep(.22,.78,drift));
          diffuseColor.rgb=mix(diffuseColor.rgb,powder*(.92+.14*bl+.07*(t2-.5)),cover);
        }
        diffuseColor.rgb *= mix(0.72, 1.0, smoothstep(${(WL - 1.0).toFixed(2)}, ${(WL + 0.05).toFixed(2)}, vWp.y));`);
      if(coastalRise)reflectTrails(s,reflection,waterTime,crowns);
    }; return tmat; }, tmat = mkT();
    {
      if (hill.shell.pos.length) {
        const stone = rock.clone().multiplyScalar(0.82), dark = rock.clone().multiplyScalar(0.4), deep = rock.clone().multiplyScalar(0.13), moss = mossC.clone().multiplyScalar(0.92), scree = talusC.clone(), tint = new T.Color();
        const shape = (part, paint) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(part.pos, 3)); g.computeVertexNormals(); const nor = g.attributes.normal, col = new Float32Array(part.pos.length); for (let v = 0; v < part.tone.length; v++) { paint(v, part.tone[v], part.pos[v * 3], part.pos[v * 3 + 2], nor.getY(v)); col.set([tint.r, tint.g, tint.b], v * 3); } g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setAttribute('aHill', new T.Float32BufferAttribute(part.hill, 1)); return g; };
        // moss settles on the flatter shelves, scree gathers at the foot
        const g1 = shape(hill.shell, (v, foot, x, z, up) => { tint.copy(stone).lerp(scree, clamp(foot * 0.8 + vn(x * 0.8, z * 0.8) - 0.4)).lerp(moss, clamp((up - 0.45) * 2.4) * clamp(vn(x * 0.55 + 4, z * 0.55) * 2.6 - 0.55)).multiplyScalar(0.86 + vn(x * 2.7, z * 2.7) * 0.28); });
        const g2 = shape(hill.under, (v, inside) => tint.copy(dark).lerp(deep, inside));
        // fallen blocks settled into the talus
        const boulders = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshLambertMaterial({ flatShading: true }), Math.max(1, hill.boulders.length));
        hill.boulders.forEach(([x, y, z, size, turn], n) => { D.position.set(x, y - size * 0.45, z); D.rotation.set(turn * 0.7, turn * 6.28, 0.2); D.scale.set(size * 1.25, size * 0.75, size); D.updateMatrix(); boulders.setMatrixAt(n, D.matrix); boulders.setColorAt(n, CC.copy(stone).lerp(moss, turn > 0.6 ? 0.55 : 0.1)); });
        boulders.count = hill.boulders.length; boulders.frustumCulled = false; boulders.receiveShadow = true; land.add(boulders);
        // small mineral clusters on the cave floor, glowing quietly
        const cg = quartz(); const list = []; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (roofed[j * N + i] && h2(i * 3.7, j * 9.1) > 0.8) list.push([i, j]);
        for(const e of hill.mouths)if(e.main){
          const [dx,dz]=e.n;
          list.push([e.k%N+dz*.63,(e.k/N|0)+dx*.63]);
        }
        const cm = new T.InstancedMesh(cg, new T.MeshBasicMaterial({ vertexColors:true }), Math.max(1, list.length * 5)), CL = FL === 2 ? ['#d98a42', '#d9b470'] : ['#4fa9b8', '#8f7ab4', '#62a98a']; let n = 0;
        for (const [i, j] of list) { const cx = i + 0.25 + h2(i, j * 2) * 0.5, cz = j + 0.25 + h2(i * 2, j) * 0.5, hue = CL[(h2(i * 7, j * 3) * CL.length) | 0];
          for (let k = 0; k < 5; k++) { const turn = k * 1.26 + h2(i, j + k), out = k ? 0.09 + h2(i + k, j) * 0.08 : 0, x = cx + Math.cos(turn) * out, z = cz + Math.sin(turn) * out; D.position.set(x, hRaw(x, z) - 0.04, z); D.rotation.set(Math.sin(turn) * out * 3.4, turn, -Math.cos(turn) * out * 3.4); D.scale.setScalar(k ? 0.35 + h2(x * 5, z * 3) * 0.45 : 1); D.updateMatrix(); cm.setMatrixAt(n, D.matrix); cm.setColorAt(n++, CC.set(hue).multiplyScalar(0.75 + h2(z, x) * 0.35)); } }
        cm.count = n; cm.frustumCulled = false; land.add(cm);
        caverns=caveView({land,roofed,skin:g1,ceiling:g2,cover:hill.cover,ids:hill.ids,N,detail:DETAIL.B,wet:WET,frost,stones:boulders,gems:cm});
      }
    }
    // far peaks standing out of the sea all round the horizon, hazed towards the sky
    { const parts = [], r = rnd(FL * 131 + 7), haze = new T.Color(FL === 2 ? '#4a3038' : '#a9bede'), litC = new T.Color(FL === 2 ? '#6a4a4e' : FL === 3 ? '#7f86b0' : '#7f95c0'), shC = new T.Color(FL === 2 ? '#2a1c26' : FL === 3 ? '#3e4470' : '#4a5a8a'),
        snC = new T.Color(FL === 2 ? '#8a6a64' : '#f6f9ff'), snS = new T.Color(FL === 2 ? '#5a4448' : '#b8c8e8'), grC = new T.Color(FL === 2 ? '#3a2a2a' : FL === 3 ? '#3e6a70' : '#5a8a7a'), sun = new T.Vector3(0.55, 0.62, 0.35).normalize(), cA = new T.Color(), cB = new T.Color();
      // painted mountains: each massif a ridged heightfield with the light baked in: sunny and shadowed faces, a snow line
      // broken by the ridges, green lower slopes and haze settling round the foot
      const ridged = (x, y) => { let a = 0, f = 1, w = 0.55; for (let o = 0; o < 5; o++) { const n = 1 - Math.abs(vn(x * f, y * f) * 2 - 1); a += n * n * w; f *= 2.1; w *= 0.5; } return a; };
      const stone = new T.Color(FL === 2 ? '#4c3438' : FL === 3 ? '#585a7c' : '#756f7c');
      for (let k = 0; k < 13; k++) { const an = k / 13 * 6.283 + r() * 0.3, d = 165 + r() * 80, R = 42 + r() * 34, Hm = 31 + r() * 44, G = 38, sx = r() * 50, sz = r() * 50, rotA = r() * 6.28, ca = Math.cos(rotA), sa = Math.sin(rotA);
        const cx = N / 2 + Math.cos(an) * d, cz = N / 2 + Math.sin(an) * d, hs = new Float32Array((G + 1) * (G + 1));
        for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const u = i / G * 2 - 1, v = j / G * 2 - 1;
          if(coastalRise){
            // A long watershed, with two lower spurs splitting off either
            // side. Run the erosion down the slope, across the old strata.
            const edge=1-Math.max(Math.abs(u),Math.abs(v));
            const axis=v-.23*u-(vn(u*2+sx,sz)-.5)*.47;
            const spine=1-Math.abs(u+.12)*.83-Math.abs(axis)*1.17;
            const spur=.76-Math.abs(u-.34+.46*v)*1.15-Math.abs(v-.12)*.69;
            const flank=.62-Math.abs(u+.4+.35*v)*1.48-Math.abs(v+.16)*.7;
            const mass=Math.max(spine,spur,flank)*sm(edge,0,.32);
            let h=-6;
            if(mass>0){
              const fold=u+.34*v+(vn(u*3+sx,v*3+sz)-.5)*.26;
              const ribs=ridged(fold*3.6+sx,v*1.8+sz);
              h=Hm*mass*(.74+.46*ribs+.22*vn(u*5+sx,v*4+sz))-4;
            }
            hs[j*(G+1)+i]=h;
            continue;
          }
          // Warp the footprint so spurs and saddles break the cone, then cut
          // two shoulders of different heights beside an off-centre summit.
          const wu=u+(vn(u*3.1+sx,v*3.1+sz)-.5)*.42, wv=v+(vn(u*3.4+sz,v*3.4+sx)-.5)*.42;
          const main=1-Math.hypot(wu+.08,wv*1.34), east=.74-Math.hypot((wu-.43)*1.3,(wv+.13)*1.75), west=.59-Math.hypot((wu+.52)*1.4,(wv-.16)*1.8);
          const fall=Math.max(0,main,east,west)*sm(1-Math.max(Math.abs(u),Math.abs(v)),0,.16);
          const crag=ridged(wu*2.2+sx,wv*2.2+sz), tooth=1-Math.abs(vn(wu*6+sz,wv*6+sx)*2-1);
          hs[j * (G + 1) + i] = fall > 0 ? Hm * Math.pow(fall, 1.08) * (0.41 + 0.62 * crag + 0.19 * tooth * tooth) - 4 : -6; }
        if(coastalRise)settleCrags(hs,G);
        const pos = [], col = [], idx = [], H = (i, j) => hs[Math.min(G, Math.max(0, j)) * (G + 1) + Math.min(G, Math.max(0, i))], cell = R * 2 / G;
        // Pack the normal and snow retention into four bytes per vertex.
        const slopeSnow=coastalRise ? new Int8Array(hs.length*4) : null;
        for (let j = 0; j <= G; j++) for (let i = 0; i <= G; i++) { const u = (i / G * 2 - 1) * R, v = (j / G * 2 - 1) * R, h = H(i, j); pos.push(cx + u * ca - v * sa, h, cz + u * sa + v * ca);
          const nx = (H(i - 1, j) - H(i + 1, j)) / (2 * cell), nz = (H(i, j - 1) - H(i, j + 1)) / (2 * cell), nl = Math.hypot(nx, 1, nz), wx = (nx * ca - nz * sa) / nl, wy = 1 / nl, wz = (nx * sa + nz * ca) / nl;
          const lit = Math.max(0, wx * sun.x + wy * sun.y + wz * sun.z), band = .09+.91*sm(lit,.12,.82), t = Math.max(0, h) / Hm, snowLine = 0.36 + (vn(i * 0.3 + sx, j * 0.3) - 0.5) * 0.26;
          // 0 in gullies, .5 on even slopes, 1 on crests.
          const crest=clamp((h-(H(i-1,j)+H(i+1,j)+H(i,j-1)+H(i,j+1))/4)/(cell*.55)+.5);
          const strata=vn(h*.34+vn(i*.21+sz,j*.21)*3,sx);
          if(coastalRise){
            // Snow gathers in gullies, leaving narrow dark ribs exposed.
            const shelf=sm(t+.29*(.5-crest),snowLine-.02,snowLine+.21)*sm(wy,.23,.67);
            const q=(j*(G+1)+i)*4;
            slopeSnow[q]=Math.round(wx*127);
            slopeSnow[q+1]=Math.round(wy*127);
            slopeSnow[q+2]=Math.round(wz*127);
            slopeSnow[q+3]=Math.round(shelf*127);
            cA.copy(shC).lerp(stone,.39).lerp(litC,.18+.24*wy);
            cA.lerp(grC,.49*sm(.38-t,0,.27));
            cA.multiplyScalar((.4+.87*crest)*(.79+.36*strata));
            cA.lerp(haze,.035+.48*sm(.38-t,0,.38)+(d-165)*.0024);
            col.push(cA.r,cA.g,cA.b);
            continue;
          }
          cA.copy(shC).lerp(litC, band * 0.85 + lit * 0.15);
          cA.lerp(stone,sm(strata,.45,.8)*.55*(1-wy*.5)).multiplyScalar(.72+.56*crest);
          if (t < 0.36 && FL !== 4) cA.lerp(cB.copy(grC).lerp(shC, .55-band * 0.5), sm(.36-t+(strata-.5)*.16,0,.2) * 0.8);
          if (SNOWY || FL === 3 || Hm > 43) {
            // Snow rests on ledges and runs down the gullies, leaving bare ribs.
            const snow=sm(t+(.5-crest)*.34,snowLine-.04,snowLine+.07)*sm(wy,.19,.58);
            cA.lerp(cB.copy(snS).lerp(snC,band),snow);
          }
          cA.lerp(haze, Math.min(.82, Math.pow(1 - Math.min(1, t * 1.6), 2) * 0.45 + 0.1 + (d - 165) * .0032)); col.push(cA.r, cA.g, cA.b); }
        // Water obscures the submerged perimeter of the larger spurs.
        const seaCut=coastalRise ? -3 : -5;
        for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const a0 = j * (G + 1) + i, b0 = a0 + 1, c0 = a0 + G + 1, d0 = c0 + 1; if (hs[a0] < seaCut && hs[b0] < seaCut && hs[c0] < seaCut && hs[d0] < seaCut) continue; idx.push(a0, c0, b0, b0, c0, d0); }
        const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx);
        if(slopeSnow)g.setAttribute('slopeSnow',new T.BufferAttribute(slopeSnow,4,true));
        parts.push(g); }
      // Two folded silhouettes beyond the peaks and broken foothills before
      // them, all in one mesh. The lower rows meet in mist.
      const ridgePos=[],ridgeCol=[],ridgeIdx=[];
      for(let layer=0;layer<3;layer++){
        const radius=[391,315,142][layer],base=ridgePos.length/3;
        const segments=layer===2?512:384;
        for(let j=0;j<=segments;j++){
          const a=j*Math.PI*2/segments,x=Math.cos(a),z=Math.sin(a);
          const height=layer===2
            ?Math.max(1,(vn(61+x*8,17+z*8)-.21)*23+ridged(x*17+3,z*17+9)*6)
            :(layer?11:27)+vn(22+x*7,36+z*7+layer*9)*29+ridged(x*11+7,z*11+layer)*19;
          const rib=coastalRise ? vn(x*43+layer*7,z*43+8) : .5;
          const waist=coastalRise ? .30+.36*rib : .48;
          // Slant the shoulders into the valleys, away from the summit.
          // The slow bend keeps neighbouring columns in angular order.
          const bend=coastalRise && layer<2 ? .025*Math.sin(11*a+layer)+.015*Math.cos(7*a) : 0;
          for(let row=0;row<3;row++){
            const h=row===0?-7:row===1?height*waist:height;
            // Recess valleys behind the nearer shoulders. The relief is
            // baked once and included in the water reflection silhouette.
            const wall=coastalRise ? radius-(2-row)*(layer===2?9:15)*vn(x*12+layer,z*12) : radius;
            const drift=bend*(2-row);
            ridgePos.push(N/2+(x-z*drift)*wall,h,N/2+(z+x*drift)*wall);
            cA.copy(shC);
            if(layer===2&&FL!==4)cA.lerp(grC,.45);
            cA.lerp(haze,[.49,.26,.12][layer]+[.3,.12,0][row]+.07*x);
            if(coastalRise){
              const fold=vn(x*26+layer*12,z*26+row*.17);
              // Put the high teeth against alternating light and dark faces,
              // with a lower, broken snow line on the farthest chain.
              const face=vn(x*81+layer*3,z*81+row*.77);
              cA.multiplyScalar(.58+.34*fold+.27*rib+.2*face+.12*x);
              if(layer<2){
                const cap=sm(h+rib*11,layer?30:42,layer?51:64);
                cA.lerp(snS,cap*(.10+.51*face));
                cA.lerp(haze,layer?.1:.19);
              }
            }
            ridgeCol.push(cA.r,cA.g,cA.b);
            if(j&&row){
              const b=base+3*j+row;
              ridgeIdx.push(b-4,b-1,b,b-4,b,b-3);
            }
          }
        }
      }
      // Ragged pine crowns on the closest headlands. A single serrated
      // strip shares the ridge material and the same visibility test.
      if(coastalRise){
        const base=ridgePos.length/3,steps=1536;
        for(let j=0;j<=steps;j++){
          // Share the two seam samples, then stagger the tree spacing.
          const seed=j%steps;
          const a=(j+(seed ? .78*(h2(seed,8)-.5) : 0))*Math.PI*2/steps,x=Math.cos(a),z=Math.sin(a);
          const fold=vn(x*5+51,z*5+32),pine=vn(x*197+9,z*197+14);
          // Groups of taller pines, low scrub between them and a few
          // isolated spires. Avoid a regular sawtooth at eye level.
          const grove=vn(x*31,z*31),stand=vn(x*79+11,z*79+6);
          const crown=(.14+pine*.55)+Math.pow(h2(seed,31),2)*(.34+2.4*stand);
          const h=(fold-.34)*15+grove*2.6+(crown+stand)*sm(grove,.18,.64);
          const radius=100+14*fold;
          for(let r=0;r<2;r++){
            ridgePos.push(N/2+x*radius,r?h:-2,N/2+z*radius);
            cA.copy(shC).lerp(grC,.48).multiplyScalar((r?.29:.8)+pine*.18);
            ridgeCol.push(cA.r,cA.g,cA.b);
          }
          if(j){const n=base+j*2;ridgeIdx.push(n-2,n,n+1,n-2,n+1,n-1)}
        }
      }
      const ranges=new T.BufferGeometry();
      ranges.setAttribute('position',new T.Float32BufferAttribute(ridgePos,3));
      ranges.setAttribute('color',new T.Float32BufferAttribute(ridgeCol,3));
      ranges.setIndex(ridgeIdx);
      parts.push(ranges);
      // Keep the original indices and cull each mountain independently.
      forestRidges.value=coastalRise?1:0;
      farMesh = new T.Group();
      for (const part of parts) {
        part.computeBoundingBox();
        farMesh.add(new T.Mesh(part, part.hasAttribute('slopeSnow') ? alpine : farMat));
      }
      farMesh.userData.far = 1;
      land.add(farMesh);
    }
    yield .8;
    // Keep the vegetation off the raised porch and the stepping stones.
    // Mark only the swept ground once, with no per-frame site lookup.
    if(coastalRise&&world.sites.length){
      const bare=world.bare??=new Uint8Array(N*N);
      for(const q of world.sites){
        const x=Math.floor(q.x/TS),z=Math.floor(q.y/TS);
        for(let j=1;j<=6;j++)bare.fill(1,(z+j)*N+x-2,(z+j)*N+x+3);
      }
    }
    if(housePad){
      const x=Math.floor(housePad.x),z=Math.floor(housePad.z);
      for(let j=-2;j<=2;j++)world.bare.fill(1,(z+j)*N+x-2,(z+j)*N+x+3);
    }
    lights.rebuild(world.coast,hRaw,world.sites,coastalRise);
    doors.rebuild(world.sites,hRaw);
    if(world.town?.garden)land.add(roseCourt(world.spawn.x/TS,world.spawn.y/TS,hRaw));
    if(world.town?.prism)land.add(meridian(world.spawn.x/TS,world.spawn.y/TS,hRaw));
    if(world.town?.harbour)land.add(tideLanding(world.spawn.x/TS,world.spawn.y/TS,hRaw));
    if(world.town?.kiln)land.add(kilnPaving(world.spawn.x/TS,world.spawn.y/TS,hRaw));
    if(coastalRise){
      lookout=gullRock(gy(crag.x*TS,(crag.z+.43)*TS));
      arch=tideGate(N);
      land.add(lookout,arch);
    }
    chunks = new Chunks(N, H, n1); terrain = chunks.terrain(tg, tmat, N, n1); land.add(terrain); // the ground in 16 x 16 squares, so only the ones in view are drawn
    if (cityG) { cityG.material.map.dispose(); cityG.material.dispose(); cityG = null; } if (CY) { cityG = cityGround(CY); land.add(cityG); }
    land.userData.asphalt = world.town?.trails ? null : countryRoads(); if (land.userData.asphalt) land.add(land.userData.asphalt);
    cityPoles.length = 0;
    // The land reset already disposed the direct wire geometry.
    if (cityW) cityW.material.dispose();
    if (sigFx) {
      for (const part of sigFx.g.children) {
        part.geometry.dispose();
        part.material.dispose();
      }
      sigFx.lamps.dispose();
    }
    cityW = sigFx = null;
    if (CY) {
      cityW = cityWires(CY);
      sigFx = citySignals(CY);
      land.add(cityW,sigFx.g);
    }
    if (!G.eclipseTerrain) { makeTraffic(); makeWalkers(); }
    // water (or lava): unlit, with drifting ripples and foam where it meets the shore
    const MN = N * 4, mask = shoreMask(tiles,N,WATER);
    const mt = new T.DataTexture(mask, MN, MN, T.RedFormat); mt.magFilter = mt.minFilter = T.LinearFilter; mt.needsUpdate = true;
    const tc = tileColors(FL), lava = FL === 2;
    waterU = { uT: lava?UT:waterTime, uHorizon:{value:scene.fog.color}, uChop:WET, uMask: { value: mt }, uDeep: { value: new T.Color(tc[DEEP][0]).lerp(new T.Color(tc[WATER][0]), lava ? 0.3 : 0.5) }, uShal: { value: new T.Color(tc[WATER][1]).lerp(new T.Color(lava ? '#ffd23a' : '#8fe0ff'), lava ? 0.1 : 0.42) }, uAmb: { value: new T.Color(1, 1, 1) }, uFoam: { value: new T.Color(lava ? '#2a1c1c' : '#ffffff') } };
    if(coastalRise){
      // Bake the real angular silhouettes once. A 512-byte texture replaces
      // a mirrored scene render. Diamond coordinates avoid atan in the shader.
      const levels=new Uint8Array(512);
      for(const peak of farMesh.children){
        const v=peak.geometry.attributes.position.array;
        for(let i=0;i<v.length;i+=3){
          if(v[i+1]<=0)continue;
          const x=v[i]-N/2,z=v[i+2]-N/2,u=x/(Math.abs(x)+Math.abs(z));
          const k=Math.floor((z<0?3-u:1+u)*128)&511;
          levels[k]=Math.max(levels[k],Math.min(255,v[i+1]*640/Math.sqrt(x*x+z*z)));
        }
      }
      const data=levels.map((v,i)=>Math.max(v,levels[(i+511)&511],levels[(i+1)&511]));
      const skyline=new T.DataTexture(data,512,1,T.RedFormat);
      skyline.wrapS=T.RepeatWrapping;skyline.magFilter=skyline.minFilter=T.LinearFilter;skyline.needsUpdate=true;
      waterU.uSkyline={value:skyline};
      waterU.uWave=DETAIL.B;
      // Use the sky's existing linear colours and weather-dimmed disk.
      waterU.uHorizon=reflection.uHorizon;
      waterU.uFalling=rainfall;
      waterU.uHull=hull;
      waterU.uSolar=reflection.uSolar;
      waterU.uRadiance=reflection.uRadiance;
      waterU.uZenith=reflection.uZenith;
    }
    const wm = new T.MeshBasicMaterial({ transparent: !lava, opacity: 1 });
    wm.customProgramCacheKey=()=>coastalRise?'coast':lava?'lava':'water';
    wm.onBeforeCompile = s => { Object.assign(s.uniforms, waterU); s.vertexShader = 'varying vec3 vWp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWp = (modelMatrix * vec4(position, 1.0)).xyz;');
      s.fragmentShader = 'varying vec3 vWp; uniform float uT; uniform sampler2D uMask; uniform vec3 uDeep, uShal, uAmb, uFoam, uHorizon; uniform float uChop;\n' + s.fragmentShader.replace('#include <color_fragment>', `
        float ld = texture2D(uMask, vWp.xz / ${N}.0).r;
        float w1 = sin(vWp.x * 1.1 + uT * 0.9 + sin(vWp.z * 0.8 + uT * 0.4) * 1.6), w2 = sin(vWp.z * 1.3 - uT * 0.7 + sin(vWp.x * 0.6 - uT * 0.3) * 1.6);
        float rip = smoothstep(0.80, 0.9, w1 * w2 * 0.5 + 0.5);
        vec3 wc = mix(uDeep, uShal, smoothstep(0.0, 0.5, ld)) + rip * 0.1;
        ${coastalRise ? 'float swell=w1*.62+w2*.38;' : lava ? '' : `
        // Reuse the two moving swells and bank mask for broken sky reflections.
        float swell=w1*.62+w2*.38;
        float sky=smoothstep(.32,.96,swell);
        wc=mix(uDeep,uShal,smoothstep(.0,.53,ld))*(.96+.08*swell)
          + vec3(.061,.107,.13)*sky + vec3(.09,.115,.12)*rip*sky;
        `}
        float fo;
        ${coastalRise ? '' : `fo = smoothstep(0.40, 0.46, ld + sin(uT * 1.3 + vWp.x * 1.7 + vWp.z * 1.3) * 0.035) * (1.0 - smoothstep(0.62, 0.7, ld));
        fo = max(fo, smoothstep(0.27, 0.29, ld + sin(uT * 0.9 + vWp.x * 1.1 - vWp.z * 1.6) * 0.03) * (1.0 - smoothstep(0.3, 0.33, ld)) * 0.7);`}
        ${coastalRise ? `
        // Reflect the actual horizon near grazing angles. Break the two
        // uniform tide lines into lobes without a second scene or depth pass.
        vec3 eye=normalize(cameraPosition-vWp);
        vec2 dir=-eye.xz/max(.001,abs(eye.x)+abs(eye.z));
        float u=(dir.y<0.?3.-dir.x:1.+dir.x)*.25;
        float ridge=.398*texture2D(uSkyline,vec2(u+.003*swell,.5)).r;
        // Cross the swells obliquely instead of pulling the texture into
        // parallel streaks along the east shore. One mipmapped sample.
        vec2 current=mat2(.21,.16,-.14,.29)*vWp.xz+vec2(w2,w1)*.039+vec2(.021,-.018)*uT;
        vec3 chop=texture2D(uWave,current).rgb;
        float crest=clamp((chop.g-.69)*2.15+(.5-chop.r)*.5,-1.,1.);
        vec3 drops=rainWave(vWp.xz,uT,uChop,length(fwidth(vWp.xz)));
        float slope=.069*swell+crest*(.14+.14*uChop)+.21*dot(drops.xy,eye.xz);
        float elevation=clamp(eye.y+slope,0.,1.);
        float skyView=smoothstep(-.055,.085,elevation-ridge);
        vec3 skyTint=mix(uHorizon*1.48,uZenith,elevation);
        vec3 reflected=mix(uHorizon*vec3(.22,.38,.55),skyTint,skyView);
        // Deep indigo grades into a wider turquoise shelf. At glancing
        // angles the mountains overtake the colour of the bed.
        float shelf=smoothstep(.0,.35,ld+.028*swell+.024*crest);
        vec3 jade=mix(uShal,vec3(.045,.47,.39),.7);
        wc=mix(uDeep*vec3(.44,.92,1.),jade,shelf)*(.97+.065*swell+.19*crest);
        float fresnel=1.-elevation;
        wc=mix(wc,reflected,(.085+.81*fresnel*fresnel)*(1.-.34*shelf));
        // Break the reflected sun or moon across the wave faces. Suppress
        // tiny highlights in the distance and where the ridge blocks light.
        vec3 ray=vec3(-eye.x,elevation,-eye.z)+.12*vec3(drops.x,0.,drops.y);
        float alignment=dot(ray,uSolar)*inversesqrt(max(.01,dot(ray,ray)));
        float glint=smoothstep(.07,.43,crest+.19*swell)*smoothstep(-.68,.76,w1-w2);
        float path=smoothstep(.90,.997,alignment)*skyView;
        wc+=uRadiance*(.11+1.34*glint)*path;
        wc+=vec3(.08,.15,.16)*glint*smoothstep(.02,.15,eye.y)*(1.-uChop*.58);
        wc+=drops.z*(vec3(.11,.16,.21)+skyTint*.58);
        // The broken ferry sits just off shore. Project the long sides
        // and exposed ribs at their heights, then split them over swells.
        vec2 boatDelta=vWp.xz-uHull.xy;
        if(uHull.z>0. && dot(boatDelta,boatDelta)<36.){
          mat2 yaw=mat2(uHull.zw,-uHull.w,uHull.z);
          vec2 slopeRay=yaw*(ray.xz+vec2(.19*crest,.09*swell))/max(.19,elevation);
          vec2 keel=yaw*boatDelta;
          vec2 frame=keel+slopeRay*.46;
          float halfBeam=.69*max(0.,1.-.21*frame.y*frame.y);
          float width=abs(frame.x)-halfBeam;
          float sides=1.-smoothstep(-.06,.065,width);
          float ribs=1.-smoothstep(.04,.13,abs(mod(frame.y,.52)-.26));
          float broken=smoothstep(-.16,.12,frame.x);
          float hullInk=sides*mix(.21+.79*ribs,.92,broken)*(1.-smoothstep(1.87,2.19,abs(frame.y)));
          vec2 prow=keel+.98*slopeRay;
          float bow=1.-smoothstep(.06,.22,length(vec2(prow.x+.03,abs(prow.y)-2.12)));
          wc=mix(wc,vec3(.043,.023,.021),.79*max(bow,hullInk));
        }
        // Broken crests, then a thin lace of backwash. Both use the mask
        // of the actual coast, so they wrap islands and narrow inlets.
        float wash=ld+.049*w1+.032*w2+.11*crest;
        float runup=smoothstep(.32,.46,wash)*(1.-smoothstep(.51,.72,wash));
        float curl=1.-smoothstep(.008,.056,abs(wash-.24-.026*swell));
        float froth=smoothstep(-.27,.26,crest+.23*w2+.09*w1);
        float fringe=1.-smoothstep(.004,.023,abs(wash-.39+.045*w1));
        fo=(.55*runup+.39*curl+.46*fringe)*(.14+.86*froth);
        // The current continues underwater. Ease in the sea over its last
        // submerged strip, with moving foam along the boundary.
        vec2 mouth=vWp.xz-vec2(${ford.x+ford.span-.5},${ford.z-.12});
        float blend=smoothstep(-.34,1.03,mouth.x+crest*.15);
        float join=1.-smoothstep(1.55,2.4,abs(mouth.y));
        join*=smoothstep(-1.45,-.52,mouth.x);
        fo=max(fo,join*blend*(1.-blend)*froth*1.64);
        ` : ''}
        diffuseColor.rgb = mix(wc, uFoam, fo * 0.8) * uAmb; diffuseColor.a = ${lava ? '1.0' : coastalRise ? 'mix(mix(.96,.51,shelf)+.31*fo,blend,join)' : 'mix(0.93, 0.74, smoothstep(0.15, 0.5, ld))'};`);
      if(coastalRise){
        s.fragmentShader=rainRipples+'uniform vec4 uHull; uniform sampler2D uSkyline, uWave; uniform vec3 uSolar,uRadiance,uZenith;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
          #ifdef USE_FOG
            float shoreMist=smoothstep(fogNear,fogFar,vFogDepth);
            float farMist=smoothstep(fogFar*.76,fogFar*2.,vFogDepth);
            gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,shoreMist*mix(.46,1.,max(farMist,uChop)));
          #endif`);
      }
    };
    water = new T.Mesh(new T.PlaneGeometry(N + 700, N + 700), wm); water.rotation.x = -Math.PI / 2; water.position.set(N / 2, WL, N / 2); land.add(water);
    yield .91;
    makeNature();
    grass = meadowMesh(tuftGeo(coastalRise), tufts);
    flowers = meadowMesh(flowerGeo(), flowerPatch);
    stoneC = cols[STONE].clone().lerp(new T.Color('#c4c0bc'), 0.5); makeDeco();
  }
  // trees, rocks and bushes: one instanced set per kind, refilled around you as you move. Once the nature kit has loaded
  // they are its models, a near copy and a lighter far one each; until then (and for stumps and ore) the drawn ones.
  const KNEAR2 = (lean ? 12 : 24) ** 2, TC = new T.Color(), TW = new T.Color(1, 1, 1);
  // Instance matrices and colours belong to each mesh, even when several
  // levels of detail or floors share the same kit geometry and material.
  const groves=[];
  function grove(name,cap,options){
    const group=new Grove(name,cap,foliageTime,options).addTo(land);
    groves.push(group);
    return group;
  }
  function releaseFoliage(){
    groves.length=0;
    function release(set){
      if(!set)return;
      if(set instanceof Grove){
        set.removeFrom(land);
        for(const mesh of set.parts)mesh.dispose();
      }else{
        land.remove(set);
        set.dispose();
        set.geometry.dispose();
        if(set===stones)set.material.dispose();
      }
    }
    for(const key in NAT){
      const entry=NAT[key];
      if(entry.kit)for(const level of entry.lod)release(level);
      else release(entry.s);
      delete NAT[key];
    }
    for(const set of [stones,ferns,reeds,shrooms,blooms,blooms2,plants,clover])release(set);
    stones=ferns=reeds=shrooms=blooms=blooms2=plants=clover=null;
  }
  // Use the existing per-instance tint for both levels of detail.
  const canopy=[new T.Color(),new T.Color(),new T.Color()];
  const foliage={
    Spring:['#f68baa','#ec88bc','#ffd2ea'],
    Summer:['#498039','#66a54e','#a4cd63'],
    Autumn:['#ab3121','#df6621','#ffc34f'],
    Winter:['#584955','#887884','#ab9ea6']
  };
  let leafSeason;
  function makeNature() {
    kitIn = KIT.ready;
    const K = KIT.ready, LM = FL === 2 ? pal.oak : null, SN = new T.Color(pal.snow);
    // leaves are white; each kind is tinted from the floor's palette, one tree a shade lighter than the next
    const tint = (leaf, o = {}) => { const L = leaf.map(c => new T.Color(c)), B = new T.Color(o.bark || '#ffffff'), F = new T.Color(o.flower || '#ffffff'), Rk = new T.Color(o.rock || '#ffffff');
      return (role, hs) => role === 'cherry' ? (FL===1&&leafSeason
        ? TC.copy(canopy[0]).lerp(canopy[1],hs).lerp(canopy[2],hs*hs)
        : TC.copy(L[1]).lerp(L[2], .38 + hs*.62))
        : role === 'leafN' || role === 'leafT' || role === 'leafP' ? (TC.copy(L[0]).lerp(L[1], 0.55 + hs * 0.45).lerp(L[2], hs * 0.18), o.snow ? TC.lerp(SN, 0.22 + hs * 0.18) : TC)
        : role === 'flowers' ? F : role === 'rocks' ? TC.copy(Rk).multiplyScalar(0.9 + hs * 0.2) : B; };
    const kitNat = (key, name, cap, tree, tint, options = {}) => {
      const config = { ...options, tree, tint };
      const near = grove(name,cap,config);
      const farName = KIT.parts[name + '_far'] ? name + '_far' : name;
      const far = grove(farName,cap,{...config,shadow:false});
      return NAT[key] = { kit: true, lod: [near, far], s: near, n: [0, 0], cap };
    };
    if (K) {
      const rockT = c => tint(pal.leaf, { rock: c });
      for (const v of [0, 1]) {
        kitNat('oak' + v, ['CommonTree_1', 'CommonTree_2'][v], 260, true, tint(pal.oak));
        kitNat('maple' + v, ['CommonTree_4', 'CommonTree_3'][v], 288, true, tint(LM || LEAF.maple));
        kitNat('blossom' + v, ['CommonTree_5', 'CommonTree_2'][v], 288, true, tint(LM || LEAF.blossom), { cherry: !LM });
        kitNat('birch' + v, ['CommonTree_3', 'CommonTree_5'][v], 200, true, tint(LM || LEAF.birch), { birch: true });
        kitNat('pine' + v, ['Pine_1', 'Pine_2'][v], 900, true, tint(pal.leaf));
        kitNat('pineS' + v, ['Pine_4', 'Pine_3'][v], 500, true, tint(pal.leaf, { snow: true }));
      }
      kitNat('willow', 'TwistedTree_1', 300, true, tint(LM || LEAF.willow));
      kitNat('charred', 'DeadTree_1', 1280, true, tint(pal.leaf, { bark: FL === 2 ? '#6a5a58' : '#c8c0b8' }));
      const rocks = (key, c) => { kitNat(key, 'Rock_Medium_1', 300, false, rockT(c)); NAT[key].alt = kitNat(key + '~', 'Rock_Medium_3', 300, false, rockT(c)); };
      rocks('rock', FL === 1 ? '#ffffff' : pal.rock[1]); rocks('rockS', '#dfe8f6'); rocks('basalt', '#7a7080'); rocks('cinder', '#8a6a68');
      kitNat('bush', 'Bush_Common', 400, false, tint(pal.bush.concat(pal.bush[1])));
      kitNat('bushB', 'Bush_Common_Flowers', 400, false, tint(pal.bush.concat(pal.bush[1]), { flower: pal.berry }));
    } else {
      for (const v of [0, 1]) { nat('pine' + v, pineGeo(pal, false, v + 1), 900, true); nat('pineS' + v, pineGeo(pal, true, v + 1), 500, true); nat('oak' + v, oakGeo(pal, v + 1), 260, true);
        nat('maple' + v, oakGeo(pal, v + 3, FL === 2 ? pal.oak : LEAF.maple), 288, true); nat('blossom' + v, oakGeo(pal, v + 5, FL === 2 ? pal.oak : LEAF.blossom), 288, true); nat('birch' + v, birchGeo(pal, v + 1, FL === 2 ? pal.oak : LEAF.birch), 200, true); }
      nat('willow', willowGeo(pal, 1, FL === 2 ? pal.oak : LEAF.willow), 300, true);
      nat('charred', charredGeo(pal, 2), 1280, true); nat('rock', rockGeo(pal, '', 1), 300); nat('rockS', rockGeo(pal, 'snow', 2), 300);
      nat('basalt', rockGeo(pal, 'basalt', 4), 300); nat('cinder', rockGeo(pal, 'cinder', 5), 200); nat('bushB', bushGeo(pal, true), 400); nat('bush', bushGeo(pal, false), 400);
    }
    nat('stump', stumpGeo(pal), 200); nat('ore', rockGeo(pal, 'ore', 3), 200);
  }
  // the small things: loose stones, ferns, reeds, mushrooms, and (from the kit) flowers and broad-leaved plants
  const clearance=new CameraClearance();
  const handoff=new CameraHandoff(),passage=new CameraClearance();
  const stillness=matchMedia('(prefers-reduced-motion: reduce)');
  const obstacleHeight={cottage:5.6,college:12,arlen:7,infirmary:7,beacon:2.6,post:1.7,
    still:1.45,spring:1.56,resin:1.65,chimes:2.1,loom:1.65,oath:1.95};
  const ruinHeight=[1.5,1.2,.8,.6,.95,.5];
  let cityK = 0, bH = null, bHw = null, blooms = null, blooms2 = null, plants = null, clover = null;
  function makeDeco() {
    const deco = (g, n) => { const m = new T.InstancedMesh(g, grassMat, n); m.frustumCulled = false; m.count = 0; land.add(m); return m; };
    const kd = (name, n, sh = false) => grove(name,n,{shadow:sh});
    reeds = deco(reedGeo(), 500); blooms = blooms2 = plants = clover = null;
    if (KIT.ready) { stones = kd('Pebble_Round_1', 800); ferns = kd('Fern_1', 500, true); shrooms = kd('Mushroom_Common', 260); blooms = kd('Flower_3_Group', 260); blooms2 = kd('Flower_3_Group', 200); plants = kd('Plant_1_Big', 200, true); clover = kd('Clover_1', 300); return; }
    stones = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0).scale(1, 0.55, 0.8), (() => { const m = new T.MeshLambertMaterial(); m.onBeforeCompile = sh => surfPatch(sh, 1); m.customProgramCacheKey = () => 'stone1'; return m; })(), 800); stones.frustumCulled = false; stones.count = 0; stones.receiveShadow = true; land.add(stones); ferns = deco(fernGeo(), 500); shrooms = deco(shroomGeo(), 260);
  }
  // a hand-painted look for the ground: soft blotches and short brush strokes, tiled, multiplied over the land colours at two scales
  let _blade = null;
  function wrapOffsets(p,r,size){
    return p<r?[0,size]:p>size-r?[0,-size]:[0];
  }
  function bladeTex() { // short upright brush strokes, lighter and darker, tiled: the ground reads as grass even where no tuft stands
    if (_blade) return _blade; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rnd(977); x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); x.lineCap = 'round';
    for (let i = 0; i < 2600; i++) { const px = r() * S, py = r() * S, l = 5 + r() * 9, a = (r() - 0.5) * 0.9, lt = r() > 0.42; x.strokeStyle = lt ? `rgba(255,255,255,${0.1 + r() * 0.2})` : `rgba(0,0,0,${0.08 + r() * 0.16})`; x.lineWidth = 1 + r() * 1.6;
      for (const ox of wrapOffsets(px,l+2,S)) for (const oy of wrapOffsets(py,l+2,S)) { x.beginPath(); x.moveTo(px + ox, py + oy); x.quadraticCurveTo(px + ox + Math.sin(a) * l * 0.4, py + oy - l * 0.5, px + ox + Math.sin(a) * l, py + oy - l); x.stroke(); } }
    // Red remains the short grass. Encode two masks in the unused channels.
    for(let n=0;n<21;n++){
      const a=r()*6.283,l=6+10*r(),w=l*(.18+r()*.22);
      x.save();x.translate(19+r()*218,19+r()*218);x.rotate(a);
      x.beginPath();x.moveTo(-l*.5,0);x.quadraticCurveTo(-l*.08,-w,l*.5,-1);
      x.quadraticCurveTo(l*.2,w,-l*.5,0);
      x.save();x.translate(1,1.5);x.fillStyle='#777700';x.fill();x.restore();
      x.fillStyle='#80ff80';x.fill();
      x.beginPath();x.moveTo(-l*.68,0);x.lineTo(l*.29,-.6);
      x.strokeStyle='#80a080';x.lineWidth=.85;x.stroke();x.restore();
    }
    _blade = new T.CanvasTexture(c); _blade.wrapS = _blade.wrapT = T.RepeatWrapping; _blade.anisotropy = 4; return _blade;
  }
  let _paint = null;
  function paintTex() {
    if (_paint) return _paint; const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rnd(4242); x.fillStyle = '#808080'; x.fillRect(0, 0, S, S);
    const dab = (px, py, w, h, a, col) => { const radius=Math.max(w,h)+1; for (const ox of wrapOffsets(px,radius,S)) for (const oy of wrapOffsets(py,radius,S)) { x.save(); x.translate(px + ox, py + oy); x.rotate(a); x.fillStyle = col; x.beginPath(); x.ellipse(0, 0, w, h, 0, 0, 7); x.fill(); x.restore(); } };
    for (let i = 0; i < 90; i++) dab(r() * S, r() * S, 18 + r() * 30, 12 + r() * 22, r() * 3, r() > 0.5 ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)');
    for (let i = 0; i < 1100; i++) dab(r() * S, r() * S, 3 + r() * 7, 0.8 + r() * 1.6, (r() - 0.5) * 1.1, r() > 0.5 ? 'rgba(255,255,255,0.16)' : 'rgba(0,0,0,0.14)');
    _paint = new T.CanvasTexture(c); _paint.wrapS = _paint.wrapT = T.RepeatWrapping; _paint.anisotropy = 4; return _paint;
  }
  const D = new T.Object3D(), CC = new T.Color(), CC2 = new T.Color(), camXZ = new T.Vector2(), tgt = new T.Vector3(), V = new T.Vector3(), V2 = new T.Vector3();
  // the city's streets, painted once onto one big texture laid over the flat ground: asphalt with a dashed centre line,
  // zebra crossings at every junction, kerbs, paved sidewalks and the plaza. Grass (the park) is left see-through.
  cv.addEventListener('webglcontextrestored', () => {
    cityG?.material.map.userData.restore();
    R.shadowMap.needsUpdate = true;
  });
  // Bake little drifts into the existing city layer. Seed by trunk position
  // so a context restore or a different object order keeps each pattern.
  function fallenBlossoms(ctx, C, px, toX, toZ, road, lot) {
    const colors = ['#ff91b7', '#ffbad4', '#ffe4eb'];
    ctx.save();
    for (const tree of world.objects) {
      if (tree.type !== 'tree' || tree.kind !== 'blossom') continue;
      const x = tree.x / TS, z = tree.y / TS;
      if (Math.max(Math.abs(x-C.si), Math.abs(z-C.sj)) > C.EXT) continue;
      const random = rnd(world.seed ^ (tree.x * 65537) ^ tree.y);
      for (let k = 0; k < 36; k++) {
        const angle = random() * Math.PI * 2, r = .35 + random() * 1.65;
        const a = x + Math.cos(angle)*r + .28*r, b = z + Math.sin(angle)*r*.76;
        const tilt = random()*Math.PI, size = px*(.069 + .045*random());
        const i = Math.floor(a), j = Math.floor(b);
        if (road(i,j) === 3 || lot(i,j) === 2) continue;
        const u = toX(a), v = toZ(b);
        ctx.fillStyle = 'rgba(70,23,61,.42)';
        ctx.beginPath();
        ctx.ellipse(u, v+size*.33, size, size*.58, tilt, 0, Math.PI*2);
        ctx.fill();
        ctx.fillStyle = colors[k%3];
        ctx.beginPath();
        ctx.ellipse(u, v, size, size*.58, tilt, 0, Math.PI*2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
  function cityGround(C) {
    const cv = document.createElement('canvas');
    const college=FL===1&&G.P.stats.lostForest?.campaign;
    // The GPU keeps the full-resolution street texture. Repaint the source
    // from the same seed only if WebGL needs to upload it again.
    function paint() {
      const L = 2 * C.EXT + 7, ox = C.si - C.EXT - 3, oz = C.sj - C.EXT - 3, PX = Math.max(20, Math.min(40, Math.floor(Math.min(lean ? 1536 : 4096, maxTex) / L))), W = L * PX, sp = PX / 28;
      cv.width = cv.height = W; const x = cv.getContext('2d');
      const vigil=college;
      const road = world.road, lot = world.lot, at = (i, j) => i < 0 || j < 0 || i >= N || j >= N ? 0 : road[j * N + i], lt = (i, j) => i < 0 || j < 0 || i >= N || j >= N ? 0 : lot[j * N + i], R = rnd(world.seed + 5);
      const cobbles=vigil&&paving(x,PX,R,false), slabs=vigil&&paving(x,PX,R,true);
      for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) { const i = ox + a, j = oz + b, rd = at(i, j), l = lt(i, j), X = a * PX, Y = b * PX;
        if(vigil&&(rd===3||rd===4||(!rd&&l===1))){
          x.fillStyle=rd===3?cobbles:slabs;
          x.fillRect(X,Y,PX,PX);
        }
        else if (rd === 3) { x.fillStyle = '#343957'; x.fillRect(X, Y, PX, PX); for (let k = 0; k < 6; k++) { x.fillStyle = R() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'; x.fillRect(X + R() * PX, Y + R() * PX, 1 + R() * 3, 1 + R() * 2); } }
        else if (rd === 4) { x.fillStyle = '#a4b4d8'; x.fillRect(X, Y, PX, PX); x.fillStyle = 'rgba(60,70,90,0.16)'; x.fillRect(X, Y, PX, 1); x.fillRect(X, Y, 1, PX); x.fillRect(X, Y + PX / 2, PX, 1); x.fillStyle = 'rgba(255,255,255,0.08)'; x.fillRect(X + 1, Y + 1, PX / 2 - 2, PX / 2 - 2); }
        else if (rd === 2) { // warm granite laid in rings round the beacon, two tones, with a dark band where the plaza ends
          const edge = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => at(i + u, j + v) !== 2);
          for (let q = 0; q < 4; q++) { const sx = X + (q & 1) * PX / 2, sy = Y + (q >> 1) * PX / 2, d = Math.hypot(i + (q & 1) * 0.5 + 0.25 - C.si - 0.5, j + (q >> 1) * 0.5 + 0.25 - C.sj - 0.5), ring = Math.floor(d / 1.6);
            x.fillStyle = vigil ? (edge?'#403d4a':d<1.2?'#9c7a94':ring%2?'#837477':'#65717b')
              : edge ? '#68539d' : d < 1.2 ? '#ff9ad0' : ring % 2 ? '#f6aa91' : '#e589a2'; x.fillRect(sx, sy, PX / 2 + 0.5, PX / 2 + 0.5); } }
        else if (l) { x.fillStyle = l === 2 ? '#8f96a3' : '#b3b9c4'; x.fillRect(X, Y, PX, PX); } }
      // soft contact shadow round every building's footprint, so the walls sit on the pavement instead of floating on it
      x.save(); x.shadowColor = 'rgba(10,14,30,0.55)'; x.shadowBlur = PX * 0.9; x.fillStyle = '#5a606c';
      for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) if (lt(ox + a, oz + b) === 2) x.fillRect(a * PX, b * PX, PX, PX); x.restore();
      // kerbs: a pale edge where asphalt meets the sidewalk, with a soft shadow on the road side
      for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) { const i = ox + a, j = oz + b; if (at(i, j) !== 3) continue; const X = a * PX, Y = b * PX, k = Math.max(2, PX / 10);
        for (const [di, dj, rx, ry, rw, rh] of [[-1, 0, X, Y, k, PX], [1, 0, X + PX - k, Y, k, PX], [0, -1, X, Y, PX, k], [0, 1, X, Y + PX - k, PX, k]]) { const n = at(i + di, j + dj); if (n === 4 || n === 2 || (lt(i + di, j + dj) && n !== 3)) { x.fillStyle = vigil?'#cead81':'#e8ebf0'; x.fillRect(rx, ry, rw, rh); x.fillStyle = 'rgba(0,0,0,0.22)'; x.fillRect(rx + (di ? -di * k : 0), ry + (dj ? -dj * k : 0), rw, rh); } } }
      const S = C.streets, near = (d, q) => Math.abs(d - q) < 3.4, toX = v => (v - ox) * PX, toZ = v => (v - oz) * PX, mark = (X, Y, w, h) => { if(!vigil){x.fillStyle='rgba(244,246,250,0.92)';x.fillRect(X,Y,w,h);return;}
        // Brass studs mark the lane centre. Limestone stepping stones keep
        // the original crossing footprint and the stop bar readable.
        const horizontal=w>h, short=Math.min(w,h), long=Math.max(w,h);
        const count=long<PX?1:long<2*PX?3:9;
        const width=count===1 ? .16*PX : short, stride=long/count;
        for(let k=0;k<count;k++){
          const cx=X+(horizontal?(k+.5)*stride:w/2), cy=Y+(horizontal?h/2:(k+.5)*stride);
          const rx=horizontal?stride*.43:width*.5, ry=horizontal?width*.5:stride*.43;
          x.fillStyle=count===3?'#d9c7a8':'#dfad66';
          if(count===1){
            x.beginPath();x.moveTo(cx-rx,cy);x.lineTo(cx,cy-ry);x.lineTo(cx+rx,cy);x.lineTo(cx,cy+ry);x.closePath();x.fill();
          }else x.fillRect(cx-rx,cy-ry,2*rx,2*ry);
        } };
      for (const sc of S) for (let d = -C.EXT; d < C.EXT + 1; d += 1) { if (S.some(q => near(d + 0.5, q))) continue; // dashed centre lines, broken at the junctions
        mark(toX(C.si + sc) - 1.5 * sp, toZ(C.sj + d + 0.15), 3 * sp, PX * 0.6); mark(toX(C.si + d + 0.15), toZ(C.sj + sc) - 1.5 * sp, PX * 0.6, 3 * sp); }
      for (const sc of S) for (const cc of S) for (const sg of [-1, 1]) { const at0 = cc + sg * 3.9; // zebra crossings on every side of every junction
        for (let k = -2.6; k <= 2.4; k += 0.62) { mark(toX(C.si + sc + k), toZ(C.sj + at0 - 0.55), PX * 0.34, PX * 1.1); mark(toX(C.si + at0 - 0.55), toZ(C.sj + sc + k), PX * 1.1, PX * 0.34); } }
      for (const sc of S) for (const cc of S) for (const sg of [-1, 1]) { // stop lines
        mark(toX(C.si + sc + (sg < 0 ? -2.9 : 0.1)), toZ(C.sj + cc + sg * 3.15) - 2 * sp, PX * 2.8, 4 * sp); mark(toX(C.si + cc + sg * 3.15) - 2 * sp, toZ(C.sj + sc + (sg < 0 ? 0.1 : -2.9)), 4 * sp, PX * 2.8); }
      for (let b = 0; b < L; b++) for (let a = 0; a < L; a++) { const i = ox + a, j = oz + b; if (!at(i, j) && !lt(i, j)) x.clearRect(a * PX, b * PX, PX, PX); } // paint only where there is pavement
      if (FL === 1) fallenBlossoms(x, C, PX, toX, toZ, at, lt);
      // Inlay six copper lozenges in the existing street atlas, one per vigil candle.
      if(vigil){
        x.save();
        x.translate(toX(C.si+.5),toZ(C.sj+.5));
        x.scale(PX,PX);
        for(const radius of [1.25,2.82,3.23]){
          x.beginPath();x.arc(0,0,radius,0,Math.PI*2);
          x.lineWidth=.115;x.strokeStyle='#393a47';x.stroke();
          x.lineWidth=.053;x.strokeStyle='#dbb77e';x.stroke();
        }
        for(let i=0;i<6;i++){
          x.beginPath();x.moveTo(0,2.43);x.lineTo(.31,3.02);x.lineTo(0,3.61);x.lineTo(-.31,3.02);x.closePath();
          x.fillStyle=i?'#305458':'#81d3b8';x.fill();
          x.strokeStyle='#d8aa69';x.lineWidth=.067;x.stroke();
          x.rotate(Math.PI/3);
        }
        x.restore();
      }
      // the plaza: a ring of darker stone round the shrine
      x.strokeStyle = 'rgba(70,80,100,0.25)'; x.lineWidth = PX * 0.3; x.beginPath(); x.arc(toX(C.si + 0.5), toZ(C.sj + 0.5), PX * 4.2, 0, 7); x.stroke();
    }
    paint();
    const L = 2 * C.EXT + 7, ox = C.si - C.EXT - 3, oz = C.sj - C.EXT - 3;
    const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
    tex.onUpdate = () => { cv.width = cv.height = 1; };
    tex.userData.restore = () => { if (cv.width === 1) paint(); tex.needsUpdate = true; };
    const y = hRaw(C.si + 0.5, C.sj + 0.5) + 0.03, g = new T.PlaneGeometry(L, L); g.rotateX(-Math.PI / 2); g.translate(ox + L / 2, y, oz + L / 2);
    const gm = new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5, transparent: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    // close-up detail drawn per pixel in world space: grain and patches in the asphalt, paving slabs with grout lines and a
    // little colour from slab to slab on the sidewalks, bigger stones on the plaza, worn paint; it fades out with distance
    gm.customProgramCacheKey=()=>college?'college-paving':'city-paving';
    gm.onBeforeCompile = sh => {
      Object.assign(sh.uniforms,reflection,{uWet:WET,uNight:NIGHT});
      sh.vertexShader = 'varying vec3 vGW;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vGW = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vGW; uniform float uNight,uWet; uniform vec3 uZenith,uHorizon,uSolar,uRadiance; vec3 streetLight=vec3(0.);\nfloat gH(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat gN(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(gH(i), gH(i + vec2(1, 0)), f.x), mix(gH(i + vec2(0, 1)), gH(i + 1.0), f.x), f.y); }\n' + sh.fragmentShader
        .replace('#include <map_fragment>', `#include <map_fragment>
        { vec3 c = diffuseColor.rgb; float l = dot(c, vec3(0.3, 0.59, 0.11)); vec2 p = vGW.xz; float fw = length(fwidth(p)), near = 1.0 - smoothstep(0.03, 0.12, fw);
          float asp = 1.0 - smoothstep(0.07, 0.14, l), paint = smoothstep(0.72, 0.8, l), pave = smoothstep(0.25, 0.35, l) * (1.0 - paint);
          ${college?'pave=0.0;':''}
          float big = gN(p * 0.6) * 0.6 + gN(p * 2.3) * 0.4;
          c *= mix(1.0, 0.86 + 0.26 * big, asp);                                           // patched, sun-faded asphalt
          c *= mix(1.0, 0.8 + 0.4 * gH(floor(p * 40.0)), asp * near * 0.7);                 // its grain
          float warm = step(0.012, c.r - c.b), sz = warm > 0.5 ? 0.8 : l > 0.6 ? 0.66 : 0.5; vec2 q = p / sz; q.x += step(1.0, mod(floor(q.y), 2.0)) * 0.5 * warm; // big stones in running bond on the plaza
          vec2 fq = fract(q); float e = min(min(fq.x, 1.0 - fq.x), min(fq.y, 1.0 - fq.y));
          c *= mix(1.0, (0.92 + 0.14 * gH(floor(q))) * (1.0 - 0.3 * (1.0 - smoothstep(0.015, 0.05, e))) * (0.96 + 0.08 * gN(p * 3.1)), pave * near);
          c *= mix(1.0, 0.9 + 0.1 * gN(p * 0.35 + 7.0), pave);                              // big soft patches of wear, even far off
          c *= mix(1.0, 0.92 + 0.12 * gN(p * 9.0), paint);                                  // worn road paint
          if (uWet > .001) {
            // Reuse the road's patch noise to pool water in worn areas.
            float pool = smoothstep(.46,.64,big) * (1.0-paint*.84);
            vec3 eye = normalize(cameraPosition-vGW);
            float grazing = 1.0-clamp(eye.y,0.0,1.0);
            float sheen = grazing*grazing;
            vec3 reflected = vec3(-eye.x,eye.y,-eye.z);
            vec3 skyTint = mix(uZenith,uHorizon,sheen);
            float glint = smoothstep(.965,1.0,dot(reflected,uSolar));
            vec3 neon = ${college?'mix(vec3(.06,.32,.36),vec3(.8,.36,.1),big)':'mix(vec3(.04,.43,.65),vec3(.58,.12,.5),big)'};
            streetLight = (skyTint*.38 + neon*uNight*.46 + uRadiance*glint)
                          * uWet*(.06+.55*pool)*(.26+.74*sheen);
            c *= 1.0-uWet*(.1+.18*pool)*(1.0-paint);
          }
          diffuseColor.rgb = c; }`)
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += streetLight;');
    };
    const m = new T.Mesh(g, gm); m.name = 'city-pavement'; m.receiveShadow = true; return m;
  }
  // traffic lights: every junction downtown has a signal over each lane that runs into it, hung on an arm from the corner
  // pole. One cycle for the whole grid, shifted junction by junction so a green wave rolls along the avenues. The light
  // between green and red is sakura pink, never amber (the house style). Cars stop at the zebra; so should you.
  const SIG_CY = 18, SIG_COL = { r: [2.4, 0.22, 0.42], w: [2.3, 0.6, 1.8], g: [0.3, 2.2, 1.45] };
  const sigState = (vert, ji, jj, t) => { const p = ((t + (ji + jj) * 2.25) % SIG_CY + SIG_CY) % SIG_CY, a = vert ? p : (p + SIG_CY / 2) % SIG_CY; return a < 7.5 ? 'g' : a < 9 ? 'w' : 'r'; };
  let sigFx = null;
  function citySignals(C) {
    const y0 = hRaw(C.si + 0.5, C.sj + 0.5), parts = [], heads = [], seen = new Set(), S = C.streets;
    for (let ji = 0; ji < 4; ji++) for (let jj = 0; jj < 4; jj++) { const X = C.si + S[ji], Z = C.sj + S[jj];
      for (const [vert, d] of [[1, 1], [1, -1], [0, 1], [0, -1]]) { if (vert ? (d > 0 ? jj === 0 : jj === 3) : (d > 0 ? ji === 0 : ji === 3)) continue; // no road runs in from outside the grid
        const cx = X - 4 * d, cz = vert ? Z - 4 * d : Z + 4 * d, hx = vert ? X - d : cx, hz = vert ? cz : Z + d, k = cx + ',' + cz;
        if (!seen.has(k)) { seen.add(k); cityPoles.push([cx, cz]); parts.push(new T.CylinderGeometry(0.08, 0.11, 4.9, 8).translate(cx, y0 + 2.45, cz)); }
        const ex = vert ? X - d * 0.5 : cx, ez = vert ? cz : Z + d * 0.5, L = Math.hypot(ex - cx, ez - cz); // the arm reaches out over the lane
        parts.push(new T.BoxGeometry(vert ? L : 0.09, 0.09, vert ? 0.09 : L).translate((cx + ex) / 2, y0 + 4.75, (cz + ez) / 2));
        const fx = vert ? 0 : -d, fz = vert ? -d : 0; // the signal's face looks back down the lane at the cars coming in
        parts.push(new T.BoxGeometry(vert ? 0.4 : 0.3, 1.05, vert ? 0.3 : 0.4).translate(hx, y0 + 4.15, hz), new T.BoxGeometry(0.05, 0.42, 0.05).translate(hx, y0 + 4.55, hz));
        for (let q = 0; q < 3; q++) parts.push(new T.BoxGeometry(vert ? 0.3 : 0.12, 0.05, vert ? 0.12 : 0.3).translate(hx + fx * 0.2, y0 + 4.58 - q * 0.3, hz + fz * 0.2)); // little visors over the lamps
        heads.push({ vert, d, ji, jj, x: hx + fx * 0.16, z: hz + fz * 0.16, y: y0 + 4.47 }); } }
    const g = new T.Group(), body = streetBatch(parts,'#262a38','signal-housings');
    g.add(body);
    const lamps = new T.InstancedMesh(new T.SphereGeometry(0.115, 12, 8), new T.MeshBasicMaterial({ toneMapped: false }), heads.length * 3), M4 = new T.Matrix4(), cc = new T.Color();
    for (const h of heads) {
      h.bounds = new T.Sphere(new T.Vector3(h.x,h.y-.3,h.z),.43);
    }
    // Packed instances change as the camera turns. Never reuse Three's
    // first-frame bounding sphere for a different subset of lamps.
    lamps.frustumCulled = false;
    lamps.count = 0;
    g.add(lamps);
    return { g, body, lamps, heads, M4, cc, previous: [] };
  }
  function tickSignals(t) {
    if (!sigFx) return;
    const {heads,lamps,M4,cc,previous} = sigFx;
    let count = 0, moved = false, changed = false;
    for (const h of heads) {
      if (!viewFrustum.intersectsSphere(h.bounds)) continue;
      const st = sigState(h.vert,h.ji,h.jj,t);
      const slot = count/3, move = previous[slot] !== h;
      if (move || st !== h.state) {
        previous[slot] = h;
        h.state = st;
        changed = true;
        for (let q=0; q<3; q++) {
          if (move) {
            lamps.setMatrixAt(count+q, M4.makeTranslation(h.x,h.y-q*.3,h.z));
            moved = true;
          }
          const k = 'rwg'[q], c = SIG_COL[k];
          lamps.setColorAt(count+q, st===k ? cc.setRGB(...c) :
            cc.setRGB(c[0]*.025+.025,c[1]*.025+.025,c[2]*.025+.03));
        }
      }
      count += 3;
    }
    previous.length = count/3;
    lamps.count = count;
    if (moved) lamps.instanceMatrix.needsUpdate = true;
    if (changed) lamps.instanceColor.needsUpdate = true;
  }
  let cityTime=0, nextPulse=0, conditions=flow(G.clock), hornAt=0;
  api.signal = (vert, ji, jj) => sigState(vert, ji, jj, cityTime);
  api.streetReport=()=>trafficReport(traffic,walkers);
  // overhead wires, the way anime draws a city street: a utility pole on every sidewalk corner, with three cables sagging
  // along each block and across to the next one, and a transformer drum here and there
  const cityPoles = []; // utility poles, for the cutscene lens to keep clear of
  function cityWires(C) {
    const college=FL===1&&G.P.stats.lostForest?.campaign;
    const y0 = hRaw(C.si + 0.5, C.sj + 0.5), parts = [], poles = new Map(), R = rnd(world.seed + 21);
    const pole = (x, z) => { const k = x + ',' + z; if (poles.has(k)) return; poles.set(k, 1); cityPoles.push([x, z]);
      if(college){
        const finial=new T.OctahedronGeometry(.19).scale(1,1.7,1).translate(x,y0+6.32,z);
        finial.setIndex([...Array(finial.attributes.position.count).keys()]);
        parts.push(new T.CylinderGeometry(.07,.135,6.1,8).translate(x,y0+3.05,z),finial);
        return;
      }
      parts.push(new T.CylinderGeometry(0.07, 0.1, 6.4, 6).translate(x, y0 + 3.2, z), new T.BoxGeometry(1.1, 0.08, 0.08).translate(x, y0 + 5.95, z), new T.BoxGeometry(0.08, 0.08, 1.1).translate(x, y0 + 5.65, z));
      if (R() < 0.3) parts.push(new T.CylinderGeometry(0.2, 0.2, 0.5, 8).translate(x + 0.24, y0 + 5.0, z)); };
    const wire = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), sag = 0.05 * d;
      if(college)return bunting(parts,ax,az,bx,bz,y0+5.95,sag);
      for (const [h, off] of [[5.95, -0.45], [5.95, 0.45], [5.65, 0]]) {
      const nx = -(bz - az) / d * off, nz = (bx - ax) / d * off, pts = []; for (let q = 0; q <= 10; q++) { const u = q / 10; pts.push(new T.Vector3(ax + (bx - ax) * u + nx, y0 + h - sag * 4 * u * (1 - u), az + (bz - az) * u + nz)); }
      parts.push(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 10, 0.018, 3, false)); } };
    const E = C.HB - 0.5;
    for (let by = -1; by <= 1; by++) for (let bx = -1; bx <= 1; bx++) { const cx = C.si + bx * C.PITCH + 0.5, cz = C.sj + by * C.PITCH + 0.5, cs = [[-E, -E], [E, -E], [E, E], [-E, E]];
      for (const [a, b] of cs) pole(cx + a, cz + b);
      for (let q = 0; q < 4; q++) { const [a1, b1] = cs[q], [a2, b2] = cs[(q + 1) % 4]; if (bx === 0 && by === 0) continue; wire(cx + a1, cz + b1, cx + a2, cz + b2); } // round the block (not across the plaza)
      if (bx < 1 && (by + bx) % 2 === 0) wire(cx + E, cz - E, cx + C.PITCH - E, cz - E); // across the street to the next block
      if (by < 1 && (by - bx) % 2 !== 0) wire(cx - E, cz + E, cx - E, cz + C.PITCH - E); }
    if(college){
      tintPosts(parts);
      const flags=streetBatch(parts,'#ffffff','college-pennants');
      flags.material.vertexColors=true;
      flags.material.side=T.DoubleSide;
      return flags;
    }
    return streetBatch(parts,'#2a2e3c','utility-wires');
  }
  // traffic: cars that drive the city's lanes on the right, turn at the junctions, and stop for you and for each other
  const traffic = [], CARM = ['sedan', 'sedan-sports', 'suv', 'van', 'hatchback-sports', 'taxi', 'police', 'truck', 'suv-luxury', 'ambulance'];
  const brakeLamp=new T.MeshBasicMaterial({color:new T.Color(3.8,.02,.03)});
  const turnLamp=new T.MeshBasicMaterial({color:new T.Color(2.4,.76,.02)});
  function trafficLights(m) {
    const l=carLights(m);
    l.normal=l.tail.material;
    return l;
  }
  // The road mesh and its cars use identical, immutable bend samples.
  // Keep town paths only as long as the associated road exists.
  const highwayPaths = new WeakMap();
  function highwayPath(rd) {
    if (!highwayPaths.has(rd)) highwayPaths.set(rd,roadPath(rd,N));
    return highwayPaths.get(rd);
  }
  function makeTraffic() {
    for (const c of traffic) scene.remove(c.m); traffic.length = 0; const C = liveCity(); if (!C || !CITY.ready) return;
    const R = rnd(world.seed + 9), n = G.saver ? 9 : G.interrupted ? 13 : 20, V = C.streets.map(v => C.si + v), Hs = C.streets.map(v => C.sj + v);
    for (let k = 0; k < n; k++) { const vert = R() < 0.5, si = (R() * 4) | 0, dir = R() < 0.5 ? 1 : -1, line = vert ? V[si] - dir : Hs[si] + dir, span = vert ? [Hs[0] - 1, Hs[3] + 1] : [V[0] - 1, V[3] + 1];
      const model = k===0?'police':k===1?'taxi':CARM[(R() * CARM.length) | 0], hue = model === 'taxi' ? 4.712 : R() < 0.4 ? 0 : R() * 6.283, m = cityPiece('car/' + model, 0.95, hue); if (!m) continue;
      const lamps=trafficLights(m); scene.add(m);
      let pos=span[0]+R()*(span[1]-span[0]);
      for (let n=0;n<10 && traffic.some(o=>o.vert===vert && o.line===line && Math.abs(o.pos-pos)<4);n++)
        pos=span[0]+R()*(span[1]-span[0]);
      traffic.push({ m, lamps, model, hue, vert, dir, line, pos, v:0, yaw:0, top:(model==='truck'?3:3.8)+R()*1.65 }); }
    // and out on the country roads: a few cars running each road between the city's edge and the town (v0.94)
    for (const H of (world.town.hamlets || [])) { const rd = H.road; if (!rd || rd.length < 60) continue; const path = highwayPath(rd);
      const cnt = lean ? (rd.length > 110 ? 2 : 1) : (rd.length > 110 ? 3 : 2); for (let k = 0; k < cnt; k++) { const model = ROADM[(R() * ROADM.length) | 0], hue = R() < 0.4 ? 0 : R() * 6.283, m = cityPiece('car/' + model, 0.95, hue); if (!m) return; const lamps=trafficLights(m); m.visible = false; scene.add(m);
        traffic.push({ m, lamps, model, hue, road: path, s: 10 + R() * (path.length - 21), dir: R() < 0.5 ? 1 : -1, v: 0, yaw: 0, top: 5 + R() * 1.8 }); } }
  }
  // One repeating four-tile stretch for all floors. Bake wear and studs
  // into the same map, keeping a canvas source for context restoration.
  function highwaySurface() {
    const canvas=document.createElement('canvas');
    canvas.width=128; canvas.height=256;
    const ctx=canvas.getContext('2d'), pixels=ctx.createImageData(128,256);
    const rgba=pixels.data, random=rnd(0x45ad);
    /* An old road of packed earth: two cart ruts worn darker, a paler crown between them, and verges going back to grass. */
    for(let x=0;x<128;x++){
      const edge=Math.min(x,127-x);
      const rut=Math.max(0,1-Math.abs(edge-38)/9), verge=Math.max(0,1-edge/14), crown=Math.max(0,1-Math.abs(edge-63)/16);
      for(let y=0;y<256;y++){
        const i=(y*128+x)*4, grain=random()-.5, pebble=random()>.985?26:0, tuft=verge>0&&random()<verge*.75;
        const v=1-.2*rut+.07*crown+grain*.16;
        if(tuft){rgba[i]=62+grain*30;rgba[i+1]=104+grain*36;rgba[i+2]=66+grain*24;}
        else{rgba[i]=(138+pebble)*v;rgba[i+1]=(112+pebble)*v;rgba[i+2]=(92+pebble)*v;}
        rgba[i+3]=255;
      }
    }
    ctx.putImageData(pixels,0,0);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.wrapT=T.RepeatWrapping;
    map.anisotropy=8;
    return new T.MeshLambertMaterial({map,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  }
  // the country roads as real tarmac: one ribbon per road, laid over the ground along the smoothed path, with edge lines and a dashed centre line
  function countryRoads() { const Hs = world.town && world.town.hamlets; if (!Hs || !Hs.length) return null; const pos = [], uv = [], idx = []; let vi = 0;
    for (const H of [...Hs,...world.coastRoads]) { const rd = H.road; if (!rd || rd.length < 30) continue; const P0 = Hs.includes(H) && rd.length >= 60 ? highwayPath(rd) : roadPath(rd,N), pts = []; for (let i = 1; i < P0.length - 2; i++) { pts.push(P0[i]); pts.push([(P0[i][0] + P0[i + 1][0]) / 2, (P0[i][1] + P0[i + 1][1]) / 2]); }
      let len = 0, first = true; for (let i = 0; i < pts.length; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; let tx = b[0] - a[0], tz = b[1] - a[1]; const L = Math.hypot(tx, tz) || 1; tx /= L; tz /= L; if (i) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
        for (const s of [-1.3, -0.45, 0.45, 1.3]) { const x = pts[i][0] - tz * s, z = pts[i][1] + tx * s; pos.push(x, hRaw(x, z) + 0.06, z); uv.push((s + 1.3) / 2.6, len / 4); }
        if (!first) { const o = vi - 4; for (let q = 0; q < 3; q++) idx.push(o + q, o + q + 1, vi + q, o + q + 1, vi + q + 1, vi + q); } first = false; vi += 4; } }
    if (!idx.length) return null;
    if (!roadMaterial) roadMaterial = highwaySurface();
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new T.Mesh(g, roadMaterial);
    m.name = 'country-roads';
    m.receiveShadow = true;
    return m;
  }
  const ROADM = ['sedan', 'suv', 'van', 'truck', 'hatchback-sports', 'sedan-sports', 'suv-luxury'];
  // Hold brake lights briefly when the queue starts moving again.
  // The normal material is shared, so only change this car's binding.
  function signalTraffic(c,want) {
    if(want<c.v-.35 || want<.25)c.brakeUntil=cityTime+.32;
    const material=c.brakeUntil>cityTime?brakeLamp:
      c.turnUntil>cityTime && (G.gentle || cityTime%1<.5)?turnLamp:c.lamps.normal;
    if(c.lamps.tail.material!==material)c.lamps.tail.material=material;
  }
  function tickRoadCar(c, dt, px, pz, P) { const Q = c.road, n = Q.length;
    if (c.gone) { c.gone -= dt; c.m.visible = false; if (c.gone > 0) return; c.gone = 0; const a = Q[10], b = Q[n - 11], farA = Math.hypot(a[0] - px, a[1] - pz) > Math.hypot(b[0] - px, b[1] - pz); c.s = farA ? 10 : n - 11; c.dir = farA ? 1 : -1; c.v = c.top; c.arc = c.turnUntil = c.brakeUntil = 0;
      const md = ROADM[(Math.random() * ROADM.length) | 0], hue = Math.random() < 0.4 ? 0 : Math.random() * 6.283, m = cityPiece('car/' + md, 0.95, hue); if (m) { c.lamps=trafficLights(m); m.visible=false; c.brakeUntil=0; scene.remove(c.m); scene.add(m); c.m = m; c.model = md; c.hue = hue; } }
    // Travel stays in [10,n-10]. Interpolate the tangent as well as the
    // centerline so the lane offset cannot jump at bend sample boundaries.
    const k=c.s|0, f=c.s-k, a=Q[k], b=Q[k+1];
    const p=Q[k-2], q=Q[k+2], u=Q[k-1], v=Q[k+3];
    let fx=(q[0]-p[0])*(1-f)+(v[0]-u[0])*f;
    let fz=(q[1]-p[1])*(1-f)+(v[1]-u[1])*f;
    const scale=c.dir/(Math.hypot(fx,fz)||1);
    fx*=scale; fz*=scale;
    // Rotating the lane normal traces a half-circle around the endpoint.
    // Its tangent is also the heading used for yielding and collisions.
    const arc=c.arc||0;
    if(arc){
      const sin=Math.sin(arc), cos=Math.cos(arc), dx=fx;
      fx=dx*cos+fz*sin;
      fz=fz*cos-dx*sin;
    }
    const x = a[0] + (b[0] - a[0]) * f - fz * 0.5, z = a[1] + (b[1] - a[1]) * f + fx * 0.5, d2 = (x - px) ** 2 + (z - pz) ** 2; let want = c.top * (conditions.roadPace ?? 1);
    if (d2 < 900) { const ax = px - x, az = pz - z, ahead = ax * fx + az * fz, side = Math.abs(ax * fz - az * fx); if (ahead > 0 && ahead < 5.5 && side < 1.5 && !P.dead) want = 0; // you are in the road
      for (const o of traffic) { if (o === c || o.road !== Q || o.dir !== c.dir || o.gone) continue; const ah = (o.s - c.s) * c.dir; if (ah > 0 && ah < 9) want = Math.min(want, follow(ah,conditions.gap,o.v)); } }
    const remaining=c.dir>0?n-10-c.s:c.s-10;
    if(remaining<6){
      want=Math.min(want,.9+remaining);
      if(remaining<3)c.turnUntil=cityTime+.2;
    }
    signalTraffic(c,want);
    c.v+=(want-c.v)*Math.min(1,dt*(want<c.v?6:1.5));
    const step=c.v*dt;
    if(step<remaining)c.s+=c.dir*step;
    else {
      c.s=c.dir>0?n-10:10;
      c.arc=arc+2*(step-remaining); // half-tile radius
      if(c.arc>=Math.PI){
        c.dir=-c.dir;
        c.s+=c.dir*(c.arc-Math.PI)*.5;
        c.arc=0;
      }
    }
    const wasVisible = c.m.visible;
    const show = d2 < 76 * 76 && (!chunks || chunks.visAt(x, z)) && !(G.cine && Math.hypot(x - G.cine.x / TS, z - G.cine.y / TS) < 6); c.m.visible = show; if (!show) return;
    // A car can turn around while its chunk is hidden. Start on the
    // current heading instead of rotating from the old one in view.
    const heading=Math.atan2(fx,fz);
    // Tighten steering on approach so a bend just before the turnaround
    // cannot leave a stale heading when the front wheels enter the arc.
    const steering=5+15*Math.max(0,1-remaining/3);
    c.yaw=wasVisible && !arc ? lerpAng(c.yaw,heading,Math.min(1,dt*steering)) : heading;
    c.m.position.set(x,hRaw(x,z)+.02,z);
    c.m.rotation.y=c.yaw;
  }
  // people out on the town: they walk round the blocks on the sidewalks and now and then cross at a zebra to the next block
  const walkers = [], W_COAT = ['#2b2f3a', '#e8e9ef', '#3a5f9a', '#9a3a4a', '#4a7a5a', '#d87aa0', '#6a5aa8', '#c8ccd6', '#1f6c68', '#e07a5a'], W_LEGS = ['#2e3e5e', '#1e1e24', '#6a6a72', '#c9c2b4', '#3a3440'],
    W_HAIR = ['#2e3248', '#222640', '#8a5a3a', '#5e3b25', '#e6e2ea', '#f2a7c3', '#6aa8f2', '#c96a4a'], W_STY = ['short', 'bob', 'ponytail', 'long', 'spiky', 'bun', 'twin'], W_ACC = ['#ff4fa3', '#3de8ff', '#a77bff', '#ff5a6e', '#5affc8', '#ffffff', '#7aa8ff'], W_TEE = ['#f4f5f8', '#1e2028', '#e8d8ee', '#bfe3f0', '#f3c6d2', '#cfd4de'];
  const ringAt = (C, bx, by, s) => { const cx = C.si + bx * C.PITCH + 0.5, cz = C.sj + by * C.PITCH + 0.5, h = C.HB - 0.5; s = ((s % 44) + 44) % 44;
    return s < 11 ? [cx - h + s, cz - h] : s < 22 ? [cx + h, cz - h + (s - 11)] : s < 33 ? [cx + h - (s - 22), cz + h] : [cx - h, cz + h - (s - 33)]; };
  // the car you are driving: the city kit's model at your position, leaning into turns and squatting under braking
  let drv = null, cartModel, cartLights, skiffModel, planeModel, tackle;
  // These are player-only vehicles. Keep one detached rig per authored
  // paint and reset its motion state on boarding, independent of traffic.
  const bikes = new Map();
  let jetSki;
  // the Kaze 600: a sport bike built from primitives in metres, then scaled to the characters. Pink fairing, tank and
  // tail, a dark engine and seat, a teal stripe, a front wheel that steers, a lit headlight. It rolls into the turns
  const BIKE_PAINT = { sakura: ['#ff4f9a', '#3de8ff'], aurora: ['#2fd6c0', '#b57aff'] };
  function mkBike(paint) {
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const [pc, ac] = BIKE_PAINT[paint] || BIKE_PAINT.sakura, pink = tm(pc), dark = tm('#23252f'), steel = tm('#8f98ad'), teal = new T.MeshBasicMaterial({ color: ac, toneMapped: false }), tyre = tm('#15161c');
    const glass = new T.MeshBasicMaterial({ color: '#8fe8ff', transparent: true, opacity: 0.45, depthWrite: false });
    const add = (geo, mat, par = body) => { const m = new T.Mesh(geo, mat); m.castShadow = true; par.add(m); return m; };
    const wheel = () => { const w = new T.Group(); add(new T.TorusGeometry(0.25, 0.075, 8, 22).rotateY(Math.PI / 2), tyre, w); add(new T.CylinderGeometry(0.19, 0.19, 0.05, 14).rotateZ(Math.PI / 2), steel, w);
      add(new T.CylinderGeometry(0.06, 0.06, 0.14, 8).rotateZ(Math.PI / 2), dark, w); return w; };
    const rear = wheel(); rear.position.set(0, 0.32, -0.68); body.add(rear);
    const fork = new T.Group(); fork.position.set(0, 0.98, 0.52); fork.rotation.x = -0.42; body.add(fork); // the steering head: forks, bar and front wheel turn about it
    const front = wheel(); front.position.set(0, -0.72, 0); fork.add(front);
    add(mergeGeo([-1, 1].map(s => new T.CylinderGeometry(0.028, 0.032, 0.74, 6).translate(s * 0.1, -0.36, 0))), steel, fork);
    add(new T.BoxGeometry(0.64, 0.04, 0.05).translate(0, 0.06, -0.06), dark, fork); add(mergeGeo([-1, 1].map(s => new T.BoxGeometry(0.06, 0.06, 0.1).translate(s * 0.3, 0.06, -0.06))), dark, fork);
    add(new T.BoxGeometry(0.2, 0.06, 0.32).translate(0, -0.5, 0.05), pink, fork); // front mudguard
    // engine block, frame, exhaust
    add(new T.BoxGeometry(0.3, 0.34, 0.5).translate(0, 0.44, 0.02), dark); add(new T.CylinderGeometry(0.11, 0.11, 0.32, 10).rotateZ(Math.PI / 2).translate(0, 0.36, 0.14), steel);
    add(new T.BoxGeometry(0.08, 0.08, 0.9).rotateX(-0.28).translate(0, 0.72, 0.02), dark); add(new T.BoxGeometry(0.06, 0.06, 0.66).rotateX(0.5).translate(0.12, 0.46, -0.42), dark);
    add(new T.CylinderGeometry(0.045, 0.045, 0.5, 8).rotateX(Math.PI / 2 - 0.3).translate(0.17, 0.4, -0.2), steel); add(new T.CylinderGeometry(0.07, 0.06, 0.3, 10).rotateX(Math.PI / 2 - 0.3).translate(0.18, 0.5, -0.52), steel);
    // tank, fairing, windscreen, seat, tail
    add(new T.SphereGeometry(0.22, 14, 10).scale(0.95, 0.62, 1.35).translate(0, 0.9, 0.18), pink);
    add(new T.CylinderGeometry(0.16, 0.24, 0.5, 12, 1).rotateX(Math.PI / 2 + 0.55).scale(1, 1, 1).translate(0, 0.86, 0.6), pink);
    add(new T.BoxGeometry(0.34, 0.26, 0.5).translate(0, 0.6, 0.42), pink); // lower fairing
    add(new T.BoxGeometry(0.352, 0.05, 0.42).translate(0, 0.66, 0.44), teal); add(new T.BoxGeometry(0.06, 0.04, 0.6).translate(0, 1.04, 0.1), teal);
    add(new T.PlaneGeometry(0.3, 0.22).rotateX(-0.75).translate(0, 1.12, 0.66), glass);
    add(new T.BoxGeometry(0.28, 0.08, 0.46).translate(0, 0.86, -0.26), dark); // seat
    add(new T.BoxGeometry(0.24, 0.12, 0.44).translate(0, 0, -0.2).rotateX(-0.22).translate(0, 0.86, -0.42), pink); add(new T.BoxGeometry(0.2, 0.05, 0.3).translate(0, 0, -0.15).rotateX(0.5).translate(0, 0.74, -0.82), dark); // tail and hugger
    add(new T.BoxGeometry(0.16, 0.05, 0.56).rotateX(-0.3).translate(0, 0.46, -0.42), dark); // swing arm
    const head = new T.Mesh(new T.SphereGeometry(0.07, 10, 8).scale(1.3, 0.8, 0.6), new T.MeshBasicMaterial({ color: '#f4fbff', toneMapped: false })); head.position.set(0, 0.92, 0.86); body.add(head);
    const tail = new T.Mesh(new T.BoxGeometry(0.14, 0.04, 0.03), new T.MeshBasicMaterial({ color: '#ff2f6a', toneMapped: false })); tail.position.set(0, 0.95, -0.85); body.add(tail);
    const beam = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#cdf6ff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, opacity: 0.55 })); beam.position.set(0, 0.92, 0.95); beam.scale.setScalar(0.7); body.add(beam);
    const s = PS * 0.95; body.scale.setScalar(s); body.position.z = 0.1; /* the seat under the rider's hips */ g.userData = { body, fork, front, rear, beam, bar: [fork, .3, .06, -.06] }; return g;
  }
  const BIKE_SEAT = 0.08;
  // the Nami jet ski: a white and teal hull with a pointed bow, a dark saddle and bars, a pink stripe and a jet nozzle;
  // it sits on the water, bobs, lifts its nose with speed and banks hard into turns
  function mkSki() {
    const g = new T.Group(), body = new T.Group(); g.add(body);
    const hull = tm('#eef3fa'), teal = tm('#19b8c8'), dark = tm('#22252f'), pink = new T.MeshBasicMaterial({ color: '#ff4f9a', toneMapped: false });
    const add = (geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = true; body.add(m); return m; };
    // hull: one long box, its front half drawn in to a point and its keel swept up, a teal skirt the same shape at the waterline
    const taper = (w, h, y, k) => { const g2 = new T.BoxGeometry(w, h, 2.0, 1, 1, 8), p = g2.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), u = Math.max(0, (z + 0.1) / 1.1); p.setX(i, p.getX(i) * (1 - u * u * 0.92)); if (p.getY(i) < 0) p.setY(i, p.getY(i) + u * u * h * k); } g2.computeVertexNormals(); return g2.translate(0, y, -0.1); };
    add(taper(0.74, 0.32, 0.18, 0.7), hull); add(taper(0.8, 0.09, 0.03, 0.2), teal);
    add(new T.BoxGeometry(0.5, 0.2, 0.7).translate(0, 0.38, 0.32).rotateX(-0.12), teal); // the console in front of the rider
    add(new T.BoxGeometry(0.32, 0.12, 0.8).translate(0, 0.38, -0.42), dark); // saddle
    add(new T.BoxGeometry(0.6, 0.04, 0.05).translate(0, 0.62, 0.36), dark); add(new T.CylinderGeometry(0.025, 0.025, 0.22, 6).translate(0, 0.5, 0.38), dark);
    add(new T.PlaneGeometry(0.28, 0.16).rotateX(-0.6).translate(0, 0.6, 0.56), new T.MeshBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.5, depthWrite: false }));
    for (const sx of [-1, 1]) add(new T.BoxGeometry(0.02, 0.06, 1.3).translate(sx * 0.365, 0.24, -0.15), pink);
    add(new T.CylinderGeometry(0.09, 0.07, 0.16, 10).rotateX(Math.PI / 2).translate(0, 0.08, -0.95), dark);
    body.scale.setScalar(PS * 1.25); g.userData = { body, seat: -.13, bar: [body, .28, .62, .36] }; return g;
  }
  function skiMesh(c, P, dt) {
    const key=c.skiff?'skiff':'ski';
    if (!drv || drv.key !== key) { if (drv) scene.remove(drv.m); const m = c.skiff?(skiffModel??=makeRide('skiff')):(jetSki ??= mkSki()); scene.add(m); drv = { m, key, lv: c.v, pitch: 0, air: 0, roll: 0, bikeY: 0.2 }; }
    const x = P.x / TS, z = P.y / TS, sp = Math.abs(c.v), t = performance.now() / 1000, k = Math.min(1, sp / c.max);
    drv.roll += (-c.steer * Math.min(1, sp / 120) * (c.skiff?.14:.38) - drv.roll) * Math.min(1, dt * 5);
    const bob = Math.sin(t * 2.2) * 0.03 * (1 - k * 0.6), y = WL + 0.02 + bob + k * 0.06; drv.pitch += (-(0.05 + k * 0.12) * (sp > 15 ? 1 : 0.3) + Math.sin(t * 1.7) * 0.02 - drv.pitch) * Math.min(1, dt * 4);
    drv.m.position.set(x, y, z); drv.m.rotation.set(drv.pitch, c.a - (c.drift || 0) * 0.6, drv.roll, 'YXZ'); drv.bikeY = (y - gy(P.x, P.y) + (c.skiff?.21:.12)) / PS; // the rider stands on gy, which over water is the surface
  }
  function bikeMesh(c, P, dt) {
    const paint = Object.hasOwn(BIKE_PAINT,c.paint) ? c.paint : 'sakura';
    if (!drv || !drv.bike || drv.key !== 'bike' + paint) {
      if (drv) scene.remove(drv.m);
      if (!bikes.has(paint)) bikes.set(paint,mkBike(paint));
      const m = bikes.get(paint);
      scene.add(m); drv = { m, bike: true, key: 'bike' + paint, lv: c.v, pitch: 0, air: 0, roll: 0, spin: 0, bikeY: 0.3 }; }
    const u = drv.m.userData, x = P.x / TS, z = P.y / TS, sp = Math.abs(c.v);
    drv.roll += (-c.steer * Math.min(1, sp / 160) * 0.42 - drv.roll) * Math.min(1, dt * 6);
    let y = hRaw(x, z) + 0.02, pt = 0; const rr = G.rampRise ? G.rampRise(P.x, P.y) : 0;
    if (c.air) { y = c.air.y + 0.02; pt = clamp(-Math.atan2(c.air.vz, sp / TS) * 0.8, -0.5, 0.45); } else if (rr > 0) { y += rr; pt = -0.34; }
    const acc = (c.v - drv.lv) / Math.max(dt, 1e-3); drv.lv = c.v; drv.pitch += (clamp(-acc / 1800, -0.07, 0.07) - drv.pitch) * Math.min(1, dt * 6); // a wheelie twitch on hard throttle
    drv.air += ((c.air || rr > 0 ? pt : drv.pitch) - drv.air) * Math.min(1, dt * 10);
    drv.m.position.set(x, y, z); drv.m.rotation.set(drv.air, c.a, drv.roll, 'YXZ'); drv.bikeY = (y - hRaw(x, z) + BIKE_SEAT) / PS;
    drv.spin += c.v / TS * dt / (0.32 * PS); u.front.rotation.x = u.rear.rotation.x = drv.spin; u.fork.rotation.y = c.steer * 0.35 * (1 - Math.min(0.8, sp / 220));
    u.beam.material.opacity = 0.25 + NIGHT.value * 0.6; if (NIGHT.value > 0.25) lightAt(x + Math.sin(c.a) * 1.6, y + 0.4, z + Math.cos(c.a) * 1.6, '#dff6ff', 2.4 * NIGHT.value, 5);
  }
  // The player uses private materials so brake and beam changes never affect traffic.
  let driverLights;
  function updateLamps(c,lamps) {
    const {head,tail,beam}=lamps;
    driverLights ||= {front:head.material.clone(),rear:tail.material.clone(),pool:beam.material.clone()};
    const {front,rear,pool}=driverLights;
    head.material=front; tail.material=rear; beam.material=pool;
    const lit=c.lights===1 || (!c.lights && (NIGHT.value>.13 || c.rainLights));
    const amber=c.hazard && (c.calm || performance.now()%950<475);
    head.visible=lit || !!amber;
    if (amber) front.color.setRGB(2.5,.7,.025); else front.color.setScalar(2.8);
    pool.visible=!!lit && !c.air; pool.opacity=.24+.34*NIGHT.value;
    if (c.braking) rear.color.setRGB(4,.025,.03);
    else if (c.v < -4) rear.color.setRGB(2,2,2.4);
    else if (amber) rear.color.setRGB(2.5,.7,.025);
    else rear.color.setRGB(lit?1.55:.42,.025,.055);
  }
  function driveMesh(P, dt) {
    const c = P.car; if (!c) { if (drv) { scene.remove(drv.m); drv = null; } return; }
    if (c.bike) return bikeMesh(c, P, dt); if (c.boat) return skiMesh(c, P, dt);
    if (!drv || drv.key !== c.model + c.hue) { if (drv) scene.remove(drv.m); const m = c.cart?(cartModel??=makeRide('cart')):cityPiece('car/' + c.model, 0.95, c.hue); if (!m) return; const lamps=c.cart?(cartLights??=carLights(m,.83,.32,.54)):carLights(m); scene.add(m); drv = { m, lamps, key: c.model + c.hue, lv: c.v, pitch: 0, air: 0, mk: '' }; }
    updateLamps(c,drv.lamps);
    const mk = c.mods ? c.mods.glow + '|' + c.mods.wing : ''; if (drv.mk !== mk) { drv.mk = mk; carMods(drv.m, c.mods); }
    if (c.mods && c.mods.glow && NIGHT.value > 0.2) lightAt(P.x / TS, hRaw(P.x / TS, P.y / TS) + 0.15, P.y / TS, GLOW_COL[c.mods.glow], 3 * NIGHT.value, 4.5);
    const x = P.x / TS, z = P.y / TS, acc = (c.v - drv.lv) / Math.max(dt, 1e-3); drv.lv = c.v; drv.pitch += (clamp(-acc / 2400, -0.05, 0.05) - drv.pitch) * Math.min(1, dt * 6);
    let y = hRaw(x, z) + 0.02, pt = drv.pitch; const rr = G.rampRise ? G.rampRise(P.x, P.y) : 0;
    if (c.air) { y = c.air.y + 0.02; pt = clamp(-Math.atan2(c.air.vz, Math.abs(c.v) / TS) * 0.8, -0.5, 0.45); } else if (rr > 0) { y += rr; pt = -0.34; } // nose up the ramp; in the air it follows the arc
    drv.air += ((c.air ? pt : drv.pitch + (rr > 0 ? -0.34 : 0)) - drv.air) * Math.min(1, dt * (c.air ? 8 : 14)); drv.m.position.set(x, y, z); drv.m.rotation.set(drv.air, c.a, -c.steer * Math.min(1, Math.abs(c.v) / 250) * 0.06, 'YXZ');
  }
  // street races: the next ring (bright) and the one after (faint), a pillar of light over the next, and the rival cars
  let raceFx;
  function createRaceFx() { const g = new T.Group(), mat = (o, add = true) => new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: o, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, fog: false, toneMapped: false, side: T.DoubleSide });
    const tor = new T.TorusGeometry(2.3, 0.17, 10, 56), a = new T.Mesh(tor, mat(0.92, false)), a2 = new T.Mesh(new T.TorusGeometry(2.62, 0.05, 6, 56), mat(0.7)), b = new T.Mesh(tor, mat(0.35, false));
    const pil = new T.Mesh(new T.CylinderGeometry(0.55, 1.1, 34, 20, 1, true).translate(0, 17, 0), mat(0.16)); g.add(a, a2, b, pil); g.visible = false; scene.add(g); return { g, a, a2, b, pil }; }
  // the Tune Shop: a neon arch over the avenue, a sign on the beam both ways, and a pulsing bay painted on the road
  const GLOW_COL = [null, '#3de8ff', '#ff4fa3', '#a77bff', '#5affc8', '#ff5a6e', '#ffffff'];
  let tuneG = null, tuneAt = null;
  // treasure chests: a box and a rounded lid on a hinge, banded in the tier's trim, a soft glow while it is shut; opening throws
  // the lid back and a column of light up. Seelies are wisps with a short trail; their courts are a ring of little stones
  const CH_COL = { common: ['#7a5638', '#aab4c8', '#9fc8ff'], exquisite: ['#5e3d2a', '#bfe8ff', '#7ae0ff'], precious: ['#3a2a5c', '#e2d4ff', '#c98bff'], luxurious: ['#f2ecf6', '#ff8ad8', '#ff8ad8'] };
  const chMap = new Map(); let chFx = null;
  const mkChFx = () => { const W = 0.62, H = 0.34, D = 0.42; return { base: new T.BoxGeometry(W, H, D).translate(0, H / 2, 0), lid: new T.CylinderGeometry(D / 2, D / 2, W, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(0, 0, D / 2),
    band: mergeGeo([-1, 1].map(sx => new T.BoxGeometry(0.05, H + 0.01, D + 0.02).translate(sx * W * 0.32, H / 2, 0))), lband: mergeGeo([-1, 1].map(sx => new T.CylinderGeometry(D / 2 + 0.008, D / 2 + 0.008, 0.05, 16, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).translate(sx * W * 0.32, 0, D / 2))),
    lock: new T.BoxGeometry(0.1, 0.12, 0.03).translate(0, H - 0.02, D / 2 + 0.012), W, H, D, mats: {} }; };
  const chMat = c => chFx.mats[c] || (chFx.mats[c] = tm(c));
  function mkChest(q) { if (!chFx) chFx = mkChFx(); const f = chFx, [body, trim, glow] = CH_COL[q.tier], g = new T.Group(), b = new T.Mesh(f.base, chMat(body)); b.castShadow = true; g.add(b, new T.Mesh(f.band, chMat(trim)), new T.Mesh(f.lock, chMat(trim)));
    const hinge = new T.Group(); hinge.position.set(0, f.H, -f.D / 2); const lid = new T.Mesh(f.lid, chMat(body)); lid.castShadow = true; hinge.add(lid, new T.Mesh(f.lband, chMat(trim))); g.add(hinge);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: glow, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.position.y = 0.3; g.add(halo);
    const beam = new T.Mesh(new T.CylinderGeometry(0.22, 0.32, 1, 12, 1, true).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide, fog: false })); beam.position.y = 0.3; beam.visible = false; g.add(beam);
    const inner = new T.Mesh(new T.PlaneGeometry(f.W * 0.9, f.D * 0.86).rotateX(-Math.PI / 2).translate(0, f.H + 0.004, 0), new T.MeshBasicMaterial({ color: glow, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); inner.visible = false; g.add(inner);
    const k = q.tier === 'luxurious' ? 1.35 : q.tier === 'precious' ? 1.18 : q.tier === 'exquisite' ? 1.08 : 1; g.scale.setScalar(k); g.rotation.y = q.yaw;
    g.userData = { hinge, halo, beam, inner, open: q.open, t0: q.open ? -9 : null, glow }; scene.add(g); return g; }
  let seeFx = null; const courts = new Map();
  function chestDraw(dt, t) {
    const L = G.chests, now = performance.now(), op = G.chestOpen, seen = new Set();
    for (const q of L || []) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); if (d > 60) continue; let g = chMap.get(q.id); if (!g) { g = mkChest(q); chMap.set(q.id, g); } seen.add(q.id);
      const u = g.userData; g.visible = true; g.position.set(q.x, gy(q.x * TS, q.y * TS) + (q.alt || 0), q.y);
      if (q.open && !u.open) { u.open = true; u.t0 = op && op.id === q.id ? now : -9; }
      const a = u.open ? clamp((now - u.t0) / 600) : 0, e = 1 - (1 - a) ** 3; u.hinge.rotation.x = -e * 1.7; u.inner.visible = a > 0; u.inner.material.opacity = 0.9 * e;
      const pulse = 0.55 + 0.25 * Math.sin(t * 2.6 + q.x); u.halo.material.opacity = u.open ? Math.max(0, 0.9 - (now - u.t0) / 1500) : pulse * (q.tier === 'common' ? 0.5 : 0.85); u.halo.scale.setScalar(u.open ? 1.2 + e : q.tier === 'luxurious' ? 2.2 : q.tier === 'precious' ? 1.7 : 1.2);
      const bk = u.open ? clamp(1 - (now - u.t0 - 400) / 1800) : 0; u.beam.visible = bk > 0.01; if (bk > 0.01) { u.beam.material.opacity = bk * 0.6; u.beam.scale.set(1, 1 + (1 - bk) * 10, 1); if (d < 30) lightAt(q.x, g.position.y + 1, q.y, u.glow, 5 * bk, 6); }
      if (!u.open && NIGHT.value > 0.3 && q.tier !== 'common' && d < 25) lightAt(q.x, g.position.y + 0.6, q.y, u.glow, 1.6 * NIGHT.value, 3.5); }
    for (const [id, g] of chMap) if (!seen.has(id)) g.visible = false;
    // the Seelies and their courts
    const S = G.seelies; if (!S || !S.length) return;
    if (!seeFx) { const sp = (c, s2) => { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.scale.setScalar(s2); scene.add(m); return m; };
      seeFx = S.map(() => ({ core: sp('#ffffff', 0.42), aura: sp('#8ff6ff', 1.1), tail: Array.from({ length: 7 }, (_, i) => sp('#8ff6ff', 0.34 - i * 0.035)), hist: [] })); }
    S.forEach((q, i) => { const f = seeFx[i]; if (!f) return; const d = Math.hypot(q.x - tgt.x, q.y - tgt.z), vis = d < 60; f.core.visible = f.aura.visible = vis; for (const s2 of f.tail) s2.visible = vis && q.state !== 'home';
      let c = courts.get(q.id); if (!c && Math.hypot(q.cx - tgt.x, q.cy - tgt.z) < 60) { c = mkCourt(q); courts.set(q.id, c); } if (c) { c.visible = Math.hypot(q.cx - tgt.x, q.cy - tgt.z) < 60; c.userData.ring.material.opacity = q.state === 'home' ? 0.55 + 0.2 * Math.sin(t * 2) : 0.12; }
      if (!vis) return; const bob = Math.sin(t * 3.1 + i) * 0.12, y = gy(q.x * TS, q.y * TS) + (q.state === 'home' ? 1.25 : 0.85) + bob, x = q.x + (q.state === 'home' ? Math.cos(t * 1.4 + i) * 0.4 : 0), z = q.y + (q.state === 'home' ? Math.sin(t * 1.4 + i) * 0.4 : 0);
      f.core.position.set(x, y, z); f.aura.position.set(x, y, z); f.aura.material.opacity = 0.45 + 0.2 * Math.sin(t * 5 + i);
      f.hist.unshift([x, y, z]); if (f.hist.length > 22) f.hist.length = 22; f.tail.forEach((s2, k) => { const h = f.hist[Math.min(f.hist.length - 1, (k + 1) * 3)]; if (h) s2.position.set(h[0], h[1], h[2]); s2.material.opacity = 0.6 * (1 - k / 7); });
      if (NIGHT.value > 0.3 && d < 30) lightAt(x, y, z, '#8ff6ff', 2.2 * NIGHT.value, 4); });
  }
  function mkCourt(q) { const g = new T.Group(), st = tm('#8f98b0'); g.add(new T.Mesh(mergeGeo([0, 1, 2, 3, 4].map(k => { const a = k / 5 * 6.283; return new T.CylinderGeometry(0.09, 0.12, 0.42, 6).translate(Math.cos(a) * 1.05, 0.21, Math.sin(a) * 1.05); })), st));
    const ring = new T.Mesh(new T.RingGeometry(0.75, 0.95, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#8ff6ff', transparent: true, opacity: 0.12, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); ring.position.y = 0.04; g.add(ring);
    g.userData = { ring }; g.position.set(q.cx, gy(q.cx * TS, q.cy * TS), q.cy); scene.add(g); return g; }
  // time trials: a dark monolith with a ring of light standing on its edge and a turning crystal inside it; while a trial
  // runs, its orbs hang in the air, each in a spinning ring, the next one brightest with a thin beam over it
  const ttMap = new Map(); let ttFx = null;
  const mkTtFx = () => { const add = o => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide, ...o });
    const ring = new T.TorusGeometry(0.42, 0.035, 8, 40), orbs = [];
    for (let i = 0; i < 12; i++) { const g = new T.Group(), sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff9ae6', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })), rg = new T.Mesh(ring, add({ color: '#ffd0f2' }));
      sp.scale.setScalar(0.9); g.add(sp, rg); g.visible = false; scene.add(g); orbs.push({ g, sp, rg }); }
    const beam = new T.Mesh(new T.CylinderGeometry(0.05, 0.05, 1, 8, 1, true).translate(0, 0.5, 0), add({ color: '#ff9ae6', opacity: 0.45 })); beam.scale.y = 30; beam.visible = false; scene.add(beam);
    return { add, orbs, beam, base: mergeGeo([new T.CylinderGeometry(0.5, 0.6, 0.16, 6).translate(0, 0.08, 0), new T.BoxGeometry(0.34, 1.5, 0.22).translate(0, 0.9, 0)]), halo: new T.TorusGeometry(0.42, 0.04, 8, 40) }; };
  function mkTt(q) { if (!ttFx) ttFx = mkTtFx(); const g = new T.Group(), b = new T.Mesh(ttFx.base, tm('#2a2440')); b.castShadow = true; g.add(b);
    const rm = ttFx.add({ color: '#ff7ad9' }), ring = new T.Mesh(ttFx.halo, rm); ring.position.y = 2.05; g.add(ring);
    const gem = new T.Mesh(new T.OctahedronGeometry(0.16, 0).scale(0.8, 1.3, 0.8), new T.MeshBasicMaterial({ color: '#ffb8ee', toneMapped: false })); gem.position.y = 2.05; g.add(gem);
    const strip = new T.Mesh(new T.BoxGeometry(0.04, 1.2, 0.23), rm); strip.position.y = 0.9; g.add(strip);
    g.userData = { ring, gem, rm }; g.position.set(q.x, gy(q.x * TS, q.y * TS), q.y); g.scale.setScalar(0.85); scene.add(g); return g; }
  function ttDraw(t) {
    for (const q of G.ttSites || []) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let g = ttMap.get(q.id); if (d > 70) { if (g) g.visible = false; continue; } if (!g) { g = mkTt(q); ttMap.set(q.id, g); }
      g.visible = true; const u = g.userData; u.ring.rotation.y = t * 0.8; u.gem.rotation.y = -t * 1.6; u.gem.position.y = 2.05 + Math.sin(t * 2) * 0.05; u.rm.color.set(q.done ? '#b98bff' : '#ff7ad9'); u.rm.opacity = 0.7 + Math.sin(t * 3) * 0.2;
      if (NIGHT.value > 0.3 && d < 25) lightAt(q.x, g.position.y + 2, q.y, '#ff7ad9', 2 * NIGHT.value, 4); }
    const O = G.ttOrbs; if (!ttFx) { if (!O || !O.length) return; ttFx = mkTtFx(); }
    let next = -1; (O || []).forEach((o, i) => { if (next < 0 && !o.got) next = i; });
    ttFx.orbs.forEach((it, i) => { const o = O && O[i]; it.g.visible = !!o && !o.got; if (!it.g.visible) return; const y = gy(o.x * TS, o.y * TS) + o.alt + Math.sin(t * 2.4 + i) * 0.08, nx = i === next;
      it.g.position.set(o.x, y, o.y); it.rg.rotation.set(t * 1.3 + i, t * 0.9, 0); it.sp.material.opacity = nx ? 1 : 0.5; it.g.scale.setScalar(nx ? 1.25 + Math.sin(t * 6) * 0.08 : 0.85); });
    const n = next >= 0 && O[next]; ttFx.beam.visible = !!n; if (n) ttFx.beam.position.set(n.x, gy(n.x * TS, n.y * TS) + n.alt, n.y);
  }
  // the heist: the armoured van (a dark van with a pink target diamond over it), cash bags glowing out of its back
  // once it is down, and a teal beacon at the drop-off
  let hvFx = null;
  const mkHvFx = () => { const add = c => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide });
    // an armoured van built from boxes: gunmetal body, a cab with tinted glass, wheels, a pink light bar and a teal stripe
    const van = (() => { const g = new T.Group(), B = (w, h, l, x, y, z) => new T.BoxGeometry(w, h, l).translate(x, y, z);
      const body = new T.Mesh(mergeGeo([B(1.06, 0.98, 1.62, 0, 0.82, -0.36), B(1.0, 0.72, 0.78, 0, 0.68, 0.84), B(1.08, 0.14, 2.5, 0, 0.3, 0.05)]), tm('#d5dcea')); body.castShadow = body.receiveShadow = true; g.add(body);
      const dark = new T.Mesh(mergeGeo([B(1.1, 0.16, 0.12, 0, 0.32, 1.28), B(1.1, 0.16, 0.12, 0, 0.32, -1.2), B(0.02, 0.8, 0.02, 0, 0.8, -1.175), B(0.9, 0.06, 0.4, 0, 1.33, -0.36), B(0.9, 0.06, 0.4, 0, 1.33, 0.2)]), tm('#4a5068')); g.add(dark);
      const glass = new T.Mesh(mergeGeo([B(0.88, 0.32, 0.02, 0, 0.88, 1.235), B(0.02, 0.28, 0.48, 0.51, 0.88, 0.86), B(0.02, 0.28, 0.48, -0.51, 0.88, 0.86)]), new T.MeshBasicMaterial({ color: '#1b2440' })); g.add(glass);
      const wheel = new T.CylinderGeometry(0.22, 0.22, 0.16, 14).rotateZ(Math.PI / 2), wm = tm('#16181f'); for (const [x, z] of [[0.5, 0.78], [-0.5, 0.78], [0.5, -0.72], [-0.5, -0.72]]) { const w = new T.Mesh(wheel, wm); w.position.set(x, 0.22, z); g.add(w); }
      const lm = new T.MeshBasicMaterial({ color: '#ff4f7b', toneMapped: false }), bar = new T.Mesh(B(0.6, 0.08, 0.14, 0, 1.08, 0.86), lm); g.add(bar);
      const stripe = new T.Mesh(mergeGeo([B(0.012, 0.2, 1.5, 0.535, 0.66, -0.36), B(0.012, 0.2, 1.5, -0.535, 0.66, -0.36), B(1.07, 0.2, 0.012, 0, 0.66, -1.175), B(0.012, 0.12, 0.7, 0.505, 0.5, 0.84), B(0.012, 0.12, 0.7, -0.505, 0.5, 0.84)]), new T.MeshBasicMaterial({ color: '#ff4f7b', toneMapped: false })); g.add(stripe);
      const hl = new T.Mesh(mergeGeo([B(0.2, 0.1, 0.02, 0.32, 0.52, 1.245), B(0.2, 0.1, 0.02, -0.32, 0.52, 1.245)]), new T.MeshBasicMaterial({ color: '#f4f6ff', toneMapped: false })); g.add(hl);
      g.userData = { lm }; g.visible = false; scene.add(g); return g; })();
    const dia = new T.Mesh(new T.OctahedronGeometry(0.28, 0).scale(0.75, 1.15, 0.75), new T.MeshBasicMaterial({ color: '#ff4f7b', toneMapped: false })); scene.add(dia); dia.visible = false;
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff4f7b', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.scale.setScalar(1.6); dia.add(halo);
    const sack = mergeGeo([new T.SphereGeometry(0.26, 12, 9).scale(1, 0.85, 1).translate(0, 0.22, 0), new T.CylinderGeometry(0.06, 0.1, 0.12, 8).translate(0, 0.46, 0), new T.TorusGeometry(0.07, 0.025, 6, 12).rotateX(Math.PI / 2).translate(0, 0.52, 0)]);
    const sm = tm('#2f8f74'), bags = [0, 1, 2].map(() => { const g = new T.Group(), m = new T.Mesh(sack, sm); m.castShadow = true; g.add(m);
      const lab = new T.Mesh(new T.CircleGeometry(0.1, 16), new T.MeshBasicMaterial({ color: '#e8fff6', toneMapped: false })); lab.position.set(0, 0.24, 0.255); g.add(lab);
      const gl = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#5affc8', transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); gl.scale.setScalar(1.3); gl.position.y = 0.3; g.add(gl);
      g.visible = false; scene.add(g); return g; });
    const beam = new T.Mesh(new T.CylinderGeometry(0.55, 0.55, 1, 24, 1, true).translate(0, 0.5, 0), add('#5affc8')); beam.scale.y = 26; beam.material.opacity = 0.18; scene.add(beam); beam.visible = false;
    const ring = new T.Mesh(new T.RingGeometry(1.3, 1.55, 48).rotateX(-Math.PI / 2), add('#5affc8')); scene.add(ring); ring.visible = false;
    return { van, dia, bags, beam, ring }; };
  function heistDraw(dt, t) {
    const V = G.heistVan, B = G.heistBags, D = G.heistDrop; if (!hvFx) { if (!V && !D) return; hvFx = mkHvFx(); }
    const F = hvFx; if (F.van) F.van.visible = !!V; F.dia.visible = !!V && !V.down;
    if (V && F.van) { const y = hRaw(V.x, V.y); F.van.position.set(V.x, y + 0.02, V.y); F.van.rotation.set(V.down ? 0.04 : 0, V.a, V.down ? 0.05 : -(V.steer || 0) * Math.min(1, V.v / 200) * 0.06, 'YXZ');
      F.van.userData.lm.color.set(V.down ? '#55303c' : (t * 4) % 1 < 0.5 ? '#ff4f7b' : '#5fb8ff');
      if (!V.down) { F.dia.position.set(V.x, y + 2.6 + Math.sin(t * 3) * 0.12, V.y); F.dia.rotation.y = t * 2; } }
    F.bags.forEach((g, i) => { const b = B && B[i]; g.visible = !!b; if (b) { g.position.set(b.x, gy(b.x * TS, b.y * TS), b.y); g.rotation.y = i * 1.3 + Math.sin(t * 2 + i) * 0.1; g.children[2].material.opacity = 0.45 + Math.sin(t * 4 + i) * 0.2; } });
    F.beam.visible = F.ring.visible = !!D; if (D) { const y = gy(D.x * TS, D.y * TS); F.beam.position.set(D.x, y, D.y); F.ring.position.set(D.x, y + 0.05, D.y); const k = (t * 0.7) % 1; F.ring.scale.setScalar(0.8 + k * 0.5); F.ring.material.opacity = 0.7 * (1 - k); F.beam.material.opacity = 0.14 + Math.sin(t * 3) * 0.05; if (NIGHT.value > 0.3) lightAt(D.x, y + 1.5, D.y, '#5affc8', 3 * NIGHT.value, 6); }
  }
  // the Aether Prism: a ring of broken obelisks with a rune circle, a crystal core inside a shell of eight dark cubes that
  // close round it, fall away when the shell breaks and orbit wide while its pylons feed it. Telegraphs are pink discs that
  // fill before crystal spikes burst up; the shockwave is a ring on the ground; the beam a bar of light swung round
  const WB_EL = { pyro: '#ff6a2b', hydro: '#4fb4ff', cryo: '#9fefff', electro: '#b57aff' }; let wbFx = null; const _wbc = new T.Color();
  function mkWb(v) {
    const g = new T.Group(), y0 = gy(v.x * TS, v.y * TS); g.position.set(v.x, y0, v.y); scene.add(g);
    const add = (c, o = {}) => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide, fog: false, ...o });
    const obs = [], strips = [];
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, h = 1.3 + ((i * 7) % 3) * 0.75, x = Math.cos(a) * (v.R + 0.6), z = Math.sin(a) * (v.R + 0.6), dy = gy((v.x + x) * TS, (v.y + z) * TS) - y0, tilt = (i % 2 ? 1 : -1) * 0.07;
      const ob = new T.BoxGeometry(0.62, h, 0.62).translate(0, h / 2, 0); obs.push(ob.rotateZ(tilt).rotateY(-a).translate(x, dy - 0.05, z), new T.BoxGeometry(0.9, 0.22, 0.9).translate(0, 0.11, 0).rotateY(-a + 0.4).translate(x, dy - 0.05, z));
      if (i % 3 !== 2) obs.push(new T.BoxGeometry(0.4, 0.32, 0.5).rotateZ(0.5).rotateY(-a).translate(x + Math.cos(a + 1.2) * 0.7, dy + 0.1, z + Math.sin(a + 1.2) * 0.7)); // a broken-off chunk at its foot
      strips.push(new T.BoxGeometry(0.07, h * 0.62, 0.64).translate(0, h * 0.45, 0).rotateZ(tilt).rotateY(-a).translate(x, dy - 0.05, z)); }
    const om = new T.Mesh(mergeGeo(obs), tm('#4b5068')); om.castShadow = om.receiveShadow = true; g.add(om);
    const sm = add(WB_COL3, { opacity: 0.8 }); g.add(new T.Mesh(mergeGeo(strips), sm));
    const rm = add(WB_COL3, { opacity: 0.35 }), rune = new T.Mesh(mergeGeo([new T.RingGeometry(v.R - 0.28, v.R - 0.12, 96), new T.RingGeometry(2.1, 2.22, 6), new T.RingGeometry(3.3, 3.36, 3), new T.RingGeometry(3.3, 3.36, 3).rotateZ(Math.PI)].map(q => q.rotateX(-Math.PI / 2))), rm); rune.position.y = 0.05; g.add(rune); const rune2 = rune, rune3 = rune;
    // the core and its shell
    const core = new T.Group(); g.add(core); const cm = new T.MeshBasicMaterial({ color: '#e8fdff', toneMapped: false }), gem = new T.Mesh(new T.OctahedronGeometry(0.62, 0).scale(1, 1.35, 1), cm); core.add(gem);
    const inner = new T.Mesh(new T.OctahedronGeometry(0.36, 0).scale(1, 1.35, 1), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); core.add(inner);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: WB_COL3, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); halo.scale.setScalar(4.2); core.add(halo);
    const cubeG = new T.BoxGeometry(0.66, 0.66, 0.66), cubeM = tm('#1d2236'), edgeG = new T.EdgesGeometry(cubeG), edgeM = new T.LineBasicMaterial({ color: WB_COL3, transparent: true, toneMapped: false, fog: false }), faceM = add(WB_COL3, { opacity: 0.18 });
    const cubeI = new T.InstancedMesh(cubeG, cubeM, 8), faceI = new T.InstancedMesh(new T.BoxGeometry(0.69, 0.69, 0.69), faceM, 8); cubeI.castShadow = true; cubeI.frustumCulled = faceI.frustumCulled = false; g.add(cubeI, faceI); // one draw call each for the eight
    const cubes = []; for (let i = 0; i < 8; i++) { const c = new T.Group(); c.add(new T.LineSegments(edgeG, edgeM)); g.add(c); cubes.push({ c, p: new T.Vector3(), r: new T.Euler() }); }
    // telegraphs, spikes, the shockwave, the beam, the pylons, a beacon seen from across the map
    const discG = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), edgeRG = new T.RingGeometry(0.93, 1, 40).rotateX(-Math.PI / 2), tel = [];
    for (let i = 0; i < 8; i++) { const d = new T.Group(), f = new T.Mesh(discG, add('#ff4f7b', { opacity: 0.3 })), e = new T.Mesh(edgeRG, add('#ff8ab0', { opacity: 0.9 })); d.add(f, e); d.visible = false; scene.add(d); tel.push({ d, f, e }); }
    const spG = mergeGeo([0, 1, 2, 3, 4].map(i => { const a = i / 5 * 6.28, r = i ? 0.42 : 0, h = i ? 0.9 : 1.5; return new T.ConeGeometry(i ? 0.14 : 0.2, h, 5).translate(0, h / 2, 0).rotateZ(i ? 0.25 : 0).rotateY(-a).translate(Math.cos(a) * r, 0, Math.sin(a) * r); })), spM = new T.MeshBasicMaterial({ color: '#c6fbff', toneMapped: false, transparent: true }), spk = [];
    for (let i = 0; i < 8; i++) { const m = new T.Mesh(spG, spM); m.visible = false; scene.add(m); spk.push(m); }
    const novaM = add(WB_COL3, { opacity: 0.8 }), nova = new T.Mesh(new T.RingGeometry(0.9, 1, 96).rotateX(-Math.PI / 2), novaM); nova.visible = false; g.add(nova);
    const novaW = new T.Mesh(new T.CylinderGeometry(1, 1, 0.5, 64, 1, true).translate(0, 0.25, 0), add(WB_COL3, { opacity: 0.25 })); novaW.visible = false; g.add(novaW);
    const beamM = add('#ffffff', { opacity: 0.9 }), beam = new T.Group(), bb = new T.Mesh(new T.BoxGeometry(1, 0.16, 0.16).translate(0.5, 0, 0), beamM), bg = new T.Mesh(new T.BoxGeometry(1, 0.5, 0.5).translate(0.5, 0, 0), add(WB_COL3, { opacity: 0.3 })); beam.add(bb, bg); beam.visible = false; g.add(beam);
    const pyl = []; for (let i = 0; i < 3; i++) { const p = new T.Group(), b = new T.Mesh(new T.CylinderGeometry(0.22, 0.32, 1.3, 6).translate(0, 0.65, 0), tm('#3a3f5c')), cr = new T.Mesh(new T.OctahedronGeometry(0.28, 0).scale(1, 1.6, 1), new T.MeshBasicMaterial({ color: '#bff8ff', toneMapped: false }));
      cr.position.y = 1.75; b.castShadow = true; p.add(b, cr); const link = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 1, 6).translate(0, 0.5, 0).rotateX(Math.PI / 2), add(WB_COL3, { opacity: 0.7 })); p.visible = link.visible = false; scene.add(p); scene.add(link); pyl.push({ p, cr, link }); }
    const beacon = new T.Mesh(new T.CylinderGeometry(0.5, 0.9, 40, 16, 1, true).translate(0, 20, 0), add(WB_COL3, { opacity: 0.12 })); g.add(beacon);
    return { g, y0, om, rune, cubeI, faceI, core, gem, cm, inner, halo, cubes, edgeM, faceM, sm, rm, rune2, rune3, tel, spk, nova, novaW, novaM, beam, beamM, pyl, beacon, h: 1.2 };
  }
  const WB_COL3 = '#8ff6ff';
  // the police helicopter: navy and white with a light bar, two-blade main rotor (a soft blur disc at speed), tail rotor,
  // skids, and a searchlight that throws a cone of light down to a bright spot on the ground
  let heliFx = null; const _hq = new T.Quaternion(), _hv = new T.Vector3(), _hu = new T.Vector3(0, 1, 0);
  function mkHeli(civ) {
    const g = new T.Group(), b = new T.Group(); g.add(b); const add = (geo, mat, par = b) => { const m = new T.Mesh(geo, mat); m.castShadow = true; par.add(m); return m; };
    const navy = tm(civ ? '#ff5a9a' : '#1d2a4a'), white = tm('#e9eef7'), dark = tm('#22252e'), steel = tm('#8f98ad'), glass = new T.MeshBasicMaterial({ color: '#7fc8ff', transparent: true, opacity: 0.55, depthWrite: false });
    add(new T.SphereGeometry(1, 18, 12).scale(0.95, 0.82, 1.6), navy);                                            // the cabin
    add(new T.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.97, 0.84, 1.62).rotateX(-Math.PI / 2).translate(0, 0.02, 0.05), white); // a white nose
    add(new T.SphereGeometry(0.84, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.42).scale(1, 0.95, 1.25).rotateX(Math.PI / 2 - 0.15).translate(0, 0.22, 0.75), glass); // canopy glass
    add(new T.BoxGeometry(1.92, 0.16, 1.6).translate(0, -0.08, -0.1), white);                                         // the white door stripe
    add(new T.CylinderGeometry(0.16, 0.36, 3.1, 10).rotateX(Math.PI / 2).translate(0, 0.22, -2.75), navy);            // tail boom
    add(new T.BoxGeometry(0.08, 0.95, 0.6).translate(0, 0.62, -4.15), navy); add(new T.BoxGeometry(1.1, 0.06, 0.36).translate(0, 0.28, -3.9), navy); // fin and stabiliser
    add(mergeGeo([-1, 1].map(sd => new T.CylinderGeometry(0.05, 0.05, 2.6, 6).rotateX(Math.PI / 2).translate(sd * 0.72, -1.05, 0))), steel); // skids
    add(mergeGeo([-1, 1].flatMap(sd => [-0.6, 0.6].map(z => new T.CylinderGeometry(0.035, 0.035, 0.5, 5).rotateZ(sd * 0.35).translate(sd * 0.62, -0.82, z)))), steel);
    add(new T.CylinderGeometry(0.22, 0.3, 0.32, 10).translate(0, 0.9, -0.1), dark);                                   // rotor mast housing
    const bar = new T.Group(); bar.position.set(0, 0.86, 0.35); b.add(bar); const red = new T.MeshBasicMaterial({ color: '#ff3a55', toneMapped: false }), blue = new T.MeshBasicMaterial({ color: '#3a7bff', toneMapped: false });
    const lr = add(new T.BoxGeometry(0.22, 0.1, 0.14).translate(-0.14, 0, 0), red, bar), lb = add(new T.BoxGeometry(0.22, 0.1, 0.14).translate(0.14, 0, 0), blue, bar);
    const rot = new T.Group(); rot.position.set(0, 1.1, -0.1); b.add(rot); add(mergeGeo([0, Math.PI].map(a => new T.BoxGeometry(0.22, 0.04, 2.7).translate(0, 0, 1.35).rotateY(a))), dark, rot);
    const disc = new T.Mesh(new T.CircleGeometry(2.75, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#2a2f3e', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide })); rot.add(disc);
    const tr = new T.Group(); tr.position.set(0.12, 0.62, -4.25); b.add(tr); add(new T.BoxGeometry(0.03, 0.85, 0.1), dark, tr);
    const lamp = add(new T.CylinderGeometry(0.12, 0.16, 0.18, 10).translate(0, -0.85, 0.95), steel);
    const beamMat = new T.ShaderMaterial({ uniforms: { uOp: { value: 0.1 }, uCol: { value: new T.Color('#dff1ff') } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
      // a soft shaft of light: brightest through its middle where you look straight through the most of it, fading to nothing at its rim and toward the ground
      vertexShader: 'varying vec3 vN, vV; varying float vY; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); vY = position.y; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uOp; uniform vec3 uCol; varying vec3 vN, vV; varying float vY; void main(){ float f = abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(uCol * uOp * pow(f, 2.2) * (0.35 + 0.65 * smoothstep(-1.0, -0.15, vY)), 1.0); }' });
    const beam = new T.Mesh(new T.CylinderGeometry(0.12, 1, 1, 20, 1, true).translate(0, -0.5, 0), beamMat); beam.renderOrder = 4; scene.add(beam);
    const spot = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#e4f3ff', map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false })); spot.renderOrder = 3; scene.add(spot);
    if (civ) { bar.visible = false; lamp.visible = false; beam.visible = false; spot.visible = false; }
    g.scale.setScalar(civ ? 0.74 : 0.62); scene.add(g); return { g, b, rot, disc, tr, lr, lb, beam, spot, beamMat, bank: 0, pitch: 0 };
  }
  function heliDraw(dt, t) {
    const h = G.heli; if (!h) { if (heliFx) heliFx.g.visible = heliFx.beam.visible = heliFx.spot.visible = false; return; } if (!heliFx) heliFx = mkHeli();
    const F = heliFx, x = h.x / TS, z = h.y / TS, y = Math.max(gy(h.x, h.y), WL, tgt.y - 1) + 7 + (1 - h.in) * 18 + Math.sin(t * 1.3) * 0.25; F.g.visible = true; F.g.position.set(x, y, z);
    const sp = Math.hypot(h.vx, h.vy), yaw = Math.PI / 2 - h.a; F.g.rotation.y += Math.atan2(Math.sin(yaw - F.g.rotation.y), Math.cos(yaw - F.g.rotation.y)) * Math.min(1, dt * 2);
    F.pitch += (Math.min(0.3, sp / 600) - F.pitch) * Math.min(1, dt * 2); F.b.rotation.x = F.pitch; F.rot.rotation.y = t * 26; F.tr.rotation.x = t * 40; F.disc.material.opacity = 0.12 + 0.05 * Math.sin(t * 60);
    const ph = (t * 2.2) % 1; F.lr.visible = ph < 0.5; F.lb.visible = ph >= 0.5;
    const lx = h.lx / TS, lz = h.ly / TS, ly = gy(h.lx, h.ly) + 0.06, on = h.in > 0.3 && !h.leave, nk = NIGHT.value;
    F.beam.visible = F.spot.visible = on; if (!on) return;
    const sx = x, sy = y - 0.6, sz = z; _hv.set(lx - sx, ly - sy, lz - sz); const L = _hv.length(); _hv.normalize(); _hq.setFromUnitVectors(_hu, _hv.clone().negate());
    F.beam.position.set(sx, sy, sz); F.beam.quaternion.copy(_hq); F.beam.scale.set(1.5, L, 1.5); F.beamMat.uniforms.uOp.value = (0.12 + nk * 0.45) * (h.lit ? 1.25 : 1);
    F.spot.position.set(lx, ly, lz); F.spot.scale.setScalar(h.lit ? 4.6 : 4); F.spot.material.opacity = 0.25 + nk * 0.55; F.spot.material.color.set(h.lit ? '#ffe8f4' : '#e4f3ff');
    if (nk > 0.2) lightAt(lx, ly + 1.2, lz, '#e8f4ff', 4 * nk, 5);
    if (Math.hypot(x - tgt.x, z - tgt.z) < 40) lightAt(x, y + 0.6, z, ph < 0.5 ? '#ff3a55' : '#3a7bff', 2.5, 6);
  }
  // squad cars from the wanted system: the city kit's police car with a light bar that strobes red and blue, a glow on
  // the road under it at night, and a little lean into its turns
  const crz = new Map(), _crR = new T.MeshBasicMaterial({ color: '#ff2f55', toneMapped: false }), _crB = new T.MeshBasicMaterial({ color: '#2f6bff', toneMapped: false }), _crO = new T.MeshBasicMaterial({ color: '#30343f' });
  function mkCruiser() {
    const g = new T.Group(), m = cityPiece('car/police', 0.95, 0); if (m) { carLights(m); g.add(m); }
    const bar = new T.Group(); bar.position.set(0, 0.78, -0.05); g.add(bar); bar.add(new T.Mesh(new T.BoxGeometry(0.62, 0.06, 0.16), _crO));
    const r = new T.Mesh(new T.BoxGeometry(0.26, 0.1, 0.15).translate(-0.16, 0.06, 0), _crR), b = new T.Mesh(new T.BoxGeometry(0.26, 0.1, 0.15).translate(0.16, 0.06, 0), _crB); bar.add(r, b);
    const fl = new T.MeshBasicMaterial({ color: '#ff2f55', map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false }), fs = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff2f55', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false }));
    fs.scale.setScalar(1.4); fs.position.set(0, 0.9, -0.05); g.add(fs);
    const pool = new T.Mesh(new T.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), fl); pool.position.y = 0.04; pool.renderOrder = 3; g.add(pool);
    scene.add(g); return { g, r, b, fs, pool, lean: 0, a: null };
  }
  function cruiserDraw(dt, t) {
    const list = G.cruisers || [], seen = new Set();
    for (const c of list) { let F = crz.get(c.id); if (!F) { F = mkCruiser(); crz.set(c.id, F); } seen.add(c.id);
      const x = c.x / TS, z = c.y / TS; F.g.position.set(x, hRaw(x, z) + 0.02, z); if (F.a === null) F.a = c.a; const da = Math.atan2(Math.sin(c.a - F.a), Math.cos(c.a - F.a)); F.a += da * Math.min(1, dt * 10);
      F.lean += (Math.max(-0.12, Math.min(0.12, -da * 0.9 * Math.min(1, Math.abs(c.v) / 120))) - F.lean) * Math.min(1, dt * 6); F.g.rotation.set(0, F.a, F.lean, 'YXZ');
      F.g.visible = !chunks || chunks.visAt(x, z); const ph = G.gentle ? .02 : (t * 3.1 + (c.id * 7) % 1) % 1, red = ph < 0.5, nk = NIGHT.value;
      F.r.visible = red || ph > 0.92; F.b.visible = !red || ph < 0.08; F.fs.material.color.set(red ? '#ff2f55' : '#2f6bff'); F.fs.material.opacity = 0.55 + nk * 0.45;
      F.pool.material.color.set(red ? '#ff2f55' : '#2f6bff'); F.pool.material.opacity = 0.18 + nk * 0.5;
      if (F.g.visible && Math.hypot(x - tgt.x, z - tgt.z) < 30) lightAt(x, hRaw(x, z) + 1.4, z, red ? '#ff2f55' : '#2f6bff', 2 + nk * 3, 6); }
    for (const [id, F] of crz) if (!seen.has(id)) { scene.remove(F.g); crz.delete(id); }
  }
  // Neon Tags: a concrete wall with a chalk outline of the unfinished piece; spraying fills it in, and at night it glows
  const tagMap = new Map(), tagTexC = new Map(), _tgc = new T.Color();
  function tagTex(name, cols, outline) {
    const key = name + cols.join() + outline; if (tagTexC.has(key)) return tagTexC.get(key);
    const c = document.createElement('canvas'); c.width = 512; c.height = 256; const x = c.getContext('2d'), fs = name.length > 5 ? 112 : 136;
    x.translate(256, 132); x.transform(1, 0, -0.18, 1, 0, 0); x.rotate(-0.06); x.font = `900 ${fs}px system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
    if (outline) { x.setLineDash([10, 9]); x.lineWidth = 5; x.strokeStyle = 'rgba(255,255,255,.55)'; x.strokeText(name, 0, 0); x.setLineDash([]); x.font = '700 20px system-ui'; x.fillStyle = 'rgba(255,255,255,.45)'; x.fillText('?  ?  ?', 0, 86); }
    else {
      // a soft spray halo, then a thick dark outline, the two-colour fill, a highlight and paint drips
      x.shadowColor = cols[0]; x.shadowBlur = 40; x.lineWidth = 30; x.strokeStyle = 'rgba(20,16,40,.9)'; x.strokeText(name, 0, 0); x.shadowBlur = 0;
      x.lineWidth = 12; x.strokeStyle = cols[1]; x.strokeText(name, 0, 0);
      const g = x.createLinearGradient(0, -fs / 2, 0, fs / 2); g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, cols[0]); g.addColorStop(1, cols[1]); x.fillStyle = g; x.fillText(name, 0, 0);
      x.globalAlpha = 0.5; x.fillStyle = '#fff'; x.save(); x.beginPath(); x.rect(-260, -fs / 2, 520, fs * 0.22); x.clip(); x.fillText(name, 0, 0); x.restore(); x.globalAlpha = 1;
      let sd = name.length * 7; const r = () => ((sd = (sd * 9301 + 49297) % 233280) / 233280);
      for (let k = 0; k < 9; k++) { const dx = (r() - 0.5) * x.measureText(name).width * 0.9, len = 14 + r() * 40; x.fillStyle = cols[r() < 0.5 ? 0 : 1]; x.fillRect(dx - 3, fs * 0.36, 6, len); x.beginPath(); x.arc(dx, fs * 0.36 + len, 4.5, 0, 7); x.fill(); }
      for (let k = 0; k < 4; k++) { const sx = (r() - 0.5) * 420, sy = (r() - 0.5) * 170; x.fillStyle = '#fff'; x.beginPath(); for (let q = 0; q < 8; q++) { const a = q / 8 * 6.283, rr = q % 2 ? 4 : 12; x.lineTo(sx + Math.cos(a) * rr, sy + Math.sin(a) * rr); } x.fill(); }
      x.font = '800 22px system-ui'; x.fillStyle = cols[1]; x.fillText('AOZORA CREW', 150, 92);
    }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; tagTexC.set(key, t); return t;
  }
  const tagWallMat = new T.MeshLambertMaterial({ color: '#a7a9b4' }), tagCapMat = new T.MeshLambertMaterial({ color: '#7c7f8c' }), tagGeo = { wall: new T.BoxGeometry(2.8, 1.55, 0.3), cap: new T.BoxGeometry(2.95, 0.1, 0.4), base: new T.BoxGeometry(2.9, 0.16, 0.38), art: new T.PlaneGeometry(2.6, 1.3) };
  function mkTag(t) {
    const g = new T.Group(), w = new T.Mesh(tagGeo.wall, tagWallMat); w.position.y = 0.775; w.castShadow = w.receiveShadow = true; g.add(w);
    const cap = new T.Mesh(tagGeo.cap, tagCapMat); cap.position.y = 1.58; g.add(cap); const base = new T.Mesh(tagGeo.base, tagCapMat); base.position.y = 0.08; g.add(base);
    const ol = new T.Mesh(tagGeo.art, new T.MeshBasicMaterial({ map: tagTex(t.name, t.col, true), transparent: true, depthWrite: false })); ol.position.set(0, 0.82, 0.156); g.add(ol);
    const art = new T.Mesh(tagGeo.art, new T.MeshBasicMaterial({ map: tagTex(t.name, t.col, false), transparent: true, depthWrite: false, toneMapped: false })); art.position.set(0, 0.82, 0.158); g.add(art);
    const x = t.x, z = t.y; g.position.set(x, hRaw(x, z), z); g.rotation.y = Math.atan2(t.nx, t.ny); scene.add(g); return { g, ol, art };
  }

  // Aetheris. Keep the same masonry for both visits and across retries.
  let westModel;
  function drawWest(t){
    const v=G.west;
    if(!v||G.indoor||Math.hypot(v.x-tgt.x,v.z-tgt.z)>55){
      if(westModel)westModel.visible=false;
      return;
    }
    if(!westModel){westModel=makeWestGate();scene.add(westModel)}
    const z=v.z-2,y=gy(v.x*TS,z*TS);
    westModel.visible=true;
    westModel.position.set(v.x,y,z);
    westModel.userData.pose(v,t,G.gentle);
    lightAt(v.x,y+2,z+1.25,v.active?0xc292ff:0xffc368,2.6,4.2);
  }
  // Classic city Rift.
  let gateFx = null;
  function mkGate(v) {
    const g = new T.Group(), c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
    const rg = x.createRadialGradient(128, 128, 0, 128, 128, 128); rg.addColorStop(0, 'rgba(235,240,255,1)'); rg.addColorStop(0.18, 'rgba(140,170,255,.95)'); rg.addColorStop(0.55, 'rgba(90,70,230,.75)'); rg.addColorStop(0.86, 'rgba(60,30,160,.5)'); rg.addColorStop(1, 'rgba(40,20,120,0)');
    x.fillStyle = rg; x.fillRect(0, 0, 256, 256); x.translate(128, 128);
    for (let arm = 0; arm < 5; arm++) { x.beginPath(); for (let k = 0; k <= 60; k++) { const f = k / 60, a = arm / 5 * Math.PI * 2 + f * 4.2, r = 10 + f * 112; k ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
      x.strokeStyle = arm % 2 ? 'rgba(190,220,255,.55)' : 'rgba(200,150,255,.5)'; x.lineWidth = 7; x.stroke(); }
    const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const mk = (op, sc) => { const m = new T.Mesh(new T.CircleGeometry(2.1, 48), new T.MeshBasicMaterial({ map: tex, transparent: true, opacity: op, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); m.scale.set(sc, sc * 1.45, 1); return m; };
    const a = mk(0.95, 1), b = mk(0.5, 1.12); const ring = new T.Mesh(new T.TorusGeometry(2.15, 0.09, 8, 72), new T.MeshBasicMaterial({ color: '#b9c8ff' })); ring.scale.set(1, 1.45, 1);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#7a6bff', transparent: true, opacity: 0.6, depthWrite: false, blending: T.AdditiveBlending })); halo.scale.set(7, 9, 1);
    const pool = new T.Mesh(new T.CircleGeometry(3.4, 40), new T.MeshBasicMaterial({ map: glowTex, color: '#6a5cff', transparent: true, opacity: 0.55, depthWrite: false, blending: T.AdditiveBlending })); pool.rotation.x = -Math.PI / 2;
    const face = new T.Group(); face.add(a, b, ring, halo); face.position.y = 2.5; g.add(face, pool);
    const motes = []; for (let k = 0; k < 14; k++) { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: k % 2 ? '#9fd0ff' : '#c49aff', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); m.scale.setScalar(0.35); g.add(m); motes.push({ m, a: Math.random() * 6.28, r: 1.5 + Math.random() * 2.2, s: 0.4 + Math.random() * 0.8, h: Math.random() * 6 }); }
    g.position.set(v.x, hRaw(v.x, v.y), v.y); scene.add(g); return { g, face, a, b, ring, halo, pool, motes };
  }
  function gateDraw(dt, t) {
    const v = G.gate; if (!v) { if (gateFx) gateFx.g.visible = false; return; } const d = Math.hypot(v.x - tgt.x, v.y - tgt.z); if (d > 140 && !gateFx) return; if (!gateFx) gateFx = mkGate(v);
    const F = gateFx; F.g.visible = d < 140 && (!chunks || chunks.visAt(v.x, v.y)); if (!F.g.visible) return; const hot = v.hot ? 1 : 0;
    F.face.rotation.y = cam.yaw; F.a.rotation.z = -t * 0.9; F.b.rotation.z = t * 0.5; F.face.position.y = 2.5 + Math.sin(t * 1.3) * 0.1;
    const pulse = 1 + Math.sin(t * 2.2) * 0.04 + hot * Math.sin(t * 9) * 0.05; F.face.scale.setScalar(0.72 * pulse * (1 + hot * 0.15)); F.halo.material.opacity = 0.45 + hot * 0.35 + Math.sin(t * 3) * 0.08; F.pool.material.opacity = 0.4 + hot * 0.3;
    F.ring.material.color.set(hot ? '#ff9ad8' : '#b9c8ff');
    for (const q of F.motes) { q.h += dt * q.s; if (q.h > 5) q.h = 0; q.a += dt * 0.6; q.m.position.set(Math.cos(q.a) * q.r, q.h, Math.sin(q.a) * q.r * 0.5); q.m.material.opacity = Math.sin(q.h / 5 * Math.PI) * 0.9; }
    lightAt(v.x, hRaw(v.x, v.y) + 3, v.y, hot ? '#ff7ad0' : '#7a6bff', 3 + NIGHT.value * 3 + hot * 2, 9);
  }

  // the Aozora Mart interior: built the first time you walk in, shown only while you are inside
  let konFx = null; const konMan = { name: 'Clerk Hana' }, konLook = look3({ hair: 'moss', style: 'long' }, { sword: false, avatar: 5, face: 3, modern: 1, shirt: '#ffffff', coat: '#3a8fd8', trim: '#5fe0c8', legs: '#2a2f3c', boots: '#16181f', cap: null });
  function konDraw(dt, t) {
    const v = G.kon; if (!v) { if (konFx) konFx.g.visible = false; return; } if (!konFx) { konFx = buildKonbini(tm, glowTex); scene.add(konFx.g); }
    const F = konFx; F.front.visible=camera.position.z<v.y+F.H; F.g.visible = true; F.g.position.set(v.x, WL + 0.04, v.y);
    const hx = G.P.x / TS - v.x, hz = G.P.y / TS - v.y, open = Math.abs(hx - 6) < 1.8 && hz > 7.1 ? 1 : 0; F.dk = (F.dk || 0) + (open - (F.dk || 0)) * Math.min(1, dt * 6);
    for (const q of F.doors) q.d.position.x = 6 + q.s * (0.5 + F.dk * 0.95);
    const al = v.alarm > 0 && v.alarm < 25, blink = al && Math.sin(t * 14) > 0; F.alarm.material.opacity = al ? (blink ? 0.9 : 0.15) : 0; F.bulb.material.color.set(blink ? '#ff2f55' : '#5a1020');
    for (let q = 0; q < F.screens.length; q++) F.screens[q].material.color.setHSL(0.47 + ((t * 0.05 + q * 0.31) % 1) * 0.47, 0.7, 0.62);
    const y = WL + 0.04 + 1.95; lightAt(v.x + 3.4, y, v.y + 3.8, al && blink ? '#ff5a7a' : '#fff6ee', 3.2, 9); lightAt(v.x + 9.2, y, v.y + 4.2, al ? '#ff2f55' : '#f2f8ff', 3.0, 8); lightAt(v.x + 4.5, y, v.y + 0.9, '#cfeaff', 2.4, 6);
  }
  function konClerk(dt) {
    const v = G.kon; if (!v) return; const cx = (v.x + v.clerk[0]) * TS, cy = (v.y + v.clerk[1]) * TS, near = Math.hypot(G.P.x - cx, G.P.y - cy) < 5 * TS;
    person(konMan, konLook, cx, cy, near ? Math.atan2(G.P.x - cx, G.P.y - cy) : -Math.PI / 2, dt, { idleYaw: -Math.PI / 2, talk: !!v.say, cast: v.hands, snap: 5, always: true });
  }
  // a Sakura Line station: built the first time you go down, its signs repainted for each stop; the train, the people
  let subFx = null, subName = '', subB1 = '', subB2 = ''; const SUB_TEE = ['#ffffff', '#2a3150', '#ff9ab8', '#8fd3ff', '#c99aff', '#3a4152', '#5fe0c8'];
  const busker = { name: 'Busker' }, buskLook = look3({ hair: 'rose', style: 'spiky' }, { sword: false, avatar: 6, face: 1, modern: 2, shirt: '#2a2f3c', coat: '#5a3ad8', trim: '#ff6ad5', legs: '#2a2f3c', boots: '#f0f0f4', cap: '#1c2030' });
  function subDraw(dt, t) {
    const v = G.sub; if (!v) { if (subFx) { subFx.g.visible = false; subFx.tr.g.visible = false; } return; }
    if (!subFx) { subFx = buildStation(tm, glowTex); subFx.tr = buildTrain(tm, glowTex); scene.add(subFx.g); scene.add(subFx.tr.g); }
    const F = subFx, y0 = WL + 0.04; F.g.visible = true; F.g.position.set(v.x, y0, v.y);
    if (subName !== v.name) { subName = v.name; const tx = nameTex(v.name); for (const m of F.names) { if (m.map) m.map.dispose(); m.map = tx; m.needsUpdate = true; } }
    // the boards: where the next train goes, and when
    const when = v.ph === 'stop' ? 'BOARDING' : v.ph === 'out' ? 'DEPARTED' : v.next <= 5 ? 'ARRIVING' : `${v.next}s`;
    const b1 = `${v.dest}|${when}`; if (b1 !== subB1) { subB1 = b1; paintBoard(F.brd, 'SAKURA LINE', `→ ${v.dest}  ·  3 cars`, when); }
    const b2 = `${v.name}|${when}|${v.paid}`; if (b2 !== subB2) { subB2 = b2; paintBoard(F.brd2, v.name.toUpperCase(), v.paid ? 'GATES OPEN · WALK THROUGH' : 'TAP IN · $4 ANY STOP', when); }
    // the gate flaps fold back for a paid fare; the lane lights go teal
    F.fk = (F.fk || 0) + ((v.paid ? 1 : 0) - (F.fk || 0)) * Math.min(1, dt * 8); for (const f of F.flaps) f.rotation.y = f.userData.s * F.fk * 1.45; for (const l of F.leds) l.material.color.set(v.paid ? '#5fe0c8' : '#ff6ad5');
    // the train
    const TR = F.tr; TR.g.visible = v.ph !== 'away'; TR.g.position.set(v.x + v.tx, y0, v.y + 1.15);
    for (const d of TR.doors) d.lf.position.x = d.x + d.s * v.dk * 0.56;
    const run = v.ph === 'in' || v.ph === 'out'; for (const sp of TR.glow) sp.material.opacity = run ? 0.85 : 0.35;
    const hx = v.x + v.tx + (v.ph === 'out' ? -12 : 12); if (run && hx > v.x - 2 && hx < v.x + 26) lightAt(hx, y0 + 0.6, v.y + 1.2, '#dff2ff', 4, 9);
    lightAt(v.x + 6, y0 + 2.6, v.y + 4.6, '#f2f8ff', 3.0, 11); lightAt(v.x + 18, y0 + 2.6, v.y + 4.6, '#f2f8ff', 3.0, 11); lightAt(v.x + 12, y0 + 2.6, v.y + 9.2, '#fff0f8', 2.6, 9);
  }
  function subFolk(dt) {
    const v = G.sub; if (!v) return; const P = G.P;
    for (const c of v.folk) { const k = c.name.length + (c.look.hair || '').length; person(c, look3(c.look, { sword: false, avatar: 1 + k % 6, face: k % 5, modern: 1 + k % 4, shirt: SUB_TEE[k % SUB_TEE.length], boots: '#f0f0f4' }), c.x, c.y, c.mode === 'wait' ? Math.PI : null, dt, { always: true, talk: c.mode === 'wait' && c.phone, snap: 4 }); }
    const b = v.busk, bx = b.x * TS, by = b.y * TS, near = Math.hypot(P.x - bx, P.y - by) < 4 * TS;
    const c = person(busker, buskLook, bx, by, near ? Math.atan2(P.x - bx, P.y - by) : Math.PI * 0.85, dt, { always: true, talk: true, dance: b.tip, snap: 4 });
    if (c && !c.guitar) { const gt = new T.Group(), wood = tm('#c98a5a'), dk = tm('#2a1f2e'); const bd = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), wood); bd.scale.set(1, 1.25, 0.35); gt.add(bd); const bd2 = new T.Mesh(new T.SphereGeometry(0.15, 12, 8), wood); bd2.scale.set(1, 1, 0.35); bd2.position.y = 0.24; gt.add(bd2);
      const hole = new T.Mesh(new T.CircleGeometry(0.06, 12), dk); hole.position.set(0, 0.1, 0.075); gt.add(hole); const nk = new T.Mesh(new T.BoxGeometry(0.06, 0.62, 0.04), dk); nk.position.y = 0.66; gt.add(nk); gt.position.set(0.05, 1.0, 0.24); gt.rotation.z = -1.0; c.ch.root.add(gt); c.guitar = gt; }
  }
  // your place: built the first time you go home; the window shows the skyline by day or night, the TV plays the news
  let homeFx = null, homeTvT = 0, homeTvOn = null;
  function homeDraw(dt, t) {
    const v = G.home; if (!v) { if (homeFx) homeFx.g.visible = false; return; } if (!homeFx) { homeFx = buildHome(tm, glowTex); scene.add(homeFx.g); }
    const F = homeFx, y0 = WL + 0.04, nk = NIGHT.value; F.g.visible = true; F.g.position.set(v.x, y0, v.y);
    const want = nk > 0.5 ? F.nightT : F.dayT; if (F.view.material.map !== want) { F.view.material.map = want; F.view.material.needsUpdate = true; }
    if (v.tv !== homeTvOn || (v.tv && (homeTvT -= dt) <= 0)) { homeTvOn = v.tv; homeTvT = 0.08; paintTv(F.tvTex, t, v.tv); }
    F.deskKit(G.P.stats.kitbag);
    F.lap.visible = !!v.laptop; F.mon.material.color.set(v.laptop ? '#5fe0c8' : '#2a3150');
    for (let i = 0; i < F.trophies.length; i++) F.trophies[i].visible = i < Math.min(12, Math.ceil(v.feats / 2));
    { F.water.visible = !!v.shower; if (v.shower) F.water.children.forEach(d => { const [ox, oz, ph] = d.userData.o, k = (t * 2.6 + ph) % 1; d.position.set(ox, 1.95 - k * 1.9, oz); });
      const hot = v.shower ? 1 : v.cook ? 0.7 : 0; F.steamK = (F.steamK || 0) + (hot - (F.steamK || 0)) * Math.min(1, dt * 2); const sk = F.steamK, sx = v.shower ? 2.2 : 3.15, sy = v.shower ? 1.55 : 1.0, sz = v.shower ? 0.7 : 8.42;
      F.steam.forEach(sp => { const k = (t * 0.35 + sp.userData.o) % 1; sp.visible = sk > 0.02; sp.position.set(sx + Math.sin(k * 6 + sp.userData.o * 9) * 0.25, sy + k * (v.shower ? 1.4 : 0.9), sz + Math.cos(k * 5 + sp.userData.o * 7) * 0.2); sp.scale.setScalar(0.35 + k * 0.7); sp.material.opacity = sk * (v.shower ? 0.2 : 0.3) * Math.sin(k * Math.PI); });
      F.hob.material.opacity = v.cook ? 0.75 + Math.sin(t * 9) * 0.15 : 0; F.pan.position.y = 0.97 + (v.cook ? Math.abs(Math.sin(t * 7)) * 0.03 : 0); F.pan.rotation.y = v.cook ? Math.sin(t * 5) * 0.15 : 0;
      const e = v.eat; F.plate.visible = !!e; if (e) { F.plate.position.set(e.x - v.x, 0.78, e.y - v.y); const fd = F.plate.userData.food; fd.material.color.set(e.col); fd.scale.set(1 - e.k * 0.6, 0.6 * (1 - e.k * 0.8) + 0.02, 1 - e.k * 0.6); } }
    if (v.cook) lightAt(v.x + 3.15, y0 + 1.2, v.y + 8.2, '#ff6a8a', 1.4 + Math.sin(t * 9) * 0.3, 3.5);
    lightAt(v.x + 11, y0 + 2.0, v.y + 3.0, '#fff0e6', 2.8 + nk, 9); lightAt(v.x + 4, y0 + 2.0, v.y + 5.5, '#fff6ee', 2.6 + nk, 9); if (v.tv) lightAt(v.x + 13.2, y0 + 1.1, v.y + 5.3, '#8fa8ff', 2, 5); else lightAt(v.x + 6.4, y0 + 1.6, v.y + 0.8, nk > 0.5 ? '#b57aff' : '#dff2ff', 2.2, 7);
  }
  // Display one interior and keep at most one nearby room ready.
  let roomFx = null; const roomMen = new Map();
  const rooms = roomCache(v => buildRoom(v.L,tm,glowTex,v.title), scene);
  // Neighbouring homes can share a title but have different furniture footprints.
  function roomKeyOf(v){
    const key=v.key+(v.L.village?'|'+v.L.lodging:'')+(v.L.kiln?'|kiln':'')+(v.L.shelterLamps!=null?'|lamps'+v.L.shelterLamps:'')+'|'+(v.title||'')+(v.L.morningTea?(v.L.morningTea.cloth?'|morningCloth':'|morningTea')+(v.L.morningTea.places?'|rim':''):v.L.firstMeal?'|firstMeal'+(v.L.studySketch?v.L.deskGift||'notes':''):v.L.sendoff?'|sendoff':v.L.house?.lastSeal||v.L.house?.family&&v.L.house.alarm?'|breach':v.L.house?.recovery?'|guests':v.L.alone?'|winter':'');
    return key;
  }
  // Only one pending build. If the player turns away or enters before
  // idle time, discard the request. Entry always has a synchronous fallback.
  let aheadView=null,buildPending=false;
  function prepareRoom(){
    buildPending=false;
    const v=aheadView;
    if(!v||G.room||G.roomSoon!==v)return;
    const ready=rooms.prepare(roomKeyOf(v),v);
    // Only a newly built destination needs its materials linked. Use the
    // approach's idle slot and never retain a second reference to the room.
    if(ready&&(v.L.lodging!=null||v.L.chapter)&&!compiling&&!R.getContext().isContextLost()){
      const prev=R.getRenderTarget();
      try{
        R.setRenderTarget(post?.on?post.main:null);
        R.compile(ready,camera,scene);
      }catch(error){
        console.warn('Room preparation deferred to entry',error);
      }finally{R.setRenderTarget(prev)}
    }
  }
  function roomAhead(){
    const v=G.roomSoon;
    if(v===aheadView)return;
    aheadView=v;
    if(!v||buildPending)return;
    buildPending=true;
    if(globalThis.requestIdleCallback)requestIdleCallback(prepareRoom,{timeout:180});
    else setTimeout(prepareRoom,0);
  }
  const keepsakeOrigin=new T.Vector3();
  function winterPlace(){
    const f=G.P.stats.lostForest;
    return winterCottage(f) ? f : null;
  }
  const unfilledTea={i:0,lv:[0,0],turned:true,older:true};
  function roomDraw(dt, t) {
    const v = G.room;
    if (!v) {
      // From the forest, the windows and door look into the real furnished room.
      const home=G.homeView;
      if(!home){ if (roomFx) roomFx.g.visible = false; roomAhead(); return; }
      aheadView=null;
      roomFx=rooms.show(roomKeyOf(home),home);
      roomFx.g.visible=true;roomFx.g.position.set(home.x,cottageY(),home.y);
      if(roomFx.g.userData.innerRoof)roomFx.g.userData.innerRoof.visible=false;
      if(roomFx.g.userData.birchBackdrop)roomFx.g.userData.birchBackdrop.visible=false;
      roomFx.g.userData.houseTime?.(G.clock,G.P.stats.lostForest);
      return;
    }
    aheadView=null;
    roomFx=rooms.show(roomKeyOf(v),v);
    if(roomFx.g.userData.innerRoof)roomFx.g.userData.innerRoof.visible=true;
    if(roomFx.g.userData.birchBackdrop)roomFx.g.userData.birchBackdrop.visible=true;
    if(roomFx.footstool)roomFx.footstool.visible=false;
    if(roomFx.careProp)roomFx.careProp.visible=false;
    const F = roomFx, y0 = roomY(v), L = v.L; F.g.visible = true; F.g.position.set(v.x, y0, v.y);
    F.g.userData.houseTime?.(G.clock,G.P.stats.lostForest);
    F.sky?.(G.clock.night||!!L.house?.alarm, G.clock.rain);
    for (let q = 0; q < F.screens.length; q++) F.screens[q].material.color.setHSL(0.47 + ((t * 0.04 + q * 0.27) % 1) * 0.47, 0.55, L.dark ? 0.6 : 0.7); // cyan through blue and violet to pink, never yellow
    if(L.house&&F.g.userData.keepsakes){
      for(const prop of F.g.userData.keepsakes){
        const source=prop.userData.source;
        prop.visible=source?!(L.house.mem[source]>=2):L.house.mem[prop.name]===3;
        // The meal page already lays the sixth spoon.
        if(prop.name==='spoon'&&L.firstMeal&&L.studySketch)prop.visible=false;
      }
    }
    { /* supper at seven: the kettle and the two cups the boy pours, on the bench between them */
      const tea=L.morningTea||frameChild?.tea||(collegeShot?.action==='dough'?unfilledTea:null);
      if(tea&&!F.teaSet){
        const g=new T.Group(),lam=c=>new T.MeshLambertMaterial({color:c}),cups=[];
        // Leave room for the spoon on the turntable. At dawn the cups
        // belong on their original saucers on the bare table.
        for(const [cx,cz] of tea.places||[[4.36,4.84],L.morningTea?[4.43,5.19]:[4.32,5.14]]){
          // Paint the fill line into the glaze, with no overlay or extra draw.
          const porcelain=new T.CylinderGeometry(.085,.062,.13,16,4,true);
          const rim=porcelain.attributes.position,glaze=[],blue=new T.Color(0x285979);
          const rows=[.065,.038,.032,.024,-.065];
          for(let row=0;row<=4;row++){
            const y=rows[row];
            for(let j=0;j<=16;j++){
              const n=row*17+j,r=.062+.023*(y+.065)/.13,a=j*Math.PI/8;
              const lip=!cups.length&&(j===0||j===16);
              rim.setXYZ(n,r*Math.sin(a),lip&&row===0 ? .044 : y,r*Math.cos(a));
              if(row===2)glaze.push(blue.r,blue.g,blue.b);else glaze.push(1,1,1);
            }
          }
          porcelain.setAttribute('color',new T.Float32BufferAttribute(glaze,3));
          porcelain.computeVertexNormals();
          const wall=new T.Mesh(porcelain,new T.MeshLambertMaterial({color:0xe9e3d8,vertexColors:true,side:T.DoubleSide}));
          wall.name=cups.length?'Your cup':'Elias’s cup';wall.position.set(cx,.895,cz);
          const foot=new T.Mesh(new T.CylinderGeometry(.062,.062,.012,16),lam(0xcfc8bc));foot.position.set(cx,.836,cz);
          const liq=new T.Mesh(new T.CylinderGeometry(.08,.08,.004,16),new T.MeshLambertMaterial({color:0x6f8450,emissive:0x1c2412}));liq.position.set(cx,.84,cz);
          g.add(wall,foot,liq);cups.push({cx,cz,liq,wall});
        }
        const pot=new T.Group(),iron=lam(0x2b2832);
        const body=new T.Mesh(new T.SphereGeometry(.12,14,10),iron);body.scale.y=.78;
        const lid=new T.Mesh(new T.CylinderGeometry(.05,.07,.03,12),lam(0x3a3642));lid.position.y=.095;
        const spout=new T.Mesh(new T.CylinderGeometry(.014,.026,.17,8),iron);spout.position.set(.15,.03,0);spout.rotation.z=-1.05;
        const handle=new T.Mesh(new T.TorusGeometry(.085,.011,6,14,Math.PI),lam(0x5a4632));handle.position.y=.09;
        pot.add(body,lid,spout,handle);
        // Show the handle and spout in profile from the end of the table.
        if(L.morningTea)pot.rotation.y=1.12;
        pot.name='Tea kettle';
        // Point on the mouth in the unrotated kettle's local coordinates.
        const mouth=new T.Vector3(0,.085,0).applyQuaternion(spout.quaternion).add(spout.position);
        const stream=new T.Mesh(new T.CylinderGeometry(.007,.009,1,6).translate(0,-.5,0),new T.MeshBasicMaterial({color:0x9bb06c,transparent:true,opacity:.85}));
        // Both cups share one translucent mesh. Reveal the second wisp only
        // when that cup has tea. No texture, particle system or frame allocations.
        const mist=new T.BufferGeometry(),verts=[],colors=[];
        for(const cup of cups){
          for(let i=0;i<10;i++){
            for(const corner of [0,1,2,2,1,3]){
              const h=(i+(corner>>1))*.1;
              const offset=.022*Math.sin(h*7)+((corner&1)-.5)*(.012+.02*h);
              // The morning shot looks down the length of the table.
              // Face the wisps across it so they don't disappear edge-on.
              if(L.morningTea)verts.push(cup.cx,.96+h*.22,cup.cz+offset);
              else verts.push(cup.cx+offset,.96+h*.19,cup.cz);
              colors.push(1,.92,.8,(L.morningTea ? .28 : .16)*(1-h));
            }
          }
        }
        mist.setAttribute('position',new T.Float32BufferAttribute(verts,3));
        mist.setAttribute('color',new T.Float32BufferAttribute(colors,4));
        const steam=new T.Mesh(mist,new T.MeshBasicMaterial({transparent:true,vertexColors:true,depthWrite:false,side:T.DoubleSide}));
        steam.material.forceSinglePass=true;
        g.add(steam);
        const dish=new T.Group();
        const saucer=new T.Mesh(new T.CylinderGeometry(.103,.074,.024,16),lam(0x774031));
        const slice=new T.Mesh(new T.CylinderGeometry(.067,.066,.026,14),lam(0xffdfa0));
        slice.position.y=.024;dish.add(saucer,slice);
        stream.name='Tea stream';
        g.add(dish,pot,stream);g.position.y=L.morningTea ? .002 : .079; /* saucers at .832 or childhood board at .909 */F.g.add(g);F.teaSet={g,cups,pot,mouth,stream,dish,steam,lift:0,tilt:0};
      }
      if(F.teaSet){
        const S=F.teaSet;S.g.visible=!!tea;
        if(!tea){S.active=false;if(S.cloth)S.cloth.visible=false}
        if(tea){
          const c=S.cups[tea.i?1:0],k=L.morningTea?1:Math.min(1,dt*6);
          // Move the supper key to the working side of the table for the handoff.
          if(collegeShot?.action==='stoolWedge')lightAt(v.x+7.3,y0+1.72,v.y+4.06,'#ffdfb9',3.3,4.2);
          else if(L.morningTea){
            const guest=L.house.people[0];
            lightAt(v.x+(guest?guest.x-.58:4.5),y0+2.12,v.y+(guest?guest.z+.97:4.7),'#ffdfc3',3.25,5.1);
          }else lightAt(v.x+4.5,y0+2.05,v.y+5.5,'#ffe2cf',2.6,4.2);
          S.cups.forEach((q,n)=>{const v=Math.min(1,tea.lv[n]||0);q.liq.visible=v>.01;q.liq.position.y=.842+.112*v;q.liq.scale.setScalar(.8+.2*v)});
          S.steam.visible=tea.lv[0]>.15;
          if(S.steam.visible){
            S.steam.geometry.setDrawRange(0,tea.lv[1]>.15?120:60);
            S.steam.position.x=G.gentle?0:.014*Math.sin(t*2);
            S.steam.position.y=G.gentle?0:.009*Math.sin(t*3);
          }
          const ease=G.gentle||!S.active?1:k;
          S.active=true;
          const cup=S.cups[0].wall;
          // The child's hand owns the angle until the cut to Lily.
          if(!tea.places||L.house.people.length)cup.rotation.y+=((tea.turned?Math.PI/2:Math.PI)-cup.rotation.y)*ease;
          S.dish.position.z+=((tea.older||!tea.shared?5.12:4.87)-S.dish.position.z)*ease;
          S.dish.position.x=4.62;S.dish.position.y=.843;
          S.dish.visible=!tea.older||tea.shared;
          if(S.wool&&!tea.cord)S.wool.strands.visible=S.wool.knots[0].visible=S.wool.knots[1].visible=false;
          if(tea.bird&&!S.cloth){
            const linen=S.cloth=supperCloth();
            linen.position.set(4.77,.829,4.4);
            linen.scale.set(2.3,1.25,2.3);
            F.g.add(linen);
          }
          if(S.cloth)S.cloth.visible=!!tea.bird;
          // Lift from a clear spot on the board only while pouring. Follow
          // the rotated spout, even during a quick release or a second pour.
          const pouring=tea.held&&!tea.served;
          const speed=G.gentle?1:Math.min(1,dt*14);
          S.lift+=((pouring?1:0)-S.lift)*speed;
          if(S.lift<.001)S.lift=0;
          if(pouring)S.target=c;
          const target=S.target||c;
          S.tilt=.84*T.MathUtils.smoothstep(S.lift,.42,1);
          const slide=T.MathUtils.smoothstep(S.lift,.22,.9);
          S.pot.position.set(3.81+(target.cx-.224-3.81)*slide,.925+.25*S.lift,5.03+(target.cz-5.03)*slide);
          S.pot.rotation.z=-S.tilt;
          S.stream.visible=pouring&&S.lift>.87;
          if(S.stream.visible){
            const cos=Math.cos(S.tilt),sin=Math.sin(S.tilt);
            const dx=S.mouth.x*cos+S.mouth.y*sin,dy=S.mouth.y*cos-S.mouth.x*sin;
            const top=S.pot.position.y+dy,bot=c.liq.position.y;
            S.stream.position.set(S.pot.position.x+dx,top,S.pot.position.z);
            S.stream.scale.set(1+.3*Math.sin(t*23),Math.max(.02,top-bot),1);
          }
        }
      }
    }
    restWedge(F,L.morningTea?.stool?'morning':frameChild?.tea?.wedge?'supper':null);
    const places=F.g.userData.supperSpoons;
    if(places)places.visible=!!L.house?.supper&&G.P.stats.lostForest?.mode!=='hardcore';
    if(L.house)F.g.userData.bowlTick?.(dt,L.house.mem,G.gentle);
    const crack=F.g.userData.crack;
    if(crack){
      const close=L.house?.sealPose?.close||0;
      crack.visible=!!L.house?.alarm&&close<1;
      // Contract the fissure about the seal, not the room origin.
      crack.scale.set(1-close,1,1-close);
      crack.position.set(6.94*close,0,4.32*close);
      if(crack.visible)crack.userData.tick?.(t,G.gentle);
    }
    if(F.g.userData.fire)F.g.userData.fire.value=G.gentle?0:t*4.2;
    if(L.chapter==='keeperHome'){
      F.g.userData.readKeepsake?.(collegeShot,G.gentle,winterPlace());
      const pulse=G.gentle?1:1+.048*Math.sin(t*7.2)+.031*Math.sin(t*4.1);
      const seal=L.house?.sealPose;
      const last=seal&&L.house.lastSeal;
      const dim=last?T.MathUtils.smoothstep(L.house.time,3.31,4.67):0;
      const fx=F.g.userData;
      if(last&&!fx.sealTick)fx.sealTick=fx.stageSeal?.();
      if(fx.sealTick){
        fx.sealTick(L.house,G.gentle);
        if(fx.flame){
          const height=last?1+.24*seal.breath-dim:1;
          fx.flame.visible=height>.035;
          fx.flame.scale.y=height;
          fx.flame.position.y=.234+.56*height;
        }
      }
      // The north windows follow the season on ordinary visits. Keep the
      // storm, alarm and last vigil on their own clock even on a daytime save.
      const sky=G.clock, hour=solarTime(sky.t,sky.lightSeason);
      const day=L.house?.alarm||last||G.storm?0:T.MathUtils.smoothstep(Math.min(hour-.04,.64-hour),-.02,.105);
      const clear=sky.blizzard?.18:1-.76*(sky.intensity||0);
      const sunlit=day*(.35+.65*clear);
      fx.air?.(t,G.gentle,sunlit,clear,dim);
      hemi.color.set(0x8585a1).lerp(colOf('#a6c3e1'),sunlit);
      hemi.groundColor.set(0x754d39).lerp(colOf('#98715c'),sunlit);
      hemi.intensity=1.22+.16*sunlit;sun.intensity=.26+.21*sunlit;sun.color.set(0xffd9bf);
      lightAt(v.x+7,y0+1.15,v.y+2.33,'#ff8a3c',7.4*pulse*(1-dim),7.6);
      lightAt(v.x+9.77,y0+1.84,v.y+1.46,'#8ebaff',1.92+dim*3.36+2.54*sunlit,5.7);
      if(L.house?.alarm){
        const stable=L.house.mem.thread===3;
        // The kneeling keeper leans into the seal. Cast the glow up
        // from the boards instead of putting a point light inside his head.
        if(L.house.farewellTime>0)lightAt(v.x+6.8,y0+.12,v.y+4.95,'#ffd49b',1.42,4.5);
        else if(last)lightAt(v.x+7.39,y0+.13,v.y+5.1,'#ffbe78',1.03+1.4*seal.breath-.87*seal.close,4.5);
        else lightAt(v.x+6.94,y0+.54,v.y+4.32,stable?'#ffd48f':'#b4a4ff',stable?3.6:4.1*pulse,5);
      }else lightAt(v.x+6.8,y0+2.3,v.y+6.57,'#ffc898',3.8,8.5);
      lightAt(v.x+4,y0+1.93,v.y+1.33,'#8ebaff',1.76+2.54*sunlit,5.6);
      lightAt(v.x+4.27,y0+1.43,v.y+5.32,'#ffb35e',2.1*pulse,4.2);
      return;
    }
    // The vigil can start at any hour or resume on the breakfast page.
    // Match the light to the page without touching the saved world clock.
    if(collegeShot?.action==='supper'){
      hemi.color.set(0xc4c6df);hemi.groundColor.set(0x966c6d);hemi.intensity=1.12;
      sun.color.set(0xffdeaa);sun.intensity=.32;
      for(const offset of [-1.06,1.06])
        lightAt(v.x+7+offset,y0+1.44,v.y+5.04,'#ffbb79',1.86,4.3);
      lightAt(v.x+7,y0+2.23,v.y+2.85,'#97caff',2.78,6);
    }else if(collegeShot?.action==='winterCare'){
      const dawn=collegeShot.id==='crust',clinic=collegeShot.id==='remedy';
      hemi.color.set(dawn?0xffefda:0xb6c6e8);
      hemi.groundColor.set(dawn?0xb59481:0x806675);
      hemi.intensity=dawn?1.5:1.03;
      sun.color.set(dawn?0xffdda1:0xd4e0ff);
      sun.intensity=dawn?.72:.27;
      const fx=v.x+(clinic||dawn?7:3.12),fz=v.y+(dawn?6.48:2.38);
      lightAt(fx-1.25,y0+1.94,fz+.76,'#ffce9a',dawn?3.4:2.1,5);
      lightAt(fx+.94,y0+1.93,fz-.58,clinic?'#b9efff':'#ffb063',dawn?4.3:2.45,5);
      lightAt(fx+1.7,y0+2.1,fz+1.56,'#b4cdff',1.45,6);
    }else if(L.campus){
      lightAt(v.x+4,y0+2.3,v.y+4.8,'#a6baff',2.6,8);
      lightAt(v.x+7,y0+2.2,v.y+5.1,L.chapter==='wardLab'?'#ffc18a':'#ffac78',3.4,6);
      lightAt(v.x+11,y0+2.6,v.y+2,'#899bd7',1.9,8);
    }else{
    const warm = L.dark ? '#c99aff' : '#fff6ee'; lightAt(v.x + 3.5, y0 + 2.3, v.y + 3.5, warm, L.dark ? 2.4 : 3.0, 9); lightAt(v.x + 10.5, y0 + 2.3, v.y + 3.5, L.dark ? '#5fe0c8' : '#f2f8ff', L.dark ? 2.4 : 3.0, 9); lightAt(v.x + 7, y0 + 2.3, v.y + 7.5, warm, 2.6, 9);
    }
    if (F.tick && (F.tvT = (F.tvT || 0) + dt) > 0.25) { F.tvT = 0; F.tick(t); } // the TVs play
    for (const [x, y, z, c] of F.glows.slice(0, 2)) lightAt(v.x + x, y0 + y, v.y + z, c, 1.8, 5);
    for (const m of F.spin) {
      if(m.userData.bearings&&L.house?.college)m.userData.bearings(L.house.college,dt,G.gentle);
      else m.rotation.y += dt * (L.chapter?(G.gentle?0:.39):2.2);
    } // the club: the disco ball and the decks turn, the floor tiles pulse to the beat, coloured beams sweep
    if (F.floorT.length) { const beat = Math.floor(t * 2.2); for(const pulse of F.floorT)pulse(beat);
      for (let q = 0; q < 2; q++) { const a = t * 1.3 + q * Math.PI; lightAt(v.x + 7 + Math.cos(a) * 2.4, y0 + 2.0, v.y + 5.2 + Math.sin(a) * 1.6, q ? '#ff6ad5' : '#5fe0c8', 3.2, 6); } }
  }
  // a rooftop rescue: the cat up on the roof (or in your arms), and the kid waiting on the street
  function rescueDraw(dt, t) {
    const v = G.rescue; if (!v) return; const P = G.P, mk = () => FAUNA.cat(v.col[0], v.col[1], v.col[2]);
    if (!v.kidE.look) v.kidE.look = look3(v.look, { sword: false, avatar: 3, face: 2, modern: 1, shirt: '#ffffff', boots: '#f0f0f4' });
    person(v.kidE, v.kidE.look, v.kid.x, v.kid.y, Math.atan2(P.x - v.kid.x, P.y - v.kid.y), dt, { always: true, talk: !v.carry, snap: 5 });
    if (!v.carry) beast(v.catE, mk, v.cat.x, v.cat.y, dt, t, { scale: 0.5, lift: v.h, sky: true });
    else { const a = P.angle + Math.PI / 2, fx = P.x + Math.cos(a) * 3.2, fy = P.y + Math.sin(a) * 3.2; beast(v.catE, mk, fx, fy, dt, t, { scale: 0.36, lift: (P.pk ? P.pk.alt : 0) + 0.98, sky: true, yaw: Math.PI / 2 - P.angle }); } // riding on your shoulder
  }
  let touchFx=null,touchClerk=null,posing=false;
  function roomFolk(dt) {
    touchClerk=null;
    const v = G.room; if (!v) return; const P = G.P;
    v.L.people.forEach(([n, x, y, yaw, l, o], i) => { const id = (v.L.kiln?'kiln:':'') + v.key + i + n; let e = roomMen.get(id); if (!e) { const { dance, ...oo } = o || {}; e = { name: n, look: look3(l, { sword: false, avatar: 1 + (n.length + i) % 6, face: (n.length + i) % 5, modern: 1 + (n.length % 4), boots: '#2a2f3c', ...oo }) }; roomMen.set(id, e); }
      const held=!i&&G.touch?.kind==='proof'&&v.L.press?G.touch:null;
      if(held){const c=clerkAt(held),face=c.facing;touchClerk=person(e,e.look,(v.x+c.x)*TS,(v.y+c.z)*TS,face?Math.atan2(face.x,face.z):null,dt,{always:true,unarmedScene:true,snap:9}).ch;return}
      const px = (v.x + x) * TS, py = (v.y + y) * TS, dn = !!(o && o.dance), near = !dn && Math.hypot(P.x - px, P.y - py) < 3.2 * TS;
      const sale=!i&&v.L.press&&G.purchase?.n===v.L?G.purchase:null;
      const seller=person(e, e.look, px, py, near ? Math.atan2(P.x - px, P.y - py) : yaw + (dn ? Math.sin(G.time * 0.8 + i) * 0.5 : 0), dt, { idleYaw: yaw, talk: v.say === n + x, dance: dn, snap: 5, always: true });
      if(sale)(coins??=coinCount(scene)).show(seller?.ch,G.time-sale.from,sale.until-G.time,G.gentle,true);
    });
  }
  // your own things: a book bag on your back, and an umbrella over you in the rain
  const gearM = new Map(); let umb = null;
  // head gear from the shop: a cap, beanie or bucket hat, shades, headphones, fixed to the model's head bone
  const sameWear=(a,b)=>a===b||!!a&&!!b&&a.length===b.length&&a.every((v,i)=>v===b[i]);
  function headGear(me,gr) {
    const sk = {head:me.ch.bones['DEF-head'],headK:me.ch.face.quaternion}, ready = !!(sk.head && sk.headK), was = me.hgWear;
    // Runs every frame and the shop hands out fresh arrays, so compare their values.
    if (was && was.ready === ready && sameWear(was.hat,gr.hat) && sameWear(was.shades,gr.shades) && sameWear(was.phones,gr.phones) && (!me.hg || me.hg.parent === sk.head)) return;
    if (me.hg && me.hg.parent) me.hg.parent.remove(me.hg); me.hg = null; me.hgWear = { ready, hat: gr.hat, shades: gr.shades, phones: gr.phones }; if (!ready || (!gr.hat && !gr.shades && !gr.phones)) return;
    const g = new T.Group(); g.quaternion.copy(sk.headK); g.scale.setScalar(1.65); g.position.y=.11; const L = c => new T.MeshToonMaterial({ color: c, gradientMap: GRAD }), add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; };
    if (gr.hat) { const [kind, c, a] = gr.hat;
      if (kind === 'cap') { const d = add(new T.SphereGeometry(0.138, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), L(c), 0, 0.1, -0.01); d.scale.set(1, 0.86, 1.08); const br = add(new T.CylinderGeometry(0.12, 0.12, 0.014, 18, 1, false, -Math.PI / 2, Math.PI), L(c), 0, 0.104, 0.085); br.scale.set(1, 1, 1.15); add(new T.SphereGeometry(0.016, 8, 6), L(a), 0, 0.218, -0.01); add(new T.TorusGeometry(0.137, 0.008, 6, 24).rotateX(Math.PI / 2), L(a), 0, 0.104, -0.01); }
      else if (kind === 'beanie') { const d = add(new T.SphereGeometry(0.138, 18, 12, 0, Math.PI * 2, 0, Math.PI / 1.9), L(c), 0, 0.09, -0.01); d.scale.set(1, 0.95, 1.05); const rim = add(new T.TorusGeometry(0.134, 0.02, 8, 22), L(a), 0, 0.09, -0.01); rim.rotation.x = Math.PI / 2; add(new T.SphereGeometry(0.03, 10, 8), L(a), 0, 0.225, -0.01); }
      else { add(new T.CylinderGeometry(0.12, 0.136, 0.1, 18, 1, true), new T.MeshToonMaterial({ color: c, gradientMap: GRAD, side: T.DoubleSide }), 0, 0.15, 0); add(new T.CircleGeometry(0.12, 18).rotateX(-Math.PI / 2), L(c), 0, 0.2, 0); add(new T.CylinderGeometry(0.2, 0.2, 0.008, 22), L(a), 0, 0.1, 0); } }
    if (gr.shades) { const [, c, a] = gr.shades, lens = new T.MeshBasicMaterial({ color: c }), fr = L(a);
      for (const sx of [-1, 1]) { add(new T.BoxGeometry(0.048, 0.032, 0.008), lens, sx * 0.034, 0.062, 0.1); add(new T.BoxGeometry(0.008, 0.008, 0.09), fr, sx * 0.068, 0.068, 0.058); }
      add(new T.BoxGeometry(0.03, 0.006, 0.006), fr, 0, 0.072, 0.102); }
    if (gr.phones) { const [, c, a] = gr.phones, band = add(new T.TorusGeometry(0.118, 0.011, 8, 24, Math.PI), L(c), 0, 0.06, 0); band.rotation.z = 0;
      for (const sx of [-1, 1]) { const cup = add(new T.CylinderGeometry(0.038, 0.038, 0.03, 16), L(c), sx * 0.118, 0.055, 0); cup.rotation.z = Math.PI / 2; const glow = add(new T.CylinderGeometry(0.026, 0.026, 0.032, 14), new T.MeshBasicMaterial({ color: a }), sx * 0.122, 0.055, 0); glow.rotation.z = Math.PI / 2; } }
    sk.head.add(g); me.hg = g;
  }
  const drawGroundItems=groundItems(scene,G,TS,(x,y)=>gy(x,y)+
    (clearing.visible?clearing.userData.soleHeight?.(x/TS,y/TS)||0:0),inShot,WL+.04,car=>props.get(car));
  const outfit=accessories(),sport=sports(scene,G,TS,gy,camera);
  api.playBall=sport.launch;
  const lookPoint=new T.Vector3(),heroLook=new T.Vector3(),saleLook=new T.Vector3();
  let coins,noticedGear,noticedFrame=-1;
  function noticeGear(mind,known){
    if(mind.gaze&&noticedFrame!==frame){noticedGear=G.heroGear;noticedFrame=frame}
    return regard(mind,G.time,mind.gaze?noticedGear:null,known);
  }
  // Standing idle, the hero glances at whoever is closest and holds on them until they wander off.
  let glance=null;
  function passerby(hx,hz){
    const me=chars.get(G.P);
    if(glance&&(glance.seen<frame-2||!glance.ch.root.visible||Math.hypot(glance.ch.root.position.x-hx,glance.ch.root.position.z-hz)>3.6))glance=null;
    if(!glance){
      let best=2.7;
      for(const c of chars.values()){
        if(c===me||c.seen<frame-2||!c.ch.root.visible)continue;
        const away=Math.hypot(c.ch.root.position.x-hx,c.ch.root.position.z-hz);
        if(away>.45&&away<best){best=away;glance=c}
      }
    }
    if(!glance)return null;
    const r=glance.ch.root;
    return heroLook.set(r.position.x,r.position.y+1.5*r.scale.y,r.position.z);
  }
  const barEnd=new T.Vector3(),barHub=new T.Vector3(),barAxis=new T.Vector3(),barPole=new T.Vector3(),barTurn=new T.Quaternion();
  const tollPose={work:'firstToll'};
  const rainPose={work:'rainshade'};
  function gearDraw(me,gr) {
    outfit(me,G.P.stats.kitbag);
    headGear(me,gr);
    const root = me.ch.root; let b = gearM.get('bag');
    if (gr.bag && (!b || b.userData.c !== gr.bag)) { if (b) root.remove(b); b = new T.Group(); b.userData.c = gr.bag; const m = tm(gr.bag), acc = tm(gr.bag === '#2a3150' ? '#ff6ad5' : '#2a3150');
      const body = new T.Mesh(new T.BoxGeometry(0.34, 0.4, 0.15), m); body.castShadow = true; b.add(body); const lid = new T.Mesh(new T.CylinderGeometry(0.17, 0.17, 0.15, 14, 1, false, 0, Math.PI), m); lid.rotation.z = Math.PI / 2; lid.rotation.y = Math.PI / 2; lid.position.y = 0.2; b.add(lid);
      const pk = new T.Mesh(new T.BoxGeometry(0.24, 0.15, 0.06), acc); pk.position.set(0, -0.08, -0.1); b.add(pk); for (const sx of [-1, 1]) { const st = new T.Mesh(new T.BoxGeometry(0.045, 0.38, 0.03), acc); st.position.set(sx * 0.11, 0.02, 0.09); b.add(st); }
      gearM.set('bag', b); }
    if (b) { const on = !!gr.bag; if (on && b.parent !== root) root.add(b); if (!on && b.parent) b.parent.remove(b); b.position.set(0, 1.12, -0.2); }
    if(gr.umbrella&&!umb){umb=rainshade(0xe8f4ff,true);umb.scale.setScalar(.95)}
    if(umb){
      if(gr.umbrella&&umb.parent!==root)root.add(umb);
      if(!gr.umbrella&&umb.parent)umb.removeFromParent();
      if(gr.umbrella)holdShade(umb,me.ch);
    }
  }

  // the Sakura Loop: two buses round the ring road, and their stops
  const busFx = new Map(), stopFx = new Map();
  function busDraw(dt, t) {
    const L = G.buses || [], S = G.busStops || [], nk = NIGHT.value;
    for (const q of S) { const d = Math.hypot(q.x - tgt.x, q.z - tgt.z); let F = stopFx.get(q.id); if (d > 70) { if (F) F.g.visible = false; continue; } if (!F) { F = buildStop(tm); bake(F.g, Object.values(F).filter(v => v !== F.g)); F.g.position.set(q.x, hRaw(q.x, q.z), q.z); F.g.rotation.y = q.yaw; scene.add(F.g); stopFx.set(q.id, F); }
      F.g.visible = !chunks || chunks.visAt(q.x, q.z); F.sign.rotation.y = cam.yaw - q.yaw; if (nk > 0.3 && d < 24 && F.g.visible) lightAt(q.x, hRaw(q.x, q.z) + 1.4, q.z, '#bff7ee', 1.1 * nk, 3.2); }
    for (const b of L) { let F = busFx.get(b.id); const d = Math.hypot(b.x - tgt.x, b.z - tgt.z); if (d > 90) { if (F) F.g.visible = false; continue; } if (!F) { F = buildBus(tm); scene.add(F.g); busFx.set(b.id, F); F.yaw = b.yaw; }
      F.yaw = lerpAng(F.yaw, b.yaw, Math.min(1, dt * 5)); F.g.position.set(b.x, hRaw(b.x, b.z) + 0.02, b.z); F.g.rotation.y = F.yaw; F.g.visible = b.rider || !chunks || chunks.visAt(b.x, b.z);
      for (const q of F.leaves) q.d.position.z = 2.0 + q.s * (0.21 + b.door * 0.36);
      F.win.emissiveIntensity = 0.12 + nk * 0.55; F.beam.material.opacity = nk * 0.5; }
  }
  // your Aozora Cab: the city kit's taxi, its yellow turned sakura pink, a lit sign on the roof
  let cabFx = null;
  function cabDraw(dt, t) {
    const v = G.cab; if (!v) { if (cabFx) cabFx.g.visible = false; return; }
    if (!cabFx) { const m = cityPiece('car/taxi', 0.95, 4.712); if (!m) return; carLights(m); const g = new T.Group(); g.add(m);
      const sign = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff6ad5', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); sign.position.y = 1.25; sign.scale.setScalar(0.9); g.add(sign);
      scene.add(g); cabFx = { g, sign, yaw: v.yaw }; }
    const F = cabFx; F.g.visible = true; F.yaw = lerpAng(F.yaw, v.yaw, Math.min(1, dt * 6)); F.g.position.set(v.x, hRaw(v.x, v.z) + 0.02, v.z); F.g.rotation.y = F.yaw;
    F.sign.material.opacity = v.phase === 'ride' ? 0.25 : 0.6 + Math.sin(t * 5) * 0.25; if (v.phase === 'wait' || NIGHT.value > 0.3) lightAt(v.x, hRaw(v.x, v.z) + 1.4, v.z, '#ff6ad5', 1.2 + NIGHT.value, 3.5);
  }
  // ATMs on the sidewalks, and cash lying in the street
  // roadside things on the country roads: a speed camera halfway down each one, and a scrapyard at the edge of every town
  const sideMap = new Map();
  function buildSide(q) { const g = new T.Group(), add = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; }, F = { g };
    if (q.kind === 'cam') { add(new T.BoxGeometry(0.14, 3.3, 0.14), tm('#5a6272'), 0, 1.65, 0); add(new T.BoxGeometry(0.5, 0.1, 0.5), tm('#3a4152'), 0, 0.05, 0); add(new T.BoxGeometry(0.1, 0.1, 0.7), tm('#5a6272'), 0, 3.25, 0.3);
      add(new T.BoxGeometry(0.56, 0.42, 0.66), tm('#e8eef8'), 0, 3.02, 0.72); add(new T.BoxGeometry(0.6, 0.06, 0.74), tm('#ff7aa4'), 0, 3.26, 0.72);
      F.lens = new T.Mesh(new T.CircleGeometry(0.13, 14), new T.MeshBasicMaterial({ color: '#7fd6ff', toneMapped: false })); F.lens.position.set(0, 3.02, 1.056); g.add(F.lens);
      F.fl = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); F.fl.position.set(0, 3.02, 1.2); F.fl.visible = false; g.add(F.fl);
      const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f4f6fb'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.strokeStyle = '#ff5a8a'; x.lineWidth = 13; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke(); x.fillStyle = '#1c2030'; x.font = '900 40px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('GO', 64, 67);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; const sg = new T.Mesh(new T.CircleGeometry(0.34, 20), new T.MeshBasicMaterial({ map: tx, transparent: true })); sg.position.set(0, 1.9, 0.08); g.add(sg); }
    else if (q.kind === 'sign') { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#2f6fd6'; x.fillRect(0, 0, 256, 128); x.strokeStyle = '#f4f6fb'; x.lineWidth = 6; x.strokeRect(7, 7, 242, 114); x.fillStyle = '#f4f6fb'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 40; x.font = `800 ${fs}px system-ui,sans-serif`; while (x.measureText(q.text).width > 220 && fs > 18) { fs -= 2; x.font = `800 ${fs}px system-ui,sans-serif`; } x.fillText(q.text, 128, 50); x.font = '700 28px system-ui,sans-serif'; x.fillText('↑  ' + q.sub, 128, 94);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; add(new T.BoxGeometry(0.1, 2.9, 0.1), tm('#8a93a6'), -0.7, 1.45, 0); add(new T.BoxGeometry(0.1, 2.9, 0.1), tm('#8a93a6'), 0.7, 1.45, 0); add(new T.BoxGeometry(2.1, 1.06, 0.06), tm('#e8eef8'), 0, 2.4, 0);
      F.sgn = new T.Mesh(new T.PlaneGeometry(2.0, 1.0), new T.MeshBasicMaterial({ map: tx })); F.sgn.position.set(0, 2.4, 0.04); g.add(F.sgn); }
    else if (q.kind === 'tee') { add(new T.BoxGeometry(3.2, 0.08, 2.4), tm('#2f9d7a'), 0, 0.04, 0.5); add(new T.BoxGeometry(3.4, 0.05, 2.6), tm('#f1f4fa'), 0, 0.02, 0.5); add(new T.CylinderGeometry(0.2, 0.16, 0.3, 10), tm('#ff6ad5'), 1.35, 0.2, 1.3); add(new T.SphereGeometry(0.15, 8, 6), tm('#ffffff'), 1.35, 0.37, 1.3);
      add(new T.BoxGeometry(0.1, 1.5, 0.1), tm('#c3cbdb'), -1.5, 0.75, 1.4); add(new T.BoxGeometry(1.3, 0.5, 0.08), tm('#ff6ad5'), -1.5, 1.6, 1.4);
      for (let k = 1; k <= 4; k++) { const dz = -k * 10, gy2 = hRaw(q.x, q.y + dz) - hRaw(q.x, q.y); add(new T.CylinderGeometry(0.05, 0.05, 2.6, 6), tm('#f1f4fa'), 0, gy2 + 1.3, dz); add(new T.BoxGeometry(0.9, 0.5, 0.04), tm(['#5fe0c8', '#b58cff', '#ff8fb0', '#ff6ad5'][k - 1]), 0.48, gy2 + 2.3, dz); }
      F.gball = add(new T.SphereGeometry(0.11, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), 0, 0.14, 0); F.tee = 1; }
    else if (q.kind === 'ramp') { add(new T.CylinderGeometry(0.5, 0.62, 0.3, 8), tm('#2a2233'), 0, 0.15, 0); add(new T.CylinderGeometry(0.2, 0.3, 1.5, 8), tm('#3a3046'), 0, 1.0, 0); add(new T.TorusGeometry(0.42, 0.05, 6, 20), tm('#ff5a8a'), 0, 1.2, 0).rotation.x = Math.PI / 2;
      F.orb = add(new T.IcosahedronGeometry(0.34, 0), new T.MeshBasicMaterial({ color: '#ff5a8a', toneMapped: false }), 0, 2.15, 0); F.ring = add(new T.TorusGeometry(0.6, 0.035, 6, 24), new T.MeshBasicMaterial({ color: '#ff9be4', toneMapped: false }), 0, 2.15, 0); F.ramp = 1; }
    else if (q.kind === 'omikuji') { add(new T.BoxGeometry(0.16, 1.0, 0.16), tm('#7a4a3a'), -0.5, 0.5, 0); add(new T.BoxGeometry(0.16, 1.0, 0.16), tm('#7a4a3a'), 0.5, 0.5, 0); add(new T.BoxGeometry(1.4, 0.12, 0.7), tm('#7a4a3a'), 0, 1.0, 0); add(new T.BoxGeometry(0.9, 0.62, 0.5), tm('#e23d6d'), 0, 1.37, 0); add(new T.BoxGeometry(0.96, 0.08, 0.56), tm('#f4f6fb'), 0, 1.7, 0); add(new T.BoxGeometry(0.3, 0.05, 0.52), tm('#2a1a22'), 0, 1.75, 0);
      add(new T.BoxGeometry(1.9, 0.14, 0.9), tm('#e23d6d'), 0, 2.5, 0).rotation.z = 0; add(new T.BoxGeometry(0.1, 2.5, 0.1), tm('#e23d6d'), -0.85, 1.25, -0.3); add(new T.BoxGeometry(0.1, 2.5, 0.1), tm('#e23d6d'), 0.85, 1.25, -0.3);
      for (let k = 0; k < 7; k++) add(new T.BoxGeometry(0.1, 0.34, 0.02), tm(k % 2 ? '#f4f6fb' : '#ffd0e4'), -0.66 + k * 0.22, 2.2 - (k % 3) * 0.04, -0.3); F.omi = 1; }
    else if (q.kind === 'buoy') { add(new T.CylinderGeometry(0.42, 0.5, 0.5, 14), tm('#ff5a8a'), 0, 0.2, 0); add(new T.CylinderGeometry(0.44, 0.44, 0.14, 14), tm('#f4f6fb'), 0, 0.32, 0); add(new T.ConeGeometry(0.4, 0.7, 14), tm('#f4f6fb'), 0, 0.8, 0); add(new T.CylinderGeometry(0.03, 0.03, 1.3, 6), tm('#8a93a6'), 0, 1.5, 0);
      const fl = add(new T.PlaneGeometry(0.62, 0.4).translate(0.31, 0, 0), new T.MeshBasicMaterial({ color: '#3de8ff', side: T.DoubleSide, toneMapped: false }), 0, 1.92, 0); F.lamp = add(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: '#3de8ff', toneMapped: false }), 0, 2.2, 0); F.buoy = 1; F.keep = [fl, F.lamp]; }
    else if (q.kind === 'hoop') { const c = document.createElement('canvas'); c.width = 224; c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#246a6c'; x.fillRect(0, 0, 224, 256); x.fillStyle = '#d9608c'; x.fillRect(72, 0, 80, 118); x.strokeStyle = '#f4f6fb'; x.lineWidth = 5; x.strokeRect(4, 4, 216, 248); x.strokeRect(72, 2, 80, 116); x.beginPath(); x.arc(112, 118, 40, 0, Math.PI); x.stroke(); x.beginPath(); x.arc(112, 20, 96, 0.18, Math.PI - 0.18); x.stroke();
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; const ct = new T.Mesh(new T.PlaneGeometry(7, 8).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, polygonOffset: true, polygonOffsetFactor: -4 })); ct.position.set(0, 0.1, 3.4); g.add(ct);
      add(new T.CylinderGeometry(0.09, 0.12, 3.5, 10), tm('#5a6272'), 0, 1.75, -0.55); add(new T.BoxGeometry(0.1, 0.1, 0.6), tm('#5a6272'), 0, 3.42, -0.28); add(new T.BoxGeometry(1.6, 1.05, 0.07), tm('#f4f6fb'), 0, 3.5, 0); add(new T.BoxGeometry(0.56, 0.4, 0.03), tm('#ff7aa4'), 0, 3.28, 0.045); add(new T.BoxGeometry(0.44, 0.28, 0.03), tm('#f4f6fb'), 0, 3.28, 0.05);
      add(new T.TorusGeometry(0.3, 0.035, 8, 22).rotateX(Math.PI / 2), tm('#ff5a8a'), 0, 3.02, 0.38); const net = new T.Mesh(new T.CylinderGeometry(0.29, 0.19, 0.45, 12, 3, true), new T.MeshBasicMaterial({ color: '#f4f6fb', wireframe: true, transparent: true, opacity: 0.8 })); net.position.set(0, 2.78, 0.38); g.add(net);
      F.ball = add(new T.SphereGeometry(0.2, 14, 10), tm('#ff8a4c'), 0, 1.6, 4); F.ball.visible = false; F.keep = [F.ball]; }
    else if (q.kind === 'flag') { add(new T.CylinderGeometry(0.06, 0.08, 4.6, 8), tm('#8a93a6'), 0, 2.3, 0); add(new T.SphereGeometry(0.12, 8, 6), tm('#f4f6fb'), 0, 4.66, 0);
      F.flag = new T.Mesh(new T.PlaneGeometry(1.7, 1.05, 6, 1).translate(0.85, 0, 0), new T.MeshBasicMaterial({ color: '#ff5a8a', side: T.DoubleSide, toneMapped: false })); F.flag.position.set(0.04, 3.95, 0); g.add(F.flag); F.keep = [F.flag]; }
    else if (q.kind === 'dz') { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const ring = (rad, col) => { x.fillStyle = col; x.beginPath(); x.arc(128, 128, rad, 0, 7); x.fill(); }; ring(126, '#ff6ad5'); ring(104, '#f4f6fb'); ring(80, '#5fe0c8'); ring(54, '#f4f6fb'); ring(30, '#ff3f8f');
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; F.sgn = new T.Mesh(new T.CircleGeometry(5, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); F.sgn.position.y = 0.14; g.add(F.sgn);
      const beam = new T.Mesh(new T.CylinderGeometry(0.28, 0.45, 44, 12, 1, true), new T.MeshBasicMaterial({ color: '#ff6ad5', transparent: true, opacity: 0.16, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, toneMapped: false })); beam.position.y = 22; g.add(beam); F.keep = [beam]; }
    else if (q.kind === 'pad') { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#3c404b'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#ff6ad5'; x.lineWidth = 12; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke(); x.strokeStyle = '#f4f6fb'; x.lineWidth = 5; x.beginPath(); x.arc(128, 128, 96, 0, 7); x.stroke(); x.fillStyle = '#f4f6fb'; x.font = '900 150px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('H', 128, 138);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; add(new T.CylinderGeometry(2.5, 2.6, 0.16, 28), tm('#4a4f5c'), 0, 0.08, 0); F.sgn = new T.Mesh(new T.CircleGeometry(2.42, 32).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ map: tx })); F.sgn.position.y = 0.17; g.add(F.sgn);
      F.keep = []; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2, l = new T.Mesh(new T.SphereGeometry(0.09, 8, 6), new T.MeshBasicMaterial({ color: '#5fe0c8', toneMapped: false })); l.position.set(Math.cos(a) * 2.55, 0.2, Math.sin(a) * 2.55); g.add(l); F.keep.push(l); }
      add(new T.BoxGeometry(0.08, 2.6, 0.08), tm('#8a93a6'), 3.1, 1.3, 0); const sock = add(new T.ConeGeometry(0.22, 0.9, 8).rotateZ(Math.PI / 2), tm('#ff7aa4'), 3.55, 2.45, 0); F.keep.push(sock); }
    else if (q.kind === 'gas') { const W1 = tm('#f4f6fb'), PK = tm('#ff7aa4'), DK = tm('#3a4152');
      // Flush apron meets the ribbon at local z=3.9. Paint joins the
      // canopy batch, without a separate texture or draw per marking.
      add(new T.BoxGeometry(6.4,.08,6.3),tm('#4a4f5c'),0,0,.85);
      for(const side of [-1,1]){
        add(new T.BoxGeometry(.065,.01,3.35),W1,side*2.85,.046,1.95);
        add(new T.BoxGeometry(.065,.01,.8),W1,side*.67,.046,.97);
        const arrow=add(new T.BoxGeometry(.065,.01,.55),W1,side*.18,.046,2.7);
        arrow.rotation.y=side*.78;
      }
      add(new T.BoxGeometry(5.6, 0.34, 3.6), W1, 0, 3.5, 0.2); add(new T.BoxGeometry(5.7, 0.14, 3.7), PK, 0, 3.26, 0.2);
      for (const sx of [-2.2, 2.2]) add(new T.BoxGeometry(0.22, 3.3, 0.22), W1, sx, 1.65, 0.2);
      for (const sx of [-1, 1]) { add(new T.BoxGeometry(0.9, 0.16, 0.5), DK, sx, 0.2, 0.2); add(new T.BoxGeometry(0.5, 1.25, 0.34), W1, sx, 0.9, 0.2); add(new T.BoxGeometry(0.52, 0.2, 0.36), PK, sx, 1.62, 0.2); const sc = new T.Mesh(new T.PlaneGeometry(0.34, 0.24), new T.MeshBasicMaterial({ color: '#5fe0c8', toneMapped: false })); sc.position.set(sx, 1.2, 0.38); g.add(sc); (F.keep ||= []).push(sc); add(new T.BoxGeometry(0.05, 0.5, 0.05), DK, sx + 0.3, 0.8, 0.3); }
      add(new T.BoxGeometry(3.2, 2.5, 1.8), tm('#e3e7f0'), 0, 1.25, -2.6); add(new T.BoxGeometry(3.4, 0.16, 2.0), DK, 0, 2.58, -2.6); add(new T.BoxGeometry(0.8, 1.7, 0.06), DK, -0.9, 0.9, -1.68);
      F.win = new T.Mesh(new T.PlaneGeometry(1.5, 0.9), new T.MeshBasicMaterial({ color: '#9fe8ff', toneMapped: false })); F.win.position.set(0.6, 1.45, -1.69); g.add(F.win);
      const c = document.createElement('canvas'); c.width = 160; c.height = 384; const x = c.getContext('2d'); x.fillStyle = '#1c2030'; x.fillRect(0, 0, 160, 384); x.fillStyle = '#ff6ad5'; x.fillRect(0, 0, 160, 96); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#1c2030'; x.font = '900 46px system-ui,sans-serif'; x.fillText('KAZE', 80, 50); x.fillStyle = '#f4f6fb'; x.font = '800 40px system-ui,sans-serif'; x.fillText('FUEL', 80, 150); x.fillStyle = '#5fe0c8'; x.fillText('FIX', 80, 222); x.fillStyle = '#9fe8ff'; x.font = '700 30px system-ui,sans-serif'; x.fillText('OPEN 24H', 80, 312);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; add(new T.BoxGeometry(0.3, 4.6, 0.3), DK, 3.9, 2.3, 1.9); add(new T.BoxGeometry(1.3, 3.0, 0.2), DK, 3.9, 3.9, 1.9);
      F.tot = new T.Mesh(new T.PlaneGeometry(1.2, 2.9), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); F.tot.position.set(3.9, 3.9, 2.01); g.add(F.tot); const tb = F.tot.clone(); tb.rotation.y = Math.PI; tb.position.z = 1.79; g.add(tb); F.keep.push(tb); }
    else { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.fillStyle = '#1c2030'; x.fillRect(0, 0, 512, 160); x.strokeStyle = '#ff6ad5'; x.lineWidth = 8; x.strokeRect(8, 8, 496, 144); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ff6ad5'; x.font = '900 74px system-ui,sans-serif'; x.fillText('SCRAPYARD', 256, 66); x.fillStyle = '#9fe8ff'; x.font = '700 30px system-ui,sans-serif'; x.fillText('CASH FOR CARS · NO QUESTIONS', 256, 124);
      const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 4; add(new T.BoxGeometry(0.16, 3.6, 0.16), tm('#3a4152'), -2.1, 1.8, 0); add(new T.BoxGeometry(0.16, 3.6, 0.16), tm('#3a4152'), 2.1, 1.8, 0); add(new T.BoxGeometry(4.5, 1.5, 0.1), tm('#2a2f3c'), 0, 3.0, 0);
      F.board = new T.Mesh(new T.PlaneGeometry(4.3, 1.34), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); F.board.position.set(0, 3.0, 0.06); g.add(F.board);
      const cols = ['#ff7aa4', '#4f9dff', '#45cf9c', '#b58cff', '#e8eef8']; for (let k = 0; k < 5; k++) { const o = add(new T.BoxGeometry(1.5, 0.42, 0.8), tm(cols[k]), -3.6 + (k % 2) * 0.12, 0.23 + k * 0.44, -0.6 + (k % 3) * 0.08); o.rotation.y = (k % 3 - 1) * 0.12; }
      for (let k = 0; k < 4; k++) { const o = add(new T.CylinderGeometry(0.28, 0.28, 0.2, 12), tm('#232733'), 3.3 + (k % 2) * 0.1, 0.1 + k * 0.2, -0.5); o.rotation.y = k; }
      add(new T.CylinderGeometry(0.3, 0.3, 0.9, 12), tm('#4f9dff'), 4.2, 0.45, -0.3); add(new T.CylinderGeometry(0.3, 0.3, 0.9, 12), tm('#ff7aa4'), 4.0, 0.45, -1.0);
      for (let k = -3; k <= 3; k++) { add(new T.BoxGeometry(0.08, 1.5, 0.08), tm('#8a93a6'), k * 1.5, 0.75, -1.8); } add(new T.BoxGeometry(9.1, 0.06, 0.06), tm('#8a93a6'), 0, 1.45, -1.8); add(new T.BoxGeometry(9.1, 0.06, 0.06), tm('#8a93a6'), 0, 0.8, -1.8); }
    bake(g, [F.lens, F.fl, F.board, F.sgn, F.win, F.tot, ...(F.keep || [])].filter(Boolean)); return F; }
  // the Sky Wheel: two rims, spokes and a hub turn about the axle; twelve gondolas hang level; lit pink at night
  let whG = null, whRot = null, whGon = null, whRoof = null, whRim = null, whAt = null; const whDay = new T.Color('#f1f4fa'), whNight = new T.Color('#ff7fd0'), whM = new T.Matrix4(), WGN = 12;
  function wheelBuild(V) { whAt = V.x + ',' + V.y; whG = new T.Group(); const g0 = hRaw(V.x, V.y); whG.position.set(V.x, g0, V.y); scene.add(whG); const Rr = V.R, H = V.HUB, steel = tm('#c3cbdb'), dark = tm('#27324a'); whRim = new T.MeshBasicMaterial({ color: '#f1f4fa', toneMapped: false });
    whRot = new T.Group(); whRot.position.y = H; whG.add(whRot);
    for (const z of [-0.75, 0.75]) { const rim = new T.Mesh(new T.TorusGeometry(Rr, 0.11, 6, 48), whRim); rim.position.z = z; whRot.add(rim); const in2 = new T.Mesh(new T.TorusGeometry(Rr * 0.55, 0.06, 5, 36), steel); in2.position.z = z; whRot.add(in2); }
    const sp = new T.InstancedMesh(new T.BoxGeometry(0.07, Rr, 0.07).translate(0, Rr / 2, 0), steel, WGN * 2), M = new T.Matrix4(), Q = new T.Quaternion(), ax = new T.Vector3(0, 0, 1), one = new T.Vector3(1, 1, 1), p = new T.Vector3();
    for (let k = 0; k < WGN; k++) for (let s = 0; s < 2; s++) { Q.setFromAxisAngle(ax, k / WGN * Math.PI * 2); p.set(0, 0, s ? 0.75 : -0.75); M.compose(p, Q, one); sp.setMatrixAt(k * 2 + s, M); } whRot.add(sp);
    const hub = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 2.2, 14), tm('#ff6ad5')); hub.rotation.x = Math.PI / 2; whRot.add(hub);
    for (const z of [-1.25, 1.25]) for (const s of [-1, 1]) { const L = Math.hypot(H, 3.4), leg = new T.Mesh(new T.BoxGeometry(0.34, L, 0.34), steel); leg.position.set(s * 1.7, H / 2, z); leg.rotation.z = s * Math.atan2(3.4, H); leg.castShadow = true; whG.add(leg); }
    const deck = new T.Mesh(new T.BoxGeometry(9, 0.3, 4.4), dark); deck.position.y = 0.15; whG.add(deck); const booth = new T.Mesh(new T.BoxGeometry(1.5, 1.9, 1.3), tm('#ff6ad5')); booth.position.set(-2.6, 1.2, 2.3); whG.add(booth); const roof = new T.Mesh(new T.BoxGeometry(1.9, 0.14, 1.7), tm('#f1f4fa')); roof.position.set(-2.6, 2.22, 2.3); whG.add(roof);
    whGon = new T.InstancedMesh(new T.BoxGeometry(1.15, 1.0, 1.05).translate(0, -0.95, 0), new T.MeshLambertMaterial({ color: '#ffffff' }), WGN); whRoof = new T.InstancedMesh(new T.ConeGeometry(0.86, 0.42, 4).rotateY(Math.PI / 4).translate(0, -0.26, 0), tm('#f1f4fa'), WGN);
    const C = new T.Color(), cols = ['#ff6ad5', '#5fe0c8', '#b58cff', '#ff8fb0', '#7fd6ff', '#f1f4fa']; for (let k = 0; k < WGN; k++) whGon.setColorAt(k, C.set(cols[k % cols.length])); whGon.frustumCulled = whRoof.frustumCulled = false; whGon.castShadow = true; whG.add(whGon, whRoof); }
  function wheelDraw() { const V = G.wheel; if (!V) { if (whG) whG.visible = false; return; } if (whAt !== V.x + ',' + V.y) { if (whG) scene.remove(whG); wheelBuild(V); }
    const far = Math.hypot(V.x - tgt.x, V.y - tgt.z) > 150; whG.visible = !far; if (far) return; const nk = NIGHT.value; whRim.color.copy(whDay).lerp(whNight, Math.min(1, nk * 1.4)); whRot.rotation.z = -V.ang;
    for (let k = 0; k < WGN; k++) { const a = V.ang + k / WGN * Math.PI * 2; whM.makeTranslation(Math.sin(a) * V.R, V.HUB - Math.cos(a) * V.R, 0); whGon.setMatrixAt(k, whM); whRoof.setMatrixAt(k, whM); } whGon.instanceMatrix.needsUpdate = true; whRoof.instanceMatrix.needsUpdate = true;
    if (nk > 0.3) { lightAt(V.x, whG.position.y + V.HUB, V.y + 1.5, '#ff7fd0', 5 * nk, 22); lightAt(V.x, whG.position.y + 1.6, V.y + 2.4, '#ffd0e4', 2.4 * nk, 9); }
    if (V.riding) monoY = Math.max(0, V.HUB - Math.cos(V.th) * V.R - 1.9 + whG.position.y - hRaw(tgt.x, tgt.z)); }
  // falling stars: a streak across the sky, then a glowing fragment with a thin beam where it landed
  const stPool = [], stStreak = []; let stGeo = null;
  function starDraw(t) { const V = G.fallen; if (!V || (!V.frags.length && !V.falls.length)) { for (const o of stPool) o.g.visible = false; for (const o of stStreak) o.visible = false; return; }
    if (!stGeo) stGeo = { ico: new T.OctahedronGeometry(0.34, 0), beam: new T.CylinderGeometry(0.07, 0.16, 30, 6, 1, true).translate(0, 15, 0), tail: new T.CylinderGeometry(0.02, 0.24, 9, 6, 1, true).rotateX(Math.PI / 2).translate(0, 0, -4.5) };
    V.frags.forEach((f, i) => { let o = stPool[i]; if (!o) { const g = new T.Group(), m = new T.MeshBasicMaterial({ toneMapped: false, fog: false }), bm = new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.22, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false }); const c = new T.Mesh(stGeo.ico, m), b = new T.Mesh(stGeo.beam, bm), s = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); s.scale.setScalar(2.6); g.add(c, b, s); scene.add(g); o = stPool[i] = { g, c, b, s, m, bm }; }
      const col = f.bright ? '#ff6ad5' : '#8fe6ff', gy0 = hRaw(f.x, f.y); o.g.visible = true; o.g.position.set(f.x, gy0, f.y); o.m.color.set(col); o.bm.color.set(col); o.s.material.color.set(col); const k = f.bright ? 1.5 : 1; o.c.position.y = 0.75 + Math.sin(t * 2.4 + i) * 0.14; o.c.rotation.y = t * 1.6; o.c.scale.setScalar(k * (1 + f.flash * 2)); o.s.position.y = o.c.position.y; o.s.scale.setScalar((2.4 + Math.sin(t * 5 + i) * 0.4) * k * (1 + f.flash * 3)); o.b.scale.set(k, 1, k);
      lightAt(f.x, gy0 + 1.1, f.y, col, (2.6 + f.flash * 8) * k, 9); });
    for (let i = V.frags.length; i < stPool.length; i++) stPool[i].g.visible = false;
    V.falls.forEach((f, i) => { let o = stStreak[i]; if (!o) { o = stStreak[i] = new T.Group(); const hd = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false })); hd.scale.setScalar(3.2); const tl = new T.Mesh(stGeo.tail, new T.MeshBasicMaterial({ toneMapped: false, transparent: true, opacity: 0.75, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false })); o.add(hd, tl); o.userData = { hd, tl }; scene.add(o); }
      const u = Math.min(1, f.t / f.dur), e = u * u, gy0 = hRaw(f.x, f.y) + 0.8, x0 = f.x + f.sx, y0 = gy0 + 46, z0 = f.y + f.sz, col = f.bright ? '#ff9be4' : '#bfefff'; o.visible = true; o.position.set(x0 + (f.x - x0) * e, y0 + (gy0 - y0) * e, z0 + (f.y - z0) * e); o.lookAt(f.x, gy0, f.y); o.userData.hd.material.color.set(col); o.userData.tl.material.color.set(col); lightAt(o.position.x, o.position.y, o.position.z, col, 3, 14); });
    for (let i = V.falls.length; i < stStreak.length; i++) stStreak[i].visible = false; }
  // the tour balloon: striped envelope, basket and ropes; it rides its lap whether or not you are aboard
  let blG = null, blPad = null, blAt = null, blGlow = null;
  function balloonBuild(V) { blAt = V.pad.x + ',' + V.pad.y; blG = new T.Group(); scene.add(blG); blPad = new T.Group(); blPad.position.set(V.pad.x, hRaw(V.pad.x, V.pad.y), V.pad.y); scene.add(blPad);
    const pd = new T.Mesh(new T.CylinderGeometry(2.6, 2.6, 0.12, 24), tm('#f1f4fa')); pd.position.y = 0.06; blPad.add(pd); const pr = new T.Mesh(new T.TorusGeometry(2.1, 0.12, 6, 28), tm('#ff6ad5')); pr.rotation.x = Math.PI / 2; pr.position.y = 0.14; blPad.add(pr);
    const post = new T.Mesh(new T.BoxGeometry(0.1, 1.6, 0.1), tm('#c3cbdb')); post.position.set(2.9, 0.8, 1.2); blPad.add(post); const sg = new T.Mesh(new T.BoxGeometry(0.08, 0.5, 1.2), tm('#ff6ad5')); sg.position.set(2.9, 1.7, 1.2); blPad.add(sg);
    const blTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; }, tex = blTex(256, 64, (c, w, h) => { const cols = ['#ff6ad5', '#f4f6fb', '#5fe0c8', '#f4f6fb', '#b58cff', '#f4f6fb', '#ff8fb0', '#f4f6fb']; for (let k = 0; k < 16; k++) { c.fillStyle = cols[k % cols.length]; c.fillRect(k * w / 16, 0, w / 16 + 1, h); } c.fillStyle = 'rgba(255,255,255,.9)'; c.fillRect(0, h * 0.46, w, h * 0.08); });
    const env = new T.Mesh(new T.SphereGeometry(3.3, 24, 16).scale(1, 1.18, 1), new T.MeshLambertMaterial({ map: tex })); env.position.y = 7.4; env.castShadow = true; blG.add(env);
    const neck = new T.Mesh(new T.CylinderGeometry(1.25, 0.75, 1.5, 16, 1, true), new T.MeshLambertMaterial({ map: tex, side: T.DoubleSide })); neck.position.y = 3.35; blG.add(neck);
    const bk = new T.Mesh(new T.BoxGeometry(1.5, 0.95, 1.5), tm('#8a5a3a')); bk.position.y = 0.55; bk.castShadow = true; blG.add(bk); const rim = new T.Mesh(new T.BoxGeometry(1.64, 0.12, 1.64), tm('#5e3b25')); rim.position.y = 1.05; blG.add(rim);
    for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const rp = new T.Mesh(new T.BoxGeometry(0.04, 1.75, 0.04), tm('#3a3046')); rp.position.set(sx * 0.7, 1.9, sz * 0.7); blG.add(rp); }
    blGlow = new T.Mesh(new T.SphereGeometry(0.3, 8, 6), new T.MeshBasicMaterial({ color: '#ff9ad0', toneMapped: false })); blGlow.position.y = 2.75; blG.add(blGlow); }
  function balloonDraw(t) { const V = G.balloon; if (!V || !V.pad) { if (blG) blG.visible = blPad.visible = false; return; } if (blAt !== V.pad.x + ',' + V.pad.y) { if (blG) { scene.remove(blG); scene.remove(blPad); } balloonBuild(V); }
    const far = Math.hypot(V.x - tgt.x, V.y - tgt.z) > 230; blG.visible = !far; blPad.visible = Math.hypot(V.pad.x - tgt.x, V.pad.y - tgt.z) < 120; if (far) return; const y0 = blPad.position.y + 0.12, bob = V.alt > 1 ? Math.sin(t * 0.7) * 0.25 : 0, nk = NIGHT.value;
    blG.position.set(V.x, y0 + V.alt + bob, V.y); blG.rotation.y = t * 0.05; blGlow.scale.setScalar(V.docked ? 0.5 : 0.85 + Math.sin(t * 9) * 0.2); if (nk > 0.3 || !V.docked) lightAt(V.x, y0 + V.alt + 3.2, V.y, '#ff9ad0', (V.docked ? 1 : 2.6) * Math.max(0.5, nk), 12);
    if (V.riding) monoY = Math.max(0, y0 + V.alt + bob + 0.5 - hRaw(tgt.x, tgt.z)); }
  // the lantern festival: strings of paper lanterns over the host town's square at night, and fireworks above it
  let festLan = null, festAt = null, fw = null; const fwC = new T.Color(), FWN = 640, FWCOL = ['#ff6ad5', '#5fe0c8', '#b58cff', '#ffffff', '#ff7aa4', '#7fd6ff'];
  function festDraw(dt, t) { const f = G.fest, nk = NIGHT.value, on = !!(f && f.on && nk > 0.25 && Math.hypot(f.x - tgt.x, f.y - tgt.z) < 170);
    if (!on) { if (festLan) festLan.visible = false; if (fw && fw.live) { fw.live = 0; fw.pts.visible = false; } return; }
    if (!festLan || festAt !== f.name) { if (festLan) { scene.remove(festLan); festLan.geometry.dispose(); } festAt = f.name; const pos = []; for (const [ax, az, bx, bz] of [[-13, -2.4, 13, -2.4], [-13, 2.4, 13, 2.4], [-2.4, -11, -2.4, 11], [2.4, -11, 2.4, 11]]) for (let k = 0; k <= 12; k++) { const u = k / 12, x = f.x + ax + (bx - ax) * u, z = f.y + az + (bz - az) * u; pos.push([x, hRaw(x, z) + 4.3 - Math.sin(u * Math.PI) * 0.55, z, k]); }
      festLan = new T.InstancedMesh(new T.SphereGeometry(0.15, 10, 8).scale(1, 1.3, 1), new T.MeshBasicMaterial({ toneMapped: false }), pos.length); const M = new T.Matrix4(), C = new T.Color(); pos.forEach((p, i) => { M.makeTranslation(p[0], p[1], p[2]); festLan.setMatrixAt(i, M); festLan.setColorAt(i, C.set(['#ff8fc0', '#ffd0e4', '#ff6ad5', '#ffb3a6'][p[3] % 4])); }); festLan.frustumCulled = false; festLan.userData.pos = pos; scene.add(festLan); }
    festLan.visible = true; { const P0 = festLan.userData.pos; for (const i of [6, 19, 32, 45]) lightAt(P0[i][0], P0[i][1] - 0.4, P0[i][2], '#ff9ac8', 2.6 * nk, 10); }
    if (!fw) { const g = new T.BufferGeometry(), pa = new Float32Array(FWN * 3).fill(-999), ca = new Float32Array(FWN * 3); g.setAttribute('position', new T.BufferAttribute(pa, 3)); g.setAttribute('color', new T.BufferAttribute(ca, 3));
      const pts = new T.Points(g, new T.PointsMaterial({ size: 0.62, map: glowTex, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, sizeAttenuation: true, toneMapped: false, fog: false })); pts.frustumCulled = false; scene.add(pts);
      fw = { pts, pa, ca, v: new Float32Array(FWN * 3), life: new Float32Array(FWN), max: new Float32Array(FWN), base: new Float32Array(FWN * 3), next: 0, cur: 0, live: 0, flash: null }; }
    fw.pts.visible = true; fw.live = 1; fw.next -= dt; const C = fwC;
    if (fw.next <= 0) { fw.next = 0.45 + Math.random() * 0.9; const cx = f.x + (Math.random() - 0.5) * 24, cz = f.y + (Math.random() - 0.5) * 24, cy = hRaw(f.x, f.y) + 17 + Math.random() * 9, col = FWCOL[(Math.random() * FWCOL.length) | 0], n = 70 + ((Math.random() * 40) | 0), sp = 5 + Math.random() * 3.5; C.set(col); fw.flash = [cx, cy, cz, col, 0.25];
      for (let k = 0; k < n; k++) { const i = fw.cur = (fw.cur + 1) % FWN, a = Math.random() * 6.283, b = Math.acos(2 * Math.random() - 1), s = sp * (0.75 + Math.random() * 0.35); fw.pa[i * 3] = cx; fw.pa[i * 3 + 1] = cy; fw.pa[i * 3 + 2] = cz; fw.v[i * 3] = Math.sin(b) * Math.cos(a) * s; fw.v[i * 3 + 1] = Math.cos(b) * s; fw.v[i * 3 + 2] = Math.sin(b) * Math.sin(a) * s; fw.life[i] = fw.max[i] = 1.5 + Math.random() * 0.9; fw.base[i * 3] = C.r; fw.base[i * 3 + 1] = C.g; fw.base[i * 3 + 2] = C.b; } }
    if (fw.flash) { const q = fw.flash; q[4] -= dt; lightAt(q[0], q[1], q[2], q[3], 5 * Math.max(0, q[4] / 0.25), 46); if (q[4] <= 0) fw.flash = null; }
    const dr = Math.max(0, 1 - 1.3 * dt); for (let i = 0; i < FWN; i++) { if (fw.life[i] <= 0) continue; fw.life[i] -= dt; const j = i * 3; if (fw.life[i] <= 0) { fw.pa[j + 1] = -999; continue; } fw.v[j] *= dr; fw.v[j + 1] = fw.v[j + 1] * dr - 2.4 * dt; fw.v[j + 2] *= dr; fw.pa[j] += fw.v[j] * dt; fw.pa[j + 1] += fw.v[j + 1] * dt; fw.pa[j + 2] += fw.v[j + 2] * dt; const k = Math.min(1, fw.life[i] / fw.max[i] * 1.6); fw.ca[j] = fw.base[j] * k; fw.ca[j + 1] = fw.base[j + 1] * k; fw.ca[j + 2] = fw.base[j + 2] * k; }
    fw.pts.geometry.attributes.position.needsUpdate = true; fw.pts.geometry.attributes.color.needsUpdate = true; }
  // the monorail: an elevated beam on pylons beside each country road, a station at both ends and a three-car train
  let monoKey = null, monoGrp = null, monoL = [], monoHid = false, monoY = 0, monoWin = null; const monoDay = new T.Color('#27324a'), monoNight = new T.Color('#ffe3f4');
  function monoBuild(lines) { if (monoGrp) { scene.remove(monoGrp); monoGrp.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } monoGrp = new T.Group(); monoL = []; scene.add(monoGrp);
    const beamM = new T.MeshLambertMaterial({ color: '#dfe5f0', side: T.DoubleSide }), pyl = tm('#c3cbdb'), white = tm('#f1f4fa'), pink = tm('#ff6ad5'), dark = tm('#27324a'), glass = new T.MeshBasicMaterial({ color: '#8fe6ff', transparent: true, opacity: 0.28, depthWrite: false }); monoWin = new T.MeshBasicMaterial({ color: '#27324a', toneMapped: false });
    const box = (w, h, d, m, x, y, z, par) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); par.add(o); return o; };
    for (const L of lines) { const P0 = L.pts, n = P0.length, gr = P0.map(p => hRaw(p[0], p[1])), mx = gr.map((_, i) => { let v = -1e9; for (let q = Math.max(0, i - 4); q <= Math.min(n - 1, i + 4); q++) v = Math.max(v, gr[q]); return v; });
      const H = mx.map((_, i) => { let v = 0, c = 0; for (let q = Math.max(0, i - 8); q <= Math.min(n - 1, i + 8); q++) { v += mx[q]; c++; } return v / c + 6.2; });
      const pos = [], idx = [], tan = i => { const a = P0[Math.max(0, i - 1)], b = P0[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
      for (let i = 0; i < n; i++) { const [tx, tz] = tan(i), nx = -tz, nz = tx, w = 0.4, x = P0[i][0], z = P0[i][1], y = H[i]; pos.push(x - nx * w, y, z - nz * w, x + nx * w, y, z + nz * w, x + nx * w, y - 0.6, z + nz * w, x - nx * w, y - 0.6, z - nz * w);
        if (i) { const o = (i - 1) * 4, v = i * 4; for (let q = 0; q < 4; q++) { const q2 = (q + 1) % 4; idx.push(o + q, o + q2, v + q, o + q2, v + q2, v + q); } } }
      const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg.computeVertexNormals(); const beam = new T.Mesh(bg, beamM); beam.castShadow = true; monoGrp.add(beam);
      const pi = []; for (let i = 3; i < n - 2; i += 9) pi.push(i); const im = new T.InstancedMesh(new T.CylinderGeometry(0.26, 0.36, 1, 8).translate(0, 0.5, 0), pyl, pi.length), M = new T.Matrix4(); pi.forEach((i, k) => { const g0 = gr[i] - 0.3; M.makeScale(1, Math.max(0.5, H[i] - 0.55 - g0), 1); M.setPosition(P0[i][0], g0, P0[i][1]); im.setMatrixAt(k, M); }); im.castShadow = true; im.frustumCulled = false; monoGrp.add(im);
      for (const [st, i] of [[L.A, 5], [L.B, n - 6]]) { const [tx, tz] = tan(i), s = new T.Group(); s.position.set(P0[i][0], H[i], P0[i][1]); s.rotation.y = Math.atan2(tx, tz); monoGrp.add(s); const drop = H[i] - gr[i] + 0.3;
        box(2.6, 0.24, 9, white, 1.75, -0.7, 0, s); box(2.9, 0.14, 9.6, pink, 1.6, 2.15, 0, s); for (const z of [-4.2, 4.2]) box(0.14, 2.8, 0.14, pyl, 2.8, 0.72, z, s); box(0.08, 0.9, 9, glass, 3.0, -0.15, 0, s);
        box(1.3, drop + 2.3, 1.3, glass, 2.2, (2.3 - drop) / 2 - 0.6, 0, s); box(1.5, 0.16, 1.5, pink, 2.2, -drop - 0.5 + 0.1, 0, s); box(0.5, drop, 0.5, pyl, 0, -0.6 - drop / 2, 0, s); }
      const cars = []; for (let k = 0; k < 3; k++) { const c = new T.Group(); box(1.5, 1.35, 3.8, white, 0, 0.82, 0, c).castShadow = true; box(1.54, 0.46, 3.3, monoWin, 0, 1.02, 0, c); box(1.54, 0.16, 3.82, pink, 0, 0.42, 0, c); box(1.0, 0.5, 0.9, dark, 0, -0.1, 0, c); monoGrp.add(c); cars.push(c); }
      monoL.push({ L, H, cars, st: [5, n - 6].map(i => [P0[i][0], H[i] + 1.7, P0[i][1]]) }); } }
  function monoDraw() { const V = G.mono, lines = V && V.lines; monoY = 0; if (!lines || !lines.length) { if (monoGrp) monoGrp.visible = false; return; } if (monoKey !== lines) { monoKey = lines; monoBuild(lines); } monoGrp.visible = true; const nk = NIGHT.value; if (monoWin) monoWin.color.copy(monoDay).lerp(monoNight, Math.min(1, nk * 1.3));
    for (const R of monoL) { const L = R.L, P0 = L.pts, n = P0.length; if (V.riding === L) { const i = Math.max(0, Math.min(n - 1, L.s | 0)); monoY = Math.max(0, R.H[i] - hRaw(P0[i][0], P0[i][1]) - 0.4); } R.cars.forEach((c, k) => { const s = Math.max(0, Math.min(n - 1.001, L.s + (k - 1) * 4.05)), i = s | 0, f = s - i, a = P0[i], b = P0[i + 1], p0 = P0[Math.max(0, i - 1)], p1 = P0[Math.min(n - 1, i + 2)];
        c.position.set(a[0] + (b[0] - a[0]) * f, R.H[i] + (R.H[i + 1] - R.H[i]) * f, a[1] + (b[1] - a[1]) * f); c.rotation.y = Math.atan2(p1[0] - p0[0], p1[1] - p0[1]); if (k === 1 && nk > 0.3 && Math.hypot(c.position.x - tgt.x, c.position.z - tgt.z) < 45) lightAt(c.position.x, c.position.y - 0.8, c.position.z, '#ffd9f0', 2.4 * nk, 9); });
      if (nk > 0.3) for (const q of R.st) if (Math.hypot(q[0] - tgt.x, q[2] - tgt.z) < 40) lightAt(q[0], q[1], q[2], '#dff4ff', 2.6 * nk, 9); } }
  function sideDraw(t) { const L = G.roadside; if (!L || !L.length) { for (const F of sideMap.values()) F.g.visible = false; return; } const nk = NIGHT.value;
    for (const q of L) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let F = sideMap.get(q.id); if (d > 70) { if (F) F.g.visible = false; continue; } if (!F) { F = buildSide(q); F.g.position.set(q.x, hRaw(q.x, q.y), q.y); F.g.rotation.y = q.yaw; scene.add(F.g); sideMap.set(q.id, F); }
      F.g.visible = !chunks || chunks.visAt(q.x, q.y);
      if (F.ball && nk > 0.3 && d < 32 && F.g.visible) lightAt(q.x, hRaw(q.x, q.y) + 4.2, q.y + 2.6, '#fff0f6', 2.8 * nk, 10);
      if (F.ball) { const bl = q.ball; F.ball.visible = !!bl; if (bl) { const D = 0.85, ex = bl.dx || 0, ez = 0.38; if (bl.t <= D) { const u = bl.t / D; F.ball.position.set(ex * u, 1.7 + 1.34 * u + 2.5 * u * (1 - u), 4 + (ez - 4) * u); } else { const v = bl.t - D; if (bl.hit) F.ball.position.set(ex, Math.max(0.22, 3.04 - v * 5.5), ez); else F.ball.position.set(ex + Math.sign(ex || 1) * v * 1.9, Math.max(0.22, 3.1 + v * 2.4 - v * v * 9), ez + v * 2.3); } F.ball.rotation.x = -bl.t * 9; } }
      if (F.omi && nk > 0.3 && d < 26 && F.g.visible) lightAt(q.x, hRaw(q.x, q.y) + 2.2, q.y + 0.6, '#ffd0e4', 1.8 * nk, 6);
      if (F.tee) { const s = q.shot; if (s) { const u = Math.min(1, s.t / s.dur), e = 1 - (1 - u) * (1 - u), dz = -s.dist * e, gy2 = hRaw(q.x + s.side * e, q.y + dz) - hRaw(q.x, q.y); F.gball.position.set(s.side * e, 0.14 + gy2 * e + Math.sin(u * Math.PI) * s.dist * 0.3, dz); F.gball.scale.setScalar(1 + e * 2.2); } else { F.gball.position.set(0, 0.14, 0); F.gball.scale.setScalar(1); } }
      if (F.ramp) { const lv = q.live ? 1 : 0; F.orb.rotation.y = t * (1.2 + lv * 4); F.orb.position.y = 2.15 + Math.sin(t * 2.2) * 0.1; F.orb.scale.setScalar(1 + lv * 0.35 + Math.sin(t * (4 + lv * 8)) * 0.06); F.ring.rotation.x = t * 0.9; F.ring.rotation.y = t * 1.3; if (d < 26 && F.g.visible && (nk > 0.3 || lv)) lightAt(q.x, hRaw(q.x, q.y) + 2.2, q.y, '#ff5a8a', 2.2 + lv * 2, 8); }
      if (F.buoy) { if (q.done) { F.g.visible = false; continue; } F.g.position.y = WL + 0.02 + Math.sin(t * 1.6 + q.x) * 0.07; F.g.rotation.z = Math.sin(t * 1.1 + q.y) * 0.09; F.lamp.visible = Math.sin(t * 3) > 0; if (nk > 0.3 && d < 30 && F.g.visible) lightAt(q.x, WL + 2, q.y, '#3de8ff', 1.6 * nk, 6); }
      if (F.flag) { F.flag.material.color.set(q.z && q.z.mine ? '#5fe0c8' : '#ff5a8a'); F.flag.rotation.y = Math.sin(t * 1.7 + q.x) * 0.35; }
      if (F.fl) { F.fl.visible = q.flash > 0; if (q.flash > 0) F.fl.scale.setScalar(2 + q.flash * 14); F.lens.material.color.set(q.flash > 0 ? '#ffffff' : Math.sin(t * 3) > 0.6 ? '#ff7aa4' : '#7fd6ff'); if (q.flash > 0 && F.g.visible) lightAt(q.x, hRaw(q.x, q.y) + 3, q.y, '#ffffff', 4 * q.flash, 9); }
      if (F.tot && nk > 0.3 && d < 30 && F.g.visible) { const cs = Math.cos(q.yaw), sn = Math.sin(q.yaw); lightAt(q.x + sn * 0.2, hRaw(q.x, q.y) + 2.9, q.y + cs * 0.2, '#dff4ff', 2.2 * nk, 7); }
      if (F.board) { const k = q.open ? 0.9 + Math.sin(t * 2.4) * 0.1 : 0.42; F.board.material.color.setScalar(k); if (q.open && nk > 0.3 && d < 26 && F.g.visible) lightAt(q.x, hRaw(q.x, q.y) + 2.6, q.y + 1, '#ff6ad5', 1.4 * nk, 6); } } }
  const atmMap = new Map();
  function atmDraw(t) {
    const L = G.atms; if (!L || !L.length) { for (const F of atmMap.values()) F.g.visible = false; return; } const nk = NIGHT.value;
    for (const q of L) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let F = atmMap.get(q.id); if (d > 70) { if (F) F.g.visible = false; continue; } if (!F) { F = buildAtm(tm); bake(F.g, Object.values(F).filter(v => v !== F.g)); F.g.position.set(q.x, hRaw(q.x, q.y), q.y); F.g.rotation.y = Math.atan2(q.fx, q.fy); scene.add(F.g); atmMap.set(q.id, F); }
      F.g.visible = !chunks || chunks.visAt(q.x, q.y); F.scr.material.color.setHSL(0.46, 0.65, 0.55 + Math.sin(t * 2 + d) * 0.06); if (nk > 0.3 && d < 22 && F.g.visible) lightAt(q.x + q.fx * 0.6, hRaw(q.x, q.y) + 1.4, q.y + q.fy * 0.6, '#5fe0c8', 1.3 * nk, 3.5); }
  }
  const cashFx = []; let billGeo = null;
  function cashDraw(dt, t) {
    const L = G.cash || []; if (!billGeo && L.length) billGeo = new T.BoxGeometry(0.42, 0.014, 0.21);
    for (let i = 0; i < Math.max(L.length, cashFx.length); i++) { const q = L[i]; let F = cashFx[i];
      if (!q) { if (F) F.g.visible = false; continue; }
      if (!F) { const g = new T.Group(), m = tm('#7ad08a'), m2 = tm('#5fb874'); const notes = []; for (let k = 0; k < 3; k++) { const b = new T.Mesh(billGeo, k % 2 ? m2 : m); b.position.set((k - 1) * 0.05, 0.02 + k * 0.014, (k % 2) * 0.04); b.rotation.y = k * 0.5; g.add(b); notes.push(b); }
        const wal = new T.Mesh(new T.BoxGeometry(0.3, 0.07, 0.2), tm('#6a3f2a')); wal.position.y = 0.04; g.add(wal);
        const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#7affc0', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0.6 })); glow.scale.setScalar(0.9); glow.position.y = 0.25; g.add(glow);
        const spark = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffffff', transparent: true, depthWrite: false, blending: T.AdditiveBlending })); spark.scale.setScalar(0.25); g.add(spark);
        if (!cashFx.tex) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#7ad08a'; x.beginPath(); x.arc(32, 32, 29, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#fff'; x.font = '900 38px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', 32, 34); cashFx.tex = new T.CanvasTexture(c); cashFx.tex.colorSpace = T.SRGBColorSpace; }
        const tag = new T.Sprite(new T.SpriteMaterial({ map: cashFx.tex, transparent: true, depthWrite: false, toneMapped: false })); tag.scale.setScalar(0.34); tag.position.y = 0.75; g.add(tag);
        scene.add(g); F = cashFx[i] = { g, notes, wal, glow, spark, tag }; }
      const x = q.x / TS, z = q.y / TS; F.g.visible = true; F.g.position.set(x, gy(q.x, q.y) + 0.02, z); F.g.rotation.y = t * 0.6 + i;
      for (const b of F.notes) b.visible = !q.wal; F.wal.visible = !!q.wal; F.glow.material.opacity = 0.35 + Math.sin(t * 4 + i) * 0.2; F.tag.position.y = 0.72 + Math.sin(t * 3 + i) * 0.06;
      const ph = (t * 1.3 + i * 0.37) % 1; F.spark.position.set(0.1, 0.12 + ph * 0.25, 0); F.spark.material.opacity = Math.sin(ph * Math.PI) * 0.9; }
  }

  // metro entrances: a stairwell down through the sidewalk with railings on three sides and a lit M sign at the kerb
  const metroMap = new Map(); let metroTex = null;
  function mkMetro(q) {
    if (!metroTex) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ff6ad5'; x.beginPath(); x.arc(64, 64, 60, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.fill(); x.fillStyle = '#ff3fbf'; x.font = '900 72px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 64, 68); metroTex = new T.CanvasTexture(c); metroTex.colorSpace = T.SRGBColorSpace; }
    const g = new T.Group(), L = 2.3, W = 1.25, rail = tm('#c9d2e4'), dark = new T.MeshBasicMaterial({ color: '#0c0f1c' }), step = tm('#7d8598');
    const pit = new T.Mesh(new T.PlaneGeometry(W, L).rotateX(-Math.PI / 2), dark); pit.position.y = 0.03; g.add(pit);
    for (let k = 0; k < 6; k++) { const s = new T.Mesh(new T.BoxGeometry(W * 0.9, 0.02, 0.06), step); s.position.set(0, 0.035, -L / 2 + 0.25 + k * 0.17); s.material.transparent = true; g.add(s); }
    const add = (w, h, d, x, y, z, m = rail) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.castShadow = true; g.add(b); return b; };
    for (const sx of [-1, 1]) { add(0.05, 0.05, L, sx * W / 2, 0.62, 0); for (let k = 0; k < 4; k++) add(0.04, 0.62, 0.04, sx * W / 2, 0.31, -L / 2 + 0.05 + k * (L - 0.1) / 3); add(0.06, 0.4, L, sx * (W / 2 + 0.03), 0.2, 0, tm('#3a4152')); }
    add(W, 0.05, 0.05, 0, 0.62, L / 2); add(W + 0.12, 0.4, 0.06, 0, 0.2, L / 2 + 0.03, tm('#3a4152'));
    const pole = add(0.07, 1.9, 0.07, W / 2 + 0.28, 0.95, -L / 2 + 0.2, tm('#2a2f3c'));
    const sign = new T.Mesh(new T.CircleGeometry(0.34, 32), new T.MeshBasicMaterial({ map: metroTex, toneMapped: false, side: T.DoubleSide })); sign.position.set(W / 2 + 0.28, 2.0, -L / 2 + 0.2); g.add(sign);
    const glow = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff6ad5', transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 })); glow.position.copy(sign.position); glow.scale.setScalar(1.6); g.add(glow);
    // the stairs run along the sidewalk (kerb across them), the open end towards the plaza side of the block
    g.position.set(q.x, hRaw(q.x, q.y), q.y); g.rotation.y = q.kx ? 0 : Math.PI / 2; if (q.kx > 0 || q.ky > 0) g.rotation.y += Math.PI; bake(g, [sign, glow]); scene.add(g); return { g, sign, glow };
  }
  function metroDraw(t) {
    const L = G.metro; if (!L || !L.length) { for (const F of metroMap.values()) F.g.visible = false; return; } const nk = NIGHT.value;
    for (const q of L) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let F = metroMap.get(q.id); if (d > 90) { if (F) F.g.visible = false; continue; } if (!F) { F = mkMetro(q); metroMap.set(q.id, F); }
      F.g.visible = !chunks || chunks.visAt(q.x, q.y); F.sign.rotation.y = cam.yaw - F.g.rotation.y; F.glow.material.opacity = 0.25 + nk * 0.6;
      if (nk > 0.25 && d < 30 && F.g.visible) lightAt(q.x, hRaw(q.x, q.y) + 2, q.y, '#ff6ad5', 1.6 * nk, 4); }
  }
  function tagDraw(t) {
    const L = G.tags; if (!L) { for (const F of tagMap.values()) F.g.visible = false; return; } const nk = NIGHT.value;
    for (const q of L) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let F = tagMap.get(q.id); if (d > 80) { if (F) F.g.visible = false; continue; } if (!F) { F = mkTag(q); tagMap.set(q.id, F); }
      F.g.visible = !chunks || chunks.visAt(q.x, q.y); F.ol.visible = q.p < 1; F.ol.material.opacity = 0.6 + 0.4 * Math.sin(t * 3) * (q.done ? 0 : 1);
      F.art.visible = q.p > 0; F.art.material.opacity = Math.min(1, q.p * 1.15); F.art.material.color.setScalar(0.92 + nk * 0.9);
      if (q.done && nk > 0.25 && d < 26 && F.g.visible) lightAt(q.x + q.nx * 1.2, hRaw(q.x, q.y) + 1, q.y + q.ny * 1.2, q.col[0], 2.4 * nk, 4.5); }
  }
  function wbDraw(dt, t) {
    const v = G.wboss; if (!v) { if (wbFx) wbFx.g.visible = false; return; } const d = Math.hypot(v.x - tgt.x, v.y - tgt.z); if (d > 110 && !wbFx) return; if (!wbFx) wbFx = mkWb(v);
    const F = wbFx; F.g.visible = d < 110; if (!F.g.visible) { for (const q of F.tel) q.d.visible = false; for (const m of F.spk) m.visible = false; for (const q of F.pyl) q.p.visible = q.link.visible = false; return; }
    const col = v.el ? WB_EL[v.el] : WB_COL3, sleep = v.phase === 'sleep'; _wbc.set(col);
    F.h += ((sleep ? 1.9 : 1.6 + v.alt * 1.3) - F.h) * Math.min(1, dt * 3); const cy = F.h + Math.sin(t * 1.6) * 0.12;
    F.core.position.set(0, cy, 0); F.core.rotation.y = t * (sleep ? 0.4 : 1.2); const hk = v.hit > 0 ? 1.18 : 1; F.gem.scale.setScalar(hk); F.cm.color.copy(_wbc).lerp(new T.Color('#ffffff'), 0.45);
    F.halo.material.color.copy(_wbc); F.halo.material.opacity = sleep ? (v.ready ? 0.55 : 0.2) : 0.75 + Math.sin(t * 5) * 0.15; F.halo.scale.setScalar(sleep ? 3 : v.phase === 'open' ? 5.5 : 4.2);
    F.edgeM.color.copy(_wbc); F.faceM.color.copy(_wbc); F.faceM.opacity = v.phase === 'shell' ? 0.12 + v.sk * 0.2 : 0.06; F.sm.color.copy(_wbc); F.rm.color.copy(_wbc); F.rm.opacity = sleep ? 0.22 : 0.45 + Math.sin(t * 3) * 0.1;
    F.rune.rotation.y = t * 0.15; F.beacon.visible = sleep && v.ready; F.beacon.material.color.copy(_wbc);
    // the shell: closed on the corners of a cube round the core, fallen on the ground when open, a wide orbit during the pylons
    const near = d < 35; if (F.near !== near) { F.near = near; for (const c of F.cubes) c.c.visible = near; F.faceI.visible = near; F.cubeI.castShadow = F.om.castShadow = near; } // far off: just the dark cubes
    F.cubes.forEach((c, i) => { const sx = i & 1 ? 1 : -1, sy = i & 2 ? 1 : -1, sz = i & 4 ? 1 : -1; let px, py, pz, rx = 0, ry = 0, rz = 0;
      if (v.phase === 'open') { const a = i / 8 * 6.28 + 0.3, r = 1.7 + (i % 3) * 0.35; px = Math.cos(a) * r; pz = Math.sin(a) * r; py = 0.33; rx = i * 0.7; rz = i * 0.4; }
      else if (v.phase === 'rise') { const a = i / 8 * 6.28 + t * 1.4; px = Math.cos(a) * 2.4; pz = Math.sin(a) * 2.4; py = cy + Math.sin(t * 2 + i) * 0.4; rx = t + i; ry = t * 1.3; }
      else { const spin = t * (sleep ? 0.3 : 0.9), br = 0.7 + (sleep ? 0 : Math.sin(t * 4) * 0.05), ca = Math.cos(spin), sa = Math.sin(spin), lx = sx * br, lz = sz * br; px = lx * ca - lz * sa; pz = lx * sa + lz * ca; py = cy + sy * br; ry = -spin; }
      c.p.set(px, py, pz); c.c.position.lerp(c.p, Math.min(1, dt * (v.phase === 'open' ? 6 : 4))); c.c.rotation.x += (rx - c.c.rotation.x) * Math.min(1, dt * 4); c.c.rotation.y += (ry - c.c.rotation.y) * Math.min(1, dt * 6); c.c.rotation.z += (rz - c.c.rotation.z) * Math.min(1, dt * 4); c.c.updateMatrix(); F.cubeI.setMatrixAt(i, c.c.matrix); F.faceI.setMatrixAt(i, c.c.matrix); }); F.cubeI.instanceMatrix.needsUpdate = F.faceI.instanceMatrix.needsUpdate = true;
    lightAt(v.x, F.y0 + cy, v.y, col, sleep ? 1.5 : 3, 9);
    // telegraphs and spikes
    F.tel.forEach((q, i) => { const s = v.tele[i]; q.d.visible = !!s; if (!s) return; q.d.position.set(s.x, gy(s.x * TS, s.y * TS) + 0.06, s.y); q.d.scale.setScalar(s.r); q.f.scale.setScalar(Math.max(0.05, s.u)); q.f.material.opacity = 0.25 + s.u * 0.35; q.e.material.opacity = 0.6 + Math.sin(t * 20) * 0.3; });
    F.spk.forEach((m, i) => { const s = v.spikes[i]; m.visible = !!s; if (!s) return; const k = s.u < 0.2 ? s.u / 0.2 : 1 - (s.u - 0.2) / 0.8; m.position.set(s.x, gy(s.x * TS, s.y * TS), s.y); m.scale.set(s.r * 1.2, Math.max(0.01, k) * 1.4, s.r * 1.2); m.rotation.y = i; m.material.opacity = Math.min(1, k * 2); });
    F.nova.visible = F.novaW.visible = !!v.nova; if (v.nova) { F.nova.scale.setScalar(v.nova.r); F.novaW.scale.set(v.nova.r, 1, v.nova.r); F.novaM.color.copy(_wbc); F.novaM.opacity = 0.9 * (1 - v.nova.u * 0.6); F.novaW.material.opacity = 0.3 * (1 - v.nova.u); }
    F.beam.visible = !!v.beam; if (v.beam) { F.beam.position.set(0, Math.max(0.6, cy - 0.6), 0); F.beam.rotation.set(0, -v.beam.a, v.beam.on ? -0.06 : 0); F.beam.scale.set(v.beam.on ? 11 : 11, v.beam.on ? 1 : 0.3, v.beam.on ? 1 : 0.3); F.beamM.opacity = v.beam.on ? 0.95 : 0.35 + Math.sin(t * 30) * 0.2; F.beam.children[1].material.color.copy(_wbc); }
    F.pyl.forEach((q, i) => { const p = v.pylons[i]; q.p.visible = !!p && !p.dead; q.link.visible = q.p.visible; if (!q.p.visible) return; const py = gy(p.x * TS, p.y * TS); q.p.position.set(p.x, py, p.y); q.cr.rotation.y = t * 2; q.cr.position.y = 1.75 + Math.sin(t * 3 + i) * 0.1; q.cr.scale.setScalar(p.hit > 0 ? 1.3 : 1);
      const a = new T.Vector3(p.x, py + 1.75, p.y), b = new T.Vector3(v.x, F.y0 + cy, v.y), L = a.distanceTo(b); q.link.position.copy(a); q.link.lookAt(b); q.link.scale.set(1 + Math.sin(t * 12 + i) * 0.3, 1 + Math.sin(t * 12 + i) * 0.3, L); });
  }
  // elemental puzzles: weathered stone pillars round a rune circle that holds the chest down. Torches carry a bowl that
  // takes a flame when struck and dims as it burns down; seals carry a ring in their element's colour that wakes when hit
  const puzMap = new Map(); let puzFx = null;
  const mkPuzFx = () => ({ pillar: mergeGeo([new T.CylinderGeometry(0.15, 0.2, 0.95, 8).translate(0, 0.475, 0), new T.CylinderGeometry(0.24, 0.26, 0.1, 8).translate(0, 0.05, 0), new T.BoxGeometry(0.3, 0.08, 0.3).translate(0, 0.98, 0), new T.CylinderGeometry(0.19, 0.19, 0.05, 8).translate(0, 0.3, 0), new T.CylinderGeometry(0.17, 0.17, 0.05, 8).translate(0, 0.72, 0)]),
    bowl: new T.CylinderGeometry(0.2, 0.11, 0.14, 10, 1, true).translate(0, 1.09, 0), ring: new T.TorusGeometry(0.27, 0.03, 8, 36), gem: new T.OctahedronGeometry(0.08, 0),
    rune: new T.RingGeometry(0.9, 1.05, 48).rotateX(-Math.PI / 2), rune2: new T.RingGeometry(0.55, 0.6, 6).rotateX(-Math.PI / 2), stone: tm('#8d93a8'), dark: tm('#3a3a48') });
  function mkPuz(q) { if (!puzFx) puzFx = mkPuzFx(); const F = puzFx, g = new T.Group(), y0 = gy(q.x * TS, q.y * TS); g.position.set(q.x, y0, q.y); scene.add(g);
    const parts = []; const pg = mergeGeo(q.tot.map(o => F.pillar.clone().translate(o.x - q.x, gy(o.x * TS, o.y * TS) - y0, o.y - q.y))); const pm = new T.Mesh(pg, F.stone); pm.castShadow = pm.receiveShadow = true; g.add(pm);
    const add = (c, o = {}) => new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, side: T.DoubleSide, ...o });
    for (const o of q.tot) { const t = new T.Group(); t.position.set(o.x - q.x, gy(o.x * TS, o.y * TS) - y0, o.y - q.y); g.add(t); const it = { t };
      if (q.kind === 'torch') { const b = new T.Mesh(F.bowl, F.dark); t.add(b); it.fl = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ff7a3a', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); it.fl.position.y = 1.45; t.add(it.fl);
        it.core = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#ffd9c2', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); it.core.position.y = 1.24; t.add(it.core); }
      else { it.rm = add('#ffffff'); it.ring = new T.Mesh(F.ring, it.rm); it.ring.position.y = 1.35; t.add(it.ring); it.gm = new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); it.gem = new T.Mesh(F.gem, it.gm); it.gem.position.y = 1.35; t.add(it.gem); it.halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); it.halo.position.y = 1.35; t.add(it.halo); }
      parts.push(it); }
    const rm = add('#8ff6ff', { opacity: 0.5 }), rune = new T.Mesh(F.rune, rm); rune.position.y = 0.04; g.add(rune); const rune2 = new T.Mesh(F.rune2, rm); rune2.position.y = 0.05; g.add(rune2);
    const lock = new T.Mesh(new T.OctahedronGeometry(0.22, 0).scale(1, 1.4, 1), new T.MeshBasicMaterial({ color: '#bff8ff', toneMapped: false })); lock.position.y = 0.9; g.add(lock);
    g.userData = { parts, rune, rune2, rm, lock }; return g; }
  const _pc = new T.Color();
  function puzzleDraw(t) {
    const L = G.puzzles; if (!L) { for (const g of puzMap.values()) g.visible = false; return; }
    for (const q of L) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let g = puzMap.get(q.id); if (d > 60) { if (g) g.visible = false; continue; } if (!g) { g = mkPuz(q); puzMap.set(q.id, g); }
      g.visible = true; const u = g.userData; u.rune.visible = u.rune2.visible = u.lock.visible = !q.done; if (!q.done) { u.rune.rotation.y = t * 0.3; u.rune2.rotation.y = -t * 0.5; u.rm.opacity = 0.35 + Math.sin(t * 2) * 0.12; u.lock.rotation.y = t * 1.2; u.lock.position.y = 0.9 + Math.sin(t * 1.8) * 0.06; }
      q.tot.forEach((o, i) => { const it = u.parts[i]; if (!it) return; const k = o.lit;
        if (q.kind === 'torch') { const on = k > 0, fl = on ? (0.9 + Math.sin(t * 17 + i) * 0.08 + Math.sin(t * 7.3 + i * 2) * 0.06) * (k < 0.25 ? 0.6 + 0.4 * Math.abs(Math.sin(t * 12)) : 1) : 0;
          it.fl.visible = it.core.visible = on; if (on) { it.fl.scale.set(0.95 * fl, 1.35 * fl, 1); it.core.scale.setScalar(0.42 * fl); if (d < 30) lightAt(o.x, g.position.y + 1.4, o.y, '#ff7a3a', 2.4 * fl, 4); } }
        else { _pc.set(o.el ? ({ pyro: '#ff6a2b', hydro: '#4fb4ff', electro: '#c99bff', cryo: '#8fd3ff', anemo: '#5fe0c8' })[o.el] : '#ffffff'); const on = k > 0;
          it.rm.color.copy(_pc).multiplyScalar(on ? 1.4 : 0.35); it.gm.color.copy(_pc).multiplyScalar(on ? 1.2 : 0.4); it.ring.rotation.set(Math.PI / 2 + Math.sin(t + i) * 0.2, t * (on ? 2.4 : 0.6), 0); it.gem.rotation.y = -t * 2; it.gem.position.y = 1.35 + Math.sin(t * 2 + i) * 0.04; it.halo.material.color.copy(_pc); it.halo.material.opacity = on ? 0.9 : 0.25; it.halo.scale.setScalar(on ? 1.1 + Math.sin(t * 4 + i) * 0.1 : 0.6);
          if (on && d < 30) lightAt(o.x, g.position.y + 1.4, o.y, '#' + _pc.getHexString(), 1.8, 3.5); } }); }
  }
  // burst aura: motes of the element spiral up round the hero while the cinematic plays, over a ring on the ground
  let bAura = null;
  function burstDraw(t) {
    const bc = G.burstCine; if (!bAura) { if (!bc) return; const sp = []; for (let i = 0; i < 16; i++) { const s2 = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); s2.visible = false; scene.add(s2); sp.push(s2); }
      const ring = new T.Mesh(new T.RingGeometry(0.55, 0.75, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); ring.visible = false; scene.add(ring); bAura = { sp, ring }; }
    const on = !!bc; bAura.ring.visible = on; for (const s2 of bAura.sp) s2.visible = on; if (!on) return;
    const P = G.P, hx = P.x / TS, hz = P.y / TS, hy = gy(P.x, P.y), u = bc.u;
    bAura.ring.position.set(hx, hy + 0.04, hz); bAura.ring.material.color.set(bc.col); bAura.ring.scale.setScalar(0.6 + u * 1.4); bAura.ring.material.opacity = 0.9 * (1 - u * 0.6);
    bAura.sp.forEach((s2, i) => { const k = i / 16, a = k * 6.283 + t * 3.2 + u * 4, r = 0.75 - u * 0.35 + Math.sin(i * 1.7) * 0.12, h = ((k * 1.6 + u * 1.4) % 1.3);
      s2.position.set(hx + Math.cos(a) * r, hy + 0.1 + h, hz + Math.sin(a) * r); s2.material.color.set(bc.col); s2.scale.setScalar(0.18 + 0.12 * Math.sin(i + t * 9) ** 2); s2.material.opacity = 0.9; });
    lightAt(hx, hy + 1, hz, bc.col, 4, 5);
  }
  // stunt ramps: a steel kicker on two legs, glowing chevrons up its face (pink until you clear it, teal after) and a lit lip
  const rampMap = new Map(); let rampFx = null;
  const mkRampFx = () => { const W = 2 * 0.78, L = 2.6, H = 0.95, sh = new T.Shape(); sh.moveTo(-L, 0); sh.lineTo(0, H); sh.lineTo(0, 0); sh.lineTo(-L, 0);
    const body = new T.ExtrudeGeometry(sh, { depth: W, bevelEnabled: false }).translate(0, 0, -W / 2).rotateY(-Math.PI / 2); // along +z, up the slope toward the lip at z=0
    const chev = (() => { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const x = c.getContext('2d'); x.clearRect(0, 0, 128, 256); x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = '#fff';
      for (let i = 0; i < 4; i++) { const y = 218 - i * 58; x.globalAlpha = 0.45 + i * 0.18; x.beginPath(); x.moveTo(22, y + 26); x.lineTo(64, y - 6); x.lineTo(106, y + 26); x.stroke(); } const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const face = new T.PlaneGeometry(W * 0.86, Math.hypot(L, H) * 0.94).rotateX(-Math.PI / 2).rotateX(-Math.atan2(H, L)).translate(0, H / 2 + 0.012, -L / 2);
    return { body, face, chev, steel: tm('#353b55'), rail: tm('#c9d4ec'), lipG: new T.BoxGeometry(W, 0.06, 0.08).translate(0, H, -0.02), W, L, H, rails: mergeGeo([-1, 1].map(sx => new T.BoxGeometry(0.06, 0.06, Math.hypot(L, H)).rotateX(-Math.atan2(H, L)).translate(sx * (W / 2 - 0.03), H / 2 + 0.03, -L / 2))) }; };
  function mkRamp(r) { if (!rampFx) rampFx = mkRampFx(); const f = rampFx, g = new T.Group(), b = new T.Mesh(f.body, f.steel); b.castShadow = b.receiveShadow = true; g.add(b);
    const cm = new T.MeshBasicMaterial({ map: f.chev, color: '#ff6ad5', transparent: true, depthWrite: false, toneMapped: false, blending: T.AdditiveBlending }), face = new T.Mesh(f.face, cm); g.add(face);
    const lm = new T.MeshBasicMaterial({ color: '#ff6ad5', toneMapped: false }), lip = new T.Mesh(f.lipG, lm); g.add(lip);
    g.add(new T.Mesh(f.rails, f.rail));
    g.userData = { cm, lm }; g.rotation.y = r.a; g.position.set(r.x, hRaw(r.x, r.y), r.y); scene.add(g); return g; }
  const _rc = new T.Color();
  function rampDraw(t) {
    const L = G.ramps; if (!L || !L.length) { for (const g of rampMap.values()) g.visible = false; return; }
    for (const r of L) { const d = Math.hypot(r.x - tgt.x, r.y - tgt.z); let g = rampMap.get(r.id); if (d > 70) { if (g) g.visible = false; continue; } if (!g) { g = mkRamp(r); rampMap.set(r.id, g); }
      g.visible = true; const u = g.userData, k = 0.6 + 0.4 * Math.sin(t * 4 - d * 0.2); _rc.set(r.done ? '#5affc8' : '#ff6ad5'); u.cm.color.copy(_rc).multiplyScalar(k + NIGHT.value * 0.4); u.lm.color.copy(_rc);
      if (NIGHT.value > 0.3 && d < 30) lightAt(r.x, g.position.y + 1.2, r.y, r.done ? '#5affc8' : '#ff6ad5', 3 * NIGHT.value, 5); }
  }
  // waypoints: a stepped stone plinth, a slim column with light in its seams and a crystal turning in two rings above it. Dark
  // and still until you attune it; then it burns teal, with a thin beacon into the sky so you can find it across the city
  let wpFx = null; const wpMap = new Map();
  const mkWpFx = () => { const add = o => new T.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false, side: T.DoubleSide, ...o });
    const fade = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.7, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const stone = tm('#3a4160'), dark = tm('#232840'), trim = tm('#c9d4ec');
    const G1 = { s1: new T.CylinderGeometry(1.15, 1.25, 0.18, 6).translate(0, 0.09, 0), s2: new T.CylinderGeometry(0.86, 0.95, 0.2, 6).translate(0, 0.28, 0), lip: new T.CylinderGeometry(0.9, 0.9, 0.04, 6).translate(0, 0.4, 0),
      col: new T.CylinderGeometry(0.14, 0.22, 1.7, 6).translate(0, 1.23, 0), cap: new T.ConeGeometry(0.3, 0.26, 6).rotateX(Math.PI).translate(0, 2.2, 0), seam: new T.BoxGeometry(0.03, 1.45, 0.03).translate(0, 1.15, 0),
      gem: new T.OctahedronGeometry(0.3, 0).scale(0.7, 1.35, 0.7), ring: new T.TorusGeometry(0.55, 0.018, 6, 48), dec: new T.RingGeometry(1.25, 1.45, 6, 1).rotateX(-Math.PI / 2), beam: new T.CylinderGeometry(0.07, 0.07, 1, 8, 1, true).translate(0, 0.5, 0),
      glow: new T.PlaneGeometry(1, 1) };
    G1.dk = mergeGeo([G1.s2, G1.col]); G1.tr = mergeGeo([G1.lip, G1.cap]); G1.seams = mergeGeo([0, 1, 2].map(i => { const a = i * 2.094 + 0.52; return G1.seam.clone().rotateY(-a).translate(Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17); }));
    return { add, fade, stone, dark, trim, G1 }; };
  function mkWp(q) { if (!wpFx) wpFx = mkWpFx(); const { add, fade, stone, dark, trim, G1 } = wpFx, g = new T.Group(), m = (geo, mat) => { const o = new T.Mesh(geo, mat); g.add(o); return o; };
    const s1 = m(G1.s1, stone), s2 = m(G1.dk, dark); s1.receiveShadow = s2.receiveShadow = true; s2.castShadow = true; m(G1.tr, trim);
    const lit = add({ color: '#6ff2ff' }); m(G1.seams, lit);
    const gemM = new T.MeshBasicMaterial({ color: '#6ff2ff', toneMapped: false }), gem = m(G1.gem, gemM), rm = add({ color: '#bff9ff' }), r1 = m(G1.ring, rm), r2 = m(G1.ring, rm); r2.scale.setScalar(0.78);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: '#6ff2ff', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); halo.scale.setScalar(1.8); g.add(halo);
    const dec = m(G1.dec, add({ color: '#6ff2ff', opacity: 0.5 })); dec.position.y = 0.03; const beam = m(G1.beam, add({ color: '#8ff6ff', map: fade, opacity: 0.35 })); beam.position.y = 2.5; beam.scale.set(1, 26, 1);
    g.scale.setScalar(0.62); g.userData = { gem, gemM, r1, r2, halo, lit, rm, dec, beam, on: null, flash: 0 }; scene.add(g); return g; }
  const _wc = new T.Color(), _wl = new T.Color('#55617f'), _wo = new T.Color('#6ff2ff');
  function wpDraw(dt, t) {
    const L = G.waypoints; if (!L || !L.length) { for (const g of wpMap.values()) g.visible = false; return; }
    for (const q of L) { const d = Math.hypot(q.x - tgt.x, q.y - tgt.z); let g = wpMap.get(q.id); if (d > 75) { if (g) g.visible = false; continue; } if (!g) { g = mkWp(q); wpMap.set(q.id, g); g.position.set(q.x, gy(q.x * TS, q.y * TS) - 0.04, q.y); }
      g.visible = true; const u = g.userData; if (u.on === false && q.on) u.flash = 1.6; u.on = q.on; u.flash = Math.max(0, u.flash - dt);
      const on = q.on ? 1 : 0, fl = u.flash / 1.6, bob = Math.sin(t * 1.8 + q.x) * 0.08;
      u.gem.position.y = 2.75 + bob; u.gem.rotation.y = t * (on ? 1.4 : 0.3); u.r1.position.y = u.r2.position.y = u.halo.position.y = 2.75 + bob;
      u.r1.rotation.set(1.2 + Math.sin(t * 0.7) * 0.2, t * 0.9, 0); u.r2.rotation.set(-0.9, -t * 1.3, 0.5); u.r1.visible = u.r2.visible = on || fl > 0;
      _wc.copy(_wl).lerp(_wo, on); u.gemM.color.copy(_wc).multiplyScalar(1 + fl * 2); u.lit.color.copy(_wc); u.lit.opacity = on ? 0.75 + Math.sin(t * 2.4) * 0.2 : 0.25;
      u.halo.material.opacity = on ? 0.55 + NIGHT.value * 0.3 + fl : 0.12; u.halo.scale.setScalar(1.8 + fl * 4); u.rm.opacity = on ? 0.7 : fl;
      u.halo.visible = u.dec.visible = !!on || fl > 0; u.dec.material.opacity = on ? 0.35 + Math.sin(t * 2) * 0.12 : 0.1; u.dec.scale.setScalar(1 + fl * 1.5); u.beam.visible = !!on; u.beam.material.opacity = (0.22 + NIGHT.value * 0.25) * clamp((d - 4) / 10) + fl;
      if (on && NIGHT.value > 0.25 && d < 40) lightAt(q.x, g.position.y + 2.7, q.y, '#6ff2ff', 4 * NIGHT.value, 6); }
  }
  function tuneDraw(t) {
    for (const m of GLOW_MATS.values()) m.opacity = 0.45 + NIGHT.value * 0.55; // underglow: there by day, vivid at night
    const s = G.tuneShop; if (!s || !CITY.ready) { if (tuneG) tuneG.visible = false; return; }
    if (!tuneG || tuneAt !== s) { if (tuneG) scene.remove(tuneG); tuneAt = s; const g = new T.Group(), dark = tm('#22243a'), y0 = hRaw(s.x, s.y);
      const neon = c => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false }), pink = neon('#ff4fa3'), cyan = neon('#3de8ff');
      const box = (w, h, d, x, y, z, m) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); if (m === dark) q.castShadow = true; g.add(q); return q; };
      const HW = 3.05, H = 4.6;
      for (const sx of [-1, 1]) { box(0.36, H, 0.36, sx * HW, H / 2, 0, dark); box(0.06, H - 0.4, 0.06, sx * (HW - 0.2), H / 2, 0.2, sx < 0 ? pink : cyan); box(0.06, H - 0.4, 0.06, sx * (HW - 0.2), H / 2, -0.2, sx < 0 ? pink : cyan); }
      box(HW * 2 + 0.36, 0.7, 0.42, 0, H + 0.2, 0, dark); box(HW * 2, 0.05, 0.05, 0, H - 0.12, 0.23, pink); box(HW * 2, 0.05, 0.05, 0, H - 0.12, -0.23, pink); box(HW * 2, 0.05, 0.05, 0, H + 0.52, 0.23, cyan); box(HW * 2, 0.05, 0.05, 0, H + 0.52, -0.23, cyan);
      const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = '900 64px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = '#ff4fa3'; x.shadowBlur = 18; x.fillStyle = '#ffd6f0'; x.fillText('TUNE · SHOP', 256, 50); x.shadowBlur = 0; x.fillStyle = '#ffffff'; x.fillText('TUNE · SHOP', 256, 50);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const sm = new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, depthWrite: false });
      for (const sz of [1, -1]) { const q = new T.Mesh(new T.PlaneGeometry(4.6, 0.86), sm); q.position.set(0, H + 0.2, sz * 0.23); if (sz < 0) q.rotation.y = Math.PI; g.add(q); }
      const bay = new T.Mesh(new T.RingGeometry(1.55, 1.75, 48).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff4fa3', transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); bay.position.y = 0.05; g.add(bay);
      const pool = new T.Mesh(new T.PlaneGeometry(4.4, 4.4).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#a77bff', map: glowTex, transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); pool.position.y = 0.04; g.add(pool);
      g.userData = { bay, pool }; g.position.set(s.x, y0, s.y); scene.add(g); tuneG = g; }
    tuneG.visible = Math.hypot(s.x - tgt.x, s.y - tgt.z) < 70; if (!tuneG.visible) return; const u = tuneG.userData, k = 0.5 + 0.5 * Math.sin(t * 3);
    u.bay.material.opacity = 0.35 + k * 0.5; u.bay.scale.setScalar(1 + k * 0.06); u.pool.material.opacity = 0.18 + NIGHT.value * 0.35;
    if (NIGHT.value > 0.2) { lightAt(s.x - 2.8, tuneG.position.y + 3, s.y, '#ff4fa3', 5 * NIGHT.value, 7); lightAt(s.x + 2.8, tuneG.position.y + 3, s.y, '#3de8ff', 5 * NIGHT.value, 7); }
  }
  // Sakura Wash: a short glass tunnel over the west avenue with two tall brush rollers and one across the top, all spinning
  // hard while you are being washed; after a wash your car glints with little stars for a while
  let washG = null, washAt = null, glint = null;
  function washDraw(dt, t) {
    const s = G.washSpot; if (!s || !CITY.ready) { if (washG) washG.visible = false; } else {
    if (!washG || washAt !== s) { if (washG) scene.remove(washG); washAt = s; const g = new T.Group(), dark = tm('#262a3c'), y0 = hRaw(s.x, s.y);
      const neon = c => new T.MeshBasicMaterial({ color: c, toneMapped: false, fog: false }), pink = neon('#ff6ad5'), mint = neon('#5fffd8');
      const glass = new T.MeshStandardMaterial({ color: '#ffc4ea', transparent: true, opacity: 0.22, roughness: 0.1, metalness: 0.1, depthWrite: false, side: T.DoubleSide });
      const box = (w, h, d, x, y, z, m) => { const q = new T.Mesh(new T.BoxGeometry(w, h, d), m); q.position.set(x, y, z); if (m === dark) q.castShadow = true; g.add(q); return q; };
      const HW = 3.05, H = 3.9, L = 2.4;
      for (const sx of [-1, 1]) { for (const sz of [-1, 1]) box(0.3, H, 0.3, sx * HW, H / 2, sz * L, dark); box(0.06, H, L * 2, sx * HW, H / 2, 0, glass); box(0.05, 0.05, L * 2, sx * (HW - 0.18), H - 0.25, 0, sx < 0 ? pink : mint); }
      box(HW * 2 + 0.3, 0.35, L * 2 + 0.3, 0, H + 0.12, 0, dark);
      for (const sz of [-1, 1]) { box(HW * 2, 0.05, 0.05, 0, H - 0.05, sz * (L + 0.17), pink); }
      const c = document.createElement('canvas'); c.width = 512; c.height = 96; const x = c.getContext('2d'); x.font = '900 60px system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
      x.shadowColor = '#ff6ad5'; x.shadowBlur = 18; x.fillStyle = '#ffe0f4'; x.fillText('SAKURA WASH', 256, 50); x.shadowBlur = 0; x.fillStyle = '#ffffff'; x.fillText('SAKURA WASH', 256, 50);
      const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace; const sm = new T.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, depthWrite: false });
      for (const sz of [1, -1]) { const q = new T.Mesh(new T.PlaneGeometry(4.8, 0.9), sm); q.position.set(0, H + 0.62, sz * (L + 0.16)); if (sz < 0) q.rotation.y = Math.PI; g.add(q); box(5, 0.9, 0.08, 0, H + 0.62, sz * (L + 0.1), dark); }
      // the brushes: fat cylinders in candy stripes of bristle, pink, white and mint
      const bc = document.createElement('canvas'); bc.width = 64; bc.height = 128; const bx = bc.getContext('2d'); for (let i = 0; i < 16; i++) { bx.fillStyle = ['#ff8fdc', '#ffffff', '#7fffe0', '#ffc4ea'][i % 4]; bx.fillRect(i * 4, 0, 4, 128); }
      for (let i = 0; i < 260; i++) { bx.fillStyle = `rgba(255,255,255,${Math.random() * 0.5})`; bx.fillRect(Math.random() * 64, Math.random() * 128, 1, 4 + Math.random() * 8); }
      const btex = new T.CanvasTexture(bc); btex.colorSpace = T.SRGBColorSpace; btex.wrapS = T.RepeatWrapping; btex.repeat.set(3, 1); const bm = new T.MeshLambertMaterial({ map: btex });
      const brushes = []; for (const sx of [-1, 1]) { const b = new T.Mesh(new T.CylinderGeometry(0.62, 0.62, 2.5, 20), bm); b.position.set(sx * 2.05, 1.4, 0); g.add(b); brushes.push(b); box(0.08, 0.3, 0.08, sx * 2.05, 2.8, 0, dark); }
      const top = new T.Mesh(new T.CylinderGeometry(0.5, 0.5, 3.9, 20), bm); top.rotation.z = Math.PI / 2; top.position.set(0, 2.55, 0.9); g.add(top); brushes.push(top);
      const pool = new T.Mesh(new T.PlaneGeometry(6, 5).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff6ad5', map: glowTex, transparent: true, opacity: 0.3, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); pool.position.y = 0.05; g.add(pool);
      g.userData = { brushes, pool }; g.position.set(s.x, y0, s.y); scene.add(g); washG = g; }
    washG.visible = Math.hypot(s.x - tgt.x, s.y - tgt.z) < 70;
    if (washG.visible) { const u = washG.userData, J = G.washJob, sp = J ? 14 : 0.6; u.brushes[0].rotation.y += dt * sp; u.brushes[1].rotation.y -= dt * sp; u.brushes[2].rotation.x += dt * sp * 0.8;
      if (J) { const k = J.k; u.brushes[2].position.z = 0.9 - k * 1.8; u.brushes[0].position.x = -2.05 + Math.sin(k * Math.PI) * 0.75; u.brushes[1].position.x = 2.05 - Math.sin(k * Math.PI) * 0.75; } else { u.brushes[2].position.z = 0.9; u.brushes[0].position.x = -2.05; u.brushes[1].position.x = 2.05; }
      u.pool.material.opacity = 0.15 + NIGHT.value * 0.35 + (J ? 0.2 : 0);
      if (NIGHT.value > 0.2 || J) lightAt(s.x, washG.position.y + 3, s.y, '#ff6ad5', 4 * Math.max(NIGHT.value, J ? 0.6 : 0), 7); } }
    // the glint on a freshly washed car
    const car = G.P.car, on = car && !car.boat && car.shine > 0;
    if (!glint) { glint = []; for (let i = 0; i < 10; i++) { const m = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color: i % 2 ? '#ffffff' : '#ffc4ea', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false })); m.visible = false; scene.add(m); glint.push({ m, ph: Math.random() * 6.28, sp: 1.5 + Math.random() * 2 }); } }
    for (const q of glint) { q.m.visible = !!on; if (!on) continue; const px = G.P.x / TS, pz = G.P.y / TS, a = q.ph * 3.1, f = Math.max(0, Math.sin(t * q.sp + q.ph)) ** 6;
      if (f < 0.02) { q.ox = Math.cos(a + t) * 0.9; q.oz = Math.sin(a * 1.7 + t) * 1.5; q.oy = 0.5 + ((q.ph * 7) % 1) * 0.7; }
      q.m.position.set(px + (q.ox || 0), hRaw(px, pz) + (q.oy || 0.8), pz + (q.oz || 0)); q.m.scale.setScalar(0.12 + f * 0.5 * Math.min(1, car.shine / 6)); q.m.material.opacity = f; }
  }
  // wind currents: streaks of air spiralling up a faint column, a ring of light where it leaves the ground
  let windFx = null; const WS = 30, WMAX = 10;
  const mkWind = () => { const add = o => new T.MeshBasicMaterial({ color: '#bff7ee', transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, fog: false, side: T.DoubleSide, ...o });
    const fade = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,.15)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const Q = WS * WMAX, geo = new T.BufferGeometry(), pos = new Float32Array(Q * 12), uv = new Float32Array(Q * 8), idx = [];
    for (let i = 0; i < Q; i++) { uv.set([0, 0, 1, 0, 1, 1, 0, 1], i * 8); const b = i * 4; idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    geo.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage)); geo.setAttribute('uv', new T.BufferAttribute(uv, 2)); geo.setIndex(idx); geo.setDrawRange(0, 0);
    const streak = new T.Mesh(geo, add({ opacity: 1, map: fade })); streak.frustumCulled = false; scene.add(streak); // one dynamic mesh of quads, one draw
    const cols = []; for (let i = 0; i < WMAX; i++) { const g = new T.Group(), shaft = new T.Mesh(new T.CylinderGeometry(1.25, 1.5, 1, 20, 1, true).translate(0, 0.5, 0), add({ map: fade, opacity: 0.3 })), ring = new T.Mesh(new T.RingGeometry(1.2, 1.55, 40).rotateX(-Math.PI / 2), add({ opacity: 0.5 }));
      ring.position.y = 0.06; g.add(shaft, ring); g.visible = false; scene.add(g); cols.push({ g, shaft, ring }); }
    return { streak, pos, cols }; };
  function windDraw(t) {
    const L = G.drafts; if (!L || !L.length) { if (windFx) { windFx.streak.geometry.setDrawRange(0, 0); for (const c of windFx.cols) c.g.visible = false; } return; } if (!windFx) windFx = mkWind();
    let n = 0, ci = 0; const P3 = windFx.pos, cy = Math.atan2(camera.position.x - tgt.x, camera.position.z - tgt.z), rx = Math.cos(cy) * 0.06, rz = -Math.sin(cy) * 0.06; // half-width, facing the camera
    for (const d of L) { if (ci >= WMAX || Math.hypot(d.x - tgt.x, d.y - tgt.z) > 80) continue; const c = windFx.cols[ci++], y0 = gy(d.x * TS, d.y * TS), H = d.top + 2;
      c.g.visible = true; c.g.position.set(d.x, y0, d.y); c.shaft.scale.set(1, H, 1); c.ring.scale.setScalar(1 + Math.sin(t * 3) * 0.06); c.ring.material.opacity = 0.35 + Math.sin(t * 3) * 0.15;
      for (let i = 0; i < WS; i++) { const ph = i / WS, h = ((t * 0.32 + ph * 1.7) % 1) * H, a = t * 2.6 + ph * 6.283 * 3, r = 0.7 + Math.sin(ph * 17) * 0.35;
        const x = d.x + Math.cos(a) * r, z = d.y + Math.sin(a) * r, y = y0 + h, f = Math.sin(Math.min(1, h / H) * Math.PI), hl = 0.35 + f * 0.5, lean = Math.sin(a) * 0.12, b = n++ * 12;
        P3[b] = x - rx - lean; P3[b + 1] = y - hl; P3[b + 2] = z - rz; P3[b + 3] = x + rx - lean; P3[b + 4] = y - hl; P3[b + 5] = z + rz; P3[b + 6] = x + rx + lean; P3[b + 7] = y + hl; P3[b + 8] = z + rz; P3[b + 9] = x - rx + lean; P3[b + 10] = y + hl; P3[b + 11] = z - rz; } }
    for (let i = ci; i < WMAX; i++) windFx.cols[i].g.visible = false; const g = windFx.streak.geometry; g.setDrawRange(0, n * 6); g.attributes.position.needsUpdate = true;
  }
  // a damaged car's smoke (white, then black) rolling off the bonnet, flames once it is burning, and a wreck smouldering on
  let smokeFx = null; const mkSmoke = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const tex = new T.CanvasTexture(c); tex.colorSpace = T.SRGBColorSpace;
    const puffs = []; for (let i = 0; i < 56; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, color: '#ffffff' })); sp.visible = false; scene.add(sp); puffs.push({ sp, life: 0 }); }
    const fl = []; for (let i = 0; i < 5; i++) { const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, color: i ? '#ff4a2a' : '#ff8a5a', toneMapped: false })); sp.visible = false; scene.add(sp); fl.push(sp); }
    return { puffs, fl, acc: 0, next: 0 }; };
  const _sc = new T.Color();
  function smokeDraw(dt, t) {
    const L = G.carSmoke; if (!smokeFx) { if (!L || !L.length) return; smokeFx = mkSmoke(); }
    smokeFx.acc += dt; let fi = 0;
    for (const e of L || []) { const base = gy(e.x * TS, e.y * TS) + (e.wreck ? 0.5 : 0.6), rate = e.wreck ? 6 * e.wreck : 5 + e.k * 14;
      if (Math.random() < dt * rate) { const p = smokeFx.puffs[smokeFx.next++ % smokeFx.puffs.length]; p.life = p.max = 1.6 + Math.random() * 1.2 + e.k; p.x = e.x + (Math.random() - 0.5) * 0.3; p.z = e.y + (Math.random() - 0.5) * 0.3; p.y = base; p.k = e.k; p.vx = 0.25 + Math.random() * 0.2; p.vz = (Math.random() - 0.5) * 0.3; p.sp.visible = true; }
      if (e.fire) for (let i = 0; i < 5 && fi < smokeFx.fl.length; i++) { const f = smokeFx.fl[fi++], fk = 0.7 + Math.sin(t * 17 + i * 2.1) * 0.2 + Math.random() * 0.15; f.visible = true; f.position.set(e.x + Math.sin(i * 2.4) * 0.3, base - 0.1 + i * 0.2 * fk, e.y + Math.cos(i * 2.4) * 0.3); f.scale.setScalar((e.wreck ? 2.4 : 1.8) * fk * (1 - i * 0.15));
        if (i === 0) lightAt(e.x, base + 0.6, e.y, '#ff6a3a', 6 * fk, 7); } }
    for (; fi < smokeFx.fl.length; fi++) smokeFx.fl[fi].visible = false;
    for (const p of smokeFx.puffs) { if (p.life <= 0) { p.sp.visible = false; continue; } p.life -= dt; const a = 1 - p.life / p.max; p.x += p.vx * dt; p.z += p.vz * dt; p.y += dt * (0.9 + p.k * 0.4);
      p.sp.position.set(p.x, p.y, p.z); p.sp.scale.setScalar(0.45 + a * (1.4 + p.k)); _sc.set('#e2e6ee').lerp(_sc2.set('#141317'), p.k); p.sp.material.color.copy(_sc); p.sp.material.opacity = Math.sin(Math.min(1, a * 1.4) * Math.PI) * (0.55 + p.k * 0.4); }
  }
  const _sc2 = new T.Color();
  // Elemental Sight: a scene drawn after the post pass, over everything. A pulse ring rolls out across the ground; each target
  // it reaches rises as a beam of its colour with a bright diamond at the top, and a soft column of light into the sky
  const sightScene = new T.Scene(); sightScene.visible = false;
  let sightFx = null; const mkSight = () => { const add = (o = {}) => new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, toneMapped: false, fog: false, side: T.DoubleSide, ...o });
    const fade = (() => { const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.6, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,1)'); x.fillStyle = g; x.fillRect(0, 0, 4, 64); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
    const ring = new T.Mesh(new T.RingGeometry(0.97, 1, 128).rotateX(-Math.PI / 2), add({ color: '#9ff7ea' })), ring2 = new T.Mesh(new T.RingGeometry(0.8, 1, 128).rotateX(-Math.PI / 2), add({ color: '#5fb8ff', opacity: 0.25 })); sightScene.add(ring, ring2);
    const beamG = new T.CylinderGeometry(0.16, 0.16, 1, 12, 1, true).translate(0, 0.5, 0), colG = new T.CylinderGeometry(0.55, 0.55, 1, 16, 1, true).translate(0, 0.5, 0), gemG = new T.OctahedronGeometry(0.28, 0).scale(0.8, 1.25, 0.8), discG = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
    const pool = []; for (let i = 0; i < 48; i++) { const col = new T.Color(), mats = [add({ map: fade }), add({ map: fade, opacity: 0.12 }), add(), add({ map: glowTex })];
      const g = new T.Group(), beam = new T.Mesh(beamG, mats[0]), sky = new T.Mesh(colG, mats[1]), gem = new T.Mesh(gemG, mats[2]), disc = new T.Mesh(discG, mats[3]); g.add(beam, sky, gem, disc); g.visible = false; sightScene.add(g); pool.push({ g, beam, sky, gem, disc, mats, col }); }
    // where the bloom pass is off (slow phones), a cool grey veil under the beams stands in for the post pass's desaturation
    const veil = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { a: { value: 0 } }, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: 'uniform float a; void main(){ gl_FragColor = vec4(0.27, 0.32, 0.44, a); }', transparent: true, depthTest: false, depthWrite: false }));
    veil.frustumCulled = false; veil.renderOrder = -10; sightScene.add(veil);
    // the trail: glowing motes along the ground from your feet toward what matters most nearby, flowing away from you
    const TN = 44, tGeo = new T.PlaneGeometry(0.5, 0.5).rotateX(-Math.PI / 2), tMat = add({ map: glowTex }), trail = []; for (let i = 0; i < TN; i++) { const q = new T.Mesh(tGeo, tMat); q.visible = false; sightScene.add(q); trail.push(q); }
    return { ring, ring2, pool, veil, trail, tMat, TN }; };
  // Flash Step afterimages: on a perfect dodge, three frozen violet copies of you peel off along the dash and fade out
  const pdGhosts = []; let pdWas = 0, pdQ = 0, pdNext = 0;
  function pdGhostDraw(dt, t) {
    const pd = G.pd || 0; if (pd > 0 && pdWas <= 0) { pdQ = 3; pdNext = 0; } pdWas = pd;
    const c = chars.get(G.P), src = c && c.ch.root;
    if (pdQ > 0 && src && src.visible && (pdNext -= dt) <= 0) { pdQ--; pdNext = 0.06;
      try { const g = skClone2(src), mat = new T.MeshBasicMaterial({ color: pdQ % 2 ? '#a36bff' : '#6f8dff', transparent: true, opacity: 0.55, depthWrite: false, fog: false, toneMapped: false });
        g.traverse(o => { if (o.isMesh) { o.material = mat; o.castShadow = false; o.receiveShadow = false; o.frustumCulled = false; } if (o.isSprite || o.isLight) o.visible = false; });
        g.position.copy(src.position); g.quaternion.copy(src.quaternion); g.scale.copy(src.scale); scene.add(g); pdGhosts.push({ g, mat, t: 0 }); } catch (e) { pdQ = 0; } }
    for (let i = pdGhosts.length - 1; i >= 0; i--) { const q = pdGhosts[i]; q.t += dt; q.mat.opacity = 0.55 * Math.max(0, 1 - q.t / 0.7); q.g.scale.multiplyScalar(1 + dt * 0.06);
      if (q.t > 0.7) { scene.remove(q.g); q.mat.dispose(); pdGhosts.splice(i, 1); } }
  }
  const forestLight={},forestTint=new T.Color(),balance={};
  let moonRim=0,scenicRim=0;
  let graded = false;
  function sightDraw(t) {
    const S = G.sight, k = S ? S.k : 0; if (post) { const pd = G.pd || 0; post.U.sat.value = k; post.U.pd.value = pd; post.U.grim.value += ((G.P.stats.lostForest?.campaign ? 0.8 : 0) - post.U.grim.value) * (graded ? 0.05 : 1); graded = true; /* no bright first frames */ post.U.vig.value = 0.3 + pd * 0.4; } sightScene.visible = k > 0.01; if (!sightScene.visible) return; if (!sightFx) sightFx = mkSight();
    const F = foc(), px = F.x / TS, pz = F.y / TS, y0 = gy(F.x, F.y), w = S.wave, rk = Math.max(0, 1 - w / 100) * k; sightFx.veil.material.uniforms.a.value = post && post.on ? 0 : 0.5 * k;
    for (const [r, s2] of [[sightFx.ring, 1], [sightFx.ring2, 0.97]]) { r.position.set(px, y0 + 0.08, pz); r.scale.setScalar(Math.max(0.01, w * s2)); r.material.opacity = (r === sightFx.ring ? 0.9 : 0.3) * rk; }
    let n = 0; for (const q of S.list) { if (n >= sightFx.pool.length) break; const d = Math.hypot(q.x - px, q.y - pz), rev = clamp((w - d) / 5) * clamp((d - 2) / 3) * clamp((Math.hypot(q.x - camera.position.x, q.y - camera.position.z) - 2.5) / 4); if (rev <= 0) continue; // not what you stand on, nor what is at the lens
      const it = sightFx.pool[n++], alt = q.alt || 0, base = gy(q.x * TS, q.y * TS), far = clamp(d / 60), hb = (alt + 2.2 + far * 3.5) * (0.4 + 0.6 * rev), pulse = 0.75 + 0.25 * Math.sin(t * 4 + d);
      it.g.visible = true; it.g.position.set(q.x, base, q.y); it.col.set(q.col); for (const m of it.mats) m.color.copy(it.col); // the beam always stands on the ground, up past anything floating
      it.beam.scale.set(1 + far * 1.5, hb, 1 + far * 1.5); it.mats[0].opacity = 0.85 * k * rev; it.sky.scale.set(1 + far * 3, 60, 1 + far * 3); it.mats[1].opacity = (0.08 + far * 0.2) * k * rev;
      it.gem.position.y = hb + 0.35 + Math.sin(t * 2.2 + d) * 0.12; it.gem.rotation.y = t * 1.6; it.gem.scale.setScalar((1 + far * 2.2) * (0.6 + 0.4 * rev)); it.mats[2].opacity = k * rev * pulse;
      it.disc.scale.setScalar((0.9 + far) * (1 + (1 - rev) * 2)); it.mats[3].opacity = 0.7 * k * rev; }
    for (let i = n; i < sightFx.pool.length; i++) sightFx.pool[i].g.visible = false;
    // the trail goes to the most pressing target the pulse has reached: a quest goal, else the nearest shard, cache or person
    const RANK = { goal: 0, shard: 1, cache: 2, npc: 3, foe: 4 }; let best = null, bs = 1e9;
    for (const q of S.list) { const d = Math.hypot(q.x - px, q.y - pz); if (d > w || d < 2.5) continue; const sc = RANK[q.kind] * 1000 + d; if (sc < bs) { bs = sc; best = q; } }
    const tr = sightFx.trail; let m = 0;
    if (best) { const dx = best.x - px, dz = best.y - pz, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, len = Math.min(L - 1, 26), step = 0.75, flow = (t * 2.4) % step; sightFx.tMat.color.set(best.col); sightFx.tMat.opacity = 0.95 * k;
      for (let s = 0.9 + flow; s < len && m < sightFx.TN; s += step) { const x = px + ux * s, z = pz + uz * s, f = 1 - s / len, wob = Math.sin(s * 0.9 - t * 3) * 0.12, q = tr[m++];
        q.visible = true; q.position.set(x - uz * wob, gy(x * TS, z * TS) + 0.07, z + ux * wob); q.scale.setScalar((0.6 + 0.5 * f) * (s < 1.6 ? (s - 0.9) / 0.7 : 1)); } }
    for (let i = m; i < tr.length; i++) tr[i].visible = false;
  }
  // Cryo's path. Bake the feathery rim, fracture lines and trapped air
  // into one small reusable skin instead of drawing a second glowing mesh.
  const iceFx = (() => {
    const geo=icePlate();
    const mat=new T.MeshStandardMaterial({map:frostGlass(rnd(2781)),vertexColors:true,roughness:.29,metalness:.06,
      transparent:true,opacity:.92,emissive:'#357ba1',emissiveIntensity:.17});
    const tiles=new T.InstancedMesh(geo,mat,170);
    tiles.name='Cryo path';tiles.count=0;tiles.frustumCulled=false;tiles.receiveShadow=true;
    scene.add(tiles);
    return tiles;
  })();
  const floe=new T.Object3D();
  function iceDraw(t) {
    // The low-tide shot shows the last stair. Pause the visual floes only,
    // so Cryo can still walk back onto the same ice after the choice.
    const reveal=collegeShot?.id==='shore-rise'?1-collegeShot.k:collegeShot?.action==='shoreWalk'?collegeShot.retreat:1;
    const I = !reveal||collegeShot?.action==='ferry'||collegeShot?.action==='crossing'?null:G.ice;
    if(!I?.size){iceFx.count=0;return}
    let n=0;
    const o=floe;
    for (const c of I.values()) {
      if(n>=iceFx.instanceMatrix.count)break;
      const grow = Math.min(1, (t - (c.seen ?? (c.seen = t))) * 5);
      const fade = Math.min(1, c.t / .8), k = grow * fade * reveal;
      // Keep the broad faces aligned with the walkable cells. The small
      // height offsets stop adjoining lips from fighting at the waterline.
      const turn=(c.tx+2*c.ty)%4;
      const grain=(c.tx*13+c.ty*7)%11-5;
      o.position.set(c.tx+.5,WL+.024+turn*.0036-(1-fade)*.08,c.ty+.5);
      o.rotation.set(0,turn*Math.PI*.5+grain*.009,0);
      o.scale.set(.35+.75*k,1,.35+.75*k);
      o.updateMatrix();
      iceFx.setMatrixAt(n++,o.matrix);
    }
    iceFx.count=n;
    iceFx.instanceMatrix.needsUpdate=true;
  }
  // Sky Shards: a spinning crystal with a soft glow round it and a thin light thread to the ground, so you spot them from afar
  const shardFx = (() => { const N = 40, cg = new T.OctahedronGeometry(0.3, 0).scale(1, 1.6, 1), bg = new T.CylinderGeometry(0.025, 0.025, 1, 6, 1, true).translate(0, -0.5, 0);
    const cm = new T.MeshStandardMaterial({ color: '#a8e8ff', emissive: '#3aa8ff', emissiveIntensity: 0.55, roughness: 0.2, metalness: 0.45, flatShading: true });
    const tex = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(190,240,255,.85)'); g.addColorStop(0.5, 'rgba(110,200,255,.25)'); g.addColorStop(1, 'rgba(110,200,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const t2 = new T.CanvasTexture(cv); t2.colorSpace = T.SRGBColorSpace; return t2; })();
    const c = new T.InstancedMesh(cg, cm, N), b = new T.InstancedMesh(bg, new T.MeshBasicMaterial({ color: '#8fdcff', transparent: true, opacity: 0.35, depthWrite: false, blending: T.AdditiveBlending }), N);
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(new Float32Array(N * 3), 3)); const glow = new T.Points(pg, new T.PointsMaterial({ map: tex, size: 2.4, sizeAttenuation: true, color: '#9fe2ff', transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending }));
    for (const m of [c, b, glow]) { m.frustumCulled = false; scene.add(m); } c.count = b.count = 0; pg.setDrawRange(0, 0); c.castShadow = true; return { c, b, glow, pg, N, o: new T.Object3D() }; })();
  function shardDraw(P, t) {
    const L = G.shardsNear ? G.shardsNear(P.x, P.y, 70 * TS) : []; let n = 0; const o = shardFx.o, pa = shardFx.pg.attributes.position;
    for (const q of L) { if (n >= shardFx.N) break; const x = q.x / TS, z = q.y / TS, g = gy(q.x, q.y), y = g + q.alt + Math.sin(t * 2 + x) * 0.12;
      o.position.set(x, y, z); o.rotation.set(0, t * 1.4 + x, 0); o.scale.setScalar(1); o.updateMatrix(); shardFx.c.setMatrixAt(n, o.matrix); pa.setXYZ(n, x, y, z);
      o.position.set(x, y - 0.45, z); o.rotation.set(0, 0, 0); o.scale.set(1, Math.max(0.1, y - 0.45 - g), 1); o.updateMatrix(); shardFx.b.setMatrixAt(n, o.matrix); n++; }
    shardFx.c.count = shardFx.b.count = n; shardFx.c.instanceMatrix.needsUpdate = shardFx.b.instanceMatrix.needsUpdate = true; pa.needsUpdate = true; shardFx.pg.setDrawRange(0, n);
    shardFx.glow.material.size = 2.2 + Math.sin(t * 3) * 0.25; }
  // fireworks over the city on clear evenings: rockets climb with a spark trail and burst into peonies, rings and willows
  // (pinks, cyans, violets and silver; never gold), each burst lighting the street below for a moment
  const fwFx = (() => { const N = 3000, g = new T.BufferGeometry(), pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); g.setDrawRange(0, 0);
    const cv = document.createElement('canvas'); cv.width = cv.height = 32; const x = cv.getContext('2d'), gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
    const tex = new T.CanvasTexture(cv), pts = new T.Points(g, new T.PointsMaterial({ map: tex, size: 1.5, sizeAttenuation: true, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false }));
    pts.frustumCulled = false; pts.renderOrder = 4; scene.add(pts); return { N, g, pos, col, pts, sparks: [], rockets: [], t: 2 }; })();
  const FW_COL = [['#ff3d8f', '#ff9ccb'], ['#2fc8ff', '#a8ecff'], ['#9a5cff', '#d2b8ff'], ['#ff3a4e', '#ffa8b4'], ['#2fffb4', '#b0ffe0'], ['#dfe6ff', '#8fa8ff']].map(p => p.map(c => new T.Color(c)));
  function fireworks(dt, t) {
    const F = fwFx, C = G.fireworks; if (!C && !F.sparks.length && !F.rockets.length) { if (F.g.drawRange.count) F.g.setDrawRange(0, 0); return; }
    if (C && (F.t -= dt) <= 0) { F.t = 0.5 + Math.random() * 1.5; // shells go up well ahead of the camera, high enough to frame in the top of a portrait screen
      camera.getWorldDirection(_ta); const el = Math.asin(Math.max(-1, Math.min(1, _ta.y))) + camera.fov * Math.PI / 180 / 2 * (0.28 + Math.random() * 0.3); _ta.y = 0; _ta.normalize(); const D = 48 + Math.random() * 22, sd = (Math.random() - 0.5) * 36, x = camera.position.x + _ta.x * D - _ta.z * sd, z = camera.position.z + _ta.z * D + _ta.x * sd, pal = FW_COL[(Math.random() * FW_COL.length) | 0];
      const g0 = Math.max(hRaw(x, z), WL) + 1, fuse = 1.2 + Math.random() * 0.5, yb = Math.max(g0 + 10, camera.position.y + Math.hypot(D, sd) * Math.tan(Math.max(0.12, el))), vy = (yb - g0 + 3.5 * fuse * fuse) / fuse;
      F.rockets.push({ x, y: g0, z, vx: (Math.random() - 0.5) * 2, vy, vz: (Math.random() - 0.5) * 2, fuse, pal, kind: (Math.random() * 3) | 0 }); G.fwSound && G.fwSound('launch', x, z);
      if (Math.random() < 0.25) F.t = 0.12; } // sometimes two at once
    for (let i = F.rockets.length - 1; i >= 0; i--) { const r = F.rockets[i]; r.x += r.vx * dt; r.y += r.vy * dt; r.z += r.vz * dt; r.vy -= 7 * dt; r.fuse -= dt;
      if (F.sparks.length < F.N - 200) F.sparks.push({ x: r.x, y: r.y, z: r.z, vx: (Math.random() - 0.5), vy: -1, vz: (Math.random() - 0.5), life: 0.35, max: 0.35, c: r.pal[1], g: 2, drag: 1 });
      if (r.fuse > 0) continue; F.rockets.splice(i, 1); G.fwSound && G.fwSound('boom', r.x, r.z); lightAt(r.x, r.y, r.z, r.pal[0].getStyle(), 60, 60);
      const n = r.kind === 1 ? 80 : 130; for (let k = 0; k < n && F.sparks.length < F.N; k++) {
        let vx, vy, vz; if (r.kind === 1) { const a = k / n * 6.283; vx = Math.cos(a) * 11; vy = Math.sin(a) * 11; vz = Math.sin(a * 2) * 1.5; } // a ring
        else { const u = Math.random() * 2 - 1, a = Math.random() * 6.283, q = Math.sqrt(1 - u * u), sp = (r.kind === 2 ? 8 : 12) * (0.85 + Math.random() * 0.3); vx = q * Math.cos(a) * sp; vy = u * sp; vz = q * Math.sin(a) * sp; }
        const L = r.kind === 2 ? 2.6 + Math.random() * 0.8 : 1.3 + Math.random() * 0.5; F.sparks.push({ x: r.x, y: r.y, z: r.z, vx, vy, vz, life: L, max: L, c: k % 4 ? r.pal[0] : r.pal[1], g: r.kind === 2 ? 5 : 3, drag: r.kind === 2 ? 1.6 : 1.1, tw: k % 3 === 0 }); } }
    let n = 0; for (let i = F.sparks.length - 1; i >= 0; i--) { const p = F.sparks[i]; p.life -= dt; if (p.life <= 0) { F.sparks[i] = F.sparks[F.sparks.length - 1]; F.sparks.pop(); continue; }
      const dk = Math.max(0, 1 - p.drag * dt); p.vx *= dk; p.vy = p.vy * dk - p.g * dt; p.vz *= dk; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (n >= F.N) continue; const k = p.life / p.max, a = (k > 0.25 ? 0.72 : k * 2.9) * (p.tw && k < 0.5 ? 0.5 + 0.5 * Math.sin(t * 40 + i) : 1);
      F.pos[n * 3] = p.x; F.pos[n * 3 + 1] = p.y; F.pos[n * 3 + 2] = p.z; F.col[n * 3] = p.c.r * a; F.col[n * 3 + 1] = p.c.g * a; F.col[n * 3 + 2] = p.c.b * a; n++; }
    F.g.setDrawRange(0, n); F.g.attributes.position.needsUpdate = F.g.attributes.color.needsUpdate = true;
  }
  const rivalM = new Map();
  function raceDraw(P, dt, t) {
    const R = G.race; if (!R) { if (raceFx?.g.visible) { raceFx.g.visible = false; for (const [, m] of rivalM) scene.remove(m); rivalM.clear(); } return; }
    const F = raceFx ??= createRaceFx(); F.g.visible = true; const col = R.last ? '#ffffff' : R.col; for (const m of [F.a, F.a2, F.pil]) m.material.color.set(col); F.b.material.color.set(R.col);
    const put = (m, q, from) => { const x = q.x / TS, z = q.y / TS; m.position.set(x, hRaw(x, z) + 2.0, z); m.rotation.set(0, Math.atan2(q.x - from.x, q.y - from.y), 0); };
    F.a.visible = F.a2.visible = F.pil.visible = !!R.next; F.b.visible = !!R.after;
    if (R.next) { put(F.a, R.next, P); put(F.a2, R.next, P); const k = 1 + Math.sin(t * 5) * 0.04; F.a.scale.setScalar(k); F.a2.scale.setScalar(1 + ((t * 0.8) % 1) * 0.25); F.a2.material.opacity = 0.55 * (1 - ((t * 0.8) % 1));
      F.pil.position.set(R.next.x / TS, hRaw(R.next.x / TS, R.next.y / TS), R.next.y / TS); }
    if (R.after) put(F.b, R.after, R.next || P);
    for (const r of R.rivals) { let m = rivalM.get(r); if (!m) { m = cityPiece('car/' + r.model, 0.95, r.hue); if (!m) continue; carLights(m); scene.add(m); rivalM.set(r, m); }
      const x = r.x / TS, z = r.y / TS; m.position.set(x, hRaw(x, z) + 0.02, z); m.rotation.set(0, r.a, -(r.steer || 0) * Math.min(1, r.v / 250) * 0.06, 'YXZ'); m.visible = !chunks || chunks.visAt(x, z); }
  }
  api.trafficNear = (x, z, r) => traffic.some(c => c.m.visible !== false && !c.gone && Math.hypot(c.m.position.x - x, c.m.position.z - z) < r);
  // bodies on the move that only the renderer knows about (cars and buses in traffic, people on the sidewalks): is a step
  // from (ox, oz) to (nx, nz) walking into one? Only stepping in counts, so if one ends up against you, you can always step away
  const inBox = (x, z, cx, cz, yaw, hw, hl) => { const dx = x - cx, dz = z - cz, s = Math.sin(yaw), c = Math.cos(yaw), f = dx * s + dz * c, l = dx * c - dz * s; return Math.max(Math.abs(l) - hw, Math.abs(f) - hl); };
  api.solidAt = (nx, nz, ox, oz, r) => {
    for (const c of traffic) { if (c.gone || c.m.visible === false) continue; const p = c.m.position; if (Math.abs(p.x - nx) > 3 || Math.abs(p.z - nz) > 3) continue; const dn = inBox(nx, nz, p.x, p.z, c.yaw, 0.55, 1.05) - r; if (dn < 0 && dn < inBox(ox, oz, p.x, p.z, c.yaw, 0.55, 1.05) - r) return true; }
    for (const b of G.buses || []) { if (Math.abs(b.x - nx) > 4 || Math.abs(b.z - nz) > 4) continue; const dn = inBox(nx, nz, b.x, b.z, b.yaw, 0.72, 2.3) - r; if (dn < 0 && dn < inBox(ox, oz, b.x, b.z, b.yaw, 0.72, 2.3) - r) return true; }
    for (const w of walkers) { if (w.hide) continue; const dn = Math.hypot(w.x - nx, w.z - nz) - 0.28 - r; if (dn < 0 && dn < Math.hypot(w.x - ox, w.z - oz) - 0.28 - r) return true; }
    return false; };
  // carjacking: the traffic car nearest you (to pull the driver out of), and taking it off the road while you drive it away
  api.trafficCar = (x, z, r) => { let best = null, bd = r; traffic.forEach((c, i) => { if (c.gone || c.m.visible === false || c.model === 'ambulance') return; const d = Math.hypot(c.m.position.x - x, c.m.position.z - z); if (d < bd) { bd = d; best = { i, model: c.model, hue: c.hue, x: c.m.position.x, z: c.m.position.z, yaw: c.yaw, v: c.v }; } }); return best; };
  api.trafficTake = i => { const c = traffic[i]; if (!c) return; c.gone = 25; c.m.visible = false; };
  function makeWalkers() {
    walkers.length = 0; const C = liveCity(); if (!C) return; const R = rnd(world.seed + 13), n = G.saver ? 10 : G.interrupted ? 15 : 22;
    for (let k = 0; k < n; k++) { const pick = a => a[(R() * a.length) | 0];
      walkers.push({ index:k, bx: ((R() * 3) | 0) - 1, by: ((R() * 3) | 0) - 1, s: R() * 44, dir: R() < 0.5 ? 1 : -1, sp: 0.85 + R() * 0.5, x: 0, z: 0, cross: null, pause: 0,
        look: { style: pick(W_STY), hair: pick(W_HAIR), coat: pick(W_COAT), trim: pick(W_ACC), shirt: pick(W_TEE), legs: pick(W_LEGS), boots: pick(['#f0f0f4', '#f0f0f4', '#2a2a30', '#3a4a6a', '#d0405a']), eye: '#3b5a8a', sword: false, face: k % 5, skirt: false, modern: 1 + ((R() * 4) | 0), gear: (R() * 4) | 0, cap: R() < 0.25 ? pick(['#2c3250', '#f4f5f8', '#3a5f9a', '#9a3a4a']) : null, pin: false, avatar: 1 + ((R() * 6) | 0) } }); }
    // the towns out on the island have their own people: a few on each main street, round and round its two sidewalks
    for (const [hn, H] of ((world.town && world.town.hamlets) || []).entries()) for (let k = 0; k < 3; k++) { const pick = a => a[(R() * a.length) | 0];
      const w = { ham: H, hn, bx: 0, by: 0, s: R() * townLoopLength, dir: R() < 0.5 ? 1 : -1, sp: 0.7 + R() * 0.4, x: H.i + 0.5, z: H.j + 0.5, cross: null, pause: 0,
        look: { style: pick(W_STY), hair: pick(W_HAIR), coat: pick(W_COAT), trim: pick(W_ACC), shirt: pick(W_TEE), legs: pick(W_LEGS), boots: pick(['#f0f0f4', '#2a2a30', '#3a4a6a']), eye: '#3b5a8a', sword: false, face: k % 5, skirt: false, modern: 1 + ((R() * 4) | 0), gear: (R() * 4) | 0, cap: R() < 0.3 ? pick(['#2c3250', '#f4f5f8', '#3a5f9a']) : null, pin: false, avatar: 1 + ((R() * 6) | 0) } };
      townWalk(w,w.s);
      walkers.push(w);
    }
  }
  const chatter=['That smells incredible.','I love that window display.','Just checking the time.','Did the bus go already?','I could use a coffee.'];
  function tickWalkers(dt) {
    const C = liveCity(); if (!C) return;
    const P = G.P, px = P.x / TS, pz = P.y / TS; if (P.shotT > 0) for (const w of walkers) if (Math.hypot(w.x - px, w.z - pz) < 16) w.panic = 5 + h2(w.s, 7) * 3; // gunfire: everyone near runs
    for (const w of walkers) {
      if (w.ham) { if (Math.abs(w.ham.i - px) > 60 || Math.abs(w.ham.j - pz) > 60) continue; if (w.panic > 0) { w.panic -= dt; w.pause = 0; } else if (w.pause > 0) { w.pause -= dt; continue; }
        w.s += w.dir * w.sp * (w.panic > 0 ? 4 : 1) * dt;
        townWalk(w,w.s);
        // Never start an idle break in a crossing or while fleeing.
        if (!(w.panic>0) && Math.abs(w.z-w.ham.j-.5)>1.8 &&
            h2(Math.floor(cityTime/4)+w.sp*50,w.hn*3+w.s)>.994) w.pause=2+h2(w.s,1)*4;
        continue;
      }
      if (!w.ready) { [w.x,w.z]=ringAt(C,w.bx,w.by,w.s);w.ready=true; }
      sidewalk(w,walkers,cityTime,P,TS,conditions.wet);
      if (w.panic > 0 && !w.cross) { w.panic -= dt; w.pause = 0; const [ax, az] = ringAt(C, w.bx, w.by, w.s + 0.5), [bx, bz] = ringAt(C, w.bx, w.by, w.s - 0.5); w.dir = Math.hypot(ax - px, az - pz) > Math.hypot(bx - px, bz - pz) ? 1 : -1;
        w.s += w.dir * 4.2 * dt; [w.x, w.z] = ringAt(C, w.bx, w.by, w.s); continue; }
      if (w.pause > 0) { w.pause -= dt; continue; }
      if (w.cross && !w.cross.started) {
        if (w.cross.check>cityTime) continue;
        w.cross.check=cityTime+.22;
        if (!safeCross(w,traffic,P,TS,api.signal)) {
          w.line='Waiting for the light…'; w.until=cityTime+.4;
          if (cityTime-w.cross.since>20) {w.s=w.cross.from;w.dir*=-1;w.s+=w.dir*.05;w.cross=null;}
          continue;
        }
        w.cross.started=true;w.line='';
      }
      if (w.cross) { const [tx, tz] = w.cross.to, dx = tx - w.x, dz = tz - w.z, d = Math.hypot(dx, dz), st = Math.max(1.95,w.sp*1.85)*conditions.walk*dt; // brisk over the road
        if (d <= st) { w.x = tx; w.z = tz; w.bx = w.cross.bx; w.by = w.cross.by; w.s = w.cross.s; w.cross = null; } else { w.x += dx / d * st; w.z += dz / d * st; } continue; }
      const s0 = w.s, s1 = s0 + w.dir * w.sp * conditions.walk * dt, c0 = Math.floor(s0 / 11), c1 = Math.floor(s1 / 11);
      if (c0 !== c1 && h2(w.s * 3.1 + w.bx, performance.now() * 1e-3 + w.by) < 0.4) { // at a corner: cross to the block across one of the two roads
        const cs = (w.dir > 0 ? c1 : c0) * 11, s = ((cs % 44) + 44) % 44, sx = s === 11 || s === 22 ? 1 : -1, sz = s >= 22 ? 1 : -1, horiz = h2(w.x, w.z) < 0.5;
        const nbx = w.bx + (horiz ? sx : 0), nby = w.by + (horiz ? 0 : sz);
        if (Math.abs(nbx) <= 1 && Math.abs(nby) <= 1) { const nsx = horiz ? -sx : sx, nsz = horiz ? sz : -sz, ns = nsx < 0 && nsz < 0 ? 0 : nsx > 0 && nsz < 0 ? 11 : nsx > 0 ? 22 : 33;
          const [ax, az] = ringAt(C, w.bx, w.by, s); w.x = ax; w.z = az; w.cross = { vertical:!horiz, i:w.bx+1+(sx>0?1:0), j:w.by+1+(sz>0?1:0), since:cityTime, from:s, bx: nbx, by: nby, s: ns, to: ringAt(C, nbx, nby, ns) }; w.pause = 0.6 + h2(w.x, 3) * 1.2; continue; } }
      w.s = s1; [w.x, w.z] = ringAt(C, w.bx, w.by, w.s);
      if (!(w.restAt>cityTime)) {
        w.restAt=cityTime+8+h2(w.s,2)*11;
        if (h2(w.s,w.sp)<.36) {
          w.pause=conditions.wet?1:2+h2(w.s,1)*3;
          w.line=conditions.wet?'Where’s the nearest awning?':chatter[(w.index+Math.floor(cityTime/10))%chatter.length];
          w.until=cityTime+w.pause;
        }
      }
    }
  }
  let sigPrev = null;
  function tickTraffic(dt) {
    const C = liveCity(); if (!C || !traffic.length) return; const V = C.streets.map(v => C.si + v), Hs = C.streets.map(v => C.sj + v), P = G.P, px = P.x / TS, pz = P.y / TS;
    // the lanes a car moving along one axis crosses: the other axis' lane lines, each with the way it runs
    const crossV = V.flatMap(x => [[x - 1, 1], [x + 1, -1]]), crossH = Hs.flatMap(z => [[z + 1, 1], [z - 1, -1]]);
    const tNow = cityTime;
    // you, behind the wheel: a nearby patrol can request a stop on red
    { const car = P.car && !P.car.boat && !P.car.air; if (car && sigPrev) { const [ox, oz] = sigPrev;
        V.forEach((X, ji) => Hs.forEach((Z, jj) => { for (const vert of [1, 0]) { const a0 = vert ? oz : ox, a1 = vert ? pz : px, side = vert ? px - X : pz - Z, cen = vert ? Z : X; if (Math.abs(side) > 3) continue;
          const d = Math.sign(a1 - a0); if (!d || Math.abs(a1 - a0) < Math.abs(vert ? px - ox : pz - oz)) continue; const stop = cen - d * 4.5; if ((a0 - stop) * (a1 - stop) >= 0) continue;
          if (Math.abs(a1-a0)<3 && sigState(vert, ji, jj, tNow) === 'r') { const cop = traffic.some(o => !o.gone && o.model === 'police' && Math.hypot(o.m.position.x - px, o.m.position.z - pz) < 22); G.redLight && G.redLight(cop, X, Z); } } })); }
      sigPrev = car ? [px, pz] : null; }
    for (const c of traffic) {
      if (c.road) { if(inWard(P.stats.lostForest)){c.m.visible=false;continue;} tickRoadCar(c, dt, px, pz, P); continue; }
      if (c.gone) { c.gone -= dt; c.m.visible = false; if (c.gone > 0) continue; c.gone = 0; // a new car joins the road at the far end of a street from you
        const md = CARM[(Math.random() * CARM.length) | 0], hue = md === 'taxi' ? 4.712 : Math.random() < 0.4 ? 0 : Math.random() * 6.283, m = cityPiece('car/' + md, 0.95, hue); if (m) { c.lamps=trafficLights(m); scene.remove(c.m); scene.add(m); c.m = m; c.model = md; c.hue = hue; }
        const ends = c.vert ? [Hs[0] - 1, Hs[3] + 1] : [V[0] - 1, V[3] + 1], me = c.vert ? pz : px; c.pos = Math.abs(ends[0] - me) > Math.abs(ends[1] - me) ? ends[0] : ends[1]; c.dir = c.pos === ends[0] ? 1 : -1; c.v = c.top; continue; }
      const fx = c.vert ? 0 : c.dir, fz = c.vert ? c.dir : 0, cx = c.vert ? c.line : c.pos, cz = c.vert ? c.pos : c.line; let want = c.top*conditions.pace;
      const aheadP=(px-cx)*fx+(pz-cz)*fz, sideP=Math.abs((px-cx)*fz-(pz-cz)*fx);
      if (P.car && !P.car.boat && aheadP>0 && aheadP<6 && sideP<1.45) {
        want=Math.min(want,follow(aheadP,conditions.gap,0));
        c.blocked=(c.blocked||0)+dt;
        if (c.blocked>3 && cityTime>hornAt && !P.dead && !G.stars && !G.trafficStop) {
          G.streetHorn?.(c.model);hornAt=cityTime+11;c.blocked=0;
        }
      } else c.blocked=0;
      if (G.stars && G.cruisers?.some(o=>Math.abs(o.x/TS-cx)<5 && Math.abs(o.y/TS-cz)<5)) want=Math.min(want,1.3);
      { const ax = px - cx, az = pz - cz, ahead = ax * fx + az * fz, side = Math.abs(ax * fz - az * fx); if (ahead > 0 && ahead < 4.2 && side < 1.4 && !P.dead) want = 0; } // someone in the road
      for (const w of walkers) { if (w.hide || !w.cross?.started) continue; const ax = w.x - cx, az = w.z - cz, ahead = ax * fx + az * fz, side = Math.abs(ax * fz - az * fx); if (ahead > 0 && ahead < 4.5 && side < 1.6) want = 0; } // someone on the crossing
      for (const o of traffic) { if (o === c || o.gone || o.road || o.vert !== c.vert || o.line !== c.line || o.dir !== c.dir) continue;
        const ahead = (o.pos - c.pos) * c.dir;
        if (ahead>0 && ahead<9) want=Math.min(want,follow(ahead,conditions.gap,o.v)); }
      for (const o of G.buses || []) { if (o.vert !== c.vert || Math.abs(o.line - c.line) > 0.6 || o.dir !== c.dir) continue; const ahead = (o.pos - c.pos) * c.dir; if (ahead > 0 && ahead < 6) want = Math.min(want, Math.max(0, (ahead - 4.6) * 2)); } // queue behind the bus
      { const J = c.vert ? Hs : V, ji0 = c.vert ? V.indexOf(c.line + c.dir) : -1, jj0 = c.vert ? -1 : Hs.indexOf(c.line - c.dir); // the next junction ahead, and its light for this lane
        let best = null; J.forEach((q, n) => { const dd = (q - c.dir * 5.6 - c.pos) * c.dir; if (dd > -0.4 && (!best || dd < best[0])) best = [dd, n]; });
        if (best && best[0] < 8) { const st = c.vert ? sigState(1, ji0, best[1], tNow) : sigState(0, best[1], jj0, tNow); if (st === 'r' || (st === 'w' && best[0] > 1.6)) want = Math.min(want, Math.max(0, best[0] * 1.6)); } }
      signalTraffic(c,want);
      c.v += (want - c.v) * Math.min(1, dt * (want < c.v ? 6 : 1.5)); const np = c.pos + c.dir * c.v * dt, cross = c.vert ? crossH : crossV, span = (c.vert ? crossV : crossH).map(q => q[0]);
      let turned = false;
      for (const [q, qd] of cross) { if ((q - c.pos) * c.dir <= 0 || (q - np) * c.dir > 0) continue; // passing over a crossing lane this frame
        const straight = cross.some(([q2]) => (q2 - q) * c.dir > 0.5), turn = span.some(s2 => (s2 - c.line) * qd > 0.5);
        if (turn && (!straight || h2(c.line * 7.1 + q, c.pos * 0.37 + performance.now() * 1e-3) < 0.28)) { c.pos = c.line; c.line = q; c.vert = !c.vert; c.dir = qd; c.turnUntil=cityTime+1.4; turned = true; break; } }
      if (!turned) c.pos = np;
      const x = c.vert ? c.line : c.pos, z = c.vert ? c.pos : c.line, yw = Math.atan2(c.vert ? 0 : c.dir, c.vert ? c.dir : 0); c.yaw = lerpAng(c.yaw, yw, Math.min(1, dt * 7));
      c.m.position.set(x, hRaw(x, z) + 0.02, z); c.m.rotation.y = c.yaw; c.m.visible = !chunks || chunks.visAt(x, z); }
  }
  // Plants are packed from index zero every refresh. Upload only the live
  // prefix of each part, including both bark and leaves and their own tints.
  // Key by attribute so late-created colors and rebuilt floors are independent.
  const plantUploads = new WeakMap();
  function uploadPlantAttribute(buffer, count, first=0) {
    let upload = plantUploads.get(buffer);
    if (!upload) {
      upload = liveUpload(buffer);
      plantUploads.set(buffer, upload);
    }
    upload(count * buffer.itemSize, first * buffer.itemSize);
  }
  function showPlants(mesh, count, first=0) {
    if (!mesh || count === null) return;
    if (mesh instanceof Grove) {
      mesh.refresh(count);
      return;
    }
    mesh.visible = count > 0;
    mesh.count = count;
    if (first>=count) return;
    uploadPlantAttribute(mesh.instanceMatrix, count, first);
    if (mesh.instanceColor) uploadPlantAttribute(mesh.instanceColor, count, first);
  }
  // Collect nearby live crowns in the existing visible-cell traversal.
  // x, z, scale, stable phase, crown height and distance fade.
  const cherryStride=6, cherrySources=new Float32Array(32*cherryStride);
  let cherryEnd=0;
  const treeBox=new T.Box3();
  const cleared=clearingCache([woodClutter,hollowClutter,meadowClutter,wardClutter,clearingClutter,outlandClutter]);
  function fillNature() {
    const rest=G.sleep;
    cherryEnd=0;
    for (const k in NAT) { const A = NAT[k]; if (A.kit) A.n[0] = A.n[1] = 0; else A.n = 0; }
    const FAR = viewD(), P = foc(), pcx = P.x / TS, pcz = P.y / TS, i0 = Math.max(0, (pcx - FAR) | 0), i1 = Math.min(N - 1, (pcx + FAR) | 0), j0 = Math.max(0, (pcz - FAR) | 0), j1 = Math.min(N - 1, (pcz + FAR) | 0);
    const wardStreet=FL===1&&inWard(G.P.stats.lostForest);
    const glade=FL===1&&G.P.stats.lostForest?.campaign&&!G.P.stats.lostForest.done&&!wardStreet;
    const wood=glade&&woodWorld(G.P.stats.lostForest);
    const forestRoad=FL===1&&inClearing(G.P.stats.lostForest);
    // Bits follow the order of the tests given to the cache.
    const clearings=(wood?3:0)|(glade?4:0)|(wardStreet?8:0)|(forestRoad?48:0);
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      // Skip an entire hidden chunk row without touching its grid cells.
      // Preserve row order for instance limits and transparent foliage.
      if (chunks && !chunks.flag(i,j)) { i += CH - 1 - i % CH; continue; }
      const cell = world.grid[j * N + i]; if (!cell.length || (i - pcx) ** 2 + (j - pcz) ** 2 > FAR * FAR) continue; // only squares the camera can see
      for(const o of cell)plant(o);
    }
    // Give the regular view first claim on the instance slots. Beyond it
    // fill only standing trees, up to the fog covering the drawn ground.
    if(chunks&&(!G.indoor||G.room?.placed)){
      const far=scene.fog.far+8;
      const view=camera.matrixWorldInverse.elements;
      for(const patch of chunks.active){
        if(!patch.near)continue;
        for(let z=patch.j0;z<patch.j1;z+=CH)for(let x=patch.i0;x<patch.i1;x+=CH){
          const c=chunks.at(x,z);
          if(c.vis && Math.max(pcx-x,c.i1-pcx)**2+Math.max(pcz-z,c.j1-pcz)**2<=FAR*FAR)continue;
          treeBox.min.set(x-5,c.lo-1,z-5);
          treeBox.max.set(c.i1+5,c.hi+17,c.j1+5);
          if(!viewFrustum.intersectsBox(treeBox))continue;
          // Bucket once per world. Entries are live objects, so cutting
          // down a tree or restoring it still takes effect on the next fill.
          if(!c.trees){
            c.trees=[];
            for(let j=z;j<c.j1;j++)for(let i=x;i<c.i1;i++){
              for(const o of world.grid[j*N+i])if(o.type==='tree')c.trees.push(o);
            }
          }
          for(const o of c.trees){
            if(o.down||o.gone)continue;
            const tx=o.x/TS,tz=o.y/TS;
            if(c.vis && ((tx|0)-pcx)**2+((tz|0)-pcz)**2<=FAR*FAR)continue;
            // The fog uses camera depth, not distance from the player.
            if(-(view[2]*tx+view[6]*(hRaw(tx,tz)+6)+view[10]*tz+view[14])>far)continue;
            plant(o);
          }
        }
      }
    }
    function plant(o){
      if (o.gone||cleared(o,clearings)) return; let key, tree = false, s = 1;
      if (o.type === 'tree') { if (o.down) key = 'stump'; else { tree = true; key = o.charred ? 'charred' : o.kind === 'willow' ? 'willow' : o.kind === 'maple' || o.kind === 'blossom' || o.kind === 'birch' ? o.kind + (o.v % 2) : o.oak ? 'oak' + (o.v % 2) : (o.snowy ? 'pineS' : 'pine') + (o.v % 2);
        /* one pine in twelve stands dead: bare trunks thicken a forest without closing its roof */
        if (FL === 1 && deadPine(o)) key = 'charred'; } }
      else if (o.type === 'rock') { if (o.down) return; key = o.basalt ? (o.ore ? 'cinder' : 'basalt') : o.ore ? 'ore' : o.snowy ? 'rockS' : 'rock'; }
      else if (o.type === 'bush') {
        // Clear only the bedding in the shot. Leave the harvestable node intact.
        if(rest&&!rest.inside&&Math.abs(o.x/TS-rest.x)<rest.width/2+.72&&Math.abs(o.y/TS-rest.z)<rest.length/2+.62)return;
        key = o.berries ? 'bushB' : 'bush';
      } else return;
      const hs = h2(o.x, o.y), A0 = NAT[key], A = A0.alt && hs > 0.5 ? A0.alt : A0, x = o.x / TS, z = o.y / TS; s = tree ? treeScale(o,hs,key === 'charred' && !o.charred) : o.type === 'bush' ? 0.6 + hs * 0.2 : rockScale(hs);
      const ground=hRaw(x,z);
      if(tree && o.kind==='blossom' && !o.charred && FL===1 && cityK<=.3 &&
         (x-pcx)**2+(z-pcz)**2<81 && cherryEnd<cherrySources.length){
        cherrySources[cherryEnd++]=x;
        cherrySources[cherryEnd++]=z;
        cherrySources[cherryEnd++]=s;
        cherrySources[cherryEnd++]=hs;
        cherrySources[cherryEnd++]=ground+7*s;
        cherryEnd++; // fade is refreshed in effects each frame
      }
      const tilt=o.wob>0?Math.sin(o.wob*60)*.06:0;
      if(A.kit){
        const L=(x-pcx)**2+(z-pcz)**2>KNEAR2?1:0;
        if(A.n[L]<A.cap)A.lod[L].place(A.n[L]++,D,x,ground-.06,z,s,hs,tilt);
      }else if(A.n<A.cap){
        D.position.set(x,ground-.06,z);D.rotation.set(0,hs*6.283,tilt);
        D.scale.setScalar(s);D.updateMatrix();A.s.setMatrixAt(A.n++,D.matrix);
      }
    }
    for (const k in NAT) {
      const A = NAT[k];
      if (A.kit) {
        showPlants(A.lod[0], A.n[0]);
        showPlants(A.lod[1], A.n[1]);
      } else showPlants(A.s, A.n);
    }
  }
  const DUNE=new T.Color(0x8d994b);
  const SILVER=new T.Color(0xffe4a1);
  const YEL = new T.Color(0.72, 1, 0.42), lastGrass = new T.Vector3(1e9, 0, 0), FLOWER = ['#fff0ca', '#ad88d7', '#ed7695', '#9cc9e6', '#f9b54f'];
  const grassRadius = 18, grassStep = 2.2;
  const grassWindow=new GrassWindow(grassRadius);
  const upright=new T.Matrix4();
  function fillGrass() {
    const P = foc(), pcx = P.x / TS, pcz = P.y / TS; if (Math.hypot(pcx - lastGrass.x, pcz - lastGrass.z) < grassStep && built === lastGrass.y) return; lastGrass.set(pcx, built, pcz);
    const forestRoad=FL===1 && G.P.stats.lostForest, townRoad=inWard(forestRoad);
    const wood=!townRoad&&woodWorld(forestRoad),remote=inClearing(forestRoad);
    const wild=forestRoad&&!townRoad&&G.eclipseTerrain;
    const context=(forestRoad?1:0)|(townRoad?2:0)|(wood?4:0)|(remote?8:0)|
      (wild?16:0)|(forestRoad?.dawn?.road?32:0);
    grassWindow.begin(H,context);
    const seeds=grassWindow.data;
    tufts.reset(); flowerPatch.reset();
    const RG = grassRadius, tiles = world.tiles, bio = world.biome; let nf = 0, nr = 0, ns = 0, ps = 0, nb = 0, nb2 = 0, np = 0, nc = 0; const WHITE = CC2.set(1, 1, 1);
    for (let j = Math.max(1, (pcz - RG) | 0); j <= Math.min(N - 2, (pcz + RG) | 0); j++) for (let i = Math.max(1, (pcx - RG) | 0); i <= Math.min(N - 2, (pcx + RG) | 0); i++) {
      if (chunks && !chunks.flag(i, j)) continue; const t = tiles[j * N + i];
      const street=remote&&nearbyStreet(i,j);
      const storySite=forestRoad&&!townRoad&&i>=428&&i<=474&&j>=195&&j<=298;
      const dressed=forestRoad&&(townRoad?i>=408&&i<=425&&j>=187&&j<=217:
        i>=435&&i<=473&&j>=197&&j<=220);
      const cart=forestRoad?.dawn?.road&&onRoad(i+.5,j+.5,2.1); /* the old logging road is mud; the verge grows right up to it */
      if(cart&&onRoad(i+.5,j+.5,1.1))continue;
      if(forestRoad && (townRoad?i>=411&&i<=421&&j>=189&&j<211:i>=439&&i<=441&&j>=202&&j<220))continue;
      // The scenic ford continues beyond the story boundary. Keep meadow
      // plants on its banks instead of growing through the bridge planks.
      if(forestRoad&&!townRoad&&j>=220&&j<=227&&i>=426&&i<=454&&
         (i>=439&&i<=441||Math.abs(j+.5-224-.55*Math.sin((i-440)*.46))<1.9))continue;
      const outcrop=t===STONE&&forestRoad&&G.eclipseTerrain&&!cave[j*N+i]&&!townRoad;
      if (t >= SHORE && ps < 790) { const rdT = world.road ? world.road[j * N + i] : 0, hp = h2(i * 4.7 + 1.3, j * 8.3); // loose stones: on beaches, along the dirt roads, under the crags, now and then in the grass
        if (rdT < 2 && !(world.lot && world.lot[j * N + i] && rdT !== 1) && !(world.bare && world.bare[j * N + i]) && hp > (t === SHORE ? 0.6 : rdT === 1 ? 0.9 : t === STONE ? 0.7 : 0.9)) for (let k = 0; k < 1 + ((hp * 40) | 0) % 3; k++) {
          const x = i + h2(i * 2.3 + k, j * 6.1), z = j + h2(i * 7.9, j * 1.7 + k), y = outcrop ? stoneSurface(H,N+1,x,z) : hRaw(x,z), hs = h2(x * 13.1, z * 7.3); if (y < WL + 0.03 || Math.hypot(x - pcx, z - pcz) > RG - 1 || (dressed&&keepOpen(x,z,townRoad))) continue;
          D.position.set(x, y, z); D.rotation.set(hs * 0.5, hs * 6.283, 0); D.scale.setScalar((0.05 + hs * hs * 0.13) * (stones.parts ? 2.1 : 1)); D.updateMatrix(); stones.setMatrixAt(ps, D.matrix); stones.setColorAt(ps++, CC.copy(stoneC).multiplyScalar(0.75 + hs * 0.4)); } }
      // Low shingle fingers, marram tufts and sea thrift on the upper
      // strand. No new meshes or per-frame walks over the island.
      if(t===SHORE && wild && !world.road?.[j*N+i] && !world.lot?.[j*N+i] &&
         !world.bare?.[j*N+i] && !tileMap.has(i+','+j)){
        const fade=clamp((RG-1-Math.hypot(i+.5-pcx,j+.5-pcz))*.25);
        if(!fade)continue;
        const spray=vn(i*.28+7,j*.28), ledge=vn(i*.18,j*.18+17);
        for(let k=0;k<4;k++){
          const x=i+h2(i+k,j*9.31),z=j+h2(i*4.13,j+k),p=h2(x*5,z*7);
          if(nearSite(x,z,.7)||keepOpen(x,z,false,.42)||Math.abs(x-473)<2&&Math.abs(z-217)<2)continue;
          const y=stoneSurface(H,N+1,x,z);
          if(y<WL-.08)continue;
          if(y<0 || ledge>.68){
            if(ps>=790||p+.42*ledge<.81)continue;
            const size=(.056+.247*p*p)*fade*(stones.parts?2.1:1);
            D.position.set(x,y-.035,z);
            D.rotation.set(.14*p,1.19+ledge*1.24+.21*p,-.12);
            D.scale.set(size*1.27,size*.59,size*.71);D.updateMatrix();
            stones.setMatrixAt(ps,D.matrix);
            stones.setColorAt(ps++,CC.copy(stoneC).multiplyScalar(y<0?.81:1.16));
          }else if(spray+.28*p>.61&&tufts.count<GRASSN){
            D.position.set(x,y-.019,z);D.rotation.set(0,p*6.28,0);
            D.scale.set(.46*fade,(.24+.5*p)*fade,.46*fade);D.updateMatrix();
            tufts.add(D.matrix,CC.copy(DUNE).lerp(SILVER,p*.39));
            if(k===1&&spray>.66&&flowerPatch.count<1400){
              D.scale.setScalar(.77*fade);D.updateMatrix();
              flowerPatch.add(D.matrix,CC.set(p>.55?0xffd9d6:0xd697c1));
            }
          }
        }
        continue;
      }
      // Reuse the existing batches for split slabs, fern pockets and short
      // grass. Keep the additions away from caves and marked paths.
      if(outcrop&&((i+.5-pcx)**2+(j+.5-pcz)**2)>13*13)continue;
      if (!outcrop && t !== GRASS && t !== FOREST && t !== SNOW) continue; if (tileMap.has(i + ',' + j)) continue; if (world.road && (world.road[j * N + i] || world.lot[j * N + i] === 2)) continue; if (world.bare && world.bare[j * N + i]) continue; { const CY = liveCity(); if (CY && world.lot && world.lot[j * N + i] === 1 && Math.max(Math.abs(i - CY.si), Math.abs(j - CY.sj)) <= CY.EXT) continue; } /* the paved yards between city buildings grow nothing */
      // Cool bracken in the lee of the trees and taller flowering
      // clearings. The boundaries follow the seed, not the camera.
      const colony=wild&&!outcrop&&t!==SNOW ? vn(i*.21+11,j*.21+4) : 0;
      const b = bio ? bio[j * N + i] : 0, dens = outcrop ? 4 : b === 11 ? 4 : t === GRASS ? (lean ? 8 : 12) : t === FOREST ? (lean ? 4 : 6) : 1, gc = outcrop ? bcol(j * N + i, FOREST) : bcol(j * N + i, t);
      { // undergrowth by biome
        const hq = h2(i * 7.3, j * 3.1), x = i + 0.5 + (h2(i, j * 9) - 0.5) * 0.6, z = j + 0.5 + (h2(i * 9, j) - 0.5) * 0.6, d = Math.hypot(x - pcx, z - pcz), fade = clamp(((outcrop ? 12 : RG) - d) / 4), y = outcrop ? stoneSurface(H,N+1,x,z) : hRaw(x,z);
        if (fade > 0 && y > 0.02 && FL !== 2 && !(street&&wornGround(street,x,z)) && !(wood&&storySite&&woodPath(x,z)) && !(wood&&hollowPath(x,z)) && !(storySite&&nearSite(x,z,.61)) && !(dressed&&keepOpen(x,z,townRoad,.36)) && !(forestRoad?.dawn?.road && Math.hypot(x-441,z-236)<6) && !(forestRoad&&!townRoad&&z>201.8&&z<219.3&&Math.abs(x-440.57)<1.17) && !(forestRoad&&!townRoad&&troddenEdge(x,z)<.16)) { const putD = (m, k, sc) => { D.position.set(x, y - 0.02, z); D.rotation.set(0, hq * 6.283, 0); D.scale.setScalar(sc * fade); D.updateMatrix(); m.setMatrixAt(k, D.matrix); m.setColorAt(k, WHITE); };
          if(outcrop){
            const dx=hRaw(x+.25,z)-hRaw(x-.25,z),dz=hRaw(x,z+.25)-hRaw(x,z-.25);
            const grade=dx*dx+dz*dz;
            if(hq>.66&&grade<.42&&nf<500)putD(ferns,nf++,.32+.26*hq);
            else if(grade>.055&&grade<.8&&ps<790){
              D.position.set(x,y-.068,z);
              D.rotation.set(-Math.atan(dz*1.7),hq*.22,Math.atan(dx*1.7));
              const size=(stones.parts ? 2.1 : 1)*fade;
              D.scale.set(size*(.22+.26*hq),size*(.14+.09*hq),size*.28);
              D.updateMatrix();stones.setMatrixAt(ps,D.matrix);
              stones.setColorAt(ps++,CC.copy(stoneC).multiplyScalar(.61+.49*hq));
            }
          }else if(colony>.62&&t===FOREST&&hq>.48&&nf<500){
            putD(ferns,nf++,.41+.47*colony+.16*hq);
          }else if(colony>.69&&t===GRASS&&hq<.15&&clover&&nc<300){
            putD(clover,nc++,.47+.35*colony);
          }else if ((b === 4 || b === 9 || b === 5) && hq > 0.8 && nf < 500) putD(ferns, nf++, 0.4 + hq * 0.3); else if (b === 7 && hq > 0.35 && nr < 500) putD(reeds, nr++, 0.6 + hq * 0.4); else if (blooms && t === GRASS && hq > 0.5 && hq < 0.53 && nb < 260) putD(blooms, nb++, 0.5 + hq * 0.5); else if (blooms2 && t === GRASS && hq > 0.6 && hq < 0.62 && nb2 < 200) putD(blooms2, nb2++, 0.45 + hq * 0.4); else if (plants && t === FOREST && hq > 0.3 && hq < 0.37 && np < 200) putD(plants, np++, 0.6 + hq * 0.6); else if (clover && t === GRASS && hq > 0.7 && hq < 0.725 && nc < 300) putD(clover, nc++, 0.6 + hq * 0.5); else if ((b === 5 || b === 4) && hq < 0.12 && ns < 260) putD(shrooms, ns++, 0.45 + hq * 1.6); } }
      // Keep flower-bearing tufts and the first half of each patch at full
      // range. Shorten the rest gradually before skipping their terrain work.
      const ridge=forestRoad&&!townRoad&&i>=445&&i<=471&&j>=198&&j<=221;
      const meadow=forestRoad&&!townRoad&&j>=237&&j<=261&&i>=423&&i<=452;
      // Vary growth in drifts instead of tinting every tuft independently.
      const grove=forestRoad && !townRoad && t!==SNOW;
      const drift=grove ? .34+.32*colony+.17*Math.sin(i*.74+j*.43)+.17*Math.sin(j*1.07-i*.32) : .5;
      const patch=grove?(drift-.5)*(meadow ? .19 : .13):0;
      // Terrain rebuilds, biome changes and story roads invalidate the samples.
      // Construction and visibility were checked above, before using the ring.
      const start=grassWindow.tile(i,j,((j*N+i)*8+t)*256+b);
      for(let k=0;k<dens&&tufts.count<GRASSN;k++){
        const at=start+k*8;
        if(seeds[at+2]<0)continue;
        if(seeds[at]===0){
          seeds[at]=i+h2(i*3.1+k*1.3,j*7.7);
          seeds[at+1]=j+h2(i*5.3+k*2.9,j*2.9+k);
        }
        const x=seeds[at],z=seeds[at+1];
        const range=outcrop ? 12 : mobileSurface&&k>=3&&k>=dens*.5 ? 13+(k%3) : RG;
        const fade=grassFade(x-pcx,z-pcz,range);
        if(fade<=0)continue;
        if(seeds[at+2]===0){
          seeds[at+2]=-1;
          if((storySite&&nearSite(x,z,.31))||(dressed&&keepOpen(x,z,townRoad,.14)))continue;
          if(street&&wornGround(street,x,z))continue;
          if(wood&&storySite&&j<=236&&woodPath(x,z))continue;
          if(wood&&hollowPath(x,z))continue;
          if(meadow&&forestRoad.campaign&&!forestRoad.done&&meadowLane(x,z,.32+.12*h2(x,z)))continue;
          if(cart&&onRoad(x,z,.98+.22*h2(i*2.7+k,j*5.1)))continue;
          if(forestRoad&&!townRoad&&z>201.8&&z<219.3&&Math.abs(x-440.57)<1.04)continue;
          const offset=ridge?Math.abs(z-deerPath(x)):99;
          if(offset<.61+.14*h2(x,z))continue;
          const field=offset<6?clamp((offset-.6)*1.5)*clamp((6-offset)*.45)*clamp((x-447)/7)*clamp((472-x)/5):0;
          // The footpath is bare, its fringe crushed short and ragged.
          const trod=forestRoad&&!townRoad?troddenEdge(x,z):9;
          if(trod<.04+.36*(h2(x*3.1,z*2.7)-.5))continue;
          let hs = h2(x * 9.1, z * 5.7); const y = outcrop ? stoneSurface(H,N+1,x,z) : hRaw(x,z); if (y < 0.02) continue;
          // Between the meadow and the lane, grass grows in drifts: tall dry
          // stands, low mossy mats and thin places where the soil shows.
          const verge=forestRoad&&!townRoad&&!outcrop&&i>=428&&i<=452&&j>=219&&j<=262;
          const clump=verge?vn(x*.47+5,z*.47):.5, thin=verge?vn(x*.31,z*.31+9):.5;
          if(verge&&trod>.04&&thin<.34&&h2(x*7.3,z*1.9)<.65)continue;
          CC.copy(gc).multiplyScalar(0.98 + hs * 0.16); if (t !== SNOW) CC.lerp(YEL, Math.max(.01,.055 + hs * .1 + patch)); if(field)CC.lerp(SILVER,field*(.48+hs*.43));
          if(bedShade&&t!==SNOW){
            const shade=bedAt(bedShade,N+1,i,j,x-i,z-j);
            const light=drift-.5;
            CC.r*=.96+.58*light-.51*shade;
            CC.g*=.94+.34*light-.48*shade;
            CC.b*=1.03-.25*light-.29*shade;
          }
          let lift=field;
          if(trod<.75){
            lift=-.4; hs=hs*.45-.4*(1-Math.max(0,trod));
            if(t!==SNOW)CC.lerp(YEL,.22);
          }else if(verge&&clump>.6){
            lift=.52; hs=hs*.6+.4;
            if(t!==SNOW)CC.lerp(SILVER,.2).lerp(YEL,.2);
          }else if(verge&&clump<.4){
            lift=-.28; hs*=.55;
            CC.r*=.7;CC.g*=.84;CC.b*=.86;
          }
          seeds[at+2]=y; seeds[at+3]=hs; seeds[at+4]=lift;
          CC.toArray(seeds,at+5);
        }
        const y=seeds[at+2],hs=seeds[at+3],field=seeds[at+4];
        CC.fromArray(seeds,at+5);
        const yaw=hs*6.283*(1-field*.92),c=Math.cos(yaw),s=Math.sin(yaw);
        const size=(.3+hs*.3)*fade*(t===SNOW?.6:1)*(outcrop?.67:1);
        const height=size*(1+field*1.2)*(grove?.72+.55*drift:1);
        tufts.add(plantMatrix(upright,x,y-.02,z,c,s,size,height),CC);
        if (FL !== 2 && flowerPatch.count < 1400 && (b === 3 ? k < 3 && h2(i * 1.9 + k, j * 4.3) > 0.3 : b === 6 ? k === 0 && h2(i * 1.9, j * 4.3) > 0.55 : k === 0 && t === GRASS && h2(i * 1.9, j * 4.3) > 0.8)) {
          const bloom=(b===3?.8:.55)*(1+hs*.6)*fade;
          flowerPatch.add(plantMatrix(upright,x+.2,y-.02,z,c,s,bloom),CC.set(b === 6 ? (hs > 0.5 ? '#ff9ac8' : '#ffd0e4') : FLOWER[grove&&hs<.78?Math.min(4,Math.floor(drift*5)):(hs*97|0)%5]));
        }
      }
    }
    showPlants(ferns, nf);
    showPlants(reeds, nr);
    showPlants(shrooms, ns);
    showPlants(stones, ps);
    showPlants(blooms, nb);
    showPlants(blooms2, nb2);
    showPlants(plants, np);
    showPlants(clover, nc);
  }

  /* ---------- built things and landmarks ---------- */
  const props = new Map(), structs = structStream(N, scene, CH), tileMap = new Map(); let scanI = 0, built = 0, structX = Infinity, structZ = Infinity;
  const LENS = { car: 1.05, lamppost: 0.5, tlight: 0.5, furn: 0.65, stall: 1.25 };
  const NATK = { tree: 1, rock: 1, bush: 1 }, isWall = o => o && !o.gone && (o.type === 'wall' || o.piece === 'fence' || o.piece === 'fgate');
  // hipped, shingled roofs over every closed room; each fades away when you step inside (or pick up the hammer)
  const roofs = new Map(), roofG = new T.Group(); scene.add(roofG);
  function roofMesh(r) {
    const cov = r.cover, has = (x, y) => cov.has(x + ',' + y), d = new Map(); let q = [];
    for (const k of cov) { const [x, y] = k.split(',').map(Number); if (!has(x + 1, y) || !has(x - 1, y) || !has(x, y + 1) || !has(x, y - 1)) { d.set(k, 0); q.push([x, y]); } }
    while (q.length) { const nq = []; for (const [x, y] of q) { const v = d.get(x + ',' + y); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (cov.has(k) && !d.has(k)) { d.set(k, v + 1); nq.push([x + a, y + b]); } } } q = nq; }
    let base = -9; for (const k of cov) { const [x, y] = k.split(',').map(Number); base = Math.max(base, gy(x * TS + 8, y * TS + 8)); } base += 1.7;
    const ch = (cx, cy) => { let m = 9; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const v = d.get((cx + a) + ',' + (cy + b)); m = Math.min(m, v === undefined ? -1 : v); } return m < 0 ? 0 : 0.2 + m * 0.62; }; // corner height: zero on the eaves, rising to a ridge in the middle
    const pos = [], col = [], c1 = new T.Color(), tri = (a, b, c, k) => { for (const v of [a, b, c]) { pos.push(v[0], v[1], v[2]); col.push(c1.r * k, c1.g * k, c1.b * k); } };
    for (const k of cov) { const [x, y] = k.split(',').map(Number), O = 0.16, x0 = x - (has(x - 1, y) ? 0 : O), x1 = x + 1 + (has(x + 1, y) ? 0 : O), z0 = y - (has(x, y - 1) ? 0 : O), z1 = y + 1 + (has(x, y + 1) ? 0 : O);
      const A = [x0, base + ch(x, y), z0], B = [x1, base + ch(x + 1, y), z0], C = [x1, base + ch(x + 1, y + 1), z1], D = [x0, base + ch(x, y + 1), z1], sh = 0.86 + h2(x, y, 71) * 0.24;
      c1.set(h2(x, y, 72) > 0.82 ? '#8a4130' : '#b55a3c'); if ((A[1] + C[1]) >= (B[1] + D[1])) { tri(A, D, C, sh); tri(A, C, B, sh * 0.95); } else { tri(A, D, B, sh); tri(B, D, C, sh * 0.95); }
      c1.set('#4a2a22'); const skirt = (P0, P1) => { const a = [P0[0], P0[1] - 0.16, P0[2]], b = [P1[0], P1[1] - 0.16, P1[2]]; tri(P0, a, b, 1); tri(P0, b, P1, 1); }; // a dark eave board on every outside edge
      if (!has(x, y + 1)) skirt(D, C); if (!has(x, y - 1)) skirt(B, A); if (!has(x - 1, y)) skirt(A, D); if (!has(x + 1, y)) skirt(C, B); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new T.Mesh(g, new T.MeshToonMaterial({ vertexColors: true, gradientMap: GRAD, transparent: true, side: T.DoubleSide })); m.castShadow = true; return m;
  }
  function syncRoofs(dt) {
    const P = G.P, pk = Math.floor(P.x / TS) + ',' + Math.floor((P.y - 3) / TS), live = new Set(G.rooms);
    for (const [r, m] of roofs) if (!live.has(r)) { roofG.remove(m); m.geometry.dispose(); m.material.dispose(); roofs.delete(r); }
    for (const r of G.rooms) { let m = roofs.get(r); if (!m) { m = roofMesh(r); roofs.set(r, m); roofG.add(m); }
      const inside = r.tiles.has(pk) || G.building; r.a += ((inside ? 0 : 1) - r.a) * Math.min(1, dt * 7); m.visible = r.a > 0.02; m.material.opacity = r.a; m.material.depthWrite = r.a > 0.9; m.castShadow = r.a > 0.5; }
  }
  // things made for hands, not for the landscape, are sized to the people who use them
  const HAND = { cache: 0.62, fire: 0.7, well: 0.78, stall: 0.8, qboard: 0.8, bell: 0.8, lamppost: 0.85, grave: 0.7, bed: 1, hbed: 1, chest: 0.66, torch: 0.72, lamp: 0.72, table: 0.72, chair: 0.7, bench: 0.72, furnace: 0.78, sign: 0.72, plant: 0.7, shelf: 0.75, statue: 0.8, trophyH: 0.75, trophyS: 0.75, vent: 0.8 };
  // The approach is cosmetic. Install solid parking blocks only after handoff.
  let incoming=null,arrivalMesh=null;
  function syncArrival(){
    const a=G.delivery;
    if(a!==incoming){
      if(arrivalMesh)scene.remove(arrivalMesh);
      incoming=a;arrivalMesh=a?buildStruct(a,G):null;
      if(arrivalMesh)scene.add(arrivalMesh);
    }
    if(arrivalMesh)arrivalMesh.position.set(a.x/TS,gy(a.x,a.y)-.03,a.y/TS);
  }
  // Chunk distance controls prop visibility at fog + 8. Keep the next
  // eight tiles synchronous (the maximum travel between scans), then
  // spread the hidden outer ring across frames. Rebuild on every scan
  // so teleports, fog changes and removals cannot drain a stale queue.
  const preload=[];
  let structFog=-1;
  function attachStruct(o,tk){
    const m=buildStruct(o,G)||null;
    props.set(o,m);
    if(!m)return null;
    if (o.piece) { const tx = (o.x / TS) | 0, ty = (o.y / TS) | 0, flatP = o.type === 'plank'; m.position.set(tx + 0.5, o.piece === 'bridge' ? Math.max(hRaw(tx + 0.5, ty + 0.5), WL) : gy(tx * TS + 8, ty * TS + 8) + (flatP ? 0.02 : -0.05), ty + 0.5); if (o.type !== 'furn' || o.piece === 'fence' || o.piece === 'fgate') { tileMap.set(tk, o); built++; } }
    else m.position.set(o.x / TS, gy(o.x, o.y) - 0.03, o.y / TS);
    { const hs = HAND[o.piece || o.type]; if (hs && !m.userData.city) m.scale.setScalar(hs); } m.userData.o = o; structs.mount(o,m);
    return m;
  }
  function warmStructs(){
    const until=performance.now()+1;
    do{
      const o=preload.pop();
      if(!o.gone && !props.has(o))attachStruct(o,null);
    }while(preload.length && performance.now()<until);
  }
  function syncStructs(px,pz) {
    preload.length=0;
    structFog=scene.fog.far;
    const objs = world.objects; for (; scanI < objs.length; scanI++) { const o = objs[scanI]; if (!NATK[o.type]) structs.add(o,o.x/TS,o.y/TS); }
    structs.each(px,pz,chunks?structFog+24:Infinity,o=>{
      let m = props.get(o); const tk = o.piece ? ((o.x / TS) | 0) + ',' + ((o.y / TS) | 0) : null;
      if (o.gone) { if (m) { structs.drop(o); props.delete(o); if (tk && tileMap.get(tk) === o) { tileMap.delete(tk); built++; } } return; }
      if (m === undefined) {
        // Keep construction neighbours and collision data independent of streaming.
        // Prebuild a ring beyond the fog so driving never hits a hard chunk boundary.
        if(!o.piece && chunks){
          const distance=chunks.at(o.x/TS,o.y/TS).d;
          if(distance>structFog+24)return;
          if(distance>structFog+16){preload.push(o);return;}
        }
        m=attachStruct(o,tk);
        if(!m)return;
      }
      if (m && m.userData.span !== undefined || (m && (o.piece === 'fence'))) { const tx = (o.x / TS) | 0, ty = (o.y / TS) | 0, ns = isWall(tileMap.get(tx + ',' + (ty - 1))) || isWall(tileMap.get(tx + ',' + (ty + 1))), ew = isWall(tileMap.get((tx - 1) + ',' + ty)) || isWall(tileMap.get((tx + 1) + ',' + ty)); m.rotation.y = ns && !ew ? Math.PI / 2 : 0; }
    });
    // warmStructs pops from the end: nearest first.
    if(preload.length>1)preload.sort((a,b)=>chunks.at(b.x/TS,b.y/TS).d-chunks.at(a.x/TS,a.y/TS).d);
  }

  /* ---------- fight marks: a pink "!" over a foe winding up a hit (counter it), dizzy stars over a staggered one ---------- */
  const markTex = (draw) => { const c = document.createElement('canvas'); c.width = c.height = 64; draw(c.getContext('2d')); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx; };
  const warnT = markTex(x => { const g = x.createRadialGradient(32, 32, 10, 32, 32, 31); g.addColorStop(0, '#ff6ad5'); g.addColorStop(1, '#ff2f9a'); x.fillStyle = g; x.beginPath(); x.arc(32, 32, 27, 0, 7); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 5; x.stroke(); x.fillStyle = '#fff'; x.font = '900 40px system-ui'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('!', 32, 35); });
  const starT = markTex(x => { x.translate(32, 32); x.fillStyle = '#ffffff'; x.shadowColor = '#ff6ad5'; x.shadowBlur = 10; x.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 9 : 26, a = i * Math.PI / 4; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.fill(); });
  const markPool = []; const markSp = (tex) => { const m = new T.Sprite(new T.SpriteMaterial({ map: tex, transparent: true, depthTest: false, toneMapped: false })); m.renderOrder = 20; scene.add(m); return m; };
  function fightMarks(t) { let n = 0; const take = tex => { let m = markPool[n]; if (!m) { m = markSp(tex); markPool.push(m); } if (m.material.map !== tex) { m.material.map = tex; m.material.needsUpdate = true; } m.visible = true; n++; return m; };
    for (const q of G.fightMarks || []) { const y0 = gy(q.x, q.y) + (q.k === 'warn' ? (q.big ? 1.68 : 1.42) : q.big ? 1.5 : q.gang ? 1.26 : 1.15), x0 = q.x / TS, z0 = q.y / TS;
      if(q.k==='warn'){
        const m=take(warnT);
        const s=G.gentle?.44:.42+Math.abs(Math.sin(t*14))*.1;
        m.position.set(x0,y0+.1,z0);
        m.scale.set(s,s,1);
        m.material.opacity=1;
        if(camera.aspect<1){
          const v=m.position.project(camera);
          if(v.z<1&&v.y>.45&&Math.abs(v.x)<1){
            v.y=.43;
            v.x+=v.x>0?-.36:.36;
            m.scale.multiplyScalar(.72);
          }
          v.unproject(camera);
        }
      }
      else for (let i = 0; i < 3; i++) { const m = take(starT), a = t * 4 + i * Math.PI * 2 / 3; m.position.set(x0 + Math.cos(a) * 0.3, y0 + Math.sin(t * 6 + i) * 0.04, z0 + Math.sin(a) * 0.3); m.scale.set(0.23, 0.23, 1); m.material.opacity = 0.95; } }
    for (let i = n; i < markPool.length; i++) markPool[i].visible = false; }

  /* ---------- the skateboard under the hero's feet ---------- */
  let board = null;
  function boardDraw(b, t) {
    if (!b) { if (board) board.visible = false; return; }
    if (!board) { board = new T.Group(); const deck = new T.Group(); board.add(deck); board.userData.deck = deck;
      const L = 0.62, W = 0.22, top = new T.Mesh(new T.BoxGeometry(W, 0.018, L), new T.MeshLambertMaterial({ color: '#25324f' })), bot = new T.Mesh(new T.BoxGeometry(W * 0.98, 0.02, L * 0.98), new T.MeshLambertMaterial({ color: '#ff6ad5', emissive: '#5a1440' }));
      top.position.y = 0.012; bot.position.y = -0.008; deck.add(top, bot);
      for (const z of [-1, 1]) { const nose = new T.Mesh(new T.CylinderGeometry(W / 2, W / 2, 0.03, 14, 1, false, 0, Math.PI), new T.MeshLambertMaterial({ color: '#ff6ad5' })); nose.rotation.y = z > 0 ? -Math.PI / 2 : Math.PI / 2; nose.position.set(0, 0.003, z * L / 2); nose.rotation.x = z * 0.25; deck.add(nose);
        const truck = new T.Mesh(new T.BoxGeometry(W * 0.9, 0.03, 0.03), new T.MeshLambertMaterial({ color: '#c9d2e4' })); truck.position.set(0, -0.03, z * L * 0.34); deck.add(truck);
        for (const x of [-1, 1]) { const wh = new T.Mesh(new T.CylinderGeometry(0.028, 0.028, 0.03, 10), new T.MeshLambertMaterial({ color: '#5fe0c8', emissive: '#0f3a34' })); wh.rotation.z = Math.PI / 2; wh.position.set(x * W * 0.5, -0.045, z * L * 0.34); deck.add(wh); } }
      board.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(board); }
    const P = G.P, d = board.userData.deck; board.visible = true; board.position.set(P.x / TS, gy(P.x, P.y) + (P.jz || 0) * PS + 0.06, P.y / TS); board.rotation.set(0, Math.PI / 2 - b.head, 0);
    d.rotation.set(0, 0, 0); const tr = b.trick; if (tr) { const u = tr.u, e = u * u * (3 - 2 * u); if (tr.k === 'flip') d.rotation.z = e * Math.PI * 2; else if (tr.k === 'heel') d.rotation.z = -e * Math.PI * 2; else if (tr.k === 'shove') d.rotation.y = e * Math.PI; else if (tr.k === 'tre') { d.rotation.y = e * Math.PI * 2; d.rotation.z = e * Math.PI * 2; } else if (tr.k === 'spin') board.rotation.y += e * Math.PI * 3; d.position.y = Math.sin(u * Math.PI) * 0.12; } else d.position.y = 0;
    if (b.air && !tr) d.rotation.x = -.24 * Math.sin(Math.PI * P.jT/P.jD);
    if (!b.air) {
      d.rotation.z=G.gentle?0:-b.lean*.12;
      d.rotation.x=-.25*b.manual;
      d.position.y=.047*b.manual;
    }
  }
  /* ---------- people ---------- */
  const minds = new WeakMap();
  const chars = new Map(), nearPeople = api.nearPeople = []; let frame = 0, mealFit = null;
  const sleeper = createSleep();
  // Three updates world matrices before this hook, then culls the shadow
  // and color passes. Use the very same pose for both.
  scene.onBeforeRender = () => {
  };
  // A padded volume for the actor and the ground its shadow can reach.
  // Reused for every test. The simulation still runs for off-camera actors.
  const peakBox=new T.Box3(), viewFrustum=new T.Frustum(), viewMatrix=new T.Matrix4(), actorBox=new T.Box3();
  // Extrude the visible volume toward the sun. A shadow caster outside this
  // hull cannot affect any visible surface, even if the caster is behind us.
  const shadowHull=[], sunFrustum=sun.shadow.getFrustum();
  const normalTest=sunFrustum.intersectsObject.bind(sunFrustum);
  const caster=new T.Sphere();
  sunFrustum.intersectsObject=function(object){
    if(!normalTest(object))return false;
    const sphere=object.boundingSphere || object.geometry.boundingSphere;
    if(!sphere)return true;
    caster.copy(sphere).applyMatrix4(object.matrixWorld);
    for(let i=0;i<hullCount;i++){
      if(shadowHull[i].distanceToPoint(caster.center)<-caster.radius-.5)return false;
    }
    return true;
  };
  let hullCount=0;
  function inShot(x,y,height,radius,lift=0) {
    const X=x/TS,Z=y/TS,Y=gy(x,y),top=height+lift;
    const reach=shadowsLive ? top/Math.max(.12,sunDir.y) : 0;
    const dx=-sunDir.x*reach,dz=-sunDir.z*reach;
    actorBox.min.set(X-radius+Math.min(0,dx),Y-.5,Z-radius+Math.min(0,dz));
    actorBox.max.set(X+radius+Math.max(0,dx),Y+top+.5,Z+radius+Math.max(0,dz));
    return viewFrustum.intersectsBox(actorBox);
  }
  // Three releases a program with its last material. Keep one compiled
  // classic body material so leaving the city doesn't make the next crowd
  // link the same shader synchronously. No rig or bone texture is retained.
  let warmBody = null;
  cv.addEventListener('webglcontextlost', () => {
    warmBody?.dispose();
    warmBody = null;
  });
  function retirePerson(c) {
    scene.remove(c.ch.root);
    const material = c.ch.mesh.material;
    if (!warmBody) warmBody = material;
    c.ch.dispose(warmBody);
  }
  // Compare flat render values, including in-place edits to a walker's
  // clothes. Nested custom appearances keep the full serialization path.
  function appearanceKey(c,look){
    if(c?.snapshot){
      let count=0;
      for(const field in look){
        if(!Object.hasOwn(c.snapshot,field) || c.snapshot[field]!==look[field]){
          count=-1;
          break;
        }
        count++;
      }
      if(count===c.fieldCount)return c.key;
    }
    return JSON.stringify(look);
  }
  function snapshotAppearance(c,look){
    const fields=Object.keys(look);
    if(fields.some(field=>look[field]!==null && typeof look[field]==='object'))return;
    c.snapshot={...look};
    c.fieldCount=fields.length;
  }
  const _fp={L:new T.Vector3(),R:new T.Vector3()}, _fk=new T.Vector3();
  // One shared draw for the wrapped child, including the folds, closed eyes
  // and the bell Elias muffles. Keep the cloth out of the scenery fade.
  let bundle;
  function swaddle(){
    const pieces=[];
    function oval(color,x,y,z,w,h,d,tilt=0,n=10){
      const geo=new T.SphereGeometry(1,n,Math.max(5,n>>1));
      geo.scale(w,h,d).rotateZ(tilt).translate(x,y,z);
      const rgb=new T.Color(color),count=geo.attributes.position.count;
      const attr=new T.BufferAttribute(new Float32Array(3*count),3);
      for(let i=0;i<count;i++)attr.setXYZ(i,rgb.r,rgb.g,rgb.b);
      geo.setAttribute('color',attr);
      pieces.push(geo);
    }
    oval(0xb2947a,0,-.025,0,.1,.173,.085,0,16);
    oval(0xd4b89a,0,.13,0,.088,.096,.08,0,16);
    oval(0xf0b797,0,.132,.031,.066,.068,.062,0,16);
    for(const side of [-1,1]){
      oval(0x603a30,side*.027,.139,.088,.016,.0028,.003,side*.08);
      oval(0xe59c88,side*.034,.124,.082,.014,.007,.003);
    }
    oval(0xf6b798,0,.124,.093,.008,.007,.005);
    oval(0xad6151,0,.109,.09,.011,.003,.003);
    oval(0xe8d8bf,.009,.19,.053,.074,.032,.033,-.18,14);
    oval(0xe3cdb4,-.014,.047,.033,.103,.051,.053,-.52,14);
    oval(0xc6ac96,.01,.016,.045,.103,.057,.051,.57,14);
    oval(0xe2cdb6,-.003,-.056,.023,.104,.067,.072,-.32,14);
    oval(0x7e4e3d,-.005,-.084,.022,.10,.006,.069,-.32);
    oval(0x6d2930,0,-.02,.046,.101,.009,.056,.18);
    oval(0xc78e47,.026,-.009,.109,.018,.02,.014);
    oval(0x603623,.026,-.013,.122,.012,.002,.002);
    const material=new T.MeshLambertMaterial({vertexColors:true});
    material.userData.keepOpaque=true;
    const geo=mergeGeo(pieces);
    geo.rotateZ(.5);
    return new T.Mesh(geo,material);
  }
  function babyOn(mc,carry,rock=0,sheltered=false){
    const ch=mc?.ch;
    if(!ch)return;
    let b=ch.gear.baby;
    if(!b&&carry){
      bundle??=swaddle();
      b=ch.gear.baby=bundle.clone();
      b.scale.x=-1;
      const spine=ch.bones['DEF-spine003']||ch.bones['DEF-spine002'];
      spine?.add(b);
    }
    if(!b)return;
    b.visible=carry;
    if(sheltered){
      const jump=frameChild?.hearth?.jump||0;
      b.position.set(.044,.014+.045*(rock-.87)+.009*jump,.266);
      b.rotation.z=1.42+.22*(rock-.87)+.04*jump;
    }else{
      b.position.set(.07-.028*rock,-.13+.087*rock,.15+.084*rock);
      b.rotation.z=.55+.36*rock;
    }
  }
  /* Two cairns by the east road. They are dug and stacked at first light in chapter 2 and stand there for the rest of the story. */
  // Five meadow flowers in one draw, stems gathered at the origin.
  let posyGeo,posyMat;
  function posy(){
    posyGeo??=flowerGeo();
    posyMat??=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x271f18});
    const mesh=new T.InstancedMesh(posyGeo,posyMat,5),o=new T.Object3D(),tint=new T.Color();
    ['#f4f1df','#f2c85b','#b9a5e6','#f4f1df','#e98f8a'].forEach((color,i)=>{
      o.rotation.set(1.22+.05*(i%2),(i-2)*.34,0,'YXZ');o.position.set(0,.012*(i%3),0);o.scale.setScalar(.84);o.updateMatrix();
      mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,tint.set(color));
    });
    mesh.name='Wildflowers';mesh.computeBoundingSphere();
    return mesh;
  }
  let graveRig=null;
  function gravesTick(n,searching=false,cairn=1){
    if(!n&&!searching){if(graveRig)graveRig.visible=false;return}
    if(!graveRig){graveRig=new T.Group();const earth=new T.MeshLambertMaterial({color:'#4b3b2d'}),stone=new T.MeshLambertMaterial({color:'#7d7f86'}),stone2=new T.MeshLambertMaterial({color:'#5f6168'});
      graveRig.userData.m=[];graveRig.userData.c=[];
      for(const k of [0,1]){const gx=450.35+k*.62,gz=293.35+k*.2,m=new T.Mesh(new T.SphereGeometry(.2,12,8),earth);m.scale.set(1,.3,2);m.rotation.y=.35;m.position.set(gx,gy(gx*TS,gz*TS)+.02,gz);m.receiveShadow=true;graveRig.add(m);graveRig.userData.m.push(m);
        const c=new T.Group();[[0,.07,0,.15],[.13,.06,.05,.12],[-.12,.06,-.04,.12],[.02,.19,.02,.12],[-.05,.3,0,.095],[.03,.39,.01,.07]].forEach(([x,y,z,r],i)=>{const st=new T.Mesh(new T.DodecahedronGeometry(r,0),i%2?stone:stone2);st.position.set(x,y,z);st.rotation.set(i*.7,i*1.3,i*.4);st.scale.y=.72;st.castShadow=true;c.add(st)});
        c.scale.setScalar(.6);c.position.set(gx-.02,gy(gx*TS,gz*TS)+.02,gz-.5);graveRig.add(c);graveRig.userData.c.push(c)}
      const scarf=new T.Group(),flat=new T.Mesh(new T.DodecahedronGeometry(.24,0),stone);
      scarf.name='East road scarf';flat.name='Digging stone';
      scarf.position.set(448.9,gy(448.9*TS,295.3*TS),295.3);
      const thorn=stepPlank(.065,.78,.06,'#4b3023',0,.36,0);
      thorn.rotation.z=-.24;
      const fork=stepPlank(.44,.045,.04,'#53332b',.14,.58,0);
      fork.rotation.z=.35;
      const cloth=stepPlank(.18,.47,.036,'#ad3741',.22,.4,.045);
      cloth.rotation.z=.12;
      scarf.add(thorn,fork,cloth,stepPlank(.18,.045,.04,'#ffbb76',.244,.23,.047));
      flat.position.set(450.2,gy(450.2*TS,292.6*TS)+.065,292.6);
      flat.scale.set(1.2,.35,.84);
      graveRig.add(scarf,flat);
      Object.assign(graveRig.userData,{scarf,flat});
      // No body was recovered from the seal. The red cord marks a
      // remembrance stone, distinct from the two burial mounds.
      const keeper=graveRig.userData.keeper=new T.Group();
      keeper.name='Elias · east road remembrance';
      keeper.position.set(451.65,gy(451.65*TS,293.67*TS),293.67);
      keeper.rotation.y=.35;
      const slate=new T.Mesh(new T.DodecahedronGeometry(.31),stone2);
      slate.scale.set(.83,1.46,.45);slate.position.y=.32;slate.rotation.z=-.055;
      keeper.add(slate);
      const cord=new T.Mesh(new T.TorusGeometry(.24,.018,5,18),new T.MeshLambertMaterial({color:0xc62836}));
      cord.rotation.x=Math.PI/2;cord.scale.y=.59;cord.position.y=.45;
      const seal=stepPlank(.093,.093,.023,'#efbf70',0,.44,.15);
      seal.rotation.z=Math.PI/4;
      const loose=stepPlank(.029,.27,.019,'#bc2433',.04,.31,.14);
      loose.rotation.z=.34;
      keeper.add(cord,seal,loose);graveRig.add(keeper);
      graveRig.userData.posies=Object.entries(tributes).flatMap(([key,site])=>site.flowers.map(q=>{
        const bunch=posy();bunch.userData.key=key;
        bunch.position.set(q.x,gy(q.x*TS,q.z*TS)+.04,q.z);graveRig.add(bunch);
        return bunch;
      }));
      scene.add(graveRig)}
    const story=G.P.stats.lostForest;
    graveRig.userData.keeper.visible=!searching&&n>=3&&tributeReady(story,'elias',G.burialBeat);
    for(const bunch of graveRig.userData.posies)bunch.visible=!searching&&n>=3&&hasTribute(story,bunch.userData.key)&&
      (bunch.userData.key!=='elias'||graveRig.userData.keeper.visible);
    graveRig.userData.scarf.visible=searching&&n<2;
    graveRig.userData.flat.visible=searching&&n===1;
    graveRig.visible=true;for(const m of graveRig.userData.m)m.visible=n>=2;for(const c of graveRig.userData.c){c.visible=n>=3&&cairn>0;c.children.forEach((st,i)=>st.visible=i<Math.ceil(cairn*c.children.length))}
  }
  function person(e, look, x, y, yaw, dt, st = {}) {
    let c=chars.get(e);
    const hero=e===G.P, dP=hero?0:Math.hypot(x-G.P.x,y-G.P.y);
    const chair=hero&&e.sit?.chair&&st.seated&&e.sit;
    if(chair){
      const t=G.gentle?1:T.MathUtils.smoothstep(chair.t,0,.42);
      x+=(chair.x-x)*t;y+=(chair.y+TS*.05-y)*t;yaw=0;
      st.seated=t;st.unarmedScene=true;st.still=true;
    }
    if(hero&&G.restShot)st={still:true,snap:40,unarmedScene:true,weaponStep:st.weaponStep};
    const vip=!hero && (e===G.cine || st.vip || e===G.talkNpc || (G.cut && look.avatar && G.cut.A && G.cut.B &&
      (Math.hypot(x-G.cut.A.x,y-G.cut.A.y)<20 || Math.hypot(x-G.cut.B.x,y-G.cut.B.y)<20)));
    if (!hero && !vip && !st.always && (dP>actors.range*TS ||
        (chunks && !chunks.visAt(x/TS,y/TS)) || !inShot(x,y,2,1.5,st.lift||0))) {
      if(c){
        c.px=x;c.py=y;c.ch.root.visible=false;
        c.offscreenTime=(c.offscreenTime || 0)+dt;
        // Briefly retain a detached rig through camera reversals.
        if(c.ch.root.parent)scene.remove(c.ch.root);
        if(frame-c.lastInView<90 && dP<46*TS)c.seen=frame;
      }
      return null;
    }
    const key=appearanceKey(c,look);
    if (!c || c.key !== key) { if (c) retirePerson(c); c = { ch: makeCharacter(hero?look:nonPlayerLook(look), false, !hero), key, px: x, py: y, sp: 0, yaw, atk: 0, fresh: true }; snapshotAppearance(c,look); c.ink = c.ch.mesh.parent.children.find(o => o.isSkinnedMesh && o !== c.ch.mesh); scene.add(c.ch.root); chars.set(e, c); }
    // While culled, position samples keep updating but the mixer sleeps.
    // Resume from the latest velocity after a turn, without replaying old
    // steps or feeding a long frame into cloth and facial animation.
    const resume=c.offscreenTime>.18;
    c.offscreenTime=0;
    if (resume) c.ch.poseReady=false;
    c.seen=c.lastInView=frame;
    if(!c.ch.root.parent)scene.add(c.ch.root);
    c.ch.root.visible = !st.hide && e !== cutHideE && !((showing || G.burstCine) && !hero);
    // A seat, a door exit and a warp move the rig without a footstep.
    // Ignore the first displacement after dismounting, including short exits.
    const dx=x-c.px, dy=y-c.py, distance=Math.hypot(dx,dy)/TS;
    const warp=distance>2;
    const reset=warp || st.still || c.wasStill;
    const v=reset ? 0 : distance/Math.max(dt,.001);
    c.px=x; c.py=y; c.wasStill=!!st.still;
    const speed=Math.min(v,14);
    c.sp=reset || resume ? speed : c.sp+(speed-c.sp)*(-Math.expm1(-11*dt));
    const cd = Math.hypot(x / TS - camera.position.x, y / TS - camera.position.z); if (c.ink) c.ink.visible = cd < actors.outline; c.ch.mesh.castShadow = cd < actors.shadow; if (c.ch.lod) c.ch.lod(e !== G.P && cd > actors.detail);
    if(c.superior&&(dP>=4*TS||warp||G.time-c.noticedAt>.65))c.superior=null;
    const elapsed=G.time-c.saluteAt;
    const salute=c.superior&&elapsed>=0&&elapsed<1.45&&dP<4*TS&&c.sp<.35&&
      !st.directed&&!st.look&&!st.chore&&!st.talk&&!st.still&&!st.down&&!st.cast&&!st.aim&&!st.ride&&
      !G.cut&&!G.cine&&!G.talkNpc&&!G.P.dead&&!G.P.car&&!G.gentle&&
      (c.superior==='hero'||c.superior.ch.root.visible&&c.superior.ch.root.parent);
    if(salute){
      const target=c.superior==='hero'?G.P:c.superior;
      const tx=target===G.P?target.x:target.px,ty=target===G.P?target.y:target.py;
      st.look=lookPoint.set(tx/TS,gy(tx,ty)+1.48*PS,ty/TS);
      const beat=Math.sin(Math.PI*clamp((elapsed-.25)/.88,0,1));
      if(!st.seated)yaw=Math.atan2(tx-x,ty-y)+(c.alarmed?.8*beat:0);
      st.listening=!c.alarmed;
      st.bow=beat*(c.alarmed?-.15:.21);
    }
    // An escort can pause between two simulation ticks. Hold its heading
    // through that pause instead of swapping between travel and eye contact.
    if(yaw===null){
      if(reset||resume)c.coast=0;
      else if(v>.46)c.coast=.16;
      else c.coast=Math.max(0,(c.coast||0)-dt);
      yaw=v>.4?Math.atan2(dx,dy):c.coast?c.yaw:st.idleYaw??c.yaw;
    }else c.coast=0;
    // Approach the shortest turn by elapsed time, independent of frame rate.
    const stroke=hero&&!st.unarmedScene&&!st.art&&!st.dash&&G.stroke;
    const turn=st.snap || 12;
    const yawWas=c.yaw ?? yaw ?? 0, spWas=c.spWas ?? c.sp;
    if(stroke&&stroke.weapon===st.weapon){
      // Turn through the shortest arc during preparation. A short jab
      // still faces its target at impact after a dropped frame.
      if(c.stroke!==stroke)c.attackFrom=yawWas;
      const t=Math.min(1,stroke.age/(stroke.contact||.09));
      c.yaw=lerpAng(c.attackFrom,Math.PI/2-stroke.angle,t*(2-t));
    }else if(warp||resume||turn>=40){
      c.yaw=lerpAng(yawWas,yaw??yawWas,1);
    }else{
      const target=lerpAng(yawWas,yaw??yawWas,-Math.expm1(-turn*dt));
      // Limit free turns only. A cut, strike or target lock owns its facing.
      const freeTurn=!st.still&&!st.air&&!st.ride&&!st.dash&&!st.roll&&!st.art&&!st.aim&&!st.cast&&
        !st.ring&&!st.stance&&!st.boxing&&!st.chore&&!st.unarmedScene&&!G.cut&&!G.cine&&
        !(c.ch.swingT>0||c.ch.hookT>0||e.atkT>0);
      const limit=(hero?(st.crouch||st.crawl?9:12):6.5)*Math.min(.04,dt);
      c.yaw=freeTurn?yawWas+clamp(target-yawWas,-limit,limit):target;
    }
    // Lean into a turn and into a start, and sit back on a stop. The rig pivots at the soles.
    { const free=!(warp||resume||reset||st.ride||st.down||st.swim||st.roll||st.pitch||st.seated||st.skating||G.gentle), step=Math.max(dt,.004);
      let turned=c.yaw-yawWas; turned-=Math.round(turned/(2*Math.PI))*2*Math.PI;
      const bank=free?clamp(-turned/step*.03*Math.min(1,c.sp/4.5),-.2,.2):0, tilt=free?clamp((c.sp-spWas)/step*.009,-.07,.11)+(c.sp>5.4?.035:0):0, ease=-Math.expm1(-7*dt);
      if(reset||resume)c.bank=c.tilt=0;
      else{
        c.bank=(c.bank||0)+(bank-(c.bank||0))*ease;
        c.tilt=(c.tilt||0)+(tilt-(c.tilt||0))*ease;
      }
      c.spWas=c.sp;
      /* moving against the way they face: hysteresis keeps a sideways step from flickering */
      const off=v>.4?Math.atan2(dx,dy)-c.yaw:0, along=Math.cos(off); c.back=free&&(c.back?along<-.15:along<-.5);
      let side=off+(c.back?Math.PI:0); side-=Math.round(side/(2*Math.PI))*2*Math.PI; c.twist=free&&v>.4?clamp(side,-1.05,1.05):0; }
    const childhood=hero && e.stats.lostForest?.campaign && !e.stats.lostForest.done;
    // Interpolate growth between the two available coat meshes.
    const age=collegeShot?.resultAge??collegeShot?.yearAge??(childhood&&e.stats.lostForest.seen?.safeRoad ? e.stats.lostForest.age : look.age);
    const height=childhood?(1-(18-age)*.019)*(frameChild?.scale||1):(st.height||1);
    if(st.saddle)st.lift=(st.lift||0)+st.saddle.riderLift(c.ch.body,PS*height)*(st.seatWeight??1);
    const trail=clearing.visible&&!G.indoor&&!st.ride&&!st.swim&&clearing.userData.soleHeight;
    let sole=trail?trail(x/TS,y/TS):0;
    if(hero&&!G.indoor){
      // Follow the tread heights on the same approach and return paths.
      // The ward fronts stand three tiles behind their door markers.

      if(doorway?.home&&doorway.home!=='keeperHome'){
        const dx=x/TS-doorway.x,dz=y/TS-doorway.z,key=doorway.home;
        const distance=key==='washHome'?dx:key==='herbHall'?-dx:dz;
        sole=Math.max(sole,(1-T.MathUtils.smoothstep(distance,-.99,-.39))*.465);
      }
    }
    const r = c.ch.root; r.scale.setScalar(PS*height*((hero||st.house)&&G.room?.L?.chapter?(G.room.placed?indoorScale(y/TS):1.39):1)); r.position.set(x / TS, gy(x, y) + sole + (st.lift || 0) * (st.ride ? 1 : PS) + (st.swim ? (c.alt = (c.alt ?? st.alt) + (st.alt - (c.alt ?? st.alt)) * Math.min(1, dt * 5)) : (c.alt = undefined, st.alt || 0)), y / TS); c.lean = (c.lean || 0) + ((st.swim ? (c.sp > 0.4 ? 1.16 : 0.1) : 0) - (c.lean || 0)) * Math.min(1, dt * 6); /* a fall takes time: the knees go first, then the body tips back and settles with one small bounce */
    c.fall = st.down ? Math.min(1, (c.fall ?? (c.fresh ? 1 : 0)) + dt / .52) : 0; c.fresh = false;
    const tip = c.fall * c.fall * (3 - 2 * c.fall), settle = c.fall > .78 ? Math.sin((c.fall - .78) / .22 * Math.PI) * .06 : 0;
    // Spin in render space only. The camera, target lock and movement retain their heading.
    const spin=st.art?.id==='whirl' && st.art.ph==='act' ? st.art.u*Math.PI*4 : 0;
    r.rotation.set(st.down ? -Math.PI / 2 * (tip - settle) : c.lean + (st.pitch || 0) + c.tilt, c.yaw-spin, (st.roll || 0) + c.bank, 'YXZ'); if (st.down) r.position.y += 0.18 * PS * tip;
    // People turn their heads to the hero when close and at rest; the hero looks at whoever they face.
    let gazeAt=hero&&actAim||st.look||null;
    const lesson=frameChild?.flint;
    if(lesson&&(hero||e===elias)){
      const high=lesson.ph===2?T.MathUtils.smoothstep(lesson.t,.35,1.5):lesson.ph===3?1-T.MathUtils.smoothstep(lesson.t,.08,1.12):0;
      const lamp=lesson.lamp;
      gazeAt=lookPoint.set(lamp.x+.3,lamp.h-1.52+1.4*high,lamp.y-.08);
      if(lesson.ph===3){
        if(!hero)gazeAt.set(G.P.x/TS,lamp.h-1.2,G.P.y/TS);
        else gazeAt.set(lamp.x+.456,lamp.h-.98,lamp.y-.83);
      }
    }
    if(!gazeAt&&!hero&&(c.sp<.35||st.gaze===true&&c.sp<1.3)&&st.gaze!==false&&!st.still&&(!st.chore||st.chore.work==='greet')&&!st.down&&!G.cut&&!G.cine&&G.P&&!G.P.dead&&!G.P.car){const hx=G.P.x/TS,hz=G.P.y/TS,away=Math.hypot(hx-x/TS,hz-y/TS);if(away>.5&&away<4.2)gazeAt=lookPoint.set(hx,gy(G.P.x,G.P.y)+(st.regard==='blade'?.82:st.regard==='garb'?1.12:1.5)*PS+(G.P.jz||0)*PS,hz)}
    /* a landed blow holds every pose for the same beat the fight itself pauses */
    if(hero&&e.pk?.rock)c.ch.airClock=e.pk.u*14*Math.PI/3.4-dt;
    if(hero){
      const sword=st.weapon==='blade'&&!st.unarmedScene?G.namedBlade:undefined;
      c.shownSword=sword?.id;
      c.ch.dressBlade?.(sword);
    }
    // Pose the hands with the current weapon even on the first frame of a cut.
    if(st.unarmedScene){
      if(c.ch.swingT>0)c.ch.swingT=0;
      c.ch.hookT=c.ch.boxW=0;
    }
    if(hero&&(G.restShot||G.sleep)){
      const {t,weapon}=G.bedtime;
      const hand=t<.56||t>8.29;
      c.ch.setWep?.(hand?weapon:'fist',st.weaponStep,!hand&&t>1.04&&t<7.88);
    }else if(st.weapon)c.ch.setWep?.(st.weapon,st.weaponStep,st.unarmedScene);
    // Timed field and practice swings share the attacker's simulation
    // phase. Hold the exact frame of contact even during hit stop.
    if(stroke&&stroke.weapon===st.weapon){
      st.ring=stroke;
      if(c.stroke!==stroke){
        c.stroke=stroke;
        c.ch.swingAtT=c.ch.t;
        // A sword chain carries on from the pose the last cut left.
        c.ch.hookT=0;
        if(st.weapon!=='blade'&&st.weapon!=='twin')c.ch.swingT=0;
      }
    }else if(c.stroke){
      c.ch.swingT=c.ch.hookT=0;c.stroke=null;
    }
    // Start before posing, so even short jabs get their first rendered frame.
    if(hero && !stroke && e.wep==='fist' && st.weapon==='fist' && !st.unarmedScene && !st.dash && e.atkT>0 &&
       (e.atkT>c.atk+.05 || c.handBeat!==G.handBeat)){
      const fresh=c.handBeat!==G.handBeat;
      punch(c.ch,e.combo|0,fresh?G.fieldForm:'',fresh?e.atkCd:0);
    }
    if(st.ring&&c.ringHit!==e.hit){
      if(e.hit&&c.ringHit!=null&&!resume)flinch(c.ch);
      c.ringHit=e.hit;
    }
    const staged=!!(st.still&&st.snap>=40||collegeShot?.action==='crossing');
    const cutToMark=staged&&(!c.staged||warp);
    c.staged=staged;
    // A cold load on the carved fish opens already down on the road.
    if(hero&&st.examiningFish){
      st.crawl=true;
      c.ch.crawlW=1;
    }
    const mainCast=!!G.eclipseTerrain&&(hero||!!e.voiceRole);
    if(mainCast)groundStride(c,st,dt,speed,yawWas,reset||resume||G.cut||G.cine||G.hitStop>0||turn>=40,G.gentle);
    const onFoot=mainCast&&c.footSpeed!=null;
    // Heroes and named people act out conversations; crowds and Classic keep the plain clips.
    c.principal||=!!(hero||st.principal||st.voiceRole||e.voiceRole||look.relation);
    const perform=c.principal&&!!G.eclipseTerrain;
    // Names on player saves can match an NPC. Use the staged role, including
    // the flashback in which the player controls Elias, for mouth movement.
    let voiceLevel,speaking=false;
    const role=hero?(frameChild?.asElias?'Elias':'You'):st.voiceRole||e.voiceRole;
    if (voiceFrame) {
      if(role){speaking=role===voiceFrame.speaker;voiceLevel=speaking?voiceFrame.level:0}
      // Narration belongs to nobody on stage, including scripted talkers.
      if(voiceFrame.speaker==='Narrator')voiceLevel=0;
    }
    animate(c.ch, G.hitStop > 0 ? dt * .12 : dt, {
      onFoot,
      voiceLevel,perform,
      speech:perform&&speaking?voiceLevel:null,
      // Only partners attend a line. Shopkeepers and passing couriers keep working.
      heard:perform&&!speaking&&voiceFrame?.speaker&&voiceFrame.speaker!=='Narrator'&&
        (hero||st.listening||st.talk||st.voiceRole||e.voiceRole&&st.still||
         voiceFrame.caption&&frameChild?.atRail&&role==='Elias')?(voiceFrame.level??0):null,
      voiceHold:perform&&!!voiceFrame&&!speaking,
      // Scripted tableaux place the hands themselves; only their heads act.
      hands:st.hands===true||st.hands!==false&&(!st.unarmedScene&&(st.snap!==40||!!st.directed)||
        !!(hero&&frameChild?.atRail&&!st.chore&&!frameChild?.jar)),
      directed:st.directed||staged,cutToMark, testimony:st.testimony, measure:st.measure, art:st.art, ring:st.ring, look:gazeAt, back:c.back, twist:c.twist, aerial:st.aerial, stance:st.stance, boxing:st.boxing, swim:!!st.swim, down:st.down?c.fall:0, keepsake:hero&&(e.stats.lostForest?.seen?.farewell==='wrist'||st.chore?.work==='keepThread'||st.chore?.work==='breakGrip'), chore:st.crawl?null:st.chore||(st.rainshade?rainPose:null), /* on hands and knees the hands are on the ground, not on the jar */ kneel:st.kneel, vigil:st.vigil, seated:st.seated, splint:st.splint, skating:st.skating, gentle:G.gentle, listening:st.listening&&!speaking, bow:st.bow, brace:st.brace&&{...st.brace,ground:(px,pz)=>gy(px*TS,pz*TS)+(trail?trail(px,pz):0)-r.position.y}, heed:st.heed, air:st.air, dash:st.dash, grip:st.grip, settle:st.settle, jumpPhase:st.jumpPhase, speed: st.jog ? st.jog : st.still ? 0 : onFoot ? c.footSpeed*.8/r.scale.y : c.sp / PS * 0.8 / Math.max(.6, height), crouch: st.crouch, crawl: st.crawl, pick: st.pick, pickAt: st.pickAt, talk: speaking||st.talk&&!(perform&&voiceFrame), dance: st.dance, cast: st.cast, aim: c.ch.aimNow, recoil: c.ch.recoil });
    if(mainCast)stridePose(c);
    /* Footing. On a slope each foot finds its own ground: the hips settle to the lower foot and the knee of the
       higher one bends, so nobody floats over a dip or sinks a boot into a bank. Near people only. */
    const F=c.foot??={L:0,R:0,off:0};
    if(hero)globalThis.__foot=F;
    if(st.chore?.hearth?.heel>0){
      const rise=.074*st.chore.hearth.heel;
      c.ch.bones['DEF-footR'].getWorldPosition(_fp.R);
      _fp.R.y+=rise;
      _fk.set(Math.sin(c.yaw),.35,Math.cos(c.yaw));
      stepOnto(c.ch,'R',_fp.R,_fk,rise);
    }
    // The lesson uses the level strip beside the water. Sampling individual
    // tufts here put the stationary pair into a permanent climbing pose.
    const shorePose=(hero||e===elias)&&frameChild?.frost&&G.deed?.id==='palm';
    const groundPose=!(hero&&(G.restShot||G.sleep))&&!shorePose&&(hero||dP<9*TS)&&!G.indoor&&!st.air&&!st.swim&&!st.down&&!st.ride&&!st.seated&&
      !st.skating&&!st.aerial&&!st.lift&&!st.alt&&!st.roll&&!st.pitch&&!st.crawl&&!st.kneel&&!st.brace;
    if(!groundPose||resume||warp)F.L=F.R=F.off=0;
    if(groundPose){
      const B=c.ch.bones,base=r.position.y,ease=-Math.expm1(-14*dt),reach=.2*PS*height/.64;
      for(const s of 'LR'){
        const b=B['DEF-foot'+s],foot=_fp[s];
        b.updateWorldMatrix(true,false);
        foot.setFromMatrixPosition(b.matrixWorld);
        const d=clamp(gy(foot.x*TS,foot.z*TS)+(trail?trail(foot.x,foot.z):0)-base,-reach,reach);
        F[s]+=(d-F[s])*ease;
        if(Math.abs(F[s])<.0001&&!d)F[s]=0;
      }
      // Both feet share the lower level. Ease into the higher contact
      // instead of snapping the knee to a new solution at a height cutoff.
      const lo=F.off=Math.min(F.L,F.R);
      r.position.y=base+lo;
      const side=F.L>F.R?'L':'R',rise=F[side]-lo;
      if(rise>.0001){
        _fk.set(Math.sin(c.yaw),.35,Math.cos(c.yaw));
        _fp[side].y+=F[side];
        stepOnto(c.ch,side,_fp[side],_fk,rise);
      }
    }
    // Anchor both skeletons to the plank, independent of age and terrain.
    if(st.seated && (chair || lessonStep?.visible && (hero || e===elias))){
      const hip=c.ch.bones['DEF-thighL'];
      hip.updateWorldMatrix(true,false);
      const top=chair?gy(chair.x,chair.y)+.38:lessonStep.position.y+.33;
      r.position.y+=(top+.15*r.scale.y-hip.matrixWorld.elements[13])*Number(st.seated);
    }
    // Collect during the existing visibility pass. Reuse the rig record.
    if(!hero && r.visible && !st.down && !e.dead && dP<4*TS){
      c.actor=e;c.range=dP/TS;
      if(c.tagFrame!==frame){c.tagFrame=frame;nearPeople.push(c)}
    }
    return c;
  }

  // Grade the shoulders and hindquarters separately. Keep the saddle on
  // the rider's vertical axis instead of rotating the horse about the dirt.
  function horseGrade(h,x,z,yaw,dt){
    const dx=Math.sin(yaw)*.4,dz=Math.cos(yaw)*.4;
    const rise=gy((x+dx)*TS,(z+dz)*TS)-gy((x-dx)*TS,(z-dz)*TS);
    const slope=clamp(rise/.8,-.34,.34);
    h.grade=(h.grade||0)+(slope-(h.grade||0))*(1-Math.exp(-dt*12));
    const lean=Math.atan(h.grade)*.62;
    h.spine.rotation.x-=lean;
    h.spine.position.z=2.08*Math.sin(lean);
    for(const leg of h.legs)leg.position.y=1.36+leg.position.z*h.grade;
  }
  const mountPal = { coat: '#dfe8f2', belly: '#ffffff', dark: '#8a96b0', antler: '#bfe2ff' }; let mount = null, rideYaw = 0;
  let grap = null; const _gv = new T.Vector3();
  // the gliders: six sails built from flat shapes, made the first time each one opens and kept for next time
  const gliderCache = new Map();
  function gliderMesh(id) {
    if (gliderCache.has(id)) return gliderCache.get(id);
    const g = new T.Group(); g.userData.id = id; const toon = (c, o = {}) => new T.MeshToonMaterial({ color: c, gradientMap: GRAD, side: T.DoubleSide, ...o });
    const flat = (pts, mat, y = 0) => { const sh = new T.Shape(); sh.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) sh.lineTo(pts[i][0], pts[i][1]); const geo = new T.ShapeGeometry(sh, 6); geo.rotateX(-Math.PI / 2); const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = true; g.add(m); return m; };
    const curve = (draw, mat, y = 0) => { const sh = new T.Shape(); draw(sh); const geo = new T.ShapeGeometry(sh, 10); geo.rotateX(-Math.PI / 2); const m = new T.Mesh(geo, mat); m.position.y = y; m.castShadow = true; g.add(m); return m; };
    const struts = (c = '#2a2e3a', w = 0.5) => { const st = new T.Mesh(new T.CylinderGeometry(0.012, 0.012, 0.75, 4), new T.MeshBasicMaterial({ color: c })); for (const sx of [-w, w]) { const k = st.clone(); k.position.set(sx, -0.36, 0); k.rotation.z = sx * 0.6 / w * 0.5; g.add(k); } };
    if (id === 'crane') { // folded paper: each wing two panels at a slight crease
      const W = toon('#fbf7ff'), Pk = toon('#ffd0ec');
      for (const sx of [-1, 1]) { const a = flat([[0, 0.5], [sx * 1.3, -0.15], [sx * 0.45, -0.05]], W); a.rotation.z = sx * 0.12; const b = flat([[0, 0.5], [sx * 0.45, -0.05], [0, -0.3]], Pk); b.rotation.z = sx * 0.05; }
      flat([[0, 0.62], [0.06, 0.5], [-0.06, 0.5]], toon('#ff6ad5'), 0.01); struts('#c9b8d8');
    } else if (id === 'neon') { // a manta that glows: bright body, a cyan rim
      const ms = new T.Shape(); ms.moveTo(0, 0.6); ms.quadraticCurveTo(0.5, 0.35, 1.35, 0.1); ms.quadraticCurveTo(0.7, -0.15, 0.25, -0.15); ms.lineTo(0.05, -0.55); ms.lineTo(-0.05, -0.55); ms.lineTo(-0.25, -0.15); ms.quadraticCurveTo(-0.7, -0.15, -1.35, 0.1); ms.quadraticCurveTo(-0.5, 0.35, 0, 0.6);
      const body = new T.Mesh(new T.ShapeGeometry(ms, 10).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ff4fbf', side: T.DoubleSide, transparent: true, opacity: 0.92 })); g.add(body);
      const rim = new T.LineLoop(new T.BufferGeometry().setFromPoints(ms.getPoints(12).map(q => new T.Vector3(q.x, 0.02, -q.y))), new T.LineBasicMaterial({ color: '#5fe0ff' }));
      g.add(rim); const glow = new T.Mesh(new T.CircleGeometry(0.5, 20).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#5fe0ff', transparent: true, opacity: 0.25, blending: T.AdditiveBlending, depthWrite: false })); glow.position.y = -0.02; g.add(glow);
      g.userData.tick = t => { body.material.color.setHSL(0.89 + Math.sin(t * 3) * 0.03, 1, 0.62); glow.material.opacity = 0.2 + Math.sin(t * 5) * 0.08; }; struts('#5fe0ff');
    } else if (id === 'bfly') { // two big upper wings and two small lower ones
      const up = toon('#b57aff'), lo = toon('#ff9be3');
      for (const sx of [-1, 1]) { const u = curve(sh => { sh.moveTo(0, 0.1); sh.bezierCurveTo(sx * 0.3, 0.8, sx * 1.4, 0.75, sx * 1.2, 0.15); sh.quadraticCurveTo(sx * 0.8, -0.05, 0, 0.05); }, up); const l = curve(sh => { sh.moveTo(0, 0); sh.bezierCurveTo(sx * 0.9, -0.05, sx * 0.9, -0.6, sx * 0.45, -0.55); sh.quadraticCurveTo(sx * 0.2, -0.4, 0, -0.05); }, lo, 0.01); u.userData.sx = sx; l.userData.sx = sx; }
      const bd = new T.Mesh(new T.CapsuleGeometry(0.05, 0.6, 4, 8).rotateX(Math.PI / 2), toon('#3a2a5a')); g.add(bd);
      g.userData.tick = t => { const f = Math.sin(t * 6) * 0.12; for (const m of g.children) if (m.userData.sx) m.rotation.z = m.userData.sx * f; }; struts('#3a2a5a');
    } else if (id === 'star') { // a curved parafoil: a dark sky with stars painted on
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 64; const x = cv.getContext('2d'); const gr = x.createLinearGradient(0, 0, 256, 0); gr.addColorStop(0, '#1b2350'); gr.addColorStop(0.5, '#3a3f8f'); gr.addColorStop(1, '#1b2350'); x.fillStyle = gr; x.fillRect(0, 0, 256, 64);
      for (let i = 0; i < 70; i++) { x.fillStyle = i % 7 ? 'rgba(255,255,255,.85)' : '#ff9be3'; const r = Math.random() * 1.6 + 0.4; x.beginPath(); x.arc(Math.random() * 256, Math.random() * 64, r, 0, 7); x.fill(); }
      const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; const N = 9, geo = new T.PlaneGeometry(2.6, 0.75, N, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 1.3; p.setZ(i, (1 - u * u) * 0.35); } geo.rotateX(-Math.PI / 2); geo.computeVertexNormals();
      const m = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex, side: T.DoubleSide })); m.position.y = 0.05; g.add(m);
      const lines = new T.LineSegments(new T.BufferGeometry().setFromPoints([-1.1, -0.5, 0, 0.5, 1.1].flatMap(xx => [new T.Vector3(xx, 0.05, 0), new T.Vector3(xx * 0.15, -0.7, 0)])), new T.LineBasicMaterial({ color: '#bfe4ff', transparent: true, opacity: 0.6 })); g.add(lines);
    } else if (id === 'kite') { // a diamond with cross spars and two long ribbon tails that wave
      flat([[0, 0.7], [0.85, 0.05], [0, -0.45], [-0.85, 0.05]], toon('#2f8cff')); flat([[0, 0.7], [0.85, 0.05], [0, 0.05]], toon('#5fe0c8'), 0.01); flat([[0, -0.45], [-0.85, 0.05], [0, 0.05]], toon('#5fe0c8'), 0.01);
      const sp = new T.MeshBasicMaterial({ color: '#1a2140' }); const a = new T.Mesh(new T.BoxGeometry(1.7, 0.02, 0.025), sp); a.position.set(0, 0.02, -0.05); g.add(a); const b = new T.Mesh(new T.BoxGeometry(0.025, 0.02, 1.15), sp); b.position.set(0, 0.02, -0.12); g.add(b);
      const tails = []; for (const sx of [-0.12, 0.12]) { const geo = new T.PlaneGeometry(0.08, 1.2, 1, 10); geo.translate(0, -0.6, 0); const tl = new T.Mesh(geo, toon(sx < 0 ? '#ff6ad5' : '#5fe0c8')); tl.rotation.x = Math.PI / 2 - 0.4; tl.position.set(sx, 0, 0.45); g.add(tl); tails.push(tl); }
      g.userData.tick = t => tails.forEach((tl, i) => { const p = tl.geometry.attributes.position; for (let k = 0; k < p.count; k++) { const yy = p.getY(k); p.setX(k, (k % 2 ? 0.04 : -0.04) + Math.sin(t * 6 + yy * 5 + i) * 0.08 * -yy); } p.needsUpdate = true; }); struts();
    } else { // sakura: the classic teal sail with a pink petal trim
      const sh = new T.Shape(); sh.moveTo(0, 0.55); sh.quadraticCurveTo(0.9, 0.2, 1.25, -0.25); sh.lineTo(0.4, -0.05); sh.lineTo(0, -0.2); sh.lineTo(-0.4, -0.05); sh.lineTo(-1.25, -0.25); sh.quadraticCurveTo(-0.9, 0.2, 0, 0.55);
      const geo = new T.ShapeGeometry(sh, 8); geo.rotateX(-Math.PI / 2); const w = new T.Mesh(geo, toon('#5fd6c4')); w.castShadow = true; g.add(w);
      for (const sx of [-1, 1]) flat([[sx * 1.25, -0.25], [sx * 1.0, -0.05], [sx * 0.95, -0.22]], toon('#ff9ab8'), 0.01);
      struts();
    }
    scene.add(g); gliderCache.set(id, g); return g;
  }
  let glider = null, myHeli = null; const skyMount = { kind: 'skymount', fast: 0 };
  // Reuse the same few umbrellas through changes of weather and district.
  const umbrellas=[];
  function rainGear(ch,index){
    let shade=umbrellas[index];
    if(!shade){
      shade=rainshade([0x982f42,0x246566,0xd39c48,0x534785][index%4]);
      scene.add(shade);
      umbrellas.push(shade);
    }
    shade.visible=true;
    holdShade(shade,ch);
  }
  // Cache the resolved outfit, never a rig. Source looks can be edited
  // in place or replaced. Match every palette input read by look3 above.
  const residents=new WeakMap();
  const collegeLooks=new Map();
  for(const [id,{avatar,relation}] of termCast)
    collegeLooks.set(id,look3({avatar},{sword:false,age:18,relation}));
  const adaLook=look3({avatar:3},{sword:false,age:18,relation:'Ada'});
  const sableLook=look3({avatar:2},{sword:false,age:18,relation:'Sable'});
  const wrenLook=look3({avatar:4},{sword:false,age:18,relation:'Wren'});
  const varaLook=look3({avatar:3},{sword:false,age:18,relation:'Vara'});
  function residentLook(actor,npc){
    if(npc&&world.town?.garden&&actor.id==='ada')return adaLook;
    if(npc&&world.town?.prism&&actor.id==='sable')return sableLook;
    if(npc&&world.town?.harbour&&actor.id==='wren')return wrenLook;
    if(npc&&world.town?.kiln&&actor.id==='vara')return varaLook;
    if(npc && G.P.stats.lostForest?.college && collegeLooks.has(actor.id))return collegeLooks.get(actor.id);
    const src=actor.look, prev=residents.get(actor);
    const length=actor.name.length, city=FL===1&&!G.P.stats.lostForest?.campaign;
    const scarf=src?.scarf ? src.scarf[0] : null;
    if(prev && prev.npc===npc && prev.city===city && prev.length===length &&
       prev.id===actor.id && prev.style===src?.style && prev.hair===src?.hair &&
       prev.coat===src?.coat && prev.eye===src?.eye && prev.scarf===scarf &&
       prev.avatar===src?.avatar)return prev.look;
    const extras={face:length%5};
    if(city || (npc&&!G.P.stats.lostForest?.campaign)){
      extras.modern=1+length%4;
      extras.shirt=W_TEE[length%W_TEE.length];
      extras.boots='#f0f0f4';
    }
    if(npc){
      extras.sword=false;
      extras.skirt=false;
      extras.avatar=NPC_AV[actor.id] || 1+length%5;
    }else if(city){
      extras.gear=(length*7)%4;
      extras.cap=length%3===0?'#2c3250':null;
    }
    const look=look3(src||{},extras);
    residents.set(actor,{npc,city,length,id:actor.id,style:src?.style,hair:src?.hair,
      coat:src?.coat,eye:src?.eye,scarf,avatar:src?.avatar,look});
    return look;
  }
  // Keep one identity per speaker so the existing rig cache and visibility
  // checks also handle the family. No portrait download per encounter.
  const latchGrip=gripFrame(.13,-.35,-1,-.8,-.1,0),latchPole=new T.Vector3(.56,-1,.35);
  const flourPalm=gripFrame(.08,-.14,1,0,-1,0);
  const flourTip=gripFrame(.1,-.84,.55,.4,.9,.1);
  const flourTarget=new T.Vector3(),flourPole=new T.Vector3(1,-.35,0),flourGrip=new T.Quaternion();
  function drawOwl(ch,cloth,t){
    // Keep a restored or reduced-motion frame fully drawn.
    const stage=t<.42?0:t<.91?1:t<1.58?2:t<1.89?3:4;
    cloth.geometry.setDrawRange(0,cloth.userData.strokes[stage]);
    if(t>=2.45)return;
    const smooth=T.MathUtils.smoothstep;
    const print=smooth(t,0,.4)*(1-smooth(t,.46,.67))+smooth(t,.67,.9)*(1-smooth(t,.96,1.22));
    const stroke=smooth(t,1.25,1.45)*(1-smooth(t,1.98,2.38));
    const tip=smooth(t,1.03,1.37);
    const a=smooth(t,1.44,1.64),b=smooth(t,1.72,1.92);
    const x=-.044+.042*smooth(t,.52,.88),z=-.014+.004*smooth(t,.52,.88);
    flourTarget.set(x+tip*(.009+.012*(a+b)-x),
      .069+.016*tip+.094*(1-print-stroke),z+tip*(-.002+.021*(a-b)-z));
    cloth.localToWorld(flourTarget);
    const weight=smooth(t,0,.24)*(1-smooth(t,2.13,2.45));
    flourGrip.slerpQuaternions(flourPalm,flourTip,tip);
    holdAt(ch,'L',flourTarget,flourGrip,flourPole,weight,.08+.17*tip);
  }
  // Draw the supper signal from the keeper's animated wrist across the cups.
  // Local to the room, with one batch for the wool and two answering knots.
  function teaCord(set,keeper,child,cord){
    if(!set.wool){
      const strands=new T.InstancedMesh(new T.CylinderGeometry(.008,.008,1,6),new T.MeshLambertMaterial({color:0xe33238,emissive:0x620b13}),16);
      strands.name='Supper thread';
      strands.frustumCulled=false;
      const knots=[0,1].map(()=>new T.Mesh(new T.SphereGeometry(.021,10,6),new T.MeshBasicMaterial()));
      set.g.add(strands,...knots);
      set.wool={strands,knots,m:new T.Object3D(),a:new T.Vector3(),b:new T.Vector3(),start:new T.Vector3(),end:new T.Vector3(),up:new T.Vector3(0,1,0)};
    }
    const {strands,knots,m,a,b,start,end,up}=set.wool;
    strands.visible=knots[0].visible=knots[1].visible=true;
    const flex=cord.flex;
    set.g.localToWorld(start.set(4.09,1.21+.065*flex,4.28-.092*flex));
    reach(keeper,'R',start,1,barPole.set(-.6,-.45,0));
    fist(keeper,'R',.67);
    const hand=keeper.bones['DEF-handR'];
    hand.updateWorldMatrix(true,false);
    set.g.worldToLocal(start.set(.0,.044,0).applyMatrix4(hand.matrixWorld));
    // Keep the near end in the child's palm, even on the shorter age-seven rig.
    set.g.localToWorld(end.set(4.23,1.02,6.02+.06*flex));
    reach(child,'R',end,1,barPole.set(.6,-.45,0));
    fist(child,'R',.67);
    const grip=child.bones['DEF-handR'];
    grip.updateWorldMatrix(true,false);
    set.g.worldToLocal(end.set(0,.044,0).applyMatrix4(grip.matrixWorld));
    a.copy(start);
    for(let i=1;i<=16;i++){
      const u=i/16;
      b.lerpVectors(start,end,u);
      // Keep the two signal knots above the bowls before dipping over the near edge.
      b.y+=(1.24-end.y)*u*(1-T.MathUtils.smoothstep(u,.68,1))-.119*(1-flex)*Math.sin(Math.PI*u);
      m.position.lerpVectors(a,b,.5);
      m.scale.y=a.distanceTo(b)+.002;
      m.quaternion.setFromUnitVectors(up,a.subVectors(b,a).normalize());
      m.updateMatrix();strands.setMatrixAt(i-1,m.matrix);
      if(i===7||i===10){
        const n=i===7?0:1;
        knots[n].position.copy(b);
        knots[n].material.color.setHex(cord.lit>n?0xffec95:0x992224);
      }
      a.copy(b);
    }
    strands.instanceMatrix.needsUpdate=true;
  }
  function relation(name,avatar,height=1,age=18){
    return {name,voiceRole:name==='Sen'?'Examiner Sen':name,height,look:look3({avatar},{sword:false,age,relation:name})};
  }
  const elias=relation('Elias',1,1.04),elena=relation('Elena',5),daniel=relation('Daniel',6,1.02),
    amelia=relation('Amelia',2,.97,16),leo=relation('Leo',1,.78,12),
    lily=relation('Lily',4,.72,12),sen=relation('Sen',4,1.02);
  /* the hero's parents: the father has the hero's own face, grown; the mother is someone else, so the child reads as theirs */
  const kinCache={};function kin(who,av){const k=who+av;return kinCache[k]||(kinCache[k]=who==='mother'?{name:'Mother',voiceRole:'Your mother',height:.97,look:look3({avatar:av===5?3:5},{sword:false,age:18,relation:'Mother',cape:'#3a2630'})}:{name:'Father',voiceRole:'Your father',height:1.04,look:look3({avatar:av||1},{age:18,sword:false,cape:'#27303a'})})}
  const driver=relation('Waggoner',6,.98),traveler=relation('Traveler',3,.72,12);
  // Dog and cat share a vertex-colour coat shader. Apply the same camera
  // fade from their first draw, instead of recompiling after the next scan.
  let waitingHound;
  function coatReady(cr){
    cr.root.traverse(prepareFade);
    return cr;
  }
  const makeHound=()=>coatReady(FAUNA.dog('#97623b','#dfc69e','hound'));
  function trailHound(){
    const dog=waitingHound||makeHound();
    waitingHound=null;
    return dog;
  }
  const trailAnimals={
    deer:redDeer,
    dog:trailHound,
    cat:()=>coatReady(FAUNA.cat('#57504b','#aa9a82','#99935d')),
    pigeon:()=>FAUNA.pigeon('#95897b')
  };
  const petClear=(x,z)=>animalFooting(x,z)&&G.trailStepClear(x,z);
  // Roadside thieves use the same culled rigs as travelers. Only their
  // departure is transient. A reloaded save always uses the settled scene.
  const thieves=['bend','camp'].map(id=>{
    const gate=id==='bend',actor=relation(woodPeople[id],gate?6:3,gate?1.04:.98);
    actor.woodRole=gate?'Toll collector':'Lookout';
    return {actor,gate,site:woodSites[id],here:false,clock:0,run:0,
      gesture:{work:gate?'firstToll':'greet',beat:0}};
  });
  // Small landmarks let the player recognize a roadside encounter at a distance.
  // Build once on approach. All the timber, brass and glass share one draw.
  const roadProps=new Map();
  function roadProp(id){
    const bottles=[];
    const bits=[],wood='#6c3d25',iron='#332535',gold='#c58941';
    function put(g,col,x,y,z){
      const c=new T.Color(col),a=new Float32Array(g.attributes.position.count*3);
      for(let i=0;i<a.length;i+=3)c.toArray(a,i);
      g.setAttribute('color',new T.BufferAttribute(a,3));
      bits.push(g.translate(x,y,z));
    }
    const box=(w,h,d,...args)=>put(new T.BoxGeometry(w,h,d),...args);
    const round=(a,b,h,...args)=>put(new T.CylinderGeometry(a,b,h,8),...args);
    if(id==='lantern'){
      box(.083,1.86,.083,wood,0,.84,0);
      box(.54,.064,.078,wood,-.16,1.67,0);
      box(.10,.15,.10,gold,0,1.63,0);
      round(.02,.02,.17,iron,-.31,1.56,0);
      round(.046,.21,.14,iron,-.31,1.43,0);
      round(.177,.177,.032,gold,-.31,1.36,0);
      round(.16,.13,.09,iron,-.31,1.02,0);
      for(const a of [-.093,.093])for(const b of [-.093,.093])box(.022,.32,.022,iron,-.31+a,1.2,b);
    }else if(id==='snare'){
      box(.075,1.31,.08,wood,0,.58,0);
      box(.53,.057,.07,wood,-.12,1.09,0);
      for(const x of [-.29,-.035]){
        round(.021,.021,.28,gold,x,.96,0);
        put(new T.TorusGeometry(.16,.014,5,18).scale(.78,1.38,1),x<-.1?'#d4bb88':'#ada79b',x,.615,.04);
      }
      box(.098,.12,.10,'#a53829',0,1.09,0);
    }else{
      box(.66,.51,.43,wood,0,.205,0);
      for(const y of [.08,.4])box(.68,.051,.46,iron,0,y,0);
      box(.75,.075,.52,'#945739',0,.49,0);
      box(.42,.019,.55,'#7a203d',0,.538,0);
      box(.48,.007,.154,'#eedbb4',-.076,.552,.182);
      for(const x of [-.22,0,.22]){
        const start=bits.length,z=x ? .04 : -.06;
        round(.069,.086,.20,x?'#316866':'#9f4026',x,.645,z);
        round(.088,.088,.063,'#efd5a0',x,.64,z);
        round(.032,.07,.052,gold,x,.77,z);
        round(.032,.032,.06,wood,x,.82,z);
        // Pivot at the foot of each vial for the comparison and the handover.
        const shape=mergeGeo(bits.splice(start)).translate(-x,-.54,-z);
        const vial=new T.Mesh(shape,new T.MeshLambertMaterial({vertexColors:true}));
        vial.position.set(x,.54,z);bottles.push(vial);
      }
    }
    const prop=new T.Mesh(mergeGeo(bits),new T.MeshLambertMaterial({vertexColors:true}));
    if(id==='lantern'){
      const light=new T.Mesh(new T.CylinderGeometry(.124,.124,.29,8),new T.MeshBasicMaterial({color:'#ffdc88'}));
      light.position.set(-.31,1.205,0);prop.add(light);
    }
    for(const bottle of bottles)prop.add(bottle);
    if(id==='quack'){
      const spot=new T.CircleGeometry(.05,9);
      for(const x of [-.22,0]){
        const stain=new T.Mesh(spot,new T.MeshBasicMaterial({color:x?0xbca578:0x9c2933}));
        stain.rotation.x=-Math.PI/2;stain.position.set(x,.557,.19);prop.add(stain);
      }
    }
    scene.add(prop);roadProps.set(id,prop);
    return prop;
  }
  function drawRoadFolk(dt){
    for(const prop of roadProps.values())prop.visible=false;
    if(G.cut||G.cine||G.indoor)return;
    for(const v of G.villains){
      const panel=G.visitPanel,here=panel?.dataset.villain===v.id;
      const testing=here&&panel.dataset.action==='reason'&&v.id==='quack';
      if(!v.fighting)person(v.ref,v.costume??=look3(v.look,{sword:false,modern:1,...v.garb}),v.x,v.y,testing?1.79:v.yaw,dt,
        {directed:here,listening:v.near,talk:here&&v.id!=='quack'&&panel.dataset.reader!=='Narrator'&&!G.gentle});
      if(v.mended&&v.id==='snare')continue;
      const prop=roadProps.get(v.id)||roadProp(v.id);
      const x=v.propX,z=v.propZ;
      prop.position.set(x,gy(x*TS,z*TS),z);prop.visible=true;
      if(v.id==='quack'){
        // Stay in the world. Paused scenes use their own clock, never game time.
        const action=here&&panel.dataset.action;
        const elapsed=action&&!G.gentle?(performance.now()-panel.actionStart)/1000:10;
        // Water dries away. Only the real tonic leaves a mark.
        for(let i=0;i<2;i++){
          const stain=prop.children[3+i],age=elapsed-.4-i*.55;
          stain.visible=testing&&age>0&&(i===1||age<1.18);
          if(stain.visible)stain.scale.setScalar(clamp(age*4)*(i?1:clamp((1.18-age)*2)));
        }
        for(let i=0;i<3;i++){
          const bottle=prop.children[i],side=i-1;
          bottle.visible=!v.fighting;
          const pour=action==='reason'&&i!==2?Math.sin(Math.PI*clamp((elapsed-.55*i)/1.04)):0;
          const give=action==='thanks'&&side?clamp((elapsed-.13*i)/.83):0;
          // Roll around the edge of the base, keeping the vial on the wood.
          bottle.rotation.x=.86*pour;
          bottle.position.y=.55+.086*Math.sin(bottle.rotation.x);
          bottle.position.z=(side?.007:-.073)+.21*give;
          bottle.scale.setScalar(1-give*give);
        }
      }
      if(v.id==='lantern')prop.children[0].material.color.setHex(v.mended?0xffdc88:0x8bdaea);
    }
  }
  function woodTraffic(f,px,pz,dt){
    if(G.streetPaused)dt=0;
    for(const a of thieves){
      const {site,actor,gate}=a,dx=px-site.x,dz=pz-site.z,d2=dx*dx+dz*dz;
      if(d2>10*10&&!a.run){a.here=false;continue}
      const gone=(gate?f.woods?.corvinFled:f.woods?.dessaFled)===true;
      let yaw;
      if(gone){
        if(!a.here)continue;
        a.run+=dt;
        if(a.run>2.55){a.here=false;a.run=0;continue}
        // Back away from the accusation, then turn down the verge.
        const dash=Math.max(0,a.run-.32);
        const across=Math.min(.32,a.run)*.83+dash*3.54;
        // Both run west before turning north, clear of the water and fire.
        const turn=Math.max(0,across-a.from-(gate?3.65:2.28));
        a.x=a.from-across+turn;
        a.z=a.startZ+Math.min(.2,a.run)*(gate?.72:1.75)-turn;
        yaw=a.run<.24?0:turn>0?Math.PI:-1.57;
      }else{
        const watch=d2<3.5**2;
        a.clock+=dt;
        const target=watch?(dx>.36?-.74:.74):.83*Math.sin(a.clock*.88);
        if(!a.here)a.x=target;
        const step=Math.max(-dt,Math.min(dt,target-a.x));
        a.x+=step;
        a.z=(gate?.51:.78)+.045*Math.cos(a.clock*.85);
        a.here=true;a.from=a.x;a.startZ=a.z;a.run=0;
        yaw=watch?Math.atan2(dx-a.x,dz-a.z):Math.atan2(step,.23*dt);
      }
      actor.x=(site.x+a.x)*TS;actor.y=(site.z+a.z)*TS;
      a.gesture.beat=a.clock;
      const near=!gone&&d2<3.5**2;
      person(actor,actor.look,actor.x,actor.y,yaw,dt,{height:actor.height,listening:near,
        chore:near&&(gate||a.clock%5<1.4)?a.gesture:null});
    }
  }
  const passers=trailLife.map((route,i)=>({
    route,clear:petClear,pose:{},time:i*2.9,ox:0,oz:0,alarm:0,dwell:0,line:0,greeted:false,graze:0,
    actor:route[1]==='person'?relation(route[0],route[8]):{name:route[0],seed:i}
  }));
  // Keep the same rigs as people wait and the watch changes. Nothing is
  // allocated until the player returns to a house affected by the order.
  // The wayhouse is part of the outdoor scene. Keep the same floor and
  // camera when stepping between its posts, including on a restored save.
  let wayhut,housePad;
  const household=[],lastHouse={};
  // Keep the guest list stable between clock, staffing and council changes.
  function houseState(stats,c){
    const w=stats.wayhouse,q=lastHouse;
    if(!w)return null;
    if(q.w!==w||q.day!==c.day||q.night!==c.night||q.order!==stats.timberWrit||
       q.visit!==w.visit||q.stage!==w.stage||q.policy!==w.policy||q.steward!==w.steward||
       q.fuel!==w.fuel||q.purse!==w.purse||q.keeper!==w.keeper||q.title!==w.title||q.crossing!==w.crossing){
      Object.assign(q,{w,visit:w.visit,day:c.day,night:c.night,order:stats.timberWrit,stage:w.stage,
        policy:w.policy,steward:w.steward,fuel:w.fuel,purse:w.purse,keeper:w.keeper,
        title:w.title,crossing:w.crossing,view:wayhouseView(stats,c.day,c.night)});
    }
    return q.view;
  }
  // Pose the traveller on the bench using the existing sleep rig. Solve
  // in bed coordinates, then turn both the body and cloak bounds to face
  // the open front. A loaded decision starts in its settled pose.
  const benchTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),-Math.PI/2);
  const benchBed={...settleBench,x:0,z:0,side:1};
  let visitor;
  function showVisitor(state,p,y,dt){
    const kind=state.visit;
    if(!kind){visitor=null;return}
    const day=G.clock.day,w=G.P.stats.wayhouse;
    if(!visitor||visitor.owner!==w||visitor.day!==day){
      visitor=null;
      if(!state.visitor||kind==='away')return;
      visitor=relation(state.visitor,1+state.visitor.charCodeAt(0)%6,.87);
      Object.assign(visitor,{day,owner:w,kind,since:G.time-10});
    }
    const e=visitor;
    if(e.kind!==kind){e.kind=kind;e.since=G.time}
    const age=Math.max(0,G.time-e.since),leaving=kind==='away',resting=kind==='mat';
    if(leaving&&age>4.35)return;
    const b=settleBench,cx=p.x+b.x,cz=p.z+b.z;
    // The seated pause separates the answer from the return to the road.
    const t=leaving?Math.min(6.3,5.51+age):resting?Math.min(3.54,1.5+age):1.5;
    const walk=leaving?Math.max(0,age-.75):0;
    const z=cz+.61+walk*1.66,x=cx-.13+Math.sin(walk)*.09;
    const a=person(e,e.look,x*TS,z*TS,0,dt,{height:e.height,gaze:false,unarmedScene:true,still:!walk,alt:walk?0:.001});
    if(!a?.ch.bones?.['DEF-hips']||walk)return;
    const ch=a.ch,r=ch.root,dims=a.bedDims??=measureSleeper(ch);
    r.position.set(z-cz,y,cx-x);r.rotation.set(0,Math.PI/2,0);
    sleepPose(ch,benchBed,y,dims,t);
    if(resting)wayhut.cover(2,dims,benchBed,t);
    r.position.set(cx-r.position.z,r.position.y,cz+r.position.x);
    r.quaternion.premultiply(benchTurn);
    const cloth=ch.mesh.material.userData;
    if(cloth.restTop)cloth.restRect.set(cx-b.length/2,cz-b.width/2,cx+b.length/2,cz+b.width/2);
    r.updateMatrixWorld(true);
  }
  function showWayhouse(dt){
    const f=G.P.stats.lostForest,p=housePad;
    if(!p||G.indoor||!f?.campaign||Math.abs(G.P.x/TS-p.x)>37||Math.abs(G.P.y/TS-p.z)>37){
      if(wayhut)wayhut.root.visible=false;
      return;
    }
    if(!wayhut){
      wayhut=buildWayhouse();scene.add(wayhut.root);
    }
    const state=houseState(G.P.stats,G.clock);
    const y=gy(p.x*TS,p.z*TS);
    wayhut.frame(p,y,state,G.clock.night,!!(G.clock.rain||G.clock.blizzard),G.gentle?1:dt);
    // One warm pool on the apron, using the existing capped light budget.
    if(state?.lamps&&G.clock.night)lightAt(p.x,y+2.73,p.z+2.08,0xffae59,3+state.lamps*2,5.6);
    if(!state){visitor=null;return}
    if(state.visit||visitor)showVisitor(state,p,y,dt);
    const t=G.time;
    if(state.lit)lightAt(p.x,y+1.43,p.z+.25,0xffb467,10+(G.gentle?0:Math.sin(t*3)*.28),5.1);
    if(state.policy==='guard'&&state.keeper){
      const guard=household[3]??=relation('Bridge watch',6,1.03);
      const k=t*.51;
      person(guard,guard.look,(p.x+1.87)*TS,(p.z+2.62+Math.sin(k)*.57)*TS,Math.PI* T.MathUtils.smoothstep(-Math.cos(k),-.25,.25),dt,
        {height:guard.height,gaze:false});
    }
    if(state.keeper){
      // A short round from the kettle to the eaves, with time to tend
      // the fire, then a turn toward arriving travellers.
      const keeper=household[0]??=relation(state.keeperName,4,.99);
      if(state.task==='resting'){
        const a=person(keeper,keeper.look,(p.x-1.53)*TS,(p.z+.39)*TS,0,dt,
          {height:keeper.height,still:true,unarmedScene:true,gaze:false,seated:true});
        const hip=a?.ch.bones?.['DEF-thighL'];
        if(hip){
          hip.updateWorldMatrix(true,false);
          const r=a.ch.root;
          r.position.y+=y+.39+.15*r.scale.y-hip.matrixWorld.elements[13];
        }
        return; // Day shift only. No guests are sleeping in this bunk.
      }
      const u=t%20,v=T.MathUtils.smoothstep(u,4,9)-T.MathUtils.smoothstep(u,14,19);
      const byFire=u<4||u>19,waiting=u>9&&u<14;
      const x=p.x-.55-.16*v,z=p.z-.42+1.32*v;
      const yaw=Math.PI*1.18*(1-T.MathUtils.smoothstep(u,3.5,4.6)+T.MathUtils.smoothstep(u,13.5,14.6))-.24;
      person(keeper,keeper.look,x*TS,z*TS,-yaw,dt,{height:keeper.height,still:byFire||waiting,unarmedScene:true,gaze:false,
        chore:byFire?{work:'dough',beat:t}:waiting&&u<10.4?{work:'greet',beat:u-9}:null});
    }
    // Use the same bed contact, joint limits and closed eyes as the player.
    for(let i=0;i<Math.min(2,state.guests);i++){
      const name=state.guestNames[i];
      if(household[i+1]?.name!==name)household[i+1]=relation(name,1+name.charCodeAt(0)%6,i ? .92 : .96);
      const e=household[i+1];
      const bed=e.bed??={width:.88,length:1.82,side:i?-1:1,y:.39};
      bed.x=p.x+(i?1.53:-1.53);bed.z=p.z-.3;
      const a=person(e,e.look,bed.x*TS,bed.z*TS,0,dt,{still:true,gaze:false,unarmedScene:true,height:e.height,alt:.39});
      if(!a?.ch.bones?.['DEF-hips'])continue;
      const dims=a.bedDims??=measureSleeper(a.ch);
      wayhut.cover(i,dims,bed,3.5);
      sleepPose(a.ch,bed,y,dims,G.gentle?3.5:3.5+.46*Math.sin(t*1.48+i));
    }
  }
  const writFolk=new Map();
  let writProps;
  function makeWritProps(){
    const box=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),light=new T.MeshBasicMaterial({toneMapped:false});
    const at=new T.Object3D(),col=new T.Color();
    function batch(pieces,material=mat){
      const mesh=new T.InstancedMesh(box,material,pieces.length);
      pieces.forEach(([x,y,z,w,h,d,tint],i)=>{
        at.position.set(x,y,z);at.scale.set(w,h,d);at.updateMatrix();
        mesh.setMatrixAt(i,at.matrix);mesh.setColorAt(i,col.set(tint));
      });
      return mesh;
    }
    const oak='#80432e',rim='#392331',gold='#dca258';
    const press=new T.Group(),lodge=new T.Group();
    const braces=batch(Array.from({length:8},(_,i)=>[(i%4-1.5)*.2,.1+(i>>2)*.15,0,.187,.143,1.15,i%3?oak:'#a2653d']));
    // Rope rail with a red pennant at the near post.
    const rail=[[0,.65,0,.1,.12,1.35,oak],[0,1,.55,.066,.82,.065,rim],
      [.265,1.16,.55,.49,.37,.038,'#9e2f36'],[.265,1.05,.55,.5,.026,.045,gold]];
    for(const z of [-.55,.55]){
      rail.push([0,.45,z,.12,.91,.12,oak],[0,.83,z,.139,.064,.136,gold],[0,.16,z,.16,.28,.16,rim]);
    }
    const barrier=batch(rail);
    barrier.position.set(.1,0,1.9);press.add(braces,barrier);
    const frame=[],paper=[];
    for(let i=-1;i<=1;i++){
      const x=i*.71;
      frame.push([x,2.18,0,.024,.39,.026,rim],[x,1.7,0,.185,.445,.185,'#4e3441']);
      for(const y of [1.47,1.94])frame.push([x,y,0,.244,.064,.244,rim],[x,y-.015,0,.252,.016,.252,gold]);
      for(const y of [1.58,1.82])frame.push([x,y,0,.216,.018,.216,oak]);
      paper.push([x,1.705,0,.206,.407,.206,'#ffca6a']);
    }
    const lamps=batch(paper,light);
    lodge.add(batch(frame),lamps);
    scene.add(press,lodge);
    return {press,lodge,braces,barrier,lamps};
  }
  function drawWrit(dt){
    const w=G.indoor?null:G.writ;
    if(!w){
      if(writProps)writProps.press.visible=writProps.lodge.visible=false;
      return;
    }
    writProps||=makeWritProps();
    const {press,lodge,braces,barrier,lamps}=writProps;
    press.visible=w.atPress&&!!(w.braces||w.barrier);
    if(press.visible){
      const px=w.press.x+1.3*TS,py=w.press.y+1.25*TS;
      press.position.set(px/TS,gy(px,py),py/TS);
      braces.count=w.braces;barrier.visible=w.barrier;
    }
    lodge.visible=!w.atPress&&w.lamps!=null;
    if(lodge.visible){
      lodge.position.set(w.lodge.x/TS,gy(w.lodge.x,w.lodge.y),w.lodge.y/TS+.54);
      lamps.count=w.lamps;
    }
    for(const a of w.folk){
      let e=writFolk.get(a.key);
      if(!e){
        const i=Number(a.key.slice(-1))||0;
        e=a.role==='healer'?relation('Healer',5):a.role==='guard'?relation('Patrol',i?4:6,1.03):
          relation('Carter',[3,2,4,5,3][i],[.96,1,.98,.94,1.02][i]);
        writFolk.set(a.key,e);
      }
      e.x=a.x;e.y=a.y;
      person(e,e.look,a.x,a.y,a.yaw,dt,{height:e.height,unarmedScene:a.role!=='guard',still:!a.moving,
        gaze:passingGlance(e.pass||={},G.time,Math.hypot(a.x-G.P.x,a.y-G.P.y)/TS)});
    }
  }
  let brickCart;
  function drawBrickCart(pose){
    if(!brickCart){
      const root=new T.Group();
      root.add(stepPlank(.78,.12,1.05,'#694735',0,.42,0));
      const hubs=[];
      for(const side of [-1,1]){
        root.add(stepPlank(.06,.09,1.65,'#886645',side*.3,.49,.38));
        const wheel=flour(.30,.30,.08,'#493a32',side*.45,.30,0,12);
        wheel.rotation.z=Math.PI/2;root.add(wheel);
        const hub=new T.Group();hub.position.set(side*.495,.30,0);
        hub.add(stepPlank(.025,.49,.045,'#896a4c',0,0,0),stepPlank(.025,.045,.49,'#896a4c',0,0,0));
        root.add(hub);hubs.push(hub);
      }
      const load=new T.Group();
      for(const side of [-1,1])for(let row=-1;row<=1;row++)
        load.add(stepPlank(.33,.2,.27,'#ae6148',side*.18,.58,row*.3));
      root.add(load);scene.add(root);brickCart={root,load,hubs};
    }
    const {root,load}=brickCart;
    const x=pose.x-Math.sin(pose.yaw)*1.35,z=pose.z-Math.cos(pose.yaw)*1.35;
    root.position.set(x,gy(x*TS,z*TS),z);root.rotation.y=pose.yaw;
    root.visible=true;load.visible=pose.loaded;
    for(const hub of brickCart.hubs)hub.rotation.x=(pose.z-340)*Math.cos(pose.yaw)/.30;
  }
  const loads=new Map();
  function carryDelivery(entry,walker,dt){
    const {route,pose}=entry,kind=deliveries[route[0]];
    let d=loads.get(route[0]);
    if(!d){
      loads.set(route[0],d={rig:deliveryBasket(scene,kind),spots:deliverySpots[route[0]]});
    }
    const load=entry.load||={pause:route[7]};
    deliver(load,pose,d.spots.every(s=>!inShot(s.x*TS,s.z*TS,1.5,2)));
    d.rig.show(walker?.ch,d.spots,load,(x,z)=>gy(x*TS,z*TS));
  }
  let lastTrailX=Infinity,lastTrailZ=Infinity;
  const nearbyPets=api.nearbyPets={};
  let touchingPet=null,careRig=null;
  const care=createPetCare();
  // Ordinary walk and sequence cameras run during player-controlled exploration.
  const stagedCare=shot=>shot&&shot.id!=='walk'&&shot.id!=='seq';
  let careLens=0,careX=0,careZ=0,careArc=0;
  // Check the sightline once at the tap. A keeper on the near side of the
  // pet can hide the whole gesture. Don't orbit after a passing villager.
  function careView(yaw,side){
    const px=G.P.x/TS,pz=G.P.y/TS;
    let best=0,cost=Infinity;
    for(const arc of [0,.46,-.46,.78,-.78]){
      const s=Math.sin(yaw+arc),c=Math.cos(yaw+arc);
      let score=Math.abs(arc)*.4;
      for(const [who,actor] of chars){
        const root=actor.ch?.root;
        if(who===G.P||!root?.visible)continue;
        const x=root.position.x-px,z=root.position.z-pz;
        const depth=x*s+z*c;
        if(depth<.13||depth>2.15)continue;
        const across=x*c-z*s;
        const near=Math.min(Math.abs(across),Math.abs(across-.54*side),Math.abs(across-.27*side));
        score+=Math.max(0,.53-near)*3;
      }
      if(score<cost){cost=score;best=arc}
      if(!cost)break;
    }
    return best;
  }
  api.carePose=(entry,action)=>{
    const dx=entry.pose.x-G.P.x/TS,dz=entry.pose.z-G.P.y/TS;
    const heading=entry.task&&G.room?.L.house?.quietRug?(roomHeading??cam.yaw):cam.yaw;
    entry.sideAngle=action==='play'?null:heading+(dx*Math.cos(heading)-dz*Math.sin(heading)>0?1:-1)*Math.PI/2;
    entry.reaction=action;entry.response=2.4;
    startCare(care,entry,action);
    if(care.entry&&!G.gentle)careArc=careView(heading,entry.sideAngle>heading?1:-1);
  };
  const petTags=api.petTags={};
  // Keep the logical patrol independent of rig culling and camera direction.
  api.witnesses=()=>passers.filter(e=>e.actor.roadFrame===frame).map(e=>e.actor);
  const houseActors=passers.filter(e=>e.route[1]==='dog'||e.route[1]==='cat');
  let keeperPet=null,quietAnimals=false;
  // Preserve warm rigs through a camera cut, without drawing them, advancing
  // social timers, or leaving behind an interaction target.
  function restAnimal(actor){
    const rig=beasts.get(actor);
    if(rig){rig.outer.visible=false;rig.seen=frame}
  }
  function bedsidePet(actor,kind,x,z,dt,t,room){
    const dog=kind==='dog',pose=bedside(G.sleep,actor,x,z,!dog);
    beast(actor,trailAnimals[kind],pose.x*TS,pose.z*TS,dt,t,{
      pose,yaw:pose.yaw,room,scale:room?(dog?.508:.53):(dog?.447:.45)
    });
  }
  function indoorPets(P,v,dt,t){
    if(frameChild?.asElias)return; // The player's companions weren't here seven years ago.
    const h=v.L.house,child=frameChild?.indoors;
    const step=G.streetPaused&&!child?0:dt;
    const room=cottagePets(h,P.stats.trailBonds,step,child,P.x/TS-v.x,P.y/TS-v.y);
    if(!room)return;
    keeperPet=room.greeting;
    for(const {route,actor} of houseActors){
      const kind=route[1],e=room[kind];
      if(!e)continue;
      const x=e.pose.x=v.x+e.x,z=e.pose.z=v.y+e.z;
      if(G.sleep){bedsidePet(actor,kind,x,z,dt,t,true);continue}
      const distance=Math.hypot(P.x/TS-x,P.y/TS-z);
      actor.sleep=e.sleep;actor.nuzzle=e.nuzzle;actor.sit=e.sitting;
      actor.sniff=e.task==='Sniffing for crumbs';
      actor.response=actor.sniff?1.15+.32*Math.sin(t*3):e.response;
      actor.reaction=actor.sniff?'find':e.reaction;actor.joy=0;
      actor.wag=!e.sleep&&(e.nuzzle||keeperPet===e||distance<1.5);
      if(distance<2.2&&!h.drill){
        nearbyPets[kind]=e;
        if(e.response>0&&!P.moving&&distance<1.15)touchingPet=e;
      }
      beast(actor,trailAnimals[kind],x*TS,z*TS,step,t,{yaw:e.yaw,scale:kind==='dog'?.508:.53,room:true,paw:kind});
      if(e===care.entry)careRig=beasts.get(actor);
      if(!child&&distance<6&&beasts.get(actor)?.outer.visible)petTags[kind]=e;
    }
  }
  function gladeClear(x,z){
    const k=(z|0)*N+(x|0),tile=world.tiles[k];
    if(tile!==GRASS&&tile!==FOREST&&tile!==SHORE&&tile!==SNOW)return false;
    if(world.road?.[k]||world.lot?.[k]||cave?.[k]||onRoad(x,z,.95))return false;
    if(x>426&&x<455&&z>220&&z<228&&
      (Math.abs(x-440.5)<1.6||Math.abs(z-224-.55*Math.sin((x-440)*.46))<2))return false;
    if(woodPath(x,z)||hollowPath(x,z)||meadowLane(x,z))return false;
    for(const [sx,sz] of roadStumps)if((x-sx)**2+(z-sz)**2<.81)return false;
    return !keepOpen(x,z,false,.34)&&!nearSite(x,z,.7)&&petClear(x,z)&&gy(x*TS,z*TS)>WL+.03;
  }
  const wildlife=wildWood(scene,gladeClear,(x,z)=>gy(x*TS,z*TS),
    (x,z)=>inShot(x*TS,z*TS,1.3,1));
  // Trail Chat opens a book, without going through the camp talk target.
  api.spokeToTraveler=name=>{
    // The panel freezes game time, which would leave a passing remark's gesture running.
    for(const n of G.npcs){const mind=minds.get(n);if(mind)mind.sayUntil=-Infinity}
    for(const e of passers)if(e.mind)e.mind.sayUntil=-Infinity;
    const entry=passers.find(e=>e.route[1]==='person'&&e.route[0]===name);
    if(entry)attend(entry.mind||=demeanor(),G.time,0,0,true,0,false,G.gentle,true);
  };
  const heroBusy=()=>!!(G.indoor||G.cine||G.cut||G.talkNpc||G.photoPose||G.P.dead||G.P.car||G.P.riding||
    G.P.pk||G.P.atkT>0||G.P.aimT>0||G.P.art||G.roadRing?.joined||G.sleep);
  function trailTraffic(P,dt,t){
    wildlife.root.visible=false;
    keeperPet=petTags.dog=petTags.cat=null;
    touchingPet=careRig=nearbyPets.cat=nearbyPets.dog=null;
    api.trailFriend=null;api.trailSpeaker=null;
    if(brickCart)brickCart.root.visible=false;
    for(const d of loads.values())d.rig.hide();
    if(quietAnimals){
      for(const entry of passers)if(entry.route[1]!=='person')restAnimal(entry.actor);
    }else if(G.indoor&&G.started&&!P.dead&&!G.studio){
      const room=G.room;
      if(room?.L.chapter==='keeperHome')indoorPets(P,room,dt,t);
    }
    if(!G.started||FL!==1||!P.stats.lostForest?.campaign||G.indoor||G.studio||
       G.cut||G.cine||P.dead||frameChild?.asElias||collegeShot?.action==='cart'||collegeShot?.action==='arrival')return;
    const f=P.stats.lostForest;
    // The road stays empty through the lamp and the sprint to the door.
    // Dropping the chase camera at the banners must not spawn a bystander.
    if(quietRoad(f))return;
    const px=P.x/TS,pz=P.y/TS;
    if(!quietAnimals&&!G.sleep&&!frameChild?.indoors&&!inWard(f)){
      wildlife.tick(world,px,pz,G.streetPaused?0:dt,P.stance==='crouch'&&!P.riding&&!(P.atkT>0),
        NIGHT.value,frost.value);
    }
    if(f.away&&woodWorld(f)&&!inWard(f))woodTraffic(f,px,pz,dt);
    const still=Math.hypot(px-lastTrailX,pz-lastTrailZ)<.15*dt;
    lastTrailX=px;lastTrailZ=pz;
    for(const entry of passers){
      const {route,actor,pose}=entry;
      if(quietAnimals&&route[1]!=='person')continue;
      const cutter=route[0]==='Reed cutter'&&!f.done&&!inWard(f);
      // The cutter's route runs straight down the lamp sightline. Hold the
      // route before stepping or registering a speaker, witness or crossing.
      if(cutter && frameChild && (frameChild.lantern || (quietAnimals && !G.talkNpc)))continue;
      const order=P.stats.trailBonds?.[route[1]];
      const wait=order?.order==='stay'&&order.waitAt;
      if(order?.order!=='follow'&&(Math.abs(px-(wait?wait[0]:route[2]))>24||Math.abs(pz-(wait?wait[1]:cutter?216:route[3]))>26)){entry.watchTime=entry.dwell=entry.patience=entry.response=0;entry.greeted=false;entry.load=null;continue;}
      if(cutter){
        const stillTalking=entry.greeted&&t-entry.greetTime<1.3;
        if(cutterStep(entry,f,G.streetPaused||stillTalking?0:dt))G.cutterCrossed(f);
      }else patrol(route,entry.time,pose);
      const kind=route[1],human=kind==='person';
      const porter=route[0]==='Kiln porter';
      if(porter){
        const working=kilnShift(G.clock.t,pose);
        drawBrickCart(pose);
        if(!working)continue;
      }
      let pet;
      if(kind==='cat'||kind==='dog'){
        const bonds=P.stats.trailBonds||={};
        if(G.sleep&&order?.adopted&&order.order==='follow'){
          bedsidePet(actor,kind,(beasts.get(actor)?.px??P.x)/TS,(beasts.get(actor)?.py??P.y)/TS,dt,t,false);
          continue;
        }
        const before=bonds[kind]?.level||0;
        const ring=G.roadRing;
        const corner=ring?.joined&&!ring.done?ring.corner:null;
        pet=companion(entry,kind,px,pz,still,G.streetPaused?0:dt,bonds,G.clock.day,corner);
        if((bonds[kind]?.level||0)>before)G.trailBond(kind,bonds[kind].level);
      }
      const shy=kind==='deer'||kind==='pigeon';
      const quiet=kind==='deer'&&P.stance==='crouch'&&!P.riding&&!P.car&&!(P.atkT>0);
      const familiar=quiet&&!!P.stats.trailBonds?.deer?.known;
      const frightened=shy&&shyAnimal(entry,px,pz,dt,G.trailStepClear,familiar);
      const distance=Math.hypot(px-pose.x,pz-pose.z),near=distance<2;
      const facing=near&&(human&&(!porter||pose.resting)||pet?.sitting);
      if(human&&facing)api.trailSpeaker=route[0];
      if(kind==='deer'&&observeStag(entry,P.stats,distance,quiet&&still&&!G.streetPaused,dt))
        G.recogniseStag();
      const hauling=porter&&!pose.resting;
      const paused=human?!hauling&&((facing&&still)||entry.mind?.hold):facing;
      if(!entry.watching&&!pet?.waiting&&!paused&&!frightened&&Math.abs(entry.ox)+Math.abs(entry.oz)<.01)entry.time+=dt;
      const yaw=facing?Math.atan2(px-pose.x,pz-pose.z):pose.yaw;
      if(human){
        actor.x=pose.x*TS;actor.y=pose.z*TS;actor.roadFrame=frame;
        const known=distance<=6?familiarity(route[0],P.stats,G.clock.day):0;
        const mind=attend(entry.mind||=demeanor(),G.time,G.streetPaused?0:dt,distance,still&&!hauling,
          known,heroBusy(),G.gentle);
        if(mind.speak){
          const lines=greetings[route[0]];
          const said=G.greetTraveler(route[0],lines[entry.line%lines.length],entry.line);
          spoke(mind,G.time,said);
          if(said){entry.greeted=true;entry.line++;entry.greetTime=t}
        }
        const turned=mind.hold&&!hauling?faceToward(mind,Math.atan2(px-pose.x,pz-pose.z)):(mind.heading=null,pose.yaw);
        const heard=!G.gentle&&voiceFrame?.speaker===route[0];
        // Another recording ends the remark for good. Don't resume it afterwards.
        if(mind.saying&&voiceFrame?.speaker&&voiceFrame.speaker!==route[0]){mind.saying=false;mind.sayUntil=-Infinity}
        const eyes=noticeGear(mind,known);
        const walker=person(actor,actor.look,pose.x*TS,pose.z*TS,turned,dt,{height:actor.height,listening:mind.engaged&&!mind.saying&&!heard,
          talk:mind.saying&&!G.gentle||heard,principal:true,hands:!entry.load?.held,voiceRole:mind.saying||heard?route[0]:null,gaze:mind.gaze,regard:eyes,bow:mind.bow,snap:5,
          chore:hauling?{work:'pullCart',beat:t}:entry.load?.held?null:mind.gesture});
        if(deliveries[route[0]])carryDelivery(entry,walker,dt);
      }else{
        actor.sit=pet?.sitting||pose.resting&&!pet?.waiting;
        actor.wag=near&&!!pet?.friendly;
        if(pet){
          actor.sleep=actor.nuzzle=false;
          actor.response=pet.response;
          actor.reaction=pet.reaction;
          actor.joy=!G.gentle&&pet.reaction==='play'?pet.response:0;
          if(distance<2.2&&pet.friendly){
            nearbyPets[kind]=pet;
            if(!P.moving&&!P.riding&&!P.swim&&!(P.atkT>0)&&!P.car&&!P.pk&&!(P.jT>0)&&pet.response>0&&pet.reaction&&pet.reaction!=='play'&&pet.sitting)
              touchingPet=pet;
            const care=order?.adopted||pet.greeted;
            if(pet.patience>.4&&!G.streetPaused&&(!care||P.stance||!order?.adopted)&&
               (!api.trailFriend||!care))api.trailFriend=pet;
          }
        }
        const grazing=kind==='deer'&&!frightened&&
          (entry.watching?entry.watchTime>=(familiar?.7:4):pose.resting&&distance>4);
        entry.graze+=((grazing?2+.14*Math.sin(t*2.5):0)-entry.graze)*Math.min(1,dt*4);
        actor.z=((actor.z||0)+((kind==='pigeon'&&frightened?.8:0)-(actor.z||0))*Math.min(1,dt*5));
        beast(actor,trailAnimals[kind],pose.x*TS,pose.z*TS,dt,t,{
          yaw,scale:kind==='deer'?.74:kind==='dog'?.447:.45,
          paw:pet?kind:null,
          low:entry.graze,lift:actor.z,cull:18,
          watching:entry.watching,startled:kind==='deer'&&frightened,
          look:entry.watching?Math.sin(Math.atan2(px-pose.x,pz-pose.z)-yaw):0
        });
        if(pet&&pet===care.entry)careRig=beasts.get(actor);
        if(order?.adopted&&distance<5&&beasts.get(actor)?.outer.visible)petTags[kind]=entry;
      }
    }
  }
  const visits={
    1:[[elias,439.8,202.2]],2:[[elias,439.8,202.2]],
    7:[[elena,438.2,245.7],[daniel,437.7,245.3]],
    9:[[amelia,414.5,197.3],[lily,414.5,195.7],[leo,415.1,195.5]],
    10:[[elena,418.5,202.2]],11:[[leo,415.4,205.7]],12:[[elena,418.5,203.2]],
    13:[[daniel,414.5,195.8],[elena,414.5,197.3]],14:[[amelia,416,199]],
    15:[[amelia,418.5,195.4]],16:[[elena,418.5,202.2]],
    17:[[sen,415.6,193],[daniel,414.5,195.8]],18:[[leo,415.5,206]],19:[[sen,418.3,195.4]],
    20:[[sen,416.5,192.6],[amelia,415,193.2],[daniel,418,193.2],[elena,419,193.2]]
  };
  const builders=[[daniel,413.6,200.1],[leo,415.5,205.8],[elena,415.7,204.6]];
  const householdYears=[
    [[lily,414.65,195.65],[elena,414.5,197.35]],
    [[daniel,418.15,195.6],[leo,417.6,197.25]],
    [[amelia,415.5,204.65],[leo,415.6,206.35]],
    [[lily,417.35,199.15],[elena,415.8,199.35]]
  ];
  const schoolCast={
    bench:[[daniel,416.55,195.65]],brace:[[lily,414.6,197.35]],
    thaw:[[amelia,415.6,204.65]],span:[[amelia,417.4,199.3]],
    results:[[lily,414.6,197.35]],fever:[[lily,414.6,197.35]]
  };
  const examCast={
    southGate:[[sen,417.38,208.4]],
    board:[[sen,417.4,199.2],[amelia,415.7,199.4],[leo,415.3,200.15],[lily,417.9,200.1]],
    arch:[[sen,415.65,193],[amelia,417.35,193.25],[leo,417.78,194],[lily,415.25,194]],
    debate:[[daniel,414.6,195.6],[elena,414.7,197.35]],
    promise:[[daniel,415.9,205.65]],
    meal:[[lily,414.68,197.47]]
  };
  const archiveWitness=[[sen,415.65,193]];
  const sisterWalk=[amelia],escortWalk=[traveler];
  function sceneCast(f){
    // In the storm Elias is already below the window. Only the two
    // playable memories can put him back outside before the breach.
    if(f.dawn&&f.step===1){
      const morning=f.interlude&&f.dialogueStop==='measure'&&f.line<2;
      if(f.seen?.measure||!(f.interlude?morning:f.supperWalk==='going'))return null;
    }
    if(f.step===7&&f.dawn)return waitingByRoad;
    if(f.step===9&&f.seen?.safeRoad&&!f.seen.shelter)return builders;
    const visit=sceneVisit(f);
    if(f.hall)return f.seen.echo?archiveWitness:visits[19];

    if(visit===13&&f.seen?.safeRoad&&!f.seen.place)return householdYears[f.age-12];
    if(f.publicExam||f.seasons&&f.step===18){
      const m=f.seen;
      if(visit===17)return examCast.arch;
      if(visit===18&&!m.revise)return countingAgain(f)?visits[15]:!m.board?examCast.board:visits[18];
      if(visit===19&&cartOutside(f))return examCast.southGate;
      if(visit===20){
        switch(resultsStage(f)){
          case 'debate':return examCast.debate;
          case 'promiseHome':return examCast.promise;
          case 'review':return visits[19];
          case 'award':return examCast.arch;
          case 'lastMeal':return examCast.meal;
          case 'walk':return visits[14];
          case 'gate':return f.step===21?visits[20]:null;
        }
      }
    }
    if(f.seasons&&visit>=14&&visit<=16){
      const phase=schoolBeat(f,visit)?.id;
      if(visit===14){
        if(phase)return phase==='shaving'?schoolCast.bench:schoolCast[phase];
        return f.seen.homework?visits[15]:visits[14];
      }
      if(visit===15&&f.cuts>=2)return phase==='span'?schoolCast.span:
        phase==='correction'?visits[11]:f.seen.marks?schoolCast.results:visits[15];
      if(visit===16&&phase)return phase==='remedy'?visits[10]:schoolCast.fever;
    }
    return visits[visit];
  }
  api.chapterShot = (f,image,title,index) =>
    chapterShot(f,image,title,index,G.P.x/TS,G.P.y/TS,sceneCast(f));
  const walkingWith={8:[daniel,elena],10:[amelia],12:[leo],16:[amelia]};
  // Set by the splint shot: the pair get up from the roadside and limp into step.
  let roadRise=null,stump;
  // Transfer his weight from the stump to the boot in front of it.
  const bootAt=up=>.43*up;
  const ROAD_RISE=.9,ROAD_LIMP=2.4,ROAD_SEEN=.25,ROAD_FAR=12;
  // Tile offsets from the held return point, clear of the path, water and props.
  const waitingAt={8:[[.7,-.49],[1.22,-.13]],10:[[-1.2,.5]],12:[[-.9,.8]]};
  const waitingPose={idleYaw:0,height:1,splint:false,snap:5};
  // The load taken up in the washhouse stays in the street through sorting and delivery.
  const linenStreet=f=>!!(f.dawn&&f.campaign&&f.edition===1&&f.step===10&&f.age===12&&f.mode!=='hardcore'&&
    !f.done&&!f.interlude&&f.line==null);
  const houseCast={Patient:relation('Patient',3,.73,12),Hana:relation('Hana',2,.98),Kei:relation('Kei',3),Yui:relation('Yui',5,.96),Sen:sen,Elias:elias,Elena:elena,Daniel:daniel,Lily:lily,Leo:leo,Amelia:amelia};
  // Elias meets the child on the west shoulder of the road. He turns
  // back at the red post and never walks through the post or the player.
  /* The red post in the childhood chapters: a plain post with one notch for every year so far, and the cutting of the seventh. */
  let markRig=null;
  function markSetup(){ if(markRig)return markRig; const rule=clearing.getObjectByName('Twelve winters'); if(!rule)return null;
    const g=new T.Group(); rule.updateWorldMatrix(true,false); rule.matrixWorld.decompose(g.position,g.quaternion,g.scale); scene.add(g);
    const box=(x,y,z,w,h,d,col,a=0,par=g)=>{ const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:col})); m.position.set(x,y,z); m.rotation.z=a; par.add(m); return m; };
    box(0,.81,0,.186,1.46,.11,0x481e20); box(0,.86,.059,.167,1.35,.016,0xab2631);
    for(const s of [-1,1])box(s*.084,.914,.067,.011,1.19,.017,0x8a6a3a);
    for(const y of [.27,1.438,1.53])box(0,y,0,.214,.044,.166,0x8a6a3a);
    box(0,1.59,.017,.107,.107,.107,0x8a6a3a,Math.PI/4);
    const notches=[], NY=j=>.86-(6-j)*.062+(j>6?(j-6)*.02:0);
    for(let j=0;j<12;j++){ const n=new T.Group(), w=j%3===2?.114:.077; box(-.073+w*.5,0,.075,w,.026,.008,0x2a1012,0,n); box(-.073+w*.5,.004,.081,w,.011,.008,0xe9e3d8,0,n); n.position.y=NY(j); g.add(n); notches.push(n); }
    const thread=box(-.052,(NY(5)+NY(6))/2,.09,.012,NY(6)-NY(5),.009,0xfff2cf); thread.visible=false;
    const knife=new T.Group(); box(0,0,.075,.022,.004,.15,0xcfd6dc,0,knife); box(0,0,-.04,.026,.02,.09,0x2a2019,0,knife); knife.visible=false; scene.add(knife);
    const tie=new T.Mesh(new T.TorusGeometry(.025,.003,5,20),new T.MeshLambertMaterial({color:0xffefd3,emissive:0x473622}));
    tie.material.userData.keepOpaque=true;
    tie.visible=false;scene.add(tie);
    g.updateMatrixWorld(true);
    const lean=['DEF-spine001','DEF-spine002'].map(key=>({key,rest:new T.Quaternion()}));
    return markRig={g,rule,notches,thread,knife,tie,lean,NY,v:[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()]}; }
  let lampObj; api.lampPos=()=>{ if(lampObj===undefined){ lampObj=null; clearing.traverse(o=>{ if(!lampObj&&o.userData&&o.userData.flame)lampObj=o; }); } if(!lampObj)return null; const p=lampObj.getWorldPosition(new T.Vector3()); return {x:p.x,y:p.z,h:p.y+2.08}; };
  // Where the child's hand and eyes go for each chosen question.
  const actHand=new T.Vector3(),actLook=new T.Vector3();
  function choiceSpot({id},child){
    const x=G.P.x/TS,z=G.P.y/TS,y=gy(G.P.x,G.P.y),elias=child.elias;
    const to=(a,b,c)=>({hand:actHand.set(a,b,c),look:actLook.copy(actHand)});
    const toElias=()=>elias?actLook.set(elias.x,y+1.35,elias.y):null;
    if(id==='mark.tall'||id==='tin.mother')return {hand:null,look:toElias()};
    if(id==='mark.why'){
      const r=markSetup();if(!r)return null;
      return to(r.g.position.x,r.g.position.y+(r.y7||.73)*r.g.scale.y,r.g.position.z);
    }
    if(id==='mare.fast')return to(x+3,y+.8,z+.9);
    if(id==='mare.mine')return to(MARE[0]-.52,gy((MARE[0]-.52)*TS,(MARE[1]+.31)*TS)+.66,MARE[1]+.31);
    if(id==='shore.boat')return to(473.2,.4,217.32);
    if(id==='shore.ears'){
      const dx=Math.cos(G.P.angle),dz=Math.sin(G.P.angle),root=chars.get(G.P)?.ch.root.position.y??y;
      return {hand:actHand.set(x+dx*.3,root+.5,z+dz*.3),look:actLook.set(x+dx*1.2,root+1.1,z+dz*1.2)};
    }
    if(id==='lamp.far')return to(440.6,y+.7,216);
    if(id==='lamp.why'){const lamp=api.lampPos();return lamp?to(lamp.x,lamp.h-.9,lamp.y):null}
    if(id==='tin.tin'&&G.room)return to(G.room.x+1.3,roomY(G.room)+1.4,G.room.y+6.6);
    return null;
  }
  api.markPost=()=>{ const r=markSetup(); if(!r)return null; const f=r.v[0].set(0,0,1).applyQuaternion(r.g.quaternion); f.y=0; f.normalize(); return {x:r.g.position.x,y:r.g.position.z,fx:f.x,fy:f.z}; };
  /* Kasumi, the bay mare of the childhood: grazing by the rail, or where the boy last got down. She lifts her head when he comes near. */
  let kumo=null;
  function kumoTick(c,dt,t){
    if(kumo)kumo.root.visible=false;
    if(!c.kumo || G.indoor || (quietAnimals&&!c.eliasMounted&&!c.atRail))return;
    const {x,y}=c.kumo;
    if(!kumo){
      kumo=horse({stirrupRise:.13,coat:'#999590',belly:'#c5beb2',dark:'#34323b',cord:'#b88f50',cloth:'#1c4246'});
      kumo.root.name='Kumo';
      kumo.root.scale.setScalar(.56);
      kumo.yaw=c.eliasMounted ? Math.PI/2-G.P.angle : 1.25;
      kumo.speed=0;
      scene.add(kumo.root);
    }
    const dx=x-(kumo.x??x),dy=y-(kumo.y??y),step=Math.hypot(dx,dy);
    const speed=c.eliasMounted && dt>0 && step<2?step/dt:0;
    kumo.speed+=(speed-kumo.speed)*Math.min(1,dt*8);
    if(collegeShot?.boarding){
      kumo.yaw=1.25;kumo.speed=0;
    }else if(collegeShot?.action==='rideEnd'){
      kumo.yaw=-1.24;kumo.speed=0;
    }else if(collegeShot?.ferry&&c.eliasMounted){
      // After a detour the grey can be facing back up the trail. Settle
      // toward the wreck alongside Kasumi before Elias lifts his arm.
      kumo.yaw=lerpAng(kumo.yaw,Math.PI/2-G.P.angle,Math.min(1,dt*3));
    }else if(speed>.15)kumo.yaw=lerpAng(kumo.yaw,Math.atan2(dx,dy),Math.min(1,dt*8));
    else if(!c.eliasMounted)kumo.yaw=lerpAng(kumo.yaw,1.25,Math.min(1,dt*3));
    kumo.x=x;kumo.y=y;
    kumo.root.visible=true;
    kumo.root.position.set(x,gy(x*TS,y*TS),y);
    kumo.root.rotation.y=kumo.yaw;
    kumo.tick(null,dt,t,kumo.speed,{ride:G.rideScale,low:collegeShot?.boarding ? .5*(1-collegeShot.up) : c.eliasMounted?0:.45+.25*Math.sin(t*.6)});
    horseGrade(kumo,x,y,kumo.yaw,dt);
  }
  let admission, collegePerformance, collegeShot, railPerformance, mare=null,mareHead=0,rinsePail,iceSkin,tin;
  const pailGrip=gripFrame(.91,-.42,0,-.42,-.91,0),pailHand=new T.Vector3(),pailPole=new T.Vector3(-.28,-1,.42);
  const carryGrip=gripFrame(-.6,-.8,0,.8,-.6,0),carryWrist=new T.Quaternion();
  const carryPole=new T.Vector3();
  function showPail(level=0){
    if(!rinsePail){
      rinsePail=springPail();
      rinsePail.material.userData.keepOpaque=true;
      scene.add(rinsePail);
    }
    rinsePail.visible=true;
    rinsePail.userData.fillAt(level);
  }
  function walkPail(ch,empty=false,draw=0,raise=0){
    if(!ch.root.visible||!ch.bones['DEF-handR']||!ch.bones['DEF-upper_armR'])return;
    showPail(empty?null:0);
    // Keep the load upright on turns. Aim outside the knee, then hang
    // the handle from the solved palm even at the end of a long stride.
    const sway=G.gentle?0:Math.sin((ch.stridePhase||0)*Math.PI*2);
    rinsePail.rotation.set(0,ch.root.rotation.y,0,'XYZ');
    const rot=rinsePail.quaternion;
    ch.bones['DEF-upper_armR'].getWorldPosition(pailHand);
    carryPole.set(-.185+.29*draw,-.127+.075*draw,.071+sway*.038+.202*draw).applyQuaternion(rot);
    pailHand.add(carryPole);
    // On the bank toward the shore the uphill hand can be a full
    // bucket higher than the player's feet. Bend the elbow to clear it.
    const ground=gy(pailHand.x*TS,pailHand.z*TS);
    pailHand.y+=clamp(ground+.542*rinsePail.scale.y+.085-pailHand.y,0,.245);
    carryPole.set(-.4,-.8,-.65).applyQuaternion(rot);
    carryWrist.multiplyQuaternions(rot,carryGrip);
    rinsePail.rotateY(Math.PI/2);
    if(raise){
      pailHand.lerp(answerAt.set(442.718,gy(443.4*TS,213.2*TS)+.87,213.3),raise);
      pailHand.y+=.095*Math.sin(Math.PI*raise);
      carryPole.lerp(pailPole,raise);
      carryWrist.slerp(pailGrip,raise);
      // The hoop has half-turn symmetry about the vertical axis.
      rinsePail.rotation.set(0,Math.PI,.045*raise,'ZXY');
    }
    holdAt(ch,'R',pailHand,carryWrist,carryPole,1,.8);
    palmWorld(ch.bones['DEF-handR'],pailHand);
    rinsePail.position.set(0,-.542*rinsePail.scale.y,0).applyQuaternion(rinsePail.quaternion).add(pailHand);
  }
  const answerAt=new T.Vector3(),answerPole=new T.Vector3();
  function answerSpring(shot){
    const ch=chars.get(G.P)?.ch;
    if(!ch)return;
    // Draw the handle in so the free hand can touch the original keepsake.
    walkPail(ch,false,shot.draw);
    const right=ch.bones['DEF-handR'];
    if(shot.touch&&right&&ch.gear.keepsake?.visible){
      right.localToWorld(answerAt.set(.01,-.04,.06));
      reach(ch,'L',answerAt,shot.touch,answerPole.set(.55,-1,-.1).applyQuaternion(ch.root.quaternion));
    }
  }
  function showSpringIce(split){
    if(!iceSkin){
      iceSkin=springIce();
      iceSkin.position.set(443.4,gy(443.4*TS,213.2*TS)+.36,213.2);
      scene.add(iceSkin);
    }
    iceSkin.visible=true;
    iceSkin.userData.open(split);
  }
  function springAction(shot){
    const recipe=shot?.action==='recipe';
    if(recipe&&!tin){
      tin=recipeTin();
      // The camera obstruction pass must never dissolve a held story prop.
      tin.material.userData.keepOpaque=true;
      scene.add(tin);
    }
    if(tin)tin.visible=recipe;
    if(recipe){
      // Held insert follows the lens. Keep it above the touch targets.
      const t=G.gentle?4:(performance.now()-G.visitPanel.pageStart)/1000;
      const h=Math.tan(camera.fov*Math.PI/360);
      const lift=G.gentle?1:1-Math.exp(-t*3);
      tin.position.set(0,h*(.24+.22*lift),-1).applyMatrix4(camera.matrixWorld);
      tin.scale.setScalar(h*1.24);
      tin.quaternion.copy(camera.quaternion);
      tin.rotateX(.34);
      tin.rotateY(.45*(1-lift)+.1*Math.sin(t*.72));
    }
    if(iceSkin)iceSkin.visible=false;
    if(shot?.action==='springWalk'){
      const ch=chars.get(G.P)?.ch;
      if(ch)walkPail(ch,true,0,shot.raise);
      showSpringIce(0);
    }
    if(shot?.action==='answer')answerSpring(shot);
    if(shot?.action==='wash'){
      const dip=shot.dip??1; // A cached director may only supply elapsed time.
      const angle=.045+.975*dip;
      const dry=shot.firstFrost&&!shot.still&&shot.elapsed<1.31;
      showPail(shot.firstFrost?(dry?null:angle):0);
      const ch=chars.get(G.P)?.ch,y=gy(443.4*TS,213.2*TS);
      if(shot.firstFrost){
        // The leading seam meets the surface at 0.66 s. Keep the gap
        // open through the lift, even if the page is paused mid-dip.
        const open=shot.still?1:clamp((shot.elapsed-.66)/.58);
        showSpringIce(1-(1-open)**3);
      }
      // Tip over the curb before lowering the lip through the surface.
      const reach=shot.firstFrost?442.718+.024*dip:442.69+.07*dip;
      pailHand.set(reach,y+.87-.315*dip*dip,213.3);
      rinsePail.rotation.set(0,0,angle,'XYZ');
      if(ch){
        holdAt(ch,'R',pailHand,pailGrip,pailPole,1,.78);
        if(shot.firstFrost){
          // Anchor to the solved glove even at the limit of a short arm.
          palmWorld(ch.bones['DEF-handR'],pailHand);
        }
      }
      rinsePail.position.set(0,-.542*rinsePail.scale.y,0).applyQuaternion(rinsePail.quaternion).add(pailHand);
    }
    if(mare?.root.visible&&shot?.mareYaw!=null){
      const t=shot.elapsed;
      const strike=shot.action==='knock'&&!G.gentle
        ? Math.sin(Math.PI*clamp((t% .48)/.31))*(t<.96?1:0) : 0;
      mare.legs[0].rotation.x-=strike*.86;
      // Listening interrupts grazing. Set the shot in absolute angles,
      // independent of the pose the player approached from.
      mare.root.rotation.y=mare.yaw=shot.mareYaw;
      mareHead=0;
      mare.neck.rotation.x=-.07*strike;
      mare.head.rotation.x=.83;
    }
  }
  function mareTick(m,dt,t){
    if(!m||G.indoor||G.P.riding||(quietAnimals&&!frameChild?.atRail&&!collegeShot?.rail&&!G.mareScene)){if(mare)mare.root.visible=false;return}
    if(!mare){mare=horse();mare.head.name="Kasumi muzzle";mare.root.scale.setScalar(.52);scene.add(mare.root);mare.yaw=Math.atan2(G.P.x/TS-m.x,G.P.y/TS-m.y)}
    const meet=G.deed;
    if(meet?.work==='kasumi'){
      // She stands where the child is and brings her nose down to the palm.
      mare.yaw=meet.mareYaw;mareHead=0;mare.root.visible=true;
      mare.root.position.set(m.x,gy(m.x*TS,m.y*TS),m.y);mare.root.rotation.y=mare.yaw;
      const down=meet.id==='offer'?T.MathUtils.smoothstep(meet.k,0,.9):1;
      const nod=meet.id==='stroke'&&!G.gentle?.035*Math.sin(Math.PI*meet.stroke):0;
      mare.tick(null,dt,G.gentle?0:t,0,{low:.47*down+nod,listen:down<.4});
      return;
    }
    const x=m.x,z=m.y,d=Math.hypot(G.P.x/TS-x,G.P.y/TS-z),want=d<4?Math.atan2(G.P.x/TS-x,G.P.y/TS-z)+.9:mare.yaw;
    if(m.turn){
      const a=m.turn,delta=a.mark.mareYaw-(a.mareFrom??=mare.yaw);
      mare.yaw=a.mareFrom+Math.atan2(Math.sin(delta),Math.cos(delta))*T.MathUtils.smoothstep(a.t,0,a.duration*.9);
    }else mare.yaw+=Math.atan2(Math.sin(want-mare.yaw),Math.cos(want-mare.yaw))*Math.min(1,dt*.8);
    mareHead+=((d<3.5?0:.55+.45*Math.sin(t*.35))-mareHead)*Math.min(1,dt*2);
    mare.root.visible=true;
    if(collegeShot?.meeting){
      mare.yaw=mare.root.rotation.y=-1.03;
      mare.root.position.set(x,gy(x*TS,z*TS),z);
      mare.tick(null,dt,G.gentle?0:t,0,{low:collegeShot.muzzle,listen:collegeShot.muzzle<.28});
      return;
    }
    if(collegeShot?.action==='rideEnd'){
      mare.yaw=-1.08;
      mare.root.position.set(x,gy(x*TS,z*TS),z);
      mare.root.rotation.y=mare.yaw;
      const a=collegeShot.attention;
      mare.tick(null,dt,t,0,{listen:a>.3,low:.47-.41*a*a*(3-2*a)});
      return;
    }
    if(collegeShot?.action==='comeHome'){
      const shot=collegeShot;
      mare.root.position.set(shot.x,gy(shot.x*TS,shot.z*TS),shot.z);
      mare.root.rotation.y=shot.yawMare;
      mare.tick(null,dt,t,shot.speed,{listen:true,low:.38*T.MathUtils.smoothstep(shot.elapsed,1.36,2.42)});
      return;
    }
    mare.root.position.set(x,gy(x*TS,z*TS),z);mare.root.rotation.y=mare.yaw;mare.tick(null,dt,t,0,{low:mareHead});
  }
  // The walk clip takes its cadence from the same beat as the rail props.
  function walkDrink(P,pl,dt,shot){
    const beat=shot.drinkPose=drinkBeat(shot.elapsed,G.gentle),{x,z}=shot.drinkAt;
    const height=1-(18-P.stats.lostForest.age)*.019;
    const [lx,ly,lz]=beat.look;
    heroLook.set(x+lx,gy(x*TS,z*TS)+.038+ly,z+lz);
    return person(P,pl,(x+beat.x)*TS,(z+beat.z)*TS,beat.yaw,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',look:heroLook,
      jog:beat.speed/PS*.8/height
    });
  }
  function markTick(c){ const on=!!c&&!c.asElias&&!G.indoor, r=on?markSetup():markRig; if(!r)return;
    if(!on&&!r.g.visible){r.tie.visible=false;return}
    if(!on)r.count=null;
    r.g.visible=on; r.rule.visible=!on; r.knife.visible=r.tie.visible=false; if(!on)return;
    const M=c.mark;
    // Away from the post the ladder is static, sometimes for a whole chapter.
    if(!M&&!r.cutActive&&r.count===c.notches&&r.height===c.scale)return;
    r.cutActive=!!M;r.count=c.notches;r.height=c.scale;
    r.notches.forEach((n,j)=>{ n.visible=j<c.notches; });
    /* the seventh sits level with the top of the child's head while it is being cut */
    if(M&&(M.ph===0||!r.y7)){ const h=chars.get(G.P); if(h){ h.ch.bones['DEF-head'].updateWorldMatrix(true,false); const top=r.v[1].setFromMatrixPosition(h.ch.bones['DEF-head'].matrixWorld).y+.115*(c.scale||1); r.y7=(top-r.g.position.y)/r.g.scale.y; } }
    /* every older notch sits below the newest by a year's growth, so the ladder always ends at the child's own height */
    { const ti=M?6:Math.max(6,c.notches-1);
      const height=c.notches<=7 ? .73 : 1.1*(c.scale||1)/r.g.scale.y;
      const H=(M||c.notches===7)&&r.y7?r.y7:height, sp=H*.07; r.sp=sp;
      r.notches.forEach((n,j)=>{ n.position.y=H-(ti-j)*sp; }); r.thread.position.y=H-sp/2; r.thread.scale.y=sp/(r.NY(6)-r.NY(5)); }
    // Keep the ladder fixed once Elias sets his hand. Grow the cut from the blade edge.
    const sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
    const cut=M?.ph===2?sm(.04,1.22,M.t):1, notch=r.notches[6];
    notch.scale.x=Math.max(.001,cut); notch.position.x=-.073*(1-cut);
    const span=M?.ph===3?sm(.2,1.6,M.t):0;
    r.thread.visible=span>0;
    if(span){r.thread.position.y=notch.position.y-r.sp*span/2;r.thread.scale.y=r.sp*span/(r.NY(6)-r.NY(5))}
    if(!M)return; const e=chars.get(elias); if(!e)return;
    if(M.ph===3)leanOverPost(e.ch,.28*sm(0,.8,M.t)*(1-sm(1.88,2.55,M.t)));
    const f=r.v[0].set(0,0,1).applyQuaternion(r.g.quaternion);
    const n7=r.v[1].set(M.ph===3?-.052:-.073+.077*(M.ph===2?cut:0),notch.position.y,.09).applyMatrix4(r.g.matrixWorld),tg=r.v[2].copy(n7);
    const w=M.ph===0?sm(1.6,2.5,M.t):M.ph===1?1:M.ph===2?1-sm(1.5,2.2,M.t):M.ph===3?sm(.2,.8,M.t)*(1-sm(1.9,2.5,M.t)):0;
    const lift=M.ph<=1?(1-M.k)*.148+(M.ph===1&&!M.held?Math.sin(performance.now()*.0022)*.008:0):0, push=M.ph===2?sm(0,.12,M.t)*.03:0;
    tg.y+=lift; tg.addScaledVector(f,.13-push); if(M.ph===3){ tg.y-=span*r.sp*r.g.scale.y; }
    const q=e.ch.root.getWorldQuaternion(barTurn);
    reach(e.ch,'R',tg,w,barPole.set(-.6,-.5,-.3).applyQuaternion(q)); fist(e.ch,'R',.9);
    if(M.ph===3){
      const ch=chars.get(G.P)?.ch;
      if(ch){
        // The child measures the same span back, from the sixth notch up.
        const count=sm(.68,1.88,M.t);
        tg.copy(n7).addScaledVector(f,.045);
        tg.y-=r.sp*r.g.scale.y*(1-count)+.013;
        reach(ch,'R',tg,sm(.37,.94,M.t)*(1-sm(2.04,2.56,M.t)),barPole.set(0,-1,.3));
        fist(ch,'R',.08);
      }
    }
    if(M.ph<3){ const hand=e.ch.bones['DEF-handR']; hand.updateWorldMatrix(true,false); r.knife.position.setFromMatrixPosition(hand.matrixWorld); r.knife.visible=w>.3; const carving=M.ph===2&&M.t<1.5;
      r.knife.lookAt(n7.x,carving?n7.y:r.knife.position.y,n7.z);
      r.knife.scale.set(1.1,1.1,carving?Math.min(1.95,r.knife.position.distanceTo(n7)/.15):1.1); } }
  // Stage the jar and the white thread in the post's local frame so the same
  // gestures work for both routes, on a fresh approach or a restored page.
  function leanOverPost(keeper,amount){
    for(const item of markRig.lean){
      const bone=item.bone=keeper.bones[item.key];
      if(!bone)continue;
      item.rest.copy(bone.quaternion);
      bone.rotateX(amount*.5);
    }
    markRig.leaning=true;
  }
  function wristThread(child,loop){
    const {tie}=markRig,hand=child.bones['DEF-handL'];
    hand.updateWorldMatrix(true,false);
    hand.matrixWorld.decompose(tie.position,tie.quaternion,tie.scale);
    tie.rotateX(Math.PI/2);
    tie.visible=loop>0;tie.scale.setScalar(1.52-.52*loop);
  }
  let burr;
  function postGesture(shot,child,keeper){
    if(!keeper)return;
    const {v,g,tie}=markRig,at=v[0],other=v[1],pole=v[2];
    const t=shot.elapsed,sm=T.MathUtils.smoothstep;
    if(shot.action==='burr'){
      const {offer,pick,pull,drop}=shot;
      const {bones:b}=child;
      // Carry the jar low and offer the sleeve. Both contact points follow
      // the posed bones, even on the first frame after a skip or reload.
      b['DEF-upper_armL'].getWorldPosition(at);
      at.x-=.133;at.z-=.065;at.y-=.07;
      reach(child,'L',at,offer,pole.set(.2,-1,.6));
      b['DEF-forearmL'].getWorldPosition(at);
      b['DEF-handL'].getWorldPosition(other);
      at.lerp(other,.62);
      at.y+=.026;
      at.z+=.013;
      if(!burr){burr=meadowBurr();scene.add(burr)}
      burr.visible=drop<1;
      burr.position.copy(at);
      other.copy(at);
      other.x-=.071+.107*pull;
      other.z+=.009+.067*pull;
      other.y+=.029+.052*pull;
      reach(keeper,'R',other,pick,pole.set(-.6,-1,.58));
      fist(keeper,'R',.35+.25*sm(t,.79,.98)*(1-drop));
      const tip=keeper.bones['DEF-f_index03R']||keeper.bones['DEF-handR'];
      if(pick>.7&&pull<1){
        // Account for the glove beyond the wrist before lifting away.
        tip.getWorldPosition(v[3]);
        keeper.bones['DEF-handR'].getWorldPosition(other);
        other.addScaledVector(at.sub(v[3]),(1-pull)*sm(pick,.7,1));
        reach(keeper,'R',other,1,pole);
      }
      burr.rotation.x=1.14*pull+4.2*drop;
      if(t>.9&&drop<1){
        tip.getWorldPosition(other);
        burr.position.lerp(other,sm(t,.90,1.03));
        burr.position.y-=.59*drop*drop;
        burr.position.z+=.075*drop;
      }
      return;
    }
    if(shot.jarVisit){
      const lift=sm(t,.05,.65),pip=shot.jarVisit==='Pip';
      const touch=sm(t,.62,.92)*(1-sm(t,.94,1.2));
      const respond=sm(t,.32,.83)*(1-sm(t,pip?1.14:1.66,pip?1.62:2.06));
      leanOverPost(keeper,.46*respond);
      at.set(-.119,.662,.498).applyMatrix4(g.matrixWorld);
      reach(child,'L',at,lift,pole.set(.1,-1,.4));
      other.set(-.181-(pip?.198-.063*touch:.121),.692,.49).applyMatrix4(g.matrixWorld);
      reach(keeper,'R',other,respond,pole.set(0,-1,.38));
      fist(keeper,'R',pip?.42:.89,pip?.47:.03);
    }else if(shot.post===4||shot.post===5){
      const tying=shot.post===4;
      // Lower the wrist once the knot is secure, even if the player
      // takes a while to answer. Keep the loop on the resting hand.
      const present=tying?sm(t,0,.66)*(1-sm(t,2.36,3.28)):0;
      leanOverPost(keeper,tying?.44*sm(t,.12,.79)*(1-sm(t,1.62,2.47)):0);
      at.set(-.103,.632,.35).applyMatrix4(g.matrixWorld);
      reach(child,'L',at,present,pole.set(0,-1,.65));
      const loop=tying?sm(t,.92,1.53):1;
      wristThread(child,loop);
      if(tying){
        const tieOff=sm(t,.23,.92)*(1-sm(t,1.61,2.26));
        other.copy(tie.position);
        other.y+=.052-.044*Math.sin(loop*Math.PI);
        other.x-=.073;other.z+=.015;
        reach(keeper,'R',other,tieOff,pole.set(0,-1,.68));
        fist(keeper,'R',.55*tieOff);
      }
    }
  }
  /* The burned ferry in the shallows below the eastern shore. Elias shows it to the boy on his first ride: in the wars everything that could cross the water was burned. It stays there for the rest of the story. */
  /* Kasumi's corner of the yard, east of the cottage: the hitching rail she has chewed to a point, the trough that has sprung a seam, and her hay. */
  let yard=null,fallenLantern;
  function yardTick(on){
    if(!on){if(yard)yard.visible=false;return}
    if(!yard){
      yard=new T.Group();
      yard.add(stableYard((x,z)=>gy(x*TS,z*TS)));
      fallenLantern=buildRoadside(yard,(x,z)=>gy(x*TS,z*TS));
      scene.add(yard)}
    fallenLantern.visible=!!frameChild?.asElias&&!deedRig?.lantern.visible;
    yard.visible=true;
  }
  let pineRoad,roadLamp;
  const echoTrails=[];
  const benches=[];
  let wardArrival,wardWater,teaGift,waysidePost;
  const bellAnswer=[[1.04,'iceChime'],[1.66,'amberChime'],[2.28,'iceChime']];
  const paintAnswer=[[.51,'rustle'],[2.13,'step']];
  const tracksAnswer=[[.26,'torch'],[2.06,'step'],[2.47,'step'],[3.16,'step'],[3.59,'step']];
  let refuge=null, bucket=null;
  // Only build the shore pieces on approach. The wreck and landing each
  // use a single geometry, even when viewed from the headland above.
  let wreck,marker,lace,notebook;
  const chiselGrip=gripFrame(.82,-.51,-.23,-.51,-.82,0);
  const clothGrip=new T.Vector3(-.145,-.58,.018),clothPull=new T.Quaternion(),clothAim=new T.Vector3();
  const shoreHand=new T.Vector3(),shorePole=new T.Vector3(-.2,-1,.4),writePole=new T.Vector3(-.4,-.2,1);
  function drawWash(pull){
    if(pull>=1)return;
    if(!lace){lace=tideLace();scene.add(lace)}
    lace.visible=true;
    lace.position.set(472.97+pull*1.72,WL+.005+.423*(1-pull),217.335);
    lace.scale.set(1,1-pull,1+.14*pull);
    lace.material.opacity=1-T.MathUtils.smoothstep(pull,.85,1);
  }
  function shoreAction(shot,ch){
    if(lace)lace.visible=false;
    if(notebook)notebook.root.visible=notebook.splinter.visible=false;
    if(shot?.action==='shoreWalk'){drawWash(shot.retreat);return}
    if(shot?.action!=='stitches'&&shot?.action!=='ferry')return;
    const ferry=shot.action==='ferry';
    if(ferry&&!notebook&&(shot.page===1||shot.note)){
      notebook=ferryNotebook();
      notebook.root.position.set(473.12,.145,217.564);
      const sliver=notebook.splinter=notebook.stick.clone();
      sliver.name='Charred splinter';
      sliver.scale.y=.142;
      scene.add(notebook.root,sliver);
    }
    if(shot.note){
      const {root,stick,trace}=notebook;
      root.visible=true;
      const rise=T.MathUtils.smoothstep(shot.ink,1,1.26);
      trace(shot.note,shot.ink);
      stick.position.y=.021+.093*rise;
      stick.position.x-=.078*rise;
      stick.position.z+=.139*rise;
      const hand=ch?.bones['DEF-handR'];
      stick.visible=!!hand;
      if(hand){
        shoreHand.copy(stick.position).add(root.position);
        shoreHand.x-=.065;shoreHand.y+=.08;shoreHand.z+=.092;
        reach(ch,'R',shoreHand,1,writePole);
        fist(ch,'R',.72);
        const grip=ch.bones['DEF-f_middle01R']||hand;
        grip.getWorldPosition(shoreHand).sub(root.position).sub(stick.position);
        stick.scale.y=shoreHand.length()+.044;
        stick.quaternion.setFromUnitVectors(notebook.up,shoreHand.normalize());
      }
      return;
    }
    if(shot.gesture){
      if(!marker||!ch)return;
      const {hold,draw}=shot.clothBeat||branchGesture(shot.elapsed,G.gentle);
      if(hold<=0)return;
      const {strip}=marker;
      shoreHand.copy(clothGrip).applyMatrix4(strip.matrixWorld);
      shoreHand.x-=.038*draw;shoreHand.z+=.057*draw;
      reach(ch,'R',shoreHand,hold,shorePole);
      fist(ch,'R',.7*hold);
      const hand=ch.bones['DEF-f_middle01R']||ch.bones['DEF-handR'];
      if(!hand)return;
      // The strip hangs from its knot, so swing it into the closed fingers.
      hand.getWorldPosition(clothAim).sub(marker.tree.position).sub(strip.position);
      // Only the length stretches, so solve for it before aiming the stretched grip.
      const {x,y,z}=clothGrip,stretch=Math.sqrt(Math.max(.01,clothAim.lengthSq()-x*x-z*z))/Math.abs(y);
      clothPull.setFromUnitVectors(shoreHand.set(x,y*stretch,z).normalize(),clothAim.normalize());
      // The cloth stays on the branch until the fingers actually reach it.
      const caught=T.MathUtils.smoothstep(hold,.73,1);
      strip.quaternion.slerp(clothPull,caught);
      strip.scale.y=1+(stretch-1)*caught;
      return;
    }
    const sec=G.gentle?4.1:shot.elapsed;
    const extend=T.MathUtils.smoothstep(sec,.26,1.4);
    const withdraw=T.MathUtils.smoothstep(sec,2.24,3.65);
    if(ferry){
      // The first page only watches the tide. The hand traces on the second.
      if(shot.page===0){
        if(!G.gentle&&sec<3.6)drawWash(T.MathUtils.smoothstep(sec,.13,3.6));
        return;
      }
      if(shot.page!==1||!ch)return;
      // Trace the first fan of chisel scars, then close the fingers
      // around the splinter washed onto the same tread.
      const smooth=T.MathUtils.smoothstep;
      const mark=smooth(sec,1.4,2.24),slide=smooth(sec,2.28,3.1);
      const pinch=smooth(sec,3.06,3.38),lift=smooth(sec,3.36,4.1);
      shoreHand.set(473.014+.036*mark-.022*lift,
        .173+.14*(1-extend)+.037*Math.sin(slide*Math.PI)+.097*lift,
        217.677-.046*mark-.078*slide+.035*lift);
      holdAt(ch,'R',shoreHand,chiselGrip,shorePole,extend,.09+.68*pinch);
      const stick=notebook.splinter,hand=ch.bones['DEF-f_middle01R']||ch.bones['DEF-handR'];
      stick.visible=!!hand;
      if(hand){
        const angle=.58*lift;
        stick.rotation.set(0,.17,-Math.PI/2-angle);
        stick.position.set(473.058,.152,217.552);
        if(pinch)stick.position.lerp(hand.getWorldPosition(shoreHand),pinch);
        // Balance the burnt stick between the thumb and curled fingers.
        stick.position.addScaledVector(shoreHand.set(0,-.088,0).applyQuaternion(stick.quaternion),1);
      }
      return;
    }else if(marker){
      shoreHand.set(-.137,-.53,.024).applyMatrix4(marker.strip.matrixWorld);
    }else return;
    if(!ch)return;
    const w=extend*(1-withdraw);
    if(w>0)reach(ch,'R',shoreHand,w,shorePole);
    fist(ch,'R',.16*w);
  }
  function shoreTick(on,t){
    const x=G.P.x/TS,z=G.P.y/TS;
    const shore=on&&Math.abs(x-475)<48&&Math.abs(z-218)<48;
    if(shore&&!wreck){
      wreck=new T.Group();
      const boat=ferryBones(),steps=ferryLanding();
      boat.position.set(475.97,WL-.13,217.31);
      boat.rotation.set(.049,.17,-.31);
      steps.position.set(473.14,0,217.335);
      wreck.add(boat,steps);
      scene.add(wreck);
    }
    if(wreck){
      if(shore!==wreck.visible || (shore&&!hull.value.z)){
        const boat=wreck.children[0],angle=boat.rotation.y;
        hull.value.set(boat.position.x,boat.position.z,shore?Math.cos(angle):0,Math.sin(angle));
      }
      wreck.visible=shore;
    }
    const path=on&&G.P.stats.lostForest.step>=5&&Math.abs(x-462)<24&&Math.abs(z-210)<24;
    if(path&&!marker){
      marker=clinicMarker();
      marker.tree.position.set(462.87,hRaw(462.87,209.14),209.14);
      scene.add(marker.tree);
    }
    if(marker){
      marker.tree.visible=path;
      if(path){
        // Let the weight of the hand still the wind. The free end catches
        // the breeze again once it slips out of the fingers.
        const beat=collegeShot?.gesture?collegeShot.elapsed:null;
        const wind=beat==null?1:1-T.MathUtils.smoothstep(beat,0,1.32)+T.MathUtils.smoothstep(beat,3.12,4.28);
        marker.strip.rotation.set(0,0,G.gentle?0:wind*(.09*Math.sin(t*2)+.055*Math.sin(t*4.2)));
        marker.strip.scale.y=1;
        if(collegeShot?.action==='stitches')marker.strip.updateWorldMatrix(true,false);
      }
    }
  }
  let lessonStep,boardProp,bookProp;
  function stepTick(active){
    if(active&&!lessonStep){
      lessonStep=new T.Group();
      lessonStep.name='Cottage lesson step';
      lessonStep.add(
        stepPlank(2.56,.29,.68,'#61351f',0,.13,-.18),
        stepPlank(2.64,.06,.76,'#b57443',0,.30,-.18),
        stepPlank(2.62,.04,.04,'#452319',0,.24,.16),
      );
      boardProp=new T.Group();
      boardProp.add(
        stepPlank(.56,.045,.37,'#663716',-.91,.355,-.12),
        stepPlank(.53,.025,.34,'#c58b53',-.91,.39,-.12)
      );
      const dust=flour(.135,.155,.014,'#f8e6bf',-.91,.41,-.12,18);
      dust.scale.x=1.5;
      boardProp.add(dust);
      bookProp=new T.Group();
      bookProp.position.set(-.92,.34,-.10);
      bookProp.rotation.y=.23;
      bookProp.rotation.x=.24;
      bookProp.add(stepPlank(.69,.034,.445,'#472128',0,.02,0));
      for(const side of [-1,1]){
        const leaf=new T.Group();
        leaf.rotation.z=side*.13;
        leaf.add(stepPlank(.309,.064,.403,'#f0d09a',side*.159,.057,0));
        for(let i=0;i<5;i++){
          const width=i===4?.14:.226;
          leaf.add(stepPlank(width,.003,.009,'#64432e',side*.16,.091,-.122+i*.045));
        }
        bookProp.add(leaf);
      }
      bookProp.add(stepPlank(.025,.006,.53,'#ae3235',0,.096,.073));
      lessonStep.add(boardProp,bookProp);
      scene.add(lessonStep);
    }
    if(lessonStep){
      lessonStep.visible=!!active;
      boardProp.visible=active==='map';
      bookProp.visible=active==='anatomy';
      if(active)lessonStep.position.set(440.55,gy(440.55*TS,203.42*TS),203.42);
    }
  }
  let carving=null;
  let lampMoth=null,porch=null,reunion=null,porchKeeper=null,deedRig=null;
  let keeperZ=202.2,homeWalk,walkingChapter,lampHand,longRoad=null,lampLace=null;
  // The animal in the shot never enters the enemy list. Skipping, restoring
  // or finishing a choice leaves the one real wolf to the encounter script.
  const crossingBeast={kind:'glassback',state:'idle',walk:0};
  let fordProps,harvest,handle,spray,edge;
  const bagGrip=gripFrame(.2,-.88,.48,0,-.2,-1);
  const overShoulder=gripFrame(-.56,-.53,.67,0,-1,0);
  const atWaist=gripFrame(.67,-.65,.31,0,0,1);
  const laceGive=gripFrame(-.9,-.32,.25,0,-1,0),laceTake=gripFrame(.9,-.22,.33,0,1,0);
  const fordWrist=new T.Vector3(),fordPole=new T.Vector3();
  const cradleNeck=gripFrame(.61,.32,.76,.69,.42,-.73),cradleFeet=gripFrame(-.71,.11,.68,-.29,.91,-.35);
  function supportWrap(ch,blanket,press){
    // Let the palms carry the
    // swaddle. Rotate the elbow guides as the carrier turns.
    const q=ch.root.quaternion;
    holdAt(ch,'R',blanket.localToWorld(fordWrist.set(.064,.058,.046)),
      carryWrist.multiplyQuaternions(q,cradleNeck),fordPole.set(-.62,-1,.08).applyQuaternion(q),press,.37);
    holdAt(ch,'L',blanket.localToWorld(fordWrist.set(-.017,-.145,.048)),
      carryWrist.multiplyQuaternions(q,cradleFeet),fordPole.set(.62,-1,.08).applyQuaternion(q),press,.4);
  }
  function playCrossing(shot,dt,t){
    if(!fordProps){
      fordProps=new T.Group();
      harvest=feverPack();handle=packHandle();spray=fordSpray();
      harvest.scale.setScalar(.84);handle.scale.setScalar(.84);
      edge=new T.Mesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xfff3cd}));
      edge.name='Eclipse • sever';
      fordProps.add(harvest,handle,spray,edge);
      scene.add(fordProps);
    }
    fordProps.visible=true;
    const {x,z}=ford,water=gy(x*TS,227.6*TS)+.1;
    const {page,walk,fall,drop,release}=shot;
    const flinch=G.gentle?0:Math.sin(release*Math.PI);
    const step=z+walk;
    const support=person(elena,elena.look,(x-.181)*TS,(step+.065)*TS,.22,dt,{
      always:true,height:elena.height,talk:page===1,snap:40,pitch:.07+flinch*.16,roll:-.021,
      look:lookPoint.set(x+.23,water+1.18,step+.38)});
    const injured=person(daniel,daniel.look,(x+.181)*TS,(step-.046)*TS,-.17,dt,{
      always:true,height:daniel.height,talk:page===2,snap:40,pitch:.2+flinch*.15,roll:.071,
      look:lookPoint.set(x-.24,water+1.24,step+.37)});
    const left=support.ch,right=injured.ch;
    const ground=right.root.position.y;
    // Brace his back while the other arm hooks over the near shoulder.
    right.bones['DEF-upper_armR'].getWorldPosition(fordWrist);
    fordWrist.y-=.138;fordWrist.z-=.094;
    holdAt(left,'L',fordWrist,atWaist,fordPole.set(.16,-.44,-1),1,.31);
    left.bones['DEF-upper_armL'].getWorldPosition(fordWrist);
    fordWrist.x-=.082;fordWrist.z+=.05;
    holdAt(right,'R',fordWrist,overShoulder,fordPole.set(-.28,.54,-1),1,.45);
    const toss=drop?0:release;
    const recoil=G.gentle?0:Math.sin(Math.PI*Math.min(1,toss*3));
    // The empty handle springs back. Only the loaded half flies over the rail.
    fordWrist.set(x+.449-.05*toss,ground+.711+.012*shot.sway+.065*recoil-.046*toss,
      step+.109+.039*shot.sway+.09*flinch-.038*toss);
    handle.rotation.set(.1-.15*shot.sway-.5*recoil,.15,-.06-.38*toss);
    holdAt(right,'L',fordWrist,bagGrip,fordPole.set(.5,-.6,-.84),1,.8-.28*toss);
    // Once the arm runs out of reach the leather must follow the glove.
    palmWorld(right.bones['DEF-handL'],handle.position);
    harvest.visible=toss<1;
    if(harvest.visible){
      harvest.position.set(0,-.3*handle.scale.y,0).applyQuaternion(handle.quaternion).add(handle.position);
      if(toss){
        harvest.position.lerp(fordWrist.set(x+2.27,ground-.42,z+.104),toss);
        harvest.position.y+=1.31*Math.sin(Math.PI*toss);
        harvest.rotation.set(.1+toss*2.45,.15+toss,-.06-toss*1.8);
      }else harvest.quaternion.copy(handle.quaternion);
    }
    // The cut travels from the player on the ridge. Keep it off the
    // silhouettes of the two people and release the pack as the edge hits.
    edge.visible=shot.edge>0&&shot.edge<1&&!G.gentle;
    if(edge.visible){
      const u=shot.edge;
      edge.position.set(x+(drop?.96:.45),drop?water+.5:ground+.64,step+(drop?-1:.1)+.6-u*1.2);
      edge.scale.set((drop?1.54:.58)*Math.sin(u*Math.PI),.014,.039);
      edge.rotation.set(0,.17,drop?-.32:.29);
    }
    const bound=drop?0:fall;
    if(fall<1){
      const advance=Math.min(1,walk/2.08);
      crossingBeast.walk=advance*7+fall*2;
      const beastX=x+2.31*bound,beastZ=z-2.03+advance*1.77+.46*fall;
      const monster=beast(crossingBeast,CREATURE.glassback,beastX*TS,beastZ*TS,dt,t,
        {room:true,gentle:G.gentle,scale:.54,yaw:0});
      if(monster){
        const body=monster.outer;
        body.position.y=water+.322+1.46*Math.sin(bound*Math.PI)-1.92*(drop?fall*fall:fall**4);
        body.rotation.set(fall*.83-.33*Math.sin(bound*Math.PI),bound*1.36,(drop?-.4:.6)*fall,'YXZ');
      }
    }
    const splash=shot.spray;
    spray.visible=splash>0&&splash<1;
    if(spray.visible){
      const radius=.32+1.53*splash;
      spray.position.set(x+(drop?0:2.3),water+.015,z+.14);
      spray.scale.set(radius,Math.sin(splash*Math.PI)*(drop?2.6:1.72),radius*.8);
    }
  }
  // Pose the three live rigs at one stable mark. A fighting stance or a
  // late dodge should never move the child out from under Daniel's hand.
  const waitingByRoad=[[elena,restMark.x-.48,restMark.z+.17],[daniel,restMark.x,restMark.z]];
  function tendDaniel(P,look,dt,shot){
    const {x,z}=restMark,{page,bind,listen,wrist}=shot;
    const kneel=1-shot.rise,seat=1-shot.assist;
    const boot=bootAt(shot.assist);
    const touch=wrist*(P.stats.lostForest.seen?.farewell==='wrist'?kneel:1-shot.release);
    const y=gy(x*TS,z*TS)+.025;
    if(!stump){stump=cedarSeat();scene.add(stump)}
    stump.visible=true;
    stump.position.set(x,y,z);
    const patient=person(daniel,daniel.look,x*TS,(z+boot)*TS,0,dt,{
      always:true,still:true,height:daniel.height,snap:40,seated:seat,splint:true,pitch:.12*seat+.16*Math.sin(Math.PI*seat),
      look:lookPoint.set(x+.46,y+.28+listen*.43,z+.45)});
    const man=patient.ch;
    const hip=man.bones['DEF-thighL'];
    hip.updateWorldMatrix(true,false);
    man.root.position.y+=(y+.38-hip.matrixWorld.elements[13])*seat;
    const healer=person(elena,elena.look,(x-.52)*TS,(z+.08+.62*boot)*TS,.96,dt,{
      always:true,still:true,height:elena.height,snap:40,talk:page===1,pitch:(.14-.09*listen)*seat+.1*Math.sin(Math.PI*seat),
      look:lookPoint.set(x+.25,y+.25+.42*listen,z+.52)});
    const hero=person(P,look,(x+.574)*TS,(z+.534)*TS,-1.63+.31*wrist-.9*shot.assist,dt,{
      always:true,still:true,snap:40,kneel,pitch:(.42-.36*listen+.09*wrist)*kneel+.14*Math.sin(Math.PI*kneel),talk:page===2,
      weapon:'fist',unarmedScene:true,
      look:heroLook.set(x+.15-.67*listen+.86*wrist,y+.18+.88*listen-.67*touch,z+.49-.4*listen+.48*wrist)});
    const child=hero.ch;
    const knee=child.bones['DEF-shinR'];
    knee.updateWorldMatrix(true,false);
    child.root.position.y+=(y+.052-knee.matrixWorld.elements[13])*kneel;
    // Keep the left hand at the lower band while the right moves up the
    // shin. Then release the brace and check the thread on the wrist.
    const target=fordWrist,pole=fordPole,brace=man.gear.splint;
    const tension=G.gentle?0:Math.sin(Math.PI*bind);
    brace.localToWorld(target.set(.097,.31,.056));
    reach(child,'L',target,1-listen,pole.set(.2,-.5,1));
    brace.localToWorld(target.set(.09+.04*tension,.31-.19*bind,.07));
    reach(child,'R',target,1-listen,pole.set(.4,-.6,-1));
    if(touch){
      reach(child,'R',target.set(x+.326,y+.43,z+.56),touch,pole.set(.2,-1,-1));
      child.bones['DEF-handR'].localToWorld(target.set(.01,-.04,.06));
      reach(child,'L',target,touch,pole.set(.2,-1,1));
    }
    man.bones['DEF-shinR'].localToWorld(target.set(0,-.08,.08));
    reach(man,'R',target,.94*seat,pole.set(-1,-.2,.1));
    man.bones['DEF-upper_armR'].localToWorld(target.set(.02,.05,-.04));
    reach(healer.ch,'L',target,1-T.MathUtils.smoothstep(shot.assist,.7,1),pole.set(-.3,-.6,-.4));
    const story=G.P.stats.lostForest;
    if(story.step===8&&story.mode!=='hardcore'){
      // Leave the escort where this shot put them, so Continue can walk them out.
      daniel.x=x*TS;daniel.y=(z+boot)*TS;
      elena.x=(x-.52)*TS;elena.y=(z+.08+.62*boot)*TS;
      daniel.walkStep=elena.walkStep=8;daniel.rejoining=elena.rejoining=true;
      // Continue from the current fraction if the reply ends early.
      roadRise??={};
      roadRise.f=story;roadRise.look=0;roadRise.t=G.gentle?ROAD_RISE:ROAD_RISE*shot.stand;
    }
    return hero;
  }
  // Three live skeletons. Daniel's right knee gives under him while the
  // splinted left leg stays long. Both helpers reach for moving bones.
  const lampTarget=new T.Vector3();
  function steadyDaniel(P,look,dt,shot){
    const {reach:hold,dip,breath,settle,stride,step,pace,close,
      join=0,transfer=0,count=0,shoulder,turnSpeed=0}=shot;
    const {x,z}=lampCatch;
    // Only blend to the live escort marks for a nearby approach. The
    // story also permits a player to start this from across the road.
    const dx=P.x/TS-(x-.394),dz=P.y/TS-(z-.22),near=dx*dx+dz*dz<.64;
    const shiftX=near?dx:0,shiftZ=near?dz:-.24;
    const advance=.64*(1-stride);
    const walk=.8/(PS*1.39);
    const patientX=x-.05*dip*(1-join)+(shiftX-.034)*join;
    const patientZ=z+advance-.092*dip*(1-join)+(shiftZ-.135)*join;
    const y=gy(x*TS,z*TS);
    const patient=person(daniel,daniel.look,patientX*TS,patientZ*TS,Math.PI+.12-.04*join,dt,{
      jog:(pace+turnSpeed*Math.hypot(shiftX-.011,shiftZ-.093))*walk/daniel.height,
      always:true,still:true,height:daniel.height,snap:40,splint:true,talk:shot.speaking,
      pitch:.036+.21*dip-.021*breath,roll:-.083*dip,alt:-.145*dip,
      look:lookPoint.set(x-.36*settle,y+.28+.44*settle,z-.42)});
    const man=patient.ch,target=fordWrist,pole=fordPole;
    plant(man,'R',target.set(x+.115,y+.06,z-.082),dip*(1-join),pole.set(.46,0,-1));
    plant(man,'L',target.set(x-.093,y+.06,z-.29*dip),dip*(1-join),pole.set(-.4,0,-1));
    const helper=person(elena,elena.look,(x+.366+(shiftX+.02)*join)*TS,
      (z+.082+advance+(shiftZ-.122)*join)*TS,-2.64-.58*join,dt,{
      jog:(pace+turnSpeed*Math.hypot(shiftX+.02,shiftZ-.122))*walk/elena.height,
      always:true,still:true,height:elena.height,snap:40,pitch:.05+.14*dip,
      roll:-.041,look:lookPoint.set(x,y+.78+.05*breath,z-.21)});
    // The normal escort update is suspended while these rigs are directed.
    // Leave it at the rendered positions even if input interrupts the turn.
    if(shot.join!=null&&near){
      daniel.x=patientX*TS;daniel.y=patientZ*TS;
      elena.x=helper.ch.root.position.x*TS;elena.y=helper.ch.root.position.z*TS;
      daniel.walkStep=elena.walkStep=8;
    }
    const hero=person(P,look,(x-.472+.078*hold-.42*(1-step)+shiftX*join)*TS,
      (z-.22+.09*(1-step)+shiftZ*join)*TS,1.31+.28*hold+(Math.PI-1.59)*join,dt,{
      jog:(close+turnSpeed*Math.hypot(shiftX,shiftZ))*walk/(1-(18-look.age)*.019),
      always:true,still:true,snap:40,pitch:.12*dip,weapon:'fist',unarmedScene:true,
      look:heroLook.set(x,y+.88+.12*settle,z-.11)});
    const child=hero.ch,healer=helper.ch;
    healer.bones['DEF-upper_armL'].localToWorld(target.set(.015,-.04,.05));
    reach(man,'R',target,1,pole.set(.2,.8,1));
    man.root.localToWorld(target.set(-.22,1.03,-.052));
    reach(healer,'L',target,1,pole.set(.8,-.52,.3));
    man.root.localToWorld(target.set(-.145,1.22,.26));
    reach(healer,'R',target,hold,pole.set(.4,-.52,-1));
    child.root.localToWorld(target.set(.11,1.02,.18));
    if(transfer){
      if(shoulder)child.bones['DEF-upper_armR'].localToWorld(lampTarget.set(0,-.035,0));
      else man.root.localToWorld(lampTarget.set(.115,.88,.31));
      target.lerp(lampTarget,transfer);
    }
    reach(man,'L',target,hold,pole.set(.13-.45*transfer,-.86+(shoulder?1.26:.26)*transfer,-.41+1.41*transfer));
    man.bones['DEF-upper_armL'].localToWorld(target.set(0,-.13,.053));
    if(transfer){
      if(shoulder)man.root.localToWorld(lampTarget.set(.15,1,-.15));
      else child.root.localToWorld(lampTarget.set(-.41,1.17+.14*count,.31));
      target.lerp(lampTarget,transfer);
    }
    reach(child,'R',target,hold,pole.set(.2+.2*transfer,-1+(shoulder?.5:0)*transfer,-.5+(shoulder?1.5:.64)*transfer));
    man.root.localToWorld(target.set(.195,.961,-.13));
    reach(child,'L',target,hold*(1-transfer),pole.set(-.2,-.7,.62));
    return hero;
  }
  // All blocking is relative to the footboard. The last cut reverses
  // the whole party to face into the ward without moving the saved hero.
  let handcart,teaFlask,napkin,chock;
  const pourGrip=gripFrame(.67,-.2,.72,0,0,1);
  const takeGrip=gripFrame(-.68,.23,-.69,-1,0,0);
  const cupGrip=gripFrame(-.81,.29,-.51,0,0,-1);
  const baseGrip=gripFrame(.95,-.16,.28,0,1,0);
  const offerGrip=gripFrame(-.18,.37,-1,0,1,0);
  const comfortGrip=gripFrame(.03,-.47,1,0,-1,0);
  const cartRight=gripFrame(.78,-.62,0,-.62,-.78,0);
  const cartLeft=gripFrame(-.78,-.62,0,.62,-.78,0);
  function walkWest(P,look,dt,shot){
    const {beat,settle,give,grip,talk,startle,take,cup,steady,letGo,lift,squeeze,sit,swing,help}=shot;
    const gate=beat==='gate',tea=beat==='tea',sign=gate?-1:1;
    const {x,z}=shot.mark,y=gy(x*TS,z*TS)+.037;
    if(!handcart){handcart=familyCart();teaFlask=familyFlask();scene.add(handcart,teaFlask)}
    handcart.visible=true;
    handcart.position.set(x,y,z);
    handcart.rotation.y=gate?Math.PI:0;
    const target=fordWrist,pole=fordPole;
    const lower=beat==='board'?1-settle:beat==='banner'?1-.34*startle:0;
    const facing=gate?Math.PI:.43;
    // A stumble gives at the knee and falls toward the child's ready hand.
    const stumble=beat==='banner'?startle:0;
    const patient=person(daniel,daniel.look,(x+.08*stumble)*TS,(z+sign*(.064+.246*(1-sit)))*TS,facing,dt,{
      always:true,still:true,snap:40,height:daniel.height,seated:1,splint:true,
      pitch:.1+(tea?.14*steady:0),talk:talk&&(beat==='daniel'||tea&&give>.98),
      look:lookPoint.set(x+.39*sign,y+(tea?.79+.18*grip:.91),z+.61*sign)}).ch;
    // Weight moves forward over his boots while the hips are in transit.
    patient.bones['DEF-spine002'].rotateX(.34*Math.sin(Math.PI*sit)+.2*stumble);
    const hip=patient.bones['DEF-thighL'];
    hip.updateWorldMatrix(true,false);
    patient.root.position.y+=y+.50+.02*(1-swing)+.09*(1-sit)-.05*stumble-hip.matrixWorld.elements[13];
    patient.root.updateWorldMatrix(true,true);
    const ahead=Math.sin(facing),deep=Math.cos(facing);
    for(const [side,out,forward] of [['L',.1,.08],['R',-.1,.02]])
      plantFlat(patient,side,target.set(x+out*deep+forward*ahead,y+.061,z+sign*.31-out*ahead+forward*deep),
        pole.set(ahead,.2,deep),1-swing);
    const brace=beat==='board'||beat==='banner'||beat==='ready';
    // Stand outside the axle when leaning in beside the wheel.
    const asking=beat==='child',answer=beat==='elena',familyReply=asking||answer||beat==='daniel';
    const helperX=gate?-.93:(tea||familyReply)?.535:.46;
    // At the gate Elena walks round the wheel to offer Daniel an arm.
    const walking=gate&&help>0&&help<1;
    const helper=person(elena,elena.look,(x+(gate?helperX+.47*help:helperX))*TS,
      (z+(gate?.17-.47*help:beat==='chock'?-.448:tea?-.084:beat==='banner'||beat==='board'?.05:-.148))*TS,
      gate?Math.PI-.74*Math.min(1,help*4)-.82*T.MathUtils.smoothstep(help,.7,1):tea?-.68:-.39,dt,{
      always:true,still:!walking,snap:40,height:elena.height,talk:talk&&beat==='elena',pitch:.07+.095*lower+(tea?.13*give-.1*letGo:0),
      look:lookPoint.set(x+(gate?0:brace?.06:.44)*sign,y+(brace?.965:familyReply?.84-.14*squeeze:.76),z+(gate?-.3:.43))}).ch;
    // The question ends with an outstretched palm. Reconstruct that
    // identical pose on Elena's first frame, including a direct reload.
    const turn=asking?give:answer?1:0;
    const glance=asking?take-grip:answer?squeeze*.45:0;
    const hero=person(P,look,(x+(gate?-.36:.482))*TS,(z+(gate?-.864:.346))*TS,gate?Math.PI:-1.94-.59*turn,dt,{
      always:true,still:true,snap:40,weapon:'fist',unarmedScene:true,talk:talk&&asking,
      pitch:.04+.1*lower-.15*startle+.078*glance+(tea?.066*take-.057*grip:0),
      look:heroLook.set(x+.51*turn,y+(tea?.72+.39*grip:1.02-.51*glance),z-.12*sign)});
    const child=hero.ch;
    // Only the boot, wheel and legs are in the low insert. Do not run
    // the three other siblings' skeletons behind the solid side rail.
    if(beat==='chock'){
      if(!chock){chock=cartMemory(false);scene.add(chock)}
      chock.visible=true;
      chock.position.set(x+.346,y,z+.127-.144*give);
      plant(child,'R',target.set(x+.404,y+.08,z+.395-.15*give),1,pole.set(.31,.53,-1));
      return hero;
    }
    const glanceX=1.172*shot.checkLily+.74*shot.checkLeo;
    const sister=person(amelia,amelia.look,(x-.356*sign)*TS,(z+.811*sign)*TS,
      gate?Math.PI:2.8+.69*shot.checkLily+.33*shot.checkLeo,dt,{
      always:true,still:true,snap:40,height:amelia.height,pitch:.07+.14*settle,
      look:lookPoint.set(x+(.22-.87*settle-glanceX)*sign,y+.76+.09*shot.checkLeo,z-.18*sign)}).ch;
    person(leo,leo.look,(x+(gate?.69:-.52))*TS,(z+(gate?.16:-.345))*TS,gate?Math.PI:.74,dt,{
      always:true,still:true,snap:40,height:leo.height,look:lookPoint.set(x,y+.97,z+.21*sign)});
    person(lily,lily.look,(x+(gate?1.07:-.952))*TS,(z+.029*sign)*TS,gate?Math.PI:1.07,dt,{
      always:true,still:true,snap:40,height:lily.height,look:lookPoint.set(x,y+.91,z+.08*sign)});
    // One palm takes his weight on the rail before the hips leave their support.
    const lean=gate||beat==='board'?Math.min(1,sit*3)*(1-swing):0;
    if(lean)holdAt(patient,'R',target.set(x-.262*sign,y+.587,z+.205*sign),cartRight,pole.set(-sign,-.3,-.2*sign),lean,.6);
    if(gate){
      if(help>.6){
        patient.bones['DEF-upper_armL'].localToWorld(target.set(0,-.06,-.04));
        reach(helper,'L',target,(help-.6)*2.5,pole.set(-.6,-.3,.1));
      }
      holdAt(sister,'L',target.set(x+.233,y+.581,z-.91),cartLeft,pole.set(.51,-.5,.34),1,.71);
      holdAt(child,'R',target.set(x-.233,y+.581,z-.91),cartRight,pole.set(-.51,-.5,.34),1,.71);
    }else{
      patient.bones['DEF-shinR'].localToWorld(target.set(0,-.08,.08));
      reach(patient,'R',target,swing,pole.set(-1,-.2,.1));
      holdAt(sister,'L',target.set(x-.233,y+.581,z+.857),cartRight,pole.set(-.52,-.38,.6),settle,.71);
      if(brace){
        patient.bones['DEF-upper_armL'].localToWorld(target.set(0,-.06,-.04));
        reach(helper,'R',target,1,pole.set(-.6,-.3,-.1));
        patient.bones['DEF-forearmL'].localToWorld(target.set(0,0,.02));
        // Let go as the blankets take his weight, before he moves out of reach.
        reach(child,'R',target,1-T.MathUtils.smoothstep(sit,.15,.65),pole.set(.46,-.4,.26));
        if(startle)reach(child,'L',target.set(x+.35,y+1.08,z+.54),startle,pole.set(.4,-.2,.8));
      }else if(tea){
        // Four distinct contacts on the same vessel. Leave Elena on the
        // neck until the child has both sides. Daniel supports the base.
        teaFlask.visible=true;
        teaFlask.position.set(x+.329-.017*grip,y+.783-.082*give+.031*grip+.014*lift,z+.03+.164*give+.02*grip);
        teaFlask.rotation.z=.13*(1-give)-.08*grip-.06*lift;
        teaFlask.localToWorld(target.set(0,.041,-.036));
        holdAt(helper,'R',target,pourGrip,pole.set(-1,-.62,.15),1-letGo,.52);
        teaFlask.localToWorld(target.set(.055,.003,0));
        holdAt(child,'R',target,takeGrip,pole.set(.78,-.85,-.6),take,.44+.14*squeeze);
        teaFlask.localToWorld(target.set(-.008,-.018,.056));
        holdAt(child,'L',target,cupGrip,pole.set(.2,-.56,.74),cup,.4+.11*squeeze);
        teaFlask.localToWorld(target.set(-.017,-.07,shot.carry?0:.026));
        holdAt(patient,'L',target,baseGrip,pole.set(-.12,-1,.29),steady,.24+.19*squeeze);
      }else if(beat==='cloth'){
        if(!napkin){napkin=cartMemory(true);scene.add(napkin)}
        napkin.visible=true;
        napkin.position.set(x+.358-.105*give,y+.69+.048*give,z+.298-.083*give);
        napkin.rotation.x=.44;
        napkin.localToWorld(target.set(.056,.007,0));
        holdAt(child,'R',target,takeGrip,pole.set(.7,-.6,-.4),1-letGo,.4);
        napkin.localToWorld(target.set(-.021,-.009,0));
        holdAt(patient,'L',target,baseGrip,pole.set(.2,-1,.3),take,.36+.17*grip);
      }else if(asking||answer){
        const press=asking?0:shot.lostPack?squeeze:.35*squeeze;
        const open=asking?grip:1;
        target.set(x+.532-.102*(1-open),y+.693+(answer?.028*grip:.037*(1-open))+.021*press,z+.113+.143*(1-open));
        holdAt(child,'R',target,offerGrip,pole.set(.68,-1,.1),asking?take:1-shot.release,.19+.18*press+.28*(1-open));
        if(answer){
          target.y+=.023-.008*press;
          holdAt(helper,'L',target,comfortGrip,pole.set(.78,-.62,-.27),cup,.28+.36*press);
        }
      }
    }
    return hero;
  }
  let lampEscort=null,escortX,escortY,escortFrame=-1;
  let streetBasket,linenSister=null,linenShare=false;
  const handsFree=P=>!G.sceneHandsBusy&&!P.dead&&!P.stance&&!P.car&&!P.sit&&!P.riding&&!P.workout&&!P.art&&!P.pk&&
    !G.board&&!touchingPet&&!G.fieldGuard&&!G.roadRing?.joined&&!G.fishing&&!G.casting&&!G.swim&&
    !G.photoPose&&!G.talkNpc&&!G.stroke&&!(P.atkT>0||P.dashT>0||P.aimT>0||P.jT>0);
  const sealOpening=new T.Vector3();
  function lastVigil(actor,x,z,dt,h,pose,room){
    const keeper=person(actor,actor.look,x,z,sealFacing,dt,{
      always:true,still:true,house:true,height:actor.height,snap:40,vigil:pose,
      talk:!pose.still&&(h.time<1.21||h.time>2.47&&h.time<4.06)
    }).ch;
    sealVigil(keeper,x/TS,roomY(room),z/TS,pose,
      sealOpening.set(room.x+sealWindow[0],roomY(room)+sealWindow[1],room.y+sealWindow[2]));
  }
  function chapterCast(P,dt,t,witness,busy){
    linenSister=null;linenShare=false;
    lampEscort=null;
    lampHand=null;
    // Before any early return, so leaving childhood always lets go.
    const seatedPair=!!(frameChild?.eliasSit&&frameChild.elias&&P.sit?.step&&!G.indoor);
    if(reunion)reunion.clear();
    if(seatedPair&&frameChild.porch)porch??=makePorch(scene);
    porch?.follow(seatedPair,frameChild?.porch,dt,G.gentle);
    porchKeeper=null;
    if(lampLace){lampLace.root.visible=false;lampLace.tie.visible=false;lampLace.lantern=0}
    const seat=FL===1&&!G.indoor&&frameChild?.lace;
    if(seat){
      if(!lampLace){lampLace=makeLace();scene.add(lampLace.root)}
      const y=lampGround(seat.seat.x,seat.seat.y);
      lampLace.root.visible=true;
      lampLace.seat.position.set(seat.seat.x,y,seat.seat.y);
      lampLace.seat.scale.y=SEAT;
    }
    // A quick Continue closes the talk mid-rise. Finish it before Elias idles.
    const laceRising=!!(seat&&frameChild.laced&&!frameChild.flint&&seat.p!=null&&!seat.done);
    if(!frameChild&&markRig)markTick(null);
    if(kumo)kumo.root.visible=false;
    if(!frameChild){
      const waiting=waitingMare(P.stats.lostForest);
      if(waiting||mare)mareTick(waiting,dt,t);
    }
    if(!frameChild){
      const story=G.P.stats.lostForest;
      gravesTick(tributeReady(story,'parents',G.burialBeat)?3:0);
    }
    stepTick(FL===1&&!G.indoor&&frameChild?.eliasSit&&frameChild.stepLesson);
    shoreTick(FL===1&&!G.indoor&&!!G.P.stats.lostForest?.campaign,t);
    yardTick(FL===1&&!!G.P.stats.lostForest?.campaign&&!G.indoor);
    const f=P.stats.lostForest;
    // Age the Arlen siblings from the player's fifteenth year.
    // Keep the first supper and rescue blocking unchanged, including replays.
    const years=f?.step>9?Math.max(0,Math.min(3,(f.age||15)-15)):0;
    leo.height=.78+.036*years;
    lily.height=.72+.032*years;
    { const on=FL===1&&!!f?.dawn?.road&&!G.indoor&&P.y>225*TS;
      if(on&&!longRoad){longRoad=makeLongRoad((x,z)=>gy(x*TS,z*TS));scene.add(longRoad.root)}
      if(longRoad){longRoad.root.visible=on;if(on)longRoad.tick(G.hunt||f,t,G.gentle?.3:1)} }
    if(!f?.campaign||f.done||FL!==1)return;
    if(G.studio){ /* staged stills: every actor is placed by name */
      const who={elias,elena,daniel,amelia,leo,lily,sen,driver,traveler};
      for(const [name,u,v,o={}] of G.studio.cast||[]){const a=who[name],x=u*TS,y=v*TS,to=o.look||[P.x/TS,P.y/TS];
        person(a,a.look,x,y,null,dt,{idleYaw:Math.atan2(to[0]*TS-x,to[1]*TS-y),snap:8,height:a.height,always:true,...o});}
      return;
    }
    if(frameChild){ /* the childhood chapters place Elias themselves */
      const c=frameChild;
      kumoTick(c,dt,t);
      const thanks=G.gentle?2:c.tea?.thanks?.beat??(c.tea?.ack?(performance.now()-c.tea.ack)*.001:2);
      if(c.elias&&!c.asElias&&(!G.indoor||c.indoors)){const x=c.elias.x*TS,y=c.elias.y*TS;
        const lesson=c.frost?G.deed:null;
        if(collegeShot?.action==='homecoming'){
          person(elias,elias.look,x-.10*TS,y+.07*TS,-.45,dt,{
            always:true,still:true,seated:true,height:elias.height,snap:40,alt:STEP_SIT,
            look:recallGaze(lookPoint,collegeShot,false,P.x/TS,gy(P.x,P.y),P.y/TS)
          });
        }else if(collegeShot?.action==='dough'){
          person(elias,elias.look,x,y,Math.atan2(P.x-x,P.y-y),dt,{
            still:true,house:true,snap:6,height:elias.height,always:true,
            chore:{work:'dough',beat:collegeShot.elapsed}
          });
        }else if(collegeShot?.action==='flourBird'&&roomFx?.teaSet?.cloth){
          const {elapsed}=collegeShot,cloth=roomFx.teaSet.cloth;
          const keeper=person(elias,elias.look,x+.15*TS,y+.14*TS,.04,dt,{
            still:true,always:true,height:elias.height,snap:40,house:true,
            pitch:.24,look:lookPoint.set(x/TS+.37,gy(x,y)+.88,y/TS+.55),
            talk:elapsed>.7&&elapsed<1.8
          }).ch;
          drawOwl(keeper,cloth,elapsed);
        }else if(collegeShot?.action==='stoolWedge'||collegeShot?.action==='lace'&&lampLace||laceRising){
          // Posed beside the child below, so both hands share one frame.
          if(collegeShot?.action==='lace')lampHand=chars.get(elias)?.ch.bones['DEF-handL'];
        }else if(collegeShot?.action==='burr'){
          const {pick,elapsed}=collegeShot;
          const keeper=person(elias,elias.look,x-.019*TS,y-.013*TS,Math.atan2(P.x-x,P.y-y),dt,{
            always:true,still:true,snap:40,height:elias.height,kneel:1,pitch:.04+.065*pick,
            look:lookPoint.set(P.x/TS,gy(P.x,P.y)+.58-.19*pick,P.y/TS),
            talk:elapsed<.86||elapsed>1.65&&elapsed<4.29
          }).ch;
          const knee=keeper.bones['DEF-shinR'];
          knee.updateWorldMatrix(true,false);
          keeper.root.position.y+=gy(x,y)+.056-knee.matrixWorld.elements[13];
        }else if(collegeShot?.meeting){
          const {step,pace,point}=collegeShot;
          const ex=x-.97*step*TS,ez=y-.12*step*TS;
          person(elias,elias.look,ex,ez,Math.atan2(P.x-ex,P.y-ez)+.82*point,dt,{
            height:elias.height,always:true,still:true,snap:40,jog:pace/PS,
            look:lookPoint.set(P.x/TS+2.14*point,gy(P.x,P.y)+.63+.44*point,P.y/TS+1.45*point)
          });
        }else if(collegeShot?.boarding && kumo?.root.visible){
          const {ex,ez,face,up,stride}=collegeShot;
          person(elias,elias.look,x+ex*TS,y+ez*TS,face,dt,{
            ride:true,aerial:up>.75?'ride':up>0?'mount':null,jog:stride/PS,
            // Clear the cantle before moving across, then settle on the pad.
            saddle:kumo,seatWeight:up*(2-up),lift:.085*Math.sin(Math.PI*up),height:elias.height,
            still:true,snap:40,always:true,unarmedScene:true
          });
        }else if(c.eliasMounted && kumo?.root.visible){
          person(elias,elias.look,x,y,kumo.yaw,dt,{
            ride:true,aerial:'ride',saddle:kumo,
            look:collegeShot?.beams?lookPoint.set(475.6,1,218.6):collegeShot?.action==='rideEnd'?lookPoint.set(P.x/TS,gy(P.x,P.y)+.86,P.y/TS):null,
            snap:40,height:elias.height,still:true,always:true
          });
        }else if(lesson?.id==='palm'&&!lesson.pending){
          // He kneels to the child's height; story-hands.js places him.
          person(elias,elias.look,x,y,null,dt,{always:true,still:true,snap:40,height:elias.height,kneel:palmKneel(lesson,G.gentle),idleYaw:Math.atan2(P.x-x,P.y-y)});
        }else if(c.elias.L||collegeShot?.action==='welcomeHome'){
          const t=collegeShot?.action==='welcomeHome'&&collegeShot.reply?collegeShot.elapsed:0;
          const bow=T.MathUtils.smoothstep(t,.18,.73)-T.MathUtils.smoothstep(t,.91,1.64);
          const keeper=person(elias,elias.look,x,y,c.elias.yaw??Math.atan2(P.x-x,P.y-y),dt,{
            always:true,height:elias.height,still:true,snap:40,pitch:.22*bow,
            look:lookPoint.set(DOORSTEP.aside[0],gy(P.x,P.y)+.72-.22*bow,DOORSTEP.aside[1]),
            chore:t>0?{work:'thanks',beat:Math.min(t,1.5)}:null
          });
          if(keeper&&c.elias.L)plantSteps(keeper.ch,c.elias,doorFloor);
        }else if(collegeShot?.action==='nightTale'){
          person(elias,elias.look,x,y,Math.atan2(P.x-x,P.y-y),dt,{
            house:true,always:true,height:elias.height,still:true,snap:6,talk:true,
            chore:collegeShot.lesson==='bell'||collegeShot.lesson==='quiet'?
              {work:collegeShot.lesson==='bell'?'sendSound':'stillBreath',beat:collegeShot.elapsed}:null,
            look:lookPoint.set(P.x/TS,gy(x,y)+1.17,P.y/TS)
          });
        }else if(c.flint?.ph===3){
          // Come down to the child's eye line after the wick takes.
          const u=T.MathUtils.smoothstep(c.flint.t,.14,1.36)*(1-T.MathUtils.smoothstep(c.flint.t,3.38,4.35));
          person(elias,elias.look,x,y,Math.atan2(P.x-x,P.y-y),dt,{
            height:elias.height,always:true,still:true,snap:6,kneel:u,
            pitch:.11*u,alt:-.29*u,talk:true,chore:{work:'lantern',beat:t}
          });
        }else porchKeeper=person(elias,elias.look,x,y,c.eliasSit?0:null,dt,{look:porch?.on?porch.gaze(lookPoint,false,P.x/TS,gy(P.x,P.y),P.y/TS):null,idleYaw:keeperPet&&thanks>=1.5?Math.atan2(keeperPet.pose.x*TS-x,keeperPet.pose.z*TS-y):Math.atan2(P.x-x,P.y-y),snap:6,height:elias.height,seated:!!c.eliasSit,still:!!c.eliasSit,alt:c.eliasSit?STEP_SIT:0,always:true,house:!!c.indoors,chore:thanks<1.5?{work:'thanks',beat:thanks}:keeperPet?{work:'petWelcome',beat:t}:c.waveHome>0&&c.waveHome<=1.8?{work:'greet',beat:1.8-c.waveHome}:c.lantern&&!c.eliasSit?{work:'lantern',beat:t}:null});
        if(c.lantern&&!c.eliasSit&&!c.indoors){
          const keeper=chars.get(elias)?.ch;
          if(keeper?.root.visible)lampHand=keeper.bones['DEF-handL'];
        }
      }
      if(c.cast&&!G.indoor)for(const a of c.cast){const A=kin(a.who,c.kin||1),x=a.x*TS,y=a.y*TS;
        person(A,A.look,x,y,null,dt,{always:true,idleYaw:Math.atan2(P.x-x,P.y-y),snap:5,
          height:A.height,chore:a.baby?{work:'cradle',beat:t,rock:.91}:null});
        const actor=chars.get(A);
        babyOn(actor,!!a.baby,.91);
        // The handover rig blends out of this grip as she reaches for Elias.
        if(a.baby&&actor?.ch.gear.baby?.visible)supportWrap(actor.ch,actor.ch.gear.baby,1);
      }
      gravesTick(c.graves||0,c.searching,c.cairn);
      mareTick(c.mare,dt,t);
      return;
    }
    if(G.indoor){
      const v=G.room,h=v?.L?.house;
      if(collegeShot?.action==='winterCare'||collegeShot?.action==='supper')return;
      if(h)for(const a of h.people){
        // The shared basket poses Amelia with the hero.
        if(collegeShot?.linen&&a.name==='Amelia')continue;
        const meal=collegeShot?.aisle,aisle=a.name==='Amelia'&&meal;
        const step=aisle?meal.amelia:meal?.[a.name],sit=step?.sit??a.seated;
        const actor=houseCast[a.name],x=(v.x+(step||a).x)*TS,y=(v.y+(step||a).z)*TS;
        if(h.lastSeal&&h.sealPose){lastVigil(actor,x,y,dt,h,h.sealPose,v);continue}
        const greet=!h.lastSeal&&keeperPet&&a.name==='Elias';
        const yaw=step?step.yaw:greet?Math.atan2(keeperPet.pose.x*TS-x,keeperPet.pose.z*TS-y):a.facing&&!a.seated?Math.atan2(P.x-x,P.y-y):a.yaw;
        // Through the farewell Elias stays on the seal. A kept answer lifts his eyes, then settles his weight.
        // He lowers to the boards while the child approaches the window.
        // Keep both hands down through the vault, after the reply ends.
        const planting=a.name==='Elias'&&h.plantTime!=null;
        const weight=planting?T.MathUtils.smoothstep(h.plantTime,0,.64):0;
        const last=a.name==='Elias'&&h.farewellTime>0;
        const reply=last&&keeperReply(h.replySpan!=null?h.replySpan-h.farewellTime:null,G.gentle);
        const beat=last?(h.replySpan!=null?reply.ack*.5:Math.min(1,1-h.farewellTime*(h.reachScale??1)/1.9)):0;
        const keeper=person(actor,actor.look,x,y,last?a.yaw:yaw,dt,{always:true,house:true,height:actor.height,snap:step?36:5,still:!!step,seated:sit,
          // The cottage rig is drawn larger, so match her stride to the floor.
          jog:step?step.speed*.8/PS/actor.height/1.39:v.L.morningTea&&a.pace?a.pace/PS*.8/actor.height/1.39:0,splint:sit&&actor===daniel,alt:step?.sit!=null?-.026*step.sit:a.seated?(actor===leo ? .21 : -.342):-.5*weight,
          kneel:weight,pitch:aisle?.reach?.16*aisle.reach:.16*weight,
          look:reply.ack>.05?lookPoint.set(v.x+sill.x,WL+1.15,v.y+sill.z):null,
          talk:!G.gentle&&(a.talking||reply.ack>.6),listening:a.facing&&!a.talking,
          chore:step?null:planting?{work:'lastReach',beat}:
            h.drill?{work:'answerLine',beat:h.drill===3?h.time-h.pullAt-h.replyAt:-1}:
            greet?{work:'petWelcome',beat:t}:a.work&&(h.spoonGive?.person===a||h.alarm||(!a.talking&&!a.facing))?a:null});
        const item=aisle&&roomFx?.g.userData.deskItem;
        if(item){
          const back=aisle.returning;
          item.position.x=back?11-.59*aisle.slide:10.18+.83*aisle.slide;
          if(aisle.reach>0){
            const handX=item.position.x+(back?.082:-.093);
            holdAt(keeper.ch,back?'L':'R',fordWrist.set(v.x+handX,roomY(v)+(back?.90:.973),v.y+7.204),
              flourPalm,fordPole.set(back?1:-1,-.65,-.18),aisle.reach,.12);
          }
        }
        if(aisle?.desk&&aisle.lesson==='drip'&&aisle.offer){
          holdAt(keeper.ch,'L',fordWrist.set(v.x+aisle.x+.065,roomY(v)+aisle.y,v.y+aisle.z),
            laceGive,fordPole.set(.2,-1,.42),aisle.offer,.57);
        }
        if(aisle?.desk&&aisle.boot){
          plantFlat(keeper.ch,'L',fordWrist.set(v.x+10.69-.36*aisle.nudge,roomY(v)+.099,v.y+7.01),
            fordPole.set(-1,0,.4),aisle.boot);
        }
        if(weight)keeperHands(keeper.ch,x/TS,roomY(G.room),y/TS,a.yaw,Math.sin(Math.PI*Math.max(0,beat))**2,reply.press||0,weight);
      }
      return;
    }
    if(collegeShot?.action==='wardVisit'){
      const actor=houseCast[collegeShot.speaker];
      if(actor){
        const dx=collegeShot.side*.96;
        person(actor,actor.look,P.x+dx*TS,P.y-.16*TS,Math.atan2(-dx,.16),dt,{
          height:actor.height,always:true,snap:40,
          look:lookPoint.set(P.x/TS,gy(P.x,P.y)+.9,P.y/TS),
          talk:!G.gentle&&!G.visitPanel?.reply,listening:!!G.visitPanel?.reply});
        return;
      }
    }
    if(witness){
      const actor=houseCast[witness.name];
      const x=P.x+witness.dx*TS,y=P.y+witness.dz*TS;
      person(actor,actor.look,x,y,witness.yaw,dt,{height:actor.height,always:true,
        snap:witness.planted?40:16,still:witness.planted,
        look:lookPoint.set(P.x/TS,gy(P.x,P.y)+.9,P.y/TS),
        talk:!G.gentle&&witness.t>.57&&witness.t<4.8,
        chore:{work:'atLamp',beat:witness.t,person:witness.name}});
      return;
    }
    if(collegeShot?.action==='admission'||collegeShot?.action==='cart'||collegeShot?.action==='arrival'||collegeShot?.action==='splint'||collegeShot?.action==='steady')return;
    if(collegeShot?.action==='crossing'){
      playCrossing(collegeShot,dt,t);
      return;
    }
    const visit=sceneVisit(f);
    const cast=sceneCast(f);
    homeWalk=walkHome(f,P.x/TS,P.y/TS,dt,homeWalk);
    if(homeWalk?.speak)homeWalk.said=G.homeCall(f.age);

    const directed=f.dawn&&f.line!=null?sceneDialog()?.storyShot?.speaker:null;
    if(walkingChapter!==f){walkingChapter=f;keeperZ=202.2}
    // Give the closest family member the floor while the others listen.
    let speaker=null, nearest=2.5*2.5;
    if(cast&&!G.gentle)for(const [actor,u,v] of cast){
      const d=(P.x/TS-u)**2+(P.y/TS-v)**2;
      if(directed ? actor.name===directed : d<nearest){nearest=d;speaker=actor;}
    }
    if(cast)for(const [actor,u,v] of cast){
      if(actor===elena&&homeWalk){
        const x=homeWalk.x*TS,y=homeWalk.z*TS;
        person(elena,elena.look,x,y,homeWalk.yaw,dt,{height:elena.height,
          snap:40,directed:true,talk:!G.gentle&&homeWalk.voice>0});
        homeWalk.voice=Math.max(0,(homeWalk.speak&&homeWalk.said?2.35:homeWalk.voice||0)-dt);
        continue;
      }
      // A player who climbed out left Elias behind at the seal.
      if(actor===elias&&(!f.edition||f.seen?.farewell||f.household?.escape))continue;
      const ready=actor===elias&&f.edition===1&&f.step===1&&!f.seen?.measure&&!f.interlude;
      let z=v;
      if(actor===elias){
        if(!ready||f.supperWalk==='back')keeperZ=v;
        else{
          const target=f.supperWalk==='going'?v:clamp(P.y/TS-1.3,v,205.54);
          const next=keeperZ+clamp(target-keeperZ,-2.1*dt,1.48*dt);
          const dx=P.x/TS-u,dz=P.y/TS-next;
          if(dx*dx+dz*dz>.55*.55||Math.abs(dz)>Math.abs(P.y/TS-keeperZ))keeperZ=next;
        }
        z=keeperZ;
      }
      const x=u*TS,y=z*TS;
      const sitting=actor===daniel&&collegeShot?.performance==='rim';
      const sit=sitting?(G.gentle||collegeShot.page?1:T.MathUtils.smoothstep(collegeShot.elapsed,.16,1.2)):0;
      const rig=person(actor,actor.look,x,y,null,dt,{seated:sit,idleYaw:Math.atan2(P.x-x,P.y-y),snap:ready?7:3,height:actor.height,
        chore:ready?{work:'lantern',beat:t}:null,
        cast:actor===elias&&!ready,crouch:actor===daniel&&f.step===7,talk:actor===speaker&&!ready,
        listening:!!speaker&&actor!==speaker&&Math.hypot(P.x-x,P.y-y)<3.5*TS});
      if(sitting&&rig){
        const root=rig.ch.root;
        root.position.set(415.18-.29*sit,gy(414*TS,205.5*TS)+.107*sit,205.86);
        root.rotation.y=1.01;
      }
      if(ready&&rig?.ch.root.visible)lampHand=rig.ch.bones['DEF-handL'];
    }
    if(onPractical(f)&&f.publicExam){
      const m=f.seen, outside=cartOutside(f);
      // When the driver takes the strain, stage him by the fallen limb.
      const helping=atThorns(f)&&m.watch!=='lamp';
      const x=(helping?415.65:outside?415.6:415.65)*TS,y=(helping?215.12:outside?208.5:199.75)*TS;
      person(driver,driver.look,x,y,null,dt,{height:driver.height,idleYaw:Math.atan2(P.x-x,P.y-y)});
      if(!m.snag||m.escort){
        const u=(m.escort?415.7:417.15)*TS,v=(m.escort?200.46:214.7)*TS;
        person(traveler,traveler.look,u,v,null,dt,{height:traveler.height,
          idleYaw:Math.atan2(P.x-u,P.y-v),crouch:!m.escort});
      }
    }else if(onPractical(f)){
      const scout=f.seen?.cart==='scout'&&!f.seen.straggler;
      const guide=f.seen?.straggler;
      const dx=(scout?415.9:415.65)*TS,dy=(scout?204.6:199.75)*TS;
      person(driver,driver.look,dx,dy,null,dt,{height:driver.height,
        idleYaw:Math.atan2(P.x-dx,P.y-dy),talk:!G.gentle&&Math.hypot(P.x-dx,P.y-dy)<1.7*TS});
      if(scout||guide){
        const x=(scout?415.22:415.7)*TS,y=(scout?206.31:200.46)*TS;
        person(traveler,traveler.look,x,y,null,dt,{height:traveler.height,
          idleYaw:Math.atan2(P.x-x,P.y-y),crouch:scout,listening:!scout});
      }
    }
    const escorting=f.publicExam&&f.step===19&&f.seen.snag&&!f.seen.escort;
    const departing=f.publicExam&&f.step===20&&f.seen.walk;
    const group=escorting?escortWalk:departing?sisterWalk:visit===f.step&&!(f.step===16&&schoolBeat(f))&&walkingWith[f.step];
    if(!group)return;
    const waiting=f.away&&f.edition===1&&f.age===12&&f.mode!=='hardcore'&&waitingAt[f.step];
    if(waiting){
      roadRise=null;
      const at=f.storyPlace;
      if(!Number.isFinite(at?.x)||!Number.isFinite(at.y))return;
      for(let i=0;i<group.length;i++){
        const actor=group[i];
        const x=at.x+waiting[i][0]*TS,y=at.y+waiting[i][1]*TS;
        // Leave the escort in sight until the player looks away. Once parked,
        // person() handles culling without a second terrain and frustum check.
        if((actor.x!==x||actor.y!==y)&&(actor.shownFrame!==frame-1||!inShot(actor.x,actor.y,2,1.5))){
          actor.x=x;actor.y=y;
        }
        actor.walkStep=f.step;actor.rejoining=true;
        waitingPose.idleYaw=Math.atan2(P.x-actor.x,P.y-actor.y);
        waitingPose.height=actor.height;waitingPose.splint=actor===daniel;
        const rig=person(actor,actor.look,actor.x,actor.y,null,dt,waitingPose);
        if(rig)actor.shownFrame=frame;
        if(rig&&linenStreet(f))linenSister=rig.ch;
      }
      return;
    }
    // On the way north the pair turn together, with Daniel on Elena’s
    // left. Ease into single-track formation only on the river approach.
    const road=f.step===8;
    const passingLamp=road&&Math.abs(P.y/TS-209.8)<1.15;
    const gather=road?clamp(Math.min((6.6-Math.abs(P.y/TS+.73-ford.z))/3,
      2.5-Math.abs(P.x/TS-ford.x)),0,1):0;
    // The last few steps to the cart are a shared walk. Break contact
    // immediately when the player turns back, leaves or uses their hands.
    const together=road&&f.dawn&&(f.seen?.rest==='song'||f.seen?.rest==='shoulder')&&
      !f.seen.safeRoad&&!f.interlude&&f.line==null&&!f.away&&!G.indoor&&
      Math.abs(P.x/TS-440.5)<.94&&P.y/TS>=207.5&&P.y/TS<212.25&&
      (!P.moving||Math.sin(P.angle)<-.45)&&!P.stance&&!P.sit&&!P.dead&&!P.car&&!P.riding&&
      !P.pk&&!P.art&&!G.board&&!G.swim&&!busy&&!G.fieldGuard&&!G.fishing&&
      !G.photoPose&&!G.casting&&!(P.atkT>0||P.jT>0||P.dashT>0||P.aimT>0);
    const brace=together?1:gather*gather*(3-2*gather);
    // Pick a lane once on approach, leaving the player in view. Changing
    // lane on every sidestep would send both escorts through the hero.
    if(!gather)daniel.lane=0;
    else if(!daniel.lane)daniel.lane=P.x/TS<ford.x-.13?.51:-.51;
    // Follow the actual stride once joined, but close the gap gradually
    // when rejoining after a dodge, a conversation or a change of direction.
    // Amelia keeps one side of the door-to-sorting lane while carrying. The
    // handles are shared only for a calm walk along it; the player leads.
    if(roadRise&&(roadRise.f!==f||!road))roadRise=null;
    const rising=roadRise;
    let up=1,settled=!!rising,planting=false;
    if(rising){
      // Nobody gets up unseen. The delay outlasts the dialogue's last frame,
      // and a long walk the other way starts them after the child regardless.
      if(!rising.t){
        const seen=group.some(a=>viewFrustum.containsPoint(lookPoint.set(a.x/TS,gy(a.x,a.y)+.8,a.y/TS)));
        rising.look=seen?(rising.look||0)+dt:0;
      }
      planting=rising.t<ROAD_RISE;
      if(rising.t||rising.look>=ROAD_SEEN||group.some(a=>Math.hypot(a.x-P.x,a.y-P.y)>ROAD_FAR*TS))rising.t+=dt;
      up=T.MathUtils.smoothstep(rising.t,0,ROAD_RISE);
      if(planting){
        daniel.y=(restMark.z+bootAt(up))*TS;
        elena.y=(restMark.z+.08+.62*bootAt(up))*TS;
      }
      // The seat stays at the roadside while they get up from it.
      if(stump){stump.visible=true;stump.position.set(restMark.x,gy(restMark.x*TS,restMark.z*TS)+.025,restMark.z)}
    }
    const linen=linenStreet(f);
    const free=linen&&!G.indoor&&handsFree(P)&&!G.dancing&&!(P.pickAt&&performance.now()-P.pickAt<800);
    // The clinic projects into the street. Stop short of Elena and her
    // doorway rather than pushing the basket into the wall on approach.
    const sorted=linen&&!!f.seen?.linen;
    const east=(sorted?418.19:419)*TS,south=(sorted?201.23:200.13)*TS;
    const lane=free&&P.x>=414.03*TS&&P.x+.87*TS<=east&&P.y>=196*TS&&P.y-.571*TS<=south;
    const follow=!rising&&(together||lane)&&escortFrame===frame-1;
    const k=-Math.expm1(-(together||follow?11:6)*dt);
    let patient;
    for(const [i,actor] of group.entries()){
      const side=i?1:-1;
      let x=road?(passingLamp?440.8*TS:P.x)+side*.72*TS:
        Math.max(414.9*TS,Math.min(419*TS,P.x+side*.79*TS));
      if(together)x=P.x+(i?.78:.36)*TS;
      else if(brace)x+=((ford.x+daniel.lane+side*.218)*TS-x)*brace;
      if(linen)x=Math.max(414.9*TS,Math.min(east,P.x+.87*TS));
      let y=P.y+(together?(i?.18:.085):linen?-.571:f.step===10?-.68:.73+(.48+side*.035)*brace)*TS;
      // She never leaves this stretch of street with the load, and stands
      // where she is while the child is riding, fighting or otherwise busy.
      if(linen){
        y=Math.max(195.43*TS,Math.min(south,y));
        if(!free&&actor.walkStep===f.step){x=actor.x;y=actor.y}
      }
      // The old left offset put Leo inside the well as the return
      // started. Keep him on the eastern paving until past the rim.
      if(actor===leo&&f.step===12&&f.dawn&&f.age===12&&P.x>=414.75*TS){
        const clearance=1-T.MathUtils.smoothstep(Math.abs(y/TS-205.5),.88,2.45);
        x+=(Math.min(P.x+.68*TS,419*TS)-x)*clearance;
      }
      // Daniel takes the first step. Elena starts to his west, so give
      // him a little space before she crosses into her lane on the right.
      if(rising&&actor===elena&&rising.t<ROAD_RISE+.42){
        x=actor.x;y=actor.y;settled=false;
      }
      if(follow){
        actor.x+=P.x-escortX;
        actor.y+=P.y-escortY;
      }
      // After waiting, walk back into formation instead of jumping there.
      const gap=Math.hypot(actor.x-x,actor.y-y);
      if(actor.walkStep!==f.step||gap>(rising?14:actor.rejoining||linen?8:3)*TS){
        actor.x=x;actor.y=y;actor.walkStep=f.step;actor.rejoining=false;
      }else if(!rising&&gap<.3*TS)actor.rejoining=false;
      else if(linen&&!follow)actor.rejoining=true;
      const gait=(rising?ROAD_LIMP:6)*TS;
      if(rising&&gap>=.3*TS)settled=false;
      if(planting||!gap){
        // Finish planting both boots before the first step.
      }else if(actor.rejoining){
        // Crossing to the other shoulder at the lamp would take Daniel
        // straight through the player. Round the last step at walking speed.
        const ax=actor.x-P.x,ay=actor.y-P.y,bx=x-P.x,by=y-P.y;
        const r=Math.hypot(ax,ay),goal=Math.hypot(bx,by);
        if(r<1.4*TS&&ax*bx+ay*by<.75*r*goal){
          const turn=Math.atan2(ax*by-ay*bx,ax*bx+ay*by);
          const path=Math.abs(goal-r)+Math.max(goal,r)*Math.abs(turn);
          const ease=Math.min(k,gait*dt/path);
          const a=Math.atan2(ay,ax)+turn*ease,radius=r+(goal-r)*ease;
          actor.x=P.x+radius*Math.cos(a);actor.y=P.y+radius*Math.sin(a);
        }else{
          const ease=Math.min(k,gait*dt/gap);
          actor.x+=(x-actor.x)*ease;actor.y+=(y-actor.y)*ease;
        }
      }else{
        actor.x+=(x-actor.x)*k;actor.y+=(y-actor.y)*k;
      }
      // Slide around his shoulder, even if the player stopped in the way.
      if(rising&&!planting&&actor===elena){
        const dx=actor.x-daniel.x,dy=actor.y-daniel.y;
        if(dx*dx+dy*dy<(.48*TS)**2){
          const scale=.48*TS/(Math.hypot(dx,dy)||1);
          actor.x=daniel.x+dx*scale;
          actor.y=daniel.y+dy*scale;
          settled=false;
        }
      }
      const off=lane?Math.hypot(actor.x-x,actor.y-y):0;
      // Share only when both can reach, and the walk runs roughly along the street.
      const sharing=lane&&off<.18*TS&&Math.abs(Math.cos(P.angle)*.549+Math.sin(P.angle)*.836)>.5;
      if(lane&&off<TS){escortFrame=frame;escortX=P.x;escortY=P.y}
      const seat=actor===daniel?1-up:0;
      const rig=person(actor,actor.look,actor.x,actor.y,up<1?(i?.96:0):brace>.05?Math.PI+side*.08:sharing?Math.PI/2-P.angle:null,dt,{
        idleYaw:Math.atan2(P.x-actor.x,P.y-actor.y),height:actor.height,seated:seat,
        splint:actor===daniel,snap:5,pitch:brace*(i?.06:.19)+(i?.14:.12)*(1-up),roll:brace*(i?-.02:.075)});
      if(rig&&seat>0){
        const hip=rig.ch.bones['DEF-thighL'];
        hip.updateWorldMatrix(true,false);
        rig.ch.root.position.y+=(gy(actor.x,actor.y)+.405-hip.matrixWorld.elements[13])*seat;
      }
      if(rig)actor.shownFrame=frame;
      if(rig&&linen){linenSister=rig.ch;linenShare=sharing}
      if(!brace||!rig)continue;
      if(!i){
        patient=rig.ch;
        if(together&&Math.hypot(x-actor.x,y-actor.y)<.1*TS)lampEscort=patient;
        continue;
      }
      if(!patient)continue;
      const helper=rig.ch;
      const hold=brace*clamp((.8-helper.root.position.distanceTo(patient.root.position))/.29,0,1);
      if(hold){
        helper.bones['DEF-upper_armL'].localToWorld(fordWrist.set(0,-.045,.02));
        reach(patient,'R',fordWrist,hold,fordPole.set(.3,.8,1));
        patient.root.localToWorld(fordWrist.set(-.12,.96,-.19));
        reach(helper,'L',fordWrist,hold,fordPole.set(-.6,-.35,1));
      }
    }
    if(together){escortFrame=frame;escortX=P.x;escortY=P.y}
    if(rising&&up===1&&settled)roadRise=null;
  }
  // Reassess just the people already collected for labels, five times a second.
  let nextCourtesy=0;
  function courtEtiquette(t){
    if(!nearPeople.length||t<nextCourtesy&&nextCourtesy-t<.25)return;
    nextCourtesy=t+.2;
    const rank=G.playerOffice();
    for(const c of nearPeople)c.office=G.localOffice(c.actor);
    for(const c of nearPeople){
      const e=c.actor;
      if(!e.npc&&!e.bot&&!e.look?.relation&&e.cross===undefined)continue;
      if(G.net.peers.get(e.id)===e)continue;
      const alarmed=c.range<2.8&&G.fearsHero(e);
      const target=alarmed?'hero':noticeSuperior(c,nearPeople,rank,TS);
      if(c.alarmed!==alarmed)c.superior=null;
      c.alarmed=alarmed;
      if(!target){c.superior=null;continue}
      if(target!==c.superior||t-c.noticedAt>.65||t<c.noticedAt){
        c.superior=target;
        c.saluteAt=t;
      }
      c.noticedAt=t;
    }
  }
  function lampGround(x,z){
    return gy(x*TS,z*TS)+(clearing.visible&&clearing.userData.soleHeight?clearing.userData.soleHeight(x,z):0);
  }
  const doorSpot=new T.Vector3();
  function performDeed(deed,hero){
    if(!deed||!hero)return deedRig.apply(null);
    const kinRig=who=>frameChild?.cast?.some(a=>a.who===who)?chars.get(kin(who,frameChild.kin||1))?.ch:null;
    const ground=gy(G.P.x,G.P.y);
    let at=null;
    if(deed.id==='hang')at=lookPoint.set(440.16,gy(440.5*TS,203.3*TS)+1.99,201.54);
    else if(deed.at)at=lookPoint.set(deed.at.x,gy(deed.at.x*TS,deed.at.y*TS)+deed.at.h,deed.at.y);
    // The kneel clip sets the hips. Settle the lower knee on the soil.
    const kneel=deedKneel(deed,G.gentle);
    if(kneel){
      hero.root.updateWorldMatrix(true,true);
      const low=Math.min(...['L','R'].map(s=>hero.bones['DEF-shin'+s].matrixWorld.elements[13]));
      hero.root.position.y+=kneel*(ground+.056-low);
    }
    if(deed.id==='wick'&&at)hero.root.rotation.y=Math.atan2(at.x-hero.root.position.x,at.z-hero.root.position.z);
    hero.root.updateWorldMatrix(true,true);
    if(deed.work==='kasumi'&&mare?.root.visible){
      mare.root.updateWorldMatrix(true,true);
      at=mare.head.localToWorld(lookPoint.set(0,-.11,.66));
    }
    let aside=null;
    if(deed.id==='invite'){
      const [x,z]=DOORSTEP.aside,[u,v]=DOORSTEP.threshold;
      aside=doorSpot.set(x,gy(x*TS,z*TS),z);at=lookPoint.set(u,gy(u*TS,v*TS),v-.8);
    }
    deedRig.apply(deed,{hero,elias:frameChild?chars.get(elias)?.ch:null,
      mother:kinRig('mother'),father:kinRig('father'),at,ground,aside,surface:doorFloor},G.gentle);
  }
  // Cosmetic state is scoped to this playthrough. No weather spills across slots.
  let coatOwner,wetCoat=0,clay=0,doorGrace=0,belt=0;
  const wetHead=new T.Vector3();
  // Walk the last stretch back to the live street mark on leaving the
  // fitting. No saved coordinates, collision state or player input are moved.
  let fittingExit;
  function people(dt, t, shot) {
    const P = G.P, pl = frameChild?.asElias ? elias.look : look3(P.look, { age:collegeShot?.yearAge?12:collegeShot?.resultAge??G.openingStage?.age??heroAge(P.stats.lostForest), arms: (frameChild && !frameChild.asElias) || G.studio?.hero?.age < 12 ? 0 : 1, cape: schoolWinter(P.stats.lostForest) ? '#54778a' : P.cloak ? (COAT_COLS[P.look.coat] || COAT_COLS.night)[1] : null, blade: ['#c9d2de', '#dfe9f5', '#bfe2ff', '#ffe08a', '#d9b6ff'][Math.min(4, P.blade | 0)] });
    const family=P.stats.lostForest;
    if(family?.seen?.cuffs&&!family.done&&!family.away&&family.step<=21){
      pl.stitch=family.seen.cuffs;
      pl.wool=schoolWinter(family);
    }
    trailTraffic(P,dt,t);
    const witness=G.lampWitness;
    if(markRig?.leaning){
      for(const item of markRig.lean)if(item.bone)item.bone.quaternion.copy(item.rest);
      markRig.leaning=false;
    }
    const busy=G.sceneHandsBusy;
    if(burr)burr.visible=false;
    chapterCast(P,dt,t,witness,busy);
    /* Elias's memory of the night the child arrived: the baby rides inside his coat, swaddled, with the brass bell tied on. */
    babyOn(chars.get(P), !!frameChild?.asElias && !frameChild.noBaby,frameChild?.rock,frameChild?.indoors);
    // Keep the rider attached through ward protection and a forced
    // dismount. The flinch and ward burst already show the impact.
    const blink = !P.riding && !G.gentle && !G.streetPaused && !P.dead && !P.art && !G.burstCine && P.iT > 0 && !G.shadeGrace && Math.floor(t * 14) % 2;
    // Ordinary conversations have no cinematic camera. Turn only the idle
    // rig toward the speaker, leaving movement and aim direction untouched.
    const rideBoard=G.board, bank=rideBoard && !G.gentle ? rideBoard.lean*.22 : 0;
    const listening = G.talkNpc && !G.gentle && !G.cine && !G.cut && !G.photoPose &&
      !P.moving && !P.car && !P.riding && !P.sit && !P.dead && !P.pk && !P.jT &&
      !rideBoard && !G.onBus && !G.swim && !(P.aimT > 0 || P.atkT > 0);
    const classicWorld = !G.eclipseTerrain;
    driveMesh(P, dt);
    if (classicWorld) { raceDraw(P, dt, t); tuneDraw(t); washDraw(dt, t); }
    wpDraw(dt, t);
    if (classicWorld) rampDraw(t);
    chestDraw(dt, t);
    if (classicWorld) { ttDraw(t); heistDraw(dt, t); }
    wbDraw(dt, t); gateDraw(dt, t); drawWest(t);
    if (classicWorld) metroDraw(t);
    konDraw(dt, t); subDraw(dt, t); homeDraw(dt, t); roomDraw(dt, t);
    if (classicWorld) { atmDraw(t); sideDraw(t); monoDraw(); wheelDraw(); balloonDraw(t); }
    starDraw(t); festDraw(dt, t);
    if (classicWorld) { cashDraw(dt, t); busDraw(dt, t); cabDraw(dt, t); heliDraw(dt, t); cruiserDraw(dt, t); }
    pdGhostDraw(dt, t);
    if (classicWorld) tagDraw(t);
    burstDraw(t); puzzleDraw(t); sightDraw(t);
    if (classicWorld) smokeDraw(dt, t);
    windDraw(t); iceDraw(t); shardDraw(P, t); fireworks(dt, t);
    const room=G.indoor&&G.room,practice=room?.L?.house?.drill?room.L.house:null;
    const dawnCup=room?.L?.morningTea?.places&&!room.L.house.people.length&&roomFx.teaSet?.cups[0].wall;
    const cupTime=dawnCup?(G.gentle?1.74:shot?.cupTime||0):0;
    if(dawnCup){
      // Wait for an answer across the table after letting the cup go.
      const wait=T.MathUtils.smoothstep(cupTime,2.04,3.15);
      heroLook.copy(dawnCup.position).add(roomFx.g.position);
      heroLook.y+=.05+.46*wait;
      heroLook.z-=1.7*wait;
    }
    const speaker=practice?practice.people[0]:room?.L?.house?.focus??room?.L?.house?.ack?.person;
    const facing = G.cine || (listening && G.talkNpc) || (speaker&&!P.moving&&{
      x:(room.x+speaker.x)*TS,y:(room.y+speaker.z)*TS
    });
    const home=room?.L?.house;
    const carryPeel=home?.mem.peel===2&&!home.alarm&&!home.drill&&home.people[0]?.name==='Elias';
    const knocking=home?.farewellTime>0;
    // The vault starts where the child knocked, so the cut into it has no jump.
    const atSill=home?.farewellTime!=null;
    const vault=knocking?0:home?.climb||0;
    const knock=home?.farewellTime>0?(home.knockAt??3)-home.farewellTime:G.bridgeKnock;
    const landing=G.windowLanding,claw=G.clawBeat;
    const drop=landing?sillFall(landing.t):1;
    const over=vault*vault*(3-2*vault);
    const rise=Math.min(1,vault/.56);
    const windowLift=.88*rise*rise*(3-2*rise)+.075*Math.sin(vault*Math.PI);
    const bikeOn = !!(P.car && (P.car.bike || P.car.boat || P.car.cart)), F = foc();
    /* mounting and dismounting: u runs 0 (standing at her near side) to 1 (in the saddle) */
    const Mo=P.mount, mk=Mo?Math.min(1,Mo.t/Mo.d):1, mu=Mo?(Mo.up?mk:1-mk):(P.riding?1:0), sideK=Mo?1-(mu*mu*(3-2*mu)):0;
    const sideX=Mo?Math.cos(rideYaw)*.62*TS*sideK:0, sideY=Mo?-Math.sin(rideYaw)*.62*TS*sideK:0;
    const fromX=atSill?(room.x+sill.x)*TS:F.x,fromY=atSill?(room.y+sill.z)*TS:F.y;
    const heroX=(vault?fromX+((room.x+10)*TS-fromX)*Math.min(1,over*2):fromX)+sideX;
    const heroY=(vault?fromY+((room.y-.43)*TS-fromY)*over:fromY)+sideY-(1-drop)*1.24*TS;
    const cl01=x=>Math.max(0,Math.min(1,x)), mUp=cl01((mu-.22)/.6);
    const seatedMount=mUp*mUp*(3-2*mUp),baseLift=.82;
    const mLift=P.riding ? baseLift*seatedMount+
      (Mo ? .26*Math.sin(Math.PI*cl01((mu-.12)/.72)) : 0)+
      (mu>.95&&mount?.kind==='elk' ? mount.spine.position.y*.52 : 0) : 0;
    const hunt=G.hunt, cedar=hunt?.vault||0;
    const danger=hunt?.ph;
    const miss=hunt?.miss;
    // Arms stay up through the blow, and come up again only if a cut is next.
    const guard12=miss?Math.max(1-T.MathUtils.smoothstep(hunt.t,0,.45),.6*miss.jolt,hunt.cutNext?T.MathUtils.smoothstep(hunt.t,1.6,MISS.end):0):0;
    const recoil=danger==='sever'?Math.max(0,1-hunt.t/.83):0;
    const brace=danger==='cut'||danger==='sever'||danger==='rise'||danger==='down';
    const equipped=G.gear||{};
    const opening=P.stats.lostForest;
    const inspecting=G.inspect;
    const atBell=opening?.step===1&&opening.line!=null&&!opening.interlude;
    const bladeShot=busy?G.bladeScene:G.bracingBlade?{work:'shadeGrip',beat:2}:null;
    const firstBlade=bladeShot?.work==='carry'?null:bladeShot;
    const wep=bladeShot?'blade':busy?'fist':P.wep||'blade';
    const gun={pistol:1,smg:2,shotgun:2,rifle:2}[wep]||0;
    const speaking=collegeShot?.action==='wardVisit';
    if(wardWater)wardWater.jug.visible=false;
    if(streetBasket)streetBasket.basket.visible=false;
    if(rinsePail)rinsePail.visible=false;
    const toRail=opening?.step===5&&carryingPail(opening)&&!P.mount&&!shot?.rail;
    if(teaGift)teaGift.flask.visible=teaGift.peg.visible=false;
    const toLamp=opening?.step===4&&opening.edition===1&&!P.mount;
    const cup=opening&&cupFlask(opening),toCup=cup==='hand'&&!P.mount;
    const carryingWater=opening?.dawn&&opening.campaign&&(opening.step===12||toRail||toLamp||toCup)&&opening.age===12&&
      !opening.done&&!opening.away&&!opening.interlude&&opening.line==null&&
      !G.indoor&&handsFree(P);
    // Leave the selected weapon alone. Only clear the hand meshes while
    // resting, inspecting the cottage or reaching down to a companion.
    const atHearth=!!G.teaWalk||G.springWalk||home?.quietRug||shot?.id==='wayside-offering'||collegeShot?.id==='shore-rise';
    if(coatOwner!==opening){coatOwner=opening;wetCoat=clay=doorGrace=belt=0}
    // Start on the approach, with a little grace on exit. Don't hide an
    // active blow or the weapon needed by a lesson or scripted encounter.
    const friendly=opening?.campaign&&!G.boss&&!G.hunt&&!G.storm&&!practice;
    doorGrace=friendly&&(room||doorway||wayhut?.repaired&&housePad&&
      Math.abs(P.x/TS-housePad.x)<2.1&&Math.abs(P.y/TS-housePad.z)<1.6)?.38:Math.max(0,doorGrace-dt);
    const courteous=friendly&&doorGrace>0&&!bladeShot&&!(P.atkT>0)&&!P.art&&!G.fieldGuard;
    const holster=courteous&&!P.riding&&!P.car&&!P.pk&&!P.swim&&!(P.dashT>0);
    const draw=!busy&&!shot&&!G.sleep&&!G.restShot&&!P.sit&&wep==='blade'&&
      (opening?.away||opening?.step>=3)&&!P.dead&&!G.gentle&&!knocking&&!carryingWater;
    if(!draw||!friendly||P.atkT>0||P.art||G.fieldGuard)belt=holster?1:0;
    else belt=clamp(belt+dt*(holster?2.95:-2.45),0,1);
    const stow=belt>=.5||knocking||atHearth||carryingWater||linenShare||speaking||!!lampEscort||P.workout||rideBoard||G.swim||P.dead||(P.car&&!gun)||(P.pk&&P.pk.mode!=='roof')||
      (P.riding&&!(P.stats.mounts||[]).includes('horse'))||P.sit||G.fishing;
    const firstToll=atBell&&opening.line===2;
    /* the helm sits back on the seat, not on the bow */
    const cartOn=!!(P.car&&P.car.cart&&drv), seat=bikeOn&&drv&&(P.car.boat||cartOn)?(drv.m.userData.seat||0)*TS:0, helm=seat?drv.m.rotation.y:0;
    // Let the catch animation rise to the jar close-up even when the player
    // approached crouched. Keep their actual stance for the return to play.
    const naming=shot?.action==='jarSong';
    const catchingJar=frameChild?.jar?.t>=0;
    const counter=shot?.id==='cine-counter'?shot:null;
    const rocking=frameChild?.asElias&&!frameChild.noBaby&&!frameChild.indoors?frameChild.rock:0;
    const allowStance=!rocking&&!cedar&&!brace&&danger!=='roll'&&danger!=='bridge'&&!catchingJar&&!naming&&!claw&&!witness;
    const jarCrouch=catchingJar && frameChild.jar.t<2.02 && (P.stance||frameChild.jar.t>.1);
    if(api._jar?.userData.leaning){
      const U=api._jar.userData;
      for(const entry of U.leanBones)if(entry.bone)entry.bone.quaternion.copy(entry.q);
      U.leaning=false;
    } /* take last frame's lean off the spine before the clip is laid over it */
    // Scratches and tricks kneel to the animal below. Other care keeps the reach.
    const touch=touchingPet&&!careActions.has(touchingPet.reaction)&&!facing&&!G.cut&&!G.cine&&!P.sit&&P.stance!=='crawl'?touchingPet:null;
    // A restored pull still has the cord, but no saved heading. Face
    // the window only while holding the wrist shot between pulls.
    const quietCord=shot?.quietCord!=null;
    const waitingAtLamp=quietCord||!G.birchSignal&&G.waitingAtLamp;
    const turnHome=witness?.turn||0;
    const art=!stow&&!busy&&wep==='blade'&&P.art||null;
    // Block the discovery on the dry edge, including a reload from the
    // second line. Never move the saved player or change their real stance.
    const ferry=collegeShot?.action==='ferry';
    const stitches=collegeShot?.action==='stitches';
    const holdingCloth=stitches&&collegeShot.gesture;
    let clothLook;
    if(holdingCloth){
      collegeShot.clothBeat=branchGesture(collegeShot.elapsed,G.gentle);
      const glance=G.gentle?0:T.MathUtils.smoothstep(collegeShot.elapsed,3.28,4.23);
      const bearing=branchFace+(shoreFace-branchFace)*glance;
      clothLook=heroLook.set(branchMark.x+Math.cos(bearing)*.55,
        (marker?.tree.position.y??gy(P.x,P.y))+.93+.13*glance,branchMark.z+Math.sin(bearing)*.55);
    }
    const bundleAim=shot?.spread&&bundleLook(shot);
    const bandaging=collegeShot?.action==='splint';
    const deed=G.deed;
    const cartScene=collegeShot?.action==='cart';
    // Shorter legs need the front edge of the step. Keep the saved
    // landmark fixed and move only the seated rig toward the lip.
    const act=frameChild?.act,actSpot=act?choiceSpot(act,frameChild):null;
    actAim=actSpot&&act.w>.3?actSpot.look:null;
    let laceHero;
    if(collegeShot?.action==='lace'&&lampLace&&frameChild?.lace){
      const s=advanceLace(frameChild.lace,collegeShot.step,dt,G.gentle,collegeShot);
      const action=performLace(lampLace,s,person,P,pl,elias,dt,TS,lampGround,G.gentle);
      lampHand=action.keeper.bones['DEF-handL'];
      laceHero=action.hero;
    }else if(lampLace&&frameChild?.laced&&frameChild.lace?.p!=null&&!frameChild.flint&&!frameChild.lace.done){
      const s=advanceLace(frameChild.lace,3,dt,G.gentle);
      s.left||=P.moving||Math.hypot(P.x/TS-s.child.x,P.y/TS-s.child.y)>.05;
      const action=performLace(lampLace,s,person,P,pl,elias,dt,TS,lampGround,G.gentle,s.left?chars.get(P):null);
      lampHand=action.keeper.bones['DEF-handL'];
      if(!s.left)laceHero=action.hero;
    }
    if(sleeper.path&&!G.sleep)endSleep(sleeper);
    const petted=care.entry,petPose=petted?.pose;
    const careWeight=stepCare(care,G.streetPaused?0:dt,petted&&{
      moving:P.moving,gentle:G.gentle,distance:Math.hypot(petPose.x-P.x/TS,petPose.z-P.y/TS),
      askew:Math.atan2(P.x/TS-petPose.x,P.y/TS-petPose.z)-(careRig?.outer.rotation.y||0),
      blocked:!careRig?.outer.visible||!!(G.sleep||G.touch||G.cut||G.cine||G.talkNpc||stagedCare(shot)||stagedCare(collegeShot)||deed||busy||porch?.on||
        P.dead||P.car||P.riding||P.pk||P.swim||P.sit||rideBoard||P.atkT>0||P.aimT>0||P.art||P.dashT>0||P.jT>0||P.stance==='crawl'||
        G.roadRing?.joined&&!G.roadRing.done||carryingWater||linenShare||carryPeel||practice||firstToll||firstBlade||
        rocking||catchingJar||frameChild?.asElias||witness||claw||knocking||vault||cedar||brace||quietCord||G.birchSignal||waitingAtLamp)
    });
    const careYaw=care.entry&&!care.cancelled?Math.atan2(petPose.x-P.x/TS,petPose.z-P.y/TS):null;
    let returning;
    if(fittingExit&&(!collegeShot?.arlen||collegeShot.table||G.gentle)){
      const a=fittingExit,dx=P.x/TS-a.x,dz=P.y/TS-a.z,d=Math.hypot(dx,dz);
      if(collegeShot||G.indoor||G.gentle||G.touch||G.cine||!family||family!==a.owner||family.away||
        P.dead||P.pk||P.riding||P.sit||P.atkT>0||P.art||P.dashT>0||P.jT>0||d>2.65||d<.015){
        fittingExit=null;
      }else{
        // Yield quickly if the player has already taken the stick.
        a.time+=Math.min(.05,dt);
        const speed=P.moving?Math.max(3,d*10):Math.min(2.15,a.time*11,d*7+.23);
        const k=Math.min(1,speed*Math.min(.05,dt)/d);
        a.x+=dx*k;a.z+=dz*k;
        returning=person(P,pl,a.x*TS,a.z*TS,Math.atan2(dx,dz),dt,{
          unarmedScene:true,weapon:'fist',snap:10,always:true});
        if(a.time>1.65)fittingExit=null;
      }
    }
    const me = returning?returning:G.touch?person(P,pl,P.x,P.y,Math.atan2(Math.cos(P.angle),Math.sin(P.angle)),dt,{
      unarmedScene:true,weapon:'fist',snap:14,seated:G.touch.kind==='seat'?G.touch.weight||0:false,
      still:!P.moving&&(G.touch.kind==='seat'||G.touch.kind==='lean'),air:G.touch.kind==='vault'&&G.touch.u>.25&&G.touch.u<.8,
      jumpPhase:G.touch.u||0,rainshade:false,
      kneel:G.touch.kind==='tribute'&&(G.gentle?+(G.touch.t>=G.touch.walk):G.touch.weight||0)
    }):G.sleep?performSleep(sleeper,person,chars.get(P),P,pl,G.sleep,dt,TS,gy):laceHero?laceHero:
      collegeShot?.aisle&&G.room?person(P,pl,(G.room.x+collegeShot.aisle.hero.x)*TS,
        (G.room.y+collegeShot.aisle.hero.z)*TS,collegeShot.aisle.hero.yaw,dt,{
          house:true,always:true,still:true,snap:36,unarmedScene:true,weapon:'fist',
          jog:collegeShot.aisle.hero.speed*.8/PS/(1-(18-pl.age)*.019)/1.39}):
      collegeShot?.linen&&G.room&&roomFx?.g.userData.linenBasket?
      performLinen(collegeShot,roomFx,person,P,pl,houseCast,dt,TS,G.gentle):
      collegeShot?.action==='stoolWedge'&&roomFx?
      performWedge(collegeShot,roomFx,person,P,pl,elias,dt,TS):
      shot?.spread?person(P,pl,P.x,P.y,0,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',weaponStep:shot.bundle==='bell'?0:3,
      look:heroLook.set(P.x/TS+bundleAim.x,gy(P.x,P.y)+bundleAim.y,P.y/TS+bundleAim.z)
    }):collegeShot?.action==='fourthDoor'?person(P,pl,collegeShot.x*TS,collegeShot.z*TS,collegeShot.face,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',jog:collegeShot.speed*.8/PS,
      look:heroLook.set(440.91+collegeShot.listen*1.3,gy(P.x,P.y)+1.12,201.38+collegeShot.listen*1.72)
    }):shot?.boarding?person(P,pl,P.x+shot.hx*TS,P.y+shot.hz*TS,shot.rideYaw,dt,{
      snap:40,still:true,ride:true,unarmedScene:true,weapon:'fist',jog:shot.move/PS,
      aerial:shot.lift>.73?'ride':shot.lift>0?'mount':null,
      lift:baseLift*shot.lift+.17*Math.sin(Math.PI*shot.lift)
    }):shot?.meeting?person(P,pl,P.x+.042*shot.palm*TS,P.y,2.1-.55*shot.turn,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',
      look:heroLook.set(P.x/TS+.54+1.4*shot.turn,gy(P.x,P.y)+.86-.33*shot.palm+.21*shot.turn,P.y/TS-.21+.58*shot.turn)
    }):collegeShot?.action==='rideEnd'?person(P,pl,P.x,P.y,1.43,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',
      look:heroLook.set(P.x/TS+1.8,gy(P.x,P.y)+2.26,P.y/TS+.48)
    }):collegeShot?.action==='homecoming'?person(P,pl,P.x+.10*TS,P.y+.14*TS,.42,dt,{
      snap:40,still:true,seated:true,unarmedScene:true,weapon:'fist',
      look:recallGaze(heroLook,collegeShot,true,P.x/TS,gy(P.x,P.y),P.y/TS)
    }):shot?.action==='comeHome'?person(P,pl,444.25*TS,205.56*TS,Math.PI/2,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',
      look:heroLook.set(shot.x-.74,gy(shot.x*TS,shot.z*TS)+1.14,shot.z)
    }):shot?.drinkAt?walkDrink(P,pl,dt,shot):shot?.action==='answer'?person(P,pl,P.x,P.y,shot.face,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',talk:!shot.still&&shot.elapsed<1.6,
      look:shot.gaze==='wrist'?heroLook.set(P.x/TS-.19,gy(P.x,P.y)+.76,P.y/TS+.19):
        heroLook.set(439.5,gy(439.5*TS,210.5*TS)+3.2,210.5)
    }):shot?.action==='wash'?person(P,pl,shot.firstFrost?P.x:442.42*TS,shot.firstFrost?P.y:213.2*TS,Math.PI/2,dt,{
      snap:40,still:true,unarmedScene:true,weapon:'fist',pitch:.18,
      look:heroLook.set(443.18,gy(443.4*TS,213.2*TS)+.37,213.31)
    }):speaking?person(P,pl,P.x,P.y,Math.atan2(collegeShot.side*.96,-.16),dt,{
      snap:40,still:true,listening:true,unarmedScene:true,weapon:'fist',
      look:heroLook.set(P.x/TS+collegeShot.side*.96,gy(P.x,P.y)+houseCast[collegeShot.speaker].height,P.y/TS-.16)
    }):collegeShot?.action==='admission'?
      admission.play(collegeShot,P,pl,dt):
      collegeShot?.action==='supper'?
      performSupper(collegeShot,roomFx,person,P,pl,houseCast,dt,TS,G.gentle):
      collegeShot?.action==='winterCare'?
      performCare(collegeShot,roomFx,person,P,pl,houseCast,dt,TS,G.gentle):
      collegeShot?.action==='arrival'?wardArrival.play(collegeShot,P,pl,dt):
      cartScene?walkWest(P,pl,dt,collegeShot):
      collegeShot?.action==='steady'?steadyDaniel(P,pl,dt,collegeShot):bandaging?tendDaniel(P,pl,dt,collegeShot):person(P, pl, ferry?shoreMark.x*TS:stitches?branchMark.x*TS:heroX+Math.sin(helm)*seat, ferry?shoreMark.z*TS:stitches?branchMark.z*TS:heroY+Math.cos(helm)*seat, careYaw!=null?careYaw:counter&&!P.moving?counter.face:lampEscort&&!P.moving?Math.PI:ferry?shoreYaw:stitches?(collegeShot.gesture?T.MathUtils.lerp(Math.PI/2-branchFace,Math.PI/2-shoreFace,collegeShot.clothBeat.turn):2.35):art?Math.PI/2-art.a:firstBlade?Math.PI:Mo&&mu<.95?rideYaw-Math.PI/2*Math.min(1,Math.max(0,(.92-mu)/.24)):witness?Math.PI-1.34*turnHome:waitingAtLamp?Math.atan2(440.5-P.x/TS,202.1-P.y/TS):knocking||vault||cedar||brace?Math.PI:G.started ? (touch?Math.atan2(touch.pose.x-P.x/TS,touch.pose.z-P.y/TS):facing && !P.car ? Math.atan2(facing.x - F.x, facing.y - F.y) : rideBoard ? Math.PI + .72 - rideBoard.head + (rideBoard.trick && rideBoard.trick.k === 'spin' ? rideBoard.trick.u * Math.PI * 3 : 0) : Math.PI / 2 - P.angle) : Math.atan2(camera.position.x - F.x / TS, camera.position.z - F.y / TS) + 0.3, dt, {
      // In the Choir films the hero watches the bell while other voices speak.
      hands:G.cut?.cast&&!G.gentle?true:undefined,
      look:G.cut?.cast&&!G.cut.talk?heroLook.set(G.cut.B.x/TS,gy(G.cut.B.x,G.cut.B.y-2*TS)+2.6,G.cut.B.y/TS-2):collegeShot?.id==='crossing-farewell'&&frameChild?.cast?.length?heroLook.set(frameChild.cast[0].x,gy(P.x,P.y)+.96,frameChild.cast[0].y):
        careYaw!=null?heroLook.set(petPose.x,gy(P.x,P.y)+.42,petPose.z):porch?.on?porch.gaze(heroLook,true,P.x/TS,gy(P.x,P.y),P.y/TS):
        G.teaWalk?heroLook.set(439.5,gy(P.x,P.y)+.69,210.98):G.branchWalk?heroLook.set(462.23,(marker?.tree.position.y??gy(P.x,P.y))+1.12,209.64):G.shoreWalk?heroLook.set(473.14,gy(P.x,P.y)+.1,217.335):collegeShot?.action==='packWalk'?null:G.springWalk?heroLook.set(443.18,gy(P.x,P.y)+.3,213.2):knocking?heroLook.set(room.x+sill.x,roomY(room)+sill.top,room.y):shot?.action==='welcomeHome'&&frameChild?.elias?
        heroLook.set(frameChild.elias.x,gy(P.x,P.y)+1.36,frameChild.elias.y):
        shot?.action==='nightTale'&&frameChild?.elias?
        heroLook.set(frameChild.elias.x,gy(P.x,P.y)+.74+1.03*T.MathUtils.smoothstep(shot.lift,0,1),frameChild.elias.y):
        dawnCup?heroLook:counter?heroLook.set(P.x/TS+1.5*Math.sin(counter.face),gy(P.x,P.y)+1.92,P.y/TS+1.5*Math.cos(counter.face)):rocking?heroLook.set(P.x/TS+.32*Math.cos(P.angle),gy(P.x,P.y)+.5,P.y/TS+.32*Math.sin(P.angle)):ferry?heroLook.set(473.28,.29,217.315):holdingCloth?clothLook:stitches?heroLook.set(462.23,marker?.tree.position.y+1.12,209.64):frameChild?.indoors&&frameChild.asElias?heroLook.set(P.x/TS-.35,gy(P.x,P.y)+.68,P.y/TS-.08):
        brace?heroLook.set(P.x/TS,gy(P.x,P.y)+(danger==='rise'?2.8:danger==='cut'?1.68-.96*cl01(hunt.t):miss?1.5-.5*miss.kneel:.35),P.y/TS-1.65):
        firstBlade?heroLook.set(P.x/TS,gy(P.x,P.y)+(firstBlade.work==='shadeGrip'?1.88:.44),P.y/TS-1.25):
        quietCord?heroLook.set(P.x/TS+.08,gy(P.x,P.y)+1.4-.86*shot.quietCord,P.y/TS-.77):
        witness?heroLook.set(P.x/TS+.08+(witness.dx-.08)*witness.notice,
          gy(P.x,P.y)+.54+(houseCast[witness.name].height-.54)*witness.notice,
          P.y/TS-.77+(.77+witness.dz)*witness.notice):
        claw?heroLook.set(P.x/TS+(claw.t<3.82?.72:.13),gy(P.x,P.y)+(claw.t<4.59?.48:1.18),P.y/TS-.91):
        shot?.action==='burr'&&frameChild?.elias?heroLook.set(frameChild.elias.x,gy(P.x,P.y)+.72-.29*shot.pick,frameChild.elias.y):
        naming?heroLook.set(P.x/TS+Math.cos(P.angle)*.86,gy(P.x,P.y)+.14+.11*shot.listen,P.y/TS+Math.sin(P.angle)*.86):
        catchingJar?(frameChild.jar.t>2.7&&frameChild.jar.t<(frameChild.jar.dur||9)-.5&&api._jar?heroLook.set(P.x/TS+(api._jar.position.x-P.x/TS)*5,api._jar.position.y+.05,P.y/TS+(api._jar.position.z-P.y/TS)*5):null):facing&&!P.car&&!G.cine?heroLook.set(facing.x/TS,gy(facing.x,facing.y)+1.5*PS,facing.y/TS):!P.car&&!P.moving&&!G.cine&&!G.cut?passerby(F.x/TS,F.y/TS):null,
      aerial:P.dead?null:Mo&&mu>.14&&mu<=.72?'mount':(P.riding&&mu>.72)||(P.pk&&P.pk.mode==='fly'&&!P.pk.heli&&!P.pk.plane)?'ride':P.pk?.rock&&P.pk.top?null:P.pk?({glide:'hang',zip:'hang',plunge:'dive',climb:'climb'})[P.pk.mode]||null:null,
      boxing:wep==='fist'&&!busy&&!P.stance&&!(P.dashT>0)&&(G.roadRing?.joined&&!G.roadRing.done||G.fieldGuard),
      art, weapon:stow||careYaw!=null?'fist':wep,weaponStep:opening?.away?3:atBell?0:opening?.step,unarmedScene:careYaw!=null||porch?.on||knocking||atHearth||carryingWater||linenShare||busy&&!bladeShot,
      listening:listening||!!speaker, skating:rideBoard, rainshade:equipped.umbrella&&careYaw==null, dash:P.dashT>0&&!P.car&&!P.riding&&!rideBoard, grip:!!(P.car&&(P.car.bike||P.car.cart||P.car.boat&&!P.car.skiff)), seated:cartOn||(P.sit?.settle??!!P.sit),
      chore:counter&&!P.moving?{work:'echoCounter',beat:counter.counterTime,arm:counter.arm}:cedar?{work:'cedar',beat:cedar}:brace?{work:'hunterGuard',beat:danger==='rise'?cl01((hunt.t-1.4)*1.45):miss?guard12:danger==='cut'?1:-recoil}:firstBlade?firstBlade:quietCord?{work:'keepThread',beat:0,pull:shot.pull}:witness?{work:'keepThread',beat:witness.t}:claw?{work:'breakGrip',beat:claw.t}:vault?{work:'sillBrace',beat:vault}:knock!=null?{work:'knock',beat:knock}:touch?{work:'petReach',beat:2.4-touch.response}:(G.birchSignal||waitingAtLamp)?{work:'birchPull',beat:G.birchSignal?.t??.55}:frameChild?.asElias&&!frameChild.noBaby?{work:'cradle',beat:frameChild.hearth?.visibleTime??t,hearth:frameChild.hearth,rock:frameChild.rock,sheltered:frameChild.indoors,toss:frameChild.toss}:frameChild?.asElias&&frameChild.toss!=null?{work:'toss',beat:t,toss:frameChild.toss}:frameChild?.jar?{work:'jar',beat:t,wave:frameChild.waveHome>1.8}:firstToll?tollPose:practice?{work:'pullLine',beat:practice.pullAt==null?-1:practice.time-practice.pullAt}:carryPeel?{work:'carryPeel',beat:t}:null,
      examiningFish:opening?.interlude&&opening.dialogueStop==='waking'&&opening.line!=null,
      kneel:deedKneel(deed,G.gentle),
      brace:landing&&drop===1?{absorb:sillWeight(landing.t)}:miss,heed:G.cut?.cast&&G.cut.ring&&!G.gentle?{glance:0,flinch:Math.sin(Math.PI*Math.min(1,G.cut.t/.9))}:hunt?.heed,air: cedar>.24||!!vault || drop<1 || P.jT>0 && !P.dead && !P.car && !P.riding && !P.pk && !rideBoard && !G.onBus,
      jumpPhase: cedar?cl01((cedar-.24)/.76):drop<1?.59+.41*drop:vault?.08+.59*vault:P.jT>0 && P.jD>0 ? clamp(1-P.jT/P.jD) : 0,
      down: P.dead, settle: ferry&&!G.gentle&&G.shoreSurvey, lift: ferry?.075:P.riding ? mLift : cartOn ? .86 : bikeOn ? (drv && drv.bikeY || 0.3) : P.sit ? 0 : (cedar?hunt.lift/PS:P.jz||0) + (rideBoard ? .128+.075*rideBoard.manual : 0)+(wreck?.visible&&!G.indoor&&G.shoreSurvey?shoreLift(P.x/TS,P.y/TS):0), crouch: ferry || !!touch || frameChild?.atStones || (!!Mo&&mu<=.14) || !!jarCrouch || bikeOn && !cartOn || !!(rideBoard && rideBoard.air) || !!(P.workout && P.workout.down) || (careYaw==null&&!knocking&&allowStance&&P.stance === 'crouch'), crawl: !knocking&&!ferry&&!stitches&&allowStance&&P.stance === 'crawl', pick: P.pickAt && !P.dead ? Math.min(1, (performance.now() - P.pickAt) / 800) : 0, pickAt: P.pickAt ? pickPt.set(P.pickX / TS, 0, P.pickY / TS) : null, jog: room?.L?.morningTea&&shot?.pace ? shot.pace/PS*.8/(1-(18-pl.age)*.019)/1.39 : P.workout && P.workout.k === 'run' ? 1.5 + (P.workout.pace || 0) * 3.5 : 0, roll: bikeOn && drv ? drv.roll||0 : rideBoard ? -.24*rideBoard.manual : 0, pitch: cedar?.27*Math.sin(cedar*Math.PI):brace?-.12*recoil:vault ? -.33*Math.sin(vault*Math.PI) : bikeOn ? (cartOn ? 0 : 0.18) : rideBoard ? bank*.55 + rideBoard.settle*.08 : 0, alt: vault ? windowLift : drop<1 ? 1.26*(1-drop*drop) : P.pk ? P.pk.alt + (P.pk.mode === 'fly' ? 0.35 : 0) : G.swim ? -(P.moving ? 0.5 : 1.36) * PS : cartOn ? -.246 : P.sit ? (P.sit.step ? (frameChild?.stepLesson ? 0 : STEP_SIT) : -.2) : 0, swim: G.swim, ride: P.riding || !!(P.pk && P.pk.mode === 'fly'), still: holdingCloth || !!G.teaWalk?.reach || !!room?.L?.morningTea&&!shot?.pace || shot?.id==="wayside-offering" || knocking || !!landing || quietCord || !!P.sit || !!P.car || !!G.onBus || P.riding || P.dead || !!rideBoard || !!(P.pk && P.pk.mode === 'fly'), snap: careYaw!=null?9:counter?1000:holdingCloth || knocking || bikeOn || witness || claw ? 40 : rideBoard ? (rideBoard.trick && rideBoard.trick.k === 'spin' ? 1000 : 10) : 16, hide: shot?.bannerView || (!!inspecting && inspecting!=='carving' && !firstToll) || !!G.watchman || blink || (!!P.car && !bikeOn) || !!G.onBus, dance: G.photoPose === 'dance' || !!G.dancing, talk: G.photoPose === 'talk' || !!P.cutTalk || !!(claw&&(claw.t<1.59||claw.t>4.33&&claw.t<5.24)), cast: (!!G.casting && !P.riding) || !!G.burstCine || G.photoPose === 'cast' || !!(P.pk && P.pk.mode === 'zip') });
    if(belt>0&&belt<1&&me?.ch?.bones?.['DEF-hips']){
      const ch=me.ch,hips=ch.bones['DEF-hips'],q=ch.root.quaternion;
      const weight=Math.sin(Math.PI*belt);
      fordWrist.set(.26,.12,.24).multiplyScalar(ch.root.scale.y).applyQuaternion(q);
      fordWrist.add(hips.getWorldPosition(fordPole));
      reach(ch,'R',fordWrist,weight,fordPole.set(-1,-.5,.15).applyQuaternion(q));
    }
    if(careWeight>0&&me){
      // Choose the hand nearest the camera once. Don't swap hands if the
      // player turns the camera during a scratch.
      if(!care.hand){
        const yaw=cam.yaw+careArc*careLens;
        care.hand=(petPose.x-P.x/TS)*Math.cos(yaw)-(petPose.z-P.y/TS)*Math.sin(yaw)>0?'R':'L';
      }
      careReach(me.ch,careRig.cr,care,careWeight,2.4-petted.response,G.gentle,
        G.indoor?null:(x,z)=>gy(x*TS,z*TS));
    }
    if(G.sleep||sleeper.cloth?.parent)coverlet(scene,sleeper,G.sleep);
    if(collegeShot?.action==='homecoming'&&me&&lessonStep?.visible&&chars.get(elias)){
      (reunion??=makeReunion(boardProp)).apply(collegeShot,me.ch,chars.get(elias).ch);
    }
    if(collegeShot?.action==='fourthDoor'&&collegeShot.touch&&collegeShot.latch&&me){
      holdAt(me.ch,'R',collegeShot.latch,latchGrip,latchPole,collegeShot.touch,.46);
    }
    if(actSpot&&me)choiceHands(me.ch,act,actSpot.hand);
    if(porch?.on&&me&&porchKeeper&&lessonStep?.visible)porch.apply(me.ch,porchKeeper.ch,lessonStep.position.y+.33);
    if(collegeShot?.linen&&roomFx?.g.userData.deskLace)roomFx.g.userData.deskLace.visible=false;
    if(collegeShot?.aisle?.desk&&roomFx&&me){
      const m=collegeShot.aisle,{deskLace,footrest}=roomFx.g.userData;
      if(deskLace){
        deskLace.visible=true;deskLace.position.set(m.x,m.y,m.z);
        if(m.take)holdAt(me.ch,'R',fordWrist.set(G.room.x+m.x-.066,roomY(G.room)+m.y,G.room.y+m.z),
          laceTake,fordPole.set(-.2,-1,.5),m.take,.58);
      }
      if(footrest)footrest.position.x=10.24-.54*m.nudge;
    }
    if(collegeShot?.arlen&&!collegeShot.table&&!G.gentle&&me){
      const pos=me.ch.root.position;
      fittingExit??={};fittingExit.x=pos.x;fittingExit.z=pos.z;fittingExit.time=0;fittingExit.owner=family;
    }
    if(deed||deedRig?.root.visible){
      deedRig??=makeDeeds(scene);
      deedRig.root.visible=!!deed;
      performDeed(deed,me?.ch);
    }
    const keepsakeMotion=opening?.line!=null&&sceneDialog()?.carving;
    if(keepsakeMotion&&me?.ch){
      carving??=makeCarving(scene);
      carving.pose(me.ch,keepsakeMotion,carvingSeconds(keepsakeMotion),G.gentle);
    }else if(carving?.root.visible)carving.root.visible=false;
    if(knocking&&me)sillHands(me.ch,{x:room.x,y:roomY(room),z:room.y},home.knockAt==null?null:home.knockAt-home.farewellTime,G.gentle,home.replySpan!=null);
    if(shot?.spread&&me)(api._bundle??=carryBundle(scene)).show(me.ch,shot,heroLook.set(G.P.x/TS,doorFloor(G.P.x/TS,G.P.y/TS),G.P.y/TS));
    else if(collegeShot?.action==='packWalk'&&collegeShot.bench){
      (api._bundle??=carryBundle(scene)).layOut(heroLook.set(packMark.x,gy(packMark.x*TS,packMark.z*TS),packMark.z));
    }else api._bundle?.hide();
    if(frameChild?.tea?.cord&&frameChild.indoors&&roomFx?.teaSet&&me){
      const keeper=chars.get(elias)?.ch;
      if(keeper)teaCord(roomFx.teaSet,keeper,me.ch,frameChild.tea.cord);
    }
    if(rocking&&me?.ch.gear.baby?.visible){
      // The bundle rides the chest bone. Follow its changing angle even
      // on a slope, supporting the neck and feet from opposite sides.
      const blanket=me.ch.gear.baby,press=T.MathUtils.smoothstep(rocking,0,.72);
      if(frameChild.cast?.length){
        supportWrap(me.ch,blanket,press);
      }else{
        reach(me.ch,'L',blanket.localToWorld(fordWrist.set(-.049,-.018,.099)),press,fordPole.set(-.1,-1,0));
        reach(me.ch,'R',blanket.localToWorld(fordWrist.set(.058,-.093,.084)),press,fordPole.set(.1,-1,0));
      }
    }
    if(cedar&&me){
      // Plant, push, then let the trailing hand slide off the broken bark.
      const x=ROAD.trunk[0],z=ROAD.trunk[1]-1.15,y=hRaw(x,z)+.73;
      const press=T.MathUtils.smoothstep(cedar,.12,.32);
      reach(me.ch,'R',fordWrist.set(x+.17,y-.03,z+.1),press*(1-T.MathUtils.smoothstep(cedar,.41,.6)),fordPole.set(.55,.3,.3));
      reach(me.ch,'L',fordWrist.set(x-.18,y,z+.075),press*(1-T.MathUtils.smoothstep(cedar,.49,.67)),fordPole.set(-.55,.3,.3));
    }
    if(G.teaWalk&&me){
      teaGift??=waysideTea(scene);
      if(waysidePost)teaGift.showPeg(waysidePost);
      if(waysidePost&&G.teaWalk.reach>.24)teaGift.hang(me.ch,waysidePost,G.teaWalk.reach);
      else teaGift.walk(me.ch,false);
    }else if(carryingWater&&me&&(toLamp||toCup)){
      teaGift??=waysideTea(scene);
      teaGift.walk(me.ch,G.gentle);
      if(waysidePost?.visible)teaGift.showPeg(waysidePost);
    }else if(carryingWater&&me&&toRail)walkPail(me.ch);
    else if(carryingWater&&me){
      wardWater??=walkingPitcher(scene);
      wardWater.carry(me.ch,G.gentle);
    }
    if(linenSister&&!G.indoor){
      streetBasket??=walkingBasket(scene);
      streetBasket.carry(linenSister,linenShare&&me?me.ch:null,dt,frame,G.gentle);
    }
    if(room?.L?.morningTea){
      teaGift??=waysideTea(scene);
      const giver=room.L.house.people.length?chars.get(lily)?.ch:null;
      teaGift.table(roomFx.g.position,giver,G.gentle?2:shot?.elapsed||0);
      const hand=shot?.approach?shot.hand:1;
      if(me&&dawnCup&&hand>0)teaGift.rim(roomFx.g.position,me.ch,dawnCup,room.L.morningTea.turned,cupTime,hand);
    }else if(waysidePost?.visible&&!G.indoor&&opening?.step===5&&opening.age===12&&opening.campaign&&
        opening.edition===1&&opening.dawn&&!opening.done&&opening.line==null&&
        (cup==='peg'||(opening.cuts||0)<3&&!opening.winter?.active&&!opening.seen?.mareWater)){
      teaGift??=waysideTea(scene);
      teaGift.leave(waysidePost);
    }
    if(lampEscort&&me){
      if(opening.seen.rest==='shoulder'){
        me.ch.bones['DEF-upper_armR'].localToWorld(fordWrist.set(0,-.035,0));
        reach(lampEscort,'L',fordWrist,1,fordPole.set(-.32,.4,1));
        lampEscort.root.localToWorld(fordWrist.set(.15,1.0,-.15));
        reach(me.ch,'R',fordWrist,1,fordPole.set(.4,-.5,1));
      }else{
        // Keep Daniel's free hand over his injured thigh, clear of
        // the child's counting hand even when their strides coincide.
        lampEscort.root.localToWorld(fordWrist.set(.115,.88,.31));
        reach(lampEscort,'L',fordWrist,1,fordPole.set(-.34,-.6,.8));
        // Count footfalls rather than elapsed seconds so the hand
        // falls still when Daniel stops.
        const beat=P.moving&&!G.gentle?Math.sin(4*Math.PI*(lampEscort.stridePhase||0)):0;
        me.ch.root.localToWorld(fordWrist.set(-.41,1.17+.12*beat,.31));
        reach(me.ch,'R',fordWrist,1,fordPole.set(.3,-1,.14));
      }
    }
    // Reuse the actor's material so changing a coat costs no extra draw calls.
    const fabric=me?.ch.mesh.material.userData;
    if(fabric?.fieldDye){
      const piece=G.started&&!G.studio&&!frameChild?.asElias&&P.stats?wornArmour(P.stats):undefined;
      if(fabric.wornPiece!==piece?.id){
        if(piece)fabric.fieldDye.fromArray(piece.tint);
        else fabric.fieldDye.set(1,1,1);
        fabric.wornPiece=piece?.id;
      }
    }
    if (me && !P.mount) rideYaw = me.yaw; /* she always arrives facing the way he faces */
    // On the bike and the jet ski both hands go to the bar ends, wherever the steering and the lean have put them.
    if(me&&bikeOn&&drv&&drv.m.userData.bar&&!P.car.skiff){
      const [fork,reachX,barY,barZ]=drv.m.userData.bar;
      drv.m.updateWorldMatrix(true,true);
      me.ch.root.updateWorldMatrix(true,false);
      const leftward=barAxis.set(1,0,0).applyQuaternion(me.ch.root.getWorldQuaternion(barTurn));
      for(const end of [-1,1]){
        barEnd.set(end*reachX,barY,barZ).applyMatrix4(fork.matrixWorld);
        const side=barHub.setFromMatrixPosition(fork.matrixWorld).sub(barEnd).dot(leftward)<0?'L':'R';
        reach(me.ch,side,barEnd,1,barPole.set(side==='L'?.5:-.5,-.8,-.3).applyQuaternion(barTurn));
      }
    }
    /* in the skiff the right hand holds the outboard's tiller */
    if(me&&bikeOn&&drv&&drv.m.userData.tiller&&P.car.skiff){
      drv.m.updateWorldMatrix(true,false);
      me.ch.root.updateWorldMatrix(true,false);
      me.ch.root.getWorldQuaternion(barTurn);
      barEnd.copy(drv.m.userData.tiller).applyMatrix4(drv.m.matrixWorld);
      reach(me.ch,'R',barEnd,1,barPole.set(-.7,-.3,-.6).applyQuaternion(barTurn));
      fist(me.ch,'R',.9);
    }
    // The chalk height and the child's reaching hand both depend on this
    // frame's player pose. Run after the mixer, alongside the other props.
    if(frameChild){
      markTick(frameChild);
      if(shot?.post!=null&&me&&markRig)postGesture(shot,me.ch,chars.get(elias)?.ch);
      else if(frameChild.wristThread&&me?.ch.root.visible&&markRig)wristThread(me.ch,1);
    }
    { /* the cricket jar. Carried by its cord in the left hand. On a catch both hands work: lid off, jar up, down over the cricket, lid under, up to the eyes. */
      const J=frameChild?.jar; let j=api._jar;
      if(J&&me&&!j){ j=api._jar=new T.Group(); const jar=new T.Group(), cap=new T.Group();
        const glass=new T.MeshPhongMaterial({color:'#d6ebe6',transparent:true,opacity:.26,shininess:140,specular:'#ffffff',depthWrite:false,side:T.DoubleSide});
        const rimM=new T.MeshPhongMaterial({color:'#eef6f3',transparent:true,opacity:.55,shininess:160,specular:'#ffffff',depthWrite:false});
        const brown=new T.MeshLambertMaterial({color:'#6b4a33'}), cloth=new T.MeshLambertMaterial({color:'#d9cfbd'});
        const body=new T.Mesh(new T.CylinderGeometry(.062,.056,.118,18,1,true),glass); body.position.y=-.006; body.renderOrder=3;
        const shoulder=new T.Mesh(new T.CylinderGeometry(.048,.062,.022,18,1,true),glass); shoulder.position.y=.064; shoulder.renderOrder=3;
        const base=new T.Mesh(new T.CircleGeometry(.056,18),glass); base.rotation.x=Math.PI/2; base.position.y=-.065; base.renderOrder=3;
        const rim=new T.Mesh(new T.TorusGeometry(.048,.005,6,18),rimM); rim.rotation.x=Math.PI/2; rim.position.y=.076; rim.renderOrder=4;
        const foot=new T.Mesh(new T.TorusGeometry(.055,.004,6,18),rimM); foot.rotation.x=Math.PI/2; foot.position.y=-.064; foot.renderOrder=4;
        const shine=new T.Mesh(new T.PlaneGeometry(.012,.09),new T.MeshBasicMaterial({color:'#ffffff',transparent:true,opacity:.42,depthWrite:false,side:T.DoubleSide})); shine.position.set(.036,-.004,.05); shine.rotation.y=.62; shine.renderOrder=5;
        const twig=new T.Mesh(new T.CylinderGeometry(.003,.004,.1,5),brown); twig.position.set(-.012,-.022,.008); twig.rotation.z=.55;
        const leaf=new T.Mesh(new T.SphereGeometry(.02,6,4),new T.MeshLambertMaterial({color:'#4f7a3a'})); leaf.scale.set(1,.12,.55); leaf.position.set(.014,-.058,-.012);
        /* the lid is a square of cloth under a tied cord; the carrying loop is part of it */
        const lid=new T.Mesh(new T.CylinderGeometry(.053,.057,.014,16),cloth); lid.position.y=.008;
        const skirt=new T.Mesh(new T.CylinderGeometry(.057,.066,.02,16,1,true),new T.MeshLambertMaterial({color:'#d9cfbd',side:T.DoubleSide})); skirt.position.y=-.008;
        const cord=new T.Mesh(new T.TorusGeometry(.056,.005,6,16),brown); cord.rotation.x=Math.PI/2; cord.position.y=-.002;
        const loop=new T.Mesh(new T.TorusGeometry(.032,.0045,6,14,Math.PI),brown); loop.position.y=.012;
        cap.add(lid,skirt,cord,loop);
        // Shared shell and articulated hind legs. One draw per leg, even in
        // close-up, with the same missing limb on the stem and in the jar.
        // Keep the first singer's honey-coloured back through each mesh swap.
        const honey=new T.MeshLambertMaterial({color:0xe3a349,emissive:0x61330c});
        const shell=new T.MeshLambertMaterial({color:0x76aa52,emissive:0x274117});
        const dark=new T.MeshLambertMaterial({color:0x2b341d,emissive:0x070802});
        const back=new T.SphereGeometry(.012,10,6).scale(1,.8,2.1);
        const limb=mergeGeo([
          new T.BoxGeometry(.005,.005,.03).rotateX(-.8).translate(0,.008,-.012),
          new T.BoxGeometry(.003,.003,.03).rotateX(.75).translate(0,.006,-.03)
        ]);
        const head=mergeGeo([new T.SphereGeometry(.009,8,6).translate(0,0,.026),
          ...[-1,1].map(x=>new T.BoxGeometry(.0018,.0018,.034).rotateY(x*.3).rotateX(-.5).translate(x*.007,.013,.044))]);
        const mk=()=>{
          const g=new T.Group(),legs=[];
          for(const sx of [-1,1]){
            const leg=new T.Mesh(limb,dark);leg.position.x=sx*.013;legs.push(leg);g.add(leg);
          }
          const body=new T.Mesh(back,shell);
          g.add(body,new T.Mesh(head,dark));g.userData.legs=legs;g.userData.body=body;return g;
        };
        const kept=mk(), caught=mk(), wild=mk(); wild.scale.setScalar(2.2);
        kept.userData.body.material=honey;
        { /* so it can be found: it sits up on a bent grass stem, with three small pips over it that fill as it grows alarmed */
          const stem=new T.Mesh(new T.CylinderGeometry(.0016,.0026,.06,4).translate(0,-.03,0),new T.MeshLambertMaterial({color:0x6f9a58})); wild.add(stem); wild.userData.stem=stem; { const cv=document.createElement('canvas'); cv.width=cv.height=64; const x=cv.getContext('2d'), gr=x.createRadialGradient(32,32,0,32,32,32); gr.addColorStop(0,'rgba(255,255,255,1)'); gr.addColorStop(.25,'rgba(220,255,200,.55)'); gr.addColorStop(1,'rgba(200,255,180,0)'); x.fillStyle=gr; x.fillRect(0,0,64,64);
            const halo=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,opacity:.6})); halo.renderOrder=5; halo.visible=false; scene.add(halo); wild.userData.halo=halo;
            // Borrow the halo texture. Each light has its own fade, even with sound off.
            wild.userData.echoes=Array.from({length:6},()=>{
              const mote=new T.Sprite(halo.material.clone());
              mote.visible=false;mote.renderOrder=4;scene.add(mote);return mote;
            });
          }
          const pips=[-1,0,1].map(i=>{ const p=new T.Mesh(new T.SphereGeometry(.0034,6,5),new T.MeshBasicMaterial({color:0xd8f0c8,transparent:true,depthTest:false})); p.position.set(i*.012,.034,0); p.renderOrder=6; wild.add(p); return p; }); wild.userData.pips=pips; }
        jar.add(body,shoulder,base,rim,foot,shine,twig,leaf,kept,caught); j.add(jar); scene.add(j,cap,wild);
        const light=new T.Sprite(wild.userData.halo.material.clone());
        light.material.depthTest=true;light.renderOrder=6;light.material.color.setHex(0xffd582);
        light.visible=false;jar.add(light);
        // Place the reed at the side of the low shot. Only its tip bends
        // toward the lip. Batch the two leaves into the stem.
        const reed=new T.Mesh(mergeGeo([
          new T.CylinderGeometry(.002,.005,1,5).translate(0,-.5,0),
          leaf.geometry.clone().scale(2.4,.44,.83).rotateZ(.28).translate(.036,-.01,0),
          leaf.geometry.clone().scale(3,.61,.87).rotateZ(-.65).translate(-.04,-.34,0)
        ]),leaf.material);
        const perch=new T.Group();perch.add(reed);perch.visible=false;scene.add(perch);
        const leanBones=['DEF-spine002','DEF-spine003'].map(name=>({name,q:new T.Quaternion()}));
        j.userData={jar,cap,kept,caught,wild,light,glass,shell,leanBones,perch,reed,anchor:new T.Vector3(),exit:new T.Vector3(),landing:new T.Vector3(),sway:0,hop:{},v:[0,1,2,3,4,5,6,7,8,9].map(()=>new T.Vector3()),q:[new T.Quaternion(),new T.Quaternion()],mouth:new T.Vector3()}; }
      // Hide once on departure. Later chapters shouldn't run jar updates.
      if(j&&(J||j.visible)){
        const U=j.userData, on=!!(J&&me&&me.ch.root.visible);
        j.visible=U.cap.visible=on;
        U.perch.visible=U.wild.visible=U.wild.userData.halo.visible=U.wild.userData.stem.visible=false;
        U.wild.scale.setScalar(1.5);U.wild.userData.stem.scale.y=1;
        for(const mote of U.wild.userData.echoes)mote.visible=false;
        for(const p of U.wild.userData.pips)p.visible=false;
        if(!on)U.hop={};
        if(on){ const s=frameChild.scale||1, B=me.ch.bones, hand=B['DEF-handL'], handR=B['DEF-handR'], k=J.t, V=U.v, D=J.dur||4.4, R0=3.75,
            sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)}, add=(o,v,n)=>o.addScaledVector(v,n*s), up=V[2].set(0,1,0);
          U.caught.userData.body.material=U.wild.userData.body.material=J.n?U.shell:U.kept.userData.body.material;
          U.caught.userData.legs[1].visible=U.wild.userData.legs[1].visible=!J.injured;
          const q=me.ch.root.getWorldQuaternion(barTurn), fwd=V[0].set(0,0,1).applyQuaternion(q), left=V[1].set(1,0,0).applyQuaternion(q);
          let flip=0, tip=0, grip=0, capOff=0, wR=0, hold=0, lookTurn=0;
          if(k>=0){ U.hop.from=null; /* it hops once as he closes in, and ends where the jar can reach it */
            const hu=sm(.05,.38,k);
            if(k<.6||!U.landed){
              B['DEF-upper_armL'].getWorldPosition(U.landing).addScaledVector(fwd,.15*s);
              U.landed=true;
            }
            const lx=U.landing.x,lz=U.landing.z;
            const gx=J.bug[0]/TS+(lx-J.bug[0]/TS)*hu, gz=J.bug[1]/TS+(lz-J.bug[1]/TS)*hu, gY=gy(gx*TS,gz*TS), hopA=Math.sin(hu*Math.PI)*.07*s;
            /* the back goes with the arm: a little away on the wind-up, well over the knee on the pounce */
            const lean=-.16*sm(.5,.85,k)*(1-sm(.9,1,k))+.2*sm(.92,1.05,k)*(1-sm(1.85,2.2,k));
            // Only refresh the arm/head chains. Updating every bone twice here
            // also walked every attached prop on every frame of the catch.
            if(lean){
              U.leaning=true;
              for(const entry of U.leanBones){
                const b=entry.bone=B[entry.name];if(!b)continue;
                entry.q.copy(b.quaternion);b.rotateX(lean*.5);
              }
            }
            const S=B['DEF-upper_armL'].getWorldPosition(V[3]),SR=B['DEF-upper_armR'].getWorldPosition(V[4]),H=B['DEF-head'].getWorldPosition(V[5]);
            const rel=J.rel?sm(R0,R0+.3,k)*(1-sm(D-.5,D-.2,k)):0;
            const tg=V[6].copy(S); add(tg,fwd,.2); add(tg,up,-.1); add(tg,left,-.06);                        /* held in front while the lid comes off */
            const p=V[7].copy(S); add(p,fwd,.02); add(p,up,.3); add(p,left,.05); tg.lerp(p,sm(.5,.86,k));  /* wound up beside the head */
            p.set(gx,gY+.172*s,gz); tg.lerp(p,Math.pow(sm(.9,1.05,k),2));                                    /* down over it */
            p.copy(H); add(p,fwd,.2); add(p,up,-.3); add(p,left,-.05); tg.lerp(p,sm(1.9,2.5,k));             /* gathered to the chest */
            p.copy(H); add(p,fwd,J.rel?.212:.176); add(p,up,-.05); add(p,left,J.rel?.075:.02); tg.lerp(p,sm(2.65,3.2,k));             /* up to the eyes, against the light */
            p.copy(H); add(p,fwd,.27); add(p,up,-.2); add(p,left,J.injured?-.1*sm(4.4,4.8,k):0); tg.lerp(p,rel);                        /* out and low to let one go */
            grip=Math.min(sm(0,.3,k),1-sm(D-.5,D-.05,k)); reach(me.ch,'L',tg,grip,barPole.set(.6,-.5,-.4).applyQuaternion(q)); fist(me.ch,'L',.8);
            flip=sm(.5,.84,k)*(1-sm(1.95,2.45,k)); hold=sm(1.02,1.1,k)*(1-sm(1.9,2.1,k)); tip=rel*.95; lookTurn=sm(2.9,3.3,k)*(1-rel);
            /* the right hand: lifts the lid away, slides it under the jar on the ground, caps it, steadies it, lets go */
            const rt=V[8].copy(U.mouth), side=V[9].copy(SR); add(side,fwd,.1); add(side,up,-.26); add(side,left,-.07);
            rt.lerp(side,sm(.3,.5,k)*(1-sm(1.45,1.8,k)));
            p.set(gx,gY+.05*s,gz); add(p,left,-.1); rt.lerp(p,sm(1.45,1.8,k)*(1-sm(1.95,2.2,k)));
            if(J.rel){ p.copy(U.mouth); add(p,up,.11); add(p,left,-.1); rt.lerp(p,sm(R0+.2,R0+.45,k)*(1-sm(D-.55,D-.3,k))); }
            wR=Math.max(Math.min(sm(.06,.25,k),1-sm(2.9,3.3,k)), J.rel?Math.min(sm(R0-.05,R0+.2,k),1-sm(D-.25,D,k)):0);
            if(!J.rel&&k>2.93){
              // Draw back, touch the near side with the knuckle, then listen.
              const knock=sm(3.28,3.46,k)*(1-sm(3.46,3.65,k));
              p.copy(U.mouth);add(p,up,-.108);add(p,left,-.17+.045*knock);add(p,fwd,.025);
              rt.lerp(p,sm(2.93,3.25,k));
              wR=Math.max(wR,sm(2.93,3.25,k)*(1-sm(3.64,4.04,k)));
            }
            reach(me.ch,'R',rt,wR,barPole.set(-.6,-.5,-.4).applyQuaternion(q));
            if(wR>0)fist(me.ch,'R',.55*wR);
            capOff=Math.max(sm(.27,.42,k)*(1-sm(2.05,2.3,k)), J.rel?sm(R0+.2,R0+.4,k)*(1-sm(D-.55,D-.3,k)):0);
            /* the cricket: still, then it jumps as the jar comes, and the jar takes it out of the air */
            if(k<1.05){ U.wild.visible=true; const tw=k>.55&&k<.9?Math.sin(k*40)*.004:0, jump=k>.94?Math.sin((k-.94)/.11*Math.PI*.6)*.09*s:0;
              const ju=sm(.93,1.05,k); U.wild.position.set(gx+tw+(j.position.x-gx)*ju,gY+.014+jump+hopA,gz+(j.position.z-gz)*ju); const pose=cricketSettle(hu),seed=J.alert>.35?Math.atan2(P.x/TS-J.bug[0]/TS,P.y/TS-J.bug[1]/TS):J.bug[0]/TS*7+J.bug[1]/TS*3;
              U.wild.scale.setScalar(pose.scale); U.wild.position.y+=pose.lift; U.wild.rotation.set(-jump*6-hopA*5,lerpAng(seed,me.yaw+2.4,hu),0); for(const l of U.wild.userData.legs) l.rotation.x=jump||hopA>.004?-.9:0; }
          } else if(J.bug){
            U.landed=false;
            const dx=J.bug[0]-P.x,dz=J.bug[1]-P.y,d=Math.hypot(dx,dz);
            const hop=cricketHop(U.hop,J.bug,J.jumps,G.gentle?1:G.streetPaused?0:dt);
            if(J.listen>0&&d>1.4*TS){
              const span=Math.min(d,9*TS)/d,fade=Math.min(1,J.listen*2);
              for(let i=0;i<6;i++){
                const mote=U.wild.userData.echoes[i],u=span*(i+1)/7;
                const x=P.x+dx*u,z=P.y+dz*u;
                const wave=G.gentle||J.alert>.35 ? .6 : .5+.5*Math.cos(J.listen*6+i);
                mote.visible=true;mote.position.set(x/TS,gy(x,z)+.32,z/TS);
                mote.scale.setScalar(.18+.14*wave);
                mote.material.opacity=fade*(.52+.43*wave);
                mote.material.color.setHex(J.alert>.35?0xff8db3:0xc1ff85);
              }
            }
            const view=cricketView(Math.hypot(hop.x-P.x,hop.y-P.y)/TS);
            if(view.show){ U.wild.visible=true; U.wild.userData.stem.visible=!hop.lift; const gx=hop.x/TS, gz=hop.y/TS, ph=(J.sing||0), al=J.alert||0;
              U.wild.position.set(gx,gy(hop.x,hop.y)+.15+hop.lift*.35+(ph<.12&&al<.35?Math.sin(ph/.12*Math.PI)*.018:0),gz); U.wild.rotation.set(-.5*hop.lift,al>.35?Math.atan2(P.x/TS-gx,P.y/TS-gz):J.bug[0]/TS*7+J.bug[1]/TS*3,0);
              { const far=view.far; U.wild.scale.setScalar(3+3.6*far); U.wild.position.y+=.12*far; { const h=U.wild.userData.halo, pu=ph<.25&&al<.35?1:0; h.visible=true; h.position.copy(U.wild.position); h.position.y+=.02; h.scale.setScalar((.16+.22*far)*(1+.5*pu)); h.material.opacity=al>.35?.25:.45+.4*pu; h.material.color.setHex(al>.35?0xffb0e0:0xffffff); } /* bigger from a distance so it can be spotted, true size as the jar comes near */ if(al<.35)lightAt(gx,U.wild.position.y+.05,gz,'#c8f0b0',.35+(ph<.2?.9:0),1.3); }
              U.wild.userData.pips.forEach((p,i)=>{ const on=al>(i+.5)/3.4; p.visible=view.pips; p.material.color.setHex(on?0xff6ad5:0xd8f0c8); p.material.opacity=on?1:.45; if(al>.35)p.scale.set(.9,2.15,.9);
                else p.scale.setScalar(on?1.5:1); }); for(const l of U.wild.userData.legs) l.rotation.x=hop.lift?-.9:ph<.3?Math.sin(ph*60)*.25:0; } }
          /* Keep the freed cricket at close-up scale. Only targets get the meadow enlargement. */
          if(k<0&&!J.bug&&J.freed&&Math.hypot(J.freed[0]-P.x/TS,J.freed[1]-P.y/TS)<11){
            U.wild.visible=U.wild.userData.stem.visible=true;U.wild.userData.stem.scale.y=2;
            U.wild.position.set(J.freed[0],gy(J.freed[0]*TS,J.freed[1]*TS)+.15,J.freed[1]);U.wild.rotation.set(0,2.2,0);
            for(const leg of U.wild.userData.legs)leg.rotation.x=0;
          }
          const jarSide=naming ? .073*shot.lift : 0;
          if(naming){
            // Bring the glass into the light. Keep the wrist relative to
            // both shoulders, including on the frame a save first opens.
            const at=B['DEF-upper_armL'].getWorldPosition(V[3]);
            at.lerp(B['DEF-upper_armR'].getWorldPosition(V[4]),.5);
            // Hold the far side of the glass with the curled fingers outside
            // the wall. Move the wrist out as the jar comes up so its
            // mouth stays within reach of the tapping hand.
            add(at,fwd,.197);add(at,left,.044+.033*shot.listen+.089*shot.lift);
            add(at,up,-.065+.057*shot.listen-.005*shot.tap);
            grip=shot.lift;
            reach(me.ch,'L',at,grip,barPole.set(.65,-1,-.34).applyQuaternion(q));
            fist(me.ch,'L',.75);
          }
          if(shot?.jarVisit){
            const lift=sm(.05,.65,shot.elapsed);
            grip=lift;
            fist(me.ch,'L',.8);
          }
          hand.updateWorldMatrix(true,false); const Hp=barEnd.setFromMatrixPosition(hand.matrixWorld);
          /* hanging from the cord it swings with the walk; in the fist it sits in the palm */
          const sp=Math.min(1,(me.sp||0)*.5); U.sway+=((sp*Math.sin(t*9.5)*.16)-U.sway)*Math.min(1,dt*8);
          const off=-.122+(.122-(.03+.058*flip))*grip;
          j.scale.setScalar(s*1.05); j.position.copy(Hp); j.position.y+=off*s; add(j.position,fwd,.012+.03*grip*(1-flip));
          if(naming)add(j.position,left,-jarSide);
          // At the measuring post the child offers the glass forward.
          // Keep the curled fingers behind it and the lid below the chin.
          if(shot?.jarVisit){
            add(j.position,fwd,.051*grip);
            add(j.position,up,.035*grip);
          }
          j.rotation.set(0,(me.yaw||0)+lookTurn*Math.sin(k*1.7)*.5,0);
          U.jar.rotation.set(Math.PI*flip+tip+(1-grip)*U.sway*.6, 0, (1-grip)*U.sway+hold*Math.sin(k*52)*.03);
          U.jar.position.set(hold*Math.sin(k*47)*.006,0,0);
          j.updateMatrixWorld(true); const jq=U.jar.getWorldQuaternion(U.q[0]); U.mouth.set(0,.082,0).applyMatrix4(U.jar.matrixWorld);
          // The lifted glass moves with the left wrist. Place the knuckle
          // on its near wall after that wrist has settled, even on a reload.
          if(!J.rel&&k>3.25&&k<3.69){
            const knock=sm(3.25,3.445,k)*(1-sm(3.49,3.69,k));
            const wrist=V[7].set(-.095,-.033,-.049).applyMatrix4(U.jar.matrixWorld);
            reach(me.ch,'R',wrist,knock,barPole.set(-.6,-.5,-.4).applyQuaternion(q));
          }
          if(naming&&shot.reach>0){
            // The lid follows the solved left wrist. Aim beside the loop
            // and correct for the length of this child's curled fingers.
            const contact=V[6].copy(U.mouth),pole=barPole.set(-.76,-.74,-.25).applyQuaternion(q);
            add(contact,left,-.029);add(contact,fwd,.018);
            add(contact,up,.024+.059*(1-shot.tap));
            const wrist=V[7].copy(contact);
            add(wrist,left,-.058);add(wrist,fwd,-.027);
            fist(me.ch,'R',.69,.52);
            reach(me.ch,'R',wrist,shot.reach,pole);
            const knuckle=B['DEF-f_index02R'];
            if(knuckle&&shot.reach===1){
              knuckle.getWorldPosition(V[8]);
              handR.getWorldPosition(wrist).add(contact).sub(V[8]);
              reach(me.ch,'R',wrist,1,pole);
            }
          }
          /* the lid rides the jar, or the right hand */
          if(capOff>0){ handR.updateWorldMatrix(true,false); const Rp=barHub.setFromMatrixPosition(handR.matrixWorld); Rp.y-=.02*s; U.cap.position.copy(U.mouth).lerp(Rp,capOff); U.cap.quaternion.copy(jq).slerp(U.q[1].setFromAxisAngle(up,me.yaw||0),capOff); }
          else { U.cap.position.copy(U.mouth); U.cap.quaternion.copy(jq); }
          U.cap.scale.setScalar(s*1.05);
          /* inside the glass */
          const fl=flip>.5, floor=fl?.058:-.053, dirY=fl?-1:1;
          U.kept.visible=J.n>0; if(U.kept.visible){ const h=Math.max(0,Math.sin(t*2.1+1))>.96?.012:0; U.kept.position.set(-.02,floor+dirY*h,.012); U.kept.rotation.set(fl?Math.PI:0,1.9,0); }
          // Both releases cross the mouth in jar space, then leave the
          // moving wrist behind. The second cricket needs a perch to climb.
          const out=J.rel?sm(4.07,4.41,k):0;
          U.caught.visible=k>=1.05&&out<1;U.light.visible=false;
          U.glass.emissive.setHex(k<0 && U.kept.visible && !naming ? 0x9c5420 : 0);
          if(J.rel&&k>=2.38){
            if(k<4.41||!U.released){
              U.exit.copy(U.mouth);
              U.released=true;
            }
            if(J.injured){
              if(!U.perched){
                U.anchor.set(P.x/TS,0,P.y/TS).addScaledVector(left,.39).addScaledVector(fwd,.22);
                U.anchor.y=gy(U.anchor.x*TS,U.anchor.z*TS)-.025;
                U.perched=true;
              }
              const bend=sm(3.87,4.35,k)*(1-sm(4.46,5.2,k));
              U.perch.visible=true;
              U.perch.position.copy(U.anchor).addScaledVector(left,-.12).addScaledVector(up,.45)
                .lerp(V[6].copy(U.exit).addScaledVector(up,-.012),bend);
              const axis=V[7].subVectors(U.perch.position,U.anchor);
              U.reed.scale.y=axis.length();
              U.perch.quaternion.setFromUnitVectors(up,axis.normalize());
              U.reed.rotation.y=me.yaw;
            }
            if(out===1){
              const travel=sm(4.41,5.08,k);
              U.wild.visible=true;U.wild.scale.setScalar(s*1.05);
              U.wild.position.copy(U.exit);U.wild.rotation.set(.15,me.yaw+1.2,0);
              if(J.injured){
                // Walk along the actual upper leaf as it springs back, in
                // the reed's frame rather than hovering above a fixed point.
                U.wild.position.set(.042*sm(4.41,4.89,k),.012,0);
                U.reed.localToWorld(U.wild.position);
                U.wild.position.y+=.006;
                U.wild.userData.legs[0].rotation.x=.35*Math.sin(k*39);
              }else{
                const [x,z]=J.freed,u=travel;
                U.wild.position.lerp(V[6].set(x,U.exit.y,z),u);
                U.wild.position.y+=(gy(x*TS,z*TS)+.15-U.exit.y)*u*u+.25*Math.sin(Math.PI*u);
                U.wild.scale.setScalar(s*1.05+(1.5-s*1.05)*u);
                U.wild.rotation.set((u*2-1)*(1-u*u),lerpAng(me.yaw+1.2,2.2,u),0);
                U.wild.userData.stem.visible=u===1;U.wild.userData.stem.scale.y=2;
                for(const leg of U.wild.userData.legs)leg.rotation.x=u<1?-.96:0;
              }
            }
          }else U.released=U.perched=false;
          // A single answer from the first cricket as the third leaps clear.
          const reply=naming?shot.answer:J.rel&&!J.injured&&k>4.5?sm(4.57,4.75,k)*(1-sm(4.75,5.08,k)):0;
          if((naming||reply>0)&&U.kept.visible){
            U.kept.position.y=floor+.039*reply;
            U.kept.rotation.y=1.9-.72*reply;
            U.light.visible=true;
            U.light.position.copy(U.kept.position);
            U.light.scale.setScalar(.13+.077*reply);
            U.light.material.opacity=(naming?.21:0)+(naming?.41:.62)*reply;
          }
          if(U.caught.visible){
            const fr=k<1.9?1:k<2.6?.5:.12,wx=k<2.6?Math.sin(k*23)*.022*fr:0;
            const answer=J.rel?0:Math.max(0,1-Math.min(Math.abs(k-3.06),Math.abs(k-3.84))/.18);
            const hop=Math.abs(Math.sin(k*(k<1.9?17:7)))*.05*fr+.04*answer;
            U.caught.position.set(.006+wx-.038*answer,floor+dirY*hop,-.004+Math.cos(k*19)*.018*fr);
            if(J.rel){
              // Climb the twig while listening. Stay clear of the lid until
              // the hand lifts it, then pass through the centre of the rim.
              const climb=J.injured?sm(3.61,4.11,k):sm(2.85,3.44,k);
              U.caught.position.lerp(V[6].set(-.025,.027,.008),climb);
              U.caught.position.lerp(V[6].set(0,.082,0),out);
            }
            U.caught.rotation.set((fl?Math.PI:0)-out*1.35,k<2.6?k*9:.6+Math.sin(k*2)*.4,0);
            for(const l of U.caught.userData.legs)l.rotation.x=hop>.012||out>0?-.9:0;
            if(k>2.45){
              const tap=J.rel?0:Math.max(0,1-Math.abs(k-3.46)/.16);
              U.light.visible=true;U.light.position.copy(U.caught.position);
              U.light.scale.setScalar(.14+.07*(answer+tap));
              U.light.material.opacity=(.25+.36*answer+.18*tap)*sm(2.45,2.96,k)*(1-out);
            }
          }
        }
      }
    }
    if(frameChild?.laced&&frameChild.lace&&lampLace&&!laceHero&&me?.ch.bones['DEF-footL'])tieBoot(lampLace,me.ch);
    if(frameChild?.flint&&me?.ch.bones['DEF-handR']&&me.ch.bones['DEF-handL']){
      const kit=api._flint??=flintKit(scene);
      kit.g.visible=true;
      kit.draw(me.ch,frameChild.flint,frameChild.flint.lamp,G.gentle,lightAt);
    }else if(api._flint?.g.visible)api._flint.hide();
    if(room?.L?.house){
      const keeper=chars.get(elias)?.ch;
      const helper=room.L.house.ack?.person;
      roomFx?.g.userData.offerTick?.(helper,helper&&chars.get(houseCast[helper.name])?.ch,G.gentle);
      roomFx?.g.userData.rindTick?.(carryPeel&&me?.ch.bones['DEF-handL']);
      roomFx?.g.userData.stirTick?.(dt,keeper,G.gentle);
      roomFx?.g.userData.vialTick?.(dt,keeper,room.L.house.people[0]);
      if(room.L.chapter==='washHome'&&roomFx)spoonTick(roomFx.g,room.L.house,me?.ch,chars.get(leo)?.ch,{
        active:room.L.house.supper&&!G.storyCam&&G.P.stats.lostForest?.mode!=='hardcore',
        moving:P.moving,gentle:G.gentle,yaw:me?.ch.root.rotation.y||0});
    }
    if(room?.L?.house?.recovery)roomFx.g.userData.repairTick?.(chars.get(daniel)?.ch.bones);
    if(room?.L?.house&&roomFx?.g.userData.escapeTick){
      roomFx.g.userData.escapeTick(dt,room.L.house,me?.ch.bones['DEF-handR'],
        chars.get(elias)?.ch.bones['DEF-handL'],chars.get(elias)?.ch.bones['DEF-handR'],G.gentle);
    }
    if(clearing.visible)clearing.userData.signalTick?.(P.stats.lostForest,me?.ch.bones['DEF-handR'],t,G.gentle,lampHand,G.birchSignal,claw,lampLace?.lantern?lampLace:null);
    gearDraw(me,G.touch?{...equipped,umbrella:false}:equipped);sport.tick(dt); drawGroundItems(t,cartScene||collegeShot?.action==='arrival'||bandaging||collegeShot?.action==='steady'||collegeShot?.action==='admission'); boardDraw(rideBoard, t);
    if(G.fishing){
      const f=G.fishing;
      /* both hands on the rod, held low in front and raised toward the float; a bite lifts the tip */
      const B=me.ch.bones,cast=barAxis.set(f.x/TS-F.x/TS,0,f.y/TS-F.y/TS).normalize();
      me.ch.root.updateWorldMatrix(true,true);
      me.ch.root.getWorldQuaternion(barTurn);
      const chest=barHub.setFromMatrixPosition(B['DEF-spine003'].matrixWorld),lift=f.bite>0?.1:0;
      barEnd.copy(chest).addScaledVector(cast,.3*PS/.64).add(barPole.set(0,(-.28+lift)*PS/.64,0));
      reach(me.ch,'R',barEnd,1,barPole.set(-.6,-.7,-.2).applyQuaternion(barTurn));
      fist(me.ch,'R',.9);
      reach(me.ch,'L',heroLook.copy(barEnd).addScaledVector(cast,.13).add(barPole.set(0,.06,0)),1,barPole.set(.6,-.7,-.2).applyQuaternion(barTurn));
      fist(me.ch,'L',.8);
      B['DEF-handR'].updateWorldMatrix(true,false);
      const grip=lookPoint.setFromMatrixPosition(B['DEF-handR'].matrixWorld);
      const tip=barEnd.copy(grip).addScaledVector(cast,.62).add(barPole.set(0,.62+lift*2,0));
      (tackle??=makeTackle(scene)).draw(tip.x,tip.y,tip.z,f.x/TS,WL+.075,f.y/TS,f,grip);
    } else tackle?.hide();
    if (!busy && !G.stroke && wep!=='fist' && P.atkT > me.atk + 0.05) {
      if(G.fieldForm==='riposte')swing(me.ch,.25,1,3);
      else swing(me.ch, wep === 'bat' ? 0.36 : 0.3, P.combo % 2 ? 1 : -1, P.combo | 0); } me.atk = P.atkT;me.handBeat=G.handBeat;
    if (P.hurtFlash > (me.hurt || 0) + 0.05 && !P.dead) flinch(me.ch); me.hurt = P.hurtFlash;
    { const wk = P.workout; if (wk && wk.k === 'bag' && wk.hit !== me.bagHit) { me.bagHit = wk.hit; punch(me.ch, wk.hit | 0); } else if (!wk) me.bagHit = 0; } // the heavy bag: a jab on every hit
    me.ch.aimNow = gun && P.aimT > 0 && !P.car ? gun : 0; me.ch.recoil = P.shotT > 0;
    { const bw = G.bow; me.ch.bowAim = !!bw && wep === 'bow'; me.ch.bowDraw = bw ? bw.draw : 0; }
    // the grapple line: a ring on the rooftop lip you would hit, and while you reel in, a bright line from your hand to it
    { const gp = G.grapple; if (gp && !grap) { grap = { line: new T.Mesh(new T.CylinderGeometry(0.018, 0.018, 1, 5, 1, true).translate(0, 0.5, 0), new T.MeshBasicMaterial({ color: '#bff6ff', toneMapped: false, transparent: true, opacity: 0.95 })), ring: new T.Mesh(new T.RingGeometry(0.32, 0.44, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#5fe0c8', toneMapped: false, transparent: true, opacity: 0.85, depthTest: false, side: T.DoubleSide })), dot: new T.Mesh(new T.SphereGeometry(0.08, 10, 8), new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false, depthTest: false })) }; grap.ring.renderOrder = grap.dot.renderOrder = 5; scene.add(grap.line, grap.ring, grap.dot); }
      if (grap) { const on = !!gp; grap.ring.visible = grap.dot.visible = on; grap.line.visible = on && gp.on;
        if (on) { const ay = gy(gp.x*TS, gp.y*TS) + gp.h + 0.06; grap.ring.position.set(gp.x, ay, gp.y); grap.dot.position.set(gp.x, ay, gp.y); const pul = gp.on ? 1-.5*gp.u : G.gentle ? 1 : 1 + Math.sin(t * 7) * 0.15; grap.ring.scale.setScalar(pul); grap.ring.material.color.set(gp.on ? '#ffffff' : '#5fe0c8');
          if (gp.on) { const hand=me.ch.bones['DEF-handR'];
            hand.getWorldPosition(grap.line.position);
            const {x:hx,y:hy,z:hz}=grap.line.position; _gv.set(gp.x - hx, ay - hy, gp.y - hz); const L = _gv.length(); grap.line.position.set(hx, hy, hz); grap.line.quaternion.setFromUnitVectors(_hu, _gv.normalize()); grap.line.scale.set(1, L, 1); } } } }
    // your sky dragon, under you while you fly
    { const hk = P.pk && P.pk.mode === 'fly' && P.pk.heli && !P.pk.plane; if (hk) { if (!myHeli) myHeli = mkHeli(true); const F2 = myHeli, k = P.pk; F2.g.visible = true; F2.g.position.set(F.x / TS, me.ch.root.position.y + 0.95, F.y / TS); const dy = ((me.yaw - F2.g.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI; F2.g.rotation.y += dy * Math.min(1, dt * 6);
        F2.bank += (clamp(-dy * 1.6, -0.4, 0.4) - F2.bank) * Math.min(1, dt * 4); F2.pitch += ((k.landing ? 0 : (k.cruise || 0) * 0.2) - F2.pitch) * Math.min(1, dt * 3); F2.b.rotation.set(F2.pitch, 0, F2.bank); F2.rot.rotation.y += dt * 34; F2.tr.rotation.x += dt * 44; me.ch.root.visible = false; }
      else if (myHeli && myHeli.g.visible) { myHeli.g.visible = false; me.ch.root.visible = true; } }
    if(P.pk?.plane){
      if(!planeModel){planeModel=makeRide('plane');scene.add(planeModel);}
      const k=P.pk;
      planeModel.visible=true;
      planeModel.position.set(F.x/TS,me.ch.root.position.y+.62,F.y/TS);
      planeModel.rotation.set(k.landing?.09:-.06,k.heading??(Math.PI/2-P.angle),k.bank||0,'YXZ');
      planeModel.children[0].rotation.z+=dt*39;
      me.ch.root.visible=false;
    } else if(planeModel?.visible){planeModel.visible=false;me.ch.root.visible=true;}
    { const mr = classicWorld && (G.mono?.riding || G.wheel?.riding || G.balloon?.riding); if (mr) { me.ch.root.visible = false; monoHid = true; } else if (monoHid) { monoHid = false; me.ch.root.visible = true; } }
    if (P.pk && P.pk.mode === 'fly' && !P.pk.heli) beast(skyMount, () => FAUNA.dragon('#3fbfb0', '#2a5f8a', '#bffff0'), F.x, F.y, dt, t, { scale: 1.3, lift: P.pk.alt - 0.75, sky: true, yaw: me.yaw });
    // the glider: a wide sail over your head while you fall from a roof
    { const gl = P.pk && P.pk.mode === 'glide', gid = G.glider || 'sakura'; if (gl && (!glider || glider.userData.id !== gid)) { if (glider) glider.visible = false; glider = gliderMesh(gid); }
      if (glider) { glider.visible = !!gl; if (gl) { glider.position.set(F.x / TS, me.ch.root.position.y + 1.9 * PS, F.y / TS); glider.rotation.set(0, me.yaw, Math.sin(t * 2) * 0.05); glider.scale.setScalar(PS * 1.2); if (glider.userData.tick) glider.userData.tick(t); } } }
    if (me.ch.muzzle) { const m = me.ch.muzzle, on = P.shotT > 0 && !P.car; m.visible = on; if (on) { m.rotation.y = Math.random() * 3; m.scale.setScalar(0.7 + Math.random() * 0.6 + (wep === 'shotgun' ? 0.5 : 0)); } }
    if (P.riding) { const kind = (P.stats.mounts || []).includes('horse') ? 'horse' : 'elk'; if (mount && mount.kind !== kind) { scene.remove(mount.root); mount = null; } if (!mount) { mount = kind === 'horse' ? horse() : stag(mountPal); mount.kind = kind; mount.root.scale.setScalar(kind === 'horse' ? 0.52 : 0.66); scene.add(mount.root); } mount.root.visible = true; const hx = P.x / TS, hz = P.y / TS, mv = mount.lx == null || dt <= 0 ? 0 : Math.min(20, Math.hypot(hx - mount.lx, hz - mount.lz) / dt); mount.lx = hx; mount.lz = hz; mount.v = (mount.v || 0) + (mv - (mount.v || 0)) * Math.min(1, dt * 6);
      if(shot?.boarding)rideYaw=shot.horseYaw;
      else if (!Mo) rideYaw = me.yaw;
      mount.root.position.set(hx, gy(P.x, P.y), hz); mount.root.rotation.y = rideYaw; if (mount.kind === 'horse') {
        if(shot?.boarding)mount.tick(P,dt,t,shot.turn*.94,{low:.19*(1-shot.pivot),listen:true});
        else mount.tick(P, dt, t, mount.v, { alert: Mo ? 1 : 0, listen: frameChild?.shoreListen, low:shot?.taste, snort:shot?.snort, ride: G.rideScale });
        horseGrade(mount,hx,hz,rideYaw,dt);
        // Replace the baseline lift only after this frame's gait and slope
        // are known. Keep the original approach and swing over the horse.
        const weight=shot?.boarding?shot.lift:seatedMount;
        if(weight&&!ferry)me.ch.root.position.y+=weight*(mount.riderLift(me.ch.body,me.ch.root.scale.y)-baseLift);
      } else mount.tick(P, dt, t, mount.v); } else if (mount) { mount.root.visible=false; mount.lx=null; mount.v=0; }
    const ring=G.roadRing;
    if(ring?.joined&&me){
      if(ring.recoil!==ring.shownRecoil){
        ring.shownRecoil=ring.recoil;
        if(ring.recoil){if(wep==='fist')punch(me.ch,0,'cover');flinch(me.ch)}
      }
    }
    if(ring)for(const a of ring.pair){
      const other=ring.joined?ring.foe===a?P:ring.foe:a===ring.pair[0]?ring.pair[1]:ring.pair[0];
      a.look??=look3({avatar:a.avatar},{age:18,relation:a.name,sword:a.weapon==='blade'});
      const yaw=Math.atan2(other.x-a.x,other.y-a.y);
      // The opponent commits their weight into the reach and recovers.
      // This is a pose offset only. Leave hit tests and the player's
      // counter window in simulation space.
      const press=ring.foe===a&&a.press?Math.min(a.press,Math.max(0,Math.hypot(other.x-a.x,other.y-a.y)-TS*.48)):0;
      person(a,a.look,a.x+Math.sin(yaw)*press,a.y+Math.cos(yaw)*press,yaw,dt,
        {vip:!ring.site||ring.joined,weapon:a.weapon,ring:a,still:a.plant,
          snap:45,stance:a.stance,crouch:a.duck,dash:a.dash&&!G.gentle});
    }
    drawWrit(dt);
    showWayhouse(dt);
    // in the city the other players dress for the street
    for (const b of G.bots) {
      const rest = Math.PI / 2 - (DIRS[b.face] ?? Math.PI / 2);
      let mind = null, heading = rest;
      // Companions at your side and duelists don't stop to say hello.
      if (!classicWorld && !b.party && !b.moving && !(b.atkT > 0) && !(b.hp < b.max)) {
        mind = minds.get(b);
        if (!mind) minds.set(b, mind = demeanor());
        attend(mind, G.time, G.streetPaused ? 0 : dt, Math.hypot(b.x - P.x, b.y - P.y) / TS, !P.moving, b.friend >= 3 ? 2 : b.friend ? 1 : 0, heroBusy(), G.gentle);
        if (mind.hold) heading = faceToward(mind, Math.atan2(P.x - b.x, P.y - b.y)); else mind.heading = null;
      }
      const c = person(b, residentLook(b,false), b.x, b.y, null, dt, { idleYaw: heading, snap: mind ? 5 : 0, gaze: mind?.gaze, bow: mind?.bow, chore: mind?.gesture, listening: !!mind?.engaged, hide: b.iT > 0.4 && Math.floor(t * 14) % 2 }); if (!c) continue; if (b.atkT > c.atk + 0.05) swing(c.ch, 0.3); c.atk = b.atkT || 0; }
    const termSpeaker=G.registerScene?G.cine:null;
    let counted=false;
    for (const n of G.npcs) {
      const focused=n===termSpeaker,near=focused||Math.hypot(n.x-P.x,n.y-P.y)<80;
      const rest=n.post?Math.PI/2-(DIRS[n.face]??0):(h2(n.x,n.y)-.5)*1.2;
      const facing=near?Math.atan2(P.x-n.x,P.y-n.y):rest;
      const talk=focused?G.cineSpeaking:G.talkNpc===n||!!n.cutTalk;
      // Classic keeps its city manners. A scripted focus or party keeps its own.
      let mind=null,heading=facing,greet='',eyes='';
      n.waving=false;
      if(!classicWorld&&!focused&&!n.party&&!n.hide&&(near||talk||minds.has(n))){
        mind=minds.get(n);
        if(!mind)minds.set(n,mind=demeanor());
        const known=near?familiarity(n.id,P.stats,G.clock.day):0,talking=G.talkNpc===n||!!n.cutTalk;
        attend(mind,G.time,G.streetPaused?0:dt,Math.hypot(n.x-P.x,n.y-P.y)/TS,!P.moving,known,
          !talking&&heroBusy(),G.gentle,talking);
        if(mind.speak&&(greet=neighborLine(n.id,known,mind.lines))){
          // Keep the same subtitle queue, warnings, voice and interruption rules.
          const remark=P.stats.lostForest?.campaign&&gearRemark(n.id,known,mind,chars.get(P));
          const said=G.greetTraveler(n.name,remark?.line||greet,1);
          if(remark&&said===remark.line)(mind.remarked??=new Set()).add(remark.item);
          spoke(mind,G.time,said);
        }
        eyes=noticeGear(mind,known);
        // Finish a wave before setting off again.
        if(mind.gesture)n.waving=true;
        if(mind.hold)heading=faceToward(mind,facing);
        else{
          mind.heading=null;
          // Stand as you were. Only look round for a new heading out of earshot.
          if(n.moving)mind.rest=null;
          else if(mind.rest===null||!near)mind.rest=rest;
          heading=mind.rest??facing;
        }
      }
      if(mind?.saying&&voiceFrame?.speaker&&voiceFrame.speaker!==n.name){mind.saying=false;mind.sayUntil=-Infinity}
      const saying=!!mind?.saying&&!G.gentle;
      // A recording can outlast the passing remark's own gesture.
      const heard=!G.gentle&&voiceFrame?.speaker===n.name;
      // Takings in hand, eyes on them. The sale itself is already done.
      const sale=G.purchase?.n===n&&G.time<G.purchase.until&&!n.moving?G.purchase:null;
      let palms=null;
      if(sale){
        const toward=Math.atan2(P.x-n.x,P.y-n.y);
        palms=saleLook.set(n.x/TS+Math.sin(toward)*.3,gy(n.x,n.y)+PS,n.y/TS+Math.cos(toward)*.3);
      }
      const seller=person(n,residentLook(n,true),n.x,n.y,focused?facing:null,dt,{
        look:palms,regard:eyes,principal:true,hands:!sale,
        idleYaw:heading,voiceRole:focused||talk||saying||heard?n.name:null,talk:talk||saying||heard,dance:!focused&&!!n.party,snap:focused?45:5,
        still:focused,listening:focused&&!talk||!!mind?.engaged&&!talk&&!saying&&!heard,testimony:focused?(G.tagPage?"turnTags":n.id):null,measure:focused&&G.measureScene,
        gaze:mind?.gaze,bow:mind?.bow,chore:sale?null:mind?.gesture
      });
      if(sale){
        (coins??=coinCount(scene)).show(seller?.ch,G.time-sale.from,sale.until-G.time,G.gentle);
        counted=true;
      }
    }
    if(!counted)coins?.hide();
    let shades=0;
    const wetStreet=G.clock.rain&&!G.indoor&&!G.saver;
    for (const w of walkers) { if (w.hide) continue;
      const rainshade=wetStreet&&shades<actors.umbrellas&&!w.ham&&!(w.panic>0)&&w.index%3!==0;
      const walking=person(w, w.look, w.x * TS, w.z * TS, w.talk ? Math.atan2(P.x / TS - w.x, P.y / TS - w.z) : w.faceTo??null, dt, {rainshade,talk:w.talk || (!!w.friend && !w.hide && !(w.panic>0) && (w.reply ? cityTime>=w.until-1.7 : cityTime<w.until-1.7))});
      if(rainshade&&walking?.ch.root.visible)rainGear(walking.ch,shades++);
    }
    for(let i=shades;i<umbrellas.length;i++)umbrellas[i].visible=false;
    if (classicWorld) for (const c of G.street || []) { const k = (c.name || '').length; person(c, look3(c.look, c.name === 'Snatcher' ? { sword: false, avatar: 6, face: 2, modern: 1, shirt: '#22242e', cap: '#16181f', boots: '#16181f', legs: '#2a2c36', coat: '#22242e', trim: '#ff4f7b' } : { sword: false, avatar: c.relay ? 0 : 1 + k % 6, face: k % 5, modern: 1 + k % 4, shirt: W_TEE[k % W_TEE.length], boots: '#f0f0f4' }), c.x, c.y, null, dt, { talk: c.talk, idleYaw: c.talk ? Math.atan2(G.P.x - c.x, G.P.y - c.y) : undefined }); } // a street event: the snatcher and the one he robbed
    if (classicWorld) for (const o of G.footBeat || []) {
      const dx=P.x-o.x,dy=P.y-o.y;
      if (dx*dx+dy*dy>32*32*TS*TS) continue;
      const talking=!P.car && dx*dx+dy*dy<4*TS*TS;
      person(o,look3(o.look,{sword:false,modern:1,shirt:'#2a3f6e',cap:'#1c2440',boots:'#16181f',legs:'#1f2a44',coat:'#2a3f6e',trim:'#e8eef8'}),o.x,o.y,talking?Math.atan2(dx,dy):null,dt,{talk:talking});
    }
    if (classicWorld) for (const c of G.cops || []) person(c, look3(c.look, { sword: false, avatar: 1 + c.name.length % 6, face: c.name.length % 5, modern: 1, shirt: '#2a3f6e', cap: '#1c2440', boots: '#16181f', legs: '#1f2a44', coat: '#2a3f6e', trim: '#e8eef8' }), c.x, c.y, null, dt, { talk: c.zap > 0 }); // officers in navy with peaked caps
    for (const h of G.thugs || []) { const k = h.i || 0, c = person(h.ref, look3(h.look, { sword: false, avatar: 1 + k % 6, arms: true, face: k % 5, modern: 1 + k % 3, shirt: h.shirt, coat: h.shirt, trim: '#ff4f7b', legs: '#2a2c36', boots: '#16181f', cap: k % 2 ? '#ff4f7b' : null, ...h.garb }), h.x, h.y, h.down ? null : h.yaw, dt, { down: h.down, stance: h.stag ? 'stag' : h.wind ? 'wind' : h.guard ? 'guard' : null, always: !h.down, snap: 14, talk: !!(h.ref && h.ref.cutTalk) }); // the Crimson Fang: dark jackets, pink trim
      // Downed actors remain in the simulation when their rig is culled.
      // Only skip this actor so the rest of the scene and cleanup still run.
      if (!c) continue;
      if (c.ch.setWep) c.ch.setWep(h.wep); if (h.big) c.ch.root.scale.setScalar(PS * 1.18); if (h.atkT > (c.atk || 0) + 0.05) { if (h.wep === 'fist') punch(c.ch, c.blow = (c.blow || 0) + 1); else swing(c.ch, 0.36, 1); } c.atk = h.atkT || 0;
      if (h.hit > (c.hitWas || 0) + .03 && !h.down) flinch(c.ch); c.hitWas = h.hit || 0; }
    drawRoadFolk(dt);
    fightMarks(t);
    for (const x of G.extras || []) { const k = (x.look.hair || '').length; person(x, look3(x.look, { sword: false, avatar: 1 + k % 6, face: k % 5, modern: 1 + k % 4, shirt: W_TEE[k % W_TEE.length], boots: '#f0f0f4' }), x.x, x.y, null, dt, { idleYaw: Math.atan2(G.P.x - x.x, G.P.y - x.y), talk: x.wave, snap: 5 }); } // taxi fares waving at the kerb
    konClerk(dt); subFolk(dt); roomFolk(dt); if (classicWorld) rescueDraw(dt, G.time);
    if(G.touch||posing)(touchFx??=makeTouches(scene,posy))(G.touch,{hero:chars.get(G.P)?.ch,clerk:touchClerk,
      room:G.room&&roomFx?.g,floor:G.room?roomY(G.room):0,height:(x,z)=>gy(x*TS,z*TS),gentle:G.gentle});
    posing=!!G.touch;
    for (const [, p] of G.net.peers) { const c = person(p, look3(p.look || {}, p.look && p.look.avatar ? {} : { avatar: 4 }), p.rx, p.ry, null, dt, { idleYaw: Math.PI / 2 - (DIRS[p.face] ?? Math.PI / 2), down: p.dead }); if (!c) continue; if (p.atk && !c.atk) swing(c.ch, 0.3); c.atk = p.atk ? 1 : 0; }
    courtEtiquette(t);
    for (const [e, c] of chars) if (c.seen !== frame) { retirePerson(c); chars.delete(e); }
  }

  /* ---------- creatures ---------- */
  const beasts = new Map(), CS = { oni: 0.96, glassback: 0.95, drone: 0.72, slime: 0.82, hare: 1.05, wolf: 1.1, boar: 1.2, shade: 1.12, ember: 1 };
  const TINT = { 3: { slime: '#6a9a5a', shade: '#3f8a80', wolf: '#5a7a6a' }, 4: { slime: '#bfe6ff', shade: '#c4ccec', wolf: '#c8d4f0', boar: '#9aa6c4' }, 5: { slime: '#b890ff', shade: '#7a62c4', wolf: '#8a7aa6', boar: '#5a4a76' } };
  // Approximate the crown of the cottage path (verge in forest.js).
  // Height samples cost only a grid lookup. No raycasts against scenery.
  function pathRise(x,z){
    if(FL!==1||!G.eclipseTerrain||z<201.82||z>219.02||Math.abs(x-440.54)>1.7)return 0;
    const edge=Math.abs(x-trailX(z))/(1.37*(.84+.095*Math.sin(z*1.63)));
    return Math.max(0,.017-.008*edge-.041*edge**12);
  }
  const puddleShape=new T.CircleGeometry(.36,11);
  const puddleSurface=new T.MeshBasicMaterial({color:0x688b9f,transparent:true,opacity:.55,depthWrite:false});
  const pawGround=(x,z)=>gy(x*TS,z*TS)+pathRise(x,z);
  let pawTrail=null;
  const pawSoil=(x,z)=>pawSurface(world,x,z,cave,deckY(x,z),frameChild?.frost?1:frost.value);
  function beast(e, mk, x, y, dt, t, o = {}) {
    if(!G.started)return;
    let c = beasts.get(e);
    if(G.sleep&&e===G.pet){
      const pose=bedside(G.sleep,e,x/TS,y/TS,e.kind==='cat',true);
      x=pose.x*TS;y=pose.z*TS;o.pose=pose;o.yaw=pose.yaw;
      if(o.lift)o.lift*=Math.min(1,Math.max(0,2.6-G.sleep.t,G.sleep.t-4.5));
    }
    if(e!==G.boss && !o.sky && ((o.cull && Math.hypot(x-G.P.x,y-G.P.y)>o.cull*TS) ||
        (!o.room && chunks && !chunks.visAt(x/TS,y/TS)) || (e.kind!=='ember' && !inShot(x,y,3,2.5,o.lift||0)))) {
      if(c){
        c.px=x;c.py=y;c.outer.visible=false;
        if(c.outer.parent)scene.remove(c.outer);
        if(frame-c.lastInView<90)c.seen=frame;
      }
      return;
    }
    if(c && !c.outer.parent)scene.add(c.outer);
    if (!c) { const cr = mk(), outer = new T.Group(); for (const m of cr.mats) m.userData.o = m.opacity; cr.root.traverse(m => { if (m.isMesh && !m.material.isMeshBasicMaterial) m.castShadow = true; }); outer.add(cr.root); scene.add(outer); c = { cr, outer, px: x, py: y, sp: 0, yaw: 0 }; beasts.set(e, c); }
    c.seen=c.lastInView=frame;
    const dx=x-c.px,dy=y-c.py;
    c.px=x;c.py=y;
    // A shove moves the root, not the legs. Ignore motion dominated by
    // knockback when picking a gait and facing. Keep a real retreat or rush.
    let v=Math.hypot(dx,dy)/TS/Math.max(dt,.001);
    if(v>0 && (e.kx||e.ky) && !(e.fear>0) && !e.hunter){
      const kx=e.kx||0,ky=e.ky||0;
      if(dx*kx+dy*ky>0 && (e.stun>0||e.stag>0||v*TS<1.5*Math.hypot(kx,ky)))v=0;
    }
    c.sp+=(Math.min(v,12)-c.sp)*Math.min(1,dt*10);
    const P = G.P, want = o.yaw !== undefined ? o.yaw : v > 0.5 ? Math.atan2(dx, dy) : Math.hypot(P.x - x, P.y - y) < 160 ? Math.atan2(P.x - x, P.y - y) : c.yaw; c.yaw = lerpAng(c.yaw, want, Math.min(1, dt * 8));
    if(e.hunter&&(e.seize||e.counterTime!=null))c.yaw=want;
    const r = c.outer, s = o.scale || 1; r.position.set(x / TS, gy(x, y) + (o.lift || 0), y / TS); r.rotation.y = c.yaw; r.scale.setScalar(s);
    if (e === G.pet) {
      if (c.tint !== e.tint) {
        c.tint = e.tint;
        if (c.cr.tint) c.cr.tint(e.tint);
        else if (c.cr.mats[0]) {
          const coat = c.cr.mats[0].color;
          c.original ||= coat.clone();
          if (e.tint) coat.set(e.tint); else coat.copy(c.original);
        }
      }
      const joy = G.gentle || G.sleep ? 0 : e.joy || 0;
      r.rotation.z = joy ? Math.sin(joy*8)*.12 : 0;
      if (joy && e.reaction === 'play') r.position.y += .18*Math.abs(Math.sin(joy*Math.PI*2.5));
    }
    if(mk===trailAnimals.deer){
      o.pace=Math.min(v,3.6);
      // Fit the slope at both pairs of
      // hooves instead of balancing the entire animal on the centre point.
      const dx=Math.sin(c.yaw),dz=Math.cos(c.yaw),len=.56*s*TS,width=.2*s*TS;
      const front=gy(x+dx*len,y+dz*len),back=gy(x-dx*len,y-dz*len);
      const right=gy(x+dz*width,y-dx*width),left=gy(x-dz*width,y+dx*width);
      const pitch=clamp(Math.atan((back-front)/(1.12*s)),-.54,.54);
      const roll=clamp(Math.atan((right-left)/(.4*s)),-.35,.35);
      const k=c.pitch==null?1:1-Math.exp(-dt*18);
      c.pitch=(c.pitch??0)*(1-k)+pitch*k;
      c.roll=(c.roll??0)*(1-k)+roll*k;
      r.rotation.set(c.pitch,c.yaw,c.roll,'YXZ');
      r.position.y+=clamp((front+back)*.5-r.position.y,-.12,.12);
    }
    if(o.paw)o.calm=!!G.eclipseTerrain&&!G.gentle&&!G.sleep&&!G.cut&&!G.cine&&!G.talkNpc&&Math.hypot(x-P.x,y-P.y)<5*TS;
    // Lap at the shore or in rain pools on level soil. Suppress on decks,
    // inside rooms and for explicitly posed story animals.
    if(c.pool)c.pool.visible=false;
    if(o.calm&&!o.room&&!o.pose&&!G.indoor&&c.sp<.12&&!cave?.[(y/TS|0)*N+(x/TS|0)]){
      const a=x/TS+Math.sin(c.yaw)*s*.88,b=y/TS+Math.cos(c.yaw)*s*.88;
      const shore=world.tiles[(b|0)*N+(a|0)]<=WATER&&!deckY(a,b)&&Math.abs(r.position.y-WL)<.12;
      const puddle=!shore&&WET.value>.46&&pawSoil(a,b)===1&&Math.abs(pawGround(a,b)-r.position.y)<.045;
      o.water=shore||puddle;
      if(puddle){
        if(!c.pool){
          c.pool=new T.Mesh(puddleShape,puddleSurface);
          c.pool.name='Rain pool';
          c.pool.rotation.x=-Math.PI/2;
          c.pool.scale.set(1,.69,1);
          r.add(c.pool);
        }
        if(!c.poolAt)c.poolAt={x:a,z:b};
        const dx=(c.poolAt.x-x/TS)/s,dz=(c.poolAt.z-y/TS)/s;
        const sin=Math.sin(c.yaw),cos=Math.cos(c.yaw);
        c.pool.visible=true;
        c.pool.position.set(cos*dx-sin*dz,(pawGround(c.poolAt.x,c.poolAt.z)-r.position.y+.016)/s,sin*dx+cos*dz);
        o.water=Math.hypot(c.poolAt.x-a,c.poolAt.z-b)<.19*s;
      }
    }
    if(c.poolAt&&!c.pool.visible)c.poolAt=null;
    c.cr.tick(o.pose||e, dt, t, c.sp, o); // tick poses the inner group; the outer one holds the place in the world
    if(mk===trailAnimals.dog||mk===trailAnimals.cat){
      if(o.room||o.pose)c.cr.plant(null);
      else {
        r.position.y+=pathRise(x/TS,y/TS);
        c.cr.plant(pawGround,x/TS,y/TS,r.position.y-(o.lift||0),c.yaw,s,dt);
      }
    }
    if(o.paw&&G.eclipseTerrain&&!o.room&&!o.pose&&!G.indoor&&!o.lift&&!(e.joy>0)){
      if(!pawTrail){pawTrail=pawprints(pawGround,pawSoil);scene.add(pawTrail)}
      pawTrail.userData.step(c.paw||={},o.paw==='cat',x/TS,y/TS,c.yaw,dt,frame);
    }
    const fade = clamp(o.fade === undefined ? 1 : o.fade), hit = clamp((e.hit||0)/.12);
    for (const m of c.cr.mats) { if(!m.userData.ember)m.emissive.setRGB(hit*.86,hit*.48,hit*.29); const op = m.userData.o * fade; if (m.opacity !== op) { m.opacity = op; m.transparent = op < 1; } }
    r.visible = fade > 0.02 && G.started; return c;
  }
  // elemental auras: a small glowing sigil over a foe that carries one, and a shell of ice round a frozen foe
  const EL_COL = { pyro: '#ff6a2b', hydro: '#4fb4ff', electro: '#b57aff', cryo: '#9fefff', anemo: '#5fe0c8' };
  const elTex = {}; const sigil = el => elTex[el] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), col = EL_COL[el];
    const g = x.createRadialGradient(32, 32, 4, 32, 32, 31); g.addColorStop(0, col); g.addColorStop(0.55, col + 'aa'); g.addColorStop(1, col + '00'); x.fillStyle = g; x.beginPath(); x.arc(32, 32, 31, 0, 7); x.fill();
    x.fillStyle = '#ffffff'; x.strokeStyle = '#ffffff'; x.lineWidth = 3.2; x.lineCap = x.lineJoin = 'round'; x.beginPath();
    if (el === 'pyro') { x.moveTo(32, 14); x.bezierCurveTo(46, 28, 44, 50, 32, 50); x.bezierCurveTo(20, 50, 18, 36, 26, 28); x.bezierCurveTo(28, 36, 32, 36, 32, 30); x.closePath(); x.fill(); }
    else if (el === 'hydro') { x.moveTo(32, 13); x.bezierCurveTo(44, 30, 46, 36, 46, 39); x.arc(32, 39, 14, 0, Math.PI); x.bezierCurveTo(18, 36, 20, 30, 32, 13); x.fill(); }
    else if (el === 'electro') { x.moveTo(36, 12); x.lineTo(22, 35); x.lineTo(31, 35); x.lineTo(27, 52); x.lineTo(43, 28); x.lineTo(34, 28); x.closePath(); x.fill(); }
    else if (el === 'cryo') { for (let i = 0; i < 3; i++) { const a = i * Math.PI / 3; x.moveTo(32 + Math.cos(a) * 17, 32 + Math.sin(a) * 17); x.lineTo(32 - Math.cos(a) * 17, 32 - Math.sin(a) * 17); } x.stroke(); }
    else { x.arc(32, 32, 13, 0.3, 5.2); x.stroke(); x.beginPath(); x.arc(32, 32, 6, 2.2, 7.6); x.stroke(); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; })();
  const sigils = [], ices = [], sights = [], sightGeo = new T.CylinderGeometry(0.012, 0.012, 1, 4).translate(0, 0.5, 0); let sigN = 0, iceN = 0;
  const iceGeo=new T.IcosahedronGeometry(.62,1);
  // Clear facets over the face, frosted planes at glancing angles.
  const iceMat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying float edge;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        float grazing=1.-max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
        edge=grazing*grazing;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying float edge;
      void main(){
        gl_FragColor=vec4(mix(vec3(.32,.67,.91),vec3(.89,1.,1.),edge),.08+.76*edge);
      }`
  });
  const shields = [], shGeo = new T.IcosahedronGeometry(1, 2), EL_SH = { pyro: '#ff6a2b', hydro: '#4fb4ff', electro: '#b57aff', cryo: '#9fefff' }; let shN = 0;
  const sigilScreen=new T.Vector3();
  function elMark(e, s, lift) {
    const el = G.auraOf && G.auraOf(e), x = e.x / TS, z = e.y / TS, y = gy(e.x, e.y) + (lift || 0);
    if (el) { let m = sigils[sigN]; if (!m) { m = new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, depthTest: false, fog: false })); m.renderOrder = 5; scene.add(m); sigils.push(m); } sigN++;
      if (m.material.map !== sigil(el)) { m.material.map = sigil(el); m.material.needsUpdate = true; } m.position.set(x, y + s * 1.15 + 0.55, z);
      m.scale.setScalar(.42);
      // Keep the small-screen quest and map band clear of floating aura icons.
      m.visible=camera.aspect>=1 || sigilScreen.copy(m.position).project(camera).y<.45;
    }
    const sh = G.shieldOf && G.shieldOf(e); if (sh) { let m = shields[shN]; if (!m) { m = new T.Mesh(shGeo, new T.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.4, transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.2, depthWrite: false, side: T.DoubleSide })); m.renderOrder = 3; scene.add(m); shields.push(m); }
      shN++; const c = EL_SH[sh.el]; m.material.color.set(c); m.material.emissive.set(c); m.material.opacity = 0.2 + sh.k * 0.18 + sh.f * 0.8; m.material.emissiveIntensity = 0.35 + sh.f * 2; m.visible = true;
      const r = s * (0.95 + Math.sin(e.t * 3) * 0.03); m.position.set(x, y + s * 0.5, z); m.scale.setScalar(r); m.rotation.y = e.t * 0.6; }
    if (e.frozen > 0) { let m = ices[iceN]; if (!m) { m = new T.Mesh(iceGeo, iceMat); scene.add(m); ices.push(m); } iceN++; m.visible = true; m.position.set(x, y + s * 0.45, z); m.scale.set(s * 1.1, s * 0.95, s * 1.1); m.rotation.y = e.x * 0.1; }
  }
  let rimeFactory,rimePending=false,rimeRetry=0;
  function warmRime(){
    if(rimeFactory||rimePending||performance.now()<rimeRetry)return;
    rimePending=true;
    import('./bound.js').then(m=>m.loadRime()).then(create=>{rimeFactory=create}).catch(()=>{
      rimeRetry=performance.now()+10000;
    }).finally(()=>{rimePending=false});
  }
  // The tall cloak can fill the entire view when the camera pulls back at
  // the banners. Fade it only across the line from the lens to the child.
  // Looking back still shows the Hunter waiting there. Never dim its close-ups.
  function pursuitFade(e){
    const phase=G.hunt?.ph;
    if(phase!=='run'&&phase!=='watch')return e.fade;
    const x=G.P.x/TS,z=G.P.y/TS,dx=camera.position.x-x,dz=camera.position.z-z;
    const hx=e.x/TS-x,hz=e.y/TS-z;
    const along=(hx*dx+hz*dz)/Math.max(.001,dx*dx+dz*dz);
    if(along<=0)return e.fade;
    const t=Math.min(1,along),a=hx-dx*t,b=hz-dz*t;
    return (e.fade??1)*T.MathUtils.smoothstep(a*a+b*b,.72,2.25);
  }
  function creatures(dt, t, gateFilm) {
    const tint = TINT[FL] || {}; sigN = iceN = shN = 0;
    const omen=G.roadOmen;
    if(omen&&!gateFilm)beast(omen,CREATURE.hunter,omen.x,omen.y,dt,t,{scale:.94,gentle:G.gentle,yaw:omen.echoYaw});
    for (const e of G.enemies) {
      if (e.dead || e.wb || e.wbPart || e.kind === 'thug') continue;
      // A wild hare lives in the enemy list. Park it along with idle
      // roamers for the prop inserts, preserving the rig and simulation.
      if(gateFilm){restAnimal(e);continue}
      const bound=e.forestShade&&e.kind==='shade'&&boundFactory;
      // A slow connection may have put the fallback on screen first.
      const v=G.eVar?G.eVar(e):null;
      const wolf=e.kind==='wolf';
      if(wolf&&!rimeFactory&&Math.abs(e.x-G.P.x)+Math.abs(e.y-G.P.y)<24*TS)warmRime();
      const detailed=bound||(wolf&&rimeFactory);
      const previous=detailed&&beasts.get(e);
      if(previous&&previous.cr.root.name!==(wolf?'RimeWolf':'BoundShade')){
        scene.remove(previous.outer);
        for(const material of previous.cr.mats)material.dispose();
        beasts.delete(e);
      }
      const mk=detailed||(e.hunter&&CREATURE.hunter)||(e.kind==='ember'?CREATURE.revenant:CREATURE[e.kind])||CREATURE.slime;
      const choir=e.west&&e.kind==='shade';
      const scale=(CS[e.kind]||1)*(choir?(e.riftBoss?1.14:.79):e.rare?1.4:1)*(v&&v.s||1);
      const aim=e.kind==='ember'&&e.state==='tell'&&e.castAngle!=null?Math.PI/2-e.castAngle:
        e.kind==='slime'&&e.heading!=null?Math.PI/2-e.heading:
        e.hunter&&e.counterTime!=null?e.counterYaw+Math.PI:
        e.hunter&&e.openArm?Math.atan2(G.P.x-e.x,G.P.y-e.y):
        e.hunter&&e.echoYaw!=null?e.echoYaw:
        e.hunter&&e.seize?Math.atan2(G.P.x-e.x,G.P.y-e.y):
        wolf&&e.listenUntil>e.t?e.listenYaw:
        e.kind==='wolf'&&e.state==='crouch'?Math.atan2(e.lx-e.x,e.ly-e.y):
        e.kind==='boar'&&e.state==='scrape'?Math.PI/2-e.la:
        e.kind==='shade'&&(e.sw>0||e.sd>0)?Math.PI/2-e.sa:
        choir?Math.atan2(G.P.x-e.x,G.P.y-e.y):undefined;
      const stride=e.forestShade&&e.kind==='shade'?G.shadeOffset:0;
      const actor=beast(e,()=>mk(v?v.c:tint[e.kind]),e.x,e.y-(e.returnOffset||0)-stride*TS,dt,t,{gentle:G.gentle,scale:e.hunter ? .94 : scale,fade:e.hunter?pursuitFade(e):e.fade,yaw:e.great&&e.state!=='idle'?Math.PI/2-e.la:aim,lift:e.great?(e.air||0)*1.7:0});
      if(actor?.outer.visible&&!G.indoor&&contacts.count<contacts.instanceMatrix.count&&e.kind!=='drone'&&e.kind!=='ember'&&
         !(e.fade<.5)&&Math.hypot(e.x-G.P.x,e.y-G.P.y)<15*TS){
        const pos=actor.outer.position;
        const width=scale*1.58*(e.air>0?.7:1);
        contactMatrix.makeScale(width,1,width);
        contactMatrix.setPosition(pos.x,gy(e.x,e.y-stride*TS)+.028,pos.z);
        contacts.setMatrixAt(contacts.count++,contactMatrix);
      }
      if(!e.hunter&&!(e.fade<.5)&&Math.hypot(e.x-G.P.x,e.y-G.P.y)<24*TS)elMark(e,scale,e.kind==='ember'&&actor?scale*(actor.cr.root.position.y-.5):0);
    }
    if(contacts.count)contacts.instanceMatrix.needsUpdate=true;
    { let n = 0; for (const e of G.enemies) { if (e.dead || e.kind !== 'drone' || e.state !== 'tell' || e.ax === undefined) continue; let m = sights[n]; if (!m) { m = new T.Mesh(sightGeo, new T.MeshBasicMaterial({ color: '#ff2f55', transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false })); scene.add(m); sights.push(m); } n++;
        const sx = e.x / TS, sz = e.y / TS, sy = gy(e.x, e.y) + (1 + e.h * 0.064) * 0.95 - 0.02, tx = e.ax / TS, tz = e.ay / TS, ty = gy(e.ax, e.ay) + 0.7; _hv.set(tx - sx, ty - sy, tz - sz); const L = _hv.length(); _hv.normalize();
        m.position.set(sx, sy, sz); m.quaternion.setFromUnitVectors(_hu, _hv); m.scale.set(1, L, 1); m.material.opacity = 0.35 + 0.45 * Math.abs(Math.sin(t * 30)); m.visible = true; }
      for (let i = n; i < sights.length; i++) sights[i].visible = false; }
    for (let i = sigN; i < sigils.length; i++) sigils[i].visible = false; for (let i = iceN; i < ices.length; i++) ices[i].visible = false; for (let i = shN; i < shields.length; i++) shields[i].visible = false;
    const b = G.boss;
    if (b) { const P = G.P, fd = b.phase === 'fade' ? clamp(1 - b.t / 1.4) : 1, yaw = Math.atan2(P.x - b.x, P.y - b.y);
      // Match the charging muzzle to the lane and the lantern to the
      // projectile origin (34 world pixels above the feet).
      const storyScale=P.stats.lostForest?.campaign&&P.stats.lostForest.mode!=='hardcore';
      if (b.kind === 'stag') beast(b, () => storyScale?cinderStag(G.gentle):stag({ coat: '#3a2a28', belly: '#5a4038', dark: '#1a1418', antler: '#ff8a3a', glow: true, eye: '#ffd23a' }), b.x, b.y, dt, t, { scale: (storyScale?1.12:1.85) * (0.3 + 0.7 * clamp(b.rise)), fade: fd, rear: b.rear || 0, low: b.dash ? 1 : 0, yaw: b.dash ? Math.atan2(Math.cos(b.dash.a ?? 0), Math.sin(b.dash.a ?? 0)) : yaw });
      else beast(b, () => storyScale&&FL===4 ? silverDouble(G.gentle) : storyScale&&FL===3 ? tideKeeper(G.gentle) : storyScale&&FL===1 ? choirHollow(G.gentle) : hollow(FL === 3 ? { cloak: '#1f6c68', glow: '#bfe6ff' } : FL === 4 ? { cloak: '#9aa6c4', dark: '#5a6688', glow: '#ffd23a' } : FL === 5 ? { cloak: '#4a3080', glow: '#ffd88a' } : {}), b.x, b.y, dt, t, { scale: storyScale ? .81 : 1.25, fade: fd, lift: (clamp(b.rise) - 1) * 6, yaw }); }
    const pet = G.pet;
    if(quietAnimals){
      if(pet)restAnimal(pet);
      for(const a of G.fauna||[])restAnimal(a);
    }else{
    if (pet) { const k = pet.kind; if (k === 'wisp') beast(pet, CREATURE.ember, pet.x, pet.y, dt, t, { scale: 0.42, lift: 0.5 }); else if (k === 'shiba') beast(pet, () => FAUNA.dog(), pet.x, pet.y, dt, t, { scale: 0.55, paw: 'dog' });
      else if (k === 'cat') beast(pet, () => FAUNA.cat('#d9d6de', '#ffffff', '#4f9dff'), pet.x, pet.y, dt, t, { scale: 0.5, paw: 'cat' }); else if (k === 'whelp') beast(pet, () => FAUNA.dragon('#b46aff', '#4a2f8a', '#ffd0ff'), pet.x, pet.y, dt, t, { scale: 0.3, lift: 0.9 + Math.sin(t * 2) * 0.12 });
      else beast(pet, CREATURE.hare, pet.x, pet.y, dt, t, { scale: 0.8 }); }
    // the city's animals: near ones only (pigeons nearer still), and the dragons always, high over the roofs
    for (const a of G.fauna || []) { if (a.kind === 'dragon') { beast(a, () => FAUNA.dragon(...a.col), a.x, a.y, dt, t, { scale: 3.2, lift: a.lift || 24, sky: true }); continue; }
      if (a.kind === 'pigeon') beast(a, () => FAUNA.pigeon(), a.x, a.y, dt, t, { scale: 0.42, lift: (a.z || 0) * 0.45, cull: actors.bird });
      else beast(a, () => FAUNA[a.kind](...a.col), a.x, a.y, dt, t, { scale: a.kind === 'dog' ? 0.44 : 0.4, cull: actors.pet, paw: a.kind === 'dog' || a.kind === 'cat' ? a.kind : null }); }
    }
    for (const [e, c] of beasts) if (c.seen !== frame) { scene.remove(c.outer); for (const m of c.cr.mats) m.dispose(); beasts.delete(e); }
  }

  /* ---------- effects ---------- */
  const fx = new T.Group(); scene.add(fx);
  function pool(mk) { const items = []; let n = 0; return { begin() { n = 0; }, get() { let o = items[n]; if (!o) { o = mk(); items.push(o); fx.add(o); } o.visible = true; n++; return o; }, end() { for (let i = n; i < items.length; i++) items[i].visible = false; } }; }
  const bm = (color, add) => new T.MeshBasicMaterial({ color, transparent: true, depthWrite: false, side: T.DoubleSide, blending: add ? T.AdditiveBlending : T.NormalBlending, fog: !add });
  const flatG = g => { g.rotateX(-Math.PI / 2); return g; };
  // A flat, single mesh shows one face per pixel, so one pass draws the same
  // picture without three.js re-resolving the shader for each side.
  const flatM = (color, add) => { const m = bm(color, add); m.forceSinglePass = true; return m; };
  let bossWide = 0, bossSide = 0, bossLift = 0;
  let roomHeading = null;
  let camLift = 0, followHeight = 0, followX = 0, followZ = 0, followSpace = null;
  // A walked doorway keeps the view and the stick; only the arm eases to the new space.
  const cottageDoor={home:"keeperHome"};
  let doorSeen=0, doorGlide=null, doorway=null, doorLens=0, doorPrevX=0, doorPrevZ=0, lensWay=0;
  const lastShot={yaw:0,pitch:.46,dist:9};
  const lastTarget=new T.Vector3();
  let viewReturn=null;
  const G_RING = flatG(new T.RingGeometry(0.93, 1, 48)), G_DISC = flatG(new T.CircleGeometry(1, 40)), G_PLANE = flatG(new T.PlaneGeometry(1, 1)), G_ARC = flatG(new T.RingGeometry(0.75, 1.55, 20, 1, -1.05, 2.1)), G_ARC2 = flatG(new T.RingGeometry(1.2, 1.5, 20, 1, -0.9, 1.8)), G_BAND = flatG(new T.RingGeometry(0.8, 1, 40));
  const pTele = pool(() => { const g = new T.Group(), a = new T.Mesh(G_RING, flatM('#7be08f')), b = new T.Mesh(G_DISC, flatM('#7be08f')); g.add(a, b); g.userData = { a, b }; return g; });
  const pLane = pool(() => new T.Mesh(G_PLANE, flatM('#ff8a3a')));
  const pOrb = pool(() => { const g = new T.Group(), a = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), bm('#ffffff')), b = new T.Mesh(new T.SphereGeometry(0.34, 10, 8), bm('#7be08f', true)); g.add(a, b); g.userData = { a, b }; return g; });
  let rightTrail,leftTrail;
  function bladeLight(P){
    const ch=chars.get(P)?.ch, art=ch?.art;
    if(!ch || (!art && !(ch.swingT>0)) || !ch.root.visible || P.dead || !ch.gear.sword ||
      (ch.wep!=='blade' && ch.wep!=='twin') || G.sceneHandsBusy){
      rightTrail?.clear(); leftTrail?.clear();
      return;
    }
    if(art){
      const u=art.u;
      const cutting=art.ph==='act' && (art.id==='flare'?u<.37:art.id==='cross'?u<=.22||u>=.3&&u<.56:true);
      // Use simulation seconds, not render frames, so a frozen hit holds its streak.
      (rightTrail??=bladeTrail(fx)).draw(cutting?ch.gear.sword:null,art,art.elapsed,art.col,true,art.id==='comet');
      leftTrail?.clear();
      return;
    }
    const stroke=G.stroke;
    // Keep trail ages in seconds as a blade rebounds through earlier poses.
    const u=1-ch.swingT/ch.swingD,t=stroke?stroke.age:ch.swingD-ch.swingT;
    if(stroke?.form==='parry'){rightTrail?.clear();leftTrail?.clear();return}
    const tint=stroke?stroke.tint:P.edgeColor;
    const cutting=stroke?.result!=='block';
    (rightTrail??=bladeTrail(fx)).draw(cutting&&u>=.18&&u<.65?ch.gear.sword:null,ch.swingAtT,t,tint,ch.swingCut===2||stroke?.flow>0,ch.swingCut===3);
    if(ch.twin && ch.offBlade){
      const delayed=stroke?.leftU??(u-(ch.swingCut===2?0:.17));
      (leftTrail??=bladeTrail(fx)).draw(delayed>=.18&&delayed<.65?ch.offBlade:null,ch.swingAtT,t,tint,false,false);
    }else leftTrail?.clear();
  }
  const RIBN = 48, RIB_IDX = (() => { const a = []; for (let i = 0; i < RIBN - 1; i++) a.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); return a; })(), _c = new T.Color();
  const pRib = pool(() => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(RIBN * 6), 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(RIBN * 6), 3)); g.setIndex(RIB_IDX);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, fog: false })); m.frustumCulled = false; return m; });
  const pSlash = pool(() => { const g = new T.Group(), a = new T.Mesh(G_ARC, flatM('#cfe8ff', true)), b = new T.Mesh(G_ARC2, flatM('#ffffff', true)); b.position.y = 0.01; g.add(a, b); g.userData = { a, b }; return g; });
  const pRing = pool(() => new T.Mesh(G_BAND, flatM('#ffffff', true)));
  const pFlame = pool(() => { const g = new T.Group(); g.add(new T.Mesh(new T.ConeGeometry(0.16, 0.6, 6).translate(0, 0.3, 0), bm('#ff4422', true)), new T.Mesh(new T.ConeGeometry(0.09, 0.4, 5).translate(0, 0.2, 0), bm('#ff7a4a', true))); return g; });
  const pTell = pool(() => { const g = new T.Group(), mat = () => new T.MeshBasicMaterial({ color: '#ff2f55', transparent: true, opacity: .2, depthWrite: false, toneMapped: false, fog: false, side: T.DoubleSide, forceSinglePass: true }), flat = geo => geo.rotateX(-Math.PI / 2);
    const shapes = [() => flat(new T.CircleGeometry(1, 40)), () => flat(new T.CircleGeometry(1, 28, -Math.PI / 2 - 1.3, 2.6)), () => flat(new T.PlaneGeometry(1, 1)).translate(0, 0, .5)];
    for (const mk of shapes) for (let i = 0; i < 2; i++) { const m = new T.Mesh(mk(), mat()); m.position.y = i * .01; m.renderOrder = 4; g.add(m); } return g; });
  const pSpike = pool(() => { const g = new T.Group(); g.add(new T.Mesh(new T.OctahedronGeometry(.09).scale(.7, .7, 3.2), new T.MeshBasicMaterial({ color: '#c9fbff', toneMapped: false })), new T.Mesh(new T.OctahedronGeometry(.16).scale(.7, .7, 2.6), new T.MeshBasicMaterial({ color: '#58d8ff', transparent: true, opacity: .35, depthWrite: false, toneMapped: false }))); return g; });
  /* foxfire: a pale blue flame with a soft halo, bright enough to bloom */
  const pFox = pool(() => { const g = new T.Group(); g.add(new T.Mesh(new T.SphereGeometry(.07, 10, 8), new T.MeshBasicMaterial({ color: '#e6f6ff', toneMapped: false })), new T.Mesh(new T.SphereGeometry(.17, 10, 8), new T.MeshBasicMaterial({ color: '#4fb4ff', transparent: true, opacity: .38, depthWrite: false, toneMapped: false }))); return g; });
  const pArrow = pool(() => { const g = new T.Group(), sh = new T.Mesh(new T.CylinderGeometry(.008, .008, .7, 5).rotateX(Math.PI / 2), bm('#c9a26b')), hd = new T.Mesh(new T.ConeGeometry(.02, .07, 5).rotateX(Math.PI / 2).translate(0, 0, .38), bm('#dfe6f0')), fl = new T.Mesh(new T.BoxGeometry(.05, .05, .1).translate(0, 0, -.3), bm('#efe7da')); g.add(sh, hd, fl); return g; });
  const pTracer = pool(() => new T.Mesh(new T.BoxGeometry(0.035, 0.035, 1).translate(0, 0, 0.5), bm('#fff0e6', true))), _ta = new T.Vector3(), _tb = new T.Vector3();
  const pBolt = pool(() => { const g = new T.Group(); for (let i = 0; i < 6; i++) g.add(new T.Mesh(new T.BoxGeometry(0.12, 5.2, 0.12).translate(0, 2.6, 0), bm('#e6f4ff', true))); return g; });
  const ghostMat = new T.MeshBasicMaterial({ color: '#c8ffe0', transparent: true, opacity: 0.6, depthWrite: false }), ghosts = {}; let ghostCur = null;
  function ghostFor(piece) { if (ghosts[piece] !== undefined) return ghosts[piece]; let g = null; try { const camp=piece==='bed'||piece==='fire'; g = buildStruct({ piece:camp?undefined:piece, type:camp?piece:'wall', x: 0, y: 0, ghost: true }, G); if (g) { g.traverse(m => { if (m.isMesh) { m.material = ghostMat; m.castShadow = false; m.receiveShadow = false; } else if (m.isLight) m.visible = false; }); g.visible = false; fx.add(g); } } catch (e) { g = null; } return ghosts[piece] = g || null; }
  const ghostBox = new T.Mesh(new T.BoxGeometry(1, 1, 1).translate(0, 0.5, 0), bm('#5fe08a')); ghostBox.visible = false; fx.add(ghostBox);
  const targetRing = new T.Mesh(G_RING, flatM('#ff4a5a')); targetRing.visible = false; fx.add(targetRing);
  // sparks, dust, fireflies and weather are points
  // One contiguous upload per frame for only the live particles.
  const PMAX = 900, pg = new T.BufferGeometry();
  const particleData = new Float32Array(PMAX * 8);
  const stream = new T.InterleavedBuffer(particleData, 8).setUsage(T.DynamicDrawUsage);
  // Both effects have a fixed capacity. Reuse a single range per buffer
  // and leave the inactive tail untouched on the CPU and GPU.
  function liveUpload(buffer) {
    const range = {start: 0, count: 0};
    return (count,start=0) => {
      if (!count) return;
      // An interrupted render may not have consumed the previous change.
      // Carry its earliest offset into the next upload of the visible suffix.
      if(start&&buffer.updateRanges.length)start=Math.min(start,buffer.updateRanges[0].start);
      buffer.clearUpdateRanges();
      range.start = start;
      range.count = count-start;
      buffer.updateRanges.push(range);
      buffer.needsUpdate = true;
    };
  }
  const uploadPoints = liveUpload(stream);
  pg.setAttribute('position', new T.InterleavedBufferAttribute(stream, 3, 0));
  pg.setAttribute('pc', new T.InterleavedBufferAttribute(stream, 3, 3));
  pg.setAttribute('sz', new T.InterleavedBufferAttribute(stream, 1, 6));
  pg.setAttribute('spin', new T.InterleavedBufferAttribute(stream, 1, 7));
  const pU = { uScale: { value: 600 }, petalOpacity: { value: 1 } };
  const pMat = new T.ShaderMaterial({ uniforms: pU, transparent: true, depthWrite: false,
    // Negative size marks a petal. Compute its rotation once per point.
    vertexShader: `
      attribute vec3 pc;
      attribute float sz, spin;
      varying vec3 vC;
      varying float vA, vPet;
      varying vec2 vTurn;
      uniform float uScale, petalOpacity;
      void main(){
        vC = pc;
        // On non-petals the sign distinguishes spark rays from soft vapour.
        vPet = sz < 0.0 ? 1.0 : spin < 0.0 ? -1.0 : spin > 0.0 ? -2.0 : 0.0;
        vTurn = vPet > 0.5 ? vec2(cos(spin), sin(spin)) : vec2(1., 0.);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = clamp(abs(sz) * uScale / -mv.z, 1.5, vPet > 0.5 ? 16.0 : abs(sz) < 0.16 ? 12.0 : 48.0);
        vA = smoothstep(0.5, 1.6, -mv.z) * (vPet<0.0 ? abs(spin) : mix(1., petalOpacity, vPet));
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vC;
      varying float vA, vPet;
      varying vec2 vTurn;
      void main(){
        if (vA < 0.01) discard;
        vec2 d = gl_PointCoord - 0.5;
        if (vPet > 0.5) {
          vec2 q = mat2(vTurn, vec2(-vTurn.y, vTurn.x)) * d;
          // The petal turns edge-on and catches light along its folded side.
          float width = (0.31 + 0.18*q.y) * (0.55 + 0.45*abs(vTurn.x));
          float u = q.x / width;
          float e = max(u*u + q.y*q.y*4.6, 1.0 + 5.0*(q.y-0.32-1.3*abs(q.x)));
          if(e>1.0) discard;
          vec3 pink = mix(vC*vec3(0.93,0.52,0.68),vC,q.y+0.5);
          float sheen = 0.34*smoothstep(0.48,0.95,e) + 0.19*max(0.0,u*vTurn.y);
          gl_FragColor = vec4(mix(pink,vec3(1.0,0.87,0.91),sheen),vA*(1.0-smoothstep(0.82,1.0,e)));
        } else if(vPet < -1.5) {
          float soft=max(0.,1.-4.*dot(d,d));
          gl_FragColor=vec4(vC,vA*soft*soft);
        } else if(vPet<0.0) {
          // Hot centre with four fine rays and a soft coloured halo.
          vec2 a=abs(d);
          float core=1.-smoothstep(.02,.24,a.x+a.y);
          float ray=(1.-smoothstep(.0,.052,min(a.x,a.y)))*(1.-smoothstep(.08,.49,max(a.x,a.y)));
          float halo=1.-smoothstep(.0,.24,dot(d,d));
          gl_FragColor=vec4(mix(vC,vec3(1.),.6*core),vA*min(1.,core+ray+.25*halo*halo));
        } else {
          float r = dot(d,d);
          if (r > 0.25) discard;
          gl_FragColor = vec4(vC,(1.0-smoothstep(0.12,0.25,r)*0.6)*vA);
        }
        #include <colorspace_fragment>
      }` });
  const points = new T.Points(pg, pMat); points.frustumCulled = false; fx.add(points);
  const colCache = new Map(), colOf = s => { let c = colCache.get(s); if (!c) { c = new T.Color(); try { c.set(s); } catch { c.set('#ffffff'); } colCache.set(s, c); } return c; };
  const wx = Array.from({ length: 320 }, (_, i) => ({ x: h2(i, 1) * 34 - 17, y: h2(i, 2) * 14, z: h2(i, 3) * 34 - 17, p: h2(i, 4) * 6.28 }));
  // rain: a near layer and a far veil of wind-slanted streaks; each nearby landing throws a crown and a spreading ripple
  const RN=1100,RBOX=6.5,rainL=createRain(RN,h2),rU=rainL.material.uniforms;
  const heads=rainL.geometry.attributes.dropPosition,rPos=heads.array;
  const uploadRain=liveUpload(heads);
  fx.add(rainL);
  const drops = Array.from({ length: RN }, (_, i) => ({ x: 0, y: -99, z: 0, g: 0, v: 0, r: farDrop(i) ? 13 : RBOX, len: 0 })), RSPL = 160;
  // The shader's streak length, so a wind-leaned tail can be kept out from under a roof.
  drops.forEach((d,i)=>{d.len=rainL.geometry.attributes.dropSize.getY(i)});
  const splM = new T.InstancedMesh(createSplash(), new T.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: T.DoubleSide }), RSPL);
  splM.instanceColor = new T.InstancedBufferAttribute(new Float32Array(RSPL * 3), 3); splM.frustumCulled = false; splM.count = 0; fx.add(splM);
  const uploadSplashes=liveUpload(splM.instanceMatrix.setUsage(T.DynamicDrawUsage));
  const uploadSplashColor=liveUpload(splM.instanceColor.setUsage(T.DynamicDrawUsage));
  const spl = Array.from({ length: RSPL }, () => ({ x: 0, y: 0, z: 0, t: 1, sx: 0, sz: 0, k: 1 })); let splI = 0, rainK = 0, gustPhase = 0; const _sm = new T.Matrix4(), _rsc = new T.Color();
  function splash(x,y,z,k,sx=0,sz=0){
    const dx=x-camera.position.x,dz=z-camera.position.z;
    if(dx*dx+dz*dz>=144)return;
    const q=spl[splI];splI=(splI+1)%RSPL;
    q.x=x;q.y=y+.035;q.z=z;q.t=0;q.k=k;q.sx=sx;q.sz=sz;
  }
  // Sloped roofs that stop rain: height = y - kx*|x-cx| + kz*(z-z0).
  const lid=(cx,oz,hw,z0,z1,y,kx,kz)=>({cx,oz,hw,z0,z1,y,kx,kz,base:0,ground:null,node:null,on:false});
  // Elias's front gable, measured from the cottage model's roof.
  const cottageLid=lid(cottageSite.x,cottageSite.z,9.12,189.28,202.72,6.99,.441,0);
  const rainLids=[cottageLid,
    lid(meadowStops.leanto.x,meadowStops.leanto.z,1.62,meadowStops.leanto.z-1.4,meadowStops.leanto.z+.68,1.25,0,.53),
    lid(woodSites.yard.x,woodSites.yard.z,1.27,woodSites.yard.z-.86,woodSites.yard.z+.47,2.08,0,-.316)];
  const cliffLid=lid(shelterSite.x,shelterSite.z,1.86,shelterSite.z-1.75,shelterSite.z+1.33,1.66,0,0);
  const hutLid=lid(0,0,2.42,0,0,2.8,0,0);
  const nearbyRoofs=[],roofNames=['cottage','South meadow','Keeper’s garden'];
  const shown=o=>{while(o&&o.visible)o=o.parent;return !o};
  const roofHeight=(r,x,z)=>r.base+r.y-r.kx*Math.abs(x-r.cx)+
    (r===hutLid?-.44*Math.abs(z-r.oz):r.kz*(z-r.z0));
  const insideRoof=(r,x,z)=>Math.abs(x-r.cx)<r.hw&&z>r.z0&&z<r.z1;
  // Water gathers along both eaves and falls from fixed places.
  const DRIPS=32,drips=Array.from({length:DRIPS},(_,i)=>({
    x:cottageSite.x+(i&1?9.16:-9.16),z:189.5+(i>>1)*.84+h2(i,31)*.5,
    rate:.65+h2(i,32)*.6,seed:h2(i,33),u:0,g:null}));
  const dripCol=colOf('#d9ecff');
  function placeRainLids(cx,cz){
    // Cull once per frame, before checking up to 1,100 streaks. Include
    // the outer veil plus room for drift, even on a rapid turn.
    nearbyRoofs.length=0;
    for(let i=0;i<rainLids.length;i++){
      const r=rainLids[i];
      r.on=false;
      if(FL!==1||!clearing.visible||Math.abs(cx-r.cx)>15+r.hw||cz<r.z0-15||cz>r.z1+15)continue;
      if(!r.node)r.node=clearing.getObjectByName(roofNames[i]);
      if(!r.node||!shown(r.node)||(r===cottageLid&&collapsedHome(G.P.stats.lostForest)))continue;
      r.on=true;
      r.base=r===cottageLid?r.node.parent.position.y:(r.ground??=gy(r.cx*TS,r.oz*TS));
      nearbyRoofs.push(r);
    }
    if(FL===1&&Math.abs(cx-cliffLid.cx)<17&&Math.abs(cz-cliffLid.oz)<17&&
       woodWorld(G.P.stats.lostForest)&&!inWard(G.P.stats.lostForest)){
      cliffLid.base=gy(cliffLid.cx*TS,cliffLid.oz*TS);
      nearbyRoofs.push(cliffLid);
    }
    if(wayhut?.repaired&&wayhut.root.visible){
      const {x,y,z}=wayhut.root.position;
      hutLid.cx=x;hutLid.oz=z;hutLid.z0=z-1.88;hutLid.z1=z+1.88;hutLid.base=y;
      nearbyRoofs.push(hutLid);
    }
  }
  // Ease the horizontal velocity just like the clouds. Blending vectors
  // lets opposing fronts pass through calm without a sudden half-turn.
  const streetWind = new T.Vector2();
  function updateStreetWind(clock, dt) {
    const angle = (clock.front?.direction ?? 0) * Math.PI/4;
    const speed = clock.wind ?? 1, blend = Math.min(1, dt*1.5);
    streetWind.x += ( Math.sin(angle)*speed - streetWind.x)*blend;
    streetWind.y += (-Math.cos(angle)*speed - streetWind.y)*blend;
  }
  function rainTick(dt, t, put) {
    const on=!G.indoor&&FL!==2;
    const shower=collegeShot?.action==='cart'&&collegeShot.beat!=='gate' ? .33 : 0;
    const weather=on?Math.max(shower,G.clock.intensity??(G.clock.rain ? .75 : 0)):0;
    rainK+=(weather-rainK)*Math.min(1,dt*1.2);
    const wasRaining=rainL.visible;
    rainL.visible = !G.indoor && rainK > 0.02 && !G.clock.snow && !G.clock.blizzard;
    if(wasRaining&&!rainL.visible)for(const q of spl)q.t=1;
    rainfall.value=rainL.visible&&!G.gentle ? rainK*(G.lightWeather ? .55 : 1) : 0;
    splM.count = 0;
    if (!rainL.visible) return;
    const light=G.lightWeather,gentle=G.gentle;
    const fdx = tgt.x - camera.position.x, fdz = tgt.z - camera.position.z, fl = Math.hypot(fdx, fdz) || 1, ax = fdx / fl, az = fdz / fl, top = Math.max(tgt.y, camera.position.y) + 2.5, live = Math.round(RN * (light ? .29 : 1) * Math.min(1, rainK + 0.1));
    const cx = tgt.x + ax * 2.5, cz = tgt.z + az * 2.5;
    // Two beats that never quite line up, so gusts arrive unevenly.
    const gust = gentle ? 1 : 1 + .22 * Math.sin(t * 1.7) + .2 * Math.sin(t * .53 + 2) * Math.sin(t * .31);
    const wx2 = streetWind.x * gust, wz2 = streetWind.y * gust, len = .33 + .43*rainK, sp = (14 + 10*rainK) * (gentle ? .75 : 1);
    const nl = Math.hypot(wx2, wz2, sp), lx = wx2 / nl * len, ly = sp / nl * len, lz = wz2 / nl * len;
    rU.tail.value.set(-lx,ly,-lz);
    const wl=Math.hypot(streetWind.x,streetWind.y)||1;
    gustPhase=(gustPhase+dt*(2+wl*1.7))%(Math.PI*200);
    rU.gust.value.set(streetWind.x/wl*.85,streetWind.y/wl*.85,gustPhase,gentle?0:Math.min(.55,.22+wl*.08));
    rU.face.value.set(camera.position.distanceTo(tgt),G.cut||G.cine||G.talkNpc ? .85 : .45);
    const stoneLids=caverns?.roofed;
    placeRainLids(cx,cz);
    for(let i=0;i<live;i++){
      const d=drops[i],o=i*3;
      d.y-=d.v*dt;d.x+=wx2*dt;d.z+=wz2*dt;
      const underRock=stoneLids&&stoneLids[(d.z|0)*N+(d.x|0)];
      // Wind may carry the head several tiles up or down a hillside.
      // Resample only as it nears the surface so splashes stay grounded.
      if(d.y<d.g+.6)d.g=gy(d.x*TS,d.z*TS);
      let floor=d.g,roof=null;
      for(const r of nearbyRoofs){
        if(!insideRoof(r,d.x,d.z))continue;
        const h=roofHeight(r,d.x,d.z);
        if(h>floor){floor=h;roof=r}
      }
      if(underRock||d.y<floor||Math.abs(d.x-cx)>d.r||Math.abs(d.z-cz)>d.r){
        if(!underRock&&d.y<floor&&d.v&&d.y>floor-d.v*dt-.2&&(light?i%4===1:i&1)){
          const sx=roof ? -roof.kx*Math.sign(d.x-roof.cx) : 0;
          const sz=roof===hutLid ? -.44*Math.sign(d.z-hutLid.oz) : roof?.kz||0;
          splash(d.x,floor,d.z,.7+.6*(i%7)/6,sx,sz);
        }
        d.x=cx+(Math.random()*2-1)*d.r;d.z=cz+(Math.random()*2-1)*d.r;
        floor=d.g=gy(d.x*TS,d.z*TS);
        for(const r of nearbyRoofs)if(insideRoof(r,d.x,d.z))floor=Math.max(floor,roofHeight(r,d.x,d.z));
        d.y=d.v ? Math.max(top,floor+1.5)+Math.random()*3 : floor+Math.random()*Math.max(3,top-floor+3);
        d.v=sp*(.85+Math.random()*.3);
      }
      const tx=d.x-lx*d.len,tz=d.z-lz*d.len;
      let hidden=stoneLids&&(stoneLids[(d.z|0)*N+(d.x|0)]||stoneLids[(tz|0)*N+(tx|0)]);
      for(const r of nearbyRoofs){
        // A slanted streak can cross a corner even with both ends outside.
        if(Math.max(d.x,tx)<r.cx-r.hw||Math.min(d.x,tx)>r.cx+r.hw||
           Math.max(d.z,tz)<r.z0||Math.min(d.z,tz)>r.z1)continue;
        const x=clamp(d.x,r.cx-r.hw,r.cx+r.hw),z=clamp(d.z,r.z0,r.z1);
        if(d.y<roofHeight(r,x,z)){hidden=true;break}
      }
      rPos[o]=d.x;rPos[o+1]=hidden?-100:d.y;rPos[o+2]=d.z;
    }
    rainL.geometry.instanceCount=live;
    uploadRain(live*3);
    rU.uOp.value = 0.46 + rainK * 0.36 + NIGHT.value * 0.1;
    // Lamplight from the cottage porch picks the passing streaks out in amber.
    const porchLit=cottageLid.on&&Math.abs(tgt.x-cottageSite.x)<20&&Math.abs(tgt.z-203)<20;
    rU.lamp.value.set(cottageSite.x,porchLit?cottageLid.base+3:0,203.1,porchLit?.25+.75*NIGHT.value:0);
    if(porchLit&&!gentle&&rainK>.15)for(let i=0;i<DRIPS;i+=light?2:1){
      const q=drips[i],u=(t*q.rate+q.seed)%1,eave=cottageLid.base+2.97;
      q.g??=gy(q.x*TS,q.z*TS);
      if(u<q.u)splash(q.x,q.g,q.z,1.15);
      q.u=u;
      // A bead swells on the eave, then drops away.
      const fall=Math.max(0,(u-.55)/.45),y=eave-(eave-q.g)*fall*fall;
      put(q.x,y,q.z,dripCol,.026+.022*Math.min(1,u/.55));
      if(fall>.12)put(q.x,y+.17*fall,q.z,dripCol,.022);
    }
    let n = 0; const bead = colOf('#e4f1ff');
    for (const q of spl) { if (q.t >= 1) continue; q.t += dt * 3.6; if (q.t >= 1) continue; const u = q.t, r = (0.018 + Math.sqrt(u) * 0.085) * q.k, up = Math.min(1, u / .45);
      _sm.makeScale(r, gentle ? 0 : Math.sin(up * Math.PI) * .09 * q.k / (1 + u), r); _sm.elements[1] = q.sx * r; _sm.elements[9] = q.sz * r; _sm.setPosition(q.x, q.y, q.z); splM.setMatrixAt(n, _sm); _rsc.setRGB(0.75, 0.85, 1).multiplyScalar((1 - u) * (1 - u) * (0.7 + rainK * 0.35)); splM.setColorAt(n++, _rsc);
      if (!gentle && !light && u < 0.6) { const a = q.x * 7.1 + q.z * 3.7, out = .03 + u * .17 * q.k, hgt = Math.sin(u / 0.6 * Math.PI) * 0.12 * q.k; put(q.x + Math.cos(a) * out, q.y + hgt, q.z + Math.sin(a) * out, bead, 0.028); put(q.x - Math.cos(a + .7) * out * .8, q.y + hgt * 0.7, q.z - Math.sin(a + .7) * out * .8, bead, 0.022); } }
    splM.count=n;uploadSplashes(n*16);uploadSplashColor(n*3);
  }
  // Petals belong to the street, independent of the moving camera and
  // the snow/ember pool. Recycle only at the edge of the local field.
  const petals = wx.slice(0,110).map(w => ({...w}));
  const leafColors=['#d15c22','#ffac36','#a73b1c'].map(colOf);
  const summerColors=['#91b963','#d1d579','#acdc8a'].map(colOf);
  const blossomColors = ['#ff9cc8','#ff7eb6','#ffd6e8'].map(colOf);
  const wrapPetal = (value, focus) => value - 20*Math.floor((value-focus+10)/20);
  let blossomTime=0;
  // Two thin sound fronts leave the striking palm and travel up to
  // the ribs. Reuse the existing ring geometry, and allocate only on hit.
  let echoFronts;
  function showEcho(shot){
    const t=shot?.id==='cine-counter'?shot.counterTime:0;
    const arm=shot?.arm>0?'L':'R';
    const hand=t>.13&&t<.84&&!G.gentle&&chars.get(G.P)?.ch.bones['DEF-hand'+arm];
    if(!hand){
      if(echoFronts)for(const m of echoFronts)m.visible=false;
      return;
    }
    if(!echoFronts){
      echoFronts=[0xffe7af,0xc9ecff].map(color=>new T.Mesh(G_RING,flatM(color,true)));
      scene.add(...echoFronts);
    }
    const yaw=shot.face;
    for(let i=0;i<2;i++){
      const m=echoFronts[i],u=(t-.13-.1*i)/.61;
      m.visible=u>=0&&u<1;
      if(!m.visible)continue;
      hand.getWorldPosition(m.position);
      m.position.x+=u*2.35*Math.sin(yaw);
      m.position.z+=u*2.35*Math.cos(yaw);
      m.position.y+=u*.99;
      m.rotation.set(1.16,yaw,0,'YXZ');
      m.scale.setScalar(.075+.67*u);
      m.material.opacity=.88*(1-u);
    }
  }
  const vapour=colOf('#d7eaff');
  const walkerBreath=winterBreath(.35,3.1),keeperBreath=winterBreath(1.55,3.8);
  function effects(dt, t, nightK) {
    const P = G.P; let n = 0;
    const put = (x, y, z, c, s, spin=0) => {
      if (n >= PMAX) return;
      const i = n++ * stream.stride;
      particleData[i] = x; particleData[i+1] = y; particleData[i+2] = z;
      particleData[i+3] = c.r; particleData[i+4] = c.g; particleData[i+5] = c.b;
      particleData[i+6] = s; particleData[i+7] = spin;
    };
    const body=chars.get(P)?.ch;
    if(G.eclipseTerrain&&P.stats.lostForest?.campaign&&body?.mesh?.material?.userData.weathering){
      const coat=body.mesh.material.userData.weathering;
      const x=P.x/TS,z=P.y/TS;
      const underRoof=G.indoor||inCottage(x,z)||wayhut?.repaired&&housePad&&Math.abs(housePad.x-x)<2.2&&Math.abs(housePad.z-z)<1.7;
      const rain=!underRoof&&G.clock.rain&&!G.clock.snow&&!G.clock.blizzard?rainK:0;
      const walked=!underRoof&&P.moving&&!P.riding&&!P.car&&!P.pk&&!P.jz&&!P.swim&&pawSoil(x,z)===1;
      if(!G.streetPaused){
        wetCoat=G.sleep?0:clamp(wetCoat+dt*(P.swim?1:rain>.06?rain*.45:underRoof?-.052:-.028),0,1);
        clay=G.sleep?0:clamp(clay+dt*(P.swim?-1:walked&&WET.value>.12?WET.value*.18:-.005),0,1);
      }
      coat.set(wetCoat,clay);
      const head=body.bones?.['DEF-head'];
      if(head&&wetCoat>.24&&!G.gentle&&!G.sleep&&!P.swim&&!G.cut&&!G.cine){
        head.getWorldPosition(wetHead);
        for(let i=0;i<3;i++){
          const u=(t*1.37+i*.43)%1;
          if(u<.53*wetCoat)put(wetHead.x+(.072+i*.021)*(i%2?1:-1),wetHead.y+.025-2.25*u*u,
            wetHead.z+.063*Math.sin(i*4+t),vapour,.027,-.68*(1-u));
        }
      }
    }
    if(wayhut?.root.visible&&wayhut.heated&&!G.gentle){
      const p=wayhut.root.position;
      for(let j=0;j<7;j++){
        const u=(t*.215+j/7)%1;
        put(p.x+.14+u*(.49+.25*Math.sin(t*1.1+u*4)),p.y+3.33+1.72*u,p.z-1.16+.2*u,
          vapour,.32+.85*u,-.19*(1-u));
      }
    }
    // Foot sparks travel through the existing point stream. No overlapping
    // capsule meshes in front of the character or separate draws per echo.
    for(const gh of G.ghosts){
      const k=gh.life/.28,y=gy(gh.x,gh.y)+.04+(1-k)*.18;
      const x=gh.x/TS,z=gh.y/TS,dx=gh.dx*(2-k),dz=gh.dz*(2-k);
      put(x+dx,y,z+dz,colOf('#bff8ff'),.14*k,-k);
      put(x-dx,y+.08,z-dz,colOf('#66c7fe'),.11*k,-k);
    }
    for (const p of G.parts) { if (p._z === undefined) p._z = (p.y + 10) / TS; const gyy = gy(p.x, p._z * TS); put(p.x / TS, gyy + Math.max(0, (p._z * TS - p.y)) * HK, p._z, colOf(p.col === 'smoke' ? '#c4ccda' : p.col), p.col === 'smoke' ? .3 : .044*(p.sz||1)+.052, p.col==='smoke'?0:-Math.min(1,p.life*6)); }
    for (const c of G.critters) { if (c.kind === 'fly') { if (nightK > 0.3) put(c.x / TS, gy(c.x, c.y) + 0.5 + c.h * 0.06, c.y / TS, colOf('#9ffff0'), 0.05 + c.glow * 0.08); } else if (c.kind === 'bfly') put(c.x / TS, gy(c.x, c.y) + 0.7 + Math.sin(t * 9 + c.t) * 0.15, c.y / TS, colOf(c.col), 0.1); else if (c.kind === 'bird') put(c.x / TS, gy(c.x, c.y) + 7 + c.h * 0.05, c.y / TS, colOf('#2a3148'), 0.22); }
    for (const s of G.impacts) put(s.x / TS, gy(s.x, s.y + 8) + 0.9, (s.y + 8) / TS, colOf('#ffffff'), (s.big ? .32 : .22)*(1.2-s.life/s.max), -s.life/s.max);
    // weather round the camera: snow on the frostfields and in a blizzard, rain, embers over Ashgrove
    rainTick(dt, t, put); const cl = G.clock, tile = world.tileAt(P.x, P.y), mode = G.indoor ? '' : cl.blizzard ? 'bliz' : cl.snow ? 'snow' : cl.rain ? '' : FL === 2 ? 'ember' : (FL === 1 && tile === SNOW) ? 'snow' : '';
    // Follow the rendered shower as it builds and clears, so a change of
    // forecast doesn't switch every petal on or off in the same frame.
    // Fade before the city boundary so the whole swarm never pops out
    // together when a car crosses into the countryside.
    // Cherry trees share the street particle budget across seasons.
    const petalColors=cl.season==='Autumn'?leafColors:cl.season==='Summer'?summerColors:blossomColors;
    const leafCount=G.lightWeather||G.gentle?36:cl.season==='Summer'?54:110;
    const grove=frost.value<.08 && cherryEnd>0 && cityK<=.3 && tile!==SNOW && !cl.blizzard;
    const fringe = clamp((grove ? .3-cityK : cityK-.3) * 5);
    pU.petalOpacity.value = (cl.season==='Winter'?0:1)*fringe * fringe * (3 - 2 * fringe) * (1 - clamp(rainK / .36));
    if (mode) { const cnt=Math.round((G.lightWeather||G.gentle ? .38 : 1)*(mode==='bliz'?320:mode==='ember'?70:140)), c = colOf(mode === 'rain' ? '#bcd8f0' : mode === 'ember' ? '#ff9a4a' : '#ffffff');
      for (let i = 0; i < cnt; i++) { const w = wx[i]; w.y += (frost.value && G.gentle ? -.45 : mode === 'ember' ? 0.9 : mode === 'rain' ? -15 : mode === 'bliz' ? -3.5 : -1.3) * dt; w.x += (mode === 'bliz' ? -9 : Math.sin(t + w.p) * 0.4) * dt; if (w.y < 0) w.y += 14; if (w.y > 14) w.y -= 14; if (w.x < -17) w.x += 34;
        put(tgt.x + w.x, tgt.y - 2 + w.y, tgt.z + w.z, c, mode === 'rain' ? 0.045 : 0.07); } }
    if ((!mode || grove) && FL === 1 && pU.petalOpacity.value > 0 && !G.indoor) { // sakura petals drifting through the streets, tumbling as they fall
      const step=G.streetPaused?0:dt*(G.gentle ? .32 : 1);
      blossomTime+=step;
      const b=blossomTime, gust=Math.pow(.5+.5*Math.sin(b*.63),4);
      const drift=.4+.56*gust;
      const dx=drift*streetWind.x, dz=drift*streetWind.y;
      if(grove){
        // Tree-local trajectories avoid dragging particles behind the car.
        // Fade each petal in under the canopy and out at terrain height.
        for(let i=0;i<cherryEnd;i+=cherryStride){
          const d2=(cherrySources[i]-tgt.x)**2+(cherrySources[i+1]-tgt.z)**2;
          cherrySources[i+5]=clamp((64-d2)/28);
        }
        // Take one petal from every tree before the next pass. Dense
        // groves share the budget even when facing the last grid row.
        let left=leafCount;
        for(let j=0;j<(G.gentle?3:8) && left>0;j++){
          for(let i=0;i<cherryEnd && left>0;i+=cherryStride){
            const fade=cherrySources[i+5];
            if(!fade)continue;
            const x=cherrySources[i],z=cherrySources[i+1],s=cherrySources[i+2];
            const seed=cherrySources[i+3],top=cherrySources[i+4];
            const phase=seed*6.283+j*2.4, age=(seed+j*.381966+b*(.15+.01*(j%4)))%1;
            const swing=phase+b*1.25, travel=age*1.2;
            const px=x+Math.cos(phase)*s+dx*travel+.28*Math.sin(swing);
            const pz=z+Math.sin(phase)*s+dz*travel+.23*Math.cos(swing);
            const floor=hRaw(px,pz), y=top+(floor-top)*age;
            if(y<=floor)continue;
            const scale=fade*Math.min(1,age*8,(1-age)*8);
            left--;
            put(px,y,pz,petalColors[j%3],-scale*(.15+.06*Math.abs(Math.sin(swing))),swing*(j%2?1:-1));
          }
        }
      }else for (let i=0;i<leafCount;i++) {
        const w=petals[i], phase=b*(.85+.12*(i%6))+w.p;
        w.y-=(.42+.045*(i%7)-.24*gust*Math.sin(phase))*step;
        w.x+=(dx+.4*Math.sin(phase))*step;
        w.z+=(dz+.32*Math.cos(phase))*step;
        const px=wrapPetal(w.x,tgt.x), pz=wrapPetal(w.z,tgt.z);
        if (w.y<0) w.y+=7;
        if (w.y>=7) w.y-=7;
        const edge=Math.max(Math.abs(px-tgt.x),Math.abs(pz-tgt.z));
        const scale=Math.min(1,(10-edge)*.8,w.y*4,(7-w.y)*2);
        const spin=w.p+phase*(i%2?1:-1)+.45*Math.sin(phase*2);
        put(px,hRaw(px,pz)+w.y,pz,petalColors[i%3],-scale*(.14+.075*Math.abs(Math.sin(phase*1.6))),spin);
      }
    }
    // Last in the shared buffer so gameplay particles always take precedence.
    const cold=(frameChild?.frost||frost.value>.24||mode==='snow'||mode==='bliz') &&
      FL===1&&G.started&&G.eclipseTerrain&&!G.indoor&&!frameChild?.indoors&&!G.gentle&&
      !G.cut&&!G.cine&&!G.studio&&!P.dead&&!P.swim&&!G.sleep;
    const step=G.streetPaused?0:dt;
    walkerBreath(cold?chars.get(P)?.ch:null,step,streetWind,vapour,put);
    keeperBreath(cold?chars.get(elias)?.ch:null,step,streetWind,vapour,put);
    pg.setDrawRange(0, n);
    uploadPoints(n * stream.stride);
    pTele.begin(); pLane.begin();
    for (const tl of G.teles) { const u = 1 - tl.t / tl.max;
      if (tl.lane) { const L = tl.len * Math.min(1, u * 1.8) / TS, m = pLane.get(); m.position.set(tl.x / TS + Math.cos(tl.a) * L / 2, gy(tl.x, tl.y) + 0.12, tl.y / TS + Math.sin(tl.a) * L / 2); m.rotation.y = -tl.a; m.scale.set(L || 0.01, 1, 1.15); m.material.opacity = 0.2 + u * 0.4; continue; }
      const g = pTele.get(), r = tl.r / TS, tc = tl.rift ? '#c47cff' : '#7be08f'; g.userData.a.material.color.set(tc); g.userData.b.material.color.set(tc); g.position.set(tl.x / TS, gy(tl.x, tl.y) + 0.14, tl.y / TS); g.userData.a.scale.set(r, 1, r * 0.625); g.userData.b.scale.set(r * u + 0.001, 1, r * 0.625 * u + 0.001); g.userData.a.material.opacity = 0.6 + u * 0.4; g.userData.b.material.opacity = 0.18 + u * 0.3; }
    pTele.end(); pLane.end();
    pOrb.begin(); for (const o of G.orbs) { const g = pOrb.get(); g.position.set(o.x / TS, gy(o.x, o.y + 10) + (o.hz ?? 0.75), (o.y + 10) / TS); g.userData.a.material.color.set(o.laser ? '#ffe2ec' : o.fire ? '#fff1b8' : '#eaffea'); g.userData.b.material.color.set(o.laser ? '#ff3a6a' : o.fire ? '#ff7a2a' : '#5fe08a'); g.userData.b.scale.setScalar(1 + Math.sin(t * 20) * 0.15); lightAt(g.position.x, g.position.y, g.position.z, o.laser ? '#ff3a6a' : o.fire ? '#ff8232' : '#6ee68c', 4, 6); } pOrb.end();
    bladeLight(P);
    pSlash.begin(); for (const s of G.slashes) { const g = pSlash.get(), u = 1 - s.life / s.max, k = (s.fin ? 1.0 : 0.75) * (0.85 + u * 0.35); g.position.set(s.x / TS, gy(s.x, s.y + 12) + 0.95, (s.y + 12) / TS); g.rotation.set(0, -s.a + (0.5 - u) * 1.2, 0); g.rotation.z = Math.sin(s.a * 3) * 0.25; g.scale.setScalar(k); g.userData.a.material.opacity = (1 - u) * (s.eclipse ? 1 : .35); g.userData.a.material.blending=s.eclipse ? T.NormalBlending : T.AdditiveBlending; { const sc = s.eclipse ? '#080414' : s.col || '#cfe8ff'; if (g.userData.c !== sc) { g.userData.c = sc; g.userData.a.material.color.set(sc); g.userData.b.material.color.set(s.col ? '#ffffff' : '#ffffff'); } } g.userData.b.material.opacity = (1 - u) * 0.8; } pSlash.end();
    // Companion whirl. Reveal the strip as the turn reaches each point.
    pRib.begin();
    for (const r of G.ribbons) {
      const pts=r.pts;
      if(pts.length<2)continue;
      const m=pRib.get(), g=m.geometry, {position,color}=g.attributes;
      _c.set(r.col);
      let n=0;
      for(let i=Math.max(0,pts.length-RIBN);i<pts.length;i++){
        const q=pts[i];
        if(q.age<0)break;
        if(q.age>=.3)continue;
        const u=1-q.age/.3, x=q.x/TS, z=(q.y+12)/TS, y=gy(q.x,q.y+12)+.71, hw=.22*u;
        const k=u*u, j=n++*2;
        position.setXYZ(j,x,y-hw,z); position.setXYZ(j+1,x,y+hw,z);
        color.setXYZ(j,_c.r*k*.18,_c.g*k*.18,_c.b*k*.18);
        color.setXYZ(j+1,_c.r*k+u*.23,_c.g*k+u*.23,_c.b*k+u*.23);
      }
      g.setDrawRange(0,Math.max(0,n-1)*6);
      if(n>=2)for(const a of [position,color]){
        a.clearUpdateRanges();a.addUpdateRange(0,n*6);a.needsUpdate=true;
      }
    }
    pRib.end();
    pRing.begin();
    for (const r of G.rings) { const m = pRing.get(), u = 1 - r.life / r.max, s = Math.max(0.05, r.r / TS * (0.3 + u * 0.7)); m.position.set(r.x / TS, gy(r.x, r.y) + 0.2, r.y / TS); m.scale.set(s, 1, s); m.material.color.set(r.col || '#ffffff'); m.material.opacity = (1 - u) * 0.9; }
    for (const w of G.waves) { const m = pRing.get(), s = Math.max(0.05, w.r / TS); m.position.set(w.x / TS, gy(w.x, w.y) + 0.25, w.y / TS); m.scale.set(s, 1, s * 0.67); m.material.color.set('#ffb347'); m.material.opacity = Math.min(1, w.life * 2); }
    pRing.end();
    pFlame.begin(); if(!G.room?.L.chapter)for (const f of G.flames) { const g = pFlame.get(), k = Math.min(1, f.life / 0.8) * (f.big || 1); if (f.big) lightAt(f.x / TS, gy(f.x, f.y) + 0.8, f.y / TS, '#ff7a3a', 8, 7); g.position.set(f.x / TS, gy(f.x, f.y), f.y / TS); g.scale.set(k, k * (1 + Math.sin(t * 18 + f.x) * 0.3), k); } pFlame.end();
    pTracer.begin(); { const pc = chars.get(G.P), mz = pc && pc.ch.muzzle; for (const tr of G.tracers || []) { const m = pTracer.get(), k = tr.life / tr.max;
      if (mz) mz.getWorldPosition(_ta); else _ta.set(tr.x0 / TS, gy(tr.x0, tr.y0) + 1.1 * PS, tr.y0 / TS); _tb.set(tr.x1 / TS, gy(tr.x1, tr.y1) + 0.75 * PS, tr.y1 / TS);
      const L = _ta.distanceTo(_tb), u = 1 - k; m.position.copy(_ta).lerp(_tb, u * 0.6); m.lookAt(_tb); m.scale.set(1, 1, Math.max(0.05, L * (1 - u * 0.6))); m.material.opacity = 0.35 + k * 0.6; } } pTracer.end();
    /* where a great monster's blow will land: the outline is its reach, and it fills as the wind-up runs out */
    pTell.begin(); for (const tl of G.tells || []) { const m = pTell.get(), k = Math.min(1, tl.t / tl.max), kind = tl.len ? 2 : tl.arc ? 1 : 0, r = tl.r / TS;
      m.position.set(tl.x / TS, gy(tl.x, tl.y) + .07, tl.y / TS); m.rotation.y = tl.a !== undefined ? Math.PI / 2 - tl.a : 0;
      m.children.forEach((c, i) => { c.visible = (i >> 1) === kind; if (!c.visible) return; const fill = i & 1, s = fill ? Math.max(.02, k) : 1; if (kind === 2) c.scale.set(r * 2, 1, tl.len / TS * s); else c.scale.set(r * s, 1, r * s); c.material.color.set(tl.col || '#ff2f55'); c.material.opacity = tl.col ? (fill ? 0 : .2 + .06 * Math.sin(t * 3)) : fill ? .3 + .25 * k : .16 + .08 * Math.sin(t * 14); }); } pTell.end();
    pSpike.begin(); for (const s of G.spikes || []) { const m = pSpike.get(); m.position.set(s.x / TS, gy(s.x, s.y + 8) + .75, (s.y + 8) / TS); m.rotation.set(0, Math.PI / 2 - s.a, 0); } pSpike.end();
    pFox.begin(); for (const a of G.arrows || []) if (a.fire) { const m = pFox.get(), s = 1 + Math.sin(t * 22 + a.x) * .18; m.position.set(a.x / TS, gy(a.x, a.y) + 1.05 * PS, a.y / TS); m.scale.setScalar(s); } pFox.end();
    pArrow.begin(); for (const a of G.arrows || []) { if (a.fire) continue; const m = pArrow.get(); m.position.set(a.x / TS, gy(a.x, a.y) + 1.12 * PS, a.y / TS); _tb.set((a.x + a.vx) / TS, m.position.y - .02, (a.y + a.vy) / TS); m.lookAt(_tb); }
    for (const a of G.stuck || []) { const m = pArrow.get(), ca = Math.cos(a.a), sa = Math.sin(a.a); m.position.set((a.x - ca * 5) / TS, gy(a.x, a.y) + 1.08 * PS, (a.y - sa * 5) / TS); _tb.set(a.x / TS, m.position.y - .06, a.y / TS); m.lookAt(_tb); } pArrow.end();
    pBolt.begin(); for (const b of G.bolts) { const g = pBolt.get(), a = b.life / b.max; g.position.set(b.x1 / TS, gy(b.x1, b.y1), b.y1 / TS); g.children.forEach((s, i) => { s.position.set(i ? (h2(i, b.x1) - 0.5) * 1.4 : 0, i * 5, i ? (h2(b.y1, i) - 0.5) * 1.4 : 0); s.rotation.z = (h2(i + 1, b.x1) - h2(i, b.x1)) * 0.27; s.material.opacity = a; }); lightAt(g.position.x, g.position.y + 2, g.position.z, '#bee1ff', 30 * a, 26); } pBolt.end();
    const bd = G.build; let gm = null; if (bd && bd.piece !== 'remove') gm = ghostFor(bd.piece); if (ghostCur && ghostCur !== gm) ghostCur.visible = false; ghostCur = gm; ghostBox.visible = !!bd;
    if (bd) { const flatP = { floor: 1, sfloor: 1, plot: 1, path: 1, bridge: 1 }[bd.piece], rm = bd.piece === 'remove', y0 = gy(bd.t.tx * TS + 8, bd.t.ty * TS + 8); ghostBox.position.set(bd.t.tx + 0.5, y0 + 0.02, bd.t.ty + 0.5); ghostBox.scale.set(1.04, rm ? 1.5 : gm ? 0.06 : flatP ? 0.12 : 1.5, 1.04); const gc = bd.ok ? (rm ? '#ffb05a' : '#5fe08a') : '#ff5a5a'; ghostBox.material.color.set(gc); ghostBox.material.opacity = 0.35 + Math.sin(t * 6) * 0.1;
      if (gm) { gm.visible = true; gm.position.set(bd.t.tx + 0.5, y0 + (flatP ? 0.04 : 0) + Math.sin(t * 3) * 0.03, bd.t.ty + 0.5); ghostMat.color.set(bd.ok ? '#c8ffe0' : '#ff8a8a'); ghostMat.opacity = bd.ok ? 0.46 : 0.32; } }
    const tg = G.target; targetRing.visible = !!tg; if (tg) { targetRing.position.set(tg.x / TS, gy(tg.x, tg.y) + 0.1, tg.y / TS); const s = 0.75 + Math.sin(t * 6) * 0.06; targetRing.scale.set(s, 1, s); targetRing.material.opacity = 0.9; }
  }

  /* ---------- lights that follow the nearest fires and lamps ---------- */
  const heroFill = lean ? null : new T.PointLight(0xe6e2ff, 0, 3.6, 1.5); if (heroFill) scene.add(heroFill); /* a soft light that travels with the hero, so a small dark figure still reads against dusk grass */
  // On recovery and saver builds borrow a slot from the three closest
  // lights for the cutaway. Do not add lights or compile another shader.
  const partingLight=heroFill||{position:new T.Vector3(),intensity:0};
  const LN = lean ? 3 : 5, lamps = Array.from({ length: LN }, () => { const l = new T.PointLight(0xffffff, 0, 10, 1.3); scene.add(l); return l; });
  // Maintain only the nearest lights that can reach the view. Recycle the
  // last slot on insertion and preserve submission order at equal distances.
  const lightBounds = new T.Sphere();
  const wantL = Array.from({length:LN},()=>({x:0,y:0,z:0,col:null,k:0,r:0,d:0}));
  let lightCount = 0;
  function lightAt(x, y, z, col, k, r) {
    if (!(k > 0)) return;
    const d = (x-tgt.x)**2 + (z-tgt.z)**2;
    if (lightCount === LN && d >= wantL[LN-1].d) return;
    if (r > 0) {
      lightBounds.center.set(x,y,z);
      lightBounds.radius = r;
      if (!viewFrustum.intersectsSphere(lightBounds)) return;
    }
    let i = Math.min(lightCount, LN-1);
    const slot = wantL[i];
    while (i > 0 && wantL[i-1].d > d) {
      wantL[i] = wantL[i-1];
      i--;
    }
    slot.x=x; slot.y=y; slot.z=z; slot.col=col; slot.k=k; slot.r=r; slot.d=d;
    wantL[i] = slot;
    if (lightCount < LN) lightCount++;
  }
  function applyLights(px,py,pz) {
    for (let i=0; i<LN; i++) {
      const lamp = lamps[i];
      if (i >= lightCount) { lamp.intensity=0; continue; }
      const w = wantL[i];
      lamp.position.set(w.x,w.y,w.z);
      lamp.color.set(w.col);
      lamp.distance=w.r;
      // Ease the light closest to the hero's head to protect pale hair.
      const hd = Math.hypot(w.x-px,w.y-(py+.25),w.z-pz);
      lamp.intensity = w.k * clamp((hd-.35)/1.5,.2,1);
    }
  }

  /* ---------- camera ---------- */
  const startEl = document.getElementById("start"); let showK = 0; let cineK = 0, cineN = null, cineYaw = 0; let storyK = 0, storyShot = null, storyYaw = 0, storyId = ''; let storyOff = 0; let cfScanT = 0.5;
  // The title shot is not taken where you stand (the plaza is all walls and pillars) but at a vista found on the island:
  // open ground you could stand on, nothing between camera and hero, and a long clear view behind them over lower land or sea.
  let stage = null, stageW = null; const FOCP = { x: 0, y: 0 };
  const hTop = (x, z) => { if (!Ht) return hRaw(x, z); x = clamp(x, 0, N - 0.001); z = clamp(z, 0, N - 0.001); const i = Math.round(x), j = Math.round(z); return Math.max(hRaw(x, z), Ht[j * (N + 1) + i]); };
  function stageAt() {
    if(G.openingStage)return G.openingStage;
    if (stageW === world && stage) return stage; stageW = world; { const C = liveCity(); if (C) { // in the city: on the plaza, looking back past the hero at the beacon and the towers, with nothing in the way
      const cx = C.si + 0.5, cz = C.sj + 0.5, solid = world.objects.filter(o => o.solid || o.type === 'stall' || o.type === 'furn');
      const clear = (x0, z0, x1, z1, r) => { for (let f = 0; f <= 1; f += 0.1) { const x = x0 + (x1 - x0) * f, z = z0 + (z1 - z0) * f; if (solid.some(o => Math.hypot(o.x / TS - x, o.y / TS - z) < r + Math.min(1.6, (o.r || 4) / TS))) return false; } return true; };
      for (const rr of [3.2, 3.6, 2.8]) for (let k = 0; k < 24; k++) { const a = (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 12, x = cx + Math.sin(a) * rr, z = cz + Math.cos(a) * rr, x2 = x + Math.sin(a) * 2.6, z2 = z + Math.cos(a) * 2.6;
        if (clear(x, z, x2, z2, 0.8)) return (stage = { x, z, yaw: a }); }
      return (stage = { x: cx, z: cz + 3.2, yaw: 0 }); } } const houses = world.objects.filter(o => o.type === 'house' || o.type === 'shrine' || o.type === 'gate' || o.type === 'trial'); const tiles = world.tiles, grid = world.grid, sx = world.spawn.x / TS, sz = world.spawn.y / TS; let best = -1e9;
    const busy = (x, z) => { const i = x | 0, j = z | 0; if (i < 0 || j < 0 || i >= N || j >= N) return 0; let n = 0; for (const o of grid[j * N + i]) if (!o.gone && (o.type === 'tree' || o.type === 'rock' || o.type === 'bush' || o.type === 'house' || o.type === 'block' || o.piece)) n++; return n; };
    for (let j = 4; j < N - 4; j += 2) for (let i = 4; i < N - 4; i += 2) {
      const d0 = Math.hypot(i - sx, j - sz); if (d0 < 7 || d0 > 40) continue; const t = tiles[j * N + i]; if (t !== GRASS && t !== SNOW && t !== FOREST) continue; { let rocky = false; for (let b = -3; b <= 3 && !rocky; b++) for (let a = -3; a <= 3; a++) { const q = tiles[(j + b) * N + i + a]; if (q === STONE || q <= WATER) { rocky = true; break; } } if (rocky) continue; }
      if ((world.road && world.road[j * N + i]) || (world.lot && world.lot[j * N + i])) continue; const x = i + 0.5, z = j + 0.5;
      if (houses.some(h => Math.hypot(h.x / TS - x, h.y / TS - z) < 9 + Math.max(h.w, h.h) / 2)) continue; // keep clear of the town's buildings
      let clear = true; for (let b = -1; b <= 1 && clear; b++) for (let a = -1; a <= 1; a++) if (busy(x + a, z + b)) { clear = false; break; } if (!clear) continue;
      const y0 = hTop(x, z); if (Math.abs(hTop(x + 1, z) - hTop(x - 1, z)) + Math.abs(hTop(x, z + 1) - hTop(x, z - 1)) > 0.5) continue; // level footing
      for (let k = 0; k < 16; k++) { const yaw = k / 16 * Math.PI * 2, fx = Math.sin(yaw), fz = Math.cos(yaw); let sc = y0 * 0.6 - d0 * 0.02, ok = true;
        for (let d = 0.6; d <= 6.5 && ok; d += 0.7) for (let l = -2.4; l <= 2.4 && ok; l += 1.2) { const qx = x + fx * d + fz * l, qz = z + fz * d - fx * l; if (busy(qx, qz) || (l === 0 && hTop(qx, qz) > y0 + 0.5)) ok = false; } if (!ok) continue; // the camera's side, as wide as a tree's crown
        for (let d = 1; d <= 9; d += 0.75) for (const l of [-1.6, 0, 1.6]) sc -= busy(x - fx * d + fz * l, z - fz * d - fx * l) * (d < 4 ? 5 : 1.2); // right behind the hero: clear, a tree or two further off is fine
        for (let d = 2; d <= 44; d += 2) { const h = hTop(x - fx * d, z - fz * d), ii = (x - fx * d) | 0, jj = (z - fz * d) | 0, tt = ii < 0 || jj < 0 || ii >= N || jj >= N ? DEEP : tiles[jj * N + ii];
          sc += h < y0 + 0.3 + d * 0.03 ? 1 : -2.2 * Math.min(1, (h - y0) / 3) * (d < 12 ? 2 : 1); if (tt <= WATER && d > 8) sc += 0.35; }
        if (sc > best) { best = sc; stage = { x, z, yaw }; } } }
    if (!stage) stage = { x: sx, z: sz + 3, yaw: 0 }; return stage; }
  const viewD = () => (G.viewDist ? G.viewDist() : 46) * (tier >= 2 ? 0.8 : 1) * (lean ? 0.9 : 1);
  // ?chunks: a little map of the island's squares. Bright: drawn now. Dim: in range but behind you. Dark: not loaded
  const chunkDbg = /[?&]chunks\b/.test(location.search) ? (() => { const c = document.createElement('canvas'); c.width = c.height = 176; c.style.cssText = 'position:fixed;right:8px;top:calc(env(safe-area-inset-top,0px) + 64px);width:132px;height:132px;z-index:50;border-radius:10px;pointer-events:none;box-shadow:0 2px 10px #0008'; document.body.appendChild(c); return c; })() : null;
  function drawChunks() {
    if (!chunks) return; const x = chunkDbg.getContext('2d'), W = 176, k = W / N, cs = CH * k; x.fillStyle = '#0b1018'; x.fillRect(0, 0, W, W);
    for (const c of chunks.list) { x.fillStyle = c.vis ? 'rgba(95,224,170,0.85)' : c.near ? 'rgba(70,110,160,0.55)' : 'rgba(30,38,52,1)'; x.fillRect(c.i0 * k + 1, c.j0 * k + 1, cs - 2, cs - 2); }
    const F = foc(); x.fillStyle = '#fff'; x.beginPath(); x.arc(F.x / TS * k, F.y / TS * k, 4, 0, 7); x.fill();
    x.strokeStyle = 'rgba(255,255,255,0.7)'; x.lineWidth = 2; x.beginPath(); x.arc(F.x / TS * k, F.y / TS * k, viewD() * k, 0, 7); x.stroke();
    const yaw = Math.atan2(tgt.x - camera.position.x, tgt.z - camera.position.z), h = camera.fov * Math.PI / 360 * camera.aspect * 1.1, L = 40; x.strokeStyle = '#ff3989'; x.beginPath();
    x.moveTo(camera.position.x * k + Math.sin(yaw - h) * L, camera.position.z * k + Math.cos(yaw - h) * L); x.lineTo(camera.position.x * k, camera.position.z * k); x.lineTo(camera.position.x * k + Math.sin(yaw + h) * L, camera.position.z * k + Math.cos(yaw + h) * L); x.stroke();
    x.fillStyle = '#fff'; x.font = 'bold 15px system-ui'; x.fillText(chunks.seen + ' / ' + chunks.list.length + ' squares', 6, W - 8);
  }
  function foc() { if (G.started || !world) { FOCP.x = G.P.x; FOCP.y = G.P.y; } else { const s = stageAt(); FOCP.x = s.x * TS; FOCP.y = s.z * TS; } return FOCP; }
  // First-use shader status queries can stall mobile WebGL for hundreds
  // of milliseconds. Start linking after the opening lights, camera and
  // actors have their final transforms, while the load screen owns input.
  /* Background shader warm-up. Every material is linked ahead of its first draw, a few per tick, in each of the three states the
     quality governor can put the renderer in (effects on, effects off, effects and shadows off). Without this a quality step, or a prop
     that appears for the first time, links its programs inside a frame and the game freezes for that long. */
  const warmSeen=new Set(), warmQ=[], warmView=new T.Group(); let warmAt=0, warmScanAt=0;
  function queueMaterial(o){
    if(!(o.isMesh||o.isSprite||o.isLine||o.isPoints)||!o.material||(!o.geometry&&!o.isSprite))return;
    const mat=o.material;
    let k='';
    if(Array.isArray(mat)){
      for(const m of mat)if(m)k+=m.uuid+m.version;
    }else k=mat.uuid+mat.version;
    k+=(o.isSkinnedMesh?'s':'')+(o.isInstancedMesh?'i':'')+(o.receiveShadow?'r':'')+
      (o.morphTargetInfluences?'m':'')+(o.geometry?.attributes?.color?'c':'');
    if(warmSeen.has(k))return;
    warmSeen.add(k);
    warmQ.push(o);
  }
  function warmScan(){
    // Link the surrounding district first, ahead of hidden props. The
    // second traversal skips those same subtrees and reuses the queue.
    const district=borough.visible?borough:clearing;
    if(district.visible)district.traverse(queueMaterial);
    for(const obj of scene.children)if(obj!==district||!district.visible)obj.traverse(queueMaterial);
  }
  globalThis.__warmLeft=()=>warmQ.length;
  /* Props that are built but not yet shown (a jar, a knife, a lantern) get their shaders linked a few at a time in the
     background, so the frame they first appear in does not hitch. */
  function warmStep(now){ if(now<warmAt||compiling||!G.started||document.hidden||R.getContext().isContextLost())return; warmAt=now+120;
    if(!warmQ.length){ if(now>warmScanAt){ warmScanAt=now+5000; warmScan(); } return; }
    const batch=warmQ.splice(0,globalThis.__warmN||5).filter(o=>{ let a=o; while(a.parent)a=a.parent; return a===scene; }); if(!batch.length)return;
    const prevT=R.getRenderTarget(); warmView.children=batch;
    const hid=batch.filter(o=>!o.visible); for(const o of hid)o.visible=true;
    try{ R.setRenderTarget(post&&post.on?post.main:null); R.compile(warmView,camera,scene); }catch(e){ warmQ.length=0; warmScanAt=1e18; }
    for(const o of hid)o.visible=false; R.setRenderTarget(prevT); warmView.children=[]; }
  function uploadOpeningMaps(budget){
    try{
      while(warmMaps.length&&performance.now()<budget)R.initTexture(warmMaps.shift());
    }catch(error){
      warmMaps.length=0;
      console.warn('Skipping early texture uploads',error);
    }
  }
  function fadeMaterial(m){
    if(!m||m.__cf||m.userData.keepOpaque)return;
    m.__cf=1;
    if(m.onBeforeCompile!==T.Material.prototype.onBeforeCompile||m.transparent||!m.depthWrite||
      !(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshToonMaterial))return;
    m.onBeforeCompile=patchFade;
    m.customProgramCacheKey=()=>'cf';
    m.needsUpdate=true;
  }
  function prepareFade(o){
    if(!o.isMesh||o.isSkinnedMesh)return;
    if(Array.isArray(o.material))o.material.forEach(fadeMaterial);
    else fadeMaterial(o.material);
  }
  function warmOpening(subject=scene){
    if(!R.compile||!R.properties?.get){preparedForest=true;return}
    const previous=R.getRenderTarget();
    try{
      // Link the same material variants the first camera sweep will use.
      // A late clearing gets its own pass without rescanning the whole scene.
      const ward=FL===1&&borough.visible&&inWard(G.P.stats.lostForest);
      if(G.openingStage?.warmFade||ward)subject.traverse(prepareFade);
      scene.updateMatrixWorld();
      camera.updateMatrixWorld();
      const volume=new T.Frustum().setFromProjectionMatrix(
        new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
      // A read-only list for compile, without reparenting any live meshes.
      // Use the real scene for fog, lights and shadow variants.
      const view=new T.Group();
      subject.traverseVisible(o=>{
        if(!(o.isMesh||o.isSprite||o.isLine||o.isPoints)||!o.layers.test(camera.layers))return;
        if(o.frustumCulled&&!(o.isSprite?volume.intersectsSprite(o):volume.intersectsObject(o)))return;
        view.children.push(o);
      });
      // The hound is outside the first frustum on the road home. Link
      // its real coat with the opening view, without adding an actor.
      if(subject===scene&&FL===1&&G.P.stats.lostForest?.campaign){
        const dog=passers.find(entry=>entry.route[1]==='dog');
        if(dog&&!beasts.has(dog.actor)){
          waitingHound??=makeHound();
          view.children.push(waitingHound.root);
        }
      }
      R.setRenderTarget(post?.on?post.main:null);
      // Three's compileAsync polls disposed materials even after a timeout.
      // Keep the same parallel linking, but own the lifetime of the poll.
      performance.mark('realms:link-start');
      const pending=R.compile(view,camera,scene);
      if(!openingDrawn&&subject===scene&&post?.on)post.prepare(pending);
      // Large surface maps would otherwise upload together on the first
      // draw. Only consider decoded, static textures used by this view.
      for(const material of pending){
        const map=material.map;
        if(map?.isTexture&&!map.isRenderTargetTexture&&!map.isVideoTexture&&
            map.image?.width>=256&&map.version&&!scheduledMaps.has(map)){
          scheduledMaps.add(map);
          warmMaps.push(map);
        }
      }
      const until=performance.now()+950;
      compiling=true;
      function poll(){
        try{
          if(performance.now()>=until||R.getContext().isContextLost()){
            preparedForest=true;
          }
          else{
            const budget=performance.now()+6;
            uploadOpeningMaps(budget);
            for(const material of pending){
              // A streamed mesh may have left the scene between polls.
              const program=R.properties.get(material).currentProgram;
              if(!program)pending.delete(material);
              else if(program.isReady()){
                // isReady only checks link status. Reflection and validation
                // otherwise synchronize every program inside the first draw.
                program.getUniforms();
                pending.delete(material);
              }
              if(performance.now()>=budget)break;
            }
            if(pending.size){setTimeout(poll,performance.now()>=budget?0:10);return}
          }
        }catch(error){
          preparedForest=true;
          console.warn('Opening shader check unavailable',error);
        }
        warmMaps.length=0;
        performance.mark('realms:link-ready');
        compiling=false;
      }
      setTimeout(poll,10);
    }catch(error){
      warmMaps.length=0;
      compiling=false;preparedForest=true;
      console.warn('Opening shader warmup unavailable',error);
    }finally{R.setRenderTarget(previous)}
  }
  let openingCompiled=false,compiling=false,preparedForest=false,openingDrawn=false;
  let openingLayers=null;
  api.loadP = () => openingCompiled ? 1 : .75;
  api.heroReady = () => openingLayers===null&&!compiling&&chars.has(G.P);
  // camera input. Every look (touch drag, mouse, keys, right stick) goes through look(): a drag is eased in over a few frames so it
  // never jitters, a flick on the touch screen keeps turning a moment after the thumb lifts, sensitivity and invert-Y come from Settings,
  // and the follow-cam waits a while after you look around yourself, so the two never fight.
  let tuneYaw = 0.7, tuneView = 0; const ZMIN = 3, ZMAX = 22, zSave = () => { clearTimeout(zSave.t); zSave.t = setTimeout(() => { try { localStorage.setItem('pr.zoom', cam.distT.toFixed(2)); } catch {} }, 400); }, Z0 = (() => { try { const v = +localStorage.getItem('pr.zoom'); return v >= 3 && v <= 22 ? v : 9; } catch { return 9; } })();
  let offerMix=0,offerDX=0,offerDZ=0;
  const cam = { yaw: 0, pitch: 0.46, dist: Z0, distT: Z0, drag: null, tid: null, moved: 0, pY: 0, pP: 0, spin: 0, vY: 0, lt: 0, manualAt: 0, follow: 0, pitchTo: null, porch: 0 };
  const CAM_PMIN = 0.1, CAM_PMAX = 1.32, ROOM_PAN = .58, sens = () => (G.camSens ? G.camSens() : 1), invY = () => (G.invY && G.invY() ? -1 : 1);
  const freeTarget = e => e.target === cv, locked = () => document.pointerLockElement === cv;
  function look(dx, dy, k, now) { // screen pixels (or mouse counts) times k radians each
    const s = k * sens(), yy = -dx * s, pp = dy * s * 0.65 * invY();
    if (now) { cam.yaw += yy; cam.pitch = clamp(cam.pitch + pp, CAM_PMIN, CAM_PMAX); } else { cam.pY += yy; cam.pP = clamp(cam.pP + pp, CAM_PMIN - cam.pitch, CAM_PMAX - cam.pitch); }
    cam.manualAt = performance.now(); cam.follow = 0; cam.yawTo = null; cam.pitchTo = null; return yy;
  }
  // A compatibility mouse event can arrive after a tap while the other
  // thumb is turning the camera. Only the owning touch may end that drag.
  const touchLooking=()=>cam.tid!=null||!!cam.pinch;
  addEventListener('mousedown', e => { if (touchLooking() || locked() || !freeTarget(e) || (e.button === 0 && G.building)) return; cam.drag = { x: e.clientX, y: e.clientY }; cam.moved = 0; });
  addEventListener('mousemove', e => {
    if (touchLooking()) return;
    if (locked()) { look(e.movementX || 0, e.movementY || 0, 0.0024, true); return; } // mouse look: raw and instant, like any PC game
    if (!cam.drag || !e.buttons) { cam.drag = null; return; } const dx = e.clientX - cam.drag.x, dy = e.clientY - cam.drag.y; cam.moved += Math.abs(dx) + Math.abs(dy); cam.drag.x = e.clientX; cam.drag.y = e.clientY; if (cam.moved > 4) look(dx, dy, 0.006);
  });
  addEventListener('mouseup', e => { // a plain click on the world (no drag) locks the pointer for mouse look, when Settings allow it
    if (touchLooking()) return;
    const click = cam.drag && cam.moved <= 4 && e.button === 0 && freeTarget(e); cam.drag = null;
    if (click && !locked() && G.plock && G.plock()) try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch {}
  });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  addEventListener('wheel', e => { if (!freeTarget(e)) return; cam.distT = clamp(cam.distT * Math.exp(clamp(e.deltaY, -120, 120) * 0.0016), ZMIN, ZMAX); zSave(); }, { passive: true }); // eased, and in proportion to the scroll
  // touch: drag on the look side (right, or left in the left-handed layout) to look, pinch there to zoom, double-tap to swing the view behind you
  const resetTouch=bindTouchLook(cam,cv,G.moveSide,look,distance=>{
    cam.dist=cam.distT=clamp(distance,ZMIN,ZMAX);
    zSave();
  },()=>api.recentre());
  api.resetInput=()=>{
    resetTouch();
    cam.kq=cam.ke=0;
  };
  addEventListener('keydown', e => { if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (e.code === 'BracketLeft' || e.code === 'Comma') cam.kq = 1; if (e.code === 'BracketRight' || e.code === 'Period') cam.ke = 1; });
  addEventListener('keyup', e => { if (e.code === 'BracketLeft' || e.code === 'Comma') cam.kq = 0; if (e.code === 'BracketRight' || e.code === 'Period') cam.ke = 0; });
  api.fwDbg = () => [fwFx.rockets.length, fwFx.sparks.length, fwFx.g.drawRange.count, fwFx.sparks[0] && [fwFx.sparks[0].x, fwFx.sparks[0].y, fwFx.sparks[0].z].map(v => +v.toFixed(1)), camera.position.toArray().map(v => +v.toFixed(1)), fwFx.pts.visible, fwFx.pts.parent === scene];
  // the eight paints a car model can wear, as the shader will draw them: the body colour read off the model's texture at its
  // vertices (the commonest strong colour), turned round the grey axis in eighths, with the shader's own guard against yellow
  const paintCache = new Map();
  api.carPaint = model => { if (paintCache.has(model)) return paintCache.get(model); const g = cityPiece('car/' + model, 1, 0), m = g && g.children.find(o => o.isMesh), img = m && m.material.map && m.material.map.image; if (!img || !img.width) return null;
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0); const px = x.getImageData(0, 0, c.width, c.height).data, uv = m.geometry.attributes.uv, bins = new Map();
    for (let i = 0; i < uv.count; i++) { const u = Math.min(c.width - 1, Math.max(0, (uv.getX(i) % 1) * c.width | 0)), v = Math.min(c.height - 1, Math.max(0, ((1 - uv.getY(i)) % 1) * c.height | 0)), o = (v * c.width + u) * 4, r = px[o], gg = px[o + 1], b = px[o + 2], mx = Math.max(r, gg, b), mn = Math.min(r, gg, b);
      if (mx < 60 || (mx - mn) / mx < 0.3) continue; const k = (r >> 4) + ',' + (gg >> 4) + ',' + (b >> 4); const e = bins.get(k) || [0, r, gg, b]; e[0]++; bins.set(k, e); }
    let best = null; for (const e of bins.values()) if (!best || e[0] > best[0]) best = e; const lin = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }, srgb = v => Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055));
    const base = best ? [lin(best[1]), lin(best[2]), lin(best[3])] : [0.6, 0.62, 0.66], K = 1 / Math.sqrt(3), out = [];
    for (let hb = 0; hb < 8; hb++) { const a = hb / 8 * 6.2832, co = Math.cos(a), si = Math.sin(a), [r, gg, b] = base, d = K * (r + gg + b) * (1 - co); let col = [r * co + K * (b - gg) * si + K * d, gg * co + K * (r - b) * si + K * d, b * co + K * (gg - r) * si + K * d];
      if (col[0] > col[2] * 1.6 + 0.05 && col[1] > col[2] * 1.6 + 0.05 && Math.abs(col[0] - col[1]) < 0.42 * Math.max(col[0], col[1])) col = [col[2] * 0.6, col[1], col[0] * 1.05];
      out.push('#' + col.map(v => srgb(Math.min(1, Math.max(0, v))).toString(16).padStart(2, '0')).join('')); }
    paintCache.set(model, out); return out; };
  // a showroom photo of a car model in one of its paints: rendered once offscreen (3/4 front, studio light with a pink rim)
  // and kept as an image for the phone's dealership pages
  const shotCache = new Map(); let shotKit = null;
  api.carShot = (model, hue = 0) => { const key = model + '|' + Math.round(hue * 10); if (shotCache.has(key)) return shotCache.get(key);
    if (R.getContext().isContextLost()) return null;
    const g = cityPiece('car/' + model, 1, hue); if (!g) return null;
    if (!shotKit) { const sc = new T.Scene(), W = 360, H = 200, rt = new T.WebGLRenderTarget(W, H, { resolveDepthBuffer: false, samples: lean ? 0 : 4 }), cm = new T.PerspectiveCamera(26, W / H, 0.05, 60);
      sc.add(new T.HemisphereLight('#e4eeff', '#3a3550', 2.2)); const d = new T.DirectionalLight('#ffffff', 2.6); d.position.set(4, 6, 5); const d2 = new T.DirectionalLight('#ff8fd8', 1.6); d2.position.set(-5, 2.5, -4); sc.add(d, d2);
      shotKit = { sc, rt, cm, W, H, buf: new Uint8Array(W * H * 4) }; }
    const K = shotKit, box = new T.Box3().setFromObject(g), c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3()), r = Math.hypot(sz.x, sz.y, sz.z);
    const yaw = sz.z > sz.x ? 0.75 : 0.75 + Math.PI / 2; K.cm.position.set(c.x + Math.sin(yaw) * r * 1.55, c.y + r * 0.42, c.z + Math.cos(yaw) * r * 1.55); K.cm.lookAt(c.x, c.y - sz.y * 0.08, c.z); K.sc.add(g);
    const pt = R.getRenderTarget(), pc = R.getClearColor(new T.Color()), pa = R.getClearAlpha(), sa = R.shadowMap.autoUpdate; R.shadowMap.autoUpdate = false;
    R.setRenderTarget(K.rt); R.setClearColor(0x000000, 0); R.clear(); R.render(K.sc, K.cm); R.readRenderTargetPixels(K.rt, 0, 0, K.W, K.H, K.buf);
    R.setRenderTarget(pt); R.setClearColor(pc, pa); R.shadowMap.autoUpdate = sa; K.sc.remove(g);
    const cv = document.createElement('canvas'); cv.width = K.W; cv.height = K.H; const x = cv.getContext('2d'), im = x.createImageData(K.W, K.H), lut = new Uint8Array(256);
    for (let i = 0; i < 256; i++) { const v = Math.min(1, i / 255 * 1.15); lut[i] = Math.round(255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); } // linear to sRGB, a touch brighter
    for (let yy = 0; yy < K.H; yy++) for (let xx = 0; xx < K.W; xx++) { const i = ((K.H - 1 - yy) * K.W + xx) * 4, o = (yy * K.W + xx) * 4, al = K.buf[i + 3] / 255 || 1;
      for (let ch = 0; ch < 3; ch++) im.data[o + ch] = lut[Math.min(255, Math.round(K.buf[i + ch] / al))]; im.data[o + 3] = K.buf[i + 3]; }
    x.putImageData(im, 0, 0); const url = cv.toDataURL('image/png'); shotCache.set(key, url); return url; };
  let stagedYaw=null;
  api.selfie = on => { stagedYaw=null; const pc = chars.get(G.P), a = G.P.angle; cam.yawTo = pc ? pc.yaw + (on ? 0 : Math.PI) : Math.atan2(-Math.cos(a), -Math.sin(a)) + (on ? Math.PI : 0); cam.pitchTo = on ? 0.2 : 0.46; cam.spin = 0; cam.pY = cam.pP = 0; cam.follow = 0; cam.manualAt = performance.now(); };
  let postForce = false; api.postOn = () => { if (post) post.on = true; postForce = true; };
  api.pdGhosts = () => pdGhosts.length;
  // Stop a departed storm at a story cut. Wet ground dries normally.
  api.stopRain=()=>{
    rainK=0;rainL.visible=false;splM.count=0;rainfall.value=0;
    for(const q of spl)q.t=1;
  };
  api.rainDbg = () => ({ roofs: rainLids.map(r=>r.on?r.base+r.y:null), post: !!post, sat: post && post.U.sat.value, pdu: post && post.U.pd.value, gpd: G.pd, vis: rainL.visible, k: rainK, wet: WET.value, op: rU.uOp.value, d0: drops[0], spl: splM.count, ind: G.indoor, rain: G.clock.rain });
  api.wbDbg = () => { if (!wbFx) return null; let n = 0; const names = []; wbFx.g.traverseVisible(o => { if (o.isMesh || o.isLine || o.isSprite) { n++; names.push(o.type); } }); return { n, near: wbFx.near, d: Math.hypot(G.wboss.x - tgt.x, G.wboss.y - tgt.z), names: names.join(',') }; };
  api.scene = scene; api.camera = camera; api.T = T; api.R = R; api.hRaw = hRaw;
  api.cineDbg = () => ({ cineK: +cineK.toFixed(3), pageK, cp: G.cinePage, shot: cutShot, cam: camera.position.toArray().map(v => +v.toFixed(2)), look: cutLook.toArray().map(v => +v.toFixed(2)), n: G.cine && [+(G.cine.x / TS).toFixed(2), +(G.cine.y / TS).toFixed(2)], p: [+(G.P.x / TS).toFixed(2), +(G.P.y / TS).toFixed(2)], hide: cutHideE ? (cutHideE === G.P ? 'P' : 'n') : 0 });
  api.perf = () => ({ ...infoLast, lean, actorRange: actors.range, skinBudget: actors.skins, recoveryTier, sun: sun.parent===scene, shadows: shadowsLive, prK, tier, post: !!post?.on, bloom: !!post?.on&&!post.lite, geo: R.info.memory.geometries, tex: R.info.memory.textures, progs: R.info.programs.length });
  api.zoom = d => { cam.dist = cam.distT = d; };
  api.zoomBy = f => { cam.distT = clamp(cam.distT * f, ZMIN, ZMAX); zSave(); return api.zoomLevel(); }; // the + / − buttons: eased, kept between visits
  api.zoomLevel = () => (Math.log(cam.distT / ZMIN) / Math.log(ZMAX / ZMIN));
  api.recentre = () => { stagedYaw=null; const a = G.P.angle; cam.yawTo = Math.atan2(-Math.cos(a), -Math.sin(a)); cam.pitchTo = 0.46; cam.spin = 0; cam.pY = cam.pP = 0; cam.follow = 0; }; // swing round behind the hero, at the usual height
  const stickFollow = makeStickFollow();
  // Only cancel a pending story turn. Selfie and manually requested
  // recentering share yawTo and must continue to work independently.
  api.cancelStage = () => {
    if(stagedYaw!=null&&cam.yawTo===stagedYaw)cam.yawTo=null;
    stagedYaw=null;
  };
  api.stage = (angle,cut,pitch) => {
    const yaw=Math.atan2(-Math.cos(angle),-Math.sin(angle));
    cam.spin=cam.pY=cam.pP=cam.follow=0;
    stagedYaw=cam.yawTo=cut?null:yaw;
    if(cut){cam.yaw=yaw;cam.pitch=pitch;cam.pitchTo=null}
    stickFollow.reset();
  };
  api.resetHeading = stickFollow.reset;
  const inDoorway=(x,z,px,pz)=>!!doorway&&Math.abs(doorway.x-x)<.1&&Math.abs(doorway.z-z)<.1&&Math.abs(px-x)<1&&pz-z<2.3;
  function camInput(dt) {
    const now = performance.now(), lk = G.padLook ? G.padLook() : null, yaw0 = cam.yaw;
    if (lk) { cam.yaw -= lk[0] * dt * 2.8 * sens(); cam.pitch = clamp(cam.pitch + lk[1] * dt * 1.7 * sens() * invY(), CAM_PMIN, CAM_PMAX); cam.manualAt = now; cam.follow = 0; cam.yawTo = cam.pitchTo = null; }
    if (cam.kq || cam.ke) { cam.yaw += ((cam.kq || 0) - (cam.ke || 0)) * dt * 2 * sens(); cam.manualAt = now; cam.follow = 0; cam.yawTo = null; }
    { const f = 1 - Math.exp(-dt * 30), ay = cam.pY * f, ap = cam.pP * f; cam.pY -= ay; cam.pP -= ap; cam.yaw += ay; cam.pitch = clamp(cam.pitch + ap, CAM_PMIN, CAM_PMAX); } // ~35 ms of easing
    if (cam.spin && !cam.drag) { cam.yaw += cam.spin * dt; cam.spin *= Math.exp(-dt * 6); if (Math.abs(cam.spin) < 0.05) cam.spin = 0; cam.manualAt = now; }
    const manual = cam.yaw - yaw0, foot = G.started ? G.touchFollow() : null;
    // Leaving a room, or pressing under the doorway lens, keeps the bearing on screen.
    if(cam.held==null&&roomHeading!=null&&!G.indoor&&stickFollow.heading===null&&
       Math.hypot(...G.moveRaw())>=.02)cam.held=roomHeading;
    if(cam.held!=null){
      cam.held+=manual;
      if(Math.hypot(...G.moveRaw())<.02)cam.held=null;
    }
    if (!foot && stickFollow.heading !== null) stickFollow.reset();
    if (foot) {
      // The meadow walking shot sets pitch and distance. Only a directed
      // yaw owns the horizontal view. Reuse the last shot without evaluating it twice.
      const directed = storyShot?.yaw != null && storyK > .15;
      const turn = foot.turn && !directed && !cam.drag && !cam.pinch && cam.tid === null &&
        cam.yawTo == null && now - cam.manualAt > 1300;
      const {x,y} = G.input;
      cam.yaw = stickFollow.step({dt, touch:foot.touch, x, y, yaw:cam.yaw, aim:cam.yawTo, manual, turn});
    } else if (G.started && !cam.drag && !cam.pinch && cam.tid === null && cam.yawTo == null && G.autoCam()) { const mv = G.moveRaw(), m = Math.min(1, Math.hypot(mv[0], mv[1]));
      if (m > 0.2 && now - cam.manualAt > 1300) { cam.follow = Math.min(1, cam.follow + dt * 1.4); const rel = Math.atan2(mv[0], -mv[1]), w = clamp((2.3 - Math.abs(rel)) / 0.7); cam.yaw -= Math.sin(rel) * w * m * cam.follow * dt * 1.3; }
      else if (m <= 0.2) cam.follow = Math.max(0, cam.follow - dt * 3); }
    if (cam.yawTo != null) { cam.yaw = lerpAng(cam.yaw, cam.yawTo, Math.min(1, dt * 9)); if (Math.abs(Math.atan2(Math.sin(cam.yawTo - cam.yaw), Math.cos(cam.yawTo - cam.yaw))) < 0.02) cam.yawTo = null; }
    if (cam.pitchTo != null) { cam.pitch += (cam.pitchTo - cam.pitch) * Math.min(1, dt * 7); if (Math.abs(cam.pitchTo - cam.pitch) < 0.01) cam.pitchTo = null; }
    // behind the wheel: the camera swings round behind the car as it picks up speed (unless you are looking round yourself)
    { const car = G.P.car; if (car && G.started && !cam.drag && now - cam.manualAt > 1500) { const k = Math.min(1, 0.2 + Math.abs(car.v) / 100); cam.yaw = lerpAng(cam.yaw, car.a + Math.PI, Math.min(1, dt * 4.6 * k)); } }
    cam.dist += (cam.distT - cam.dist) * Math.min(1, dt * 10);
  }

  let nextBillboard = 0;
  api.stageCitySign = () => {
    if (!cityK || saving || recovering) return false;
    const before = nextBillboard;
    nextBillboard = warmBillboard(R, nextBillboard);
    return nextBillboard !== before;
  };
  let last = performance.now(), first = true;
  // Frozen time is neither motion nor GPU load.
  function resumeView(){last=performance.now();budget.reset()}
  addEventListener('pageshow',event=>{if(event.persisted)resumeView()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)resumeView()});
  const shadowRight = new T.Vector3(), shadowUp = new T.Vector3(), shadowMove = new T.Vector3();
  function followSun() {
    const target = sun.target.position;
    if (shadowsLive && (R.shadowMap.autoUpdate || R.shadowMap.needsUpdate)) {
      // Snap travel in the light's image plane. Use the previous center as
      // origin so rotation of the sun doesn't sweep a distant grid over town.
      const sh = sun.shadow, camera = sh.camera;
      const width = (camera.right-camera.left)/sh.mapSize.x;
      const height = (camera.top-camera.bottom)/sh.mapSize.y;
      shadowRight.crossVectors(camera.up,sunDir).normalize();
      shadowUp.crossVectors(sunDir,shadowRight);
      shadowMove.set(tgt.x,0,tgt.z).sub(target);
      const x = shadowMove.dot(shadowRight), y = shadowMove.dot(shadowUp);
      target.set(tgt.x,0,tgt.z)
        .addScaledVector(shadowRight,Math.round(x/width)*width-x)
        .addScaledVector(shadowUp,Math.round(y/height)*height-y);
    } else if (!shadowsLive) {
      target.set(tgt.x,0,tgt.z);
    }
    sun.position.copy(target).addScaledVector(sunDir,60);
  }
  const moonDir = new T.Vector3(-.45,.8,.35).normalize();
  const moonLight = new T.Color('#8fa8ff');
  const _sv = new T.Vector3(), sunDir = new T.Vector3(), cTop = new T.Color(), cHor = new T.Color(), cA = new T.Color();
  // the way to your map marker: glowing stepping stones along the path, and a beam of light where it ends
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(235,255,252,1)'); g.addColorStop(0.42, 'rgba(120,240,225,.8)'); g.addColorStop(1, 'rgba(80,220,205,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
  // One shared contact batch for the forest, cottage and paved streets.
  // Keep nearby feet grounded in shade and on the low-power renderer.
  const contacts = new T.InstancedMesh(
    new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),
    new T.MeshBasicMaterial({map:glowTex,color:'#100f25',transparent:true,opacity:.36,depthWrite:false}),64);
  contacts.name='pavement-contact';
  contacts.frustumCulled=false;
  contacts.instanceMatrix.setUsage(T.DynamicDrawUsage);
  contacts.count=0;
  scene.add(contacts);
  const contactMatrix=new T.Matrix4();
  function groundPeople(woodland) {
    contacts.count=0;
    const cottage=G.indoor&&G.room?.L?.chapter==='keeperHome';
    if (!cottage&&((!cityG&&!woodland)||G.indoor)) return;
    if(handcart?.visible){
      const {x,y,z}=handcart.position;
      contactMatrix.makeScale(1.31,1,1.46).setPosition(x,y+.032,z);
      contacts.setMatrixAt(contacts.count++,contactMatrix);
    }
    if(stump?.visible){
      const {x,y,z}=stump.position;
      // The seated and kneeling roots are below the road surface.
      for(const offset of [0,.56]){
        contactMatrix.makeScale(.91,1,.78).setPosition(x+offset,y+.031,z+(offset?.53:.19));
        contacts.setMatrixAt(contacts.count++,contactMatrix);
      }
    }
    for(const {ch} of chars.values()) {
      if (!ch.root.visible || !ch.root.parent) continue;
      const p=ch.root.position;
      if (p.distanceToSquared(camera.position)>144) continue;
      if(cottage){
        const y=roomFx.g.position.y;
        if(Math.abs(p.y-y)>.16)continue;
        contactMatrix.makeScale(1.07,1,.71).setPosition(p.x,y+.039,p.z);
        contacts.setMatrixAt(contacts.count++,contactMatrix);
        if(contacts.count===contacts.instanceMatrix.count)break;
        continue;
      }
      if (ch.root===chars.get(G.P)?.ch.root && G.P.pk?.mode==='roof') {
        contactMatrix.makeScale(.78,1,.56).setPosition(p.x,p.y+.015,p.z);
        contacts.setMatrixAt(contacts.count++,contactMatrix);
        if (contacts.count===contacts.instanceMatrix.count) break;
        continue;
      }
      if(woodland){
        const y=gy(p.x*TS,p.z*TS);
        if(Math.abs(p.y-y)>.14||(!borough.visible&&y<=WL+.04&&!deckY(p.x,p.z)))continue;
        const paving=borough.visible?.05:clearing.userData.soleHeight?.(p.x,p.z)||0;
        contactMatrix.makeScale(.98,1,.76).setPosition(p.x,y+paving+.021,p.z);
        contacts.setMatrixAt(contacts.count++,contactMatrix);
        if(contacts.count===contacts.instanceMatrix.count)break;
        continue;
      }
      const tile=Math.floor(p.z)*N+Math.floor(p.x);
      if (!(world.road?.[tile]>=2 || world.lot?.[tile]===1)) continue;
      const y=hRaw(p.x,p.z);
      if (Math.abs(p.y-y)>.18) continue;
      contactMatrix.makeScale(.84,1,.63).setPosition(p.x,y+.042,p.z);
      contacts.setMatrixAt(contacts.count++,contactMatrix);
      if (contacts.count===contacts.instanceMatrix.count) break;
    }
  }
  // wet streets after dark: under each street lamp a long rippled streak of its light on the asphalt, always laid out
  // towards the camera the way a reflection on a wet road is. Stronger in the rain.
  const stkTex = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 256; const x = c.getContext('2d');
    for (let y = 0; y < 256; y++) { const v = y / 256, a = Math.pow(1 - v, 1.6) * (0.55 + 0.45 * Math.abs(Math.sin(y * 0.31) * Math.sin(y * 0.077 + 1.3))); const g = x.createLinearGradient(0, 0, 32, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, `rgba(255,255,255,${a.toFixed(3)})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, y, 32, 1); }
    const t = new T.CanvasTexture(c); return t; })();
  const stkMat = new T.MeshBasicMaterial({ color: new T.Color(1.5, 1.6, 2.0), map: stkTex, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -8, polygonOffsetUnits: -8 });
  const stk = new T.InstancedMesh(new T.PlaneGeometry(0.55, 7.5).rotateX(-Math.PI / 2).translate(0, 0, 3.75), stkMat, 48); stk.frustumCulled = false; stk.count = 0; stk.renderOrder = 3; fx.add(stk);
  stk.name = 'street-reflections';
  const streakMatrix = new T.Matrix4(), streakBounds = new T.Box3();
  const uploadStreaks = liveUpload(stk.instanceMatrix.setUsage(T.DynamicDrawUsage));
  function reflectLamp(position) {
    if (stk.count >= stk.instanceMatrix.count) return;
    const x = position.x, y = position.y + .1, z = position.z;
    const dx = camera.position.x - x, dz = camera.position.z - z;
    const d2 = dx*dx + dz*dz;
    if (d2 > 42*42 || d2 < 1.5*1.5) return;
    const distance = Math.sqrt(d2), sin = dx/distance, cos = dz/distance;
    // A nearby reflection ends under the lens. Test its full footprint,
    // including the half-width, before writing the instance.
    const length = Math.min(distance, 7.5);
    const endX = x + sin*length, endZ = z + cos*length;
    streakBounds.min.set(Math.min(x,endX)-.28, y-.01, Math.min(z,endZ)-.28);
    streakBounds.max.set(Math.max(x,endX)+.28, y+.01, Math.max(z,endZ)+.28);
    if (!viewFrustum.intersectsBox(streakBounds)) return;
    const scale = length/7.5;
    streakMatrix.set(cos,0,sin*scale,x, 0,1,0,y, -sin,0,cos*scale,z, 0,0,0,1);
    stk.setMatrixAt(stk.count++, streakMatrix);
  }
  const guidance = createGuidance(scene, glowTex, gy, TS, liveUpload);
  api.trailDbg = guidance.debug;
  const talkOffset = new T.Vector3(), talkAim = new T.Vector3();
  const stCam = { id: 0, pos: new T.Vector3() }, stLook = new T.Vector3(); const bcLook = new T.Vector3();
  // cutscene shots: where the lens goes for a named camera move between two actors (positions in px, h = how big they are)
  const cutPos = new T.Vector3(), cutLook = new T.Vector3(); let cutShot = null, cutBase = 0, pageK = -1, pageT = 0;
  const handLook=new T.Vector3();
  const OCC = { tree: 0.55, lamppost: 0.3, tlight: 0.3, pillar: 0.45, block: 0.55, stall: 0.9, rock: 0.5, furn: 0.6, shrine: 0.8, well: 0.6, gate: 0.6, car: 1.5 }; let occ = [], cutSide = 1;
  function occAt(f0) { // how far along look→lens (0..1) the first pole, tree or wall stands in the way; 1 if the view is clear
    const lx = cutLook.x, lz = cutLook.z, vx = cutPos.x - lx, vz = cutPos.z - lz, L2 = vx * vx + vz * vz || 1; let best = 1;
    for (const o of occ) { const t = ((o.x - lx) * vx + (o.z - lz) * vz) / L2; if (t < f0 || t > 1.02) continue; const qx = lx + vx * t - o.x, qz = lz + vz * t - o.z; if (qx * qx + qz * qz < o.r * o.r && cutLook.y + (cutPos.y - cutLook.y) * t < o.h) best = Math.min(best, t); }
    return best; }
  function cutCam(cu) {
    if (cutShot !== cu.id) { cutShot = cu.id; cutBase = cam.yaw; occ = [];
      const cx = (cu.A.x + cu.B.x) / 2 / TS, cz = (cu.A.y + cu.B.y) / 2 / TS;
      someInBox(world,cx*TS,cz*TS,14*TS,14*TS,o=>{
        const r=OCC[o.type];
        if(r===undefined || (o.type==='car' && G.cine))return;
        const x=o.x/TS, z=o.y/TS;
        const height=o.type==='block'||o.type==='rock'?1.2:o.type==='furn'?1.6:o.type==='car'?2:4;
        occ.push({x,z,r:o.truck?1.7:r,h:hRaw(x,z)+height});
      });
      if (!G.cine) for (const c of traffic) { if (c.gone || c.m.visible === false) continue; const q = c.m.position; if (Math.abs(q.x - cx) < 14 && Math.abs(q.z - cz) < 14) occ.push({ x: q.x, z: q.z, r: 1.5, h: hRaw(q.x, q.z) + 2 }); }
      for (const l of cityPoles) if (Math.abs(l[0] - cx) < 14 && Math.abs(l[1] - cz) < 14) occ.push({ x: l[0], z: l[1], r: 0.3, h: hRaw(l[0], l[1]) + 6.5 });
      let bad = 0, flip = 0; for (const u of [0, 0.5, 1]) { shotPose(cu, cu.side, u); if (occAt(0.12) < 1) bad++; shotPose(cu, -cu.side, u); if (occAt(0.12) < 1) flip++; }
      cutSide = flip < bad ? -cu.side : cu.side; }
    { const hide = shotPose(cu, cutSide, cu.u), n = G.cine; cutHideE = !hide ? null : !n ? (Math.hypot(cu.A.x - G.P.x, cu.A.y - G.P.y) < 24 ? G.P : null) : Math.hypot(cu.A.x - n.x, cu.A.y - n.y) < Math.hypot(cu.A.x - G.P.x, cu.A.y - G.P.y) ? n : G.P; } const f = occAt(0.12); if (f < 1) cutPos.lerpVectors(cutLook, cutPos, Math.min(1, Math.max(0.12, f - 0.06, 0.95 / (cutPos.distanceTo(cutLook) || 1)))); /* never nearer than an arm's length: a lens pushed right up to a face shows nothing */
  }
  function shotPose(cu, sd, u) {
    const ax = cu.A.x / TS, az = cu.A.y / TS, bx = cu.B.x / TS, bz = cu.B.y / TS, gA = gy(cu.A.x, cu.A.y), gB = gy(cu.B.x, cu.B.y);
    let dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz); if (L < 0.05) { dx = -Math.sin(cutBase); dz = -Math.cos(cutBase); L = 0; } else { dx /= L; dz /= L; }
    const sx = -dz * sd, sz = dx * sd, e = u * u * (3 - 2 * u), hA = 1.45 * PS * cu.A.h, hB = 1.45 * PS * cu.B.h, kB = cu.B.h; let hideA = false;
    switch (cu.cam) {
      case 'ots': { const bk = 1.3 - e * 0.2; cutPos.set(ax - dx * bk + sx * 0.66, gA + hA * 1.12, az - dz * bk + sz * 0.66); cutLook.set(bx, gB + hB * 0.9, bz); break; } // over A's shoulder, onto B
      case 'close': { const d = (1.3 - e * 0.25) * Math.max(1, kB * 0.85); if (L > 0.05 && L < d + 0.55) hideA = true; /* the listener would be standing on the lens: leave them out of the close-up */ cutPos.set(bx - dx * d + sx * 0.4 * kB, gB + hB * 0.92, bz - dz * d + sz * 0.4 * kB); cutLook.set(bx, gB + hB * 0.88, bz); break; } // B's face
      case 'med': { const d = (1.72 - e * 0.2) * Math.max(1, kB * 0.85); if (L > 0.05 && L < d + 0.55) hideA = true; cutPos.set(bx - dx * d + sx * 0.62 * kB, gB + hB * 0.88, bz - dz * d + sz * 0.62 * kB); cutLook.set(bx, gB + hB * 0.78, bz); break; } // the speaker from the waist up
      case 'low': { const d = (2.6 - e * 0.55) * kB, w = (0.85 + e * 0.5) * kB; cutPos.set(bx - dx * d + sx * w, gB + 0.14 + kB * 0.05, bz - dz * d + sz * w); cutLook.set(bx, gB + hB * 1.0, bz); break; } // a hero shot, looking up
      case 'wide': { const d = 4.2 + L * 0.35 + (kB - 1) * 2.5, w = 3 + e * 0.8; cutPos.set(ax - dx * d + sx * w, gA + 3.3 + (kB - 1) * 0.8 - e * 0.5, az - dz * d + sz * w); cutLook.set((ax + bx) / 2, (gA + gB) / 2 + 0.45 + (kB - 1) * 0.5, (az + bz) / 2); break; } // establishing
      case 'crane': { const d = 1.4 + e * 2.6, w = 0.7 + e * 0.6; cutPos.set(ax - dx * d + sx * w, gA + 0.3 + e * 2.9, az - dz * d + sz * w); cutLook.set(bx, gB + hB * (0.55 + e * 0.15), bz); break; } // rise up from behind A to see B
      case 'orbit': case 'orbitHi': { const hi = cu.cam === 'orbitHi', a = cutBase + sd * (hi ? 0.4 + e * 1.0 : 0.8 + e * 1.3), r = hi ? 8.5 - e * 3.2 : 2.7 - e * 0.4;
        cutPos.set(ax + Math.sin(a) * r, gA + (hi ? 5.6 - e * 3.6 : 0.85 + e * 0.25), az + Math.cos(a) * r); cutLook.set(ax, gA + (hi ? 0.5 + e * 0.15 : hA * 0.78), az); break; }
      default: { const mx = (ax + bx) / 2, mz = (az + bz) / 2, d = L * 0.75 + 1.7; cutPos.set(mx + sx * d, gA + 0.85, mz + sz * d); cutLook.set(mx, (gA + gB) / 2 + 0.72, mz); } // a two-shot from the side
    }
    // never inside a wall: in the city, pull the lens in toward the subject until nothing tall stands between them
    if (bH && bHw === world && liveCity()) { const lx = cutLook.x, ly = cutLook.y, lz = cutLook.z; let fk = 1; for (let q = 2; q <= 24; q++) { const f = q / 24, x = lx + (cutPos.x - lx) * f, z = lz + (cutPos.z - lz) * f, i = x | 0, j = z | 0; if (i < 0 || j < 0 || i >= N || j >= N) break; const h = bH[j * N + i]; if (h && ly + (cutPos.y - ly) * f < hRaw(x, z) + h) { fk = Math.max(0.15, (q - 1.5) / 24); break; } } if (fk < 1) cutPos.lerpVectors(cutLook, cutPos, fk); }
    cutPos.y = Math.max(cutPos.y, Math.max(hRaw(cutPos.x, cutPos.z), WL) + 0.1); return hideA;
  }
  let keepersDraw,keepersLoading=false;
  let boundFactory,boundPending=false,boundRetry=0;
  const clearing=new T.Group(),borough=new T.Group();
  // The ford and the fir stands outlive the quest and can be visible beyond
  // the clearing. Keep them independent of prop, lighting and camera gates.
  let valley=null;
  scene.add(clearing,borough);
  let register,kilnRoom,charts,lensStudio,measure,bowl,watchBackdrop;
  // A neutral sweep behind the live rig. Draw it at the far plane on
  // the portrait layer so grass and navigation marks never cover the face.
  function watchStudio(){
    const bg=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
      depthWrite:false,
      vertexShader:`varying vec2 st;
        void main(){st=uv;gl_Position=vec4(position.xy,1.,1.);}`,
      fragmentShader:`varying vec2 st;
        void main(){
          float light=1.-smoothstep(.06,.77,length((st-vec2(.59,.44))*vec2(.83,1.)));
          vec3 tone=mix(vec3(.026,.022,.025),vec3(.108,.091,.084),light);
          float shadow=length((st-vec2(.5,.128))*vec2(1.,9.));
          tone*=1.-.43*(1.-smoothstep(.02,.46,shadow));
          gl_FragColor=vec4(tone,1.);
        }`
    }));
    bg.frustumCulled=false;bg.layers.set(3);scene.add(bg);
    for(const lamp of [hemi,sun,...lamps])lamp.layers.enable(3);
    return bg;
  }
  let framedSpeaker;
  function frameRig(previous,next){
    if(previous===next)return next;
    if(previous)previous.traverse(o=>o.layers.disable(2));
    if(next)next.traverse(o=>o.layers.enable(2));
    return next;
  }
  // G.child builds a snapshot including the jar, goal and cast. Share it
  // between the camera, light and actor passes for this frame.
  const drawOutlands=streamOutlands(scene,(x,z)=>gy(x*TS,z*TS),glowTex);
  // Keep the speaker quiet while the player considers the choices after
  // a recording. Muted and missing clips retain the regular talking pose.
  const afterSpeech={speaker:null,level:0};
  let voiceFrame=null, actAim=null, frameChild=null, harePrints=null, bootTrail=null;
  // One draw for the entire animal. Animate local parts even while dialogue pauses simulation.
  let frostHare,hareFlight=null;
  function poseHare(child){
    const home=child?.hareHome;
    const reply=child?.hareReply;
    const hx=home?railHare.x:468.85,hz=home?railHare.z:206.75;
    const near=(G.P.x/TS-hx)**2+(G.P.y/TS-hz)**2;
    const now=hareClock(G.P.stats.lostForest,G.time);
    const t=reply?Math.max(0,now-reply.start):0;
    const wait=(home||reply?.answer)==='wait';
    let hops=Math.max(0,(t-(wait?1.35:.85))/(wait?.55:.34));
    if(!home)hareFlight=null;
    else{
      if(hareFlight===null&&near<(wait?2.25:12.25))hareFlight=now;
      if(hareFlight!==null)hops=Math.max(0,now-hareFlight)/.38;
    }
    if((!child?.hareTrail&&!reply&&!home)||hops>=5||near>169){
      if(frostHare)frostHare.visible=false;
      return;
    }
    if(!frostHare){
      frostHare=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({roughness:1}),18);
      frostHare.name='FrostHare';
      frostHare.frustumCulled=false;
      frostHare.userData.part=new T.Object3D();
      scene.add(frostHare);
    }
    const mesh=frostHare,part=mesh.userData.part;
    mesh.visible=true;
    const phase=hops%1, lift=Math.sin(phase*Math.PI);
    const run=Math.floor(hops)+phase*phase*(3-2*phase);
    // At the rail the two routes skirt opposite sides of the trees
    // and cottage. Keep the hollow's directions on the first sighting.
    const dx=home?(wait?.82:-1):(wait?.26:-.85);
    const dz=home?(wait?-.36:-.21):(wait?-.85:-.58);
    const x=hx+run*dx,z=hz+run*dz;
    mesh.position.set(x,gy(x*TS,z*TS)+.02+lift*.21,z);
    const turn=home?(wait?3.084:-.678):(wait?-2.34:-1.07);
    mesh.rotation.y=-1.1+Math.min(1,hops*2)*turn;
    const clock=now*3;
    const rise=(wait?Math.sin(Math.min(1,t/1.35)*Math.PI)*.09:0)+.006*Math.sin(clock);
    const wash=home&&wait&&!hops?Math.max(0,Math.sin(clock*1.8)):0;
    const paw=!home&&!reply?1:0;
    let i=0;
    function oval(color,x,y,z,w,h,d,tilt=0,lean=0){
      part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(tilt,0,lean);
      part.updateMatrix();mesh.setMatrixAt(i,part.matrix);
      if(!mesh.userData.colored)mesh.setColorAt(i,new T.Color(color));
      i++;
    }
    const fur=0x826956,cream=0xe0d3bb,ink=0x211b1a;
    oval(fur,0,.157,0,.128,.144,.224,-.19);
    oval(cream,0,.142,.12,.094,.115,.11);
    oval(cream,0,.155,-.21,.053,.057,.06);
    oval(fur,0,.31+rise,.163,.097,.105,.112);
    oval(cream,0,.282+rise,.235,.073,.06,.072);
    oval(ink,0,.3+rise,.305,.02,.014,.01);
    for(const s of [-1,1]){
      const tilt=-.36-.21*Math.sin(clock+s)-lift*.65;
      oval(fur,s*.047,.465+rise,.14,.034,.139,.029,tilt,-s*.14);
      oval(ink,s*.065,.58+rise,.14+.115*Math.sin(tilt),.024,.039,.022,tilt);
      oval(ink,s*.081,.335+rise,.213,.017,.021,.017);
      oval(fur,s*.09,.123,-.095,.077,.113,.119);
      oval(cream,s*.097,.033,-.055-lift*.13,.044,.031,.124);
      const tuck=s===1?wash*.21+paw*.048:0;
      oval(fur,s*.053,.068+tuck,.15+lift*.06+tuck*.32,.032,.078,.039,.34+lift+tuck*3);
    }
    mesh.userData.colored=true;
    mesh.instanceMatrix.needsUpdate=true;
  }
  function layHareTrail(points){
    const marks=new T.InstancedMesh(new T.SphereGeometry(1,8,4),new T.MeshBasicMaterial({color:0x493e39}),points.length*12+10);
    const foot=new T.Object3D();
    let index=0;
    points.forEach(([x,z],i)=>{
      const next=points[i+1]||[x+1,z+.4];
      const yaw=Math.atan2(next[0]-x,next[1]-z);
      for(const hop of [-1,0,1])for(const side of [-1,1])for(const front of [false,true]){
        const along=hop*.8+(front?.18:-.13), across=side*(front?.11:.068);
        const u=x+Math.sin(yaw)*along+Math.cos(yaw)*across;
        const v=z+Math.cos(yaw)*along-Math.sin(yaw)*across;
        foot.position.set(u,gy(u*TS,v*TS)+.055,v);
        foot.rotation.y=yaw;
        foot.scale.set(.045,.014,front?.11:.055);
        foot.updateMatrix();
        marks.setMatrixAt(index++,foot.matrix);
      }
    });
    // A pressed bed and a strand of flax in the same draw as the prints.
    const brown=new T.Color(0xffffff),grass=new T.Color().setRGB(3,4,1),flax=new T.Color().setRGB(10,6,3);
    for(let j=0;j<index;j++)marks.setColorAt(j,brown);
    for(let j=0;j<10;j++){
      const bed=j<7,[x,z]=points[bed?1:2];
      const u=x+(bed?-.36+j*.08:.28+.07*(j-7)),v=z+(bed?.25:.18);
      foot.position.set(u,gy(u*TS,v*TS)+.064,v);
      foot.rotation.y=bed?1.1+.24*Math.sin(j):1.56+.36*Math.sin(j);
      foot.scale.set(bed?.037:.016,.016,bed?.23:.065);
      foot.updateMatrix();
      marks.setMatrixAt(index,foot.matrix);
      marks.setColorAt(index++,bed?grass:flax);
    }
    scene.add(marks);
    return marks;
  }
  const insertFrame=insertCamera(R,id=>{
    if(id==='bolt')return elias.look;
    if(id==='watch'||id==='escort')return traveler.look;
    // A cold resume at the workbench can precede the first outdoor frame.
    const P=G.P;
    return chars.get(P)?.ch.look??(id==='pear'?look3(P.look,{age:12}):null);
  });
  // A note or a shuttle stroke should never search the whole scene.
  const workshopStrikes=new Map();
  api.strikeWorkshop=(site,input)=>workshopStrikes.get('Workshop '+site)?.(input);
  function finishLane(s){
    s.uniforms.uWet=WET;
    reflectTrails(s,reflection,waterTime,crowns,true);
  }
  function loadDistrict(forestGroup,city){
    if(forestGroup.userData.loading||performance.now()<=(forestGroup.userData.retry||0))return;
    forestGroup.userData.loading=true;
    import('./forest.js').then(m=>m.forestSet(terrainY,city,glowTex,frost,patchValleyTrees,draft,waterTime,WET,finishLane)).then(items=>{
      forestGroup.add(...items);
      if(!city){
        valley=items.find(o=>o.userData.district);
        if(valley){valley.visible=false;scene.add(valley)}
        for(const obj of items)if(obj.userData.strike)workshopStrikes.set(obj.name,obj.userData.strike);
        const lane=items.find(o=>o.userData.soleHeight)?.userData;
        clearing.userData.signalTick=lane?.signalTick;
        clearing.userData.soleHeight=lane?.soleHeight;
      }
    }).catch(error=>{
      forestGroup.userData.loading=false;
      forestGroup.userData.retry=performance.now()+10000;
      console.warn('Forest scenery unavailable',error);
    });
  }

  let restCover;
  function render() {
    if(insertFrame(G.gentle)){handoff.reset();return}
    if(compiling)return;
    // First-frame foliage, actors and lights are expensive on a cold WebKit
    // profile. Link that view on the next guarded frame without rebuilding it.
    if(openingLayers!==null){
      const previous=camera.layers.mask;
      camera.layers.mask=openingLayers;
      openingLayers=null;
      try{warmOpening()}finally{camera.layers.mask=previous}
      return;
    }
    // Chapter props and the hare sample ground height, even on the first frame.
    if (G.world !== world) {
      const work=build();
      while(!work.next().done){}
      first=true;
    }
    frameChild=G.child;
    voiceFrame=G.gentle?null:G.voiceFrame||(sceneDialog()?.voiceLine?.time!=null?afterSpeech:null);
    if(frameChild?.hareHome||frameChild?.hareTrail||frameChild?.hareReply||hareFlight!==null||frostHare?.visible)poseHare(frameChild);
    if(frameChild?.hareTrail&&!harePrints)harePrints=layHareTrail(frameChild.hareTrail);
    if(harePrints)harePrints.visible=!!frameChild?.hareTrail;
    // The crossing begins south of the clearing's streaming boundary (z=280).
    // Keep the same moon, fog and fill as scenery loads and the camera cuts.
    const crossingNight=!!frameChild?.murk&&!frameChild.indoors;
    const chapter=G.P.stats.lostForest;
    const city=inWard(chapter)||arrivingByCart(chapter);
    if(land.userData.asphalt)land.userData.asphalt.visible=!city;
    const forestGroup=city?borough:clearing;
    (city?clearing:borough).visible=false;
    forestGroup.visible=!!(G.P.stats.lostForest&&G.FLOOR===1&&(!G.indoor||G.room?.placed)&&Math.abs(G.P.x/TS-440)<68&&Math.abs(G.P.y/TS-208)<72);
    // Warm the boss while the player reads the cottage scene. Saved games
    // may resume directly in combat. Scenery never waits on this request.
    if(city&&chapter.seen?.shelter&&!refuge){
      refuge=makeShelter(gy,chapter.seen.shelter);
      borough.add(refuge);
    }
    if(city&&chapter.publicExam&&!pineRoad){
      pineRoad=makePineRoad(gy);
      borough.add(pineRoad);
    }
    if(pineRoad)pineRoad.visible=!!chapter?.publicExam&&!chapter.away&&!chapter.done;
    if(pineRoad?.visible&&!roadLamp){
      roadLamp=new T.Group();
      const glow=new T.Mesh(new T.CylinderGeometry(.08,.105,.22,6),new T.MeshBasicMaterial({color:0xffd072}));
      const iron=new T.MeshLambertMaterial({color:0x442a26});
      roadLamp.add(glow);
      for(const sign of [-1,1]){
        const cap=new T.Mesh(new T.CylinderGeometry(.07,.135,.073,6),iron);
        cap.position.y=.13*sign;
        roadLamp.add(cap);
      }
      roadLamp.userData.chapterProp=true;
      borough.add(roadLamp);
    }
    if(roadLamp){
      roadLamp.visible=!!(pineRoad.visible&&!G.indoor&&chapter.step===19);
      if(roadLamp.visible){
        const m=chapter.seen;
        const x=m.escort?415.9:m.snag?G.P.x/TS-.62:417.58;
        const z=m.escort?200.6:m.snag?G.P.y/TS+.52:214.5;
        roadLamp.position.set(x,gy(x*TS,z*TS)+(m.snag ? .47 : .18),z);
      }
    }
    const leg=city&&!G.indoor&&!chapter.away?fieldLeg(chapter):0;
    if(leg&&!echoTrails[leg]){
      echoTrails[leg]=makeEchoTrail(gy,leg);
      borough.add(echoTrails[leg]);
    }
    for(let i=1;i<echoTrails.length;i++){
      const trail=echoTrails[i];
      if(!trail)continue;
      trail.visible=i===leg;
      if(trail.visible)trail.userData.update(performance.now()/1000,G.gentle);
    }
    let benchStage=-1;
    if(onBenchDuty(chapter)){
      const m=chapter.seen;
      const snapped=chapter.step===14&&chapter.interlude&&chapter.line>0;
      benchStage=m.shaving?2:m.brace?3:(m.bench||snapped)?1:0;
    }
    if(benchStage>=0&&!benches[benchStage]){
      benches[benchStage]=makeBench(gy,benchStage);
      borough.add(benches[benchStage]);
    }
    for(let i=0;i<benches.length;i++)if(benches[i])benches[i].visible=i===benchStage;
    const repairing=chapter?.step===13&&chapter.seen?.cuffs&&!chapter.seen.handle;
    if(city&&chapter.seen?.cuffs&&(!bucket||bucket.userData.handle!==chapter.seen.handle)){
      if(bucket){
        borough.remove(bucket);
        bucket.geometry.dispose();
        bucket.material.dispose();
      }
      bucket=makeBucket(chapter.seen.handle);
      bucket.userData.handle=chapter.seen.handle;
      borough.add(bucket);
    }
    if(bucket){
      bucket.visible=!!chapter?.seen?.cuffs;
      if(bucket.visible&&bucket.userData.repairing!==repairing){
        const x=repairing?418.55:415.25,z=repairing?196.98:205.02;
        bucket.position.set(x,gy(x*TS,z*TS),z);
        bucket.userData.repairing=repairing;
      }
    }
    if(refuge)refuge.visible=!!chapter?.seen?.shelter;
    const woodland=G.started&&clearing.visible&&chapter?.edition===1&&!chapter.done&&!chapter.away&&chapter.step<=2;
    if(clearing.visible&&chapter?.step>=6&&chapter.step<=7&&!rimeFactory)warmRime();
    if(clearing.visible&&chapter?.step>=2&&chapter.step<=3&&!chapter.defeated&&
       !boundFactory&&!boundPending&&performance.now()>boundRetry){
      boundPending=true;
      import('./bound.js').then(m=>m.loadBound()).then(create=>{boundFactory=create}).catch(()=>{
        boundRetry=performance.now()+10000;
      }).finally(()=>{boundPending=false});
    }
    // Preload once at maximum outdoor mist range, including the terrain apron.
    const valleyMap=FL===1&&!city&&!G.indoor&&chapter?.campaign;
    if(H&&FL===1&&(forestGroup.visible||G.openingStage||
        (!valley&&valleyMap&&districtInSight(G.P.x/TS,G.P.y/TS,88)))){
      loadDistrict(forestGroup,city);
      // Start the ward while the player boards the cart, before the
      // reverse angle. This never advances the save or changes collisions.
      if(!city&&chapter?.dawn&&chapter.age===12&&
        (chapter.dialogueStop==='safeRoad'||chapter.step===9&&chapter.seen?.safeRoad))
        loadDistrict(borough,true);
    }
    if (pendingSize) { pendingSize = false; resize(); }
    const now = performance.now(), raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; frame++; nearPeople.length=0; infoLast = { calls: Math.round(infoLast.calls * 0.9 + R.info.render.calls * 0.1), triangles: Math.round(infoLast.triangles * 0.9 + R.info.render.triangles * 0.1) }; R.info.reset();
    // The third practice cut opens the optional winter. A paused errand
    // keeps its snow. Ground cover thaws separately from falling flakes.
    const winter=clearing.visible&&chapter?.campaign&&!chapter.away&&!chapter.done&&
      chapter.age===12&&chapter.step===5&&chapter.cuts>=3;
    const scriptedFrost=borough.visible && schoolWinter(chapter) ? .68 : borough.visible&&chapter?.seasons&&chapter.step===17&&!chapter.away&&!chapter.done ? .12 : winter ? Math.min(1,.34+.085*(chapter.winter?.index||0)):0;
    const season=G.clock.season;
    const depth=scriptedFrost||(FL===1&&season==='Winter'?(G.clock.blizzard?.83:G.clock.snow?.57:.26):0);
    frost.value+=(depth-frost.value)*Math.min(1,dt*(depth?1.8:.72));
    if(!depth&&frost.value<.001)frost.value=0;
    // Tint existing foliage gradually, including after a load or a time skip.
    const palette=foliage[season];
    if(palette){
      for(let i=0;i<3;i++)canopy[i].lerp(colOf(palette[i]),leafSeason?Math.min(1,dt*1.45):1);
      leafSeason=season;
    }
    const tint=FL!==1?0xffffff:season==='Autumn'?0xffb46c:season==='Summer'?0xd5ffa5:0xffffff;
    grassMat.color.lerp(colOf(tint),Math.min(1,dt*1.6));
    // keep the frame rate: drop the render resolution a step when frames run long, and bring it back when there is room
    // Bound each sample so a single loading hitch cannot force a quality change.
    const cr = !!(G.started && (G.cut || G.cine));
    cineRes = cr;
    if (saving !== G.saver) {
      saving = G.saver;
      // Keep the same light and shaders. Release the full-resolution
      // attachment only on explicit opt-out, never on a short frame dip.
      if(saving&&sun.shadow.map){
        sun.shadow.map.dispose();
        sun.shadow.map=null;
      }
      actors = saving || recovering ? lightActors : fullActors;
      [prK, tier] = saving ? STEPS.at(-1) : STEPS[lvl];
      budget.reset();
      resize();
    }
    if (!saving && !postForce && G.started && !cineRes && !G.streetPaused &&
        now - (startedAt ||= now) > 2500 && now >= warmHold) {
      budget.sample(raw,lvl,globalThis.__govCap);
      if (budget.slow >= 1.5 && lvl < STEPS.length - 1) perfStep(1);
      else if (budget.fast >= upNeed && lvl > recoveryTier) perfStep(-1);
    }
    if(!G.meadowFrames)warmStep(now);
    if (post) post.setLite(tier >= 1 && !postForce);
    /* Lowest tier: the shadow pass stops and the shadows fade out through their strength. The light keeps its shadow
       slot, so no material is rebuilt and the step costs nothing. */
    const castShadows = tier < 3 && !crossingNight;
    sun.shadow.intensity = castShadows ? 1 : 0;
    const shadowInterval = !castShadows ? 3 : tier >= 2 ? 3 : mobileSurface && lvl >= 1 ? 2 : 1;
    R.shadowMap.autoUpdate = shadowInterval === 1;
    // No initial 2048² allocation when the pass is disabled. Refresh on
    // the very first visible frame even if the light was on a slow cadence.
    R.shadowMap.needsUpdate = castShadows && (R.shadowMap.needsUpdate ||
      !shadowsLive || !sun.shadow.map || frame % shadowInterval === 0);
    shadowsLive = castShadows;
    // Populate the incoming kit on the swap frame, even if the camera
    // is still and the regular three-frame refill isn't due yet.
    const kitArrived=KIT.ready && !kitIn && world;
    if (kitArrived) { releaseFoliage(); makeNature(); makeDeco(); lastGrass.set(1e9, 0, 0); }
    // Invalidate the build scan in this frame, before the old stand-ins
    // can disappear for up to eight frames while the player is stationary.
    if (CITY.ready && !cityIn && world) {
      cityIn=true;
      for (const o of props.keys()) {
        if(o.model || (o.type==='bldg'&&!o.kiln) || o.type==='car' || o.type==='tlight' || o.city || o.truck){
          structs.drop(o); props.delete(o); structFog=-1;
        }
      }
      makeTraffic();
    }
    if (VILLAGE.ready && !vilIn) {
      vilIn=true;
      for (const [o,m] of props) {
        if((o.type==='house'||o.type==='stall') && m && !m.userData.kit){
          structs.drop(o); props.delete(o); structFog=-1;
        }
      }
    }
    const P = G.P, t = G.time; UT.value = t; lightCount = 0;
    // Integrate changes in wind speed without snapping the canopy when the
    // weather shifts or the player changes their motion preference.
    if (!G.streetPaused || !G.started) {
      const breeze = clamp(.72 + .28 * (G.clock.wind ?? 1), .72, 1.5);
      foliageTime.value += dt * (G.gentle ? .25 : breeze);
    }
    // camera: orbit the player
    camInput(dt);
    doorway=G.started?G.doorway:null;
    cottageFloor=G.started&&FL===1&&chapter?.campaign&&!city&&
      Math.abs(P.x/TS-cottageSite.x)<12&&Math.abs(P.y/TS-cottageSite.z)<13?cottageY():null;
    const interior=G.started&&G.room;
    loftView=interior?.L?.loft?interior:null;
    const F = foc(), px = F.x / TS, pz = F.y / TS, py = gy(F.x, F.y) + (P.riding ? 1.6 : 1.3 * PS) + (P.pk ? P.pk.alt : 0) + (monoY || 0);
    const home=G.started&&G.home, shop=G.started&&G.kon;
    const building=interior||home||shop;
    // All these entrances are on the south face. Cut on the threshold,
    // looking into the room on arrival and back at the door on departure.
    // Clear queued swipes too, so a flick cannot spin through the facade.
    const space=interior?.key ?? (home?'property':shop?'mart':null);
    const transfer=space!==followSpace;
    let cameraCut=transfer;
    const leavingWindow=!space&&G.leavingWindow;
    const walked=transfer&&G.doorCross!==doorSeen;
    doorSeen=G.doorCross;
    if(walked){
      followSpace=space;
      if(G.doorTurn){
        cam.held=(cam.held??stickFollow.heading??cam.yaw)+G.doorTurn;
        cam.yaw+=G.doorTurn;
        lastShot.yaw+=G.doorTurn;
        stickFollow.reset();
      }
      doorGlide=G.gentle?null:{t:0,...lastShot};
      const angle=Math.atan2(Math.sin(cam.yaw),Math.cos(cam.yaw)),kept=building?clamp(angle,-ROOM_PAN,ROOM_PAN):angle;
      // Only a narrowed view needs the old bearing remembered for the held stick.
      if(!G.doorTurn&&kept!==angle)cam.held=stickFollow.heading??cam.yaw;
      if(doorGlide&&building&&!interior?.placed)doorGlide.yaw=clamp(Math.atan2(Math.sin(doorGlide.yaw),Math.cos(doorGlide.yaw)),-ROOM_PAN,ROOM_PAN);
      cam.yaw=kept;cam.pY=cam.pP=cam.spin=cam.vY=cam.follow=0;
      cam.yawTo=cam.pitchTo=null;
      camLift=cineK=0;cineN=null;
      clearance.reset();
    }else if(transfer){
      followSpace=space;
      cam.held=doorGlide=null;cam.porch=0;
      cam.yaw=cam.pY=cam.pP=cam.spin=cam.vY=cam.follow=0;
      cam.yawTo=cam.pitchTo=null;
      cam.pitch=building ? .34 : .31;
      // A climb leaves with the hero's heading, even without a landing shot.
      if(leavingWindow)api.stage(P.angle,true,.31);
      else if(!space&&collegeShot?.linen?.take){
        const lens=linenHeading(P.stats.lostForest,px,pz);
        if(lens!=null)api.stage(lens,true,.31);
      }
      camLift=cineK=0;cineN=null;
      clearance.reset();
    }
    const roomBias=interior?.placed?T.MathUtils.smoothstep(cottageSite.front-pz,.3,2.8):1;
    const pzT=building?pz-clamp((pz-building.y-.5)*.22,0,.45)*roomBias:pz;
    // Story framing adjusts tgt later in the frame. Keep that offset out of
    // the terrain follower or uneven frame times make a stationary lens bob.
    // College wings reuse the same coordinates as the hall.
    if (first || transfer&&!(walked&&cottageFloor!==null) || Math.hypot(px - followX, pzT - followZ) > 12) {
      cameraCut=true;
      // A room transfer cuts the follow target. Release the old shot on
      // the same frame or the indoor lens looks back across the world.
      storyK=0;storyShot=null;storyId='';storyOff=0;
      if(!walked){stickFollow.reset();doorLens=0} // a warp or a tapped door takes a new bearing
      followX=px;followZ=pzT;followHeight=py;first=false;
    } else {
      // A thrust covers four tiles in .18s. Keep the shoulder in frame even
      // when a tree shortens the camera arm. Walking stays damped.
      const fast=!building&&!G.sceneHandsBusy&&(P.dashT>0||P.art?.ph==='act');
      const k=-Math.expm1(-dt*(fast?32:12));
      followX+=(px-followX)*k;followZ+=(pzT-followZ)*k;
      if(fast){
        const dx=px-followX,dz=pzT-followZ,d=Math.hypot(dx,dz);
        if(d>.31){followX=px-.31*dx/d;followZ=pzT-.31*dz/d}
      }
      followHeight+=(py-followHeight)*(-Math.expm1(-6*dt));
    }
    tgt.set(followX,followHeight,followZ);
    const ind=G.indoor, show=!G.started, sh=G.shake();
    const range=ind ? (G.sub ? clamp(cam.dist*1.2,8,15) : clamp(cam.dist*.8,4,8)) : cam.dist;
    const travel=P.car ? (P.car.bike ? 1.12 : P.car.boat ? 1.3 : 1.45)+Math.min(.35,Math.abs(P.car.v)/900)
      : P.pk?.mode==='fly' ? 2.1 : P.pk?.mode==='glide' ? 1.3 : G.onBus ? 2 : 1;
    let dist=range*PS*travel, yaw=cam.yaw;
    let pitch=ind ? (G.sub ? Math.max(cam.pitch,.74) : clamp(cam.pitch,.24,.52))
      : P.pk?.mode==='fly' ? Math.min(cam.pitch,.42) : cam.pitch;
    if (frameChild && !frameChild.asElias && !ind && !show) dist *= 0.8; /* a seven-year-old is small: bring the lens in so he fills the same share of the frame */
    // Let the horizon open up over the saddle without taking over the stick.
    if(FL===1&&frameChild?.eliasMounted&&P.riding&&!ind&&!show&&px>450&&px<469 && !cam.drag && !cam.pinch && !G.gentle && G.autoCam()){
      const d=Math.abs(pz-deerPath(px));
      const weight=clamp((6-d)/4)*clamp((px-450)/8)*clamp((469-px)/7)
        *clamp((performance.now()-cam.manualAt-2500)/1200);
      pitch+=(Math.min(pitch,.165)-pitch)*weight;
    }
    if (!show && !ind && P.pk?.mode==='roof') pitch=Math.max(pitch,.25);
    if(building){
      // Keep the stick and the view aligned. The lens can pan across the
      // room and zoom, but never swing behind a solid side or back wall.
      const angle=Math.atan2(Math.sin(cam.yaw),Math.cos(cam.yaw));
      yaw=cam.yaw=clamp(angle,-ROOM_PAN,ROOM_PAN);
      if(angle!==yaw){
        cam.spin=cam.pY=cam.vY=cam.follow=0;
        cam.yawTo=null;
      }
      pitch=cam.pitch=clamp(cam.pitch,.24,.49);
      // Remember the cottage pan for the step outside.
      cam.porch=interior?.placed?Math.abs(yaw):0;
      // Honour the saved zoom at both ends of its range.
      const near=camera.aspect>1 ? 3.95 : 3.5;
      dist=4.86+(cam.dist-9)*(cam.dist<9 ? (4.86-near)/(9-ZMIN) : 1.44/(ZMAX-9));
      // In the passage between bed and bookcase, shoot along the shelf
      // from the aisle. Blend by position so standing still stays still.
      if(interior && (space==='keeperHome'||space==='washHome')){
        const side=1-T.MathUtils.smoothstep(followX-interior.x,1.48,2.55);
        const passage=1-T.MathUtils.smoothstep(Math.abs(followZ-interior.y-4.2),1.15,3);
        // Use the damped focus, not stick activity. Letting go of a
        // touch must never put the camera inside the bookcase.
        const w=side*passage;
        yaw+=(1.34-yaw)*w;
        dist+=(3.8-dist)*w;
      }
    }
    // A conversation stays in the room. Walking away releases the shot.
    const family=interior?.L?.house;
    // Give the speaker room beside the subtitle. Do not write to the
    // player's camera. Ease back to their own framing when they move.
    if(!family?.evacuation||G.gentle)offerMix=0;
    else if(family.ack||offerMix){
      const helper=family.ack?.person;
      const follow=helper&&Math.hypot(interior.x+helper.x-px,interior.y+helper.z-pz)<3.4&&!P.moving&&!cam.drag&&cam.tid==null&&now-cam.manualAt>1500;
      const ease=1-Math.exp(-dt*5);
      if(follow){
        const dx=interior.x+helper.x-px,dz=interior.y+helper.z-pz;
        offerDX+=(dx-offerDX)*(offerMix?ease:1);
        offerDZ+=(dz-offerDZ)*(offerMix?ease:1);
      }
      offerMix+=((follow?1:0)-offerMix)*ease;
      if(offerMix<.001)offerMix=0;
      const w=offerMix*offerMix*(3-2*offerMix);
      const shift=(camera.aspect>1?.56:.19)*(G.lefty()?-1:1);
      tgt.x+=(px+.57*offerDX-shift-tgt.x)*w;
      tgt.z+=(pz+.46*offerDZ-tgt.z)*w;
      tgt.y+=(gy(P.x,P.y)+1.11-tgt.y)*w;
      dist+=(3.92+.42*Math.hypot(offerDX,offerDZ)-dist)*w;
      pitch+=(.23-pitch)*w;
      yaw=lerpAng(yaw,.36*clamp(offerDZ,-1,1),w);
    }
    // Keep both ends of the practice line visible whichever of his three
    // workstations Elias reached. Release the frame by walking away.
    if(family?.frameLine&&!G.gentle){
      const w=family.frameLine**2*(3-2*family.frameLine);
      const keeper=family.people[0];
      const dx=interior.x+keeper.x-px,dz=interior.y+keeper.z-pz;
      const angle=clamp(-.14*dz,-.46,.1);
      const across=Math.abs(dx*Math.cos(angle)-dz*Math.sin(angle));
      const fit=(across*.5+.83)/(Math.tan(camera.fov*Math.PI/360)*camera.aspect);
      tgt.x+=(px+.54*dx-tgt.x)*w;
      tgt.z+=(pz+.54*dz-tgt.z)*w;
      tgt.y+=(gy(P.x,P.y)+.88-tgt.y)*w;
      dist+=(Math.max(5.7+Math.hypot(dx,dz)*.61,fit+1.6)-dist)*w;
      pitch+=(.54-pitch)*w;yaw+=(angle-yaw)*w;
    }else if(family?.close>.002&&!G.gentle){
      const w=family.close*family.close*(3-2*family.close);
      tgt.x+=((px+interior.x+family.cx)*.5-tgt.x)*w;
      tgt.z+=((pz+interior.y+family.cz)*.5-tgt.z)*w;
      // Push in to the two bound wrists. A continuous angle avoids flipping
      // shoulders as the child steps across Elias's eyeline.
      if(family.alarm&&family.mem.thread===3){
        const dx=family.cx+interior.x-px;
        tgt.y+=(gy(P.x,P.y)+1.12-tgt.y)*w;
        dist+=((camera.aspect>1?3.28:3.58)+.45*Math.abs(dx)-dist)*w;
        pitch+=(.16-pitch)*w;yaw+=(-.44*clamp(dx*2,-1,1)-yaw)*w;
      }else{
        tgt.y+=(gy(P.x,P.y)+.89-tgt.y)*w;
        dist+=(5.1-dist)*w;pitch+=(.39-pitch)*w;
        yaw+=((family.cx+interior.x>px?-.32:.32)-yaw)*w;
      }
    }
    if (G.wbOn && !P.car) { dist *= 1.75; pitch = Math.max(pitch, 0.42); } // the world boss: pull back so the whole of it is in frame
    // before you dive in, the camera is a portrait of your hero: close, level, swaying a little, framed clear of the start sheet
    if (show) { const wide = innerWidth > G.viewportHeight, pk = startEl.classList.contains('pick'), md = (wide ? 2 : 1) + (pk ? 2 : 0); showK += ((pk ? 1 : 0) - showK) * Math.min(1, dt * 4);
      const gk = 1 - showK; dist = ((wide ? 3.3 : 3.5) + gk * 1.25) * PS; pitch = 0.07 - gk * 0.1; yaw = stageAt().yaw + Math.sin(t * 0.12) * (0.1 + showK * 0.25); tgt.set(px, gy(F.x, F.y) + (0.98 + gk * 0.62) * PS, pz);
      if (showing !== md) { showing = md; const w = innerWidth, h = G.viewportHeight; camera.setViewOffset(w, h, wide ? w * 0.2 : 0, wide ? 0 : pk ? h * 0.24 : -h * 0.06, w, h); } }
    else if (showing) { showing = 0; camera.clearViewOffset(); first = true; }
    // story scenes: the camera drops to a low two-shot of you and whoever is speaking, from the side you were already looking from
    if (!show) { const cn = G.cine; if (cn) { if (cineN !== cn) { const a = Math.atan2(cn.y - P.y, cn.x - P.x), b0 = Math.atan2(-Math.cos(a), -Math.sin(a)), y1 = b0 + 0.42, y2 = b0 - 0.42, d1 = Math.abs(Math.atan2(Math.sin(y1 - cam.yaw), Math.cos(y1 - cam.yaw))), d2 = Math.abs(Math.atan2(Math.sin(y2 - cam.yaw), Math.cos(y2 - cam.yaw))); cineYaw = d1 < d2 ? y1 : y2; cineN = cn; } }
      cineK += ((cn ? 1 : 0) - cineK) * Math.min(1, dt * (cn ? 2.6 : 4)); if (!cn && cineK < 0.002) cineN = null;
      if (cineK > 0.002 && cineN) { const n = cineN, e = cineK * cineK * (3 - 2 * cineK), mx = (P.x * 0.25 + n.x * 0.75) / TS, mz = (P.y * 0.25 + n.y * 0.75) / TS, sep = Math.min(4, Math.hypot(n.x - P.x, n.y - P.y) / TS);
        tgt.x += (mx - tgt.x) * e; tgt.z += (mz - tgt.z) * e; tgt.y += (gy(n.x, n.y) + 1.22 * PS - tgt.y) * e; dist += (sep * 0.75 + 1.25 - dist) * e; pitch += (0.08 - pitch) * e;
        yaw += Math.atan2(Math.sin(cineYaw - yaw), Math.cos(cineYaw - yaw)) * e; } }
    if (G.tuning && !show) { tuneYaw += dt * 0.28; yaw = (P.car ? P.car.a : 0) + tuneYaw; pitch = 0.3; dist = 7 * PS; tgt.y = hRaw(tgt.x, tgt.z) + 0.6; } else tuneYaw = 0.7;
    { const tv = G.tuning && !show && G.viewportHeight > innerWidth ? 1 : 0; if (tv !== tuneView) { tuneView = tv; if (tv) camera.setViewOffset(innerWidth, G.viewportHeight, 0, G.viewportHeight * 0.2, innerWidth, G.viewportHeight); else if (!showing) camera.clearViewOffset(); } } // lift the car clear of the shop's sheet
    const storyCamera=!show&&G.storyCam;
    G.roofAge=storyCamera?.roofAge;
    if(storyCamera?.action==='moth'){
      const {lamp,mothTime}=storyCamera;
      storyCamera.y=(lamp.h+.16-gy(P.x,P.y))/PS;
      if(!lampMoth){lampMoth=makeLampMoth();scene.add(lampMoth)}
      lampMoth.visible=true;
      lampMoth.fly(lamp,mothTime);
    }else if(storyCamera?.windowMoth!=null){
      if(!lampMoth){lampMoth=makeLampMoth();scene.add(lampMoth)}
      lampMoth.visible=true;
      lampMoth.fly({x:413.63,y:197.57,h:gy(412.8*TS,197.65*TS)+1.34},storyCamera.windowMoth);
      lampMoth.rotation.y+=Math.PI/2;
    }else if(lampMoth)lampMoth.visible=false;
    if(!G.gentle&&(!G.streetPaused||storyCamera||cr))waterTime.value+=dt;
    if(storyCamera?.action==='admission'){
      admission??=makeAdmission(scene,person,houseCast,relation('Porter',3,1.03),gy,TS);
      frameAdmission(storyCamera,camera.aspect,G.gentle);
    }else if(admission){
      admission.dispose();
      admission=null;
    }
    if(storyCamera?.action==='supper')frameSupper(storyCamera,G.room,camera.aspect,G.gentle);
    if(storyCamera?.action==='winterCare')frameCare(storyCamera,G.room,camera.aspect,G.gentle);
    const bent=storyCamera?.action==='firstMeal'&&G.room?.L.studySketch&&roomFx?.g.userData.mealSpoon;
    if(bent&&!storyCamera.spoonSet){
      const laying=storyCamera.id==='first-meal-0';
      storyCamera.spoonTime=(storyCamera.spoonTime||0)+dt;
      bent.position.fromArray(mealSpoonOffset(G.P.stats.lostForest?.household?.spoon,
        storyCamera.spoonTime,G.gentle||!laying));
      storyCamera.spoonSet=bent.position.lengthSq()===0;
    }
    if((storyShot?.springReturn||storyShot?.action==='ferry'||storyShot?.action==='morningTea'||storyShot?.action==='firstMeal'||storyShot?.action==='admission'||storyShot?.action==='supper'||storyShot?.action==='winterCare'||storyShot?.action==='arrival'||storyShot?.action==='cart'||storyShot?.action==='crossing'||storyShot?.action==='splint'||storyShot?.action==='steady')&&!storyCamera){
      // At the roadside the last pose can already be at the player's feet.
      // Let the normal clearance-checked camera ease back there. Keep the
      // cut for distant saves, room changes and other staged positions.
      const besideDaniel=storyShot.action==='splint'&&storyShot.rise===1&&
        Math.hypot(px-restMark.x-.574,pz-restMark.z-.534)<.6;
      if(!besideDaniel)cameraCut=true;
      storyK=0;storyShot=null;storyId='';storyOff=0;
    }
    if(fordProps)fordProps.visible=false;
    if(stump)stump.visible=false;
    if(wardArrival)wardArrival.visible=false;
    if(storyCamera?.action==='arrival')wardArrival??=makeWardArrival(scene,person,houseCast,gy,TS);
    if(handcart){handcart.visible=false;teaFlask.visible=false}
    if(napkin)napkin.visible=false;
    if(chock)chock.visible=false;
    // Ease out once per fight, before wall and slope checks. A fixed span
    // avoids a zoom pulse as the Stag crosses the player on each charge.
    if(mobileSurface&&(G.boss||bossWide)){
      const eligible=!ind&&!show&&!P.car&&!P.pk&&!G.cine&&!G.cut&&!G.studio&&!G.gentle&&!storyCamera;
      const b=eligible&&G.frameBoss&&G.boss?.phase!=='fade'&&G.boss;
      const wide=b?clamp(1.25/camera.aspect-.05,.32,.88):0;
      const ease=eligible?-Math.expm1(-dt*3):1;
      bossWide+=(wide-bossWide)*ease;
      bossLift+=((b ? .77 : 0)-bossLift)*ease;
      const across=b?((b.x-P.x)*Math.cos(yaw)-(b.y-P.y)*Math.sin(yaw))/TS:0;
      bossSide+=(clamp(across*.3,-1.1,1.1)-bossSide)*ease;
      if(bossWide<.001)bossWide=bossSide=bossLift=0;
      // Bias the default distance, keeping both limits and the full zoom range.
      const span=Math.min((cam.dist-ZMIN)/(9-ZMIN),(ZMAX-cam.dist)/(ZMAX-9));
      dist+=9*PS*bossWide*clamp(span);
    }
    // Start with an over-shoulder view, clear of the planter and the
    // sill. Give the player back their own zoom as they leave the wall.
    if(leavingWindow&&!ind&&!show){
      const near=1-T.MathUtils.smoothstep(Math.hypot(px-442.15,pz-202.94),.35,3.8);
      dist+=(Math.min(dist,2.74)-dist)*near;
      pitch+=(Math.min(pitch,.22)-pitch)*near;
    }
    { /* story shots from G.storyCam: wide orbits for title cards, two-shots at the table, a tight low chase */
      const sc = storyCamera || null;
      // Orbit home from the backward look instead of cutting half a turn.
      if(storyShot?.bannerView&&sc&&!sc.bannerView&&!cameraCut&&!G.gentle&&!stillness.matches)
        viewReturn={t:0,at:performance.now(),yaw:lastShot.yaw,pitch:lastShot.pitch,dist:lastShot.dist,target:lastTarget.clone()};
      if (sc) { if (sc.id !== storyId) { storyId = sc.id; if (sc.orbit) storyYaw = yaw; storyOff = 0; if (sc.snap) storyK = 1; /* a cut, not a glide: used behind a fade */
        if (sc.seek && sc.at) { /* a shot that must not fail: swing round the subject to the first side with no slope in the way */ const ty = gy(P.x, P.y) + (sc.y || 1) * PS, cyy = ty + Math.sin(sc.pitch || 0) * sc.dist; let bestR = 1e9;
          for (const o of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9, 2.6, -2.6]) { let rise = 0; for (let q = 2; q <= 10; q++) { const f = q / 10, hh = hRaw(sc.at.x + Math.sin(sc.yaw + o) * sc.dist * f, sc.at.y + Math.cos(sc.yaw + o) * sc.dist * f) + .2; rise = Math.max(rise, hh - (ty + (cyy - ty) * f)); } if (rise < bestR - .05) { bestR = rise; storyOff = o; } if (rise <= 0) break; } } } storyShot = sc; }
      storyK += ((sc ? 1 : 0) - storyK) * Math.min(1, dt * (sc ? 1.7 : 3)); if (!sc && storyK < 0.002) { storyShot = null; storyId = ''; }
      if (storyShot && storyK > 0.002) { const s = storyShot, e = storyK * storyK * (3 - 2 * storyK) * (s.k ?? 1);
        if (s.at) { tgt.x += (s.at.x - tgt.x) * e; tgt.z += (s.at.y - tgt.z) * e; }
        if (s.y != null) {
          let base = (G.studio || s.gnd) && s.at ? gy(s.at.x * TS, s.at.y * TS) : gy(P.x, P.y);
          // The west approach on older saves sits lower than the walking ramp.
          // Frame the cloth and the child's face together, then follow the hands.
          if (s.spread) base = T.MathUtils.lerp(doorFloor(P.x/TS,P.y/TS),base,s.bundle ? .2 : .34);
          tgt.y += (base + s.y * PS - tgt.y) * e;
        }
        if (s.dist != null) {
          // Preserve both place settings when rotating into a narrow portrait.
          const reach=s.fitAspect>camera.aspect?Math.min(1.65,s.fitAspect/camera.aspect):1;
          dist += (s.dist*reach - dist) * e;
        }
        if (s.pitch != null) pitch += (s.pitch - pitch) * e;
        if (s.yaw != null) { if (s.orbit) storyYaw += s.orbit * dt; const want = s.orbit ? storyYaw : s.yaw + (s.seek ? storyOff : 0); yaw += Math.atan2(Math.sin(want - yaw), Math.cos(want - yaw)) * e; } } }
    // Curve inside the barrel and the stair rail on the return arc.
    if(storyCamera?.id==='window-drop'){
      const k=storyCamera.k;
      const arc=16*k*k*(1-k)*(1-k);
      dist-=1.37*arc;
      pitch+=.17*arc;
      tgt.y+=.15*arc;
    }
    // Keep the gesture clear of the HUD without changing the player’s camera settings.
    // Story, door and combat shots own the lens as soon as they take over.
    if(care.entry||careLens){
      const stop=show||transfer||G.gentle||G.cut||G.cine||stagedCare(storyCamera)||G.studio||doorGlide||doorLens||G.boss;
      const pet=!stop&&!care.cancelled&&care.entry;
      const active=pet&&pet.response>.74&&!cam.drag&&!cam.pinch&&now-cam.manualAt>850;
      if(active){
        careX=clamp(pet.pose.x-px,-.72,.72)*.42;
        careZ=clamp(pet.pose.z-pz,-.72,.72)*.42;
      }
      careLens=stop?0:clamp(careLens+dt*(active?1.12:-1.36),0,1);
      const u=careLens*careLens*(3-2*careLens);
      const child=frameChild&&!frameChild.asElias;
      const close=(child?1.96:2.36)*Math.max(1,Math.min(1.4,.81/camera.aspect));
      yaw+=careArc*u;
      const wideRoom=ind&&camera.aspect>1;
      const shift=(wideRoom?0:camera.aspect>1?.19:.06)*(G.lefty()?-1:1);
      tgt.x+=(px+careX+shift*Math.cos(yaw)-tgt.x)*u;
      tgt.z+=(pz+careZ-shift*Math.sin(yaw)-tgt.z)*u;
      tgt.y+=(gy(P.x,P.y)+(child?.48:.57)+(wideRoom?.21:0)-tgt.y)*u;
      dist*=Math.pow(Math.min(1,close/dist),u);
      pitch+=((ind?.48:.3)-pitch)*u;
    }
    // The cottage faces south. Keep the lens on the path side of the
    // doorstep so the wall occlusion test never cuts away the whole house.
    // At the window the way out is south. Leave the view behind the runner
    // and use normal wall clearance instead of forcing a view of the door.
    if(clearing.visible && !leavingWindow && !show && !ind && !storyCamera && !G.cine && !G.cut && !G.studio && !P.pk){
      const dx=Math.abs(px-440.5);
      const edge=Math.max(dx-2.65,pz-203.55,201-pz);
      if(edge<1.2 && pz>=200.9){
        // Narrow the orbit on approach. Constrain the input yaw too so the
        // stick stays camera-relative and a flick cannot spring back on exit.
        const free=T.MathUtils.smoothstep(edge,0,1.2);
        const angle=Math.atan2(Math.sin(cam.yaw),Math.cos(cam.yaw));
        // A view panned indoors settles north instead of snapping at the step.
        // Only the pan already on screen settles, even under a look finger.
        const limit=Math.max(Math.PI*free,cam.porch-dt*.9);
        yaw=cam.yaw=clamp(angle,-limit,limit);
        cam.porch=Math.min(ROOM_PAN,Math.abs(yaw));
        if(!free || Math.abs(angle)>limit){
          cam.pY=cam.spin=cam.vY=cam.follow=0;
          cam.yawTo=null;
        }
        pitch+=(clamp(pitch,.16,.30)-pitch)*(1-free);
        dist+=(clamp(dist,8.6,10)-dist)*(1-free);
      }
    }
    if (api.dbgCam) { const d = api.dbgCam, pc = chars.get(P); yaw = pc ? pc.yaw + d.yaw : d.yaw; dist = d.dist; pitch = d.pitch; tgt.y = gy(P.x, P.y) + (d.y || 1.1) * PS; } // a fixed test camera, for screenshots
    if(doorGlide){
      doorGlide.t+=dt;
      const u=Math.min(1,doorGlide.t/.45),k=u*u*(3-2*u);
      yaw=lerpAng(doorGlide.yaw,yaw,k);pitch=doorGlide.pitch+(pitch-doorGlide.pitch)*k;dist=doorGlide.dist+(dist-doorGlide.dist)*k;
      if(u===1)doorGlide=null;
    }
    if(viewReturn){
      const view=orbitBack(viewReturn,{yaw,pitch,dist},dt,{
        cancel:cameraCut||show||G.gentle||stillness.matches||G.cut||G.cine||storyCamera?.bannerView||building,
        hold:document.body.classList.contains('menu-open'),
        hurry:cam.drag||cam.pinch||cam.tid!=null||cam.manualAt>viewReturn.at});
      if(view){({yaw,pitch,dist}=view);tgt.lerpVectors(viewReturn.target,tgt,view.k)}
      if(!view||view.done)viewReturn=null;
    }
    lastTarget.copy(tgt);
    // Store the free shot before applying the doorway focus. Otherwise
    // the first indoor frame pulls in a second time on the blended view.
    lastShot.yaw=yaw;lastShot.pitch=pitch;lastShot.dist=dist;
    // Keep the camera on the centre line of the real aperture while someone
    // walks through it. A drag or orbit takes the view straight back.
    const doorView=cottageFloor!==null&&!G.cine&&!G.cut&&!api.dbgCam&&
      (!storyCamera||storyCamera.id==='cottageWalk'||storyCamera.id==='walk'||storyCamera.id==='cine-door/0');
    const led=doorView&&!cam.drag&&cam.tid==null&&!cam.pinch&&performance.now()-cam.manualAt>1300;
    // Facing outlasts a strafe or a stop, so lead by the ground covered.
    // Standing still may keep or lose the lead, never start it.
    const dx=G.P.x-doorPrevX,dz=G.P.y-doorPrevZ;
    doorPrevX=G.P.x;doorPrevZ=G.P.y;
    if(led&&dx*dx+dz*dz>1e-6)lensWay=Math.atan2(dz,dx);
    const supper=led&&!!storyCamera&&G.enteringSupper;
    let lead=led?doorPull(followX,followZ,G.P.moving?lensWay:G.P.angle,supper):0;
    if(!supper&&!G.P.moving)lead=Math.min(lead,doorLens);
    const lensStep=(lead-doorLens)*(1-Math.exp(-dt*5));
    // Only a player-controlled approach should carry focus across frames.
    // Release it on an authored cut, and limit the zoom after a slow frame.
    if(!doorView)doorLens=0;
    else doorLens+=Math.max(-.052,Math.min(.052,lensStep));
    if(doorLens>.001){
      yaw=lerpAng(yaw,0,doorLens);
      tgt.x+=(cottageSite.x-tgt.x)*doorLens;
      tgt.z+=(followZ-tgt.z)*doorLens; tgt.y+=(followHeight-tgt.y)*doorLens;
      dist+=(2.8-dist)*doorLens;
      pitch+=(.12-pitch)*doorLens;
      // The stick steers by the free bearing. Bring it to the view only
      // while nothing is held, including on a tapped walk through the door.
      if(led&&doorLens>.5&&cam.held==null&&Math.hypot(...G.moveRaw())<.02)cam.yaw=lerpAng(cam.yaw,0,1-Math.exp(-dt*4));
    }
    { const g = G.P.riding && !G.P.mount ? G.P.gallopK || 0 : 0, f0 = camera.userData.fov0 || (camera.userData.fov0 = camera.fov); camera.userData.gk = (camera.userData.gk || 0) + (g - (camera.userData.gk || 0)) * Math.min(1, 1 / 60 * 4); const want = f0 + camera.userData.gk * 7; if (Math.abs(camera.fov - want) > .05) { camera.fov = want; camera.updateProjectionMatrix(); } } /* the world opens out a little at a gallop */
    camera.position.set(tgt.x + Math.sin(yaw) * Math.cos(pitch) * dist + sh[0] * 0.03, tgt.y + Math.sin(pitch) * dist + sh[1] * 0.03, tgt.z + Math.cos(yaw) * Math.cos(pitch) * dist);
    { const ci = (P.x / TS) | 0, cj = (P.y / TS) | 0, inC = caveLid && ci >= 0 && cj >= 0 && ci < N && cj < N && caveLid[cj * N + ci] ? 1 : 0; caveK += (inC - caveK) * Math.min(1, dt * 5); api.inCave = inC === 1;
      if (post) post.U.tint.value.setRGB(1 - caveK * 0.42, 1 - caveK * 0.36, 1 - caveK * 0.2); }
    // At a crest the first half-tile can hide a child even while the
    // sightline to the damped camera target clears the slope above their head.
    if (!show && !ind) {
      const child=frameChild && !frameChild.asElias && !P.riding && !P.pk &&
        !G.cine && !G.cut && !G.studio && !api.dbgCam &&
        (!storyShot || storyShot.id==='walk' || storyShot.id==='seq');
      const {x:cx,y:cy,z:cz}=camera.position;
      const pad=storyShot?.low && storyK>.5 ? .14 : .55;
      let need=0;
      for(let q=child?1:3;q<=16;q++){
        const f=q/16,close=child && q<=5;
        const x=close?px:tgt.x,z=close?pz:tgt.z,y=close?py-1.3*PS+.29:tgt.y;
        const sx=x+(cx-x)*f,sz=z+(cz-z)*f;
        let ground=hRaw(sx,sz);
        if(close && sx>=0 && sz>=0 && sx<N && sz<N){
          // Match the alternating triangle diagonals used by tileIndices.
          // Bilinear heights alone can miss sharp ridges along that seam.
          const i=sx|0,j=sz|0,u=sx-i,v=sz-j,n=N+1,a=j*n+i;
          const twist=H[a]+H[a+n+1]-H[a+1]-H[a+n];
          const uv=(i+j)&1?Math.max(0,u+v-1):Math.min(u,v);
          ground+=Math.max(0,twist*(uv-u*v));
        }
        const rise=ground+(close?.16:pad)-(y+(cy-y)*f);
        if(rise>0)need=Math.max(need,rise/f);
      }
      need=Math.min(need,dist*1.4);
      camLift+=(need-camLift)*(-Math.expm1(-dt*(need>camLift?9:2.5)));
      camera.position.y+=camLift;
    } else camLift=0;
    // and in the city, never inside a building: pull in to just short of the first wall between the hero and the lens
    if (!show && !ind && CITY.ready && liveCity()) { if (bHw !== world) { bH = null; bHw = world; } if (!bH) { bH = new Float32Array(N * N); for (const o of world.objects) {
        if(o.type==='relay'){
          const [x,y,width,depth]=o.rect;
          for(let j=y;j<y+depth;j++)for(let i=x;i<x+width;i++)bH[j*N+i]=3.6;
          continue;
        }
        if (!o.model || !o.rect) continue;
        const size = CITY.size[o.model.replace('/', '')]; if (!size) continue;
        const H=size.y*(o.k||1)+.5,[i0,j0,width,depth]=o.rect;
        for(let j=j0;j<j0+depth;j++)for(let i=i0;i<i0+width;i++) if (i >= 0 && j >= 0 && i < N && j < N) bH[j * N + i] = Math.max(bH[j * N + i], H); } }
    }
    // Walking, tracking and chase presets adjust pitch and distance but leave
    // the player in control. Only authored framing may cut scenery away.
    const framed=storyShot&&!(storyShot.id==='window-drop'&&!storyCamera)&&(storyShot.at||storyShot.yaw!=null||storyShot.orbit);
    const orbit=!show&&!ind&&!framed&&!G.cine&&!G.cut&&!api.dbgCam&&!G.studio&&!P.car?.air&&!G.burstCine;
    const buildingOrbit=building&&!storyShot&&!G.cine&&!G.cut&&!api.dbgCam&&!G.studio;
    const roomOrbit=buildingOrbit&&interior;
    // The free camera shortens against the porch wall. Blend that
    // correction in during the last part of the turn, so control returns
    // at exactly the same lens position on both sides of the handoff.
    // Wait until the camera has passed the wayside post before testing
    // the free orbit. Earlier probes shorten the arm against the lamp.
    const landingClear=storyCamera?.id==='window-drop'?1-T.MathUtils.smoothstep(storyCamera.k,0,.38):
      storyCamera?.action==='steady'&&storyCamera.join!=null?1-T.MathUtils.smoothstep(storyCamera.k,0,.015):0;
    const slimTrees=(orbit||landingClear>0)&&FL===1&&chapter?.campaign&&chapter.mode==='standard';
    // Extend the existing sightline fade up the foreground trunk so it doesn't
    // end in midair over the hero. Keep normal shading for authored shots.
    TREE_VERTICAL.value=slimTrees?.36:1;
    // Everything solid under the arm, or under a camera handoff.
    const gather=(rig,reach,slim)=>{
      const wild=FL===1&&inClearing(chapter);
      if(westModel?.visible){
        const {x,y,z}=westModel.position;
        rig.box(x-1.54,z,.44,.43,y,2.45);
        rig.box(x+1.54,z,.44,.43,y,2.45);
        rig.box(x,z,1.85,.47,y+2.3,2);
      }
      if(forestGroup.visible){
        const sites=city?wardSites:landmarks;
        for(let i=0;i<sites.length;i++){
          const site=sites[i],name=site[0],x=site[1]+(name==='oath'?2.75:0),z=site[2];
          if(Math.abs(x-px)>reach+site[3]||Math.abs(z-pz)>reach+site[4])continue;
          if(name==='font')rig.well(x,z,hRaw(x,z));
          // Treat the measuring post like the lamp in the free camera.
          // A solid box drops the lens directly above Elias as he turns
          // from the latch toward the lamp. Directed shots still avoid it.
          else if((rig===clearance&&(name==='beacon'||(!city&&frameChild?.asElias&&name==='post')))||(leavingWindow&&(name==='post'||name==='beacon'||name==='loom'))){
            // These narrow frames fade when they cross the player. Keep
            // the lens out of the wood without collapsing the camera arm
            // when the child runs between the loom and lamp.
            const foot=hRaw(x,z);
            rig.part(x,z,site[3],site[4],foot,foot+obstacleHeight[name],true);
          }
          else rig.box(x,z,site[3],site[4],hRaw(x,z),obstacleHeight[name]);
        }
        if(!city&&woodWorld(chapter)&&pz>190&&pz<250){
          for(const p of woodBounds){
            if(p.rail&&chapter.woods?.corvinFled===true)continue;
            if(Math.abs(px-p.x)<reach+p.w&&Math.abs(pz-p.z)<reach+p.d)rig.box(p.x,p.z,p.w,p.d,hRaw(p.x,p.z),p.h);
          }
        }
        if(!city&&woodWorld(chapter)&&pz>222&&pz<246){
          for(const p of hollowBounds)rig.box(p.x,p.z,p.w,p.d,hRaw(p.x,p.z),p.h);
        }
        if(!city&&chapter.campaign&&!chapter.done&&pz>235&&pz<266){
          // The thin pasture rails are open above the knee. Pulling the
          // camera against one during a crossing hides both boots.
          for(const p of meadowFootprints)if(!p.rail)rig.box(p.x,p.z,p.w,p.d,hRaw(p.x,p.z),p.h);
        }
        if(city&&!chapter.away)for(const x of gatePiers)rig.box(x,211,1.56,1.56,hRaw(x,211),8);
      }
      // The roadside shops use coast geometry even when the Classic city
      // grid is absent. Leave room below the projecting tiled eaves.
      if(FL===1&&G.eclipseTerrain&&chapter?.away)for(const o of world.sites){
        const x=o.x/TS,z=o.y/TS;
        if(Math.abs(x-px)>reach+3.2||Math.abs(z-pz)>reach+2.7||inDoorway(x,z,px,pz))continue;
        const bottom=hRaw(x,z);
        rig.box(x,z,2.55,1.63,bottom,2.85);
        rig.box(x,z+.25,3.18,2.38,bottom+2.86,1.34);
      }
      if(wild)for(const site of outposts){
        const p=site.stand;
        if(p&&Math.abs(p.x-px)<reach+2&&Math.abs(p.z-pz)<reach+2)rig.box(p.x,p.z,p.w,p.d,hRaw(p.x,p.z),p.h);
      }
      if(wild)for(const cell of cameraDistricts){
        if(Math.abs(cell.x-px)>reach+11||Math.abs(cell.z-pz)>reach+11)continue;
        for(const plot of cell.plots){
          const {x,z,walls,site}=plot,base=hRaw(x,z);
          if(inDoorway(x,z,px,pz))continue;
          for(let i=0;i<walls.length;i++){
            const wall=walls[i];
            rig.box(x+wall[0],z+wall[1],wall[2],wall[3],base,site.ruin?ruinHeight[i]:3.85);
          }
          if(!site.ruin)rig.box(x,z,2.55,2.33,base+2.46,1.45);
        }
      }
      // Only visit cells under the arm. Ignore harvested and replaced props.
      const lot=P.pk?.mode==='roof'&&P.pk.b?.rect;
      const blocks=bHw===world&&liveCity()&&bH;
      // Sweep to the full tested endpoint, including room for the lens behind
      // a trunk. Grid entries live in their centre cell. The widest is a .64
      // wall half-tile (rocks are at most 9/16 and trunks .145).
      const margin=slim?.64+rig.pad:1.6;
      const endX=rig.x+rig.dx,endZ=rig.z+rig.dz;
      const x0=Math.max(0,Math.floor(Math.min(rig.x,endX)-margin)),x1=Math.min(N-1,Math.ceil(Math.max(rig.x,endX)+margin));
      const z0=Math.max(0,Math.floor(Math.min(rig.z,endZ)-margin)),z1=Math.min(N-1,Math.ceil(Math.max(rig.z,endZ)+margin));
      for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){
        const id=j*N+i,wall=blocks&&blocks[id];
        if(wall&&!(lot&&i>=lot[0]&&i<lot[0]+lot[2]&&j>=lot[1]&&j<lot[1]+lot[3]))
          rig.box(i+.5,j+.5,.64,.64,hRaw(i+.5,j+.5),wall);
        const objects=world.grid[id];
        for(let n=0;n<objects.length;n++){
          const o=objects[n],tree=o.type==='tree';
          if((!tree&&o.type!=='rock')||o.gone||o.down||(!city&&woodWorld(chapter)&&(woodClutter(o)||hollowClutter(o)))||(!city&&chapter?.campaign&&!chapter.done&&meadowClutter(o))||city&&wardClutter(o)||wild&&(clearingClutter(o)||outlandClutter(o)))continue;
          const x=o.x/TS,z=o.y/TS,r=tree?.145:Math.max(.25,o.r/TS||0);
          // Reject cells beside a diagonal sweep before sampling the terrain.
          if(slim&&rig.misses(x,z,r))continue;
          if(tree&&slim)rig.trunk(x,z,hRaw(x,z));
          else rig.box(x,z,r,r,hRaw(x,z),tree?2.9:r*2);
        }
      }
      // Generated village buildings can extend well beyond their grid cell.
      // Only mounted props are candidates, never the entire world object list.
      // The margin covers a large footprint whose anchor is outside the arm.
      for(const {o,m} of structs.near(px,pz,reach+32)){
        if(o.gone||o.down)continue;
        if(isWall(o)&&!o.open){
          const x=o.x/TS,z=o.y/TS;
          if(Math.abs(x-px)<reach+1&&Math.abs(z-pz)<reach+1){
            const ns=Math.abs(m.rotation.y)>1;
            rig.box(x,z,ns?.115:.51,ns?.51:.115,hRaw(x,z),o.type==='wall'?1.72:.91);
          }
        }else if((o.type==='house'||o.kiln&&o.type==='bldg')&&o.rect&&!blocks){
          const [i,j,w,d]=o.rect,x=i+w*.5,z=j+d*.5;
          if(Math.abs(x-px)<reach+w*.5&&Math.abs(z-pz)<reach+d*.5)
            rig.box(x,z,w*.5,d*.5,hRaw(x,z),4.2);
        }else if(o.type==='stall'||o.type==='furn'&&o.kind==='vend'){
          const x=o.x/TS,z=o.y/TS,stall=o.type==='stall';
          if(Math.abs(x-px)<reach+1&&Math.abs(z-pz)<reach+1)
            rig.box(x,z,stall?1:.35,stall?.78:.35,hRaw(x,z),stall?2.2:1.8);
        }
      }
    };
    if(orbit||landingClear>0){
      const lens=camera.position,{x,y,z}=lens;
      clearance.begin(tgt,lens,camera.near,camera.fov,camera.aspect,slimTrees?SLACK:0);
      gather(clearance,clearance.range+1,slimTrees);
      clearance.apply(lens,dt);
      if(!orbit){
        lens.x=x+(lens.x-x)*landingClear;
        lens.y=y+(lens.y-y)*landingClear;
        lens.z=z+(lens.z-z)*landingClear;
      }
    }else if(!roomOrbit)clearance.reset();
    const floorY = Math.max(hRaw(camera.position.x, camera.position.z), WL) + 0.6; if (camera.position.y < floorY) camera.position.y = floorY;
    roomHeading=null;
    if(building){
      const c=camera.position, x0=building.x+.4, x1=building.x+(shop?11.6:13.6);
      const x=clamp(c.x,x0,x1);
      // The south wall is a cutaway. Shortening the arm at the mat while
      // retaining its height used to turn the camera almost vertical.
      if(buildingOrbit && x!==c.x){
        const radiusSq=(c.x-tgt.x)**2+(c.z-tgt.z)**2;
        c.z=tgt.z+Math.sqrt(Math.max(0,radiusSq-(x-tgt.x)**2));
      }
      c.x=x;
      c.z=clamp(c.z,building.y+.5,building.y+19);
      if(buildingOrbit)roomHeading=Math.atan2(c.x-tgt.x,c.z-tgt.z);
    }
    else if(doorGlide||doorLens>.001)roomHeading=Math.atan2(camera.position.x-tgt.x,camera.position.z-tgt.z);
    { const sv = G.sub; if (sv && !show) { camera.position.x = clamp(camera.position.x, sv.x + 0.4, sv.x + 23.6); camera.position.z = clamp(camera.position.z, sv.y + 1.0, sv.y + 14.5); } } // down in the station, the lens stays in the hall // in the store, the lens stays over the room
    if(roomOrbit){
      const room=interior;
      clearance.begin(tgt,camera.position,camera.near,camera.fov,camera.aspect);
      for(const item of room.L.pieces){
        const kind=item[0];
        if(kind!=='shelf'&&kind!=='locker'&&kind!=='fridge')continue;
        clearance.box(room.x+item[1],room.y+item[2],item[3]/2,item[4]/2,roomY(room),kind==='shelf'?2:1.9);
      }
      // When a tall prop leaves no usable shoulder shot, keep enough
      // arm for the existing foreground fade to reveal the player.
      clearance.limit=Math.max(clearance.limit,Math.min(1,3.25/clearance.range));
      clearance.apply(camera.position,dt);
    }
    // a stunt jump: the camera cuts to the side of the arc and watches the car fly across
    const air = !show && P.car && P.car.air; let look = tgt;
    if(bossWide&&orbit){
      // Bias only the sight line. Keep collision anchored on the player,
      // and release the offset if a wall forces the lens close.
      const k=clamp((camera.position.distanceTo(tgt)-2)/6);
      look=talkAim.set(tgt.x+Math.cos(yaw)*bossSide*k,tgt.y+bossLift*k,tgt.z-Math.sin(yaw)*bossSide*k);
    }
    if (air) { if (stCam.id !== air.id) { const fx = Math.sin(P.car.a), fz = Math.cos(P.car.a), R = Math.max(10, air.range || 14), r = air.r || {}, sx = r.cx || fz, sz = r.cy || -fx; // down the road at the landing, across the lanes, looking back
        const cx = air.x0 + fx * R * 1.05 + sx * 4.6, cz = air.y0 + fz * R * 1.05 + sz * 4.6; stCam.id = air.id; stCam.pos.set(cx, hRaw(cx, cz) + 1.3, cz); }
      camera.position.copy(stCam.pos); stLook.set(P.x / TS, air.y + 0.45, P.y / TS); look = stLook; }
    // a burst: close in on the hero's face from the front and swing round as they cast
    const bc = !show && G.burstCine; if (bc) { const u = bc.u, e = u * u * (3 - 2 * u), hx = P.x / TS, hz = P.y / TS, hy = gy(P.x, P.y), fx = Math.cos(P.angle), fz = Math.sin(P.angle), d = 2.2 - e * 0.75, sd = 1.0 - e * 1.7;
      camera.position.set(hx + fx * d - fz * sd, hy + 0.5 + e * 0.3, hz + fz * d + fx * sd); bcLook.set(hx, hy + 0.72 - e * 0.05, hz); look = bcLook; }
    // a cutscene: the director names the shot. Story talks cut between angles, a new one for each page
    let cutRequest=!show&&G.cut;
    const registerView=!cutRequest&&!show&&G.registerScene;
    if (!cutRequest&&!show&&G.cine&&(registerView||cineK>.8)&&G.cinePage!==-1) {
      const pg=G.cinePage|0,n=G.cine;
      if(pg!==pageK){pageK=pg;pageT=0}
      pageT+=dt;
      if(registerView){
        // A private room on its own render layer. Outdoor walls and traffic
        // cannot block this lens, even if the smith is beside a gate.
        registerShot(camera,cutLook,P,n,TS,gy(n.x,n.y),pg,pageT,G.measureScene,G.gentle);
        if(G.brothPage){
          bowlShot(camera,cutLook,n.x/TS,gy(n.x,n.y),n.y/TS,pageT,G.gentle);
        }else if(G.tagPage){
          const x=n.x/TS,z=n.y/TS,ground=gy(n.x,n.y);
          const yaw=Math.atan2(camera.position.x-x,camera.position.z-z);
          const s=Math.sin(yaw),c=Math.cos(yaw),wide=camera.aspect>=1.15;
          const span=((wide?1.18:.6)+(G.gentle?0:.08*Math.max(0,1-pageT/3)))/camera.aspect;
          const distance=span/Math.tan(camera.fov*Math.PI/360);
          const side=wide?span*camera.aspect*.665:0;
          camera.position.set(x+s*(.72+distance)+c*side,ground+1.045,z+c*(.72+distance)-s*side);
          cutLook.set(x+s*.72+c*side,ground+.944-(wide?.035:.26),z+c*.72-s*side);
        }else if(G.junPage){
          // Cut to the pencil and the scrap at Wren's elbow, keeping both
          // outside the landscape text column and above portrait captions.
          const x=n.x/TS,z=n.y/TS,ground=gy(n.x,n.y);
          const yaw=Math.atan2(camera.position.x-x,camera.position.z-z);
          const s=Math.sin(yaw),c=Math.cos(yaw),wide=camera.aspect>=1.15;
          const k=G.gentle?0:Math.min(1,pageT/4);
          const span=(wide?.357:.45)-k*.031;
          const d=span/Math.tan(camera.fov*Math.PI/360);
          const side=wide?span*camera.aspect*.49:0;
          camera.position.set(x+s*(.62+.59*d),ground+.66+.807*d,z+c*(.62+.59*d));
          cutLook.set(x+s*.62+c*side,ground+.66-(wide?.05:.213),z+c*.62-s*side);
        }
        look=cutLook;
      }else{
        const k=pg%3, sd=(pg%2?1:-1)*(Math.sin(cineYaw-Math.atan2(n.x-P.x,n.y-P.y))>0?1:-1);
        cutRequest={id:'pg'+pg,cam:k===1?'close':'med',side:sd,u:Math.min(1,pageT/7),
          A:k===2?{x:n.x,y:n.y,h:1}:{x:P.x,y:P.y,h:1},B:k===2?{x:P.x,y:P.y,h:1}:{x:n.x,y:n.y,h:1}};
      }
    }else if(!G.cine)pageK=-1;
    const gateFilm=cutRequest?.cam?.startsWith('gate');
    const vigilFilm=cutRequest?.cam?.startsWith('vigil');
    const tideFilm=cutRequest?.cam?.startsWith('tide');
    const mirrorFilm=cutRequest?.cam?.startsWith('mirror');
    if((mirrorFilm||tideFilm||cutRequest?.cam?.startsWith('stag'))&&G.boss){
      const b=G.boss;
      const insert=mirrorFilm?mirrorShot:tideFilm?tideShot:antlerShot;
      insert(camera,cutLook,cutRequest,b.x/TS,gy(b.x,b.y),b.y/TS,
        beasts.get(b)?.yaw??Math.atan2(P.x-b.x,P.y-b.y),G.gentle);
      cutHideE=P;
      look=cutLook;
    }else if(vigilFilm){
      const {B:b,cam}=cutRequest,u=G.gentle?.5:cutRequest.u;
      const bell=cam==='vigilBell',wide=cam==='vigilChoir';
      const x=b.x/TS,z=b.y/TS,y=gy(b.x,b.y);
      const dist=(bell?1.28:wide?2.08:1.22)*Math.max(1,.78/camera.aspect)/Math.tan(camera.fov*Math.PI/360);
      const a=bell?-.53+.33*u:wide?.57-.25*u:-.5+.7*u;
      camera.position.set(x+Math.sin(a)*dist,y+(bell?1.06:wide?1.7:4.7)+(wide?.66*u:0),z+Math.cos(a)*dist);
      cutLook.set(x,y+(bell?1.35:wide?.95:.87),z);
      cutHideE=P;
      look=cutLook;
    }else if(gateFilm){
      const b=cutRequest.B;
      gateShot(camera,cutLook,cutRequest,b.x/TS,gy(b.x,b.y-2*TS),b.y/TS-2,
        {x:P.x/TS,y:gy(P.x,P.y),z:P.y/TS},G.gentle);
      // Inserts belong to the bell and shield. The wide keeps the hero unless they crowd the lens.
      cutHideE=cutRequest.cast&&(cutRequest.cam==='gateHero'||cutRequest.cam==='gateWide'&&
        Math.hypot(camera.position.x-P.x/TS,camera.position.z-P.y/TS)>1.5)?null:P;
      look=cutLook;
    }else if(cutRequest){cutCam(cutRequest);camera.position.copy(cutPos);look=cutLook}
    else cutHideE=null;
    const cu=!!cutRequest||registerView;
    // Frame ordinary conversations above the bottom sheet without moving
    // the camera through scenery or changing the player's saved orbit.
    const canFrame = !show && !cu && !G.cine && !G.gentle && !air && !bc &&
      !api.dbgCam && !G.photoPose && !P.car && camera.aspect < 1;
    const npc = canFrame && !P.moving && G.talkNpc;
    if (!canFrame) talkOffset.set(0, 0, 0);
    else if (npc || talkOffset.lengthSq() > .000001) {
      talkAim.set(0, 0, 0);
      if (npc) {
        talkAim.set(npc.x / TS, gy(npc.x, npc.y) + 1, npc.y / TS);
        const dx = talkAim.x - camera.position.x, dz = talkAim.z - camera.position.z;
        const range = Math.hypot(dx, dz);
        // Skip speakers behind the lens or too close to frame safely.
        if (range > 1 && dx * (look.x - camera.position.x) + dz * (look.z - camera.position.z) > 0) {
          const pitch = Math.atan2(talkAim.y - camera.position.y, range);
          const tilt = Math.atan((G.viewportHeight < 700 ? .29 : .25) * Math.tan(camera.fov * Math.PI / 360));
          talkAim.y = camera.position.y + range * Math.tan(Math.max(-1.35, pitch - tilt));
          talkAim.sub(look);
        } else talkAim.set(0, 0, 0);
      }
      talkOffset.lerp(talkAim, -Math.expm1(-8 * dt));
      look = talkAim.copy(look).add(talkOffset);
    }
    // Frame the actual prop above the decision panel. Do not write to
    // the orbit rig, so closing the view restores the player's heading.
    // Cut away the rings when they sit between the indoor camera and the player.
    if(G.room?.L?.chapter==='starHall'&&roomFx){
      const dx=look.x-camera.position.x,dz=look.z-camera.position.z;
      const u=G.room.x+7-camera.position.x,v=G.room.y+5.35-camera.position.z;
      const k=(u*dx+v*dz)/(dx*dx+dz*dz||1);
      const clear=storyShot?.id==='hall-aligned'||k<=0||k>=1||Math.hypot(u-k*dx,v-k*dz)>1;
      for(const ring of roomFx.spin)if(ring.userData.bearings)ring.visible=clear;
    }
    const inspect=G.inspect;
    const echo=inspect==='winterEcho'?chapter.winter.index:0;
    const gift=inspect==='coat'||inspect==='rolls'||inspect==='repair'||!!echo;
    const echoTime=echo?G.inspectSeconds:0;
    const rekindle=echo===10&&!G.gentle?T.MathUtils.smoothstep(echoTime,.25,.83):1;
    if(G.watchman){
      const {x,z}=roadside.iven,y=gy(x*TS,z*TS);
      const full=G.watchman==='full';
      const age=G.gentle?0:(performance.now()-G.visitPanel.pageStart)/1000;
      const ease=1-Math.exp(-age/3);
      const arc=(full ? -.21 : .135)*(ease+.42*Math.sin(age*.48));
      const depth=(full?4.57:3.36)+.25*(1-ease)+.044*Math.sin(age*.67);
      camera.zoom=2.31*Math.min(1,camera.aspect/.43);camera.updateProjectionMatrix();
      camera.position.set(x+Math.sin(arc)*depth,y+(full ? .57 : .98),z+Math.cos(arc)*depth);
      look=talkAim.set(x-(full?.034:0),y+(full?.87:.891),z);
    }
    if(storyCamera?.id==='palm-road'){
      lightAt(camera.position.x,camera.position.y+.24,camera.position.z,0xffe1ba,1.1,2.45);
      const ink=deedRig?.story.marks;
      if(ink?.visible){
        const p=ink.localToWorld(lookPoint.set(-.106,.08,.04));
        lightAt(p.x-.09,p.y+.035,p.z,0xffbb66,.125,.55);
      }
    }
    if(inspect==='carving'){
      const ch=chars.get(G.P)?.ch;
      if(ch){
        const wide=camera.aspect>1;
        ch.root.localToWorld(camera.position.set(.59,.79,1.21));
        look=ch.root.localToWorld(talkAim.set(.184,wide?.075:.108,.59));
        lightAt(camera.position.x,camera.position.y,camera.position.z,0xffd5ad,.62,1.1);
      }
    }else if(inspect){
      const snare=inspect==='snare',tag=inspect==='waymark'||inspect==='waymarkBack';
      const tally=inspect==='notch'?clearing.getObjectByName('Twelve winters'):null;
      const taking=!snare&&!tag&&chapter?.step===1&&chapter.line===2 ? chars.get(G.P)?.ch : null;
      const dialogue=sceneDialog();
      if(!dialogue.classList.contains('inWorld')){
        const subject=echo?clearing:inspect==='notch'?tally:gift?clearing.getObjectByName(inspect==='rolls'?'WarmRolls':'PinnedCoat'):tag?scene.getObjectByName('HearthToken'):snare?scene.getObjectByName('Wayside hare'):
          taking?clearing.getObjectByName('Keeper sun • chased brass'):
          clearing.getObjectByName(chapter?.bell==='read'&&chapter.line===1?'Elias • warning inside rim':'BlanketBell');
        if(subject)dialogue.classList.add('inWorld');
      }
      const x=snare?SNARE[0]:439.5,z=snare?SNARE[1]:210.5;
      const y=gy(x*TS,z*TS),compact=G.viewportHeight<715;
      if(tally){
        tally.localToWorld(camera.position.set(-.16,1.347,1.08));
        look=tally.localToWorld(talkAim.set(.039,compact ? 1.033 : 1.13,.068));
      }else if(echo){
        // Sightlines along the north path, with an unhurried cut from
        // the lit wick to the footsteps it brought home.
        const ease=T.MathUtils.smoothstep,still=G.gentle,wide=camera.aspect>1;
        const u=still?1:ease(echoTime,0,5.6);
        if(echo===10&&(still||echoTime>=1.75)){
          const walk=still?.36:ease(echoTime,1.75,6.6);
          const roadX=440.5,roadZ=210.1-walk*3.7;
          const bed=gy(roadX*TS,roadZ*TS);
          camera.position.set(roadX+.35-.51*walk,bed+(wide?1.43:1.24),roadZ+1.33);
          const home=still?0:ease(echoTime,4.7,6.65);
          look=talkAim.set(roadX,bed-.14+1.13*home,roadZ+.27-.37*walk-.83*home);
        }else if(echo===6){
          // Begin on the larger sun. Pull back until both fit above the caption.
          const reveal=still?1:ease(echoTime,.85,3.65);
          camera.position.set(x+.155-.24*u,y+1.312-.15*u,z+.59+(wide?.66:.48)*reveal);
          look=talkAim.set(x,y+1.182-(wide?.274:.204)*reveal,z+.16);
        }else{
          camera.position.set(x+.82-.48*u,y+2.04+.23*u,z+2.05+.34*u);
          look=talkAim.set(x+.25+.24*u,y+(wide?1.7:1.79),z+.02);
        }
      }else if(inspect==='repair'){
        camera.position.set(x+.67,y+1.23,z+.651);
        look=talkAim.set(x+.606,y+(compact?1.037:1.083),z+.161);
      }else if(inspect==='coat'){
        camera.position.set(x+.53,y+1.22,z+(compact?1.59:1.52));
        look=talkAim.set(x+.385,y+(compact ? .765 : .856),z+.105);
      }else if(inspect==='rolls'){
        camera.position.set(x+.084,y+.885,z+1.085);
        look=talkAim.set(x,y+(compact ? .198 : .285),z+.364);
      }else if(tag){
        const h=gy(SNARE[0]*TS,SNARE[1]*TS)+.239;
        camera.position.set(SNARE[0]+.437,h+.212,SNARE[1]+.651);
        look=talkAim.set(SNARE[0]+.652,h-(compact?.082:.059),SNARE[1]+.21);
      }else if(snare){
        camera.position.set(x-.88,y+.87,z+1.31);
        look=talkAim.set(x,y+(compact ? -.14 : .02),z);
      }else if(taking?.bones?.['DEF-handR']){
        taking.root.localToWorld(camera.position.set(-.95,1.71,1.85));
        look=taking.root.localToWorld(talkAim.set(-.19,compact?.94:1.08,.32));
      }else{
        const reading=chapter?.bell==='read'&&chapter.line===1;
        // Aim below the bell so its rim stays clear of the choices.
        const drop=compact ? (reading ? .088 : .17) : .095;
        camera.position.set(x+(reading ? 0 : .115),y+(reading ? 1.99 : 2.13),z+(reading&&camera.aspect>1 ? 1.12 : 1.07));
        look=talkAim.set(x,y+(reading ? 2.06 : 2.035)-drop,z+(reading ? .45 : .34));
      }
    }
    if(inspect&&!echo&&!G.gentle){
      const age=G.inspectSeconds;
      camera.position.lerp(look,.062*(1-Math.exp(-age/3))+.012*Math.sin(age*.68));
    }
    if(P.pk?.rock){
      const k=P.pk;
      k.view=(k.view||0)+((k.top?1:0)-(k.view||0))*(1-Math.exp(-dt*3));
      const v=k.view,a=.25-1.88*v;
      const distance=(camera.aspect<1?5.5:4.35)+v;
      camera.position.set(px+distance*Math.sin(a),k.base+k.h+1.18+v*.95,pz+distance*Math.cos(a));
      look=talkAim.set(px,k.base+k.h+.78,pz);
    }
    if(lookout){
      arch.visible=!ind&&camera.position.x>arch.position.x-86&&Math.abs(camera.position.z-arch.position.z)<110;
      const behind=(camera.position.z-crag.z)*(pz-crag.z)<0;
      lookout.visible=!!P.stats.lostForest?.campaign&&!ind&&
        (P.pk?.rock||!behind||Math.abs(camera.position.x-crag.x)>3.4||Math.abs(px-crag.x)>4);
    }
    collegeShot=storyCamera;
    if(bucket&&(storyCamera?.performance==='well'||storyCamera?.yearAge||storyCamera?.school||storyCamera?.autumn))bucket.visible=false;
    if(storyCamera?.performance){
      const {performance:act,elapsed,page}=storyCamera;
      const t=G.gentle?4:elapsed;
      const drift=.05*Math.sin(t*.65);
      if(act==='rim'||act==='well'){
        const y=gy(414*TS,205.5*TS);
        if(act==='rim'){
          camera.position.set(416.28+drift,y+1.36,207.66);
          look=talkAim.set(414.85,y+.79,205.82);
        }else{
          camera.position.set(415.28+drift,y+2.38,207.14);
          look=talkAim.set(414.42,y+.57,205.91);
        }
      }else if(act==='watch'){
        const y=gy(415.65*TS,193*TS);
        const close=T.MathUtils.smoothstep(t,.4,1.74);
        camera.position.set(416.05-.34*close+drift,y+1.16-.155*close,194.67-.805*close);
        look=talkAim.set(415.65,y+.82,193.31);
      }
    }
    const keepsake=storyCamera?.memory&&G.room?.L.chapter==='keeperHome';
    if(keepsake){
      const room=G.room;
      look=frameKeepsake(camera,talkAim,keepsakeOrigin.set(room.x,roomY(room),room.y),storyCamera,G.gentle,winterPlace());
    }
    const rest=G.restShot;
    const restFloor=rest?(G.indoor?roomY(G.room):gy(rest.x*TS,rest.z*TS)-(rest.kind==='built'?.05:.03)):0;
    if(rest)look=restCamera(camera,talkAim,rest,restFloor,G.gentle);
    if(G.sleep||sleeper.k)look=sleepCamera(sleeper,camera,look,G.sleep,dt,building?{x0:building.x+.4,x1:building.x+(shop?11.6:13.6),z0:building.y+.5,z1:building.y+19}:null);
    if(sleeper.k)tgt.lerp(sleeper.shot.look,sleeper.k);
    // Authored cuts stay cuts. Only a short, clear change of owner travels.
    const walking=storyCamera?.id==='walk'||storyCamera?.id==='seq';
    const [shotKind,shotKey]=registerView?['register','']:G.cut&&cutRequest?['cut',cutRequest.id]
      :rest?['rest','']:inspect?['inspect',inspect]:G.watchman?['watch',G.watchman]
      :cutRequest?['page',cutRequest.id]:bc?['burst','']:air?['stunt','']
      :storyCamera?.walkIn?['approach',storyCamera.id]
      :storyCamera?.glide?[storyCamera.id,storyCamera.id]
      :storyCamera&&!walking?['story',storyCamera.id??storyCamera.action+'/'+(storyCamera.page??storyCamera.post??'')]
      :G.cine?['talk','']:['play',''];
    const framing=()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,lx:look.x,ly:look.y,lz:look.z,
      fov:camera.getEffectiveFOV(),aspect:camera.aspect});
    const wanted=framing(),drawn=handoff.apply(wanted,shotKind,shotKey,cam.drag||cam.pinch||cam.tid!=null?dt*3:dt,{
      cut:cameraCut||show||G.gentle||stillness.matches||G.studio||!!api.dbgCam||[shotKind,handoff.kind].some(k=>k==='register'||k==='rest'||k==='stunt')||
        shotKind==='story'&&handoff.kind!=='story'&&handoff.kind!=='approach'&&!!storyCamera.snap,
      hold:document.body.classList.contains('menu-open'),
      safe:(from,to)=>{
        const dx=to.x-from.x,dy=to.y-from.y,dz=to.z-from.z,span=dx*dx+dy*dy+dz*dz;
        // Never travel through the hero's or the speaker's head.
        for(const who of [P,G.cine]){
          if(!who)continue;
          const x=who.x/TS,y=gy(who.x,who.y)+1.4*PS,z=who.y/TS;
          const k=clamp(((x-from.x)*dx+(y-from.y)*dy+(z-from.z)*dz)/(span||1));
          if(k>.05&&k<.95&&Math.hypot(from.x+dx*k-x,from.y+dy*k-y,from.z+dz*k-z)<.4)return false;
        }
        if(!ind)for(let i=1;i<12;i++){
          const k=i/12;
          if(from.y+dy*k<Math.max(hRaw(from.x+dx*k,from.z+dz*k),WL)+.25)return false;
        }
        for(const [a,b] of [[from,to],[to,from]]){
          passage.begin(a,b,camera.near,camera.fov,camera.aspect);
          if(!ind)gather(passage,passage.range+1,false);
          else if(interior)for(const [kind,x,z,w,d] of interior.L.pieces){
            if(kind==='shelf'||kind==='locker'||kind==='fridge')
              passage.box(interior.x+x,interior.y+z,w/2,d/2,roomY(interior),kind==='shelf'?2:1.9);
          }
          if(passage.limit<1)return false;
        }
        return true;
      }});
    if(drawn!==wanted){
      camera.position.set(drawn.x,drawn.y,drawn.z);
      look=handLook.set(drawn.lx,drawn.ly,drawn.lz);
      camera.fov=Math.atan(Math.tan(drawn.fov*Math.PI/360)*camera.zoom)*360/Math.PI;
      camera.updateProjectionMatrix();
    }
    caverns?.update(camera.position,tgt,api.inCave?(P.y/TS|0)*N+(P.x/TS|0):-1,dt);
    if(wayhut?.root.visible)wayhut.cut(camera.position,P.x/TS,P.y/TS);
    camera.lookAt(look); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
    if(storyCamera?.action==='firstMeal'&&storyCamera.band&&G.room){
      // Lock the composition between page turns and layout changes. Breathing
      // and talking should move the actors without moving the entire room.
      const {faces,band}=storyCamera,h=G.viewportHeight,hero=chars.get(G.P)?.ch;
      if(!mealFit||mealFit.faces!==faces||mealFit.band!==band||mealFit.hero!==hero||
         mealFit.h!==h||mealFit.aspect!==camera.aspect||mealFit.fov!==camera.fov){
        const points=firstMealPoints(storyCamera,G.room,roomY(G.room),name=>{
          const bone=(name==='You'?hero:chars.get(houseCast[name])?.ch)?.bones['DEF-head'];
          return bone?.getWorldPosition(new T.Vector3());
        },(x,y,z)=>new T.Vector3(x,y,z));
        fitFirstMeal(camera,points,{top:band.top/h,bottom:band.bottom/h},faces.length*2);
        mealFit={faces,band,hero,h,aspect:camera.aspect,fov:camera.fov};
      }
    }else if(mealFit){
      mealFit=null;releaseFirstMeal(camera);
    }
    handoff.rendered({...framing(),lx:look.x,ly:look.y,lz:look.z});
    // The shore, stable and ford share the same reflected sky. Set the
    // near light by shot, without changing the mobile light count.
    const repairShot=storyCamera?.id==='repair-hook'||storyCamera?.id==='repair-latch';
    const outdoorFill=repairShot?1.75:storyCamera?.action==='keepsakeChoice'?1.92:
      storyCamera?.id==='cine-road-ring'?1.14:storyCamera?.rail||storyCamera?.boarding?2.8:
      storyCamera?.mareYaw!=null?1.72:storyCamera?.action==='wash'?1.6:
      storyCamera?.action==='arrival'?1.37:storyCamera?.action==='cart'?1.82:storyCamera?.action==='steady'?2.05:storyCamera?.action==='crossing'?1.87:storyCamera?.action==='splint'?1.54:
      (storyCamera?.action==='stitches'||storyCamera?.action==='ferry') ? .76 : 0;
    // Bring the existing fill down to eye level for the last exchange.
    // A light directly above the brow leaves both faces in shadow.
    const parting=storyCamera?.id==='last-seal'||storyCamera?.id==='cine-birches'||storyCamera?.id==='birch-return';
    if(heroFill&&(keepsake||storyCamera?.bolt||storyCamera?.action==='homecoming')){
      heroFill.intensity=0;
    }else if(storyCamera?.action==='winterCare'||storyCamera?.action==='supper'||storyCamera?.action==='admission'){
      partingLight.position.copy(tgt).lerp(camera.position,.58);
      partingLight.position.y+=.31;
      partingLight.position.x-=.23;
      partingLight.intensity=storyCamera.rim;
    }else if(storyCamera?.id==='cine-counter'||storyCamera?.id==='cine-glance'){
      // Reuse the cottage light for the leading fingers and the ribs.
      const key=partingLight.position;
      key.copy(tgt).lerp(camera.position,.26);
      key.y+=.58;
      partingLight.intensity=storyCamera.rim;
    }else if(storyCamera?.id==='window-drop'){
      // Keep the warm side of the face readable even as the camera retreats.
      partingLight.position.set(px+.7,gy(P.x,P.y)+storyCamera.lift+1.12,storyCamera.at.y+.89);
      partingLight.intensity=storyCamera.rim;
    }else if(storyCamera?.id==='cine-cradle'||storyCamera?.id==='cine-throw'||storyCamera?.id==='crossing-arrival'||storyCamera?.id==='cine-echo'||storyCamera?.id==='cine-glance'||storyCamera?.id==='cine-routed'||storyCamera?.id==='birch-wrist'){
      const key=partingLight.position,side=storyCamera.id==='cine-glance'?-.85:storyCamera.id==='cine-echo'?.72:-.21;
      key.copy(tgt).lerp(camera.position,.61);
      key.x+=Math.cos(yaw)*side;key.z-=Math.sin(yaw)*side;
      key.y+=.34;
      partingLight.intensity=storyCamera.rim;
    }else if(storyCamera?.rim){
      // Use the existing mobile light budget. Keep the child's silhouette
      // readable against the wet cedar and the hand against the coat.
      partingLight.position.set(px+1.02,gy(P.x,P.y)+(storyCamera.lift||0)+1.46,pz-.67);
      partingLight.intensity=storyCamera.rim;
    }else if(parting){
      const inside=storyCamera.id==='last-seal';
      const key=partingLight.position;
      key.copy(tgt).lerp(camera.position,.79);
      key.y=tgt.y+(inside?.38:.29);
      key.x+=inside?.34:-.31;
      partingLight.intensity=storyCamera.witnessLight??(inside?1.68:storyCamera.quietCord!=null?1.28:storyCamera.dist<1.3?2.25:5.4);
    }else if(heroFill&&storyCamera?.action==='porch'){
      heroFill.position.copy(tgt).lerp(camera.position,.62);
      heroFill.position.x-=.48;heroFill.position.y+=.26;
      heroFill.intensity=storyCamera.detail?1.75:3.05;
    }else if(heroFill&&storyCamera?.post!=null){
      heroFill.position.copy(tgt).lerp(camera.position,.54);
      heroFill.position.y+=.37;
      heroFill.intensity=storyCamera.action==='burr'?2.1:storyCamera.post===2||storyCamera.post===3?.66:1.52;
    }else if(heroFill&&storyCamera?.action==='jarSong'){
      heroFill.position.copy(tgt).lerp(camera.position,.74);
      heroFill.position.y+=.41;heroFill.intensity=1.25;
    }else if(heroFill&&storyCamera?.id==='catchB'){
      heroFill.position.copy(tgt).lerp(camera.position,.7);
      heroFill.position.y+=.6;heroFill.intensity=1.14;
    }else if(heroFill&&storyCamera?.id==='catchC'){
      heroFill.position.copy(tgt).lerp(camera.position,.85);
      heroFill.position.y+=.25;heroFill.intensity=1.05;
    }else if(heroFill&&crossingNight&&(storyCamera?.parentClose||sceneDialog()?.deed?.id==='child'||sceneDialog()?.deed?.id==='bell')){
      heroFill.position.copy(tgt).lerp(camera.position,.66);
      heroFill.position.y+=.35;heroFill.intensity=2.1;
    }else if(heroFill&&crossingNight){
      heroFill.position.set(px-.85,py+1.35,pz+.95);
      heroFill.intensity=1.65;
    }else if(heroFill&&outdoorFill){
      // A near-camera lantern would sit inside the linen on the approach.
      heroFill.position.copy(tgt).lerp(camera.position,.54);
      heroFill.position.y+=repairShot?.18:storyCamera?.action==='keepsakeChoice'?.62:1.18;
      heroFill.intensity=outdoorFill;
    }else if (heroFill) { const cotFill = G.indoor && G.room?.L?.chapter === 'keeperHome', on = !show && (!G.indoor || frameChild?.indoors || cotFill) && !P.car; const nearMare = G.P.riding || (frameChild?.mare && Math.hypot(frameChild.mare.x - G.P.x / TS, frameChild.mare.y - G.P.y / TS) < 4.5); /* a horse's head sits right in the fill light: keep it from burning white */
      heroFill.intensity += ((on ? (frameChild?.frost && storyCamera ? .48 : frameChild?.indoors ? 1.9 : cotFill ? 1.4 : String(storyCamera?.id || '').startsWith('cine-') ? 6.5 : 3.2) * (nearMare ? .3 : 1) : 0) - heroFill.intensity) * Math.min(1, dt * 4); heroFill.position.copy(tgt).lerp(camera.position, 0.22); heroFill.position.y = tgt.y + (frameChild?.indoors ? 1.9 : 0.85); }
    // Set pieces streamed in later join the same camera window.
    if((cfScanT-=dt)<=0){
      cfScanT=1.5;
      scene.traverse(prepareFade);
    }
    // Fixed inspection shots deliberately fill the lens with the subject.
    // The hidden hero is no longer a useful reference for occlusion.
    // A pet in our hand is also a subject. Keep its coat out of the fade.
    { const cinePg = !show && !cu && String(storyCamera?.id || '').startsWith('cine-'); /* a story page keeps its subject clear: anything nearer the lens than the people is thinned out */
    { const hr = !cinePg && chars.get(P)?.ch?.root; if (hr && hr.visible) CAMHERO.value.set(hr.position.x, hr.position.y + 0.42, hr.position.z); else CAMHERO.value.set(cinePg ? tgt.x : px, tgt.y, cinePg ? tgt.z : pz); CAMHERO.value.applyMatrix4(camera.matrixWorldInverse); } { const off = repairShot || storyCamera?.action==='nightTale' || storyCamera?.id==='wayside-offering' || frameChild?.flint || inspect || keepsake || storyCamera?.action==='flourBird' || storyCamera?.id==='teaThanks' || storyCamera?.id==='teaPour' || storyCamera?.id==='teaCord' || storyCamera?.action==='morningTea' || storyCamera?.action==='firstMeal' || storyCamera?.action==='supper' || storyCamera?.bolt || show || (api.dbgCam && !api.dbgCam.fade) || cu, D = CAMHERO.value.length(); CAMFADE.value = off ? 0 : clamp(D - (cinePg ? 1.3 : 0.22 + .72*care.weight), 0, cinePg ? 3.2 : 6); CAMFADE_B.value = off ? 0 : clamp(D - (cinePg ? 1.3 : 0.85), 0, cinePg ? 3.2 : 6); } } // fade what sits between the lens and the hero
    COMPANION_FADE.value=orbit&&!frameChild?.asElias&&!viewReturn?CAMFADE_B.value:0;
    // Cutaways can face a speaker or a landmark far from the player.
    if(rest&&heroFill){
      heroFill.position.copy(look).lerp(camera.position,.46);
      heroFill.position.y+=.51;
      const dawn=clamp((rest.t-4.52)/1.84,0,1);
      heroFill.position.x-=.62*dawn;
      heroFill.intensity=.85+1.05*dawn;
    }
    const focus = TREE_FOCUS.value;
    if (show || (api.dbgCam && !api.dbgCam.fade)) focus.set(0, 0, 0);
    else if (rest || G.sleep || cu || storyShot) focus.copy(look).applyMatrix4(camera.matrixWorldInverse);
    else focus.copy(CAMHERO.value);
    UP.value.set(px, 0, pz);
    const actor=chars.get(P)?.ch?.root;
    if(actor?.visible)walker.value.set(actor.position.x,actor.position.y,actor.position.z,1.8*actor.scale.y);
    else walker.value.w=0;
    // light and sky from the game's clock
    const amb = G.ambient(), ar = amb[0] / 255, ag = amb[1] / 255, ab = amb[2] / 255, lum = (ar + ag + ab) / 3, nightK = clamp((700 - (amb[0] + amb[1] + amb[2])) / 420), cl = G.clock;
    NIGHT.value = nightK;
    // One shadow light serves both celestial bodies. Hide the disk while
    // the light crosses the sky, blending its colour and bounce in linear space.
    const solar=solarTime(cl.t,cl.lightSeason);
    const horizon = Math.min(solar - .04, .64 - solar), day = horizon > 0;
    const daylight = T.MathUtils.smoothstep(horizon, -.014, .014);
    const disk = T.MathUtils.smoothstep(Math.abs(horizon), .014, .024);
    if (daylight > 0) {
      const phase = Math.PI * clamp((solar - .04) / .6);
      sunDir.set(Math.cos(phase)*.85, .3 + Math.sin(phase)*.85, .5).normalize();
      if (daylight < 1) sunDir.lerp(moonDir, 1-daylight).normalize();
    } else sunDir.copy(moonDir);
    if(crossingNight)sunDir.copy(moonDir);
    else if(woodland)sunDir.set(-.62,.74,-.34).normalize();
    followSun();
    sC(sun.color, .55 + ar*.45, .5 + ag*.48, .45 + ab*.5);
    sun.color.lerp(moonLight, 1-daylight);
    sun.intensity = .75 + daylight*(2.25*lum*lum - .15);
    sC(hemi.color, (ar * 0.85 + 0.15) * 0.9, (ag * 0.85 + 0.15) * 0.96, (ab * 0.85 + 0.15) * 1.08); sC(hemi.groundColor, ar * 0.6, ag * 0.58, ab * 0.55); hemi.intensity = (1.3 - .22*daylight) + nightK * 1.5; // a cooler, lower fill by day so the sun's shadows read
    { const Cc = liveCity(); cityK = Cc ? clamp((Cc.EXT * 1.5 - Math.hypot(px - Cc.si, pz - Cc.sj)) / (Cc.EXT * 0.5)) : 0; hemi.intensity *= 1 - 0.4 * nightK * cityK; } // the city at night is darker, so its own lights carry it
    const S = SKY[FL] || SKY[1], nk = nightK * 0.8; cTop.set(S[0]); cHor.set(S[1]); cA.setRGB(ar, ag, ab);
    cTop.multiply(cA).lerp(colOf('#1b095c'), nk * 0.6); cHor.multiply(cA).lerp(colOf('#743492'), nk * 0.35); if (FL === 1) cHor.lerp(colOf('#ff8678'), Math.max(0, 1 - Math.abs(nightK - 0.5) * 2) * 0.72);
    if (G.boss) { cTop.multiplyScalar(0.7); cHor.multiplyScalar(0.8); }
    if (cl.intensity) {
      cTop.lerp(colOf('#455479'), cl.intensity * .86);
      cHor.lerp(colOf('#93a6c5'), cl.intensity * .68);
      sun.intensity *= 1 - cl.intensity * .63;
    }
    // Rain adds scattered light, but a midnight storm still needs a dark
    // horizon. Tint before copying so fog and reflections match the sky.
    const dusk = FL === 1 ? (1-daylight)*nightK : 0;
    if (dusk > 0) {
      cTop.lerp(colOf('#101941'), dusk*.83);
      cHor.lerp(colOf('#4b447a'), dusk*.79);
    }
    // The storm survives the window cut. Dawn arrives on the return
    // from the seal. Keep this visual only, independent of survival rules.
    const stormLight=G.storm||(!ind&&FL===1&&chapter?.step===2&&!chapter.away&&!chapter.done&&
      (chapter.household?.escape==='outside'||storyCamera?.id==='cine-birches'));
    // Low sun on the ridges, cooler open sky in the shadows.
    if(FL===1&&!ind&&!stormLight&&!crossingNight&&!G.boss){
      const gold=1-Math.abs(2*daylight-1);
      sun.color.lerp(colOf('#ffbc7c'),.18*daylight+.35*gold);
      hemi.color.lerp(colOf('#bad6ff'),.15);
      hemi.groundColor.lerp(colOf('#987060'),.14);
      sun.intensity*=1.09;
    }
    const clearWood=FL===1&&chapter?.campaign&&!ind&&!stormLight&&!crossingNight&&!G.boss&&
      !frameChild?.dawn&&!frameChild?.murk&&!cl.blizzard;
    canopyLight.value=clearWood?daylight*(1-(cl.intensity||0))*(1-frost.value):0;
    // Read the saved chapter, not G.child, so the title frame matches play.
    const mood=G.boss || crossingNight || cl.blizzard ? null : storyMood({
      chapter,frame:frameChild,floor:FL,indoor:ind,studio:G.studio,
      storm:stormLight,time:solar,rain:cl.intensity||0,frost:frost.value
    },forestLight);
    if(mood)canopyLight.value*=1-.85*mood.k;
    if(woodland&&!crossingNight){
      // Dusk at the snare, moonrise at the bell, first light on the run back.
      const dawn=chapter.step===2,blue=chapter.step===1;
      cTop.set(dawn?0x414788:blue?0x141b54:0x28235e);
      cHor.set(dawn?0xffb296:blue?0x9478bc:0xff9288);
      hemi.color.set(dawn?0xc9d8ff:blue?0x90bafa:0x9ec3fa);
      hemi.groundColor.set(dawn?0xa27782:blue?0x6b568f:0x866287);
      hemi.intensity=blue?1.75:1.94;
      sun.color.set(dawn?0xffdeb1:blue?0xb9dfff:0xffc999);
      sun.intensity=(blue?1.65:2.29)*(1-.45*(cl.intensity||0));
    }
    if(clearWood && frameChild && !frameChild.asElias && chapter.step===0){
      // Last light through the birches. Lift shaded faces with reflected
      // peach light while the distant woods keep their cool violet haze.
      const warmth=canopyLight.value;
      sun.color.lerp(colOf('#ffd598'),.65*warmth);
      sun.intensity*=1+.22*warmth;
      hemi.color.lerp(colOf('#c7d7fd'),.48*warmth);
      hemi.groundColor.lerp(colOf('#c48872'),.42*warmth);
      hemi.intensity*=1+.12*warmth;
      cHor.lerp(colOf('#ffb880'),.36*warmth);
    }
    if(!stormLight&&!ind&&outdoorFill){
      // Reflected sky off wet sand and pale straw. Existing lights only.
      hemi.color.lerp(colOf('#d7e1ff'),.47);
      hemi.groundColor.lerp(colOf('#b08a72'),.36);
      hemi.intensity=Math.max(hemi.intensity,1.85);
      sun.intensity=Math.max(sun.intensity,1.06);
      sun.color.lerp(colOf('#ffdfb1'),.42);
    }
    if(stormLight){ /* a moon behind cloud: enough to read a shape by, no colour left in the grass */
      hemi.color.set(0x7d8cb4);hemi.groundColor.set(0x3b3650);hemi.intensity=1.02;sun.color.set(0xaebfe6);sun.intensity=.62;
    }
    if(borough.visible&&chapter?.seasons&&!chapter.away&&!chapter.done&&day&&!stormLight){
      // Reuse the existing sky and sun. No extra lights or particle passes.
      if(chapter.step===15){
        cHor.lerp(colOf('#ffbf84'),.38);
        sun.color.lerp(colOf('#ffb06a'),.33);
      }else if(chapter.step===17){
        cTop.lerp(colOf('#77bde6'),.32);
        cHor.lerp(colOf('#ffead0'),.4);
      }
    }
    if(FL===1&&!crossingNight&&!stormLight&&!ind&&daylight>0){
      const strength=daylight*(1-(cl.intensity||0));
      if(season==='Autumn'){
        sun.color.lerp(colOf('#ffa75f'),.32*strength);
        cHor.lerp(colOf('#ffbf83'),.26*strength);
      }else if(season==='Summer')cTop.lerp(colOf('#398ac9'),.26*strength);
    }
    if(frost.value){
      cTop.lerp(colOf(day?'#7196c6':'#192745'),frost.value*.7);
      cHor.lerp(colOf(day?'#e4eef8':'#6b80aa'),frost.value*.79);
    }
    if(daylight<1&&!crossingNight&&!stormLight&&!frameChild){
      cTop.lerp(colOf('#07091b'),.34*(1-daylight));
      cHor.lerp(colOf('#443556'),.24*(1-daylight));
    }
    if(crossingNight){
      cTop.set(0x0a1027);cHor.set(0x3c496a);
      hemi.color.set(0x99acda);hemi.groundColor.set(0x524663);hemi.intensity=1.25;
      sun.color.set(0xb3d2ff);sun.intensity=.74;
    }else if(stormLight){cTop.lerp(colOf('#05060d'),.86);cHor.lerp(colOf('#191a31'),.84);} /* the night of the crossing: no afterglow on any horizon */
    if(frameChild&&frameChild.dawn){cTop.lerp(colOf('#59606e'),.85);cHor.lerp(colOf('#a3a7b0'),.88);} /* the morning after: a low grey sky with no colour in it */
    // Authored night, storm, snare and interior lighting keep their own balance.
    const openSky=FL===1&&!ind&&!G.studio&&!woodland&&!crossingNight&&!stormLight&&!G.boss&&
      !cl.blizzard&&!frameChild?.murk&&!frameChild?.dawn;
    moonRim=0;
    // A soft edge sets people apart from the trees during campaign play.
    // The playable snare woods have authored light, but still want the edge.
    scenicRim=clearWood&&!G.studio&&!show&&!storyCamera
      ? (woodland ? .75 : .55+.45*daylight)*(1-.55*(cl.intensity||0)) : 0;
    if(openSky){
      const b=forestBalance(daylight,nightK,cl.intensity||0,cityK,frost.value,balance);
      sun.intensity*=b.key;hemi.intensity*=b.fill;moonRim=b.moon;
      sun.color.lerp(colOf('#b9d2ff'),.38*b.moon);
      hemi.color.lerp(colOf('#86b0ea'),.28*b.moon).lerp(colOf('#a9c9f5'),.18*b.day);
      hemi.groundColor.lerp(colOf('#a67c58'),.20*b.day);
    }
    if(mood){
      const k=mood.k;
      sun.color.lerp(forestTint.setHex(mood.sun),k);sun.intensity+=(mood.sunPower-sun.intensity)*k;
      hemi.color.lerp(forestTint.setHex(mood.sky),k);hemi.groundColor.lerp(forestTint.setHex(mood.ground),k);
      hemi.intensity+=(mood.fill-hemi.intensity)*k;
      cTop.lerp(forestTint.setHex(mood.zenith),k);cHor.lerp(forestTint.setHex(mood.horizon),k);
    }
    skyU.uTop.value.copy(cTop); skyU.uHor.value.copy(cHor); skyU.uSunDir.value.copy(sunDir); skyU.uSun.value.set(day ? '#fff4d0' : '#cfe0ff');
    scene.fog.color.copy(cHor); scene.fog.near = cl.blizzard ? 5 : FL === 3 ? 18 : 30-21*frost.value; scene.fog.far = cl.blizzard ? 26 : FL === 3 ? 54 : 80;
    if(woodland&&!cl.blizzard){
      scene.fog.color.set(chapter.step===2?0xbb91b5:chapter.step===1?0x655d9c:0x936d9d);
      if(frameChild&&chapter.step===0)scene.fog.color.lerp(colOf('#d19890'),canopyLight.value*.34);
      scene.fog.near=6.2;
      scene.fog.far=44;
    }
    if(mood){
      scene.fog.color.lerp(forestTint.setHex(mood.fog),mood.k);
      scene.fog.near+=(mood.near-scene.fog.near)*mood.k;
      scene.fog.far+=(mood.far-scene.fog.far)*mood.k;
    }
    if(cl.mist&&!ind&&!cl.blizzard){
      scene.fog.color.lerp(colOf(day?'#c2cfda':'#515475'),.46*cl.mist);
      scene.fog.near*=1-.8*cl.mist;
      scene.fog.far+=(Math.min(36,scene.fog.far)-scene.fog.far)*cl.mist;
    }
    if(frameChild&&frameChild.murk||stormLight){scene.fog.color.set(0x14152a);scene.fog.near=3.5;scene.fog.far=30;}
    if(frameChild&&frameChild.dawn){scene.fog.color.set(0x9a9ea8);scene.fog.near=2.5;scene.fog.far=25;}
    { const VR = viewD(); scene.fog.far = Math.min(scene.fog.far, VR * 1.75); scene.fog.near = Math.min(scene.fog.near, scene.fog.far * 0.4); } // a nearer view distance brings the mist in to hide the edge
    sky.position.copy(camera.position); cloudCol.copy(cA).lerp(colOf('#ffffff'), 0.25).multiplyScalar(FL === 2 ? 0.55 : 1 - nk * 0.5);
    farMat.color.copy(cloudCol).lerp(scene.fog.color, 0.45); if (farMesh) farMesh.visible = !(G.home || G.kon || G.room || G.sub);
    skyU.uCl.value.copy(cloudCol).multiplyScalar(1.06).lerp(colOf('#5a6a9a'), nk * 0.75);
    skyU.uCs.value.copy(cTop).lerp(colOf('#c9b8e8'), 0.55).multiply(cA).lerp(cloudShade.copy(cTop).multiplyScalar(.7), nk*.85);
    const weatherDt = G.streetPaused ? 0 : dt;
    weather(cl, FL, day, nightK, weatherDt, G.gentle, daylight, disk, mood);
    updateStreetWind(cl, weatherDt);
    // Forecast speed ranges from .7 on still mornings to 5 in storms.
    const gust=G.gentle?0:(.84+.16*Math.sin(foliageTime.value*1.7))/5;
    draft.value.set(streetWind.x*gust,streetWind.y*gust,foliageTime.value);
    if (post) { const sp = post.U.sp.value; _sv.copy(sunDir).multiplyScalar(300).add(camera.position).project(camera); // where the sun is on screen, for the glare
      const on = day && _sv.z < 1 && Math.abs(_sv.x) < 1.15 && Math.abs(_sv.y) < 1.15 ? (1 - nightK) * (1 - caveK) * clamp((1.15 - Math.max(Math.abs(_sv.x), Math.abs(_sv.y))) * 5) : 0;
      sp.set(_sv.x * 0.5 + 0.5, _sv.y * 0.5 + 0.5, on * (1 - .9 * (mood?.k || 0)) * disk * (cl.blizzard ? 0 : 1 - (cl.intensity || 0)*.95)); }
    if (waterU) waterU.uAmb.value.setRGB(FL === 2 ? 1 : 0.35 + lum * 0.7, FL === 2 ? 1 : 0.4 + lum * 0.65, FL === 2 ? 1 : 0.5 + lum * 0.55);
    if (waterU && mood) waterU.uAmb.value.multiplyScalar(1 - .35 * mood.k);
    // the world
    // chunks: which 16 x 16 squares are in view this frame. When that changes (you turn or walk on), refill at once so nothing pops in late
    viewFrustum.setFromProjectionMatrix(viewMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    if(G.sleep){
      // Use the world light pool, even on the low-power renderer.
      const bed=G.sleep,dawn=!bed.night;
      lightAt(bed.x+.58*bed.side,gy(bed.x*TS,bed.z*TS)+bed.y+1.24,bed.z-.43,
        dawn?0xffddac:0xffb579,sleeper.k*(dawn?3.3:1.03),4.3);
    }
    if((parting||storyCamera?.rim)&&!heroFill){
      const {x,y,z}=partingLight.position;
      lightAt(x,y,z,0xe6e2ff,partingLight.intensity,3.6);
    }
    hullCount=buildShadowHull(viewFrustum,sunDir,shadowHull);
    cityW?.selectVisible(viewFrustum,shadowsLive,shadowHull,hullCount);
    sigFx?.body.selectVisible(viewFrustum,shadowsLive,shadowHull,hullCount);
    // The horizon is scenery. Keep its original angular size and sea level
    // even at the edges of the expanded map, clear of playable streets.
    if (farMesh?.visible) {
      farMesh.position.set(camera.position.x-N/2,0,camera.position.z-N/2);
      for (const peak of farMesh.children)
        peak.visible = viewFrustum.intersectsBox(peakBox.copy(peak.geometry.boundingBox).translate(farMesh.position));
    }
    const turned = chunks ? chunks.update(camera, px, pz, viewD(), scene.fog.far + 8) : false;
    // A turn at the fog boundary cannot affect the existing grass patch.
    if (turned && chunks.closestChange <= grassRadius + grassStep + 2) lastGrass.x = 1e9;
    syncArrival();
    if (kitArrived || turned || frame % 3 === 1) fillNature();
    // Structure preloading depends on position, never viewing direction.
    if (frame % 8 === 2 || scanI !== world.objects.length || scene.fog.far!==structFog ||
        Math.abs(px - structX) + Math.abs(pz - structZ) >= 8) {
      syncStructs(px,pz); structX = px; structZ = pz;
    }
    if(preload.length)warmStructs();
    syncRoofs(dt); fillGrass();
    for(const group of groves){
      // A reused shadow map must also cover subsequent camera positions.
      const count=group.select(viewFrustum,shadowsLive,shadowHull,R.shadowMap.autoUpdate?hullCount:0);
      if(count){
        uploadPlantAttribute(group.instanceMatrix,count,group.firstChange);
        for(const part of group.parts)uploadPlantAttribute(part.instanceColor,count,group.firstChange);
      }
    }
    showPlants(grass, tufts.select(viewFrustum, grass),tufts.firstChange);
    showPlants(flowers, flowerPatch.select(viewFrustum, flowers),flowerPatch.firstChange);
    if (chunkDbg && frame % 6 === 0) drawChunks();
    // Resolve fog and camera obstructions together, including newly streamed
    // props. No second scene scan or retained references to removed meshes.
    const speaker = !show && G.cine;
    const clearLens = G.started && !speaker && !cu && !G.indoor;
    const lensX = camera.position.x, lensZ = camera.position.z;
    if(FL===1&&!G.indoor&&woodWorld(chapter)&&!inWard(chapter)&&Math.abs(P.x/TS-shelterSite.x)<8&&Math.abs(P.y/TS-shelterSite.z)<8){
      const warm=chapter.hollow?.seen===2;
      lightAt(shelterSite.x+.57,gy(shelterSite.x*TS,shelterSite.z*TS)+.91,shelterSite.z-.78,warm?0xffaa59:0x98bbd3,warm?3.65:1.59,3.65);
    }
    drawOutlands(FL===1&&!G.indoor&&inClearing(chapter),P.x/TS,P.y/TS,orbit?null:camera.position,chapter,G.gentle?0:t,lightAt,doorway,dt);
    doors.update(dt,G.gentle?0:t,P.x/TS,P.y/TS,doorway,!!chapter?.campaign,G.gentle);
    const rayX = P.x / TS - lensX, rayZ = P.y / TS - lensZ;
    const rayLen2 = rayX * rayX + rayZ * rayZ || 1;
    if(keepersDraw)keepersDraw(G,dt);
    else if(!keepersLoading && H && G.P.stats.lostForest?.campaign && G.started){
      keepersLoading=true;
      import('./keepers.js').then(m=>{keepersDraw=m.cast(scene,gy,glowTex,cottageY)}).catch(e=>console.warn('Keeper render unavailable',e));
    }
    waysidePost=null;
    if(valley){
      valley.visible=!!valleyMap&&(clearing.visible||districtInSight(lensX,lensZ,scene.fog.far+8));
      if(valley.visible)for(const piece of valley.children){
        if(piece.userData.selectFirs){
          piece.visible=piece.userData.selectFirs(viewFrustum);
          continue;
        }
        if(!piece.userData.river){
          piece.visible=clearing.visible&&!chapter.done&&!chapter.away;
          continue;
        }
        if(piece.userData.trapLash||piece.userData.trapFloat){
          piece.visible=clearing.visible&&!chapter.done&&
            (piece.userData.trapLash?!!chapter.trapMended:catchReady(chapter,G.clock.day));
          continue;
        }
        if(piece.userData.board){
          const loose=!chapter.boardBound&&chapter.rescue!=='bridge';
          piece.rotation.z=loose?(G.gentle ? .046:.046+.024*Math.sin(t*4)):0;
        }
        if(piece.userData.binding)piece.visible=!!chapter.boardBound;
        if(piece.userData.stones)piece.visible=chapter.rescue==='bridge'&&
          (storyCamera?.action!=='crossing'||storyCamera.fall>.42);
        if(piece.userData.crossing){
          const sinking=storyCamera?.action==='crossing'&&storyCamera.drop;
          const fall=sinking?storyCamera.fall:0;
          piece.visible=sinking?fall<1:chapter.rescue!=='bridge';
          piece.position.y=-1.75*fall*fall;
        }
      }
    }
    // The crossing lies beyond the cottage streaming boundary. Keep the
    // stride history with the walker, independent of the scenery group.
    if(valleyMap&&G.started&&H){
      if(!bootTrail){bootTrail=bootprints(gy);scene.add(bootTrail)}
      bootTrail.userData.tracks(P,chapter,chars.get(P)?.ch,frameChild,frost.value,
        cl.rain,dt,clearing.userData.soleHeight,world,G.sfx);
    }else if(bootTrail)bootTrail.userData.clear();
    pawTrail?.userData.tick(G.streetPaused?0:dt,G.clock.rain?2.5:G.clock.snow||G.clock.blizzard?2:1,P.stats.lostForest,
      !!G.started&&!G.indoor&&!frameChild?.indoors);
    if(forestGroup.visible){
      for(const obj of forestGroup.children){
        if(obj.userData.district){
          obj.visible=!!chapter?.campaign&&!chapter.done&&!chapter.away;
          if(obj.visible)for(const piece of obj.children){
            const edge=piece.userData.edge;
            if(edge)piece.visible=edge==='west'?lensX>413.35:edge==='east'?lensX<419.65:
                                  edge==='south'?lensZ<209: lensZ>188.25;
            if(piece.userData.practical)piece.visible=onPractical(chapter);
            if(piece.userData.wellLamp){
              const lamp=wellLamp(chapter);
              piece.visible=!!lamp&&(piece.userData.wellLamp==='post'||lamp==='lit');
            }
            if(piece.userData.signal)piece.visible=onPractical(chapter)&&!chapter.publicExam&&!chapter.seen?.straggler&&chapter.seen?.cart!=='wait';
          }
          continue;
        }
        if(obj.userData.tracks)obj.userData.tracks(G.P,chapter,t,G.gentle,chars.get(G.P)?.ch,G.clock.day,dt);
        // Story props already selected their visible state before traversal.
        if(obj.userData.path||obj.userData.chapterProp)continue;
        const dx=obj.position.x-lensX,dz=obj.position.z-lensZ;
        const along=(dx*rayX+dz*rayZ)/rayLen2;
        const radius=obj.userData.width;
        obj.visible=orbit||!(along>-.1 && along<1 && (dx-along*rayX)**2+(dz-along*rayZ)**2<radius*radius);
        // At arm's length the post's roof and flags can fill the frame
        // even after the trunk fades. Use the existing cutaway only when
        // the centre of the post is between the player and the lens.
        if(orbit&&frameChild?.asElias&&obj.userData.peg&&along>0&&along<1&&
           (dx-along*rayX)**2+(dz-along*rayZ)**2<.18&&
           (obj.position.x-px)**2+(obj.position.z-pz)**2<2.25)obj.visible=false;
        if((obj.userData.peg||obj.userData.wayside)&&(frameChild?.fittings||obj.userData.fitting)){
          const index=obj.userData.peg?0:1;
          // At this distance the walking cutaway can hide the very
          // fitting being repaired. Only exempt the subject of the shot.
          if(repairShot&&storyCamera.id===(index?'repair-hook':'repair-latch'))obj.visible=true;
          showFitting(obj,index,frameChild,frameChild?.fittings&&G.deed,G.gentle,gy,TS);
        }
        // A high camera can see over the spring arch. A top-down
        // intersection alone used to hide the basin and expose the marker.
        if((storyCamera?.performance==='well'||storyCamera?.well)&&obj.userData.wardWell)obj.visible=true;
        if(obj.userData.ripple&&storyCamera?.action==='wash')obj.visible=true;
        // The occupied cottage surrounds the lens. Its cutaway handles the view.
        if(obj.userData.cutaway&&(G.room?.placed||storyCamera?.action==='fourthDoor'))obj.visible=true;
        if(!obj.visible && obj.userData.ripple){
          const sightY=camera.position.y+(py-camera.position.y)*along;
          if(sightY>obj.position.y+1.56)obj.visible=true;
        }
        if(obj.userData.wayside){
          waysidePost=obj;
          if(inspect==='lamp'||gift||frameChild?.flint)obj.visible=true; /* the lamp never fades out of its own scene */
          else if(chapter.step===2&&chapter.household?.escape&&
            Math.hypot(obj.position.x-px,obj.position.z-pz)<.54)obj.visible=false;
        }
        if(obj.userData.homeDoor){
          const atDoor=!!obj.userData.cutaway&&G.room?.placed&&
            (camera.position.z>cottageSite.front-.48||pz>cottageSite.front-1.7);
          // Elias is standing against a bolted door. The proximity opener
          // otherwise swings the leaf between his face and the camera.
          const bolted=storyCamera?.bolt&&obj.userData.cutaway;
          obj.userData.homeDoor(bolted?null:atDoor?cottageDoor:doorway,dt,G.gentle||!!bolted,chapter,storyCamera?.roofAge,t,
            !bolted&&!!obj.userData.cutaway&&inDoorFrame(G.P.x/TS,G.P.y/TS),
            storyCamera?.action==='fourthDoor'?storyCamera:null);
        }
        if(obj.userData.dial)obj.userData.dial(cl.t);
        if(obj.userData.story)obj.userData.story(chapter,t,G.gentle,storyCamera?.roofAge,
          inCottage(P.x/TS,P.y/TS)||G.room?.L?.chapter==='keeperHome',G.clock.rain||G.clock.blizzard,dt);
        // After the story pass, which may show pieces again.
        if(obj.userData.cutaway){
          const through=G.room?.placed;

          obj.userData.cutaway(!!through&&(camera.position.z<cottageSite.front-.06||
            Math.abs(camera.position.x-cottageSite.x)>.62));
        }
        if(storyCamera?.id==='falling-house'&&obj.userData.home){
          obj.visible=true;
          const age=storyCamera.roofAge;
          const fade=G.gentle?.35:T.MathUtils.smoothstep(age,1.18,2.66);
          // The same two lights. The warm one rides the torn lamp and gutters
          // with it; the cool one moves out to edge the broken gable.
          const lamp=lanternPose(age,G.gentle),out=G.gentle?+(age>=2):T.MathUtils.smoothstep(age,.4,1.6);
          const arm=.5+lamp.drop,at=(a,b)=>a+(b-a)*out;
          lightAt(obj.position.x+at(-.73,Math.sin(lamp.angle)*arm*2.1),
            obj.position.y+at(2.62,(2.8-Math.cos(lamp.angle)*arm)*1.45),
            obj.position.z+at(3.37,9.25),'#ffb566',
            at(G.gentle?9.57:13.8,.8+6.2*lamp.glow),6.2);
          lightAt(obj.position.x+at(-2.5,-5.4),obj.position.y+at(4.9,5.8),obj.position.z+at(1.4,10.2),
            '#a0bcff',7.8+5.72*fade,8.3);
        }
        if(obj.userData.animateWork)obj.userData.animateWork(dt,G.gentle);
        if(obj.userData.firelight){
          const warmth=G.gentle?1:1+.033*Math.sin(t*3.2);
          lightAt(obj.position.x,obj.position.y+2.23,obj.position.z+2.92,'#ffc178',warmth*(woodland?7.3:2.4+nightK*4.1),5.8);
          // The little lamp at the red post catches Elias's face. Borrow a
          // nearby slot from the fixed light pool only within sight of home.
          if(mood && chapter.step===0 && chapter.child && !chapter.child.done)
            lightAt(obj.position.x+1.25,obj.position.y+2.05,obj.position.z+7.3,'#ffd3a0',warmth*6.4,4.3);
        }
        if(obj.userData.blade){
          obj.userData.blade.visible=chapter.step<3;
          if(obj.visible&&obj.userData.blade.visible)lightAt(obj.position.x+(obj.userData.stoneDx||0),obj.position.y+1.93,obj.position.z+.58,'#9be3ff',1.06*nightK,4);
        }
        if(obj.visible && obj.userData.ripple){
          const wash=storyCamera?.firstFrost&&storyCamera.action==='wash';
          const phase=G.gentle?.48:((wash?storyCamera.elapsed:t)*.49)%1;
          obj.userData.ripple.scale.setScalar(.12+.58*phase);
          obj.userData.ripple.material.opacity=.67*(1-phase);
        }
        if(obj.userData.drill){
          if(inspect==='notch'&&obj.userData.peg){
            obj.visible=true;
            lightAt(camera.position.x,camera.position.y+.21,camera.position.z,0xffda9d,2.05,2.6);
          }
          if(storyCamera?.school&&chapter.step===15)obj.visible=true;
          obj.userData.drill(chapter,dt,G.gentle,storyCamera);
        }
        if(obj.userData.flame){
          if(gift)lightAt(obj.position.x+.46,obj.position.y+1.4,obj.position.z+.81,0xffdab1,1.3,2.6);
          if(inspect==='lamp'&&chapter.step===1&&chapter.line===2)lightAt(camera.position.x,camera.position.y+.22,camera.position.z,0xffc78b,1.5,3);
          const winter=G.P.stats.lostForest.winter;
          obj.userData.suns.visible=winter?.index>=6;
          obj.userData.suns.position.y=chapter.campaign&&chapter.edition===1&&chapter.dawn&&chapter.mode!=='hardcore'?-.068:0;
          if(echo){
            const page=sceneDialog();
            const events=echo===3?bellAnswer:echo===6?paintAnswer:tracksAnswer;
            while(page.knocks<events.length&&echoTime>=events[page.knocks][0]){
              const [at,sound]=events[page.knocks++];
              if(!document.hidden&&echoTime-at<.4)G.sfx(sound);
            }
          }
          obj.userData.pool.material.opacity=(winter?.index>=10?.23:.16)*rekindle;
          const kf=G.P.stats.lostForest,lit=kf.child&&!kf.child.done?!!kf.child.lit:kf.step>0;
          const {flame,pool}=obj.userData;
          if(lit)lightAt(obj.position.x,obj.position.y+2.08,obj.position.z,chapter.seen?.farewell==='wick'?'#d5e6ff':'#ffbd79',(2.6+nightK*1.9)*rekindle,5.65);
          flame.visible=pool.visible=lit;
          const glow=chapter.seen?.farewell==='wick' ? .21 : .32;
          const lift=echo===3&&!G.gentle?Math.max(0,1-Math.abs(echoTime-1.04)*4,1-Math.abs(echoTime-1.66)*4,1-Math.abs(echoTime-2.28)*4):0;
          flame.material.opacity=inspect==='lamp' ? .12 : (glow+(G.gentle ? 0 : .018*Math.sin(t*4.3))+.23*lift)*rekindle;
        }
      }
    }
    WET.value += ((FL !== 2 ? (cl.intensity || 0) : 0) - WET.value) * Math.min(1, dt * .25);
    woodlandWet.value=WET.value;
    const vigilLights=FL===1&&G.P.stats.lostForest?.campaign;
    streetLight(t,vigilLights?nightK:0,G.gentle);
    if(vigilLights)stkMat.color.setRGB(2,1.21,.54);
    else stkMat.color.setRGB(1.5,1.6,2);
    stkMat.opacity = Math.min(1, nightK * cityK * (.75 + .55 * WET.value));
    stk.count = 0;
    // Attach what can be seen, tick or light from here; retire the rest.
    structs.focus(px, pz, scene.fog.far + 8, tgt.x, tgt.z, 50);
    for (const {o, m} of structs.shown()) {
      const ud = m.userData, ck = chunks && chunks.at(m.position.x, m.position.z);
      let visible = !ck || ck.d < scene.fog.far + 8;
      if (visible && speaker && o.type === 'car') {
        const radius2 = (5.5 * TS) ** 2;
        visible = (o.x - P.x) ** 2 + (o.y - P.y) ** 2 >= radius2 &&
          (o.x - speaker.x) ** 2 + (o.y - speaker.y) ** 2 >= radius2;
      } else if (visible && clearLens && !(orbit&&(o.type==='stall'||o.kind==='vend')) && LENS[o.type]) {
        const ox = o.x / TS - lensX, oz = o.y / TS - lensZ;
        if (ox * ox + oz * oz < 12) {
          const u = clamp((ox * rayX + oz * rayZ) / rayLen2);
          if (u < .78 && (rayX * u - ox) ** 2 + (rayZ * u - oz) ** 2 < LENS[o.type] ** 2) visible = false;
        }
      }
      m.visible = visible;
      if (visible && stkMat.opacity > .03 && o.type === 'lamppost' && o.city) reflectLamp(m.position);
      if (ck && !ck.vis) continue;
      const d2 = (m.position.x - tgt.x) ** 2 + (m.position.z - tgt.z) ** 2; if (d2 > 2500) continue; if (ud.tick) ud.tick(t, o); if (ud.light) { const L = ud.light(o, t); if (L) lightAt(m.position.x, m.position.y + L[2], m.position.z, L[0], L[1] * (0.3 + 0.7 * nightK), L[3]); } }
    uploadStreaks(stk.count * 16);
    if (!G.eclipseTerrain) {
      if (!G.streetPaused) {
        cityTime+=dt;
        if (cityTime>=nextPulse) { conditions=flow(G.clock);nextPulse=cityTime+1; }
        tickWalkers(dt); tickTraffic(dt);
      } else sigPrev=null;
      tickSignals(cityTime);
    }
    // Ordinary walking also uses a story camera. Only clear incidental
    // animals for directed shots. The story mare, hare and mounts have their own cast.
    quietAnimals=!!(G.animalScene||cu||G.burstCine||G.studio||
      (storyCamera&&storyCamera.id!=='walk'&&storyCamera.id!=='seq'));
    people(dt,t,storyCamera);
    // During the lift, last frame's wrist can be a whole hand away from the bell.
    waysidePost?.userData.wayside(chapter,t,G.gentle,P.name,chars.get(P)?.ch,inspect==='repair',rekindle);
    springAction(storyCamera);
    if(!railPerformance&&(storyCamera?.rail||storyCamera?.action==='rideEnd'))railPerformance=railAction(scene);
    railPerformance?.(storyCamera,mare,chars.get(P)?.ch,G.gentle,chars.get(elias)?.ch);
    if(storyCamera?.beams||storyCamera?.tar)ferryHands(storyCamera,chars.get(elias)?.ch);
    if(storyCamera||notebook?.root.visible||notebook?.splinter.visible||lace?.visible)shoreAction(storyCamera,chars.get(P)?.ch);
    if(!collegePerformance&&storyCamera?.performance)collegePerformance=collegeActions(scene);
    collegePerformance?.(storyCamera,chars.get(P)?.ch,chars.get(sen)?.ch,camera,gy,P,G.gentle);
    if(rest&&chars.has(P)){
      const sleeper=chars.get(P).ch;
      restPose(sleeper,rest,restFloor);
      restCover??=makeCover(scene);
      restCover(sleeper,rest,restFloor);
    }else if(restCover)restCover(null,null,0);
    // A story detour leaves the same paths and bridge underfoot.
    groundPeople(clearing.visible||handcart?.visible); creatures(dt, t,gateFilm||vigilFilm||tideFilm||mirrorFilm);
    // Keep the current sign sweep and TV image when motion is reduced.
    if (!G.gentle) CTIME.value += weatherDt;
    tickGlow(nightK, t);
    for(const [e,c] of beasts)if(c.outer.visible&&c.cr.glow&&e.kind){
      const p=c.outer.position;
      const heat=e.kind==='ember'&&e.state==='tell'&&!G.gentle?clamp(1-e.sh/.5):0;
      lightAt(p.x,p.y+c.cr.root.position.y+ (e.kind==='ember'?0:1),p.z,'#ff7828',4+heat*4,6);
    }
    if (!G.eclipseTerrain && G.stars && G.cops && G.cops.length) { let n = null, nd = 1e9; for (const c of G.cops) { const d = Math.hypot(c.x - G.P.x, c.y - G.P.y); if (d < nd) { nd = d; n = c; } } if (n && nd < 30 * TS) lightAt(n.x / TS, gy(n.x, n.y) + 2.2, n.y / TS, G.gentle ? '#7799ff' : Math.floor(t * 6) % 2 ? '#ff2a48' : '#2a6bff', 4 + nightK * 4, 9); }
    if (!quietAnimals && G.pet && (G.pet.kind === 'wisp' || G.pet.kind === 'whelp')) lightAt(G.pet.x / TS, gy(G.pet.x, G.pet.y) + 1, G.pet.y / TS, '#ff9646', 5 + nightK * 3, 11);
    if(woodland&&chapter.step===0){
      lightAt(SNARE[0]+.62,gy(SNARE[0]*TS,SNARE[1]*TS)+1.08,SNARE[1]-.22,'#76dfff',1.46,3.7);
    }
    if (!crossingNight && !P.dead && nightK > 0.2) { const fx = Math.sin(cam.yaw) * 1.8, fz = Math.cos(cam.yaw) * 1.8; lightAt(px + fx, py + 1.9, pz + fz, P.blade >= 2 ? '#8cb9ff' : '#a0acd2', 1.25 * nightK, 8); } // a soft fill from the camera side, high and off the body, so white hair never clips to a blown-out glow
    pU.uScale.value = R.domElement.height / (2 * Math.tan(camera.fov * Math.PI / 360));
    if(echoFronts?.[0].visible||echoFronts?.[1].visible||storyCamera?.id==='cine-counter')showEcho(storyCamera);
    effects(dt, t, nightK);
    // A quest giver can stand inside the destination beam. Keep the route
    // intact, but clear its world markers while framing a conversation.
    guidance.draw(t, G.started && !care.entry && !speaker && !cutRequest && G.cinePage===-1 && !G.windowLanding && storyCamera?.id!=='birch-wrist' && !G.birchSignal && !(chapter?.household?.slack&&chapter.household.escape==='outside'&&!chapter.away) && !inspect && !G.indoor && !G.studio && G.route ? G.route() : null, G.P, H);
    applyLights(px,py,pz);
    if((tideFilm||mirrorFilm)&&G.boss){
      // Borrow a harbour light to rake across the scales as Jun points.
      const key=lamps[0];
      key.position.copy(camera.position);
      key.position.x-=1.2;key.position.y+=.87;
      key.color.set(mirrorFilm?0xbddfff:0xffdfb9);key.intensity=mirrorFilm?3.3:4.4;key.distance=6;
    }
    if(storyCamera?.action==='ferry'){
      const key=lamps[0];
      key.position.set(472.83,1.27,218.085);
      key.color.set(0xffe6c9);key.intensity=1.17;key.distance=3.6;
    }
    if(storyCamera?.action==='rideEnd'){
      const key=lamps[0];
      key.position.set(px+.39,gy(P.x,P.y)+1.48,pz+.86);
      key.color.set(0xffdeb8);key.intensity=1.75;key.distance=3.65;
    }else if(storyCamera?.rail||storyCamera?.boarding){
      const key=lamps[0];
      key.position.copy(tgt);key.position.x+=storyCamera.meeting||storyCamera.boarding ? .65 : -1.26;key.position.y+=1.13;key.position.z+=1.2;
      key.color.set(0xffe1bf);key.intensity=3.1;key.distance=4.8;
    }
    if(storyCamera?.action==='porch'){
      // Warm sidelight picks out the flour and the edges of the gloves.
      const key=lamps[0];
      key.position.set(storyCamera.at.x+.46,gy(P.x,P.y)+.96,storyCamera.at.y+.6);
      key.color.set(0xffbd78);key.intensity=1.65;key.distance=2.4;
    }else if(storyCamera?.action==='homecoming'){
      // Rake the existing porch light across the step instead of washing
      // out the flour board and Elias's hair with the light above the door.
      const key=lamps[0],rim=lamps[1];
      const ground=gy(P.x,P.y);
      key.position.set(px+.43,ground+1.09,pz+.88);
      key.color.set(0xffddbb);key.intensity=3.6;key.distance=3.6;
      rim.position.set(px+1.26,ground+1.39,pz-.53);
      rim.color.set(0xffbe85);rim.intensity=1.28;rim.distance=2.7;
    }
    if(storyCamera?.bolt){
      // Borrow the room lights for the hearth and a thin strip of moonlight.
      const key=lamps[0],rim=lamps[1];
      const morning=storyCamera.id==='first-breakfast';
      key.position.set(px-1.03,py+1.03,pz+(morning?.84:-.78));
      key.color.set(0xffdbb8);key.intensity=4.2;key.distance=5;
      rim.position.set(px+.73,py+.95,pz+(morning?-.47:.27));
      rim.color.set(0x94c6ff);rim.intensity=3.1;rim.distance=3.4;
    }
    if(keepsake){
      // Reuse the same two light slots on both GPU paths. Otherwise the
      // lean phone path loses the key light when the character steps aside.
      const key=lamps[0],rim=lamps[1];
      const moon=storyCamera.memory==='moon';
      key.position.copy(look);key.position.x-=.55;key.position.y+=1.05;key.position.z+=.82;
      key.color.set(moon?0xc2d9ff:0xffdfb5);key.intensity=moon?3.9:3.15;key.distance=4.5;
      rim.position.copy(look);rim.position.x+=.96;rim.position.y+=.82;rim.position.z+=.56;
      rim.color.set(moon?0xffb679:0xc5dbff);rim.intensity=1.9;rim.distance=4;
    }
    // Isolate each speaking room from passers-by and outdoor props.
    // Keep the outdoor scene, save coordinates and orbit intact between pages.
    const castMember=registerView&&chars.get(G.cine);
    const mask=camera.layers.mask;
    if(castMember){
      const firing=G.cine.id==='vara',port=G.cine.id==='wren',glass=G.cine.id==='sable';
      if(!register&&!kilnRoom&&!charts&&!lensStudio){
        for(const light of [hemi,sun,...lamps])light.layers.enable(2);
      }
      const b=castMember.ch.root;
      framedSpeaker=frameRig(framedSpeaker,b);
      if(firing&&!kilnRoom){kilnRoom=firingRoom();scene.add(kilnRoom)}
      if(port&&!charts){charts=chartHouse();scene.add(charts)}
      if(glass&&!lensStudio){lensStudio=lensRoom();scene.add(lensStudio)}
      if(!glass&&!firing&&!port&&!register){register=makeRegister();scene.add(register)}
      const interior=glass?lensStudio:port?charts:firing?kilnRoom:register;
      interior.position.copy(b.position);
      // Outdoor lights are rebuilt every frame. Reuse their slots for a
      // warm key and cool window fill without compiling a new light count.
      hemi.color.set(0xbfc9e5);hemi.groundColor.set(0x766888);
      hemi.intensity=1.43;sun.intensity=.38;
      for(const lamp of lamps)lamp.intensity=0;
      const key=lamps[0],rim=lamps[1];
      const lens=Math.atan2(camera.position.x-b.position.x,camera.position.z-b.position.z);
      const along=Math.sin(lens),across=Math.cos(lens);
      key.position.set(b.position.x+along-.67*across,b.position.y+1.61,b.position.z+across+.67*along);
      key.color.set(0xffd7b4);key.intensity=glass?4.25:3.7;key.distance=6;
      rim.position.set(b.position.x-.42*along+.85*across,b.position.y+1.57,b.position.z-.42*across-.85*along);
      if(firing||port||glass)interior.rotation.y=lens;
      if(glass)interior.userData.pose(t,G.gentle,G.tagPage,pageT);
      if(port){
        const done=P.stats.nq?.done;
        charts.userData.pose(t,G.gentle,G.clock.night,G.junPage||!!done?.s22,
          !!done?.s23||G.junPage&&!!done?.s22);
      }
      rim.color.set(glass?0x87deff:port?0x76ffe4:firing?0xff8536:0x85aaff);rim.intensity=firing?3.8:2.55;rim.distance=5;
      if(G.brothPage&&!bowl)bowl=mountBowl(register);
      if(bowl)bowl(G.brothPage,pageT,G.gentle);
      if(G.measureScene&&!measure)measure=mountMeasure(register);
      measure?.(G.measureScene,b.position,camera.position,G.gentle?1:dt,P.stats.lostForest?.signature,P.name);
      interior.visible=true;
      camera.layers.set(2);
    }else if(framedSpeaker){
      framedSpeaker=frameRig(framedSpeaker,null);
    }
    if(G.watchman){
      watchBackdrop??=watchStudio();
      camera.layers.set(3);
      hemi.color.set(0xfff8ed);hemi.groundColor.set(0xc9bfc5);
      hemi.intensity=1.58;sun.intensity=.72;
      for(const light of lamps)light.intensity=0;
      const {x,z}=roadside.iven,y=gy(x*TS,z*TS);
      lamps[0].position.set(x+1.25,y+2.48,z+1.36);
      lamps[0].color.set(0xffede0);lamps[0].intensity=5.3;lamps[0].distance=6;
      lamps[1].position.set(x-1.14,y+1.7,z-.81);
      lamps[1].color.set(0xffede2);lamps[1].intensity=3.75;lamps[1].distance=5;
    }
    // The view is through the child's eyes. Keep the saved orbit, rig and
    // position intact even if the player was standing between lens and page.
    const observer=keepsake&&chars.get(P)?.ch?.root;
    const restoreObserver=observer?.visible;
    if(observer)observer.visible=false;
    try{
      if(G.meadowFrames===2){
        warmOpening();
        return;
      }
      if(!openingCompiled&&G.openingStage&&!G.started){
        openingCompiled=true;
        preparedForest=forestGroup.visible&&forestGroup.children.length>0;
        openingLayers=camera.layers.mask;
        return;
      }
      // On a restored save the clearing can arrive after the initial
      // shader pass. Give those new materials a separate link window.
      if(!preparedForest&&G.openingStage&&!G.started&&forestGroup.visible&&forestGroup.children.length){
        preparedForest=true;
        warmOpening(forestGroup);
        return;
      }
      if(!openingDrawn)performance.mark('realms:draw-start');
      MOONLIT.value=moonRim;SCENIC.value=scenicRim;
      try{
        if (post && post.on) post.render(scene, camera); else { R.setRenderTarget(null); R.render(scene, camera); }
      }finally{MOONLIT.value=SCENIC.value=0}
      if(!openingDrawn){
        performance.mark('realms:draw-ready');
        openingDrawn=true;
      }
    }finally{
      if(observer)observer.visible=restoreObserver;
      camera.layers.mask=mask;
      if(G.watchman){camera.zoom=1;camera.updateProjectionMatrix()}
      if(register)register.visible=false;
      if(kilnRoom)kilnRoom.visible=false;
      if(charts)charts.visible=false;
      if(lensStudio)lensStudio.visible=false;
    }
    if (sightScene.visible) { const ac = R.autoClear; R.autoClear = false; R.setRenderTarget(null); R.clearDepth(); R.render(sightScene, camera); R.autoClear = ac; } // drawn over everything: seen through walls
  }

  /* ---------- what the game asks of the renderer ---------- */
  // Read the rendered pose, including seats, slopes and indoor scale.
  api.projectHead=c=>{
    const root=c.ch.root,head=c.ch.bones['DEF-head'];
    if(!root.visible||!root.parent||!head)return false;
    V.setFromMatrixPosition(head.matrixWorld);
    V.y+=.43*root.scale.y;
    V.applyMatrix4(camera.matrixWorldInverse);
    if(V.z>-.2)return false;
    V.applyMatrix4(camera.projectionMatrix);
    c.tx=.5+.5*V.x;c.ty=.5-.5*V.y;
    return c.tx>0&&c.tx<1&&c.ty>0&&c.ty<1;
  };
  function toS(x, y, h = 0) { // world pixels (and a height in sprite pixels) to a spot on the text canvas
    const W = innerWidth * G.DPR, Hh = G.viewportHeight * G.DPR; V.set(x / TS, gy(x, y) + h * HK, y / TS).applyMatrix4(camera.matrixWorldInverse);
    if (V.z > -0.2) return [W / 2 + V.x * 1e5, Hh / 2 - V.y * 1e5];
    const dz = -V.z; V.applyMatrix4(camera.projectionMatrix); return [(V.x * 0.5 + 0.5) * W, (0.5 - V.y * 0.5) * Hh, dz];
  }
  function inView(x, y, m = 40) { if (Math.hypot(x / TS - tgt.x, y / TS - tgt.z) > 22) return false; const s = toS(x, y, 16), W = innerWidth * G.DPR, Hh = G.viewportHeight * G.DPR; return s[0] > -m * 2 && s[0] < W + m * 2 && s[1] > -m * 2 && s[1] < Hh + m * 4; }
  const rot = (ix, iy) => { const a = cam.held ?? stickFollow.heading ?? roomHeading ?? cam.yaw, c = Math.cos(a), s = Math.sin(a); return [ix * c + iy * s, -ix * s + iy * c]; }; // stick or keys, turned to follow the camera
  function pick(cx, cy) { // the ground under a point on the screen, in world pixels
    V.set(cx / innerWidth * 2 - 1, 1 - cy / G.viewportHeight * 2, 0.5).unproject(camera).sub(camera.position).normalize(); let y0 = gy(G.P.x, G.P.y), hx = 0, hz = 0;
    for (let k = 0; k < 3; k++) { if (V.y > -0.01) return [G.P.x, G.P.y]; const u = (y0 - camera.position.y) / V.y; hx = camera.position.x + V.x * u; hz = camera.position.z + V.z * u; y0 = Math.max(hRaw(hx, hz), WL); }
    return [hx * TS, hz * TS];
  }
  // portraits: the same 3D body, posed and lit in a tiny studio, painted onto a 2D canvas for the menus
  const pScene = new T.Scene(), pCam = new T.PerspectiveCamera(26, 96 / 124, 0.1, 20), pCache = new Map(); let pRT = null;
  { pScene.add(new T.HemisphereLight(0xffffff, 0x9aa4c8, 2.1)); const k = new T.DirectionalLight(0xfff4e0, 2.2); k.position.set(1.4, 2.6, 3); pScene.add(k); }
  // Height and distance for silhouettes that extend beyond the usual crop.
  // Use the resolved hair style so saved aliases get the same framing.
  const bustFrames = {
    high: [1.59, 1.68], afro: [1.545, 1.76], mohawk: [1.59,1.7], bun: [1.56,1.72], curly: [1.55,1.66],
    ponytail: [1.54, 1.5], long: [1.54, 1.5], bob: [1.54, 1.5],
    spiky: [1.49, 1.91, .07], twin: [1.44, 2.02, .14], wild: [1.55, 2.35, .13]
  };
  const classicFrame = [1.51, 1.5];
  function portrait(rawLook, o = {}) { // -> a canvas (cached). o.bust frames head and shoulders, o.yaw turns the body
    const W = o.hi ? 300 : 192, H = o.hi ? 388 : 248;
    const resolved=look3(rawLook || {},o.extra || {});
    const look=o.bust && rawLook!==G.P.look ? nonPlayerLook(resolved) : resolved;
    const av=look.avatar;
    if(rawLook===G.P.look)look.age??=G.openingStage?.age??heroAge(G.P.stats.lostForest);
    const yaw = o.yaw ?? .38;
    // Preserve exact turn angles: a front view is distinct from the default.
    // The six orders supply their own hair and coat in makeCharacter.
    const identity = av && !look.modern ? {...look,style:null,hair:null,coat:null,trim:null,eye:null,accent:null} : look;
    const key = JSON.stringify([identity, !!o.bust, !!o.hi, yaw]);
    let c = pCache.get(key);
    if (c) {
      pCache.delete(key);
      pCache.set(key, c);
      return c;
    }
    if (R.getContext().isContextLost()) return null;
    const ch = makeCharacter({...look,sword:false});
    const worldFade = CAMFADE.value, worldFadeB = CAMFADE_B.value, companionFade = COMPANION_FADE.value, worldHairTime = HAIR_T.value;
    ch.t = 0;
    for (let k = 0; k < 4; k++) animate(ch, .2, { speed: 0 });
    if(ch.mantle)armoryPose(ch);
    ch.root.rotation.y = yaw;
    const model = ch.root;
    pScene.add(model);
    model.updateMatrixWorld(true);
    if (o.bust) {
      const youth=(18-(look.age||18))/6;
      const [y, distance, depth = 0] = look.relation==='Ilsa' ? [1.67,2.06] : ch.mantle ? [(1.565-.143*youth)*ch.stature,(1.57+.31*youth)*ch.stature] : av ? [1.58-.13*youth,(av===2?2.37:av===5?1.69:1.51)+.29*youth] : Object.hasOwn(bustFrames, ch.hairStyle) ? bustFrames[ch.hairStyle] : classicFrame;
      // Wide locks sweep behind the head and shift sideways as it turns.
      const x = -depth * Math.sin(yaw);
      pCam.position.set(x, y + .02, distance);
      pCam.lookAt(x, y, 0);
    } else if (o.hi) { pCam.position.set(0, 1.07, av===2?4.95:4.48); pCam.lookAt(0, av===2?1.09:.99, 0); } else { pCam.position.set(0, 1.08, av===2?4.95:4.48); pCam.lookAt(0, av===2?1.09:.99, 0); } pCam.updateProjectionMatrix();
    if (!pRT || pRT.width !== W) { if (pRT) pRT.dispose(); pRT = new T.WebGLRenderTarget(W, H, { resolveDepthBuffer: false, samples: lean ? 0 : 4 }); } const prev = R.getRenderTarget(), col = new T.Color(), al = R.getClearAlpha(); R.getClearColor(col);
    let px;
    try {
      // Cached portraits share shaders with the live scene. Keep camera
      // occlusion and wind out of the studio, including during close-ups.
      CAMFADE.value = 0; CAMFADE_B.value = COMPANION_FADE.value = 0;
      HAIR_T.value = 0;
      R.setRenderTarget(pRT);
      R.setClearColor(0x000000, 0);
      R.clear();
      R.render(pScene, pCam);
      px = new Uint8Array(W * H * 4);
      R.readRenderTargetPixels(pRT, 0, 0, W, H, px);
    } finally {
      CAMFADE.value = worldFade; CAMFADE_B.value = worldFadeB; COMPANION_FADE.value = companionFade;
      HAIR_T.value = worldHairTime;
      pScene.remove(model);
      ch.dispose();
      R.setRenderTarget(prev);
      R.setClearColor(col, al);
    }
    c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, g = v => Math.round(255 * Math.pow(v / 255, 1 / 2.2));
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const s = ((H - 1 - j) * W + i) * 4, t = (j * W + i) * 4, a2 = px[s + 3]; d[t + 3] = a2; if (a2) { const k = 255 / a2; d[t] = g(Math.min(255, px[s] * k)); d[t + 1] = g(Math.min(255, px[s + 1] * k)); d[t + 2] = g(Math.min(255, px[s + 2] * k)); } }
    x.putImageData(im, 0, 0);
    {
      // Evict the coldest entry instead of losing every warm portrait at once.
      if (pCache.size >= 32) pCache.delete(pCache.keys().next().value);
      pCache.set(key, c);
    }
    return c;
  }
  // weapon icons for the hotbar: the real model, three-quarter view, lit in the portrait studio, with a thin dark rim (cached as image URLs)
  const iCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 30), iCache = new Map(), iBasis = new T.Matrix4().makeBasis(new T.Vector3(0, 0, 1), new T.Vector3(1, 0, 0), new T.Vector3(0, 1, 0)); let iRT = null;
  // how tall a city building stands, in tiles (for climbing); null until the kit has loaded
  // Cast only against this building's shell. Signs and the tallest antenna
  // in the bounding box are not the roof under the player's feet.
  const roofRay = new T.Raycaster(), roofHits = [];
  roofRay.ray.direction.set(0,-1,0);
  api.roofAt = (o,x,y) => {
    const root=props.get(o);
    if (!root) return undefined; // not streamed yet
    const shell=root.userData.city ? root.children[0] : root;
    shell.updateWorldMatrix(true,true);
    roofRay.ray.origin.set(x/TS,root.position.y+200,y/TS);
    roofHits.length=0;
    roofRay.intersectObject(shell,true,roofHits);
    const hit=roofHits.find(h=>h.point.y>root.position.y+.65 && h.face && h.face.normal.y>.2);
    const height=hit ? hit.point.y-gy(x,y) : null;
    roofHits.length=0;
    return height;
  };
  // Key by streamed mesh, since a temporary shell can be replaced while
  // the world object and the items on it remain the same.
  const roofCenters=new WeakMap();
  api.roofCenter = o => {
    const root=props.get(o);
    if(!root)return undefined;
    if(!roofCenters.has(root)){
      const [x,y,w,d]=o.rect;
      roofCenters.set(root,api.roofAt(o,(x+w/2)*TS,(y+d/2)*TS));
    }
    return roofCenters.get(root);
  };
  api.bldgH = o => { const p = o.model && CITY.ready && CITY.parts[o.model.replace('/', '')]; return p ? p.geo.boundingBox.max.y * (o.k || 1) : null; };
  api.wepIcon = (id, col = '#dfe9f5', named) => {
    const key = id + (named?.id||col); if (iCache.has(key)) return iCache.get(key);
    if (R.getContext().isContextLost()) return null;
    const g = weaponModel(id, col, named); if (!g) return null;
    const W = 192, H = 120, wrap = new T.Group(); wrap.add(g); g.quaternion.setFromRotationMatrix(iBasis); if (id === 'blade' || id === 'bat') g.rotateX(0);
    wrap.rotation.set(0.32, -0.62, id === 'blade' || id === 'bat' ? 0.62 : 0.1, 'YXZ'); pScene.add(wrap); wrap.updateMatrixWorld(true);
    const box = new T.Box3().setFromObject(wrap), c = box.getCenter(new T.Vector3()), sz = box.getSize(new T.Vector3()), asp = W / H, half = Math.max(sz.x / asp, sz.y) * 0.58;
    Object.assign(iCam, { left: -half * asp, right: half * asp, top: half, bottom: -half }); iCam.position.set(c.x, c.y, c.z + 10); iCam.lookAt(c); iCam.updateProjectionMatrix();
    iRT = iRT || new T.WebGLRenderTarget(W, H, { resolveDepthBuffer: false, samples: lean ? 0 : 4 }); const prev = R.getRenderTarget(), col0 = new T.Color(), al = R.getClearAlpha(); R.getClearColor(col0);
    R.setRenderTarget(iRT); R.setClearColor(0x000000, 0); R.clear(); R.render(pScene, iCam); const px = new Uint8Array(W * H * 4); R.readRenderTargetPixels(iRT, 0, 0, W, H, px); R.setRenderTarget(prev); R.setClearColor(col0, al);
    pScene.remove(wrap);
    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H; const x = cv2.getContext('2d'), im = x.createImageData(W, H), d = im.data, gm = v => Math.round(255 * Math.pow(v / 255, 1 / 2.2)), A = new Uint8Array(W * H);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const s = ((H - 1 - j) * W + i) * 4, t = (j * W + i) * 4, a2 = px[s + 3]; A[j * W + i] = a2; d[t + 3] = a2; if (a2) { const k = 255 / a2; d[t] = gm(Math.min(255, px[s] * k * 1.7 + 6)); d[t + 1] = gm(Math.min(255, px[s + 1] * k * 1.7 + 7)); d[t + 2] = gm(Math.min(255, px[s + 2] * k * 1.7 + 10)); } }
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const t = j * W + i; if (A[t] > 100) continue; let m = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const ii = i + a, jj = j + b; if (ii >= 0 && jj >= 0 && ii < W && jj < H && a * a + b * b <= 5) m = Math.max(m, A[jj * W + ii]); }
      if (m > 100) { const o = t * 4, k = A[t] / 255; d[o] = d[o] * k + 14 * (1 - k); d[o + 1] = d[o + 1] * k + 16 * (1 - k); d[o + 2] = d[o + 2] * k + 30 * (1 - k); d[o + 3] = Math.max(A[t], 230); } }
    x.putImageData(im, 0, 0); const url = cv2.toDataURL(); iCache.set(key, url); return url;
  };
  // While the loading screen owns input, yield between terrain batches.
  // Only expose the renderer after the entire floor is ready.
  if(G.openingStage){
    await openingFrame();
    let start=performance.now();
    performance.mark('realms:assembly-start');
    for(const stage of build()){
      G.terrainProgress(stage);
      if(performance.now()-start<12)continue;
      await new Promise(resolve=>setTimeout(resolve,0));
      start=performance.now();
    }
    performance.mark('realms:assembly-ready');
    await new Promise(resolve=>requestAnimationFrame(resolve));
  }
  return Object.assign(api, { portrait, render, toS, inView, rot, pick, cam, canvas: cv, scene, camera, renderer: R, chars, beasts, gy, caves: () => ({ cave, caveLid }), chunks: () => chunks, walkers: () => walkers });
}
