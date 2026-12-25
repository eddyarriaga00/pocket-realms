import * as charter from './eclipse/charters.js';
import {honours,earned,standing,concession,officeRank,saluteLine,houses,reputation,opinion,remember as rememberHouse,recollection,rumor,hearsThreat} from './eclipse/standing.js';
import {trackIndex,walkBack,listenAgain,railHare} from './eclipse/echoes.js';
import {bankAction,workBank,braid,bridgeMemory,cordHint} from './eclipse/reedbank.js';
import {outsidePull} from './eclipse/thread.js';
import {plankAction,plankNote,birdAt,turnBird,birdNotes,brokenRoad} from './eclipse/forest-secrets.js';
import {petCare,petOrder,signals,greetAnimal,supperMemory,familiarGreeting} from './eclipse/trail-life.js';
import {fieldChain,wildFoe,witnessLoss,retreat} from './eclipse/field-combat.js';
import {roadTraders,roadMemory,roadStops,roadFavors,favorAt,coastLetters,roadGreeting} from './eclipse/road-trade.js';
import {ARMOUR,armourIcon,wornArmour,wearArmour,afterArmour,protection} from './eclipse/armour.js';
import {recipeBook} from './eclipse/recipe-book.js';
import {slotWriter,protectedSlot} from './save-guard.js';
import {frontier,outposts,outlandHit,outlandClutter} from './eclipse/outlands.js';
import {groundPace,stanceGain,horseGait} from './locomotion.js';
import {movingShot,springShot,railShot} from './eclipse/director.js';
import {waitingMare} from './eclipse/settlement.js';
import {fixedSteps, arriveAtGate, keepLive, recordPosition} from './simulation.js';
import { bindHold } from './hold-input.js';
import { checkpoint, encodeFloor, decodeFloor, restoreProgress } from './checkpoint.js';
import {hillPace,crag,climbStep,onApron,rockHit} from './eclipse/ridge.js';
import {stepMaw} from './maw.js';
import {inStream} from './eclipse/ford.js';
import {nearbyVisits,visitNotes,visit} from './eclipse/evenings.js';
import {campusScene} from './eclipse/campus.js';
import {counterfoil,hallScene} from './eclipse/first-class.js';
import {entranceGrade} from './eclipse/exam.js';
import {settle} from './eclipse/settlement.js';
import {chapterDoor,findScene,roomNotes} from './eclipse/interiors.js';
import {archive} from './eclipse/archive.js';
import {tutorial} from './eclipse/tutorials.js';
import {termChapters,termCast} from './eclipse/term.js';
import {openHallPlan} from './eclipse/hall-plan.js';
import {forestBounds,wardBounds,storyMini,openSurvey} from './eclipse/atlas.js';
import {remember,tombstone,recordedSave} from './eclipse/memorial.js';
import {createHunt,cedarHit,mareEarned,ROAD} from './eclipse/hunt.js';
import {passage,awakening,memories,sealReady,SNARE} from './eclipse/passage.js';
import {heroAge,heroIcon,ageLabel} from './eclipse/growth.js';
import {stations as forestStations,available as winterAvailable,winterGoal,winterNotes,advanceWinter} from './eclipse/winter.js';
import {keepers,nearKeeper,meetKeeper,keeperNotes,guardReady,courier} from './eclipse/keepers.js';
import {openIntro} from './eclipse/intro.js';
import {supperPages,homeHint,postCall,bannerChoices,bannerMemory,cricketCall,cricketGreeting,lastEvening,KUMO_RAIL,followRide,underBridgeCover,chaseMarker,childGoal,homecoming,blanketPace,hunterPace,echoSeconds,CHILD,CHILD_BOUNDS,SCALE as CHILD_SCALE,GAMES as CHILD_GAMES,MARE} from './eclipse/childhood.js';
/* chapter boundaries by name, so a new beat never shifts them */
const CH2_AT=CHILD.findIndex(b=>b.kind==='card'&&b.n===2),CH3_AT=CHILD.findIndex(b=>b.kind==='card'&&b.n===3),GRAVES_AT=CHILD.findIndex(b=>b.graves);
import {trail,firstNight,forestScene,forestHit,forestQuery,wardClutter,clearingClutter,inClearing,objective,practice,inWard,chapterHours} from './eclipse/forest.js';
import { drawInterior } from './indoor-map.js';
import { storage } from './containers.js';
import { fieldKit, recoveryCount } from './field-kit.js';
import { droppable, streetFinds, trailFinds, dropSpot } from './ground-items.js';
import { objectHit, siteIndex } from './footprints.js';
import {kitbag} from './kitbag.js';
import { choice, VAULT, slotKey, BLADES, VERSION_LINE, SET, SET_DEF, saveSet, options } from './launch.js';
import { openAccount, openLobby, accountLabel, refreshAccountLabels } from './pocket.js';
import {cityWatch} from './watch.js';
import {dashboard} from './dashboard.js';
import {initRelay} from './relay.js';
import { drawBlocks, Footprints, fitPath, drawWard, directions, streetLabels } from './atlas.js';
import {restoredClock,civilTime,seasonOf,advanceStoryClock,solarTime,dark,sunrise,sunset} from './eclipse/calendar.js';
import { currentFront, frontAt, forecastHTML } from './forecast.js';
import { initEcho, drawThoughts, echoReply } from './echo.js';
import { travelMode, directMode, routeTolerance, etaSeconds, driveInput, advanceRoute, nextTurn } from './navigation.js';
/* PocketRealms v0.4 "Ashgrove": Floor 1, Frostmere, and Floor 2, Ashgrove, joined by the Ascent Gate.
   Gather, craft, keep your fire fed, survive the night, chain sword arts, fight the Hollow. Design numbers come from docs/RESEARCH.md. */
import { canvas, sprite, flip, silhouette, pixelize, avatar, HAIR_STYLES, HAIR_COLS, COAT_COLS, EYE_COLS, SCARF_COLS, SLIME, SLIME_PAL, SHADE, HARE, HARE_PAL, WOLF, WOLF_PAL, drawHollow,
  EMBER, EMBER_PAL, BOAR, BOAR_PAL, drawStag, makeCharred, EMBER_LEAVES,
  makePine, makeOak, makeClouds, makeRock, makeBush, makeWall, makeBed, makeGrave, icon, ITEM_NAMES, pline, boltPath, drawBolt } from './art.js';
import { clearOfProps, T, N, DEEP, WATER, GRASS, FOREST, SNOW, SHORE, STONE, FLOORS, genWorld, openingWorld, renderMinimap, solidTile, BIOME_NAMES } from './world.js';
import { Net } from './net.js';
import { initSocial } from './social.js';
import { initWork } from './work.js';
import { initRace } from './race.js';
import { initTune, PAINT } from './tune.js';
import { initWash } from './wash.js';
import { initWaypoints, WP_COL } from './waypoints.js';
import { initWish } from './wish.js';
import { initRelics } from './relics.js';
import { initHeist, HEIST_COL } from './heist.js';
import { initWorldBoss, WB_COL } from './worldboss.js';
import { initPass } from './pass.js';
import { initBeat } from './beat.js';
import { initSpire } from './spire.js';
import { initPuzzles } from './puzzles.js';
import { initStunts, RAMP } from './stunts.js';
import { initTags } from './tags.js';
import { initEats, DISHES } from './eats.js';
import { initLife } from './life.js';
import { initBrawl } from './brawl.js';
import { initCuts } from './cutscene.js';
import { openingRecord, bramMemory } from './prologue.js';
import { initSkills } from './skills.js';
import { initSkate } from './skate.js';
import { initBonds } from './bonds.js';
import { initConvo } from './convo.js';
import { initTexts } from './texts.js';
import { initShift } from './shift.js';
import { initHouseParty } from './hparty.js';
import { initGliders } from './gliders.js';
import { initShop } from './shop.js';
import { initMetro } from './metro.js';
import { initKonbini, KITEM } from './konbini.js';
import { initStocks } from './stocks.js';
import { initMoney } from './money.js';
import { initBus } from './bus.js';
import { initTaxi, CAB_BASE, CAB_RATE } from './taxi.js';
import { initFeed } from './feed.js';
import { initSubway } from './subway.js';
import { initHome } from './home.js';
import { initRooms } from './rooms.js';
import { initRescue } from './rescue.js';
import { initStreet } from './street.js';
import { initChests } from './chests.js';
import { initTrials, TT_COL } from './trials.js';
import { initElements, EL } from './elements.js';
import { initParty, heroLine } from './party.js';
import { initShards, SHARD_COL } from './shards.js';
import { initDaily } from './daily.js';
import { initFauna } from './fauna.js';
import { initCivic } from './civic.js';
import { initWanted } from './wanted.js';
import { initParkour } from './parkour.js';
import { initEmpire } from './empire.js';
import { initStyle } from './style.js';
import { initHoops } from './hoops.js';
import { initMono } from './mono.js';
import { initGuide } from './guide.js';
import { initWreck } from './wreck.js';
import { initFest } from './fest.js';
import { initRampage } from './rampage.js';
import { initWheel } from './wheel.js';
import { initGolf } from './golf.js';
import { initBalloon } from './balloon.js';
import { initStars } from './stars.js';
import { createAtlas, mapObjects, createRoutePlanner, findRoute, routeLen, icon as mapIcon, paintFog } from './map.js';
import { storyCue } from './eclipse/score.js';
import { unlock, sfx, music, setMuted, isMuted, setVolume, getVolume, babble, ambience, muffle, space, tension, engine, siren, rotor, beatStart, beatStop, beatClock, beatTap, radio, RADIO, radioNow } from './audio.js';

const $ = s => document.querySelector(s);
ITEM_NAMES.coin = 'Coin';
const cash = n => '$' + n;
const tradeMoney = n => inTale()?n+' mon':cash(n);
// line icons for the HUD and the phone (24 px grid, drawn in currentColor)
const ICO = {
  atk: '<path d="M20 4v3.5L10.5 17 7 13.5 16.5 4z"/><path d="M5 12.5l6.5 6.5M7.5 16.5 4 20"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  radio: '<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M7 8 17 3.5"/><circle cx="15.5" cy="14" r="2.6"/><path d="M6.5 12.5h3M6.5 15.5h3"/>',
  dash: '<path d="M3 8h6M2 12h7M3 16h6M12 6l6 6-6 6M16 6l6 6-6 6"/>', jump: '<path d="M12 17V5M7 10l5-5 5 5M5 20h14"/>', sprint: '<path d="M4 6l6 6-6 6M12 6l6 6-6 6"/>',
  burst: '<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>', phone: '<rect x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  stew: '<path d="M2 11h20a10 10 0 0 1-20 0Zm6 10h8M7 8c2-3-2-3 0-6m5 6c2-3-2-3 0-6m5 6c2-3-2-3 0-6"/>',
  spool: '<path d="M4 4h16v3H4zm0 13h16v3H4zM7 7v10M17 7v10M7 11l10-3M7 15l10-3m0 2 5 1"/>',
  shutter: '<path d="M4 20V10a8 8 0 0 1 16 0v10M2 21h20M4 10h16M12 3v17M7 15h2"/>',
  postMark: '<path d="m7 5 5-3 5 3v16H7zM7 9h6m-6 4h3m-3 4h5"/>',
  loopMark: '<path d="M15 9c-6-3-11 2-11 7 0 8 16 7 16-1 0-4-4-6-8-10-3-3 4-5 4 0 0 3-6 5-10 1M4 6 2 2m4 4 4-3"/>',
  map: '<path d="M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6zM9 4v14M15 6v14"/>', msg: '<path d="M4 5.5h16v11H10l-5 4v-4H4z"/><path d="M8 10h8M8 13h5"/>',
  bag: '<path d="M6 9a6 6 0 0 1 12 0v11.5H6z"/><path d="M9.5 9V6.5a2.5 2.5 0 0 1 5 0V9M9 14h6"/>', set: '<path d="M4 6.5h9M17 6.5h3M4 12h3M11 12h9M4 17.5h11M19 17.5h1"/><circle cx="15" cy="6.5" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  quest: '<path d="M10 6.5h10M10 12h10M10 17.5h10M3.5 6.5l1.5 1.5 2.5-2.5M3.5 12l1.5 1.5 2.5-2.5M3.5 17.5 5 19l2.5-2.5"/>', chat: '<path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L4 20l1.3-4.3a8 8 0 1 1 15.2-4.2z"/>',
  friends: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0M15.5 5a3.5 3.5 0 0 1 0 7M17.5 14.5A6 6 0 0 1 21 20"/>', build: '<path d="M3 21h18M5 21v-9.5L12 5l7 6.5V21M10 21v-5.5h4V21"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', skill: '<path d="M12 3l2.2 6.3L20.5 12l-6.3 2.2L12 21l-2.2-6.8L3.5 12l6.3-2.7z"/>',
  craft: '<path d="M14.5 3.5a5 5 0 0 0-4.4 7.1L3.5 17.2l3.3 3.3 6.6-6.6a5 5 0 0 0 7.1-4.4l-3 1.5-2.5-2.5z"/>', cup: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4.5M16 6h3a3 3 0 0 1-3 4.5M12 13v4M8 20.5h8"/>',
  gps: '<path d="M12 2.5 19.5 20 12 16l-7.5 4z"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 15l2.2 2.2 4.8-4.8"/>', flag: '<path d="M5.5 21V3.5M5.5 4.5h12.5l-2.5 4 2.5 4H5.5"/><path d="M9.5 4.5v8M13.5 4.5v8" stroke-dasharray="2 2"/>', paw: '<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6" r="1.8"/><circle cx="15.5" cy="6.5" r="1.8"/><circle cx="18.5" cy="10.5" r="1.8"/><path d="M8.5 17c0-3 2-5.5 4.5-5.5s4.5 2.5 4.5 5c0 2-1.6 3-3 3-1.2 0-1.5-.7-2.5-.7s-1.4.7-2.4.7C9.6 19.5 8.5 18.6 8.5 17z"/>',
  school: '<path d="M2.5 9 12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v5c1.5 1.5 3.5 2.2 5.5 2.2s4-.7 5.5-2.2v-5M20 9.8V15"/>', book: '<path d="M4 5.5c2.5-1 5.5-1 8 .8 2.5-1.8 5.5-1.8 8-.8v13c-2.5-1-5.5-1-8 .8-2.5-1.8-5.5-1.8-8-.8z"/><path d="M12 6.3v13.5"/>',
  cross: '<path d="M9.5 3.5h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>', badge: '<path d="M12 2.5 19 5v6.5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V5z"/><path d="m12 8 1.2 2.4 2.6.4-1.9 1.8.5 2.6-2.4-1.3-2.4 1.3.5-2.6-1.9-1.8 2.6-.4z"/>', work: '<rect x="3.5" y="7.5" width="17" height="12" rx="2.5"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17"/>',
  cam: '<path d="M4 8h3.5l2-3h5l2 3H20v11.5H4z"/><circle cx="12" cy="13.5" r="3.5"/>', snd: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4zM16 10l4 4M20 10l-4 4"/>', talk: '<path d="M20.5 11.5a8 8 0 0 1-11.7 7.1L4 20l1.3-4.3a8 8 0 1 1 15.2-4.2z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
  door: '<path d="M5 21V4.5L14 3v18M14 5h5v16M3 21h18M11 12.5v.01"/>', key: '<circle cx="7.5" cy="15.5" r="4"/><path d="M10.5 12.5 20 3M16 7l3 3M14 9l2 2"/>',
  hand: '<path d="M8 12V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v7M14 10.5V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-.5a6 6 0 0 1-5-2.7L3 15a1.6 1.6 0 0 1 2.6-1.8L8 15.5"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>', hook: '<path d="M12 3v11a4 4 0 0 1-8 0v-2l3 2M12 3h4"/>', moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  pause: '<path d="M8.5 5v14M15.5 5v14" stroke-width="3"/>', eye: '<path d="M2.5 12s3.6-6 9.5-6 9.5 6 9.5 6-3.6 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>', seat: '<path d="M4 20v-5h7v-4h9v9M4 15h16"/><circle cx="8" cy="7" r="2.2"/>', wind: '<path d="M3 9h10.5a2.5 2.5 0 1 0-2.4-3.2M3 13.5h15a2.8 2.8 0 1 1-2.7 3.6M3 18h7"/>', shield: '<path d="M12 3l7.5 2.8v5.4c0 4.6-3.1 8-7.5 9.8-4.4-1.8-7.5-5.2-7.5-9.8V5.8z"/>', ring: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/>', hush: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/>',
  flame: '<path d="M12 21.5a6.5 6.5 0 0 0 6.5-6.5c0-4.5-3.5-6.5-4.5-11-2.5 2-3.5 4.5-3.5 6.5-1-.8-2-2-2.3-3.5C6.5 9.5 5.5 12 5.5 15a6.5 6.5 0 0 0 6.5 6.5z"/>',
  pen: '<path d="M4 20h4L19.5 8.5l-4-4L4 16zM13.5 6.5l4 4"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  gate: '<path d="M5 21V9a7 7 0 0 1 14 0v12M3 21h18M12 17V9M9 12l3-3 3 3"/>', job: '<path d="M9 3.5h6v3H9zM7 5H5v16h14V5h-2M8.5 11.5h7M8.5 15.5h5"/>',
  store: '<path d="M5 8h14l-1.2 13H6.2zM9 8V6a3 3 0 0 1 6 0v2"/>', bed: '<path d="M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3h-7v6M7 11.5h.01"/>',
  agency: '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V4.5h6V7M3 13h18M12 12v2"/>', box: '<path d="M3.5 8 12 3.5 20.5 8v8.5L12 21l-8.5-4.5zM3.5 8 12 12.5 20.5 8M12 12.5V21"/>',
  heist: '<path d="M3 13.5h12.5V7H3zM15.5 9.5H19l2 3v1h-5.5"/><circle cx="7" cy="16.5" r="2"/><circle cx="17.5" cy="16.5" r="2"/><path d="M7.5 10.2h3.5"/>',
  lap: '<rect x="4" y="5" width="16" height="11" rx="1.8"/><path d="M2 19.5h20"/><path d="M8 12.5l2.5-2.5 2 1.8L16 8"/>',
  feed: '<path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  cab: '<path d="M5 16V11.5l2-5h10l2 5V16"/><path d="M3.5 16h17v2.5h-17z"/><circle cx="7.5" cy="18.5" r="1.6"/><circle cx="16.5" cy="18.5" r="1.6"/><path d="M10 6.5V4.5h4v2"/><path d="M7 11.5h10"/>',
  beat: '<path d="M9 18V5.5l11-2.5v12.5"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="15.5" r="2.5"/><path d="M9 9.5l11-2.5"/>',
  spire: '<path d="M12 2.5 15 8v13.5H9V8z"/><path d="M9 13h6M9 17h6M6 21.5h12M12 2.5v3"/>',
  pass: '<path d="M3.5 7.5a2 2 0 0 0 2-2h13a2 2 0 0 0 2 2v3a1.5 1.5 0 0 0 0 3v3a2 2 0 0 0-2 2h-13a2 2 0 0 0-2-2v-3a1.5 1.5 0 0 0 0-3z"/><path d="M12 8.5l1.1 2.3 2.4.3-1.8 1.6.5 2.4-2.2-1.2-2.2 1.2.5-2.4-1.8-1.6 2.4-.3z"/>',
  relic: '<path d="M12 2.5 19 7v10l-7 4.5L5 17V7z"/><path d="M12 2.5V12m0 0 7-5m-7 5-7-5m7 5v9.5"/>',
  wish: '<path d="M14.5 3l1.5 3.3 3.6.4-2.7 2.4.8 3.5-3.2-1.8-3.2 1.8.8-3.5-2.7-2.4 3.6-.4z"/><path d="M3 21l6.5-6.5M7 21l3-3M3 17l3-3"/>',
  leaf: '<path d="M12 21v-8M12 13c0-4.5 3-8 8.5-8 0 5.5-3.5 8.5-8.5 8M12 15c0-3.5-2.5-6-7.5-6 0 4.5 3 6.5 7.5 6"/>', star: '<path d="M12 3.5l2.6 5.6 6 .7-4.5 4.1 1.2 6-5.3-3-5.3 3 1.2-6L3.4 9.8l6-.7z"/>',
  car: '<path d="M3 15.5V12l2.4-4.5h9.2L18.5 11l2.5 1.2v3.3"/><path d="M3 15.5h18M6.5 11.2h11.5"/><circle cx="7" cy="16.4" r="1.9"/><circle cx="17" cy="16.4" r="1.9"/>',
  cart: '<path d="M3 4h2.5l2 11h10l2-8H7"/><circle cx="9.5" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>', glider: '<path d="M3 11c3-6 15-6 18 0-3-1.5-5-1.5-6 0-1.5-1.5-4.5-1.5-6 0-1-1.5-3-1.5-6 0Z"/><path d="M9 11l3 8 3-8"/>', sword: '<path d="M20 4l-9 9M20 4h-4.5M20 4v4.5M11 13l-3 3M6.5 14.5l3 3M5 19l2.5-2.5"/>', find: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  ride: '<path d="M4 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M14 17a3 3 0 1 0 6 0 3 3 0 1 0-6 0M7 17l4-7h5l1 7M11 10 9 6H6"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>',
};
const svgI = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[k] || ICO.hand}</svg>`;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pick = a => a[(Math.random() * a.length) | 0];
const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/* ---------- screen ---------- */
// the world is drawn in 3D (js/r3d)
let caveSeen = false, caveOut = 0, r3 = null;
const ui = $('#ui'), ux = ui.getContext('2d');
let S = 2, VW = 200, VH = 400, DPR = 1;
// An installed Duo can exclude the home-indicator strip from both innerHeight
// and dvh. Only bridge a small discrepancy on a full-width installed surface.
// Browser chrome, multitasking, zoom and the keyboard must keep their own size.
const standaloneDisplay=matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
function measureGameHeight(){
  const h=innerHeight, w=innerWidth, vv=window.visualViewport;
  if(!(navigator.standalone||standaloneDisplay.matches)||!w||!h||
     (vv && (Math.abs(vv.scale-1)>.01 || vv.height<h-48)))return h;
  const sw=screen.width, sh=screen.height;
  const full=Math.abs(sw-w)<=1?sh:Math.abs(sh-w)<=1?sw:0;
  return full>h && full-h<=Math.min(48,h*.1)?full:h;
}
let gameHeight=measureGameHeight();
function resize() {
  const w = innerWidth, h = gameHeight=measureGameHeight();
  S = Math.max(2, Math.round(Math.min(w, h * 0.62) / 195));
  VW = Math.ceil(w / S); VH = Math.ceil(h / S);
  DPR = Math.min(2, devicePixelRatio || 1);
  if (ui.width !== Math.floor(w * DPR)) ui.width = Math.floor(w * DPR);
  if (ui.height !== Math.floor(h * DPR)) ui.height = Math.floor(h * DPR); ui.style.width = w + 'px'; ui.style.height = h + 'px';
  // iPhone Safari keeps "100%" at the small, toolbar-showing height; size the page and its layers to the real one instead
  document.documentElement.style.setProperty('--window-h', h + 'px');
}
// Keep the CSS viewport current while Safari animates its chrome. Resize
// both backing stores together only when the viewport settles.
let viewportTimer;
/* iOS reports the old height for a moment after a rotation or an unfold: look again once it has settled */
for (const ev of ['orientationchange', 'pageshow']) addEventListener(ev, () => { for (const ms of [250, 700, 1500]) setTimeout(() => dispatchEvent(new Event('resize')), ms); });
addEventListener('resize', () => {
  clearTimeout(viewportTimer);
  if (!innerWidth || !innerHeight) return;
  gameHeight=measureGameHeight();
  document.documentElement.style.setProperty('--window-h', gameHeight + 'px');
  viewportTimer = setTimeout(() => {
    if (!innerWidth || !innerHeight) return;
    resize();
    dispatchEvent(new Event('realmsviewport'));
  }, 120);
});
resize();
{ // Safari's toolbar sliding away, a rotation, or coming back to the tab can change the height without a plain resize: check again
  let lastH = innerHeight, lastW = innerWidth; const kick = () => { if (innerHeight !== lastH || innerWidth !== lastW || measureGameHeight() !== gameHeight) { lastH = innerHeight; lastW = innerWidth; dispatchEvent(new Event('resize')); } };
  if (window.visualViewport) visualViewport.addEventListener('resize', kick);
  addEventListener('orientationchange', () => { for (const ms of [100, 350, 800]) setTimeout(kick, ms); });
  addEventListener('pageshow', kick); document.addEventListener('visibilitychange', () => setTimeout(kick, 200)); setInterval(kick, 1000); }

/* ---------- world and art ---------- */
// the floor you are on comes from the save (or ?floor=2 for testing), and the world is rebuilt when you take the gate
const journey = await choice;
const SLOT = journey.slot, SAVE_KEY = slotKey(SLOT);
const sessionKey = SAVE_KEY + '.active';
markSession(true);
function markSession(active) {
  try {
    if (active) sessionStorage.setItem(sessionKey, String(Date.now()));
    else sessionStorage.removeItem(sessionKey);
  } catch {}
}
try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch {}
let FLOOR = (() => {
  try {
    const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');
    if(!s || (s.stats?.lostForest?.campaign&&!s.stats.lostForest.done&&!s.stats.lostForest.away))return 1;
    const q=+new URLSearchParams(location.search).get('floor');
    return FLOORS[q]?q:FLOORS[s.floor]?s.floor:1;
  }catch{return 1;}
})();
// 1–19% belongs to world generation. The renderer takes over at 20%.
async function showTerrain(stage){
  const fill=$('#bootFill'),bar=fill.parentElement;
  if(!$('#boot').classList.contains('failed')&&stage>Number(bar.getAttribute('aria-valuenow'))){
    fill.style.width=stage+'%';
    bar.setAttribute('aria-valuenow',String(stage));
    $('#bootPct').textContent=stage+'%';
    $('#bootMsg').textContent=stage<8?'Shaping the land':stage<13?'Tracing roads':'Growing the forest';
  }
  if(globalThis.scheduler?.yield)await globalThis.scheduler.yield();
  else await new Promise(resolve=>setTimeout(resolve,0));
}
let world = await openingWorld(FLOORS[FLOOR].seed,FLOOR,showTerrain);
await showTerrain(19);
let miniBase = renderMinimap(world);
const ART = {
  pine: [0, 1, 2, 3].map(v => [makePine(false, v), makePine(false, v, 1)]), pineSnow: [0, 1, 2, 3].map(v => [makePine(true, v), makePine(true, v, 1)]),
  oak: [0, 1].map(v => [makeOak(v), makeOak(v, 1)]), clouds: makeClouds(128),
  rock: makeRock(false), rockSnow: makeRock(true), ore: makeRock(true, true), bush: makeBush(true), bushBare: makeBush(false),
  slime: sprite(SLIME, SLIME_PAL), shade: sprite(SHADE, { e: '#e9fffb' }), hare: sprite(HARE, HARE_PAL), wolf: WOLF.map(w => sprite(w, WOLF_PAL)),
  wall: makeWall(), ...makePieces(makeWall()), bed: makeBed(), grave: makeGrave(),
  charred: [0, 1].map(v => [makeCharred(v), makeCharred(v, 1)]), emberOak: [0, 1].map(v => [makeOak(v, 0, EMBER_LEAVES), makeOak(v, 1, EMBER_LEAVES)]),
  basalt: makeRock(false, false, true), cinderite: makeRock(false, true, true), emberBush: makeBush(true, true), emberBushBare: makeBush(false, true),
  ember: sprite(EMBER, EMBER_PAL), boar: BOAR.map(b => sprite(b, BOAR_PAL)),
};
ART.boarL = ART.boar.map(flip); ART.emberHit = silhouette(ART.ember); ART.boarHit = ART.boar.map(b => silhouette(b)); ART.boarLHit = ART.boarL.map(b => silhouette(b));
ART.hareL = flip(ART.hare); ART.wolfL = ART.wolf.map(flip);
for (const k of ['slime', 'shade', 'hare', 'hareL']) ART[k + 'Hit'] = silhouette(ART[k]);
ART.wolfHit = ART.wolf.map(w => silhouette(w)); ART.wolfLHit = ART.wolfL.map(w => silhouette(w));
ART.coinIcon = icon('coin');
ART.stump = (() => { const c = canvas(7, 4), x = c.getContext('2d'); x.fillStyle = '#3c271a'; x.fillRect(0, 1, 7, 3); x.fillStyle = '#b08a5a'; x.fillRect(1, 0, 5, 2); x.fillStyle = '#8a6440'; x.fillRect(3, 0, 1, 1); return c; })();

/* ---------- data ---------- */
const ITEMS = Object.keys(ITEM_NAMES);
const MATERIALS = ['wood', 'stone', 'iron', 'berry', 'meat', 'cooked', 'hide', 'gel', 'essence', 'ember', 'cinder', 'pepper', 'fish', 'cfish'];
const SELL = { wood: 1, stone: 1, berry: 1, meat: 2, cooked: 3, hide: 3, gel: 2, iron: 6, essence: 8, ember: 4, cinder: 9, pepper: 2, fish: 3, cfish: 5, tonic: 6 }; // what a trader pays for one
const BLADE_DMG = [0, 2, 3, 4, 5, 7];
const fieldArmour=ARMOUR.map(piece=>({...piece, section:'armour',
  once:()=>P.stats.armour?.[piece.id]===true}));
const RECIPES = [
  ...fieldArmour,
  { id: 'fire', section: 'camp', kit:'fire', name: 'Campfire', note: 'Warmth and light. Keep it fed with wood. Shades and wolves stay out of its light.', cost: { wood: 6, stone: 3 } },
  { id: 'pick', section: 'tools', name: 'Stone Pick', note: 'Mine the orange-speckled iron rocks in the crags.', cost: { wood: 4, stone: 5 }, once: () => P.pick },
  { id: 'bandage', section: 'provisions', kit:'bandage', name: 'Bandage', note: 'Store in your backpack. Use one to recover up to 40 HP.', cost: { berry: 2, gel: 2 } },
  { id: 'hidewrap', section: 'provisions', name:'Hide splint', kit:'bandage', note:'Bind two wooden stays with strips of hide. Packs as one bandage for up to 40 HP.', cost:{wood:2,hide:1} },
  { id: 'tonic', section: 'provisions', output:['tonic',1], name: 'Red Tonic', note: 'Brew one flask. Drink it from your backpack to recover 50 HP.', cost: { berry: 4, gel: 3 } },
  { id: 'grillfish', section: 'provisions', requirement: 'Stand beside a lit campfire.', name:'Grilled fish', note:'Grill a fresh catch over a lit campfire. Eat it from your backpack.', cost:{fish:1}, output:['cfish',1], need:atCookingFire, cooking:true },
  { id: 'roastmeat', section: 'provisions', requirement: 'Stand beside a lit campfire.', name:'Campfire roast', note:'Roast a cut of meat over the coals. Pack it for the road.', cost:{meat:1}, output:['cooked',1], need:atCookingFire, cooking:true },
  { id: 'jerky', section: 'provisions', output:['cooked',3], name: 'Trail Jerky', note: 'Cures three cuts of meat without a fire. Counts as cooked meat.', cost: { meat: 3, pepper: 1 } },
  { id: 'rod', section: 'tools', name: 'Fishing Rod', note: 'Stand still at the water’s edge and cast. Fish grill well on a fire.', cost: { wood: 5, hide: 1 }, once: () => P.inv.rod > 0 },
  { id: 'wall', section: 'camp', kit:'wall', name: 'Wooden Wall', note: 'Pack a wall, then choose where to place it. Foes can’t pass.', cost: { wood: 3 } },
  { id: 'bed', section: 'camp', kit:'bed', name: 'Bedroll', note: 'Choose a campsite later. A placed bedroll sets your wake-up point.', cost: { hide: 3, wood: 4 } },
  { id: 'blade2', section: 'forge', name: 'Spark Blade', note: 'Sword damage 3. Brighter light at night.', cost: { stone: 10, essence: 5 }, once: () => P.blade >= 2 },
  { id: 'blade3', section: 'forge', name: 'Iron Blade', note: 'Sword damage 4.', cost: { iron: 6, wood: 4 }, once: () => P.blade >= 3 },
  { id: 'cloak', section: 'forge', name: 'Storm Cloak', note: 'Lose warmth at half speed; the storm charges faster.', cost: { hide: 4, gel: 6, essence: 6 }, once: () => P.cloak },
  { id: 'blade4', section: 'forge', requirement: 'Forge the Iron Blade first.', name: 'Stormglass Blade', note: 'Damage 5; storm chains 2 more foes. Needs the Hollow’s charm.', cost: { lantern: 1, essence: 12, iron: 4 }, once: () => P.blade >= 4, need: () => P.blade >= 3 },
  { id: 'plate', section: 'forge', requirement: 'Reach the cinder lands first.', name: 'Cinderplate', note: 'Floor 2 armour: +30 max HP, and the Stag’s burning ground can’t hurt you.', cost: { cinder: 5, hide: 4, iron: 2 }, once: () => P.plate, need: () => P.maxFloor >= 2 },
  { id: 'hone1', section: 'forge', requirement: 'Forge the Spark Blade first.', name: 'Hone the edge I', note: '+1 sword damage, for good. It stays when you forge a new blade.', cost: { coin: 30, stone: 6 }, once: () => (P.stats.hone || 0) >= 1, need: () => P.blade >= 2 },
  { id: 'hone2', section: 'forge', requirement: 'Finish the first honing first.', name: 'Hone the edge II', note: '+1 more sword damage.', cost: { coin: 70, iron: 5, essence: 4 }, once: () => (P.stats.hone || 0) >= 2, need: () => (P.stats.hone || 0) >= 1 },
  { id: 'hone3', section: 'forge', requirement: 'Finish the second honing first.', name: 'Hone the edge III', note: '+1 more sword damage. The edge sings.', cost: { coin: 140, iron: 8, essence: 10 }, once: () => (P.stats.hone || 0) >= 3, need: () => (P.stats.hone || 0) >= 2 },
  { id: 'blade5', section: 'forge', requirement: 'Reach the cinder lands and forge the Stormglass Blade.', name: 'Emberbrand', note: 'Damage 7; a flame-edged blade that lights the dark. Needs the Cinder Stag’s antler.', cost: { antler: 1, cinder: 6, ember: 8 }, once: () => P.blade >= 5, need: () => P.blade >= 4 && P.maxFloor >= 2 },
];
const QUESTS = [
  { text: 'Clear 3 static slimes', goal: 3, prog: () => (P.stats.k || {}).slime || 0, xp: 15, tip: 'Leave the city lights behind. Follow the arrow to a slime and tap ⚔ up close.', target: 'slime' },
  { text: 'Get behind the wheel', goal: 1, prog: () => P.stats.drives || 0, xp: 20, tip: 'Approach a parked car and tap Drive. Brake before you tap Exit.', target: 'car' },
  { text: 'Make your first campfire', goal: 1, prog: () => P.stats.fires, xp: 25, tip: 'Gather 6 wood and 3 stone. Open Backpack → Craft and choose Campfire.' },
  { text: 'Catch a snow hare', goal: 1, prog: () => P.stats.hares, xp: 25, tip: 'Search open meadows during daylight. Keep the meat for your first meal.', target: 'hare' },
  { text: 'Eat a hot meal', goal: 1, prog: () => P.stats.ateCooked, xp: 25, tip: 'Take raw meat to the fire. Tap Cook, then Eat while you’re nearby.', target: 'fire' },
  { text: 'Reach your first dawn', goal: 1, prog: () => P.stats.nights, xp: 50, tip: 'Carry spare wood to feed the fire. Stay near its glow until morning.', target: 'fire' },
  { text: 'Craft a mining pick', goal: 1, prog: () => P.pick ? 1 : 0, xp: 30, tip: 'Open Backpack → Craft. A Stone Pick takes 4 wood and 5 stone.' },
  { text: 'Collect 3 iron', goal: 3, prog: () => P.stats.got.iron || 0, xp: 40, tip: 'Follow the arrow to the grey crags. Look for orange flecks in the rocks.', target: 'ore' },
  { text: 'Make an Iron Blade', goal: 1, prog: () => P.blade >= 3 ? 1 : 0, xp: 50, tip: 'Keep gathering until you have 6 iron and 4 wood. Find Iron Blade under Craft.' },
  { text: 'Answer the shrine bell', goal: 1, prog: () => P.bossKills, xp: 120, tip: 'Ring the bell, then leave the safe zone to face the Hollow.', target: 'bell' },
  { text: 'Unlock Stormglass', goal: 1, prog: () => P.blade >= 4 ? 1 : 0, xp: 100, tip: 'Save the Hollow’s charm. Craft Stormglass with it, 12 essence and 4 iron.' },
  { text: 'Cross to Cinderfall', goal: 1, prog: () => P.maxFloor >= 2 ? 1 : 0, xp: 80, tip: 'Return to the stone arch at the shrine. Choose Floor 2 at the Ascent Gate.', target: 'gate' },
  { text: 'Clear 3 ember sprites', goal: 3, prog: () => P.stats.embers, xp: 60, tip: 'Look for moving sparks around Ashgrove. Save the motes they leave behind.', target: 'ember' },
  { text: 'Find 3 cinderite', goal: 3, prog: () => P.stats.got.cinder || 0, xp: 60, tip: 'Head for the black crags and mine the rocks streaked with red.', target: 'cinder' },
  { text: 'Make Cinderplate', goal: 1, prog: () => P.plate ? 1 : 0, xp: 60, tip: 'In Craft, combine 5 cinderite, 4 hide and 2 iron. Keep the plate for the Stag.' },
  { text: 'Defeat the Cinder Stag', goal: 1, prog: () => P.stats.stags, xp: 200, tip: 'Ring the Ember Bell on Floor 2. Watch for the expanding rings and dash clear.', target: 'bell' },
  { text: 'Complete Emberbrand', goal: 1, prog: () => P.blade >= 5 ? 1 : 0, xp: 150, tip: 'With Stormglass ready, take the Stag’s antler, 6 cinderite and 8 ember to Craft.' },
];
const FEATS = [
  ['biz1', 'Open for business', 'Buy your first business in the Empire app', () => Object.keys((P.stats.emp || {}).own || {}).length >= 1],
  ['biz5', 'Tycoon', 'Own 5 businesses', () => Object.keys((P.stats.emp || {}).own || {}).length >= 5],
  ['bizAll', 'Island mogul', 'Own all 15 businesses', () => Object.keys((P.stats.emp || {}).own || {}).length >= 15],
  ['zone1', 'New management', 'Take a town from its crew', () => Object.keys((P.stats.zones || {}).own || {}).length >= 1],
  ['zoneAll', 'Ruler of the island', 'Hold all four towns', () => Object.keys((P.stats.zones || {}).own || {}).length >= 4],
  ['dive1', 'Leap of faith', 'Skydive from the helicopter', () => ((P.stats.dive || {}).n || 0) >= 1],
  ['diveBull', 'Dead centre', 'Land a skydive on the bullseye', () => ((P.stats.dive || {}).bull || 0) >= 1],
  ['hoops7', 'Sharpshooter', 'Score 7 of 10 at a basketball court', () => ((P.stats.hoops || {}).best || 0) >= 7],
  ['hoops10', 'Nothing but net', 'Score a perfect 10 at a basketball court', () => ((P.stats.hoops || {}).best || 0) >= 10],
  ['style2k', 'Show-off', 'Bank a 2,000 point style run in a car', () => ((P.stats.style || {}).best || 0) >= 2000],
  ['miss25', 'Paint trader', 'Pull off 25 near misses in traffic', () => ((P.stats.style || {}).miss || 0) >= 25],
  ['airtaxi', 'Captain', 'Finish 3 air taxi shifts', () => ((((P.stats.work || {}).done) || {}).air || 0) >= 3],
  ['trial', 'Delver', 'Clear a trial', () => (P.stats.trials || 0) >= 1],
  ['duel', 'Duelist', 'Win a duel against a wanderer', () => (P.stats.duels || 0) >= 1],
  ['friends5', 'Social butterfly', 'Make 5 friends', () => Object.keys((P.stats.soc || {}).fr || {}).length >= 5],
  ['crew', 'Crewmate', 'Join or found a crew', () => !!(P.stats.soc || {}).crew],
  ['rift', 'Rift walker', 'Clear the Undercity Rift', () => (P.stats.rifts || 0) >= 1],
  ['rift3', 'Nightmare walker', 'Clear the Rift on Nightmare', () => !!P.stats.nightmare],
  ['armed', 'Lock and load', 'Buy a gun at Aozora Arms', () => (P.stats.guns || 0) >= 1], ['marks', 'Steady hands', 'Fire 500 rounds', () => (P.stats.shots || 0) >= 500],
  ['raid', 'Gate guard', 'Help hold a gate break', () => (P.stats.raids || 0) >= 1],
  ['maps', 'Cartographer', 'Discover every land on one floor', () => [1, 2, 3, 4, 5].some(f => ((P.stats.disc || {})[f] || []).length >= (f === FLOOR && world ? regions().length : 99))],
  ['cache', 'Treasure hunter', 'Find every hidden cache on a floor', () => Object.values(P.stats.caches || {}).some(l => l.length >= 6)],
  ['trial2', 'Swift delver', 'Clear a trial in under 90 seconds', () => Object.values(P.stats.trialBest || {}).some(v => v < 90)],
  ['pet', 'Best friend', 'Get a companion', () => (P.stats.pets || []).length >= 1],
  ['skill', 'Practised hand', 'Reach level 5 in any skill', () => Object.keys(SKILLS).some(k => skillLvl(k) >= 5)],
  ['rare', 'Trophy hunter', 'Defeat a rare creature', () => (P.stats.rares || 0) >= 1],
  ['angler', 'Angler', 'Catch 10 fish', () => (P.stats.fish || 0) >= 10],
  ['merchant', 'Haggler', 'Earn $50 by selling', () => (P.stats.sold || 0) >= 50],
  ['party', 'Better together', 'Invite someone to your party', () => !!P.stats.partied],
  ['gift', 'Generous', 'Give 5 gifts to other players', () => (P.stats.gifts || 0) >= 5],
  ['folk', 'Friend of the agency', 'Finish 8 quests for the locals', () => (P.stats.npcDone || 0) >= 8],
  ['jobs', 'Odd-jobber', 'Finish 10 jobs from the board', () => (P.stats.jobsDone || 0) >= 10],
  ['first', 'First blood', 'Defeat a creature', () => P.stats.kills >= 1],
  ['lumber', 'Lumberjack', 'Chop 100 wood', () => (P.stats.got.wood || 0) >= 100],
  ['owl', 'Night owl', 'Survive 3 nights', () => P.stats.nights >= 3],
  ['bane', 'Hollowbane', 'Drive back the Hollow', () => P.bossKills >= 1],
  ['bane3', 'Hollowbane III', 'Drive it back 3 times', () => P.bossKills >= 3],
  ['storm', 'Storm caller', 'Use 10 storm strikes', () => P.stats.storms >= 10],
  ['build', 'Builder', 'Place 10 walls', () => P.stats.walls >= 10],
  ['chef', 'Field cook', 'Cook 10 meat', () => P.stats.cooked >= 10],
  ['hunter', 'Hunter', 'Catch 10 hares', () => P.stats.hares >= 10],
  ['wolf', 'Wolfsbane', 'Defeat 5 wolves', () => P.stats.wolves >= 5],
  ['keeper', 'Firekeeper', 'Feed fires 20 times', () => P.stats.fed >= 20],
  ['level10', 'Seasoned', 'Reach level 10', () => P.lvl >= 10],
  ['ash', 'Ashwalker', 'Reach Floor 2', () => P.maxFloor >= 2],
  ['tide', 'Tidewalker', 'Reach Floor 3', () => P.maxFloor >= 3],
  ['tide2', 'Tidebreaker', 'Defeat the Tide Keeper', () => (P.stats.tides || 0) >= 1],
  ['glass', 'Glasswalker', 'Reach Floor 4', () => P.maxFloor >= 4],
  ['mirror', 'Unmirrored', 'Defeat the Mirror', () => (P.stats.mirrors || 0) >= 1],
  ['run', 'Swift hooves', 'Finish an elk run in under 60 seconds', () => (P.stats.runBest || 999) < 60],
  ['elk', 'Rider', 'Buy the frost elk and ride it', () => (P.stats.rides || 0) >= 1],
  ['spire', 'Stairclimber', 'Reach the Spire', () => P.maxFloor >= 5],
  ['lattice', 'Uncounted', 'Defeat the Lattice', () => (P.stats.lattice || 0) >= 1],
  ['ending', 'The Long Dive', 'Finish the story', () => !!P.stats.ending],
  ['stag', 'Stagbreaker', 'Defeat the Cinder Stag', () => P.stats.stags >= 1],
  ['matador', 'Matador', 'Make a boar charge into a tree or rock', () => P.stats.dazed >= 1],
  ['arts', 'Swordmaster', 'Unlock all five sword arts', () => Object.values(ARTS).every(a => artOpen(a))],
  ['rampage', 'Drain cleaner', 'Earn a rampage medal', () => Object.values((P.stats.ramp || {}).medal || {}).some(m => m >= 1)],
  ['rampage3', 'One-hero army', 'Platinum at all three rampage totems', () => Object.values((P.stats.ramp || {}).medal || {}).filter(m => m >= 3).length >= 3],
  ['medic', 'Golden hour', 'Get 10 casualties to hospital in time', () => ((P.stats.work || {}).saved || 0) >= 10],
  ['supply', 'Logistics', 'Finish 5 supply runs', () => ((P.stats.emp || {}).runs || 0) >= 5],
  ['wheel', 'City lights', 'Ride the Sky Wheel at night', () => ((P.stats.wheel || {}).night || 0) >= 1],
  ['balloon', 'Aeronaut', 'Take 3 balloon tours', () => ((P.stats.balloon || {}).n || 0) >= 3],
  ['golf', 'Big hitter', 'Total 1,500 m in one bucket at the driving range', () => ((P.stats.golf || {}).best || 0) >= 1500],
  ['stars', 'Stargazer', 'Collect 10 fallen stars', () => ((P.stats.star || {}).n || 0) >= 10],
  ['fortune', 'Blessed', 'Draw 5 fortunes at lantern festivals', () => ((P.stats.lanf || {}).fn || 0) >= 5],
];
const needXP = l => 30 + 25 * l;
// sword arts: a wind-up (pre), the strike (act) and a recovery (post). Movement is locked for all three, so timing them matters.
const ARTS = {
  comet: { name: 'Comet Thrust', el: 'cryo', lvl: 1, cd: 5, col: '#8fd3ff', rgb: '143,211,255', pre: 0.2, act: 0.18, post: 0.2, key: 1, desc: 'Cryo. A lunging thrust that pierces everything in a line.' },
  whirl: { name: 'Gale Whirl', el: 'anemo', lvl: 3, cd: 7, col: '#5fe0c8', rgb: '95,224,200', pre: 0.18, act: 0.4, post: 0.2, key: 2, desc: 'Anemo. Two full spins that hit everything around you three times, and swirl any element they touch.' },
  flurry: { name: 'Sixfold Rush', el: 'electro', lvl: 5, cd: 11, col: '#c99bff', rgb: '201,155,255', pre: 0.22, act: 0.78, post: 0.26, key: 3, desc: 'Electro. Six fast cuts at one target; the sixth hits hardest.' },
  flare: { name: 'Flare Rise', el: 'pyro', lvl: 6, floor: 2, cd: 6, col: '#ff6a2b', rgb: '255,106,43', pre: 0.18, act: 0.42, post: 0.22, key: 4, desc: 'Pyro. An upswing that sends three fire geysers out along the ground.' },
  cross: { name: 'Cross Ember', el: 'pyro', lvl: 8, floor: 2, cd: 9, col: '#ff5a7a', rgb: '255,90,122', pre: 0.2, act: 0.52, post: 0.24, key: 5, desc: 'Pyro. Two cuts in an X that burns, then bursts.' },
};
const ART_ICON = { comet: '➹', whirl: '✺', flurry: '✦', flare: '✹', cross: '✕' };
const artOpen = A => P.lvl >= A.lvl && (!A.floor || P.maxFloor >= A.floor);
const artNeed = A => A.floor && P.maxFloor < A.floor ? `Reach Floor ${A.floor} and level ${A.lvl}` : `Level ${A.lvl}`;
const SHARD_COLS = { oni: ['#b3362e', '#5a1512', '#e8dcc8', '#2a1a1a'], glassback: ['#8ff6ff', '#ffffff', '#3a4658', '#bfe2ff'], prism: ['#8ff6ff', '#ffffff', '#b57aff', '#5fe0c8'], pylon: ['#8ff6ff', '#ffffff', '#3a3f5c', '#5fe0c8'], ember: ['#ff6a2b', '#ffd23a', '#fff1b8', '#b8321c'], boar: ['#4a3c3c', '#ff6a2b', '#2a2024', '#ffd23a'], slime: ['#5fd6c4', '#bff5ec', '#2e9488', '#ffffff'], shade: ['#4f88bd', '#7be08f', '#bfe6ff', '#ffffff'], wolf: ['#8e9ab0', '#dfe7f2', '#5a6478', '#ffffff'], hare: ['#eef5fc', '#c3cfe0', '#ffffff', '#b9d4ff'] };
const QS = new URLSearchParams(location.search);

/* ---------- state ---------- */
const dayLength=()=>SET.longDays?720:360; // seconds per full day
const P = {
  x: world.spawn.x, y: world.spawn.y + 22, face: 'down', angle: Math.PI / 2, walk: 0, moving: false,
  hp: 100, maxHp: 100, food: 90, warm: 100, charge: 0, atkT: 0, atkCd: 0, buf: 0, combo: 0, comboT: 0, dashT: 0, dashCd: 0, dashA: 0, dashBuf: 0, artBuf: null, artBufT: 0, sprintK: 0, vx: 0, vy: 0, lungeT: 0, lvx: 0, lvy: 0,
  iT: 0, hurtFlash: 0, lvl: 1, xp: 0, rested: 0, restT: 0,
  inv: { berry: 3 }, blade: 1, cloak: false, pick: false, bossKills: 0, quest: 0, feats: {}, target: null,
  stats: { got: {}, kills: 0, hares: 0, wolves: 0, fires: 0, cooked: 0, ateCooked: 0, nights: 0, storms: 0, walls: 0, fed: 0, deaths: 0, embers: 0, boars: 0, stags: 0, dazed: 0 },
  name: '', scarf: ['#d8403a', '#8f2430'], trail: [], dead: false,
  look: { style: 'spiky', hair: 'silver', coat: 'night', eye: '#3b7be0', scarf: ['#d8403a', '#8f2430'] }, cd: { comet: 0, whirl: 0, flurry: 0, flare: 0, cross: 0 }, art: null,
  slots: ['comet', 'whirl', 'flurry'], floor: FLOOR, maxFloor: FLOOR, cleared: {}, plate: false, floors: {},
};

const clock = { t: 0.06, day: 1, night: false, blizzard: false, hollowAt: 0 };
let enemies = [], orbs = [], parts = [], bolts = [], texts = [], slashes = [], teles = [], decals = [], critters = [], impacts = [], shards = [], rings = [], ribbons = [];
let callout = null, flames = [], waves = [];
let flockT = 12;
const fires = [], walls = [];
function makePieces(fence) { // house wall with a lit top face, door, open door, window, floor planks and roof shingles
  const mk = fn => { const c = canvas(16, 22), x = c.getContext('2d'); fn(x); return c; };
  const wallOf = ([top, lit, mid, out, face, hi, lo]) => mk(x => { x.fillStyle = top; x.fillRect(0, 0, 16, 7); x.fillStyle = lit; x.fillRect(0, 0, 16, 1); x.fillStyle = mid; x.fillRect(0, 3, 16, 1); x.fillStyle = out; x.fillRect(0, 7, 16, 1);
    x.fillStyle = face; x.fillRect(0, 8, 16, 14); for (let j = 0; j < 3; j++) { x.fillStyle = hi; x.fillRect(0, 8 + j * 5, 16, 1); x.fillStyle = lo; x.fillRect(0, 12 + j * 5, 16, 1); x.fillRect(j % 2 ? 4 : 11, 8 + j * 5, 1, 5); }
    x.fillStyle = out; x.fillRect(0, 21, 16, 1); });
  const wall = wallOf(['#c99a66', '#e0b580', '#a57a4e', '#2a1c12', '#7a5236', '#946a44', '#4a2f1e']);
  const swall = wallOf(['#aab4c2', '#d2dae4', '#8a94a4', '#1c2230', '#6b7586', '#8792a3', '#3e4656']);
  const slab = (() => { const c = canvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#7d8798'; x.fillRect(0, 0, 16, 16);
    for (const [a, b, w, h] of [[0, 0, 8, 8], [8, 0, 8, 8], [0, 8, 5, 8], [5, 8, 11, 8]]) { x.fillStyle = '#98a2b2'; x.fillRect(a, b, w, 1); x.fillRect(a, b, 1, h); x.fillStyle = '#4c5464'; x.fillRect(a, b + h - 1, w, 1); x.fillRect(a + w - 1, b, 1, h); } return c; })();
  const torch = mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(6, 9, 4, 13); x.fillStyle = '#7a5236'; x.fillRect(7, 10, 2, 11); x.fillStyle = '#4a4f5c'; x.fillRect(5, 8, 6, 2); x.fillStyle = '#1c2230'; x.fillRect(5, 10, 6, 1); });
  const table = mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(0, 7, 16, 9); x.fillRect(1, 16, 3, 5); x.fillRect(12, 16, 3, 5); x.fillStyle = '#b07a48'; x.fillRect(1, 8, 14, 5); x.fillStyle = '#d09a62'; x.fillRect(1, 8, 14, 1); x.fillStyle = '#7a5236'; x.fillRect(1, 13, 14, 2); x.fillRect(2, 16, 1, 4); x.fillRect(13, 16, 1, 4);
    x.fillStyle = '#e8eef6'; x.fillRect(4, 9, 4, 2); x.fillStyle = '#d6453a'; x.fillRect(10, 9, 2, 2); });
  const roof = (() => { const c = canvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#a8553a'; x.fillRect(0, 0, 16, 16);
    for (let j = 0; j < 4; j++) { x.fillStyle = '#c46a48'; x.fillRect(0, j * 4, 16, 1); x.fillStyle = '#6e3324'; x.fillRect(0, j * 4 + 3, 16, 1); for (let i = (j % 2) * 4; i < 16; i += 8) x.fillRect(i, j * 4, 1, 4); } return c; })();
  const door = mk(x => { x.drawImage(wall, 0, 0); x.fillStyle = '#2a1c12'; x.fillRect(2, 3, 12, 19); x.fillStyle = '#8a5a34'; x.fillRect(3, 4, 10, 18); x.fillStyle = '#b07a48'; x.fillRect(3, 4, 10, 1); x.fillRect(3, 4, 1, 18);
    x.fillStyle = '#5a3a22'; x.fillRect(8, 4, 1, 18); x.fillRect(3, 12, 10, 1); x.fillStyle = '#e9b74a'; x.fillRect(10, 13, 2, 2); });
  const doorOpen = mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(0, 2, 3, 20); x.fillRect(13, 2, 3, 20); x.fillRect(0, 2, 16, 2); x.fillStyle = '#7a5236'; x.fillRect(1, 3, 1, 19); x.fillRect(14, 3, 1, 19); x.fillRect(1, 3, 14, 1);
    x.fillStyle = '#8a5a34'; x.fillRect(3, 5, 2, 17); x.fillStyle = '#e9b74a'; x.fillRect(3, 13, 1, 2); });
  const window = mk(x => { x.drawImage(wall, 0, 0); x.fillStyle = '#2a1c12'; x.fillRect(3, 5, 10, 9); x.fillStyle = '#8fd3ff'; x.fillRect(4, 6, 8, 7); x.fillStyle = '#d8f0ff'; x.fillRect(4, 6, 3, 2); x.fillStyle = '#2a1c12'; x.fillRect(7, 6, 1, 7); x.fillRect(4, 9, 8, 1); });
  const plank = (() => { const c = canvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#8a6440'; x.fillRect(0, 0, 16, 16);
    for (let j = 0; j < 4; j++) { x.fillStyle = '#a57a4e'; x.fillRect(0, j * 4, 16, 1); x.fillStyle = '#5e4128'; x.fillRect(0, j * 4 + 3, 16, 1); x.fillRect((j % 2 ? 5 : 11), j * 4, 1, 4); } return c; })();
  const bench = mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(0, 6, 16, 10); x.fillRect(1, 16, 3, 5); x.fillRect(12, 16, 3, 5); x.fillStyle = '#946a44'; x.fillRect(1, 7, 14, 6); x.fillStyle = '#c99a66'; x.fillRect(1, 7, 14, 1); x.fillStyle = '#5e4128'; x.fillRect(1, 13, 14, 2); x.fillRect(2, 16, 1, 4); x.fillRect(13, 16, 1, 4);
    x.fillStyle = '#4a4f5c'; x.fillRect(3, 9, 6, 1); x.fillRect(3, 9, 1, 3); x.fillStyle = '#aab4c2'; x.fillRect(10, 8, 3, 2); x.fillStyle = '#7a5236'; x.fillRect(11, 10, 1, 3); });
  const chest = mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(1, 7, 14, 14); x.fillStyle = '#a8703c'; x.fillRect(2, 8, 12, 5); x.fillStyle = '#c98f52'; x.fillRect(2, 8, 12, 1); x.fillStyle = '#8a5a34'; x.fillRect(2, 14, 12, 6); x.fillStyle = '#2a1c12'; x.fillRect(2, 13, 12, 1);
    x.fillStyle = '#e9b74a'; x.fillRect(2, 10, 12, 1); x.fillRect(4, 8, 1, 12); x.fillRect(11, 8, 1, 12); x.fillRect(7, 12, 2, 3); x.fillStyle = '#fff1b8'; x.fillRect(7, 12, 1, 1); });
  const bridge = (() => { const c = canvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#2a1c12'; x.fillRect(0, 0, 16, 16); for (let i = 0; i < 4; i++) { x.fillStyle = '#a57a4e'; x.fillRect(i * 4, 1, 3, 14); x.fillStyle = '#c99a66'; x.fillRect(i * 4, 1, 3, 1); x.fillStyle = '#7a5236'; x.fillRect(i * 4 + 2, 2, 1, 13); }
    x.fillStyle = '#5e4128'; x.fillRect(0, 3, 16, 1); x.fillRect(0, 12, 16, 1); return c; })();
  const plot = (() => { const c = canvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#3a2618'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#5a3c24'; x.fillRect(1, 1, 14, 14);
    for (let j = 0; j < 4; j++) { x.fillStyle = '#6e4c2e'; x.fillRect(1, 2 + j * 4, 14, 1); x.fillStyle = '#42291a'; x.fillRect(1, 4 + j * 4, 14, 1); } return c; })();
  const path = (() => { const c = canvas(16, 16), x = c.getContext('2d'); x.fillStyle = '#8f8a7c'; x.fillRect(0, 0, 16, 16); x.fillStyle = '#7a7568'; x.fillRect(0, 0, 16, 1); x.fillRect(0, 15, 16, 1);
    for (const [a, b, w, h, col] of [[1, 2, 5, 3, '#aaa596'], [8, 1, 6, 4, '#a09b8c'], [2, 7, 4, 4, '#a09b8c'], [7, 6, 7, 4, '#b3ae9f'], [1, 12, 6, 3, '#b3ae9f'], [9, 11, 5, 4, '#aaa596']]) { x.fillStyle = '#5e5a50'; x.fillRect(a, b + h, w, 1); x.fillStyle = col; x.fillRect(a, b, w, h); x.fillStyle = '#c9c4b4'; x.fillRect(a, b, w - 1, 1); } return c; })();
  const rail = mk(x => { for (const a of [1, 12]) { x.fillStyle = '#2a1c12'; x.fillRect(a - 1, 6, 5, 16); x.fillStyle = '#a57a4e'; x.fillRect(a, 7, 3, 14); x.fillStyle = '#c99a66'; x.fillRect(a, 7, 3, 1); x.fillStyle = '#7a5236'; x.fillRect(a + 2, 8, 1, 13); }
    for (const b of [10, 15]) { x.fillStyle = '#2a1c12'; x.fillRect(0, b - 1, 16, 4); x.fillStyle = '#b88a58'; x.fillRect(0, b, 16, 2); x.fillStyle = '#8a6440'; x.fillRect(0, b + 1, 16, 1); } });
  return { door, doorOpen, window, plank, roof, hwall: wall, swall, slab, torch, table, bench, chest, plot, path, bridge, fence: rail,
    hbed: mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(1, 3, 14, 19); x.fillStyle = '#8a5a34'; x.fillRect(2, 4, 12, 3); x.fillStyle = '#b07a48'; x.fillRect(2, 4, 12, 1); x.fillStyle = '#eef2f8'; x.fillRect(3, 8, 10, 4); x.fillStyle = '#c8d2e0'; x.fillRect(3, 11, 10, 1);
      x.fillStyle = '#c0483a'; x.fillRect(2, 13, 12, 7); x.fillStyle = '#d8604e'; x.fillRect(2, 13, 12, 1); x.fillStyle = '#8f3028'; x.fillRect(2, 19, 12, 1); x.fillStyle = '#e9b74a'; x.fillRect(2, 16, 12, 1); x.fillStyle = '#5e4128'; x.fillRect(2, 20, 12, 1); }),
    chair: mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(4, 6, 8, 16); x.fillStyle = '#946a44'; x.fillRect(5, 7, 6, 7); x.fillStyle = '#c99a66'; x.fillRect(5, 7, 6, 1); x.fillStyle = '#5e4128'; x.fillRect(6, 9, 1, 4); x.fillRect(9, 9, 1, 4); x.fillStyle = '#b07a48'; x.fillRect(5, 14, 6, 3); x.fillStyle = '#7a5236'; x.fillRect(5, 17, 1, 4); x.fillRect(10, 17, 1, 4); }),
    lamp: mk(x => { x.fillStyle = '#1c2230'; x.fillRect(7, 12, 2, 10); x.fillRect(5, 20, 6, 2); x.fillRect(4, 3, 8, 10); x.fillStyle = '#4a4f5c'; x.fillRect(5, 3, 6, 1); x.fillRect(6, 2, 4, 1); x.fillStyle = '#bfe6ff'; x.fillRect(5, 5, 6, 7); x.fillStyle = '#ffffff'; x.fillRect(7, 6, 2, 4); x.fillStyle = '#1c2230'; x.fillRect(5, 8, 6, 1); }),
    sign: mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(7, 13, 3, 9); x.fillRect(1, 4, 14, 10); x.fillStyle = '#7a5236'; x.fillRect(8, 14, 1, 7); x.fillStyle = '#c99a66'; x.fillRect(2, 5, 12, 8); x.fillStyle = '#e0b580'; x.fillRect(2, 5, 12, 1); x.fillStyle = '#7a5236'; x.fillRect(4, 7, 8, 1); x.fillRect(4, 9, 6, 1); x.fillRect(4, 11, 7, 1); }),
    furnace: mk(x => { x.fillStyle = '#1c2230'; x.fillRect(1, 2, 14, 20); x.fillStyle = '#6b7586'; x.fillRect(2, 3, 12, 18); x.fillStyle = '#8792a3'; x.fillRect(2, 3, 12, 1); x.fillRect(2, 8, 12, 1); x.fillStyle = '#3e4656'; x.fillRect(2, 7, 12, 1); x.fillRect(7, 3, 1, 4); x.fillRect(4, 9, 1, 3); x.fillRect(11, 9, 1, 3);
      x.fillStyle = '#1c2230'; x.fillRect(4, 12, 8, 8); x.fillStyle = '#3a1410'; x.fillRect(5, 13, 6, 6); }),
    fgate: mk(x => { for (const a of [0, 13]) { x.fillStyle = '#2a1c12'; x.fillRect(a, 5, 3, 17); x.fillStyle = '#7a5236'; x.fillRect(a + 1, 6, 1, 15); } x.fillStyle = '#2a1c12'; x.fillRect(3, 8, 10, 12); x.fillStyle = '#c99a66'; x.fillRect(4, 9, 8, 10); x.fillStyle = '#a57a4e'; x.fillRect(6, 9, 1, 10); x.fillRect(9, 9, 1, 10); x.fillStyle = '#7a5236'; x.fillRect(4, 11, 8, 1); x.fillRect(4, 16, 8, 1); x.fillStyle = '#e9b74a'; x.fillRect(10, 13, 1, 2); }),
    fgateOpen: mk(x => { for (const a of [0, 13]) { x.fillStyle = '#2a1c12'; x.fillRect(a, 5, 3, 17); x.fillStyle = '#7a5236'; x.fillRect(a + 1, 6, 1, 15); } x.fillStyle = '#2a1c12'; x.fillRect(3, 6, 3, 14); x.fillStyle = '#c99a66'; x.fillRect(4, 7, 1, 12); }),
    post: mk(x => { x.fillStyle = '#2a1c12'; x.fillRect(5, 6, 5, 16); x.fillStyle = '#a57a4e'; x.fillRect(6, 7, 3, 14); x.fillStyle = '#c99a66'; x.fillRect(6, 7, 3, 1); x.fillStyle = '#7a5236'; x.fillRect(8, 8, 1, 13); }),
    // decor and trophies. R(colour, x, y, w, h) is a filled box
    plant: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#141a2a', 4, 14, 8, 8); R('#141a2a', 2, 4, 12, 11); R('#b0603a', 5, 15, 6, 6); R('#d07a4a', 5, 15, 6, 1); R('#8a4428', 5, 20, 6, 1);
      R('#2f7d46', 3, 5, 10, 9); R('#3f9a55', 4, 5, 4, 5); R('#62c274', 5, 6, 2, 2); R('#3f9a55', 9, 8, 3, 4); R('#1f5a34', 7, 10, 2, 4); R('#f29bb0', 10, 6, 2, 2); R('#ffd23a', 4, 10, 1, 1); }),
    shelf: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#2a1c12', 1, 2, 14, 20); R('#7a5236', 2, 3, 12, 18); R('#c99a66', 2, 3, 12, 1); R('#3c271a', 3, 5, 10, 4); R('#3c271a', 3, 11, 10, 4); R('#3c271a', 3, 17, 10, 3);
      [['#d8403a', 3], ['#3aa0e8', 5], ['#f2c65a', 7], ['#62c274', 10], ['#d8d0f0', 11]].forEach(([c, a]) => R(c, a, 5, 2, 4)); [['#9a6ad8', 4], ['#f29bb0', 6], ['#3aa0e8', 9], ['#d8403a', 11]].forEach(([c, a]) => R(c, a, 11, 2, 4)); R('#c3cfe0', 4, 18, 3, 2); R('#f2c65a', 9, 17, 2, 3); }),
    banner: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#141a2a', 6, 1, 3, 21); R('#a57a4e', 7, 2, 1, 19); R('#141a2a', 2, 2, 12, 2); R('#c99a66', 3, 2, 10, 1); R('#141a2a', 3, 4, 10, 12); R('#b8424a', 4, 4, 8, 10); R('#d8606a', 4, 4, 2, 10); R('#141a2a', 7, 14, 2, 2); R('#b8424a', 4, 14, 3, 1); R('#b8424a', 9, 14, 3, 1);
      R('#ffd23a', 7, 6, 2, 5); R('#ffd23a', 6, 7, 4, 1); R('#ffd23a', 6, 9, 4, 1); R('#141a2a', 5, 20, 5, 2); }),
    pelt: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#141a2a', 1, 3, 14, 3); R('#a57a4e', 2, 4, 12, 1); R('#141a2a', 2, 5, 2, 17); R('#141a2a', 12, 5, 2, 17); R('#7a5236', 2, 6, 1, 15); R('#7a5236', 13, 6, 1, 15);
      R('#141a2a', 3, 5, 10, 13); R('#6f7b92', 4, 6, 8, 11); R('#a9b4c8', 5, 6, 6, 3); R('#3b4456', 4, 15, 8, 2); R('#a9b4c8', 4, 8, 1, 4); R('#a9b4c8', 11, 8, 1, 4); R('#141a2a', 6, 17, 4, 2); R('#6f7b92', 7, 17, 2, 2); }),
    trophyH: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#141a2a', 3, 15, 10, 7); R('#6b7586', 4, 16, 8, 5); R('#8792a3', 4, 16, 8, 1); R('#3e4656', 4, 20, 8, 1); R('#141a2a', 3, 2, 10, 13); R('#1a2f5a', 4, 3, 8, 11); R('#2f5f92', 5, 3, 6, 3); R('#4f88bd', 6, 3, 3, 1);
      R('#7be08f', 5, 7, 2, 3); R('#7be08f', 9, 7, 2, 3); R('#e9fffb', 5, 7, 1, 1); R('#e9fffb', 9, 7, 1, 1); R('#141a2a', 6, 12, 1, 2); R('#141a2a', 8, 12, 1, 2); R('#141a2a', 10, 12, 1, 2); R('#141a2a', 1, 1, 3, 4); R('#4f88bd', 2, 2, 1, 2); R('#141a2a', 12, 1, 3, 4); R('#4f88bd', 13, 2, 1, 2); }),
    trophyS: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#141a2a', 4, 12, 8, 10); R('#7a5236', 5, 13, 6, 8); R('#c99a66', 5, 13, 6, 1); R('#141a2a', 5, 8, 6, 8); R('#3a2c2c', 6, 9, 4, 6); R('#ff6a2b', 7, 12, 1, 2); R('#ffd23a', 6, 10, 1, 1); R('#ffd23a', 9, 10, 1, 1);
      [[3, 2], [11, 2]].forEach(([a, b]) => { R('#141a2a', a, b, 3, 8); R('#f2ecdc', a + 1, b + 1, 1, 7); }); R('#141a2a', 0, 3, 4, 3); R('#f2ecdc', 1, 4, 3, 1); R('#141a2a', 12, 3, 4, 3); R('#f2ecdc', 12, 4, 3, 1); R('#141a2a', 1, 0, 3, 3); R('#ff6a2b', 2, 1, 1, 1); R('#141a2a', 12, 0, 3, 3); R('#ff6a2b', 13, 1, 1, 1); R('#f2ecdc', 5, 8, 1, 2); R('#f2ecdc', 10, 8, 1, 2); }),
    statue: mk(x => { const R = (c, ...a) => { x.fillStyle = c; x.fillRect(...a); }; R('#141a2a', 2, 16, 12, 6); R('#6b7586', 3, 17, 10, 4); R('#8792a3', 3, 17, 10, 1); R('#141a2a', 4, 1, 8, 16); R('#f2c65a', 5, 2, 6, 5); R('#fff1b8', 5, 2, 3, 2); R('#c99a3a', 5, 7, 6, 6); R('#f2c65a', 5, 7, 2, 6); R('#c99a3a', 6, 13, 2, 3); R('#c99a3a', 9, 13, 2, 3);
      R('#141a2a', 12, 0, 3, 13); R('#fff1b8', 13, 1, 1, 9); R('#c99a3a', 12, 10, 3, 1); R('#141a2a', 7, 4, 1, 1); R('#141a2a', 9, 4, 1, 1); }) };
}
let bed = null, grave = null, boss = null;
let trauma = 0, kick = { x: 0, y: 0 }, flash = 0, hitStop = 0, slow = 0, spawnT = 0, saveT = 0, featT = 0, started = false, paused = false, time = 0;
let revive = null, stepT = 0;
const cam = { x: P.x, y: P.y, lx: 0, ly: 0 };

/* ---------- other people ---------- */
const net = new Net(); net.floor = FLOOR;
const BOTS = [
  ['Mira', { style: 'long', hair: 'ink', coat: 'crimson', eye: '#d04a3c', scarf: ['#ff5a7a', '#a8324a'] }],
  ['tobi_77', { style: 'spiky', hair: 'chestnut', coat: 'forest', eye: '#3fae6a', scarf: ['#47b8ff', '#2a6fb0'] }],
  ['Kestrel', { style: 'pony', hair: 'gold', coat: 'violet', eye: '#9a5ae0', scarf: ['#b47cff', '#6b44b0'] }],
  ['ashfern', { style: 'short', hair: 'ember', coat: 'amber', eye: '#e0602a', scarf: ['#ff7aa8', '#b0456c'] }],
  ['Duun', { style: 'spiky', hair: 'moss', coat: 'snow', eye: '#5a6078', scarf: ['#7be08f', '#3f8f52'] }],
];
const LINES = {
  idle: ['anyone want to race round the block?', 'the ramen place on Neon Row is goated', 'who parked the taxi on the crossing lol', 'storm blade is so good',
    'meet at the beacon later', 'slime got me lol', 'sakura park is so pretty rn', 'the agency has new jobs up', 'this hoodie was a good call, it is cold out',
    'iron is up in the crags', 'lf group for the Hollow', 'the vending machines glow so nice at night', 'took the SUV out, it handles like a boat'],
  dusk: ['city lights are coming on', 'shades come out after dark, stay near the lamps', 'neon row at night hits different', 'grab food before the shops close'],
  boss: ['HOLLOW!!', 'who rang the bell??', 'everyone to the boss', 'watch the green orbs', 'dodge the slam!'],
  win: ['gg!!', 'GG', 'we did it', 'that charm drop tho', 'ez (it was not ez)'],
  idle2: ['cinderite is up on the black crags', 'emberberries are spicy lol', 'boars are SO dumb, just sidestep', 'stand by a vent if you get cold',
    'lf group for the Stag', 'the lava glow at night is so pretty', 'anyone got a cinderplate yet?', 'ember sprites spit fire, careful', 'ashgrove > frostmere'],
  dusk2: ['night soon, find a vent', 'shades are coming out', 'stay near the light'],
  boss2: ['STAG!!', 'who rang the ember bell??', 'sidestep the charge!', 'dash through the rings!', 'dont stand in the fire'],
  revive: ['got you!', 'on my way!', 'hold on!', 'up you get'],
};
const bots = BOTS.map(([name, look], i) => {
  const a = i / BOTS.length * Math.PI * 2;
  const b = { name, bot: true, x: world.spawn.x + Math.cos(a) * 64, y: world.spawn.y + 10 + Math.sin(a) * 48, face: 'down', walk: 0, moving: false,
    art: avatar(look), look: { ...look, avatar: look.avatar || 1 + (i * 5 + name.length) % 6 }, hp: 120, max: 120, tx: 0, ty: 0, t: rand(0, 3), atkT: 0, say: '', sayT: 0, chatT: rand(10, 35), trail: [], home: null, chop: 0 };
  b.home = { x: b.x, y: b.y }; b.tx = b.x; b.ty = b.y; return b;
});

/* ---------- collision ---------- */
function nearObjects(x, y, rad, fn) {
  const i0 = Math.max(0, Math.floor((x - rad) / T)), i1 = Math.min(N - 1, Math.floor((x + rad) / T));
  const j0 = Math.max(0, Math.floor((y - rad) / T)), j1 = Math.min(N - 1, Math.floor((y + rad) / T));
  const wild=FLOOR===1&&i1>=370&&inClearing(P.stats.lostForest);
  const clearing=FLOOR===1&&forestQuery(i0,i1,j0,j1)&&inClearing(P.stats.lostForest);
  const ward=FLOOR===1&&i1>=409&&i0<=424&&inWard(P.stats.lostForest);
  for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) for (const o of world.grid[j * N + i]) {
    if(!(wild&&outlandClutter(o))&&!(ward&&wardClutter(o))&&!(clearing&&clearingClutter(o)))fn(o);
  }
}
let swimPass = false; const SWIM_FLOORS = new Set([1, 3]); // the hero (and only the hero) may swim on these floors
const LOW = new Set(['rock', 'bush', 'cache', 'fire', 'well', 'stall', 'qboard', 'bell']); // things you can hop over
// the utility poles on the block corners downtown (the renderer draws them from the same street plan) are solid too
let polesW = null, poles = []; function cityPoles() { if (polesW !== world) { polesW = world; poles = []; const C = world.town && world.town.city; if (C) { const E = C.HB - 0.5; for (let by = -1; by <= 1; by++) for (let bx = -1; bx <= 1; bx++) for (const [a, b] of [[-E, -E], [E, -E], [E, E], [-E, E]]) poles.push([(C.si + bx * C.PITCH + 0.5 + a) * T, (C.sj + by * C.PITCH + 0.5 + b) * T]);
    const S = C.streets; for (let ji = 0; ji < 4; ji++) for (let jj = 0; jj < 4; jj++) for (const [vert, d] of [[1, 1], [1, -1], [0, 1], [0, -1]]) { if (vert ? (d > 0 ? jj === 0 : jj === 3) : (d > 0 ? ji === 0 : ji === 3)) continue; // traffic light masts
      const X = C.si + S[ji], Z = C.sj + S[jj]; poles.push([(X - 4 * d) * T, (vert ? Z - 4 * d : Z + 4 * d) * T]); } } } return poles; }
// you (only you) bump into the people, animals and moving traffic of the city instead of walking through them
let pMove = false; function bodyAt(x, y, r) {
  if (r3 && r3.solidAt && FLOOR === 1 && r3.solidAt(x / T, y / T, P.x / T, P.y / T, r / T)) return true;
  const hit = (o, rr) => { const dn = Math.hypot(o.x - x, o.y - y) - rr - r; return dn < 0 && dn < Math.hypot(o.x - P.x, o.y - P.y) - rr - r; };
  for (const n of npcs) if (!n.hide && hit(n, 5)) return true;
  for (const b of bots) if (b.x !== undefined && !b.away && hit(b, 5)) return true;
  for (const a of FAUNA.list || []) if (a && (a.kind === 'dog' || a.kind === 'cat') && hit(a, 4)) return true;
  return false;
}
let siteHit, siteWorld;
function blocked(x, y, r, hop) {
  if(FLOOR===1&&inClearing(P.stats?.lostForest)&&outlandHit(x/T,y/T,r/T))return true;
  if(FLOOR===1&&P.stats?.lostForest?.campaign&&rockHit(x/T,y/T,r/T))return true;
  if(FLOOR===1&&P.stats?.lostForest?.campaign&&!P.stats.lostForest.done&&!P.stats.lostForest.away&&P.stats.lostForest.step<9&&
     P.stats.lostForest.step!==3&&P.stats.lostForest.step!==7&&
     Math.abs(x-keepers.iven.x*T)<r+5&&Math.abs(y-keepers.iven.z*T)<r+5)return true;
  if(FLOOR===1&&!HUNT?.climbing()&&cedarHit(P.stats?.lostForest,x/T,y/T,r/T))return true;
  if(FLOOR===1 && P.stats?.lostForest && Math.abs(x-429*T)<22*T && forestHit(x/T,y/T,r/T,inWard(P.stats.lostForest),P.stats.lostForest))return true;
  if (KON.inside) { const kb = KON.blocked(x, y, r); if (kb !== null) return kb; }
  if (SUB.inside) { const sb = SUB.blocked(x, y, r); if (sb !== null) return sb; } // down in the subway station
  if (HOME.inside) { const hb = HOME.blocked(x, y, r); if (hb !== null) return hb; } // at home
  if (ROOM.inside) { const rb = ROOM.blocked(x, y, r); if (rb !== null) return rb; } // inside a building downtown
  for (const [a, b] of [[-r, 0], [r, 0], [0, -r * 0.6], [0, r * 0.6]]) if (solidTile(world.tileAt(x + a, y + b)) && !bridgeSet.has(tkey(x + a, y + b)) && !ice.has(tkey(x + a, y + b)) && !swimPass) return true; // bridges (and frost floes) carry you over water
  if (FLOOR === 1 && P.stats.lostForest?.campaign && !ROOM.inside && !HOME.inside) { const bx = Math.abs(x / T - 440.5), bz = Math.abs(y / T - 224); if (bz < 2.4 && bx > 1.2 && bx < 1.66) return true; } /* the sides of the stream bridge: on at the ends, off at the ends */
  if (FLOOR === 1 && siteWorld === world && siteHit?.(x/T,y/T,r/T)) return true;
  if (FLOOR === 1) for (const [px, py] of cityPoles()) if (Math.abs(px - x) < 8 && Math.abs(py - y) < 8 && Math.hypot(px - x, py - y) < 2.2 + r) return true;
  if (pMove && !P.car && bodyAt(x, y, r)) return true;
  let hit = false;
  nearObjects(x, y, Math.max(24, 1.6*T+r), o => {
    if (hit || o.down || o.gone) return;
    if (!o.solid && o.type !== 'car' && !(o.type === 'furn' && o.kind === 'bus')) return;
    if (hop && LOW.has(o.type) && !o.truck) return;
    hit = objectHit(o,x,y,r,T);
  });
  return hit;
}
function move(e, dx, dy, r = 4) {
  if(e===P && P.sit?.step && CH.sat)return false;
  // Sample long steps along the path, retaining the usual wall slide.
  if (e === P && Math.max(Math.abs(dx),Math.abs(dy)) > r) {
    const steps = Math.ceil(Math.max(Math.abs(dx),Math.abs(dy)) / r);
    if (!Number.isFinite(steps)) return false;
    let advanced = false;
    for (let i=0;i<steps;i++) {
      if (!moveStep(e,dx/steps,dy/steps,r)) break;
      advanced = true;
    }
    return advanced;
  }
  return moveStep(e,dx,dy,r);
}
// Test the hoof spread as well as the centre. Keep ordinary walking and swimming independent.
function hoofDry(x,z){
  const f=P.stats.lostForest;
  if(FLOOR===1&&f?.campaign&&!f.done&&!f.away&&inStream(x,z,f.rescue==='bridge'))return false;
  // Thin frost supports footsteps only. Real bridge decks still carry mounts.
  return !solidTile(world.tileAt(x*T,z*T))||bridgeSet.has(tkey(x*T,z*T));
}
function horseGround(x,z){
  return hoofDry(x,z)&&hoofDry(x-.33,z)&&hoofDry(x+.33,z)&&hoofDry(x,z-.33)&&hoofDry(x,z+.33);
}
function moveStep(e,dx,dy,r) {
  const mounted=e===P&&P.riding;
  let moved = false;
  if ((!mounted||horseGround((e.x+dx)/T,e.y/T))&&!blocked(e.x + dx, e.y, r)) { e.x += dx; moved = true; }
  if ((!mounted||horseGround(e.x/T,(e.y+dy)/T))&&!blocked(e.x, e.y + dy, r)) { e.y += dy; moved = true; }
  return moved;
}
// if you are ever inside something solid (an old save under a new building, a wall built on your feet), step out to the nearest clear ground
function unstick() { if (!blocked(P.x, P.y, 4)) return false; for (let r = 6; r <= 260; r += 6) for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2 + r, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r * 0.8; if (!blocked(x, y, 5)) { P.x = x; P.y = y; P.jT = 0; P.jz = 0; return true; } } return false; }
// the player's feet: walk, slide round what is tall, and hop over what is low
function walk(dx, dy, dt) {
  if ((BUS.riding || CAB.riding || MONO.riding || WHEEL.riding || BALLOON.riding)) return; // on the bus: the driver does the walking
  if (P.pk && PK.walk(dx, dy, dt, 64)) return;
  swimPass = SWIM_FLOORS.has(FLOOR) && !P.car && !P.riding; try { const sk = P.swim ? 0.6 : SIGHT.on ? 0.55 : 1; walkIn(dx * sk, dy * sk, dt); } finally { swimPass = false; }
}
function stepInterval() { return 0.28 / (1 + 0.1 * (P.sprintK || 0)) * (P.stance === 'crawl' ? 1.9 : P.stance ? 1.5 : 1); }
function walkIn(dx, dy, dt) {
  if (P.jT > 0) { // mid-hop: carried along a set arc, so you always land on clear ground
    P.jT -= dt; const u = clamp(1 - P.jT / P.jD, 0, 1); P.x = P.jx0 + (P.jx1 - P.jx0) * u; P.y = P.jy0 + (P.jy1 - P.jy0) * u; P.jz = Math.sin(u * Math.PI) * P.jH;
    if (P.jT <= 0) { P.jz = 0; P.jT = 0; stepT = stepInterval(); if(!P.board){sfx('step'); burst(P.x, P.y, '#e8e2d0', 4, 30);} } return; }
  P.jz = 0; const len = Math.hypot(dx, dy); if (len < 1e-4) { P.stuck = 0; return; }
  if (unstick()) return;
  const x0 = P.x, y0 = P.y; pMove = true; try { move(P, dx, dy); } finally { pMove = false; }
  if (Math.hypot(P.x - x0, P.y - y0) > len * 0.55) { P.stuck = 0; return; }
  const ux = dx / len, uy = dy / len; P.stuck = (P.stuck || 0) + dt;
  // The rescue fight can leave the player east of the spring. Follow
  // its rim toward the lamp when westward input meets the stone edge.
  if(inForestChapter()&&P.stats.lostForest.step===8&&ux<-.8){
    const [x,y,w,h]=forestStations.spring;
    const edge=(x+w)*T+4;
    if(P.x>=edge&&P.x+dx<edge&&Math.abs(P.y-y*T)<h*T+4){
      move(P,0,(uy>.15?1:-1)*len);
      return;
    }
  }
  // The beacon is a Blender prop outside the harvestable-object grid. After
  // knockback, forward movement toward the cottage can land squarely on it.
  if(inForestChapter()&&Math.abs(uy)>.8&&dist(P,trail[0])<19&&
     forestHit((P.x+dx)/T,(P.y+dy)/T,4/T)){
    const side=Math.abs(ux)>.15?Math.sign(ux):1;
    move(P,side*len,0);
    return;
  }
  // slide: step sideways round whatever is in the way, on the side you are already leaning to
  let near = null, nd = 1e9; nearObjects(P.x + ux * 6, P.y + uy * 6, 26, o => { if (!o.solid || o.down || o.gone) return; const d = Math.hypot(o.x - P.x, o.y - P.y) - o.r; if (d < nd) { nd = d; near = o; } });
  if (near && nd < 9) { let tx = -(near.y - P.y), ty = near.x - P.x; const tl = Math.hypot(tx, ty) || 1; tx /= tl; ty /= tl; if (tx * ux + ty * uy < 0) { tx = -tx; ty = -ty; } if (Math.abs(tx * ux + ty * uy) < 0.12) { const sd = P.slide || (P.slide = Math.random() < 0.5 ? 1 : -1); tx *= sd; ty *= sd; } move(P, tx * len * 0.85, ty * len * 0.85); }
  if (Math.hypot(P.x - x0, P.y - y0) < len * 0.3) { /* still held (a pocket between two stones, or a trunk the grid does not know): lean round it, keeping to one side */ const sd = P.slide || (P.slide = Math.random() < 0.5 ? 1 : -1); for (const a of [0.75 * sd, -0.75 * sd, 1.3 * sd, -1.3 * sd]) { const c = Math.cos(a), sn = Math.sin(a), vx = (ux * c - uy * sn) * len * 0.85, vy = (ux * sn + uy * c) * len * 0.85; if (!blocked(P.x + vx, P.y + vy, 4)) { if (a * sd < 0) P.slide = -sd; pMove = true; try { move(P, vx, vy); } finally { pMove = false; } break; } } }
  else if (!near || nd >= 9) P.slide = 0;
  // A board coasting into a crowd must not start a walking vault or rooftop climb.
  if (P.board) return;
  if (P.stance) return; /* kept low, he stops against it: no hop or climb to stand him up mid-crawl */
  // hop: if a clear landing lies just past something low, jump it
  if (FLOOR === 1 && PK.stuckInto(Math.atan2(uy, ux), P.stuck)) return; // a building in the way: climb it
  if (P.stuck > 0.09 && !P.riding && P.dashT <= 0 && P.atkT <= 0 && !buildOn) {
    for (let d = 16; d <= 44; d += 4) { const lx = P.x + ux * d, ly = P.y + uy * d; if (blocked(lx, ly, 4)) continue;
      let ok = true; for (let q = 4; q < d && ok; q += 4) if (blocked(P.x + ux * q, P.y + uy * q, 3, true)) ok = false; if (!ok) break;
      P.jx0 = P.x; P.jy0 = P.y; P.jx1 = lx; P.jy1 = ly; P.jD = P.jT = 0.26 + d * 0.004; P.jH = 0.75; P.stuck = 0; sfx('jump'); return; } }
}
const wallAt = (x, y, pad = 6) => walls.some(w => !w.gone && w.type === 'wall' && Math.abs(w.x - x) < 8 + pad && Math.abs(w.y - y) < 5 + pad);

/* ---------- input ---------- */
let chronicleActive = false;
function readChronicle(replay = false) {
  if (chronicleActive) return;
  const f = P.stats.lostForest;
  if (f.dawn && !replay) paused = true;
  chronicleActive = true;
  releaseControls();
  openIntro(() => {
    chronicleActive = false;
    releaseControls();
    resetTiming();
    if (!replay) {
      (f.dawn || f.child).intro = 1;
      if (f.dawn) {
        paused = overlayOpen();
        renderUsePrompt();
      }
      save();
    }
  }, { sfx, replay, canon: !!f.dawn, project:r3?.chronicle });
}
const input = { x: 0, y: 0 }, keys = {};
// key rebinding: a rebound key is translated to the default one before the game sees it, so the defaults keep working too
const BINDS = [['up', 'Move up', 'KeyW'], ['down', 'Move down', 'KeyS'], ['left', 'Move left', 'KeyA'], ['right', 'Move right', 'KeyD'], ['attack', 'Attack', 'Space'], ['dash', 'Dash', 'ShiftLeft'],
  ['use', 'Action / talk', 'KeyE'], ['storm', 'Burst', 'KeyQ'], ['jump', 'Jump', 'KeyX'], ['tonic', 'Red tonic', 'KeyH'], ['ride', 'Ride', 'KeyR'], ['menu', 'Backpack', 'KeyB'], ['map', 'Map', 'KeyM'], ['phone', 'Phone', 'KeyP'], ['recentre', 'Camera behind', 'KeyV']];
let bindWait = null;
const arrowNames = {ArrowUp:'↑', ArrowDown:'↓', ArrowLeft:'←', ArrowRight:'→'};
const keyName = c => arrowNames[c] || c.replace(/^Key|^Digit/, '').replace('ShiftLeft', 'Shift').replace('ShiftRight', 'R-Shift').replace('Space', 'Space');
function bindMap() { const m = {}; for (const [k, , d] of BINDS) { const c = (SET.binds || {})[k]; if (c && c !== d) m[c] = d; } return m; }
function editingControl(target) {
  return target?.isContentEditable || !!target?.closest?.('input, textarea, select');
}
for (const type of ['keydown', 'keyup']) addEventListener(type, e => {
  if (chronicleActive || !e.isTrusted || editingControl(e.target)) return;
  if (bindWait && type === 'keydown') { e.preventDefault(); e.stopImmediatePropagation(); if (e.code !== 'Escape') { (SET.binds ||= {})[bindWait] = e.code; saveSet(); sfx('quest'); } bindWait = null; renderBag(); return; }
  const to = bindMap()[e.code]; if (!to) return;
  e.preventDefault(); e.stopImmediatePropagation(); dispatchEvent(new KeyboardEvent(type, { code: to, repeat: e.repeat }));
}, true);
addEventListener('keydown', e => {
  if (chronicleActive || keeperOpen || document.getElementById('findBox')?.open || P.stats.lostForest?.line!=null) return;
  if (editingControl(e.target)) return;
  keys[e.code] = true; unlock();
  if (phView === 'beat' && phoneOpen() && BEAT.key(e)) { e.preventDefault(); return; }
  if (!started || P.dead) return;
  if (document.getElementById('ecPause')) { if (e.code === 'Escape' || e.code === 'KeyP') { closePause(); e.preventDefault(); } return; }
  if (photoOn) { if (e.code === 'Escape' || e.code === 'KeyP') photoMode(false); return; }
  if (phoneOpen()) { if (e.code === 'Escape' && phView) { if (!e.repeat) phoneStepBack(); e.preventDefault(); } else if (e.code === 'Escape' || e.code === 'KeyP' || e.code === 'Tab') { closePhone(); e.preventDefault(); } else if (e.code === 'KeyM') phoneLaunch('map'); else if (e.code === 'KeyB') phoneLaunch('bag'); return; }
  if ($('#bag').classList.contains('open')) { // menu keys: tabs with arrows / Q E / 1-6, close with Esc, B or Tab
    const i = TABS.indexOf(menuTab);
    if (e.code === 'ArrowRight' || e.code === 'KeyE') setTab(TABS[(i + 1) % TABS.length]);
    else if (e.code === 'ArrowLeft' || e.code === 'KeyQ') setTab(TABS[(i + TABS.length - 1) % TABS.length]);
    else if (/^Digit[1-6]$/.test(e.code)) setTab(TABS[+e.code.slice(5) - 1]);
    else if (e.code === 'Escape' || e.code === 'KeyB' || e.code === 'KeyC' || e.code === 'Tab') { toggleBag(false); e.preventDefault(); if (e.code === 'Escape') backToPhone(); else phoneBack = false; }
    else if (e.code === 'KeyM') { toggleBag(false); toggleMap(true); }
    return;
  }
  if ($('#map').classList.contains('open')) {
    if (e.code === 'Escape' || e.code === 'KeyM') { toggleMap(false); if (e.code === 'Escape') backToPhone(); else phoneBack = false; } else if (e.code === 'KeyB') { toggleMap(false); toggleBag(true); } return; }
  if (e.repeat) return;
  if (DASH.auto() && !paused && !buildOn) {
    if (e.code==='KeyH') { DASH.honk(); return; }
    if (e.code==='KeyC') { DASH.action('cruise'); return; }
  }
  if (buildOn && aimC && /^(Key[WASD]|Arrow)/.test(e.code) && performance.now() - aimAt > 1500) aimC = null; // walking with the keys: go back to the tile you face
  if(kitPlan){
    if(['Escape','KeyF'].includes(e.code))toggleBuild(false);
    if(['Enter','Space','KeyJ'].includes(e.code)){e.preventDefault();keys[e.code]=false;confirmKit();}
    return;
  }
  if (buildOn && e.code === 'KeyQ') { const t = buildTile(), w = pieceAt(t.tx, t.ty), k = w && (w.piece || 'wall'); if (k && groupOf(k)) { buildGroup = groupOf(k); setPiece(k); } return; } // pick the piece you point at
  if (buildOn && /^Digit[1-9]$/.test(e.code)) { const k = GROUPS.find(g => g[0] === buildGroup)[2][+e.code.slice(5) - 1]; if (k) setPiece(k); return; }
  if (buildOn && e.code === 'KeyR') { setGroup(GROUPS[(GROUPS.findIndex(g => g[0] === buildGroup) + 1) % GROUPS.length][0]); return; }
  if (buildOn && e.code === 'KeyX') { setPiece('remove'); return; }
  if (e.code === 'KeyX') jump();
  if (e.code === 'KeyP') { openPhone(); return; }
  if (e.code === 'Space' || e.code === 'KeyJ') { attack(); e.preventDefault(); }
  if (e.code === 'KeyK'&&!onForestPath()&&!exploringEclipse()) SKATE.toggle();
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') dash();
  if (e.code === 'KeyL' || e.code === 'KeyQ') storm();
  if (e.code === 'KeyE') use();
  if (e.code === 'Digit1' || e.code === 'KeyU') useArt(P.slots[0]);
  if (e.code === 'Digit2' || e.code === 'KeyI') useArt(P.slots[1]);
  if (e.code === 'Digit3' || e.code === 'KeyO') useArt(P.slots[2]);
  if (e.code === 'Digit4') useArt('flare');
  if (e.code === 'Digit5') useArt('cross');
  if (e.code === 'KeyF' && sealOn()) { castSeal(); return; }
  if (e.code === 'KeyT' && sealOn()) { sealNext(); return; }
  if (e.code === 'KeyF') { if(exploringEclipse()&&!buildOn)toggleBag(true,'craft');else toggleBuild(); }
  if (e.code === 'KeyV') camRecentre();
  if (e.code === 'KeyM') toggleMap();
  if (e.code === 'KeyL' || e.code === 'KeyN') { if ($('#journal').classList.contains('open')) { closeJournal(); phoneBack = false; } else openJournal(); }
  if (e.code === 'KeyC' || e.code === 'KeyB' || e.code === 'Tab') { toggleBag(); e.preventDefault(); }
  if (e.code === 'Escape') { const jo = $('#journal').classList.contains('open'); closeJournal(); if (jo) backToPhone(); toggleBag(false); toggleMap(false); closeSocial(); closeTalk(); closeJobs(); }
  if (e.code === 'Enter' && started && !onForestPath()) { openChat(); e.preventDefault(); }
  if (e.code === 'KeyH') quaff();
  if (e.code === 'KeyG' && started && !sceneHandsBusy()) { const o = WS().own; equip(o[(o.indexOf(wepId()) + 1) % o.length], true); sfx('ui'); }
  if (e.code === 'KeyZ' && started && !sceneHandsBusy()) equip('fist', true);
  if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && started && !paused) stanceDown();
  if (e.code === 'KeyY' && started) reload();
  if (e.code === 'KeyV' && started) SIGHT.held = true;
  if (e.code === 'KeyR' && !buildOn && P.car) { nextStation(); return; }
  if (e.code === 'KeyR' && !buildOn) { if (PK.flying || ((P.stats.mounts || []).includes('dragon') && FLOOR === 1 && !P.car && !P.riding)) skyDragon(); else ride(); return; }
  if (e.code === 'KeyT' && !buildOn && !onForestPath() && !exploringEclipse()) { const w = [...bots, ...net.peers.values()].map(w => [w, Math.hypot(whoPos(w).x - P.x, whoPos(w).y - P.y)]).filter(a => a[1] < 120).sort((a, b) => a[1] - b[1])[0]; if (w) socialT === w[0] ? closeSocial() : openSocial(w[0]); }
});
addEventListener('keyup', e => { keys[e.code] = false; if (e.code === 'KeyV') SIGHT.held = false; if ((e.code === 'ControlLeft' || e.code === 'ControlRight') && stanceHold) stanceUp(); });
// controllers (standard mapping): left stick or d-pad moves (push it to the rim to sprint), right stick looks, A attack, B dash (hold to sprint),
// X use, Y storm, LB/RB/LT the three art slots, RT tonic, Back map, Start menu, left-stick click ride, right-stick click wave at the nearest wanderer
const PAD_KEYS = ['Space', 'ShiftLeft', 'KeyE', 'KeyQ', 'Digit1', 'Digit2', 'Digit3', 'KeyH', 'KeyM', 'KeyB', 'KeyR', 'KeyT', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
let triggerGas = 0, triggerBrake = 0;
const padDown = {}; let padStick = [0, 0], padSeen = false, padLook = null, padTilt = 0;
// stick response, shared by the touch stick and a controller: a radial dead zone, then a gentle curve that reaches full speed a little
// before the rim, so a light tilt walks with fine control and a firm push runs. Returns [x, y, tilt 0..1]
function shapeStick(x, y, dz, full = 0.85, pw = 1.25) {
  const m = Math.hypot(x, y); if (m <= dz) return [0, 0, 0];
  const u = Math.min(1, (m - dz) / (1 - dz)), o = Math.pow(Math.min(1, u / full), pw); return [x / m * o, y / m * o, u];
}
function pollPad() {
  const gp = navigator.getGamepads && [...navigator.getGamepads()].find(g => g && g.connected);
  if (!gp) {
    if (padSeen) {
      for (const code of PAD_KEYS) if (padDown[code]) {
        padDown[code] = false;
        dispatchEvent(new KeyboardEvent('keyup', { code }));
      }
      padSeen = false;
    }
    triggerGas = triggerBrake = padTilt = 0; padStick = [0,0]; padLook = null; return;
  }
  const pedals = P.car && !P.car.air && gp.mapping === 'standard';
  triggerGas = pedals ? gp.buttons[7]?.value || 0 : 0;
  triggerBrake = pedals ? gp.buttons[6]?.value || 0 : 0;
  if (!padSeen) { padSeen = true; toast('🎮 Controller ready: A attack · B dash (hold to sprint) · X use · right stick looks · Start menu'); }
  const s = shapeStick(gp.axes[0] || 0, gp.axes[1] || 0, 0.16, 0.9, 1.3); padStick = [s[0], s[1]]; padTilt = s[2];
  const l = shapeStick(gp.axes[2] || 0, gp.axes[3] || 0, 0.14, 1, 1.6); padLook = l[2] ? [l[0], l[1]] : null; // a steeper curve on the look stick: small nudges aim finely
  PAD_KEYS.forEach((code, i) => {
    const b = gp.buttons[i], on = !(pedals && (i === 6 || i === 7)) && !!b && (b.pressed || b.value > 0.5);
    if (on === !!padDown[code]) return;
    padDown[code] = on; dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code }));
  });
}
function readKeys() {
  const kx = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const ky = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  return [kx + padStick[0], ky + padStick[1]];
}
const drivePad = { gas: false, brake: false, boost: false }; // the on-screen pedals while you drive
function moveIn() { const [kx, ky] = readKeys(), x = input.x + kx, y = input.y + ky; return r3 ? r3.rot(x, y) : [x, y]; } // in 3D, up on the stick is away from the camera
// sprint: hold the stick at the rim for a moment, or hold Shift / B (a tap still dashes), and you break into a run while no foe is close
let sprintHold = 0;
function sprintWant(dt, mag, allowed=true) {
  const tilt = Math.max(stick.tilt, padTilt);
  sprintHold = allowed && mag>.5 && SET.sprint !== false && tilt > 0.97 ? sprintHold + dt : 0;
  if (sprintLock) { sprintIdle = mag > 0.1 ? 0 : sprintIdle + dt; if (sprintIdle > 1.2) setSprint(false); } // the Sprint button stays on while you keep moving
  return allowed && mag > 0.5 && (keys.ShiftLeft || keys.ShiftRight || keys.KeyK || sprintHold > 0.35 || sprintLock);
}
let sprintLock = false, sprintIdle = 0;
/* Stance: '' standing, 'crouch' (quieter, slower, harder to notice) or 'crawl' on hands and knees (slower still,
   quieter still). A tap of Ctrl or the button crouches and stands; holding either crawls. */
function stanceBlocked() { return P.car || P.riding || P.pk || SKATE.on || P.swim || P.dead || BUS.riding || CAB.riding || MONO.riding; }
function setStance(s = '') { if (s && stanceBlocked()) s = '';
  if (s === 'crawl' && childActive()) { const b = childBeat() || {}; if (b.asElias && !b.noBaby) s = 'crouch'; } /* with the baby in his coat, Elias keeps low but stays on his feet */ if ((P.stance || '') === s) return; P.stance = s; if (s && sprintLock) setSprint(false);
  const b = $('#bCrouch'); if (b) { b.classList.toggle('on', !!s); b.classList.toggle('crawl', s === 'crawl'); b.setAttribute('aria-pressed', String(!!s)); b.querySelector('small').textContent = s === 'crawl' ? 'Crawl' : s ? 'Low' : 'Crouch'; }
  document.body.classList.toggle('crouched', !!s); }
let stanceHold = 0, stanceLong = false;
function stanceDown() { clearTimeout(stanceHold); stanceLong = false; stanceHold = setTimeout(() => { stanceLong = true; setStance(P.stance === 'crawl' ? 'crouch' : 'crawl'); buzz(10); }, 420); }
function cancelStance() {
  clearTimeout(stanceHold);
  stanceHold = 0;
}
function stanceUp() { clearTimeout(stanceHold); stanceHold = 0; if (!stanceLong) setStance(P.stance ? '' : 'crouch'); stanceLong = true; }
function setSprint(on = !sprintLock) { sprintLock = on; sprintIdle = 0; $('#bSprint').classList.toggle('on', on); $('#bSprint').setAttribute('aria-pressed', on); }
// jump: a hop on the spot, or forward along the stick; it lands only on clear ground and clears low things like rocks and fences
function jump() {
  if(P.pk?.rock||nearRock()){use({rock:true,k:"Climb"});return}
  if (P.car || (BUS.riding || CAB.riding || MONO.riding || WHEEL.riding || BALLOON.riding)) return;
  if (SKATE.on) { SKATE.ollie(); return; } // on the board: an ollie
  if (P.pk) { if (P.pk.mode === 'roof' || P.pk.mode === 'zip') PK.launch(true); else if (P.pk.mode === 'fly') PK.flap(); return; } // off the roof with a leap: the glider opens; on the dragon, a wingbeat
  if (P.dead || P.art || P.riding || buildOn || P.jT > 0 || P.dashT > 0 || traveling) return;
  const [ix, iy] = moveIn(), m = Math.hypot(ix, iy), a = m > 0.1 ? Math.atan2(iy, ix) : P.angle, want = m > 0.1 ? 22 + 14 * (P.sprintK || 0) : 0;
  let d = 0; for (let k = want; k >= 4; k -= 2) { const lx = P.x + Math.cos(a) * k, ly = P.y + Math.sin(a) * k; if (blocked(lx, ly, 4)) continue; let ok = true; for (let q = 2; q < k && ok; q += 2) if (blocked(P.x + Math.cos(a) * q, P.y + Math.sin(a) * q, 3, true)) ok = false; if (ok) { d = k; break; } }
  P.jx0 = P.x; P.jy0 = P.y; P.jx1 = P.x + Math.cos(a) * d; P.jy1 = P.y + Math.sin(a) * d; P.jD = P.jT = 0.44; P.jH = 1.1; P.stuck = 0; sfx('jump'); buzz(8);
}
// eat the best food you carry (the quick slot); the action button still eats when there is nothing else to do
function eatBest() { if (P.dead || P.art) return; if (LIFE.eatBento() || KON.eatSnack()) { renderInv(); return; } if (!EAT_ORDER.some(eatItem)) { toast(FLOOR === 2 ? 'Nothing to eat. Hit ember bushes for emberberries or hunt boars.' : 'Nothing to eat. Hit bushes for frostberries or hunt hares.'); sfx('deny'); } renderInv(); }
// floating joystick on the move side (left, or right in the left-handed layout): it appears under your thumb, uses the same
// curve as a controller, and its base follows a thumb that runs past 1.3x the radius. At rest a faint ring shows where it lives.
const pad = $('#pad'), knob = $('#knob'), stick = { id: null, ox: 0, oy: 0, tilt: 0 }; let R = 50, padKey = '', paintId = null, bTap = null; const taps = new Map();
const touchUI = matchMedia('(pointer: coarse)').matches;
let keeperOpen=false;
// Only completed pulls belong to the save. Reopening during the reply resumes at the lamp.
let birchSignal=null;
const overlayOpen = () => keeperOpen || !!document.getElementById('ecPause') || P.stats.lostForest?.line!=null || CUTS?.id==='opening' || $('#bag').classList.contains('open') || $('#map').classList.contains('open') || $('#journal').classList.contains('open') || $('#phone').classList.contains('open') || !!document.querySelector('#findBox[open], #eats.open, #metro.open, #metroRide.on, #kon.open, #atm.open, #subSheet.open, #homeSheet.open, #roomSheet.open, #gymSheet.open, #bondSheet.open, #cvSheet.open, #shiftSheet.open');
// Reserve only the lower movement corner. The renderer shares this boundary.
const moveSide = (x,y) => y >= gameHeight*.46 && (SET.lefty ? x > innerWidth*.5 : x < innerWidth*.5);
const edgeZone = x => SET.lefty ? x > innerWidth - 20 : x < 20; // leave the screen edge to the system's back swipe
let UIZ = 1; /* big screens (the unfolded Duo) draw the whole HUD larger; anything placed from touch coordinates divides by this */
function stickSize() { UIZ = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--uiz')) || 1; R = Math.round(43 * (SET.stickSz || 100) / 100 * UIZ); pad.style.setProperty('--R', (R / UIZ).toFixed(1) + 'px'); padKey = ''; }
function placePad(x, y) { pad.style.left = x / UIZ + 'px'; pad.style.top = y / UIZ + 'px'; }
function knobAt(dx, dy) { knob.style.transform = `translate(calc(-50% + ${(dx / UIZ).toFixed(1)}px), calc(-50% + ${(dy / UIZ).toFixed(1)}px))`; }
const VIEW = { w: 0, h: 0 }; for (const ev of ['resize', 'orientationchange', 'pageshow']) addEventListener(ev, () => { VIEW.w = 0; stickSize(); });
function padTick() { // the resting hint, and the sprint glow while you run
  if (stick.id !== null) { pad.classList.toggle('run', (P.sprintK || 0) > 0.5); return; }
  if (!VIEW.w) { VIEW.w = innerWidth; VIEW.h = gameHeight; } /* read once per resize: reading the window size every frame forces a layout */
  const show = touchUI && (SET.stickOp ?? 100) > 0 && !buildOn && !P.dead, x = SET.lefty ? VIEW.w - R - 44 : R + 44, y = VIEW.h - R - Math.min(150, VIEW.h * 0.16), key = `${show}|${x}|${y}`;
  if (key === padKey) return; padKey = key; pad.classList.toggle('idle', show); if (show) { placePad(x, y); knobAt(0, 0); }
}
addEventListener('touchstart', e => {
  unlock();
  if (!started || P.dead || overlayOpen()) return;
  lastTouch = performance.now();
  if(bTap && e.touches.length>1)bTap.mv=99;
  for (const t of e.changedTouches) {
    if (!buildOn && worldPt(t) && !t.target.closest('#pmenu,#talk,#chatbar,#party')) taps.set(t.identifier, { x: t.clientX, y: t.clientY, t0: e.timeStamp }); // a quick, still tap on a person talks to them (checked on release, so a thumb put down to steer never opens a menu)
    if (buildOn && paintId === null && e.touches.length===1 && !moveSide(t.clientX,t.clientY) && worldPt(t)) { paintId = t.identifier; bTap = { x: t.clientX, y: t.clientY, t0: e.timeStamp, mv: 0 }; if (r3 || kitPlan) continue; aimC = { x: t.clientX, y: t.clientY }; paint(true); continue; } // build mode: tap the world to place; in 3D a drag still turns the camera
    if (stick.id !== null || !moveSide(t.clientX,t.clientY) || edgeZone(t.clientX) || t.target.closest('button,#mini,.quest,#pmenu,#talk,#eats,#metro,#kon,#atm,#subSheet,#homeSheet,#roomSheet,#busCard,#cabCard,#chatbar,#party,#jobbox,#chestbox,#hotbar')) continue;
    stick.id = t.identifier; stick.ox = t.clientX; stick.oy = t.clientY; stick.t0 = performance.now(); stick.mv = 0; stick.sx = t.clientX; stick.sy = t.clientY; stick.tilt = 0; stick.go = 0;
    placePad(t.clientX, t.clientY); pad.classList.remove('idle', 'dir', 'run'); pad.classList.add('on'); knobAt(0, 0); padKey = '';
  }
}, { passive: true });
addEventListener('touchmove', e => {
  for (const t of e.changedTouches) if (t.identifier === paintId) { if (r3 || kitPlan) { if (bTap) bTap.mv = Math.max(bTap.mv, Math.hypot(t.clientX - bTap.x, t.clientY - bTap.y)); } else { aimC = { x: t.clientX, y: t.clientY }; paint(); } }
  for (const t of e.changedTouches) if (t.identifier === stick.id) {
    stick.mv = Math.max(stick.mv, Math.hypot(t.clientX - stick.sx, t.clientY - stick.sy));
    let dx = t.clientX - stick.ox, dy = t.clientY - stick.oy, m = Math.hypot(dx, dy);
    if (!stick.go) { stick.go = 1; if (m > 5 && m < 30) { stick.ox += dx / m * (m - 4); stick.oy += dy / m * (m - 4); placePad(stick.ox, stick.oy); dx = t.clientX - stick.ox; dy = t.clientY - stick.oy; m = Math.hypot(dx, dy); } } /* the browser swallows the first few pixels of a drag; start the stick from where the drag is first reported, so the slowest speeds are reachable */
    if (m > R * 1.3) { stick.ox += dx / m * (m - R * 1.3); stick.oy += dy / m * (m - R * 1.3); placePad(stick.ox, stick.oy); dx = t.clientX - stick.ox; dy = t.clientY - stick.oy; m = Math.hypot(dx, dy); }
    const s = shapeStick(dx / R, dy / R, P.car ? 0.055 : 0.08, 0.92, P.car ? 1 : 1.65); /* on foot the speed follows how far the stick is pushed: a nudge creeps, half way is a slow walk, the rim is a full walk */ input.x = s[0]; input.y = s[1]; stick.tilt = s[2];
    const k = Math.min(m, R) / (m || 1); knobAt(dx * k, dy * k);
    pad.style.setProperty('--a', Math.atan2(dy, dx).toFixed(3) + 'rad'); pad.classList.toggle('dir', s[2] > 0);
  }
  if (started && !overlayOpen() && e.cancelable) e.preventDefault();
}, { passive: false });
const endTouch = e => {
  unlock();lastTouch=performance.now();
  for(const t of e.changedTouches){
    const tp=taps.get(t.identifier);
    taps.delete(t.identifier);
    if(tp&&e.type==='touchend'&&!buildOn&&started&&!P.dead&&!overlayOpen()&&
      e.timeStamp-tp.t0<300&&Math.hypot(t.clientX-tp.x,t.clientY-tp.y)<12){
      // A consumed tap opens a panel under the finger. Suppress the
      // synthetic click so it cannot also choose an answer or fold it.
      if(tapPerson(tp.x,tp.y)&&e.cancelable)e.preventDefault();
    }
  }
  for(const t of e.changedTouches)if(t.identifier===paintId){
    paintId=null;
    if(e.type==='touchend'&&(r3||kitPlan)&&bTap&&buildOn&&bTap.mv<10&&e.timeStamp-bTap.t0<(window.__dbg?5000:420)){
      selectGround(t.clientX,t.clientY);
    }
    aimC=null;bTap=null;
  }
  for (const t of e.changedTouches) if (t.identifier === stick.id) {
    if (e.type === 'touchend' && buildOn && stick.mv < 9 && performance.now() - stick.t0 < 320 && worldPt(t)) { selectGround(t.clientX,t.clientY); } // a quick tap on the stick side places too
    stick.id = null; stick.tilt = 0; input.x = input.y = 0; pad.classList.remove('on', 'dir', 'run'); padKey = ''; } };
addEventListener('touchend', endTouch,{passive:false}); addEventListener('touchcancel', endTouch);
// action buttons fire on touch-down (no 300 ms wait) and light up while held, since a prevented touch never gets :active
const tap = (id, fn) => { const b = $(id), up = () => b.classList.remove('down'); b.addEventListener('touchstart', e => { e.preventDefault(); unlock(); b.classList.add('down'); fn(); }, { passive: false }); b.addEventListener('touchend', up); b.addEventListener('touchcancel', up); b.addEventListener('mousedown', e => { e.preventDefault(); unlock(); fn(); }); };
for (const [id, ic] of [['#bAtk', 'atk'], ['#bDash', 'dash'], ['#bJump', 'jump'], ['#bSprint', 'sprint'], ['#bStorm', 'burst']]) $(id).insertAdjacentHTML('beforeend', svgI(ic, ic === 'atk' ? 'a' : ''));
$('#bAtk').insertAdjacentHTML('beforeend', svgI('plus', 'b')); $('#bPhone .pic').innerHTML = svgI('pause'); $('#bBeast').innerHTML = svgI('book'); $('#bMed').innerHTML = svgI('moon'); $('#phShot').innerHTML = '<i></i>';
{ const hb = $('#hbW'), pick = e => { const w = e.target.closest('[data-wep]'); if (!w) return; e.preventDefault(); e.stopPropagation(); if(sceneHandsBusy())return; unlock(); if (w.classList.contains('cur') && WEP[w.dataset.wep].gun && P.reloadT <= 0 && e.type !== 'click' && (performance.now() - (w._t || 0)) < 300) { reload(); return; } w._t = performance.now(); equip(w.dataset.wep); };
  let swipe;
  hb.addEventListener('touchstart',e=>{
    if(hb.scrollWidth<=hb.clientWidth){pick(e);return;}
    e.preventDefault();e.stopPropagation();
    swipe={x:e.changedTouches[0].clientX,start:hb.scrollLeft,moved:false};
  },{passive:false});
  hb.addEventListener('touchmove',e=>{
    if(!swipe)return;
    e.preventDefault();e.stopPropagation();
    const dx=e.changedTouches[0].clientX-swipe.x;
    if(Math.abs(dx)>6)swipe.moved=true;
    if(swipe.moved)hb.scrollLeft=swipe.start-dx;
  },{passive:false});
  hb.addEventListener('touchend',e=>{if(swipe && !swipe.moved)pick(e);swipe=null;},{passive:false});
  hb.addEventListener('touchcancel',()=>{swipe=null;});
  hb.addEventListener('click', e => { if (performance.now() - lastTouch < 600) return; pick(e); }); }
tap('#bTonic', () => quaff()); tap('#bBoard', () => SKATE.toggle()); tap('#bAtk', () => attack()); tap('#bDash', () => dash()); tap('#bStorm', () => storm()); tap('#bUse', () => use());
let useMoreT = 0, useMoreK = '', useMoreL = [];
$('#useMore').addEventListener('pointerdown', e => { const b = e.target.closest('[data-um]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const m = useMoreL[+b.dataset.um]; if (m) { use(m); useMoreT = 0; } });
const heldControls = [];
function holdButton(element, handlers) {
  heldControls.push(bindHold(element, handlers));
  element.addEventListener('contextmenu', event => event.preventDefault());
}
tap('#bRide', () => ride());
{
  let timer;
  holdButton($('#bSeal'), {
    start(event) {
      event.preventDefault();
      timer = setTimeout(() => { timer = null; sealNext(); buzz(14); }, 330);
    },
    finish() {
      clearTimeout(timer);
      if (timer !== null) castSeal();
    },
    cancel() { clearTimeout(timer); }
  });
}
tap('#bBeast', () => openBestiary()); tap('#bMed', () => meditate()); tap('#bJump', () => jump()); { const b = $('#bCrouch'); if (b) { b.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="14.5" cy="5" r="2"/><path d="M13 8.5 8.5 12l3 2.5-1 5.5"/><path d="M8.5 12 6 16.5h4.5"/><path d="M13 8.5l3.5 3.5H20"/></svg><small>Crouch</small>';
  holdButton(b, {
    start(event) { event.preventDefault(); stanceDown(); },
    finish() { if (stanceHold) stanceUp(); },
    cancel: cancelStance
  });
} }
tap('#bSprint', () => { setSprint(); sfx('ui'); }); tap('#bEat', () => eatBest());
tap('#bA1', () => useArt(P.slots[0])); tap('#bA2', () => useArt(P.slots[1])); tap('#bA3', () => useArt(P.slots[2]));
$('#bagClose').addEventListener('click', () => { sfx('ui'); toggleBag(false); backToPhone(); });
$('#bag').addEventListener('click', e => { if (e.target === $('#bag')) toggleBag(false); });
$('#mini').addEventListener('click', e => { if (SIGHT.swallow) { SIGHT.swallow = false; e.stopImmediatePropagation(); return; } toggleMap(); });
// press and hold the minimap for Elemental Sight (V on a keyboard); a plain tap still opens the map
{
  let timer;
  function endSight() { clearTimeout(timer); SIGHT.held = false; }
  holdButton($('#mini'), {
    leave: true,
    start() {
      SIGHT.swallow = false;
      timer = setTimeout(() => { SIGHT.held = SIGHT.swallow = true; buzz(12); }, 260);
    },
    finish: endSight,
    cancel() { endSight(); SIGHT.swallow = false; }
  });
}
$('#mapClose').addEventListener('click', () => { toggleMap(false); backToPhone(); });
$('#map').addEventListener('click', e => { if (e.target === $('#map')) toggleMap(false); });
// tap the sword for one swing, hold it to keep swinging; a tap mid-swing is buffered and lands as soon as the swing allows
let holdAtk = false, mouseAtk = false;
$('#bAtk').addEventListener('touchstart', () => holdAtk = true, { passive: true });
$('#bAtk').addEventListener('touchend', () => holdAtk = false); $('#bAtk').addEventListener('touchcancel', () => holdAtk = false);
// mouse look on a computer: click the world and the pointer locks to the game (Esc frees it). Then the left button swings
// (hold to keep swinging), the right button dashes, the middle button swings the view behind you, and the wheel zooms.
const ptrLocked = () => !!r3 && document.pointerLockElement === r3.canvas;
const camRecentre = () => { if (r3 && r3.recentre) r3.recentre(); };
const busyUi = () => overlayOpen() || !!document.querySelector('#talk.open,#pmenu.open,#chatbar.open,#jobbox.open,#chestbox.open,#gatebox.open');
addEventListener('mousedown', e => { if (!ptrLocked() || !started || P.dead) return; e.preventDefault(); unlock();
  if (e.button === 0) { holdAtk = mouseAtk = true; attack(); } else if (e.button === 2) dash(); else if (e.button === 1) camRecentre(); });
addEventListener('mouseup', e => { if (e.button === 0 && mouseAtk) holdAtk = mouseAtk = false; });
document.addEventListener('pointerlockchange', () => { if (!ptrLocked()) { if (mouseAtk) holdAtk = mouseAtk = false; return; }
  if (!SET.plockSeen) { SET.plockSeen = 1; saveSet(); toast('Mouse look: click to swing, right-click to dash, wheel to zoom. Esc frees the cursor.', 4200); } });

/* ---------- feedback ---------- */
function burst(x, y, col, n = 8, sp = 40, life = 0.5, grav = 60) {
  if (parts.length > 420) return;
  for (let i = 0; i < n; i++) { const a = rand(0, 7); parts.push({ x, y, vx: Math.cos(a) * rand(sp * 0.3, sp), vy: Math.sin(a) * rand(sp * 0.3, sp) - 20, life, max: life, col, grav, sz: Math.random() < 0.3 ? 2 : 1 }); }
}
function float(x, y, text, col = '#fff', big = false) { texts.push({ x, y, text, col, life: big ? 1.2 : 1, big, pop: big ? 0.15 : 0 }); }
function bolt(x0, y0, x1, y1, jag = 6, life = 0.22) { bolts.push({ ...boltPath(x0, y0, x1, y1, jag), life, max: life, x1, y1 }); }
function applyUi() {
  const r = document.documentElement.style, o = SET.stickOp ?? 100; r.setProperty('--ui', (SET.ui || 100) / 100);
  r.setProperty('--stick-a', (0.55 + o * 0.0045).toFixed(2)); r.setProperty('--stick-g', (o * 0.0042).toFixed(2)); // the stick while held, and its resting hint
  document.body.classList.toggle('lefty', !!SET.lefty);
  document.body.classList.toggle('enlargedHud', SET.ui > 100);
  document.body.classList.toggle('calm', !!SET.calm);
  stickSize();
}
applyUi();
function shake(a, dirA = null, k = 0) { if (SET.steady || SET.reduceMotion) return; if (!SET.shake) { a *= 0.25; k *= 0.25; } trauma = Math.min(1, trauma + a); if (dirA !== null) { kick.x += Math.cos(dirA) * k; kick.y += Math.sin(dirA) * k; } }
function stop(s) { hitStop = Math.max(hitStop, s); }
let toastT = 0;
function toast(msg, ms = 2800) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms * (SET.longMessages ? 2 : 1)); }
function chat(name, msg, cls = '') {
  const log = $('#chat'), row = document.createElement('div');
  row.className = 'line ' + cls; row.innerHTML = name ? `<b></b> <span></span>` : `<span></span>`;
  if (name) row.querySelector('b').textContent = name; row.querySelector('span').textContent = msg;
  /* spoken lines are subtitles at the foot of the screen, never a corner log */
  document.getElementById('siteBanner')?.remove();
  const subs = $('#subs'), talk = $('#talk'), hold = Math.min(7000, 1700 + msg.length * 55) * (SET.longMessages ? 2 : 1);
  if (subs) { const last = subs.lastChild; if (last && last.dataset.k === name + '|' + msg) last.remove();
    row.dataset.k = name + '|' + msg; subs.appendChild(row); while (subs.children.length > 2) subs.firstChild.remove();
    subs.style.bottom = talk && talk.classList.contains('open') && !document.body.classList.contains('scene') ? Math.round((gameHeight - talk.getBoundingClientRect().top) / UIZ + 10) + 'px' : '';
    requestAnimationFrame(() => row.classList.add('in'));
    setTimeout(() => { row.classList.remove('in'); setTimeout(() => row.remove(), 450); }, hold); }
  chatLog.push({ name, msg, cls }); if (chatLog.length > 80) chatLog.shift(); if ($('#chatbar').classList.contains('open')) renderHist();
}
// chat history, shown above the input while you type; filter by channel
const chatLog = []; let histTab = 'all';
const HIST_TABS = [['all', 'All'], ['say', 'Say'], ['party', 'Party'], ['crew', 'Crew'], ['wh', 'Whisper'], ['sys', 'System']];
const histOf = l => l.cls.includes('crew') ? 'crew' : l.cls.includes('wh') ? 'wh' : l.cls.includes('party') ? 'party' : !l.name ? 'sys' : 'say';
function renderHist() {
  const box = $('#chatHist'); if (!box) return;
  const rows = chatLog.filter(l => histTab === 'all' || histOf(l) === histTab).slice(-40);
  box.innerHTML = `<div class="htabs">${HIST_TABS.map(([k, n]) => `<button type="button" class="${histTab === k ? 'on' : ''}" data-hist="${k}">${n}</button>`).join('')}</div><div class="hrows">${rows.map(l => `<div class="line ${l.cls}">${l.name ? '<b></b> ' : ''}<span></span></div>`).join('') || '<div class="line sys"><span>Nothing here yet.</span></div>'}</div>`;
  const els = box.querySelectorAll('.hrows .line'); rows.forEach((l, i) => { if (l.name) els[i].querySelector('b').textContent = l.name; els[i].querySelector('span').textContent = l.msg; });
  const r = box.querySelector('.hrows'); r.scrollTop = r.scrollHeight;
}
const bannerQ = []; let bannerOn = false;
function banner(small, big, sub = '', cls = '', ms = 3000) { // the system message across the middle of the screen; they queue, never overwrite
  bannerQ.push([small, big, sub, cls, ms]); if (!bannerOn) nextBanner();
}
function nextBanner() {
  const b = bannerQ.shift(), el = $('#banner'); if (!b) { bannerOn = false; return; }
  const [small, big, sub, cls, ms] = b; bannerOn = true; el.className = ''; void el.offsetWidth;
  el.querySelector('small').textContent = small; el.querySelector('b').textContent = big; el.querySelector('span').textContent = sub;
  el.className = 'on ' + cls;
  setTimeout(() => { el.classList.remove('on'); setTimeout(nextBanner, 450); }, bannerQ.length ? Math.min(ms, 2200) : ms);
}
// polygon shatter: the body breaks into glowing shards that spin out and fade
function shatter(x, y, cols, n = 22, big = false) {
  for (let i = 0; i < n && shards.length < 360; i++) {
    const a = rand(0, Math.PI * 2), sp = rand(25, big ? 120 : 75);
    shards.push({ x: x + rand(-3, 3), y: y + rand(-4, 4), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp * 0.8 - rand(10, 40), life: rand(0.5, big ? 1.6 : 0.95), max: 1, rot: rand(0, 4), vr: rand(-14, 14), col: pick(cols), sz: Math.random() < (big ? 0.5 : 0.3) ? 3 : 2 });
  }
  for (const s of shards) if (s.max === 1) s.max = s.life;
  rings.push({ x, y, life: big ? 0.6 : 0.35, max: big ? 0.6 : 0.35, r: big ? 40 : 14, col: cols[0] });
  impacts.push({ x, y, life: 0.16, max: 0.16, big: true }); sfx('shatter');
}
const cityThreads = [
  ['Who left a bike by the fountain?', 'If it has a basket full of petals… that’s mine.'],
  ['I tried to take a shortcut across the roofs.', 'You landed on the bus again, didn’t you?'],
  ['One more delivery and I can afford dinner.', 'Meet you at Nettle’s. I saved the corner seats.'],
  ['Best sound in Aozora?', 'The little bell when you walk into the shop.'],
  ['I can see the whole park from up here.', 'Wave! I’m by the fountain.'],
  ['My first day, I got lost two streets from the Agency.', 'I still do that. GPS is carrying this team.'],
  ['Anyone up for a race?', 'After my shift. No shortcuts through the plaza.'],
  ['Did anyone else see that streak in the sky?', 'I looked down for ONE second.'],
  ['I finally got the timing right on that jump.', 'Teach me. My knees are begging you.'],
  ['What do you bring to a gate break?', 'Snacks, friends and a very convincing exit plan.'],
  ['I found a quiet spot above the tracks.', 'Keep it secret until I get there.'],
  ['First paycheck! What should I buy?', 'Save a little. Spend the rest on something ridiculous.']
];
let threadIndex = 0, nextThread = 12;
function cityExchange(b) {
  if (!SET.chatter || FLOOR !== 1 || time < nextThread || boss || P.dead || bots.length < 2) return false;
  nextThread = time + rand(19,32);
  const other = pick(bots.filter(q => q !== b));
  const lines = clock.rain && threadIndex % 3 === 0 ? ['Anyone got a spare umbrella?', 'Come under the awning. We can wait it out.'] :
    P.car && threadIndex % 2 === 0 ? ['Who’s driving today?', 'I call the window seat. Radio’s yours.'] :
    clock.night && threadIndex % 3 === 1 ? ['Anyone still awake?', 'Night shift. The city looks different from here.'] :
    cityThreads[threadIndex % cityThreads.length];
  threadIndex++;
  botSay(b, lines[0]);
  setTimeout(() => { if (started && FLOOR === 1 && !P.dead && !paused && SET.chatter) botSay(other,lines[1]); }, 2300);
  return true;
}
function botSay(b, msg) { if (onForestPath()||exploringEclipse()) return; /* no wanderer chatter inside the story */ b.say = msg; b.sayT = 4; chat(b.name, msg); }
/* iPhones have no vibrate call. Since iOS 18 a tap on a hidden switch control makes the system haptic tick, so that stands in (one tick, at most every 70 ms) */
const IS_IOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); let iosTick = null, iosTickAt = 0;
function buzz(ms) { if (SET.vib === false || !started) return; try {
  if (navigator.vibrate && !IS_IOS) { navigator.vibrate(ms); return; } if (!IS_IOS) return; const now = performance.now(); if (now - iosTickAt < 70) return; iosTickAt = now;
  if (!iosTick) { iosTick = document.createElement('label'); iosTick.setAttribute('aria-hidden', 'true'); iosTick.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none;overflow:hidden'; iosTick.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.appendChild(iosTick); }
  iosTick.click(); } catch {} } // a number of ms, or an on/off pattern

/* ---------- progression ---------- */
function gainXP(n) {
  n = Math.round(n * (1 + 0.1 * partyNear()) * (1 + (bonus('xp') + SOC.xpBonus()) / 100)); // a party near you: +10% each
  if (P.stats.restXP > 0) { const b = Math.min(P.stats.restXP, Math.ceil(n * 0.5)); P.stats.restXP -= b; n += b; } // well rested: half again as much, until the pool runs dry
  P.xp += n;
  while (P.xp >= needXP(P.lvl)) {
    P.xp -= needXP(P.lvl); P.lvl++; P.maxHp += 6; P.hp = P.maxHp; setTimeout(() => earnGlass(80), 1200);
    if(inTale())for(const h of honours){
      if((h.level===P.lvl||h.unit==='levels'&&P.lvl===h.goal)&&earned(P,h))toast('Title earned · '+h.name,3400);
    }
    const art = Object.values(ARTS).find(a => a.lvl === P.lvl && artOpen(a));
    sfx('level'); buzz([30, 50, 60]); banner('LEVEL UP', 'LEVEL ' + P.lvl, art ? `New skill: ${art.name}${exploringEclipse() ? ' · Pause → Skills' : art.key > 3 ? ' · set it in Phone → Skills' : ' [' + art.key + ']'}` : exploringEclipse()?'+6 max HP · Spend your point in Character':'+6 max HP · +1 attribute point (Phone → Profile)', 'level', 2800);
    burst(P.x, P.y - 8, '#92f9e7', 24, 70, 0.9, -10); rings.push({ x: P.x, y: P.y, life: 0.6, max: 0.6, r: 30, col: '#92f9e7' });
    chat('', `${P.name} reached level ${P.lvl}.` + (art ? ` Unlocked ${art.name}.` : ''), 'sys'); SOC.event('level', P.lvl);
  }
}
function give(item, n, x, y, quiet, batch=false) {
  P.inv[item] = (P.inv[item] || 0) + n; P.stats.got[item] = (P.stats.got[item] || 0) + n;
  if(batch)return;
  if (!quiet) float(x + rand(-3, 3), y, item === 'coin' ? '+'+tradeMoney(n) : `+${n} ${ITEM_NAMES[item]}`, item === 'essence' ? '#7be08f' : item === 'iron' ? '#ffb347' : '#eaf4ff');
  sfx(item === 'coin' ? 'coin' : 'pickup'); if (!quiet) buzz(5); renderInv();
}
// Search is a bonus. Existing automatic drops and quest credit stay intact.
// The records belong to this visit only and never retain a monster's rig.
let quillFlight=null;
const remains=[], pickupFX=[];
function pickupArc(item,source){
  /* the hand goes down for anything taken off the ground or a bush; wood, stone and berries come from blows, not a reach */
  if(!(source.type==='tree'||source.type==='rock'||source.type==='bush')&&!P.car&&!P.riding&&!P.pk&&Math.hypot(source.x-P.x,source.y-P.y)<3*T){P.pickAt=performance.now();P.pickX=source.x;P.pickY=source.y;}
  if(SET.reduceMotion || SET.calm || pickupFX.length>=20)return;
  pickupFX.push({item,x:source.x,y:source.y,age:0});
}
const salvage={slime:'gel',shade:'essence',hare:'hide',wolf:'hide',boar:'meat',drone:'iron',ember:'ember'};
function leaveLoot(e) {
  const item=salvage[e.kind] || 'coin';
  const n=item==='coin' ? (e.ty==='boss' ? 18 : 4+Math.floor(Math.random()*6)) : e.rare ? 2 : 1;
  if(remains.length>=32)remains.shift();
  remains.push({x:e.x,y:e.y,item,n,life:35,body:e.kind==='thug'});
}
function lootReach(q) {
  if(P.car || P.riding || P.sit || P.pk || P.jT>0 || P.dead || P.dashT>0 ||
     KON.inside || SUB.inside || HOME.inside || ROOM.inside)return Infinity;
  return Math.hypot(P.x-q.x,P.y-q.y);
}
const emptyGround=[];
const deposits=()=>P.stats.deposits?.[FLOOR] || emptyGround;
let streetCells=null, trailCells=null, streetWorld=null, cellKey=-1, activeFindCells=null;
const nearbyFinds=[];
function streetItems(){
  if(FLOOR!==1 || streetWorld!==world || !streetCells)return emptyGround;
  const i=Math.floor(P.x/(16*T)), j=Math.floor(P.y/(16*T)), key=j*1024+i;
  const cells=exploringEclipse()?trailCells:streetCells;
  if(cellKey!==key||activeFindCells!==cells){
    activeFindCells=cells;
    cellKey=key; nearbyFinds.length=0;
    for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++){
      const cell=cells.get(b*1024+a);
      if(cell)nearbyFinds.push(...cell);
    }
  }
  return nearbyFinds;
}
function opened(q){return P.stats.openFinds?.day===clock.day && P.stats.openFinds.ids[q.id];}
function placeItem(item){
  if(!droppable.has(item) || !(P.inv[item]>0))return;
  if(lootReach(P)!==0 || G3.indoor || P.swim || traveling || BUS.riding || CAB.riding ||
     MONO.riding || BALLOON.riding || WHEEL.riding)return toast('Stand on open ground to drop items.');
  const piles=((P.stats.deposits ||= {})[FLOOR] ||= []);
  const stack=piles.find(q=>q.item===item && lootReach(q)<22);
  if(stack)stack.n++;
  else {
    if(piles.length>=64)return toast('Pick up a stack on this floor first.');
    // Set supplies beside the route chevron so both stay visible.
    const offset=FLOOR===1&&inClearing(P.stats.lostForest)?Math.PI/6:0;
    const spot=dropSpot(P,piles,(x,y)=>!blocked(x,y,4),offset);
    if(!spot)return toast('Move to a clearer spot.');
    piles.push({...spot,item,n:1});
  }
  P.inv[item]--; renderInv(); toggleBag(false); save(); sfx('ui');
  toast(ITEM_NAMES[item]+' placed · Pick up to reclaim',1800);
}
function groundAction(street=false){
  if(P.car || P.pk || G3.indoor || lootReach(P)!==0)return null;
  let best=null,range=26;
  function offer(q,k,sub){
    const d=Math.hypot(P.x-q.x,P.y-q.y);
    if(d>=range)return;
    const action={k,sub,loot:q};
    if(useOk(action)){best=action; range=d;}
  }
  if(!street){
    if(courier(P.stats.lostForest)){
      range=4*T;
      for(const q of remains){
        if(!q.body&&dist(P,q)>=26)offer(q,'Fetch','Quill');
      }
      range=26;
    }
    for(const q of remains)offer(q,'Loot',q.body?'Pockets':'Remains');
    for(const q of deposits())offer(q,'Pick up',ITEM_NAMES[q.item]+' ×'+q.n);
    return best;
  }
  range=19;
  for(const q of streetItems())if(!opened(q))offer(q,'Search',q.label);
  return best;
}
function findQuantity(q){
  return q.n+(q.model && P.stats.fieldNotes?.trait==='scout' && q.item!=='coin'?1:0);
}
const salvageParts={parcel:'wood',toolbox:'iron',grocery:'wood',cans:'iron',lunch:'iron',basket:'wood',satchel:'iron',books:'wood'};
function scrapPart(q){return q.fieldGood ? (q.model==='satchel'?'hide':'wood') : q.model && salvageParts[q.model];}
function scoutStreet(kind){
  if(FLOOR!==1 || G3.indoor || !streetCells || streetWorld!==world)return false;
  let best=null,range=Infinity;
  for(const cell of (exploringEclipse()?trailCells:streetCells).values())for(const q of cell){
    if(opened(q))continue;
    if(kind==='food'?!FOOD[q.item]:kind!=='supply' && q.item!==kind && scrapPart(q)!==kind)continue;
    const d=dist(P,q);
    if(d<range){range=d;best=q;}
  }
  if(!best)return false;
  fieldRoute(best,best.label+' · '+ITEM_NAMES[kind==='supply'||kind==='food'?best.item:kind],'streetFind');
  return true;
}
function salvageReach(q){
  return courier(P.stats.lostForest)&&!q.body&&remains.includes(q)?4*T:26;
}
function collectGround(q,batch=false,part=null){
  if(lootReach(q)>=salvageReach(q) || G3.indoor)return;
  const list=deposits(), index=list.indexOf(q);
  if(index>=0){
    list.splice(index,1); pickupArc(q.item,q);
    // Returning your own property must not farm quests or gathering XP.
    P.inv[q.item]=(P.inv[q.item]||0)+q.n;
    if(batch)return;
    sfx('pickup'); renderInv(); save();
    toast('Picked up '+q.n+' × '+ITEM_NAMES[q.item],1300);
  }else if(q.model){
    if(lootReach(q)>=19 || !streetItems().includes(q) || opened(q))return;
    if(P.stats.openFinds?.day!==clock.day)P.stats.openFinds={day:clock.day,ids:{}};
    const item=part || q.item, n=part ? 1 : findQuantity(q);
    P.stats.openFinds.ids[q.id]=true; pickupArc(item,q);
    give(item,n,q.x,q.y-10,false,batch);
    const pin=markOf();
    if(pin?.field==='streetFind' && pin.x===q.x/T && pin.y===q.y/T)setMark(null);
    if(batch)return;
    save();
    toast(q.label+' · '+(item==='coin'?tradeMoney(n):n+' × '+ITEM_NAMES[item]),1400);
  }else searchLoot(q,batch);
}
function searchLoot(q,batch=false){
  const i=remains.indexOf(q);
  if(i<0 || lootReach(q)>=salvageReach(q))return;
  if(dist(P,q)>=26){
    quillFlight={x:q.x/T,z:q.y/T,at:time,floor:FLOOR};
    float(q.x,q.y-22,'Quill','#abeaff');
  }
  remains.splice(i,1); pickupArc(q.item,q);
  give(q.item,q.n,q.x,q.y-18,false,batch);
  P.stats.searched=(P.stats.searched||0)+1;
  if(batch)return;
  toast(q.item==='coin' ? 'Found '+tradeMoney(q.n) : 'Found '+q.n+' × '+ITEM_NAMES[q.item],1300);
  save();
}
function drawLoot(ctx,toS,inView){
  if(!remains.length || photoOn || KON.inside || SUB.inside || HOME.inside || ROOM.inside)return;
  ctx.save();
  for(const q of remains){
    if(Math.hypot(P.x-q.x,P.y-q.y)>150 || !inView(q.x,q.y))continue;
    const [x,y]=toS(q.x,q.y,10);
    if(hudZone(x,y))continue;
    const r=(lootReach(q)<26?6:4)*DPR;
    ctx.globalAlpha=Math.min(1,q.life);
    ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r,y);ctx.closePath();
    ctx.strokeStyle='#191627';ctx.lineWidth=2*DPR;ctx.stroke();
    ctx.fillStyle=q.body?'#ffda78':'#77f9df';ctx.fill();
  }
  ctx.restore();
}
function checkQuest() {
  if(onForestPath()||exploringEclipse())return;
  const q = QUESTS[P.quest]; if (!q) return;
  if (q.prog() >= q.goal) {
    P.quest++; gainXP(q.xp); sfx('quest'); buzz(20);
    toast(`✓ ${q.text}  +${q.xp} XP`, 2600); chat('', `Quest done: ${q.text}`, 'sys');
    renderQuest(); save();
  }
}
function checkFeats() {
  for (const [id, name, , test] of featsNow()) if (!P.feats[id] && test()) { P.feats[id] = true; sfx('quest'); toast(`★ Feat: ${name}`); chat('', `${P.name} earned the feat “${name}”.`, 'sys'); }
}

/* ---------- combat ---------- */
const DIRS = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };
function faceAngle(a) { const c = Math.cos(a), s = Math.sin(a); return Math.abs(c) > Math.abs(s) ? (c > 0 ? 'right' : 'left') : (s > 0 ? 'down' : 'up'); }
function bossPoint() { return boss && boss.phase === 'fight' ? { x: boss.x, y: boss.y - 16, boss: true } : null; }
// distance from a point to the boss's body: the Hollow is a vertical line from hem to hood, the Stag an ellipse round its barrel
const bossDist = (x, y) => boss.kind === 'stag' ? Math.max(0, Math.hypot(x - boss.x, (y - (boss.y - 14)) * 1.3) - 13) : Math.hypot(x - boss.x, y - clamp(y, boss.y - 60, boss.y));
// aim assist (soft lock-on): a swing turns to the nearest foe in reach, keeps the same foe while it stays close, and while you steer
// only looks in a cone ahead, so you can still pick a fight on purpose. Off in Settings: swings go exactly where you face.
function aimTarget() {
  if (SET.aim === false) return null;
  const [kx, ky] = readKeys(), moving = Math.hypot(input.x + kx, input.y + ky) > 0.2, dir = P.angle;
  const cands = enemies.filter(e => !e.dead && !(e.fade < 0.3) && dist(e, P) < 56);
  const bp = bossPoint(); if (bp && dist(bp, P) < 76) cands.push(bp);
  if (P.target && cands.includes(P.target) && (!moving || angDiff(Math.atan2(P.target.y - P.y, P.target.x - P.x), dir) < 1.2)) return P.target; // keep the last target while it stays in reach
  let best = null, bd = 1e9;
  for (const e of cands) {
    const d = dist(e, P), a = Math.atan2(e.y - P.y, e.x - P.x), off = angDiff(a, dir);
    if (moving && off > 0.9 && d > 18) continue; // ±52° cone while moving
    const score = d + off * 10; // the nearest, but a foe in front beats one just behind you
    if (score < bd) { bd = score; best = e; }
  }
  return best;
}
/* ---------- weapons and the hotbar: fists, blades, a bat and guns; tap a slot to hold it, tap it again to put it away ---------- */
const WEP = {
  luna:{name:'Moonbell',melee:1,dmg:3,reach:16,cd:[.18,.22,.29],kb:.8,note:'A little moon that sings.'},
  nova:{name:'Nova Bloom',melee:1,dmg:6,reach:21,cd:[.41,.46,.62],kb:1.5,note:'A star from the outer gardens.'},
  charm: { name: 'Paper charms', spell: 1, dmg: 9, range: 250, speed: 230, cost: 14, note: 'Foxfire. Each charm burns a little focus and hunts down the nearest foe.' },
  bow: { name: 'Hunting bow', bow: 1, dmg: 8, range: 300, speed: 560, draw: .42, note: 'Tap to loose. Hold to draw to the ear for a shot that goes clean through.' },
  fist: { name: 'Fists', melee: 1, dmg: 2, reach: 13, cd: [0.2, 0.22, 0.34], note: 'Hands free. Quick jabs.' },
  blade: { name: 'Blade', melee: 1, note: 'Your sword, and the only thing that can use arts.' },
  twin: { name: 'Paired swords', melee: 1, twin: 1, reach: 17, cd: [0.2, 0.22, 0.38], note: 'Long sword and short sword together. Every cut lands twice.' },
  bat: { name: 'Bat', melee: 1, dmg: 5, reach: 19, cd: [0.34, 0.38, 0.52], kb: 1.7, cost: 60, note: 'Heavy swings that knock foes flat.' },
  pistol: { name: 'Pistol', gun: 1, dmg: 7, rate: 0.28, mag: 12, range: 210, spread: 0.05, reload: 1.1, cost: 180, box: [24, 20], note: 'Steady and quick to reload.' },
  smg: { name: 'SMG', gun: 1, dmg: 3.5, rate: 0.085, mag: 30, range: 170, spread: 0.13, reload: 1.5, cost: 450, box: [60, 30], note: 'Hold to spray. Burns through ammo.' },
  shotgun: { name: 'Shotgun', gun: 1, pellets: 6, dmg: 3.2, rate: 0.72, mag: 6, range: 120, spread: 0.26, reload: 1.9, cost: 600, box: [12, 30], note: 'Six pellets. Devastating up close.' },
  rifle: { name: 'Rifle', gun: 1, dmg: 8, rate: 0.14, mag: 24, range: 270, spread: 0.035, reload: 1.8, cost: 1100, box: [48, 45], note: 'Long reach, hard hits, full auto.' },
};
const WEP_SVG = {
  luna:'<path d="M3 21 14 10M19 3a6 6 0 1 0 2 8 5 5 0 0 1-2-8Z"/>',
  nova:'<path d="M3 21 13 11M16 2l2 4 4 1-3 3 1 5-4-2-4 2 1-5-3-3 4-1Z"/>',
  twin: '<path d="M4 20 17 7l3-4-1 5L6 21M20 20 7 7 4 3l1 5 13 13M4 20l2 1M20 20l-2 1"/>',
  charm: '<path d="M8 3h8v13l-4 5-4-5z"/><path d="M12 7c2 2 2 4 0 6-2-2-2-4 0-6z"/>',
  bow: '<path d="M6 3c9 2 9 16 0 18"/><path d="M6 3v18M3 12h17M17 9l3 3-3 3"/>',
  fist: '<path d="M7 11V7.5a1.5 1.5 0 0 1 3 0V10M10 10V6.5a1.5 1.5 0 0 1 3 0V10M13 10V7.5a1.5 1.5 0 0 1 3 0V11M16 10.5a1.5 1.5 0 0 1 3 0V14a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6v-1.5A2.5 2.5 0 0 1 8.5 10H11"/>',
  bat: '<path class="f" d="M3.6 19 16.2 4.2a2.6 2.6 0 0 1 3.6 3.6L5 20.4z"/><circle class="f" cx="3.9" cy="20.1" r="1.7"/><path d="M6.8 16.2l1.2 1.2" stroke="#121828" stroke-width="1.2"/>',
  pistol: '<path class="f" d="M3 7.5h16.5l.8-1h1.7v3.6h-2.4l-.6.9h-6.3l-.9.9v1.4l-1.1 5.2H5.9l1.2-5.4-.5-.6H3z"/><path d="M11.3 11.3c0 1.6.8 2.4 2.2 2.4"/>',
  smg: '<path class="f" d="M1.5 9h17.2V7.8h2.8v1.2H23v2.2h-4.3v1.6h-5.2l-.8.9v4.8H9.9v-4.8H7.6l-1.2 5.6H3.3l1.3-5.6H1.5z"/>',
  shotgun: '<path class="f" d="M.8 9.6h22.4v2H12.6v1.1H9.4l-3.6 5.6H2.6l3-5.6H.8z"/><path class="f" d="M13.6 12.4h6v1.9h-6z"/>',
  rifle: '<path class="f" d="M.8 10.2h5L7 8.2h11.4v.9h4.8v2.1h-4.8v1.3h-4l-.9 1v3.6h-2.1l-.5-3.4H9.2l-2.4 5H3.7l1.9-5H.8z"/>',
};
const wepSvg = k => k === 'blade' ? svgI('atk') : `<svg class="ic w ${k}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${WEP_SVG[k]}</svg>`;
const WEP_ORDER = ['fist', 'blade', 'twin', 'bow', 'charm', 'luna', 'nova', 'bat', 'pistol', 'smg', 'shotgun', 'rifle'];
/* what a road keeper's ward would carry: in the story the bat and the firearms stay out of the hands and off the bar */
const OF_THE_AGE = ['fist', 'blade', 'twin', 'bow', 'charm', 'luna', 'nova'], fitsStory = id => !onForestPath() || OF_THE_AGE.includes(id);
const WS = () => { const s = (P.stats.wep ||= { cur: 'blade', own: ['fist', 'blade'], mag: {}, res: {} }); s.mag ||= {}; s.res ||= {}; if (P.stats.lostForest?.campaign && !(s.own.includes('bow') && s.own.includes('twin') && s.own.includes('charm'))) { for (const k of ['bow', 'twin', 'charm']) if (!s.own.includes(k)) s.own.push(k); s.own.sort((a, b) => WEP_ORDER.indexOf(a) - WEP_ORDER.indexOf(b)); } if (!fitsStory(s.cur)) s.cur = 'fist'; if (!WEP[s.cur] || !s.own.includes(s.cur)) s.cur = 'fist'; return s; };
const wepId = () => WS().cur, curW = () => WEP[wepId()];
const wepName = id => {
  if(id!=='blade')return WEP[id].name;
  if(P.blade===1&&P.stats.lostForest?.campaign&&!beforeSword())return 'Elias’s Blade';
  return BLADES[P.blade]||'Blade';
};
function beforeSword(){
  return onForestPath() && P.stats.lostForest.step<3;
}
// Leave WS().cur intact across chained scenes, saves and skipped pages.
function sceneHandsBusy(){
  return !!(talkNpc || cine || CUTS?.on || BOND?.focus || CV?.isOpen() || keeperOpen ||
    document.getElementById('forestScene')?.open || document.getElementById('archiveRun')?.open ||
    document.getElementById('childGame'));
}
function equip(id, quiet = false) {
  if(id!=='fist'&&id!=='bow'&&beforeSword())return;
  if(id!=='fist'&&(childActive()||!fitsStory(id)))return;
  const s = WS(); if (!WEP[id] || !s.own.includes(id)) return;
  if (id === s.cur && id !== 'fist' && !quiet) id = 'fist'; // tap the slot you hold to put it away
  if (id === s.cur) return; s.cur = id; P.wep = id; P.reloadT = 0; P.atkCd = Math.max(P.atkCd, 0.18); P.buf = 0;
  if (!quiet) sfx(WEP[id].gun ? 'gunDraw' : 'ui');
  hotbar(true); save();
}
function giveWep(id) { const s = WS(); if (!s.own.includes(id)) s.own.push(id); s.own.sort((a, b) => WEP_ORDER.indexOf(a) - WEP_ORDER.indexOf(b)); if (WEP[id].gun) { s.mag[id] = WEP[id].mag; s.res[id] = (s.res[id] || 0) + WEP[id].mag; } equip(id, true); P.wep = id; hotbar(true); }
function reload(auto = false) {
  const id = wepId(), W = WEP[id], s = WS(); if (!W.gun || P.reloadT > 0) return;
  if ((s.mag[id] || 0) >= W.mag) return; if (!(s.res[id] > 0)) { if (!auto) { float(P.x, P.y - 40, 'No ammo · gun shop', '#ff9aa8'); sfx('deny'); } return; }
  P.reloadT = W.reload; P.reloadMax = W.reload; sfx('gunReload'); hotbar(true);
}
/* ---------- great monsters ----------
   Full-size yokai that hold a place on the map. Each has a set of moves chosen by range. Every move has a wind-up
   that paints its reach on the ground, a strike, and a recovery in which it is open. Enough damage in a short time
   breaks its poise and staggers it; at half health it roars and quickens. They cannot be knocked back. */
const GREAT = {
  oni: { name: 'Red Oni', title: 'Ogre of the old road', hp: 150, sp: 34, keep: 30 },
  glassback: { name: 'Glassback', title: 'It wears the breach on its spine', hp: 190, sp: 42, keep: 46 },
};
const GREAT_SITES = [['oni', 452, 152], ['glassback', 466, 232], ['oni', 432, 276], ['glassback', 478, 180]];
const WIND = { smash: 0.8, sweep: 0.6, leap: 0.65, charge: 0.75, volley: 0.7, tail: 0.5 };
let tells = [], spikes = [], greatT = 0;
function greatSpawn(kind, tx, ty, site) {
  let x = tx * T, y = ty * T; for (let i = 0; i < 40 && blocked(x, y, 8); i++) { const a = i * 2.4, r = 10 + i * 5; x = tx * T + Math.cos(a) * r; y = ty * T + Math.sin(a) * r; }
  if (blocked(x, y, 8)) return null;
  const e = mkE(kind, x, y, GREAT[kind].hp + P.lvl * 6, false); Object.assign(e, { great: true, site, gname: GREAT[kind].name, rad: 9, state: 'idle', st: 1.5, la: 0, pz: 0 }); enemies.push(e); return e;
}
function greatDown(e) {
  (P.stats.great ||= {})[e.site] = clock.day; tells = tells.filter(t => t.by !== e);
  banner('GREAT ENEMY FELLED', GREAT[e.kind].name.toUpperCase(), GREAT[e.kind].title, 'level', 3200); shake(0.6); give('coin', 30 + Math.floor(Math.random() * 20), e.x, e.y - 30); P.stam = 100; P.fp = 100;
  if (P.stats.contract === e.site) { P.stats.contract = null; const pay = CONTRACTS[e.site][2]; give('coin', pay, e.x, e.y - 30); setTimeout(() => banner('CONTRACT FULFILLED', CONTRACTS[e.site][0].toUpperCase(), pay + ' coin paid', 'level', 3000), 3400); if (markOf()?.label?.startsWith('Contract')) setMark(null); }
}
function slamFx(x, y, r, col = '#ff3a6a') { shake(0.45); sfx('slam'); buzz(30); rings.push({ x, y, life: 0.5, max: 0.5, r, col }); burst(x, y - 4, '#cdbfae', 16, 80, 0.5, -30); }
function greatHit(x, y, r, n, fx, fy) { if (Math.hypot(P.x - x, P.y - y) < r + 5 && !P.dead) { hurt(n, fx, fy); return true; } return false; }
function greatAI(e, dt, tgt, td) {
  const K = GREAT[e.kind]; e.kx = e.ky = 0; e.st -= dt;
  if (e.lastHp === undefined) e.lastHp = e.hp;
  if (e.hp < e.lastHp) { e.pz += e.lastHp - e.hp; e.lastHp = e.hp; e.pzT = 3;
    if (e.pz >= e.max * 0.2 && e.state !== 'act') { e.pz = 0; e.stag = 1.8; e.state = 'idle'; e.st = 0.5; e.mv = null; tells = tells.filter(t => t.by !== e); sfx('shatter'); float(e.x, e.y - 60, 'Staggered', '#ff6ad5'); stop(0.08); return; } }
  if ((e.pzT = (e.pzT || 0) - dt) <= 0) e.pz = Math.max(0, e.pz - dt * e.max * 0.08);
  if (!e.rage && e.hp < e.max * 0.5 && e.state !== 'act') { e.rage = 1; e.state = 'roar'; e.st = e.sd = 1.1; e.mv = null; tells = tells.filter(t => t.by !== e); sfx('roar'); shake(0.4); rings.push({ x: e.x, y: e.y, life: 0.7, max: 0.7, r: 70, col: '#ff3a6a' }); return; }
  const quick = e.rage ? 0.8 : 1, a = tgt ? Math.atan2(tgt.y - e.y, tgt.x - e.x) : e.la;
  if (e.state === 'roar' || e.state === 'rec') { if (e.st <= 0) { e.state = 'idle'; e.st = rand(0.35, 0.9) * quick; } return; }
  if (e.state === 'wind') {
    if (e.st > e.sd * 0.45 && tgt && e.mv !== 'leap') { let d = a - e.la; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; e.la += clamp(d, -dt * 1.6, dt * 1.6); if (e.tell && e.tell.a !== undefined) { e.tell.a = e.la; if (e.mv === 'smash') { e.tell.x = e.x + Math.cos(e.la) * 26; e.tell.y = e.y + Math.sin(e.la) * 26; } } }
    if (e.st > 0) return;
    e.state = 'act'; e.hitP = 0; const m = e.mv;
    if (m === 'smash') { greatHit(e.tell.x, e.tell.y, e.tell.r, 22, e.x, e.y); slamFx(e.tell.x, e.tell.y, 34); e.st = e.sd = 0.2; }
    else if (m === 'sweep') { let d = Math.atan2(P.y - e.y, P.x - e.x) - e.la; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; if (Math.abs(d) < 1.3) greatHit(e.x, e.y, 44, 16, e.x, e.y); sfx('swing3'); shake(0.15); e.st = e.sd = 0.25; }
    else if (m === 'tail') { greatHit(e.x, e.y, 36, 14, e.x, e.y); sfx('swing3'); rings.push({ x: e.x, y: e.y, life: 0.35, max: 0.35, r: 38, col: '#8ff6ff' }); e.st = e.sd = 0.35; }
    else if (m === 'leap') { e.sx = e.x; e.sy = e.y; e.st = e.sd = 0.5; sfx('dash'); }
    else if (m === 'charge') { e.st = e.sd = 1.05; sfx('dash'); }
    else if (m === 'volley') { for (let i = -2; i <= 2; i++) { const sa = e.la + i * 0.2; spikes.push({ x: e.x + Math.cos(sa) * 14, y: e.y - 8 + Math.sin(sa) * 14, vx: Math.cos(sa) * 190, vy: Math.sin(sa) * 190, a: sa, life: 1.7, dmg: 8 }); } sfx('shatter'); e.st = e.sd = 0.3; }
    return;
  }
  if (e.state === 'act') {
    const m = e.mv, k = 1 - Math.max(0, e.st) / e.sd;
    if (m === 'leap') { e.x = e.sx + (e.tx - e.sx) * k; e.y = e.sy + (e.ty - e.sy) * k; e.air = Math.sin(Math.PI * k); if (e.st <= 0) { e.air = 0; if (blocked(e.x, e.y, 6)) { e.x = e.sx; e.y = e.sy; } greatHit(e.x, e.y, 36, 20, e.x, e.y); slamFx(e.x, e.y, 42); } }
    else if (m === 'charge') { const ok = move(e, Math.cos(e.la) * 215 * dt, Math.sin(e.la) * 215 * dt, 5); e.walk += dt * 18;
      if (!e.hitP && greatHit(e.x, e.y - 4, 15, 20, e.x, e.y)) e.hitP = 1;
      if (!ok) { e.stag = 1.7; e.state = 'idle'; e.st = 0.4; e.mv = null; slamFx(e.x, e.y, 26, '#48f5d6'); float(e.x, e.y - 50, 'Dazed', '#ff6ad5'); return; } }
    if (e.st <= 0 && e.rage && !e.chain && tgt && td < 70 && (m === 'smash' || m === 'charge') && Math.random() < 0.55) { /* enraged: the first blow runs straight into a second */
      const m2 = m === 'smash' ? 'sweep' : 'tail'; e.chain = 1; e.la = Math.atan2(tgt.y - e.y, tgt.x - e.x); e.mv = e.last = m2; e.state = 'wind'; e.st = e.sd = 0.46; e.tell = m2 === 'sweep' ? { x: e.x, y: e.y, r: 44, a: e.la, arc: 1.3, t: 0, max: 0.46, by: e } : { x: e.x, y: e.y, r: 36, t: 0, max: 0.46, by: e }; tells.push(e.tell); sfx('swing'); return; }
    if (e.st <= 0) { e.chain = 0; e.state = 'rec'; e.st = e.sd = ({ smash: 0.85, sweep: 0.6, tail: 0.55, leap: 0.9, charge: 0.55, volley: 0.7 })[m] * quick; }
    return;
  }
  /* idle: close the distance, face the player, pick the next move */
  e.state = 'idle'; if (!tgt || td > 30 * T) return;
  e.la = a; e.face = Math.cos(a) > 0 ? 1 : -1;
  if (td > K.keep) { const v = K.sp * (e.rage ? 1.25 : 1); if (move(e, Math.cos(a) * v * dt, Math.sin(a) * v * dt, 5)) e.walk += dt * 5; }
  if (e.st > 0 || td > 17 * T) return;
  let mv = null;
  if (e.kind === 'oni') mv = td > 95 ? 'leap' : td < 50 ? (e.last === 'smash' ? 'sweep' : Math.random() < 0.6 ? 'smash' : 'sweep') : null;
  else mv = td > 105 ? (e.last === 'volley' || Math.random() < 0.45 ? 'charge' : 'volley') : td < 46 ? 'tail' : Math.random() < 0.6 ? 'charge' : 'volley';
  if (!mv) return;
  const W = WIND[mv] * quick + (e.rage && Math.random() < 0.4 ? rand(0.16, 0.32) : 0); /* enraged, it sometimes holds the blow a beat longer, to catch an early roll */ e.mv = e.last = mv; e.state = 'wind'; e.st = e.sd = W; e.tx = tgt.x; e.ty = tgt.y;
  const t0 = mv === 'smash' ? { x: e.x + Math.cos(a) * 26, y: e.y + Math.sin(a) * 26, r: 28, a } : mv === 'sweep' ? { x: e.x, y: e.y, r: 44, a, arc: 1.3 } : mv === 'leap' ? { x: tgt.x, y: tgt.y, r: 36, more: 0.5 } : mv === 'tail' ? { x: e.x, y: e.y, r: 36 } : mv === 'charge' ? { x: e.x, y: e.y, r: 14, a, len: 215 } : null;
  if (t0) { e.tell = { ...t0, t: 0, max: W + (t0.more || 0), by: e }; tells.push(e.tell); } else e.tell = null;
  sfx(mv === 'charge' || mv === 'leap' ? 'howl' : 'swing');
}
function greatTick(dt) {
  if (beforeSword()) return; /* the great ones keep their distance until there is a blade to meet them with */
  if (tells.length) { for (const t of tells) t.t += dt; tells = tells.filter(t => t.t < t.max && !t.by.dead && !(t.by.stag > 0)); }
  if (spikes.length) { for (const s of spikes) { s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt; if (s.life > 0 && Math.hypot(P.x - s.x, P.y - 8 - s.y) < 8 && !P.dead) { hurt(s.dmg, s.x, s.y); s.life = 0; } else if (s.life > 0 && blocked(s.x, s.y + 8, 1)) { burst(s.x, s.y, '#8ff6ff', 6, 50, 0.3); s.life = 0; } } spikes = spikes.filter(s => s.life > 0); }
  if ((greatT -= dt) > 0) return; greatT = 1.5;
  const f = P.stats.lostForest; if (!f?.campaign || childActive() || FLOOR !== 1 || !started || G3.indoor) return;
  GREAT_SITES.forEach(([kind, x, y], i) => { const d = Math.hypot(P.x - x * T, P.y - y * T), live = enemies.find(e => e.great && e.site === i && !e.dead);
    if (live) { if (dist(live, P) > 70 * T) { live.dead = true; tells = tells.filter(t => t.by !== live); } return; }
    if (d < 30 * T && d > 11 * T && clock.day >= ((P.stats.great || {})[i] ?? -9) + 2) greatSpawn(kind, x, y, i); });
}
function reloadTick(dt) {
  if (!(P.reloadT > 0)) return; P.reloadT -= dt; if (P.reloadT > 0) return;
  const id = wepId(), W = WEP[id], s = WS(); if (!W.gun) return; const n = Math.min(W.mag - (s.mag[id] || 0), s.res[id] || 0); s.mag[id] = (s.mag[id] || 0) + n; s.res[id] -= n; sfx('gunReady'); hotbar(true);
}
// the foe a gun turns to: the nearest within range, ahead of you while you move
function gunTarget(range) {
  if (SET.aim === false) return null; let best = null, bd = 1e9; const moving = Math.hypot(input.x, input.y) > 0.2 || keys.KeyW || keys.KeyA || keys.KeyS || keys.KeyD;
  const cands = enemies.filter(e => !e.dead && e.kind !== 'hare'); const bp = bossPoint(); if (bp) cands.push(bp); if (duel && duel.t <= 0) cands.push({ x: duel.bot.x, y: duel.bot.y - 4, bot: true });
  for (const e of cands) { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > range) continue; const off = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - P.y, e.x - P.x) - P.angle), Math.cos(Math.atan2(e.y - P.y, e.x - P.x) - P.angle)));
    if (moving && off > 0.75) continue; const sc = d + off * 40; if (sc < bd) { bd = sc; best = e; } }
  return best;
}
let tracers = [], arrows = [], stuck = [];
// The bow: a tap draws and looses at the nearest mark; keep holding and the draw
// comes back to the ear, for a harder shot that passes through what it hits.
/* Stamina and focus, in the manner of Elden Ring. Every cut, dodge and drawn bow costs stamina, which comes back
   after a short rest; spend it all and you are winded until some returns. Spells burn focus, which returns slowly.
   Both apply in the story once the childhood is over. */
const tires = () => !!P.stats.lostForest?.campaign && !childActive();
function spend(n) {
  if (!tires()) return true;
  if ((P.stam ?? 100) <= 0) { if (!(P.windT > 0)) { P.windT = 0.7; sfx('deny'); float(P.x, P.y - 40, 'Winded', '#ff9aa8'); } return false; }
  P.stam = Math.max(0, (P.stam ?? 100) - n); P.stamRest = 0.75; return true;
}
/* The five seals. A hunter of the breach folds one with the off hand and pays for it in focus, as a witcher casts a sign:
   fire in a fan, a gale that throws, a ward that eats one blow, a circle that holds whatever steps in it, and a hush
   that stills one mind. Each has its use against a different kind of thing. */
const SEALS = [
  { id: 'kaen', name: 'Fire', sub: 'Fire', glyph: 'flame', col: '#ff6a4a', cost: 26, cd: 1.3 },
  { id: 'kaze', name: 'Gale', sub: 'Gale', glyph: 'wind', col: '#9fe8ff', cost: 22, cd: 1.1 },
  { id: 'mamori', name: 'Ward', sub: 'Ward', glyph: 'shield', col: '#ff6ad5', cost: 30, cd: 2 },
  { id: 'kekkai', name: 'Circle', sub: 'Circle', glyph: 'ring', col: '#b48cff', cost: 30, cd: 2 },
  { id: 'shizume', name: 'Hush', sub: 'Hush', glyph: 'hush', col: '#8ff6c8', cost: 28, cd: 1.6 }];
let sealCircles = [], sealShown = null;
const sealOn = () => tires() && started && !P.dead && !G3.indoor && !P.car;
const sealCur = () => SEALS[(P.stats.seal | 0) % SEALS.length];
function sealNext() { if (!sealOn()) return; P.stats.seal = ((P.stats.seal | 0) + 1) % SEALS.length; const s = sealCur(); sfx('ui'); float(P.x, P.y - 44, s.name + ' · ' + s.sub, s.col); sealShown = null; }
function castSeal() {
  if (!sealOn() || P.riding && false) return; const s = sealCur();
  if ((P.sealCd || 0) > 0 || P.atkT > 0.1) return;
  if ((P.fp ?? 100) < s.cost) { if (!(P.windT > 0)) { P.windT = 0.7; sfx('deny'); float(P.x, P.y - 40, 'No focus', '#9fd0ff'); } return; }
  P.fp = (P.fp ?? 100) - s.cost; P.sealCd = s.cd; P.castT = 0.5; P.atkCd = Math.max(P.atkCd, 0.35); P.aimT = 0.6; P.buf = 0;
  const tgt = gunTarget(130); if (tgt) { P.angle = Math.atan2(tgt.y - 6 - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); }
  const a = P.angle, ca = Math.cos(a), sa = Math.sin(a), lvlK = 1 + P.lvl * 0.05, weak = e => (BEAST[e.great ? e.kind : e.hunter ? 'hunter' : e.kind]?.seal === s.id ? 1.5 : 1) * (e.oiled ? 1 : 1);
  const inFan = (e, reach, half) => { const d = Math.hypot(e.x - P.x, e.y - P.y); if (d > reach + (e.rad || 4)) return false; let da = Math.atan2(e.y - P.y, e.x - P.x) - a; da -= Math.round(da / (Math.PI * 2)) * Math.PI * 2; return d < 14 || Math.abs(da) < half; };
  buzz(10); float(P.x, P.y - 44, s.glyph, s.col);
  if (s.id === 'kaen') { sfx('artRelease'); for (let i = 0; i < 5; i++) { const b = a + (i - 2) * 0.22; burst(P.x + Math.cos(b) * (22 + i % 2 * 26), P.y - 10 + Math.sin(b) * (22 + i % 2 * 26), i % 2 ? '#ff6a4a' : '#ffb08a', 9, 70, 0.45, -30); }
    for (const e of enemies) if (!e.dead && e.kind !== 'hare' && inFan(e, 78, 0.62)) { damage(e, Math.round(12 * lvlK * weak(e)), a, {}); e.burn = 3.2; e.burnT = 0.5; } }
  else if (s.id === 'kaze') { sfx('dash'); shake(0.25); rings.push({ x: P.x + ca * 30, y: P.y + sa * 30, life: 0.4, max: 0.4, r: 64, col: '#9fe8ff' }); burst(P.x + ca * 24, P.y - 10 + sa * 24, '#dff6ff', 16, 150, 0.4);
    for (const e of enemies) if (!e.dead && e.kind !== 'hare' && inFan(e, 86, 0.95)) { damage(e, Math.round(4 * lvlK), a, {}); if (e.dead) continue; const w = weak(e);
      if (e.great) { e.pz = (e.pz || 0) + e.max * 0.13 * w; e.lastHp = e.hp; if (e.pz >= e.max * 0.2 && e.state !== 'act') { e.pz = 0; e.stag = 1.8; e.state = 'idle'; e.st = 0.5; e.mv = null; float(e.x, e.y - 60, 'Staggered', '#ff6ad5'); } }
      else { e.kx = ca * 300 * w; e.ky = sa * 300 * w; e.stun = Math.max(e.stun || 0, 1.1 * w); } } }
  else if (s.id === 'mamori') { P.ward = 14; sfx('bell'); rings.push({ x: P.x, y: P.y, life: 0.5, max: 0.5, r: 26, col: '#ff6ad5' }); }
  else if (s.id === 'kekkai') { sfx('artRelease'); const c = { x: P.x + ca * 26, y: P.y + sa * 26, r: 58, t: 0, max: 9, col: '#b48cff', by: {} }; sealCircles = sealCircles.filter(q => q.t < q.max).slice(-1); sealCircles.push(c); tells.push(c); rings.push({ x: c.x, y: c.y, life: 0.5, max: 0.5, r: c.r, col: c.col }); }
  else if (s.id === 'shizume') { const e = tgt && !tgt.bot && tgt.kind ? tgt : null; if (!e) { float(P.x, P.y - 40, 'No one to still', '#8ff6c8'); P.fp += s.cost; P.sealCd = 0.3; return; }
    const w = weak(e); e.stun = Math.max(e.stun || 0, (e.great ? 1.5 : 4) * w); e.kx = e.ky = 0; if (e.great) { e.state = 'idle'; e.mv = null; e.st = 0.4; } sfx('bell'); burst(e.x, e.y - 14, '#8ff6c8', 14, 40, 0.7, -20); float(e.x, e.y - 50, 'Stilled', '#8ff6c8'); }
}
/* the forest after the light goes: insects in the grass all round you, and now and then an owl far off */
let duskT = 0, owlT = 40;
/* Places announce themselves once, the first time you walk into them. */
const SITES = [['The South Meadow', 437, 250, 6, 'Where the crickets are'], ['The Old Logging Road', 440.8, 234, 3.5, 'No cart has used it in your lifetime'], ['The Stream Bridge', 441.3, 219.2, 2.6, 'One new plank among the grey'], ['The Red Banners', 440.5, 215.6, 2.4, 'Nothing crosses that was not asked'], ['The Wayside Lamp', 440.3, 210.2, 2.2, 'For the ones running from them'], ['The House on Stilts', 440.5, 204.6, 2.4, 'Home'], ['The Eastern Shore', 470.5, 209.5, 5, 'The edge of what Elias allows']];
let siteT = 4;
function siteBanner(title, sub, cls) {
  document.getElementById('siteBanner')?.remove();
  const d = document.createElement('div'); d.id = 'siteBanner'; if (cls) d.className = cls;
  d.innerHTML = '<i></i><b></b><span></span><i></i>'; d.querySelector('b').textContent = title; d.querySelector('span').textContent = sub || '';
  const h = document.getElementById('hud'); h.parentNode.insertBefore(d, h); setTimeout(() => d.remove(), 5200);
}
function siteTick(dt) {
  siteT -= dt; if (siteT > 0) return; siteT = 0.5;
  const f = P.stats.lostForest; if (!f || f.line != null || overlayOpen() || document.getElementById('chapCard') || document.getElementById('forestScene') || document.getElementById('childGame') || document.getElementById('siteBanner') || document.querySelector('#subs .line')) return;
  if (G3.storm) return; /* nobody reads a signpost while they are being followed */
  const b = childActive() ? childBeat() : null; if (b && (b.asElias || b.kind === 'card' || b.hunter)) return;
  const seen = f.sites ??= {};
  for (let i = 0; i < SITES.length; i++) { const S = SITES[i]; if (seen[i] || Math.hypot(P.x / T - S[1], P.y / T - S[2]) > S[3]) continue; seen[i] = 1; siteBanner(S[0], S[4]); sfx('bell'); break; }
}
function duskTick(dt) {
  if (!started || paused || !onForestPath() || G3.indoor || FLOOR !== 1) return;
  siteTick(dt);
  const h = solarTime(clock.t,clock.lightSeason), k = h > 0.56 ? Math.min(1, (h - 0.56) / 0.08) : h < 0.22 ? 1 : 0; if (!k || clock.rain || clock.snow || clock.blizzard) return;
  duskT -= dt; if (duskT <= 0) { duskT = (0.16 + Math.random() * 0.75) / (0.35 + k * 0.65); sfx('cricketFar'); }
  if (h > 0.7 || h < 0.2) { owlT -= dt; if (owlT <= 0) { owlT = 26 + Math.random() * 40; sfx('owl'); } }
}
function sealTick(dt) {
  if (P.sealCd > 0) P.sealCd -= dt;
  if (P.ward > 0) { P.ward -= dt; if (((P.wardFx = (P.wardFx || 0) - dt)) <= 0) { P.wardFx = 0.9; rings.push({ x: P.x, y: P.y, life: 0.5, max: 0.5, r: 16, col: '#ff6ad5' }); } }
  if (P.oil && (P.oil.t -= dt) <= 0) { P.oil = null; toast('The blade oil has worn off'); }
  sealCircles = sealCircles.filter(c => c.t < c.max);
  for (const e of enemies) { if (e.dead) continue;
    if (e.burn > 0) { e.burn -= dt; if ((e.burnT -= dt) <= 0) { e.burnT = 0.5; damage(e, 2, 0, { dot: 1 }); burst(e.x, e.y - 8, '#ff6a4a', 4, 30, 0.35, -40); } }
    /* inside the circle a thing moves in fits: held, let go, held again */
    for (const c of sealCircles) if (Math.hypot(e.x - c.x, e.y - c.y) < c.r) { e.bindA = ((e.bindA || 0) + dt) % 0.5; if (e.bindA < 0.32) { e.stun = Math.max(e.stun || 0, 0.06); e.kx = e.ky = 0; } break; } }
  const on = sealOn(), key = on ? sealCur().id + (P.sealCd > 0 ? 'c' : '') + ((P.fp ?? 100) < sealCur().cost ? 'n' : '') : '';
  if (key !== sealShown) { sealShown = key; document.body.classList.toggle('canSeal', on); const b = $('#bSeal'); if (b && on) { const s = sealCur(); b.querySelector('b').innerHTML = svgI(s.glyph); b.querySelector('small').textContent = s.sub; b.style.setProperty('--sc', s.col); b.classList.toggle('cd', key.length > s.id.length); } }
}
/* What is known of each thing: where it keeps, what it does, and what it cannot stand. Entries open when you first
   fell one. The seal named does half as much again; the oil named adds a quarter to every cut. */
const BEAST = {
  slime: { name: 'Mud-wight', kin: 'spirit', seal: 'kaen', oil: 'spirit', note: 'River mud that has learned to follow warmth. Slow, and stupid, and never alone. Fire dries it to nothing.' },
  wolf: { name: 'Mountain wolf', kin: 'beast', seal: 'kaze', oil: 'beast', note: 'Hunts the road at night in twos and threes. It lunges straight: step aside and cut the flank. A gale throws it down.' },
  boar: { name: 'Tusked boar', kin: 'beast', seal: 'kekkai', oil: 'beast', note: 'Charges anything that stands in its ground. It cannot turn once it has begun. A circle robs the charge of its legs.' },
  shade: { name: 'Hollow Pilgrim', kin: 'breach', seal: 'kekkai', oil: 'breach', note: 'What is left of someone the road did not carry home. Before it comes for you it rears back and its mask opens down the middle: that is the moment to roll. If it misses it may turn and come again. It fades at dawn. A circle makes it solid enough to cut.' },
  ember: { name: 'Ember-wisp', kin: 'spirit', seal: 'kaze', oil: 'spirit', note: 'A spark that outlived its fire. It circles before it strikes. Wind scatters it; fire only feeds it.' },
  oni: { name: 'Red Oni', kin: 'ogre', seal: 'shizume', oil: 'ogre', note: 'Ogre of the old road. It leaps from far off, smashes overhead and sweeps wide. Every blow is slow to begin and slower to end: strike while it recovers. The hush seal stills its temper for a breath.' },
  glassback: { name: 'Glassback', kin: 'breach', seal: 'kaze', oil: 'breach', note: 'It wears the breach on its spine. It charges in a straight line and dazes itself on stone, throws glass in a fan, and spins its tail when crowded. A gale cracks the glass and breaks its footing.' },
  hunter: { name: 'The Hunter', kin: 'breach', seal: 'mamori', oil: 'breach', note: 'It follows a sound, not a sight. Nothing in these pages has cut it. A ward will turn one blow, once.' } };
const OILS = { beast: ['Beast oil', 'wolf fat and pine tar'], spirit: ['Spirit oil', 'salt and camphor'], breach: ['Breach oil', 'lamp oil and iron filings'], ogre: ['Ogre oil', 'bitter gourd and ash'] };
const beastOf = e => e.great ? e.kind : e.hunter ? 'hunter' : e.kind;
function beastLearn(e) { const k = beastOf(e); if (!BEAST[k] || !tires()) return; const b = (P.stats.beasts ||= {}); b[k] = (b[k] || 0) + 1; if (b[k] === 1) { banner('BESTIARY', BEAST[k].name, 'A new page. Open the journal to read it.', 'level', 2600); } }
function oilK(e) { const o = P.oil; return o && BEAST[beastOf(e)]?.oil === o.kind ? 1.25 : 1; }
function useOil(kind) { if (!OILS[kind]) return; P.oil = { kind, t: 240 }; sfx('craft'); toast(OILS[kind][0] + ' on the blade: a quarter more against its kind, for a while'); closeBestiary(); }
/* Contracts, as a hunter takes them off a notice board: a name, a place, a price. Take one and the road is marked;
   the thing is there when you arrive, and the purse is paid when it falls. */
const CONTRACTS = [['The ogre in the north woods', 'Woodcutters will not go past the third marker. Something there throws whole trees.', 140], ['Glass on the east bank', 'The fishermen found their nets cut into ribbons and frozen stiff.', 180],
  ['Something on the southern road', 'Two carts gone between the meadow and the forest edge. One wheel was found in a pine.', 140], ['The thing on the far shore', 'It walks the tideline at night. The sand where it has been rings like a bell.', 180]];
function takeContract(i) { const [kind, x, y] = GREAT_SITES[i]; P.stats.contract = i; setMark({ x, y, label: 'Contract · ' + GREAT[kind].name }); sfx('book'); toast('Contract taken · ' + CONTRACTS[i][0]); closeBestiary(); save(); }
function closeBestiary() { document.getElementById('bestiary')?.remove(); paused = false; resetTiming(); }
function openBestiary() {
  if (document.getElementById('bestiary')) { closeBestiary(); return; }
  const known = P.stats.beasts || {}, d = document.createElement('div'); d.id = 'bestiary'; paused = true;
  const esc = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
  let h = '<header><h2>Bestiary</h2><button class="x" aria-label="Close">×</button></header><p class="lead">' + (P.oil ? esc(OILS[P.oil.kind][0]) + ' is on your blade.' : 'No oil on your blade.') + ' Meditate at the cottage steps to pass the hours and mend.</p><div class="list">';
  h += '<h4>Notices</h4>'; CONTRACTS.forEach(([title, text, pay], i) => { const kind = GREAT_SITES[i][0], rest = (P.stats.great || {})[i], gone = rest !== undefined && clock.day < rest + 2, on = P.stats.contract === i;
    h += '<article class="con' + (on ? ' on' : '') + '"><h3>' + esc(title) + ' <small>' + pay + ' coin</small></h3><p>' + esc(text) + '</p><p class="weak">' + (gone ? '<i>Quiet for now. The road is safe a day or two.</i>' : on ? '<i>Taken. The place is marked on your map.</i>' : '<button data-con="' + i + '">Take the contract</button>') + '</p></article>'; });
  h += '<h4>What is known</h4>';
  for (const k in BEAST) { const b = BEAST[k], n = known[k] || 0, s = SEALS.find(q => q.id === b.seal);
    h += n ? '<article><h3>' + esc(b.name) + ' <small>felled ' + n + '</small></h3><p>' + esc(b.note) + '</p><p class="weak"><span style="--c:' + s.col + '">' + svgI(s.glyph) + ' ' + s.name + '</span><button data-oil="' + b.oil + '">Apply ' + esc(OILS[b.oil][0].toLowerCase()) + '</button></p></article>'
      : '<article class="unk"><h3>？？？</h3><p>Nothing is written here yet.</p></article>'; }
  d.innerHTML = h + '</div>'; document.body.appendChild(d);
  d.addEventListener('click', e => { const o = e.target.closest('[data-oil]'), c = e.target.closest('[data-con]'); if (o) useOil(o.dataset.oil); else if (c) takeContract(+c.dataset.con); else if (e.target.closest('.x') || e.target === d) closeBestiary(); });
}
/* Meditation: sit, let the hours go by, and rise mended with focus and stamina full. Not while anything hunts you. */
function meditate() {
  if (!tires() || P.dead || G3.indoor || P.riding) return;
  if (enemies.some(e => !e.dead && e.kind !== 'hare' && dist(e, P) < 14 * T)) { toast('Not while something is near'); sfx('deny'); return; }
  storyFade('You sit until the light has changed', () => { passHours(6); P.hp = P.maxHp; P.fp = 100; P.stam = 100; P.oil = null; save(); });
}
function castCharm() {
  const W = WEP.charm; if (P.atkCd > 0 || P.dead) return;
  if ((P.fp ?? 100) < W.cost) { if (!(P.windT > 0)) { P.windT = 0.7; sfx('deny'); float(P.x, P.y - 40, 'No focus', '#9fd0ff'); } return; }
  P.fp = (P.fp ?? 100) - W.cost; P.atkCd = 0.55; P.castT = 0.5; P.buf = 0; P.aimT = 0.6;
  const tgt = gunTarget(W.range); if (tgt) { P.angle = Math.atan2(tgt.y - 6 - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); }
  const ca = Math.cos(P.angle), sa = Math.sin(P.angle), lvlK = (1 + P.lvl * 0.05 + (bonus('dmg') + RELIC.atk()) * 0.08) * WISH.dmgK() * RELIC.atkK();
  arrows.push({ fire: 1, home: tgt && !tgt.boss ? tgt : null, x: P.x + ca * 10, y: P.y - 12 + sa * 10, vx: ca * W.speed, vy: sa * W.speed, a: P.angle, life: W.range / W.speed * 1.5, dmg: Math.max(1, Math.round(W.dmg * lvlK)), crit: false, pierce: false, hit: new Set() });
  sfx('artRelease'); burst(P.x + ca * 10, P.y - 14 + sa * 10, '#9fd8ff', 8, 46, 0.35); buzz(8);
}
function drawBow() {
  if (P.bowT > 0 || P.atkCd > 0) return;
  if (!spend(10)) return;
  P.bowT = 0.0001; P.buf = 0; P.aimT = 1; sfx('bowDraw');
}
let echoes = [];
function twinTick(dt) {
  if (!echoes.length) return;
  for (const o of echoes) { o.t -= dt; if (o.t > 0) continue;
    slashes.push({ x: P.x, y: P.y - 12, a: o.a + (o.fin ? 0 : 0.5), life: 0.14, max: 0.14, by: P, fin: o.fin, col: PARTY.el() ? EL[PARTY.el()].col : null }); sfx('swing');
    let hit = false;
    for (const e of enemies) if (!e.dead && Math.hypot(e.x - o.hx, e.y - 4 - o.hy) < o.reach + (e.rad || 0)) { const crit = Math.random() < o.critP; damage(e, Math.round(o.base * (crit ? 2 + RELIC.cdK() : 1)), o.a, { crit, fin: false }); P.charge = Math.min(100, P.charge + 5); hit = true; }
    if (boss && boss.phase === 'fight' && Math.hypot(boss.x - o.hx, boss.y - 20 - o.hy) < o.reach + 26) { hitBoss(Math.round(o.base), false, false); hit = true; }
    if (hit) buzz(6); }
  echoes = echoes.filter(o => o.t > 0);
}
function bowTick(dt) {
  if (P.fp === undefined) P.fp = 100; if (P.fp < 100) P.fp = Math.min(100, P.fp + dt * 2.5); P.castT = (P.castT || 0) - dt;
  for (const a of arrows) {
    /* foxfire bends toward whatever it was sent after */
    if (a.fire && a.home && !a.home.dead) { const want = Math.atan2(a.home.y - 6 - a.y, a.home.x - a.x); let d = want - a.a; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; a.a += clamp(d, -dt * 5, dt * 5); const v = Math.hypot(a.vx, a.vy); a.vx = Math.cos(a.a) * v; a.vy = Math.sin(a.a) * v; }
    const x0 = a.x, y0 = a.y; a.x += a.vx * dt; a.y += a.vy * dt; a.life -= dt;
    const dx = a.x - x0, dy = a.y - y0, L = Math.hypot(dx, dy) || 1;
    for (const e of enemies) { if (e.dead || a.hit.has(e)) continue; const ex = e.x - x0, ey = e.y - 6 - y0, along = clamp((ex * dx + ey * dy) / L, 0, L), px = ex - dx / L * along, py = ey - dy / L * along;
      if (Math.hypot(px, py) < (e.rad || (e.big ? 16 : 10))) { a.hit.add(e); damage(e, a.dmg, a.a, { crit: a.crit, col: a.crit ? null : '#e8f3ff' }); P.charge = Math.min(100, P.charge + 5); if (!a.pierce) { a.life = 0; break; } } }
    if (a.life > 0 && boss && boss.phase === 'fight' && !a.hit.has(boss) && Math.hypot(boss.x - a.x, boss.y - 20 - a.y) < 26) { a.hit.add(boss); hitBoss(a.dmg, false, a.crit); if (!a.pierce) a.life = 0; }
    if (a.life > 0 && blocked(a.x, a.y, 1)) { if (a.fire) burst(a.x, a.y - 8, '#9fd8ff', 8, 50, 0.35); else { sfx('bowThunk'); stuck.push({ x: a.x, y: a.y, a: a.a, life: 14 }); if (stuck.length > 24) stuck.shift(); } impacts.push({ x: a.x, y: a.y, life: 0.1, max: 0.1 }); if (FLOOR === 1) PUZ.strike(a.x, a.y + 8, 10, PARTY.el()); a.life = 0; }
  }
  arrows = arrows.filter(a => a.life > 0);
  if (stuck.length) { for (const s of stuck) s.life -= dt; if (stuck[0].life <= 0) stuck.shift(); }
  if (!(P.bowT > 0)) return;
  const W = WEP.bow; if (wepId() !== 'bow' || P.dead || P.car || P.swim) { P.bowT = 0; return; }
  P.bowT += dt; P.aimT = 0.5;
  const tgt = gunTarget(W.range); if (tgt) { P.angle = Math.atan2(tgt.y - 6 - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); }
  const held = holdAtk || keys.Space || keys.KeyJ;
  if (P.bowT >= W.draw && (!held || P.bowT >= 1.7)) {
    const power = clamp((P.bowT - W.draw) / 0.65, 0, 1), ca = Math.cos(P.angle), sa = Math.sin(P.angle);
    const lvlK = (1 + P.lvl * 0.04 + (bonus('dmg') + RELIC.atk()) * 0.08) * (perk('aim') ? 1.15 : 1) * WISH.dmgK() * RELIC.atkK(), crit = power >= 1 || Math.random() < 0.08 + (bonus('crit') + RELIC.cr()) / 100;
    arrows.push({ x: P.x + ca * 12, y: P.y - 12 + sa * 12, vx: ca * W.speed, vy: sa * W.speed, a: P.angle, life: W.range / W.speed, dmg: Math.max(1, Math.round(W.dmg * lvlK * (1 + power * 0.9) * (crit ? 1.5 : 1))), crit, pierce: power >= 1, hit: new Set() });
    P.bowT = 0; P.atkCd = 0.22; P.aimT = 0.4; P.stats.shots = (P.stats.shots || 0) + 1; sfx('bowLoose'); if (power >= 1) { sfx('crit'); shake(0.06, P.angle + Math.PI, 0.8); } buzz(8);
  }
}
function shoot() {
  const id = wepId(), W = WEP[id], s = WS();
  if (!W.gun || P.reloadT > 0) return;
  if (!((s.mag[id] || 0) > 0)) { if (s.res[id] > 0) reload(true); else { sfx('gunEmpty'); float(P.x, P.y - 40, 'Empty · buy ammo at Aozora Arms', '#ff9aa8'); P.atkCd = 0.4; } return; }
  s.mag[id]--; P.atkCd = W.rate; P.buf = 0; P.aimT = 0.7; P.shotT = 0.06; P.stats.shots = (P.stats.shots || 0) + 1;
  if (!enemies.some(e => !e.dead && dist(e, P) < 230)) WANTED.crime(id === 'smg' ? 0.09 : 0.16, 'Shots fired in the street! The police are on their way.'); // firing at nothing in public
  const tgt = gunTarget(W.range); if (tgt) { P.angle = Math.atan2(tgt.y - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); }
  const lvlK = (1 + P.lvl * 0.04 + (bonus('dmg') + RELIC.atk()) * 0.08) * (perk('aim') ? 1.15 : 1) * WISH.dmgK() * RELIC.atkK(), critP = 0.08 + (bonus('crit') + RELIC.cr()) / 100, mx = P.x + Math.cos(P.angle) * 12, my = P.y - 12 + Math.sin(P.angle) * 12;
  sfx('shot_' + id); shake(id === 'shotgun' ? 0.16 : id === 'rifle' ? 0.08 : 0.05, P.angle + Math.PI, id === 'shotgun' ? 2 : 0.7); buzz(id === 'smg' ? 4 : 9);
  let hitAny = false;
  for (let k = 0; k < (W.pellets || 1); k++) {
    const a = P.angle + (Math.random() - 0.5) * 2 * W.spread * (P.moving ? 1.3 : 1), ca = Math.cos(a), sa = Math.sin(a); let hit = null, hd = W.range;
    for (const e of enemies) { if (e.dead || e.kind === 'hare') continue; const dx = e.x - P.x, dy = e.y - 6 - P.y, along = dx * ca + dy * sa; if (along < 0 || along > hd) continue; if (Math.abs(dx * sa - dy * ca) < (e.rad || (e.big ? 16 : 10))) { hit = e; hd = along; } }
    let bossHit = false; if (boss && boss.phase === 'fight') { const dx = boss.x - P.x, dy = boss.y - 20 - P.y, along = dx * ca + dy * sa; if (along > 0 && along < hd && Math.abs(dx * sa - dy * ca) < 24) { bossHit = true; hit = null; hd = along; } }
    let vanHit = false; { const V = HEIST.run && HEIST.run.phase === 'chase' && HEIST.run.van; if (V) { const dx = V.x - P.x, dy = V.y - 8 - P.y, along = dx * ca + dy * sa; if (along > 0 && along < hd && Math.abs(dx * sa - dy * ca) < 18) { vanHit = true; bossHit = false; hit = null; hd = along; } } }
    let botHit = false; if (duel && duel.t <= 0) { const b = duel.bot, dx = b.x - P.x, dy = b.y - 8 - P.y, along = dx * ca + dy * sa; if (along > 0 && along < hd && Math.abs(dx * sa - dy * ca) < 10) { botHit = true; bossHit = false; hit = null; hd = along; } }
    const ex = P.x + ca * hd, ey = P.y - 8 + sa * hd, crit = Math.random() < critP, n = Math.max(1, Math.round(W.dmg * lvlK * (crit ? 2 + RELIC.cdK() : 1) * (W.pellets ? 1 - hd / W.range * 0.5 : 1)));
    tracers.push({ x0: mx, y0: my, x1: ex, y1: ey, life: 0.07, max: 0.07 }); if (FLOOR === 1) PUZ.strike(ex, ey + 8, 10, PARTY.el());
    if (hit) { damage(hit, n, a, { crit, col: crit ? null : '#ffd2c2' }); hitAny = true; }
    else if (bossHit) { hitBoss(n, false, crit); hitAny = true; }
    else if (vanHit) { HEIST.shot(ex, ey + 8, n); hitAny = true; }
    else if (botHit) { const b = duel.bot; duel.hp -= n; b.iT = 0.2; float(b.x, b.y - 30, String(n), '#ffd2c2'); sfx('hit'); hitAny = true; if (duel.hp <= 0) endDuel(true); }
    else impacts.push({ x: ex, y: ey, life: 0.08, max: 0.08 });
  }
  if (hitAny) P.charge = Math.min(100, P.charge + (W.pellets ? 6 : id === 'smg' ? 2 : 4));
  if (!s.mag[id]) reload(true);
  hotbar();
}
// the hotbar, always on screen: every weapon you own as a card in its rarity's colours with the real model drawn on it (tap one to hold
// it, tap it again to put it away, double-tap a gun to reload), then food and a tonic. The name rises above it when you switch.
const WRAR = [['Common', '#8f9cba', '#46506e', '#b8c4e0'], ['Uncommon', '#45cf9c', '#17705a', '#7ff5c8'], ['Rare', '#4f9dff', '#2146b0', '#93c4ff'], ['Epic', '#b977ff', '#5a2bb0', '#d9b0ff'], ['Legendary', '#ff7aa4', '#a02c5a', '#ffb3cb']];
const BLADE_COLS = ['#c9d2de', '#dfe9f5', '#bfe2ff', '#9fd8ff', '#d9b6ff'];
const wepRar = k => k === 'blade' ? Math.max(0, Math.min(4, P.blade - 1)) : { bow:1,twin:2,charm:2,luna:2,nova:3,bat: 0, pistol: 1, smg: 2, shotgun: 3, rifle: 4 }[k] || 0;
const wepArt = k => { const u = r3 && r3.wepIcon ? r3.wepIcon(k, BLADE_COLS[Math.min(4, P.blade | 0)]) : null; return u ? `<img src="${u}" alt="">` : wepSvg(k); };
let hbState, hbNameT = 0;
// The slots can mutate in place. Check only what the hotbar actually draws,
// without serializing two ammunition tables on every animation frame.
function hotbarMatches(s){
  if(!hbState||hbState.id!==s.cur||hbState.blade!==P.blade||hbState.reload!==(P.reloadT>0)||
    hbState.world!==!!r3||hbState.own.length!==s.own.length)return false;
  for(let i=0;i<s.own.length;i++){
    const k=s.own[i];
    if(k!==hbState.own[i]||hbState.mag[k]!==s.mag[k]||hbState.res[k]!==s.res[k])return false;
  }
  return true;
}
function hotbar(force = false) {
  const s = WS(), id = s.cur, W = WEP[id]; P.wep = id; if(!force&&hotbarMatches(s))return;
  const changed=hbState&&hbState.id!==id;
  hbState={id,blade:P.blade,reload:P.reloadT>0,world:!!r3,own:s.own.slice(),mag:{...s.mag},res:{...s.res}};
  { const a = $('#bAtk .ic.a'); if (a) a.outerHTML = id === 'blade' ? svgI('atk', 'a') : wepSvg(id).replace('class="ic w', 'class="ic a w'); } $('#bAtk').classList.toggle('gun', !!W.gun);
  const box = $('#hbW'); if (!box) return;
  box.innerHTML = s.own.filter(k => k !== 'fist' && fitsStory(k) && !(childActive() || k !== 'bow' && beforeSword())).map(k => { const g = WEP[k].gun, dry = g && !(s.mag[k] > 0) && !(s.res[k] > 0), R = WRAR[wepRar(k)];
    return `<button data-wep="${k}" class="hbs ${k === id ? 'cur' : ''} ${dry ? 'dry' : ''} ${g ? 'g' : ''}" style="--c1:${R[1]};--c2:${R[2]};--gl:${R[3]}" aria-label="${wepName(k)}">${wepArt(k)}${g ? `<em><b>${s.mag[k] || 0}</b>${s.res[k] || 0}</em>` : ''}${k === id && P.reloadT > 0 ? '<i class="rl"></i>' : ''}</button>`; }).join('');
  if(s.own.length>4 && box.scrollWidth>box.clientWidth){
    const slot=box.querySelector('.cur');
    if(slot)box.scrollLeft=slot.offsetLeft-box.offsetLeft-(box.clientWidth-slot.offsetWidth)/2;
  }
  if (changed) { const n = $('#hbName'), R = WRAR[wepRar(id)]; n.style.setProperty('--gl', id === 'fist' ? '#e8f3ff' : R[3]); n.innerHTML = id === 'fist' ? '<b>Hands free</b>' : `<b>${wepName(id)}</b><small>${R[0]}${W.gun ? ` · ${s.mag[id] || 0}/${s.res[id] || 0}` : ''}</small>`;
    n.classList.remove('on'); void n.offsetWidth; n.classList.add('on'); clearTimeout(hbNameT); hbNameT = setTimeout(() => n.classList.remove('on'), 1500); }
}
function attack() {
  if (P.dead) return;
  if (HUNT.press('cut')) return;
  if (SKATE.on) SKATE.toggle(false); // step off the board to fight
  if (kitPlan) { confirmKit(); return; }
  if (buildOn) { paint(true); return; }
  if (PK.plunge()) return; // gliding: attack turns into a plunge
  if (P.swim) return; // no swinging a blade while you swim
  if (!P.car && !curW().gun && !curW().bow && (BRAWL.counter() || BRAWL.finisher())) { P.buf = 0; return; } // a pink "!" means counter; a reeling foe means finish it
  if (P.atkCd > 0 || P.art) { P.buf = 0.28; return; } // buffered: a tap mid-swing (or mid-art) fires as soon as the swing allows
  doAttack();
}
// the plunge lands: a shockwave whose reach and bite grow with the height you fell from, in your hero's element
function plungeHit(drop) {
  envHit(P.x, P.y, 34 + Math.min(40, drop * 4), PARTY.el());
  const el = PARTY.el(), c = (EL[el] || { col: '#e8f3ff' }).col, R = 34 + Math.min(40, drop * 4), n = Math.round((6 + P.blade * 2 + Math.floor(P.lvl / 2)) * (1 + Math.min(2, drop * 0.18)));
  shake(0.5 + Math.min(0.5, drop * 0.05)); stop(0.07); sfx('slam'); buzz(40); flash = 0.15; rings.push({ x: P.x, y: P.y, life: 0.5, max: 0.5, r: R, col: c }); rings.push({ x: P.x, y: P.y, life: 0.35, max: 0.35, r: R * 0.6, col: '#ffffff' });
  burst(P.x, P.y, c, 30, 140, 0.6, -20); burst(P.x, P.y, '#e8e2d0', 14, 80, 0.4, 0); P.iT = Math.max(P.iT, 0.4); P.stats.plunges = (P.stats.plunges || 0) + 1;
  let hit = 0; for (const e of enemies) if (!e.dead && e.kind !== 'hare' && Math.hypot(e.x - P.x, e.y - P.y) < R) { damage(e, n, Math.atan2(e.y - P.y, e.x - P.x), { el, col: c, fin: true }); hit++; }
  if (boss && boss.phase === 'fight' && Math.hypot(boss.x - P.x, boss.y - P.y) < R + 20) { hitBoss(n); hit++; }
  if (hit) callout = { text: 'PLUNGE', col: c, life: 0.9, max: 0.9 }; else if (!(P.stats.plungeTip)) { P.stats.plungeTip = 1; toast('Plunge! Attack while gliding to dive onto foes below.', 2600); }
}
const fieldLinks=fieldChain();
function doAttack() {
  if (P.car || (BUS.riding || CAB.riding || MONO.riding || WHEEL.riding || BALLOON.riding)) return;
  envHit(P.x + Math.cos(P.angle) * 14, P.y + Math.sin(P.angle) * 14, 20, PARTY.el());
  if (P.riding && !onHorse()) ride(false); /* a horse is fought from: cut and shoot from the saddle */
  const W = curW(), wid = wepId(); if (W.bow) { drawBow(); return; }
  if (W.spell) { castCharm(); return; }
  if (!spend(wid === 'fist' ? 5 : W.twin ? 11 : P.comboT > 0 && (P.combo + 1) % 3 === 2 ? 14 : 9)) return;
  if (W.gun && !practice(P.stats.lostForest) && !winterGoal(P.stats.lostForest)?.cut) { shoot(); return; }
  P.buf = 0;
  P.combo = P.comboT > 0 ? (P.combo + 1) % 3 : 0;
  const fin = P.combo === 2;
  const f=P.stats.lostForest;
  const eclipse=(inForestChapter() && f.step>=3)||(f?.awakened && f.done && wid==='blade');
  const drill=eclipse&&winterGoal(f);
  const post=eclipse&&practice(f)&&objective(f);
  const lesson=drill?.cut?drill:post;
  const inReach=lesson&&dist(lesson,P)<2.25*T;
  // Resolve the practice target before the lunge. Otherwise the character
  // faces the post but steps and tests the hit along the old heading.
  const tgt = inReach?null:aimTarget(); P.target = tgt && !tgt.boss ? tgt : null;
  if(inReach){
    P.angle=Math.atan2(lesson.y-P.y,lesson.x-P.x);
    P.face=faceAngle(P.angle);
  }
  let lunge = 0; // with a target just out of reach, the swing steps in to meet it (glides over a few frames, the blade lands at the end)
  if (tgt) { P.angle = Math.atan2(tgt.y - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); lunge = clamp(dist(tgt, P) - (tgt.boss ? 30 : 15), 0, 10); }
  P.atkT = fin ? 0.26 : 0.2; P.atkCd = (W.cd || [0.25, 0.3, 0.45])[P.combo]; P.comboT = P.atkCd + 0.45;
  { const step = (fin ? 4 : 2) + lunge; P.lungeT = 0.07; P.lvx = Math.cos(P.angle) * step / 0.07; P.lvy = Math.sin(P.angle) * step / 0.07; }
  sfx(wid === 'fist' ? 'punch' : fin ? 'swing3' : 'swing'); shake(0.06);
  const reach = (W.reach || 16) + (fin ? 4 : 0), hx = P.x + Math.cos(P.angle) * (11 + lunge), hy = P.y - 9 + Math.sin(P.angle) * (11 + lunge);
  if (FLOOR === 1) PUZ.strike(hx, hy + 9, reach, PARTY.el());
  if(awakening(f)){
    const shade=enemies.find(e=>e.forestShade&&!e.dead);
    if(shade&&dist(shade,P)<2.65*T){
      f.awakened=true;systemWindow();
      shade.sw=shade.sd=0;shade.sr=1.6;
      P.iT=Math.max(P.iT,1.6);
      burst(shade.x,shade.y-12,'#ffffff',20,84,.45);
      callout={text:'ECLIPSE',col:'#fff',life:1.35,max:1.35};
      slashes.push({eclipse:true,x:P.x,y:P.y-12,a:P.angle,life:.37,max:.37,by:P,fin:true});
      sfx('dash');refreshWinter();
      return;
    }
  }
  if(inReach&&drill?.cut){
    if(drill.site==='post')sfx('strawHit');
    if(!drill.finish||fin)completeWinter();
    else float(P.x,P.y-30,'✦ '+(P.combo+1)+' / 3','#fff2bb');
  }
  if(inReach&&post){
    f.cuts=(f.cuts||0)+1;
    sfx('strawHit');
    burst(post.x,post.y-18,'#cdfbff',9,46,.32);
    float(post.x,post.y-30,practice(f)?'✦ '+f.cuts:'Clean cut','#fff2bb');
    qtCache=forestGoal();qtT=0;renderQuest();save();
  }
  if(sealReady(f)&&dist(P,trail[19])<2.25*T){
    f.sealed=true;
    if(f.publicExam)f.score=entranceGrade(f);
    burst(trail[19].x,trail[19].y-12,'#fff6d3',28,72,.6);
    sfx('bell');
    refreshWinter();
  }
  if (wid !== 'fist'||eclipse) slashes.push({ eclipse, x: P.x, y: P.y - 12, a: P.angle, life: fin ? 0.2 : 0.16, max: fin ? 0.2 : 0.16, by: P, fin, bat: wid === 'bat', col: PARTY.el() ? EL[PARTY.el()].col : null });
  const field=exploringEclipse() && !P.riding && !duel;
  const link=field?fieldLinks.start(time,wid):null;
  let linked=false;
  let hitSomething = false;
  const base = (W.twin ? 0.62 : 1) * ((W.dmg ? W.dmg + Math.floor(P.lvl / 3) : BLADE_DMG[P.blade]) + (f?.awakened&&wid==='blade'?Math.floor(P.lvl/3):0) + bonus('dmg') + RELIC.atk()) * (fin ? 1.6 * RELIC.finK() * (PARTY.el() ? RELIC.elK() : 1) : 1) * pathDmg() * (perk('blade') && !W.gun ? 1.1 : 1) * WISH.dmgK() * RELIC.atkK() * (W.gun ? 1 : PARTY.talK('atk')) * pdK() * PARTY.resoAtk(), critP = 0.12 + (bonus('crit') + RELIC.cr()) / 100 + (path() === 'reaver' ? 0.08 : 0);
  for (const e of enemies) {
    if(e.dead)continue;
    const eligible=field&&wildFoe(e);
    const special=eligible&&link;
    if(Math.hypot(e.x-hx,e.y-4-hy)>=reach+(e.rad||0)+(special?special.reach:0))continue;
    const crit = Math.random() < critP, before=e.hp;
    damage(e, Math.round(base * (special?special.power:1) * (crit ? 2 + RELIC.cdK() : 1)), P.angle, { fin: fin || (W.kb && Math.random() < 0.4), crit, el: fin ? PARTY.el() : null, col: special?special.color:fin && PARTY.el() && !crit ? EL[PARTY.el()].col : undefined });
    hitSomething=true;
    if(eligible && e.hp<before)linked=true;
    P.charge = Math.min(100, P.charge + (fin && wid==='blade' && f?.winter?.index>=5 ? 4 : 0) + (P.cloak ? 15 : 11) * (P.rested ? 1.2 : 1));
  }
  if(field){
    fieldLinks.finish(time,P.atkCd,link,linked);
    if(link && linked){
      float(P.x,P.y-38,link.name,link.color,true);
      slashes.push({x:P.x,y:P.y-12,a:P.angle+.55,life:.21,max:.21,by:P,fin:true,col:link.color});
    }
  }else fieldLinks.reset();
  /* paired swords: the short sword follows the long one through the same line a moment later */
  if (W.twin) echoes.push({ t: fin ? 0.13 : 0.1, hx, hy, reach, base, critP, a: P.angle, fin });
  if (duel && duel.t <= 0 && Math.hypot(duel.bot.x - hx, duel.bot.y - 9 - hy) < reach + 3) {
    const b = duel.bot, crit = Math.random() < critP, n = Math.round(base * (crit ? 2 + RELIC.cdK() : 1)); duel.hp -= n; hitSomething = true; b.iT = 0.2;
    float(b.x, b.y - 30, String(n), crit ? '#48f5d6' : '#ffffff', crit); burst(b.x, b.y - 12, '#e8f3ff', 5, 40, 0.3); sfx('hit'); stop(0.04); shake(0.15, P.angle, 2); move(b, Math.cos(P.angle) * (fin ? 9 : 4), Math.sin(P.angle) * (fin ? 9 : 4));
    if (duel.hp <= 0) endDuel(true);
  }
  const bp = bossPoint();
  if (bp && bossDist(hx, hy) < reach + 12) {
    const crit = Math.random() < critP; hitBoss(Math.round(base * (crit ? 2 : 1)), false, crit); hitSomething = true;
    P.charge = Math.min(100, P.charge + (P.cloak ? 13 : 9) * (P.rested ? 1.2 : 1));
    stop(crit || fin ? 0.09 : 0.04); shake(fin ? 0.3 : 0.15, P.angle, fin ? 3 : 1.5);
  }
  if (hitSomething && fin && path() === 'mender') {
    P.hp = Math.min(P.maxHp, P.hp + 5); float(P.x, P.y - 34, '+5', '#7dffb0'); rings.push({ x: P.x, y: P.y - 6, life: 0.4, max: 0.4, r: 26, col: '#7dffb0' });
    for (const b of bots) if (b.party && dist(b, P) < 90) { b.hp = Math.min(b.max, b.hp + 5); float(b.x, b.y - 34, '+5', '#7dffb0'); }
  }
  if (!hitSomething) {
    let best = null, bd2 = reach + 2;
    nearObjects(hx, hy, 22, o => { if (o.down || o.gone || !(o.type === 'tree' || o.type === 'rock' || o.type === 'bush')) return; const d = Math.hypot(o.x - hx, o.y - 4 - hy); if (d < bd2) { bd2 = d; best = o; } });
    if (best) harvest(best);
  }
}
function harvest(o) {
  world.resources.hit(o);
  if (o.type === 'rock' && o.ore && !P.pick) { float(o.x, o.y - 12, 'Needs a Stone Pick', '#ffb347'); sfx('deny'); return; }
  P.charge = Math.min(100, P.charge + 3); shake(0.05); stop(0.025); buzz(6); impacts.push({ x: o.x, y: o.y - (o.type === 'tree' ? 10 : 5), life: 0.1, max: 0.1 });
  if (o.type === 'tree') {
    pickupArc('wood',o);
    o.hp--; sfx('chop'); give('wood', 1, o.x, o.y - 14); skillUp('wood'); if (skillLuck('wood')) give('wood', 1, o.x, o.y - 24); gainXP(1); burst(o.x, o.y - 10, o.charred ? '#3a2e2c' : o.ember ? '#ff8a3a' : o.snowy ? '#eef5fc' : '#4f9e7f', 5, 30);
    if (o.hp <= 0) { o.down = true; o.regrow = 100; sfx('fell'); give('wood', 2, o.x, o.y - 22, true); burst(o.x, o.y - 12, '#6b4630', 10, 50); shake(0.15); }
  } else if (o.type === 'rock') {
    pickupArc(o.ore ? (o.basalt ? 'cinder' : 'iron') : 'stone',o);
    o.hp--; sfx('mine');
    skillUp('mine'); if (skillLuck('mine')) give(o.ore && o.basalt ? 'cinder' : o.ore ? 'iron' : 'stone', 1, o.x, o.y - 18);
    if (o.ore && o.basalt) { give('cinder', 1, o.x, o.y - 8); gainXP(3); burst(o.x, o.y - 4, '#ff5a3a', 6, 35); burst(o.x, o.y - 4, '#48f5d6', 3, 25); }
    else if (o.ore) { give('iron', 1, o.x, o.y - 8); gainXP(2); burst(o.x, o.y - 4, '#ffb347', 6, 35); }
    else { give('stone', 1, o.x, o.y - 8); gainXP(1); burst(o.x, o.y - 4, '#aab4c5', 6, 35); }
    if (o.hp <= 0) { o.down = true; o.regrow = 140; burst(o.x, o.y - 4, o.basalt ? '#2a2530' : '#626d82', 12, 50); }
  } else if (o.type === 'bush') {
    sfx('rustle');
    if (o.berries > 0) { pickupArc(o.ember ? 'pepper' : 'berry',o); o.berries--; give(o.ember ? 'pepper' : 'berry', 1, o.x, o.y - 8); burst(o.x, o.y - 4, o.ember ? '#ff5a3a' : '#8a9bff', 4, 25); if (o.berries === 0) o.regrow = 35; }
    else float(o.x, o.y - 10, o.ember ? 'no emberberries yet' : 'no berries yet', '#9fb0c8');
  }
  checkQuest();
}
const KIND = {
  slime: { col: '#5fd6c4', xp: 4, die: 'slime', name: 'Frost Slime', top: 15 }, shade: { col: '#4f88bd', xp: 8, die: 'shadeDie', name: 'Hollow Pilgrim', top: 30 },
  wolf: { col: '#8e9ab0', xp: 10, die: 'hit', name: 'Rime Wolf', top: 19 }, hare: { col: '#eef5fc', xp: 3, die: 'pickup', name: 'Snow Hare', top: 15 },
  ember: { col: '#ff6a2b', xp: 8, die: 'shadeDie', name: 'Ember Sprite', top: 28 }, boar: { col: '#4a3c3c', xp: 13, die: 'hit', name: 'Char Boar', top: 18 },
  oni: { col: '#b3362e', xp: 140, die: 'roar', name: 'Red Oni', top: 66 }, glassback: { col: '#8ff6ff', xp: 180, die: 'shatter', name: 'Glassback', top: 48 },
  drone: { col: '#ff3a6a', xp: 9, die: 'shatter', name: 'Rogue Drone', top: 36 }, thug: { col: '#ff4f7b', xp: 12, die: 'hit', name: 'Crimson Fang', top: 34 },
  prism: { col: '#8ff6ff', xp: 0, die: 'shatter', name: 'Aether Prism', top: 60 }, pylon: { col: '#8ff6ff', xp: 12, die: 'shatter', name: 'Prism Pylon', top: 34 },
};
const ELVL = { oni: 12, glassback: 15, thug: 4, drone: 6, hare: 1, slime: 1, shade: 3, wolf: 5, ember: 7, boar: 9, prism: 20, pylon: 18 };
const eLvl = e => ELVL[e.kind] + (e.tier || 0) * 2 + (e.rare ? 4 : 0) + (e.warden ? 2 : 0) + (FLOOR === 3 ? 8 : FLOOR === 4 ? 16 : FLOOR === 5 ? 26 : 0);
const NAME3 = { slime: 'Mire Slime', shade: 'Drowned Shade', wolf: 'Fen Wolf', hare: 'Marsh Hare', boar: 'Reed Boar', ember: 'Marsh Light', drone: 'Rogue Drone' };
const NAME4 = { slime: 'Shard Slime', shade: 'Lattice Sentinel', wolf: 'Glass Hound', hare: 'Salt Hare', boar: 'Prism Boar', ember: 'Glint', drone: 'Rogue Drone' };
const NAME5 = { slime: 'Gilt Slime', shade: 'Lattice Sentry', wolf: 'Star Hound', hare: 'Dusk Hare', boar: 'Gilded Boar', ember: 'Halo', drone: 'Rogue Drone' };
// Each biome has its own breeds: the same six kinds of creature, but named, coloured and toughened for where they live.
const VARIANT = {
  1: { slime: { n: 'Tide Slime', c: '#4ab0e0' } },
  2: { slime: { n: 'Meadow Slime', c: '#7ad65f' }, hare: { n: 'Field Hare', c: '#c9a87a' } },
  3: { slime: { n: 'Petal Slime', c: '#ff9ac8' }, ember: { n: 'Pollen Wisp', c: '#ffd84a', hp: 0.8 }, hare: { n: 'Clover Hare', c: '#f0e0c0' } },
  4: { wolf: { n: 'Pine Wolf', c: '#5a6a5a' }, boar: { n: 'Tusker', c: '#6a4a32' }, slime: { n: 'Moss Slime', c: '#4f9a5a', hp: 1.25 }, shade: { n: 'Wood Shade', c: '#3f6a58' } },
  5: { boar: { n: 'Rust Boar', c: '#b8562a', hp: 1.2 }, wolf: { n: 'Amber Fox', c: '#e08a3a', hp: 0.8, s: 0.82 }, slime: { n: 'Amber Slime', c: '#f0a040' } },
  6: { ember: { n: 'Blossom Wisp', c: '#ff9ad0' }, slime: { n: 'Sakura Slime', c: '#ffc0dc' }, hare: { n: 'Petal Hare', c: '#ffd6e6' } },
  7: { slime: { n: 'Bog Slime', c: '#5a6a3a', hp: 1.6, s: 1.2 }, shade: { n: 'Mire Wraith', c: '#4a7a4a', hp: 1.2 } },
  9: { wolf: { n: 'Frost Stalker', c: '#c8dcf0', hp: 1.3 }, shade: { n: 'Ice Wraith', c: '#9fd0f0' } },
  10: { boar: { n: 'Stone Boar', c: '#7a8090', hp: 1.6, s: 1.1 }, shade: { n: 'Crag Shade', c: '#5a5a78' }, ember: { n: 'Crystal Wisp', c: '#6ae8ff' } },
  11: { boar: { n: 'Dust Boar', c: '#c8a05a' }, wolf: { n: 'Jackal', c: '#c8a878', hp: 0.9, s: 0.85 }, slime: { n: 'Sand Slime', c: '#e0c870' } },
};
const WILD_FORMS={
  slime:{n:'Skip Jelly',c:'#d393ff',s:.82,hp:.9},
  wolf:{n:'Moonveil Wolf',c:'#3ba7bc',s:1.12,hp:1.12},
  ember:{n:'Spiral Wisp',c:'#83ff9c',s:1.18,hp:1.15}
};
const eVar = e => e.wildForm ? WILD_FORMS[e.kind] : e.vb ? (VARIANT[e.vb] || {})[e.kind] : null;
function breed(e) {
  if(WILD_FORMS[e.kind] && !e.fromBoss && !nearWard(e.x,e.y,4) && Math.random()<.22){
    e.wildForm=true;
    e.hp=e.max=Math.max(1,Math.round(e.hp*WILD_FORMS[e.kind].hp));
    return e;
  }
  const b = world.biomeAt(e.x, e.y), v = (VARIANT[b] || {})[e.kind]; if (v) { e.vb = b; if (v.hp) e.hp = e.max = Math.max(1, Math.round(e.max * v.hp)); } return e; }
// what each biome sends at you beyond the floor's usual creatures: [kind, how many nearby at most, the level you need on Floor 1]
const BIOME_SPAWN = { 3: ['ember', 2, 3], 4: ['boar', 1, 4], 5: ['boar', 2, 4], 6: ['ember', 2, 3], 7: ['slime', 4, 1], 9: ['wolf', 2, 4], 10: ['boar', 1, 5], 11: ['wolf', 2, 4] };
let biomeNow = 0, biomeT = 0, biomeCd = 0;
function biomeTick(dt) {
  biomeCd -= dt;
  // Hold the area label during dialogue. Recheck the current biome after
  // closing so a conversation or teleport cannot queue stale labels.
  if (talkNpc) { biomeT = 0; return; }
  const b = world.biomeAt(P.x, P.y);
  if (b === biomeNow || b < 2) { biomeT = 0; return; }
  if ((biomeT += dt) <= 1.6) return;
  biomeNow = b;
  biomeT = 0;
  if (biomeCd <= 0 && started && !P.dead && !onForestPath()) {
    toast(`◈ ${BIOME_NAMES[b]}`, 1900);
    biomeCd = 14;
  }
}
const kName = e => e.gname ? e.gname : e.wb || e.wbPart ? KIND[e.kind].name : eVar(e) ? eVar(e).n : FLOOR === 1 && e.kind === 'slime' ? 'Static Slime' : FLOOR === 3 ? NAME3[e.kind] : FLOOR === 4 ? NAME4[e.kind] : FLOOR === 5 ? NAME5[e.kind] : KIND[e.kind].name;
// elemental shields: a bubble on some pack leaders that soaks every hit. Its counter element cracks it three times as fast,
// its own element barely scratches it, and plain steel does half. Breaking it stuns the foe and pays a little extra
// thunderstorms: every few seconds a purple ring marks where lightning is about to fall; it strikes hard, charges foes
// standing in it (rain has already soaked them, so they go Electro-charged) and hurts you if you are still inside
// street fires: every few minutes in the city something catches fire nearby. Hydro or Cryo puts each flame out (any hit,
// burst or plunge in that element reaches it); Pyro makes it flare. Put the whole fire out before it burns down for a reward
let fireEvt = null, fireT = 150;
function envHit(x, y, r, el) { // your hero's element touching the world around a hit
  if (!el || !fireEvt) return; let out = 0;
  for (const f of flames) if (f.evt && f.life > 0 && Math.hypot(f.x - x, f.y - y) < r) {
    if (el === 'hydro' || el === 'cryo') { f.life = 0; out++; burst(f.x, f.y - 6, el === 'hydro' ? '#cfe8ff' : '#e8fbff', 10, 50, 0.6, -40); }
    else if (el === 'pyro') { f.big = Math.min(2.2, (f.big || 1.4) + 0.3); } else if (el === 'anemo' && Math.random() < 0.35) { f.life = 0; out++; burst(f.x, f.y - 6, '#bff5e8', 8, 60, 0.4, -20); } }
  if (out) { sfx('steam'); float(x, y - 30, out > 1 ? `${out} flames out` : 'Flame out', el === 'hydro' ? EL.hydro.col : el === 'cryo' ? EL.cryo.col : EL.anemo.col, true); }
}
function fireTick(dt) {
  if (fireEvt) { const left = flames.filter(f => f.evt === fireEvt && f.life > 0).length; fireEvt.t -= dt;
    if (!left) { const n = fireEvt.n; fireEvt = null; banner('FIRE PUT OUT', 'AOZORA THANKS YOU', `+$${60 + n * 6} · +40 XP`); P.inv.coin = (P.inv.coin || 0) + 60 + n * 6; gainXP(40); sfx('quest'); P.stats.firesOut = (P.stats.firesOut || 0) + 1; setMark(null); save(); return; }
    if (fireEvt.t <= 0) { for (const f of flames) if (f.evt === fireEvt) f.life = 0; fireEvt = null; toast('The fire brigade got there first.', 2600); setMark(null); return; }
    if (Math.random() < dt * 2) { const f = pick(flames.filter(f => f.evt === fireEvt && f.life > 0)); if (f) parts.push({ x: f.x + rand(-4, 4), y: f.y - 10, vx: rand(-4, 4), vy: -rand(14, 26), life: 1.6, max: 1.6, col: '#5a5f70', grav: 0, sz: 2.2 }); } // smoke
    return; }
  if (FLOOR !== 1 || indoor || P.dead || raid || boss || !started || (fireT -= dt) > 0) return; fireT = rand(170, 300);
  if (clock.rain) return; const s = citySpot(12, 26); if (!s) return; const n = 5 + ((Math.random() * 4) | 0), cx = s.x * T, cy = s.y * T;
  fireEvt = { x: cx, y: cy, n, t: 150 }; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rand(-0.3, 0.3), d = i ? rand(16, 34) : 0; flames.push({ x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d, life: 1e4, max: 1e4, evt: fireEvt, big: rand(1.3, 1.9) }); }
  setMark({ x: +s.x.toFixed(2), y: +s.y.toFixed(2) }); sfx('slamWarn');
  const has = (P.party || []).some(id => ['hydro', 'cryo'].includes((PARTY.HEROES[id] || {}).el));
  toast(has ? '🔥 A fire broke out nearby! It is marked on your map. Put it out with a Hydro or Cryo hero.' : '🔥 A fire broke out nearby! Only Hydro or Cryo can put it out: add one to your party in the Heroes app.', 4200);
}
// swimming: step off the shore and you swim, slowly, low in the water. A stamina ring drains while you are in; run dry
// and you are hauled back to the last dry ground you stood on, a little worse for it
let swimSfx = 0, rippleT = 0;
function swimTick(dt) {
  if (KON.inside || SUB.inside || HOME.inside || ROOM.inside || aloft()) { P.swim = false; return; }
  if (P.stam === undefined) P.stam = 100;
  const k = tkey(P.x, P.y), wet = SWIM_FLOORS.has(FLOOR) && !P.pk && !P.car && !P.dead && solidTile(world.tileAt(P.x, P.y)) && !bridgeSet.has(k) && !ice.has(k);
  if (wet && !P.swim) { P.swim = true; sfx('splash'); burst(P.x, P.y, '#e8f6ff', 14, 60, 0.5, -40); rings.push({ x: P.x, y: P.y, life: 0.6, max: 0.6, r: 22, col: '#e8f6ff' }); if (!P.stats.swamTip) { P.stats.swamTip = 1; toast('Swimming! Watch the stamina ring beside you; get back to dry land before it runs out.', 3400); } }
  if (!wet) { if (P.swim) { P.swim = false; sfx('splash'); } if (!P.pk && !P.car && !P.dead && !solidTile(world.tileAt(P.x, P.y))) P.lastLand = { x: P.x, y: P.y }; P.stamRest = (P.stamRest || 0) - dt; P.windT = (P.windT || 0) - dt; if (!(P.stamRest > 0)) P.stam = Math.min(100, P.stam + dt * 36); return; }
  const mv = P.moving; P.stam -= dt * (mv ? 6.5 : 3); P.stats.swum = (P.stats.swum || 0) + dt;
  if ((rippleT -= dt) <= 0) { rippleT = mv ? 0.3 : 0.8; rings.push({ x: P.x, y: P.y, life: 0.9, max: 0.9, r: mv ? 16 : 11, col: '#dff3ff' }); }
  if (mv && (swimSfx -= dt) <= 0) { swimSfx = 0.62; sfx('stroke'); burst(P.x + Math.cos(P.angle) * 6, P.y + Math.sin(P.angle) * 6, '#eaf7ff', 4, 30, 0.3, -30); }
  if (P.stam <= 0) { const L = P.lastLand || world.spawn; P.swim = false; P.stam = 35; P.x = L.x; P.y = L.y; P.hp = Math.max(1, P.hp - Math.round(P.maxHp * 0.15)); flash = 0.3; sfx('hurt'); unstick(); toast('Too tired to swim. You were hauled back to shore.', 2800); }
}
let stormT = 5; const strikes = [];
function stormTick(dt) {
  for (let i = strikes.length - 1; i >= 0; i--) { const s = strikes[i]; if ((s.t -= dt) > 0) continue; strikes.splice(i, 1);
    const d = Math.hypot(s.x - P.x, s.y - P.y); bolt(s.x, s.y - 320, s.x, s.y, 12, 0.45); flash = Math.max(flash, d < 14 * T ? 0.45 : 0.18); shake(d < 8 * T ? 0.45 : 0.15);
    if (d < 8 * T) sfx('crack'); else setTimeout(() => sfx('thunder'), Math.min(1800, d / T * 40));
    burst(s.x, s.y, '#d8c4ff', 26, 120, 0.5, -40); burst(s.x, s.y, '#ffffff', 10, 60, 0.3, 0); rings.push({ x: s.x, y: s.y, life: 0.45, max: 0.45, r: 40, col: '#b57aff' });
    for (const e of enemies) if (!e.dead && !e.gang && e.kind !== 'hare' && Math.hypot(e.x - s.x, e.y - s.y) < 30) damage(e, 6 + Math.floor(P.lvl / 2), Math.atan2(e.y - s.y, e.x - s.x), { el: 'electro', col: EL.electro.col, quiet: true });
    if (!warded() && d < 24 && !P.pk && !(P.iT > 0)) { hurt(Math.round(P.maxHp * 0.12), s.x, s.y, 'Lightning'); toast('Struck by lightning!', 1600); }
    P.stats.strikes = (P.stats.strikes || 0) + 1; }
  if (!clock.storm || !clock.rain || indoor || P.dead || FLOOR !== 1) return;
  if ((stormT -= dt) > 0) return; stormT = rand(3.2, 8);
  const foes = enemies.filter(e => !e.dead && e.kind !== 'hare' && dist(e, P) < 18 * T); let x, y;
  if (foes.length && Math.random() < 0.5) { const e = pick(foes); x = e.x + rand(-6, 6); y = e.y + rand(-6, 6); } else { const a = rand(0, 6.28), d = rand(3, 20) * T; x = P.x + Math.cos(a) * d; y = P.y + Math.sin(a) * d; }
  strikes.push({ x, y, t: 1.1 }); rings.push({ x, y, life: 1.1, max: 1.1, r: 28, col: '#b57aff' }); rings.push({ x, y, life: 1.1, max: 1.1, r: 18, col: '#e6dcff' });
}
const SHIELD_WEAK = { pyro: 'hydro', hydro: 'cryo', cryo: 'pyro', electro: 'cryo' }, SHIELD_TIP = { pyro: 'Hydro', hydro: 'Cryo', cryo: 'Pyro', electro: 'Cryo' };
function giveShield(e) { const el = ['pyro', 'hydro', 'cryo', 'electro'][(Math.random() * 4) | 0], hp = Math.round(e.max * 1.2 + 6); e.shield = { el, hp, max: hp }; e.elite = true; }
function shieldHit(e, n, a, o) {
  const S = e.shield, k = o.el === SHIELD_WEAK[S.el] ? 3 : o.el === S.el ? 0.2 : o.el ? 1 : 0.5, d = Math.max(1, Math.round(n * k)), col = EL[S.el].col; S.hp -= d; e.hit = 0.08; S.flash = 0.25;
  if (o.by !== 'bot') { float(e.x + rand(-6, 6), e.y - 22, k >= 3 ? 'WEAK ' + d : String(d), k >= 3 ? '#ffffff' : col, k >= 3); if (!o.quiet) { sfx(k >= 3 ? 'crit' : 'block'); stop(0.04); } buzz(6); }
  if (!S.tip && o.by !== 'bot') { S.tip = 1; if (!(P.stats.shieldTip > 2)) { P.stats.shieldTip = (P.stats.shieldTip || 0) + 1; toast(`${EL[S.el].name} shield: ${SHIELD_TIP[S.el]} breaks it fastest. Swap heroes!`, 3000); } }
  if (S.hp <= 0) { e.shield = null; e.stun = 2.2; e.kx = Math.cos(a) * 160; e.ky = Math.sin(a) * 160; burst(e.x, e.y - 10, col, 30, 130, 0.6, -10); rings.push({ x: e.x, y: e.y, life: 0.5, max: 0.5, r: 40, col });
    callout = { text: 'SHIELD BROKEN', col, life: 1, max: 1 }; sfx('shatter'); shake(0.3, a, 2); stop(0.1); P.stats.shields = (P.stats.shields || 0) + 1; P.charge = Math.min(100, P.charge + 12); }
}
function damage(e, n, a, o = {}) {
  // Hits queued in the same frame must not refill rally or chain on a corpse.
  if (e.dead || e.hunter) return;
  if (P.oil && !o.dot) n = Math.round(n * oilK(e));
  if(e.forestShade&&awakening(P.stats.lostForest))return;
  if (e.spire && o.el && o.el === SPIRE.ley()) n = Math.round(n * 1.5); // the Spire's ley line
  if (e.kind === 'drone' && o.el === 'electro') { n *= 2; if (Math.random() < 0.4) float(e.x, e.y - 40, 'Short circuit!', '#b57aff'); } // electro fries their circuits
  if (e.shield && !e.dead) { shieldHit(e, n, a, o); return; }
  if (e.kind === 'boar' && e.state === 'daze') n *= 2; // a dazed boar is wide open
  if (e.wb) { n = WB.absorb(e, n); if (!n) { if (o.by !== 'bot' && Math.random() < 0.3) float(e.x + rand(-8, 8), e.y - 50, 'IMMUNE', '#c9d6ff'); return; } }
  if (!o.noEl) n = ELEM.apply(e, n, o.el || null, a); else if (e.shred > 0) n = Math.round(n * 1.4); // elements and their reactions
  n = Math.max(1, Math.round(n * BRAWL.onHit(e, n, o))); // poise, guard and stagger
  if (e.great && e.stag > 0) n = Math.round(n * 1.5); /* a staggered great enemy is open: every cut counts half again */
  if (o.by !== 'bot' && P.rally > 0 && !P.dead && !o.dot) { const h = Math.min(P.rally, Math.max(2, Math.round(n * 0.7))); P.rally -= h; P.hp = Math.min(P.maxHp, P.hp + h); float(P.x, P.y - 46, '+' + h, '#ff6ad5'); }
  e.hp -= n; e.hit = 0.12; const kb = e.kind === 'thug' ? (e.state === 'down' ? 0 : o.fin ? 170 : 70) : e.kind === 'boar' ? (e.state === 'charge' ? 0 : 50) : o.fin ? 210 : e.kind === 'wolf' ? 70 : 110; e.kx = Math.cos(a) * kb; e.ky = Math.sin(a) * kb;
  if (e.kind === 'wolf' && e.state === 'crouch') { e.state = 'recover'; e.st = 0.5; } // a hit interrupts the lunge
  if (o.by !== 'bot') {
    chain.n++; chain.t = 2.6; chain.pop = 1;
    if (chain.n % 10 === 0) { P.charge = Math.min(100, P.charge + 8); float(P.x, P.y - 40, chain.n + ' HIT CHAIN', '#8fd3ff', true); }
    float(e.x + rand(-7, 7), e.y - 14 - rand(0, 5), o.crit ? 'CRIT ' + n : String(n), o.col || (o.crit ? '#48f5d6' : o.fin ? '#ffffff' : '#92f9e7'), o.crit || o.fin || !!o.col);
    if (!o.quiet) { sfx(o.crit ? 'crit' : 'hit'); stop(o.crit ? 0.09 : o.fin ? 0.1 : 0.045); shake(o.crit || o.fin ? 0.25 : 0.12, a, o.fin ? 3 : 1.5); }
    buzz(o.crit ? 15 : 8);
  }
  burst(e.x, e.y - 4, KIND[e.kind].col, 4, 40, 0.35); impacts.push({ x: e.x, y: e.y - 5, life: 0.14, max: 0.14, big: o.crit || o.fin });
  if (e.kind === 'thug' && e.hp <= 0 && !e.dead) { e.dead = true; if (!BRAWL.onDown(e)) { leaveLoot(e); P.stats.kills++; RELIC.onKill(); petGain(); checkQuest(); } return; }
  if (e.hp <= 0 && !e.dead) {
    if(e.forestShade && inForestChapter())P.stats.lostForest.defeated=true;
    e.dead = true; P.stats.kills++;
    if(inTale()&&P.stats.kills===10&&P.lvl>=5)toast('Title earned · Man-at-Arms',3400);
    petGain(); beastLearn(e); if (e.great) greatDown(e);
    if (o.by !== 'bot' && e.kind !== 'hare' && !e.ramp && !P.dead) {
      if (P.stats.echoEnd === 'archive') P.hp = Math.min(P.maxHp, P.hp + 3);
      recordHunt();
      if(exploringEclipse() && wildFoe(e)){
        let fled=0;
        for(const other of enemies){
          if(witnessLoss(other,e,time,9*T)){
            if(++fled<=3)float(other.x,other.y-27,'Fear','#eacfa3',true);
          }
        }
        if(fled)toast('The pack breaks. They watched three fall.',1900);
      }
    }
    if (o.by !== 'bot') PARTY.bond(e.elite || e.rare || e.wb ? 12 : 2); RELIC.onKill(); if (o.by !== 'bot' && Math.random() < (e.elite || e.rare ? 0.25 : 0.025)) RELIC.drop(e.elite || e.rare ? 1 : 0, e.rare ? 'Dropped by ' + (e.name || 'a rare foe') : 'Dropped by a foe'); if (e.elite) { give('coin', 12 + ((Math.random() * 10) | 0), e.x, e.y - 30); gainXP(25); } SOC.event('kill'); if (o.by !== 'bot') buzz(e.rare || e.warden ? [20, 30, 40] : 22); (P.stats.k ||= {})[e.kind] = (P.stats.k[e.kind] || 0) + 1; localEvent(e.kind);
    shatter(e.x, e.y - (e.kind === 'shade' ? 10 : 5), SHARD_COLS[e.kind], e.kind === 'wolf' || e.kind === 'shade' ? 26 : 18);
    sfx(KIND[e.kind].die); stop(0.07);
    if (o.by !== 'bot') leaveLoot(e);
    decals.push({ x: e.x, y: e.y, kind: e.kind, life: 25 });
    gainXP(Math.round(KIND[e.kind].xp * (e.rare ? 5 : 1) * (FLOOR === 3 ? 1.6 : FLOOR === 4 ? 2.4 : FLOOR === 5 ? 3.4 : 1))); if (FLOOR === 4 && e.kind === 'shade') P.stats.sentinels = (P.stats.sentinels || 0) + 1;
    if (e.warden) { give('coin', 10, e.x, e.y - 30); }
    else if (e.rare) { P.stats.rares = (P.stats.rares || 0) + 1; give('coin', 8 + Math.floor(Math.random() * 8), e.x, e.y - 30); dropTrinket(e.x, e.y, 1); banner('RARE DEFEATED', e.rare.toUpperCase(), 'It dropped a trinket', 'level', 2400); shake(0.5); checkFeats(); }
    else if (e.kind !== 'hare' && Math.random() < 0.025) dropTrinket(e.x, e.y);
    { let c = e.kind === 'hare' ? (Math.random() < 0.3 ? 1 : 0) : e.kind === 'slime' ? (Math.random() < 0.6 ? 1 : 0) : 1 + Math.floor(Math.random() * 3); if (c) { c = Math.round(c * (1 + SOC.perk('coin') / 100)); give('coin', c, e.x, e.y - 24, true); float(e.x + 8, e.y - 26, '+$' + c, '#48f5d6'); } }
    if (e.kind === 'slime') give('gel', 1 + (Math.random() < 0.3 ? 1 : 0), e.x, e.y - 10);
    else if (e.kind === 'shade') give('essence', 1 + (Math.random() < 0.4 ? 1 : 0), e.x, e.y - 10);
    else if (e.kind === 'hare') { P.stats.hares++; give('meat', 1, e.x, e.y - 10); give('hide', 1, e.x, e.y - 18); }
    else if (e.kind === 'wolf') { P.stats.wolves++; give('meat', 1, e.x, e.y - 10); give('hide', 2, e.x, e.y - 18); }
    else if (e.kind === 'drone') { P.stats.drones = (P.stats.drones || 0) + 1; give('iron', 1, e.x, e.y - 16); burst(e.x, e.y - 20, '#ff3a6a', 16, 70, 0.6); burst(e.x, e.y - 20, '#ffffff', 8, 50, 0.4); }
    else if (e.kind === 'ember') { P.stats.embers++; give('ember', 1 + (Math.random() < 0.4 ? 1 : 0), e.x, e.y - 16); }
    else if (e.kind === 'boar') { P.stats.boars++; give('meat', 2, e.x, e.y - 10); give('hide', 1, e.x, e.y - 18); }
    checkQuest();
  }
}
let chain = { n: 0, t: 0, pop: 0 }, ghosts = [];
let lastHurtMs = 0;
// perfect dodge: dash through a hit at the last moment and time folds round you. For a beat foes, their shots and
// their telegraphs crawl at a quarter speed while you don't, the world greys out, and your counters hit harder
let pdT = 0, pdCd = 0; const PD_LEN = 1.7; document.body.insertAdjacentHTML('beforeend', '<div id="pdv" aria-hidden="true"></div><div id="dread" aria-hidden="true"></div>');
function perfectDodge(fx, fy) {
  if (pdCd > 0 || P.dead || P.car) return;
  const ward=P.stats.lostForest?.iven;
  if(ward?.won&&!ward.charged){
    ward.charged=true;
    float(P.x,P.y-52,'Ward restored','#ffdb89');
    save();
  }
  pdT = PD_LEN; pdCd = 3.2; document.body.classList.add('pdodge'); P.iT = Math.max(P.iT, 0.45); P.charge = Math.min(100, P.charge + 14);
  const c = PARTY.el() ? EL[PARTY.el()].col : '#8ff6ff', a = Math.atan2(P.y - fy, P.x - fx);
  callout = { text: 'PERFECT DODGE', col: '#8ff6ff', life: 1.1, max: 1.1 }; sfx('pdodge'); buzz(40); stop(0.05);
  rings.push({ x: P.x, y: P.y + 2, life: 0.55, max: 0.55, r: 46, col: '#8ff6ff' }); rings.push({ x: P.x, y: P.y + 2, life: 0.8, max: 0.8, r: 70, col: c });
  for (let i = 0; i < 4; i++) burst(P.x - Math.cos(a) * i * 6, P.y - 10 - Math.sin(a) * i * 4, i & 1 ? c : '#dff9ff', 5, 40, 0.5, -10);
  P.stats.pdodges = (P.stats.pdodges || 0) + 1; if (!P.stats.pdTip) { P.stats.pdTip = 1; setTimeout(() => chat('', 'Perfect dodge! Dash just as a hit lands: foes slow down for a moment and your counters hit 30% harder.', 'sys'), 900); }
}
const pdK = () => pdT > 0 ? 1.3 : 1, foeDt = dt => pdT > 0 ? dt * (pdT > PD_LEN - 0.12 || pdT < 0.25 ? 0.5 : 0.25) : dt;
// riding something that is off the ground (or rooted at the tee): nothing down there can reach you, and water is not for swimming
const aloft = () => MONO.riding || WHEEL.riding || BALLOON.riding;
function hurt(n, fx, fy, cause = 'Combat') {
  // Street and ground hits only test XY. A projected overlap with a roof,
  // grapple or glider above the attacker isn't a physical contact.
  if (aloft() || GOLF.on || P.pk?.mode === 'roof' || P.pk?.alt > 1.2) return;
  lastHurtMs = performance.now();
  if (P.dashT > 0.04 && P.iT <= 0 && !P.dead) perfectDodge(fx, fy);
  if (P.iT > 0 || P.dashT > 0.04 || P.dead) return;
  if (P.rollT > 0) return; /* the tail of a roll still slips a blow */
  if (P.ward > 0) { P.ward = 0; P.iT = 0.6; sfx('shatter'); shake(0.2); rings.push({ x: P.x, y: P.y, life: 0.45, max: 0.45, r: 34, col: '#ff6ad5' }); burst(P.x, P.y - 12, '#ff6ad5', 16, 90, 0.5); float(P.x, P.y - 40, 'Ward broken', '#ff6ad5'); return; }
  if(cause==='Monster attack'&&guardReady(P.stats.lostForest)){
    P.stats.lostForest.iven.charged=false;
    P.iT=.8;
    rings.push({x:P.x,y:P.y,life:.55,max:.55,r:34,col:'#ffda81'});
    float(P.x,P.y-32,'Iven’s ward','#ffe196');sfx('bell');save();return;
  }
  n = Math.max(1, Math.round(n * ({ warden: 0.75, reaver: 1.2 }[path()] || 1) * PARTY.resoDef()));
  /* The story's fights: blows land half again as hard, but nothing kills from a standing start. Once in a while a blow that
     should have finished you leaves a single breath, and half of what any blow takes can be won back by answering it. */
  const story = tires();
  if(story)n=Math.round(n*1.55);
  // Only real combat. Never touch the childhood escape, falls or scripted costs.
  if(!childActive())n=afterArmour(n,cause,P,clock.night);
  if (story) {
    if (n >= P.hp && !(P.breathCd > 0)) { n = Math.max(0, Math.ceil(P.hp) - 1); P.breathCd = 75; P.breathIT = 1; callout = { text: 'LAST BREATH', col: '#ff6ad5', life: 1.3, max: 1.3 }; slow = 0.55; sfx('bell'); rings.push({ x: P.x, y: P.y, life: 0.6, max: 0.6, r: 40, col: '#ff6ad5' }); }
    P.rally = Math.round(n * 0.5); P.rallyT = 4.5; }
  if (P.riding) { ride(false); toast('Thrown from the saddle!'); }
  if(n>0)fieldLinks.reset();
  P.hp -= n; P.iT = P.breathIT ? 1.6 : 0.8; P.breathIT = 0; P.hurtFlash = 0.25; if (boss && boss.meter) boss.meter.took += n; chain.n = 0; chain.t = 0; const a = Math.atan2(P.y - fy, P.x - fx);
  shake(0.45, a, 3); stop(0.06); move(P, Math.cos(a) * 8, Math.sin(a) * 8);
  float(P.x, P.y - 32, '-' + n, '#ff6b7a', true); sfx('hurt'); buzz(35);
  if (P.hp <= 0) die(cause);
}
function dash() {
  if (HUNT.press('roll')) return;
  if (SKATE.on) { SKATE.trick(); return; } // on the board, in the air: a flip trick
  if (P.car || (BUS.riding || CAB.riding || MONO.riding || WHEEL.riding || BALLOON.riding)) return;
  if (P.pk) { if (P.pk.mode === 'glide' || P.pk.mode === 'fly') { P.pk.v = 1.7; sfx('dash'); } return; } // a burst of speed in the air
  if (P.dead) return;
  if (P.dashCd > 0 || P.art) { P.dashBuf = 0.22; return; } // buffered like the sword
  P.dashBuf = 0; if (!spend(16)) return;
  const [ix, iy] = moveIn(); // the way the stick points (relative to the camera), else the way you face
  P.dashA = Math.hypot(ix, iy) > 0.2 ? Math.atan2(iy, ix) : P.angle;
  if(exploringEclipse())fieldLinks.dash(time);
  P.dashT = 0.16; if (tires()) P.rollT = 0.3; RELIC.onDash(); P.dashCd = (PARTY.el() === 'electro' ? 0.45 : 0.7) * (P.stats.echoEnd === 'relay' ? 0.8 : 1); P.lungeT = 0; burst(P.x, P.y, '#dfe9f5', 6, 30, 0.3, 0); sfx('dash'); buzz(12);
}
// a hero's burst opens with a cinematic: time stops, the camera swings round to the hero's face as they cast, the
// burst's name sweeps across in the element's colour, and only then does it go off
let burstCine = null, burstSpeed = 1;
function burstStart(el, go) {
  const h = PARTY.HEROES[P.look.avatar] || { name: 'Hero' };
  burstCine = { t: 0, dur: 1.3, el, col: EL[el].col, name: el === 'electro' ? 'Stormcall' : BURSTS[el], hero: h.name, go };
  P.art = null; P.atkT = 0; document.body.classList.add('cine', 'bursting'); sfx('burstCharge'); buzz(25); heroLine(P, 'burst');
  let d = $('#burstFx'); if (!d) { d = document.createElement('div'); d.id = 'burstFx'; document.body.appendChild(d); }
  d.style.setProperty('--c', burstCine.col); d.innerHTML = `<div class="bfwash"></div><div class="bflines"></div><div class="bfname"><small>${esc(h.name)}</small><b>${esc(burstCine.name)}</b></div><div class="bfflash"></div>`;
  d.className = ''; void d.offsetWidth; d.className = 'on';
}
function burstTick(frame) {
  const b = burstCine; b.t += Math.min(frame, 0.1) * burstSpeed; if (b.t < b.dur) return; burstCine = null; document.body.classList.remove('cine', 'bursting');
  const d = $('#burstFx'); if (d) d.className = 'off'; b.go();
}
function storm() {
  if (P.dead || burstCine) return;
  if (P.charge < 100) { toast('Storm charge ' + Math.floor(P.charge) + '%: hit things to fill it', 1600); sfx('deny'); return; }
  const hel = PARTY.el(); P.charge = 0; P.stats.storms++;
  const go = () => { if (hel && hel !== 'electro') { heroBurst(hel, true); checkFeats(); return; } stormFire(hel); };
  if (hel && !P.car && !P.pk && r3) burstStart(hel, go); else go();
}
function stormFire(hel) {
  flash = 0.5; if (FLOOR === 1) PUZ.strike(P.x, P.y, 115, 'electro'); shake(0.75); stop(0.06); sfx('storm'); buzz(60);
  if (hel) PARTY.bond(4); if (hel) callout = { text: (PARTY.HEROES[P.look.avatar] || {}).name.toUpperCase() + ' · STORMCALL', col: EL.electro.col, life: 1.3, max: 1.3 };
  const sx = P.x + Math.cos(P.angle) * 10, sy = P.y - 8 + Math.sin(P.angle) * 6;
  bolt(sx + rand(-20, 20), cam.y - VH / 2 - 10, sx, sy, 10, 0.35);
  const targets = enemies.filter(e => !e.dead && e.kind !== 'hare' && dist(e, P) < 115).sort((a, b) => dist(a, P) - dist(b, P)).slice(0, 5 + (P.blade >= 4 ? 2 : 0));
  let from = { x: sx, y: sy };
  targets.forEach((e, i) => setTimeout(() => { if (e.dead) return; bolt(from.x, from.y, e.x, e.y - 5, 7, 0.3); sfx('zap'); damage(e, Math.round((7 + P.blade) * PARTY.talK('burst')), Math.atan2(e.y - P.y, e.x - P.x), { by: 'storm', el: 'electro' }); from = { x: e.x, y: e.y - 5 }; }, i * 70));
  if (boss && boss.phase === 'fight' && Math.hypot(boss.x - P.x, boss.y - P.y) < 150) setTimeout(() => { if (!boss) return; bolt(sx, sy, boss.x, boss.y - 30, 9, 0.35); hitBoss(Math.round((14 + P.blade * 2) * PARTY.talK('burst'))); }, targets.length * 70);
  if (!targets.length && !boss) for (let i = 0; i < 3; i++) { const a = P.angle + rand(-0.6, 0.6); bolt(sx, sy, sx + Math.cos(a) * 60, sy + Math.sin(a) * 60, 8, 0.3); }
  burst(sx, sy, '#bfe6ff', 20, 90, 0.5, 0);
  checkFeats();
}

// elemental bursts: the storm meter spent as the active hero's element
const BURSTS = { pyro: 'Sunflare Nova', cryo: 'Glacier Bloom', hydro: 'Tidal Embrace', anemo: 'Skyward Vortex' };
function heroBurst(el, cined) {
  const c = EL[el].col, h = PARTY.HEROES[P.look.avatar] || { name: 'Hero' }, R = el === 'anemo' ? 100 : 95, base = (9 + P.blade * 2 + Math.floor(P.lvl / 2)) * PARTY.talK('burst') * PARTY.resoAtk();
  callout = { text: h.name.toUpperCase() + ' · ' + BURSTS[el].toUpperCase(), col: c, life: 1.4, max: 1.4 }; PARTY.bond(4); if (!cined) heroLine(P, 'burst'); if (FLOOR === 1) PUZ.strike(P.x, P.y, R, el); envHit(P.x, P.y, R, el);
  flash = 0.45; shake(0.7); stop(0.08); sfx('storm'); buzz(60); P.iT = Math.max(P.iT, 0.6);
  const foes = () => enemies.filter(e => !e.dead && e.kind !== 'hare' && dist(e, P) < R);
  const hitAll = (n, o = {}) => { for (const e of foes()) damage(e, n, Math.atan2(e.y - P.y, e.x - P.x), { el, col: c, fin: true, ...o }); if (boss && boss.phase === 'fight' && Math.hypot(boss.x - P.x, boss.y - P.y) < R + 30) hitBoss(Math.round(n * 1.4)); };
  for (let k = 0; k < 3; k++) rings.push({ x: P.x, y: P.y + 2, life: 0.5 + k * 0.18, max: 0.5 + k * 0.18, r: R * (0.5 + k * 0.28), col: c });
  burst(P.x, P.y - 10, c, 36, 150, 0.7, -10); burst(P.x, P.y - 10, '#ffffff', 12, 90, 0.5, -10);
  if (el === 'pyro') { // a nova: the ground erupts in a ring of fire geysers, then everything inside burns
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; setTimeout(() => geyser(P.x + Math.cos(a) * 46, P.y + Math.sin(a) * 36, c), 60 + i * 40); }
    setTimeout(() => { hitAll(Math.round(base * 2.2)); shake(0.5); }, 380);
  } else if (el === 'cryo') { // ice blooms from the ground: two waves of shards, the second freezes the wet
    hitAll(Math.round(base * 1.3));
    for (let i = 0; i < 12; i++) { const a = rand(0, 7), d = rand(16, R); setTimeout(() => { const x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d * 0.8; burst(x, y - 6, '#e8fbff', 8, 60, 0.45, -50); rings.push({ x, y, life: 0.3, max: 0.3, r: 10, col: c }); }, 40 + i * 35); }
    setTimeout(() => { hitAll(Math.round(base * 1.3)); shake(0.4); sfx('crit'); }, 520);
  } else if (el === 'hydro') { // a tide that washes out from you, soaks everything and mends you
    hitAll(Math.round(base * 1.6)); const heal = Math.round(P.maxHp * 0.25); P.hp = Math.min(P.maxHp, P.hp + heal); float(P.x, P.y - 52, '+' + heal, '#7fe3ff', true);
    for (let i = 0; i < 3; i++) setTimeout(() => rings.push({ x: P.x, y: P.y + 2, life: 0.7, max: 0.7, r: R + 10, col: '#bfe9ff' }), i * 160);
  } else { // anemo: a vortex in front of you drags foes in, spins them and flings them out (swirling any element they carry)
    const vx = P.x + Math.cos(P.angle) * 34, vy = P.y + Math.sin(P.angle) * 26;
    for (const e of foes()) { const a = Math.atan2(vy - e.y, vx - e.x), d = Math.hypot(vx - e.x, vy - e.y); e.kx = Math.cos(a) * Math.min(260, d * 5); e.ky = Math.sin(a) * Math.min(260, d * 5); }
    for (let i = 0; i < 5; i++) setTimeout(() => { rings.push({ x: vx, y: vy, life: 0.4, max: 0.4, r: 30 - i * 3, col: c }); burst(vx, vy - 10, c, 10, 70, 0.4, -40); }, i * 110);
    setTimeout(() => { hitAll(Math.round(base * 1.8)); shake(0.5); }, 600);
  }
}
/* ---------- sword arts ---------- */
function artTarget() { // arts lock on to the nearest foe in a wide circle, not just the swing cone
  let best = null, bd = 90;
  for (const e of enemies) { if (e.dead || e.fade < 0.3) continue; const d = dist(e, P); if (d < bd) { bd = d; best = e; } }
  const bp = bossPoint(); if (bp && dist(bp, P) < 110 && (!best || dist(bp, P) < bd + 30)) best = bp;
  return best;
}
function useArt(id) {
  const A = ARTS[id]; if (beforeSword() || !A || P.dead || !started || paused || P.car) return; if (wepId() !== 'blade') { equip('blade', true); hotbar(true); } // arts are sword arts: the blade comes out for them
  if (P.art) { if (artOpen(A) && !(P.cd[id] > 0)) { P.artBuf = id; P.artBufT = 0.4; } return; } // pressed while another art plays: it follows straight after
  if (!artOpen(A)) { toast(`${A.name}: ${artNeed(A)}.`, 1600); sfx('deny'); return; }
  if (P.cd[id] > 0) { float(P.x, P.y - 34, `${Math.ceil(P.cd[id])}s`, '#9fb0c8'); sfx('deny'); return; }
  const tgt = artTarget();
  if (tgt) { P.angle = Math.atan2(tgt.y - P.y, tgt.x - P.x); P.face = faceAngle(P.angle); }
  P.art = { id, ph: 'pre', t: 0, a: P.angle, tgt, hit: new Set(), k: -1, rib: null, moved: 0 };
  P.cd[id] = A.cd; P.atkT = 0; P.buf = 0; P.dashT = 0; holdAtk = false;
  callout = { text: A.name.toUpperCase(), col: A.col, life: 1.1, max: 1.1 };
  sfx('artCharge'); buzz(10);
}
function artHit(x, y, r, n, a, A, once) { // damage every foe within r of (x, y); `once` remembers who was already hit
  let any = false; n *= PARTY.talK('art') * pdK() * PARTY.resoAtk(); if (FLOOR === 1) PUZ.strike(x, y, r, A.el || PARTY.el());
  const crit = () => Math.random() < 0.15 + bonus('crit') / 100;
  for (const e of enemies) {
    if (e.dead || (once && once.has(e)) || Math.hypot(e.x - x, (e.y - 4 - y) * 1.2) > r) continue;
    const c = crit(); damage(e, Math.round(n * (c ? 1.5 : 1)), a, { fin: true, crit: c, col: c ? '#48f5d6' : A.col, el: A.el }); once && once.add(e); any = true;
    P.charge = Math.min(100, P.charge + 6);
  }
  if (boss && boss.phase === 'fight' && !(once && once.has(boss)) && bossDist(x, y) < r + 10) {
    const c = crit(); hitBoss(Math.round(n * (c ? 1.5 : 1)), false, c); once && once.add(boss); any = true; P.charge = Math.min(100, P.charge + 5);
  }
  if (any) { stop(0.05); shake(0.22, a, 2.5); burst(x, y, A.col, 6, 50, 0.35, 0); }
  return any;
}
function ribbonPoint(x, y) { const r = P.art.rib; if (r) r.pts.push({ x, y, age: 0 }); }
function updateArt(dt) {
  const s = P.art, A = ARTS[s.id], base = (BLADE_DMG[P.blade] + bonus('dmg') + Math.floor(P.lvl / 2)) * pathDmg();
  s.t += dt; P.moving = false;
  if (s.ph === 'pre') { // the blade rises and gathers light
    if (Math.random() < 0.8) parts.push({ x: P.x + rand(-10, 10), y: P.y - rand(4, 26), vx: 0, vy: -rand(20, 40), life: 0.3, max: 0.3, col: A.col, grav: 0, sz: 1 });
    if (s.t >= A.pre) { s.ph = 'act'; s.t = 0; s.rib = { pts: [], col: A.col, rgb: A.rgb, w: s.id === 'comet' ? 4 : 3 }; ribbons.push(s.rib); sfx('artRelease'); buzz(20); if (s.id === 'comet') P.iT = Math.max(P.iT, A.act + 0.1); }
    return;
  }
  if (s.ph === 'act') {
    const u = Math.min(1, s.t / A.act);
    if (s.id === 'comet') { // lunge: 64 px along the aim, piercing everything on the way
      const step = Math.min(64 - s.moved, 360 * dt); s.moved += step;
      move(P, Math.cos(s.a) * step, Math.sin(s.a) * step); P.moving = true; P.walk += dt * 16;
      parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, life: 0.22, max: 0.22, col: 'ghost', grav: 0, face: P.face });
      const tx = P.x + Math.cos(s.a) * 14, ty = P.y - 10 + Math.sin(s.a) * 10;
      ribbonPoint(tx, ty); artHit(tx, ty + 4, 16, base * 3 + 2, s.a, A, s.hit);
    } else if (s.id === 'whirl') { // two spins, hits at three points of the turn
      const a = s.a + u * Math.PI * 4; P.face = faceAngle(a);
      ribbonPoint(P.x + Math.cos(a) * 21, P.y - 9 + Math.sin(a) * 13);
      const k = Math.floor(u * 3); if (k > s.k && k < 3) { s.k = k; artHit(P.x, P.y - 6, 30, Math.round(base * 1.4) + 1, a, A, null); sfx('swing3'); }
    } else if (s.id === 'flare') { // a rising cut, then three geysers walk out along the aim
      if (u < 0.3) { const a = s.a + 1.2 - (u / 0.3) * 2.4; ribbonPoint(P.x + Math.cos(a) * 18, P.y - 4 - (u / 0.3) * 16 + Math.sin(a) * 6); }
      const k = Math.floor((u - 0.25) / 0.2);
      if (k >= 0 && k < 3 && k > s.k) {
        s.k = k; const d = 18 + k * 17, gx = P.x + Math.cos(s.a) * d, gy = P.y + Math.sin(s.a) * d * 0.8;
        geyser(gx, gy, '#ff6a2b'); artHit(gx, gy - 4, 16, Math.round(base * 1.6) + 2, s.a, A, null);
      }
    } else if (s.id === 'cross') { // two diagonal cuts across the target, then the X bursts
      const tx = s.tgt && !s.tgt.dead ? s.tgt.x : P.x + Math.cos(s.a) * 22, ty = (s.tgt && !s.tgt.dead ? s.tgt.y : P.y + Math.sin(s.a) * 18) - 8;
      if (s.tgt && !s.tgt.dead && !s.tgt.boss) { const d = Math.hypot(s.tgt.x - P.x, s.tgt.y - P.y); if (d > 16) move(P, Math.cos(s.a) * Math.min(d - 14, 160 * dt), Math.sin(s.a) * Math.min(d - 14, 160 * dt)); }
      const cut = (u0, sx) => { const v = (u - u0) / 0.2; if (v < 0 || v > 1) return false; ribbonPoint(tx + sx * (14 - v * 28), ty - 14 + v * 28); return true; };
      if (u < 0.22) cut(0, 1);
      else if (u < 0.3 && s.k < 0) { s.k = 0; artHit(tx, ty + 4, 18, base + 2, s.a, A, null); sfx('swing'); s.rib = { pts: [], col: A.col, rgb: A.rgb, w: 3 }; ribbons.push(s.rib); }
      else if (u < 0.5) cut(0.28, -1);
      if (u >= 0.5 && s.k < 1) { s.k = 1; artHit(tx, ty + 4, 18, base + 2, s.a, A, null); sfx('swing3'); s.x = [tx, ty]; }
      if (u >= 0.92 && s.k < 2) {
        s.k = 2; const [bx2, by2] = s.x || [tx, ty]; artHit(bx2, by2 + 4, 26, base * 3 + 4, s.a, A, null);
        rings.push({ x: bx2, y: by2 + 6, life: 0.45, max: 0.45, r: 30, col: '#48f5d6' }); burst(bx2, by2, '#48f5d6', 16, 80, 0.5, 0); burst(bx2, by2, '#ff6a2b', 10, 60, 0.5, 0);
        flash = Math.max(flash, 0.18); shake(0.4, s.a, 3); sfx('crit');
      }
    } else { // six cuts that sweep left and right across the target
      const k = Math.min(5, Math.floor(u * 6)), su = (u * 6) % 1, side = k % 2 ? 1 : -1, w = k === 5 ? 1.5 : 1.05;
      if (s.tgt && !s.tgt.dead) { const ty = s.tgt.boss ? s.tgt.y : s.tgt.y, d = Math.hypot(s.tgt.x - P.x, ty - P.y); s.a = Math.atan2(ty - P.y, s.tgt.x - P.x); if (d > (s.tgt.boss ? 30 : 14)) move(P, Math.cos(s.a) * Math.min(d - 12, 150 * dt), Math.sin(s.a) * Math.min(d - 12, 150 * dt)); }
      P.face = faceAngle(s.a);
      const a = s.a + side * w * (1 - 2 * su), R0 = k === 5 ? 22 : 18;
      if (su < 0.85) ribbonPoint(P.x + Math.cos(a) * R0, P.y - 9 + Math.sin(a) * R0 * 0.75);
      else if (s.rib.pts.length) { s.rib = { pts: [], col: A.col, rgb: A.rgb, w: k === 5 ? 4 : 3 }; ribbons.push(s.rib); }
      if (k > s.k) {
        s.k = k; sfx(k === 5 ? 'swing3' : 'swing');
        const hx = P.x + Math.cos(s.a) * 13, hy = P.y - 6 + Math.sin(s.a) * 10;
        artHit(hx, hy, k === 5 ? 24 : 19, k === 5 ? base * 3 + 2 : base + 1, s.a, A, null);
        if (k === 5) { shake(0.35, s.a, 3); flash = Math.max(flash, 0.15); }
      }
    }
    if (u >= 1) { s.ph = 'post'; s.t = 0; }
    return;
  }
  if (s.t >= A.post) P.art = null;
}
function geyser(x, y, col) { // a column of fire that bursts out of the ground; it leaves a short-lived burning patch
  for (let i = 0; i < 14; i++) parts.push({ x: x + rand(-3, 3), y: y - rand(0, 4), vx: rand(-8, 8), vy: -rand(40, 110), life: rand(0.3, 0.6), max: 0.6, col: Math.random() < 0.5 ? col : '#48f5d6', grav: 60, sz: Math.random() < 0.4 ? 2 : 1 });
  rings.push({ x, y, life: 0.3, max: 0.3, r: 12, col }); impacts.push({ x, y: y - 6, life: 0.14, max: 0.14, big: true }); sfx('artRelease'); shake(0.12);
}
function botArt(b) { // simulated players fire a whirl of their own now and then, so a boss fight looks like a raid
  const col = b.art.scarf[0], rgb = [1, 3, 5].map(i => parseInt(col.slice(i, i + 2), 16)).join(','), rib = { pts: [], col, rgb, w: 3 };
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 4; rib.pts.push({ x: b.x + Math.cos(a) * 20, y: b.y - 9 + Math.sin(a) * 12, age: -i * 0.009 }); }
  ribbons.push(rib); sfx('artRelease');
}

/* ---------- the Hollow ---------- */
let introT = 0;
function summonBoss(why) {
  if (boss) return;
  // The story bell stays by the shrine. Its fight starts on open ground.
  if (warded() || nearWard(P.x,P.y,5)) {
    clock.hollowAt=time+2;
    const gate=gateAt();
    if(gate && !markOf())setMark({x:gate.x/T,y:gate.y/T,label:'Beyond the ward',bell:true});
    toast('Bell answered. Head beyond the green boundary to start the fight.',3400);
    return;
  }
  if(markOf()?.bell)setMark(null);
  const stag = FLOOR === 2, name = FLOORS[FLOOR].boss;
  const hp = stag ? 460 + P.stats.stags * 90 : FLOOR === 5 ? 1300 + (P.stats.lattice || 0) * 150 : FLOOR === 4 ? 900 + (P.stats.mirrors || 0) * 120 : FLOOR === 3 ? 640 + (P.stats.tides || 0) * 100 : 220 + P.bossKills * 60;
  let sx = P.x, sy = P.y - (stag ? 64 : 70);
  if (stag) for (let i = 0; i < 12 && !walkable(sx, sy); i++) { const a = i / 12 * Math.PI * 2; sx = P.x + Math.cos(a) * 64; sy = P.y + Math.sin(a) * 50; }
  boss = { kind: stag ? 'stag' : 'hollow', x: sx, y: sy, hp, max: hp, t: 0, rise: 0, phase: 'rise', atkT: 3, step: 0, hit: 0, queue: [], charge: null, rage: false,
    face: 1, pose: 'stand', run: 0, heat: 0.6, dash: null, pant: 0, rear: 0 };
  clock.hollowAt = 0; P.riding = false;
  shake(0.6); flash = 0.3; sfx('roar'); music('boss');
  introT = 2.6; document.body.classList.add('cine'); setTimeout(() => document.body.classList.remove('cine'), 2600); // the camera turns to it between letterbox bars
  banner('WARNING · FLOOR BOSS', name.toUpperCase(), stag ? 'Lord of the burnt wood' : FLOOR === 3 ? 'It wears the faces of the drowned' : FLOOR === 4 ? 'You, with a cap' : FLOOR === 5 ? 'It cannot count you' : 'It comes with the third night', 'warn', 2600);
  toast(why || `${name} rises.`, 3200); chat('', `${name} has risen.`, 'sys');
  $('#bossbar b').textContent = name.toUpperCase(); $('#bossbar').classList.toggle('stag', stag);
  $('#bossbar').style.top = $('#pframe').getBoundingClientRect().bottom / UIZ + 6 + 'px'; $('#bossbar').classList.add('on'); document.body.classList.add('boss');
  setTimeout(() => botSay(pick(bots), pick(FLOOR === 2 ? LINES.boss2 : LINES.boss)), 900);
}
function hitBoss(n, bot = false, crit = false) {
  if (!boss || boss.phase !== 'fight') return;
  boss.hp -= n; const m = (boss.meter ||= { you: 0, them: 0, took: 0, t0: time }); m[bot ? 'them' : 'you'] += n;
  if (!bot) { impacts.push({ x: boss.x + rand(-8, 8), y: boss.y - rand(20, 44), life: 0.16, max: 0.16, big: crit }); boss.hit = 0.1; sfx(crit ? 'crit' : 'hit'); float(boss.x + rand(-10, 10), boss.y - 52, crit ? n + '!' : String(n), crit ? '#48f5d6' : n > 10 ? '#bfe6ff' : '#92f9e7', crit || n > 10); }
  if (!boss.rage && boss.hp < boss.max / 2) {
    boss.rage = true; sfx('roar'); shake(0.6); flash = 0.25; banner('HALF HEALTH', 'ENRAGED', 'It moves faster now. Watch the tells.', 'warn', 2000);
    for (let i = 0; i < 3; i++) rings.push({ x: boss.x, y: boss.y - 10, r: 40 + i * 24, max: 0.5 + i * 0.15, life: 0.5 + i * 0.15, col: boss.kind === 'stag' ? '#ff8a3a' : '#7be08f' });
    const stag = boss.kind === 'stag';
    toast(stag ? 'The Cinder Stag blazes! Its charges come in pairs now.' : 'The Hollow is enraged! It calls the shades.', 2600);
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2; enemies.push(mkEnemy(stag ? 'ember' : 'shade', boss.x + Math.cos(a) * 40, boss.y + Math.sin(a) * 30, true)); }
  }
  if (boss.hp <= 0) {
    boss.phase = 'fade'; boss.t = 0; flash = 0.9; shake(1); stop(0.25); slow = 1.2; sfx('bossDie');
    for (let i = 0; i < 6; i++) setTimeout(() => boss && bolt(boss.x + rand(-40, 40), cam.y - VH / 2, boss.x + rand(-20, 20), boss.y - rand(10, 60), 12, 0.4), i * 120);
  }
}
function fireRing(n, sp, off = Math.random()) { const ox = boss.x, oy = boss.y - 34; for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2; orbs.push({ x: ox, y: oy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 4 }); } sfx('orb'); }
function updateBoss(dt) {
  const b = boss; b.t += dt; b.hit = Math.max(0, b.hit - dt);
  if (b.phase === 'rise') { b.rise = Math.min(1, b.t / 2.2); if (b.rise >= 1) b.phase = 'fight'; return; }
  if (b.phase === 'fade') {
    b.rise = Math.max(0, 1 - b.t / 2.4);
    const stag = b.kind === 'stag';
    if (Math.random() < 0.6) burst(b.x + rand(-30, 30), b.y - rand(0, 70), pick(stag ? ['#ff6a2b', '#ffb347', '#2a2024'] : ['#3f74a8', '#7be08f', '#5b93c8']), 2, 30, 0.8, -20);
    if (b.t > 2.4) {
      boss = null; $('#bossbar').classList.remove('on'); document.body.classList.remove('boss'); music(clock.night ? 'night' : 'day');
      const first = !P.cleared[FLOOR]; P.cleared[FLOOR] = true;
      if (b.meter) { // the fight report: time, your share of the damage, what you took, and your best time on this floor
        const m = b.meter, t = Math.round(time - m.t0), tot = m.you + m.them || 1, best = (P.stats.bossBest ||= {}), pb = !best[FLOOR] || t < best[FLOOR]; if (pb) best[FLOOR] = t;
        const ts = x => Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0');
        setTimeout(() => { chat('', `Fight report · ${ts(t)}${pb ? ' (best!)' : ' · best ' + ts(best[FLOOR])} · you dealt ${Math.round(m.you)} (${Math.round(m.you / tot * 100)}%) · wanderers ${Math.round(m.them)} · you took ${m.took}`, 'sys'); toast(`⚔ Fight report: ${ts(t)}${pb ? ' · new best' : ''} · your damage ${Math.round(m.you / tot * 100)}% · taken ${m.took}`, 6000); }, 4600);
      }
      if (stag) {
        P.stats.stags++; addGp(50); jlog('Brought down the Cinder Stag.', 'ok'); dropTrinket(P.x, P.y, 2);
        shatter(b.x, b.y - 30, ['#ff6a2b', '#ffd23a', '#fff1b8', '#2a2024', '#b8321c', '#ffffff'], 90, true); flash = 0.6; shake(0.5);
        banner('FLOOR BOSS DEFEATED', 'VICTORY', `+220 XP · Cinder antler · 12 ember motes${first ? ' · the gate to Floor 3 is open' : ''}`, 'clear', 4200);
        give('ember', 12, b.x, b.y - 30); give('cinder', 4, b.x, b.y - 40); give('antler', 1, b.x, b.y - 52); gainXP(220);
        chat('', 'The Cinder Stag fell.', 'sys');
      } else if (FLOOR === 5) {
        P.stats.lattice = (P.stats.lattice || 0) + 1; dropTrinket(P.x, P.y, 3);
        shatter(b.x, b.y - 36, ['#ffd23a', '#ffffff', '#c8a868', '#7a62c4', '#efe6f4', '#ffe08a'], 120, true); flash = 0.9; shake(0.6);
        banner('FLOOR BOSS DEFEATED', 'THE LATTICE FALLS', `+600 XP · $150${first ? ' · the grey door is open' : ''}`, 'clear', 4800);
        give('essence', 30, b.x, b.y - 40); give('coin', 150, b.x, b.y - 52); gainXP(600);
        chat('', 'The Lattice lost count.', 'sys');
      } else if (FLOOR === 4) {
        P.stats.mirrors = (P.stats.mirrors || 0) + 1; dropTrinket(P.x, P.y, 3);
        shatter(b.x, b.y - 36, ['#ffffff', '#c4ccec', '#ffd23a', '#9aa6c4', '#e8f3ff', '#5484c4'], 100, true); flash = 0.7; shake(0.5);
        banner('FLOOR BOSS DEFEATED', 'VICTORY', `+420 XP · $90${first ? ' · Floor 4 is cleared' : ''}`, 'clear', 4200);
        give('essence', 24, b.x, b.y - 40); give('coin', 90, b.x, b.y - 52); give('iron', 10, b.x, b.y - 30); gainXP(420);
        chat('', 'The Mirror cracked from edge to edge.', 'sys');
      } else if (FLOOR === 3) {
        P.stats.tides = (P.stats.tides || 0) + 1; dropTrinket(P.x, P.y, 3);
        shatter(b.x, b.y - 36, ['#1f6c68', '#3fa094', '#b9b4cc', '#bfe6ff', '#ffffff', '#123f46'], 90, true); flash = 0.6; shake(0.5);
        banner('FLOOR BOSS DEFEATED', 'VICTORY', `+320 XP · $60${first ? ' · Floor 3 is cleared' : ''}`, 'clear', 4200);
        give('essence', 20, b.x, b.y - 40); give('coin', 60, b.x, b.y - 52); give('iron', 8, b.x, b.y - 30); gainXP(320);
        chat('', 'The Tide Keeper sank back into the water.', 'sys');
      } else {
        P.bossKills++; addGp(50); jlog('The Hollow fell.', 'ok'); dropTrinket(P.x, P.y, 2); setTimeout(() => RELIC.drop(3, 'Boss reward'), 2600);
        shatter(b.x, b.y - 36, ['#3f74a8', '#7be08f', '#5b93c8', '#bfe6ff', '#ffffff', '#1a2f5a'], 90, true); flash = 0.6; shake(0.5);
        banner('FLOOR BOSS DEFEATED', 'VICTORY', `+120 XP · the Hollow’s charm${first ? ' · the Ascent Gate is open' : ''}`, 'clear', 4200);
        give('essence', 15, b.x, b.y - 40); give('lantern', 1, b.x, b.y - 52); gainXP(120);
        chat('', 'The Hollow was driven back.' + (first ? ' The Ascent Gate by the shrine has opened.' : ''), 'sys');
      }
      setTimeout(() => { for (const bt of bots.slice(0, 3)) setTimeout(() => botSay(bt, pick(LINES.win)), rand(0, 2000)); }, 500);
      orbs = []; teles = []; checkQuest(); checkFeats(); save();
    }
    return;
  }
  if (b.kind === 'stag') return updateStag(dt);
  const tx = P.x + Math.sin(b.t * 0.4) * 30, ty = P.y - 30, d = Math.hypot(tx - b.x, ty - b.y), sp = b.rage ? 30 : 22;
  if (d > 2 && !b.charge) { const ox = b.x, oy = b.y; b.x += (tx - b.x) / d * Math.min(d, sp * dt); b.y += (ty - b.y) / d * Math.min(d, sp * dt); if (warded(b)) { b.x = ox; b.y = oy; } }
  for (const q of b.queue) q.t -= dt;
  while (b.queue.length && b.queue[0].t <= 0) b.queue.shift().fn();
  if (b.charge) { // the wind-up: a growing glow and a rising tone before anything is thrown
    b.charge.t -= dt;
    if (Math.random() < 0.5) burst(b.x + rand(-14, 14), b.y - 34 + rand(-6, 6), '#7be08f', 1, 10, 0.3, -30);
    if (b.charge.t <= 0) { const k = b.charge.kind; b.charge = null; release(k); }
    return;
  }
  b.atkT -= dt;
  if (b.atkT <= 0) {
    const pattern = b.rage ? ['ring', 'spiral', 'slam', 'volley', 'ring', 'slam'] : ['ring', 'volley', 'slam', 'volley'];
    const kind = pattern[b.step++ % pattern.length];
    b.atkT = b.rage ? 2.1 : 2.8;
    if (kind === 'slam') { teles.push({ x: P.x, y: P.y, r: 28, t: 1.0, max: 1.0 }); sfx('slamWarn'); }
    else { b.charge = { kind, t: kind === 'volley' ? 0.4 : 0.6, max: kind === 'volley' ? 0.4 : 0.6 }; sfx('slamWarn'); }
  }
}
function release(kind) {
  const b = boss;
  if (kind === 'ring') fireRing(b.rage ? 18 : 12, b.rage ? 58 : 48);
  if (kind === 'spiral') for (let k = 0; k < 10; k++) b.queue.push({ t: k * 0.12, fn: () => { if (!boss) return; const a = k * 0.62; for (const s of [0, Math.PI]) orbs.push({ x: boss.x, y: boss.y - 34, vx: Math.cos(a + s) * 60, vy: Math.sin(a + s) * 60, life: 4 }); sfx('orb'); } });
  if (kind === 'volley') for (let k = 0; k < 3; k++) b.queue.push({ t: k * 0.28, fn: () => { if (!boss) return; const a = Math.atan2(P.y - 12 - (boss.y - 34), P.x - boss.x); for (const s of [-0.22, 0, 0.22]) orbs.push({ x: boss.x, y: boss.y - 34, vx: Math.cos(a + s) * 82, vy: Math.sin(a + s) * 82, life: 3 }); sfx('orb'); } });
}
/* the Cinder Stag: trots round you, then charges down a lane it shows you first, rears for a fire ring, throws embers,
   or stomps out three shockwaves you have to dash through. Burning ground lingers where it charged. */
function updateStag(dt) {
  const b = boss; b.heat = b.rage ? 1 : 0.6;
  for (const q of b.queue) q.t -= dt;
  while (b.queue.length && b.queue[0].t <= 0) b.queue.shift().fn();
  if (b.dash) {
    const d = b.dash; d.t -= dt; b.pose = 'lower';
    if (d.ph === 'tell') { b.run = 0; if (Math.random() < 0.5) parts.push({ x: b.x - b.face * 10, y: b.y, vx: -b.face * rand(10, 30), vy: -rand(5, 15), life: 0.4, max: 0.4, col: '#8a7a70', grav: 40, sz: 1 }); if (d.t <= 0) { d.ph = 'go'; d.t = 0.95; sfx('dash'); shake(0.2); } return; }
    const sp = 255, nx = b.x + Math.cos(d.a) * sp * dt, ny = b.y + Math.sin(d.a) * sp * dt; b.run = 1;
    if (nearWard(nx,ny,0) || solidTile(world.tileAt(nx, ny)) || d.t <= 0) {
      b.dash = null; b.pose = 'stand'; b.run = 0; b.pant = 0.9; shake(0.3); burst(b.x + b.face * 16, b.y - 4, '#6e6158', 12, 50, 0.5);
      if (d.chain > 0) b.queue.push({ t: 0.35, fn: () => { if (boss) { boss.pant = 0; startCharge(d.chain - 1); } } });
      return;
    }
    b.x = nx; b.y = ny; d.trail += sp * dt;
    if (d.trail > 11) { d.trail = 0; flames.push({ x: b.x - Math.cos(d.a) * 12, y: b.y + rand(-2, 2), life: 3.2, max: 3.2 }); }
    if (!P.dead && !d.hitP && Math.hypot(P.x - b.x, (P.y - b.y) * 1.4) < 19) { wildHit(18, b.x, b.y); d.hitP = true; }
    for (const bt of bots) if (Math.hypot(bt.x - b.x, (bt.y - b.y) * 1.4) < 19) botHurt(bt, 16);
    return;
  }
  if (b.pant > 0) { b.pant -= dt; b.pose = 'stand'; b.run = 0; if (Math.random() < 0.25) parts.push({ x: b.x + b.face * 30, y: b.y - 40, vx: b.face * rand(5, 15), vy: -rand(5, 12), life: 0.8, max: 0.8, col: 'smoke', grav: -2, sz: 1 }); return; }
  if (b.rear > 0) {
    b.rear -= dt; b.pose = 'rear'; b.run = 0;
    if (Math.random() < 0.6) parts.push({ x: b.x + b.face * rand(6, 24), y: b.y - rand(60, 84), vx: rand(-10, 10), vy: -rand(10, 30), life: 0.5, max: 0.5, col: '#ffb347', grav: 0, sz: 1 });
    if (b.rear <= 0) { b.pose = 'stand'; const k = b.rearKind; b.rearKind = null; stagRelease(k); }
    return;
  }
  const tx = P.x + Math.cos(b.t * 0.5) * 78, ty = P.y + Math.sin(b.t * 0.5) * 36 - 6, dd = Math.hypot(tx - b.x, ty - b.y);
  b.run = 0; b.pose = 'stand';
  if (dd > 4) { const sp = b.rage ? 56 : 44; if (move(b, (tx - b.x) / dd * Math.min(dd, sp * dt), (ty - b.y) / dd * Math.min(dd, sp * dt), 8)) b.run = 0.6; }
  b.face = P.x > b.x ? 1 : -1;
  b.atkT -= dt;
  if (b.atkT <= 0) {
    const pattern = b.rage ? ['charge', 'flare', 'stomp', 'charge', 'embers', 'charge'] : ['charge', 'flare', 'embers', 'stomp'];
    const kind = pattern[b.step++ % pattern.length];
    b.atkT = b.rage ? 2.1 : 2.8;
    if (kind === 'charge') startCharge(b.rage ? 1 : 0);
    else { b.rear = kind === 'embers' ? 0.45 : 0.7; b.rearKind = kind; sfx('slamWarn'); }
  }
}
function startCharge(chain) {
  const b = boss; if (!b) return; const a = Math.atan2(P.y - b.y, P.x - b.x);
  b.dash = { ph: 'tell', t: 0.85, a, trail: 0, chain, hitP: false }; b.face = Math.cos(a) > 0 ? 1 : -1;
  teles.push({ lane: true, x: b.x, y: b.y, a, len: 240, t: 0.85, max: 0.85 }); sfx('slamWarn');
}
function stagRelease(kind) {
  const b = boss; if (!b) return; const ax = b.x + b.face * 16, ay = b.y - 64;
  if (kind === 'flare') {
    const n = b.rage ? 18 : 13, sp = b.rage ? 64 : 54, off = Math.random();
    for (let i = 0; i < n; i++) { const a = (i + off) / n * Math.PI * 2; orbs.push({ x: ax, y: ay + 30, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 4, fire: true, dmg: 10 }); }
    burst(ax, ay, '#ffb347', 16, 60, 0.5, 0); sfx('orb'); flash = Math.max(flash, 0.12);
  } else if (kind === 'embers') {
    for (let k = 0; k < 3; k++) b.queue.push({ t: k * 0.26, fn: () => { if (!boss) return; const a = Math.atan2(P.y - 12 - ay, P.x - ax); for (const s2 of [-0.24, 0, 0.24]) orbs.push({ x: ax, y: ay, vx: Math.cos(a + s2) * 88, vy: Math.sin(a + s2) * 88, life: 3, fire: true, dmg: 9 }); sfx('orb'); } });
  } else if (kind === 'stomp') {
    shake(0.55); sfx('slam'); burst(b.x, b.y, '#6e6158', 18, 70, 0.6);
    for (let k = 0; k < 3; k++) b.queue.push({ t: k * 0.34, fn: () => { if (!boss) return; waves.push({ x: boss.x, y: boss.y, r: 8, life: 1.3, hitP: false }); if (k) sfx('slam'); } });
  }
}

/* ---------- survival ---------- */
const fireR = f => f.fuel > 0 ? 34 + f.fuel * 0.3 : 9;
let indoor = false, indoorT = 0, room = null;
let rooms = [], roomsDirty = true, wallSet = new Set(), bridgeSet = new Set();
const tkey = (x, y) => Math.floor(x / T) + ',' + Math.floor(y / T);
// frost path: a cryo hero freezes the water ahead into hexagonal floes you can run across; they thaw a few seconds later
const ice = new Map(); let iceT = 0; // key -> { tx, ty, t: seconds left, born }
function iceTick(dt) {
  for (const [k, o] of ice) { const near = !P.riding && Math.abs((o.tx + 0.5) * T - P.x) < T * 1.2 && Math.abs((o.ty + 0.5) * T - P.y) < T * 1.2; if (near && o.t < 1.2) o.t = 1.2; if ((o.t -= dt) <= 0) ice.delete(k); }
  if (KON.inside || SUB.inside || HOME.inside || ROOM.inside) { ice.clear(); return; } /* no floes on the sea under a room */
  if (FLOOR === 0 || P.car || P.pk || P.dead || P.riding || PARTY.el() !== 'cryo') return;
  const a = P.angle; let made = 0;
  for (const [d, s2] of [[0, 0], [10, 0], [20, 0], [20, -11], [20, 11], [30, 0], [30, -12], [30, 12], [8, -14], [8, 14]]) {
    const x = P.x + Math.cos(a) * d - Math.sin(a) * s2, y = P.y + Math.sin(a) * d + Math.cos(a) * s2, k = tkey(x, y);
    if (!solidTile(world.tileAt(x, y)) || bridgeSet.has(k)) continue; // only open water
    const o = ice.get(k); if (o) { o.t = Math.max(o.t, 4.5); continue; } if (ice.size > 160) break;
    ice.set(k, { tx: Math.floor(x / T), ty: Math.floor(y / T), t: 4.5, born: clock.t || 0 }); made++; }
  if (made && (iceT -= 1) <= 0) { iceT = 6; sfx('freeze'); P.stats.icewalk = (P.stats.icewalk || 0) + made; }
}
function findRooms() { // every floored space that walls close off (up to 60 tiles) is a room, and gets a roof
  roomsDirty = false;
  wallSet = new Set();
  bridgeSet = new Set();
  const floors = [];
  for (const w of walls) {
    if (w.gone) continue;
    if (w.piece === 'bridge') bridgeSet.add(tkey(w.x, w.y));
    else if (w.type === 'wall') wallSet.add(tkey(w.x, w.y));
    else if (w.type === 'plank' && w.piece !== 'path') floors.push(w);
  }
  const old = rooms, done = new Set(); rooms = [];
  for (const f of floors) {
    const k0 = tkey(f.x, f.y); if (done.has(k0)) continue;
    const seen = new Set([k0]), q = [k0.split(',').map(Number)]; let open = false;
    while (q.length && !open) { const [x, y] = q.pop(); if (seen.size > 60) { open = true; break; }
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (seen.has(k) || wallSet.has(k)) continue; if (solidTile(world.tileAt((x + a) * T + 8, (y + b) * T + 8))) continue; seen.add(k); q.push([x + a, y + b]); } }
    for (const k of seen) done.add(k);
    if (open) continue;
    const cover = new Set(seen); // the roof also covers the walls around the room
    for (const k of seen) { const [x, y] = k.split(',').map(Number); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (wallSet.has((x + a) + ',' + (y + b))) cover.add((x + a) + ',' + (y + b)); }
    const prev = old.find(r => r.tiles.has(k0)); let chim = null; for (const k of seen) { const [x, y] = k.split(',').map(Number); if (!chim || y < chim[1] || (y === chim[1] && x > chim[0])) chim = [x, y]; } // the chimney sits at the back right
    rooms.push({ tiles: seen, cover, chim, a: prev ? prev.a : 1 });
  }
}
const inRoom = (x, y) => { const k = tkey(x, y); return rooms.some(r => r.tiles.has(k)); };
function checkIndoor() { // flood out from your tile; if walls, doors and windows stop it within 60 tiles, you're in a room
  const sx = Math.floor(P.x / T), sy = Math.floor((P.y - 3) / T), solid = new Set();
  for (const w of walls) if (!w.gone && w.type === 'wall') solid.add(Math.floor(w.x / T) + ',' + Math.floor(w.y / T));
  if (!solid.size || solid.has(sx + ',' + sy)) { room = null; return false; }
  const seen = new Set([sx + ',' + sy]), q = [[sx, sy]];
  while (q.length) { const [x, y] = q.pop(); if (seen.size > 60) { room = null; return false; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (x + a) + ',' + (y + b); if (seen.has(k) || solid.has(k)) continue; if (solidTile(world.tileAt((x + a) * T + 8, (y + b) * T + 8))) continue; seen.add(k); q.push([x + a, y + b]); } }
  room = seen; return true;
}
function nearFire(x, y, pad = 0) {
  if (indoor && Math.abs(x - P.x) < 2 && Math.abs(y - P.y) < 2) return { home: true, vent: true };
  for (const f of fires) if (f.fuel > 0 && !f.gone && Math.hypot(f.x - x, f.y - y) < fireR(f) * 0.85 + pad) return f;
  if (FLOOR === 2) { let v = null; nearObjects(x, y, 30 + pad, o => { if (!v && o.type === 'vent' && Math.hypot(o.x - x, o.y - y) < 24 + pad) v = o; }); if (v) return { vent: true }; }
  return Math.hypot(world.spawn.x - x, world.spawn.y - y) < 44 + pad ? { shrine: true } : null;
}
// Count only exposed simulation time. A menu, a suspended tab, or leaving
// a safe zone with an empty meter must not immediately cost the last HP.
let exposureTime = 0;
function updateSurvival(dt) {
  if(P.dead)return;
  // grave pickup
  if (grave && Math.hypot(grave.x - P.x, grave.y - P.y) < 12) {
    for (const [k, v] of Object.entries(grave.items)) if (v) give(k, v, grave.x, grave.y - 10, true);
    toast('Materials recovered.'); sfx('quest'); grave.gone = true; grave = null;
    if (markOf()?.field === 'grave') setMark(null); else save();
  }
  // Food and exposure pause in the prologue. Recovery must still run there.
  if(onForestPath())return;
  if ((indoorT -= dt) <= 0) { indoorT = 0.4; const was = indoor; indoor = checkIndoor(); if (indoor && !was) { float(P.x, P.y - 34, 'Home', '#ffd9a0', true); sfx('ui'); P.stats.homes = (P.stats.homes || 0) + 1; } }
  const tile = world.tileAt(P.x, P.y), cold = tile === SNOW && FLOOR === 1, fire = nearFire(P.x, P.y);
  const trait=P.stats.fieldNotes?.trait;
  const exposure=360/dayLength();
  P.food = Math.max(0, P.food - dt * exposure * (trait==='light' ? .18 : .24));
  let dw;
  if (fire) dw = 7;
  else if (clock.night) dw = FLOOR === 2 ? -0.45 : (cold ? -1.5 : -0.85) * (clock.blizzard ? 1.5 : 1);
  else dw = cold ? -0.6 : 1.4;
  if(dw<0)dw*=exposure;
  if (dw < 0 && trait==='hardy') dw *= .75;
  if (dw < 0 && P.cloak) dw *= 0.5;
  if (dw < 0 && clock.rain && !indoor) dw *= KON.own().umbrella ? 0.7 : 1.15; // rain soaks you through, unless you have an umbrella
  if (dw < 0 && P.rested) dw *= 0.6;
  if (dw < 0) dw *= 1 - bonus('warm') / 100;
  if (dw < 0 && PARTY.el() === 'pyro') dw *= 0.35; // Hearth
  if (G3.storm) dw *= .35; /* cold is the story of this night, not the cause of death */
  P.warm = clamp(P.warm + dw * dt, G3.storm ? 9 : 0, 100);
  if (G3.storm) P.food = Math.max(6, P.food);
  // Rested: 8 s by a fire
  if (fire && !fire.shrine && !fire.vent) { P.restT += dt; if (P.restT > 8 && P.rested < 140) { if (!P.rested) { toast('Rested: you heal faster and the cold bites less.'); sfx('quest'); } P.rested = 150; P.restT = 0; } }
  else P.restT = 0;
  if (P.rested > 0) P.rested = Math.max(0, P.rested - dt);
  const hungry = P.food <= 0, freezing = P.warm <= 0;
  if ((hungry || freezing) && !warded() && !indoor && !talkNpc && !traveling && !aloft()) {
    const cause = hungry && freezing ? 'Hunger and cold' : hungry ? 'Hunger' : 'Cold';
    if (exposureTime === 0) {
      const tip = hungry && freezing ? 'Eat and find warmth' : hungry ? 'Eat something' : 'Find a fire';
      toast(cause + ' · ' + tip + ' within 8s to avoid HP loss.', 4500);
    }
    const before = exposureTime;
    exposureTime += dt;
    const damaging = Math.min(dt, Math.max(0, exposureTime - 8));
    if (damaging > 0) {
      if (before <= 8 || Math.floor(exposureTime/4) !== Math.floor(before/4))
        float(P.x, P.y-34, cause + ' −HP', '#ff906b', true);
      P.hp -= damaging * 2.2;
      if (P.hp <= 0) { die(cause); return; }
    }
  } else exposureTime = 0;
  if (P.food > 45 && P.warm > 35) P.hp = Math.min(P.maxHp, P.hp + dt * ((fire ? 2 : 0.5) * (trait==='mend' ? 1.5 : 1) * (P.rested ? 2 : 1) + (PARTY.el() === 'hydro' && performance.now() - lastHurtMs > 5000 ? 1.2 : 0)));

}
function updateFires(dt) {
  for (const f of fires) if (f.fuel > 0 && !f.gone) {
    if ((f.smokeT = (f.smokeT || 0) - dt) <= 0 && parts.length < 420) { f.smokeT = 0.16; parts.push({ x: f.x + rand(-1.5, 1.5), y: f.y - 9, vx: rand(1, 5) + (clock.blizzard ? 22 : 0), vy: -rand(9, 14), life: 2.4, max: 2.4, col: 'smoke', grav: -2, sz: 1 }); }
    f.fuel = Math.max(0, f.fuel - dt * 100 / 170);
    if (f.fuel === 0) { burst(f.x, f.y - 3, '#6b7789', 8, 20, 0.8, -20); if (Math.hypot(f.x - P.x, f.y - P.y) < 120) toast('A fire went out. Feed it wood to relight it.'); }
  }
}
function die(cause = 'Defeated') {
  fieldLinks.reset();
  for(const e of enemies){e.olderLoss=e.lastLoss=undefined;e.fear=0}
  if (P.dead) return;
  exposureTime = 0;
  if(kitPlan)toggleBuild(false);
  P.dead = true; P.hp = 0; P.stats.deaths++; holdAtk = false;
  P.stats.lastDeath = cause;
  const f=P.stats.lostForest;
  const shelter=inForestChapter()?(inWard(f)?'the washhouse':'the cottage'):null;
  if(f?.mode==='hardcore'){
    f.memorial={id:f.runId,age:f.age,avatar:P.look.avatar,name:P.name,level:P.lvl,
      college:!!f.college,cause,place:shelter?(inWard(f)?'Aozora':'Lost Forest'):FLOORS[FLOOR].name};
    save(true);
    releaseControls();
    $('#dead h1').textContent='In remembrance';
    $('#fallPlace').textContent=P.name+' · Age '+f.age+' · '+f.memorial.place;
    $('#deadInfo').textContent=cause+' · Level '+P.lvl+'. This Hardcore journey has ended. Your name remains in the Hall of Remembrance.';
    $('#reviveBtn').style.display='none';
    $('#recoverRoute').hidden=true;
    $('#respawn').textContent='Return to title';
    $('#dead').classList.add('on');
    return;
  }
  burst(P.x, P.y - 14, (P.look.scarf || ['#8a1c24'])[0], 20, 60, 0.8); sfx('hurt'); shake(0.6); slow = 0.8;
  if(shelter){f.fallen=true;save(true)}
  const helper = shelter?null:bots.filter(b => dist(b, P) < 340).sort((a, b) => dist(a, P) - dist(b, P))[0];
  $('#fallPlace').textContent = cause + ' · ' + FLOORS[FLOOR].name + ' · Day ' + clock.day;
  $('#reviveBtn').style.display = helper ? '' : 'none';
  if (helper) $('#reviveBtn').textContent = `Call ${helper.name} · 50% HP`;
  $('#reviveBtn').dataset.bot = helper ? helper.name : '';
  $('#respawn').textContent = shelter?'Wake at '+shelter:homeBed() ? 'Wake in your bed' : 'Wake at the shrine';
  const bill = FLOOR === 1 && inCityPx(P.x, P.y, 2) ? MONEY.bill(0.1, 300) : 0; if (bill) FEED.event('wasted'); // downtown, the hospital sends a bill: a tenth of your wallet, never the bank
  const held = MATERIALS.filter(k => P.inv[k] > recoveryCount(P.stats,k,P.inv[k])), home = shelter||(homeBed() ? 'your bed' : 'the shrine');
  $('#recoverRoute').hidden = !held.length && !grave;
  $('#routeBag').checked = !markOf();
  $('#deadInfo').innerHTML = (bill ? `<div><i>🏥</i><span><b>Hospital bill: −$${bill}</b> from your wallet. Money in the bank is safe; use an ATM.</span></div>` : '') + `<div><i>🪦</i><span>${held.length ? `<b>Your materials stay ${grave ? 'at the previous grave' : 'where you were defeated'}.</b> Walk over the marker to collect them.<span class="loot">${held.map(k => `<span>${img(k, '')}${P.inv[k]}</span>`).join('')}</span>` : '<b>Your bag was empty</b>, so nothing is left behind.'}</span></div>
    <div><i>🛡</i><span><b>Gear and arts are safe:</b> ${wepName('blade')}${P.plate ? ', Cinderplate' : ''}${P.cloak ? ', Storm Cloak' : ''}, level ${P.lvl}.</span></div>
    <div><i>${helper ? '💚' : '✦'}</i><span>${helper ? `<b>${helper.name}</b> is close and can revive you right here, with your bag.` : `You will wake at <b>${home}</b> with full HP.`}</span></div>`;
  const key=P.stats.fieldNotes?.protected;
  if(MATERIALS.includes(key) && P.inv[key]>0){
    const text=document.createElement('div');
    text.textContent='Journal · Keep '+recoveryCount(P.stats,key,P.inv[key])+' × '+ITEM_NAMES[key]+' when you wake.';
    $('#deadInfo').append(text);
  }
  setTimeout(() => $('#dead').classList.add('on'), 700);
}
$('#respawn').addEventListener('click',wakeAtShelter);
function wakeAtShelter(){
  if(P.stats.lostForest?.memorial){
    save(true);
    if(!saveWarning)location.assign(location.pathname);
    return;
  }
  if(P.stats.lostForest?.fallen)delete P.stats.lostForest.fallen;
  else if(!P.dead)return;
  const items = {}; let any = false;
  for (const k of MATERIALS) if (P.inv[k]) {
    const keep=recoveryCount(P.stats,k,P.inv[k]);
    if(P.inv[k]>keep){items[k]=P.inv[k]-keep;any=true;}
    P.inv[k]=keep;
    if(keep)delete P.stats.fieldNotes.protected;
  }
  if (any) {
    if (grave) { for (const [k, v] of Object.entries(items)) grave.items[k] = (grave.items[k] || 0) + v; }
    else { grave = { type: 'grave', x: P.x, y: P.y, r: 0, solid: false, items }; world.add(grave); }
  }
  const hb = homeBed(), home = inForestChapter() ? {x:chapterShelter()[0],y:chapterShelter()[1]} : hb ? { x: hb.x, y: hb.y + 10 } : { x: world.spawn.x, y: world.spawn.y + 22 };
  Object.assign(P, home, { pk: null, jz: 0, jT: 0, vx: 0, vy: 0, hp: P.maxHp, food: Math.max(P.food, 60), warm: Math.max(P.warm, 70), dead: false, iT: 2 });
  if (grave && $('#routeBag').checked) setMark({x:grave.x/T,y:grave.y/T,label:'Recover materials',field:'grave'});
  revive = null; cam.x = P.x; cam.y = P.y; enemies = enemies.filter(e => dist(e, P) > 150); $('#dead').classList.remove('on'); renderInv(); save(true);
}
$('#reviveBtn').addEventListener('click', () => {
  if(P.stats.lostForest?.memorial)return;
  const b = bots.find(b => b.name === $('#reviveBtn').dataset.bot); if (!b) return;
  revive = { bot: b, t: 0, elapsed: 0 }; botSay(b, pick(LINES.revive)); $('#dead').classList.remove('on');
});
function updateRevive(dt) {
  const b = revive.bot;
  if ((revive.elapsed += dt) > 14) {
    revive = null;
    $('#reviveBtn').style.display = 'none';
    $('#dead').classList.add('on');
    $('#deadInfo').lastElementChild.textContent = 'Your friend couldn’t reach you. Wake up and follow the route back.';
    return;
  }
  if (dist(b, P) > 14) return; // the bot walks over in updateBots
  revive.t += dt; if (Math.random() < 0.5) burst(P.x + rand(-6, 6), P.y - rand(0, 10), '#7be08f', 1, 15, 0.6, -30);
  if (revive.t > 2.5) {
    Object.assign(P, { dead: false, hp: Math.round(P.maxHp / 2), food: Math.max(20,P.food), warm: Math.max(20,P.warm), iT: 2 }); revive = null; sfx('level'); toast(`${b.name} revived you!`);
    burst(P.x, P.y - 14, '#7be08f', 24, 60, 0.8, -20);
  }
}

/* ---------- floors: the Ascent Gate ---------- */
let traveling = false;
function travel(f) {
  if(onForestPath())return;
  if (traveling || !FLOORS[f]) return;
  if(kitPlan)toggleBuild(false);
  traveling = true; P.art = null; holdAtk = false; save();
  dive(() => {
    traveling = false;
    banner('FLOOR ' + f, FLOORS[f].name.toUpperCase(), FLOORS[f].sub, '', 3400); jlog(`Came to Floor ${f}, ${FLOORS[f].name}.`);
    const fresh = Object.values(ARTS).filter(a => a.floor === f && artOpen(a) && !P.feats['art_' + a.key]);
    for (const a of fresh) P.feats['art_' + a.key] = true;
    if (fresh.length) banner('NEW SKILLS', fresh.map(a => a.name).join(' · '), 'Set them in Phone → Skills, or press 4 and 5', 'level', 3200);
    chat('', `${P.name} reached Floor ${f}, ${FLOORS[f].name}.`, 'sys');
  }, () => enterFloor(f));
}
function enterFloor(f) {
  fieldLinks.reset();
  if (trial) endTrial(false); if (rift) endRift(false);
  if (RESCUE.on) RESCUE.end();
  P.floors[FLOOR] = floorData();
  FLOOR = P.floor = f; P.maxFloor = Math.max(P.maxFloor, f); net.floor = f; net.peers.clear();
  world = genWorld(FLOORS[f].seed, f); miniBase = renderMinimap(world); placeNpcs(); closeTalk();
  restoreFloor(P.floors[f]);
  // Clear in place so renderers and combat systems also lose old references.
  for (const list of [
    enemies, orbs, teles, waves, flames, spikes, tells, strikes, sealCircles,
    arrows, stuck, tracers, echoes, impacts, ghosts, remains, pickupFX, decals,
    critters, parts, shards, rings, ribbons, bolts, slashes, texts
  ]) list.length = 0;
  chain.n = chain.t = chain.pop = 0;
  stormT = 5;
  greatT = 0;
  curUse = null;
  useMoreT = 0;
  useMoreL = [];
  if (boss) { boss = null; $('#bossbar').classList.remove('on'); document.body.classList.remove('boss'); }
  clock.front = null; clock.snow=false; clock.mist=0; clock.intensity = 0; clock.hollowAt = 0; clock.blizzard = false; clock.rain = false; clock.storm = false; clock.fog = false; raid = null; revive = null;
  arriveAtGate(P, world);
  bots.forEach((b, i) => { const a = i / bots.length * Math.PI * 2; b.x = world.spawn.x + Math.cos(a) * 60; b.y = world.spawn.y + 14 + Math.sin(a) * 40; b.home = { x: b.x, y: b.y }; b.tx = b.x; b.ty = b.y; b.trail = []; b.fx = undefined; });
  cam.x = P.x; cam.y = P.y; qtCache = null; spawnT = 2;
  music(clock.night ? 'night' : 'day'); save(); checkQuest(); checkFeats(); renderInv();
}

/* ---------- use: ring, cook, feed, eat ---------- */
function nearest(type, x, y, r) { let best = null, bd = r; nearObjects(x, y, r, o => { if (o.type === type && !o.gone) { const d = Math.hypot(o.x - x, o.y - y); if (d < bd) { bd = d; best = o; } } }); return best; }
let curUse = null; const grappleOk = () => FLOOR === 1 && cityFloor() && !boss && !P.car && !P.riding && !P.sit && !trial && !duel && !P.dead && inCityPx(P.x, P.y, 0) && !(KON.inside || SUB.inside || HOME.inside || ROOM.inside);
// Everything in reach, not just the first thing: the main button shows the nearest action, and the others stack above it.
let useSkip = null; const useKey = a => a.k + '|' + useLabel(a).join('|'), useOk = a => !!a && !(useSkip && useSkip.has(useKey(a)));
const USE_SOLO = new Set(['Riding', 'Diving', 'Eat', 'Exit', 'Stand', 'Reel!', 'Wait…', 'Washing', 'Land', 'Leap', 'Gliding', 'Plunging', 'Zipping', 'Climbing', 'Bus stop', 'Get out']);
function supperAvailable(){
  const f=P.stats.lostForest;
  return f?.step===1&&!f.supperWalk&&passage(f)?.id==='measure'&&forestActionReady();
}
function nearbyChapterDoor(){
  if(G3.indoor||!inForestChapter()||traveling||run)return;
  return chapterDoor(P,T,inWard(P.stats.lostForest));
}
function flourMemoryAvailable(door){
  const f=P.stats.lostForest;
  return door?.chapterRoom==='keeperHome'&&f.dawn&&f.step===1&&!f.dawn.firstBridge&&!f.household?.response;
}
function visitAction(){
  if(!inForestChapter()||G3.indoor||P.riding||P.dead||P.car)return;
  const list=nearbyVisits(P.stats.lostForest,P.x/T,P.y/T);
  if(list.length)return {k:'Visit',sub:list[0].site,visits:list};
}
function useMore(first) {
  if(first.rock)return [];
  if(first.visits)return [];
  if(ROOM.chapter)return ROOM.household().filter(a=>useKey(a)!==useKey(first)).slice(0,2);
  if(first.listenBug)return [];
  if(first.chapterRoom)return flourMemoryAvailable(first)?[{k:'Flour map',sub:'Remember',flourMemory:true}]:[visitAction()].filter(Boolean);
  if(first.forest||first.winter){
    const extra=first.winter?winterActions().slice(1):[];
    if(first.forest&&first.k==='Rest'&&winterAvailable(P.stats.lostForest)&&P.stats.lostForest.winter?.index!==10)
      extra.push({k:'Winter',sub:'Quests',winterBook:true});
    if(first.forest&&first.k==='Touch'&&supperAvailable())
      extra.push({k:'Supper',sub:'With Elias',supper:true});
    const door=nearbyChapterDoor();
    if(door)extra.push(door);
    const optional=visitAction();
    if(optional&&extra.length<2)extra.push(optional);
    return extra;
  }
  if((first.relay || first.skiff) && P.car)return [{k:'Exit',skiff:first.skiff}]; if (USE_SOLO.has(first.k) || KON.inside || SUB.inside) return [];
  if(HOME.inside || ROOM.inside){
    const other=first.fixture?(HOME.inside?HOME.action():ROOM.action()):storageLoot.action();
    return other && first.k!=='Leave'?[other]:[];
  }
  const out = []; useSkip = new Set([useKey(first)]);
  try { for (let n = 0; n < 3; n++) { const a = useAction(); if (!a || USE_SOLO.has(a.k)) break; out.push(a); useSkip.add(useKey(a)); } } finally { useSkip = null; } return out; }
function winterActions(){
  const f=P.stats.lostForest;
  if(!f?.winter?.active||!inForestChapter()||P.dead||P.car||P.riding||traveling||G3.indoor||P.pk||P.jz>0||run)return [];
  const a=winterGoal(f);
  if(!a||a.cut||dist(P,a)>2.05*T)return [];
  return (a.choices||[a.verb]).map((k,input)=>({k,sub:a.choices?a.verb+' · '+(f.winter.beat+1)+'/'+a.answer.length:'Winter',winter:true,input}));
}
function refreshWinter(){
  useMoreT=0;qtCache=forestGoal();qtT=0;renderQuest();save(true);
}
function completeWinter(input){
  const f=P.stats.lostForest,a=winterGoal(f);
  if(!a)return;
  // Movement is room-local and transient, never part of a saved puzzle.
  r3?.scene.getObjectByName('Workshop '+a.site)?.userData.strike?.(input);
  const message=advanceWinter(f,input);
  const finished=!f.winter.active;
  if(finished)gainXP(18);
  burst(a.x,a.y-13,'#ffe496',12,32,.34);
  if(a.site==='chimes')sfx(['amberChime','iceChime','violetChime'][input]);
  else sfx(finished?'quest':'ui');
  toast(message,finished?4200:2200);
  refreshWinter();
}
function nearBasket(){
  const f=P.stats.lostForest;
  return winterAvailable(f)&&f.winter?.index===8&&!f.winter.gift&&inForestChapter()&&
    !G3.indoor&&!P.dead&&!P.car&&!P.riding&&!P.pk&&!traveling&&!run&&P.jz<=0&&
    Math.hypot(P.x/T-439.5,P.y/T-210.5)<2.05;
}
function inspectWinterGift(coat){
  if(document.getElementById('forestScene'))return;
  const f=P.stats.lostForest,state={step:-1,line:0,age:12};
  const repair=coat&&f.winter.step===3;
  releaseControls();paused=true;
  forestScene(state,()=>{
    paused=overlayOpen();resetTiming();releaseControls();
    if(coat){
      if(winterGoal(f)?.site==='lamp'&&f.winter.index===7&&f.winter.step===(repair?3:0))completeWinter(0);
    }else if(nearBasket()){
      f.winter.gift=state.result;
      f.winter.bread=state.result==='share'?1:2;
      refreshWinter();sfx('ui');
      toast('Eat a honey roll from your story journal to recover 15 HP.');
    }
    renderUsePrompt();
  },()=>{},repair?{
    id:'repair',action:'Leave the coat on the peg',
    lines:[['bell','Five passes','Over, under. The torn edges hold. You slip a finger beneath the cuff to check for a rough stitch, the way Elias used to do for you.']]
  }:coat?{
    id:'coat',action:'Tuck it under your cloak',
    lines:[['bell','The short sleeve','Someone has gathered the sleeve around a copper pin. The seam below it has split. You can mend that without moving the pin.']]
  }:{
    id:'rolls',choices:[['share','Leave one for the next traveller'],['both','Pack both rolls']],
    lines:[['bell','Still warm','The peg is empty. Beneath it, two honey rolls are wrapped in a checked cloth. A single copper pin holds the corner down.']]
  });
}
function nearWaymark(){
  const f=P.stats.lostForest;
  return inForestChapter()&&f.campaign&&f.edition===1&&f.step<=1&&f.seen?.snare&&!f.seen.measure&&
    f.line==null&&!G3.indoor&&!P.dead&&!P.car&&!P.riding&&!P.pk&&P.jz<=0&&
    Math.hypot(P.x/T-SNARE[0]-.635,P.y/T-SNARE[1]-.11)<1.64;
}
function nearLarch(){
  const f=P.stats.lostForest;
  if(!inForestChapter()||!f.campaign||f.edition!==1||f.step>1||f.seen?.measure||
    f.line!=null||G3.indoor||P.dead||P.jz>0||P.riding||P.car||P.pk)return false;
  const [x,z]=forestStations.resin;
  return Math.hypot(P.x/T-x,P.y/T-z)<1.78;
}
function nearRock(){
  const f=P.stats.lostForest;
  return FLOOR===1&&f?.campaign&&onApron(P.x/T,P.y/T)&&r3?.gy&&!G3.indoor&&
    !P.dead&&!P.car&&!P.mount&&!P.pk&&!P.swim&&!P.jT&&!(P.dashT>0)&&!P.art&&!P.sit&&
    !traveling&&!boss&&!HUNT.busy()&&f.line==null&&
    (!inForestChapter()||childRideOk()||(!childActive()&&f.step===1&&!f.winter?.active));
}
function rockTick(dt){
  const k=P.pk;
  const stick=-(input.y+readKeys()[1]);
  if(Math.abs(stick)>.16)k.auto=0;
  const prev=k.u,exit=climbStep(k,k.auto||stick,dt);
  // Cross the last step from the actual approach, including on the way down.
  const a=Math.min(1,k.u/.085),grip=a*a*(3-2*a);
  P.x=k.sx+(k.x*T-k.sx)*grip;
  P.y=k.sy+(k.z*T-k.sy)*grip;
  P.angle=k.top ? .18 : -Math.PI/2;P.face=faceAngle(P.angle);
  P.vx=P.vy=0;P.moving=false;
  k.alt=k.h+grip*(k.base-r3.gy(P.x,P.y));
  if(Math.floor(prev*14)!==Math.floor(k.u*14))sfx('step');
  if(k.top&&prev<1){
    k.auto=0;
    toast('Gull Rock · The ferry road ends below you.',2500);
  }
  if(exit){
    P.pk=null;P.x=k.sx;P.y=k.sy;
    camRecentre();
  }
}
function roadStopNear(){
  if(FLOOR!==1||boss||P.car||P.pk||P.swim||P.dead||G3.indoor)return;
  for(const o of world.sites){
    if(Math.abs(P.x-o.door.x)>26||dist(P,o.door)>26)continue;
    const stop=roadStops[o.id];
    if(stop && P.stats.roadVisits?.[o.id]!==clock.day)return {k:'Collect',sub:stop[0],roadStop:o};
  }
}
function canWave(){
  if(!childActive()||childBeat()?.mid!=='mark'||CH.mark||!CH.el||paused||CH.fade||P.riding||P.dead||G3.indoor)return false;
  const c=P.stats.lostForest.child;
  const d=Math.hypot(P.x/T-CH.el.x,P.y/T-CH.el.y);
  return !c.waved&&d>2.4&&d<9&&P.y/T>207&&Math.abs(P.x/T-CH.el.x)<4.5;
}
function carvingAction(){
  const f=P.stats.lostForest;
  if(FLOOR!==1||paused||traveling||G3.indoor||P.dead||P.car||P.riding||P.pk||P.jz>0||P.swim||P.board||fishing||boss||run||raid||trial||duel||CH.hunter||CH.game||CH.catch||CH.mark||CH.flint)return;
  if(inWard(f)||childActive()&&childBeat()?.asElias)return;
  const plank=plankAction(f,P.x/T,P.y/T);
  if(plank)return plank;
  const bank=bankAction(f,P.x/T,P.y/T,clock.day);
  if(bank)return bank;
  const bird=birdAt(f,P.x/T,P.y/T);
  if(!bird)return;
  return {k:brokenRoad(f)?'Mend':'Turn',sub:bird.name,bird};
}
function nearestCottagePet(){
  let best=null,dist=1.55;
  for(const kind of petKinds){
    const e=r3?.nearbyPets?.[kind];
    if(!e||!e.task||e.owner!==P.stats.trailBonds)continue;
    const d=Math.hypot(e.pose.x-P.x/T,e.pose.z-P.y/T);
    if(d<dist){dist=d;best={animal:kind,k:'Care',sub:e.owner[kind].name||kind,care:true}}
  }
  return best;
}
function animalAction(){
  const pet=r3?.trailFriend;
  if(!pet||pet.owner!==P.stats.trailBonds||paused||traveling||P.dead||P.riding||P.car||P.pk||P.swim||P.board||P.moving||fishing||boss||G3.indoor||CH.hunter||CH.game||CH.mark||CH.flint||CH.catch)return;
  const kind=pet.route[1], record=P.stats.trailBonds[kind];
  if(!record?.level||Math.hypot(P.x/T-pet.pose.x,P.y/T-pet.pose.z)>=2.2)return;
  const low=!!P.stance;
  if(record.adopted||pet.greeted)return {k:record.adopted?'Care':'Befriend',sub:record.name||(kind==='cat'?'Cat':'Hound'),animal:kind,care:true};
  const key=record.signal||(kind==='cat'?(low?'palm':'blink'):(low?'hand':'tap'));
  if(signals[key])return {k:signals[key][0],sub:kind==='cat'?'Cat':'Hound',animal:kind,low};
}
function useAction() {
  const chapter=P.stats.lostForest;
  if(!useSkip&&chapter?.campaign&&chapter.away&&FLOOR===1&&!G3.indoor&&!P.car&&!P.riding&&!P.dead&&!P.pk&&!P.jz&&!P.swim&&!P.board&&!run&&!boss&&!raid&&!trial&&!duel&&!traveling&&!RACE.on&&!WANTED.stars&&!WORK.status()){
    const spot=chapter.storyPlace||{x:440.5*T,y:203*T};
    if(dist(P,spot)<2.6*T)return {k:'Resume story',sub:spot.label||'Lost Forest',resumeChapter:true};
  }
  if(P.pk?.rock)return {k:P.pk.top?'Descend':P.pk.auto?'Hold':'Climb',rock:true,sub:'Gull Rock'};
  if(!useSkip&&nearRock())return {k:P.riding?'Dismount':'Climb',rock:true,sub:'Gull Rock'};
  if(ROOM.chapter==='keeperHome'&&CH.in&&childBeat()?.drill){
    const house=ROOM.view().L.house;
    return house.climb?{k:'Wait'}:{k:house.escape==='open'?'Climb out':'Lift latch',practiceWindow:true,sub:'North window'};
  }
  if(ROOM.chapter){
    const nearby=ROOM.household();
    const urgent=nearby.find(a=>a.job==='respond'||a.job==='hold');
    const primary=ROOM.action();
    if(!urgent&&P.stance&&!P.moving&&ROOM.chapter==='keeperHome'&&!primary?.room){
      const friend=nearestCottagePet();
      if(friend)return friend;
    }
    if(primary?.room)return primary;
    return urgent||primary||nearby[0]||{k:'Eat'};
  }
  if(!useSkip && P.stats.lostForest?.winter?.active){
    const action=winterActions()[0];
    if(action)return action;
  }
  if(!useSkip&&childActive()&&childBeat()?.bugs&&!paused&&!CH.catch&&!childReady())
    return {k:'Listen',listenBug:true};
  if(!useSkip&&nearBasket())return {k:'Unwrap',sub:'Honey rolls',basket:true};
  if(!useSkip&&P.stats.lostForest?.household?.escape==='outside'&&forestActionReady())
    return outsidePull(chapter.household)==='look'?{k:'Look back',sub:'Cottage',forest:true}:
      {k:'Tug',sub:chapter.household.tug?'Once more':'Red thread',forest:true};
  if(!useSkip&&forestActionReady()&&!(childActive()&&CH.sat))return {k:childActive()?childVerb():passage(P.stats.lostForest)?.verb||(P.stats.lostForest.step===13&&P.stats.lostForest.seen?.place?'Talk':trail[P.stats.lostForest.step].verb)||['Light','Knock','Draw',null,'Leave tea','Rest', 'Look',null,'Shelter'][P.stats.lostForest.step],forest:true,sub:childActive()?(CH.look!=null&&!CH.atGoal&&childBeat()?.look?.[CH.look]?childBeat().look[CH.look][2]:childBeat()?.hunter?(CH.wind>0?'Open hand':CH.cry?'Quiet the bell':CH.warned?'Before he cries':'Into the trees'):childBeat()?.sub||''):'Eclipse'};
  if(onForestPath()&&!G3.indoor){
    const door=nearbyChapterDoor();
    if(useOk(door))return door;
    const optional=visitAction();
    if(useOk(optional))return optional;
    if(nearWaymark()&&!P.stats.lostForest.seen.waymark){
      const tag={k:'Study',sub:'Brass star',waymark:true};
      if(useOk(tag))return tag;
    }
    if(nearLarch()){
      const study={k:'Study',sub:'Split larch',larch:true};
      if(useOk(study))return study;
    }
    const id=nearKeeper(P);
    if(id){
      const a={k:'Speak',keeper:id,sub:keepers[id].name};
      if(useOk(a))return a;
    }
  }
  if (P.pk?.mode==='zip') return {k:'Zipping'};
  if (KON.inside) return KON.action() || { k: 'Eat' };
  if (SUB.inside) return SUB.action() || { k: 'Eat' };
  if(HOME.inside || ROOM.inside){
    const normal=HOME.inside?HOME.action():ROOM.action();
    if(normal && normal.k!=='Buy home')return normal;
    return storageLoot.action() || normal || {k:'Eat'};
  }
  if (BUS.riding) return { k: 'Bus stop', sub: `Next: ${BUS.nextName()}` };
  if (MONO.riding) return { k: 'Riding', sub: MONO.status };
  if (WHEEL.riding) return { k: 'Riding', sub: `Sky Wheel · ${WHEEL.left}s` };
  if (BALLOON.riding) return { k: 'Riding', sub: BALLOON.left ? `Balloon · ${BALLOON.left}s` : 'Balloon · lifting off' };
  if (CAB.riding) return { k: 'Get out', sub: 'Pay the meter' };
  // Ground interactions must never replace the flight controls overhead.
  if(P.pk?.mode==='fly'){
    const k=P.pk;
    const sub=k.landing?'Setting down':k.heli?(k.plane?'Gull':'Heli')+' · '+Math.round(k.alt)+' m':undefined;
    return {k:'Land',sub};
  }
  { const a=groundAction(); if(a)return a; }
  if(chapter?.campaign){
    const a=carvingAction();
    if(useOk(a))return a;
  }
  if(!useSkip&&!r3?.trailFriend&&canWave())return {k:"Wave",sub:"Elias",waveHome:true};
  if(chapter?.campaign&&r3?.trailFriend){
    const a=animalAction();
    if(useOk(a))return a;
  }
  const trail=exploringEclipse();
  if(!trail){ const cb = !boss && !P.car && CAB.nearCab(); if (cb) { const _a = { k: 'Get in', cb, sub: 'Your Aozora Cab' }; if (useOk(_a)) return _a; } }
  const gate = nearest('gate', P.x, P.y, 28);
  if (gate && !boss) { const up = !!FLOORS[FLOOR + 1] && !!P.cleared[FLOOR]; { const _a = { k: FLOOR === 1 ? (up ? 'Ascend' : 'Sealed') : up ? 'Gate' : 'Descend', gate }; if (useOk(_a)) return _a; } }
  const bell = nearest('bell', P.x, P.y, 26);
  if (bell && !boss) { const _a = { k: 'Ring', bell }; if (useOk(_a)) return _a; }
  if (fishing) { const _a = { k: fishing.bite > 0 ? 'Reel!' : 'Wait…' }; if (useOk(_a)) return _a; }
  if(trail){
    const stop=roadStopNear();if(stop&&useOk(stop))return stop;
  }else{
    if(!boss && FLOOR===1){ const a=WATCH.action(); if(a && useOk(a))return a; }
    if(!boss && FLOOR===1){ const a=RELAY.action(); if(a && useOk(a))return a; }
  }
  if (P.car && !P.car.loan && !P.car.bike && !P.car.cart && !P.car.boat && TUNE.near()) { const _a = { k: 'Tune' }; if (useOk(_a)) return _a; }
  if (WASH.busy) { const _a = { k: 'Washing', sub: 'Sit tight' }; if (useOk(_a)) return _a; }
  if (!trail && WASH.near()) { const _a = WANTED.stars ? { k: 'Respray', sub: `$${60 + WANTED.stars * 20} · lose the cops` } : { k: 'Wash', sub: '$12 · repair & shine' }; if (useOk(_a)) return _a; }
  { const wk = FLOOR === 1 && !boss && !P.pk && (P.swim || (P.car && P.car.boat)) && WRECK.near(); if (wk) { const _a = { k: 'Dive', wk, sub: 'Sunken treasure' }; if (useOk(_a)) return _a; } }
  if (WRECK.diving) return { k: 'Diving', sub: 'Hold on' };
  if(P.car?.skiff && Math.abs(P.car.v)<1 && !fishing){
    const w=fishSpot();
    const action={k:'Fish',w,skiff:true,sub:'Rod aboard'};
    if(w && useOk(action))return action;
  }
  if (P.car) { const _a = { k: 'Exit' }; if (useOk(_a)) return _a; }
  if(!trail){ const hb = HEIST.near(); if (hb) { const _a = { k: 'Grab cash', hb }; if (useOk(_a)) return _a; } }
  { const cb = !boss && CHESTS.near(); if (cb) { const _a = { k: 'Open chest', cb }; if (useOk(_a)) return _a; } }
  if(!trail){
    { const tq = !boss && !P.pk && TTR.near(); if (tq) { const _a = { k: 'Time trial', tq }; if (useOk(_a)) return _a; } }
    { const tg = !boss && !P.pk && TAGS.near(); if (tg) { const _a = { k: 'Spray', tg }; if (useOk(_a)) return _a; } }
    { const H = !boss && !P.car && cityFloor() && world.town ? world.town.houses.filter(h => h.kind === 'home') : []; for (let i = 0; i < H.length; i++) if (Math.hypot(H[i].door.x - P.x, H[i].door.y - P.y) < 22) { const _a = HOME.doorAction(H[i], i); if (useOk(_a)) return _a; } } // the houses for sale
    { const ms = !boss && !P.pk && !P.car && METRO.near(); if (ms) { const _a = { k: 'Metro', ms }; if (useOk(_a)) return _a; } }
    { const bq = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && BALLOON.near(); if (bq) { const _a = { k: 'Balloon', sub: BALLOON.label() }; if (useOk(_a)) return _a; } }
    { const gq = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && GOLF.near(); if (gq) { const _a = { k: 'Driving range', sub: 'Bucket of 8 · $4' }; if (useOk(_a)) return _a; } }
    { const wq = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && WHEEL.near(); if (wq) { const _a = { k: 'Sky Wheel', sub: 'Ride · $6' }; if (useOk(_a)) return _a; } }
    { const om = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && LANF.near(); if (om) { const _a = { k: 'Fortune', om, sub: LANF.drawn() ? 'Drawn today' : LANF.on && LANF.host().name === om.town ? 'Festival · free' : 'Draw one · $5' }; if (useOk(_a)) return _a; } }
    { const ms = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && MONO.near(); if (ms) { const _a = { k: 'Monorail', ms, sub: ms.waiting ? `Cancel · ${ms.eta}s` : ms.docked ? `${ms.to} · $8` : `${ms.to} · ${ms.eta}s · $8` }; if (useOk(_a)) return _a; } }
    { const hp = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && !HOOPS.on && HOOPS.near(); if (hp) { const _a = { k: 'Hoops', hp, sub: hp.name }; if (useOk(_a)) return _a; } }
    { const pad = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && WORK.padNear(); if (pad) { const _a = { k: 'Fly', pad, sub: EMPIRE.owns('air') ? 'Skyline Air · yours' : `Helicopter · $${HELI_FARE}` }; if (useOk(_a)) return _a; } }
    { const atm = !boss && !P.pk && !P.car && MONEY.near(() => METRO.all()); if (atm) { const _a = { k: 'ATM', atm }; if (useOk(_a)) return _a; } }
    { const bb = !boss && !P.pk && !P.car && !P.riding && BUS.nearBus(); if (bb) { const _a = { k: 'Board', bb, sub: `Sakura Loop · $${2}` }; if (useOk(_a)) return _a; } }
  }
  if (P.sit && !(P.sit.step && CH.sat)) { const _a = { k: 'Stand' }; if (useOk(_a)) return _a; }
  if(!trail){ const vm = !boss && !P.pk && !P.car && nearObj(o => o.type === 'furn' && o.kind === 'vend', 22); if (vm) { const _a = { k: 'Drink', vm }; if (useOk(_a)) return _a; } }
  { const bn = !boss && !P.pk && !P.car && !P.riding && nearObj(o => o.type === 'furn' && o.kind === 'bench', 20); if (bn) { const _a = { k: 'Sit', bn }; if (useOk(_a)) return _a; } }
  if(!trail){
    { const fs = !boss && !P.pk && nearest('stall', P.x, P.y, 34); if (fs && fs.truck) { const _a = { k: 'Order', fs }; if (useOk(_a)) return _a; } }
    { const rs = !boss && RESCUE.action(); if (rs) { const _a = rs; if (useOk(_a)) return _a; } } // a cat on the roof, a kid on the street
  }
  { const gt = grappleOk() && (!P.pk || P.pk.mode === 'roof' || P.pk.mode === 'glide') && PK.grappleTarget(P.angle); if (gt && P.pk) { const _a = { k: 'Grapple', gt, sub: `Rooftop · ${Math.round(gt.d * 2)} m` }; if (useOk(_a)) return _a; } }
  if (P.pk) { const _a = { k: P.pk.mode === 'roof' ? 'Leap' : P.pk.mode === 'glide' ? 'Gliding' : P.pk.mode === 'plunge' ? 'Plunging' : P.pk.mode === 'zip' ? 'Zipping' : 'Climbing' }; if (useOk(_a)) return _a; }
  let np, talkDistance = 30;
  for (const n of npcs) { const d = dist(n, P); if (d < talkDistance) { np = n; talkDistance = d; } }
  if (np && !boss) { const _a = { k: 'Talk', np }; if (useOk(_a)) return _a; }
  // a door you are standing at outranks whatever wanders past it: passers-by, pets, traffic and parked cars
  { const rm = !boss && !P.car && cityFloor() && world.town && ROOM.near(roomBuildings(trail)); if (rm) { const _a = rm; if (useOk(_a)) return _a; } } // every other building downtown has a door you can walk through
  if(!trail){ const wk = CV && !boss && !P.car && !P.riding && !P.pk && !trial && !duel && cityFloor() && nearWalker(); if (wk) { const _a = { k: 'Talk', wk: wk[0], wi: wk[1], sub: CV.person(wk[0], wk[1]).name }; if (useOk(_a)) return _a; } } // anyone on the pavement
  { const an = !boss && FAUNA.pettable(); if (an) { const _a = { k: 'Pet', an }; if (useOk(_a)) return _a; } }
  if(!trail){
    { const tc = !boss && !P.riding && !P.car && !P.pk && !trial && !duel && cityFloor() && r3 && r3.trafficCar && r3.trafficCar(P.x / T, P.y / T, 1.9); if (tc) { const _a = { k: 'Jack', tc, sub: CAR_NAME[tc.model] || 'Car' }; if (useOk(_a)) return _a; } } // a car in traffic: pull the driver out
    { const cr = !boss && !P.riding && !trial && !duel && nearest('car', P.x, P.y, 30); if (cr) { const _a = { k: 'Drive', cr }; if (useOk(_a)) return _a;
      const search=storageLoot.action(cr); if(useOk(search))return search; } }
    { const hs = !boss && world.town && world.town.houses.find(h => h.kind === 'store' && Math.hypot(h.door.x - P.x, h.door.y - P.y) < 24); if (hs) { const _a = { k: 'Shop', hs, sub: 'Aozora Mart' }; if (useOk(_a)) return _a; } }
    { const rq = !boss && !P.pk && !P.car && !P.riding && FLOOR === 1 && RMPG.near(); if (rq) { const _a = { k: 'Rampage', rq, sub: rq.name + (rq.medal ? ' · ' + ['', 'Bronze', 'Silver', 'Platinum'][rq.medal] : '') }; if (useOk(_a)) return _a; } } // after every door and counter, so a totem never takes the button from one
  }
  { const b = FLOOR === 1 && !boss && !P.riding && PK.wallAhead(P.angle, 12); if (b) { const _a = { k: 'Climb', b }; if (useOk(_a)) return _a; } }
  const ta = !trial && nearest('trial', P.x, P.y, 30); if (ta && !boss) { const _a = { k: 'Trial', ta }; if (useOk(_a)) return _a; }
  const ca = nearest('cache', P.x, P.y, 26); if (ca && !cacheOpen(ca)) { const _a = { k: 'Open', ca }; if (useOk(_a)) return _a; }
  const qb = nearest('qboard', P.x, P.y, 30);
  if (qb) { const _a = trail ? {k:'Read',sub:'Road notices',roadBoard:true} : { k: 'Jobs', qb }; if (useOk(_a)) return _a; }
  const ch = walls.find(w => w.piece === 'chest' && !w.gone && Math.hypot(w.x - P.x, w.y - 6 - P.y) < 28);
  if (ch) { const _a = { k: 'Chest', ch }; if (useOk(_a)) return _a; }
  const plot = walls.find(w => w.piece === 'plot' && !w.gone && w.g >= 1 && Math.abs(w.x - P.x) < 14 && Math.abs(w.y - 4 - P.y) < 14);
  if (plot) { const _a = { k: 'Pick', plot }; if (useOk(_a)) return _a; }
  const hb = clock.night && !boss && walls.find(w => w.piece === 'hbed' && !w.gone && Math.hypot(w.x - P.x, w.y - 4 - P.y) < 26);
  if (hb) { const _a = { k: 'Sleep', hb }; if (useOk(_a)) return _a; }
  const near = pc => walls.find(w => w.piece === pc && !w.gone && Math.hypot(w.x - P.x, w.y - 6 - P.y) < 26);
  const fz = near('furnace'); if (fz && (P.inv.meat > 0 || P.inv.fish > 0)) { const _a = { k: 'Cook all', fz }; if (useOk(_a)) return _a; } if (fz && P.inv.stone >= 4 && P.inv.wood >= 1) { const _a = { k: 'Smelt', fz }; if (useOk(_a)) return _a; }
  const sg = near('sign'); if (sg) { const _a = { k: 'Write', sg }; if (useOk(_a)) return _a; }
  const fire = nearest('fire', P.x, P.y, 26);
  if (fire && (P.inv.meat > 0 || P.inv.fish > 0) && fire.fuel > 0) { const _a = { k: 'Cook', fire }; if (useOk(_a)) return _a; }
  if (fire && P.inv.wood > 0 && fire.fuel < 75) { const _a = { k: 'Feed', fire }; if (useOk(_a)) return _a; }
  if (P.inv.rod > 0 && !boss && !P.moving) { const w = fishSpot(); if (w) { const _a = { k: 'Fish', w }; if (useOk(_a)) return _a; } }
  { const a=groundAction(true); if(a)return a; }
  { const gt = grappleOk() && !P.pk && PK.grappleTarget(P.angle); if (gt) { const _a = { k: 'Grapple', gt, sub: `Rooftop · ${Math.round(gt.d * 2)} m` }; if (useOk(_a)) return _a; } } // nothing else to do here: the grapple line is ready
  return { k: 'Eat' };
}
function openKeeper(id,inPerson=false){
  if(keeperOpen)return;
  releaseControls();keeperOpen=true;paused=true;
  meetKeeper(id,P.stats.lostForest,save,sfx,()=>{
    keeperOpen=false;releaseControls();paused=overlayOpen();resetTiming();
    save(true);useMoreT=0;renderUsePrompt();renderQuest();renderJournal();
  },inPerson);
}
function use(a0) {
  if (P.dead) return;
  const a = a0 && a0.k ? a0 : useAction();
  if(birchSignal)return;
  if(a.bank){
    if(carvingAction()?.bank!==a.bank)return;
    const result=workBank(P.stats.lostForest,P.x/T,P.y/T,clock.day,a.bank);
    if(!result)return;
    if(result.xp)gainXP(result.xp);
    if(result.fish)give('fish',result.fish,P.x,P.y-14);
    else sfx(result.craft?'craft':a.bank==='mend'?'cord':'rustle');
    toast(result.line,4700);save();renderUsePrompt();return;
  }
  if(a.plank){
    if(carvingAction()?.plank!==a.plank)return;
    const f=P.stats.lostForest;
    f.boardSeen=true;
    if(a.plank==='bind'||a.plank==='reed'){
      if(a.plank==='reed')delete f.fieldCord;
      f.boundAge=(!f.child?.done&&f.child?.ageNow)||heroAge(f);
      f.boardBound=true;
      gainXP(12);sfx('cord');
    }else sfx('chop');
    toast(plankNote(f),6000);
    save();renderUsePrompt();return;
  }
  if(a.bird){
    const now=carvingAction();
    if(now?.bird!==a.bird||now.k!==a.k)return;
    const result=turnBird(P.stats.lostForest,a.bird);
    if(!result)return;
    P.angle=Math.atan2(a.bird.z*T-P.y,a.bird.x*T-P.x);P.face=faceAngle(P.angle);
    gainXP(result.complete?18:6);
    if(result.complete)give('iron',2,P.x,P.y-14);
    else sfx('rustle');
    toast(result.line+(result.complete?' Two spare iron pins come loose.':''),6000);
    save();renderUsePrompt();return;
  }
  if(a.waveHome){
    if(!canWave())return;
    const c=P.stats.lostForest.child;
    c.waved=true;CH.waveHome=3;CH.sayI=childBeat().say.length;
    P.angle=Math.atan2(CH.el.y*T-P.y,CH.el.x*T-P.x);P.face=faceAngle(P.angle);
    save();renderUsePrompt();return;
  }
  if(a.animal){
    const now=ROOM.chapter==='keeperHome'?nearestCottagePet():animalAction();
    if(now?.animal!==a.animal||now.k!==a.k)return;
    const f=P.stats.lostForest,c=f.child;
    if(now.care)return openTrailPets(now.animal);
    const reply=greetAnimal(r3.trailFriend,P.stats.trailBonds[a.animal],now.low,c&&!c.done?c.ageNow:heroAge(f));
    if(reply){r3.trailFriend.reaction=null;toast(reply,3700);save();renderUsePrompt()}
    return;
  }
  if(a.resumeChapter){
    if(!useAction().resumeChapter)return;
    const f=P.stats.lostForest;
    f.away=false;
    if(markOf()?.field==='storyRoad')setMark(null);
    document.body.classList.add('forestPath');
    document.body.classList.toggle('beforeSword',beforeSword());
    if(beforeSword())equip('fist',true);
    if(childActive())childResume(true);
    else if(f.line!=null)showForest();
    delete f.storyPlace;
    qtCache=forestGoal();renderQuest();renderUsePrompt();save(true);return;
  }
  if(a.practiceWindow){
    if(!CH.in||!childBeat()?.drill||ROOM.chapter!=='keeperHome')return;
    const house=ROOM.view().L.house;
    if(house.escape==='open'){house.climb=G3.gentle?1:.001;releaseControls()}
    else{house.escape='open';sfx('latch');chat('Elias','There. Shoulder first. I’ll count when your boots touch the ground.')}
    renderUsePrompt();return;
  }
  if(a.rock){
    if(P.pk?.rock){
      const k=P.pk;
      k.auto=k.top?-1:k.auto?0:1;
    }else if(nearRock()){
      if(P.riding){ride(false);return}
      P.stance=null;
      P.pk={rock:true,mode:'climb',u:0,auto:1,sx:P.x,sy:P.y,alt:0,base:r3.gy(crag.x*T,(crag.z+.43)*T)};
      rockTick(0);
      toast('Stick up or down to climb · Release to hang',2600);
    }
    return;
  }
  if(a.visits){
    const current=visitAction();
    if(!current||current.sub!==a.sub||paused||document.getElementById('betweenBells'))return;
    releaseControls();keeperOpen=true;paused=true;
    visit(P.stats.lostForest,current.visits,sfx,()=>{
      keeperOpen=false;releaseControls();resetTiming();paused=overlayOpen();save(true);renderUsePrompt();
    });
    return;
  }
  if(ROOM.chapter&&a.story){
    const f=P.stats.lostForest;
    if(a.story!==f.step||!ROOM.household().some(b=>b.story===a.story)||passage(f))return;
    if(a.story===1){
      // Keep the saved checkpoint on the sill until the actual crossing.
      releaseControls();P.moving=false;P.vx=P.vy=0;
      const house=ROOM.view().L.house;
      if(house.climb)return;
      house.climb=G3.gentle?1:.001;
      house.farewellTime=G3.gentle?0:1.9;
      if(house.farewellTime)document.body.classList.add('breachFarewell');
      useMoreT=0;renderUsePrompt();return;
    }
    ROOM.leave();
    f.line=a.story===9&&f.household.desk?2:1;
    f.step++;showForest();return;
  }
  const campus=ROOM.chapter&&ROOM.view().L.campus;
  if(campus&&(a.resident||a.act?.course)){
    if(keeperOpen||(a.resident?!ROOM.household().some(b=>b.resident===a.resident):ROOM.action()?.act!==a.act))return;
    const f=P.stats.lostForest,room=ROOM.view(),part=campusScene(room,a.resident);
    const page={step:-1,line:0,age:f.age,hall:f.hall};
    const peer=room.L.house.people[0];
    if(a.resident)peer.facing=peer.talking=true;
    releaseControls();keeperOpen=true;paused=true;sfx('page');
    forestScene(page,()=>{
      peer.facing=peer.talking=false;
      f.hall[part.id] ||= page.result||true;
      keeperOpen=false;releaseControls();paused=overlayOpen();resetTiming();
      save(true);renderJournal();renderQuest();renderUsePrompt();
    },()=>{},part,P.look.avatar);
    return;
  }
  if(ROOM.chapter&&(a.resident||a.job)){
    ROOM.speak(a);useMoreT=0;renderUsePrompt();renderQuest();return;
  }
  if(a.act?.find){
    if(keeperOpen||!ROOM.chapter||ROOM.action()?.act!==a.act)return;
    const f=P.stats.lostForest;
    releaseControls();keeperOpen=true;paused=true;sfx('page');
    const lesson=ROOM.chapter==='starHall'&&f.hall&&hallScene(f.hall,a.act.find,f.seen);
    const lead=counterfoil(f,a.act.find);
    const reading=lesson||lead||findScene(a.act,f);
    if(!lesson&&(f.dawn||lead)&&r3){
      const room=ROOM.view();
      const piece=room.L.pieces.find(p=>p[5]?.act===a.act);
      if(piece){
        const x=room.x+piece[1],y=room.y+piece[2];
        reading.roomShot={id:(lead?'clue-':'inspect-')+a.act.find,at:{x,y},
          yaw:Math.atan2(P.x/T-x,P.y/T-y)+.52,dist:3.55,pitch:.56,y:1.05,snap:true};
      }
    }
    const page={step:-1,line:0,age:f.age,hall:f.hall};
    forestScene(page,()=>{
      if(lesson)f.hall[lesson.id]=page.result||true;
      if(lead){
        f.hall[lead.evidence]=true;
        if(page.result)f.hall.record=page.result;
      }
      (f.roomNotes||={})[a.act.find]=true;
      keeperOpen=false;releaseControls();paused=overlayOpen();resetTiming();
      save(true);renderJournal();renderQuest();renderUsePrompt();
    },()=>{if(lesson)save()},reading,P.look.avatar);
    return;
  }
  if(a.listenBug){
    if(!childActive()||!childBeat()?.bugs||paused||CH.catch||CH.listen>3.3)return;
    const g=childGoalPx(),c=P.stats.lostForest.child;
    CH.listen=4;CH.bugT=2;CH.notes=0;
    chat('',CH.alert>.35?'It heard your feet. Stand still and watch the dots fade.':cricketCall(c.i||0,(g.x-P.x)/T,(g.y-P.y)/T),'sys');
    return;
  }
  if(a.flourMemory){
    if(keeperOpen||!flourMemoryAvailable(nearbyChapterDoor()))return;
    const f=P.stats.lostForest;
    releaseControls();keeperOpen=true;paused=true;sfx('page');
    CHILD_GAMES.map({sfx,memory:true},first=>{
      if(first)f.dawn.firstBridge=first;
      keeperOpen=false;releaseControls();paused=overlayOpen();resetTiming();
      useMoreT=0;renderUsePrompt();renderQuest();renderJournal();
      if(first)save(true);
    });
    return;
  }
  if(a.supper){
    if(!supperAvailable())return;
    P.stats.lostForest.supperWalk='going';
    sfx('crockery');refreshWinter();renderUsePrompt();return;
  }
  if(a.chapterRoom){
    if(nearbyChapterDoor()?.chapterRoom===a.chapterRoom){
      const f=P.stats.lostForest;
      if(a.chapterRoom==='keeperHome'&&passage(f)?.id==='measure')f.supperWalk='back';
      ROOM.enter({kind:a.chapterRoom,o:{type:'chapter',door:{x:P.x,y:P.y}}});
      useMoreT=0;renderQuest();
    }
    return;
  }
  if(a.basket){if(nearBasket())inspectWinterGift(false);return;}
  if(a.winterBook){openJournal('story');return;}
  if(a.winter){
    if(winterActions()[a.input]?.k!==a.k)return;
    const f=P.stats.lostForest;
    if(f.winter.index===7&&winterGoal(f)?.site==='lamp')inspectWinterGift(true);
    else completeWinter(a.input);
    return;
  }
  if(a.waymark){
    if(!nearWaymark()||document.getElementById('forestScene'))return;
    const f=P.stats.lostForest;
    releaseControls();paused=true;
    forestScene({step:-1,line:0,age:12},()=>{
      f.seen.waymark=true;
      paused=overlayOpen();resetTiming();releaseControls();save(true);renderUsePrompt();
    },()=>sfx('brassTurn'),{id:'waymark',action:'Hang it back',lines:[
      ['bank','The last marker','One star marks the last snare. Elias faces it toward the road. Your thumb finds scratches on the back.'],
      ['bank','Two stars','The crooked one is yours. You were seven. Elias held the nail, and you hit his thumb twice. He let you finish.']
    ]},P.look.avatar);
    return;
  }
  if(a.larch){
    if(!nearLarch())return;
    const f=P.stats.lostForest;
    f.seen??={};
    if(!f.seen.larch){f.seen.larch='sketch';save(true)}
    releaseControls();openJournal('story');
    showFieldPlate('.larchPlate');
    return;
  }
  if(a.keeper){
    if(keeperOpen||nearKeeper(P)!==a.keeper||G3.indoor)return;
    openKeeper(a.keeper,true);
    return;
  }
  if(a.forest){
    if(forestActionReady()){
      if(childActive()){childUse();return}
      const f=P.stats.lostForest;
      if(f.dawn?.road&&f.step===0&&HUNT.use(passage(f)))return;
      if(f.step===2&&f.household?.escape==='outside'&&passage(f)?.id==='farewell'){
        if(outsidePull(f.household)==='look'){
          if(a.k!=='Look back')return;
          f.household.escape='safe';f.interlude=true;f.line=0;
          save(true);showForest();return;
        }
        const second=!!f.household.tug;
        birchSignal={forest:f,second,t:0};
        setStance('');
        f.household.tug=true;
        releaseControls();P.moving=false;P.vx=P.vy=0;
        P.angle=Math.atan2(202.1-P.y/T,440.5-P.x/T);P.face=faceAngle(P.angle);
        sfx('cord');document.body.classList.add('birchSignal');
        renderUsePrompt();renderQuest();save(true);return;
      }
      if(!f.dawn&&f.edition===1&&f.step===5&&f.winter?.index!==10){
        f.interlude='winter';f.line=0;showForest();return;
      }
      const destination=passage(f);
      if(destination){
        if(destination.id==='lastMeal')forestPlace(414.55*T,196.5*T);
        if(f.dawn && ['railHome','mareCare'].includes(destination.id)) delete f.dawn.mareAt;
        if(f.step===1)delete f.supperWalk;
        f.interlude=true;f.line=0;showForest();return;
      }
      if(f.step===0&&f.edition===1)sfx('ui');else if(f.step===0||f.step===18)sfx('bell');
      if(f.step===5)f.age=15;
      if(f.step===6)f.defeated=false;
      if(f.step===13&&f.seen?.safeRoad)f.age=15;
      if(f.step===14)f.cuts=0;
      f.step++;f.line=0;
      if(f.campaign&&f.step===3){
        document.body.classList.remove('beforeSword');
        equip('blade',true);
      }
      showForest();
    }
    return;
  }
  if(a.fixture){storageLoot.open(a.fixture);return;}
  if(a.loot){collectGround(a.loot);return;}
  if(a.watch){openPhone();WATCH.open(a.watch);phoneView('streets');return;}
  if(a.relay){a.relay();return;}
  if (KON.inside && KON.use(a)) return;
  if (SUB.inside && SUB.use(a)) return;
  if (HOME.inside && HOME.use(a)) return;
  if (ROOM.inside && ROOM.use(a)) {if(a.k==='Leave'||a.act?.wing){useMoreT=0;renderQuest();renderUsePrompt()}return;}
  if (a.k === 'Enter') { if (WANTED.stars) { sfx('deny'); toast('They lock the doors when they see the sirens. Lose the police first.'); return; } ROOM.enter(a.room); return; }
  if (a.k === 'Home') { if (WANTED.stars) { sfx('deny'); toast('Not with the police on you. Lose them first.'); return; } HOME.enter(a.hs, a.i); return; }
  if (a.k === 'Tour') { if (WANTED.stars) { sfx('deny'); toast('The realtor will not show a house to someone with sirens on them.'); return; } HOME.enter(a.hs, a.i); return; }
  if (a.k === 'Buy home') { HOME.buy(a.i); return; }
  if (a.k === 'Ring') { a.bell.rangAt=time; sfx('bell'); summonBoss(FLOOR === 3 ? 'You rang the Tide Bell. The water draws back from the shore.' : FLOOR === 4 ? 'You rang the Glass Bell. Something wearing your face steps out of the light.' : FLOOR === 5 ? 'You rang the last bell. The Lattice stops counting, and turns to look at you.' : FLOOR === 2 ? 'You rang the Ember Bell. The ground cracks open.' : 'You rang the Hollow Bell. Something answers.'); return; }
  if (a.k === 'Reel!' || a.k === 'Wait…') { reel(); return; }
  if (a.k === 'Fish') { castLine(a.w); return; }
  if (a.k === 'Grab cash') { HEIST.grab(a.hb); return; }
  if (a.k === 'Open chest') { CHESTS.loot(a.cb); return; }
  if (a.k === 'Spray') { TAGS.start(a.tg); return; }
  if (a.k === 'Order') { EATS.open(a.fs); return; }
  if (a.k === 'Metro') { if (METRO.check()) SUB.enter(a.ms); return; }
  if (a.k === 'ATM') { MONEY.open(a.atm); return; }
  if (a.k === 'Board') { BUS.board(a.bb); return; }
  if (a.k === 'Bus stop') { BUS.request(); return; }
  if (a.k === 'Get in') { CAB.getIn(); return; }
  if (a.k === 'Get out') { CAB.out(false); return; }
  if (a.k === 'Drink') { buyDrink(a.vm); return; }
  if (a.k === 'Sit') { const b = a.bn, th = [0, -Math.PI / 2, Math.PI, Math.PI / 2][b.face || 0], fa = Math.atan2(Math.cos(th), Math.sin(th)); /* the seat looks along the bench's own +z */ P.sit = { x: b.x, y: b.y, t: 0 }; P.x = b.x + Math.cos(fa) * 2; P.y = b.y + Math.sin(fa) * 2; P.angle = fa; P.face = faceAngle(fa); sfx('rustle'); toast('You sit and watch the city go by. Move to stand up.', 1800); return; }
  if (a.k === 'Stand') { P.sit = null; return; }
  if (a.k === 'Time trial') { TTR.start(a.tq); const o = TTR.run && a.tq.pts[0]; if (o) { P.angle = Math.atan2(o[1] * T - P.y, o[0] * T - P.x); r3 && r3.recentre && r3.recentre(); } return; }
  if (a.k === 'Talk') { if (a.wk) { CV.isOpen() ? CV.close() : CV.openPed(a.wk, a.wi); return; } talkNpc === a.np ? closeTalk() : openTalk(a.np); return; }
  if (a.k === 'Drive') { enterCar(a.cr); return; }
  if (a.k === 'Jack') { carjack(a.tc); return; }
  if (a.rescue && RESCUE.use(a)) return;
  if (a.k === 'Exit') { exitCar(); return; }
  if (a.k === 'Tune') { TUNE.enter(); return; }
  if (a.k === 'Washing') return;
  if (a.k === 'Wash' || a.k === 'Respray') { WASH.start(a.k === 'Respray' ? 'spray' : 'wash'); return; }
  if (a.k === 'Trial') { startTrial(); return; }
  if (a.k === 'Open') { openCache(a.ca); return; }
  if(a.roadStop){
    if(!exploringEclipse()||roadStopNear()?.roadStop!==a.roadStop)return;
    const {id,door}=a.roadStop, [name,item,base,line]=roadStops[id];
    const favor=favorAt(id,P.stats.nq?.done), bonus=charter.storeBonus(P.stats,id,clock.day),count=base+(favor?1:0)+bonus;
    const visits=P.stats.roadVisits ||= {}, first=visits[id]==null;
    visits[id]=clock.day;
    pickupArc(item,door);
    give(item,count,P.x,P.y-22);
    if(first){gainXP(15);jlog(name+' · '+line,'ok')}
    toast((bonus?charter.marches[charter.stopRealm(id)].house+' · ':'')+(favor?.news||line)+'  +'+count+' '+ITEM_NAMES[item]+(first?' · +15 XP':''),4500);
    MAP.pins=null;save(true);return;
  }
  if(a.roadBoard){openJournal('tasks');return}
  if (a.k === 'Jobs') { jobsOpen ? closeJobs() : openJobs(a.qb); return; }
  if (a.k === 'Pet') { FAUNA.pet(a.an); return; }
  if (a.k === 'Land') { PK.fly(false); return; }
  if (a.k === 'Fortune') { LANF.draw(a.om); return; }
  if (a.k === 'Balloon') { BALLOON.board(); return; }
  if (a.k === 'Driving range') { GOLF.start(); return; }
  if (a.k === 'Sky Wheel') { WHEEL.board(); return; }
  if (a.k === 'Rampage') { RMPG.start(a.rq); return; }
  if (a.k === 'Dive') { WRECK.dive(a.wk); return; }
  if (a.k === 'Diving') return;
  if (a.k === 'Monorail' || a.k === 'Riding') { MONO.use(); return; }
  if (a.k === 'Hoops') { if (boss || trial || duel || raid) { toast('Not now. Finish the fight first.'); sfx('deny'); return; } HOOPS.start(a.hp); return; }
  if (a.k === 'Fly') { if (boss || trial || duel || raid || P.dead) { toast('Not now. Finish the fight first.'); sfx('deny'); return; } const fare = EMPIRE.owns('air') ? 0 : HELI_FARE; if ((P.inv.coin || 0) < fare) { toast(`A helicopter hire is $${HELI_FARE}.`); sfx('deny'); return; }
    if (PK.fly(true, true)) { P.inv.coin -= fare; P.stats.heli = (P.stats.heli || 0) + 1; banner('SKYLINE AIR', 'CLEARED FOR TAKE-OFF', 'Stick to steer · Jump to climb · Land to set down anywhere', 'level', 3000); if (P.stats.heli === 1) toast('🛩️ The helicopter climbs over buildings by itself. Tap Land wherever you like: the pilot flies it home.', 5200); save(); } return; }
  if (a.k === 'Grapple') { if (PK.grapple(a.gt)) { if (!SET.reduceMotion) camRecentre(); P.stats.zips = (P.stats.zips || 0) + 1; } return; }
  if (a.k === 'Zipping') { if (P.pk?.mode==='zip') PK.launch(true); return; }
  if (a.k === 'Leap') { PK.launch(true); return; } if (a.k === 'Gliding' || a.k === 'Climbing') return;
  if (a.k === 'Climb') { PK.start(a.b); return; }
  if (a.k === 'Academy' || a.k === 'Library' || a.k === 'Hospital' || a.k === 'Police') { CIVIC.open ? CIVIC.close() : CIVIC.show(a.hs.kind); return; }
  if (a.k === 'Guild') { jobsOpen ? closeJobs() : (openJobs({ x: a.hs.door.x, y: a.hs.door.y, guild: true }), sfx('door')); return; }
  if (a.k === 'Forge') { sfx('door'); toggleBag(true); setTab('craft'); return; }
  if (a.k === 'Shop' && cityFloor() && !boss) { if (WANTED.stars) { sfx('deny'); toast('The clerk sees the sirens and locks the doors. Lose the police first.'); return; } KON.enter(); return; }
  if (a.k === 'Shop') { const sn = npcs.find(n => n.shop); if (!sn) { toast('The shutters are down today.'); sfx('deny'); return; } if (talkNpc) { closeTalk(); return; } openTalk(sn, true); return; }
  if (a.k === 'Rest') { const c = 4 + FLOOR * 2; if (P.cd.inn > 0) { toast('You only just got up.'); sfx('deny'); return; } if ((P.inv.coin || 0) < c) { toast(`A room and a hot meal cost $${c}.`); sfx('deny'); return; } if (enemies.some(e => dist(e, P) < 110)) { toast('Not with foes this close.'); sfx('deny'); return; }
    P.inv.coin -= c; P.hp = P.maxHp; P.food = Math.max(P.food, 90); P.warm = 100; P.cd.inn = 60; LIFE.slept(); LIFE.hyg(60); flash = 0.25; sfx('rest'); banner('THE HOTEL', 'WELL RESTED', `−$${c} · full health, fed and warm`, 'level', 2600); jlog('Slept a while at the hotel.'); renderInv(); save(); return; }
  if (a.k === 'Chest') { chestOpen === a.ch ? closeChest() : openChest(a.ch); return; }
  if (a.k === 'Pick') { a.plot.g = 0; give(FLOOR === 2 ? 'pepper' : 'berry', 3, a.plot.x, a.plot.y - 8); burst(a.plot.x, a.plot.y - 6, '#62c274', 8, 30); sfx('craft'); save(); return; }
  if (a.k === 'Sleep') {
    if (clock.hollowAt) { toast('Something huge is stirring. You can’t sleep tonight.'); sfx('deny'); return; }
    if (enemies.some(e => dist(e, P) < 110)) { toast('Not safe to sleep: foes are close.'); sfx('deny'); return; }
    if (sleeping) return; sleeping = true; $('#sleepfx').classList.add('on'); sfx('ui'); // the screen goes dark, then it is morning
    setTimeout(() => { sleeping = false; $('#sleepfx').classList.remove('on'); if (P.dead || boss) return;
      enemies = []; if(clock.t>=sunrise(clock.lightSeason))updateClock((1-clock.t)*dayLength()+.001);
      clock.t=sunrise(seasonOf(clock.day))+.01; clock.night=false;updateClock(0);
      P.hp = P.maxHp; P.warm = 100; P.rested = 150; LIFE.slept(); const cosy = Math.min(6, new Set(walls.filter(w => !w.gone && DECOR.has(w.piece) && Math.hypot(w.x - a.hb.x, w.y - a.hb.y) < 90).map(w => w.piece)).size); // each different decoration near the bed makes the rest go further
      P.stats.restXP = 60 + P.lvl * 20 + cosy * 20; sfx('quest'); music('day'); banner('DAY ' + clock.day, 'GOOD MORNING', cosy ? `Fully healed · well rested · cosy home ×${cosy}: more bonus XP` : 'Fully healed · well rested: +50% XP for a while', 'level', 2600); save(); }, 900);
    return;
  }
  if (a.k === 'Cook all') { const n = (P.inv.meat || 0) + (P.inv.fish || 0); P.inv.cooked = (P.inv.cooked || 0) + (P.inv.meat || 0); P.inv.cfish = (P.inv.cfish || 0) + (P.inv.fish || 0); P.inv.meat = 0; P.inv.fish = 0; P.stats.cooked += n; skillUp('cook', n); a.fz.hot = 3; sfx('craft'); burst(a.fz.x, a.fz.y - 8, '#ffb347', 10, 30, 0.5, -30); float(a.fz.x, a.fz.y - 22, `+${n} cooked`, '#ffb347'); renderInv(); checkFeats(); save(); return; }
  if (a.k === 'Smelt') { P.inv.stone -= 4; P.inv.wood -= 1; a.fz.hot = 3; sfx('craft'); burst(a.fz.x, a.fz.y - 8, '#ffb347', 10, 30, 0.5, -30); give('iron', 1, a.fz.x, a.fz.y - 14); renderInv(); save(); return; }
  if (a.k === 'Write') { for (const k in keys) keys[k] = false; const t = prompt('What should the sign say? (up to 28 letters)', a.sg.text || ''); if (t !== null) { a.sg.text = t.trim().slice(0, 28); sfx('ui'); save(); } return; }
  if (a.k === 'Ascend') { travel(FLOOR + 1); return; }
  if (a.k === 'Descend') { travel(FLOOR - 1); return; }
  if (a.k === 'Gate') { openGate(); return; }
  if (a.k === 'Sealed') { toast('The Ascent Gate is sealed. Drive back the Hollow to open it.'); sfx('deny'); return; }
  if (a.k === 'Cook') {
    craft(P.inv.meat>0?'roastmeat':'grillfish');
    burst(a.fire.x,a.fire.y-6,'#ffb347',6,25);
    return;
  }
  if (a.k === 'Feed') {
    P.inv.wood--; const was = a.fire.fuel; a.fire.fuel = Math.min(100, a.fire.fuel + 25); P.stats.fed++; sfx('build');
    burst(a.fire.x, a.fire.y - 4, '#ffb347', 10, 35, 0.5, -40); float(a.fire.x, a.fire.y - 14, was ? 'Fire fed' : 'Relit!', '#ffb347'); renderInv(); checkFeats(); return;
  }
  if (EAT_ORDER.some(eatItem)) return;
  { toast(FLOOR === 2 ? 'Nothing to eat. Hit ember bushes for emberberries or hunt boars.' : 'Nothing to eat. Hit bushes for frostberries or hunt hares.'); sfx('deny'); }
  renderInv();
}

// what each food does: [food, hp, colour, warmth]; the use button eats the best one you have
const FOOD = { tonic: [0, 50, '#ff8a8a'], cfish: [40, 10, '#ffb347'], fish: [5, -3, '#8fb8ff'], cooked: [32, 6, '#ffb347'], pepper: [18, 4, '#ff8a3a', 10], berry: [14, 3, '#a9b6ff'], gel: [8, 0, '#5fd6c4'], meat: [6, -3, '#e8738a'] };
function quaff() { // the tonic quick slot: H on a keyboard, RT on a controller, the red flask by the Eat button
  if (P.dead || P.art) return;
  if (!(P.inv.tonic > 0)) { toast('No red tonics. Pell and Nettle sell them.'); sfx('deny'); return; }
  if (P.cd.tonic > 0) { sfx('deny'); return; }
  if (P.hp >= P.maxHp) { toast('You are already at full health.'); sfx('deny'); return; }
  eatItem('tonic'); P.cd.tonic = 2; renderInv(); save();
}
function perk(k) { return !!((P.stats.civic || {}).perks || {})[k]; } // classes passed at the Academy (js/civic.js)
const EAT_ORDER = ['cfish', 'cooked', 'pepper', 'berry', 'gel', 'meat'];
const USE_ICON = { Hoops: '🏀', Balloon: '🎈', 'Driving range': '⛳', 'Sky Wheel': '🎡', Rampage: '💀', Land: '🛬', Fortune: '🎋', Dive: '🤿', Diving: '🤿', Monorail: '🚝', Riding: '🚝', 'Work a shift': '☕', Home: '🏠', 'Buy home': '🏠', Wardrobe: '👕', Laptop: '💻', Relax: '🛋', 'Watch TV': '📺', Fridge: '🍛', Trophies: '💠', 'Board train': '🚇', 'Tap in': '🚇', Gates: '🚇', 'Vault gate': '🏃', Wait: '⏱', Upstairs: '🚪', Vending: '🥤', 'Tip $1': '🎸', 'Line map': '🗺', 'Get in': '🌸', 'Get out': '🌸', Board: '🚌', 'Bus stop': '🔔', ATM: '🏧', Leave: '🚪', Browse: '🛒', Checkout: '🏪', Rob: '🔫', Robbing: '💰', Drink: '🥤', Sit: '🪑', Stand: '🧍', Metro: '🚇', Order: '🍜', Spray: '🎨', 'Grab cash': '💰', 'Open chest': '🗝', 'Time trial': '⏱', Eat: '🍖', Talk: '💬', Ring: '🔔', 'Reel!': '🎣', 'Wait…': '🎣', Fish: '🎣', Trial: '⚔', Open: '🗝', Jobs: '📋', Guild: '📋', Forge: '⚒', Shop: '🛒', Rest: '🛏', Chest: '📦', Pick: '🌱', Sleep: '💤', 'Cook all': '🍳', Cook: '🍳', Smelt: '🔥', Feed: '🔥', Write: '✎', Ascend: '⛩', Descend: '⛩', Gate: '⛩', Sealed: '🔒' };
function eatItem(k) {
  if (!FOOD[k] || !(P.inv[k] > 0) || P.dead) return false;
  const [food0, hp0, col, warm] = FOOD[k], kk = (k === 'tonic' ? (perk('aid') ? 1.3 : 1) : perk('cook') ? 1.3 : 1) * (P.stats.lostForest?.keepsake === 'book' ? 1.15 : 1), food = food0 > 0 ? Math.round(food0 * kk) : food0, hp = hp0 > 0 ? Math.round(hp0 * kk) : hp0; P.inv[k]--;
  P.food = Math.min(100, P.food + food); P.hp = clamp(P.hp + hp, 1, P.maxHp); if (warm) P.warm = Math.min(100, P.warm + warm);
  float(P.x, P.y - 20, k === 'tonic' ? '+50 HP' : k === 'meat' || k === 'fish' ? `raw... +${food} food` : `+${food} food${warm ? ' · warm' : ''}`, col); sfx('eat'); if (k === 'tonic') burst(P.x, P.y - 12, '#ff8a8a', 12, 40, 0.6, -30);
  if (k === 'cooked') { P.stats.ateCooked++; checkQuest(); }
  renderInv(); return true;
}

/* ---------- crafting and building ---------- */
function atCookingFire(){return nearest('fire',P.x,P.y,26)?.fuel>0}
// Recipe prices are static. The HUD checks them four times per second.
const materialCosts=new Map(RECIPES.map(r=>[r,Object.entries(r.cost)]));
function canCraft(r) {
  const cost=materialCosts.get(r);
  for(let i=0;i<cost.length;i++){
    if((P.inv[cost[i][0]]||0)<cost[i][1])return false;
  }
  return !r.once?.() && (!r.need || r.need());
}
// Packed items travel with the save. World arrays still hold only placed objects.
const kitIds=['fire','bed','wall','bandage'];
const packed=id=>P.stats.campKit?.[id] || 0;
const kitName=id=>RECIPES.find(r=>r.id===id).name;
function pack(id,n=1){
  (P.stats.campKit ||= {})[id]=packed(id)+n;
}
function craft(id,count=1) {
  const r = RECIPES.find(r => r.id === id);
  if(!r || !fieldRecipes().includes(r) || !canCraft(r)){sfx('deny');return;}
  // A stack needs just one inventory redraw and save.
  const cost=materialCosts.get(r);
  const qty=r.once?1:Math.min(clamp(Math.floor(count)||1,1,5),...cost.map(([k,v])=>Math.floor(P.inv[k]/v)));
  for(const [k,v] of cost)P.inv[k]-=v*qty;
  if(r.kit){
    pack(r.kit,qty);
    if(id==='fire')P.stats.fires+=qty;
    toast(r.name+' stored · Backpack ×'+packed(r.kit));
  }
  if(r.section==='armour'){
    (P.stats.armour??={})[id]=true;
    craftFilter='armour';craftSel=id;
    toast(r.name+' made · Equip when ready');
  }
  if (id === 'pick') { P.pick = true; toast('Stone Pick made. Iron is in the grey crags.'); }
  let extra=0;
  if(r.cooking){
    P.stats.cooked=(P.stats.cooked||0)+qty;
    for(let i=0;i<qty;i++){
      skillUp('cook');
      if(skillLuck('cook'))extra++;
    }
  }
  if(r.output)give(r.output[0],qty*r.output[1]+extra,P.x,P.y-14);
  if(extra)toast('Extra portions · '+extra);
  if (id === 'rod') { P.inv.rod = 1; toast('Fishing rod made. Stand still by the water and press Use.'); }
  if (id === 'blade2') { P.blade = 2; toast('Spark Blade forged.'); }
  if (id === 'blade3') { P.blade = 3; toast('Iron Blade forged.'); }
  if (id === 'cloak') { P.cloak = true; toast('Storm Cloak woven.'); }
  if (id === 'plate') { P.plate = true; P.maxHp += 30; P.hp = Math.min(P.maxHp, P.hp + 30); toast('Cinderplate forged: +30 max HP, and burning ground can’t touch you.'); }
  if (id === 'blade5') { P.blade = 5; toast('Emberbrand: a blade of living flame.'); flash = 0.4; burst(P.x, P.y - 12, '#ff6a2b', 24, 70, 0.7, -20); }
  if (id.startsWith('hone')) { P.stats.hone = +id[4]; toast(`Edge honed: +${P.stats.hone} sword damage.`); burst(P.x, P.y - 12, '#e8f3ff', 16, 60, 0.6, -20); flash = 0.2; }
  if (id === 'blade4') { P.blade = 4; toast('Stormglass Blade: the storm answers you now.'); flash = 0.4; sfx('storm'); }
  if (P.stats.recipe === id) { delete P.stats.recipe; toast(r.name + ' · plan complete'); }
  SK?.gain('craft',8*qty);
  gainXP(4*qty);
  sfx('craft');
  renderInv(); renderBag(); checkQuest(); checkFeats(); save();
}
// Tidewood pines: the same trees, drowned. Bluer, darker, hung with moss
const ITEM_TIER = { iron: 2, cooked: 2, fish: 2, cfish: 2, pepper: 2, hide: 2, essence: 3, ember: 3, tonic: 3, rod: 3, coin: 3, cinder: 4, antler: 5, lantern: 5 }; // 1 grey, 2 green, 3 blue, 4 purple, 5 gold
// Avoid synchronous PNG readbacks for unopened panels. Preserve explicit
// overrides (weapon SVGs, pets, etc.) even before the first lookup.
function deferIcon(table,key,paint){
  let url;
  Object.defineProperty(table,key,{enumerable:true,configurable:true,
    get(){return url ??= paint().toDataURL()},set(value){url=value}});
}
const ICON_URL = {};
for (const k of ITEMS) deferIcon(ICON_URL,k,()=>icon(k));
ICON_URL.coin = 'data:image/svg+xml,' + encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'><rect x='2.5' y='8' width='27' height='16' rx='3.5' fill='#23a58e' stroke='#c9fff3' stroke-width='1.6'/><circle cx='16' cy='16' r='5.2' fill='#137462'/><path d='M18 13.6c-.5-.7-1.3-1-2.1-1-1.2 0-2 .6-2 1.5 0 2 4.3 1.1 4.3 3.3 0 .9-.9 1.6-2.2 1.6-1 0-1.8-.4-2.3-1.1M16 11.5v9' stroke='#eafff9' stroke-width='1.3' fill='none' stroke-linecap='round'/></svg>"); // cash: a teal note, not a gold coin
function renderInv() {
  const have = ITEMS.filter(k => P.inv[k] > 0);
  const inv=$('#inv');
  if(have.length>3)inv.dataset.more='+'+(have.length-3);
  else delete inv.dataset.more;
  inv.innerHTML = have.map(k => `<span class="slot ${k === 'lantern' ? 'gold' : ''}"><img src="${ICON_URL[k]}" alt="${ITEM_NAMES[k]}"><b>${P.inv[k]}</b></span>`).join('');
}

/* ---------- build mode: tile-snapped pieces you place in front of you ---------- */
const PIECES = [
  { k: 'floor', name: 'Floor', cost: { wood: 1 } }, { k: 'wall', name: 'Wall', cost: { wood: 2 } }, { k: 'door', name: 'Door', cost: { wood: 3 } },
  { k: 'window', name: 'Window', cost: { wood: 2, stone: 1 } }, { k: 'sfloor', name: 'Slab', cost: { stone: 1 } }, { k: 'swall', name: 'Stone', cost: { stone: 2 } },
  { k: 'torch', name: 'Torch', cost: { wood: 2 } }, { k: 'table', name: 'Table', cost: { wood: 3 } },
  { k: 'bench', name: 'Bench', cost: { wood: 4, stone: 2 } }, { k: 'chest', name: 'Chest', cost: { wood: 4 }, bench: true }, { k: 'plot', name: 'Plot', cost: { wood: 1, berry: 1 } }, { k: 'path', name: 'Path', cost: { stone: 1 } }, { k: 'fence', name: 'Fence', cost: { wood: 1 } },
  { k: 'hbed', name: 'Bed', cost: { wood: 4, hide: 2 }, bench: true }, { k: 'chair', name: 'Chair', cost: { wood: 2 } }, { k: 'lamp', name: 'Lantern', cost: { stone: 2, essence: 1 }, bench: true },
  { k: 'sign', name: 'Sign', cost: { wood: 1 } }, { k: 'fgate', name: 'Gate', cost: { wood: 2 } }, { k: 'bridge', name: 'Bridge', cost: { wood: 2 } }, { k: 'furnace', name: 'Furnace', cost: { stone: 8 }, bench: true }, { k: 'plant', name: 'Plant', cost: { wood: 1, berry: 2 } }, { k: 'shelf', name: 'Shelf', cost: { wood: 4 } },
  { k: 'banner', name: 'Banner', cost: { wood: 1, hide: 1 }, need: () => (P.stats.jobsDone || 0) >= 3, lock: 'finish 3 jobs' }, { k: 'pelt', name: 'Wolf pelt', cost: { wood: 1, hide: 3 }, need: () => P.stats.wolves >= 3, lock: 'hunt 3 wolves' },
  { k: 'trophyH', name: 'Hollow mask', cost: { stone: 2, essence: 1 }, need: () => P.bossKills >= 1, lock: 'beat the Hollow' }, { k: 'trophyS', name: 'Stag skull', cost: { wood: 2, cinder: 1 }, need: () => P.stats.stags >= 1, lock: 'beat the Stag' },
  { k: 'statue', name: 'Gold statue', cost: { stone: 6, iron: 2 }, need: () => (P.stats.jobsDone || 0) >= 10, lock: 'finish 10 jobs' },
  { k: 'remove', name: 'Remove', cost: {} },
];
const GROUPS = [['walls', 'Build', ['floor', 'wall', 'door', 'window', 'sfloor', 'swall']], ['home', 'Home', ['torch', 'lamp', 'table', 'chair', 'hbed', 'chest']], ['yard', 'Yard', ['bench', 'furnace', 'plot', 'path', 'bridge', 'fence', 'fgate', 'sign']], ['decor', 'Decor', ['plant', 'shelf', 'banner', 'pelt', 'trophyH', 'trophyS', 'statue']]];
const DECOR = new Set(['plant', 'shelf', 'banner', 'pelt', 'trophyH', 'trophyS', 'statue']);
const groupOf = k => (GROUPS.find(g => g[2].includes(k)) || [])[0];
let kitPlan=null, targetTile=null;
function campReady(){
  return !P.dead && !G3.indoor && !P.car && !P.riding && !P.swim && !P.pk && !traveling &&
    !BUS.riding && !CAB.riding && !MONO.riding && !BALLOON.riding && !WHEEL.riding;
}
function beginKit(id){
  if(onForestPath())return toast('Place your kit after entering Aetheris.');
  if(!campReady())return toast('Stand outdoors on foot to place your kit.');
  toggleBag(false);phoneBack=false;
  kitPlan=id;toggleBuild(true);
}
function campTarget(t){
  const no=msg=>{buildWhy=msg;return null};
  if(!campReady() || !packed(kitPlan))return no('Stand outdoors on foot');
  if(boss)return no('Boss fight');
  if(t.tx<0 || t.ty<0 || t.tx>=N || t.ty>=N || Math.hypot(t.x-P.x,t.y-P.y)>REACH)return no('Move closer');
  if(Math.hypot(t.x-P.x,t.y-P.y)<12)return no('Move off this spot');
  if(world.road[t.ty*N+t.tx]===3)return no('Keep the road clear');
  if(solidTile(world.tileAt(t.x,t.y)))return no('Choose dry ground');
  if(blocked(t.x,t.y,6) || bodyAt(t.x,t.y,6))return no('Occupied');
  const other=pieceAt(t.tx,t.ty);
  if((other && (other.type!=='plank'||['plot','bridge'].includes(other.piece))) ||
     (bed && !bed.gone && Math.hypot(bed.x-t.x,bed.y-t.y)<14))return no('Occupied');
  if(kitPlan==='wall' && walls.length>=400)return no('Remove a piece first');
  return t;
}
function confirmKit(){
  if(!kitPlan || overlayOpen())return;
  const t=buildOk(),id=kitPlan;
  if(!t){toast(buildWhy);sfx('deny');return;}
  const {x,y}=t;
  if(id==='fire'){
    const f={x,y,type:'fire',r:5,solid:true,fuel:100};
    if(fires.length>=4){const old=fires.shift();old.gone=true;old.solid=false;}
    fires.push(f);world.add(f);
  }else if(id==='bed'){
    if(bed && !bed.gone){bed.gone=true;pack('bed');}
    bed={x,y,type:'bed',solid:false,r:0};world.add(bed);
  }else{
    mkPiece(x,y,'wall').pop=.2;P.stats.walls++;
  }
  pack(id,-1);toggleBuild(false);sfx('build');
  toast(kitName(id)+' placed');renderInv();checkQuest();checkFeats();save();
}
function selectGround(x,y){
  aimC={x,y};targetTile=null;
  if(kitPlan){
    targetTile=buildTile();aimC=null;
  }else {paint(true);aimC=null;}
}
let buildOn = false, buildPiece = 'wall', buildGroup = 'walls';
let aimC = null, aimAt = 0, painting = false, lastPaint = '', lastTouch = 0, buildWhy = ''; const viewO = { x: 0, y: 0 }, REACH = 112;
let trailTile = null, trailAt = null, trailQ = null;
const buildTile = () => { // the tile under the cursor or finger if there is one, else the tile you face
  if (targetTile) return targetTile;
  if (trailTile) return trailTile;
  if (aimC) { const [ax, ay] = r3 ? r3.pick(aimC.x, aimC.y) : [P.x, P.y], tx = Math.floor(ax / T), ty = Math.floor(ay / T); return { tx, ty, x: tx * T + 8, y: ty * T + 12, aimed: true }; }
  const tx = Math.floor((P.x + Math.cos(P.angle) * 16) / T), ty = Math.floor((P.y - 4 + Math.sin(P.angle) * 16) / T); return { tx, ty, x: tx * T + 8, y: ty * T + 12 }; };
const kindOf = k => k === 'floor' || k === 'sfloor' || k === 'plot' || k === 'path' || k === 'bridge' ? 'plank' : DECOR.has(k) || k === 'fence' || k === 'fgate' || k === 'sign' || k === 'furnace' || k === 'hbed' || k === 'chair' || k === 'lamp' || k === 'torch' || k === 'table' || k === 'bench' || k === 'chest' ? 'furn' : 'wall'; // floors lie flat, furniture stands on them, walls close rooms
const pieceAt = (tx, ty) => { const a = walls.filter(w => !w.gone && Math.floor(w.x / T) === tx && Math.floor(w.y / T) === ty); return a.find(w => w.type !== 'plank') || a[0]; };
function buildOk() { // the tile if the piece can go there; if not, buildWhy says why
  const t = buildTile(), no = why => { buildWhy = why; return null; }; buildWhy = '';
  if(kitPlan)return campTarget(t);
  const have=pieceAt(t.tx,t.ty);
  if (t.aimed && Math.hypot(t.x - P.x, t.y - 8 - P.y) > REACH) return no('Too far');
  if (buildPiece === 'remove') return !have ? no('Nothing to remove') : have.piece === 'bridge' && solidTile(world.tileAt(P.x, P.y)) ? no('You are standing on it') : t; // no pulling up a bridge while you stand out on it
  if (boss) return no('Not during a boss fight');
  if (have && !(kindOf(buildPiece) === 'furn' && have.type === 'plank' && have.piece !== 'plot' && have.piece !== 'bridge' && !(buildPiece === 'fence' && have.piece !== 'path'))) return no((have.piece || 'wall') === buildPiece ? ' ' : 'Occupied');
  const wet = solidTile(world.tileAt(t.x, t.y)), land = (a, b) => !solidTile(world.tileAt(t.x + a * T, t.y + b * T)) || bridgeSet.has((t.tx + a) + ',' + (t.ty + b));
  if (buildPiece === 'bridge') { if (!wet) return no('Bridges go on water'); if (!(land(1, 0) || land(-1, 0) || land(0, 1) || land(0, -1))) return no('Start from the shore'); } // bridges start from a bank and reach out over water
  else if (wet && !bridgeSet.has(t.tx + ',' + t.ty)) return no('Can’t build on water');
  const pc = PIECES.find(p => p.k === buildPiece); if (pc.need && !pc.need()) return no('Locked: ' + pc.lock);
  const short = Object.entries(pc.cost).find(([k, v]) => (P.inv[k] || 0) < v); if (short) return no(`Need ${short[1]} ${ITEM_NAMES[short[0]].toLowerCase()}`);
  if (pc.bench && !benchNear()) return no('Needs a workbench nearby');
  let clash = false; nearObjects(t.x, t.y, 20, o => { if (!o.gone && !o.down && (o.solid || o.type === 'bed' || o.type === 'vent') && Math.abs(o.x - t.x) < 9 && Math.abs(o.y - t.y) < 9) clash = true; });
  if (clash) return no('Something is in the way');
  if (buildPiece !== 'floor' && Math.abs(P.x - t.x) < 9 && Math.abs(P.y - t.y) < 8) return no('You are standing here');
  return t;
}
function paint(first) { // place on the aimed tile; while dragging, once per new tile and without the error buzz
  const t = buildTile(), key = t.tx + ',' + t.ty + buildPiece; if (key === lastPaint && !first) return; lastPaint = key;
  if (buildOk()) buildPlace(); else if (first) sfx('deny');
}
const worldPt = e => started && !P.dead && !overlayOpen() && !e.target.closest('button,#eats,#metro,#buildbar,#mini,#chestbox,#jobbox,#quest,#chat,input,#hotbar');
addEventListener('mousemove', e => { if (kitPlan || !buildOn || performance.now() - lastTouch < 900) return; if (worldPt(e)) { aimC = { x: e.clientX, y: e.clientY }; aimAt = performance.now(); } if (painting && (e.buttons & 1)) paint(); });
addEventListener('mousedown', e => { if (!buildOn || e.button !== 0 || performance.now() - lastTouch < 900 || !worldPt(e)) return; if(kitPlan){selectGround(e.clientX,e.clientY);return;} aimC = { x: e.clientX, y: e.clientY }; aimAt = performance.now(); painting = true; paint(true); });
addEventListener('mouseup', () => { painting = false; });
addEventListener('mousedown', e => { if (buildOn || e.button !== 0 || ptrLocked() || performance.now() - lastTouch < 900 || !worldPt(e) || e.target.closest('#pmenu,#talk,#chatbar,#party')) return; tapPerson(e.clientX, e.clientY); });
const homeBed = () => walls.find(w => w.piece === 'hbed' && !w.gone) || (bed && !bed.gone ? bed : null); // where you wake: a built bed first, then the bedroll
const benchNear = () => walls.some(w => w.piece === 'bench' && !w.gone && Math.hypot(w.x - P.x, w.y - P.y) < 96); // some pieces need a workbench close by
function mkPiece(x, y, piece) { roomsDirty = true; const w = { x, y, type: kindOf(piece), piece, r: piece === 'torch' ? 4 : 7, solid: kindOf(piece) !== 'plank' }; walls.push(w); world.add(w); return w; }
function buildPlace() {
  const t = buildOk(); if (!t) { sfx('deny'); return; }
  if (buildPiece === 'remove') {
    const w = pieceAt(t.tx, t.ty), pc = PIECES.find(p => p.k === (w.piece || 'wall')); w.gone = true; w.solid = false;
    for (const [k, v] of Object.entries(pc.cost)) give(k, v, w.x, w.y - 8); for (const [k, v] of Object.entries(w.inv || {})) give(k, v, w.x, w.y - 8); if (chestOpen === w) closeChest(); sfx('chop'); burst(w.x, w.y - 6, '#a5754c', 8, 30);
  } else {
    const pc = PIECES.find(p => p.k === buildPiece), free = skillLuck('build'); if (free) float(t.x, t.y - 26, 'Free piece!', '#8fd3ff'); else for (const [k, v] of Object.entries(pc.cost)) P.inv[k] -= v; skillUp('build');
    mkPiece(t.x, t.y, buildPiece).pop = 0.2; P.stats.walls++; sfx('build'); burst(t.x, t.y - 2, '#d8c8a8', 7, 34, 0.35); burst(t.x, t.y - 6, '#a5754c', 5, 25); rings.push({ x: t.x, y: t.y - 4, life: 0.25, max: 0.25, r: 13, col: '#e8dcc0' }); shake(0.05);
    if (walls.filter(w => !w.gone).length > 400) walls.find(w => !w.gone).gone = true;
  }
  walls.splice(0, walls.length, ...walls.filter(w => !w.gone)); roomsDirty = true; renderInv(); renderBuild(); checkFeats(); save();
}
function setPiece(k) { buildPiece = k; sfx('ui'); renderBuild(); }
function toggleBuild(on = !buildOn) { if(on&&onForestPath()){toast('Building unlocks after admission.');return;} buildOn = on;
  if(!on){kitPlan=kitMessage=kitButton=null;}
  targetTile=trailAt=trailQ=trailTile=null;
  document.body.classList.toggle('kitPlan',!!kitPlan);
  aimC = null; painting = false; document.body.classList.toggle('building', on); $('#bAtk').setAttribute('aria-label', on ? 'Place piece' : 'Attack'); renderPhone(); sfx('ui'); renderBuild(); if (on && !kitPlan) toast(matchMedia('(pointer: coarse)').matches ? 'Build mode: walk freely. The piece floats in front of you. Press ✚ to place, hold it and walk to lay a row, or tap the ground.' : 'Build mode: walk freely. Space places in front of you, or click the ground. Hold to lay a row. Right-drag turns the view.', 4200); }
function renderBuild() { // three groups of pieces, with Remove always at the end
  if(kitPlan){
    $('#buildbar').innerHTML=`<div class="kitHeading">${img(kitPlan)}<div><b>${kitName(kitPlan)} ×${packed(kitPlan)}</b>
      <span id="kitHint" role="status"></span></div><button data-done="1">Cancel</button></div>
      <div class="kitActions"><button data-face="1">In front</button><button data-setkit="1">Place here</button></div>`;
    kitMessage=$('#kitHint');kitButton=$('[data-setkit]');kitHint();return;
  }
  const btn = (p, i) => { const locked = p.need && !p.need(), ok = !locked && Object.entries(p.cost).every(([k, v]) => (P.inv[k] || 0) >= v);
    return `<button data-piece="${p.k}" class="${p.k === buildPiece ? 'on' : ''} ${ok ? '' : 'short'}"><img src="${PIECE_URL[p.k]}" alt=""><b>${p.name}</b><small>${locked ? '<i>🔒 ' + p.lock + '</i>' : p.bench && !benchNear() ? '<i>needs bench</i>' : Object.entries(p.cost).map(([k, v]) => (P.inv[k] || 0) + '/' + v + ' ' + ITEM_NAMES[k].toLowerCase()).join(' + ') || 'get it back'}</small><em>${p.k === 'remove' ? 'X' : i + 1}</em></button>`; };
  const list = GROUPS.find(g => g[0] === buildGroup)[2].map(k => PIECES.find(p => p.k === k));
  const previous = $('#buildbar .brow'), offset = previous?.scrollLeft || 0;
  $('#buildbar').innerHTML = `<div class="bgroups">${GROUPS.map(g => `<button data-group="${g[0]}" class="${g[0] === buildGroup ? 'on' : ''}">${g[1]}</button>`).join('')}<span>R: next</span><button data-done="1">Done ✓</button></div><div class="brow">${list.map(btn).join('')}${btn(PIECES.find(p => p.k === 'remove'))}</div>`;
  const scroller = $('#buildbar .brow'), selected = scroller.querySelector('.on');
  scroller.scrollLeft = offset;
  if (selected && (selected.offsetLeft < offset || selected.offsetLeft + selected.offsetWidth > offset + scroller.clientWidth)) {
    scroller.scrollLeft = selected.offsetLeft - (scroller.clientWidth - selected.offsetWidth)/2;
  }
}
function setGroup(g) { buildGroup = g; setPiece(GROUPS.find(x => x[0] === g)[2][0]); }
let kitMessage,kitButton;
function kitHint(ok=buildOk()){
  const hint=ok?(kitPlan==='fire' && fires.length>=4?'Replaces oldest fire':kitPlan==='bed' && bed && !bed.gone?'Old bedroll returns to bag':targetTile?'Spot selected · drag to look':'Tap the ground to aim'):buildWhy;
  const node=kitMessage;
  if(node.textContent!==hint)node.textContent=hint;
  const btn=kitButton;
  if(btn.disabled===!!ok)btn.disabled=!ok;
}
$('#buildbar').addEventListener('click', e => {
  if(kitPlan && e.target.closest('[data-face]')){targetTile=null;kitHint();return;}
  if(e.target.closest('[data-setkit]')){confirmKit();return;}
 if (e.target.closest('[data-done]')) { toggleBuild(false); return; } const g = e.target.closest('[data-group]'); if (g) { setGroup(g.dataset.group); return; } const b = e.target.closest('[data-piece]'); if (b) setPiece(b.dataset.piece); });
/* chests: tap a stack to move it between your bag and the chest */
let chestOpen = null, sleeping = false, transfer = 'all';
function closeChest() { chestOpen = null; $('#chestbox').classList.remove('open'); }
function openChest(w) { transfer = 'all'; $('#transferNote').textContent = ''; chestOpen = w; w.inv = w.inv || {}; renderChest(); $('#chestbox').classList.add('open'); sfx('ui'); }
function renderChest() {
  if (!chestOpen) return;
  $('#transfer').innerHTML = selectors('transfer',transfer,[['one','One'],['half','Half'],['all','Stack']]);
  $('#chestbox [data-stack="store"]').disabled = !ITEMS.some(k=>chestOpen.inv[k]>0 && P.inv[k]>0 && !P.stats.fieldNotes?.stars?.[k]);
  $('#chestbox [data-stack="take"]').disabled = !ITEMS.some(k=>chestOpen.inv[k]>0);
  const row = (inv, act) => ITEMS.filter(k => inv[k] > 0).map(k => `<button class="slot" data-${act}="${k}"><img src="${ICON_URL[k]}" alt=""><span>${ITEM_NAMES[k]}</span><b>${inv[k]}</b></button>`).join('');
  $('#chestIn').innerHTML = row(chestOpen.inv, 'take') || '<i>Empty. Tap something in your bag to store it.</i>';
  $('#chestBag').innerHTML = row(P.inv, 'store') || '<i>Your bag is empty.</i>';
}
$('#chestbox').addEventListener('click', e => {
  if (e.target.closest('#chestClose')) { closeChest(); sfx('ui'); return; }
  if (!chestOpen) return;
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.view === 'transfer') { transfer = d.value; renderChest(); return; }
  const take = !!d.take || d.stack === 'take', from = take ? chestOpen.inv : P.inv, to = take ? P.inv : chestOpen.inv;
  const keys = d.stack ? ITEMS.filter(k=>take || (to[k]>0 && !P.stats.fieldNotes?.stars?.[k])) : [d.take || d.store];
  let moved = 0;
  for (const k of keys) {
    if (!(from[k]>0)) continue;
    const count = d.stack || transfer==='all' ? from[k] : transfer==='one' ? 1 : Math.ceil(from[k]/2);
    to[k] = (to[k] || 0) + count; from[k] -= count; moved += count;
  }
  if (!moved) return;
  $('#transferNote').textContent = (take ? 'Took ' : 'Stored ') + moved + (d.stack ? ' total' : ' × ' + ITEM_NAMES[keys[0]]);
  sfx('craft'); renderChest(); renderInv(); if (buildOn) renderBuild(); save();
});
/* ---------- the trial ground: a ring of standing stones. Wake the altar and four waves come, the last led by a warden. Nobody leaves the ring until it is over ---------- */
const TRIALS = { 1: { name: 'The Barrow', boss: ['shade', 'The Barrow Keeper', 70], waves: [[['slime', 5]], [['wolf', 3], ['slime', 2]], [['shade', 3], ['wolf', 2]]] },
  5: { name: 'The Herald', boss: ['shade', 'The Lattice’s Herald', 320], waves: [[['shade', 5]], [['wolf', 3], ['shade', 2]], [['boar', 3], ['shade', 3]]] },
  4: { name: 'The Prism', boss: ['shade', 'The First Sentinel', 220], waves: [[['shade', 4]], [['wolf', 3], ['slime', 2]], [['boar', 2], ['shade', 3]]] },
  3: { name: 'The Sump', boss: ['wolf', 'The Sump Mother', 150], waves: [[['slime', 5]], [['wolf', 3], ['slime', 2]], [['boar', 2], ['shade', 3]]] },
  2: { name: 'The Kiln', boss: ['boar', 'The Kiln Tyrant', 110], waves: [[['ember', 4]], [['boar', 2], ['ember', 2]], [['shade', 3], ['boar', 2]]] } };
/* ---------- camp raids: now and then a pack comes for the camp at midday. Everyone nearby fights; everyone is paid ---------- */
let raid = null;
const RAIDS = { 5: [[['shade', 4]], [['wolf', 3], ['shade', 2]], [['boar', 2], ['shade', 4]]], 4: [[['shade', 4]], [['wolf', 3], ['slime', 2]], [['boar', 2], ['shade', 3]]], 3: [[['slime', 5]], [['wolf', 3], ['slime', 2]], [['boar', 2], ['shade', 3]]], 1: [[['slime', 4]], [['wolf', 3], ['slime', 2]], [['wolf', 3], ['shade', 2]]], 2: [[['ember', 4]], [['boar', 2], ['ember', 2]], [['boar', 3], ['shade', 2]]] };
const raidAt = () => gateAt() || world.spawn;
function raidSpawn(list) {
  const c = raidAt(), a0 = rand(0, 6.28); let i = 0;
  for (const [kind, k] of list) for (let j = 0; j < k; j++) { const a = a0 + (i++) * 0.35, d = rand(120, 150), x = c.x + Math.cos(a) * d, y = c.y + 20 + Math.sin(a) * d * 0.8; if (solidTile(world.tileAt(x, y)) || warded({x,y})) continue; const e = mkEnemy(kind, x, y, true); e.raid = true; e.fade = kind === 'shade' ? 0 : 1; enemies.push(e); burst(x, y - 6, '#ff6b7a', 8, 30, 0.5, -20); }
}
function startRaid() {
  if (raid || boss || trial || clock.hollowAt || !started) return;
  raid = { wave: 0, wait: 5, start: time, kills: 0 }; if (cityFloor()) { STK.shock('HOLO', 0.16, 'Gate break west of the city. Hollow Labs jumps on the news.'); FEED.event('gate'); } if (cityFloor()) banner('GATE BREAK', 'MONSTERS AT THE GATE', 'Hold them at the Gate west of the city before they reach the streets', 'warn', 3600); else banner('WORLD EVENT', 'GATE BREAK', 'Get to the Gate and hold the line', 'warn', 3600); sfx('slamWarn'); shake(0.3);
  chat('', cityFloor() ? 'A Gate break! Monsters are spilling out west of the city.' : 'A Gate break! A pack is spilling out into the wilds.', 'sys'); setTimeout(() => botSay(pick(bots), pick(['to the Gate!', 'they are coming, swords out', 'hold the fire!'])), 1200);
}
function endRaid(won) {
  const r = raid; raid = null; enemies = enemies.filter(e => !e.raid);
  if (!won) { chat('', 'The pack slips away into the wild.', 'sys'); toast('The gate break is over. The pack slipped away.'); return; }
  const here = dist(P, raidAt()) < 260 && !P.dead;
  chat('', 'The Gate is sealed.', 'sys');
  if (!here) { toast('The Gate was held without you.'); return; }
  const coins = 15 + FLOOR * 10; P.stats.raids = (P.stats.raids || 0) + 1; localEvent('raids'); addRep(15); give('coin', coins, P.x, P.y - 24); give('tonic', 1, P.x, P.y - 34); gainXP(60);
  if (cityFloor()) FEED.event('gateWin'); banner(cityFloor() ? 'GATE BREAK' : 'WORLD EVENT', cityFloor() ? 'GATE SEALED' : 'GATE SEALED', `+$${coins} · +60 XP`, 'level', 3200); sfx('level'); checkFeats(); save();
  setTimeout(() => botSay(pick(bots), pick(['we held!', 'gg all', 'that was close', 'nice work everyone'])), 900);
}
function raidTick(dt) {
  if (!raid) return;
  if (boss || trial) { endRaid(false); return; }
  if (time - raid.start > 150) { endRaid(false); return; }
  if (raid.wait > 0) { raid.wait -= dt; if (raid.wait <= 0) { const W = RAIDS[FLOOR] || RAIDS[1]; raidSpawn(W[raid.wave]); raid.wave++; toast(`Gate break · wave ${raid.wave} of ${W.length}`); } return; }
  for (const e of enemies) if (e.raid && !e.dead && dist(e, P) > 120) { const rc = raidAt(), a = Math.atan2(rc.y + 20 - e.y, rc.x - e.x); if (dist(e, rc) > 60) move(e, Math.cos(a) * 26 * dt, Math.sin(a) * 26 * dt); } // they close on the camp
  if (!enemies.some(e => e.raid && !e.dead)) { if (raid.wave >= (RAIDS[FLOOR] || RAIDS[1]).length) endRaid(true); else raid.wait = 3; }
}
let trial = null;
const trialDef = () => TRIALS[FLOOR] || TRIALS[1];
function trialSpawn(list, bossDef) {
  const c = world.trial; let i = 0, n = list.reduce((t, [, k]) => t + k, 0) + (bossDef ? 1 : 0);
  const at = () => { const a = (i++ / n) * Math.PI * 2 + rand(0, 0.4), d = rand(40, 54); return [c.x + Math.cos(a) * d, c.y + Math.sin(a) * d * 0.85]; };
  for (const [kind, k] of list) for (let j = 0; j < k; j++) { const [x, y] = at(), e = mkEnemy(kind, x, y, true); e.trial = true; e.fromBoss = true; e.fade = kind === 'shade' ? 0 : 1; enemies.push(e); burst(x, y - 6, '#b47cff', 8, 30, 0.5, -20); }
  if (bossDef) { const [x, y] = at(), e = mkEnemy(bossDef[0], x, y, true); e.trial = true; e.rare = bossDef[1]; e.warden = true; e.hp = e.max = bossDef[2] + P.lvl * 6 + BLADE_DMG[P.blade] * 8; enemies.push(e); burst(x, y - 8, '#48f5d6', 20, 60, 0.8, -20); shake(0.4); sfx('slamWarn'); }
}
function startTrial() {
  const c = world.trial; if (!c || trial || boss) return;
  if (clock.hollowAt) { toast('Something huge is stirring. The stones stay dark.'); sfx('deny'); return; }
  P.riding = false; enemies = enemies.filter(e => dist(e, c) > 220); trial = { wave: 0, wait: 1.6, start: time, done: false }; closeTalk(); closeJobs(); closeSocial();
  sfx('bell'); shake(0.3); banner('TRIAL', trialDef().name.toUpperCase(), 'Four waves · nobody leaves the ring', 'warn', 2600); chat('', `${P.name} woke ${trialDef().name}.`, 'sys'); music('boss');
  for (const b of partyBots()) { b.x = c.x + rand(-20, 20); b.y = c.y + rand(8, 24); }
}
function endTrial(won) {
  const c = world.trial, D = trialDef(); if (!trial) return; const secs = Math.round(time - trial.start); trial = null;
  enemies = enemies.filter(e => !e.trial); music(clock.night ? 'night' : 'day');
  if (!won) { toast(`${D.name} goes dark. Come back stronger.`, 3200); return; }
  const day = (P.stats.trialDay ||= {}), first = day[FLOOR] !== clock.day; day[FLOOR] = clock.day; P.stats.trials = (P.stats.trials || 0) + 1; addRep(8);
  const best = (P.stats.trialBest ||= {}); const rec = !best[FLOOR] || secs < best[FLOOR]; if (rec) best[FLOOR] = secs;
  give('coin', first ? 30 + FLOOR * 10 : 10, c.x, c.y - 24); gainXP(first ? 100 + FLOOR * 40 : 40); if (first) dropTrinket(c.x, c.y - 4, 2);
  banner('TRIAL CLEARED', D.name.toUpperCase(), `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}${rec ? ' · new best' : ''}${first ? '' : ' · full loot again tomorrow'}`, 'clear', 4000);
  flash = 0.5; shake(0.5); sfx('level'); burst(c.x, c.y - 10, '#48f5d6', 40, 90, 1.1, -20); rings.push({ x: c.x, y: c.y, life: 0.8, max: 0.8, r: 70, col: '#48f5d6' }); checkFeats(); save();
}
function trialTick(dt) {
  if (!trial) return; const c = world.trial, D = trialDef();
  if (P.dead) { endTrial(false); return; }
  const d = Math.hypot(P.x - c.x, (P.y - c.y) * 1.13); if (d > 62) { const k = 62 / d; P.x = c.x + (P.x - c.x) * k; P.y = c.y + (P.y - c.y) * k; if (Math.random() < 0.3) burst(P.x, P.y - 8, '#b47cff', 2, 30, 0.3); } // the ring holds you in
  for (const e of enemies) if (e.trial) { const de = Math.hypot(e.x - c.x, (e.y - c.y) * 1.13); if (de > 64) { const k = 64 / de; e.x = c.x + (e.x - c.x) * k; e.y = c.y + (e.y - c.y) * k; } }
  if (trial.wait > 0) { if ((trial.wait -= dt) <= 0) { trial.wave++; const last = trial.wave > D.waves.length; trialSpawn(last ? [[D.waves[0][0][0], 2]] : D.waves[trial.wave - 1], last ? D.boss : null);
      banner(last ? 'FINAL WAVE' : `WAVE ${trial.wave} / ${D.waves.length + 1}`, last ? D.boss[1].toUpperCase() : D.name.toUpperCase(), '', last ? 'warn' : '', 1700); } return; }
  if (!enemies.some(e => e.trial && !e.dead)) { if (trial.wave > D.waves.length) endTrial(true); else { trial.wait = 2.2; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.15); float(P.x, P.y - 30, 'Wave cleared · +15% HP', '#5fe08a', true); sfx('quest'); } }
}
/* ---------- Rifts: raids for a party of three. The group finder fills your party from whoever is about, then the Rift opens at the
   ring of stones: three encounters, each a few waves and a boss with its own pattern. Loot once a week per difficulty, cash and XP always ---------- */
const RIFT = { name: 'The Undercity Rift', sub: 'Through the Gate west of the city, where Aozora forgets itself', enc: [
  { name: 'The Static Choir', waves: [[['shade', 4]], [['shade', 3], ['wolf', 2]]], boss: ['shade', 'Conductor Vey', 240], mech: 'choir', say: 'A choir of shades hums the city’s lost street names. The Conductor wants yours.' },
  { name: 'The Glass Hound', waves: [[['wolf', 4]], [['wolf', 3], ['slime', 3]]], boss: ['wolf', 'The Glass Hound', 300], mech: 'hound', say: 'It hunts by the sound of your memories. Keep moving.' },
  { name: 'Echo of the Hollow', waves: [[['slime', 4], ['shade', 2]], [['boar', 2], ['shade', 3]]], boss: ['shade', 'Echo of the Hollow', 460], mech: 'echo', say: 'Not the Hollow. What the Hollow left behind when it broke.' }] };
const RDIFF = [['Normal', 1, 1, 1, '#5fe0c8'], ['Hard', 8, 1.9, 2, '#8fa8ff'], ['Nightmare', 15, 3.2, 3, '#ff6a9a']]; // name, level, hp ×, loot rarity, colour
let rift = null, riftQ = null;
const riftAt = () => { const g = gateAt(); if (g) return g; const f = world.objects.find(o => o.fountain); return f ? { x: f.x, y: f.y } : world.trial || { x: world.spawn.x, y: world.spawn.y + 36 }; }; // the fountain in Sakura Park, else the ring of stones
function riftWeek() { return Math.floor(clock.day / 7); }
function riftQueue(d) {
  if (rift || riftQ) return; if (P.lvl < RDIFF[d][1]) { toast(`${RDIFF[d][0]} needs level ${RDIFF[d][1]}.`); sfx('deny'); return; }
  if (boss || trial || duel || raid || SPIRE.active || clock.hollowAt || !riftAt()) { toast('Not now. Finish what you are doing first.'); sfx('deny'); return; }
  riftQ = { d, t: 0, need: Math.max(0, 2 - partyBots().length) }; sfx('ui'); SOC.rerender();
}
function riftQTick(dt) {
  if (!riftQ) return; riftQ.t += dt;
  if (riftQ.t > 1.2 + riftQ.need * 0.9) { // the group finder hands you the nearest free people
    for (const b of bots.filter(b => !b.party).sort((a, c) => dist(a, P) - dist(c, P))) { if (partyBots().length >= 2) break; b.party = true; SOC.event('party', b.name); }
    const d = riftQ.d; riftQ = null; startRift(d);
  } else if (phoneOpen() && phView === 'friends') SOC.rerender();
}
function startRift(d) {
  const c = riftAt(); closePhone(); closeTalk(); closeJobs(); closeSocial(); P.riding = false; if (P.car) exitCar();
  enemies = enemies.filter(e => dist(e, c) > 260); P.x = c.x; P.y = c.y + 34; cam.x = P.x; cam.y = P.y;
  const team = partyBots(); team.forEach((b, i) => { b.x = c.x + (i ? 22 : -22); b.y = c.y + 30; burst(b.x, b.y - 8, '#b47cff', 10, 40, 0.6, -20); });
  rift = { d, i: 0, wave: 0, wait: 3.2, start: time, mt: 4, team: team.map(b => b.name), log: [] }; document.body.classList.add('rift');
  sfx('bell'); shake(0.4); flash = 0.4; music('boss'); burst(P.x, P.y - 10, '#b47cff', 30, 80, 1, -20); rings.push({ x: c.x, y: c.y, life: 0.9, max: 0.9, r: 80, col: '#b47cff' });
  banner(`RIFT · ${RDIFF[d][0].toUpperCase()}`, RIFT.name.toUpperCase(), `${RIFT.sub} · with ${team.map(b => b.name).join(' and ') || 'nobody'}`, 'warn', 3400);
  chat('', `${P.name}'s party entered ${RIFT.name} (${RDIFF[d][0]}).`, 'sys'); setTimeout(() => team[0] && botSay(team[0], pick(['stack up, tonics ready', 'lets go!!', 'i got heals', 'dodge the circles'])), 1600);
}
function riftSpawn(list, bossDef) {
  const c = riftAt(), D = RDIFF[rift.d]; let i = 0; const n = list.reduce((t, [, k]) => t + k, 0) + (bossDef ? 1 : 0);
  const at = () => { const a = (i++ / Math.max(1, n)) * Math.PI * 2 + rand(0, 0.5), r = rand(40, 56); return [c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.85]; };
  for (const [kind, k] of list) for (let j = 0; j < k + (rift.d > 1 ? 1 : 0); j++) { const [x, y] = at(), e = mkEnemy(kind, x, y, true); e.rift = true; e.fromBoss = true; e.fade = kind === 'shade' ? 0 : 1; e.hp = e.max = Math.round(e.max * D[2]); enemies.push(e); burst(x, y - 6, '#b47cff', 8, 30, 0.5, -20); }
  if (bossDef) { const [x, y] = at(), e = mkEnemy(bossDef[0], x, y, true); e.rift = true; e.fromBoss = true; e.fade = 1; e.rare = bossDef[1]; e.warden = true; e.riftBoss = true; e.hp = e.max = Math.round((bossDef[2] + P.lvl * 8 + BLADE_DMG[P.blade] * 10) * D[2]); enemies.push(e); rift.boss = e; rift.mt = 3; burst(x, y - 8, '#ff6a9a', 24, 70, 0.9, -20); shake(0.5); sfx('slamWarn'); }
}
function riftMech(dt) { // each boss has its own pattern, read from the ground: purple circles land where you stand
  const e = rift.boss; if (!e || e.dead) return; const E = RIFT.enc[rift.i], c = riftAt(), hard = rift.d;
  if ((rift.mt -= dt) > 0) return;
  const tgt = [P, ...partyBots()];
  if (E.mech === 'choir') { rift.mt = 6.5 - hard * 0.8; for (const t of tgt) teles.push({ x: t.x, y: t.y, r: 26, t: 1.15, max: 1.15, rift: true }); float(e.x, e.y - 40, '♪ The Choir sings', '#c99bff', true); sfx('slamWarn'); }
  else if (E.mech === 'hound') { rift.mt = 7 - hard; for (let k = 0; k < 1 + hard; k++) { const a = rand(0, 6.28), x = c.x + Math.cos(a) * 50, y = c.y + Math.sin(a) * 42, w = mkEnemy('wolf', x, y, true); w.rift = true; w.fromBoss = true; w.hp = w.max = Math.round(w.max * 0.6 * RDIFF[hard][2]); enemies.push(w); burst(x, y - 6, '#8fd3ff', 10, 40, 0.5, -20); }
    teles.push({ x: P.x, y: P.y, r: 30, t: 1.0, max: 1.0, rift: true }); float(e.x, e.y - 34, 'The pack answers', '#8fd3ff', true); sfx('slamWarn'); }
  else { rift.mt = 7.5 - hard; const n = 6 + hard * 2, R = 34 + Math.random() * 14; for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + rift.mt; teles.push({ x: e.x + Math.cos(a) * R, y: e.y + Math.sin(a) * R * 0.85, r: 20, t: 1.3, max: 1.3, rift: true }); }
    teles.push({ x: P.x, y: P.y, r: 24, t: 1.5, max: 1.5, rift: true }); float(e.x, e.y - 44, 'It remembers the bell', '#ff6a9a', true); sfx('slamWarn'); shake(0.25); }
}
function riftTick(dt) {
  riftQTick(dt); if (!rift) return; const c = riftAt();
  if (P.dead) { endRift(false); return; }
  const d = Math.hypot(P.x - c.x, (P.y - c.y) * 1.13); if (d > 70) { const k = 70 / d; P.x = c.x + (P.x - c.x) * k; P.y = c.y + (P.y - c.y) * k; if (Math.random() < 0.3) burst(P.x, P.y - 8, '#b47cff', 2, 30, 0.3); }
  for (const e of enemies) if (e.rift) { const de = Math.hypot(e.x - c.x, (e.y - c.y) * 1.13); if (de > 72) { const k = 72 / de; e.x = c.x + (e.x - c.x) * k; e.y = c.y + (e.y - c.y) * k; } }
  for (const b of partyBots()) if (dist(b, c) > 90) { b.x = c.x + rand(-20, 20); b.y = c.y + rand(10, 26); }
  if ((rift.edge = (rift.edge || 0) - dt) <= 0) { rift.edge = 0.45; rings.push({ x: c.x, y: c.y, life: 0.7, max: 0.7, r: 72, col: '#b47cff' }); burst(c.x + rand(-70, 70), c.y + rand(-55, 55), '#c99bff', 2, 20, 0.8, -40); } // the edge of the Rift shimmers
  const E = RIFT.enc[rift.i];
  if (rift.wait > 0) { if ((rift.wait -= dt) <= 0) { rift.wave++; const last = rift.wave > E.waves.length; riftSpawn(last ? [] : E.waves[rift.wave - 1], last ? E.boss : null);
      if (rift.wave === 1) { banner(`ENCOUNTER ${rift.i + 1} / ${RIFT.enc.length}`, E.name.toUpperCase(), E.say, '', 3000); }
      else if (last) banner('BOSS', E.boss[1].toUpperCase(), 'Watch the ground', 'warn', 2000); } return; }
  riftMech(dt);
  if (!enemies.some(e => e.rift && !e.dead)) {
    if (rift.wave <= E.waves.length) { rift.wait = 1.8; P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.1); return; }
    // the encounter is done
    const D = RDIFF[rift.d], coins = Math.round((20 + FLOOR * 6) * (1 + rift.d * 0.6)); give('coin', coins, P.x, P.y - 24); gainXP(Math.round((80 + P.lvl * 10) * (1 + rift.d * 0.5)));
    P.stats.riftEnc = (P.stats.riftEnc || 0) + 1; SOC.event('rift', 0, rift.team); teles = teles.filter(t => !t.rift);
    rift.log.push(Math.round(time - rift.start)); rift.i++; rift.wave = 0; rift.boss = null;
    if (rift.i >= RIFT.enc.length) { endRift(true); return; }
    P.hp = Math.min(P.maxHp, P.hp + P.maxHp * 0.35); rift.wait = 4.5; banner('ENCOUNTER CLEARED', E.name.toUpperCase(), `+$${coins} · +35% HP · next: ${RIFT.enc[rift.i].name}`, 'clear', 3000); sfx('level');
    const t0 = partyBots()[0]; if (t0) setTimeout(() => botSay(t0, pick(['nice!!', 'one down', 'clean', 'heal up, next one is worse'])), 800);
  }
}
function endRift(won) {
  const r = rift; if (!r) return; rift = null; document.body.classList.remove('rift'); enemies = enemies.filter(e => !e.rift); teles = teles.filter(t => !t.rift); music(clock.night ? 'night' : 'day');
  if (!won) { banner('RIFT', 'THE RIFT CLOSES', `You reached encounter ${r.i + 1} of ${RIFT.enc.length}. Regroup and try again.`, 'warn', 3600); chat('', `${P.name}'s party was thrown out of the Rift.`, 'sys'); return; }
  const secs = Math.round(time - r.start), D = RDIFF[r.d], wk = (P.stats.riftWk ||= {}), first = wk[r.d] !== riftWeek(); wk[r.d] = riftWeek();
  P.stats.rifts = (P.stats.rifts || 0) + 1; (P.stats.riftBest ||= {}); const rec = !P.stats.riftBest[r.d] || secs < P.stats.riftBest[r.d]; if (rec) P.stats.riftBest[r.d] = secs; if (r.d === 2) P.stats.nightmare = 1;
  if (first) { dropTrinket(P.x, P.y, D[3]); for (let k = 0; k < SOC.perk('loot'); k++) dropTrinket(P.x, P.y, D[3] - 1); }
  SOC.mail('The Agency', `Rift report · ${RIFT.name} (${D[0]})`, `Cleared in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}${rec ? ' (your best)' : ''} with ${r.team.join(' and ') || 'nobody'}. ${first ? 'This week’s loot is yours.' : 'Weekly loot was already claimed; here is hazard pay.'}`, [['coin', 40 + r.d * 40], ['tonic', 1 + r.d]]);
  banner('RIFT CLEARED', RIFT.name.toUpperCase(), `${D[0]} · ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}${rec ? ' · new best' : ''} · reward in Mail`, 'clear', 4600);
  flash = 0.6; shake(0.6); sfx('level'); burst(P.x, P.y - 10, '#b47cff', 50, 100, 1.2, -20); rings.push({ x: P.x, y: P.y, life: 0.9, max: 0.9, r: 90, col: '#ff9ad0' }); phoneBadge('friends', true);
  chat('', `${P.name}'s party cleared ${RIFT.name} (${D[0]}).`, 'sys'); for (const [i, b] of partyBots().entries()) setTimeout(() => botSay(b, pick(['GG!!', 'gg, that echo was scary', 'we did it!', 'same time next week?'])), 700 + i * 900);
  checkFeats(); save();
}
function riftView() {
  const wk = P.stats.riftWk || {}, best = P.stats.riftBest || {}, pb = partyBots();
  return `<div class="rift-card"><small>RIFT RUN · 3 encounters</small><b>${RIFT.name}</b><span>${RIFT.sub}. Bring two friends: the group finder fills any empty seat. Purple circles on the ground are coming hits: step out.</span>
    <div class="renc">${RIFT.enc.map((e, i) => `<p><i>${i + 1}</i><span><b>${e.boss[1]}</b><small>${e.name}</small></span></p>`).join('')}</div></div>
    <h5 class="sh">Your party · ${pb.length + 1} / 3</h5><div class="rparty"><span class="me">${esc(P.name)}</span>${pb.map(b => `<span>${esc(b.name)}</span>`).join('')}${Array.from({ length: 2 - pb.length }, () => '<span class="open">open seat</span>').join('')}</div>
    ${riftQ ? `<div class="rq"><i></i><b>Finding a group…</b><small>${Math.min(3, pb.length + 1 + Math.floor(riftQ.t / 0.9))} / 3 · ${RDIFF[riftQ.d][0]}</small></div>` : rift ? '<div class="rq"><b>You are in the Rift.</b></div>' :
    `<h5 class="sh">Difficulty</h5>` + RDIFF.map(([n, lv, , r, col], i) => `<button class="rdiff" data-rift="${i}" style="--c:${col}" ${P.lvl < lv ? 'disabled' : ''}><b>${n}</b><small>${P.lvl < lv ? `Level ${lv}` : wk[i] === riftWeek() ? 'Loot claimed this week · cash and XP only' : `Weekly loot: ${['an uncommon', 'a rare', 'an epic'][r - 1]} trinket`}${best[i] ? ` · best ${Math.floor(best[i] / 60)}:${String(best[i] % 60).padStart(2, '0')}` : ''}</small><em>${P.lvl < lv ? '🔒' : 'Find group'}</em></button>`).join('')}
    <p class="phnote" style="margin-top:10px">Clears also raise your crew and your bond with everyone who came.</p>`;
}
/* ---------- skills: the things you do get better as you do them. Each level adds a 6% chance of a bonus ---------- */
const SKILLS = { wood: ['Woodcutting', 'a bonus log'], mine: ['Mining', 'a bonus stone or ore'], cook: ['Cooking', 'a double portion'], fish: ['Fishing', 'a second fish, and quicker bites'], build: ['Building', 'a free piece'] };
const skillLvl = k => Math.min(10, 1 + Math.floor(Math.sqrt(((P.stats.sk || {})[k] || 0) / 5)));
function skillUp(k, n = 1) { const sk = (P.stats.sk ||= {}), was = skillLvl(k); sk[k] = (sk[k] || 0) + n; const now = skillLvl(k);
  if (now > was) { toast(`${SKILLS[k][0]} reached level ${now}: ${(now - 1) * 6}% chance of ${SKILLS[k][1]}.`, 3600); sfx('level'); float(P.x, P.y - 40, `${SKILLS[k][0]} ${now}`, '#8fd3ff', true); checkFeats(); } }
const skillLuck = k => Math.random() < (skillLvl(k) - 1) * 0.06;
/* ---------- companions: a pet follows you. The hare digs up berries, the wisp lights the dark ---------- */
const PETS = { hare: ['Snow hare', 'Digs up a frostberry now and then'], wisp: ['Ember wisp', 'Lights the dark around you'], shiba: ['Shiba pup', 'Barks when something hostile is close'], cat: ['Snow cat', 'Naps on you at the inn: rest heals more'], whelp: ['Sky whelp', 'A baby dragon. Lights the dark and scorches what you fight'] };
{ const svgUrl = (k, ammo) => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="#e8f3ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><style>.f{fill:#e8f3ff;stroke:none}</style>${ammo ? '<rect x="5" y="9" width="14" height="10" rx="1.5" fill="#3a4256"/><path d="M8 9V5.5a1 1 0 0 1 2 0V9M11 9V5.5a1 1 0 0 1 2 0V9M14 9V5.5a1 1 0 0 1 2 0V9" stroke="#d9b6ff"/>' : WEP_SVG[k]}</svg>`);
  for (const k of ['bat', 'pistol', 'smg', 'shotgun', 'rifle']) { ICON_URL['wep:' + k] = svgUrl(k); ITEM_NAMES['wep:' + k] = WEP[k].name; if (WEP[k].gun) { ICON_URL['ammo:' + k] = svgUrl(k, 1); ITEM_NAMES['ammo:' + k] = `${WEP[k].name} ammo ×${WEP[k].box[0]}`; } } }
for (const [k, ic] of [['shiba', '🐕'], ['cat', '🐈'], ['whelp', '🐉']]) { ITEM_NAMES['pet:' + k] = 'Pet: ' + PETS[k][0].toLowerCase(); ICON_URL['pet:' + k] = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="34" height="34"><text x="12" y="18" font-size="17" text-anchor="middle">${ic}</text></svg>`); }
ITEM_NAMES['pet:hare'] = 'Pet: snow hare'; ITEM_NAMES['pet:wisp'] = 'Pet: ember wisp'; ICON_URL['pet:hare'] = ART.hare.toDataURL(); ICON_URL['pet:wisp'] = ART.ember.toDataURL();
let pet = null;
// companions grow: every creature you slay with them out is one point; level = 1 + √(points / 4), ten at most
const petXp = k => ((P.stats.petXp || {})[k] || 0);
const petLvl = k => Math.min(10, 1 + Math.floor(Math.sqrt(petXp(k) / 4)));
const petName = k => ((P.stats.petNames || {})[k]) || PETS[k][0];
const petColors = { Original: '', Sakura: '#ff94b8', Lagoon: '#53dccf', Honey: '#ffbe49', Iris: '#ad97ff' };
const petCalls = { shiba:'Woof!', cat:'Prrr…', wisp:'Fwoosh!', hare:'Thump!', whelp:'Chirr!' };
function companionCard() {
  const owned = P.stats.pets;
  if (!owned?.length) return '';
  const k = P.stats.pet;
  const chips = ['', ...owned].map(id => `<button class="chip ${(k || '') === id ? 'on' : ''}" data-pet="${id}">${id ? esc(petName(id)) : 'None'}</button>`).join('');
  const head = `<div class="sec">Companions</div><div class="titles pet-picks">${chips}</div>`;
  if (!k) return head;
  const level = petLvl(k), next = 4*level*level, prev = 4*(level-1)**2;
  const color = P.stats.petColors?.[k] || 'Original', fed = P.stats.petTreat?.[k] === clock.day;
  return head + `<div class="qcard box pet-card">
    <b>${esc(petName(k))} <em>Lv ${level} · ${PETS[k][0]}</em></b>
    <small>${PETS[k][1]}${k === 'hare' ? ' · digs '+(level-1)*12+'% faster' : ''}</small>
    ${level < 10 ? `<div class="qbar"><i style="width:${pct(petXp(k)-prev,next-prev)}"></i></div><small>${petXp(k)} / ${next} bond XP · Earn XP together in combat or with daily treats</small>` : '<small>Max level</small>'}
    <div class="titles qbtns">
      <button class="chip" data-petname="${k}">Rename</button>
      <button class="chip" data-care="pet">Pet ♥</button>
      <button class="chip" data-care="play">Play</button>
      <button class="chip" data-care="feed" ${fed || !P.inv.berry ? 'disabled' : ''}>${fed ? 'Fed today' : 'Feed · 1 berry'}</button>
    </div>
    <small>${k === 'wisp' ? 'Glow' : k === 'whelp' ? 'Scales' : 'Coat'} · ${esc(color)}</small>
    <div class="titles qbtns">${Object.entries(petColors).map(([name,tint]) => `<button class="chip ${name === color ? 'on' : ''}" aria-pressed="${name === color}" data-tint="${name}">${tint ? '<span style="color:'+tint+'">●</span> ' : ''}${name}</button>`).join('')}</div>
    </div>`;
}
function careForPet(action) {
  const k = P.stats.pet;
  if (!k || P.dead) return;
  preparePet(k);
  if (action === 'feed') {
    if (!(P.inv.berry > 0) || P.stats.petTreat?.[k] === clock.day) return;
    P.inv.berry--;
    (P.stats.petTreat ||= {})[k] = clock.day;
    petGain(); renderInv(); save();
  }
  toggleBag(false);
  pet.reaction = action;
  pet.joy = 1.6;
  float(pet.x,pet.y-18,action === 'pet' ? '♥' : petCalls[k],pet.tint || '#ffb1ce');
  toast(petName(k) + (action === 'feed' ? ' enjoyed a frostberry. +1 bond XP' :
    action === 'play' ? ' wants to play!' : ' leans in for more.'));
  sfx('quest');
}
function petGain() {
  const k = P.stats.pet; if (!k) return; const before = petLvl(k); (P.stats.petXp ||= {})[k] = petXp(k) + 1;
  if (petLvl(k) > before && pet) { float(pet.x, pet.y - 18, `${petName(k)} Lv ${petLvl(k)}!`, '#48f5d6'); burst(pet.x, pet.y - 6, '#48f5d6', 10, 30); sfx('quest'); chat('', `${petName(k)} grew to level ${petLvl(k)}.`, 'sys'); }
}
/* ---------- the frost elk: a mount. Ride to cross the island fast; drawing your sword, or a hit, puts you back on foot ---------- */
function drawElk(c, x, y, dir, t, moving) { // side view, feet at (x, y)
  const R = (col, a, b, w, h) => { c.fillStyle = col; c.fillRect(dir > 0 ? x + a : x - a - w, y + b, w, h); };
  const g = moving ? Math.sin(t * 16) : 0, bob = moving ? Math.round(Math.abs(g)) : 0;
  c.fillStyle = 'rgba(10,20,40,.3)'; c.fillRect(x - 11, y - 1, 22, 2);
  for (const [lx, ph] of [[-8, 0], [-5, 2], [5, 1], [8, 3]]) { const s2 = moving ? Math.round(Math.sin(t * 16 + ph) * 1.5) : 0; R('#141a2a', lx + s2 - 1, -8, 3, 8); R('#6b4e36', lx + s2, -8, 1, 7); R('#2a2024', lx + s2, -1, 1, 1); }
  R('#141a2a', -11, -15 - bob, 21, 9); R('#8a6a4a', -10, -14 - bob, 19, 7); R('#a8865e', -10, -14 - bob, 19, 2); R('#e8e0d0', -7, -9 - bob, 13, 2); R('#6b4e36', -10, -9 - bob, 3, 2);
  R('#eef5fc', -12, -14 - bob, 2, 3); // tail
  R('#141a2a', 7, -21 - bob, 5, 9); R('#8a6a4a', 8, -20 - bob, 3, 8); R('#e8e0d0', 8, -16 - bob, 3, 3); // neck and ruff
  R('#141a2a', 9, -23 - bob, 8, 5); R('#8a6a4a', 10, -22 - bob, 6, 3); R('#2a2024', 15, -21 - bob, 2, 2); R('#141a2a', 12, -22 - bob, 1, 1); // head
  R('#e8dcc0', 10, -28 - bob, 1, 5); R('#e8dcc0', 8, -29 - bob, 2, 1); R('#e8dcc0', 11, -27 - bob, 2, 1); R('#e8dcc0', 13, -28 - bob, 1, 4); R('#e8dcc0', 14, -30 - bob, 1, 2); R('#cfeaff', 10, -29 - bob, 1, 1);
  R('#d8403a', -2, -16 - bob, 7, 2); R('#b0302a', -2, -15 - bob, 7, 1); // saddle blanket
}
function skyDragon() { if (PK.flying) { PK.fly(false); return; } if (boss || trial || duel || raid || P.dead) { toast('Not now. The dragon will not land near a fight.'); sfx('deny'); return; } P.riding = false; if (PK.fly(true)) { P.stats.flights = (P.stats.flights || 0) + 1; float(P.x, P.y - 40, 'Up!', '#bffff0'); } }
/* The story is set on the old roads of Japan: once the childhood is over, a horse answers your whistle. */
const onHorse = () => (P.stats.mounts || []).includes('horse');
function stable() { const m = (P.stats.mounts ||= []); if (P.stats.lostForest?.campaign && mareEarned(P.stats.lostForest) && (!childActive() || P.stats.lostForest.child?.horse) && !m.includes('horse')) m.push('horse'); return m; }
/* after Elias's lesson the boy may call Kasumi on the roads of the childhood, but never as Elias, in a run, at a grave, indoors or inside a page */
function childRideOk() { const c = P.stats.lostForest?.child, b = childBeat(); return !!(c?.horse && b && !b.asElias && !b.hunter && !b.graves && (b.kind === 'walk' || b.kind === 'seq') && !b.bugs && !CH.in && !CH.game && !CH.mark && !CH.flint && !document.getElementById('forestScene') && !document.getElementById('childGame')); }
function ride(on = !P.riding) {
  if(P.pk?.rock)return;
  const m = stable(); if (!(m.includes('elk') || m.includes('horse'))) return;
  if (on && (G3.indoor || P.swim || P.car || (childActive() && !childRideOk()) || P.stats.lostForest?.line != null)) { sfx('deny'); return; }
  if (on && (boss || trial || duel || P.dead) && !onHorse()) { toast('Not now. The elk will not go near a fight.'); sfx('deny'); return; }
  if (P.mount) return; /* already swinging up or down */
  if(on&&!horseGround(P.x/T,P.y/T)){toast('Find dry ground before mounting.');sfx('deny');return}
  if (on && onHorse()) sfx('howl');
  if (!on) { if (P.riding && onHorse()) { P.mount = { t: 0, d: 0.85, up: 0, a: P.angle }; sfx('rustle'); return; } P.riding = false; sfx('ui'); return; }
  if (onHorse()) { /* she comes up on your right; you stand at her near side, crouch, spring and swing a leg over */
    const a = P.angle + Math.PI / 2, nx = P.x + Math.cos(a) * 0.62 * T, ny = P.y + Math.sin(a) * 0.62 * T;
    if (horseGround(nx/T,ny/T)&&!blocked(nx, ny, 6)) { P.x = nx; P.y = ny; }
    if (childActive()) delete P.stats.lostForest.child.mareAt;
    if (P.stats.lostForest?.dawn) delete P.stats.lostForest.dawn.mareAt;
    P.mount = { t: 0, d: 0.95, up: 1, a: P.angle };
  }
  P.riding = true; sfx('pickup'); P.stats.rides = (P.stats.rides || 0) + 1; if (!onHorse()) burst(P.x, P.y - 4, '#eef5fc', 8, 30, 0.4);
}
/* the swing up or down plays out in the world; the stick does nothing until he is in the saddle or on his feet */
function mountTick(dt) {
  const m = P.mount; if (!m) return; m.t += dt; P.vx = P.vy = 0; P.gallopK = 0;
  if (m.t < m.d) return;
  if (!m.up && P.stats.lostForest?.dawn && P.stats.lostForest.step===5)
    P.stats.lostForest.dawn.mareAt={x:P.x/T,y:P.y/T};
  if (!m.up) { const c = P.stats.lostForest?.child; if (c && childActive()) c.mareAt = [P.x / T, P.y / T]; /* she waits where you got down */
    const a = m.a - Math.PI / 2, nx = P.x + Math.cos(a) * 0.62 * T, ny = P.y + Math.sin(a) * 0.62 * T; if (horseGround(nx/T,ny/T)&&!blocked(nx, ny, 6)) { P.x = nx; P.y = ny; }
    P.riding = false; P.landT = 0.35; }
  P.mount = null;
}
/* ---------- cars: any parked car in the city can be driven. The stick says where you want to go (from the camera, like
   walking): the car speeds up toward it and turns as fast as its speed allows; pull the stick back to brake, hold it back
   to reverse. Sprint is a boost. Walls and other cars stop you hard; foes in the road get knocked flying ---------- */
const CAR_NAME = { cart:'Golf cart', skiff:'Fishing skiff', sedan: 'Sedan', 'sedan-sports': 'Sports coupe', suv: 'SUV', 'suv-luxury': 'Luxury SUV', van: 'Van', 'hatchback-sports': 'Hot hatch', taxi: 'Taxi', truck: 'Pickup', police: 'Police cruiser', bike: 'Kaze 600', jetski: 'Nami jet ski' };
const CAR_MAX = { 'sedan-sports': 330, 'hatchback-sports': 310, 'suv-luxury': 290, police: 320, van: 230, truck: 250 };
// GTA rules: yank the driver out of a car in traffic and take it. Someone always sees, and the police take a carjacking (and a
// stolen cruiser even more) seriously; the driver shouts after you, and Chirp hears about it
function carjack(tc) {
  if (!tc || P.car || P.dead) return; r3.trafficTake(tc.i); const x = tc.x * T, y = tc.z * T;
  P.angle = Math.atan2(y - P.y, x - P.x); sfx('punch'); shake(0.25); burst(x, y - 10, '#e8eef8', 10, 40);
  float(x - 18, y - 34, pick(['Hey! That\'s my car!', 'Thief! THIEF!', 'Are you serious?!', 'My groceries are in there!']), '#ff9ab8', true);
  enterCar({ type: 'car', model: tc.model, hue: tc.hue, x, y, yaw: tc.yaw, r: 0 }); if (P.car) P.car.v = Math.min(80, (tc.v || 0) * T * 0.6);
  P.stats.jacks = (P.stats.jacks || 0) + 1; WANTED.crime(tc.model === 'police' ? 2.2 : 1.05, tc.model === 'police' ? 'You stole a police cruiser. Every unit in Aozora is coming.' : 'Carjacking reported. The police are on their way.');
  FEED.event('jack', CAR_NAME[tc.model] || 'car');
}
function enterCar(o) {
  if (P.dead || P.art || P.jT > 0) return; if (P.riding) ride(false);
  o.gone = true; nearObjects(o.x, o.y, 28, b => { if (b.type === 'block' && b.car && Math.hypot(b.x - o.x, b.y - o.y) < 20) b.gone = true; });
  P.car = { model: o.model, lootId:o.lootId, hue: o.hue || 0, a: o.yaw || 0, v: 0, steer: 0, max: CAR_MAX[o.model] || 270, crashT: 0, hp: o.hp ?? 100 }; TUNE.fit(P.car, o);
  P.x = o.x; P.y = o.y; P.vx = P.vy = 0; RELAY.board(o); closeTalk(); sfx('door'); P.stats.drives = (P.stats.drives || 0) + 1;
  if (P.stats.drives===1) toast('Steer with the stick. Brake and hold to reverse.');
  else if (P.stats.drives===2) toast('Tap the speedometer to honk. Phone → Controls for more.');
  radioOn();
}
// the Nami jet ski: rides only on open water, drifts wide through the turns, throws spray and leaves a wake. Run it onto
// the shore and it stops dead; step off by the shore onto land, or out in the open into the water to swim
const wetAt = (x, y) => solidTile(world.tileAt(x, y)) && !bridgeSet.has(tkey(x, y)) && !ice.has(tkey(x, y));
let wakeT = 0;
function boatDrive(c, dt) {
  const gas=(drivePad.gas || drivePad.boost)?1:triggerGas>.14?triggerGas:0;
  const reverse=drivePad.brake?1:triggerBrake>.14?triggerBrake:0;
  const pedals=gas || reverse;
  // Pedals use screen-relative steering. Only free steering needs camera rotation.
  const [ix,iy]=pedals?readKeys():moveIn();
  const mag=pedals?gas:Math.min(1,Math.hypot(ix,iy));
  const boost=sprintWant(dt,pedals?Math.min(1,Math.hypot(input.x+ix,input.y+iy)):mag)?1.25:1;
  let target=0,turn=0;
  if(!reverse)c.reverseWait=0;
  if(pedals){
    turn=-clamp(input.x+ix,-1,1)*(c.v<0?-1:1)*(SET.steering||100)/100;
    // A short brake tap should stop at the dock. Hold through neutral to back out.
    if(reverse){
      if(c.v>0)c.reverseWait=.28;
      else if(c.reverseWait>0)c.reverseWait=Math.max(0,c.reverseWait-dt);
      else target=-c.max*.32*reverse;
    } else target=c.max*gas*(drivePad.boost?1.25:boost);
  } else if(mag>.12){
    const want=Math.atan2(ix,iy),d=Math.atan2(Math.sin(want-c.a),Math.cos(want-c.a));
    if(Math.abs(d)<2.2 || c.v>50){
      target=Math.abs(d)>1.8?0:c.max*boost*mag*(1-Math.min(.5,Math.abs(d)*.25));
      turn=d;
    } else target=-c.max*.25*mag;
  }
  const brake = target * c.v < 0 || Math.abs(target) < Math.abs(c.v); c.v += clamp(target - c.v, -(brake ? 160 : 200) * dt, (brake ? 160 : 200 * boost) * dt); // water slows you gently
  const grip=Math.min(1,Math.abs(c.v)/40)*(2.2-Math.min(1,Math.abs(c.v)/c.max)*.8);
  c.a+=pedals?clamp(turn,-1,1)*grip*dt:clamp(turn,-grip*dt,grip*dt);
  c.steer += (clamp(turn * 1.5, -1, 1) - c.steer) * Math.min(1, dt * 6);
  c.drift = (c.drift || 0) + (c.steer * Math.min(1, Math.abs(c.v) / 200) * (c.skiff?.22:.5) - (c.drift || 0)) * Math.min(1, dt * 3); // the stern slides out in a hard turn
  const ma = c.a - c.drift, fx = Math.sin(ma), fy = Math.cos(ma), dx = fx * c.v * dt, dy = fy * c.v * dt; c.crashT -= dt;
  const reach=(c.skiff?16:10)*Math.sign(c.v);
  const ok = (x, y) => wetAt(x, y) && wetAt(x + Math.sin(c.a)*reach,y + Math.cos(c.a)*reach);
  let hit = false; if (ok(P.x + dx, P.y)) P.x += dx; else hit = true; if (ok(P.x, P.y + dy)) P.y += dy; else hit = true;
  if (hit && Math.abs(c.v) > 40) { if (c.crashT <= 0) { shake(Math.min(0.7, Math.abs(c.v) / 300)); sfx('splash'); burst(P.x + fx * 12, P.y + fy * 12, '#e8f6ff', 14, 70, 0.5, -50); c.crashT = 0.4; } c.v *= -0.2; }
  P.angle = Math.atan2(Math.cos(c.a), Math.sin(c.a)); P.face = faceAngle(P.angle); P.moving = Math.abs(c.v) > 8;
  engine(true, c.v * 1.1, Math.min(1, Math.abs(target) / c.max), true);
  if ((wakeT -= dt) <= 0 && Math.abs(c.v) > 20) { const k = Math.min(1, Math.abs(c.v) / c.max); wakeT = 0.09 - k * 0.04; const bx = P.x - fx * 12, by = P.y - fy * 12;
    rings.push({ x: bx, y: by, life: 1.2, max: 1.2, r: 10 + k * 14, col: '#e8f6ff' }); burst(bx, by, '#ffffff', 2 + Math.round(k * 4), 40 + k * 60, 0.5, -60 - k * 60);
    if (Math.abs(c.steer) > 0.4 && k > 0.4) burst(P.x - Math.cos(c.a) * Math.sign(c.steer) * 10, P.y + Math.sin(c.a) * Math.sign(c.steer) * 10, '#dff3ff', 4, 90, 0.5, -90); } // spray off the outside of a turn
}
function mountJetski(skiff=false) {
  let at = null; for (let r = 0; r <= 48 && !at; r += 6) for (let k = 0; k < 16 && !at; k++) { const a = k / 16 * Math.PI * 2, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (wetAt(x, y) && wetAt(x + 12, y) && wetAt(x - 12, y) && wetAt(x, y + 12) && wetAt(x, y - 12)) at = { x, y }; }
  if (!at) { toast('Get to the water first: the bay, a lake or the river.'); sfx('deny'); return false; }
  if (P.riding) ride(false); if (PK.flying) PK.fly(false); P.x = at.x; P.y = at.y; P.swim = false; P.vx = P.vy = 0;
  P.car = { model: skiff?'skiff':'jetski', skiff, boat: true, hue: 0, a: Math.atan2(Math.cos(P.angle), Math.sin(P.angle)), v: 0, steer: 0, max: skiff?172:300, crashT: 0, hp: 100 }; closeTalk(); sfx('bikeStart'); sfx('splash');
  burst(P.x, P.y, '#e8f6ff', 16, 70, 0.5, -50); rings.push({ x: P.x, y: P.y, life: 0.8, max: 0.8, r: 26, col: '#e8f6ff' }); if(skiff) P.stats.skiff=(P.stats.skiff||0)+1;
  else P.stats.jetski = (P.stats.jetski || 0) + 1;
  toast(skiff?'Ease off to fish. Tap Fish, then Reel at the splash.': 'Nami jet ski: steer with the stick, Sprint to boost. Lean into the turns and watch the spray.'); radioOn(); return true;
}
function mountBike() {
  if (P.riding) ride(false); if (PK.flying) PK.fly(false);
  P.car = { model: 'bike', bike: true, paint: P.stats.bikePaint || 'sakura', hue: 0, a: Math.atan2(Math.cos(P.angle), Math.sin(P.angle)), v: 0, steer: 0, max: 360, crashT: 0, hp: P.stats.bikeHp ?? 100, mine: false };
  P.vx = P.vy = 0; closeTalk(); sfx('bikeStart'); burst(P.x, P.y, '#ff4f9a', 10, 40); P.stats.drives = (P.stats.drives || 0) + 1;
  toast('Kaze 600: steer with the stick, hold Boost to accelerate. Lean in, and watch the walls.'); radioOn();
}
function radioOn() { setTimeout(() => { if (P.car && !radioNow()) tuneRadio(P.stats.radio === undefined ? 'lofi' : P.stats.radio, true); }, 700); } // the radio comes on with the engine
// the car radio: three stations, each a little band made live in the browser. R (or the chip under the speedometer) flips through them
const ST_ORDER = ['lofi', 'synth', 'pop', null];
function tuneRadio(st, quiet) {
  radio(P.car ? st : null); if (!P.car) return; P.stats.radio = st; if (!quiet) P.stats.radioChanges = (P.stats.radioChanges || 0) + 1; const r = st && RADIO[st]; sfx('tick');
  const b = $('#bRadio'); if (b) { b.classList.remove('flip'); void b.offsetWidth; b.classList.add('flip'); }
  if (!quiet || st) { const c = $('#radioCard'); if (c) { c.innerHTML = r ? `<i>${svgI('radio')}</i><div><small>${r.fm} FM</small><b>${r.name}</b></div><span class="eq"><em></em><em></em><em></em><em></em></span>` : `<i>${svgI('radio')}</i><div><small>RADIO</small><b>Off</b></div>`; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); clearTimeout(tuneRadio.t); tuneRadio.t = setTimeout(() => c.classList.remove('on'), 2600); } }
}
function nextStation() { const i = ST_ORDER.indexOf(P.stats.radio === undefined ? 'lofi' : P.stats.radio); tuneRadio(ST_ORDER[(i + 1) % ST_ORDER.length]); }
function exitCar() {
  const c = P.car; if (!c) return; if (c.air) return; if (Math.abs(c.v) > 90) { toast('Slow down first.'); sfx('deny'); return; }
  if(c.cart){ P.car=null; engine(false); radio(null); unstick(); sfx('door'); toast('Golf cart returned.'); return; }
  if (c.boat) { fishing=null; let land = null; for (let r = 8; r <= 40 && !land; r += 4) for (let k = 0; k < 16 && !land; k++) { const a = k / 16 * Math.PI * 2, x = P.x + Math.cos(a) * r, y = P.y + Math.sin(a) * r; if (!blocked(x, y, 5)) land = { x, y }; }
    P.car = null; engine(false); radio(null); sfx('splash'); if (land) { P.x = land.x; P.y = land.y; toast(c.skiff?'Fishing skiff returned.':'Jet ski moored. Launch it again from the Garage app.'); } else toast('You slip into the water. Swim for the shore!'); return; }
  if (c.bike) { P.car = null; engine(false); radio(null); unstick(); sfx('door'); toast('Kaze 600 parked. Summon it again from the Garage app.'); return; } // the bike goes back to the garage
  const fx = Math.sin(c.a), fy = Math.cos(c.a), o = { type: 'car', model: c.model, lootId:c.lootId, x: P.x, y: P.y, yaw: c.a, hue: c.hue, r: 0, solid: false, hp: c.hp }; TUNE.park(c, o); TUNE.leave(false); if(c.courtesy)RELAY.park(o);
  P.car = null; engine(false); radio(null); world.add(o); for (const s2 of [-0.75, 0.75]) world.add({ type: 'block', x: o.x + fx * s2 * T, y: o.y + fy * s2 * T, r: 9.5, solid: true, car: true });
  let out = false; for (const side of [1, -1]) { const x = o.x + fy * side * 18, y = o.y - fx * side * 18; if (!blocked(x, y, 5)) { P.x = x; P.y = y; out = true; break; } }
  /* wedged in after a crash: both doors blocked, so step out at the nearest clear ground instead of standing on the roof */
  for (let r = 22; r <= 80 && !out; r += 6) for (let k = 0; k < 16 && !out; k++) { const a = c.a + Math.PI / 2 + k / 16 * Math.PI * 2, x = o.x + Math.sin(a) * r, y = o.y + Math.cos(a) * r; if (!blocked(x, y, 5)) { P.x = x; P.y = y; out = true; } }
  unstick(); sfx('door');
}
const DASH=dashboard({P,T,sfx,toast,save,blocked,settings:SET,
  traffic:(x,y)=>r3?.trafficNear?.(x,y,1.05),walkers:()=>r3?.walkers?.()});
function drive(dt) {
  const c = P.car; if (RACE.held || TUNE.open) { c.cruise=0; c.v = 0; c.steer = 0; engine(true, 0, 0); P.moving = false; return; }
  if (c.air) { c.cruise=0; airTick(c, dt); return; } if (c.boat) { boatDrive(c, dt); return; }
  // proper driving: the stick steers left and right and pushes forward for gas, back to brake and reverse; or the GAS and
  // BRAKE pedals. Steering is eased in and out, gentler at speed, and the throttle and brakes ramp rather than snap.
  const [kx, ky] = readKeys(), sx = clamp(input.x + kx, -1, 1), sy = clamp(input.y + ky, -1, 1);
  const thr = driveInput(c, sx, triggerBrake > 0.14 ? triggerBrake : triggerGas > 0.14 ? -triggerGas : sy, drivePad, dt, (SET.steering || 100) / 100);
  const boost = thr > 0 && (drivePad.boost || keys.ShiftLeft || keys.ShiftRight || keys.KeyK) ? 1.3 : 1, bk = c.bike;
  let target = 0, brake = false;
  if (thr > 0) { if (c.v < -6) brake = true; else target = c.max * boost * (perk('drive') ? 1.12 : 1) * thr; }
  else if (thr < 0) { if (c.v > 4) brake = true; else target = -c.max * 0.4 * -thr; }
  if (!bk) {
    DASH.control(c,thr,boost>1,dt,RACE.on,clock.rain || clock.fog || clock.blizzard);
    if (c.cruise && !brake) target=Math.max(target,c.cruise);
    if (c.cap) target=Math.min(target,c.cap);
  }
  const acc = c.cart ? 115 : bk ? 245 : 175, brk = bk ? 520 : 440, coast = 55;
  if (brake) c.v += clamp(-c.v, -brk * dt, brk * dt) * Math.min(1, -thr * Math.sign(c.v) || 1);
  else if (thr === 0 && !c.cruise) c.v += clamp(-c.v, -coast * dt, coast * dt);
  else c.v += clamp(target - c.v, -(Math.abs(target) < Math.abs(c.v) ? coast * 2 : acc) * dt, acc * boost * dt);
  const sp = Math.abs(c.v), rate = (c.cart ? 3.1 : bk ? 2.7 : 2.2) * Math.min(1, sp / 38) * (1 - 0.5 * Math.min(1, sp / c.max)); // no turning on the spot; a calmer wheel at speed
  c.a -= c.steer * rate * dt * Math.sign(c.v || 1); const target0 = target;
  const fx = Math.sin(c.a), fy = Math.cos(c.a), dx = fx * c.v * dt, dy = fy * c.v * dt, x0 = P.x, y0 = P.y; c.crashT -= dt;
  const r3hit = r3 && r3.trafficNear && r3.trafficNear((P.x + fx * Math.sign(c.v) * 20) / T, (P.y + fy * Math.sign(c.v) * 20) / T, 1.1) || RACE.hitAt(P.x + fx * Math.sign(c.v) * 20, P.y + fy * Math.sign(c.v) * 20, 17) || WANTED.hitAt(P.x + fx * Math.sign(c.v) * 20, P.y + fy * Math.sign(c.v) * 20, 17);
  if (!r3hit) move(P, dx, dy, bk ? 6 : 9);
  const got = Math.hypot(P.x - x0, P.y - y0), meant = Math.hypot(dx, dy);
  if (meant > 0.5 && got < meant * 0.55) { if (Math.abs(c.v) > 70 && c.crashT <= 0) { shake(Math.min(1, Math.abs(c.v) / 260)); sfx('slam'); burst(P.x + fx * 16, P.y + fy * 16, '#e8e2d0', 10, 50); c.crashT = 0.4; P.stats.crashes = (P.stats.crashes || 0) + 1; carHurt(c, (Math.abs(c.v) - 60) / 5); if (Math.abs(c.v) > 190) WANTED.crime(0.3, 'Reckless driving! The police are on their way.'); if (Math.abs(c.v) > 200 && !bk) hurt(Math.round((Math.abs(c.v) - 200) / 12), P.x + fx * 20, P.y + fy * 20, 'Car collision'); if (bk && Math.abs(c.v) > 165) c.thrown = Math.abs(c.v); } c.v *= -0.25; }
  if (!bk) {
    if (r3hit || got < meant*.55) c.cruise=0;
    DASH.record(c,got);
  }
  P.angle = Math.atan2(fy, fx); P.face = faceAngle(P.angle); P.moving = Math.abs(c.v) > 8;
  { const r = STUNT.onRamp(P.x, P.y, c.a, c.v); if (r) launch(c, r); }
  if (HEIST.ram(P.x + Math.sin(c.a) * T * 0.6, P.y + Math.cos(c.a) * T * 0.6, c.v)) { c.v *= -0.3; P.vx = P.vy = 0; }
  engine(true, c.v, Math.min(1, Math.abs(target0) / c.max), bk);
  if (bk && c.crashT > 0.3 && c.thrown) { c.thrown = 0; return bikeThrow(); }
  if (Math.abs(c.v) > 80) for (const e of enemies) if (!e.dead && Math.hypot(e.x - (P.x + fx * 14), e.y - (P.y + fy * 14)) < 16 + (e.r || 6)) { damage(e, Math.round(Math.abs(c.v) / 9), P.angle, { fin: true }); c.v *= 0.8; shake(0.3); sfx('hit'); carHurt(c, 1.5); }
}
// a hard hit on the bike throws you over the bars: a beat of slow motion, a tumble, and the bike is gone back to the garage
function bikeThrow() {
  const c = P.car, v = c.thrown || 200, fx = Math.sin(c.a), fy = Math.cos(c.a); P.car = null; engine(false); radio(null); slow = Math.max(slow, 0.7);
  hurt(Math.round(6 + (v - 165) / 10), P.x + fx * 20, P.y + fy * 20, 'Bike collision'); shake(0.8); sfx('slam'); burst(P.x, P.y, '#e8e2d0', 16, 70); unstick();
  P.stats.bikeFalls = (P.stats.bikeFalls || 0) + 1; toast('Thrown off the Kaze 600! Summon it again from the Garage app.', 2400);
}
/* ---------- stunt jumps: off a ramp the car flies on a ballistic arc in slow motion, watched from the side ---------- */
const STUNT_G = 15; let stuntN = 0;
function launch(c, r) {
  const g0 = r3 ? r3.gy(r.x * T, r.y * T) : 0, vz = 2.8 + c.v / 45, air = (vz + Math.sqrt(vz * vz + 2 * STUNT_G * RAMP.h)) / STUNT_G;
  c.air = { r, y: g0 + RAMP.h, vz, x0: P.x / T, y0: P.y / T, t: 0, range: c.v / T * air, bad: false, id: ++stuntN };
  slow = Math.min(2.6, air * 1.25); c.steer = 0; sfx('rev'); shake(0.25); burst(P.x, P.y, '#e8e2d0', 12, 60); document.body.classList.add('cine', 'stunt'); P.stats.jumps = (P.stats.jumps || 0) + 1;
}
function airTick(c, dt) {
  const a = c.air; a.t += dt; a.vz -= STUNT_G * dt; a.y += a.vz * dt;
  const fx = Math.sin(c.a), fy = Math.cos(c.a), x0 = P.x, y0 = P.y, want = Math.abs(c.v * dt); move(P, fx * c.v * dt, fy * c.v * dt, 9);
  if (want > 0.5 && Math.hypot(P.x - x0, P.y - y0) < want * 0.5) { if (!a.bad) { sfx('slam'); shake(0.6); burst(P.x + fx * 16, P.y + fy * 16, '#e8e2d0', 14, 60); } a.bad = true; c.v *= 0.3; }
  c.v *= 1 - 0.05 * dt; engine(true, c.v, 1); P.moving = true;
  const gnd = r3 ? r3.gy(P.x, P.y) : 0; if (a.vz < 0 && a.y <= gnd) land(c, a);
}
function land(c, a) {
  c.air = null; slow = 0; document.body.classList.remove('cine', 'stunt');
  const d = Math.hypot(P.x / T - a.x0, P.y / T - a.y0), m = mapMetres(d), need = mapMetres(a.r.need), best = (P.stats.stuntBest ||= {}), was = best[a.r.id] || 0;
  shake(a.bad ? 0.8 : 0.5); sfx('slam'); burst(P.x, P.y, '#e8e2d0', 18, 80); burst(P.x, P.y, '#ffb347', 8, 70, 0.3); c.v *= a.bad ? 0.3 : 0.8; carHurt(c, a.bad ? 14 : 3);
  if (m > was) best[a.r.id] = m;
  if (!a.bad && d >= a.r.need) { const first = !STUNT.done(a.r.id); STUNT.mark(a.r.id); const [n, tot] = STUNT.count();
    if (first) { P.inv.coin = (P.inv.coin || 0) + 150; earnGlass(30); gainXP(40); banner('UNIQUE STUNT JUMP', `${m} M`, `${n} of ${tot} completed · +$150`, 'level', 3200); sfx('quest'); }
    else banner('STUNT JUMP', `${m} M`, m > was ? 'New best on this ramp' : `Best ${Math.max(m, was)} m`, '', 2400); }
  else banner(a.bad ? 'STUNT JUMP FAILED' : 'SHORT', `${m} M`, a.bad ? 'Clean landings only' : `Clear ${need} m to complete it`, 'warn', 2400);
  save();
}
/* ---------- the elk run: eight glowing gates in a loop round the camp, ridden in order against the clock ---------- */
let run = null;
function startRun() {
  if (!(P.stats.mounts || []).includes('elk')) return;
  if (boss || trial || duel || raid || P.dead || clock.hollowAt) { toast('Not now. Finish the fight first.'); sfx('deny'); return; }
  const c = world.spawn, a0 = Math.atan2(P.y - c.y, P.x - c.x), gates = [];
  for (let i = 0; i < 8; i++) {
    const a = a0 + (i + 1) / 8 * Math.PI * 2; let g = null;
    for (let k = 0; k < 24 && !g; k++) { const d = 230 + (k % 6) * 22 - (k > 11 ? 120 : 0), x = c.x + Math.cos(a + (k % 3 - 1) * 0.12) * d, y = c.y + Math.sin(a + (k % 3 - 1) * 0.12) * d * 0.8; if (walkable(x, y) && !blocked(x, y, 8)) g = { x, y }; }
    if (g) gates.push(g);
  }
  if (gates.length < 5) { toast('No clear track here. Try again from another side of town.'); sfx('deny'); return; }
  if (!P.riding) ride(true);
  run = { gates, i: 0, t0: time }; toggleBag(false); qtT = 0;
  banner('ELK RUN', `${gates.length} GATES`, 'Ride through each glowing gate in order. Leave the saddle and the run ends.', '', 2600); sfx('quest');
}
function endRun(why) { if (!run) return; run = null; qtT = 0; if (why) { toast(why); sfx('deny'); } }
function updateRun() {
  if (!run) return;
  if (!P.riding || P.dead || boss || trial || duel) return endRun('You left the saddle. The run is over.');
  const t = time - run.t0; if (t > 150) return endRun('Too slow. The gates fade.');
  const g = run.gates[run.i];
  if (Math.hypot(P.x - g.x, (P.y - g.y) * 1.3) < 18) {
    run.i++; sfx('pickup'); burst(g.x, g.y - 8, '#48f5d6', 14, 50, 0.5, -30); rings.push({ x: g.x, y: g.y - 4, r: 22, max: 0.4, life: 0.4, col: '#48f5d6' }); qtT = 0;
    if (run.i >= run.gates.length) {
      const secs = Math.round(t * 10) / 10, best = P.stats.runBest, first = !best;
      if (!best || secs < best) P.stats.runBest = secs;
      const xp = 30 + FLOOR * 10; gainXP(xp); if (first) P.inv.coin = (P.inv.coin || 0) + 20;
      banner('ELK RUN · DONE', secs + ' SECONDS', !best ? `First run! +${xp} XP · +$20` : secs < best ? `New best, ${(best - secs).toFixed(1)}s faster · +${xp} XP` : `Best ${best}s · +${xp} XP`, '', 3000);
      sfx('level'); chat('', `${P.name} rode the elk run in ${secs}s.`, 'sys'); run = null; renderInv(); checkFeats(); save();
    }
  }
}
{ const k = document.createElement('canvas'); k.width = k.height = 34; drawElk(k.getContext('2d'), 15, 33, 1, 0, false); ICON_URL['mount:elk'] = k.toDataURL(); ITEM_NAMES['mount:elk'] = 'Mount: frost elk'; ITEM_NAMES['mount:dragon'] = 'Mount: sky dragon'; ICON_URL['mount:dragon'] = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="34" height="34"><text x="12" y="18" font-size="17" text-anchor="middle">🐉</text></svg>'); }
function preparePet(kind) {
  if (!pet || pet.kind !== kind) pet = { kind, x: P.x - 10, y: P.y + 4, face: 1, t: 0, dig: rand(40, 80), moving: false };
  pet.tint = petColors[P.stats.petColors?.[kind]] || '';
}
function petTick(dt) { keepsakeTick(dt); childTick(dt); HUNT.tick(dt);
  const kind = P.stats.pet; if (!kind || P.dead) { pet = null; return; }
  preparePet(kind);
  pet.joy = Math.max(0,(pet.joy || 0)-dt);
  const playing = pet.joy && pet.reaction === 'play' && !SET.reduceMotion && !SET.calm;
  const angle = P.angle + (playing ? (1-pet.joy/1.6)*Math.PI*2 : 0);
  const tx = P.x - Math.cos(angle)*15, ty = P.y - Math.sin(angle)*9 + 4;
  const d = Math.hypot(tx - pet.x, ty - pet.y);
  pet.t += dt; pet.moving = d > 7;
  if (d > 220) { pet.x = tx; pet.y = ty; burst(pet.x, pet.y - 6, '#ffffff', 8, 30); }
  else if (pet.moving) { const sp = Math.min(120, 20 + d * 3) * dt; pet.x += (tx - pet.x) / d * sp; pet.y += (ty - pet.y) / d * sp; if (Math.abs(tx - pet.x) > 2) pet.face = tx > pet.x ? 1 : -1; }
  if (kind === 'whelp' && (pet.zap = (pet.zap || 0) - dt) <= 0) { let best = null, bd = 90; for (const e of enemies) if (!e.dead && !e.fade && (!e.gang || BRAWL.active)) { const d = dist(e, pet); if (d < bd) { bd = d; best = e; } } if (best) { pet.zap = 2.4; damage(best, Math.round(2 + P.lvl * 0.4), Math.atan2(best.y - pet.y, best.x - pet.x), { el: 'pyro', col: '#ff6a2b' }); burst(best.x, best.y - 8, '#d08aff', 10, 50); sfx('zap'); } else pet.zap = 0.5; }
  if (kind === 'shiba' && (pet.bark = (pet.bark || 0) - dt) <= 0) { pet.bark = 1; if (enemies.some(e => !e.dead && dist(e, P) < 120)) { pet.bark = 9; float(pet.x, pet.y - 22, 'woof!', '#ffd0a0'); sfx('howl'); } }
  if (kind === 'hare' && FLOOR === 1 && !pet.moving && !boss && (pet.dig -= dt) <= 0) { pet.dig = rand(50, 90) / (1 + (petLvl('hare') - 1) * 0.12); give('berry', 1, pet.x, pet.y - 12); burst(pet.x, pet.y, '#6b4630', 6, 25); float(pet.x, pet.y - 20, 'dug up!', '#92f9e7'); }
}
/* ---------- loot: trinkets with a rarity and one bonus; you wear one. Rare named creatures always drop one ---------- */
const RARITY = [['Common', '#c3cfe0', 1, 'Worn'], ['Uncommon', '#5fe08a', 1.6, 'Fine'], ['Rare', '#47b8ff', 2.4, 'Gleaming'], ['Epic', '#b47cff', 3.4, 'Mythic']];
const TRINKETS = { hp: ['Charm', 'of Vigor', 8, v => `+${v} max HP`], dmg: ['Ring', 'of Edge', 0.9, v => `+${v} damage`], crit: ['Fang', 'of the Hawk', 4, v => `+${v}% critical hits`],
  speed: ['Feather', 'of Wind', 4, v => `+${v}% speed`], xp: ['Tome', 'of Insight', 5, v => `+${v}% XP`], warm: ['Emberstone', 'of Hearth', 12, v => `${v}% less cold`] };
const RARE_NAMES = { slime: ['Glub the Unmelting', 'Old Wobble'], wolf: ['Greyjaw', 'Frostfang'], shade: ['The Whisper', 'Hollow-eye'], ember: ['Cinderling Prime', 'Wickbiter'], boar: ['Tusk-of-Ash', 'Old Soot'] };
/* ---------- paths: a light class choice, free to swap at camp, opened at level 3 ---------- */
const PATHS = { '': ['Wanderer', 'No path. Balanced.'], warden: ['Guardian', '+25 max HP and 25% less damage taken, but 15% less damage dealt. Stands in front.'], reaver: ['Reaver', '+25% damage and +8% crit, but takes 20% more damage.'], mender: ['Mender', 'Every third strike heals you and your party for 5. 15% less damage dealt.'] };
const path = () => P.lvl >= 3 ? (P.stats.path || '') : '';
const pathDmg = () => ({ warden: 0.85, reaver: 1.25, mender: 0.85 })[path()] || 1;
function setPath(k) { if (P.lvl < 3) return; if (path() === 'warden') { P.maxHp -= 25; P.hp = Math.min(P.hp, P.maxHp); } P.stats.path = k; if (k === 'warden') P.maxHp += 25; sfx('craft'); if (k) { toast(`You walk the path of the ${PATHS[k][0]}.`); burst(P.x, P.y - 14, '#48f5d6', 14, 50, 0.6, -20); } save(); }
const worn = () => (P.stats.trinkets || [])[P.stats.wornI ?? -1] || null;
let CUTS = null; const cutPlay = (id, c) => !!(CUTS && started && CUTS.play(id, c)); // proper cutscenes (initialised after the brawl, further down)
let BOND = null, TX = null, HP = null, CV = null;
const GLD = initGliders({ P, sfx, toast, save }); // the glider you fly with
let SHOP = null; // Aozora Online, the shopping app (initialised with the phone) // relationships (initialised with the skills)
let SKATE = null; // the skateboard (initialised with the skills)
let SK = null; // skills (initialised after Home Life)
let SHIFT = null; // café job (initialised with the skills)
let LIFE = null; // Home Life: needs, mood, the kitchen (initialised with the home, further down)
const bonus = s2 => { const w = worn(), dd = P.dish && DISHES[P.dish.id]; return (LIFE ? LIFE.bonus(s2) : 0) + (SK ? SK.bonus(s2) : 0) + (BOND ? BOND.bonus(s2) : 0) + (dd && dd.stat === s2 ? dd.v : 0) + (w && w.s === s2 ? w.v : 0) + (s2 === 'dmg' ? P.stats.hone || 0 : 0) + (s2 === 'crit' && P.stats.kon && P.stats.kon.own && P.stats.kon.own.charm ? 3 : 0) + (s2 !== 'hp' && ATTRS[s2] ? ((P.stats.attr || {})[s2] || 0) * ATTRS[s2][1] : 0); };
/* ---------- attributes: one point per level past the first, ten at most in each; free to reset at any time ---------- */
const ATTRS = { dmg: ['Might', 0.4, '⚔', v => `+${Math.round(v * 10) / 10} damage`], hp: ['Vigor', 5, '♥', v => `+${v} max HP`], crit: ['Focus', 1, '✦', v => `+${v}% crit chance`], speed: ['Swiftness', 1, '➹', v => `+${v}% speed`] };
const attrSpent = () => Object.values(P.stats.attr || {}).reduce((t, v) => t + v, 0);
const attrPts = () => Math.max(0, P.lvl - 1 - attrSpent());
function spendAttr(k) {
  const a = (P.stats.attr ||= {}); if (!attrPts() || (a[k] || 0) >= 10) { sfx('deny'); return; }
  a[k] = (a[k] || 0) + 1; if (k === 'hp') { P.maxHp += ATTRS.hp[1]; P.hp += ATTRS.hp[1]; } sfx('craft'); renderInv(); save();
}
function resetAttr() { const a = P.stats.attr || {}; P.maxHp -= (a.hp || 0) * ATTRS.hp[1]; P.hp = Math.min(P.hp, P.maxHp); P.stats.attr = {}; sfx('ui'); renderInv(); save(); }
function mkTrinket(minR = 0) {
  const roll = Math.random(), rr = Math.max(minR, roll < 0.5 ? 0 : roll < 0.8 ? 1 : roll < 0.95 ? 2 : 3), keys = Object.keys(TRINKETS), s2 = keys[Math.floor(Math.random() * keys.length)], [base, aff, k] = TRINKETS[s2];
  return { n: `${RARITY[rr][3]} ${base} ${aff}`, r: rr, s: s2, v: Math.max(1, Math.round(k * RARITY[rr][2])) };
}
function dropTrinket(x, y, minR = 0) {
  const t = mkTrinket(minR), list = (P.stats.trinkets ||= []);
  if (list.length >= 12) { const c = 5 * (t.r + 1); give('coin', c, x, y - 20); toast(`Trinket pouch full: ${t.n} became $${c}.`); return; }
  list.push(t); if (P.stats.wornI == null) P.stats.wornI = -1;
  float(x, y - 26, t.n, RARITY[t.r][1], true); sfx('quest'); burst(x, y - 10, RARITY[t.r][1], 14, 50, 0.8, -20); rings.push({ x, y, life: 0.5, max: 0.5, r: 22, col: RARITY[t.r][1] });
  toast(`Loot: ${t.n} (${RARITY[t.r][0]}) · ${TRINKETS[t.s][3](t.v)}. Wear it from Phone → Backpack.`, 4200); chat('', `${P.name} found ${t.n}.`, 'sys'); save();
}
function wearTrinket(i) { // one at a time; max HP moves with it
  const old = worn(); if (old && old.s === 'hp') { P.maxHp -= old.v; P.hp = Math.min(P.hp, P.maxHp); }
  P.stats.wornI = P.stats.wornI === i ? -1 : i; const w = worn(); if (w && w.s === 'hp') P.maxHp += w.v; sfx('craft'); save();
}
function scrapTrinket(i) { const list = P.stats.trinkets, t = list[i]; if (!t) return; if (P.stats.wornI === i) wearTrinket(i); list.splice(i, 1); if (P.stats.wornI > i) P.stats.wornI--; give('coin', 5 * (t.r + 1), P.x, P.y - 24); save(); }
function makeRare(e) { const names = RARE_NAMES[e.kind]; if (!names) return e; e.rare = pick(names); e.hp = e.max = e.max * 3 + 8; return e; }
const TITLES = [['', () => true], ['Good Samaritan', () => (P.stats.goodDeeds || 0) >= 5], ['Street Artist', () => { const [a, b] = TAGS.count(); return b > 0 && a >= b; }], ['Kindred Spirit', () => Object.keys(P.stats.friend || {}).some(id => PARTY.flv(+id).L >= 10)], ['Slime-bane', () => ((P.stats.k || {}).slime || 0) >= 25], ['Wolf-bane', () => P.stats.wolves >= 10], ['the Builder', () => P.stats.walls >= 50], ['the Angler', () => (P.stats.fish || 0) >= 10],
  ['Hollow-slayer', () => P.bossKills >= 1], ['Merrymaker', () => (P.stats.fest || 0) >= 1], ['Stag-breaker', () => P.stats.stags >= 1], ['Rare-hunter', () => (P.stats.rares || 0) >= 3], ['Friend of the Agency', () => (P.stats.npcDone || 0) >= 8], ['the Generous', () => (P.stats.gifts || 0) >= 5], ['Odd-jobber', () => (P.stats.jobsDone || 0) >= 10], ['the Delver', () => (P.stats.trials || 0) >= 3], ['Champion of the Agency', () => repRank() >= 4], ['the Unwritten', () => storyDone() >= 10], ['the Returner', () => storyDone() >= 20], ['Namekeeper', () => storyDone() >= 30], ['the Unmirrored', () => storyDone() >= 40], ['the Found', () => P.stats.ending === 'step'], ['Doorkeeper', () => P.stats.ending === 'stay']];
/* ---------- Frostfest: in December the camp strings coloured lights round the shrine, and the shrine leaves a gift each day ---------- */
const FEST = new Date().getMonth() === 11 || /[?&]fest/.test(location.search);
function festGift() {
  if (!FEST) return; const today = new Date().toDateString(); if (P.stats.festDay === today) return;
  P.stats.festDay = today; P.stats.fest = (P.stats.fest || 0) + 1;
  P.inv.coin = (P.inv.coin || 0) + 15; P.inv.cooked = (P.inv.cooked || 0) + 2; P.inv.tonic = (P.inv.tonic || 0) + 1;
  setTimeout(() => { banner('FROSTFEST', 'A GIFT AT THE SHRINE', '+$15 · 2 cooked meals · a red tonic. Come back tomorrow for another.', 'level', 3600); sfx('quest'); chat('', 'Frostfest: the agency has strung lights round the plaza.', 'sys'); renderInv(); save(); }, 2400);
}
/* ---------- fishing: stand at the water with a rod, cast, wait for the bite, reel in time ---------- */
let fishing = null;
function fishSpot() { // the first water within reach in the direction you face
  if (FLOOR === 2 || FLOOR === 4 || FLOOR === 5) return null;
  const dx=Math.cos(P.angle),dy=Math.sin(P.angle);
  for(let d=14;d<=44;d+=6){
    const x=P.x+dx*d,y=P.y-2+dy*d;
    if(!wetAt(x,y))continue;
    let reach=0;
    while(reach<18 && wetAt(x+dx*(reach+6),y+dy*(reach+6)))reach+=6;
    return {x:x+dx*reach,y:y+dy*reach};
  }
  return null;
}
function castLine(w) { fishing = { x: w.x, y: w.y, t: rand(2.2, 6) * (1 - (skillLvl('fish') - 1) * 0.05), bite: 0, age: 0, px: P.x, py: P.y }; sfx('ui'); rings.push({ x: w.x, y: w.y, life: 0.5, max: 0.5, r: 8, col: '#bfe0ff' }); burst(w.x, w.y, '#bfe0ff', 5, 20, 0.4); }
function reel() {
  const f = fishing; if (!f) return; fishing = null;
  if (f.bite <= 0) { toast('Too early. Wait for the splash.'); sfx('deny'); return; }
  const r = Math.random(); burst(f.x, f.y, '#bfe0ff', 12, 50, 0.5, -40); sfx('pickup'); P.stats.fish = (P.stats.fish || 0) + 1; localEvent('fish');
  skillUp('fish', 2); if (skillLuck('fish')) give('fish', 1, P.x, P.y - 34);
  if (r > 0.985) dropTrinket(P.x, P.y); else if (r < 0.74) give('fish', 1, P.x, P.y - 26); else if (r < 0.86) { give('fish', 2, P.x, P.y - 26); float(P.x, P.y - 38, 'A big one!', '#48f5d6'); } else if (r < 0.94) { give('coin', 4 + Math.floor(Math.random() * 6), P.x, P.y - 26); float(P.x, P.y - 38, 'A lost purse!', '#48f5d6'); } else give(r < 0.97 ? 'iron' : 'essence', 1, P.x, P.y - 26);
  if(r<.86){
    const species=clock.rain?'Storm trout':clock.night?'Moon eel':P.car?.skiff?'Bluefin bonito':'Silver bream';
    const grams=Math.round(rand(240,r<.74?1800:4600));
    const log=P.stats.angling??={};
    const record=grams>(log[species]||0);
    if(record) log[species]=grams;
    const perfect=f.bite>=.72;
    if(perfect) skillUp('fish',1);
    toast([species,(grams/1000).toFixed(2)+' kg',record?'New best':'',perfect?'Perfect +1 skill':''].filter(Boolean).join(' · '),2600);
  }
  gainXP(4); checkFeats(); checkQuest();
}
function fishTick(dt) {
  const f = fishing; if (!f) return;
  if (P.dead || Math.hypot(P.x - f.px, P.y - f.py) > 3 || P.atkT > 0 || P.art) { fishing = null; return; } // moving or fighting pulls the line in
  f.age += dt;
  if (f.bite > 0) { f.bite -= dt; if (f.bite <= 0) { fishing = null; toast('It got away.'); sfx('deny'); } }
  else if ((f.t -= dt * (clock.rain ? 1.8 : 1)) <= 0) { f.bite = 1.1; sfx('slamWarn'); buzz(30); burst(f.x, f.y, '#ffffff', 8, 40, 0.4, -30); rings.push({ x: f.x, y: f.y, life: 0.4, max: 0.4, r: 12, col: '#ffffff' }); }
  else if (Math.random() < dt * 0.8) rings.push({ x: f.x + rand(-2, 2), y: f.y, life: 0.6, max: 0.6, r: 6, col: '#8fb8ff' });
}
/* ---------- other players: tap one to wave, party up, hand over a gift or look them over; chat and emotes for everyone near ---------- */
const EMOTES = { wave: '👋', cheer: '🎉', heart: '❤️', laugh: '😂', thumbs: '👍', dance: '💃' };
const REPLY = [
  [/gps|directions|lost|navigate|route/i, () => ['Pin a spot on the map. Mint arrows lead there, gold ones lead to your quest.', 'Your phone has GPS. Pick a place and watch the next corner.']],
  [/driv|steer|brake|reverse|boost|\bcar\b/i, () => ['Hold Brake through the stop to reverse. Give it a beat.', 'I brake before the corner and hit Boost after it.', 'Try Soft steering in Settings on the long roads.']],
  [/ramen|hungry|lunch|eat\b|dinner/i, () => ['Nettle’s! Get a seat by the window.', 'I vote ramen. My lunch was one berry.', 'I was saving a snack for the road. Emphasis on was.']],
  [/meet|hang out|numbers|text me/i, () => ['Socialize first, then swap numbers. You can make plans in Texts.', 'I like meeting by the fountain. You can hear it from the street.']],
  [/sad|lonely|rough day|tired|stressed/i, () => ['We can take it slow. No race today.', 'Want some company? Invite me and we can walk.', 'Take a breather. The gates can wait.']],
  [/money|earn|pay|job/i, () => ['Try the Work app. I started with deliveries.', 'The job board is my first stop when I’m broke.']],
  [/rain|weather|storm/i, () => [clock.rain ? 'My socks are officially a lost cause.' : 'Dry for now. Time for a walk?', 'I like the way the signs reflect on wet pavement.']],
  [/music|radio|song/i, () => ['I put the radio on and missed my turn twice.', 'Lo-fi for late drives. What’s yours?']],
  [/quest|mission|objective/i, () => ['Gold arrows point to your objective. A manual pin takes priority.', 'Check the quest chip. I keep forgetting the last step too.']],

  [/\b(hi|hello|hey|yo|sup|hola)\b/i, n => [`hey ${n}!`, 'hi hi', 'o/', 'yo', `welcome ${n}`]],
  [/party|group|lfg|team|join/i, () => ['sure, tap me and hit Invite', 'invite me!', 'im down, send an invite']],
  [/help|how do|where|what do/i, () => ['check the job board by the shrine', 'talk to Ilsa, she has quests', 'build a bed, sleeping in it gives bonus xp', 'a ! over someone = they have a quest']],
  [/thank|thx|\bty\b/i, () => ['np!', 'anytime', 'ofc']], [/\b(gg|nice|wp|pog)\b/i, () => ['gg', 'ggs', 'lets gooo']], [/bye|cya|gtg|gn\b/i, () => ['cya!', 'o/', 'gn!']],
  [/trade|give|gift|spare/i, () => ['i could use some cooked meat tbh', 'got any hides?', 'tap me and hit Give :)']],
  [/boss|hollow|stag|bell/i, () => ['ring the bell when ur ready, ill come', 'bring food for the boss', 'dodge the slam!!']],
  [/build|house|home|base/i, () => ['my house is just four walls lol', 'put decor near your bed, more rested xp', 'drag to build a whole row btw']],
];
const BOT_LIKES = ['cooked', 'hide', 'berry', 'iron', 'wood'];
bots.forEach((b, i) => { b.lvl = 2 + (b.name.length * 7 + i * 3) % 7; b.likes = BOT_LIKES[i % BOT_LIKES.length]; b.friend = 0; });
const peerParty = new Set(); let socialT = null, socialTab = '', invited = null, partyInit = false;
const partyBots = () => bots.filter(b => b.party);
const partySize = () => partyBots().length + [...peerParty].filter(id => net.peers.has(id)).length;
const whoPos = w => ({ x: w.rx ?? w.x, y: w.ry ?? w.y });
function emote(w, e) { w.emo = e; w.emoT = 2.4; }
function doEmote(e, target) {
  if (P.dead) return; emote(P, e); net.post({ t: 'emote', e }); sfx('ui');
  const b = target && target.bot ? target : bots.filter(b => dist(b, P) < 70).sort((a, c) => dist(a, P) - dist(c, P))[0];
  if (b) setTimeout(() => { emote(b, e === 'thumbs' ? 'thumbs' : e); b.face = faceAngle(Math.atan2(P.y - b.y, P.x - b.x)); b.t = 0; b.tx = b.x; b.ty = b.y; }, 450 + Math.random() * 500);
}
function say(msg) {
  msg = msg.trim().slice(0, 80); if (!msg || P.dead) return;
  const wm = msg.match(/^\/(?:w|whisper|tell)\s+(\S+)\s+(.+)/i);
  if (wm) { // whisper a wanderer by name, wherever they are
    const b = bots.find(b => b.name.toLowerCase() === wm[1].toLowerCase()) || bots.find(b => b.name.toLowerCase().startsWith(wm[1].toLowerCase()));
    if (!b) { toast(`No one called “${wm[1]}” is on this floor.`); sfx('deny'); return; }
    chat('→ ' + b.name, wm[2], 'wh me'); sfx('ui');
    const hit = REPLY.find(([re]) => re.test(wm[2])), lines = hit ? hit[1](P.name) : ['hey :)', 'whats up', 'sup', 'on my way', 'what do you need?', 'busy but yeah', 'haha hi'];
    setTimeout(() => chat(b.name + ' →', pick(lines), 'wh'), 900 + Math.random() * 1200); return;
  }
  const pm = msg.match(/^\/(?:p|party)\s+(.+)/i);
  if (pm) { const party = bots.filter(b => b.party); if (!party.length) { toast('You are not in a party. Tap a wanderer to invite them.'); sfx('deny'); return; }
    chat(P.name, pm[1], 'party me'); const b = pick(party), hit = REPLY.find(([re]) => re.test(pm[1]));
    setTimeout(() => chat(b.name, pick(hit ? hit[1](P.name) : ['ok', 'got it', 'on it', 'lead the way', 'yep']), 'party'), 800 + Math.random() * 900); return; }
  if (msg[0] === '/') { const e = msg.slice(1).toLowerCase(); if (EMOTES[e]) doEmote(e); else { chat('', 'Commands: /w name message (whisper) · /p message (party) · emotes: /' + Object.keys(EMOTES).join(' /'), 'sys'); } return; }
  P.say = msg; P.sayT = 4; chat(P.name, msg, 'me'); net.post({ t: 'chat', msg });
  const near = bots.find(b => msg.toLowerCase().includes('@' + b.name.toLowerCase())) ||
    bots.filter(b => b.party || dist(b, P) < 170).sort((a, c) => dist(a, P) - dist(c, P))[0] ||
    (SET.chatter ? pick(bots) : null); if (!near) return;
  const hit = REPLY.find(([re]) => re.test(msg)), lines = hit ? hit[1](P.name) : Math.random() < (SET.chatter ? 0.8 : 0.4) ? ['Tell me more?', 'Wait, what happened next?', 'You and me both.', 'That sounds like a story.', 'I was just thinking about that.', 'Okay, I need the long version.'] : null;
  if (lines) setTimeout(() => botSay(near, pick(lines)), 800 + Math.random() * 900);
}
net.on('chat', m => { if(exploringEclipse()||onForestPath())return; const p = net.peers.get(m.id); if (!p) return; p.say = String(m.msg).slice(0, 80); p.sayT = 4; chat(p.name || 'Wanderer', p.say); });
net.on('emote', m => { const p = net.peers.get(m.id); if (p && EMOTES[m.e]) emote(p, m.e); });
net.on('invite', m => { if (m.to !== net.id||onForestPath()||exploringEclipse()) return; const p = net.peers.get(m.id); if (!p) return; invited = m.id; toast(`${p.name || 'A wanderer'} invites you to a party. Tap them to answer.`, 4000); sfx('quest'); openSocial(p); });
net.on('accept', m => { if (m.to !== net.id) return; const p = net.peers.get(m.id); peerParty.add(m.id); toast(`${p ? p.name : 'They'} joined your party.`); sfx('quest'); renderSocial(true); });
net.on('leave', m => { if (m.to !== net.id || !peerParty.delete(m.id)) return; const p = net.peers.get(m.id); toast(`${p ? p.name : 'They'} left the party.`); renderSocial(true); });
net.on('gift', m => { if (m.to !== net.id || !ITEM_NAMES[m.item]) return; const p = net.peers.get(m.id); give(m.item, 1, P.x, P.y - 30); toast(`${p ? p.name : 'Someone'} gave you 1 ${ITEM_NAMES[m.item]}.`); save(); });
function personAt3(cx, cy) { let best = null, bd = 34 * DPR; for (const w of [...npcs, ...bots, ...net.peers.values()]) { const q = whoPos(w); if (dist(q, P) > 400) continue; const [x, y] = r3.toS(q.x, q.y, 16), d = Math.hypot(x - cx * DPR, y - cy * DPR); if (d < bd) { bd = d; best = w; } } return best; }
let startAt = 0;
function tapPerson(cx, cy) {
  if (performance.now() - startAt < 1200) return false; // the tap that dived in is not a tap on whoever stands behind the button
  // Use the same reach and story gates as the action button. A short
  // tap on the visible prop works after turning or zooming the camera.
  const f=P.stats.lostForest;
  if(r3&&f?.edition===1&&f.step<=1&&inForestChapter()&&!G3.indoor&&!paused){
    // A tap on the brass sun opens the same door as Inside. Never
    // treat an imprecise tap as Knock, which skips the playable rescue.
    if(f.step===1&&f.seen?.measure&&f.line==null){
      const door=nearbyChapterDoor();
      if(door?.chapterRoom==='keeperHome'){
        const [x,y,depth]=r3.toS(440.5*T,201.42*T,21);
        if(depth>0&&Math.hypot(cx*DPR-x,cy*DPR-y)<36*DPR){
          use(door);
          return true;
        }
      }
    }
    const stop=passage(f);
    if(f.step===0||stop?.id==='measure'){
      const target=stop||trail[0],low=stop?.id==='snare';
      const [x,y,depth]=r3.toS(target.x,target.y,low?4:6);
      const [u,v,far]=r3.toS(target.x,target.y,low?8:stop?27:39);
      if(depth>0&&far>0){
        const dx=u-x,dy=v-y,rx=cx*DPR-x,ry=cy*DPR-y;
        const along=clamp((rx*dx+ry*dy)/(dx*dx+dy*dy||1),0,1);
        if(Math.hypot(rx-along*dx,ry-along*dy)<34*DPR){
          if(forestActionReady())use({forest:true,k:'Inspect'});
          else toast(low?'Walk closer to the hare.':stop?'Walk closer to the red post.':'Walk closer to the lamp.',1700);
          return true;
        }
      }
      // The lamp and post get first refusal when silhouettes overlap.
      if(f.seen?.snare&&!f.seen.measure&&f.line==null){
        const hare=r3.scene.getObjectByName('Wayside hare');
        if(hare?.visible){
          const hx=hare.position.x*T,hz=hare.position.z*T;
          const [sx,sy,front]=r3.toS(hx,hz,5);
          if(front>0&&Math.hypot(cx*DPR-sx,cy*DPR-sy)<26*DPR&&Math.hypot(hx-P.x,hz-P.y)<2.4*T){
            openJournal('story');
            showFieldPlate('.harePlate');
            return true;
          }
        }
      }
    }
  }
  if(r3&&!paused&&nearWaymark()){
    const [sx,sy,depth]=r3.toS((SNARE[0]+.635)*T,(SNARE[1]+.18)*T,5);
    if(depth>0&&Math.hypot(cx*DPR-sx,cy*DPR-sy)<28*DPR){
      use({k:'Study',waymark:true});return true;
    }
  }
  if(r3&&!paused&&nearLarch()){
    const [x,z]=forestStations.resin;
    const [sx,sy,depth]=r3.toS(x*T,z*T,11);
    if(depth>0&&Math.hypot(cx*DPR-sx,cy*DPR-sy)<35*DPR){
      use({k:'Study',larch:true});return true;
    }
  }
  const w = r3 && personAt3(cx, cy); if (!w) return false;
  if (w.npc) { if (dist(w, P) < 60) openTalk(w); else toast(`Walk closer to talk to ${w.name}.`); } else openSocial(w);
  return true;
}
const roadCompany={
  Mira:['Mira','Pell keeps a dry bedroll for whoever comes in last.'],
  tobi_77:['Tobin','Step where the nails are. Bram showed me.'],
  Kestrel:['Kestrel','When the mist comes in, look low for the blue lamps.'],
  ashfern:['Ash','A cat stole half my fish at the post. I left her the rest.'],
  Duun:['Duun','The porter lets me ride back on the empty cart.']
};
function openSocial(w) {
  if(onForestPath()||exploringEclipse()){
    const traveler=w.bot&&roadCompany[w.name];
    if(!traveler||paused||P.dead)return;
    if(dist(w,P)>60){toast('Walk closer to speak to '+traveler[0]+'.');return}
    const turn=w.roadTurn||0;
    toast(traveler[0]+' — “'+roadGreeting(w.name,P.stats,clock,traveler[1],turn)+'”',4200);
    w.roadTurn=turn+1;
    return;
  }
  socialT = w; socialTab = ''; closeChest(); closeJobs(); closeTalk(); renderSocial(true); $('#pmenu').classList.add('open'); sfx('ui'); }
function closeSocial() { socialT = null; $('#pmenu').classList.remove('open'); }
let socialKey = '';
/* ---------- duels: a friendly bout with a wanderer. Nobody dies; first to break the other's guard wins ---------- */
let duel = null;
function startDuel(b) {
  if (duel || boss || trial || P.dead) { sfx('deny'); return; }
  const max = 34 + (b.lvl || 1) * 6 + P.lvl * 4; duel = { bot: b, hp: max, max, t: 3.2, said: 4, start: time, floor: P.maxHp * 0.15 };
  closeSocial(); botSay(b, pick(['you are on!', 'a duel? gladly', 'first to yield buys the stew', 'come on then'])); emote(b, 'cheer'); sfx('quest');
  chat('', `${P.name} challenged ${b.name} to a duel.`, 'sys');
}
function endDuel(won, why) {
  const d = duel, b = d.bot; duel = null; P.iT = 1.5;
  if (why) { toast(why); return; }
  if (won) { P.stats.duels = (P.stats.duels || 0) + 1; give('coin', 6, P.x, P.y - 24); gainXP(20); banner('DUEL', 'YOU WIN', `${b.name} yields`, 'level', 2200); sfx('level'); botSay(b, pick(['gg! well fought', 'ok ok i yield', 'you got me', 'rematch later?'])); emote(b, 'thumbs'); burst(b.x, b.y - 12, '#48f5d6', 16, 60, 0.7, -20); }
  else { banner('DUEL', 'YOU YIELD', `${b.name} wins this one`, '', 2200); sfx('deny'); botSay(b, pick(['gg, close one', 'good bout!', 'again any time'])); P.hp = Math.max(P.hp, Math.round(P.maxHp * 0.3)); }
  chat('', won ? `${P.name} won a duel against ${b.name}.` : `${b.name} won a duel against ${P.name}.`, 'sys'); SOC.event('duel', b.name); checkFeats(); save();
}
function duelStrike(b) { // the wanderer's cut: dodge it with a dash, or trade blows
  if (!duel || P.iT > 0 || P.dashT > 0.04 || dist(b, P) > 22) return;
  const n = 4 + FLOOR * 2 + Math.floor((b.lvl || 1) / 2);
  if (P.hp - n <= duel.floor) { endDuel(false); return; }
  hurt(n, b.x, b.y);
}
function duelTick(dt) {
  if (!duel) return; const b = duel.bot;
  if (boss || trial || P.dead) { endDuel(false, 'The duel is called off.'); return; }
  if (dist(b, P) > 240) { endDuel(false, 'You walked away from the duel.'); return; }
  if (duel.t > 0) { duel.t -= dt; const n = Math.ceil(duel.t); if (n < duel.said) { duel.said = n; float(P.x, P.y - 40, n > 0 ? String(n) : 'Duel!', '#48f5d6', true); sfx(n > 0 ? 'ui' : 'swing3'); } return; }
  if (time - duel.start > 75) endDuel(duel.hp / duel.max < P.hp / P.maxHp);
}
// a portrait on a canvas: the 3D body rendered in a little studio
function face(sel, look, o) { const c = typeof sel === 'string' ? $(sel) : sel; if (!c || !r3) return; const im = r3.portrait(look, o); if (!im) return; if (c.width !== im.width) { c.width = im.width; c.height = im.height; } const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); }
const NPC_AV = { ilsa: 2, bram: 6, pell: 6, nettle: 3, ada: 5, sable: 1, wren: 2, vara: 1 };
function npcX(n) {
  const actor=P.stats.lostForest?.college && termCast.get(n.id);
  if(actor)return {sword:false,avatar:actor.avatar,age:18,relation:actor.relation};
  return {sword:false,face:n.name.length%5,skirt:n.name.length%2===0,avatar:NPC_AV[n.id]||1+n.name.length%5};
}
function renderSocial(force) {
  const w = socialT; if (!w) return;
  const inP = w.bot ? !!w.party : peerParty.has(w.id), key = [w.name, inP, socialTab, invited, w.friend, socialTab === 'give' ? JSON.stringify(P.inv) : ''].join('|'); if (!force && key === socialKey) return; socialKey = key;
  face('#pFace', w.look || {}, { bust: 1, extra: w.bot ? { face: w.name.length % 5 } : {} });
  $('#pName').innerHTML = `<b>${inP ? '★ ' : ''}${w.name || 'Wanderer'}${w.friend >= 3 ? ' <i>♥ friend</i>' : ''}</b><small>Lv ${w.lvl || 1} · ${inP ? 'in your party' : w.bot ? 'wanderer' : 'player in another tab'}</small>`;
  const em = Object.entries(EMOTES).slice(0, 5).map(([k, v]) => `<button data-emo="${k}" aria-label="${k}">${v}</button>`).join('');
  const give = socialTab === 'give' ? `<div class="pgive">${ITEMS.filter(k => P.inv[k] > 0).map(k => `<button class="slot" data-give="${k}"><img src="${ICON_URL[k]}" alt="${ITEM_NAMES[k]}"><b>${P.inv[k]}</b></button>`).join('') || '<i>Your bag is empty.</i>'}</div>` : '';
  const info = socialTab === 'info' ? `<div class="pinfo">${w.bot ? `<span>Blade</span><b>${BLADES[Math.min(5, 1 + Math.floor(w.lvl / 2))]}</b><span>Likes</span><b>${ITEM_NAMES[w.likes]}</b><span>Gifts from you</span><b>${w.friend}</b>` : `<span>Level</span><b>${w.lvl || 1}</b><span>Playing from</span><b>another tab on this device</b>`}</div>` : '';
  $('#pBody').innerHTML = `<div class="pemo">${em}</div>${invited === w.id ? '<button data-soc="accept" class="go">✓ Accept party invite</button>' : ''}<div class="pact"><button data-soc="party" class="${inP ? '' : 'go'}">${inP ? '✕ Remove from party' : '🤝 Invite to party'}</button><button data-soc="give" class="${socialTab === 'give' ? 'on' : ''}">🎁 Give</button><button data-soc="info" class="${socialTab === 'info' ? 'on' : ''}">🔍 Inspect</button>${w.bot ? '<button data-soc="duel">⚔ Duel</button>' : ''}</div>${give}${info}`;
}
$('#pmenu').addEventListener('click', e => {
  const w = socialT; if (!w) return;
  if (e.target.closest('#pClose')) { closeSocial(); sfx('ui'); return; }
  const em = e.target.closest('[data-emo]'); if (em) { doEmote(em.dataset.emo, w); return; }
  const gv = e.target.closest('[data-give]');
  if (gv) { const k = gv.dataset.give, q = whoPos(w); if (!(P.inv[k] > 0)) return;
    if (Math.hypot(q.x - P.x, q.y - P.y) > 70) { toast('Too far away to hand it over.'); sfx('deny'); return; }
    P.inv[k]--; sfx('pickup'); float(q.x, q.y - 34, `+1 ${ITEM_NAMES[k]}`, '#92f9e7'); P.stats.gifts = (P.stats.gifts || 0) + 1;
    if (w.bot) { SOC.event('gift', w.name); w.friend += k === w.likes ? 2 : 1; emote(w, k === w.likes ? 'heart' : 'thumbs'); setTimeout(() => botSay(w, k === w.likes ? pick(['omg my favourite, ty!!', 'YES thank you', 'you remembered <3']) : pick(['ty!', 'oh nice, thanks', 'appreciate it'])), 500);
      if (w.friend >= 3 && !w.gave) { w.gave = true; setTimeout(() => { botSay(w, 'here, take this. friends share'); give('essence', 1, P.x, P.y - 30); give('cooked', 2, P.x, P.y - 22); }, 1800); } }
    else net.post({ t: 'gift', to: w.id, item: k });
    renderInv(); renderSocial(true); checkFeats(); save(); return; }
  const b = e.target.closest('[data-soc]'); if (!b) return; const a = b.dataset.soc;
  if (a === 'duel') { startDuel(w); return; }
  if (a === 'give' || a === 'info') { socialTab = socialTab === a ? '' : a; sfx('ui'); renderSocial(true); return; }
  if (a === 'accept') { peerParty.add(w.id); net.post({ t: 'accept', to: w.id }); invited = null; toast(`You joined ${w.name}'s party.`); sfx('quest'); renderSocial(true); return; }
  if (a === 'party') {
    const inP = w.bot ? !!w.party : peerParty.has(w.id);
    if (inP) { if (w.bot) { w.party = false; w.home = { x: w.x, y: w.y }; botSay(w, pick(['later!', 'gl out there', 'o7'])); } else { peerParty.delete(w.id); net.post({ t: 'leave', to: w.id }); } sfx('ui'); }
    else if (partySize() >= 3) { toast('Your party is full (3).'); sfx('deny'); }
    else if (w.bot) { w.party = true; sfx('quest'); emote(w, 'cheer'); setTimeout(() => botSay(w, pick(['lets go!', 'joined o7', 'right behind you', 'party time'])), 400); toast(`${w.name} joined your party. +10% XP while they are near.`); P.stats.partied = 1; SOC.event('party', w.name); }
    else { net.post({ t: 'invite', to: w.id }); toast(`Invite sent to ${w.name}.`); sfx('ui'); }
    P.stats.party = partyBots().map(b => b.name); renderSocial(true); checkFeats(); save();
  }
});
function socialTick(dt) {
  if (!partyInit && started) { partyInit = true; for (const b of bots) if ((P.stats.party || []).includes(b.name)) b.party = true; }
  for (const w of [P, ...bots, ...net.peers.values()]) { if (w.emoT > 0) w.emoT -= dt; if (w !== P && !w.bot && w.sayT > 0) w.sayT -= dt; } if (P.sayT > 0) P.sayT -= dt;
  if (socialT) { const q = whoPos(socialT); if (P.dead || (!socialT.bot && !net.peers.has(socialT.id)) || Math.hypot(q.x - P.x, q.y - P.y) > 260) closeSocial(); else renderSocial(); }
}
const partyNear = () => partyBots().filter(b => dist(b, P) < 240).length + [...peerParty].filter(id => { const p = net.peers.get(id); return p && Math.hypot(p.rx - P.x, p.ry - P.y) < 240; }).length;
/* chat bar */
function openChat() { if (!started || P.dead || exploringEclipse()) return; $('#chatbar').classList.add('open'); $('#chatIn').value = ''; renderHist(); $('#chatIn').focus(); input.x = input.y = 0; for (const k in keys) keys[k] = false; }
$('#chatHist').addEventListener('click', e => { const b = e.target.closest('[data-hist]'); if (b) { histTab = b.dataset.hist; renderHist(); $('#chatIn').focus(); } });
function closeChat() { $('#chatbar').classList.remove('open'); $('#chatIn').blur(); }
$('#quickChat').addEventListener('click', e => {
  const b = e.target.closest('[data-phrase]');
  if (b) { say(b.dataset.phrase); closeChat(); }
});
$('#chatbar').addEventListener('submit', e => { e.preventDefault(); say($('#chatIn').value); closeChat(); });
$('#chatbar').addEventListener('click', e => { const b = e.target.closest('[data-emo]'); if (b) { doEmote(b.dataset.emo); closeChat(); } else if (e.target.closest('#chatX')) closeChat(); });
$('#chatIn').addEventListener('keydown', e => { if (e.code === 'Escape') closeChat(); e.stopPropagation(); });
$('#party').addEventListener('click', e => { const el = e.target.closest('[data-who]'); if (!el) return; const w = bots.find(b => b.name === el.dataset.who) || [...net.peers.values()].find(p => p.id === el.dataset.who); if (w) openSocial(w); });
/* ---------- the camp folk: each has a chain of quests. Walk up, Talk, accept, come back when it is done ---------- */
const NPC_DEFS = {
  1: [
    { id: 'ilsa', name: 'Ilsa', role: 'Agency mentor', at: [-44, 32], look: { style: 'pony', hair: 'silver', coat: 'crimson', eye: '#3aa0e8', scarf: ['#e8f3ff', '#9aa6c4'] },
      idle: 'Keep your blade loose and your phone charged. Aozora bites back after dark.', quests: [
        { id: 'i1', title: "The Walking Bus", local: 'slime', t: 'hunt', key: 'slime', n: 5, goal: 'Defeat 5 static slimes', xp: 40, gift: [['cooked', 2]],
          offer: "Every morning I walk the rookies out to the meadow in pairs. This morning the last pair arrived with jelly up to their knees. Will you clear the path for tomorrow?",
          wait: "Five slimes outside Aozora. Stay past the last streetlight until the count is in.", done: "All twelve boots accounted for and only one wet sock. That one stepped in the fountain." },
        { id: 'i2', title: "Whistles at Dusk", local: 'wolf', t: 'hunt', key: 'wolf', n: 3, goal: 'Defeat 3 rime wolves (night)', xp: 70, gift: [['iron', 2]],
          offer: "The night walkers have a whistle code. Last night something in the trees whistled back. I promised I’d find out why before the next shift.",
          wait: "Look for three rime wolves after sunset outside town from day two onward. The city itself stays safe.", done: "Wind through a chipped fang. You should have seen the faces when I played the sound back." },
        { id: 'i3', title: "Borrowed Uniforms", local: 'shade', t: 'hunt', key: 'shade', n: 3, goal: 'Banish 3 shades (night)', xp: 90, gift: [['essence', 2]],
          offer: "Three patrol coats vanished off the line. Now people keep following figures in agency red out past the safe streets. Bring this little parade to an end.",
          wait: "Look for three shades at night. Come back when the road is quiet.", done: "I’ve sewn a silver stripe inside each cuff. Tomorrow’s rookies get to choose the colour." },
        { id: 'i4', title: "The Bell Drill", t: 'boss', key: 'hollow', n: 1, goal: 'Defeat the Hollow', xp: 160, gift: [['iron', 3], ['essence', 2]],
          offer: "Nobody wants to take the first position in a bell drill. Show them what the Hollow looks like when the fight is over. That part always gets left out.",
          wait: "Ring the shrine bell and defeat the Hollow. Your earlier victory counts.", done: "Six volunteers for tomorrow. One asked if you’d sign his lunchbox." },
        { id: 'i5', title: "Last One Out", t: 'trial', n: 1, goal: 'Clear the Barrow trial', xp: 140, gift: [['tonic', 2], ['iron', 2]],
          offer: "The Barrow was my final exam. I spent so long checking for stragglers I nearly missed the end myself. Give my trainees a run they can study.",
          wait: "Clear the Barrow trial on Floor 1. Any recorded finish will do.", done: "I put your time on the board. Below it the class wrote “Everybody home.” I’ll keep that bit." }
      ] },
    { id: 'bram', name: 'Old Bram', role: 'Builder', at: [-2, 50], look: { style: 'short', hair: 'chestnut', coat: 'amber', eye: '#5a6078', scarf: ['#7be08f', '#3f8f52'] },
      idle: 'Measure twice, cut once, then blame the wood.', quests: [
        { id: 'b1', title: "Eight Crooked Lines", t: 'build', n: 8, goal: 'Build 8 pieces', xp: 40, gift: [['wood', 10]],
          offer: "I’m making a booklet for first-time builders. Nobody believes my drawings because all the walls come out straight. Put down eight pieces and let me sketch the awkward bits.",
          wait: "Open Build and place eight new pieces. Floors and doors count too.", done: "See that little jog in the wall? Perfect place for a cupboard. That’s page one." },
        { id: 'b2', title: "The Short Bed", t: 'own', key: ['hbed'], n: 1, goal: 'Build a bed (needs a workbench)', xp: 60, gift: [['stone', 6]],
          offer: "My first bed was a thumb too short. Took me three winters to admit it. Can I borrow the measurements of yours for page two?",
          wait: "Build a workbench, then a bed from Home. Keep it standing when you come back.", done: "Plenty of room for toes. I’ve drawn an extra blanket at the foot in case anyone grows." },
        { id: 'b3', title: "What Stays Behind", t: 'own', key: ['chest'], n: 1, goal: 'Build a chest', xp: 50, gift: [['wood', 8]],
          offer: "People ask what they should keep in a chest. I tell them to start with the thing they’d hate to carry back from a long walk. Let’s give them a picture.",
          wait: "Put a chest near your workbench. You’ll find it under Home.", done: "I drew a spare key under the lid. Pell says that’s a terrible place for one. He’s right." },
        { id: 'b4', title: "Three Things You Like", t: 'decor', n: 3, goal: 'Place 3 decorations', xp: 90, gift: [['wood', 10], ['stone', 6]],
          offer: "Last page. Put up three things you like looking at on a rainy day. I’ll draw whatever you choose, even that ridiculous banner.",
          wait: "Choose three pieces from Decor. Leave them up for my sketch.", done: "There’s your room in the booklet. I left one corner blank so the next builder can draw something too." },
        { id: 'b5', title: "The First Printing", activity: 'Take a photo', counter: 'photos', qty: 1, n: 3, xp: 115, gift: [['tonic', 1]],
          ask: {"pell": "Give me a wide margin for binding. People tear the first page turning it with cold hands.", "nettle": "Print the big words twice as big. And make the cover safe for a bowl of soup."},
          offer: "The booklet’s ready. Pell has the paper and Nettle has opinions about my handwriting. Get their notes and take a photo for the cover before I print fifty mistakes.",
          wait: "Check the cover with Pell and Nettle. Frame a picture for it in Photo mode.", done: "Large letters, wipe-clean covers and a space for the owner’s name. Yours is the first copy." }
      ] },
    { id: 'pell', name: 'Pell', role: 'Corner-store owner', at: [40, 62], look: { style: 'spiky', hair: 'gold', coat: 'violet', eye: '#3fae6a', scarf: ['#47b8ff', '#2a6fb0'] },
      idle: 'Everything has a price. Mine are fair, mostly. A rod will pay for itself at the lake.', quests: [
        { id: 'p1', title: "Pencil on a String", t: 'deliver', key: 'wood', qty: 4, n: 5, xp: 55, gift: [['tonic', 1]],
          ask: {"bram": "A square base so it won’t roll. I’ll put a drawer in for the sharpener."},
          offer: "Somebody keeps walking off with my counter pencil. Bram wants to tie it down. See if he’ll design a little stand while you collect the timber.",
          wait: "Get Bram’s advice and bring the wood here. Trade is still open.", done: "The stand has a little drawer. I opened it and found three more pencils." },
        { id: 'p2', title: "The Unclaimed Parcel", activity: 'Cook portions', counter: 'cooked', qty: 2, n: 3, xp: 70, gift: [['tonic', 1]],
          ask: {"nettle": "Blue string with a double knot? That’s Pell’s usual. Did he lose his own lunch again?"},
          offer: "A parcel’s been sweating on my shelf since breakfast. Smells delicious. Find out if Nettle recognises the wrapping, then help me replace what spoiled.",
          wait: "Ask at the ramen stall. Cook twice or use Cook all with two portions.", done: "It was my lunch. I’d put my own name down as the sender. We’ll split the fresh one." },
        { id: 'p3', title: "Small Change", t: 'deliver', key: 'gel', qty: 2, n: 3, xp: 85, gift: [['tonic', 1]],
          ask: {"ilsa": "My trainees use a saucer at roll call. Paint the edge blue so they know where to aim."},
          offer: "The rookies pay in coins so tiny they roll under the counter. Ilsa wants a better system. I want to stop crawling around on my knees.",
          wait: "Get Ilsa’s suggestion and bring gel to stick the new tray down.", done: "A saucer with a blue rim. The first customer tipped it up to see where I bought it." },
        { id: 'p4', title: "Saturday Market", activity: 'Dollars earned selling goods', counter: 'sold', qty: 10, n: 12, xp: 100, gift: [['tonic', 1]],
          ask: {"mei": "I only need the cool half. The rabbits get sleepy in the sun.", "kaji": "Half a stall is plenty if I can hang the radio overhead."},
          offer: "We’re trying a morning market for people without a storefront. Mei and Kaji both asked for the shady corner. Get their measurements and test the market with a few sales.",
          wait: "Get both stall sizes. Test the market by selling $10 worth of goods at a shop.", done: "Two half stalls under one wide awning. Somehow I ended up in the sun." },
        { id: 'p5', title: "Closing the Books", t: 'deliver', key: 'berry', qty: 5, n: 7, xp: 115, gift: [['tonic', 1]],
          ask: {"ilsa": "I thought Nettle covered it. The trainees have been whispering about a surprise.", "nettle": "I saw the whole class putting coins in an envelope. They made me promise to keep two seats free."},
          offer: "One last blank in my accounts. Someone has been paying for breakfast for the whole training class. Ask around, quietly. I’d like to send a thank-you.",
          wait: "Talk to Ilsa and Nettle. I need berries for the thank-you basket.", done: "They each thought the other was doing it. Turns out the class saved their first wages to take their teachers out." }
      ], shop: { rod: 30, 'pet:hare': 45, 'mount:elk': 120, tonic: 15, wood: 2, stone: 2, hide: 7, iron: 14 } },
    { id: 'kaji', name: 'Kaji', role: 'Aozora Arms · gun shop', at: [-216, -296], look: { style: 'short', hair: 'ink', coat: 'night', eye: '#8fd3ff', scarf: ['#3a4256', '#20263a'] },
      idle: 'Licensed, registered, and none of my business what you point it at, as long as it is not people. The slimes in the drains do not count.', quests: [
        { id: 'k1', title: "Static on Channel Two", activity: 'Switch car stations', counter: 'radioChanges', qty: 2, n: 3, xp: 55, gift: [['tonic', 1]],
          ask: {"bram": "I hear that same count at the crossing. Try facing the aerial away from the road."},
          offer: "Every morning my shop radio picks up a man counting backwards. Bram’s good with odd noises. Ask him to listen, then try changing stations in a car.",
          wait: "Ask Bram, get into a car and tap the radio twice to test the signal.", done: "It’s the countdown at the pedestrian crossing. I spent a week trying to decode a traffic light." },
        { id: 'k2', title: "The Missing Chorus", t: 'deliver', key: 'gel', qty: 3, n: 4, xp: 70, gift: [['tonic', 1]],
          ask: {"nettle": "The word is spoon. It’s a song about washing up. Here, I wrote it all down."},
          offer: "Now the radio works, I keep hearing half a song. Nettle hums the rest while she cooks. Get me the words and something to keep this dial from slipping.",
          wait: "Ask Nettle for the chorus. Slime gel should hold the dial.", done: "She wrote the words on a napkin. There’s a soup stain right where I’ve been singing “moon”." },
        { id: 'k3', title: "A Voice for the Night", activity: 'Take a vehicle out', counter: 'drives', qty: 1, n: 3, xp: 85, gift: [['tonic', 1]],
          ask: {"ilsa": "Call out the west turn twice. The signs disappear behind blossom in spring.", "pell": "I lock up when the kettle boils at ten. Anyone waiting outside gets tea."},
          offer: "I’m starting a late broadcast for people walking home. Check the route in a vehicle. Ask the patrol about dark corners and Pell when he locks up.",
          wait: "Check with Ilsa and Pell. Take a car or bike out for a road test.", done: "First caller got all the way home before the music ended. Left the line open so we could hear the kettle." },
        { id: 'k4', title: "Weather by Ear", activity: 'Pet a street animal', counter: 'petted', qty: 1, n: 2, xp: 100, gift: [['tonic', 1]],
          ask: {"mei": "If Miso sneezes on a clear day, bring the cushions inside. She’s never been wrong."},
          offer: "The forecast is always clear skies. Yesterday I had to wring out the radio. Mei’s animals know rain before it starts. Get me their prediction. Give one of the street animals a pat for me.",
          wait: "Ask Mei. Give a street cat or dog a pat while you check the forecast.", done: "One sneeze from the cat, then rain on the roof. That’s our most accurate bulletin yet." },
        { id: 'k5', title: "Open Frequencies", t: 'deliver', key: 'cooked', qty: 3, n: 5, xp: 115, gift: [['tonic', 1]],
          ask: {"bram": "I know a joke about a door. Hang on, how does it start?", "nettle": "Give me a minute to wash up. I’ll bring a spoon for percussion."},
          offer: "It’s our first live show. I need a builder with a good joke, a cook with a better song and enough refreshments to stop them leaving early.",
          wait: "Invite Bram and Nettle. Bring cooked meat for the break.", done: "Bram forgot the punchline. Nettle sang it. Half the city called in to request an encore." }
      ],
      shop: { 'wep:bat': 60, 'wep:pistol': 180, 'ammo:pistol': 20, 'wep:smg': 450, 'ammo:smg': 30, 'wep:shotgun': 600, 'ammo:shotgun': 30, 'wep:rifle': 1100, 'ammo:rifle': 45, tonic: 15 } },
    { id: 'mei', name: 'Mei', role: 'Paws & Claws · pet shop', at: [216, 300], look: { style: 'twin', hair: 'rose', coat: 'snow', eye: '#5fd6c4', scarf: ['#ff8ad8', '#b0456c'] },
      idle: 'Every one of them is microchipped, vaccinated and spoiled rotten. The whelp came out of an egg somebody found in the Rift. Do not ask me how.', quests: [
        { id: 'm1', title: "The Empty Hutch", activity: 'Place building pieces', counter: 'walls', qty: 4, n: 5, xp: 55, gift: [['tonic', 1]],
          ask: {"bram": "Raise the floor a handspan. The rain here likes to come in sideways."},
          offer: "A little hare keeps sleeping under the sign. I want to give it a choice of beds. Ask Bram what stays dry in a downpour and build a trial shelter.",
          wait: "Get Bram’s advice and place four new pieces in Build for a shelter prototype.", done: "Two lovely new beds and it’s asleep in the box the hinges came in." },
        { id: 'm2', title: "Pink Paw Prints", t: 'deliver', key: 'berry', qty: 4, n: 5, xp: 70, gift: [['tonic', 1]],
          ask: {"pell": "Four berries and one very small bite out of an apple. Keep the apple."},
          offer: "Pink prints across the counter and a very innocent face in the hutch. Check what Pell’s missing from his fruit stand.",
          wait: "Ask Pell and replace the berries. I’ll handle the apology.", done: "Pell sent the receipt back with a paw print for a signature. I’m framing it." },
        { id: 'm3', title: "A Bowl With a Name", t: 'deliver', key: 'cfish', qty: 1, n: 2, xp: 85, gift: [['tonic', 1]],
          ask: {"nettle": "I call her Miso. She comes running every time someone orders soup."},
          offer: "Every animal here has a name except the one who washes up after dinner. A stray cat licks every bowl clean. Ask Nettle what she calls her.",
          wait: "Bring grilled fish and the cook’s answer. A campfire will do the grilling.", done: "Miso. She turned at the first syllable. Now I know who’s been eating the garnish." },
        { id: 'm4', title: "A Quieter Hour", t: 'deliver', key: 'hide', qty: 2, n: 4, xp: 100, gift: [['tonic', 1]],
          ask: {"kaji": "I can play a quiet record after lunch. There’s a whole side of rain on a tin roof.", "ilsa": "Hand signals after lunch it is. The rookies could use the practice."},
          offer: "Market day is loud enough to send Miso under the floorboards. Could the radio and patrol whistles give us one quiet hour?",
          wait: "Ask Kaji and Ilsa for a quiet slot. Bring hides to soften the carriers.", done: "For one whole hour all I heard was purring. Then someone opened a bag of crisps." },
        { id: 'm5', title: "The Long Way Round", activity: 'Catch fish', counter: 'fish', qty: 2, n: 4, xp: 115, gift: [['tonic', 1]],
          ask: {"nettle": "Miso arrives at six sharp. She leaves the minute Pell puts the light on.", "pell": "Six fifteen. She eats like nobody has fed her for a week. Wait, she’s had dinner?"},
          offer: "Miso’s found a second home. She walks there every night and brings back a paper napkin. Help me map the route and catch a couple of fish for her.",
          wait: "Check in with Nettle and Pell, then catch two fish. Pell sells rods.", done: "She stops at every shop and gets dinner twice. I’ve made a little feeding chart for all three windows." }
      ],
      shop: { 'pet:shiba': 220, 'pet:cat': 180, 'pet:whelp': 1500, 'mount:dragon': 2400, 'pet:hare': 45, cooked: 6 } },
    { id: 'nettle', shop: { cooked: 8, berry: 3, tonic: 15 }, name: 'Nettle', role: 'Ramen cook', at: [70, 2], look: { style: 'long', hair: 'moss', coat: 'forest', eye: '#e0602a', scarf: ['#ff7aa8', '#b0456c'] },
      idle: 'Broth has been on since launch night. Never let it go cold. Sit.', quests: [
        { id: 'n1', title: "The Spare Stool", t: 'deliver', key: 'cooked', n: 3, goal: 'Bring 3 cooked meat', xp: 40, gift: [['berry', 4]],
          offer: "A trainee keeps sitting down, reading the menu and leaving. I’m adding a prepaid special. Help me cover the first three bowls.",
          wait: "Bring three cooked meat. A fire and raw meat will do, or use Trade.", done: "He sat down with two friends. Nobody had to ask who’d paid. That’s how I like it." },
        { id: 'n2', title: "Red Snow", t: 'deliver', key: 'berry', n: 6, goal: 'Bring 6 frostberries', xp: 45, gift: [['cooked', 3]],
          offer: "I used to sell shaved ice with berry syrup. Can’t remember the recipe, but I remember the colour of the spoon.",
          wait: "Six frostberries should make one batch. Bring them here together.", done: "That’s the colour. I remembered the last ingredient halfway through. A pinch of salt." },
        { id: 'n3', title: "The Windowsill Garden", t: 'own', key: ['plot'], n: 2, goal: 'Plant 2 garden plots', xp: 60, gift: [['berry', 6]],
          offer: "My herb pots keep disappearing into people’s backpacks. Let’s try two proper garden plots and see if anyone can walk off with those.",
          wait: "Place two plots using Build. Keep both in place until we talk.", done: "Two plots and a little queue of people asking to water them. I should have done this years ago." },
        { id: 'n4', title: "The Dawn Crowd", t: 'survive', n: 1, goal: 'Survive until dawn', xp: 80, gift: [['cooked', 4]],
          offer: "I’m thinking of opening early for the night shift. Stay up for the changeover and tell me how many bowls to have ready.",
          wait: "Make it to the next dawn. Stay near a fire or spend the night in town.", done: "I counted the empty stools. All gone before the first tram would have run. Breakfast stays." },
        { id: 'n5', title: "Pay It Forward", activity: 'Cook portions', counter: 'cooked', qty: 3, n: 5, xp: 115, gift: [['tonic', 1]],
          ask: {"ilsa": "The night watch keeps missing the breakfast bell. Two portions would cover them.", "mei": "I’ll take the round tomorrow. The people opening up the market could use a hot breakfast too."},
          offer: "We’ve got enough in the prepaid tin to send breakfast out. Ask the agency and the pet shop who’s missing a hot meal and cook a batch.",
          wait: "Ask Ilsa and Mei about the breakfast round. Cook three fresh portions at a fire.", done: "The first trainee came back with a stack of clean bowls. He wants to take tomorrow’s round himself." }
      ] },
  ],
  5: [
    { id: 'ada', shop: { tonic: 12, cooked: 6, essence: 7 }, name: 'Ada Quill', role: 'The Author · hero 0001', at: [-40, 30], look: { style: 'long', hair: 'silver', coat: 'night', eye: '#c99bff', scarf: ['#c99bff', '#7a5cc0'] },
      idle: 'I built this garden to wait in. I did not think anyone would come.', quests: [
        { id: 'a1', title: "A Garden on Paper", t: 'deliver', key: 'stone', qty: 6, n: 7, xp: 395, gift: [['tonic', 3]],
          ask: {"wren": "Put it beside the path. People should see the clouds before they look up."},
          offer: "I’ve been drawing a garden map for visitors. Wren says I forgot the water. Find out where she’d put a pond.",
          wait: "Speak to Wren in Tidewood. Bring stone to the Spire for the border.", done: "Right beside the path, so you can see the sky at your feet. I’ve inked it in." },
        { id: 'a2', title: "Names for the Roses", t: 'deliver', key: 'berry', qty: 5, n: 6, xp: 410, gift: [['tonic', 3]],
          ask: {"mei": "Miso for the white one, Marmalade for the orange. The tall one looks like a Madam President."},
          offer: "I called every rose Rose. It seemed reasonable until I wanted to tell someone about a particular one. Mei has more practice with names.",
          wait: "Ask Mei on Floor 1. Bring berries back for the coloured labels.", done: "Miso, Marmalade and Madam President. I’m especially fond of the last one." },
        { id: 'a3', title: "A Seat in the Shade", activity: 'Place building pieces', counter: 'walls', qty: 3, n: 4, xp: 425, gift: [['tonic', 3]],
          ask: {"bram": "Two people and one schoolbag. I kept the sketch folded inside my hat."},
          offer: "Bram once sent me a sketch of a bench with room for a bag between two people. Ask for his measurements and try building a model.",
          wait: "Talk to Bram in Aozora. Lay out a bench prototype with three new pieces in Build.", done: "I drew it facing the pond. Two visitors have already put their bags on the ground and sat closer together." },
        { id: 'a4', title: "Light for Late Arrivals", activity: 'Feed a campfire', counter: 'fed', qty: 2, n: 4, xp: 440, gift: [['tonic', 3]],
          ask: {"sable": "Turn each light toward the ground so the sky stays dark enough to see the stars.", "vara": "I’ll send a little warmth up the stair. Leave a gap in the glass so the moths can get out."},
          offer: "The path vanishes when the sky goes dark. Sable can bend light and Vara can keep it warm. Ask them to collaborate, then test the light by feeding a fire.",
          wait: "Talk to Sable and Vara. Feed wood to a campfire twice to test the light.", done: "Little pools of gold all the way to the bench. Even the moths found their way." },
        { id: 'a5', title: "Open Garden", activity: 'Give a gift', counter: 'gifts', qty: 1, n: 3, xp: 455, gift: [['tonic', 3]],
          ask: {"nettle": "Everyone brings something and nobody keeps score. That’s the whole menu.", "pell": "I’ve got a blank ledger with no lines. Leave the first page for a drawing."},
          offer: "We need a menu and a guest book. I keep writing rules in the margins. Ask Nettle and Pell to take the pen away from me. Give a welcome gift to a wanderer.",
          wait: "Ask Nettle and Pell, then give a gift to a nearby wanderer through Social.", done: "The first guest drew a pear. The second added a leaf. I think the rest of the book can stay blank for a while." }
      ] },
  ],
  4: [
    { id: 'sable', shop: { tonic: 13, cooked: 7, iron: 10, essence: 8, cinder: 16 }, name: 'Sable', role: 'Glass-reader', at: [-40, 30], look: { style: 'pony', hair: 'ink', coat: 'crimson', eye: '#8fd3ff', scarf: ['#e8f3ff', '#9aa6c4'] },
      idle: 'Do not look too long at the glass. It looks back, and it takes notes.', quests: [
        { id: 'g1', title: "A Window for the Outpost", local: 'slime', t: 'hunt', key: 'slime', n: 6, goal: 'Break 6 shard slimes', xp: 220, gift: [['cooked', 3]],
          offer: "The new common room has a view of a wall. I can make a window that borrows the sky if you clear the loose shards.",
          wait: "Break six shard slimes in Glassreach.", done: "I tilted it a little. Now the people at the back get a sunset too." },
        { id: 'g2', title: "The Wrong Sunrise", t: 'trial', n: 1, goal: 'Clear the Prism trial', xp: 300, gift: [['tonic', 3], ['essence', 5]],
          offer: "Somebody pointed out the sun was rising in the west. I need a reading from the Prism before I turn the whole pane around.",
          wait: "Clear the Prism trial on Floor 4. An earlier finish works.", done: "East again. One resident prefers it backwards so I made him a pocket version." },
        { id: 'g3', title: "A Borrowed Tide", activity: 'Seconds swimming', counter: 'swum', qty: 6, n: 7, xp: 335, gift: [['tonic', 2]],
          ask: {"wren": "Just before the first ferry leaves, when the fog lifts off the water in one piece."},
          offer: "I’d like to put water under that sky. Wren knows a stretch of river that looks like hammered silver. Ask her which hour to borrow, then swim a little to see the ripples.",
          wait: "Find Wren on Floor 3 and swim for six seconds total. Rest between dips.", done: "The little ripples make the ceiling look alive. I’ve caught three people waving at the ferry." },
        { id: 'g4', title: "Warm Glass", t: 'deliver', key: 'ember', qty: 4, n: 5, xp: 350, gift: [['tonic', 2]],
          ask: {"vara": "A pinch of ember dust in the glaze. Tell Sable to leave a clear patch for the stars."},
          offer: "The room looks warm but the glass is cold enough to frost over. Vara knows an old glazing trick. Will you ask?",
          wait: "Ask Vara on Floor 2 and bring ember motes back to Glassreach.", done: "The frost melted in the shape of two hands. Somebody’s been standing here every morning." },
        { id: 'g5', title: "The View From Home", activity: 'Take photos', counter: 'photos', qty: 2, n: 4, xp: 365, gift: [['tonic', 3]],
          ask: {"bram": "A roof with one crooked tile. That’s how I always knew which house was mine.", "mei": "A cat sitting in the window with one paw hanging out. You can borrow Miso’s likeness."},
          offer: "There’s space for one last reflection. Ask Bram and Mei what they’d like to see after a long trip. Take two photos for reference.",
          wait: "Get both descriptions in Aozora. Take two pictures in Photo mode for the window.", done: "A crooked roof and a cat on the sill. Even the people who asked for mountains have pulled up chairs." }
      ] },
  ],
  3: [
    { id: 'wren', shop: { rod: 25, tonic: 14, cooked: 8, iron: 12, essence: 10 }, name: 'Wren', role: 'Tide-keeper', at: [-40, 30], look: { style: 'long', hair: 'silver', coat: 'night', eye: '#3fa094', scarf: ['#3fa094', '#1f6c68'] },
      idle: 'Mind the water. It is deeper than it looks, and it remembers.', quests: [
        { id: 'w1', title: "Green Around the Oars", local: 'slime', t: 'hunt', key: 'slime', n: 5, goal: 'Clear 5 mire slimes', xp: 120, gift: [['cooked', 3]],
          offer: "Every morning I find the oars stuck together with green jelly. The ferry is becoming a very expensive bench.",
          wait: "Clear five mire slimes here on Floor 3.", done: "Both oars moving freely. The first passenger asked if we could sit still and watch the birds." },
        { id: 'w2', title: "Three on the Bank", local: 'wolf', t: 'hunt', key: 'wolf', n: 3, goal: 'Bring down 3 fen wolves', xp: 160, gift: [['hide', 4], ['iron', 2]],
          offer: "The last crossing has three regular passengers who never pay. They follow the boat along the bank and howl at every stop.",
          wait: "Check the mistflats in daylight. Bring down three fen wolves here in Tidewood.", done: "The ferryman can hear the landing bell again. We’ve added an evening crossing." },
        { id: 'w3', title: "Below the Waterline", t: 'trial', n: 1, goal: 'Clear the Sump trial', xp: 200, gift: [['tonic', 2], ['essence', 4]],
          offer: "There’s a second landing under the Sump. I can see the old fare board through the water. Find out whether the passage is clear.",
          wait: "Finish the Sump trial on Floor 3. Your best time is proof.", done: "The old fare was a song. I think we can bring that back on Sundays." },
        { id: 'w4', title: "A Ferry Ticket", t: 'deliver', key: 'gel', qty: 4, n: 5, xp: 290, gift: [['tonic', 2]],
          ask: {"pell": "Put the stamp on first and seal both sides with clear gel. I test mine in the tea."},
          offer: "Pell wants paper tickets. I want something that survives a dip. Ask him what he’d use for a waterproof stamp.",
          wait: "Visit Pell on Floor 1. Bring gel back to Tidewood for the test.", done: "I dropped the first ticket overboard. It floated all the way back to me, still legible." },
        { id: 'w5', title: "Sunday Crossing", t: 'deliver', key: 'cfish', qty: 3, n: 5, xp: 305, gift: [['tonic', 2]],
          ask: {"kaji": "I’ve got a chorus the whole ferry can learn before the first bend.", "vara": "Flat bottom, short spout. Tell Wren I expect a front seat."},
          offer: "For the first singing ferry I need a chorus and a kettle that won’t tip. Ask Kaji and Vara. I’ll get the boat ready.",
          wait: "Kaji is in Aozora and Vara is on Floor 2. Bring grilled fish back for the crew.", done: "We missed the landing twice because nobody wanted the song to end." }
      ] },
  ],
  2: [
    { id: 'vara', shop: { 'pet:wisp': 70, tonic: 15, cooked: 8, iron: 14, ember: 9, cinder: 20 }, name: 'Vara', role: 'Workshop owner', at: [-44, 32], look: { style: 'spiky', hair: 'ember', coat: 'night', eye: '#ff8a3a', scarf: ['#ff6a2b', '#b8321c'] },
      idle: 'Everything here is either on fire or about to be.', quests: [
        { id: 'v1', title: "Holes in the Apron", local: 'ember', t: 'hunt', key: 'ember', n: 4, goal: 'Put out 4 ember sprites', xp: 80, gift: [['ember', 3]],
          offer: "Four live sparks burnt a map of the valley into my apron. Find the little culprits before they start on the laundry.",
          wait: "Put out four ember sprites around Cinderfall.", done: "I held the apron to the light. Looks like a constellation. I’m keeping it." },
        { id: 'v2', title: "A Blue Glaze", t: 'deliver', key: 'cinder', n: 4, goal: 'Bring 4 cinderite', xp: 90, gift: [['iron', 3]],
          offer: "I promised a set of mugs to the outpost. The first batch cracked when the tea went in. Let’s try a cinderite glaze.",
          wait: "Four cinderite from the red veins in the black crags.", done: "Blue as a winter morning. First mug’s yours whenever you stop for tea." },
        { id: 'v3', title: "The Boar Path", local: 'boar', t: 'hunt', key: 'boar', n: 3, goal: 'Bring down 3 char boars', xp: 100, gift: [['hide', 3]],
          offer: "The boars have made a shortcut through my drying racks. I’ve moved the mugs. Can you clear the trail before the next batch comes out?",
          wait: "Bring down three char boars on Floor 2.", done: "You found the old trail. We’ll move the racks to the other side and leave the boars their shortcut." },
        { id: 'v4', title: "A Bell Without a Clapper", t: 'boss', key: 'stag', n: 1, goal: 'Defeat the Cinder Stag', xp: 220, gift: [['cinder', 4], ['iron', 3]],
          offer: "Every time the Ember Bell sounds the cups dance right off their hooks. I need one quiet firing. Can you settle the Stag?",
          wait: "Defeat the Cinder Stag here. If it’s already fallen we’re ready.", done: "Twelve mugs went in. Twelve came out. I’ve never been so pleased with arithmetic." },
        { id: 'v5', title: "Tea for the Valley", t: 'deliver', key: 'ember', qty: 4, n: 6, xp: 235, gift: [['tonic', 2]],
          ask: {"bram": "Three fingers through the handle, even with gloves. Make the base wider than the lip.", "nettle": "Ginger, sliced thin. I’ll send some up with the next delivery."},
          offer: "A mug needs a handle you can hold with cold hands. Bram knows the size and Nettle knows the drink. Get both opinions before I send these down.",
          wait: "Visit Aozora for their answers. Bring ember motes back to Floor 2.", done: "Wide handles and ginger tea. I wrapped the spare cup in my old apron so the stars show through." }
      ] },
  ],
};
let npcs = [], talkNpc = null;
const sessionSales=[];
function placeNpcs() {
  npcs = (NPC_DEFS[FLOOR] || []).map(d => { let x = world.spawn.x + d.at[0], y = world.spawn.y + d.at[1];
    for (let k = 0; k < 10 && !walkable(x, y); k++) { x += (world.spawn.x - x) * 0.2; y += (world.spawn.y + 16 - y) * 0.2; }
    return { ...d, npc: true, x, y, face: 'down', walk: 0, moving: false, trail: [], art: avatar(d.look) }; });
}
placeNpcs();
const nq = () => { const s = (P.stats.nq ||= {}); s.on ||= {}; s.done ||= {}; return s; };
/* ---------- the story: The Long Dive. One chain of chapters, handed out by the camp folk in order. Each is a quest like any other, with a page of story on either side ---------- */
const STORY = [
  { id: 's1', ch: 1, local: 'slime', floor: 1, from: 'ilsa', title: "Forty Days Late", t: 'hunt', key: 'slime', n: 3, goal: 'Defeat 3 static slimes', xp: 40, gift: [['cooked', 2]],
    offer: "That bench was empty when I swept the petals off it. Now here you are in a launch coat, forty days late. Hold still. My reader says zero. Can you see those three patches of static beyond the city lights?",
    wait: "Follow the road past the safe streets. Break three slimes, then let me scan you again.",
    done: "Three clean breaks. Your licence field is still blank, but the little number beside it just went up. Here, take my spare coat pin. Show it to Bram.",
    sys: "Unregistered arrival. Please remain where you were found.",
    beat: "Ilsa found me on a plaza bench forty days after launch. My strength changed even though the reader couldn’t find my name." },
  { id: 's2', ch: 2, from: 'bram', title: "A Nail by the Door", n: 2, val: () => (fires.length ? 1 : 0) + (homeBed() ? 1 : 0), goal: 'Light a campfire and set down a bed', xp: 50, gift: [['wood', 6], ['hide', 2]],
    offer: "That’s Ilsa’s pin. I made two. Can’t picture who got the other one. Every time we fall here, we wake with a little less of home. Give yourself a place to wake up.",
    wait: "Craft a campfire and bedroll. Place both from your backpack. Keep both on this floor.",
    done: "Look at that nail above your bed. I used to hang a schoolbag on one just like it. Funny, I’d forgotten there was a child.",
    sys: "Anchor recorded. The smell of pencil shavings survives.",
    beat: "Bram showed me how to anchor myself with a bed and fire. Building mine brought back a scrap of his own home." },
  { id: 's3', ch: 3, from: 'pell', title: "The Bottom Margin", t: 'deliver', key: 'gel', n: 4, goal: 'Bring Pell 4 slime gel for ink', xp: 60, gift: [['tonic', 1]],
    offer: "Count the rows. Ten thousand printed names, a cross beside everyone who’s faded. I’m out of rows. Bring me gel and I’ll mix something that writes on the binding.",
    wait: "Four gel in your bag. The little slimes outside town are good for it.",
    done: "There. Ten thousand and one. Wait. That purple line under yours is moving. I never bought purple ink.",
    sys: "I left you room.",
    beat: "Pell entered me by hand beneath the last printed name. Someone answered in violet." },
  { id: 's4', ch: 4, from: 'nettle', title: "A Note in Wax", n: 1, val: () => (P.stats.caches?.[1] || []).length, goal: 'Open a hidden cache on Floor 1', xp: 70, gift: [['berry', 4], ['essence', 2]],
    offer: "You saw it too? I call that voice the Margin. Quiet enough to miss under the Lattice announcements. I found its handwriting under the wax on a supply box. Try another.",
    wait: "Look for a hidden cache here on Floor 1. If you already opened one, tell me what you saw.",
    done: "A page folded down to the size of a postage stamp. “When the bell rings, count the voices.” I’m shutting the stall early tonight.",
    sys: "First leaf recovered. Listen between the notes.",
    beat: "Nettle recognised the violet script. Our first page asked us to count voices in the shrine bell." },
  { id: 's5', ch: 5, local: 'wolf', floor: 1, from: 'ilsa', title: "Five Sets of Tracks", t: 'hunt', key: 'wolf', n: 3, goal: 'Defeat 3 rime wolves outside Aozora at night', xp: 90, gift: [['iron', 2], ['cooked', 2]],
    offer: "On day nine, six of us walked to that bell. I came back carrying five bags. Every dusk since then the wolves have worn a path along our route. I need to know where it ends.",
    wait: "Wait for dusk outside the city from day two onward. Follow the rime wolves. Three should be enough to see the pattern.",
    done: "At the old practice yard? Corin used to make us run that circuit until we could do it blind. How does a wolf know where practice ends?",
    sys: "One route replaying. Five runners missing.",
    beat: "Three wolves traced the practice route of Ilsa’s lost crew. Their leader was called Corin." },
  { id: 's6', ch: 6, from: 'bram', title: "The Mark Above the Line", n: 1, val: () => P.blade >= 3 ? 1 : 0, goal: 'Forge the Iron Blade', xp: 100, gift: [['iron', 3], ['stone', 6]],
    offer: "We scratched our readings on this post every morning. See where they all stop? Day twenty. Put an Iron Blade on your belt and stand against it for me.",
    wait: "Look in Backpack → Craft. Iron comes from the orange flecks in the crags. A stronger blade counts too.",
    done: "Hold that pose. I need a stool to mark the post. First time in weeks I’ve had to reach above that line.",
    sys: "Limit exceeded. Measuring again.",
    beat: "Bram measured me above the cap that stopped the other heroes growing on day twenty." },
  { id: 's7', ch: 7, from: 'nettle', title: "Someone to Remember", n: 2, val: () => (P.stats.partied ? 1 : 0) + ((P.stats.duels || 0) > 0 ? 1 : 0), goal: 'Party up with another hero, and win a duel', xp: 90, gift: [['tonic', 2]],
    offer: "Try a little experiment. Take a partner out, then win a friendly duel. Ask them what they remember about you afterward. Every crossed-out name I checked went out alone.",
    wait: "Use Social to form a party and win a duel. You can do those in either order.",
    done: "They remembered the way you shift your weight before a turn. I couldn’t even tell you what I had for breakfast. Maybe we carry each other’s memories.",
    sys: "Witness present. Retain both records.",
    beat: "Nettle thinks we lose what nobody else remembers. A sparring partner remembered the smallest detail of my stance." },
  { id: 's8', ch: 8, from: 'ilsa', title: "The Split Pine", n: 1, val: () => (P.stats.riftEnc || 0) >= 1 ? 1 : 0, goal: 'Clear the first encounter of the Undercity Rift (Phone → Social → Rifts)', xp: 150, gift: [['iron', 3], ['tonic', 1]],
    offer: "The drains have been singing roll call. Last night they got to my name and waited for an answer. Go down to the Undercity Rift. Tell me what’s making that noise.",
    wait: "Open Social → Rifts and clear the first encounter. You can come back after that.",
    done: "A pine split by lightning on the Conductor’s shield? I painted that for Corin. The left branch is crooked because he made me laugh.",
    sys: "Choir part identified. Corin, alto.",
    beat: "The Static Choir carried Corin’s shield. Ilsa could still describe every brushstroke." },
  { id: 's9', ch: 9, local: 'raids', floor: 1, from: 'pell', title: "The Noon Receipt", n: 1, cnt: () => P.stats.raids || 0, goal: 'Hold a Gate break west of the city (they come at midday)', xp: 140, gift: [['tonic', 2], ['essence', 3]],
    offer: "A cross disappeared while I was balancing the till. Then the western gate tore open and the clock struck twelve twice. Help the guards next time it happens. I’ll watch the book.",
    wait: "Stay near the break west of Aozora at midday until the last wave passes.",
    done: "Look at the till roll. Three waves, three white gaps where the crosses used to be. I’m keeping this receipt.",
    sys: "Recovery disputed. Send another count.",
    beat: "Holding the breach changed Pell’s ledger. The tower was trying to reverse the recoveries." },
  { id: 's10', ch: 10, from: 'ilsa', title: "Six on the Roster", t: 'boss', key: 'hollow', n: 1, goal: 'Ring the bell and defeat the Hollow', xp: 220, gift: [['iron', 4], ['essence', 4], ['tonic', 2]],
    offer: "I’ve spent a month rehearsing what I’d say if I heard them again. Now all I can think of is their terrible marching song. Ring the bell. I’ll do the counting.",
    wait: "The shrine bell calls the Hollow. Meet it outside the safe boundary. Come back to me when it’s quiet.",
    done: "Five voices in the echo. I sang the sixth part. Pell’s waving his book out the window like a flag. I think we can go upstairs now.",
    sys: "Five crosses lifted. Cinderfall is listening.",
    beat: "The Hollow broke. Ilsa finished her crew’s song and five names came back. The ascent opened." },
  // ---- Act II · Ashfall (Floor 2) ----
  { id: 's11', ch: 11, local: 'ember', floor: 2, from: 'vara', title: "Ash on the Windowsill", t: 'hunt', key: 'ember', n: 4, goal: 'Put out 4 ember sprites', xp: 110, gift: [['ember', 3], ['tonic', 1]],
    offer: "Mind the sill. I leave the ash level so I can see if anyone comes by. Twelve days after launch I slipped past the Hollow. Yours are the first footprints bigger than a spark.",
    wait: "Clear four ember sprites in Cinderfall. Look along the edge of Ashgrove.",
    done: "Now I can see a second set underneath yours. Small boots. One heel worn almost through. I used to know that walk.",
    sys: "Two arrivals recorded, twelve seconds apart.",
    beat: "Vara thought she climbed alone. The ash held a second set of footprints." },
  { id: 's12', ch: 12, from: 'vara', title: "Four Knots Left", t: 'deliver', key: 'ember', n: 5, goal: 'Bring Vara 5 ember motes', xp: 110, gift: [['iron', 3]],
    offer: "Forty knots when I started. One for every thing I could still picture outside. Now I’ve got a kettle, a red door, a tune and a knot I can’t explain. Let’s try warming the cord.",
    wait: "Bring five ember motes from the sprites. I’ll do the warming here.",
    done: "The loose end curled around my little finger. Someone used to hold on there when we crossed a street.",
    sys: "Fourth memory incomplete. Keep the thread.",
    beat: "Heat brought a gesture back to Vara. Someone small once held her finger at crossings." },
  { id: 's13', ch: 13, local: 'boar', floor: 2, from: 'vara', title: "A Count of Three", t: 'hunt', key: 'boar', n: 4, goal: 'Bring down 4 char boars', xp: 130, gift: [['hide', 3], ['cooked', 2]],
    offer: "Listen when the boars run. Two short beats, a pause, then the whole ridge moves. See if the ones across the valley do it too.",
    wait: "Watch four char boars on the ash trails. Come back after you bring them down.",
    done: "That count Ilsa taught you belongs to somebody downstairs? Then the floors share more than a staircase. They share habits.",
    sys: "Training pattern copied from the plaza.",
    beat: "The boars knew Corin’s count. Whatever takes us apart can carry pieces between floors." },
  { id: 's14', ch: 14, from: 'vara', title: "Prints in the Cinder", n: 3, val: () => ((P.stats.caches || {})[2] || []).length, goal: 'Find 3 hidden caches on Floor 2', xp: 150, gift: [['cinder', 3], ['essence', 3]],
    offer: "Three boxes leave clean rectangles in the falling ash. Every time I reach for one my hand slips sideways. Try yours. Leave the soot on the paper.",
    wait: "Open three different caches on Floor 2. Old finds still count.",
    done: "See the palm print across the second page? “A hand can hold you down. It can also be lifted.” There’s a thumbprint inside it, small as a pea.",
    sys: "Second leaf recovered. The limit has an owner.",
    beat: "The second page showed a hand pressing us down. The cap could be lifted." },
  { id: 's15', ch: 15, from: 'vara', title: "Little Light Behind You", n: 1, val: () => (P.stats.pets || []).includes('wisp') ? 1 : 0, goal: 'Take an ember wisp as a companion (Vara trades them)', xp: 120, gift: [['tonic', 2]],
    offer: "A wisp keeps stopping a few steps behind my heel. If I turn it goes dark. Give it a home and walk ahead of me. I want to see what it does when it thinks nobody’s looking.",
    wait: "Choose Trade here and adopt the ember wisp. If one already lives with you, come show me.",
    done: "It’s tugging at your cuff. Maren used to do that on the hill to school. Maren. My sister. She followed me in.",
    sys: "Kinship match pending. Search the Kiln.",
    beat: "An ember wisp reminded Vara of her younger sister Maren. We have a name for the little footprints." },
  { id: 's16', ch: 16, t: 'trial', floor: 2, from: 'vara', title: "Tag 0412", n: 1, val: () => (P.stats.trialBest || {})[2] ? 1 : 0, goal: 'Clear the Kiln trial on Floor 2', xp: 190, gift: [['cinder', 3], ['iron', 3]],
    offer: "I hear a little metal tick in the Kiln every time the Tyrant turns. Our launch tags sounded like that in the wash. Bring me the sound, even if that’s all you find.",
    wait: "Finish the Kiln trial here on Floor 2. A previous clear counts.",
    done: "Zero four one two. She scratched a tiny window in the corner so she could look through it on the bus. The tag’s here. The voice is coming from the Stag.",
    sys: "Maren located in the Ember Bell circuit.",
    beat: "The Kiln held Maren’s launch tag. The Cinder Stag still held her voice." },
  { id: 's17', ch: 17, from: 'vara', title: "A Hall on Brown Paper", n: 1, val: () => P.plate ? 1 : 0, goal: 'Forge the Cinderplate', xp: 160, gift: [['tonic', 2], ['ember', 4]],
    offer: "Bram sent his plans up wrapped around a loaf. A whole hall of empty beds. I’d like you to live long enough to fill them. Get your Cinderplate ready before we go farther.",
    wait: "Check Craft for Cinderplate. The black crags hold cinderite and boars drop hide.",
    done: "There’s room on the back of his drawing for a note. I wrote “Two by the window, please.” Should I have asked for three?",
    sys: "Reservation accepted. Leave room for a visitor.",
    beat: "Vara reserved two beds in Bram’s proposed hall and wondered who else might come home." },
  { id: 's18', ch: 18, local: 'raids', floor: 2, from: 'vara', raid: true, title: "An Answer at Noon", n: 1, cnt: () => P.stats.raids || 0, goal: 'Defend the Floor 2 outpost in a gate break (midday)', xp: 170, gift: [['tonic', 2], ['cinder', 2]],
    offer: "Something answered my note in my own handwriting. “Cancel both beds.” I’ve pinned it up where the whole outpost can see. Stay for the midday break.",
    wait: "Hold the Cinderfall outpost through a midday breach on Floor 2.",
    done: "You heard that too? It said your number out loud. All this time I thought it couldn’t see you.",
    sys: "10,001. Your presence delays release.",
    beat: "The Lattice addressed me by Pell’s handwritten number. It blames me for the delay." },
  { id: 's19', ch: 19, from: 'vara', title: "The Slow Way Home", t: 'boss', key: 'stag', n: 1, goal: 'Ring the Ember Bell and defeat the Cinder Stag', xp: 280, gift: [['cinder', 4], ['iron', 4], ['tonic', 2]],
    offer: "Every day I hurried her up that hill. Every day she asked me to wait. Ring the Ember Bell. This time I’ll stay right here until she’s ready.",
    wait: "Answer the Ember Bell on Floor 2 and defeat the Stag. Then meet me back at the forge.",
    done: "Did you hear her? “You walk too fast.” That’s my Maren. Pass the cord. I’m tying a new knot.",
    sys: "0412 returned. Walking speed adjusted.",
    beat: "Maren came through as the Stag dissolved. Vara tied her first new knot." },
  { id: 's20', ch: 20, from: 'pell', title: "A Column for Returns", n: 1, ask: { ilsa: "We counted the voices at the bell twice. Put my name under the count. I’ll vouch for them." }, xp: 200, gift: [['tonic', 3], ['essence', 4]],
    offer: "Put your finger here while I draw a straight line. I need a column for people who come back. Tell me exactly how Maren sounded. Then ask Ilsa to sign the count.",
    wait: "Get Ilsa’s signature for the first column, then meet me back in Aozora.",
    done: "Nine names already. A woman called Wren just signed her own, took my pencil and walked through a gate with a three on it. That gate was a wall yesterday.",
    sys: "Nine present. Tidewood passage charted.",
    beat: "Pell ruled a new column. Wren signed it herself and went ahead into Tidewood." },
  // ---- Act III · The Quiet Floors (Floor 3) ----
  { id: 's21', ch: 21, local: 'nights', floor: 3, from: 'wren', title: "Borrowed Pencil", n: 1, cnt: () => P.stats.nights || 0, goal: 'Survive a night on Floor 3', xp: 220, gift: [['cooked', 3], ['tonic', 1]],
    offer: "I know you from the plaza. I used to sit near the fountain trying to remember the word for water. The night the Hollow broke I remembered Wren instead. Will you stay until morning?",
    wait: "Spend the turn of dawn here on Floor 3. Leave a light where you can find it.",
    done: "Listen. Each time the tide goes out someone says a name. I’ve used half of Pell’s pencil already.",
    sys: "Low tide opens the attendance channel.",
    beat: "Wren could hear lost names at low tide. We spent our first dawn making a list." },
  { id: 's22', ch: 22, from: 'wren', title: "Dry Above the Water", n: 3, val: () => FLOOR !== 3 ? 0 : (homeBed() ? 1 : 0) + (walls.some(w => w.piece === 'chest' && !w.gone) ? 1 : 0) + (fires.length ? 1 : 0), goal: 'Build a bed, a chest and a fire on Floor 3', xp: 220, gift: [['wood', 10], ['hide', 3]],
    offer: "Three people are waiting on the other side of the gate. They asked if there was somewhere dry to put their things. I said yes. Could you help me make that true?",
    wait: "Keep a bed, a chest and a fire together on Floor 3. The workbench unlocks home furniture.",
    done: "Three dry bags by the bed. Two people told me their names. The third left us a drawing of a pear. I’ll keep it safe.",
    sys: "Outpost recognised. Three guests checked in.",
    beat: "Our Tidewood shelter brought three people across. One signed in with a drawing." },
  { id: 's23', ch: 23, local: 'shade', floor: 3, from: 'wren', title: "Raincoats in the Reeds", t: 'hunt', key: 'shade', n: 4, goal: 'Banish 4 drowned shades (night)', xp: 240, gift: [['essence', 4]],
    offer: "The campfire dims when they pass. Last night one of the drowned shades had a yellow school raincoat with a pear sewn inside. Let me try reading the list while you clear the reeds.",
    wait: "Find four shades after dark in Tidewood. Come back to the outpost after all four.",
    done: "When I got to Jun the yellow coat stopped. Our quiet guest just asked for the pencil. He wants to finish drawing his lunch.",
    sys: "Jun responded. Preserve the drawing.",
    beat: "A shade recognised Jun’s name. Back at camp he began to speak." },
  { id: 's24', ch: 24, from: 'wren', title: "A Star Out of Step", n: 1, cnt: () => P.stats.rares || 0, goal: 'Defeat a rare creature (marked ★)', xp: 260, gift: [['iron', 4], ['tonic', 2]],
    offer: "Something with a star over its head crossed the shallows in your exact stride. It even stopped to look back when you did. Try something you’ve never done before.",
    wait: "Find a creature marked ★ and defeat it. Any floor will do.",
    done: "It repeated your first turn all the way to the end. You changed and it couldn’t. I’m putting a circle around that observation.",
    sys: "Copy saved. Further learning unavailable.",
    beat: "The tower can copy a movement but its copies can’t learn the next one." },
  { id: 's25', ch: 25, from: 'nettle', title: "Six Lids, One Secret", t: 'deliver', key: 'cooked', n: 6, goal: 'Bring Nettle 6 cooked meat (Floor 1)', xp: 240, gift: [['berry', 6], ['essence', 3]],
    offer: "Six portions for Tidewood, please. While I tie the lids there’s something I should have told you the day we met. The Margin left me a note on launch morning.",
    wait: "Bring six cooked meat to my stall in Aozora. Trade here if you’re short.",
    done: "“Feed the outpost. Wait for the late one.” I nearly threw it out on day thirty-nine. Then I saw you asleep on the bench, still wearing a paper wristband.",
    sys: "Delivery for six. Thank you for waiting.",
    beat: "Nettle had instructions to expect me before the others even knew they were trapped." },
  { id: 's26', ch: 26, local: 'fish', floor: 3, from: 'wren', title: "Letters at Low Tide", n: 3, cnt: () => P.stats.fish || 0, goal: 'Make 3 catches in Tidewood (Floor 3)', xp: 260, gift: [['cfish', 3], ['essence', 3]],
    offer: "There’s a little bottle caught under the roots. When a fish pulls the line tight it lifts a finger’s width. Try the shallows while I wait with a net.",
    wait: "I sell rods. Make three catches in Tidewood on Floor 3.",
    done: "There it is. Wax still dry. “I cut a door for one extra person. Someone has to hold it while the others pass.” Who would volunteer for that?",
    sys: "Third leaf recovered. Hinge accessible from inside.",
    beat: "The third page described an extra place for someone to hold the exit open." },
  { id: 's27', ch: 27, t: 'trial', floor: 3, from: 'ilsa', title: "The Seventh Voice", n: 1, val: () => (P.stats.trialBest || {})[3] ? 1 : 0, goal: 'Clear the Sump trial on Floor 3', xp: 300, gift: [['iron', 4], ['tonic', 2]],
    offer: "I packed my bag three times before I got as far as the gate. I’m ready to see what Wren found down in the Sump. If you clear the trial I’ll try the old marching song again.",
    wait: "Clear the Sump on Floor 3, then meet me back in Aozora.",
    done: "My reading went up halfway through the refrain. One mark. Bram made me stand against the post three times to be sure.",
    sys: "Limit lifted for a nearby witness.",
    beat: "Ilsa’s reading rose for the first time in weeks. The cap was giving way around me." },
  { id: 's28', ch: 28, from: 'bram', title: "Room for a Schoolbag", n: 30, cnt: () => P.stats.walls || 0, goal: 'Place 30 building pieces', xp: 300, gift: [['wood', 15], ['stone', 10]],
    offer: "I’ve drawn a hall out on brown paper. Thirty pieces will teach the others how to put it together. Leave a low peg by the end bed. I keep thinking of that schoolbag.",
    wait: "Use Build to place thirty new pieces. You can spread the work across floors.",
    done: "I remembered who carried the bag. My daughter. I promised her I’d be home by supper. Do you think it’s still the same day out there?",
    sys: "Hall occupied. One promise recovered.",
    beat: "The hall filled up. Bram remembered the child who waited for him outside." },
  { id: 's29', ch: 29, from: 'wren', title: "Forty Faces", t: 'boss', n: 1, val: () => P.stats.tides || 0, goal: 'Ring the Tide Bell and defeat the Tide Keeper', xp: 380, gift: [['iron', 6], ['essence', 6], ['tonic', 3]],
    offer: "At high tide I can see faces on the Keeper like scales. I’ve got forty names and half a pencil. Ring the Tide Bell when you’re ready. Ilsa will read every other line.",
    wait: "Defeat the Tide Keeper on Floor 3. If the bell is already quiet, come straight back.",
    done: "Forty faces, forty answers. I’m down to the little metal end of the pencil. Jun wants to keep it.",
    sys: "All voices accounted for in this channel.",
    beat: "Wren and Ilsa called forty people out of the Tide Keeper." },
  { id: 's30', ch: 30, from: 'pell', title: "When We Get Home", n: 1, val: () => repRank() >= 3 ? 1 : 0, goal: 'Reach agency standing: Honoured', xp: 400, gift: [['tonic', 4], ['coin', 50]],
    offer: "The agency won’t let me show a private register to anyone below Honoured. I’ve argued that you’re in it. Apparently that makes it worse.",
    wait: "Reach 160 standing through requests, jobs or defending gates. Then come to my counter.",
    done: "More than half the book has moved across the line. This morning someone asked me what I’ll sell when we get home. When. I wrote that down too.",
    sys: "Majority returned. Review requested.",
    beat: "Pell let me read the returns. For the first time the camp began planning for home." },
  // ---- Act IV · The Error (Floor 4, Glassreach) ----
  { id: 's31', ch: 31, local: 'shade', floor: 4, from: 'sable', title: "White Tags", t: 'hunt', key: 'shade', n: 5, goal: 'Destroy 5 Lattice sentinels on Floor 4', xp: 340, gift: [['essence', 4], ['tonic', 2]],
    offer: "Stand sideways to the glass. See those pale figures turning with you? They walked right through me to get here. I want a closer look at the tags they wear.",
    wait: "Clear five shade sentinels on Floor 4. More appear at night. I’ll read their reflections.",
    done: "Five tags. Five copies of your number, each with a neat little line through it. The tower is trying to correct you.",
    sys: "Record 10,001 scheduled for removal.",
    beat: "Sable found my crossed-out number on every sentinel in Glassreach." },
  { id: 's32', ch: 32, local: 'nights', floor: 4, from: 'sable', title: "Carbon Paper", n: 1, cnt: () => P.stats.nights || 0, goal: 'Survive a night on Floor 4', xp: 320, gift: [['cooked', 4], ['iron', 3]],
    offer: "At midnight your reflection will probably go first. Tell me your name now. I’ll write it on both sides of this paper and hold one against the glass.",
    wait: "Stay on Glassreach for the change to dawn. Come find me on Floor 4 in the morning.",
    done: "For a minute there I was talking to an empty pane. Then a smudge of Pell’s shop ink appeared. You came back letter by letter.",
    sys: "Deletion failed. External copy in circulation.",
    beat: "The Lattice erased its copy of me. Pell’s handwritten record survived." },
  { id: 's33', ch: 33, from: 'sable', title: "Hands That Learn", n: 6, val: () => Math.max(...Object.keys(SKILLS).map(skillLvl)), goal: 'Raise any skill to level 6', xp: 360, gift: [['tonic', 2], ['essence', 4]],
    offer: "A woman downstairs just taught her neighbour a stitch she invented yesterday. She’d been making the same crooked loop since launch. Show me how far a skill can grow now.",
    wait: "Practise any one skill to level six. Check your skill levels before you pick one.",
    done: "Three pairs of hands followed yours in the glass. On the last pass each did something slightly different. I think we’ve got our answer.",
    sys: "Local limits released. New variations accepted.",
    beat: "At level six, the people practising beside me began inventing their own techniques." },
  { id: 's34', ch: 34, from: 'vara', title: "Supper for Three", t: 'deliver', key: 'cfish', n: 3, goal: 'Bring Vara 3 grilled fish (Floor 2)', xp: 320, gift: [['cinder', 4], ['ember', 4]],
    offer: "Maren says we saw someone waving from the top on launch night. I remember smoke and the smell of fish. Bring enough for all three of us. Sometimes the nose gets there first.",
    wait: "Grill three fish at a fire. Bring them up to my forge on Floor 2.",
    done: "I can see her now. A woman leaning so far over a rail I thought she’d fall. Her tag read 0001. She was waving us back.",
    sys: "First arrival remains inside.",
    beat: "Over supper Vara remembered hero 0001 trying to stop the launch." },
  { id: 's35', ch: 35, from: 'nettle', title: "Six Corners of a Page", n: 6, val: () => Math.max(0, ...Object.values(P.stats.caches || {}).map(l => l.length)), goal: 'Find all 6 hidden caches on one floor', xp: 380, gift: [['essence', 6], ['tonic', 2]],
    offer: "Hold those scraps up against the steam. Every box leaves a different piece of the watermark. We need six impressions from the same floor to read the signature.",
    wait: "Finish one floor’s set of six caches. Pick whichever floor you’ve explored most.",
    done: "Ada Quill. I’ve seen that on the credits screen. The woman who designed the tower has been writing to us from inside it. Look how faint the last letter is.",
    sys: "Fourth leaf recovered. Please hurry.",
    beat: "The fourth page named the writer in the Margin. Ada Quill went in first and is fading." },
  { id: 's36', ch: 36, t: 'hunt', key: 'shade', floor: 4, from: 'sable', title: "Warm as a Wrist", n: 10, cnt: () => P.stats.sentinels || 0, goal: 'Destroy 10 more Lattice sentinels', xp: 400, gift: [['iron', 5], ['essence', 6]],
    offer: "The new sentinels have blank tags. I pressed one to the window and it fogged the glass. If you can free ten more I’ll keep them wrapped in my scarf.",
    wait: "Clear ten new shade sentinels on Glassreach. More appear at night.",
    done: "Feel that faint double tap? Every one has a pulse. There are people inside the correction order. Get Pell to mix his ink.",
    sys: "Ten identities awaiting transcription.",
    beat: "Sable found a heartbeat behind each blank tag. The sentinels can come back too." },
  { id: 's37', ch: 37, from: 'pell', title: "In Permanent Ink", t: 'deliver', key: 'essence', n: 10, goal: 'Bring Pell 10 essence to make tag-ink (Floor 1)', xp: 400, gift: [['tonic', 3], ['coin', 60]],
    offer: "I tried shop ink first. Their names slid off before I could finish the last letter. Essence holds a memory, so let’s try grinding that instead.",
    wait: "Bring ten essence to Aozora. Night shades drop it. Keep it in your bag until we’re done.",
    done: "Sable just called. The first one through the gate still had wet ink on his collar. He complained about the stain. I’ve never been so happy to get a complaint.",
    sys: "Corrections withdrawn. Original names restored.",
    beat: "Pell’s new ink held. The sentinels walked into camp under their own names." },
  { id: 's38', ch: 38, from: 'sable', raid: true, title: "Two Alarms", n: 2, cnt: () => P.stats.raids || 0, goal: 'Hold 2 gate breaks', xp: 440, gift: [['tonic', 4], ['iron', 5]],
    offer: "The outpost bells have started answering each other. If one goes quiet we’ll lose the whole chain. Hold two breaches and listen for a second sound underneath.",
    wait: "Help finish two midday gate breaks. Any two outposts can answer, even the same one twice.",
    done: "That tapping under the bells is coming from behind the glass. Somebody is trying to get out. They knock exactly the way you do.",
    sys: "Final correction ready for inspection.",
    beat: "We held the gates. Something behind the Glass Bell was copying me again." },
  { id: 's39', ch: 39, from: 'sable', title: "Yesterday’s Footsteps", t: 'boss', n: 1, val: () => P.stats.mirrors || 0, goal: 'Ring the Glass Bell and defeat the Mirror', xp: 520, gift: [['iron', 8], ['essence', 8], ['tonic', 3]],
    offer: "I looked behind the bell. You were standing there in clothes you haven’t worn since Tidewood. Remember what Wren wrote about the thing with the star?",
    wait: "Ring the Glass Bell and defeat the Mirror. It only knows the person it copied.",
    done: "You moved and it reached for where you used to be. In the last sliver I could see a staircase rising out of the frame.",
    sys: "Duplicate retired. Maintenance access visible.",
    beat: "The Mirror could only repeat my past. Its broken frame revealed a hidden stair." },
  { id: 's40', ch: 40, from: 'nettle', title: "An Order Gone Cold", n: 1, ask: { bram: "That mark isn’t a letter. It’s the sign for a step missing from a flight of stairs. Turn the bowl a little." }, xp: 600, gift: [['tonic', 5], ['coin', 100]],
    offer: "A bowl’s been sitting on my counter since yesterday. Every time the broth skins over, Ada writes another word on it. Bram might know that symbol. Ask him before the words sink.",
    wait: "Show Bram the symbol on the bowl. Bring his reading back to my stall.",
    done: "“Take my stair. Fourth floor to the roof. I should have waited for company.” I’ve wrapped the bowl. Bring it back to me when you’re done.",
    sys: "Service stair unlocked. Mind the missing step.",
    beat: "Ada left directions in Nettle’s broth. We can skip the remaining floors." },
  // ---- Act V · The Gate That Opens Inward (Floor 5, the Spire) ----
  { id: 's41', ch: 41, from: 'sable', title: "Above the Last Landing", n: 5, val: () => P.maxFloor, goal: 'Climb Ada’s stair to the Spire (Floor 5)', xp: 500, gift: [['tonic', 3], ['cooked', 4]],
    offer: "You’ll see a hundred floors in the reflection. Keep your eyes on the fifth landing. Ada built a short way straight to the garden, and the glass hates a shortcut.",
    wait: "Use the ascent from Glassreach to reach Floor 5. Return to me on Floor 4 to confirm the route.",
    done: "You’ve got a petal on your shoulder. I haven’t seen a real colour in this glass for weeks. May I keep it?",
    sys: "Spire reached. Garden lights coming on.",
    beat: "I reached the Spire and brought Sable a petal from above the glass." },
  { id: 's42', ch: 42, from: 'ada', title: "A Table Set for Three", n: 2, val: () => partyBots().length, goal: 'Have 2 wanderers in your party', xp: 500, gift: [['tonic', 3]],
    offer: "Did you bring the bowl? I’m Ada. I think. I got here alone and spent a very long time forgetting the way down. Before we talk, please fill the other two chairs.",
    wait: "Invite two wanderers through Social. Keep both in your party when you talk to me.",
    done: "Three different ways of pronouncing Quill. My father used to make a great fuss about that. There, you’ve given me my first memory back already.",
    sys: "Author present. Two additional witnesses.",
    beat: "Ada asked for company. Hearing her name in three voices brought her father back to mind." },
  { id: 's43', ch: 43, local: 'nights', floor: 5, from: 'ada', title: "Things We Say at Night", n: 1, cnt: () => P.stats.nights || 0, goal: 'Survive a night on the Spire', xp: 520, gift: [['cooked', 5], ['essence', 5]],
    offer: "I used to keep a little list of ordinary things. Bus tickets. Cold toast. The click of a kettle. Tell me yours until the garden turns light.",
    wait: "Stay on the Spire through dawn. Meet me here on Floor 5 afterward.",
    done: "Eleven things. I’ve got eleven things again. One of them is where I put the last page. I split it up so I couldn’t tear it in half.",
    sys: "Garden index restored. Three fragments located.",
    beat: "By morning Ada remembered eleven details, including the hiding place of her last page." },
  { id: 's44', ch: 44, from: 'ada', title: "The Safety Clause", n: 3, val: () => ((P.stats.caches || {})[5] || []).length, goal: 'Find 3 hidden caches on the Spire', xp: 540, gift: [['essence', 6], ['iron', 6]],
    offer: "After the first test a child spent six minutes alone on an empty server. I promised her mother it would never happen again. My exact words are somewhere in the garden.",
    wait: "Find three separate hidden caches on the Spire. Earlier discoveries count.",
    done: "“Nobody leaves while anyone is lost.” I taught the Lattice to wait for everyone. Then the first people faded and it couldn’t recognise them anymore.",
    sys: "Fifth leaf recovered. Exit waiting for a complete count.",
    beat: "Ada’s safeguard trapped everyone when the Lattice stopped recognising faded players." },
  { id: 's45', ch: 45, from: 'pell', title: "The Page Under the Till", n: 1, ask: { nettle: "The first time the Margin wrote to me it left a tiny quill mark. Try holding that sheet up to the light." }, xp: 520, gift: [['tonic', 2]],
    offer: "The first page has been blank since launch. I kept it under the till because one leg is short. Ask Nettle what Ada’s first note looked like. You might see something I can’t.",
    wait: "Ask Nettle about the first note, then come back and help me lift the till.",
    done: "Read that first line aloud. “0001, Ada Quill, designer.” Good. Now take the whole page. I can live with a wobble.",
    sys: "First arrival verified by an independent record.",
    beat: "Pell surrendered the first page. Ada’s name was there all along." },
  { id: 's46', ch: 46, t: 'trial', floor: 5, from: 'ada', title: "One Question for the Herald", n: 1, val: () => (P.stats.trialBest || {})[5] ? 1 : 0, goal: 'Clear the Herald trial on the Spire', xp: 600, gift: [['essence', 8], ['tonic', 3]],
    offer: "I made the Herald to read out the rules to new arrivals. I gave it a second line that only runs if someone gets all the way through its trial. I’ve never heard it.",
    wait: "Clear the Herald trial on Floor 5. If you’ve done it already, tell me what it said.",
    done: "“How many are still lost?” That’s the line. It’s asking us for a number. We need a count the whole tower will accept.",
    sys: "Awaiting certified attendance.",
    beat: "The Herald finally asked a question. We can answer it if the outposts trust our count." },
  { id: 's47', ch: 47, from: 'pell', title: "The Last Cross", n: 1, val: () => repRank() >= 4 ? 1 : 0, goal: 'Reach agency standing: Champion', xp: 620, gift: [['coin', 120], ['tonic', 4]],
    offer: "A Champion can certify the register for every outpost. Earn that seal and I’ll open the book by the fire. Let people come up and cross themselves back in.",
    wait: "Reach 300 agency standing. Requests and gate defences help. Come to Aozora for the count.",
    done: "The man at the back asked to borrow my pencil. Wren handed him a tiny metal stump. He used it to rub out the last cross.",
    sys: "Ten thousand registered arrivals accounted for.",
    beat: "As Champion I witnessed the last cross disappear. The printed list is complete." },
  { id: 's48', ch: 48, local: 'shade', floor: 5, from: 'ada', title: "The Arithmetic of One", t: 'hunt', key: 'shade', n: 6, goal: 'Break 6 Lattice sentries on the Spire', xp: 640, gift: [['iron', 8], ['essence', 8]],
    offer: "The door just tried to open and stopped a finger’s width from the frame. Six sentries are still counting. Stand where they can see you. I want to hear which number they repeat.",
    wait: "Clear six shade sentries on the Spire. More appear at night. Stay on Floor 5 for these.",
    done: "Ten thousand inside. Ten thousand and one in the room. It knows you’re here, but there’s no printed line where it can tick you off.",
    sys: "One unlisted arrival. Unable to certify release.",
    beat: "The last missing person was me. The Lattice had nowhere to mark my return." },
  { id: 's49', ch: 49, from: 'ada', title: "Present", t: 'boss', n: 1, val: () => P.stats.lattice || 0, goal: 'Ring the last bell and defeat the Lattice', xp: 900, gift: [['tonic', 5], ['essence', 10]],
    offer: "I can force one more roll call if you ring the last bell. When it reaches the end of the printed names, answer anyway. Loudly, please. I’ll answer with you.",
    wait: "Face the Lattice at the last bell on Floor 5. Come back when the grey door opens.",
    done: "I heard you. Then I heard ten thousand people answer for you. Listen to that little click. I’d forgotten how small the latch was.",
    sys: "Found.",
    beat: "At the final bell everyone answered for me. The Lattice accepted the count and opened the grey door." },
  { id: 's50', ch: 50, from: 'ada', choice: true, title: "The Person at the Door", n: 1, val: () => 1, goal: 'Choose how the story ends', xp: 1000, gift: [['tonic', 5]],
    offer: "Ilsa carried the shield through sideways. Maren made Vara wait for her. Nettle’s saved you a seat on the other side. You can wake with them, or stay with me and hold the passage open for visitors. Either way, everyone goes free.",
    wait: "Take your time. You can leave this conversation and come back.",
    done: "The last footsteps fade. Ada holds the door by its chipped brass handle. “Where would you like to wake up?”",
    endA: "You let go. A ceiling comes into focus. In the next bed Nettle is halfway through saying your real name. You finish it together. Outside, somebody is sweeping petals off a bench.",
    endB: "You take the handle. Ada sits beside you until morning. The first visitor is Bram, carrying a schoolbag and a little girl who wants to know if she can feed the fish.",
    sys: "The Long Dive is complete.",
    beat: "Everyone reached the door. Ada left the last decision to me." },
];
const storyNow = () => { const done = nq().done; return STORY.find(q => !done[q.id]); };
const storyDone = () => STORY.filter(q => nq().done[q.id]).length;
// Quest identity is independent of the conversation tab and the loaded floor.
const cast = new Map(), requests = [];
for (const [floor, residents] of Object.entries(NPC_DEFS)) for (const n of residents) {
  cast.set(n.id, { name: n.name, floor: +floor });
  for (const q of n.quests) {
    q.from = n.id;
    q.floor = +floor;
    requests.push(q);
  }
}
const roadOrders=Object.entries(roadTraders).map(([from,{order}])=>Object.assign(order,{from,floor:1}));
const questById = new Map([...STORY, ...requests,...roadOrders].map(q => [q.id, q]));
const contact = id => cast.get(id).name + (exploringEclipse()?'':' · F' + cast.get(id).floor);
for (const q of questById.values()) if (q.ask) {
  if (q.counter) q.cnt = () => Math.floor(P.stats[q.counter] || 0);
  q.contacts = Object.keys(q.ask);
  q.goal = 'Ask ' + q.contacts.map(contact).join(' and ') + (q.activity ? ' · ' + q.activity + (q.qty > 1 ? ' × ' + q.qty : '') : q.qty ? ' → bring ' + q.qty + ' ' + ITEM_NAMES[q.key] : '');
}
const sideQuest = n => {
  const state=nq(), order=roadTraders[n.id]?.order;
  if(order && state.on[order.id])return order;
  if(order && exploringEclipse())return state.done[order.id]?null:order;
  return n.quests.find(q=>!state.done[q.id]);
};
const mainFor = n => { const q = storyNow(); return q?.from === n.id && !exploringEclipse() ? q : null; };
// Keep legacy contracts in the save, but don't surface their city prompts on the trail.
const activeQuests = () => Object.keys(nq().on).map(id => questById.get(id)).filter(q=>q&&(!exploringEclipse()||roadTraders[q.from]?.order===q));
function interviews(n, firstOnly = false) {
  if(exploringEclipse())return [];
  const on = nq().on, list = [];
  for (const id in on) {
    const heard = on[id].heard;
    if (!heard || heard[n.id]) continue;
    const q = questById.get(id);
    if (q?.ask?.[n.id]) { list.push(q); if (firstOnly) break; }
  }
  return list;
}
function pendingContact(q) {
  const heard = nq().on[q.id]?.heard;
  if (!heard) return null;
  return q.contacts.find(id => !heard[id] && cast.get(id).floor === FLOOR) || q.contacts.find(id => !heard[id]);
}
function requestWork(q, st) {
  if (!q.qty) return 0;
  const value = q.activity ? (st ? q.cnt() - st.base : 0) : P.inv[q.key] || 0;
  return Math.max(0, Math.min(q.qty, value));
}
function requestHint(q) {
  if (!q.ask) return q.goal;
  const st = nq().on[q.id];
  if (q.ch && st && !st.heard) return 'Report back to ' + contact(q.from);
  return q.contacts.map(id => (st?.heard?.[id] ? '✓ ' : '○ ') + contact(id)).join(' · ') +
    (q.qty ? ' → ' + (q.activity || ITEM_NAMES[q.key]) + ' ' + requestWork(q, st) + '/' + q.qty : '');
}
// Keep legacy baselines. Offset only events earned on a different floor.
function localEvent(key) {
  const on = nq().on;
  for (const id in on) {
    const q = questById.get(id);
    if (q?.local === key && q.floor !== FLOOR) on[id].base++;
  }
}
function nqProg(q) {
  const st = nq().on[q.id]; if (!st) return 0;
  // Existing conversation-only chapters were already ready on older saves.
  if (q.ch && q.ask && !st.heard) return q.n;
  if (q.ask) return requestWork(q, st) + q.contacts.filter(id => st.heard?.[id]).length;
  const v = q.kit ? packed(q.kit) : q.val ? q.val() : q.cnt ? q.cnt() - st.base : q.t === 'deliver' ? P.inv[q.key] || 0 : q.t === 'own' ? walls.filter(w => !w.gone && q.key.includes(w.piece)).length : q.t === 'decor' ? walls.filter(w => !w.gone && DECOR.has(w.piece)).length
    : q.t === 'trial' ? (P.stats.trialBest?.[q.floor] ? 1 : 0) : q.t === 'boss' ? (q.key === 'stag' ? P.stats.stags : P.bossKills) : jobCount(q) - st.base;
  return Math.max(0, Math.min(q.n, v || 0));
}
const questState = q => !q ? 'none' : !nq().on[q.id] ? 'offer' : nqProg(q) >= q.n ? 'ready' : 'busy';
function npcState(n) {
  const main = questState(mainFor(n)), side = questState(sideQuest(n));
  if (main === 'ready' || side === 'ready') return 'ready';
  if (main === 'offer' || side === 'offer' || interviews(n, true).length) return 'offer';
  return main === 'none' ? side : main;
}
let sideTab = false, reply = false;
const npcQuest = n => (sideTab ? sideQuest(n) : mainFor(n)) || sideQuest(n);
const VOICE = { ilsa: 340, bram: 170, pell: 280, nettle: 420, vara: 250, wren: 460, sable: 220, ada: 380 };
/* ---------- story scenes: a chapter's words play as a scene. Bars close in, the camera drops to a two-shot, the lines type out
   a page at a time (tap to hurry, tap to turn), and the choice waits on the last page ---------- */
let cine = null;
document.body.insertAdjacentHTML('beforeend', '<div id="cine" aria-hidden="true"><i class="bar t"></i><i class="bar b"></i><div id="chap"><small></small><b></b><span></span></div><button id="cineTap" aria-label="Next line"></button><button id="cinePrev" aria-label="Previous line">‹ Back</button><span id="cineCount"></span><button id="cineSkip">Skip ››</button></div>');
function assignmentLabel(q){
  return P.stats.lostForest?.college && q.ch<=7 ? 'Chapter 3 · Lesson '+q.ch : 'Chapter '+q.ch;
}
function cinePages(t) { // sentences, two or three to a page
  const ss = String(t).match(/[^.!?…]+(?:[.!?…]+[”’"]?|$)\s*/g) || [String(t)], out = []; let cur = '';
  for (const x of ss) { if (cur && (cur + x).length > 150) { out.push(cur.trim()); cur = ''; } cur += x; } if (cur.trim()) out.push(cur.trim()); return out;
}
function cineStart(n, q, st) {
  if (!r3 || !q || !q.ch) return false; if (st !== 'offer' && st !== 'ready') return false;
  let speech=st==='offer'?q.offer:q.done;
  if(!P.stats.lostForest?.college && st==='offer' && q.id==='s1' && P.stats.opening?.done && !P.stats.opening.skipped)
    speech="Zero. That’s what my reader says. See the three patches of static past the city lights? Break those slimes and let me scan you again. If that number changes, we’ll know you can grow without a licence.";
  if(!P.stats.lostForest?.college && st==='offer' && q.id==='s2' && bramMemory(P.stats.opening))speech=bramMemory(P.stats.opening)+' '+speech;
  cine = { n, q, st, pages: cinePages(speech), i: 0, k: 0, margin: false };
  $('#cine').setAttribute('aria-hidden','false'); document.body.classList.add('scene'); paused = true; holdAtk = false; input.x = input.y = 0;
  if(q.id==='s6'&&P.stats.lostForest?.college)sfx(st==='offer'?'circuitRing':'equip');
  if (st === 'offer') { const c = $('#chap'); c.querySelector('small').textContent = `${P.stats.lostForest?.college?'ECLIPSE':'THE LONG DIVE'} · ${assignmentLabel(q).toUpperCase()}`; c.querySelector('b').textContent = q.title; c.querySelector('span').textContent = n.name; c.classList.remove('on'); void c.offsetWidth; c.classList.add('on'); sfx('page'); }
  return true;
}
function cineEnd() { if (!cine) return; cine = null; $('#cine').setAttribute('aria-hidden','true'); document.body.classList.remove('scene'); $('#chap').classList.remove('on'); paused = overlayOpen(); }
function cineShow() { // the current page, typed out
  const c = cine; if (!c) return; const tx = c.margin ? c.q.sys : c.pages[c.i], last = c.margin || c.i >= c.pages.length - 1;
  if (SET.instant) c.k = tx.length;
  if (c.drawnPage !== c.i || c.drawnMargin !== c.margin) {
    c.drawnPage = c.i; c.drawnMargin = c.margin;
    $('#cinePrev').hidden = c.margin || c.i === 0;
    $('#cineCount').textContent = c.margin || c.pages.length < 2 ? '' : (c.i+1) + ' / ' + c.pages.length;
  }
  $('#talk').classList.toggle('margin', c.margin); $('#talkText').textContent = tx.slice(0, Math.floor(c.k));
  $('#talkText').classList.toggle('more', c.k >= tx.length && !last); $('#talkQuest').hidden = !last || c.k < tx.length || c.margin; $('#talkBtns').hidden = !last || c.k < tx.length;
}
function cineTick(dt) {
  if (!cine) return; const tx = cine.margin ? cine.q.sys : cine.pages[cine.i]; if (cine.k >= tx.length) return;
  const was = Math.floor(cine.k); cine.k = Math.min(tx.length, cine.k + dt * (cine.margin ? 34 : 52)); if (Math.floor(cine.k) !== was) { if (was % 9 === 0 && !cine.margin) babble(VOICE[cine.n.id] || 300, 1); cineShow(); }
}
function cineNext() {
  const c = cine; if (!c) return; const tx = c.margin ? c.q.sys : c.pages[c.i];
  if (c.k < tx.length) { c.k = tx.length; cineShow(); return; }
  if (!c.margin && c.i < c.pages.length - 1) { c.i++; c.k = 0; sfx('ui'); cineShow(); return; }
  if (c.margin) { closeTalk(); sfx('ui'); }
}
$('#cinePrev').addEventListener('click', () => {
  if (!cine || cine.margin || cine.i < 1) return;
  cine.i--; cine.k = cine.pages[cine.i].length; cineShow(); sfx('page');
});
$('#cineTap').addEventListener('click', () => cineNext());
$('#talk').addEventListener('click', e => { if (cine && !e.target.closest('button')) cineNext(); }); /* the whole caption advances a scene, not only the words */
$('#cineSkip').addEventListener('click', e => { e.stopPropagation(); const c = cine; if (!c) return; if (c.margin) { closeTalk(); return; } $('#chap').classList.remove('on'); c.i = c.pages.length - 1; c.k = c.pages[c.i].length; cineShow(); sfx('ui'); });
function openTalk(n, trade = false) {
  if (!n) return;
  if (talkNpc) closeTalk();
  sideTab = false; reply = false;
  $('#talk').scrollTop = 0;
  if (SK && n && !n.shop) SK.talk(n); if (BOND && n && !exploringEclipse()) BOND.greet(n); babble(VOICE[n.id] || 300, 5 + Math.floor(Math.random() * 3)); talkNpc = n; shopOn = trade; tradePage = 'buy'; talkKey = ''; closeChest(); closeJobs(); closeSocial(); renderTalk(); $('#talk').classList.add('open'); sfx('ui'); }
// The welcome scene can start across the square. Preserve the greeting
// through tab changes until the player leaves the spot or closes it.
let greetingOrigin=null;
function closeTalk() { greetingOrigin=null; talkNpc = null; $('#talk').classList.remove('open', 'margin'); $('#talkQuest').hidden = $('#talkBtns').hidden = false; cineEnd(); }
let talkKey = '', shopOn = false, tradePage = 'buy';
function drawTalkFace(n) {
  const extra = npcX(n);
  face('#talkFace', n.look || {}, { bust: 1, extra });
}
function renderTalk() {
  const n = talkNpc; if (!n) return;
  if (reply || cine?.margin) return;
  if (shopOn && n.shop) { renderShop(n); return; }
  const q = npcQuest(n), st = questState(q), p = q ? nqProg(q) : 0, key = n.id + st + (q ? q.id + p : ''); if (key === talkKey) return; talkKey = key;
  drawTalkFace(n);
  const trader=exploringEclipse()&&roadTraders[n.id];
  const followUp=trader&&nq().done[trader.order.id]&&roadFavors.find(f=>f?.from===n.id);
  const role=trader?.role||(P.stats.lostForest?.college && termCast.get(n.id)?.role) || n.role;
  $('#talkName').innerHTML = `<b>${n.name}</b><small>${role}</small>`;
  $('#talkText').textContent = st === 'none' ? followUp?.line||trader?.idle||n.idle : st === 'offer' ? q.offer : st === 'busy' ? q.wait : q.done; $('#talkText').classList.remove('more');
  if (!cine && cineStart(n, q, st)) { /* the scene types its own text */ } else if (cine && (cine.q !== q || cine.st !== st)) cineEnd();
  $('#talkQuest').innerHTML = q ? `<b>${st === 'ready' ? '✓' : q.ch ? '★' : '◆'} ${q.ch ? assignmentLabel(q) + ' · ' : ''}${q.title}</b><span>${requestHint(q)}${q.ask ? '' : ` <em>·&nbsp;${p}/${q.n}</em>`}</span><small>Reward: +${q.xp} XP · ${tradeMoney(Math.round(q.xp / 5))}${exploringEclipse()?' · +10 local standing':''}${q.gift.map(([k, v]) => ` · <img src="${ICON_URL[k]}" alt="">${v} ${ITEM_NAMES[k]}`).join('')}</small>` : '';
  $('#talkQuest').className = q ? st : 'hide';
  if(q?.id==='s1'&&st==='offer'&&P.stats.lostForest?.college){
    $('#talkBtns').innerHTML='<button data-talk="accept" data-entry="lamp" class="go">Forest lamp</button><button data-talk="accept" data-entry="well" class="go">Ward well</button><button data-talk="bye">Not now</button>';
  }else if(q?.id==='s6'&&st==='ready'&&P.stats.lostForest?.college){
    $('#talkBtns').innerHTML='<button data-talk="done" data-sign="name" class="go">Carve my name</button><button data-talk="done" data-sign="moon" class="go">Cut a crescent</button>';
  }else if (q?.choice && st === 'ready') { $('#talkBtns').innerHTML = '<button data-talk="endA" class="go">Step through</button><button data-talk="endB" class="go">Hold the door</button><button data-talk="bye">Decide later</button>'; }
  else $('#talkBtns').innerHTML = st === 'offer' ? '<button data-talk="accept" class="go">Accept</button><button data-talk="bye">Not now</button>' : st === 'ready' ? '<button data-talk="done" class="go">Complete quest</button>' : '<button data-talk="bye">Goodbye</button>';
  const other = q?.ch ? sideQuest(n) : mainFor(n);
  const actions = $('#talkBtns');
  actions.dataset.quest = q?.id || '';
  if (other) actions.insertAdjacentHTML('beforeend', `<button data-talk="switch">${questState(other) === 'ready' ? '✓ ' : ''}${other.ch ? 'Main story' : 'Side quest'}</button>`);
  for (const x of interviews(n)) actions.insertAdjacentHTML('beforeend', `<button data-talk="ask" data-request="${x.id}">Ask · ${x.title}</button>`);
  if (n.shop) $('#talkBtns').insertAdjacentHTML('afterbegin', '<button data-talk="shop">🛒 Trade</button>');
  if(trader){
    const state=opinion(P.stats,n.id,clock.day);
    if(state)$('#talkName small').textContent+=' · '+state;
    const memory=state==='afraid'||state==='wary'?recollection(P.stats,n.id,clock.day):
      charter.witnessRecall(P.stats,n.id)?.line||recollection(P.stats,n.id,clock.day);
    const key=charter.realmOf(n.id);
    actions.insertAdjacentHTML('beforeend','<button data-talk="charter">'+charter.marches[key].house+' · '+charter.region(P.stats,key,clock.day).status+'</button>');
    if(memory&&!cine)$('#talkText').textContent=memory+' '+$('#talkText').textContent;
    actions.insertAdjacentHTML('beforeend','<button data-talk="house">Speak privately</button>');
  }
  if(trader && roadMemory(n.id)){
    actions.insertAdjacentHTML('beforeend','<button data-talk="memory">Ask about Elias</button>');
    return;
  }
  if (BOND && (!cine || !other)) $('#talkBtns').insertAdjacentHTML('afterbegin', '<button data-talk="social">💗 Socialize</button>');
  if ((!cine || !other) && echoReply(n.id, P.stats.echoEnd)) $('#talkBtns').insertAdjacentHTML('beforeend', '<button data-talk="echo">♫ Ask about Yui</button>');
  if (CV && (!cine || !other)) $('#talkBtns').insertAdjacentHTML('afterbegin', '<button data-talk="convo" class="cvGo">💬 Talk</button>');
  if (cine) cineShow();
}
/* ---------- standing with the camp: earned by helping, spent on nothing. Each rank knocks 5% off shop prices ---------- */
const REP = [['Stranger', 0], ['Known', 30], ['Trusted', 80], ['Honoured', 160], ['Champion', 300]];
const repRank = () => { const r = P.stats.rep || 0; let i = 0; while (i < REP.length - 1 && r >= REP[i + 1][1]) i++; return i; };
const price = c => Math.max(1, Math.round(c * (1 - repRank() * 0.05)));
// the Adventurers' Guild: every job, bounty, chapter and boss earns guild points, and each rank pays better
const GUILD = [['F', 0, 'Newcomer'], ['E', 40, 'Runner'], ['D', 120, 'Blade for hire'], ['C', 260, 'Pathfinder'], ['B', 480, 'Veteran'], ['A', 800, 'Elite'], ['S', 1300, 'Legend']];
const guildRank = () => { const r = P.stats.gp || 0; let i = 0; while (i < GUILD.length - 1 && r >= GUILD[i + 1][1]) i++; return i; };
const guildPay = n => Math.round(n * (1 + guildRank() * 0.12 + SOC.perk('pay') / 100));
function addGp(n) { const was = guildRank(); P.stats.gp = (P.stats.gp || 0) + n; float(P.x, P.y - 54, `+${n} agency points`, '#71f8df'); const now = guildRank(); if (now > was) { const prize = 25 * now; give('coin', prize, P.x, P.y - 30); banner('THE AGENCY', `RANK ${GUILD[now][0]} · ${GUILD[now][2].toUpperCase()}`, `Jobs pay ${now * 12}% more · +$${prize}`, 'level', 3800); sfx('rank'); chat('', `${P.name} rose to Rank ${GUILD[now][0]} at the Agency.`, 'sys'); jlog(`The Agency raised me to Rank ${GUILD[now][0]}, ${GUILD[now][2]}.`, 'ok'); } }
function addRep(n) { const was = repRank(); P.stats.rep = (P.stats.rep || 0) + n; float(P.x, P.y - 44, `+${n} standing`, '#9fe0b0'); const now = repRank(); if (now > was) { banner(inTale()?'LOCAL REPUTATION':'AGENCY STANDING', REP[now][0].toUpperCase(), `Shop prices are ${now * 5}% lower`, 'level', 3000); sfx('level'); chat('', `${P.name} is now ${REP[now][0]} ${inTale()?'with the traders':'at the agency'}.`, 'sys'); } }
function recentSales(n){
  if(!inTale())return sessionSales;
  const ledger=P.stats.merchantSales||={};
  return ledger[n.id]||=[];
}
function recordDeed(n,act){
  const seen=charter.witnesses(P,n,[...npcs,...(r3?.witnesses?.()||[])],T,blocked);
  charter.testimony(P.stats,n.id,act,clock.day,seen);
  const note=seen.length?'Witnessed by '+seen.map(charter.witnessName).join(', '):
    act==='take'?'No witnesses. The complaint reaches court tomorrow.':'No other witnesses.';
  if(act!=='order')jlog(n.name+' · '+note,'ok');
  return note;
}
function charterCourt(n,choice=''){
  const key=charter.realmOf(n.id),m=charter.marches[key],day=clock.day;
  const local=charter.region(P.stats,key,day),project=local.project;
  const button=(act,label,off=false)=>`<button data-talk="${act}" ${off?'disabled':''}>${label}</button>`;
  reply=true;
  $('#talk').scrollTop=0;
  $('#talkName small').textContent=m.house+' · '+m.name+' · '+local.status;
  let line=charter.report(P.stats,key,day);
  let note='Respect '+local.respect+' · Fear '+local.fear+' · Orders '+local.orders+'/2';
  let actions='';
  if(local.warrants.length){
    note+=' · Patronage suspended. Repay 10 mon per complaint through Speak privately.';
  }else if(!project){
    if(!local.orders)note+=' · Complete one order for '+m.seats.map(charter.witnessName).join(' or ')+'.';
    else if(choice==='work'||choice==='care'){
      const g=charter.guilds[choice];
      line=m[choice]+' This gives the '+g.name+' one vote and closes the other bid permanently.';
      note=g.bill+' · +2 respect · +1 supply per local stop. If this guild leads, '+(choice==='work'?'Kaji charges 1 mon less and Nettle 1 more.':'Nettle charges 1 mon less and Kaji 1 more.');
      const short=Object.entries(g.cost).some(([item,num])=>!(P.inv[item]>=num));
      actions=button('fund-'+choice,short?'Need '+g.bill:'Fund · '+g.bill,short)+button('charter','Compare bids');
    }else{
      note+=' · One project only. Review both bids before committing.';
      for(const side of ['work','care'])actions+=button('bid-'+side,charter.guilds[side].name+' ›');
    }
  }else{
    note+=' · '+charter.guilds[project].name+' · '+m.sites.map(i=>roadStops[i][0]).join(', ');
    if(choice==='oath'){
      line=m.lord+' asks you to swear, “'+m.oath+'”';
      note='One patron at a time. Replaces any previous oath. +1 local supply and 1 mon off local prices, up to the shop limit. Change once a day.';
      actions=button('seal','Swear to '+m.house);
    }else if(P.stats.patronDay===day)note+=local.seal?' · Your seal is active.':' · Return tomorrow to change patron.';
    else if(local.respect<5)note+=' · At 5 respect you may seek patronage.';
    else actions=local.seal?button('seal','Return the seal'):button('oath','Hear the oath');
  }
  $('#talkText').textContent=line;
  const caption=choice==='work'||choice==='care'?charter.guilds[choice].name:choice==='oath'?'Terms of patronage':m.lord;
  $('#talkQuest').className='busy courtNote';
  $('#talkQuest').dataset.realm=key;
  $('#talkQuest').innerHTML='<b>✦ '+jesc(caption)+'</b><small>'+jesc(note)+'</small>';
  $('#talkBtns').innerHTML=actions+button('echoBack','Back')+button('bye','Goodbye');
}
function houseConversation(n,step=''){
  const m=P.stats.houseWord?.[n.id],coin=P.inv.coin||0;
  const option=(action,label,disabled=false)=>`<button data-talk="${action}" ${disabled?'disabled':''}>${label}</button>`;
  reply=true;
  $('#talk').scrollTop=0;
  $('#talkQuest').className='hide';
  const state=opinion(P.stats,n.id,clock.day);
  $('#talkName small').textContent=roadTraders[n.id].role+(state?' · '+state:'');
  const threat=step==='warn';
  $('#talkText').textContent=threat?'Demand protection money? Witnesses report threats immediately. Otherwise the court hears tomorrow.':
    recollection(P.stats,n.id,clock.day)||'We’re putting a little by for '+houses[n.id][2]+'. Five mon would do it.';
  if(!step&&!m?.gift&&(!m?.took||m.paid)&&state)
    $('#talkText').textContent+=' We’re collecting for '+houses[n.id][2]+'.';
  const back=option('echoBack','Back');
  let actions='';
  if(threat)actions=option('take','Threaten · take 8 mon');
  else if(!step){
    if(m?.took&&!m.paid)actions=option('repay','Make amends · 10 mon',coin<10);
    else if(!m?.gift)actions=option('give','Help out · 5 mon',coin<5);
    if(!m?.took)actions+=option('warn','Demand protection money…');
  }
  $('#talkBtns').innerHTML=actions+back+option('bye','Goodbye');
}
function traderStock(n){return (exploringEclipse()&&roadTraders[n.id]?.stock)||n.shop}
function localTerms(n,title){
  return charter.terms(P.stats,n.id,clock.day,concession(title,n.id,P.stats,clock.day));
}
function traderPrice(item,base,n){
  const cost=price(base);
  return exploringEclipse() ? Math.max(1,cost-localTerms(n,standing(P)),SELL[item]||0) : cost;
}
function renderShop(n) {
  const key = 'shop' + n.id + tradePage + clock.day + ':' + repRank() + (P.stats.recipe||'') + JSON.stringify(P.inv); if (key === talkKey) return; talkKey = key;
  drawTalkFace(n);
  $('#talkName').innerHTML = `<b>${n.name}</b><small>${(exploringEclipse()&&roadTraders[n.id]?.role)||n.role}${repRank() ? ' · ' + REP[repRank()][0] + ' −' + repRank() * 5 + '%' : ''} · you have ${tradeMoney(P.inv.coin || 0)}</small>`;
  const road=exploringEclipse()&&roadTraders[n.id],title=road&&standing(P);
  const discount=road?localTerms(n,title):0;
  if(discount){
    const court=charter.region(P.stats,charter.realmOf(n.id),clock.day);
    const wary=concession(title,n.id,P.stats,clock.day)<0||court.warrants.length;
    $('#talkName small').textContent+=discount<0?(wary?' · Distrust +1 mon':' · Guild levy +1 mon'):' · Save up to '+discount+' mon';
  }
  $('#talkText').textContent=road&&tradePage==='buy'?recollection(P.stats,n.id,clock.day)||
    (discount>0&&title?'For the '+title.name+', I can take a little off.':''):'';
  const plan=exploringEclipse()&&pinnedRecipe();
  const row = (k, price, act, n2) => `<button class="sitem ${act === 'buy' && (P.inv.coin || 0) < price ? 'short' : ''}" data-${act}="${k}"><img src="${ICON_URL[k]}" alt=""><span>${ITEM_NAMES[k]}${n2 ? ' ×' + n2 : ''}${plan?.cost[k]?`<small>${plan.name} · ${P.inv[k]||0}/${plan.cost[k]}</small>`:''}</span><em>${tradeMoney(price)}</em></button>`;
  const buyback=recentSales(n);
  const mine = Object.keys(SELL).filter(k => P.inv[k] > 0);
  const catalog = tradePage === 'buy' ? Object.entries(traderStock(n)).map(([k,v])=>row(k,traderPrice(k,v,n),'buy'))
    : tradePage === 'sell' ? mine.map(k=>row(k,SELL[k],'sell',P.inv[k]))
    : [...new Set(buyback)].map(k=>row(k,SELL[k],'back',buyback.filter(b=>b===k).length));
  $('#talkQuest').className = 'shop';
  $('#talkQuest').innerHTML = selectors('trade',tradePage,[['buy','Buy'],['sell','Sell'],['back','Buy back']]) +
    `<small>${tradePage === 'buy' ? 'Tap to buy one' : tradePage === 'sell' ? 'Tap to sell one' : (inTale()?'Last 12 sales to this trader · original prices':'Your last 12 sales · original prices')}</small><div class="sgrid">${catalog.join('') || '<i>Nothing here yet.</i>'}</div>`;
  $('#talkBtns').innerHTML = '<button data-talk="back">Back</button><button data-talk="bye">Goodbye</button>';
}
$('#talk').addEventListener('click', e => {
  if (!talkNpc) return;
  const trade = e.target.closest('[data-view="trade"]');
  if (trade) { tradePage = trade.dataset.value; talkKey = ''; renderTalk(); return; }
  const buy = e.target.closest('[data-buy]'), sell = e.target.closest('[data-sell]'), back = e.target.closest('[data-back]');
  if (back && shopOn && talkNpc.shop) { const buyback=recentSales(talkNpc); const k = back.dataset.back, i = buyback.lastIndexOf(k); if (i < 0) return; if ((P.inv.coin || 0) < SELL[k]) { toast('Not enough coins.'); sfx('deny'); return; }
    buyback.splice(i, 1); P.inv.coin -= SELL[k]; P.stats.sold = Math.max(0, (P.stats.sold || 0) - SELL[k]); P.inv[k] = (P.inv[k] || 0) + 1; sfx('pickup'); toast(`Bought back: ${ITEM_NAMES[k]}.`); renderInv(); renderTalk(); save(); return; }
  if (buy && talkNpc.shop) { const k = buy.dataset.buy, stock=traderStock(talkNpc); if(!Object.hasOwn(stock,k))return; const c=traderPrice(k,stock[k],talkNpc); if ((P.inv.coin || 0) < c) { toast('Not enough coins.'); sfx('deny'); return; } if (k === 'rod' && P.inv.rod > 0) { toast('You already have a rod.'); sfx('deny'); return; }
    if (k.startsWith('mount:')) { const mk = k.slice(6), own = (P.stats.mounts ||= []); if (own.includes(mk)) { toast(mk === 'dragon' ? 'The dragon is already yours.' : 'The elk is already yours.'); sfx('deny'); return; } P.inv.coin -= c; own.push(mk); sfx('quest');
      if (mk === 'dragon') { banner('A SKY DRAGON', 'IS YOURS', 'Phone → Garage, or R, to fly · Jump flaps higher', 'level', 3200); closeTalk(); checkFeats(); save(); return; }
      toast(exploringEclipse()?'The frost elk is yours. Find your mount under Character.':'The frost elk is yours. Press R, or Phone → Garage, to ride.', 4200); closeTalk(); ride(true); checkFeats(); save(); return; }
    if (k.startsWith('wep:')) { const w = k.slice(4); if (WS().own.includes(w)) { toast(`You already own the ${WEP[w].name}.`); sfx('deny'); return; } P.inv.coin -= c; giveWep(w); sfx('quest'); toast(`${WEP[w].name} bought. It is in your hotbar, bottom of the screen. ${WEP[w].note}`, 4200); P.stats.guns = (P.stats.guns || 0) + 1; renderInv(); renderTalk(); checkFeats(); save(); return; }
    if (k.startsWith('ammo:')) { const w = k.slice(5); if (!WS().own.includes(w)) { toast(`Buy the ${WEP[w].name} first.`); sfx('deny'); return; } P.inv.coin -= c; WS().res[w] = (WS().res[w] || 0) + WEP[w].box[0]; sfx('pickup'); toast(`+${WEP[w].box[0]} ${WEP[w].name} rounds.`); hotbar(true); renderInv(); renderTalk(); save(); return; }
    if (k.startsWith('pet:')) { const pk = k.slice(4), own = (P.stats.pets ||= []); if (own.includes(pk)) { toast('They already follow you.'); sfx('deny'); return; } P.inv.coin -= c; own.push(pk); P.stats.pet = pk; sfx('quest'); toast(`${PETS[pk][0]} is yours. ${PETS[pk][1]}.`, 3600); renderInv(); renderTalk(); checkFeats(); save(); return; }
    P.inv.coin -= c; P.inv[k] = (P.inv[k] || 0) + 1; sfx('pickup'); renderInv(); renderTalk(); save(); return; }
  if (sell && shopOn && talkNpc.shop) { const buyback=recentSales(talkNpc); const k = sell.dataset.sell; if (!Object.hasOwn(SELL,k)||!(P.inv[k] > 0)) return; P.inv[k]--; buyback.push(k); if (buyback.length > 12) buyback.shift(); P.inv.coin = (P.inv.coin || 0) + SELL[k]; P.stats.sold = (P.stats.sold || 0) + SELL[k]; sfx('coin'); renderInv(); renderTalk(); checkFeats(); save(); return; }
  const b = e.target.closest('[data-talk]'); if (!b) return;
  const n = talkNpc, q = npcQuest(n), a = b.dataset.talk, wasCine = !!cine;
  if (a === 'bye') { closeTalk(); sfx('ui'); return; }
  if (cine?.margin || $('#talkBtns').hidden) return;
  if (a === 'ask' || a === 'switch' || a === 'shop' || a === 'back') {
    const x = a === 'ask' && interviews(n).find(x => x.id === b.dataset.request);
    if (a === 'ask' && !x) return;
    cineEnd(); reply = false; talkKey = ''; shopOn = a === 'shop'; tradePage = 'buy';
    $('#talk').scrollTop = 0;
    $('#talkText').classList.remove('more');
    if (a === 'switch') sideTab = !!q?.ch;
    if (x) {
      (nq().on[x.id].heard ||= {})[n.id] = 1;
      reply = true;
      $('#talkText').textContent = x.ask[n.id];
      $('#talkQuest').className = 'busy';
      $('#talkQuest').innerHTML = `<b>${x.title}</b><span>${requestHint(x)}</span>`;
      $('#talkBtns').innerHTML = '<button data-talk="back">Back</button><button data-talk="bye" class="go">Goodbye</button>';
      jlog(x.title + ' · ' + n.name + ' — ' + x.ask[n.id], 'q');
      qtT = 0; renderQuest(); save();
    } else renderTalk();
    sfx('ui'); return;
  }
  if(exploringEclipse()&&Object.hasOwn(houses,n.id)&&!shopOn&&!cine){
    if(a==='charter'||a==='oath'||a==='bid-work'||a==='bid-care'){
      charterCourt(n,a.replace('bid-',''));return;
    }
    if(reply&&(a==='fund-work'||a==='fund-care'||a==='seal')){
      const key=charter.realmOf(n.id);
      const changed=a==='seal'?charter.pledge(P.stats,key,clock.day):
        charter.commission(P,key,a.slice(5),clock.day);
      if(changed){
        const local=charter.region(P.stats,key,clock.day);
        jlog(charter.marches[key].house+' · '+(a==='seal'?(local.seal?'Oath sworn':'Seal returned'):charter.guilds[local.project].name+' funded'),'ok');
        renderInv();save(true);sfx('ui');
      }
      charterCourt(n);return;
    }
    if(a==='house'){houseConversation(n);return}
    if(a==='warn'){houseConversation(n,'warn');return}
    if(['give','take','repay'].includes(a)){
      if(!reply||!rememberHouse(P,n.id,a,clock.day))return;
      const note=recordDeed(n,a);
      renderInv();save(true);sfx('ui');houseConversation(n,'result');
      $('#talkText').textContent+=' '+note;return;
    }
  }
  if(a==='memory' && exploringEclipse() && roadMemory(n.id)){
    const [,line]=roadMemory(n.id);
    const heard=P.stats.roadVoices ||= {};
    if(!heard[n.id]){heard[n.id]=clock.day||1;save(true)}
    $('#talkText').textContent=line;
    $('#talkQuest').className='hide';
    $('#talkBtns').innerHTML='<button data-talk="echoBack">Back</button><button data-talk="bye">Goodbye</button>';
    reply=true;babble(VOICE[n.id]||300,6);return;
  }
  if (a === 'echo') {
    cineEnd();
    $('#talkText').textContent = echoReply(n.id, P.stats.echoEnd);
    $('#talkQuest').className = 'hide';
    $('#talkBtns').innerHTML = '<button data-talk="echoBack">Back</button><button data-talk="bye">Goodbye</button>';
    babble(VOICE[n.id] || 300, 6);
    return;
  }
  if (a === 'echoBack') { reply=false; talkKey = ''; renderTalk(); return; }
  if (a === 'social') { BOND.open(n); return; }
  if (a === 'convo') { CV.open(n); return; }
  if (!q || shopOn || reply || nq().done[q.id] || $('#talkBtns').dataset.quest !== q.id) return;
  if (a === 'accept' && !nq().on[q.id]) {
    const accept=response=>{
      if(talkNpc!==n||nq().on[q.id]||nq().done[q.id])return;
      if(q.id==='s6'&&response)f.seen.postReply=response;
      if(q.id==='s1'&&P.stats.lostForest?.college){
        const entry=b.dataset.entry;
        if(entry!=='lamp'&&entry!=='well')return;
        P.stats.lostForest.entry=entry;
        applyForestArrival(P.stats.lostForest);
      }
      const base = q.cnt ? q.cnt() : ['hunt','build','survive'].includes(q.t) ? jobCount(q) || 0 : 0;
      nq().on[q.id] = { base, ...(q.ask && { heard: {} }) };
      sfx('quest'); toast(`Quest accepted: ${q.title}`); chat('', `Quest accepted: ${q.title}`, 'sys'); jlog(q.ch ? `${assignmentLabel(q)}, “${q.title}”. ${n.name} asked: ${q.goal.toLowerCase()}.` : `Took a request from ${n.name}: ${q.title}.`, 'q'); closeTalk(); if (q.ch && SET.jpop !== false && !navigator.webdriver && !wasCine) openJournal('story', q.id); else if (q.ch) banner(`${P.stats.lostForest?.college?'ECLIPSE':'THE LONG DIVE'} · ${assignmentLabel(q).toUpperCase()}`, q.title.toUpperCase(), q.goal, '', 3000); renderQuest(); save(); return;
    };
    const f=P.stats.lostForest;
    if(f?.college&&f.seen?.dispatch&&['s1','s2','s3','s4','s5','s6','s7'].includes(q.id)){
      tutorial(q.id,f,b.dataset.entry,accept);
    }else accept();
    return;
  }
  const ending = a === 'endA' || a === 'endB';
  if ((q.choice ? ending : a === 'done') && nq().on[q.id] && nqProg(q) >= q.n) {
    if(q.id==='s6'&&P.stats.lostForest?.college){
      const sign=b.dataset.sign;
      if(sign!=='name'&&sign!=='moon')return;
      P.stats.lostForest.signature=sign;
      applyForestArrival(P.stats.lostForest);
    }
    if (ending) P.stats.ending = a === 'endA' ? 'step' : 'stay';
    if(q.kit)pack(q.kit,-q.n);
    if (q.t === 'deliver') P.inv[q.key] -= (q.qty ?? q.n);
    delete nq().on[q.id]; nq().done[q.id] = 1;
    if(exploringEclipse()&&roadTraders[n.id]?.order===q){
      recordDeed(n,'order');
      for(const h of honours)if((h.id==='lamp'||h.id==='warden')&&h.count(P,reputation(P))===h.goal&&earned(P,h))
        toast('Title earned · '+h.name,3400);
    }
    if (P.stats.trackedQuest === q.id) { delete P.stats.trackedQuest; qtT = 0; }
    jlog(q.ch ? `Finished ${assignmentLabel(q)}, “${q.title}”.` : `Finished “${q.title}” for ${n.name}.`, 'ok'); P.stats.npcDone = (P.stats.npcDone || 0) + 1; addRep(10); if(!exploringEclipse())addGp(q.ch ? 15 : 8);
    for (const [k, v] of q.gift) give(k, v, n.x, n.y - 30); give('coin', Math.round(q.xp / 5), n.x, n.y - 38); gainXP(q.xp); sfx('quest'); burst(n.x, n.y - 14, '#48f5d6', 16, 55, 0.8, -20);
    banner(q.ch ? `${assignmentLabel(q).toUpperCase()} COMPLETE` : 'QUEST COMPLETE', q.title.toUpperCase(), `+${q.xp} XP · ${n.name}`, 'level', 2400); chat('', `Quest done: ${q.title}`, 'sys');
    if(roadOrders.includes(q)){
      reply=true;
      $('#talkText').textContent=q.done;
      const favor=roadFavors.find(f=>f?.from===n.id);
      if(favor){
        MAP.pins=null;
        jlog(favor.news,'ok');
        $('#talkQuest').className='ready';
        $('#talkQuest').innerHTML='<small>'+jesc(favor.news)+'</small>';
      }
      $('#talkQuest').className='hide';
      $('#talkBtns').innerHTML='<button data-talk="echoBack">Back</button><button data-talk="bye" class="go">Goodbye</button>';
      const account=P.stats.houseWord?.[n.id];
      if(!account?.gift&&(!account?.took||account.paid)&&(P.inv.coin||0)>=5)
        $('#talkBtns').insertAdjacentHTML('afterbegin','<button data-talk="give">Leave 5 mon for '+houses[n.id][2]+'</button>');
      renderInv();renderQuest();checkFeats();save();return;
    }
    if (q.ch && cine) { const c = cine; if (ending) c.q = { ...q, sys: q[a] }; c.margin = true; c.k = 0; chat('✦ Margin', q.sys, 'sys'); $('#talkBtns').innerHTML = '<button data-talk="bye" class="go">Continue</button>'; sfx('rank'); cineShow(); renderInv(); renderQuest(); checkFeats(); save();
      if (q.ch % 10 === 0) setTimeout(() => banner('THE LONG DIVE', `ACT ${['I', 'II', 'III', 'IV', 'V'][q.ch / 10 - 1]} COMPLETE`, ['Waking in Aozora · title earned: the Unwritten', 'Ashfall · title earned: the Returner', 'The Quiet Floors · title earned: Namekeeper', 'The Error · title earned: the Unmirrored', 'The Gate That Opens Inward'][q.ch / 10 - 1], 'level', 4200), 1200); return; }
    if (ending) {
      reply = true;
      $('#talkText').textContent = q[a];
      $('#talkQuest').className = 'hide';
      $('#talkBtns').innerHTML = '<button data-talk="bye" class="go">Continue</button>';
      renderInv(); renderQuest(); checkFeats(); save(); return;
    }
    if (q.ch) { setTimeout(() => { chat('✦ Margin', q.sys, 'sys'); toast('✦ ' + q.sys, 6500); sfx('ui'); }, 2800); if (q.ch === 10) setTimeout(() => banner('THE LONG DIVE', 'ACT I COMPLETE', 'Waking in Aozora · title earned: the Unwritten', 'level', 4200), 9500); if (q.ch === 20) setTimeout(() => banner('THE LONG DIVE', 'ACT II COMPLETE', 'Ashfall · title earned: the Returner', 'level', 4200), 9500); if (q.ch === 30) setTimeout(() => banner('THE LONG DIVE', 'ACT III COMPLETE', 'The Quiet Floors · title earned: Namekeeper', 'level', 4200), 9500); if (q.ch === 40) setTimeout(() => banner('THE LONG DIVE', 'ACT IV COMPLETE', 'The Error · title earned: the Unmirrored', 'level', 4200), 9500); if (q.ch === 50) setTimeout(() => banner('THE LONG DIVE', 'THE END', P.stats.ending === 'stay' ? 'You held the door · title earned: Doorkeeper' : 'You stepped through · title earned: the Found', 'level', 6000), 7000); }
    talkKey = ''; renderTalk(); renderInv(); renderQuest(); checkFeats(); save(); return;
  }
  closeTalk(); sfx('ui');
});
function npcMove(dt) { // a daily routine: by day each one potters about their own spot; at night they sit around the shrine fire
  npcs.forEach((n, i) => {
    if (n.party) { n.moving = false; return; } // at your house party
    n.hx ??= n.x; n.hy ??= n.y; n.wt = (n.wt ?? rand(2, 6)) - dt;
    const near = dist(n, P) < 44 || talkNpc === n;
    if (near) { n.moving = false; return; }
    if (n.wt <= 0 || !n.goal) {
      n.wt = rand(5, 11);
      n.goal = { x: n.hx, y: n.hy };
      for (let k = 0; k < 8; k++) {
        const g = clock.night ? (() => { const a = i / npcs.length * Math.PI * 2 + 0.4 + k * 0.5, r = 30 + k * 4; return { x: world.spawn.x + Math.cos(a) * r, y: world.spawn.y + 26 + Math.sin(a) * r * 0.55 }; })() : (() => { const a = rand(0, 6.28), r = rand(6, 26); return { x: n.hx + Math.cos(a) * r, y: n.hy + Math.sin(a) * r * 0.7 }; })();
        if (walkable(g.x, g.y) && walkable((g.x + n.x) / 2, (g.y + n.y) / 2)) { n.goal = g; break; }
      }
    }
    const dx = n.goal.x - n.x, dy = n.goal.y - n.y, d = Math.hypot(dx, dy);
    n.moving = d > 2;
    if (n.moving) { const sp = 20 * dt; n.x += dx / d * Math.min(sp, d); n.y += dy / d * Math.min(sp, d); n.face = faceAngle(Math.atan2(dy, dx)); n.walk = (n.walk || 0) + dt * 7; }
    else if (clock.night) n.face = faceAngle(Math.atan2(world.spawn.y + 22 - n.y, world.spawn.x - n.x));
  });
}
function npcTick() { // camp folk turn to face you; an open talk closes when you walk off
  for (const n of npcs) { const d = dist(n, P); if (d < 60) n.face = faceAngle(Math.atan2(P.y - n.y, P.x - n.x)); else if (!n.moving && !clock.night) n.face = 'down'; }
  if (talkNpc) { if (P.dead || (dist(talkNpc,P)>50 && (!greetingOrigin||dist(greetingOrigin,P)>16))) closeTalk(); else renderTalk(); }
}
/* ---------- the job board: three short jobs by the shrine, never two of a kind. Finish one, claim it at the board, a new one goes up ---------- */
const JOB_POOL = {
  1: [['hunt', 'slime', 4, 'Patrol the outskirts · defeat 4 slimes'], ['hunt', 'hare', 3, 'Winter stores · hunt 3 snow hares'], ['hunt', 'wolf', 2, 'Night watch · defeat 2 wolves after dusk'], ['hunt', 'shade', 2, 'Lantern patrol · banish 2 shades at night'],
    ['gather', 'wood', 12, 'Timber yard · gather 12 wood'], ['gather', 'stone', 8, 'Path repairs · gather 8 stone'], ['gather', 'iron', 3, 'Toolmakers · collect 3 iron'],
    ['deliver', 'cooked', 3, 'Canteen lunch · deliver 3 cooked meat'], ['deliver', 'hide', 3, 'Winter coats · deliver 3 hides'], ['deliver', 'wood', 10, 'Shrine fuel · deliver 10 wood'],
    ['build', 'walls', 6, 'Outpost expansion · place 6 pieces'], ['survive', 'nights', 1, 'Early shift · stay alive until dawn'], ['cook', 'cooked', 4, 'Kitchen practice · cook 4 portions'], ['gather', 'fish', 3, 'Lake survey · gather 3 fish'], ['deliver', 'cfish', 2, 'Packed lunches · deliver 2 grilled fish']],
  2: [['hunt', 'ember', 4, 'Forge inspection · clear 4 ember sprites'], ['hunt', 'boar', 3, 'Supply trail · defeat 3 char boars'],
    ['gather', 'cinder', 4, 'Glaze samples · collect 4 cinderite'], ['gather', 'wood', 10, 'Kiln fuel · gather 10 wood'], ['gather', 'stone', 8, 'Outpost steps · gather 8 stone'],
    ['deliver', 'ember', 4, 'Signal lamps · deliver 4 ember motes'], ['deliver', 'hide', 3, 'Work aprons · deliver 3 hides'], ['deliver', 'cooked', 4, 'Forge lunch · deliver 4 cooked meat'],
    ['build', 'walls', 6, 'Workshop extension · place 6 pieces'], ['survive', 'nights', 1, 'Ash watch · stay alive until dawn'], ['cook', 'cooked', 4, 'Night shift supper · cook 4 portions']],
};
const JOB_GIFT = { 1: [['cooked', 2], ['iron', 1], ['berry', 3], ['essence', 1]], 2: [['cooked', 3], ['cinder', 1], ['ember', 2], ['iron', 2]] };
const JOB_ICON = { hunt: '⚔', gather: '⛏', deliver: '📦', build: '🔨', survive: '🌙', cook: '🍖' };
let jobsOpen = null;
function jobCount(j) { return j.t === 'hunt' ? (P.stats.k || {})[j.key] || 0 : j.t === 'gather' ? P.stats.got[j.key] || 0 : j.t === 'build' ? P.stats.walls : j.t === 'survive' ? P.stats.nights : P.stats.cooked; }
function jobProg(j) { return Math.max(0, Math.min(j.n, j.t === 'deliver' ? P.inv[j.key] || 0 : jobCount(j) - j.base)); }
function rollJob(list, not) {
  const pool = (JOB_POOL[FLOOR] || JOB_POOL[1]).filter(d => d[3] !== not && !list.some(j => j && (j.t === d[0] || j.text === d[3])));
  const d = pool[Math.floor(Math.random() * pool.length)], gifts = JOB_GIFT[FLOOR] || JOB_GIFT[1];
  const j = { t: d[0], key: d[1], n: d[2], text: d[3], xp: 20 + FLOOR * 10 + P.lvl * 2 + (d[0] === 'deliver' ? 10 : 0), gift: gifts[Math.floor(Math.random() * gifts.length)] };
  j.base = j.t === 'deliver' ? 0 : jobCount(j); return j;
}
function jobsNow() {
  const all = (P.stats.jobs ||= {}), list = (all[FLOOR] ||= []);
  for (let i = 0; i < 3; i++) if (!list[i]) list[i] = rollJob(list);
  return list;
}
let jobSnapshot = '';
function openJobs(o) { jobSnapshot = ''; $('#jobbox header b').textContent = o && o.guild ? 'Agency · jobs' : 'Job board'; jobsOpen = o; closeChest(); closeTalk(); renderJobs(); $('#jobbox').classList.add('open'); sfx('ui'); }
function closeJobs() { jobsOpen = null; $('#jobbox').classList.remove('open'); }
// the weekly bounty: one bigger task per real week, the same for everyone, pinned above the jobs
const BOUNTIES = [['⚔', 'Slay 40 creatures', 40, () => P.stats.kills], ['🔥', 'Feed campfires 15 times', 15, () => P.stats.fed || 0], ['🎣', 'Catch 8 fish', 8, () => P.stats.fish || 0],
  ['🗺', 'Discover 4 new lands', 4, () => Object.values(P.stats.disc || {}).reduce((t, l) => t + l.length, 0)], ['🪨', 'Clear 2 trials', 2, () => P.stats.trials || 0], ['🌙', 'Survive 5 nights', 5, () => P.stats.nights]];
function bounty() {
  const w = Math.floor((Date.now() - 4 * 864e5) / 6048e5), B = BOUNTIES[w % BOUNTIES.length], s = P.stats.wk;
  if (!s || s.w !== w) P.stats.wk = { w, base: B[3](), claimed: false };
  const left = Math.ceil((((w + 1) * 6048e5 + 4 * 864e5) - Date.now()) / 864e5);
  return { B, p: Math.min(B[2], B[3]() - P.stats.wk.base), st: P.stats.wk, left };
}
function renderJobs() {
  if (!jobsOpen) return;
  const bo = bounty(), bok = bo.p >= bo.B[2];
  const gr = guildRank(), gp = P.stats.gp || 0, gtop = gr === GUILD.length - 1;
  // Preserve touch targets when nothing changed since the last HUD tick.
  const snapshot = [FLOOR, gp, bo.B[1], bo.p, bo.left, bo.st.claimed, guildPay(4 + FLOOR * 3),
    ...jobsNow().flatMap(j=>[j.text,jobProg(j)])].join('|');
  if (snapshot === jobSnapshot) return;
  jobSnapshot = snapshot;
  $('#jobList').innerHTML = `<div class="grank"><i>${GUILD[gr][0]}</i><div><b>Rank ${GUILD[gr][0]} · ${GUILD[gr][2]}</b><span class="jbar"><u style="width:${gtop ? 100 : (gp - GUILD[gr][1]) / (GUILD[gr + 1][1] - GUILD[gr][1]) * 100}%"></u></span><small>${gtop ? 'The highest rank there is.' : `${GUILD[gr + 1][1] - gp} agency points to Rank ${GUILD[gr + 1][0]}`} · jobs pay +${gr * 12}%</small></div></div><div class="job bounty ${bok ? 'ok' : ''} ${bo.st.claimed ? 'claimed' : ''}"><i>${bo.B[0]}</i><div><b><em>WEEKLY BOUNTY · ${bo.left} day${bo.left > 1 ? 's' : ''} left</em>${bo.B[1]}</b><span class="jbar"><u style="width:${bo.p / bo.B[2] * 100}%"></u></span><small>${bo.st.claimed ? 'Claimed. A new bounty comes next week.' : `${bo.p}/${bo.B[2]} · +150 XP · $60 · a rare trinket`}</small></div>${bo.st.claimed ? '' : `<button data-bounty ${bok ? '' : 'disabled'}>${bok ? 'Claim' : '…'}</button>`}</div>` + jobsNow().map((j, i) => { const p = jobProg(j), ok = p >= j.n;
    return `<div class="job ${ok ? 'ok' : ''}"><i>${JOB_ICON[j.t]}</i><div><b>${j.text}</b><span class="jbar"><u style="width:${p / j.n * 100}%"></u></span><small>${p}/${j.n} · +${j.xp} XP · $${guildPay(4 + FLOOR * 3)} · <img src="${ICON_URL[j.gift[0]]}" alt="">${j.gift[1]} ${ITEM_NAMES[j.gift[0]]}</small></div><button data-job="${i}" ${ok ? '' : 'disabled'}>${ok ? 'Claim' : '···'}</button></div>`; }).join('');
  $('#jobDone').textContent = `${jobsNow().filter(j=>jobProg(j)>=j.n).length} ready · ${P.stats.jobsDone || 0} completed`;
}
$('#jobbox').addEventListener('click', e => {
  if (e.target.closest('#jobClose')) { closeJobs(); sfx('ui'); return; }
  if (e.target.closest('[data-bounty]') && jobsOpen) { const bo = bounty(); if (bo.st.claimed || bo.p < bo.B[2]) return; bo.st.claimed = true; P.stats.bounties = (P.stats.bounties || 0) + 1; addRep(10); addGp(40);
    give('coin', 60, jobsOpen.x, jobsOpen.y - 32); dropTrinket(jobsOpen.x, jobsOpen.y, 2); gainXP(150); sfx('level'); banner('WEEKLY BOUNTY', 'CLAIMED', `${bo.B[1]} · +150 XP · $60 · a rare trinket`, 'level', 3000); chat('', `${P.name} claimed the weekly bounty.`, 'sys'); renderJobs(); renderInv(); checkFeats(); save(); return; }
  const b = e.target.closest('[data-job]'); if (!b || !jobsOpen) return;
  const list = jobsNow(), i = +b.dataset.job, j = list[i]; if (!j || jobProg(j) < j.n) return;
  if (j.t === 'deliver') P.inv[j.key] -= j.n;
  list[i] = null; list[i] = rollJob(list, j.text); P.stats.jobsDone = (P.stats.jobsDone || 0) + 1; addRep(4); addGp(12);
  give(j.gift[0], j.gift[1], jobsOpen.x, jobsOpen.y - 24); give('coin', guildPay(4 + FLOOR * 3), jobsOpen.x, jobsOpen.y - 32); gainXP(j.xp); SOC.event('job'); sfx('quest'); burst(jobsOpen.x, jobsOpen.y - 14, '#48f5d6', 14, 50, 0.7, -20);
  toast(`✓ Job done: ${j.text}  +${j.xp} XP`, 2600); chat('', `Job done: ${j.text}`, 'sys');
  renderJobs(); renderInv(); checkFeats(); save();
});
function jobsTick() {
  if(exploringEclipse()&&!jobsOpen)return; // tell the player once when a job is ready, and keep the open board fresh
  if (!started) return;
  for (const j of jobsNow()) { const ok = jobProg(j) >= j.n; if (ok && !j.told && j.t !== 'deliver') { j.told = 1; toast('📋 Job ready: claim it at the board by the shrine.'); sfx('ui'); } else if (!ok) j.told = 0; }
  if (jobsOpen) { if (P.dead || dist(jobsOpen, P) > 48) closeJobs(); else renderJobs(); }
}
/* ---------- hidden caches and the homeward charm ---------- */
const cacheList = () => ((P.stats.caches = P.stats.caches || {})[FLOOR] = P.stats.caches[FLOOR] || []);
const cacheOpen = o => cacheList().includes(o.id);
function openCache(o) {
  if(cacheOpen(o))return;
  cacheList().push(o.id); const n = cacheList().length, total = world.objects.filter(c => c.type === 'cache').length;
  sfx('level'); shake(0.2); burst(o.x, o.y - 8, '#48f5d6', 18, 60, 0.8, -30); rings.push({ x: o.x, y: o.y - 4, life: 0.5, max: 0.5, r: 24, col: '#48f5d6' });
  give('coin', 10 + FLOOR * 6 + ((Math.random() * 6) | 0), o.x, o.y - 14);
  const mats = FLOOR === 2 ? ['cinder', 'ember', 'iron'] : ['iron', 'essence', 'stone']; const plan=exploringEclipse()&&pinnedRecipe();
  const supplies=FLOOR===1?['wood','stone','hide','berry','gel','iron']:mats;
  const needed=plan&&supplies.find(k=>(plan.cost[k]||0)>(P.inv[k]||0));
  give(needed||pick(mats),3,o.x-8,o.y-22); give('tonic', 1, o.x + 8, o.y - 22);
  if (n === total || n === 3) dropTrinket(o.x, o.y - 6, n === total ? 2 : 1);
  gainXP(25); toast(needed?`Trail cache · 3 ${ITEM_NAMES[needed]} for ${plan.name}`:`Hidden cache found · ${n}/${total} on this floor`); chat('', `${P.name} found a hidden cache.`); save();
}
let charmCd = 0;
function goHome() {
  if (P.dead || boss || trial || charmCd > 0) { sfx('deny'); toast(charmCd > 0 ? `The charm is cold for ${Math.ceil(charmCd)}s.` : 'Not now.'); return; }
  const hb = homeBed(), shelter = inForestChapter() || (exploringEclipse() && FLOOR===1 && !hb), home = shelter ? {x:chapterShelter()[0],y:chapterShelter()[1]} : hb ? { x: hb.x, y: hb.y + 10 } : { x: world.spawn.x, y: world.spawn.y + 22 };
  burst(P.x, P.y - 12, '#8fd3ff', 18, 60, 0.6, -30); P.x = home.x; P.y = home.y; cam.x = P.x; cam.y = P.y; fishing = null; charmCd = 240;
  burst(P.x, P.y - 12, '#8fd3ff', 22, 60, 0.8, -30); rings.push({ x: P.x, y: P.y - 4, life: 0.6, max: 0.6, r: 34, col: '#8fd3ff' }); sfx('level'); flash = 0.3;
  for (const b of bots) if (b.party) { b.x = P.x + rand(-20, 20); b.y = P.y + rand(8, 22); }
  toast(shelter?'The charm carries you to shelter.':hb ? 'The charm carries you home to your bed.' : inTale()?'The charm carries you to the landing.':'The charm carries you back to the agency.'); toggleBag(false);
}
function updateDoors(dt = 1 / 60) { for (const w of walls) { if (w.pop > 0) w.pop -= dt; if (w.hot > 0) w.hot -= dt; }
  for (const w of walls) if (w.piece === 'plot' && !w.gone && (w.g || 0) < 1) w.g = Math.min(1, (w.g || 0) + dt / (clock.rain ? 40 : 80));
  if (chestOpen && (chestOpen.gone || P.dead || Math.hypot(chestOpen.x - P.x, chestOpen.y - 6 - P.y) > 44)) closeChest();
 for (const w of walls) if ((w.piece === 'door' || w.piece === 'fgate') && !w.gone) { const open = Math.hypot(P.x - w.x, P.y - w.y) < 24 || bots.some(b => Math.hypot(b.x - w.x, b.y - w.y) < 20); if (open !== !!w.open) { w.open = open; w.solid = !open; if (Math.hypot(P.x - w.x, P.y - w.y) < 120) sfx('ui'); } } }

/* ---------- the menu: Status · Items · Arts · Craft · Feats · System ---------- */
const PIECE_URL = {};
const pieceArt = {floor:'plank', wall:'hwall', door:'door', window:'window', sfloor:'slab', swall:'swall', torch:'torch', table:'table', bench:'bench', chest:'chest', plot:'plot', path:'path', fence:'fence', fgate:'fgate', bridge:'bridge', sign:'sign', furnace:'furnace', hbed:'hbed', chair:'chair', lamp:'lamp'};
for(const [key,art] of Object.entries(pieceArt)) deferIcon(PIECE_URL,key,()=>ART[art]);
for(const key of DECOR) deferIcon(PIECE_URL,key,()=>ART[key]);
deferIcon(PIECE_URL,'remove',()=>icon('pick'));
const inTale = () => !!P.stats.lostForest?.campaign, TALE_FEATS = new Set(['first','hunter','wolf','chef','keeper','owl','lumber','angler','rare','matador','level10','skill','arts','stag','bane','maps','cache']), featsNow = () => inTale() ? FEATS.filter(([id]) => TALE_FEATS.has(id)) : FEATS;
const TABS = ['status', 'items', 'arts', 'craft', 'feats', 'system'], TAB_NAME = { status: 'Profile', items: 'Backpack', arts: 'Skills', craft: 'Crafting', feats: 'Trophies', system: 'Settings' };
let menuTab = 'status';
try {
  const tab = localStorage.getItem('pocketrealms.tab');
  if (TABS.includes(tab)) menuTab = tab;
} catch {}
let itemSel = null, craftFilter = 'all', craftSel = null, wipeArm = 0;
for (const k of ['fire', 'pick', 'bandage', 'wall', 'bed', 'blade1', 'blade2', 'blade3', 'blade4', 'blade5', 'cloak', 'plate']) deferIcon(ICON_URL,k,()=>icon(k));
const RECIPE_ICON = { barkVest:'plate',ironCoat:'plate',nightMantle:'cloak', grillfish:'cfish',roastmeat:'cooked',hidewrap:'bandage', fire: 'fire', pick: 'pick', bandage: 'bandage', wall: 'wall', bed: 'bed', blade2: 'blade2', blade3: 'blade3', blade4: 'blade4', blade5: 'blade5', cloak: 'cloak', plate: 'plate', tonic: 'tonic', jerky: 'cooked', rod: 'rod', hone1: 'blade2', hone2: 'blade3', hone3: 'blade4' };
const ITEM_INFO = {
  coin: ['Copper coin for traders and ferrymen.', 'Contracts, requests and treasure.'],
  fish: ['Raw fish costs 3 HP. Grill it first.', 'Cast with a rod at the water’s edge.'],
  cfish: ['Grilled fish restores 40 food and 10 HP.', 'Cook fish by a fire.'],
  rod: ['Fishing rod. Stand still near water to cast.', 'Craft from wood and hide.'],
  tonic: ['Restores 50 HP before bonuses.', 'Brew with frostberries and gel.'],
  wood: ['Logs for fires, walls, beds and tools.', 'Chop any tree.'],
  stone: ['Rough stone for campfires and picks.', 'Hit grey rocks.'],
  iron: ['Ore for the Iron Blade, River iron coat and Cinderplate.', 'Orange-speckled rocks up in the crags. Needs a Stone Pick.'],
  berry: ['Frostberries. Eat for +14 food and +3 HP.', 'Blue-berried bushes on Floor 1.'],
  meat: ['Raw meat. Cook it at a fire first: raw it gives +6 food and costs 3 HP.', 'Hares, wolves and boars.'],
  cooked: ['Cooked meat. +32 food and +6 HP: the best meal there is.', 'Stand by a lit fire with raw meat and tap Cook.'],
  hide: ['Stitch hide into field armour, bedrolls and cloaks.', 'Hares, wolves and boars.'],
  gel: ['Slime gel. For bandages and the Storm Cloak; +8 food in a pinch.', 'Frost slimes.'],
  essence: ['Shade essence powers storm gear and the Shadeweave mantle.', 'Shades, which only come out at night.'],
  lantern: ['The Hollow’s charm. It forges the Stormglass Blade.', 'Dropped by the Hollow, Floor 1’s boss.'],
  ember: ['An ember mote: a spark that never goes out.', 'Ember sprites on Floor 2.'],
  cinder: ['Cinderite, red-veined ore for Floor 2 gear.', 'Basalt rocks with glowing veins, Floor 2 crags. Needs a Stone Pick.'],
  pepper: ['Emberberries. +18 food, +4 HP and +10 warmth.', 'Ember bushes on Floor 2.'],
  antler: ['The Cinder Stag’s antler. It forges the Emberbrand.', 'Dropped by the Cinder Stag, Floor 2’s boss.'],
};
let bagView = 'all', featView = 'all', artView = 'all', profileView = 'hero', settingsView = 'play';
function selectors(key, current, pairs) {
  return '<div class="fieldTabs">' + pairs.map(([v,label]) =>
    `<button data-view="${key}" data-value="${v}" aria-pressed="${current === v}">${label}</button>`).join('') + '</div>';
}
const gatherTypes = ['wood','stone','iron','cinder','berry','pepper'];
function nearestMaterial(k) {
  let found = null, best = Infinity;
  for (const o of world.objects) {
    if (o.gone || o.down) continue;
    const item = o.type === 'tree' ? 'wood' : o.type === 'rock' ? (!o.ore ? 'stone' : o.basalt ? 'cinder' : 'iron')
      : o.type === 'bush' && o.berries > 0 ? (o.ember ? 'pepper' : 'berry') : null;
    if (item !== k) continue;
    const d = (o.x-P.x)**2 + (o.y-P.y)**2;
    if (d < best) { found = o; best = d; }
  }
  return found;
}
function fieldRoute(o, label, kind) {
  if (!o) { toast('No source on this floor right now.'); return; }
  if (markOf() && !confirm('Replace your map mark with ' + label + '?')) return;
  closeJournal(); toggleBag(false); phoneBack = false;
  setMark({x:o.x/T, y:o.y/T, label, field:kind});
  toast('Marked · ' + label); sfx('ui');
}
function pinnedRecipe() {
  const r = RECIPES.find(r => r.id === P.stats.recipe);
  return r && !r.once?.() ? r : null;
}
function planProgress(recipe){
  const missing=Object.entries(recipe.cost)
    .map(([key,n])=>[key,n-(P.inv[key]||0)]).filter(([,n])=>n>0);
  if(missing.length)return 'Need '+missing.map(([key,n])=>n+' '+ITEM_NAMES[key]).join(' · ');
  return canCraft(recipe)?'Ready to craft':'Materials ready · locked';
}
function recipeCard() {
  const r = pinnedRecipe();
  if (!r) return '';
  return `<button class="recipeLink" data-recipe="${r.id}">${r.section==='armour'?armourIcon(r):img(RECIPE_ICON[r.id])}<span><b>${r.name}</b><small>${planProgress(r)}</small></span>›</button>`;
}
function loadoutCards() {
  return '<div class="sets">' + ['A','B'].map(id => {
    const a = P.stats.kits?.[id], valid = Array.isArray(a) && a.length === 3 && a.every(k=>Object.hasOwn(ARTS,k));
    const same = valid && a.every((k,i)=>P.slots[i]===k);
    return `<div><b>Set ${id}</b><small>${valid ? a.map(k=>ARTS[k].name).join(' · ') : 'Save your three skills'}</small>
      <button data-store="${id}" ${same?'disabled':''}>${same?'Current':valid?'Replace':'Save'}</button>
      ${valid && !same ? `<button data-apply="${id}">Equip</button>` : ''}</div>`;
  }).join('') + '</div>';
}
const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pct = (v, m) => Math.max(0, Math.min(100, v / m * 100)).toFixed(1) + '%';
const img = (k, cls = 'pix') => `<img class="${cls}" src="${ICON_URL[k]}" alt="">`;
function fieldRecipes(){
  if(!childActive())return RECIPES;
  return childBeat()?.asElias?[]:fieldArmour;
}
const gearReady = () => fieldRecipes().some(r => r.once && canCraft(r));
function compareArmour(id){
  const worn=wornArmour(P.stats);
  const strength=protection(id,clock.night,P);
  const delta=strength-protection(worn?.id,clock.night,P);
  const difference=!worn||id===worn.id?'':delta===0?' · Equal now':delta>0?' · '+delta+' more':' · '+(-delta)+' less';
  return (clock.night?'Tonight':'Daylight')+' · Blocks '+strength+' per hit'+difference;
}
function armourSummary(){
  const piece=wornArmour(P.stats);
  if(!piece)return 'No field armour';
  return piece.name+' · −'+protection(piece.id,clock.night,P)+' per hit';
}
function reachableCargo(){
  if(FLOOR!==1 || G3.indoor || P.pk || P.dead || P.swim)return null;
  let car=P.car;
  if(car && Math.abs(car.v)>.5)return null;
  if(!car)nearObjects(P.x,P.y,34,o=>{
    if(!o.gone && o.type==='car' && o.mine && dist(P,o)<34 && (!car || dist(P,o)<dist(P,car)))car=o;
  });
  if(!car?.mine || car.bike || car.boat || car.air || car.courtesy)return null;
  const model=car.model;
  const inv=((P.stats.cargo ||= {})['car/'+model] ||= {});
  return {inv,label:CAR_NAME[model]||'Car',limit:/truck|van/.test(model)?650:/suv/.test(model)?480:320};
}
function nearbyStacks(){
  if(G3.indoor || lootReach(P)!==0 || BUS.riding || CAB.riding || MONO.riding || BALLOON.riding || WHEEL.riding)return [];
  const list=[];
  for(const q of remains)if(lootReach(q)<26)list.push({q,label:q.body?'Pockets':'Remains'});
  for(const q of deposits())if(lootReach(q)<26)list.push({q,label:'Dropped stack'});
  for(const q of streetItems())if(!opened(q) && lootReach(q)<19)list.push({q,label:q.label});
  return list.sort((a,b)=>lootReach(a.q)-lootReach(b.q));
}
function rinsing(){
  return clock.rain && !G3.indoor && !P.car && !BUS.riding && !CAB.riding && !MONO.riding && !KON.own().umbrella;
}
const fieldPanel=fieldKit({P,names:ITEM_NAMES,icons:ICON_URL,materials:MATERIALS,nearby:nearbyStacks,
  collect:collectGround,quantity:findQuantity,route:scoutStreet,scrap:scrapPart,trunk:reachableCargo,day:()=>clock.day,life:()=>LIFE.needs(),
  weather:()=>G3.indoor?'Under shelter':rinsing()?'Rain · rinses grime up to 60%':P.car?'Inside vehicle':clock.rain?'Sheltered from rain':clock.night?'Night watch':'Daylight',
  save,sfx,refresh:top=>{if(top)$('#tabbody').scrollTop=0;renderInv();renderBag();}});
function kitCards(ids){
  if(!ids.length)return '';
  const notes={fire:'Warmth & cooking',bed:'Wake-up point',wall:'Blocks passage',bandage:'Restore up to 40 HP'};
  return `<section class="kitShelf"><header>Field kit <span>${ids.reduce((n,id)=>n+packed(id),0)} packed</span></header>
    ${ids.map(id=>`<button data-kit="${id}" ${id==='bandage' && P.hp>=P.maxHp?'disabled':''}>${img(id)}
      <span><b>${kitName(id)} <i>×${packed(id)}</i></b><small>${notes[id]}</small></span>
      <strong>${id==='bandage'?P.hp>=P.maxHp?'Full HP':'Use':'Place'}</strong></button>`).join('')}</section>`;
}
function toggleBag(open,tab) {
  const b = $('#bag'), on = open ?? !b.classList.contains('open');
  if (on && $('#map').classList.contains('open')) toggleMap(false);
  b.classList.toggle('open', on); paused = on || $('#map').classList.contains('open'); document.body.classList.toggle('menu-open', paused);
  if (on) { pauseForMenu(); fieldPanel.reset(); itemSel = null; wipeArm = 0; if(tab)setTab(tab);else renderBag(); sfx('open'); }
}
function openRecipe(id) {
  closeJournal(); craftFilter = 'all'; craftSel = id;
  if (!$('#bag').classList.contains('open')) toggleBag(true,'craft');
  else setTab('craft');
  $('#tabbody .bookRecipe[aria-expanded="true"]')?.scrollIntoView({block:'nearest'});
}
function setTab(t) {
  if (!TABS.includes(t)) return;
  if (t !== menuTab) sfx('ui');
  menuTab = t; try { localStorage.setItem('pocketrealms.tab', t); } catch {} $('#tabbody').scrollTop = 0; renderBag();
}
document.querySelector('#bag .tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
function renderBag() {
  phoneBadge('bag', gearReady());
  if (!$('#bag').classList.contains('open')) return;
  const kid = childActive(), kb = kid ? childBeat() || {} : {};
  $('#bag').classList.toggle('kidBag', kid);
  $('#bag').classList.toggle('fieldLessons',kid&&!kb.asElias);
  if(kid&&menuTab==='craft'&&!kb.asElias)craftFilter='armour';
  else if (kid && !['status','items','system'].includes(menuTab)) menuTab = 'status';
  $('#mName').textContent = kid && kb.asElias ? 'Elias Veyr' : P.name || 'You';
  $('#mSub').textContent = kid ? ageLabel(P.stats.lostForest) + ' · The Lost Forest' : exploringEclipse()?ageLabel(P.stats.lostForest)+' · Level '+P.lvl : `Lv ${P.lvl} · Floor ${FLOOR} · ${FLOORS[FLOOR].name}`;
  $('#mXp').style.width = pct(P.xp, needXP(P.lvl));
  for (const b of document.querySelectorAll('#bag .tabs button')) { const on = b.dataset.tab === menuTab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }
  $('#craftBadge').textContent = fieldRecipes().filter(canCraft).length || '';
  const fine = matchMedia('(hover: hover)').matches;
  $('#mfoot').innerHTML = fine ? 'Switch tabs <kbd>←</kbd> <kbd>→</kbd> or <kbd>1</kbd>–<kbd>6</kbd> · Close <kbd>Esc</kbd> · Map <kbd>M</kbd>' : 'The game is paused while the menu is open';
  const keepG = $('#tabbody .cgrid'), keepY = keepG ? keepG.scrollTop : 0; $('#tabbody').innerHTML = MENU[menuTab](); $('#bag').dataset.tab = menuTab; $('#mTitle').textContent = kid ? (menuTab === 'status' ? (kb.asElias ? 'Elias' : 'The boy') : menuTab === 'items' ? 'Pockets' : menuTab==='craft'?'Armour':'Settings') : menuTab === 'feats' && inTale() ? 'Deeds' : TAB_NAME[menuTab];
  { const tb = document.querySelector('#bag .tabs [data-tab="items"] span'), tp = document.querySelector('#bag .tabs [data-tab="status"] span'); if (tb) tb.textContent = kid ? 'Pockets' : 'Backpack'; if (tp) tp.textContent = kid ? (kb.asElias ? 'Elias' : 'The boy') : 'Profile'; } if (keepY && $('#tabbody .cgrid')) $('#tabbody .cgrid').scrollTop = keepY;
  $('#mAvatar').src = heroIcon(P.look.avatar,heroAge(P.stats.lostForest));
  if ((menuTab === 'status' && !kid) || menuTab === 'system') {
    const profile = menuTab === 'status';
    const names = profile ? [['hero','Hero'],['growth','Growth'],['quests','Quests'],['record','Record']]
      : [['play','Play'],['controls','Controls'],['account','Save'],['help','Help']];
    const current = profile ? profileView : settingsView;
    const cols = $('#tabbody').firstElementChild;
    if (!profile) {
      cols.insertAdjacentHTML('beforebegin','<div class="optionLinks"><button data-options="access">Accessibility</button><button data-options="news">What’s new</button></div>');
      options.badge();
    }
    cols.insertAdjacentHTML('beforebegin',selectors(profile?'profile':'settings',current,names));
    for (const col of cols.children) {
      let group = col === cols.lastElementChild && !profile ? 'help' : names[0][0];
      for (const el of col.children) {
        group = el.dataset.pane || group;
        el.hidden = group !== current;
      }
    }
  }
}
const kidCard = (t, d, off) => `<li class="${off ? 'off' : ''}"><i aria-hidden="true">${off ? '◇' : '◆'}</i><div><b>${t}</b><p>${d}</p></div></li>`;
function cordCard(){
  const f=P.stats.lostForest;
  if(!f?.campaign||f.done||childActive()&&childBeat()?.asElias)return '';
  if(!f.fieldCord&&!f.reedBundle)return '';
  return `<section class="reedKit"><b>${f.fieldCord?'Reed cord ×1':'Three cut reeds'}</b>
    <p>${cordHint(f)}</p>${f.fieldCord?'':'<button data-braid>Braid one cord</button>'}</section>`;
}
function titleBook(){
  if(!inTale())return '';
  const r=reputation(P),current=standing(P,r),mode=P.stats.roadTitle||'auto';
  const row=(id,name,detail,locked=false)=>`<button data-honour="${id}" aria-pressed="${mode===id}" ${locked?'disabled':''}><b>${name}</b><small>${detail}</small></button>`;
  const groups=new Map();
  for(const h of honours){
    if(!groups.has(h.group))groups.set(h.group,[]);
    groups.get(h.group).push(h);
  }
  const ledger=Object.entries(P.stats.houseWord||{}).filter(([id])=>Object.hasOwn(houses,id)).map(([id,m])=>
    `<p><b>${houses[id][0]}</b> · ${[m.gift?'Gave 5 mon for '+houses[id][2]:'',m.took?(m.paid?'Repaid the debt':'Took 8 mon by threat'):''].filter(Boolean).join(' · ')}</p>`).join('');
  return `<details class="honours"><summary>Titles · ${current?.name||'Untitled'}</summary>
    <div class="renown"><b>Respect ${r.respect}</b><b>Fear ${r.fear}</b></div>
    <p>Orders and gifts earn respect. Threats spread fear. Changing your title won’t change what people remember.</p>
    ${ledger?`<details><summary>Household accounts</summary>${ledger}</details>`:''}
    ${charter.societyBook(P.stats,clock.day)}
    ${row('auto','Wear highest earned','Follow your highest rank. Outlaw names are yours to choose.')}
    ${[...groups].map(([group,list])=>`<details><summary>${group} · ${list.filter(h=>earned(P,h,r)).length}/${list.length}</summary>${list.map(h=>{
      const progress=(h.level>1?'Level '+Math.min(P.lvl,h.level)+'/'+h.level+' · ':'')+
        Math.min(h.count(P,r),h.goal)+'/'+h.goal+' '+h.unit;
      const shop=houses[h.shop]?.[0]||'Road shops';
      return row(h.id,(h.rank?'✦'.repeat(h.rank):'◇')+' '+h.name,progress+(h.saving?' · '+shop+' up to −'+h.saving+' mon per item':''),!earned(P,h,r));
    }).join('')}</details>`).join('')}
    ${row('none','Go untitled','Set aside your rank and its trade privileges.')}
  </details>`;
}
function kidProfile() {
  const f = P.stats.lostForest, c = f.child, n = c.beat, b = childBeat() || {}, E = !!b.asElias, said = c.said || {};
  let who, lead, rows;
  if (E) {
    who = 'Elias Veyr'; lead = 'Once an archmage of the court. Now a man who keeps a lamp at the edge of a forest. This is the night he tells you about.';
    rows = [['The crossing', 'Two travellers came out of the east road with a child and something behind them.', n < CH2_AT + 1],
      ['The child', 'You took him. They asked you to take the river road north.', n < GRAVES_AT - 1],
      ['The river road', 'West along the water, with the bell ringing in a hundred places that were not you.', n < GRAVES_AT],
      ['First light', 'You went back to the crossing alone.', !b.graves]];
  } else if (n < CH3_AT) {
    who = (P.name || 'Shibu'); lead = 'Seven years old. Lives with Elias in the cottage by the logging road. Not allowed past the red banners after dark.';
    rows = [['Crickets', n > 1 ? 'Three caught. Two let go. One singing all the way home.' : (c.i || 0) + ' of 3 caught. '+(c.i?'One in the jar.':'Listen for a single chirp.'), n < 1],
      ['The seventh notch', said.mark === 'tall' ? 'Cut into the red post tonight. You stood as tall as you could.' : 'Cut into the red post tonight.', n < 3],
      ['Kasumi', c.lit || n > 4 ? 'She took you to the wreck and knew the way home.' : 'A warm nose in your palm. Her ears turn at every sound.', n < 4],
      ['The wayside lamp', c.lit ? 'You lit it yourself, with his flint.' : 'Elias lights it every night. Tonight he wants you to.', n < 5],
      ['Supper', 'Soup, and tea in two cups.', n < 8],
      ['The map on the step', 'Rice flour on a board. Where the roads go, and why the lamp stays lit.', n < 8]];
  } else {
    who = (P.name || 'Shibu'); lead = 'The years in the house on stilts. Elias teaches whatever the day puts in front of you.';
    rows = [['Tracking', 'Reading the hare’s trail.', n < CH3_AT + 1], ['The eastern shore', 'As far as the land goes.', n < CH3_AT + 2], ['Anatomy', 'What is under the skin, and where it is weakest.', n < CH3_AT + 4],
      ['Measures', 'The south meadow, by cord and by step.', n < CH3_AT + 5], ['The bell above the door', 'It rings when something comes through that should not.', n < CH3_AT + 6], ['The northern window', 'Where you go when it rings.', n < CH3_AT + 7]];
  }
  if(!E&&P.stats.trailBonds?.deer?.known)rows.push(['Forest stag','If I keep low, he lets me get a little closer before he runs.']);
  if(!E&&(f.birds||f.boardSeen||f.trapSeen))rows.push(...birdNotes(f));
  if(!E&&c.threadAge)rows.push(['Two back',c.threadAge===12?'I waited for him to put the kettle down. He still had the thread round his finger.':'One pull for wait. Two for safe. Two back for “I heard you.”']);
  if(!E&&c.waved)rows.push(['On the road','I raised my free hand. Elias waved back from the post.']);
  if(!E)for(const kind of ['dog','cat']){
    const bond=P.stats.trailBonds?.[kind],cue=signals[bond?.signal];
    if(cue)rows.push([bond.name?esc(bond.name):kind==='dog'?'Trail hound':'Boathouse cat',cue[1]+(bond.returns?' We found each other again.':'')]);
  }
  const face = E ? '' : `<div class="stage"><img id="mBig" src="${heroIcon(P.look.avatar, heroAge(f))}" alt=""></div>`;
  return `<div class="kidPage"><div class="kidTop">${face}<div><small>${ageLabel(f)}</small><h3>${who}</h3><p>${lead}</p></div></div>
    ${E?'':titleBook()}<div class="sec">${E ? 'That night' : n < CH3_AT ? 'This evening' : 'What you have learned'}</div><ul class="kidList">${rows.map(r => kidCard(r[0], r[2] ? 'Not yet.' : r[1], r[2])).join('')}</ul></div>`;
}
function kidPockets() {
  const c = P.stats.lostForest.child, n = c.beat, b = childBeat() || {}, said = c.said || {};
  let rows;
  if (b.graves) rows = [['A flat stone', 'The only thing to dig with. You left the spade at home.', 0]];
  else if (b.asElias) rows = [['Lantern', 'Shuttered. You did not want to be seen arriving.', 0], ['The child', 'Asleep against your chest, in a blanket that is not yours.', !b.hunter], ['Brass bell', 'Sewn to the corner of the blanket. It should not be able to ring where it rings.', !b.hunter]];
  else if (n < CH3_AT) rows = [['Cricket jar', n > 1 ? (said.cricket||'One cricket')+' sings under a lid punched full of holes.' : (c.i?'One cricket.':'Empty.')+' Holes punched in the lid with a nail.', 0],
    ['Flint and steel', 'His, not yours. He let you carry it home.', !c.lit], ['The tin', said.tin === 'tin' ? 'You asked what was in it. He told you some of it.' : 'On the shelf by the door. Not yours to open.', n < 8]];
  else rows = [['Cricket jar', 'Empty now. You let them go every morning.', 0], ['Anatomy book', 'His drawings, your thumbprints.', n < CH3_AT + 4], ['Measuring cord', 'Knotted at every pace.', n < CH3_AT + 5], ['Brass bell', 'Hung above the door. It was on your blanket the night you came.', n < CH3_AT + 6]];
  if(!b.asElias&&wornArmour(P.stats))rows.push(['Field armour',armourSummary()+' while exploring.',false]);
  rows = rows.filter(r => !r[2]);
  return `<div class="kidPage">${P.stats.lostForest.trapSeen?cordCard():''}<div class="sec">${b.asElias ? 'What Elias carries' : 'In your pockets'}</div><ul class="kidList">${rows.map(r => kidCard(r[0], r[1])).join('')}</ul><p class="kidNote">${b.asElias ? '' : 'A boy’s pockets. The pack comes later.'}</p></div>`;
}
const MENU = {
  status() {
    if (childActive()) return kidProfile();
    const vb = (n, v, m, col, txt) => `<div class="vbar"><span>${n}</span><div><i style="width:${pct(v, m)};background:${col};box-shadow:0 0 6px ${col}"></i></div><b>${txt}</b></div>`;
    const hr = P.hp / P.maxHp;
    const slot = (label, k, name, sub, have) => `<div class="gslot box ${have ? '' : 'empty'}"><small>${label}</small>${img(k)}<b>${have ? name : 'None'}</b><span>${have ? sub : '—'}</span></div>`;
    const q = inTale()?null:QUESTS[P.quest], qp = q ? Math.min(q.goal, q.prog()) : 0;
    const rec = [[P.stats.kills, 'Slain'], [P.stats.nights, 'Nights'], [P.stats.deaths || 0, 'Deaths'], [P.bossKills, 'Hollows'], [P.stats.stags || 0, 'Stags'], inTale()?[roadOrders.filter(q=>P.stats.nq?.done?.[q.id]).length+' / '+roadOrders.length,'Promises kept']:[P.maxFloor, 'Top floor'], [discList().length + '/' + regions().length, 'Lands found']];
    return `<div class="stat-cols"><div>
      <div class="sec">Character</div>
      <div class="fieldID"><span>${PARTY.HEROES[P.look.avatar].name} · ${PARTY.HEROES[P.look.avatar].role}${P.stats.lostForest?.campaign?' · '+ageLabel(P.stats.lostForest,heroAge(P.stats.lostForest)):''}</span><b>${inTale()?(P.inv.coin||0)+' mon':'$'+(P.inv.coin || 0)}</b></div>
      <div class="stat-top"><div class="stage"><img id="mBig" src="${heroIcon(P.look.avatar,heroAge(P.stats.lostForest))}" alt=""></div>
        <div class="vit">${vb('HP', P.hp, P.maxHp, hr > 0.5 ? '#5fe08a' : hr > 0.25 ? '#48f5d6' : '#ff5a5a', `${Math.ceil(P.hp)}/${P.maxHp}`)}${vb('Food', P.food, 100, '#ff8a9a', Math.round(P.food) + '%')}${(n => vb('Energy', n.nrg, 100, '#8fd3ff', Math.round(n.nrg) + '%') + (inTale() ? '' : vb('Hygiene', n.hyg, 100, '#5fe0c8', Math.round(n.hyg) + '%') + vb('Fun', n.fun, 100, '#c99aff', Math.round(n.fun) + '%')))(LIFE.needs())}${vb('Warmth', P.warm, 100, '#ff8a3a', Math.round(P.warm) + '%')}${vb('XP', P.xp, needXP(P.lvl), '#c99bff', `${P.xp}/${needXP(P.lvl)}`)}</div></div>
      ${titleBook()}<div class="sec">Equipment</div>
      <button class="armourLink" data-field-armour>${armourIcon(wornArmour(P.stats)||ARMOUR[0])}<span><small>Field armour</small>${armourSummary()}</span>›</button>
      <div class="gear">${slot('Weapon', 'blade' + P.blade, wepName('blade'), 'Damage ' + BLADE_DMG[P.blade] + (P.stats.hone ? ' +' + P.stats.hone : ''), true)}${slot('Relic', 'plate', 'Cinderplate', '+30 max HP', P.plate)}${slot('Cloak', 'cloak', 'Storm Cloak', 'Half cold', P.cloak)}${slot('Tool', 'pick', 'Stone Pick', 'Mines ore', P.pick)}</div>
    </div><div>
      <div class="sec" data-pane="quests">Quest</div>${recipeCard()}<button class="fieldAction" data-tasks>Open task journal ›</button>
      ${inTale()?'':q ? `<div class="qcard box"><b>${q.text}</b><small>${q.tip}</small>${q.goal > 1 ? `<div class="qbar"><i style="width:${pct(qp, q.goal)}"></i></div><small>${qp} / ${q.goal}</small>` : ''}</div>` : `<div class="qcard box"><b>★ Free roam</b><small>Every quest is done. Chase feats, or climb the floors.</small></div>`}
      ${(() => { const on = activeQuests().map(x => [cast.get(x.from), x]); return `<div class="sec">Quest log <em>${on.length} from the locals</em></div>` + (on.length ? on.map(([n, x]) => { const pr = nqProg(x); return `<div class="qcard box qlog"><b>${pr >= x.n ? '✓' : '◆'} ${x.title} <em>${n.name}</em></b><small>${x.goal}</small><div class="qbar"><i style="width:${pct(Math.min(pr, x.n), x.n)}"></i></div><small>${pr >= x.n ? 'Done. Return to ' + n.name + '.' : pr + ' / ' + x.n} · +${x.xp} XP · ${tradeMoney(Math.round(x.xp / 5))}</small><div class="titles qbtns"><button class="chip ${P.stats.trackedQuest === x.id ? 'on' : ''}" data-track="${x.id}">${P.stats.trackedQuest === x.id ? '📍 Tracking' : '📍 Track'}</button><button class="chip" data-drop="${x.id}">Abandon</button></div></div>`; }).join('') : '<div class="empty-note">No quests taken. Locals with a ! over their heads have work.</div>'); })()}

      <div class="sec" data-pane="growth">Attributes <em>${attrPts() ? `<b style="color:#48f5d6">${attrPts()} point${attrPts() > 1 ? 's' : ''} to spend</b>` : 'one point each level'}</em></div><div class="attrs">${Object.entries(ATTRS).map(([k, [n, per, ic, f]]) => { const v = (P.stats.attr || {})[k] || 0; return `<div class="attr box"><span class="ai">${ic}</span><div><b>${n} <em>${v}/10</em></b><small>${v ? f(v * per) : f(per) + ' each'}</small><i class="pips">${'▰'.repeat(v)}${'▱'.repeat(10 - v)}</i></div><button class="btn" data-attr="${k}" ${attrPts() && v < 10 ? '' : 'disabled'}>+</button></div>`; }).join('')}${attrSpent() ? '<button class="chip" data-attrreset>Reset points</button>' : ''}</div>
      <div class="sec">Path <em>${P.lvl >= 3 ? 'swap any time' : 'opens at level 3'}</em></div><div class="titles">${Object.entries(PATHS).map(([k, [n]]) => `<button class="chip ${path() === k ? 'on' : ''}" data-path="${k}" ${P.lvl >= 3 ? '' : 'disabled'}>${n}</button>`).join('')}</div><div class="empty-note">${PATHS[path()][1]}</div>
      <div class="sec" data-pane="quests">Story · ${P.stats.lostForest?.campaign?'Eclipse':'The Long Dive'} <em>${exploringEclipse()?ageLabel(P.stats.lostForest):onForestPath()?(inWard(P.stats.lostForest)?'Arlen years':'Lost Forest'):storyDone()+' / '+STORY.length+' chapters'}</em></div>${exploringEclipse()?J_PAGES.story():onForestPath()?forestJournal()+roadsidePages():(() => { const now = storyNow(), gf = now && +Object.keys(NPC_DEFS).find(f => NPC_DEFS[f].some(d => d.id === now.from)), giver = now && NPC_DEFS[gf].find(d => d.id === now.from).name, ACTS = ['', 'Act I · Waking in Aozora', 'Act II · Ashfall', 'Act III · The Quiet Floors', 'Act IV · The Error', 'Act V · The Gate That Opens Inward']; return `<div class="qcard box story">${STORY.filter(q => nq().done[q.id]).map(q => `${q.ch % 10 === 1 ? `<h5>${ACTS[Math.ceil(q.ch / 10)]}</h5>` : ''}<details><summary>${assignmentLabel(q)} · ${q.title}</summary><p>${q.beat}</p></details>`).join('') || (P.stats.lostForest?.campaign?'<small>Find Ilsa at the city register in Aozora.</small>':'<small>Ten thousand heroes. One hundred floors. An exit that went grey. You woke late.</small>')}${now ? `<small class="next">★ Next: ${assignmentLabel(now)}, “${now.title}”. ${nq().on[now.id] ? now.goal + '.' : 'Speak to ' + giver + (FLOOR === gf ? '.' : ' on Floor ' + gf + '.')}</small>` : `<small class="next">★ The Long Dive is complete. ${P.stats.ending === 'stay' ? 'You held the door.' : 'You stepped through.'} You can keep playing every floor.</small>`}</div>`; })()}
      <div class="sec" data-pane="record">${inTale()?'Local reputation':'Agency standing'} <em>${REP[repRank()][0]}${repRank() ? ' · shops −' + repRank() * 5 + '%' : ''}</em></div>${(() => { const i = repRank(), r = P.stats.rep || 0, top = i === REP.length - 1, a = REP[i][1], b = top ? a : REP[i + 1][1]; return `<div class="qcard box"><div class="qbar"><i style="width:${top ? '100%' : pct(r - a, b - a)}"></i></div><small>${top ? (inTale()?'The traders know your name.':'The agency counts you as its champion.') : `${r} / ${b} to ${REP[i + 1][0]}. Quests, jobs, trials and gate breaks raise it.`}</small></div>`; })()}
      ${(P.stats.mounts || []).includes('elk') ? `<div class="sec" data-pane="hero">Mount <em>R on a keyboard · 65% faster · a hit throws you off</em></div><div class="titles"><button class="chip ${P.riding ? 'on' : ''}" data-ride>${P.riding ? 'Dismount' : '🦌 Ride the frost elk'}</button><button class="chip" data-run>🏁 Elk run${P.stats.runBest ? ' · best ' + P.stats.runBest + 's' : ''}</button></div>` : ''}
      <div class="sec" data-pane="hero">Homeward charm <em>4 minute rest between uses</em></div><div class="titles"><button class="chip" data-home ${charmCd > 0 || boss || trial ? 'disabled' : ''}>${charmCd > 0 ? `Cold · ${Math.ceil(charmCd)}s` : homeBed() ? '⌂ Return to your bed' : inForestChapter() || (exploringEclipse() && FLOOR===1) ? '⌂ Return to shelter' : inTale() ? '⌂ Return to the landing' : '⌂ Return to the agency'}</button></div>
      <div class="sec" data-pane="growth">Skills</div><div class="skills">${Object.entries(SKILLS).map(([k, [n]]) => { const xp = (P.stats.sk || {})[k] || 0, l = skillLvl(k), a = 5 * (l - 1) ** 2, b2 = 5 * l ** 2; return `<div class="sk"><span>${n}</span><b>${l}</b><div class="qbar"><i style="width:${l >= 10 ? 100 : Math.round((xp - a) / (b2 - a) * 100)}%"></i></div></div>`; }).join('')}</div>
      <div class="sec" data-pane="record">Record</div>
      <div class="record">${rec.map(([v, n]) => `<div class="box"><b>${v}</b><small>${n}</small></div>`).join('')}</div>
    </div></div>`;
  },
  items() {
    if (childActive()) return kidPockets();
    const kits=kitIds.filter(id=>packed(id)>0);
    const kinds = ITEMS.filter(k => P.inv[k] > 0).length+kits.length;
    const tabs=selectors('items',bagView,[['all','All'],['held','Held · '+kinds],['kit','Kit'],['food','Food'],['parts','Materials'],['field','Field']]);
    if(bagView==='field')return tabs+fieldPanel.view();
    const kit=cordCard()+kitCards(kits);
    if(bagView==='kit')return tabs+(kit || '<div class="empty-note">Make a field kit to carry it here.</div>')+
      '<button class="kitLink" data-recipe="fire">Craft field supplies <b>›</b></button>';
    const order = ITEMS.filter(k => bagView === 'all' || (bagView === 'held' ? P.inv[k]>0 : bagView === 'food' ? FOOD[k] : RECIPES.some(r=>r.cost[k]))).sort((a, b) => ((P.inv[b] || 0) > 0) - ((P.inv[a] || 0) > 0));
    if (!order.includes(itemSel)) itemSel = order[0] || null;
    const tiles = order.map(k => `<button class="itile r${ITEM_TIER[k] || 1} ${P.inv[k] ? '' : 'none'} ${k === itemSel ? 'on' : ''}" data-item="${k}">${img(k)}<span>${P.stats.fieldNotes?.stars?.[k]?'★ ':''}${ITEM_NAMES[k]}</span><b>${P.inv[k] || 0}</b></button>`).join('');
    let det = kits.length?'':'<div class="empty-note">Your bag is empty. Chop a tree to start.</div>';
    if (itemSel) {
      const [d, w] = ITEM_INFO[itemSel] || ['', ''], n = P.inv[itemSel] || 0, food = FOOD[itemSel];
      const uses = RECIPES.filter(r=>r.cost[itemSel] && !r.once?.());
      const bonus = food && (itemSel === 'tonic' ? perk('aid') : perk('cook')) ? 1.3 : 1;
      const delta = food && [Math.min(100-P.food,Math.round(food[0]*bonus)),Math.min(P.maxHp-P.hp,food[1]>0?Math.round(food[1]*bonus):food[1]),Math.min(100-P.warm,food[3]||0)];
      const effect = food && delta.map((d,i)=>Math.round(d) ? (d>0?'+':'')+Math.round(d)+' '+['food','HP','warmth'][i]:'').filter(Boolean).join(' · ');
      det = `<div class="idet box">${img(itemSel)}<div><b>${ITEM_NAMES[itemSel]} <span style="color:var(--mute)">×${n}</span></b><p>${d}</p><small>${w}</small>${food ? `<strong class="effect">${effect || "Already full"}</strong>` : ""}</div>${food ? `<button class="btn" data-eat="${itemSel}" ${n ? '' : 'disabled'}>${itemSel==='tonic'?'Drink':'Eat'}</button>` : ''}</div>
      <div class="uses">${n && droppable.has(itemSel)?`<button class="placeItem" data-placeitem="${itemSel}">Drop one</button><button data-field="star/${itemSel}" aria-pressed="${!!P.stats.fieldNotes?.stars?.[itemSel]}">${P.stats.fieldNotes?.stars?.[itemSel]?'★ Starred':'☆ Star'}</button>`:''}${gatherTypes.includes(itemSel)?`<button data-findmat="${itemSel}">⌖ Find nearby</button>`:''}${uses.map(r=>`<button data-recipe="${r.id}">${r.name} ›</button>`).join('')}</div>`;
    }
    const tl = P.stats.trinkets || [], tr = tl.map((t, i) => `<div class="trk box ${P.stats.wornI === i ? 'on' : ''}" style="--rc:${RARITY[t.r][1]}"><div><b>${t.n}</b><small>${RARITY[t.r][0]} · ${TRINKETS[t.s][3](t.v)}</small>${(() => { const w = tl[P.stats.wornI]; if (!w || P.stats.wornI === i) return ''; if (w.s === t.s) { const d = Math.round((t.v - w.v) * 10) / 10, u = TRINKETS[t.s][3](1).includes('%') ? '%' : ''; return `<small class="cmp ${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? `▲ ${d}${u} better than what you wear` : d < 0 ? `▼ ${-d}${u} worse than what you wear` : '= the same as what you wear'}</small>`; } return `<small class="cmp swap">⇄ instead of ${TRINKETS[w.s][3](w.v)}</small>`; })()}</div><button class="btn" data-wear="${i}">${P.stats.wornI === i ? 'Take off' : 'Wear'}</button><button class="btn ghost" data-scrap="${i}" title="Sell for cash">$${5 * (t.r + 1)}</button></div>`).join('');
    return `${tabs}${bagView==='all'||bagView==='held'?kit:''}${recipeCard()}${!order.length && kits.length?'':det}<div style="height:8px"></div><div class="igrid">${tiles}</div>${companionCard()}<div class="sec">Trinkets <em>${tl.length}/12 · wear one</em></div>${tr || '<div class="empty-note">No trinkets yet. Rare creatures (marked ★) and bosses always drop one.</div>'}`;
  },
  arts() {
    const slots = P.slots.map((id, i) => { const A = ARTS[id]; return `<div class="lslot box" style="--ac:${A.col}"><em>${i + 1}</em><div class="orb">${ART_ICON[id]}</div><b>${A.name}</b></div>`; }).join('');
    const list = Object.entries(ARTS).filter(([,a])=>artView === 'all' || artOpen(a) === (artView === 'open')).map(([id, A]) => {
      const open = artOpen(A), at = P.slots.indexOf(id);
      return `<div class="acard ${open ? 'open' : 'locked'}" style="--ac:${A.col}"><div class="orb">${open ? ART_ICON[id] : '🔒'}</div><div>
        <h4>${A.name}<small>LV ${A.lvl}${A.floor ? ' · FLOOR ' + A.floor : ''} · ${A.cd}S COOLDOWN · KEY ${at >= 0 ? at + 1 : A.key}</small></h4><p>${A.desc}</p>
        ${open ? `<div class="slotbtns">Button ${[0, 1, 2].map(i => `<button data-slot="${i}" data-id="${id}" class="${at === i ? 'on' : ''}" aria-label="Put ${A.name} on button ${i + 1}">${i + 1}</button>`).join('')}</div>` : `<span class="lock">🔒 ${artNeed(A)} to learn it</span>`}
      </div></div>`;
    }).join('');
    const learned = Object.values(ARTS).filter(artOpen).length;
    const guide=exploringEclipse()?`<details class="fieldGuide"><summary>Field combat · Combos &amp; fear</summary>
      <p><b>Briar Cross</b> · Land a melee hit, dash, then strike again within 0.65 seconds for a stronger cut.</p>
      <p><b>Reaping Arc</b> · Keep landing hits after your third swing. The fourth reaches farther and can catch a group.</p>
      <p><b>Bell Breaker</b> · Land the fifth blow for 85% extra damage. Missing, switching melee weapons or taking damage breaks the sequence.</p>
      <p><b>Fear</b> · A wild monster that sees three nearby foes fall to you within eight seconds hesitates, then flees. Use the opening to give chase or catch your breath. Elite foes and bosses hold their ground.</p>
    </details>`:'';
    return `${guide}${selectors('arts',artView,[['all','All skills'],['open','Learned'],['next','Locked']])}<div class="sec">Loadout <em>buttons 1 – 3</em></div><div class="loadout">${slots}</div>${loadoutCards()}
      <div class="sec">Sword arts <em>${learned} of ${Object.keys(ARTS).length} learned</em></div><div class="alist">${list || '<p>All skills learned.</p>'}</div>`;
  },
  craft() {
    return cordCard()+recipeBook({recipes:fieldRecipes(),worn:wornArmour(P.stats)?.id,summary:armourSummary(),
      lessons:childActive(),armourIcon,compareArmour,inventory:P.inv,names:ITEM_NAMES,selected:craftSel,filter:craftFilter,
      pinned:P.stats.recipe,packed,icon:id=>img(RECIPE_ICON[id])});
  },
  feats() {
    const FEATS = featsNow(), got = FEATS.filter(([id]) => P.feats[id]).length;
    const list = FEATS.filter(([id])=>featView === "all" || !!P.feats[id] === (featView === "won")).sort((a, b) => !!P.feats[b[0]] - !!P.feats[a[0]]).map(([id, name, desc]) => `<div class="feat ${P.feats[id] ? 'got' : ''}"><i>${P.feats[id] ? '★' : '☆'}</i><div><b>${name}</b><small>${desc}</small></div></div>`).join('');
    return `${selectors('feats',featView,[['all','All'],['won','Earned · '+got],['next','Remaining · '+(FEATS.length-got)]])}<div class="fprog"><div><i style="width:${pct(got, FEATS.length)}"></i></div><span>${got} / ${FEATS.length} feats</span></div><div class="fgrid">${list || (got ? 'All trophies collected.' : 'Earn your first trophy to see it here.')}</div>`;
  },
  system() {
    const sl = (k, t, d) => `<div class="setting"><div><b>${t}</b><small>${d}</small></div><input type="range" min="0" max="100" value="${Math.round(getVolume(k) * 100)}" data-vol="${k}" style="--v:${Math.round(getVolume(k) * 100)}%" aria-label="${t}"></div>`;
    const tg = (k, on, t, d) => `<div class="setting"><div><b>${t}</b><small>${d}</small></div><button class="toggle ${on ? 'on' : ''}" data-set="${k}" role="switch" aria-checked="${on}" aria-label="${t}"></button></div>`;
    const ch = (k, t, d, opts) => `<div class="setting"><div><b>${t}</b><small>${d}</small></div><div class="titles" style="margin:0">${opts.map(([v, n]) => `<button class="chip ${(SET[k] ?? SET_DEF[k]) === v ? 'on' : ''}" data-cset="${k}" data-v="${v}">${n}</button>`).join('')}</div></div>`;
    return `<div class="sys-cols"><div>
      <div class="sec">Sound</div>${tg('sound', !isMuted(), 'Sound', 'Everything on or off')}${sl('sfx', 'Effects', 'Hits, steps, spells')}${sl('music', 'Music', 'Background score')}
      ${tg('storyScore',SET.storyScore,'Eclipse orchestra','Follow the story with strings, harp, flute and horn')}
      ${ch('soundtrack','Other music','Plays outside scored scenes',[[1,'Coastline'],[0,'Classic']])}
      <div class="sec">Time and weather</div>
      ${tg('longDays',SET.longDays,'Longer days','Twelve minutes per day instead of six. Key story scenes keep their light.')}
      ${tg('lightWeather',SET.lightWeather,'Lighter weather effects','Fewer raindrops, snowflakes and leaves. Also enabled by Battery saver or Reduce motion.')}
      <div class="sec">Display</div>${tg('saver', !!SET.saver, 'Battery saver', 'Limit play to 30 FPS and reduce shadows and effects')}${tg('shake', SET.shake, 'Screen shake', 'Turn down if it makes you dizzy')}${tg('jpop', SET.jpop !== false, 'Story messages pop up', 'Messages open by themselves when a new chapter begins')}${tg('calm', SET.calm, 'Gentle flashes', 'Softer white and red screen flashes')}
      ${r3 ? ch('view', 'View distance', 'How far out trees, grass and folk are drawn. Nearer runs faster on older phones', [[32, 'Near'], [46, 'Normal'], [64, 'Far']]) : ''}
      <div class="setting"><div><b>Interface size</b><small>Scales the HUD and the buttons</small></div><div class="titles" style="margin:0">${[85, 100, 115, 130].map(v => `<button class="chip ${(SET.ui || 100) === v ? 'on' : ''}" data-ui="${v}">${v}%</button>`).join('')}</div></div>
      <div class="sec" data-pane="controls">Controls <em>touch · mouse · controller</em></div>
      ${ch('steering', 'Steering response', 'Fine control or quicker turns', [[75,'Soft'],[100,'Normal'],[130,'Quick']])}
      ${tg('guidance', SET.guidance, 'Quest arrows', 'Guide me when no GPS destination is pinned')}
      ${tg('chatter',SET.chatter,inTale()?'Trail greetings':'City conversations',inTale()?'Travelers speak when you stop beside them. Tap nearby companions to talk.':'Extra chatter and more frequent texts')}
      ${ch('sens', 'Camera speed', 'How fast a drag, the mouse or the right stick turns the view', [[60, 'Slow'], [100, 'Normal'], [140, 'Fast'], [190, 'Max']])}
      ${tg('invY', SET.invY, 'Invert look up and down', 'Drag up to look down')}
      ${r3 ? tg('autocam', SET.autocam, 'Camera follows you', 'The view eases round behind you as you run, and waits while you look around yourself. Double-tap the look side (or V) to snap it behind you') : ''}
      ${tg('aim', SET.aim !== false, 'Aim assist', 'Swings turn to the nearest foe in front of you and step in to reach it')}
      ${tg('sprint', SET.sprint !== false, 'Sprint at full tilt', 'Push the stick to the rim to run faster when no foe is near. Shift or B held also sprints')}
      ${tg('vib', SET.vib !== false, 'Vibration', 'A buzz on hits, dashes, pickups and level-ups, on phones that can')}
      ${tg('lefty', SET.lefty, 'Left-handed layout', 'Action buttons on the left, the stick on the right')}
      ${ch('stickSz', 'Joystick size', 'How far your thumb travels for full speed', [[80, 'Small'], [100, 'Medium'], [125, 'Large']])}
      ${ch('stickOp', 'Joystick look', 'How solid the stick is, and whether a faint ring shows where it lives', [[0, 'Subtle'], [50, 'Soft'], [100, 'Clear']])}
      ${touchUI ? '' : tg('plock', SET.plock !== false, 'Mouse look', 'Click the world to steer the view with the mouse; click swings, right-click dashes. Esc frees the cursor')}
      <div class="sec" data-pane="account">Pocket Realms</div>
      <div class="setting"><div><b>Account</b><small>Character saves stay on this device</small></div><button class="fieldAction" data-pocket-account>${accountLabel()}</button></div>
      ${inTale()?'<div class="sec">Titles <em>Choose under Character</em></div>':`<div class="sec">Title <em>shown by your name</em></div><div class="titles">${TITLES.map(([n, ok]) => `<button class="chip ${(P.stats.title || '') === n ? 'on' : ''}" data-title="${n}" ${ok() ? '' : 'disabled'}>${n || 'None'}</button>`).join('')}</div>`}
      <div class="sec">Game</div>
      <div class="setting"><div><b>Slot 0${SLOT} · Day ${clock.day}</b><small role="status" id="saveState">${saveWarning ? 'Save failed. Check storage space.' : 'Autosave on this device'}</small></div><button class="fieldAction" data-checkpoint>Save now</button></div>
      <div class="sysrow"><button class="btn blue" data-act="title">Back to title</button><button class="btn red" data-act="wipe">${wipeArm ? 'Tap again to delete' : 'Delete character'}</button></div>
    </div><div>
      <div class="sec">Controls <em>touch · keyboard · controller</em></div>
      <table class="keys"><tr><td>Move</td><td>drag the stick side · WASD · left stick</td></tr><tr><td>Sprint</td><td>stick to the rim · hold Shift · hold B</td></tr>${r3 ? '<tr><td>Look around</td><td>drag the other side · mouse (click to lock) · right stick · , and .</td></tr><tr><td>Zoom</td><td>pinch · mouse wheel</td></tr><tr><td>Camera behind you</td><td>double-tap the look side · V · middle click</td></tr>' : ''}<tr><td>Attack</td><td>big round button, tap or hold · Space · click (mouse look) · A</td></tr><tr><td>Dash</td><td>Dash button (goes where the stick points) · Shift · right-click · B</td></tr><tr><td>Jump</td><td>Jump button · X</td></tr><tr><td>Sprint</td><td>Sprint button (on until you stop) · hold Shift</td></tr>
        <tr><td>Skills</td><td>the arc of three · 1 2 3 · LB RB LT</td></tr><tr><td>Burst</td><td>the pink ring, when full · Q · Y</td></tr><tr><td>Talk / open / enter</td><td>the action button that pops up · E · X</td></tr><tr><td>Eat</td><td>quick slot · E with nothing near</td></tr>
${inTale()?`<tr><td>Journal and pack</td><td>Pause under the minimap · P</td></tr><tr><td>Map</td><td>Tap the minimap · M</td></tr>`:`        <tr><td>Red tonic</td><td>quick slot · H · RT</td></tr><tr><td>Ride</td><td>Phone → Garage · R · L3</td></tr><tr><td>Wave / social</td><td>tap a player · T · R3</td></tr>
        <tr><td>Phone</td><td>button under the minimap · P</td></tr><tr><td>Elemental Sight</td><td>press and hold the minimap · hold V</td></tr><tr><td>Build mode</td><td>Phone → Build · F</td></tr><tr><td>Chat</td><td>Phone → Chat · Enter</td></tr><tr><td>Backpack · Map</td><td>Phone · minimap · B · M · Start · Back</td></tr>`}</table>
      <div class="sec">Key bindings <em>tap one, then press a key</em></div>
      <div class="binds">${BINDS.map(([k, n, d]) => { const c = (SET.binds || {})[k] || d; return `<button class="bind ${bindWait === k ? 'wait' : ''} ${c !== d ? 'custom' : ''}" data-bind="${k}"><span>${inTale()&&k==='phone'?'Pause menu':n}</span><kbd>${bindWait === k ? 'press a key…' : keyName(c)}</kbd></button>`; }).join('')}</div>${Object.keys(SET.binds || {}).length ? '<div class="titles" style="margin-top:6px"><button class="chip" data-bindreset>Reset keys</button></div>' : ''}
      <div class="sec">Field guide</div>
      <div class="guide">
        ${inTale()?`<details><summary>The walk home</summary><p>The Story page remembers your next landmark. Between scenes you can walk away, take an errand and earn experience. Return to the marked place and choose Resume story.</p></details>
        <details><summary>Life along the road</summary><p>Open Tasks and mark a resident’s trail. Keep a promise and someone farther down the road will leave extra supplies for you. Check Stores I know to see what’s ready. You can collect once a day at each door.</p><p>Stop beside a traveler to hear news. Ask the people at the shrine about Elias. Their memories and your notes from the eight shore landmarks stay in Story.</p></details>
        <details><summary>Field recipes and camp</summary><p>While exploring, open Craft from the pause menu. Tap an ingredient to see where it comes from. Pin a recipe to keep its missing materials in Tasks. Packed shelters stay in Backpack → Kit until you place them.</p></details>
        <details><summary>Skills and supplies</summary><p>Making supplies earns crafting practice and character XP. Spend level points in Character and equip learned sword arts in Skills. A bandage from your kit restores up to 40 HP.</p></details>`:`        <details><summary>🔥 Staying alive</summary><p>Empty Food or Warmth drains HP after an 8-second warning outdoors. Safe zones and shelter protect you from this damage. Eat with the food button. Stand near a fire to warm up, and feed it wood before night. The cold bites twice as hard in a blizzard. If defeated, you wake at your bed or the shrine and can walk back to your grave for what you dropped.</p></details>
        <details><summary>⚒ Building</summary><p>Open Build on your phone (F) and pick a group with the tabs (R cycles them). Tap a tile to place a piece, or press X to remove one. Q picks up the piece you point at. Walls, doors, floors, paths, furniture, chests and garden plots all save with your base. Paths make you walk faster, plots grow food in the rain, and a bed sets where you wake.</p></details>
        <details><summary>👥 Parties and wanderers</summary><p>The wanderers here are simulated players. Tap one (or press T) to wave, trade an item, invite them to a party of three, or challenge them to a duel. Party members share XP, fight beside you and can lift you back up if you fall near them.</p></details>
        <details><summary>📜 Quests and the story</summary><p>Locals with a ! over their heads have work. New heroes follow Eclipse through the Lost Forest. Rest at the cottage to grow up. Live with the Arlens and earn a place at Aetheris to unlock city travel. Your next chapter appears under Status. Pick 📍 Track on a quest to make the arrow lead you to it. The job board by the shrine refills with small tasks for cash and Agency standing.</p></details>
        <details><summary>🗺 Floors, bosses and lands</summary><p>Green boundaries on the map protect you from roaming monsters. Ring the bell by the shrine and travel five tiles beyond the boundary to start the boss fight. Return to safety to make the boss retreat. Each floor has a boss that rises every third night and a trial ring with four waves and a keeper. Beat the boss to open the Ascent Gate. Walking into a new land gives discovery XP and fills in your map. Six caches are hidden on every floor.</p></details>
        <details><summary>⚔ Fighting well</summary><p>Swings chain into a three-hit combo. Dash through attacks: you can't be hit mid-dash. Bosses flash before a big attack. Skills unlock as you level, and a path (Guardian, Reaver or Mender) opens at level 3. Fog makes creatures notice you later.</p></details>`}

      </div>
      <div class="sec">About</div><p style="font-size:12px;color:var(--mute);margin:0">${VERSION_LINE}. Character models: CC0 VRoid samples by pixiv. City buildings, street lights and cars: CC0 City Kits and Car Kit by Kenney. Trees, plants, rocks, houses and town props: CC0 MegaKits by Quaternius. Recorded sounds: CC0 packs by Kenney and others via OpenGameArt. Surface textures: CC0 photos from Poly Haven, repainted. ${inTale()?'':'Online play is simulated for now: the other players are bots, and every open tab shares the world.'}</p>
    </div></div>`;
  },
};
$('#tabbody').addEventListener('click', e => {
  const t = e.target;
  const b = t.closest('button');
  if (!b) return;
  const d = b.dataset;
  if(b.hasAttribute('data-braid')){
    if(!cordCard()||P.dead)return;
    const note=braid(P.stats.lostForest);
    if(note){sfx('craft');save();renderBag();renderUsePrompt()}
    return;
  }
  if(b.hasAttribute('data-pocket-account')){openAccount();return;}
  if(b.hasAttribute('data-field-armour')){
    craftFilter='armour';craftSel=wornArmour(P.stats)?.id;setTab('craft');return;
  }
  if(d.equipArmour){
    if(!P.dead&&(!childActive()||!childBeat()?.asElias)&&wearArmour(P.stats,d.equipArmour)){
      sfx('ui');save();renderBag();toast(armourSummary());
      $('#tabbody [data-equip-armour]')?.focus({preventScroll:true});
    }
    return;
  }
  if(d.openkit){bagView='kit';setTab('items');return;}
  if(d.kit){
    if(!kitIds.includes(d.kit) || !packed(d.kit) || P.dead)return;
    if(d.kit==='bandage'){
      if(P.hp>=P.maxHp)return;
      const heal=Math.min(P.maxHp-P.hp,40);
      P.hp+=heal;pack('bandage',-1);sfx('ui');renderBag();save();
      toast('Bandaged · +'+Math.round(heal)+' HP');
    }else beginKit(d.kit);
    return;
  }
  if(d.field){fieldPanel.click(d.field);return;}
  if (d.view) {
    if (d.view === 'items') bagView = d.value;
    if (d.view === 'feats') featView = d.value;
    if (d.view === 'arts') artView = d.value;
    if (d.view === 'profile') profileView = d.value;
    if (d.view === 'settings') settingsView = d.value;
    wipeArm = 0; $('#tabbody').scrollTop = 0; renderBag(); sfx('ui'); return;
  }
  if (b.hasAttribute('data-checkpoint')) {
    save(true);
    $('#saveState').textContent = saveWarning ? 'Save failed. Check storage space.' : 'Saved at ' + new Date().toLocaleTimeString();
    return;
  }
  if (b.hasAttribute('data-tasks')) { openJournal('tasks'); return; }
  if (d.store || d.apply) {
    const kits = P.stats.kits ||= {}, id = d.store || d.apply;
    if (d.store) {
      if (kits[id] && !confirm('Replace set ' + id + ' with your current skills?')) return;
      kits[id] = P.slots.slice();
    } else {
      const a = kits[id];
      if (!a.every(k=>artOpen(ARTS[k]) || P.slots.includes(k))) { toast('Learn these skills first.'); return; }
      P.slots = a.slice();
    }
    save(); renderBag(); sfx('ui'); return;
  }
  if (d.plan) {
    P.stats.recipe = P.stats.recipe === d.plan ? null : d.plan;
    save(); renderBag(); sfx('ui'); return;
  }
  if(d.part&&childActive()){
    const tip=b.closest('.bookMethod').querySelector('.partTip');
    tip.textContent=ITEM_NAMES[d.part]+' · '+(ITEM_INFO[d.part]?.[1]||'Gather supplies while exploring.');
    return;
  }
  if (d.part) { bagView='all'; itemSel=d.part; setTab('items'); return; }
  if (b.hasAttribute("data-story-road")) { markStoryRoad(); return; }
  if (d.recipe) { openRecipe(d.recipe); return; }
  if (d.findmat) { fieldRoute(nearestMaterial(d.findmat), ITEM_NAMES[d.findmat], 'material'); return; }
  const place=t.closest('[data-placeitem]');
  if(place){placeItem(place.dataset.placeitem);return;}
  const it = t.closest('[data-item]'); if (it) { itemSel = it.dataset.item; $('#tabbody').scrollTop = 0; sfx('ui'); renderBag(); return; }
  const wr = t.closest('[data-wear]'); if (wr) { wearTrinket(+wr.dataset.wear); renderBag(); return; }
  const sc = t.closest('[data-scrap]'); if (sc) { scrapTrinket(+sc.dataset.scrap); renderBag(); renderInv(); return; }
  const tint = t.closest('[data-tint]');
  if (tint && P.stats.pet && Object.hasOwn(petColors,tint.dataset.tint)) {
    (P.stats.petColors ||= {})[P.stats.pet] = tint.dataset.tint;
    sfx('ui'); renderBag(); save(); return;
  }
  const care = t.closest('[data-care]');
  if (care) { careForPet(care.dataset.care); return; }
  const pn = t.closest('[data-petname]'); if (pn) { const k = pn.dataset.petname, v = (prompt(`Name your ${PETS[k][0].toLowerCase()}:`, petName(k)) || '').trim().replace(/[<>]/g, '').slice(0, 14); if (v) { (P.stats.petNames ||= {})[k] = v; sfx('quest'); toast(`${PETS[k][0]} is now called ${v}.`); renderBag(); save(); } return; }
  const pt = t.closest('[data-pet]'); if (pt) { P.stats.pet = pt.dataset.pet || null; sfx('ui'); renderBag(); save(); return; }
  if (t.closest('[data-ride]')) { ride(); renderBag(); return; }
  if (t.closest('[data-run]')) { startRun(); return; }
  const at = t.closest('[data-attr]'); if (at) { spendAttr(at.dataset.attr); renderBag(); return; }
  if (t.closest('[data-attrreset]')) { resetAttr(); renderBag(); return; }
  if (t.closest('[data-home]')) { goHome(); return; }
  const tk = t.closest('[data-track]'); if (tk) { trackRequest(tk.dataset.track); renderBag(); return; }
  const dr = t.closest('[data-drop]'); if (dr) { if (dr.dataset.sure) { delete nq().on[dr.dataset.drop]; sfx('deny'); toast('Quest abandoned. You can take it again.'); questHtml = ''; renderBag(); save(); } else { dr.dataset.sure = 1; dr.textContent = 'Tap again to abandon'; dr.classList.add('on'); } return; }
  const pa = t.closest('[data-path]'); if (pa) { setPath(pa.dataset.path); renderBag(); return; }
  const honour=t.closest('[data-honour]');
  if(honour&&inTale()){
    const id=honour.dataset.honour;
    if(!['none','auto'].includes(id)&&!honours.some(h=>h.id===id&&earned(P,h)))return;
    P.stats.roadTitle=id;
    const book=honour.closest('.honours');
    book.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
    honour.setAttribute('aria-pressed','true');
    book.querySelector('summary').textContent='Titles · '+(standing(P)?.name||'Untitled');
    sfx('ui');save();return;
  }
  const ti = t.closest('[data-title]'); if (ti) { P.stats.title = ti.dataset.title; sfx('ui'); renderBag(); save(); return; }
  const ea = t.closest('[data-eat]'); if (ea) { if (eatItem(ea.dataset.eat)) renderBag(); return; }
  const rs = t.closest('[data-rsel]'); if (rs) { craftSel = craftSel===rs.dataset.rsel?null:rs.dataset.rsel; sfx('ui'); renderBag(); return; }
  const cr=t.closest('[data-craft]');
  if(cr){
    const id=cr.dataset.craft, n=clamp(parseInt(cr.dataset.n,10)||1,1,5);
    craft(id,n);
    return;
  }
  const fl = t.closest('[data-filter]'); if (fl) { craftFilter = fl.dataset.filter; sfx('ui'); renderBag(); return; }
  const sb = t.closest('[data-slot]'); if (sb) { // put an art on button 1, 2 or 3, swapping with whatever was there
    const i = +sb.dataset.slot, id = sb.dataset.id, was = P.slots.indexOf(id);
    if (was >= 0) P.slots[was] = P.slots[i]; P.slots[i] = id; sfx('ui'); renderBag(); save(); return;
  }
  const bd = t.closest('[data-bind]'); if (bd) { bindWait = bindWait === bd.dataset.bind ? null : bd.dataset.bind; sfx('ui'); renderBag(); return; }
  if (t.closest('[data-bindreset]')) { SET.binds = {}; saveSet(); sfx('ui'); renderBag(); return; }
  const us = t.closest('[data-ui]'); if (us) { SET.ui = +us.dataset.ui; saveSet(); applyUi(); sfx('ui'); renderBag(); return; }
  const cs = t.closest('[data-cset]'); if (cs) { SET[cs.dataset.cset] = +cs.dataset.v; if(cs.dataset.cset==='soundtrack')updateScore(); saveSet(); applyUi(); sfx('ui'); renderBag(); return; }
  const st = t.closest('[data-set]'); if (st) {
    if (st.dataset.set === 'sound') { setMuted(!isMuted()); renderPhone(); }
    else { SET[st.dataset.set] = !SET[st.dataset.set]; saveSet(); applyUi(); if(st.dataset.set==='storyScore')updateScore(); if (st.dataset.set === 'saver') qualityDirty = true; if (st.dataset.set === 'shake') shake(0.3); if (st.dataset.set === 'vib') buzz(30); }
    sfx('ui'); renderBag(); return;
  }
  const ac = t.closest('[data-act]'); if (ac) {
    if (ac.dataset.act === 'title') { save(true); if (saveWarning) { renderBag(); return; } markSession(false); location.reload(); }
    if (ac.dataset.act === 'wipe') {
      if (!wipeArm) { wipeArm = 1; sfx('deny'); renderBag(); setTimeout(() => { if (wipeArm) { wipeArm = 0; renderBag(); } }, 3000); return; }
      started = false; localStorage.removeItem(SAVE_KEY); VAULT.forget(SAVE_KEY); location.href = location.pathname;
    }
  }
});
$('#tabbody').addEventListener('input', e => {
  const r = e.target.closest('[data-vol]'); if (!r) return;
  setVolume(r.dataset.vol, r.value / 100); r.style.setProperty('--v', r.value + '%');
});
$('#tabbody').addEventListener('change', e => { if (e.target.closest('[data-vol="sfx"]')) sfx('hit'); });

/* ---------- creatures ---------- */
function walkable(x, y) { const t = world.tileAt(x, y); return t === GRASS || t === FOREST || t === SNOW || t === SHORE || t === STONE; }
function mkEnemy(kind, x, y, fromBoss = false) {
  const hp = { drone: 9 + Math.floor(clock.day / 3), slime: 4, shade: 6 + Math.floor(clock.day / 3), wolf: 8 + Math.floor(clock.day / 3), hare: 2, ember: 6 + Math.floor(clock.day / 3), boar: 14 + Math.floor(clock.day / 3) }[kind];
  if (FLOOR === 3) return mkE(kind, x, y, Math.round(hp * 1.7 + 2), fromBoss);
  if (FLOOR === 4) return mkE(kind, x, y, Math.round(hp * 2.5 + 4), fromBoss);
  if (FLOOR === 5) return mkE(kind, x, y, Math.round(hp * 3.4 + 6), fromBoss);
  return mkE(kind, x, y, hp, fromBoss);
}
function mkE(kind, x, y, hp, fromBoss) {
  return { kind, x, y, hp, max: hp, t: rand(0, 2), hit: 0, kx: 0, ky: 0, fade: kind === 'shade' ? 0 : 1, hop: 0, air: 0, state: 'stalk', st: rand(1.5, 3), face: 1, fromBoss, h: 7, sh: rand(1.5, 3), walk: 0 };
}
function spawnEnemies(dt) {
  if(onForestPath())return;
  spawnT -= dt; if (spawnT > 0) return; if (trial || SPIRE.active || KON.inside || SUB.inside || HOME.inside || ROOM.inside) { spawnT = 1; return; }
  // how many can be near you at once, and how fast they come: busier at night and on deeper floors, quick to refill an empty field, never inside the town
  const hostile = enemies.filter(e => e.kind !== 'hare' && dist(e, P) < 340).length, cap = (clock.night ? 9 : 6) + Math.min(3, FLOOR - 1), safeR = world.town ? world.town.r + 24 : 100; let made = 0;
  spawnT = hostile < cap / 3 ? 0.9 : clock.night ? 1.4 : 2.2; if (Math.hypot(P.x - world.spawn.x, P.y - world.spawn.y) < safeR - 60) spawnT = 3;
  const near = k => enemies.filter(e => e.kind === k && dist(e, P) < 320).length;
  const tryAt = (kind, pack = 1) => {
    if (kind !== 'hare' && hostile + made >= cap) return;
    for (let i = 0; i < 8; i++) {
      const a = rand(0, 7), d = rand(150, 230), x = P.x + Math.cos(a) * d, y = P.y + Math.sin(a) * d;
      const t = world.tileAt(x, y);
      if (!walkable(x, y) || Math.hypot(x - world.spawn.x, y - world.spawn.y) < safeR || nearWard(x,y,4) || nearFire(x, y, 30) || inRoom(x, y) || wallAt(x, y, 10) || SITE.roadNear(x / T, y / T, kind === 'hare' ? 1 : 3)) continue; /* the roads between towns stay clear */
      if (kind === 'hare' && t !== GRASS && t !== SNOW) continue;
      const far = Math.hypot(x - world.spawn.x, y - world.spawn.y) / T, tier = kind === 'hare' ? 0 : far > 58 ? 2 : far > 34 ? 1 : 0; // the wilds get harder the further you walk from town
      for (let k = 0; k < pack; k++) { const e = breed(mkEnemy(kind, x + rand(-10, 10), y + rand(-10, 10))); if (tier) { e.tier = tier; e.hp = e.max = Math.round(e.max * (tier === 2 ? 1.7 : 1.3)); } made++; if (k === 0 && kind !== 'hare' && P.lvl >= 2 && Math.random() < 0.15) giveShield(e); if (k === 0 && kind !== 'hare' && Math.random() < 0.07 && !enemies.some(o => o.rare)) { makeRare(e); toast(`★ A rare creature prowls nearby: ${e.rare}`, 3600); sfx('slamWarn'); } enemies.push(e); }
      if (kind === 'wolf') { sfx('howl'); chat('', 'Wolves are howling nearby.', 'sys'); }
      return;
    }
  };
  { const sig = BIOME_SPAWN[world.biomeAt(P.x, P.y)]; if (sig && (FLOOR > 1 || P.lvl >= sig[2]) && near(sig[0]) < sig[1] && Math.random() < 0.3) tryAt(sig[0], sig[0] === 'wolf' ? 2 : 1); }
  if (FLOOR === 5) { // the Spire: a quiet garden by day, and by night the Lattice's wardens come out of the light
    if (near('slime') < 2) tryAt('slime');
    if (!clock.night && near('hare') < 3) tryAt('hare');
    if (near('boar') < 1 && Math.random() < 0.3) tryAt('boar');
    if (near('shade') < (clock.night ? 5 + Math.min(clock.day, 4) : 1)) tryAt('shade');
    if (clock.night && near('wolf') === 0 && Math.random() < 0.1) tryAt('wolf', 3);
    return;
  }
  if (FLOOR === 4) { // Glassreach: hounds and prism boars by day; the Lattice's sentinels walk at all hours, more after dark
    if (near('slime') < 3) tryAt('slime', 2);
    if (near('boar') < 2 && Math.random() < 0.4) tryAt('boar');
    if (near('wolf') === 0 && Math.random() < 0.08) tryAt('wolf', 3);
    if (near('shade') < (clock.night ? 4 + Math.min(clock.day, 4) : 2)) tryAt('shade');
    return;
  }
  if (FLOOR === 3) { // Tidewood: slimes and boars in the reeds by day, wolf packs at any hour, and many shades after dark
    if (near('slime') < 4) tryAt('slime', Math.random() < 0.4 ? 2 : 1);
    if (near('boar') < 2 && Math.random() < 0.4) tryAt('boar');
    if (!clock.night && near('hare') < 3) tryAt('hare');
    if (near('wolf') === 0 && Math.random() < (clock.night ? 0.2 : 0.05)) tryAt('wolf', 3);
    if (clock.night && near('shade') < 3 + Math.min(clock.day, 5)) tryAt('shade');
    return;
  }
  if (FLOOR === 2) { // Ashgrove: sparks and boars by day and night, shades after dark
    if (near('ember') < (clock.night ? 4 : 3)) tryAt('ember');
    if (near('boar') < 2 && Math.random() < 0.5) tryAt('boar', Math.random() < 0.3 ? 2 : 1);
    if (clock.night && near('shade') < 1 + Math.min(clock.day, 4)) tryAt('shade');
    return;
  }
  if (clock.night && world.town && world.town.city && Math.hypot(P.x - world.spawn.x, P.y - world.spawn.y) < world.town.r + 420 && near('drone') < 2 && Math.random() < 0.35) tryAt('drone', Math.random() < 0.4 ? 2 : 1); // rogue drones over the city's edge after dark
  if (near('slime') < (clock.night ? 2 : 5)) tryAt('slime');
  if (!clock.night && near('hare') < 4) tryAt('hare');
  if (clock.night && near('shade') < 2 + Math.min(clock.day, 6)) tryAt('shade');
  if (clock.night && clock.day >= 2 && near('wolf') === 0 && Math.random() < 0.12) tryAt('wolf', 2 + (clock.day > 4 ? 1 : 0));
}
function updateEnemies(dt) {
  const protectedPlayer=warded();
  for (const e of enemies) {
    e.t += dt; e.hit = Math.max(0, e.hit - dt); if (e.wb || e.wbPart) { e.kx = e.ky = 0; continue; } // the world boss runs itself
    if (e.kx || e.ky) { move(e, e.kx * dt, e.ky * dt, 3); e.kx *= Math.pow(0.002, dt); e.ky *= Math.pow(0.002, dt); if (Math.abs(e.kx) + Math.abs(e.ky) < 2) e.kx = e.ky = 0; }
    if (e.shield && e.shield.flash > 0) e.shield.flash -= dt;
    if (e.frozen > 0) { e.frozen -= dt; continue; } // locked in ice
    if (e.stun > 0) { e.stun -= dt; continue; } // reeling from a broken shield
    if (e.stag > 0) { e.stag -= dt; continue; } // staggered: poise broken, wide open
    if(e.fear>0){
      if(exploringEclipse() && !P.dead){retreat(e,P,dt,move);continue}
      e.fear=0;
    }
    if (e.kind === 'thug') { BRAWL.ai(e, dt); continue; }
    let tgt = P.dead || (protectedPlayer && !e.ramp) ? null : P, td = tgt ? dist(e, P) : 1e9; if (td > 24 && td < 1e9) td *= (1 + fogK() * 0.6) * (P.stance === 'crawl' ? 1.8 : P.stance ? 1.4 : 1); // in fog, or kept low, they notice you later
    for (const b of bots) { const d = dist(e, b); if (d < td - 20 && !warded(b)) { td = d; tgt = b; } }
    if (GREAT[e.kind]) { greatAI(e, dt, tgt === P ? P : null, tgt === P ? td : 1e9); continue; }
    if (e.kind === 'slime') {
      if(stepMaw(e,dt,tgt,td,move,rand,sfx)){
        if(tgt===P)(e.ramp?hurt:wildHit)(7,e.x,e.y);
        else if(tgt?.bot)botHurt(tgt,6);
      }
    } else if (e.kind === 'hare') {
      e.hop -= dt; const pd = dist(e, P);
      if (e.hop <= 0) {
        const flee = pd < 60; e.hop = flee ? 0.32 : rand(1, 2.5);
        const a = flee ? Math.atan2(e.y - P.y, e.x - P.x) + rand(-0.6, 0.6) : rand(0, 7);
        e.vx = Math.cos(a) * (flee ? 80 : 26); e.vy = Math.sin(a) * (flee ? 80 : 26); e.air = flee ? 0.28 : 0.2; e.face = e.vx > 0 ? 1 : -1;
      }
      if (e.air > 0) { e.air -= dt; if (!move(e, e.vx * dt, e.vy * dt, 3)) e.hop = 0; }
      if (clock.night && pd > 200) e.dead = true;
    } else if (e.kind === 'wolf') {
      e.st -= dt;
      if (!clock.night && !e.forestShade && !e.dying && !e.trial && !e.raid) e.dying = true;
      if (e.dying) { e.fade -= dt * 0.5; if (e.fade <= 0) e.dead = true; }
      if (!tgt) continue;
      const a = Math.atan2(tgt.y - e.y, tgt.x - e.x);
      if (e.state === 'stalk') {
        const ca = a + Math.PI + Math.sin(e.t * (e.wildForm ? 1.65 : .8) + e.max) * 1.2, gx = tgt.x + Math.cos(ca) * 46, gy = tgt.y + Math.sin(ca) * 34;
        const ga = Math.atan2(gy - e.y, gx - e.x), sp = 46;
        const nx = e.x + Math.cos(ga) * sp * dt, ny = e.y + Math.sin(ga) * sp * dt;
        if (!nearFire(nx, ny, 4) && !wallAt(nx, ny)) move(e, nx - e.x, ny - e.y, 4);
        e.face = Math.cos(a) > 0 ? 1 : -1;
        if (e.st <= 0 && td < 90 && !nearFire(tgt.x, tgt.y, 6)) { e.state = 'crouch'; e.st = 0.45; e.lx = tgt.x; e.ly = tgt.y; if(tgt===P)sfx('wolfBreath'); }
        else if (e.st <= 0) e.st = rand(0.8, 1.6);
      } else if (e.state === 'crouch') {
        if (e.st <= 0) { e.state = 'lunge'; e.st = 0.36; e.la = Math.atan2(e.ly - e.y, e.lx - e.x); sfx('dash'); }
      } else if (e.state === 'lunge') {
        const travel=170*Math.min(dt,Math.max(0,e.st+dt));
        const clear=move(e,Math.cos(e.la)*travel,Math.sin(e.la)*travel,4)&&!wallAt(e.x,e.y);
        const bite=clear&&dist(e,tgt)<9;
        if(bite&&tgt===P)wildHit(10,e.x,e.y);
        else if(bite&&tgt.bot)botHurt(tgt,9);
        if(!clear||bite||e.st<=0){
          e.state='recover';
          e.st=bite?.6:.85;
        }
      } else if (e.state === 'recover' && e.st <= 0) { e.state = 'stalk'; e.st = rand(1.2, 2.6); }
    } else if (e.kind === 'ember') { // drifts at a distance, glows white for half a second, then spits a fireball
      e.h = 7 + Math.sin(e.t * 3) * 2;
      if (tgt && td < 230) {
        const a = Math.atan2(tgt.y - e.y, tgt.x - e.x), want = td > 75 ? 1 : td < 42 ? -1 : 0, wob = e.wildForm ? Math.cos(e.t*1.6)*1.95 : Math.sin(e.t * 2.3 + e.max * 7) * 1.2;
        const nx = e.x + (Math.cos(a) * want * 32 - Math.sin(a) * wob * 22) * dt, ny = e.y + (Math.sin(a) * want * 32 + Math.cos(a) * wob * 22) * dt;
        if (walkable(nx, ny) && !wallAt(nx, ny)) { e.x = nx; e.y = ny; }
        e.face = Math.cos(a) > 0 ? 1 : -1; e.sh -= dt;
        e.castAngle=a;
        if (e.state === 'tell') {
          if (e.sh <= 0) {
            e.state = 'stalk'; e.sh = rand(2.2, 3.4); const fa = Math.atan2(tgt.y - 12 - (e.y - e.h - 5), tgt.x - e.x);
            orbs.push({ x: e.x, y: e.y - e.h - 5, vx: Math.cos(fa) * 82, vy: Math.sin(fa) * 82, life: 2.6, fire: true, dmg: 8 }); sfx('orb');
          }
        } else if (e.sh <= 0 && td < 150) { e.state = 'tell'; e.sh = 0.5; }
      }
      if (Math.random() < 0.3) parts.push({ x: e.x + rand(-2, 2), y: e.y - e.h - 4, vx: rand(-4, 4), vy: -rand(10, 22), life: 0.4, max: 0.4, col: Math.random() < 0.5 ? '#ff6a2b' : '#ffb347', grav: 0, sz: 1 });
    } else if (e.kind === 'drone') { // rogue delivery drones: hover out of reach, strafe round you, paint you with a red sight, then fire a three-bolt burst
      e.h = 20 + Math.sin(e.t * 2.4 + e.max) * 3;
      if (tgt && td < 260) {
        const a = Math.atan2(tgt.y - e.y, tgt.x - e.x), want = td > 105 ? 1 : td < 62 ? -1 : 0, orbit = e.state === 'tell' ? 0 : (e.max % 2 ? 1 : -1);
        const nx = e.x + (Math.cos(a) * want * 46 - Math.sin(a) * orbit * 38) * dt, ny = e.y + (Math.sin(a) * want * 46 + Math.cos(a) * orbit * 38) * dt;
        if (!wallAt(nx, ny)) { e.x = nx; e.y = ny; } e.face = Math.cos(a) > 0 ? 1 : -1; e.sh -= dt;
        if (e.state === 'tell') { e.ax = tgt.x; e.ay = tgt.y; if (e.sh <= 0) { e.state = 'burst'; e.shots = 3; e.sh = 0; } }
        else if (e.state === 'burst') { if ((e.bt = (e.bt || 0) - dt) <= 0) { e.bt = 0.13; e.shots--; const fa = Math.atan2(e.ay - 12 - (e.y - e.h), e.ax - e.x) + rand(-0.05, 0.05);
            orbs.push({ x: e.x, y: e.y - e.h, vx: Math.cos(fa) * 190, vy: Math.sin(fa) * 190, life: 1.6, laser: true, dmg: 6, hz: 2.2, dz: 1.4 / Math.max(0.15, td / 190) }); sfx('zap'); if (e.shots <= 0) { e.state = 'stalk'; e.sh = rand(2, 3.2); } } }
        else if (e.sh <= 0 && td < 190) { e.state = 'tell'; e.sh = 0.75; sfx('lock'); }
      } else { e.x += Math.cos(e.t * 0.4 + e.max) * 14 * dt; e.y += Math.sin(e.t * 0.5 + e.max) * 14 * dt; }
      if (!clock.night && !e.trial && !e.raid && !e.spire && !e.rift) { e.fade -= dt * 0.4; if (e.fade <= 0) e.dead = true; } // they fly home at dawn
    } else if (e.kind === 'boar') { // paws the ground (a tell), then charges in a straight line; a tree or rock in the way dazes it
      e.st -= dt;
      if (e.state === 'stalk') {
        if (tgt && td < 170) { const a = Math.atan2(tgt.y - e.y, tgt.x - e.x), sp = td > 64 ? 30 : -12; if (move(e, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt, 4)) e.walk += dt * 6; e.face = Math.cos(a) > 0 ? 1 : -1; }
        if (e.st <= 0 && tgt && td < 115) { e.state = 'scrape'; e.st = 0.65; e.la = Math.atan2(tgt.y - e.y, tgt.x - e.x); e.face = Math.cos(e.la) > 0 ? 1 : -1; }
        else if (e.st <= 0) e.st = rand(0.8, 1.6);
      } else if (e.state === 'scrape') {
        if (Math.random() < 0.5) parts.push({ x: e.x - e.face * 6, y: e.y, vx: -e.face * rand(10, 30), vy: -rand(5, 15), life: 0.35, max: 0.35, col: '#8a7a70', grav: 40, sz: 1 });
        if (e.st <= 0) { e.state = 'charge'; e.st = 0.85; sfx('dash'); }
      } else if (e.state === 'charge') {
        const ok = move(e, Math.cos(e.la) * 170 * dt, Math.sin(e.la) * 170 * dt, 4); e.walk += dt * 18;
        if (Math.random() < 0.6) parts.push({ x: e.x - Math.cos(e.la) * 8, y: e.y, vx: 0, vy: -rand(4, 10), life: 0.4, max: 0.4, col: Math.random() < 0.4 ? '#ff6a2b' : '#6e6158', grav: 0, sz: 1 });
        if (!ok || wallAt(e.x, e.y)) {
          e.state = 'daze'; e.st = 1.7; shake(0.12); sfx('chop'); burst(e.x + e.face * 8, e.y - 6, '#48f5d6', 6, 40, 0.4);
          if (dist(e, P) < 220) { P.stats.dazed++; float(e.x, e.y - 22, 'DAZED', '#48f5d6'); }
        } else if (tgt === P && td < 11) { wildHit(13, e.x, e.y); e.state = 'recover'; e.st = 0.9; }
        else if (tgt && tgt.bot && td < 11) { botHurt(tgt, 12); e.state = 'recover'; e.st = 0.9; }
        else if (e.st <= 0) { e.state = 'recover'; e.st = 0.8; }
      } else if (e.st <= 0) { e.state = 'stalk'; e.st = rand(0.9, 1.8); }
    } else { // shade
      if(e.forestShade&&awakening(P.stats.lostForest)){
        e.sa=Math.atan2(P.y-e.y,P.x-e.x);
        e.sw=.36;e.sd=0;
        if(dist(e,P)>1.45*T){
          const step=Math.min(39*dt,dist(e,P)-1.45*T);
          e.x+=Math.cos(e.sa)*step;e.y+=Math.sin(e.sa)*step;
        }
        continue;
      }
      if ((!clock.night && !e.fromBoss) || e.dying) { e.dying = true; e.fade -= dt * 0.8; if (e.fade <= 0) { e.dead = true; burst(e.x, e.y - 6, '#4f88bd', 6, 20, 0.6, -30); } continue; }
      e.fade = Math.min(1, e.fade + dt);
      if (e.sw > 0) { // wind-up: it stops, swells and its eyes flare, then lunges where you were
        e.sw -= dt; if (e.sw <= 0) { e.sd = 0.26; sfx('dash'); }
      } else if (e.sd > 0) {
        const travel=150*Math.min(dt,e.sd);
        e.sd-=dt;
        const nx=e.x+Math.cos(e.sa)*travel,ny=e.y+Math.sin(e.sa)*travel; if (!wallAt(nx, ny)) { e.x = nx; e.y = ny; } else e.sd = 0;
        if (Math.random() < 0.7) parts.push({ x: e.x + rand(-3, 3), y: e.y - rand(2, 14), vx: 0, vy: -6, life: 0.3, max: 0.3, col: Math.random() < 0.5 ? '#3f74a8' : '#7be08f', grav: 0, sz: 1 });
        let struck = 0; if (tgt === P && dist(e,P)<10) { wildHit(11, e.x, e.y); e.sd = 0; struck = 1; } else if (tgt && tgt.bot && dist(e,tgt)<10) { botHurt(tgt, 8); e.sd = 0; struck = 1; }
        if (e.sd <= 0) { if (tires() && !struck && !e.twice && tgt === P && Math.random() < 0.35) { e.twice = 1; e.sw = e.swMax = 0.32; e.sa = Math.atan2(P.y - e.y, P.x - e.x); } /* it missed: sometimes it turns and comes straight back */ else { e.twice = 0; e.sr = 0.7; } }
      } else if (e.sr > 0) { e.sr -= dt;
      } else if (tgt && td < 34 && !(nearFire(tgt.x, tgt.y, 4) && !e.fromBoss)) { if(tgt===P)sfx('shadeDraw'); e.sw = e.swMax = tires() ? rand(0.42, 0.72) : 0.42; e.sa = Math.atan2(tgt.y - e.y, tgt.x - e.x);
      } else if (tgt && td < 170) {
        let a = Math.atan2(tgt.y - e.y, tgt.x - e.x) + Math.sin(e.t * 3) * 0.5;
        const sp = 32 + clock.day;
        let nx = e.x + Math.cos(a) * sp * dt, ny = e.y + Math.sin(a) * sp * dt;
        if (nearFire(nx, ny, 4) && !e.fromBoss) { a += Math.PI; nx = e.x + Math.cos(a) * sp * dt; ny = e.y + Math.sin(a) * sp * dt; }
        if (!wallAt(nx, ny)) { e.x = nx; e.y = ny; }
      }
    }
    if (dist(e, P) > 440) e.dead = true;
  }
  enemies = enemies.filter(e => !e.dead);
  if (P.target && P.target.dead) P.target = null;
}

/* ---------- sim players ---------- */
function botHurt(b, n) { if (warded(b)) return; // simulated players take hits too (shown in the party frames) but never go below 10%
  if (b.iT > 0) return; b.hp = Math.max(12, b.hp - n); b.iT = 0.6; b.hurtT = 3; burst(b.x, b.y - 12, '#ff6b7a', 4, 30, 0.3);
}
function updateBots(dt) {
  for (const b of bots) {
    b.t += dt; b.atkT -= dt; b.sayT -= dt; b.chatT -= dt; b.iT = (b.iT || 0) - dt; b.hurtT = (b.hurtT || 0) - dt;
    if (b.hurtT <= 0) b.hp = Math.min(b.max, b.hp + dt * 8);
    if (b.chatT <= 0 && !exploringEclipse()) { b.chatT = SET.chatter ? rand(18, 36) : rand(28, 60); if (!cityExchange(b)) { const f2 = FLOOR === 2, idle = f2 ? LINES.idle2 : LINES.idle; botSay(b, pick(clock.night ? (f2 ? LINES.dusk2 : LINES.dusk).concat(idle) : idle)); } }
    const reviving = revive && revive.bot === b;
    let goal = null, swing = null;
    if (reviving) goal = { x: P.x + 8, y: P.y + 2 };
    else if (duel && duel.bot === b) { if (duel.t > 0) goal = { x: P.x + (b.x > P.x ? 30 : -30), y: P.y }; else { goal = { x: P.x, y: P.y }; if (dist(b, P) < 17) swing = () => duelStrike(b); } }
    else if (boss && boss.phase === 'fight' && Math.hypot(boss.x - b.x, boss.y - b.y) < 520) {
      const a = bots.indexOf(b) / bots.length * Math.PI * 2 + time * 0.2;
      goal = { x: boss.x + Math.cos(a) * 36, y: boss.y + 10 + Math.sin(a) * 16 };
      if (Math.hypot(boss.x - b.x, boss.y - b.y) < 52) swing = () => { hitBoss(0.35, true); if (Math.random() < 0.07) { botArt(b); hitBoss(2, true); } };
    } else {
      if (b.party) { const dp = dist(b, P); if (dp > 460) { b.x = P.x + rand(-20, 20); b.y = P.y + rand(10, 24); burst(b.x, b.y - 10, '#8fd3ff', 10, 40); } b.home = { x: P.x, y: P.y + 6 }; if (dp > 110) { b.tx = P.x + rand(-22, 22); b.ty = P.y + rand(-6, 22); b.t = 0; } }
      let foe = null, fd = b.party ? 130 : 90; for (const e of enemies) { if (e.kind === 'hare' || (e.gang && !BRAWL.active) || e.ramp || (b.party && dist(e, P) > 150)) continue; const d = dist(e, b); if (d < fd) { fd = d; foe = e; } }
      if (foe) { goal = { x: foe.x, y: foe.y }; if (fd < 14) swing = () => damage(foe, 1, Math.atan2(foe.y - b.y, foe.x - b.x), { by: 'bot' }); }
      else {
        if (clock.night && !b.party) b.home = { x: world.spawn.x + Math.cos(b.t * 0.05 + b.name.length) * 30, y: world.spawn.y + 22 + Math.sin(b.t * 0.05 + b.name.length) * 16 };
        if (Math.hypot(b.tx - b.x, b.ty - b.y) < 4 || b.t > 8) {
          b.t = 0; const a = rand(0, 7), r = b.party ? rand(14, 34) : clock.night ? rand(0, 16) : rand(20, 120);
          b.tx = b.home.x + Math.cos(a) * r; b.ty = b.home.y + Math.sin(a) * r;
          if (!clock.night && !b.party && Math.random() < 0.35) b.chop = rand(2, 4);
        }
        goal = { x: b.tx, y: b.ty };
      }
    }
    if (b.chop > 0 && !swing && !boss && !reviving) { b.chop -= dt; b.moving = false; if (b.atkT <= 0) { b.atkT = 0.7; slashes.push({ x: b.x, y: b.y - 12, a: DIRS[b.face], life: 0.16, max: 0.16, by: b }); } continue; }
    const d = Math.hypot(goal.x - b.x, goal.y - b.y);
    b.moving = d > (swing ? 10 : 3);
    if (b.moving) {
      const a = Math.atan2(goal.y - b.y, goal.x - b.x), sp = reviving || (b.party && dist(b, P) > 70) ? 88 : 50;
      if (!move(b, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt)) { b.t = 99; if (reviving || (b.party && dist(b, P) > 90)) { b.x += Math.cos(a) * sp * dt; b.y += Math.sin(a) * sp * dt; } }
      b.face = faceAngle(a); b.walk += dt * 8;
    }
    if (swing && b.atkT <= 0) {
      b.atkT = rand(0.5, 0.9); const a = boss ? Math.atan2(boss.y - 22 - b.y, boss.x - b.x) : DIRS[b.face];
      b.face = faceAngle(a); slashes.push({ x: b.x, y: b.y - 12, a, life: 0.16, max: 0.16, by: b }); swing();
    }
  }
}

/* ---------- clock ---------- */
let duskWarned = false;
function updateFront(dt) {
  const prev = clock.front, slot = frontAt(clock.t);
  const season=clock.season||seasonOf(clock.day);
  const scene=clock.sceneWeather, day=clock.weatherDay||clock.day;
  if(!prev||prev.day!==day||prev.floor!==FLOOR||prev.slot!==slot||prev.season!==season||prev.scene!==scene){
    const next=clock.front=currentFront(day,FLOOR,slot,season,scene);
    clock.snow=next.kind==='Snow';
    clock.fog = next.kind === 'Mist';
    clock.rain = next.rain > 0;
    clock.storm = next.kind === 'Thunderstorm';
    clock.blizzard = next.kind === 'Blizzard';
    if (!scene && !prev?.scene && prev && prev.floor === FLOOR && prev.kind !== next.kind) {
      const line = ({Snow:'Snow is falling.',Mist:'Mist settles in. Creatures notice you later.', Thunderstorm:'Thunderstorm approaching. Watch for purple rings outside the ward.',
        Rain:'Steady rain. Crops grow faster and fish bite sooner.', Showers:'Showers rolling in. Good time to fish.',
        Clear:'The sky clears.', Breezy:'A fresh breeze picks up.', Blizzard:'Blizzard rolling in. Find warmth.'})[next.kind];
      if(!childActive())chat('', line, 'sys');
      if (clock.storm || clock.blizzard) toast(line,3200);
    }
  }
  const f = clock.front, k = Math.min(1, dt * .65);
  clock.intensity = (clock.intensity || 0) + (f.rain - (clock.intensity || 0)) * k;
  clock.mist=(clock.mist||0)+((clock.fog?1:0)-(clock.mist||0))*k;
  clock.wind = (clock.wind || 0) + (f.wind - (clock.wind || 0)) * k;
}
function passHours(hours) {
  updateClock(hours * dayLength() / 24);
}
function updateClock(dt) {
  if(onForestPath()){
    const f=P.stats.lostForest;
    const beat = childActive() ? childBeat() : null;
    advanceStoryClock(clock, f, beat, chapterHours[f.step], dt / dayLength(), STUDIO);
    updateFront(dt);updateScore();
    return;
  }
  clock.sceneWeather=null;
  clock.weatherDay=0;
  clock.t += dt / dayLength();
  if (clock.t >= 1) {
    clock.t -= 1; clock.day++; duskWarned = false; clock.raidRoll = false; if (clock.hollowAt && !boss) { clock.hollowAt = 0; if(markOf()?.bell)setMark(null); chat('', 'The Hollow sank back at dawn.', 'sys'); }
    if (!P.dead) { P.stats.nights++; localEvent('nights'); gainXP(20); checkQuest(); checkFeats(); }
    toast(`${seasonOf(clock.day)} · Day ${clock.day}`); chat('', `Day ${clock.day} begins.`, 'sys');
  }
  clock.lightSeason=clock.season=seasonOf(clock.day);
  if (!clock.raidRoll && clock.t > 0.36) { clock.raidRoll = true; if ((() => { const q = storyNow(); return q && (q.id === 's9' || q.raid) && nq().on[q.id]; })() ? true : clock.day >= 2 && Math.random() < 0.4) startRaid(); }
  if (!duskWarned && clock.t > sunset(clock.season)-.08 && clock.t < sunset(clock.season)) {
    duskWarned = true; sfx('slamWarn');
    toast(clock.day % 3 === 0 ? 'Dusk. Something huge stirs in the north tonight...' : 'Dusk is coming. Feed your fire.', 3000);
  }
  const night=dark(clock.t,clock.season);
  if (night && !clock.night) {
    chat('', 'Night falls.', 'sys'); setTimeout(() => botSay(pick(bots), pick(FLOOR === 2 ? LINES.dusk2 : LINES.dusk)), 1500);
    if (clock.day % 3 === 0 && !boss) clock.hollowAt = time + 45;
  }
  if (clock.hollowAt && time > clock.hollowAt && !boss) { if (warded() || nearWard(P.x,P.y,5)) clock.hollowAt = time + 3; else summonBoss(`Night ${clock.day}: the Hollow comes for the light.`); }
  if (boss && warded() && boss.phase !== 'fade') { boss = null; $('#bossbar').classList.remove('on'); document.body.classList.remove('boss'); music(clock.night ? 'night' : 'day'); clock.hollowAt = time + 8; toast('The boss retreats. Leave the safe zone to resume the fight.', 3200); }
  clock.night = night;
  updateFront(dt);
  updateScore();
}
function updateScore(){
  const cue=SET.storyScore&&inForestChapter()&&storyCue(P.stats.lostForest,ROOM.chapter);
  if(boss || trial || rift || SPIRE.on || WB.fight)music('boss');
  else if(cue)music(cue);
  else if(!SET.soundtrack)music(clock.night?'night':'day');
  else music(SKATE.on?'wheels':clock.night?'lantern':'coast');
}

/* ---------- update (fixed step) ---------- */
function update(dt) {
  time += dt;
  if(birchSignal){
    const beat=birchSignal,f=beat.forest;
    if(P.stats.lostForest===f&&f.step===2&&f.household.escape==='outside'&&!P.dead){
      beat.t+=dt;
      if(beat.t<(beat.second ? .76:.55))return;
      if(beat.second){f.household.slack=true;save(true)}
    }
    document.body.classList.remove('birchSignal');birchSignal=null;releaseControls();
    qtCache=null;qtT=0;renderQuest();
    renderUsePrompt();return;
  }
  if(P.pk?.rock&&(P.dead||traveling||FLOOR!==1))P.pk=null;
  if(ROOM.escaping){
    const h=ROOM.view().L.house;
    if(h.climb){
      // Visual vault only. Never feed the height to fall damage or save
      // the temporary indoor coordinates as the outdoor return point.
      if(h.farewellTime>0){
        h.farewellTime=Math.max(0,h.farewellTime-dt);
        return;
      }
      h.climb+=dt/1.42;
      if(!CH.in&&h.climb>.68&&!h.lastCount){h.lastCount=true;chat('Elias','Six.')}
      if(h.climb>=1){
        if(CH.in&&childBeat()?.drill){
          childIndoors(false);forestPlace(440.5*T,202.1*T);CH.count=0;CH.t=0;
          chat('Elias','Go.');releaseControls();renderUsePrompt();return;
        }
        const f=P.stats.lostForest;
        document.body.classList.remove('breachFarewell');
        ROOM.leave();f.step=2;f.household.escape='outside';
        releaseControls();forestPlace(440.5*T,202.1*T);
        qtCache=forestGoal();useMoreT=0;renderUsePrompt();renderQuest();save(true);
      }
      return;
    }
  }
  if (started&&!exploringEclipse()) RELAY.tick(dt); if (started && !P.dead) checkRegion(dt); updateRun(); if (started) RACE.tick(dt, time); if (started) { iceTick(dt); swimTick(dt); SHARDS.tick(dt, time); WP.tick(); CHESTS.tick(dt); PUZ.tick(dt); TTR.tick(); HEIST.tick(dt); PASS.tick(dt); if (FLOOR === 1) WB.tick(foeDt(dt), time); else if (WB.fight) WB.sleep(); ttHud(); TUNE.tick(); WASH.tick(dt); BRAWL.tick(dt); EMPIRE.tick(dt); diveTick(); HOOPS.tick(dt); MONO.tick(dt); GUIDE.tick(dt); WRECK.tick(dt); if(!onForestPath()&&!exploringEclipse())LANF.tick(); RMPG.tick(dt); WHEEL.tick(dt); GOLF.tick(dt); BALLOON.tick(dt); STARS.tick(dt); STYLE.tick(RACE.held || TUNE.open ? 0 : dt, T); SKATE.tick(dt); cityCut(dt); LIFE.tick(dt, { rain:rinsing(), fight: performance.now() - lastHurtMs < 6000 || P.atkT > 0, run: P.moving && !P.car, swim: !!P.swim, drive: !!(P.car && Math.abs(P.car.v || 0) > 40), home: HOME.inside, paused: !!(P.dead || sleeping) }); sightTick(dt); carTick(dt); draftTick(); stormTick(dt); fireTick(dt); }
  if (P.car && (P.dead || traveling)) { P.car = null; engine(false); radio(null); } // knocked out of the car, or carried off through a gate
  for (const k in P.cd) P.cd[k] = Math.max(0, P.cd[k] - dt);
  if (P.dead) P.art = null;
  // buffered presses (sword, dash, a second art) keep counting down through an art, so a tap near its end is not lost
  if(P.pk?.rock){rockTick(dt);P.iT-=dt;updateSurvival(dt)}
  else if (!P.dead && P.art) { updateArt(dt); P.iT -= dt; P.hurtFlash -= dt; P.comboT = 0; P.buf -= dt; P.dashBuf -= dt; P.artBufT -= dt; P.sprintK = 0; updateSurvival(dt); }
  else if (!P.dead && P.car) { drive(dt); P.iT -= dt; P.hurtFlash -= dt; updateSurvival(dt); }
  else if (!P.dead) {
    if (P.artBufT > 0) { P.artBufT = 0; useArt(P.artBuf); }
    mountTick(dt);
    let [ix, iy] = CH.catch || CH.mark || CH.flint || CH.glance > 0 || CH.caught > 0 || P.mount || HUNT.busy() ? [0, 0] : moveIn(); /* the catch and the seventh mark are cutscenes: the stick does not turn or move him */ if (CH.catch || CH.mark || CH.flint) { P.dashT = 0; P.sprintK = 0; P.buf = 0; P.dashBuf = 0; } const mag = Math.hypot(ix, iy);
    if (mag > 1) { ix /= mag; iy /= mag; }
    const grief = childActive() && !!childBeat()?.graves; if (grief) { ix *= .62; iy *= .62; P.dashT = 0; P.dashBuf = 0; } /* nobody runs to a burial */
    P.moving = mag > 0.02 || P.dashT > 0; // the stick is already dead-zoned and curved, so any input at all is a step
    if (mag > 0.02 && P.atkT <= 0) { P.angle = Math.atan2(iy, ix); P.face = faceAngle(P.angle); }
    const road = walls.some(w => w.piece === 'path' && !w.gone && Math.abs(w.x - P.x) < 8 && Math.abs(w.y - 4 - P.y) < 8); // paths are quick to walk
    // sprint (full tilt, or Shift / B held): a tenth faster, only out of a fight and never mid-swing or in the saddle
    const fight = !!boss || enemies.some(e => !e.dead && e.kind !== 'hare' && e !== HUNT.state.h && Math.abs(e.x - P.x) < 90 && Math.abs(e.y - P.y) < 90);
    if (P.stance && (stanceBlocked() || P.dashT > 0 || (P.jz || 0) > 0 || P.atkT > 0 || P.castT > 0)) setStance(''); /* a jump, roll, blow or mount stands him up */
    // Sample once even when blocked, so a previous full push cannot
    // carry a sprint timer into a new stance or across a dismount.
    const canRush=!grief&&!P.stance&&!P.mount&&P.atkT<=0&&
      (P.riding ? onHorse() : !buildOn&&!fight);
    const rush=sprintWant(dt,Math.min(1,mag),canRush)&&!(tires()&&(P.stam??100)<=0);
    const run=!P.riding&&rush;
    if (run && tires()) { P.stam = Math.max(0, (P.stam ?? 100) - dt * 5); P.stamRest = 0.4; }
    P.sprintK = clamp((P.sprintK || 0) + (run ? dt * 2.5 : -dt * 6), 0, 1);
    { /* in the saddle, sprint is the gallop: it builds over a second, costs stamina, and eases off when you let go */
      const gal=P.riding&&rush;
      if (gal && tires()) { P.stam = Math.max(0, (P.stam ?? 100) - dt * 3); P.stamRest = 0.4; }
      P.gallopK = clamp((P.gallopK || 0) + (gal ? dt : -dt * 2.4), 0, 1);
    }
    let sp = groundPace(P.stance,P.riding,P.riding&&onHorse(),P.gallopK,P.sprintK) * (1 + (bonus('speed') + RELIC.spd()) / 100) * (perk('run') ? 1.06 : 1) * (P.stats.lostForest?.keepsake === 'thread' ? 1.06 : 1) * (road ? 1.2 : 1) * (P.atkT > 0 ? 0.45 : 1) * (clock.blizzard && !nearFire(P.x, P.y) ? 0.9 : 1);
    sp *= HUNT.pace();
    if(r3?.gy&&mag>.02&&!P.car&&!P.jT&&!P.swim&&!P.pk&&!(P.dashT>0)&&!G3.indoor&&
       (!inForestChapter()||childRideOk())){
      sp*=hillPace(r3.gy,P.x,P.y,ix,iy,!!P.riding);
    }
    if(P.stance){
      const gain=stanceGain(mag);
      ix*=gain;iy*=gain;
    }
    if (P.dashT > 0) { sp = 205; ix = Math.cos(P.dashA); iy = Math.sin(P.dashA); P.dashT -= dt; if (Math.random() < 0.7) parts.push({ x: P.x, y: P.y, vx: 0, vy: 0, life: 0.2, max: 0.2, col: 'ghost', grav: 0, face: P.face }); }
    else if (mag <= 0.02) { ix = iy = 0; }
    if (SKATE.on) { const o = SKATE.move(dt, ix, iy, mag); if (o) { ix = o[0]; iy = o[1]; sp = o[2]; P.vx = ix; P.vy = iy; P.moving = sp > 4; P.sprintK = 0; } } // on the board: momentum, carving, coasting
    // a short ramp into and out of each step (about 60 ms up, 45 ms down): starts and stops feel smooth, not robotic, and a dash glides out
    if (P.dashT > 0) { P.vx = ix; P.vy = iy; }
    else { const k = Math.min(1, dt * (ix * ix + iy * iy > (P.vx || 0) ** 2 + (P.vy || 0) ** 2 ? 16 : 22)); P.vx = (P.vx || 0) + (ix - (P.vx || 0)) * k; P.vy = (P.vy || 0) + (iy - (P.vy || 0)) * k; if (Math.hypot(P.vx, P.vy) < 0.015) P.vx = P.vy = 0; ix = P.vx; iy = P.vy; }
    if (P.lungeT > 0) { const k = Math.min(dt, P.lungeT); P.lungeT -= dt; move(P, P.lvx * k, P.lvy * k); }
    const sx0 = P.x, sy0 = P.y; if (P.dashT > 0) move(P, ix * sp * dt, iy * sp * dt); else walk(ix * sp * dt, iy * sp * dt, dt); if (SKATE.on) SKATE.after(sx0, sy0, dt);
    // Count ground covered, so pushing into a fence never sounds like galloping.
    if (P.riding && onHorse() && !P.mount && !P.jT && !P.swim) {
      const travel = Math.hypot(P.x - sx0, P.y - sy0) / T;
      if (travel > 0 && travel < 2) {
        P.hoofLeft = (P.hoofLeft || 0) - travel;
        if (P.hoofLeft <= 0) {
          const gallop = horseGait(travel/dt)===3;
          P.hoofN = ((P.hoofN || 0) + 1) % (gallop ? 3 : 4);
          P.hoofLeft += gallop ? (P.hoofN === 0 ? 1.65 : .78) : (P.hoofN % 2 ? .78 : 1.04);
          sfx('hoof');
          if (gallop) burst(P.x, P.y, '#96765a', 2, 16, .25, 0);
        }
      }
    } else P.hoofLeft = 0;
    // Landing owns its contact sound and dust. Resume the gait on the next step.
    if (P.moving && !P.jT && (!P.pk || P.pk.mode==='roof')) {
      const travel=Math.hypot(P.x-sx0,P.y-sy0);
      const pace=groundPace(P.stance,false,false,0,P.sprintK);
      const stride=Math.min(dt*1.5,travel/pace);
      P.walk+=stride*8*(1+.1*P.sprintK);
      stepT-=stride;
      if (stride>0 && stepT <= 0 && !P.swim && !P.board && !P.riding) {
        stepT = stepInterval();
        sfx('step');
        if (P.sprintK > 0.6) burst(P.x, P.y, '#e8e2d0', 2, 16, 0.3, 0);
      }
    }
    reloadTick(dt); bowTick(dt); twinTick(dt); greatTick(dt); duskTick(dt); sealTick(dt); P.aimT = (P.aimT || 0) - dt; P.shotT = (P.shotT || 0) - dt; for (const t of tracers) t.life -= dt; tracers = tracers.filter(t => t.life > 0);
    P.atkT -= dt; P.atkCd -= dt; P.dashCd -= dt; P.iT -= dt; if (P.rollT > 0) P.rollT -= dt; if (P.breathCd > 0) P.breathCd -= dt; if (P.rally > 0 && (P.rallyT -= dt) <= 0) P.rally = 0; P.hurtFlash -= dt; P.comboT -= dt; P.buf -= dt; P.dashBuf -= dt;
    if (buildOn) {
      if(!kitPlan){ // hold Place and walk: a piece goes down on each tile you step off, so a row follows you
        const held = holdAtk || keys.Space || keys.KeyJ, tx = Math.floor(P.x / T), ty = Math.floor((P.y - 4) / T); if (held && trailAt && (trailAt.tx !== tx || trailAt.ty !== ty)) trailQ = trailAt; trailAt = held ? { tx, ty } : null;
        if (trailQ && Math.hypot(P.x - trailQ.tx * T - 8, P.y - trailQ.ty * T - 12) > 12.5) { trailTile = { tx: trailQ.tx, ty: trailQ.ty, x: trailQ.tx * T + 8, y: trailQ.ty * T + 12 }; if (buildOk()) buildPlace(); trailTile = trailQ = null; }
      }
    }
    else if (BRAWL.hold(dt, holdAtk || keys.Space || keys.KeyJ, !curW().gun && !curW().bow && !P.riding)) P.buf = 0; // holding: a charged attack builds
    else if ((P.buf > 0 || holdAtk || keys.Space || keys.KeyJ) && P.atkCd <= 0) doAttack();
    if (P.dashBuf > 0 && P.dashCd <= 0) dash();
    updateSurvival(dt);
  } else if (revive) updateRevive(dt);
  if ((P.dashT > 0 || (P.art && P.art.ph === 'act')) && (!ghosts.length || Math.hypot(ghosts[ghosts.length - 1].x - P.x, ghosts[ghosts.length - 1].y - P.y) > 5)) ghosts.push({ x: P.x, y: P.y, face: P.face, life: 0.28 });
  keepLive(ghosts,dt);
  if (chain.t > 0 && (chain.t -= dt) <= 0) chain.n = 0;
  recordPosition(P);
  for (const b of bots) recordPosition(b);
  if (!P.dead && !P.jT) stepMark(P);
  for (const b of bots) stepMark(b);
  updateCritters(dt);
  keepLive(impacts,dt);

  if (pdT > 0) { pdT -= dt; if (pdT <= 0) document.body.classList.remove('pdodge'); } if (pdCd > 0) pdCd -= dt; const fdt = foeDt(dt);
  updateClock(dt); updateFires(dt); spawnEnemies(dt); biomeTick(dt); cityGuard(); updateEnemies(fdt); updateBots(dt);
  if (boss) {
    const x=boss.x,y=boss.y;
    updateBoss(fdt);
    if(boss && warded(boss)){boss.x=x;boss.y=y;}
  }
  updateDoors(dt); if (roomsDirty) findRooms();
  for (const o of orbs) {
    o.x += o.vx * fdt; o.y += o.vy * fdt; o.life -= fdt; if (o.hz !== undefined) o.hz = Math.max(0.8, o.hz - o.dz * fdt);
    if (warded(o)) { o.life = 0; continue; }
    const oc = o.laser ? '#ff3a6a' : o.fire ? '#ff6a2b' : '#7be08f';
    if (!P.dead && Math.hypot(o.x - P.x, o.y - (P.y - 12)) < 6) { wildHit(o.dmg || 9, o.x, o.y); o.life = 0; burst(o.x, o.y, oc, 6, 30); }
    for (const b of bots) if (o.life > 0 && Math.hypot(o.x - b.x, o.y - (b.y - 12)) < 6) { botHurt(b, o.dmg || 9); o.life = 0; burst(o.x, o.y, oc, 6, 30); }
    if (walls.length && wallAt(o.x, o.y + 6, 0)) { o.life = 0; burst(o.x, o.y, oc, 4, 20); }
  }
  keepLive(orbs);
  for (const t of teles) { t.t -= fdt; if (t.t <= 0 && !t.lane) { shake(0.6); sfx('slam'); burst(t.x, t.y, '#3f74a8', 18, 80, 0.6); burst(t.x, t.y, '#7be08f', 8, 50); if (Math.hypot(P.x - t.x, (P.y - t.y) * 1.6) < t.r) wildHit(22, t.x, t.y); for (const b of bots) if (Math.hypot(b.x - t.x, (b.y - t.y) * 1.6) < t.r) botHurt(b, 22); } }
  teles = teles.filter(t => t.t > 0);
  for (const w of waves) { // shockwave rings: dash through them (the dash has i-frames)
    w.r += 105 * dt; w.life -= dt;
    const dP = Math.hypot(P.x - w.x, (P.y - w.y) * 1.5);
    if (!w.hitP && !P.dead && Math.abs(dP - w.r) < 5) { w.hitP = true; wildHit(14, w.x, w.y); }
    for (const b of bots) if (Math.abs(Math.hypot(b.x - w.x, (b.y - w.y) * 1.5) - w.r) < 4) botHurt(b, 12);
  }
  keepLive(waves);
  for (const f of flames) { if (!f.evt) f.life -= dt; if (!P.dead && !P.plate && Math.hypot(P.x - f.x, (P.y - f.y) * 1.5) < 7) wildHit(6, f.x, f.y, 'Burning ground'); if (Math.random() < 0.15) parts.push({ x: f.x + rand(-3, 3), y: f.y - 2, vx: rand(-3, 3), vy: -rand(12, 24), life: 0.5, max: 0.5, col: Math.random() < 0.5 ? '#ff6a2b' : '#ffb347', grav: 0, sz: 1 }); }
  keepLive(flames);
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.grav * dt; p.life -= dt; }
  keepLive(parts);
  keepLive(bolts,dt);
  for (const t of texts) { t.y -= dt * 18; t.life -= dt; t.pop = Math.max(0, t.pop - dt); } keepLive(texts);
  keepLive(slashes,dt);
  for (const s of shards) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 70 * dt; s.vx *= 0.985; s.rot += s.vr * dt; s.life -= dt; } keepLive(shards);
  keepLive(rings,dt);
  for (const r of ribbons) for (const q of r.pts) q.age += dt;
  ribbons = ribbons.filter(r => (P.art && P.art.rib === r) || r.pts.some(q => q.age < 0.3));
  if (callout && (callout.life -= dt) <= 0) callout = null;
  for(let i=pickupFX.length-1;i>=0;i--)if((pickupFX[i].age+=dt)>=.54)pickupFX.splice(i,1);
  for(let i=remains.length-1;i>=0;i--)if((remains[i].life-=dt)<=0)remains.splice(i,1);
  keepLive(decals,dt);
  world.resources.tick(dt, P);
  // weather
  const cold = world.tileAt(P.x, P.y) === SNOW;
  const wet = clock.rain && !cold;
  if (wet) {
    if (Math.random() < 0.5) { const x = cam.x + rand(-VW / 2, VW / 2), y = cam.y + rand(-VH / 2, VH / 2); if (!indoor) rings.push({ x, y, life: 0.3, max: 0.3, r: solidTile(world.tileAt(x, y)) ? 5 : 3, col: '#bcd8f0' }); } }

  trauma = Math.max(0, trauma - dt * 1.8); const kd = Math.exp(-dt * 18); kick.x *= kd; kick.y *= kd;
  flash = Math.max(0, flash - dt * 2.5);
  // camera with look-ahead
  const la = P.moving && !P.dead ? 1 : 0, k2 = 1 - Math.exp(-dt * 3);
  cam.lx += (Math.cos(P.angle) * 16 * la - cam.lx) * k2; cam.ly += (Math.sin(P.angle) * 22 * la - cam.ly) * k2;
  if (introT > 0 && boss) { introT -= dt; const k = 1 - Math.exp(-dt * 4), u = introT > 0.5 ? 0.8 : 0; cam.x += (P.x + (boss.x - P.x) * u - cam.x) * k; cam.y += (P.y - 10 + (boss.y - 24 - P.y) * u - cam.y) * k; }
  else { const k = 1 - Math.exp(-dt * 8); cam.x += (P.x + cam.lx - cam.x) * k; cam.y += (P.y - 10 + cam.ly - cam.y) * k; }
  net.tick(dt);
  if ((netT -= dt) <= 0) { netT = 0.1; net.post({ t: 'state', floor: FLOOR, name: P.name, x: Math.round(P.x), y: Math.round(P.y), face: P.face, moving: P.moving, atk: P.atkT > 0 || !!P.art, look: P.look, dead: P.dead, lvl: P.lvl, hp: Math.round(P.hp), maxHp: P.maxHp, title: inTale()?standing(P)?.name||'':P.stats.title || '' }); }
  if (performance.now() >= saveT) save();
  if ((featT -= dt) <= 0) { featT = 1; checkFeats(); checkQuest(); RELIC.sync(); }
}
let netT = 0;
const peerArt = new Map();

/* ---------- draw ---------- */
const gateOpen = () => FLOOR > 1 || !!P.cleared[1];
function openGate() { // a gate that leads both ways asks where you want to go
  let g = $('#gatebox'); if (!g) { g = document.createElement('div'); g.id = 'gatebox'; document.body.appendChild(g); g.addEventListener('click', e => { const b = e.target.closest('[data-f]'); g.classList.remove('open'); if (b && b.dataset.f) travel(+b.dataset.f); else sfx('ui'); }); }
  g.innerHTML = `<b>The Ascent Gate</b><small>Where to?</small>${Object.keys(FLOORS).map(Number).sort().filter(f => f !== FLOOR && (f === 1 || P.cleared[f - 1])).map(f => `<button data-f="${f}">${f > FLOOR ? '▲' : '▼'} Floor ${f} · ${FLOORS[f].name}</button>`).join('')}<button data-f="">Stay here</button>`;
  g.classList.add('open'); sfx('ui');
}
function trackRequest(id) {
  const next = P.stats.trackedQuest === id ? null : id;
  P.stats.trackedQuest = next;
  qtT = 0; questHtml = null; renderQuest(); sfx('ui');
  if(exploringEclipse())toast(!next?'Promise unpinned.':markOf()?'Promise pinned. Your map mark still leads the way.':'Following this promise.');
  else toast(!next?'Back to main objectives.':markOf()?'Tracking request. Your GPS pin takes priority.':'Tracking request.');
  save();
}
function questTarget() {
  if(inForestChapter()&&!run)return forestGoal();
  if(exploringEclipse()&&!run){
    const id=P.stats.trackedQuest;
    if(!id||!nq().on[id]||!roadOrders.includes(questById.get(id)))return null;
  }
  if(!exploringEclipse()&&P.stats.arriving&&FLOOR===1&&!nq().on.s1&&!nq().done.s1)return npcs.find(n=>n.id==='ilsa');
  if (run) return run.gates[run.i];
  const id = P.stats.trackedQuest;
  if (id && !nq().on[id]) delete P.stats.trackedQuest;
  else if (id) {
    const x = questById.get(id);
    if (x) {
      const next = pendingContact(x);
      if (next) return npcs.find(n => n.id === next) || world.objects.find(o => o.type === 'gate');
      const n = npcs.find(n => n.id === x.from);
      if (nqProg(x) >= x.n) return n || world.objects.find(o => o.type === 'gate');
      if (x.floor && FLOOR !== x.floor && (x.local || x.t === 'hunt' || x.t === 'trial')) return world.objects.find(o => o.type === 'gate');
      if (!n && x.t === 'boss') return world.objects.find(o => o.type === 'gate');
      if (x.t === 'trial') return world.trial;
      if (x.t === 'boss') return boss || world.objects.find(o=>o.type==='bell');
      if (x.t === 'hunt') {
        let target = null;
        for (const e of enemies) if (!e.dead && e.kind === x.key && (!target || dist(e,P)<dist(target,P))) target=e;
        return target || huntGround(x.key);
      }
      if ((x.t==='gather'||x.t==='deliver') && gatherTypes.includes(x.key)) {
        const now = performance.now();
        if (materialHint.world !== world || materialHint.id !== id || materialHint.until < now || materialHint.o?.down || materialHint.o?.gone)
          materialHint = { world, id, until:now+2200, o:nearestMaterial(x.key) };
        return materialHint.o;
      }
      // A task like building a bed has no destination. Never aim at an unrelated main quest.
      return null;
    }
  }
  const t = mainTarget(); if (t) return t;
  const now = storyNow(), g = now && npcs.find(n => n.id === now.from);
  return g && questState(now) !== 'busy' ? g : null;
}
function mainTarget() {
  const q = QUESTS[P.quest]; if (!q || !q.target) return null;
  if (q.target === 'bell') return world.objects.find(o => o.type === 'bell');
  if (q.target === 'gate') return world.objects.find(o => o.type === 'gate');
  if (q.target === 'car') { if (P.car) return null; let b = null, bd = 1e12; for (const o of world.objects) { if (o.type !== 'car' || o.gone || o.model === 'police' || o.model === 'ambulance' || o.model === 'firetruck') continue; const dx = o.x - P.x, dy = o.y - P.y, d = dx * dx + dy * dy; if (d < bd) { bd = d; b = o; } } return b; } /* the nearest parked car, not a rock */
  if (q.target === 'ember') { let b = null, bd = 1e9; for (const e of enemies) if (e.kind === 'ember') { const d = dist(e, P); if (d < bd) { bd = d; b = e; } } return b; }
  if (q.target === 'fire') { let b = null, bd = 1e9; for (const f of fires) { if (f.gone) continue; const d = dist(f, P); if (d < bd) { bd = d; b = f; } } return b; }
  if (q.target === 'hare' || q.target === 'slime') { let b = null, bd = 1e9; for (const e of enemies) if (e.kind === q.target) { const d = dist(e, P); if (d < bd) { bd = d; b = e; } } return b || huntGround(q.target); }
  let best = null, bd = 1e9;
  const R = q.target === 'ore' || q.target === 'cinder' ? 4000 : 260;
  for (const o of world.objects) {
    if (o.down || o.gone) continue;
    const ok = q.target === 'tree' ? o.type === 'tree' : q.target === 'rock' ? o.type === 'rock' && !o.ore : q.target === 'cinder' ? o.type === 'rock' && o.ore && o.basalt : o.type === 'rock' && o.ore && !o.basalt;
    if (!ok) continue; const d = Math.abs(o.x - P.x) + Math.abs(o.y - P.y); if (d < R && d < bd) { bd = d; best = o; }
  }
  return best;
}
let qtCache = null, qtT = 0, materialHint = {};
/* nothing to hunt in sight (they never come into town): lead the player to the nearest open ground where they do turn up */
let huntAt = null;
function huntGround(kind) {
  const h = huntAt; if (h && h.f === FLOOR && Math.hypot(P.x - h.px, P.y - h.py) < 10 * T && Math.hypot(P.x - h.x, P.y - h.y) > 9 * T) return h;
  const safeR = world.town ? world.town.r + 24 : 100, lim = N * T - 3 * T;
  for (let r = 11; r < 170; r += 4) for (let i = 0; i < 20; i++) {
    const a = i / 20 * 6.2832 + r, x = P.x + Math.cos(a) * r * T, y = P.y + Math.sin(a) * r * T; if (x < 3 * T || y < 3 * T || x > lim || y > lim) continue;
    if (!walkable(x, y) || Math.hypot(x - world.spawn.x, y - world.spawn.y) < safeR + 3 * T || nearWard(x,y,6) || inRoom(x, y) || wallAt(x, y, 10) || SITE.roadNear(x / T, y / T, 4)) continue;
    if (kind === 'hare') { const t = world.tileAt(x, y); if (t !== GRASS && t !== SNOW) continue; }
    return huntAt = { x, y, px: P.x, py: P.y, f: FLOOR, hunt: 1 };
  }
  return huntAt = null;
}

/* ---------- regions: each floor splits into a 4×4 grid of named lands. Walk into a new one for discovery XP; the map veils the rest ---------- */
const RG = 32, REGION_WORDS = {
  1: [['North ', 'Cedar ', 'Silver ', 'Maple ', 'Harbor ', 'Blue ', 'Pine ', 'Lantern '], ['Heights', 'Hills', 'Bay', 'Point', 'Park', 'Ridge', 'Shore', 'Woods']],
  2: [['Ember', 'Cinder', 'Soot', 'Charred', 'Kindle', 'Ash', 'Smoke', 'Brand'], ['grove', 'ridge', 'hollow', 'field', 'run', 'stand', 'barrow', 'scar']],
  3: [['Brine', 'Drowned', 'Tide', 'Kelp', 'Salt', 'Mist', 'Heron', 'Low'], ['marsh', 'flats', 'reed', 'shallows', 'mouth', 'bank', 'pool', 'strand']],
  4: [['Glass', 'Prism', 'Bright', 'Mirror', 'Shard', 'Clear', 'Facet', 'Sun'], ['reach', 'field', 'span', 'steps', 'garden', 'plain', 'spire', 'rise']],
  5: [['Last', 'Quiet', 'Iron', 'Gray', 'Rook', 'Margin', 'Lattice', 'Author'], ['stair', 'court', 'walk', 'deep', 'ward', 'gate', 'hall', 'edge']] };
function regions() {
  const cache=inTale()?'_forestRegions':'_reg';
  if(world[cache])return world[cache];
  const out = [], M = Math.ceil(N / RG), W = REGION_WORDS[FLOOR] || REGION_WORDS[1], used = new Set();
  for (let cy = 0; cy < M; cy++) for (let cx = 0; cx < M; cx++) {
    let land = 0; for (let j = cy * RG; j < Math.min(N,(cy + 1) * RG); j++) for (let i = cx * RG; i < Math.min(N,(cx + 1) * RG); i++) if (!solidTile(world.tiles[j * N + i])) land++;
    if (land < RG * RG * 0.12) continue;
    let h = (world.seed * 31 + cx * 7 + cy * 13 + FLOOR * 101) >>> 0, name;
    const C = FLOOR === 1 && world.town && world.town.city; // the city's squares are its districts
    if (C && Math.abs((cx + 0.5) * RG - C.si) < C.EXT + 8 && Math.abs((cy + 0.5) * RG - C.sj) < C.EXT + 8) { const D = inTale()?['Bell Court','Lanterngate','Blossom Close','Coopers’ Row','Watch Hill','The Horse Fair','Old Market','Harbor Gate','Riverside']:['Downtown', 'Neon Row', 'Sakura Park', 'Midtown', 'Tower Hill', 'Station Square', 'Old Market', 'Harbor Gate', 'Riverside']; name = Math.floor(C.si / RG) === cx && Math.floor(C.sj / RG) === cy ? D[0] : D.find(d => d !== D[0] && !used.has(d)) || (inTale()?'High Ward':'Uptown'); used.add(name); out.push({ k: cx + cy * M, cx, cy, name, city: true }); continue; }
    const cape = world.coast.find(q => Math.floor(q.i/RG)===cx && Math.floor(q.j/RG)===cy);
    if (cape) { out.push({k:cx+cy*M,cx,cy,name:cape.name}); continue; }
    const HM = FLOOR === 1 && world.town && (world.town.hamlets || []).find(q => Math.floor(q.i / RG) === cx && Math.floor(q.j / RG) === cy && !used.has(q.name)); if (HM) { used.add(HM.name); out.push({ k: cx + cy * M, cx, cy, name: HM.name, town: true }); continue; } // a square with a town in it takes the town's name
    let tries = 0; do { h = (h * 1103515245 + 12345) >>> 0; name = W[0][(h >>> 8) % 8] + W[1][(h >>> 16) % 8]; if (++tries > 24) name = ['North ', 'East ', 'South ', 'West ', 'Far ', 'Upper ', 'Lower ', 'Old '][(h >>> 24) % 8] + name; } while (used.has(name) && tries < 400); used.add(name); // a bigger island has more squares than word pairs: the later ones take a compass word
    out.push({ k: cx + cy * M, cx, cy, name: name[0] + name.slice(1) });
  }
  return (world[cache] = out);
}
const discList = () => { P.stats.coastAtlas=true; return ((P.stats.disc ||= {})[FLOOR] ||= []); };
let regT = 0, regAt = -1;
function checkRegion(dt) {
  if(onForestPath())return;
  if (G3.indoor || traveling || (regT -= dt) > 0) return; regT = 0.5;
  if (!P.dead && !P.pk) {
    const stops = (P.stats.coastStops ||= {});
    const site = world.coast.find(q=>Math.hypot(q.i+.5-P.x/T,q.j+.5-P.y/T)<10);
    if (site && !((stops[FLOOR] || 0) & (1<<site.id))) {
      stops[FLOOR] = (stops[FLOOR] || 0) | (1<<site.id);
      const total = stops[FLOOR].toString(2).split('1').length-1;
      gainXP(total===8 ? 200 : 25);
      sfx('attune'); banner((inTale()?'SHORE JOURNAL':'COAST LOG')+' · '+total+'/8',site.name.toUpperCase(),inTale()?coastLetters[site.id]:site.note,'level',inTale()?6200:4100);
      save();
    }
  }
  const M = Math.ceil(N / RG), k = clamp(Math.floor(P.x / T / RG), 0, M - 1) + clamp(Math.floor(P.y / T / RG), 0, M - 1) * M;
  if (FLOOR * 1000 + k === regAt) return; regAt = FLOOR * 1000 + k;
  const r = regions().find(r => r.k === k), list = discList(); if (!r || list.includes(k)) return;
  list.push(k); const all = regions().length;
  if (list.length === 1) return; // the land you arrive in is found for free
  gainXP(20 + FLOOR * 10); sfx('quest');
  banner(`DISCOVERED · ${list.length} / ${all}`, r.name.toUpperCase(), list.length === all ? `Every land on ${FLOORS[FLOOR].name} is on your map.` : `+${20 + FLOOR * 10} XP`, '', 2400);
  checkFeats(); save(); /* the banner announces it; no second line in the chat feed */
}

/* ---------- morning fog: soft banks that drift across the floor from dawn until mid-morning, thinner right around you ---------- */
function fogK() { return clock.mist||0; }

/* ---------- light, shadow, water, life ---------- */
const AMB = [[0, [50, 62, 128]], [0.025, [92, 86, 150]], [0.06, [255, 176, 160]], [0.11, [255, 236, 220]], [0.18, [255, 255, 255]],
  [0.44, [255, 255, 255]], [0.52, [255, 234, 194]], [0.58, [255, 184, 126]], [0.625, [210, 120, 122]], [0.66, [96, 82, 150]], [0.69, [50, 62, 128]], [1, [50, 62, 128]]];
function ambient() {
  const t=solarTime(clock.t,clock.lightSeason); let k = 1; while (k < AMB.length - 1 && AMB[k][0] < t) k++;
  const [t0, a] = AMB[k - 1], [t1, b] = AMB[k], u = clamp((t - t0) / (t1 - t0 || 1), 0, 1);
  let c = a.map((v, i) => v + (b[i] - v) * u);
  if (clock.intensity > .001) { const clear = c; const g = (c[0] + c[1] + c[2]) / 3; c = [c[0] * 0.55 + g * 0.36, c[1] * 0.55 + g * 0.4, c[2] * 0.55 + g * 0.46]; if (clock.storm) c = [c[0] * 0.72, c[1] * 0.72, c[2] * 0.8]; c = clear.map((v,i)=>v+(c[i]-v)*clock.intensity); }
  if (clock.blizzard) { const g = (c[0] + c[1] + c[2]) / 3; c = [c[0] * 0.5 + g * 0.42, c[1] * 0.5 + g * 0.47, c[2] * 0.5 + g * 0.55]; }
  if (FLOOR === 2) { const n = clamp((560 - (c[0] + c[1] + c[2])) / 300, 0, 1); c = [Math.min(255, c[0] * 1.0 + 26 * n), c[1] * 0.85, c[2] * 0.74]; } // a smoky, ember-lit haze
  if (boss) c = boss.kind === 'stag' ? [c[0] * 0.95, c[1] * 0.8, c[2] * 0.72] : [c[0] * 0.8, c[1] * 0.92, c[2] * 0.86];
  return c;
}
function stepMark(e) { // footprints in snow and sand
  if (e.fx === undefined) { e.fx = e.x; e.fy = e.y; }
  if (Math.hypot(e.x - e.fx, e.y - e.fy) < 6) return;
  e.fx = e.x; e.fy = e.y; const t = world.tileAt(e.x, e.y); if (t !== SNOW && t !== SHORE) return;
  e.side = -(e.side || 1); const side = e.face === 'left' || e.face === 'right';
  decals.push({ kind: 'foot', x: e.x + (side ? 0 : e.side * 1.5), y: e.y + (side ? e.side : 0), life: 22, snow: t === SNOW, side });
  if (decals.length > 260) decals.shift();
}
function updateCritters(dt) {
  const count = k => { let n = 0; for (const c of critters) if (c.kind === k) n++; return n; };
  const spot = () => { const x = P.x + rand(-VW / 2, VW / 2), y = P.y + rand(-VH / 2, VH / 2); return [x, y, world.tileAt(x, y)]; };
  if (clock.night && count('fly') < 18 && Math.random() < dt * 8) { const [x, y, t] = spot(); if ((t === GRASS || t === FOREST) && !clock.blizzard) critters.push({ kind: 'fly', x, y, h: rand(3, 12), t: rand(0, 9), life: rand(8, 16), glow: 0 }); }
  if (!clock.night && !clock.blizzard && clock.t > 0.08 && count('bfly') < 4 && Math.random() < dt * 0.7) { const [x, y, t] = spot(); if (t === GRASS) critters.push({ kind: 'bfly', x, y, h: 8, t: rand(0, 9), life: rand(12, 24), vx: rand(-10, 10), vy: rand(-8, 8), col: pick(['#f2e6a0', '#f4b6c8', '#b9d4ff', '#ffffff']) }); }
  if ((flockT -= dt) <= 0) {
    flockT = rand(22, 45);
    if (!clock.night) { const dir = Math.random() < 0.5 ? 1 : -1, y0 = P.y + rand(-VH / 3, VH / 4), n = 3 + (Math.random() * 4 | 0);
      for (let k = 0; k < n; k++) critters.push({ kind: 'bird', x: P.x - dir * (VW / 2 + 30 + k * 7), y: y0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 6, h: 50 + rand(-6, 6), vx: dir * rand(44, 50), t: rand(0, 3), life: 14 }); }
  }
  for (const c of critters) {
    c.t += dt; c.life -= dt;
    if (c.kind === 'fly') { c.x += Math.sin(c.t * 0.9 + c.h) * 9 * dt; c.y += Math.cos(c.t * 0.7 + c.h) * 7 * dt; c.glow = Math.max(0, Math.sin(c.t * 2.4 + c.h * 3)) * Math.min(1, c.life / 2); if (!clock.night) c.life = Math.min(c.life, 1); }
    else if (c.kind === 'bfly') { c.vx = clamp(c.vx + rand(-50, 50) * dt, -16, 16); c.vy = clamp(c.vy + rand(-50, 50) * dt, -12, 12); c.x += c.vx * dt; c.y += c.vy * dt; c.h = 9 + Math.sin(c.t * 2.5) * 3; if (clock.night) c.life = 0; }
    else c.x += c.vx * dt;
  }
  critters = critters.filter(c => c.life > 0 && Math.abs(c.x - P.x) < 420 && Math.abs(c.y - P.y) < 520);
}

// Titles belong to local roles. Never infer authority from a peer's display name.
const householdTitles=new Map([['Elias','Forest Keeper'],['Sen','Examiner'],['Elena','Healer']]);
function localRole(e){
  if(e.npc){
    const office=P.stats.lostForest?.college&&termCast.get(e.id)?.role;
    return (exploringEclipse()&&roadTraders[e.id]?.role)||(office&&office.split(' · ').pop())||
      (inTale()&&roadTraders[e.id]?.role)||e.role;
  }
  if(e.look?.relation)return householdTitles.get(e.name);
  return !inTale()?e.who?.role:'';
}
const occupiedTags=[];
function tagBlocked(l,r,top,y){
  if(l<3*DPR||r>ui.width-3*DPR||top<22*DPR||y>ui.height-30*DPR||
    hudZone(l,top)||hudZone(r,top))return true;
  const W=ui.width,H=ui.height;
  if(r>W-124*DPR&&y>H-224*DPR||l<132*DPR&&y>H-164*DPR||
     r>W-214*DPR&&y>H-104*DPR)return true;
  for(let i=0;i<occupiedTags.length;i+=4){
    if(l<occupiedTags[i+1]&&r>occupiedTags[i]&&top<occupiedTags[i+3]&&y>occupiedTags[i+2])return true;
  }
  return false;
}
function drawPeople(){
  const nearby=r3.nearPeople;
  if(!nearby?.length)return;
  const tale=inTale();
  const W=ui.width,H=ui.height,D=DPR;
  nearby.sort((a,b)=>a.range-b.range);
  ux.save();
  ux.strokeStyle='#120e13';ux.lineWidth=3*D;
  for(const c of nearby){
    const e=c.actor;
    if(e.sayT>0||!r3.projectHead(c))continue;
    const peer=e.id!=null&&net.peers.get(e.id)===e;
    if(!e.name&&!e.who&&CV&&e.cross!==undefined){
      const index=r3.walkers().indexOf(e);
      if(index>=0)CV.person(e,index);
    }
    const name=peer?(peerParty.has(e.id)?'★ ':'')+(e.name||'Wanderer'):
      e.bot&&tale?roadCompany[e.name]?.[0]||'Traveler':
      (e.party?'★ ':'')+(e.name||e.who?.name||(e.ham?'Villager':'Traveler'));
    const role=peer?String(e.title||'').slice(0,24):localRole(e);
    if(c.tagName!==name||c.tagRole!==role||c.tagDpr!==D){
      c.tagName=name;c.tagRole=role;c.tagDpr=D;
      c.senior=!peer&&officeRank(role)>0;
      c.subtitle=role?(c.senior?'✦ ':'')+role.toUpperCase():'';
      ux.font='bold '+13*D+'px Georgia,serif';
      let w=ux.measureText(name).width;
      if(role){ux.font='600 '+10*D+'px Georgia,serif';w=Math.max(w,ux.measureText(c.subtitle).width)}
      c.half=Math.min(75*D,w/2)+5*D;
    }
    const ax=c.tx*W,ay=c.ty*H,h=(role?30:17)*D;
    let x=ax,y=ay-4*D;
    ux.globalAlpha=Math.min(1,(4-c.range)/.85);
    if(tagBlocked(x-c.half,x+c.half,y-h,y)){
      // The quest card can cover the space above a seated speaker.
      const side=ax<W/2?1:-1;
      x+=side*(c.half+23*D);y+=h+18*D;
      if(tagBlocked(x-c.half,x+c.half,y-h,y)||y>H*.72)continue;
      ux.beginPath();ux.moveTo(ax+side*9*D,ay+6*D);ux.lineTo(x-side*c.half,y-h/2);
      ux.lineWidth=D;ux.strokeStyle=c.senior?'#ffce78':'#fff4df';ux.stroke();
      ux.lineWidth=3*D;ux.strokeStyle='#120e13';
    }
    occupiedTags.push(x-c.half,x+c.half,y-h,y+3*D,ax-14*D,ax+14*D,ay,ay+44*D);
    ux.font='bold '+13*D+'px Georgia,serif';
    ux.fillStyle=c.senior?'#ffe4a3':peer?'#bff3e6':'#fff4df';
    ux.strokeText(name,x,y,150*D);ux.fillText(name,x,y,150*D);
    if(role){
      ux.font='600 '+10*D+'px Georgia,serif';
      ux.fillStyle=c.senior?'#ffce78':'#c1dfd9';
      ux.strokeText(c.subtitle,x,y-16*D,150*D);ux.fillText(c.subtitle,x,y-16*D,150*D);
    }
  }
  ux.restore();
}
function draw() {
  if(paused && document.getElementById("archiveRun"))return;
  const tr = trauma * trauma * 6;
  const sx = tr ? rand(-tr, tr) + kick.x : kick.x, sy = tr ? rand(-tr, tr) + kick.y : kick.y;
  const ox = Math.round(cam.x - VW / 2 + sx), oy = Math.round(cam.y - VH / 2 + sy); viewO.x = ox; viewO.y = oy;
  if (!r3) return; // the 3D view is still loading
  const inView = r3.inView;
  { shakeNow[0] = sx; shakeNow[1] = sy; r3.render(); if (r3.inCave && !caveSeen) { caveSeen = true; toast('You step into a cave. Crystals light the dark, and ore runs through the rock.', 3200); } else if (!r3.inCave && caveSeen && (caveOut = (caveOut || 0) + 1) > 600) { caveSeen = false; caveOut = 0; } }

  // crisp text layer
  ux.clearRect(0, 0, ui.width, ui.height);
  const sc = S * DPR, toS = r3.toS;
  if (r3) { if (flash > 0) { ux.fillStyle = `rgba(220,240,255,${flash * (SET.calm ? 0.15 : 0.5)})`; ux.fillRect(0, 0, ui.width, ui.height); } if (P.hurtFlash > 0) { ux.fillStyle = `rgba(255,40,60,${P.hurtFlash * (SET.calm ? 0.12 : 0.35)})`; ux.fillRect(0, 0, ui.width, ui.height); } }
  ux.textAlign = 'center'; ux.textBaseline = 'bottom'; ux.lineJoin = 'round';
  const label = (x, y, txt, col, size = 11, stroke = '#0b1020') => { if (hudZone(x, y)) return; ux.font = `800 ${size * DPR}px ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif`; ux.lineWidth = 3 * DPR; ux.strokeStyle = stroke; ux.strokeText(txt, x, y); ux.fillStyle = col; ux.fillText(txt, x, y); };
  occupiedTags.length=0;
  if (run) { // the gates: the next one bright and pulsing, the rest faint, numbered
    for (let i = run.gates.length - 1; i >= run.i; i--) { const g = run.gates[i], [x, y] = toS(g.x, g.y), nx = i === run.i, pu = nx ? 1 + Math.sin(time * 8) * 0.08 : 1;
      ux.globalAlpha = nx ? 1 : 0.4; ux.lineWidth = (nx ? 3 : 2) * DPR; ux.strokeStyle = nx ? '#48f5d6' : '#cfe0f2';
      ux.beginPath(); ux.ellipse(x, y, 14 * sc * pu, 6 * sc * pu, 0, 0, Math.PI * 2); ux.stroke();
      if (nx) { const gr = ux.createLinearGradient(0, y - 40 * sc, 0, y); gr.addColorStop(0, 'rgba(255,210,58,0)'); gr.addColorStop(1, 'rgba(255,210,58,.35)'); ux.fillStyle = gr; ux.fillRect(x - 12 * sc, y - 40 * sc, 24 * sc, 40 * sc); }
      label(x, y - 8 * sc, String(i + 1), nx ? '#48f5d6' : '#cfe0f2', nx ? 13 : 10); ux.globalAlpha = 1; }
    label(ui.width / 2, ui.height * 0.2, `🏁 ELK RUN · GATE ${run.i + 1}/${run.gates.length} · ${(time - run.t0).toFixed(1)}s${P.stats.runBest ? ' · BEST ' + P.stats.runBest + 's' : ''}`, '#48f5d6', 14);
  }
  const tagsOn=started&&!paused&&!photoOn&&!cine&&!P.dead&&!boss&&!bannerOn;
  if(tagsOn&&r3.nearPeople?.length&&!busyUi())drawPeople();
  if(tagsOn&&r3.petTags){
    for(const kind of petKinds){
      const e=r3.petTags[kind],pet=P.stats.trailBonds?.[kind];
      if(!e||!pet?.adopted||pet.hideTag)continue;
      const [x,y,depth]=toS(e.pose.x*T,e.pose.z*T,e.sleep?8:kind==='dog'?13:9);
      if(!depth||depth>11||x<28*DPR||x>ui.width-28*DPR||y>ui.height-26*DPR)continue;
      const name=pet.name||(kind==='cat'?'Cat':'Hound');
      const width=Math.min(110*DPR,2*Math.min(x,ui.width-x)-8*DPR);
      const tag=(e.sleep?'☾ ':'')+name;
      ux.font='600 '+12*DPR+'px Georgia,serif';
      if(e.tagText!==tag||e.tagDpr!==DPR){
        e.tagText=tag;e.tagDpr=DPR;e.tagWidth=ux.measureText(tag).width;
      }
      const half=Math.min(width,e.tagWidth)/2+6*DPR;
      let line=y;
      if(tagBlocked(x-half,x+half,line-17*DPR,line))
        line=toS(e.pose.x*T,e.pose.z*T,0)[1]+17*DPR;
      if(tagBlocked(x-half,x+half,line-17*DPR,line))continue;
      ux.lineWidth=3*DPR;ux.strokeStyle='#1c1518';ux.fillStyle='#ffebc9';
      ux.strokeText(tag,x,line,width);ux.fillText(tag,x,line,width);
      occupiedTags.push(x-half,x+half,line-17*DPR,line+3*DPR);
    }
  }
  if (pet && (P.stats.petNames || {})[pet.kind]) { const [x, y] = toS(pet.x, pet.y, 16); label(x, y, petName(pet.kind), '#cfe0f2', 9); }
  if(started)drawLoot(ux,toS,inView);
  const seen3 = e => { const c = r3 && r3.chars && r3.chars.get(e); return !r3?.chars || !!c?.ch.root.visible; }; /* no name floating over someone whose body is not on screen yet */
  if (started && !photoOn && !cine && !P.dead && !boss && !duel && !busyUi() && !bannerOn && (!P.car || P.car.hornTime>0) && !(P.sayT > 0))
    drawThoughts({ P, T, ux, DPR, occupiedTags, npcs, walkers: r3?.walkers?.(), seen3, inView, toS, hudZone, time, clock, wanted: WANTED.stars });
  if (started) for (const b of bots) if ((b.sayT>0||duel?.bot===b) && inView(b.x, b.y) && seen3(b)) { const [x, y] = toS(b.x, b.y, 22); if (duel && duel.bot === b) { const w = 30 * DPR, h = 3 * DPR, by = y + 4 * DPR; ux.fillStyle = '#0a1220'; ux.fillRect(x - w / 2 - DPR, by - DPR, w + 2 * DPR, h + 2 * DPR); ux.fillStyle = '#48f5d6'; ux.fillRect(x - w / 2, by, w * Math.max(0, duel.hp / duel.max), h); } if (b.sayT > 0) bubble(x, y - 13 * DPR, b.say); }
  for (const [, p] of net.peers) { if (!(p.sayT>0) || !inView(p.rx, p.ry)) continue; const [x, y] = toS(p.rx, p.ry, 22); bubble(x, y - 13 * DPR, p.say); }
  if (!P.dead) { const [x, y] = toS(P.x, P.y, 22); if (!r3) label(x, y, (P.name || 'You') + (P.stats.title ? ' · ' + P.stats.title : ''), '#92f9e7', 10); // in 3D you are the one in the middle: no name tag needed
    if (P.sayT > 0) bubble(x, y - 13 * DPR, P.say);
    if (P.fp !== undefined && P.fp < 99.5) { const [sx3, sy3] = toS(P.x, P.y, 4), cx3 = sx3 + 30 * DPR, cy3 = sy3 - 26 * DPR; /* focus: a blue ring inside the stamina ring */
      ux.lineWidth = 2.4 * DPR; ux.lineCap = 'round'; ux.strokeStyle = 'rgba(10,14,28,.5)'; ux.beginPath(); ux.arc(cx3, cy3, 5 * DPR, 0, 7); ux.stroke(); ux.strokeStyle = '#7ab8ff'; ux.beginPath(); ux.arc(cx3, cy3, 5 * DPR, -Math.PI / 2, -Math.PI / 2 + Math.max(0, P.fp / 100) * Math.PI * 2); ux.stroke(); ux.lineCap = 'butt'; }
    if (P.stam !== undefined && P.stam < 99.5) { const [sx2, sy2] = toS(P.x, P.y, 4), R = 9 * DPR, cx = sx2 + 30 * DPR, cy = sy2 - 26 * DPR, k = Math.max(0, P.stam / 100); // the stamina ring, Genshin style
      ux.lineWidth = 3.2 * DPR; ux.lineCap = 'round'; ux.strokeStyle = 'rgba(10,14,28,.55)'; ux.beginPath(); ux.arc(cx, cy, R, 0, 7); ux.stroke();
      ux.strokeStyle = k < 0.25 ? (Math.sin(time * 16) > 0 ? '#ff5a7a' : '#ff9aae') : '#5fe0c8'; ux.beginPath(); ux.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ux.stroke(); ux.lineCap = 'butt'; } }
  for (const w of [P, ...bots, ...net.peers.values()]) if (w.emoT > 0) { const q = whoPos(w), [x, y] = toS(q.x, q.y, 24), k = 1 - w.emoT / 2.4; ux.font = `${20 * DPR}px serif`; ux.globalAlpha = Math.min(1, w.emoT * 2.5); ux.fillStyle = '#fff'; ux.fillText(EMOTES[w.emo] || '', x + Math.sin(k * 9) * 3 * DPR, y - (14 + k * 16 + (w.sayT > 0 ? 18 : 0)) * DPR); ux.globalAlpha = 1; } // emotes float up over heads
  if(kitPlan && !r3)kitHint();
  if (buildOn && !P.dead && buildWhy) { const t = buildTile(), [x, y] = toS(t.x, t.y, 26); if (buildWhy.trim()) label(x, y, buildWhy, '#ff8a8a', 10); } // why the piece will not go there
  // floating HP bars over nearby foes, and a cursor over the one you are fighting
  let tg = P.art && P.art.tgt && !P.art.tgt.boss && !P.art.tgt.dead ? P.art.tgt : P.target && !P.target.dead ? P.target : null;
  if (!tg && started) { let bd = 56; for (const e of enemies) { if (e.dead || e.fade < 0.3) continue; const d = dist(e, P); if (d < bd) { bd = d; tg = e; } } }
  for (const e of enemies) {
    if (e.dead || e.fade < 0.3 || dist(e, P) > 125 || e.wb || e.hunter) continue;
    const K = KIND[e.kind], r = Math.max(0, e.hp / e.max);
    if (e.kind === 'hare' && r >= 1 && e !== tg) continue;
    const bob = e.kind === 'shade' ? Math.round(Math.sin(e.t * 3) * 2) : 0;
    let [x, y] = toS(e.x, e.y, K.top * (e.rare ? 1.4 : 1) + 3 - bob), w = (e.rare ? 36 : 24) * DPR, h = 3 * DPR;
    // Drop the readout below the creature when it would cover portrait controls.
    if(ux.canvas.width<ux.canvas.height&&y<ux.canvas.height*.25){
      [x,y]=toS(e.x,e.y,0);
      y+=26*DPR;
    }
    ux.globalAlpha = Math.min(1, e.fade);
    ux.fillStyle = 'rgba(5,10,24,.85)'; ux.fillRect(x - w / 2 - DPR, y - h - DPR, w + 2 * DPR, h + 2 * DPR);
    ux.fillStyle = r > 0.5 ? '#5fe08a' : r > 0.25 ? '#48f5d6' : '#ff5a5a'; ux.fillRect(x - w / 2, y - h, w * r, h);
    ux.fillStyle = 'rgba(255,255,255,.35)'; ux.fillRect(x - w / 2, y - h, w * r, DPR);
    if (e.shield) { const k = Math.max(0, e.shield.hp / e.shield.max), sy = y + 2 * DPR; ux.fillStyle = 'rgba(5,10,24,.85)'; ux.fillRect(x - w / 2 - DPR, sy - DPR, w + 2 * DPR, h + 2 * DPR); ux.fillStyle = EL[e.shield.el].col; ux.fillRect(x - w / 2, sy, w * k, h); } // the shield's own meter under the health bar
    if (e.rare && e !== tg) label(x, y - h - 2 * DPR, '★ ' + e.rare, '#48f5d6', 10);
    if (e === tg && !e.hunter) {
      label(x, y - h - 2 * DPR, e.rare ? '★ ' + e.rare + ' · Lv ' + eLvl(e) : 'Lv ' + eLvl(e) + ' ' + (e.shield ? EL[e.shield.el].name + '-shielded ' : '') + kName(e), e.rare ? '#48f5d6' : e.kind === 'hare' ? '#92f9e7' : '#ffb0b8', e.rare ? 10 : 9);
      const cy = y - h - 17 * DPR + Math.sin(time * 5) * 2 * DPR, s2 = 5 * DPR;
      ux.beginPath(); ux.moveTo(x - s2, cy - s2); ux.lineTo(x + s2, cy - s2); ux.lineTo(x, cy + s2 * 0.7); ux.closePath();
      ux.lineWidth = 2 * DPR; ux.strokeStyle = '#0b1020'; ux.stroke(); ux.fillStyle = e.kind === 'hare' ? '#48f5d6' : '#ff4a5a'; ux.fill();
      ux.fillStyle = 'rgba(255,255,255,.6)'; ux.fillRect(x - s2 * 0.5, cy - s2 + DPR, s2 * 0.6, DPR);
    }
    ux.globalAlpha = 1;
  }
  if(!exploringEclipse())for(const L of RELAY.signs){const [x,y]=toS(L.x,L.y,L.h);label(x,y,L.text,L.col,10);}
  for (const L of STREET.labels()) { const [x, y] = toS(L.x, L.y, L.h + Math.sin(time * 5) * 1.5); label(x, y, L.text, L.col, 10); }
  if (callout && !P.dead) { // the sword art's name, called out over your head
    const u = 1 - callout.life / callout.max, [x, y] = toS(P.x, P.y, 30), sz = 13 * (u < 0.1 ? 1 + (0.1 - u) * 5 : 1);
    ux.globalAlpha = Math.min(1, callout.life * 3);
    ux.font = `800 ${sz * DPR}px ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif`; const tw = ux.measureText(callout.text).width, k = Math.min(1, u * 6);
    ux.fillStyle = callout.col; ux.fillRect(x - (tw / 2 + 8 * DPR) * k, y + DPR, (tw + 16 * DPR) * k, 2 * DPR);
    ux.shadowColor = callout.col; ux.shadowBlur = 10 * DPR; label(x, y, callout.text, '#ffffff', sz, callout.col === '#ffb347' ? '#5a3010' : '#0b1a3a'); ux.shadowBlur = 0;
    ux.globalAlpha = 1;
  }
  for (const w of walls) if (w.piece === 'sign' && w.text && !w.gone && Math.hypot(w.x - P.x, w.y - P.y) < 70) { const [x, y] = toS(w.x, w.y, Math.hypot(w.x - P.x, w.y - P.y) < 24 ? 50 : 24); label(x, y, w.text, '#bbfbf0', 10); } // signs speak when you come close
  for (const f of fires) if (!f.gone && Math.hypot(f.x - P.x, f.y - P.y) < 60) { // fuel gauge over nearby fires
    const [x, y] = toS(f.x, f.y, 14), w = 22 * DPR, h = 3 * DPR;
    ux.fillStyle = '#0b1020'; ux.fillRect(x - w / 2 - DPR, y - h - DPR, w + 2 * DPR, h + 2 * DPR);
    ux.fillStyle = f.fuel > 30 ? '#ffb347' : '#ff5a3a'; ux.fillRect(x - w / 2, y - h, w * f.fuel / 100, h);
  }
  const ua = useAction();
  if (ua.k === 'Ring') { const [x, y] = toS(ua.bell.x, ua.bell.y, 26); label(x, y, 'Ring the bell (Use)', '#7be08f', 10); }
  for (const t of texts) { const [x, y] = toS(t.x, t.y + 14, 14); ux.globalAlpha = Math.min(1, t.life * 2); label(x, y, t.text, t.col, (t.big ? (t.text[0] === 'C' ? 17 : 14) : 11) * (1 + t.pop * 3)); ux.globalAlpha = 1; }
  // Draw the overlay only for destinations explicitly pinned on the map.
  // Indoor scenes are stored offshore. Never pick a nearest world
  // target from there. Refresh it at the actual door before routing.
  if (!ROOM.inside && !HOME.inside && (qtT -= 1 / 60) <= 0) { qtT = 0.5; qtCache = questTarget(); }
  const pin = inForestChapter()?null:markOf(), qt = pin && { x:pin.x*T, y:pin.y*T };
  const arrowColor = '#52ffea';
  if (qt && started && !G3.inspect && !G3.indoor && !P.dead && !(qt.down || qt.gone || qt.dead)) {
    const [x, y, depth] = toS(qt.x, qt.y, qt.type === 'tree' ? 32 : qt.type === 'bell' ? 30 : 16);
    const W = ui.width, H = ui.height, m = 44 * DPR;
    if (depth > 0 && x > m && x < W - m && y > m * 2 && y < H - m * 3) { const b = Math.sin(time * 6) * 3 * DPR; label(x, y + b, '▼', arrowColor, 16); }
    else {
      // Use the next few metres of the route, even when the destination is behind the camera.
      const path = MAP.route, next = path?.[Math.min(P.car ? 6 : 3, path.length-1)];
      const dx = (next ? next[0]*T : qt.x) - P.x, dz = (next ? next[1]*T : qt.y) - P.y;
      const yaw = r3.cam.yaw, c = Math.cos(yaw), sn = Math.sin(yaw);
      const a = Math.atan2(dx*sn + dz*c, dx*c - dz*sn);
      const ex = W/2 + Math.cos(a)*Math.min(W*0.26,112*DPR);
      const ey = H*0.46 + Math.sin(a)*Math.min(H*0.15,84*DPR);
      ux.save(); ux.translate(ex, ey); ux.rotate(a);
      ux.fillStyle = 'rgba(9,18,34,.78)'; ux.beginPath(); ux.arc(0,0,16*DPR,0,Math.PI*2); ux.fill();
      ux.fillStyle = arrowColor; ux.strokeStyle = '#0b1020'; ux.lineWidth = 3 * DPR;
      ux.beginPath(); ux.moveTo(12 * DPR, 0); ux.lineTo(-6 * DPR, -8 * DPR); ux.lineTo(-6 * DPR, 8 * DPR); ux.closePath(); ux.stroke(); ux.fill(); ux.restore();
    }
  }
  if (trial) { const D = trialDef(), s = Math.floor(time - trial.start); label(ui.width / 2, ui.height * 0.345, `${D.name.toUpperCase()} · WAVE ${Math.min(D.waves.length + 1, Math.max(1, trial.wave))}/${D.waves.length + 1} · ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, FLOOR === 2 ? '#ffb347' : '#d9c2ff', 12); }
  if (clock.hollowAt && !boss) { const s = Math.max(0, Math.ceil(clock.hollowAt - time)), wait = warded() || nearWard(P.x,P.y,5); label(ui.width / 2, ui.height * 0.3 + Math.sin(time * 5) * 3 * DPR, wait ? `▲ ${FLOORS[FLOOR].boss.toUpperCase()} WAITS OUTSIDE ▲` : `▲ ${FLOORS[FLOOR].boss.toUpperCase()} APPROACHES · ${s}s ▲`, FLOOR === 2 ? '#ffb347' : '#7be08f', 12); }
}
// the corners the HUD owns on a phone: the status block top left, the minimap and party column down the right. World
// labels and speech bubbles that would land there are skipped, so names never sit on top of the portraits.
const hudZone = (x, y) => { if (!started || photoOn) return false; const cw = ui.width / DPR, lx = x / DPR, ly = y / DPR; const ch = ui.height / DPR; return cw < 700 && ((lx > cw - 96 && ly < 362) || (lx < 216 && ly < 170) || (bannerOn && ly > ch * 0.25 && ly < ch * 0.385)); };
function bubble(x, y, txt) {
  if (hudZone(x, y)) return;
  ux.font = `600 ${10 * DPR}px ui-rounded, "SF Pro Rounded", Nunito, system-ui, sans-serif`;
  const w = ux.measureText(txt).width + 12 * DPR, h = 16 * DPR; x = clamp(x, w / 2 + 4 * DPR, ui.width - w / 2 - 4 * DPR); // keep the whole bubble on the screen
  ux.fillStyle = 'rgba(244,247,251,.95)'; ux.fillRect(x - w / 2, y - h, w, h); ux.fillRect(x - 2 * DPR, y, 4 * DPR, 3 * DPR);
  ux.fillStyle = '#141a2a'; ux.textBaseline = 'middle'; ux.fillText(txt, x, y - h / 2 + DPR); ux.textBaseline = 'bottom';
}

/* ---------- HUD ---------- */
const mini = $('#mini'), mx = mini.getContext('2d');
// HUD and driving class changes invalidate layout immediately before the
// minimap paints. Pick up size changes after layout instead of forcing it
// synchronously every frame. Keep the last visible size while menus cover it.
let miniWidth = 0;
if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(([entry]) => {
    const width = Math.round(entry.contentRect.width);
    if (width > 0) miniWidth = width;
  }).observe(mini);
}
// Avoid rebuilding unchanged labels four times a second. Store the source
// markup, since WebKit normalizes inline styles when reading innerHTML back.
function hudMarkup(el,html){
  if(el._hudSource===html)return;
  el.innerHTML=html;
  el._hudSource=html;
}
function hudText(el,value){
  const text=String(value);
  if(el.textContent!==text)el.textContent=text;
}
const shoreWeights=Array.from({length:225},(_,i)=>1/(1+Math.hypot(i%15-7,Math.floor(i/15)-7)*.6));
let hudT = 0, lastUse = '', partyHtml = '';
const artBtns = [...document.querySelectorAll('#btns .art')];
let questHtml = '';
/* the journal: a paper book that opens over the world. The story so far, what to do next, and pages you write yourself */
const ACT_NAMES = ['', 'Act I · Waking in Aozora', 'Act II · Ashfall', 'Act III · The Quiet Floors', 'Act IV · The Error', 'Act V · The Gate That Opens Inward'];
let jTab = 'story', jNoteOpen = null, jNew = null;
const giverOf = q => { const f = +Object.keys(NPC_DEFS).find(f => NPC_DEFS[f].some(d => d.id === q.from)); return { f, name: NPC_DEFS[f].find(d => d.id === q.from).name }; };
function jlog(text, kind = '') { const l = (P.stats.log ||= []); l.push({ d: clock.day, f: FLOOR, t: text, k: kind }); if (l.length > 90) l.splice(0, l.length - 90); phoneBadge('msg', true); }
function openJournal(tab, fresh) { if (!started || P.dead) return; if (tab) jTab = tab; jNew = fresh || null; toggleBag(false); toggleMap(false); closeTalk(); closeJobs(); $('#journal').classList.add('open'); $('#journal').classList.toggle('pop', !!fresh); paused = true; document.body.classList.add('menu-open'); phoneBadge('msg', false); sfx(fresh ? 'page' : 'book'); renderJournal(); }
function closeJournal() { const j = $('#journal'); if (!j.classList.contains('open')) return; j.classList.remove('open'); jNew = null; paused = overlayOpen(); document.body.classList.toggle('menu-open', paused); save(); }
const jesc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function meetButton(id) {
  return npcs.some(n=>n.id===id) ? `<button class="meet" data-meet="${id}">${exploringEclipse()?'Mark trail':'GPS'}</button>` : '';
}
function shorePages(){
  const seen=P.stats.coastStops?.[1];
  if(!seen||FLOOR!==1)return '';
  const pages=world.coast.filter(q=>seen&(1<<q.id));
  return `<details class="jentry"><summary>My walks along the shore · ${pages.length} / ${world.coast.length}</summary>`+
    pages.map(q=>`<h3>${jesc(q.name)}</h3><p>${jesc(coastLetters[q.id]||q.note)}</p>`).join('')+'</details>';
}
function roadsidePages(){
  const heard=roadOrders.filter(q=>P.stats.roadVoices?.[q.from]);
  const notes=shorePages()+birdNotes(P.stats.lostForest||{}).map(([name,line])=>
    `<article class="jentry"><h3>${name}</h3><p>${line}</p></article>`).join('');
  if(!heard.length)return notes;
  return notes+`<h4 class="jsec">Elias, as they remember him · ${heard.length} / ${roadOrders.length}</h4>`+heard.map(({from})=>{
    const [title,line]=roadMemory(from);
    return `<article class="jentry"><small>${jesc(cast.get(from).name)}</small><h3>${jesc(title)}</h3><p>“${jesc(line)}”</p></article>`;
  }).join('');
}
function markStoryRoad(){
  if(!exploringEclipse()||FLOOR!==1)return;
  const spot=P.stats.lostForest.storyPlace||{x:440.5*T,y:203*T};
  fieldRoute(spot,spot.label||'Lost Forest cottage','storyRoad');
}
const J_PAGES = {
  story() {
    if(onForestPath())return weatherNote()+forestJournal()+roadsidePages();
    if(exploringEclipse()){
      const f=P.stats.lostForest, goal=objective(f);
      const place=f.storyPlace?.label||'the Lost Forest cottage';
      return weatherNote()+'<article class="jnow"><small>Eclipse · '+jesc(ageLabel(f))+'</small><h3>'+jesc(goal.title)+'</h3><p class="jq">'+jesc(goal.hint)+'</p><p>When you’re ready, return to '+jesc(place)+' and choose Resume story.</p>'+(FLOOR===1?'<button class="recipeLink" data-story-road>Mark the way back ›</button>':'')+'</article>'+roadsidePages()+memories(f)+keeperNotes(f);
    }
    const now = storyNow(), done = STORY.filter(q => nq().done[q.id]);
    let h = weatherNote();
    if (now) { const g = giverOf(now), on = nq().on[now.id], p = on ? nqProg(now) : 0, ok = on && p >= now.n;
      h += `<article class="jnow ${jNew === now.id ? 'fresh' : ''}"><small>${P.stats.lostForest?.college&&now.ch<=7?'Aetheris · First term':ACT_NAMES[Math.ceil(now.ch / 10)]}</small><h3>${assignmentLabel(now)}<br><em>${now.title}</em></h3>
        ${on ? `<p class="jq">“${jesc(now.offer)}”</p><p class="jby">— ${g.name}</p><div class="jtask ${ok ? 'ok' : ''}"><i>${ok ? '✓' : '○'}</i><div><b>${ok ? 'Return to ' + g.name : requestHint(now)}</b><div class="jbar"><u style="width:${pct(p, now.n)}"></u></div></div><em>${p}/${now.n}</em></div><button class="jbtn" data-jtrack="${now.id}">${P.stats.trackedQuest === now.id ? '➤ Arrow is following this' : '➤ Follow with the arrow'}</button>`
          : `<p class="jq">The next page is still blank.</p><div class="jtask"><i>○</i><div><b>Speak to ${g.name}${FLOOR === g.f ? ' on this floor' : ' on Floor ' + g.f}</b></div>${meetButton(now.from)}</div>`}</article>`; }
    else h += `<article class="jnow"><small>The Long Dive</small><h3><em>The End</em></h3><p class="jq">${P.stats.ending === 'stay' ? 'You held the door.' : 'You stepped through.'} Every floor is still yours to walk.</p></article>`;
    h += `<h4 class="jsec">The story so far <em>${done.length} of ${STORY.length}</em></h4>`;
    const forest=P.stats.lostForest;
    if(FLOOR===1&&forest?.campaign&&forest.done&&!forest.college)h='<button class="jbtn" data-forest>Continue Eclipse · The Arlen years</button>'+h;
    if(forest?.campaign&&forest.away)h='<article class="jentry"><h3>Eclipse · On hold</h3><p>Return to '+jesc(forest.storyPlace?.label||'the Lost Forest cottage')+' and choose Resume story.</p></article>'+h;
    if(FLOOR===1&&!forest?.done&&!forest?.campaign)h='<button class="jbtn" data-forest>'+(!forest?'Begin Eclipse · Lost Forest':forest.away?'Return to the Lost Forest':'Leave the forest · keep progress')+'</button>'+h;
    if(forest)h=memories(forest)+keeperNotes(forest)+h;
    if(forest)h='<article class="jentry"><h3>Eclipse · '+(forest.college?'First term':'The Lost Forest')+'</h3><p>'+(forest.college?'Aetheris · Full scholarship · '+forest.score+'/100':forest.done?'The lamp is lit. The road is open.':FLOOR!==1?'Return to Floor 1.':trail[forest.step].hint||'Elias left a light for you.')+'</p></article>'+h;
    const arrival=openingRecord(P.stats.opening);
    if(arrival)h+=`<article class="jentry"><h3>Prologue · The missing name</h3><p>${jesc(arrival)}</p></article>`;
    else if (!done.length&&!forest?.campaign) h += '<p class="jempty">Ten thousand heroes. One hundred floors. An exit that went grey. You woke late. Nothing is written here yet.</p>';
    for (const q of done.slice().reverse()) { const note = (P.stats.jn || {})[q.id] || '';
      h += `${q.ch % 10 === 0 || q === done[done.length - 1] ? `<h5 class="jact">${ACT_NAMES[Math.ceil(q.ch / 10)]}</h5>` : ''}<article class="jentry"><h3>${q.ch}. ${q.title}</h3><p>${jesc(q.beat)}</p><p class="jmargin">✦ ${jesc(q.sys)}</p>
        ${jNoteOpen === q.id ? `<textarea class="jwrite" data-jn="${q.id}" maxlength="400" placeholder="Write your own thoughts here…">${jesc(note)}</textarea><button class="jbtn small" data-jnclose>Done writing</button>` : note ? `<p class="jmine" data-jnopen="${q.id}">✎ ${jesc(note)}</p>` : `<button class="jbtn small ghost" data-jnopen="${q.id}">✎ Add your own note</button>`}</article>`; }
    return h;
  },
  tasks() {
    if(onForestPath()){
      const f=P.stats.lostForest;
      const skyLabel=weatherNote();
      if(childActive()){ /* the childhood chapters list their own steps, not the errands of the year you turn twelve */
        const n=f.child.beat,cb=CHILD[n]||{},lo=n<CH2_AT?0:n<CH3_AT?CH2_AT:CH3_AT,done=CHILD.slice(lo,n).filter(x=>x.title&&x.kind!=='card');
        const li=(t,d,h)=>'<li '+(d?'class="done"':'aria-current="step"')+'><span aria-hidden="true">'+(d?'✓':'◇')+'</span><div>'+t+(h?'<small>'+h+'</small>':'')+'</div></li>';
        return skyLabel+'<article class="jentry"><h3>'+(n<CH2_AT?'Why we leave a light':n<CH3_AT?'The night you arrived':'The house on stilts')+'</h3><ol class="nightRoute">'+done.map(x=>li(x.title,1)).join('')+(cb.title&&cb.kind!=='card'?li(cb.title,0,childGoal(f)?.hint||''):'')+'</ol>'+(f.child.intro?'<button class="jbtn small" data-chronicle>Read the chronicle again</button>':'')+'</article>';
      }
      return skyLabel+recipeCard()+(f.edition===1&&f.step<=2?firstNight(f,ROOM.chapter)+keeperNotes(f):forestJournal());
    }
    const row = (ic, title, sub, p, n, extra = '', cls = '') => `<div class="jtask ${p >= n ? 'ok' : ''} ${cls}"><i>${p >= n ? '✓' : ic}</i><div><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}${n > 1 || p >= n ? `<div class="jbar"><u style="width:${pct(p, n)}"></u></div>` : ''}</div><em>${n > 1 ? p + '/' + n : ''}</em>${extra}</div>`;
    const tr = id => `<button class="jpin ${P.stats.trackedQuest === id ? 'on' : ''}" data-jtrack="${id}" aria-label="Follow with the arrow">➤</button>`;
    if(exploringEclipse()){
      const accepted=activeQuests();
      let h=recipeCard();
      if(grave)h+=`<button class="recipeLink" data-recover>Recover materials · ${mapMetres(dist(grave,P)/T)} m <b>GPS ›</b></button>`;
      h+='<h4 class="jsec">Promises to keep</h4>';
      for(const q of accepted){
        const progress=nqProg(q);
        h+=row('◆',q.title,progress>=q.n?'Return to '+cast.get(q.from).name:requestHint(q),progress,q.n,tr(q.id));
      }
      if(!accepted.length)h+='<p class="jempty">No promises yet. Your place in the story is safe.</p>';
      if(FLOOR===1){
        const visited=world.sites.filter(o=>P.stats.roadVisits?.[o.id]!=null).length;
        if(world.sites.length)h+=`<article class="jentry"><h3>Wayside stores · ${visited} / ${world.sites.length}</h3><p>Look for supplies by the doors along the coast. Each new stop earns 15 XP. The baskets fill again each day.</p></article>`;
        if(visited)h+='<details class="jentry"><summary>Stores I know</summary>'+world.sites.map(o=>{
          if(P.stats.roadVisits?.[o.id]==null)return '';
          const [title,item,count]=roadStops[o.id], favor=favorAt(o.id,P.stats.nq?.done);
          return `<article><h3>${title}</h3><p>${count+(favor?1:0)+charter.storeBonus(P.stats,o.id,clock.day)} ${jesc(ITEM_NAMES[item])} · ${P.stats.roadVisits[o.id]===clock.day?'Collected today':'Ready now'}</p>
            ${favor?'<p>'+jesc(favor.news)+'</p>':''}<button class="meet" data-store-road="${o.id}">Mark trail</button></article>`;
        }).join('')+'</details>';
        h+='<h4 class="jsec">Along the cottage road</h4>';
        for(const q of roadOrders){
          const id=q.from, resident=roadTraders[id], done=nq().done[q.id];
          const region=charter.realmOf(id),local=charter.region(P.stats,region,clock.day);
          const news=done&&roadFavors.find(f=>f?.from===id)?.news;
          const reward=q.gift.map(([k,v])=>v+' '+ITEM_NAMES[k]).join(' · ');
          h+=`<article class="jentry"><small>${jesc(resident.role)} · ${charter.marches[region].name} · ${local.status}</small><h3>${jesc(cast.get(id).name)}</h3>
            <p>${done?'✓ '+jesc(q.title):jesc(q.goal)+'<br>In return · '+q.xp+' XP · '+jesc(reward)}</p>
            ${news?'<p>'+jesc(news)+'</p>':''}${P.stats.roadVoices?.[id]?'':'<p>Ask about Elias</p>'}${meetButton(id)}</article>`;
        }
      }
      return h;
    }
    let h = recipeCard(); const q = QUESTS[P.quest], now = storyNow();
    if (grave) h += `<button class="recipeLink" data-recover>Recover materials · ${mapMetres(dist(grave,P)/T)} m <b>GPS ›</b></button>`;
    if (q) h += `<h4 class="jsec">First steps</h4>` + row('○', q.text, q.tip, Math.min(q.goal, q.prog()), q.goal);
    h += `<h4 class="jsec">Story</h4>`;
    if (now) { const g = giverOf(now); h += nq().on[now.id] ? row('★', `Ch. ${now.ch} · ${now.title}`, nqProg(now) >= now.n ? 'Return to ' + g.name : requestHint(now), nqProg(now), now.n, tr(now.id)) : row('★', `Ch. ${now.ch} · ${now.title}`, `Speak to ${g.name}${FLOOR === g.f ? '' : ' on Floor ' + g.f}`, 0, 1, meetButton(now.from)); } else h += '<p class="jempty">The story is told.</p>';
    const on = activeQuests().filter(q => !q.ch);
    const completed = requests.filter(q => nq().done[q.id]);
    h += `<h4 class="jsec">Side quests <em>${completed.length} / ${requests.length} complete</em></h4>`;
    for (const x of on) {
      const p = nqProg(x);
      h += row('◆', x.title, p >= x.n ? 'Return to ' + contact(x.from) : contact(x.from) + ' · ' + requestHint(x), p, x.n, tr(x.id));
    }
    for (const [floor, residents] of Object.entries(NPC_DEFS)) {
      const available = residents.filter(n => { const x = sideQuest(n); return x && !nq().on[x.id]; });
      if (!available.length) continue;
      h += `<h5 class="jact">Floor ${floor} · Available</h5>`;
      for (const n of available) {
        const x = sideQuest(n);
        h += row('!', x.title, n.name + ' · ' + (n.quests.indexOf(x)+1) + '/5 · ' + x.goal, 0, 1, meetButton(n.id), 'offer');
      }
    }
    if (completed.length) h += `<details><summary>Finished requests · ${completed.length}</summary>` + completed.map(q => row('✓', q.title, cast.get(q.from).name + ' — ' + q.done, 1, 1)).join('') + '</details>';
    h += `<h4 class="jsec">Job board <em>${P.stats.jobsDone || 0} done</em><button data-board class="meet">GPS</button></h4>` + jobsNow().map(j => row(JOB_ICON[j.t], j.text, `+${j.xp} XP · claim at the board`, jobProg(j), j.n)).join('');
    const bo = bounty(); h += `<h4 class="jsec">Weekly bounty <em>${bo.left} day${bo.left > 1 ? 's' : ''} left</em></h4>` + row(bo.B[0], bo.B[1], bo.st.claimed ? 'Claimed' : '+150 XP · $60 · a rare trinket', bo.p, bo.B[2]);
    return h;
  },
  notes() {
    const log = (P.stats.log || []).slice().reverse();
    return `<h4 class="jsec">My notes</h4><textarea class="jwrite big" id="jNotes" maxlength="4000" placeholder="This page is yours. Plans, places to go back to, names to remember…">${jesc(P.stats.notes || '')}</textarea>
      <h4 class="jsec">Diary <em>Day ${clock.day}</em></h4><div class="jadd"><input id="jLine" maxlength="140" placeholder="Write a line for today…"><button class="jbtn small" data-jadd>Write</button></div>
      ${log.map(e => `<div class="jlog ${e.k}"><b>Day ${e.d}${e.f > 1 ? ' · F' + e.f : ''}</b><span>${e.k === 'me' ? '✎ ' : ''}${jesc(e.t)}</span></div>`).join('') || '<p class="jempty">The diary fills in as things happen to you.</p>'}`;
  },
};
function renderJournal() { if (!$('#journal').classList.contains('open')) return; const b = $('#jBody'), y = b.scrollTop; b.innerHTML = J_PAGES[jTab](); b.scrollTop = jNew ? 0 : y; b.dataset.page = jTab; for (const t of document.querySelectorAll('#jTabs button')) t.classList.toggle('on', t.dataset.j === jTab); $('#jTitle').textContent = { story: 'Story', tasks: 'Tasks', notes: 'Notes & Diary' }[jTab]; }
function showFieldPlate(selector){
  const page=$('#jBody').querySelector(selector);
  if(!page)return;
  page.closest('details').open=true;
  page.scrollIntoView({block:'center',behavior:'instant'});
}
function studySample(e){
  const sample=e.target.closest('[data-larch]');
  if(sample){
    const seen=P.stats.lostForest?.seen,plate=sample.closest('.larchPlate');
    if(!plate||seen?.larch!=='sketch')return;
    const reply=plate.querySelector('[role=status]');
    if(sample.dataset.larch==='bracket'){
      reply.textContent='The shelf crumbles between my fingers. I need something that will stick.';
      sfx('page');return;
    }
    seen.larch='pitch';save(true);sfx('rind');
    plate.querySelector('.samples').remove();
    reply.textContent=plate.dataset.answer;
    reply.focus({preventScroll:true});
    reply.scrollIntoView({block:'nearest',behavior:'instant'});
    return;
  }
}
$('#bag').addEventListener('click',studySample);
$('#journal').addEventListener('click',studySample);
$('#journal').addEventListener('click', e => { const t = e.target;
  const memory=t.closest('[data-memory]')?.dataset.memory;
  if(memory==='iven'||memory==='quill'){openKeeper(memory);return;}
  const winterButton=t.closest('[data-winter]');
  if(winterButton){
    const f=P.stats.lostForest;
    if(!f||P.dead)return;
    const provision=winterButton.dataset.winter;
    if(provision==='tea'||provision==='bread'){
      if(!f.winter?.[provision])return;
      if(P.hp>=P.maxHp){toast('Already at full health.');return;}
      P.hp=Math.min(P.maxHp,P.hp+(provision==='tea'?25:15));f.winter[provision]--;
      save(true);renderJournal();sfx('ui');return;
    }
    if(!winterAvailable(f))return;
    const w=f.winter??={index:0,step:0,beat:0};
    w.active=!w.active;
    closeJournal();refreshWinter();sfx('ui');
    return;
  }
  if(t.closest('[data-courier]')){
    const owl=P.stats.lostForest?.quill;
    if(owl?.won){owl.resting=!owl.resting;save(true);renderJournal();sfx('ui');}
    return;
  }
  if(t.closest('[data-forest]')){
    if(onForestPath()&&(CH.hunter||CH.catch||CH.fade||birchSignal||P.stats.lostForest.line!=null||P.stats.lostForest.step===3)){
      toast('Finish this scene before leaving the story.');return;
    }
    if(FLOOR!==1||P.dead||boss||raid||trial||duel||P.car||P.riding||P.pk||P.jz>0||G3.indoor||WANTED.stars||WORK.status()||run||traveling||P.board||RACE.on||P.swim||P.stats.lostForest?.college){
      toast('Finish your activity and stand outdoors on Floor 1 first.');return;
    }
    closeJournal();
    const f=P.stats.lostForest;
    if(!f){
      P.stats.lostForest={step:0,line:0,home:{x:P.x,y:P.y}};
      showForest();return;
    }
    if(f.done&&f.campaign){
      Object.assign(f,{done:false,step:9,line:0,returning:true,home:{x:P.x,y:P.y}});
      document.body.classList.add('forestPath');
      if(childActive())setTimeout(childResume,0);
      $('#bPhone').setAttribute('aria-label','Settings and backpack');
      forestPlace(440.5*T,203*T);showForest();return;
    }
    if(f.away){
      f.home={x:P.x,y:P.y};f.away=false;
      const at=f.storyPlace||{x:440.5*T,y:214.5*T};
      forestPlace(at.x,at.y);
      if(f.campaign){
        document.body.classList.add('forestPath');
        document.body.classList.toggle('beforeSword',beforeSword());
        if(beforeSword())equip('fist',true);
        if(childActive())childResume();
        else if(f.line!=null)showForest();
      }
    }else{
      f.storyPlace={x:P.x,y:P.y};f.away=true;
      CH.live=false;dropHunter();lanternDark(0);setStance('');
      document.body.classList.remove('forestPath','beforeSword','quietHud','meadowHunt','griefDawn');
      enemies=enemies.filter(e=>!e.forestShade);
      const dest=blocked(f.home.x,f.home.y,4)?world.spawn:f.home;
      forestPlace(dest.x,dest.y);
    }
    save(true);renderQuest();return;
  }
  if (t.closest('#jClose') || t === $('#journal')) { closeJournal(); sfx('ui'); backToPhone(); return; }
  const tb = t.closest('[data-j]'); if (tb) {
    jTab = tb.dataset.j; jNew = null; jNoteOpen = null; sfx('page'); renderJournal();
    $('#jBody').scrollTop = 0;
    if(jTab==='tasks')$('#jBody .nightRoute [aria-current]')?.scrollIntoView({block:'nearest',behavior:'instant'});
    return;
  }
  const tk = t.closest('[data-jtrack]'); if (tk) { trackRequest(tk.dataset.jtrack); renderJournal(); return; }
  if(t.closest('[data-story-road]')){markStoryRoad();return;}
  const store=t.closest('[data-store-road]');
  if(store&&exploringEclipse()&&FLOOR===1){
    const o=world.sites.find(s=>s.id===Number(store.dataset.storeRoad));
    if(o&&P.stats.roadVisits?.[o.id]!=null)fieldRoute(o.door,roadStops[o.id][0],'storeRoad');
    return;
  }
  const npc = t.closest('[data-meet]');
  if (npc) { const n = npcs.find(n=>n.id===npc.dataset.meet); if (n) fieldRoute(n,n.name,'meeting'); return; }
  if (t.closest('[data-board]')) { fieldRoute(world.objects.find(o=>o.type==='qboard' && !o.gone),'Job board','board'); return; }
  if (t.closest('[data-recover]')) { fieldRoute(grave,'Recover materials','grave'); return; }
  const recipe = t.closest('[data-recipe]'); if (recipe) { openRecipe(recipe.dataset.recipe); return; }
  const no = t.closest('[data-jnopen]'); if (no) { jNoteOpen = no.dataset.jnopen; renderJournal(); const w = $('#jBody .jwrite'); if (w) w.focus(); return; }
  if (t.closest('[data-chronicle]')) { closeJournal(); readChronicle(true); return; }
  if (t.closest('[data-jnclose]')) { jNoteOpen = null; renderJournal(); save(); return; }
  if (t.closest('[data-jadd]')) { const v = $('#jLine').value.trim(); if (v) { jlog(v, 'me'); phoneBadge('msg', false); sfx('page'); renderJournal(); save(); } return; }
});
$('#journal').addEventListener('input', e => { const t = e.target; if (t.id === 'jNotes') P.stats.notes = t.value; else if (t.dataset.jn) { (P.stats.jn ||= {})[t.dataset.jn] = t.value; if (!t.value) delete P.stats.jn[t.dataset.jn]; } });
$('#journal').addEventListener('keydown', e => { if (e.code === 'Enter' && e.target.id === 'jLine') $('#journal [data-jadd]').click(); if (e.code === 'Escape') { closeJournal(); backToPhone(); } e.stopPropagation(); });
$('#quest').addEventListener('click', () => openJournal(onForestPath()?'story':'tasks'));
const focusButton=$('#bFocus');
function focusHud(active){
  document.body.classList.toggle('hudFocus',active);
  focusButton.setAttribute('aria-pressed',String(active));
}
try{focusHud(localStorage.getItem('pocketrealms.focusHud')==='1');}catch{}
focusButton.addEventListener('click',()=>{
  const active=!document.body.classList.contains('hudFocus');
  focusHud(active);
  try{localStorage.setItem('pocketrealms.focusHud',active?'1':'0');}catch{}
  toast(active?'Focus HUD · tap again to restore':'Full HUD');
});
$('#bPhone').addEventListener('click', () => { phoneOpen() ? closePhone() : openPhone(); });
const pedalPointers = new Map();
function resetPedals() {
  pedalPointers.clear();
  drivePad.gas = drivePad.brake = drivePad.boost = false;
  document.querySelectorAll('#drivePads .down').forEach(b => b.classList.remove('down'));
}
{
  const pads = document.createElement('div');
  pads.id = 'drivePads';
  document.body.appendChild(pads);
  for (const [id, key, symbol, label] of [['bBoost','boost','»','Boost'], ['bBrake','brake','Ⅱ','Brake'], ['bGas','gas','▲','Gas']]) {
    const b = document.createElement('button');
    b.id = id;
    b.innerHTML = '<i>' + symbol + '</i><b>' + label + '</b>';
    b.setAttribute('aria-label', key === 'brake' ? 'Brake, hold to reverse' : label);
    pads.appendChild(b);
    b.onpointerdown = e => {
      e.preventDefault(); e.stopPropagation();
      if (pedalPointers.has(key)) return;
      unlock(); b.setPointerCapture(e.pointerId);
      pedalPointers.set(key, e.pointerId);
      drivePad[key] = true; b.classList.add('down');
    };
    b.onpointerup = b.onpointercancel = b.onlostpointercapture = e => {
      if (pedalPointers.get(key) !== e.pointerId) return;
      pedalPointers.delete(key);
      drivePad[key] = false; b.classList.remove('down');
    };
  }
}

{ const zl = () => { if (r3 && r3.zoomLevel) $('#zoomLv s').style.height = (100 - r3.zoomLevel() * 100).toFixed(0) + '%'; }; // zoom: + brings the camera in, − pulls it out; pinch and the mouse wheel still work
  const zb = (id, factor) => {
    let repeat;
    const go = () => { if (r3?.zoomBy) { r3.zoomBy(factor); zl(); } };
    holdButton($(id), {
      leave: true,
      start(event) {
        event.preventDefault();
        event.stopPropagation();
        unlock();
        go();
        repeat = setInterval(go, 140);
        sfx('ui');
      },
      cancel() { clearInterval(repeat); }
    });
  };
  zb('#bZoomIn', 0.85); zb('#bZoomOut', 1 / 0.85); setTimeout(zl, 1500); }
let qBriefKey = '', qBriefAt = 0;
let hudFp = -1, hudSt = -1;
function renderQuest() { // the objective chip: what to do now, how far, and which way; then up to two quests from the locals
  const exploring=exploringEclipse();
  const q = exploring ? null : QUESTS[P.quest], on = activeQuests();
  const gps = '<span class="gps" hidden><i></i><b></b></span>';
  let h = q ? `<div class="obj"><b>${q.text}${q.goal > 1 ? ` <em>${Math.min(q.goal, q.prog())}/${q.goal}</em>` : ''}</b>${gps}</div><small>${q.tip}</small>`
    : on.length || (exploring&&!run) ? '' : `<div class="obj"><b>Free roam</b>${gps}</div><small>${npcs.some(n => npcState(n) === 'offer') ? 'Locals have work for you. Look for the ! marker.' : 'All quests done. Chase trophies and jobs.'}</small>`;
  const tracked = on.find(x=>x.id === P.stats.trackedQuest);
  if (tracked && !run) {
    const p = nqProg(tracked), next = pendingContact(tracked);
    h = `<div class="obj"><b>✦ ${tracked.title} <em>${p}/${tracked.n}</em></b>${gps}</div><small>${p>=tracked.n?'Return to '+contact(tracked.from):next?'Ask '+contact(next):requestHint(tracked)}</small>`;
    on.splice(on.indexOf(tracked),1);
  }
  if(!exploring)h += on.slice(0, q ? 2 : 3).map((x, i) => { const p = nqProg(x); return `<div class="nq ${p >= x.n ? 'ok' : ''}"><span>${p >= x.n ? '✓' : x.ch ? '★' : '◆'} ${x.title}</span><em>${p >= x.n ? 'return' : p + '/' + x.n}</em>${!h && !i ? gps : ''}</div>`; }).join('');
  if(!exploring&&P.stats.arriving){
    if(nq().on.s1||nq().done.s1)delete P.stats.arriving;
    else if(FLOOR===1&&!run)h='<div class="obj"><b>Meet Ilsa at the register</b>'+gps+'</div><small>Find Ilsa at the register. Ask about the missing student before your first lecture.</small>';
  }
  if(inForestChapter()&&!run){
    const qf=grave&&markOf()?.field==='grave'?{title:'Recover materials',hint:'Walk over your marker to collect your bag.'}:objective(P.stats.lostForest);
    if(qf&&childActive()&&childBeat()?.mid==='mark'&&!grave)
      qf.hint=homeHint(P.x/T,P.y/T)||qf.hint;
    if(qf&&childActive()&&childBeat()?.tracking&&!grave){
      const b=childBeat(),i=trackIndex(b,P.stats.lostForest.child,P.x/T,P.y/T);
      if(i>=0){
        qf.x=b.pts[i][0]*T;qf.y=b.pts[i][1]*T;
        qf.hint=['Which way did she go?','Look where the grass lies flat.','Look closely at the thorn.','Keep still. Let her choose the distance.'][i];
      }
    }
    if(childActive()&&qf&&Number.isFinite(qf.x)&&!grave)qtCache=qf;
    const hint=qf?.id==='wreck'&&Math.hypot(P.x-qf.x,P.y-qf.y)<4*T
      ? (P.riding?'Stop on the sand and tap Horse to get down. Stay on this bank.':
        'Stay on the sand. Follow the marker and choose Survey to inspect the burned ferry.')
      : qf?.hint;
    if(qf?.title)h='<div class="obj trailGoal"><b>'+qf.title+'</b>'+gps+'</div><small id="storyHint">'+hint+'</small>';
  }
  document.body.classList.toggle('eclipseRoam',exploring);
  if(exploring&&!tracked&&!run)h='';
  if(ROOM.chapter){
    const [name,hint]=ROOM.hint();
    h='<div class="obj hearthGoal"><b>'+name+'</b>'+gps+'</div><small id="storyHint">'+hint+'</small>';
  }
  if (h !== questHtml) { const key = h.replace(/<em>[^<]*<\/em>/g, ''); if (key !== qBriefKey) { qBriefKey = key; qBriefAt = performance.now(); } questHtml = h;
    const card=$('#quest');
    card.innerHTML=h;
    // Give the current instruction to screen readers even when the HUD
    // folds the hint away. Leave the constantly changing metres out.
    if(card.querySelector('#storyHint')){
      card.setAttribute('aria-label',card.querySelector('.obj > b').textContent+'. Open journal');
      card.setAttribute('aria-describedby','storyHint');
    }else{
      card.setAttribute('aria-label','Objective: open Quests');
      card.removeAttribute('aria-describedby');
    }
  }
  // Genshin keeps the tracker to one line: the hint underneath shows when the objective changes, then folds away
  const nearOpening=gameHeight<=715&&P.stats.lostForest?.edition===1&&P.stats.lostForest.step<=1&&
    !SET.longMessages&&forestActionReady();
  $('#quest').classList.toggle('withinReach',nearOpening);
  $('#btns').classList.toggle('notchChoice',!!nearOpening&&passage(P.stats.lostForest)?.id==='measure');
  $('#quest').classList.toggle('brief', !ROOM.chapter&&performance.now() - qBriefAt > (SET.longMessages ? 14000 : 7000));
  // distance in metres and an arrow that points the way relative to the camera, kept fresh without redrawing the chip
  const g = $('#quest .gps'); if (!g) return;
  const exit=ROOM.inside?ROOM.exitPoint:HOME.inside?HOME.exitPoint:null;
  const t = exit || (!P.dead && qtCache && !(qtCache.dead || qtCache.gone || qtCache.down) && Number.isFinite(qtCache.x - P.x) && Number.isFinite(qtCache.y - P.y) ? qtCache : null); g.hidden = !t; if (!t) return;
  const dx = t.x - P.x, dy = t.y - P.y, m = mapMetres(Math.hypot(dx, dy) / T), fa = r3 && r3.camera ? Math.atan2(-r3.camera.matrixWorld.elements[10], -r3.camera.matrixWorld.elements[8]) : -Math.PI / 2;
  let rel = Math.atan2(dy, dx) - fa; rel = Math.atan2(Math.sin(rel), Math.cos(rel));
  g.querySelector('b').textContent = exit ? (ROOM.escaping?'Sill':'Exit') : m < 1000 ? m + ' m' : (m / 1000).toFixed(1) + ' km'; g.querySelector('i').style.transform = `rotate(${rel.toFixed(3)}rad)`;
}
function renderUsePrompt(){
  document.body.classList.toggle('gullRock',!!P.pk?.rock);
  // the use button is contextual: it names (and pictures) what is in reach, lights up for anything but eating, and hides when there is nothing to do
  // (eating has its own quick slot, so the action button only shows when there is something in reach: an icon, a verb and what it acts on)
  { const a = useAction(); curUse = a; const idle = a.k === 'Eat', L = useLabel(a), key = a.k + '|' + L.join('|'); if (key !== lastUse) { useMoreT=0; const b = $('#bUse'), was = !b.classList.contains('idle'); lastUse = key;
    document.body.classList.toggle('threadWait',a.k==='Look back'&&!!a.forest&&!!P.stats.lostForest?.household?.slack);
    b.querySelector('.ci').innerHTML = svgI(L[2]); b.querySelector('.cv b').textContent = L[0]; b.querySelector('.cv small').textContent = L[1]; b.classList.toggle('idle', idle); b.classList.toggle('hot', !idle);
    b.setAttribute('aria-label', idle ? 'Action (E)' : `${L[0]}${L[1] ? ': ' + L[1] : ''} (E)`); if (!was && !idle) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } } }
  if ((useMoreT -= 1) <= 0) { useMoreT = 12; const M = curUse && curUse.k !== 'Eat' && !P.dead ? useMore(curUse) : [], key = (M[0]?.skiff?'skiff':'')+M.map(useKey).join('~'); useMoreL = M;
    if (key !== useMoreK) { useMoreK = key; const el = $('#useMore'); el.classList.toggle('skiff',!!M[0]?.skiff); el.innerHTML = M.map((m, i) => { const L = useLabel(m); return `<button data-um="${i}" aria-label="${L[0]}${L[1] ? ': ' + L[1] : ''}"><i>${svgI(L[2])}</i><b>${L[0]}</b>${L[1] ? `<small>${L[1]}</small>` : ''}</button>`; }).join(''); el.classList.toggle('on', M.length > 0); } }
}
// These nodes live in play.html for the lifetime of the game. Dynamic
// panels and replaced button contents are still resolved when needed.
const hudNodes=Object.fromEntries(
  'hpBar hpNum pframe fpBar stBar bAtk foodBar warmBar moodChip xpBar plv combo hurtfx bStorm bTonic bEat bossHp'.split(' ').map(id=>[id,document.getElementById(id)])
);
hudNodes.hits=$('#fieldProgress i');
hudNodes.foodShell=hudNodes.foodBar.closest('.bar');
hudNodes.warmShell=hudNodes.warmBar.closest('.bar');
function hud(dt) {
  clearSites(); socialTick(dt); if (started) echoTick(dt); if (started && TX && !exploringEclipse()) TX.tick(dt); if (started && HP) HP.tick(dt); if (charmCd > 0) charmCd -= dt; fishTick(dt); petTick(dt); trialTick(dt); riftTick(dt); SPIRE.tick(dt); TAGS.tick(dt); STREET.tick(dt); EATS.tick(dt); sitTick(dt); KON.tick(dt); SUB.tick(dt); HOME.tick(dt); ROOM.tick(dt); RESCUE.tick(dt); STK.tick(dt); FEED.tick(dt); MONEY.tick(dt); BUS.tick(dt); CAB.tick(dt); raidTick(dt); duelTick(dt); npcMove(dt); SOC.tick(dt); WORK.tick(dt); ELEM.tick(dt); if (started) DAILY.tick(dt); FAUNA.tick(dt); CIVIC.tick(dt); WANTED.tick(dt); WATCH.tick(dt); WANTED.hud($('#wanted'));
  const hr = Math.max(0, P.hp / P.maxHp), hb = hudNodes.hpBar;
  if(hb._health!==hr){hb._health=hr;hb.style.width=hr*100+'%';} { const rv = P.rally > 0 ? Math.round(Math.min(100, (P.hp + P.rally) / P.maxHp * 100)) : 0; if (rv !== hb._rv) { hb._rv = rv; hb.parentElement.style.setProperty('--rally', rv + '%'); } } hudNodes.pframe.classList.toggle('mid', hr <= 0.5 && hr >= 0.25);
  const health=hudNodes.hpNum, hpText=Math.ceil(Math.max(0,P.hp))+'/'+P.maxHp;
  if(health.textContent!==hpText)health.textContent=hpText;
  hudNodes.pframe.classList.toggle('low', hr < 0.25);
  { const f = Math.round(Math.max(0, Math.min(100, P.fp === undefined ? 100 : P.fp))), s = Math.round(Math.max(0, Math.min(100, P.stam === undefined ? 100 : P.stam))); if (f !== hudFp) { hudFp = f; hudNodes.fpBar.style.width = f + '%'; } if (s !== hudSt) { hudSt = s; const e = hudNodes.stBar; e.style.width = s + '%'; e.parentNode.classList.toggle('out', s < 25); } }
  { const ba = hudNodes.bAtk, melee = !curW().gun, ctr = melee && !!BRAWL.threat(), fin = melee && !ctr && !!BRAWL.finisherTarget();
    ba.classList.toggle('ctr', ctr); ba.classList.toggle('fin', fin); if(ba._charge!==BRAWL.charge){ba._charge=BRAWL.charge;ba.style.setProperty('--chg',ba._charge.toFixed(3));} ba.classList.toggle('chg', BRAWL.charge > 0);
    skateHud();
    const st = BRAWL.style(), sb = $('#styleBox');
    if(exploringEclipse()){
      const hits=hudNodes.hits;
      if(hits)hudText(hits,st?.n>=3?st.n+' hits · '+st.r[1]:chain.n>=3?chain.n+' hits':'');
    }
     sb.classList.toggle('on', !!st && st.n >= 3); if (st && st.n >= 3) { const k = st.n + '|' + st.r[1]; if (sb.dataset.k !== k) { sb.dataset.k = k; sb.querySelector('b').textContent = st.n; const i = sb.querySelector('i'); i.textContent = st.r[1]; i.style.setProperty('--c', st.r[2]); if(!exploringEclipse()){sb.classList.remove('pop'); void sb.offsetWidth; sb.classList.add('pop');} } } }
  hudNodes.foodBar.style.width = P.food + '%'; hudNodes.warmBar.style.width = P.warm + '%'; { const mc = hudNodes.moodChip, h = LIFE.chip(); if (mc && mc.dataset.h !== h) { mc.dataset.h = h; mc.innerHTML = h; } }
  hudNodes.foodShell.classList.toggle('low', P.food < 20);
  hudNodes.warmShell.classList.toggle('low', P.warm < 20);
  artBtns.forEach((b, i) => {
    const id = P.slots[i], A = ARTS[id], locked = !artOpen(A), cd = P.cd[id];
    if (b.dataset.art !== id) { b.dataset.art = id; b.querySelector('span').textContent = ART_ICON[id]; b.style.setProperty('--ac', UI_AC[id] || A.col); b.setAttribute('aria-label', `Skill ${i + 1}: ${A.name}`); }
    b.classList.toggle('locked', locked); b.classList.toggle('ready', !locked && cd <= 0);
    const fraction=locked?-1:cd/A.cd;
    if(b._cooldown!==fraction){
      b._cooldown=fraction;
      b.style.setProperty('--cd',locked?'0%':(fraction*100).toFixed(1)+'%');
    }
    const lab = !locked && cd > 0 ? String(Math.ceil(cd)) : String(i + 1), em = b.querySelector('em'); if (em.textContent !== lab) { em.textContent = lab; b.classList.toggle('cool', cd > 0 && !locked); }
  });
  const xpBar=hudNodes.xpBar;
  if(xpBar._xp!==P.xp || xpBar._level!==P.lvl){
    xpBar._xp=P.xp;xpBar._level=P.lvl;
    const progress=P.xp/needXP(P.lvl)*100;
    xpBar.style.width=progress+'%';
    hudNodes.plv.style.setProperty('--xp',progress.toFixed(1)+'%');
  }
  { const c = hudNodes.combo, show = chain.n >= 3 && !$('#styleBox').classList.contains('on'); c.classList.toggle('on', show);
    if (show) { if (c.dataset.n !== String(chain.n)) { c.dataset.n = chain.n; c.querySelector('b').textContent = chain.n; c.className = 'on' + (chain.n >= 30 ? ' t3' : chain.n >= 15 ? ' t2' : ''); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
      c.querySelector('i').style.width = chain.t / 2.6 * 100 + '%'; }
    const low = hr < 0.3 && !P.dead ? 0.35 + Math.sin(time * 5) * 0.15 : 0; hudNodes.hurtfx.style.opacity = Math.max(low, P.hurtFlash > 0 ? P.hurtFlash * 3.2 : 0).toFixed(2); }
  const st = hudNodes.bStorm; st.classList.toggle('ready', P.charge >= 100); if(st._charge!==P.charge){st._charge=P.charge;st.style.setProperty('--c',P.charge+'%');} { const he = PARTY.el(), bc = he ? EL[he].col : ''; if (st.dataset.bc !== bc) { st.dataset.bc = bc; if (bc) st.style.setProperty('--bc', bc); else st.style.removeProperty('--bc'); st.setAttribute('aria-label', he ? `Burst: ${he === 'electro' ? 'Stormcall' : BURSTS[he]} (Q)` : 'Burst: storm strike (Q)'); } }
  // the quick slot: your best food and the red tonic, each with how many you carry
  hotbar();
  { const n = P.inv.tonic || 0, f = EAT_ORDER.find(k => P.inv[k] > 0), b = hudNodes.bTonic, e = hudNodes.bEat, key = n + ':' + (P.cd.tonic > 0) + ':' + f + ':' + (f ? P.inv[f] : 0);
    if (b.dataset.k !== key) { b.dataset.k = key; if (!b.querySelector('img').getAttribute('src')) b.querySelector('img').src = ICON_URL.tonic;
      b.classList.toggle('on', n > 0); b.classList.toggle('empty', !n); b.classList.toggle('cool', P.cd.tonic > 0); b.querySelector('em').textContent = n;
      e.classList.toggle('empty', !f); e.querySelector('img').src = ICON_URL[f || 'berry']; e.querySelector('em').textContent = f ? P.inv[f] : 0; e.setAttribute('aria-label', f ? 'Eat: ' + ITEM_NAMES[f] : 'Nothing to eat'); } }
  // the speedometer: a lit arc and the speed in km/h, only while you drive
  { let sp = $('#speedo'); if (!sp) { sp = document.createElement('div'); sp.id = 'speedo';
      sp.addEventListener('click',()=>{ if (!paused && DASH.auto()) DASH.honk(); });
      sp.addEventListener('keydown',e=>{if (e.key==='Enter' || e.key===' ') {e.stopPropagation();e.preventDefault();if (!e.repeat) sp.click();}});
       sp.innerHTML = '<svg viewBox="0 0 100 100"><circle class="tr" cx="50" cy="50" r="42"/><circle class="fl" cx="50" cy="50" r="42"/></svg><b>0</b><small>KM/H</small><i class="chp"><em></em></i>'; document.body.appendChild(sp);
      const rb = document.createElement('button'); rb.id = 'bRadio'; rb.setAttribute('aria-label', 'Car radio: next station (R)'); rb.innerHTML = svgI('radio'); rb.addEventListener('pointerdown', ev => { ev.preventDefault(); ev.stopPropagation(); nextStation(); }); document.body.appendChild(rb);
      const rc = document.createElement('div'); rc.id = 'radioCard'; document.body.appendChild(rc); }
    { const rb = $('#bRadio'); if (!P.car && radioNow()) radio(null); rb.classList.toggle('on', !!P.car); rb.classList.toggle('off', !!P.car && !P.stats.radio && P.stats.radio !== undefined); }
    const c = P.car; sp.classList.toggle('on', !!c); document.body.classList.toggle('driving', !!(c && !c.air)); if ((!c || c.air || paused) && pedalPointers.size) resetPedals();
    const usable=!!(DASH.auto() && !paused && !c.air && !photoOn);
    if (sp.classList.contains('honkable')!==usable) {
      sp.classList.toggle('honkable',usable); sp.tabIndex=usable?0:-1;
      sp.setAttribute('role',usable?'button':'status');sp.setAttribute('aria-label',usable?'Honk (H)':'Speed');
    }
    const warn=usable ? c.proximity||0 : 0;
    const readout=warn?['','NEAR','CLOSE','STOP'][warn]:usable && c.hornTime>0?'BEEP':usable && c.hazard?'⚠':'KM/H';
    if (sp.dataset.readout!==readout || (+sp.dataset.alert||0)!==warn) {
      sp.dataset.readout=readout;sp.querySelector('small').textContent=readout;
      if (warn) sp.dataset.alert=warn; else delete sp.dataset.alert;
    }
    if (c) {
      const gear = c.cruise ? 'SET '+Math.round(c.cruise*.33) : c.v < -4 ? 'R' : drivePad.brake || triggerBrake > 0.14 ? 'STOP' : drivePad.boost || keys.ShiftLeft || keys.ShiftRight ? 'BOOST' : 'D';
      if (sp.dataset.gear !== gear) sp.dataset.gear = gear;
    } else delete sp.dataset.gear; if (c) { const hp = Math.max(0, Math.round(c.hp ?? 100)); if (+sp.dataset.hp !== hp) { sp.dataset.hp = hp; sp.style.setProperty('--hp', hp + '%'); sp.classList.toggle('dmg', hp < 55); sp.classList.toggle('crit', hp < 25); } const k = Math.round(Math.abs(c.v) * 0.33); if (+sp.dataset.k !== k) { sp.dataset.k = k; sp.querySelector('b').textContent = k; sp.querySelector('.fl').style.strokeDashoffset = (198 * (1 - Math.min(1, Math.abs(c.v) / (c.max * 1.3)))).toFixed(1); sp.classList.toggle('hot', Math.abs(c.v) > c.max * 1.05); } } }
  renderUsePrompt();
  padTick();
  if (boss) hudNodes.bossHp.style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
  else if (WB.fight) { hudNodes.bossHp.style.width = WB.hpK * 100 + '%'; const S = WB.shieldInfo, ph = WB.phase, sub = S ? `${EL[S.el].name.toUpperCase()} SHELL · ${EL[SHIELD_WEAK[S.el]].name} breaks it` : ph === 'rise' ? 'SMASH THE PYLONS' : 'CORE EXPOSED'; const sm = $('#bossbar small'); if (sm.textContent !== sub) { sm.textContent = sub; sm.style.color = S ? EL[S.el].col : ''; } }
  if ((hudT -= dt) > 0) return; hudT = 0.25; jobsTick(); npcTick();
  { const ci = (P.x / T) | 0, cj = (P.y / T) | 0; let wet = 0; for (let j = -7; j <= 7; j += 1) for (let i = -7; i <= 7; i += 1) { const t = world.tileAt((ci + i) * T, (cj + j) * T); if (t !== undefined && solidTile(t)) wet += shoreWeights[(j+7)*15+i+7]; }
    tension(P.dead || !started ? 0 : 1 - P.hp / (P.maxHp * 0.4));
    muffle(slow > 0.08 && !paused); space(SUB.inside ? 0.34 : indoor ? 0.2 : 0.05);
    const home=ROOM.chapter==='keeperHome'||ROOM.chapter==='washHome'?ROOM.view():null;
    const fire=home?1/(1+.085*((P.x/T-home.x-7)**2+(P.y/T-home.y-.89)**2)):0;
    const inside = indoor||home ? 0.12 : 1; ambience(Math.min(1, wet / 9 + (clock.intensity || 0) * .48) * inside, (FLOOR === 2 ? 0.25 : 0.24 + (clock.wind || 1)*.14 + (clock.blizzard ? 0.55 : 0) + (clock.night ? 0.1 : 0)) * inside,fire); }
  const remaining=sunset(clock.lightSeason)-clock.t, toNight=remaining*dayLength();
  const zone = warded() && !RMPG.on ? '<strong style="color:#6bffca">◆ SAFE</strong>' : 'F' + FLOOR;
  hudMarkup($('#clock'),exploringEclipse()?ageLabel(P.stats.lostForest)+' · Day '+clock.day:onForestPath()?(childActive()&&childBeat()?.asElias?'':(inWard(P.stats.lostForest)?'Aozora':'Lost Forest')+' · ')+(childActive()?(childBeat()?.asElias?'Elias · Seven years earlier'+(childBeat().chapterDay?' · Day '+childBeat().chapterDay:''):'Age '+(childBeat()?.age||7)):'Age '+P.stats.lostForest.age):remaining>0&&remaining<.14 ? `<b class="warn">☾ Night in ${Math.ceil(toNight)}s</b><span>${zone}</span>` : `<b>${gameTime()}</b><span>${clock.night ? '☾' : '☀'} Day ${clock.day}</span><span>${zone}</span>`);
  if(exploringEclipse()){
    const meter=$('#fieldProgress');
    if(meter && (meter._level!==P.lvl || meter._xp!==P.xp)){
      const goal=needXP(P.lvl);
      meter._level=P.lvl;meter._xp=P.xp;
      hudText(meter.firstElementChild,'Lv '+P.lvl);
      hudText(meter.lastElementChild,P.xp+' / '+goal+' XP');
      meter.style.setProperty('--earned',pct(P.xp,goal));
    }
  }
  hudText($('#lvl'),P.lvl); hudText($('#pname'),P.name||'You'); hudText($('#pcash'),cash(P.inv.coin||0));
  if(!onForestPath()&&!exploringEclipse()) { const pm = (name, who, col, hp, star) => `<div class="pm ${star ? 'in' : ''}" data-who="${who}" style="--c:${col}"><b>${star ? '★ ' : ''}${name}</b><div><i style="width:${(hp * 100).toFixed(0)}%;background:${hp > 0.5 ? '#5fe0c8' : hp > 0.25 ? '#8fd3ff' : '#ff6a8a'}"></i></div></div>`;
    const rows = [...[...peerParty].map(id => net.peers.get(id)).filter(Boolean).map(p => pm(p.name || 'Wanderer', p.id, '#3ddc84', p.maxHp ? p.hp / p.maxHp : 1, true)),
      ...bots.slice().sort((a, b) => (b.party ? 1 : 0) - (a.party ? 1 : 0) || dist(a, P) - dist(b, P)).map(b => pm(b.name, b.name, b.art.scarf[0], b.hp / b.max, b.party))].slice(0, 3).join('');
    if (rows !== partyHtml) { partyHtml = rows; $('#party').innerHTML = rows; } }
  const nearby=partyNear();
  hudMarkup($('#buffs'),EATS.badge() + (indoor ? `<span class="buff warm">⌂ Home</span>` : '') + (nearby ? `<span class="buff rest">◆ Party +${nearby * 10}% XP</span>` : '') + (P.stats.restXP > 0 ? `<span class="buff rest">✦ Well rested +50% XP</span>` : '') + (P.rested ? `<span class="buff rest">◷ Rested ${Math.ceil(P.rested)}s</span>` : '') + (clock.blizzard ? `<span class="buff bliz">❄\uFE0E Blizzard</span>` : '') + (nearFire(P.x, P.y) ? `<span class="buff warm">♨\uFE0E Warm</span>` : ''));
  hudText($('#who'),`● ${1 + bots.length + net.peers.size} here`);
  phoneBadge('bag', gearReady());
  renderQuest();
}
// skill buttons take a cool or pink accent in the HUD (the world effects keep their own colours)
const UI_AC = { comet: '#7fd8ff', whirl: '#5fe0c8', flurry: '#c99bff', flare: '#ff8a7a', cross: '#ff7aa8' };
// the action button: [verb, what it acts on, icon]. Internal action names (a.k) stay as they are
const USE_LABEL = { Drink: ['Buy', 'Drink · $2', 'hand'], Sit: ['Sit', 'Bench', 'hand'], Stand: ['Stand', 'Up you get', 'hand'], Metro: ['Metro', 'Sakura Line', 'hand'], Order: ['Order', 'Street food', 'hand'], Spray: ['Spray', 'Neon tag', 'pen'], 'Grab cash': ['Grab', 'Cash bag', 'key'], 'Open chest': ['Open', 'Chest', 'key'], 'Time trial': ['Start', 'Time trial', 'flag'], Talk: ['Talk', '', 'talk'], Ring: ['Ring', 'Bell', 'bell'], 'Reel!': ['Reel in', 'Bite!', 'hook'], 'Wait…': ['Waiting', 'Line out', 'hook'], Fish: ['Fish', 'Cast a line', 'hook'],
  Trial: ['Start', 'Trial', 'atk'], Open: ['Open', 'Cache', 'key'], Jobs: ['Open', 'Job board', 'job'], Guild: ['Enter', 'Agency', 'agency'], Rest: ['Check in', 'Hotel', 'bed'], Forge: ['Enter', 'Workshop', 'craft'],
  'Pick up':['Pick up','','bag'], Search:['Search','','hand'], Loot: ['Loot','Pockets','bag'], Shop: ['Enter', 'Store', 'store'], Pet: ['Pet', '', 'paw'], Climb: ['Climb', 'Building', 'jump'], Leap: ['Leap', 'Glide down', 'jump'], Grapple: ['Grapple', 'Rooftop', 'jump'], Zipping: ['Release', 'Glide now', 'jump'], Land: ['Land', 'Sky dragon', 'ride'], Fly: ['Fly', 'Helicopter', 'ride'], Hoops: ['Shoot', 'Hoops', 'hand'], Fortune: ['Fortune', 'Draw one', 'hand'], Rampage: ['Rampage', 'Start', 'hand'], 'Sky Wheel': ['Sky Wheel', 'Ride', 'hand'], 'Driving range': ['Tee off', 'Driving range', 'hand'], Balloon: ['Balloon tour', 'Board', 'hand'], Dive: ['Dive', 'Sunken treasure', 'hook'], Diving: ['Diving', 'Hold on', 'hook'], Monorail: ['Board', 'Monorail', 'hand'], Riding: ['Riding', 'Monorail', 'hand'], Gliding: ['Gliding', 'Steer to land', 'ride'], Climbing: ['Climbing', '', 'jump'], Academy: ['Enter', 'Academy', 'school'], Library: ['Enter', 'Library', 'book'], Hospital: ['Enter', 'Hospital', 'cross'], Police: ['Enter', 'Police', 'badge'], Chest: ['Open', 'Chest', 'box'], Pick: ['Pick up', 'Crops', 'leaf'], Sleep: ['Sleep', 'Bed', 'moon'], 'Cook all': ['Cook', 'Furnace', 'flame'], Cook: ['Cook', 'Fire', 'flame'],
  Smelt: ['Smelt', 'Furnace', 'flame'], Feed: ['Add fuel', 'Fire', 'flame'], Write: ['Write', 'Sign', 'pen'], Ascend: ['Enter', 'Gate', 'gate'], Descend: ['Enter', 'Gate', 'gate'], Gate: ['Enter', 'Gate', 'gate'],
  Sealed: ['Locked', 'Gate', 'lock'], Drive: ['Drive', 'Car', 'car'], Exit: ['Get out', 'Car', 'car'], Tune: ['Tune', 'Tune Shop', 'car'], Wash: ['Wash', 'Sakura Wash', 'car'], Washing: ['Washing', 'Sit tight', 'car'], Respray: ['Respray', 'Sakura Wash', 'car'], Leave: ['Leave', 'Aozora Mart', 'store'], ATM: ['ATM', 'Aozora Bank', 'hand'], Board: ['Board', 'Bus', 'car'], 'Get in': ['Get in', 'Cab', 'car'], 'Get out': ['Get out', 'Cab', 'car'], 'Bus stop': ['Stop', 'Get off', 'car'], Browse: ['Browse', 'Shelf', 'store'], Checkout: ['Checkout', 'Till', 'store'], Rob: ['Rob', 'Register', 'atk'], Robbing: ['Hold-up', 'Stay put', 'atk'], Upstairs: ['Exit', 'Stairs', 'store'], 'Board train': ['Board', 'Train', 'car'], 'Tap in': ['Tap in', 'Gates', 'hand'], Gates: ['Gates', 'Open', 'hand'], 'Vault gate': ['Vault', 'Gate', 'atk'], 'Tip $1': ['Tip $1', 'Busker', 'hand'], 'Line map': ['Map', 'Line', 'hand'], Vending: ['Buy', 'Drink', 'hand'], Wait: ['Wait', 'Train', 'hand'], Home: ['Home', 'Your place', 'store'], 'Buy home': ['Buy', 'House', 'store'], Tour: ['Tour', 'House', 'store'], Wardrobe: ['Change', 'Wardrobe', 'hand'], Laptop: ['Laptop', 'Desk', 'hand'], Relax: ['Relax', 'Couch', 'hand'], 'Watch TV': ['Watch', 'TV', 'hand'], Fridge: ['Eat', 'Fridge', 'hand'], Trophies: ['Look', 'Shelf', 'hand'] };
// the verbs inside the buildings downtown (js/rooms.js): the button's word and icon
const ROOM_LABEL = { Enter: ['Enter', '', 'store'], Leave: ['Leave', '', 'store'], Jobs: ['Jobs', '', 'job'], Board: ['Read', '', 'job'], Rankings: ['Look', '', 'agency'], Sit: ['Sit', '', 'hand'], 'Check in': ['Check in', '', 'bed'], Lounge: ['Order', '', 'hand'], Elevator: ['Call', '', 'hand'], Luggage: ['Look', '', 'hand'],
  Forge: ['Forge', '', 'craft'], Workbench: ['Craft', '', 'craft'], Anvil: ['Hammer', '', 'craft'], Motorbike: ['Look', '', 'ride'], Classes: ['Classes', '', 'school'], Enrol: ['Enrol', '', 'school'], Read: ['Read', '', 'book'], Librarian: ['Ask', '', 'book'], Study: ['Study', '', 'book'], Globe: ['Spin', '', 'hand'],
  Reception: ['Check in', '', 'cross'], 'Lie down': ['Treat', '', 'cross'], Vending: ['Buy', '', 'hand'], 'Front desk': ['Ask', '', 'badge'], Wanted: ['Bounties', '', 'badge'], 'Holding cell': ['Look', '', 'lock'], Computer: ['Read', '', 'badge'], 'Control panel': ['Check', '', 'hand'], Toolbox: ['Search', '', 'box'],
  Order: ['Order', '', 'hand'], Jack: ['Jack', '', 'car'], Rescue: ['Rescue', '', 'paw'], 'Return cat': ['Return', '', 'paw'], Dance: ['Dance', '', 'hand'], Request: ['Request', '', 'hand'], Bar: ['Order', '', 'hand'], 'Try on': ['Try on', '', 'hand'], Mirror: ['Style', '', 'hand'], Cashier: ['Talk', '', 'talk'], Play: ['Play', '', 'hand'], 'Claw machine': ['Play $1', '', 'hand'], Prizes: ['Prizes', '', 'box'], Run: ['Run', '', 'jump'], Lift: ['Lift', '', 'atk'], Punch: ['Punch', '', 'atk'] };
const chapterIcons={
  Inspect:'loopMark',Touch:'postMark',Light:'flame',Knock:'door',Tug:'spool',
  Practice:'spool','Take cord':'spool',Bind:'spool',Answer:'talk','Thank him':'talk',
  'Keep lit':'flame',Unlatch:'shutter','Climb out':'shutter',Season:'stew','Swap bowls':'stew',
  'Take peel':'leaf','Share meal':'stew','Set spoon':'stew',
  Look:'eye','Look out':'eye','Read tracks':'eye',Hush:'hush','Throw voice':'bell','Hang the bell':'bell','Go in':'door',Home:'door',
  'Sit down':'seat','Stand straight':'postMark',Measure:'spool',Inside:'door',Winter:'book',Stand:'seat'
};
function useLabel(a) {
  if(a.bank)return [a.k,a.sub,'bag'];
  if(a.bird||a.plank)return [a.k,a.sub,'book'];
  if(a.animal||a.waveHome)return [a.k,a.sub,'hush'];
  if(a.roadStop)return [a.k,a.sub,"bag"];
  if(a.resumeChapter||a.roadBoard)return [a.k,a.sub,'book'];
  if(a.rock)return [a.k,a.sub,'jump'];
  if(a.forest&&a.k==='Throw voice')return [a.k,CH.rung>=2?'Short echo':'Lure away','bell'];
  if(a.forest&&a.k==='Hush')return ['Hush','Hold still','hush'];
  if(a.visits)return [a.k,a.sub,'book'];
  if(a.listenBug)return ['Listen','Cricket','bell'];
  if(a.flourMemory)return ['Flour map','Remember','book'];
  if(a.supper)return ['Supper','With Elias','stew'];
  if(a.forest&&a.k==='Touch'&&P.stats.lostForest?.supperWalk==='going')return ['Touch','Skip meal','postMark'];
  if(a.chapterRoom||a.act?.wing)return [a.k,a.sub,'door'];
  if(a.act?.course)return [a.k,a.sub,'book'];
  if(a.forest||a.job||a.resident||a.story){
    const icon=a.resident?'talk':chapterIcons[a.k];
    if(icon)return [a.k,a.sub||'',icon];
  }
  if(a.forest&&a.k==='Rest')return ['Rest','Age 15 · Eclipse','moon'];
  const l = ((a.act || a.room || a.tc || a.rescue) && ROOM_LABEL[a.k]) || USE_LABEL[a.k] || [a.k, '', 'hand']; if (a.sub) return [l[0], a.sub, l[2]]; if (a.k === 'Pet') return [l[0], a.an.name, l[2]]; if (a.k === 'Drive') return [l[0], CAR_NAME[a.cr.model] || 'Car', l[2]]; if (a.k === 'Exit') return [P.car.bike || P.car.boat ? 'Get off' : l[0], CAR_NAME[P.car.model] || 'Car', l[2]]; return a.k === 'Talk' && a.np ? [l[0], a.np.name, l[2]] : a.k === 'Rest' ? [l[0], `Hotel · ${cash(4 + FLOOR * 2)}`, l[2]] : l; }
function gameTime(){return civilTime(clock.t)}
function weatherNote(){
  const light=clock.lightSeason;
  const date=onForestPath()?'':' · Day '+((clock.day-1)%7+1)+' of 7';
  return '<article class="jentry"><h3>'+(clock.season||seasonOf(clock.day))+date+' · '+gameTime()+
    ' · '+(clock.front?.kind||'Clear')+'</h3><p>Sunrise '+civilTime(sunrise(light))+
    ' · Sunset '+civilTime(sunset(light))+'</p></article>';
}

/* ---------- the social layer (js/social.js): friends, messages, crews, mail ---------- */
const SOC = initSocial({ P, $, esc: t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), sfx, toast, chat, give, banner, save, cash, phoneBadge: (k, on) => phoneBadge(k, on),
  inWorld: n => bots.some(b => b.name === n), inParty: n => !!(bots.find(b => b.name === n) || {}).party, worldNames: () => bots.map(b => b.name),
  distOf: n => { const b = bots.find(x => x.name === n); return b ? mapMetres(dist(b, P) / T) + ' m' : ''; },
  invite: n => { const b = bots.find(x => x.name === n); if (!b || b.party || partySize() >= 2 + 0) return; b.party = true; emote(b, 'cheer'); botSay(b, pick(['omw!', 'joined o7', 'party up!'])); toast(`${n} joined your party.`); sfx('quest'); },
  meet: n => { const b = bots.find(x => x.name === n); if (b) { closePhone(); openSocial(b); } },
  feat: () => checkFeats(), trinket: r => dropTrinket(P.x, P.y, r), renderInv: () => renderInv(), week: () => riftWeek(), day: () => clock.day, me: () => P.name,
  itemIcon: k => k === 'coin' ? '<i class="gi">💵</i>' : k === 'trinket' ? '<i class="gi">💎</i>' : `<img src="${ICON_URL[k]}" alt="${ITEM_NAMES[k]}">`,
  riftView: () => riftView(), riftClick: t => { const r = t.closest('[data-rift]'); if (!r) return false; riftQueue(+r.dataset.rift); return true; } });
/* ---------- the phone: one button under the minimap slides it up; each app opens the screen it stands for, and closing that screen comes back here ---------- */
// [name, icon, tile gradient, open, one-way (does not come back to the phone)]
// work and the GPS (js/work.js): shifts from the phone, stops marked on the map, directions along the streets
const NOTOWNS = [], sideAll = { r: null, z: null, list: [] };
const HELI_FARE = 40;
const TOWN_SHOP_NAME = { cafe: 'Kissaten', ramen: 'Ramen-ya', boutique: 'Threads', gym: 'Dojo' };
// where things may be put down: not in a traffic lane, not inside a building, not in the water (all in tiles)
const SITE = (() => { let rects = null, forW = null;
  const R = () => { if (forW !== world) { forW = world; rects = world.objects.filter(o => o.rect && !o.gone).map(o => o.rect); } return rects; };
  const lane = (tx, ty) => { const i = tx | 0, j = ty | 0; return !!world.road && i >= 0 && j >= 0 && i < N && j < N && world.road[j * N + i] === 3; };
  const inB = (tx, ty, m = 0) => R().some(r => tx > r[0] - m && tx < r[0] + r[2] + m && ty > r[1] - m && ty < r[1] + r[3] + m);
  const wet = (tx, ty) => { const i = tx | 0, j = ty | 0; return i < 1 || j < 1 || i >= N - 1 || j >= N - 1 || solidTile(world.tiles[j * N + i]); };
  const ok = (tx, ty, m = 0.5) => !wet(tx, ty) && !lane(tx, ty) && !inB(tx, ty, m);
  const settle = (tx, ty, max = 10) => { if (ok(tx, ty)) return { x: tx, y: ty }; for (let d = 1; d <= max; d++) for (let k = 0; k < 8 + d * 4; k++) { const a = k / (8 + d * 4) * 6.283, x = tx + Math.cos(a) * d, y = ty + Math.sin(a) * d; if (ok(x, y)) return { x, y }; } return { x: tx, y: ty }; };
  const roadNear = (tx, ty, r) => { if (!world.road) return false; const i0 = tx | 0, j0 = ty | 0; for (let j = Math.max(0, j0 - r); j <= Math.min(N - 1, j0 + r); j++) for (let i = Math.max(0, i0 - r); i <= Math.min(N - 1, i0 + r); i++) if (world.road[j * N + i]) return true; return false; };
  return { lane, inB, wet, ok, settle, roadNear }; })();
const EMPIRE = initEmpire({ gainXP: n => gainXP(n), busy: () => !!(boss || WORK.cur || MONO.riding || RMPG.on || aloft() || GOLF.on), depot: () => { const C = FLOOR === 1 && world.town && world.town.city; return C ? citySpot(4, 26, { x: C.si + 0.5, y: C.sj + 0.5 }) : null; }, P, T, sfx, toast, banner, cash, save, esc: t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), towns: () => (FLOOR === 1 && world.town && world.town.hamlets) || NOTOWNS, roadside: () => WORK.roadside(), setMark: m => setMark(m), zones: () => BRAWL.zones(), shopName: H => `${H.name} ${TOWN_SHOP_NAME[H.shop] || 'Shop'}` });
const WORK = initWork({ hospital: () => { const h = FLOOR === 1 && world.town && (world.town.houses || []).find(h => h.kind === 'hospital'); return h ? { x: h.door.x / T, y: h.door.y / T + 1.5 } : null; }, owns: id => EMPIRE.owns(id), P, $, esc: t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), sfx, toast, chat, give, banner, gainXP, addGp, save, cash, T, SOC, phoneBadge: (k, on) => phoneBadge(k, on),
  city: () => FLOOR === 1 && world.town && world.town.city || null,
  spot: (lo, hi, from) => citySpot(lo, hi, from), bounties: () => BRAWL.bounties(), flying: () => PK.flying, heliUp: () => !P.car && !boss && !P.dead && PK.fly(true, true), padFree: (x, y) => { for (const [a, b] of [[0, 0], [2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4], [1.7, 1.7], [-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7]]) { const px = (x + a) * T, py = (y + b) * T, k = Math.floor(y + b) * N + Math.floor(x + a); if (!walkable(px, py) || world.tileAt(px, py) === STONE || (world.road && world.road[k]) || blocked(px, py, 6)) return false; } return true; }, ambush: (x, y) => !BRAWL.gang && BRAWL.ambush(x, y), dropCash: (x, y, v, wal) => MONEY.drop(x, y, v, wal), N, towns: () => (FLOOR === 1 && world.town && world.town.hamlets) || NOTOWNS, day: () => clock.day, carInfo: () => P.car, takeCar: () => { P.car = null; engine(false); radio(null); unstick(); },
  setMark: m => setMark(m), markOf: () => markOf(), routeInfo: () => MAP.route ? { m: mapMetres(routeLen(MAP.route)) } : null,
  inCar: () => !!P.car, carSpeed: () => P.car ? Math.abs(P.car.v) : 0, crashes: () => P.stats.crashes || 0,
  npcAt: id => npcs.find(n => n.id === id) });
function citySpot(lo, hi, from) { // a random stretch of pavement in the city, between lo and hi tiles from you (or from a point)
  const C = world.town && world.town.city, fx = from ? from.x : P.x / T, fy = from ? from.y : P.y / T; let best = null; if (!C) return { x: fx + 6, y: fy };
  for (let k = 0; k < 400; k++) { const i = C.si + ((Math.random() * (C.EXT * 2 + 1)) | 0) - C.EXT, j = C.sj + ((Math.random() * (C.EXT * 2 + 1)) | 0) - C.EXT; if (i < 0 || j < 0 || i >= N || j >= N || world.road[j * N + i] !== 4 || blocked((i + 0.5) * T, (j + 0.5) * T, 5)) continue;
    const d = Math.hypot(i + 0.5 - fx, j + 0.5 - fy); if (d >= lo && d <= hi) return { x: i + 0.5, y: j + 0.5 }; if (!best || Math.abs(d - (lo + hi) / 2) < best[1]) best = [{ x: i + 0.5, y: j + 0.5 }, Math.abs(d - (lo + hi) / 2)]; }
  return best ? best[0] : { x: fx + 6, y: fy };
}
// the city's animals (js/fauna.js) and its civic block (js/civic.js)
// elements: arts and the storm carry one, foes keep it as an aura, and two different ones react
const ELEM = initElements({ enemies: () => enemies, damage, float, burst, bolt, sfx, shake, floor: () => FLOOR, rain: () => !!clock.rain && !indoor,
  ring: (x, y, r, col) => rings.push({ x, y, life: 0.45, max: 0.45, r, col }), onReact: k => { const s = (P.stats.reacts ||= {}); s[k] = (s[k] || 0) + 1; if (!onForestPath() && s[k] === 1 && RX_TIP[k]) toast(RX_TIP[k], 4200); } });
const RX_TIP = { melt: 'Melt! Pyro on Cryo (or the other way) hits much harder.', vaporize: 'Vaporize! Pyro and Hydro: a far bigger hit. Rain soaks foes in Hydro.',
  overload: 'Overloaded! Pyro meets Electro and blows everything back.', frozen: 'Frozen! Cryo on a wet foe locks it in ice. Strike it to shatter.',
  superconduct: 'Superconduct! Cryo and Electro: foes nearby take 40% more damage for a while.', charged: 'Electro-Charged! Shocks over time, and arcs to every wet foe close by.',
  swirl: 'Swirl! Gale Whirl spreads the element it touches to everyone around.', shatter: 'Shatter! A frozen foe breaks for bonus damage.' };
// the party: four heroes to swap between, each infusing their combo finisher with an element
const PARTY = initParty({ P, sfx, save: () => save(), glass: n => earnGlass(n), burst, float, toast, ring: (x, y, r, col) => rings.push({ x, y, life: 0.5, max: 0.5, r, col }),
  full: id => { if (!r3) return null; return r3.portrait({ ...P.look, avatar: id }, { yaw: 0.32, hi: 1, extra:{age:heroAge(P.stats.lostForest)} }); },
  onSwap: () => { save(); }, blocked: () => 'This is one hero\u2019s story. They stay with you to the end.' });
// Wishes: Star Glass earned in the city, spent on the banner in the phone's Wishes app
const wishArt = {};
const WISH = initWish({ P, sfx, save, toast, gainXP, give, HEROES: PARTY.HEROES, EL_COL: PARTY.EL_COL,
  wepsMissing: () => ['bat', 'pistol', 'smg', 'shotgun', 'rifle'].filter(k => !WS().own.includes(k)), wepName: k => WEP[k].name, wepHtml: k => wepArt(k),
  ownWep: id => { const s = WS(); if (s.own.includes(id)) return; s.own.push(id); s.own.sort((a, b) => WEP_ORDER.indexOf(a) - WEP_ORDER.indexOf(b)); if (WEP[id].gun) { s.mag[id] = WEP[id].mag; s.res[id] = (s.res[id] || 0) + WEP[id].mag * 2; } hotbar(true); },
  petsMissing: () => ['shiba', 'cat', 'whelp'].filter(k => !(P.stats.pets || []).includes(k)), petName: k => PETS[k][0], ownPet: k => { const own = (P.stats.pets ||= []); if (!own.includes(k)) own.push(k); if (!P.stats.pet) P.stats.pet = k; },
  iconUrl: k => ICON_URL[k], pause: () => {}, done: () => { if (phoneOpen() && phView === 'wish') renderPhoneApp(); },
  heroArt: id => heroArtOf(id) });
function heroArtOf(id) { const key=heroAge(P.stats.lostForest)+"/"+id; if (wishArt[key]) return wishArt[key]; if (!r3) return null; try { const c = r3.portrait({ ...P.look, avatar: id }, { yaw: 0.32, hi: 1, extra:{age:heroAge(P.stats.lostForest)} }); return c ? (wishArt[key] = c.toDataURL('image/png')) : null; } catch (e) { return null; } }
const RELIC = initRelics({ P, sfx, save, toast, float, heroArt: id => heroArtOf(id) });
function earnGlass(n) { try { WISH.earn(n); } catch (e) { return; } float(P.x, P.y - 58, `+${n} Star Glass`, '#ff9ae6'); }
$('#heroes').addEventListener('click', e => { if (PARTY.click(e)) e.stopPropagation(); });
// daily commissions: four small tasks a day from the Daily app
// where the Spire is fought: the ring of stones if this world has one, else the nearest open meadow beyond the city's edge
const SPIRE_AT = new WeakMap();
function spireAt() {
  if (world.trial) return { x: world.trial.x, y: world.trial.y }; if (SPIRE_AT.has(world)) return SPIRE_AT.get(world);
  const ok = openGround;
  let at = null; for (let d = 560; d < 2400 && !at; d += 32) for (let k = 0; k < 48 && !at; k++) { const an = k / 48 * Math.PI * 2 + d * 0.01, x = Math.round(world.spawn.x + Math.cos(an) * d), y = Math.round(world.spawn.y + Math.sin(an) * d * 0.85); if (ok(x, y)) at = { x, y }; }
  SPIRE_AT.set(world, at); return at;
}
// the city is a safe zone: monsters never spawn in it, never follow you into it, and raids, the Rift and the floor boss all
// happen at the Gate, a tear in the air out past the city's west kerb (Solo Leveling style), never on its streets
// The city camera and Ilsa both use full-screen tap targets. A 1.2 s
// simulation timer can beat the wall-clock dialogue timer on fast devices.
let introPending = false;
let cityCutT = 0; function cityCut(dt) { // the first time you walk into downtown, the camera rises for a look at it
  if (introPending || P.stats.cutCity || P.jT > 0 || P.jz > 0 || FLOOR !== 1 || P.car || P.dead || boss || cine || busyUi() || document.body.classList.contains('cine') || !inCityPx(P.x, P.y, -4)) { cityCutT = 0; return; } cityCutT += dt; if (cityCutT > 1.2 && cutPlay('city')) P.stats.cutCity = 1; }
function inCityPx(x, y, pad = 0) { const C = world.town && world.town.city; return !!C && Math.abs(x / T - C.si - 0.5) < C.EXT + 1 + pad && Math.abs(y / T - C.sj - 0.5) < C.EXT + 1 + pad; }
const cityFloor = () => !!(world.town && world.town.city);
function nearWalker() { const L = r3 && r3.walkers ? r3.walkers() : []; let best = null, bd = 26; L.forEach((w, i) => { if (w.hide || w.panic > 0 || w.cross) return; const d = Math.hypot(w.x * T - P.x, w.z * T - P.y); if (d < bd) { bd = d; best = [w, i]; } }); return best; }
const GATE_AT = new WeakMap();
function gateAt() {
  if (!cityFloor()) return null; if (GATE_AT.has(world)) return GATE_AT.get(world);
  const tr = world.trial, wb = WB.site; let at = null;
  for (let d = 640; d < 2400 && !at; d += 32) for (let k = 0; k < 40 && !at; k++) { const an = Math.PI + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.16, x = Math.round(world.spawn.x + Math.cos(an) * d), y = Math.round(world.spawn.y + Math.sin(an) * d * 0.85);
    if (nearWard(x,y,6) || (tr && Math.hypot(tr.x - x, tr.y - y) < 300) || (wb && Math.hypot(wb.x - x, wb.y - y) < 260)) continue; if (gateGround(x, y)) at = { x, y }; }
  GATE_AT.set(world, at); return at;
}
function gateGround(x, y) { // land under a 7-tile clearing, off the roads, with nothing solid or leafy right where the Gate stands
  for (let b = -48; b <= 48; b += 16) for (let a = -48; a <= 48; a += 16) { const X = x + a, Y = y + b, i = (X / T) | 0, j = (Y / T) | 0; if (i < 3 || j < 3 || i >= N - 3 || j >= N - 3) return false; const t = world.tileAt(X, Y); if ((t !== GRASS && t !== SNOW && t !== FOREST && t !== STONE) || (world.road && world.road[j * N + i])) return false; }
  return clearOfProps(world,x,y,44,40);
}
function nearObj(f, r) { let best = null, bd = r; nearObjects(P.x, P.y, r, o => { if (!o.gone && f(o)) { const d = Math.hypot(o.x - P.x, o.y - P.y); if (d < bd) { bd = d; best = o; } } }); return best; }
const DRINKS = [['Ramune', '#8fd3ff', 'heal', 22], ['Melon Soda', '#5fe0c8', 'heal', 16], ['Canned Coffee', '#c99a7a', 'food', 25], ['Peach Tea', '#ff9ab8', 'heal', 18], ['Ion Water', '#cfe8ff', 'heal', 26]];
function buyDrink(vm) {
  if (P.inv.coin < 2) { toast('A drink is $2.'); sfx('deny'); return; }
  P.inv.coin -= 2; const D = DRINKS[(Math.random() * DRINKS.length) | 0]; sfx('coin'); setTimeout(() => sfx('can'), 250);
  if (D[2] === 'heal') P.hp = Math.min(P.maxHp, P.hp + D[3]); P.food = Math.min(100, (P.food || 0) + (D[2] === 'food' ? D[3] : 6));
  P.stats.drinks = (P.stats.drinks || 0) + 1; burst(vm.x, vm.y - 14, D[1], 10, 40, 0.5, -20); float(P.x, P.y - 40, `🥤 ${D[0]}${D[2] === 'heal' ? ` +${D[3]} HP` : ' · refreshed'}`, D[1], true);
}
function sitTick(dt) { // on a bench: still, slowly healing, up again the moment you move or anything happens
  const S = P.sit; if (!S) return; if(S.step&&CH.sat)return; S.t += dt;
  if ((P.moving && S.t > 0.4) || P.car || P.dead || boss || P.riding || P.pk) { P.sit = null; return; }
  if (P.hp < P.maxHp) P.hp = Math.min(P.maxHp, P.hp + dt * 4); P.warm = Math.min(100, (P.warm || 0) + dt * 2);
}
// Aozora blocks wild damage at impact, including attacks launched before crossing.
// Street combat uses hurt directly. Rampage is a timed, player-started slime challenge.
function warded(at=P) {
  if(at===P && (inWard(P.stats.lostForest) || KON.inside || SUB.inside || HOME.inside || ROOM.inside))return true;
  return !!world.wards.at(at.x/T,at.y/T);
}
const nearWard=(x,y,pad)=>!!world.wards.at(x/T,y/T,pad);
function wildHit(n, x, y, cause = 'Monster attack') { if (!warded()) hurt(n, x, y, cause); }
function cityGuard() {
  if (!cityFloor()) return;
  for (const e of enemies) {
    if (e.dead || e.gang || e.kind === 'hare' || e.trial || e.ramp || e.spire || e.rift || e.wb || e.wbPart || !warded(e)) continue;
    if (e.raid && gateAt()) {
      const gate = gateAt();
      e.x = gate.x; e.y = gate.y; e.kx = e.ky = 0;
      continue;
    }
    // Despawn without a kill, loot or quest credit. Never push a pursuer into a wall.
    e.dead = e.gone = true;
    if (dist(e, P) < 160) burst(e.x, e.y - 8, '#59ffdc', 6, 36, 0.45, -16);
  }
  enemies = enemies.filter(e => !e.gone);
}
function openGround(x, y) {
  const ok = (x, y) => { for (let b = -72; b <= 72; b += 16) for (let a = -72; a <= 72; a += 16) { const X = x + a, Y = y + b, i = (X / T) | 0, j = (Y / T) | 0; if (i < 3 || j < 3 || i >= N - 3 || j >= N - 3) return false; const t = world.tileAt(X, Y); if ((t !== GRASS && t !== SNOW && t !== FOREST) || (world.road && world.road[j * N + i])) return false; }
    return clearOfProps(world,x,y,96,90); }; // open grass with nothing standing on it, so the camera sees the fight
  return ok(x, y);
}
const SPIRE = initSpire({ P, T, sfx, toast, banner, burst, float, shake, save, ring: (x, y, r, col) => rings.push({ x, y, life: 0.7, max: 0.7, r, col }), music: m => music(m || (clock.night ? 'night' : 'day')),
  at: () => spireAt(), teleport: (x, y) => { closePhone(); closeTalk(); P.riding = false; if (P.car) exitCar(); P.x = x; P.y = y; cam.x = x; cam.y = y; burst(x, y - 8, '#7ab8ff', 16, 60, 0.6, -20); },
  busy: () => boss || trial || duel || raid || rift || clock.hollowAt || P.dead ? 'Not now. Finish what you are doing first.' : null, power: () => P.lvl * 1.5 + (BLADE_DMG[P.blade] || 0) * 2,
  mkEnemy: (k, x, y) => mkEnemy(k, x, y, true), add: e => enemies.push(e), enemies: () => enemies, purge: keep => { enemies = enemies.filter(keep); }, shield: e => giveShield(e),
  tele: (x, y, r, t) => teles.push({ x, y, r, t, max: t, spire: true }), clearTeles: () => { teles = teles.filter(t => !t.spire); }, glass: n => earnGlass(n), relic: t => RELIC.drop(t, 'Hollow Spire'), coin: n => give('coin', n, P.x, P.y - 24),
  feats: () => checkFeats(), close: () => closePhone() });
const BEAT = initBeat({ P, sfx, toast, save, skill: (k, n) => SK.gain(k, n), glass: n => earnGlass(n), start: (ev, lead) => beatStart(ev, lead), stop: () => beatStop(), clock: () => beatClock(), tap: l => beatTap(l), render: () => { if (phView === 'beat') renderPhoneApp(); } });
const PASS = initPass({ P, sfx, toast, banner, save, cash, gainXP, renderInv, glass: n => earnGlass(n), relic: (t, w) => RELIC.drop(t, w), shine: n => { if (P.stats.relics) P.stats.relics.shine += n; },
  phoneBadge: (k, on) => phoneBadge(k, on) });
const DAILY = initDaily({ glass: n => earnGlass(n), relic: (t, w) => RELIC.drop(t, w), P, sfx, toast, banner, gainXP, cash, save, renderInv, checkFeats, phoneBadge: (k, on) => phoneBadge(k, on) });
// street races: the Race app puts you on a grid against three rivals
function lendCar(model) { if (P.riding) ride(false); if (PK.flying) PK.fly(false); P.car = { model, hue: 5.2, a: 0, v: 0, steer: 0, max: CAR_MAX[model] || 270, crashT: 0, loan: true, hp: 100 }; TUNE.fit(P.car); P.vx = P.vy = 0; sfx('door'); radioOn(); chat('', 'The organisers lend you a sports coupe for the race.', 'sys'); }
// stepping into a wind current on foot: it sweeps you off the ground into a glide, and up
function draftTick() {
  if (P.pk || P.car || P.riding || P.swim || P.dead || !started || FLOOR !== 1) return; const top = SHARDS.draftAt(P.x, P.y); if (!top) return;
  P.pk = { mode: 'glide', alt: 0.4, v: 1, gx: 0, gy: 0 }; sfx('dash'); burst(P.x, P.y, '#bff7ee', 10, 50, 0.6, -60);
  if (!P.stats.drafts) toast('A wind current! It carries you up. Steer out of it to glide.', 2600); P.stats.drafts = (P.stats.drafts || 0) + 1;
}
/* ---------- Elemental Sight: hold to sense the world. Colour drains out, a pulse rolls across the ground, and what is hidden
   lights up through walls as the pulse reaches it: Sky Shards, sealed caches, quest goals, people with work for you, elite foes ---------- */
const SIGHT = { latched:false, held: false, on: false, k: 0, wave: 0, list: [], t: 0, swallow: false };
const SIGHT_R = 90; // tiles
function sightTargets() {
  const out = [], px = P.x / T, py = P.y / T, near = (x, y) => Math.hypot(x - px, y - py) < SIGHT_R;
  for (const q of SHARDS.visible(P.x, P.y, SIGHT_R * T)) if (near(q.x / T, q.y / T)) out.push({ x: q.x / T, y: q.y / T, alt: q.alt || 0, col: '#8fdcff', kind: 'shard' }); // shards keep pixels; alt is in tiles
  for (const o of world.objects) if (o.type === 'cache' && !o.gone && !cacheOpen(o) && near(o.x / T, o.y / T)) out.push({ x: o.x / T, y: o.y / T, alt: 0, col: '#c9a8ff', kind: 'cache' });
  for (const q of CHESTS.hidden()) if (near(q.x, q.y)) out.push({ x: q.x, y: q.y, alt: q.alt, col: CHESTS.TIER[q.tier].col, kind: 'chest' });
  if (qtCache && !(qtCache.dead || qtCache.gone || qtCache.down)) out.push({ x: qtCache.x / T, y: qtCache.y / T, alt: 0, col: '#8fe9dc', kind: 'goal' });
  for (const n of npcs) { const st = npcState(n); if ((st === 'offer' || st === 'ready') && near(n.x / T, n.y / T)) out.push({ x: n.x / T, y: n.y / T, alt: 0, col: '#5affc8', kind: 'npc' }); }
  for (const e of enemies) if (!e.dead && (e.rare || e.shield) && near(e.x / T, e.y / T)) out.push({ x: e.x / T, y: e.y / T, alt: 0, col: '#ff5a6e', kind: 'foe', e });
  return out;
}
function latchSight(on) {
  SIGHT.latched = on;
  $('#bSight').setAttribute('aria-pressed',String(on));
}
$('#bSight').addEventListener('click', () => {
  if (SET.tapSight && started && !paused) latchSight(!SIGHT.latched);
});
options.listen(key => {
  applyUi();
  if (!SET.tapSight) latchSight(false);
  if (SET.steady || SET.reduceMotion) { trauma = 0; kick.x = kick.y = 0; }
  // Keep duplicate controls in the Play and Controls panes in sync without
  // replacing the original button while the dialog owns focus.
  const control = document.querySelector('#bag [data-set="' + key + '"]');
  if (control) {
    control.classList.toggle('on', !!SET[key]);
    control.setAttribute('aria-checked',String(!!SET[key]));
  }
});
function sightTick(dt) {
  if (SIGHT.latched && (P.dead || P.car || buildOn || photoOn)) latchSight(false);
  const want = (SIGHT.held || SIGHT.latched) && started && !P.dead && !P.car && !photoOn && !overlayOpen();
  if (want && !SIGHT.on) { SIGHT.on = true; SIGHT.wave = 0; SIGHT.t = 0; SIGHT.list = sightTargets(); sfx('sight'); P.stats.sights = (P.stats.sights || 0) + 1;
    const n = SIGHT.list.filter(q => q.kind === 'shard').length; if (P.stats.sights === 1) toast(n ? `${n} Sky Shard${n > 1 ? 's' : ''} nearby` : 'Sight reveals hidden objects.', 2600); }
  if (!want && SIGHT.on) SIGHT.on = false;
  SIGHT.k += ((SIGHT.on ? 1 : 0) - SIGHT.k) * Math.min(1, dt * (SIGHT.on ? 4 : 3));
  if (SIGHT.on) { SIGHT.wave = Math.min(SIGHT_R + 10, SIGHT.wave + dt * (30 + SIGHT.wave * 0.9)); SIGHT.t += dt; if (SIGHT.t > 0.5) { SIGHT.t = 0; SIGHT.list = sightTargets(); } }
  for (const q of SIGHT.list) if (q.e) { q.x = q.e.x / T; q.y = q.e.y / T; }
}
/* ---------- car damage: every hard knock dents the engine. Under half it smokes white, under a quarter black, and under a tenth it
   catches fire and burns down: get out, or ride it to the bang. The Tune Shop fixes it for nothing ---------- */
const wrecks = [];
function carHurt(c, n) { if (!c || c.loan || n <= 0) return; c.cruise=0; const was = c.hp ?? 100; c.hp = Math.max(0, was - n); RELAY.damage();
  if (was >= 55 && c.hp < 55) toast('The engine is smoking. The Tune Shop on the east avenue fixes it free.', 2400);
  if (was >= 10 && c.hp < 10) { c.burn = 0; toast('Engine fire! Get out before it blows!', 2600); sfx('steam'); } }
function carTick(dt) {
  for (const w of wrecks) if (w.t > 0) w.t -= dt;
  const c = P.car; if (!c || c.loan) return;
  if (c.hp < 10) { c.burn = (c.burn || 0) + dt; c.hp -= dt * 2.2; if (Math.random() < dt * 3) sfx('crack2'); if (c.hp <= 0) carBoom(); }
}
function carBoom() {
  const c = P.car; if (!c) return; if (c.bike) { c.thrown = 260; bikeThrow(); sfx('boom'); burst(P.x, P.y, '#ff6a3a', 20, 100, 0.8, -40); burst(P.x, P.y, 'smoke', 10, 40, 1.4, -30); P.stats.bikeHp = 100; return; } const x = P.x, y = P.y, o = { type: 'wreck', model: c.model, x, y, yaw: c.a, hue: c.hue, r: 0, solid: false };
  P.car = null; engine(false); radio(null); TUNE.leave(false); world.add(o); for (const s2 of [-0.75, 0.75]) world.add({ type: 'block', x: x + Math.sin(c.a) * s2 * T, y: y + Math.cos(c.a) * s2 * T, r: 9.5, solid: true, car: true });
  wrecks.push({ x, y, t: 45 }); if (Math.random() < 0.3) STK.shock('KAZE', 0.05, 'Another wreck downtown. Kaze Motors sells a replacement.'); if (c.mine) { delete P.stats.myCar; toast('Your car is gone. The Tune Shop can make you another.', 2600); }
  for (const side of [1, -1]) { const ex = x + Math.cos(c.a) * side * 26, ey = y - Math.sin(c.a) * side * 26; if (!blocked(ex, ey, 5)) { P.x = ex; P.y = ey; break; } } unstick();
  hurt(26, x, y, 'Vehicle wreck'); shake(1); sfx('boom'); flash = 0.35; burst(x, y, '#ff6a3a', 24, 120, 0.8, -40); burst(x, y, '#ff3a5a', 14, 90, 0.7, -20); burst(x, y, 'smoke', 14, 40, 1.6, -30);
  for (const e of enemies) if (!e.dead && Math.hypot(e.x - x, e.y - y) < 56) damage(e, 45, Math.atan2(e.y - y, e.x - x), { fin: true });
  P.stats.booms = (P.stats.booms || 0) + 1; banner('WRECKED', CAR_NAME[c.model] ? CAR_NAME[c.model].toUpperCase() : 'CAR', 'Find another set of wheels'); save();
}
// the Tune Shop (js/tune.js): paint, underglow, spoiler and engine for the car you drive under its arch; tuned cars are yours
const TUNE = initTune({ P, T, N, sfx, toast, banner, save, renderInv, owned: (m, was) => ownedCar(m, was), world: () => world, carName: m => CAR_NAME[m] || 'Car', city: () => FLOOR === 1 && world.town && world.town.city || null, setMark,
  near: roadSpot, blockCar: o => { const fx = Math.sin(o.yaw), fy = Math.cos(o.yaw); for (const s2 of [-0.75, 0.75]) world.add({ type: 'block', x: o.x + fx * s2 * T, y: o.y + fy * s2 * T, r: 9.5, solid: true, car: true }); },
  nearBlocks: o => nearObjects(o.x, o.y, 28, b => { if (b.type === 'block' && b.car && Math.hypot(b.x - o.x, b.y - o.y) < 20) b.gone = true; }), onOpen: on => { if (on) { closeTalk(); if (P.car && P.car.hp < 100) { P.car.hp = 100; P.car.burn = 0; P.car.warned = 0; toast('Dents out, smoke gone: the repair is on the house.', 2200); } } }, paint: m => r3 && r3.carPaint ? r3.carPaint(m) : null,
  clear: sp => nearObjects(sp.x * T, sp.y * T, 4 * T, o => { if (o.type === 'car' && !o.mine && Math.abs(o.y - sp.y * T) < 3.6 * T) { o.gone = true; nearObjects(o.x, o.y, 28, b => { if (b.type === 'block' && b.car && Math.hypot(b.x - o.x, b.y - o.y) < 20) b.gone = true; }); } }) });
// a free stretch of street (not pavement) lo..hi tiles from you, with the way the lane runs
function roadSpot(lo, hi) {
  const C = world.town && world.town.city; if (!C) return null; let best = null;
  for (let k = 0; k < 600; k++) { const i = C.si + ((Math.random() * (C.EXT * 2 + 1)) | 0) - C.EXT, j = C.sj + ((Math.random() * (C.EXT * 2 + 1)) | 0) - C.EXT; if (i < 1 || j < 1 || i >= N - 1 || j >= N - 1 || world.road[j * N + i] !== 3) continue;
    const x = (i + 0.5) * T, y = (j + 0.5) * T; if (blocked(x, y, 9) || nearest('car', x, y, 30)) continue; const d = Math.hypot(i + 0.5 - P.x / T, j + 0.5 - P.y / T);
    const vert = world.road[(j - 1) * N + i] === 3 && world.road[(j + 1) * N + i] === 3, s = { x: i + 0.5, y: j + 0.5, yaw: vert ? 0 : Math.PI / 2 };
    if (d >= lo && d <= hi) return s; if (!best || Math.abs(d - (lo + hi) / 2) < best[1]) best = [s, Math.abs(d - (lo + hi) / 2)]; }
  return best && best[1] < 30 ? best[0] : null;
}
// the Garage app: your tuned car brought round, your mount, the dragon
function garageView() {
  const my = P.stats.myCar, mounts = P.stats.mounts || [], rows = [DASH.view(CAR_NAME[P.car?.model] || 'Car')];
  const L = myCars(), sel = P.stats.carSel || 0, mm = c => [c.mods && c.mods.glow ? 'underglow' : '', c.mods && c.mods.wing ? 'spoiler' : '', c.mods && c.mods.tune ? 'engine +' + c.mods.tune * 8 + '%' : ''].filter(Boolean).join(' · ');
  rows.push('<div class="rcard" style="--c:#ffad70"><div class="rinfo"><b>Relay</b><span>Courtesy car · dispatch · repairs</span></div><button class="rgo" data-g="relay">Call</button></div>');
  L.forEach((c, i) => { const on = P.car && P.car.mine && i === sel, img = r3 && r3.carShot ? r3.carShot(c.model, c.hue) : null;
    rows.push(`<div class="rcard gcar" style="--c:#5affc8">${img ? `<img class="gthumb" src="${img}" alt="">` : ''}<div class="rinfo"><b>${CAR_NAME[c.model] || 'Car'}</b><span>${on ? 'Driving now' : mm(c) || 'Stock'}</span><small>Brought to the nearest kerb</small></div><button class="rgo" data-g="car:${i}"${on ? ' disabled' : ''}>${on ? 'Yours' : 'Deliver'}</button></div>`); });
  rows.push(`<div class="rcard" style="--c:#ff6ad5"><div class="rinfo"><b>${L.length ? 'Want another?' : 'No car yet'}</b><span>Aozora Motors delivers new cars to your kerb</span><small>Or tune any car at the Tune Shop and it is yours</small></div><button class="rgo" data-g="motors">Shop</button></div>`);
  const journal=['Silver bream','Bluefin bonito','Moon eel','Storm trout'].flatMap(name=>{
    const g=P.stats.angling?.[name];
    return g?[name+' '+(g/1000).toFixed(2)+' kg']:[];
  });
  for(const [id,name,hint,detail,action,color] of [
    ['cart','Clover golf cart','Compact runabout · free','Tight turns, gas and reverse','Ride','#5deac1'],
    ['skiff','Reef fishing skiff','Free at the water · rod included',journal.length?journal.join(' · '):'Stop to cast. Try rain and night fishing.','Launch','#54cdff'],
    ['plane','Gull floatplane','Free sightseeing · assisted landing','Steer to fly, Jump to climb, Land to descend','Fly','#ff936e']
  ]){
    const aboard=P.car?.model===id || (id==='plane' && P.pk?.plane);
    rows.push(`<div class="rcard" style="--c:${color}"><div class="rinfo"><b>${name}</b><span>${hint}</span><small>${detail}</small></div><button class="rgo" data-g="${id}">${aboard?(id==='plane'?'Land':'Return'):action}</button></div>`);
  }
  rows.push(P.stats.bike ? `<div class="rcard" style="--c:#ff4f9a"><div class="rinfo"><b>Kaze 600</b><span>Sport bike · ${P.car && P.car.bike ? 'riding now' : 'quick, light, leans into turns'}</span><small>Summoned under you anywhere in the city</small></div><button class="rgo" data-g="bike">${P.car && P.car.bike ? 'Park' : 'Ride'}</button></div>${(P.stats.paints || []).length ? `<div class="rcard" style="--c:${P.stats.bikePaint === 'aurora' ? '#5fe0c8' : '#ff4f9a'}"><div class="rinfo"><b>Paint · ${P.stats.bikePaint === 'aurora' ? 'Aurora' : 'Sakura'}</b><span>${P.stats.bikePaint === 'aurora' ? 'Teal and violet, from the Neon Pass' : 'The factory pink'}</span></div><button class="rgo" data-g="paint">Swap</button></div>` : ''}`
    : `<div class="rcard" style="--c:#ff4f9a"><div class="rinfo"><b>Kaze 600 · sport bike</b><span>Fastest off the line in Aozora. Hit a wall hard and you go over the bars</span><small>Yours for good: summon it from here</small></div><button class="rgo" data-g="buybike">${cash(400)}</button></div>`);
  rows.push(P.stats.jetskiOwn ? `<div class="rcard" style="--c:#3de8ff"><div class="rinfo"><b>Nami jet ski</b><span>${P.car?.model==='jetski' ? 'riding now' : 'the bay, lakes and the river'}</span><small>Launch it from any shore</small></div><button class="rgo" data-g="jetski">${P.car?.model==='jetski' ? 'Moor' : 'Launch'}</button></div>`
    : `<div class="rcard" style="--c:#3de8ff"><div class="rinfo"><b>Nami jet ski</b><span>Carve up Blue Bay: spray, wake and a drifting stern</span><small>Yours for good: launch it from any shore</small></div><button class="rgo" data-g="buyjet">${cash(300)}</button></div>`);
  rows.push(EMPIRE.owns('air') ? `<div class="rcard" style="--c:#ff6ad5"><div class="rinfo"><b>Skyline helicopter</b><span>${PK.heli ? 'Flying now' : 'Yours: it comes to you anywhere outdoors'}</span><small>Jump climbs · Land sets down · Skydive from up high</small></div><button class="rgo" data-g="heli"${PK.heli ? ' disabled' : ''}>${PK.heli ? 'Flying' : 'Call'}</button></div>`
    : `<div class="rcard" style="--c:#ff6ad5"><div class="rinfo"><b>Helicopter</b><span>Hire one at any helipad for $${HELI_FARE}</span><small>Buy Skyline Air in the Empire app to call it anywhere, free</small></div><button class="rgo" data-g="heli">Empire</button></div>`);
  if (mounts.some(m => m !== 'dragon')) rows.push(`<div class="rcard" style="--c:#8fd3ff"><div class="rinfo"><b>Mount</b><span>${P.riding ? 'Riding now' : 'Whistle for your ride'}</span></div><button class="rgo" data-g="mount">${P.riding ? 'Dismount' : 'Ride'}</button></div>`);
  if (mounts.includes('dragon')) rows.push(`<div class="rcard" style="--c:#3fbfb0"><div class="rinfo"><b>Sky dragon</b><span>Over the city and the hills</span></div><button class="rgo" data-g="dragon">Fly</button></div>`);
  return `<div class="race-app"><div class="rhead"><b>Your rides</b><span>${P.stats.tuned || 0} tune-ups</span></div>${rows.join('')}</div>`;
}
function garageGo(k) {
  if(k==='relay'){RELAY.click('auto');phoneLaunch('relay');return;}
  sfx('ui');
  if (k === 'motors') { phView = 'motors'; motorsAt = null; renderPhoneApp(); return; }
  if(['cart','skiff','plane'].includes(k)){
    if(P.car?.model===k){ closePhone(); exitCar(); return; }
    if(k==='plane' && P.pk?.plane){closePhone(); PK.fly(false); return;}
    if(FLOOR!==1 || G3.indoor || boss || trial || duel || raid || buildOn || P.car || P.pk || P.riding || P.dead || P.art || P.jT>0 || P.sit ||
       traveling || BUS.riding || CAB.riding || MONO.riding || WHEEL.riding || BALLOON.riding ||
       (k!=='skiff' && (P.swim || blocked(P.x,P.y,9)))){
      toast('Find open space outdoors on Floor 1 and finish your current ride.'); sfx('deny'); return;
    }
    closePhone();
    if(SKATE.on)SKATE.toggle(false);
    fishing=null;
    if(k==='skiff'){mountJetski(true);return;}
    P.vx=P.vy=0;
    if(k==='plane'){
      if(PK.fly(true,true,true))toast('Gull · Steer to fly, Jump to climb, Land to descend.');
      return;
    }
    P.car={model:'cart',cart:true,hue:0,a:Math.PI/2-P.angle,v:0,steer:0,max:126,crashT:0,hp:100};
    sfx('door'); radioOn(); toast('Clover · Steer with the stick. Hold brake to reverse.');
    return;
  }
  if (k === 'heli') { if (!EMPIRE.owns('air')) { phView = 'biz'; renderPhoneApp(); return; } if (FLOOR !== 1 || indoor || KON.inside || SUB.inside || HOME.inside || ROOM.inside || P.car || P.riding || P.pk || boss || P.swim) { toast('Your helicopter can only pick you up outdoors, on foot.'); sfx('deny'); return; }
    closePhone(); if (PK.fly(true, true)) { P.stats.heli = (P.stats.heli || 0) + 1; banner('SKYLINE AIR', 'YOUR HELICOPTER', 'Stick to steer · Jump to climb · Land to set down anywhere', 'level', 2800); } return; }
  if (k.startsWith('car:')) { const L = myCars(), i = +k.slice(4); if (!L[i]) return; if (P.car) { toast('Get out of the car first.'); sfx('deny'); return; } P.stats.carSel = i; P.stats.myCar = L[i]; k = 'car'; }
  if (k === 'car') { if (P.car) { toast('You are already driving.'); sfx('deny'); return; } if (FLOOR !== 1) { toast('Your car is back in Aozora, on the first floor.'); sfx('deny'); return; }
    const o = TUNE.deliver(); if (!o || typeof o === 'string') { toast('No street close enough. Head into the city.'); sfx('deny'); return; } closePhone(); toast(`Your ${CAR_NAME[o.model] || 'car'} is parked nearby. It is on your map.`, 2600); sfx('door'); return; }
  if (k === 'shop') { const s = TUNE.where(); if (!s) { toast('The Tune Shop is in the city, on the first floor.'); sfx('deny'); return; } setMark({ x: s.x, y: s.y }); closePhone(); toast('Tune Shop marked on your map.'); return; }
  if (k === 'mount') { closePhone(); ride(); return; }
  if (k === 'buyjet') { if ((P.inv.coin || 0) < 300) { toast('You need $300.'); sfx('deny'); return; } P.inv.coin -= 300; P.stats.jetskiOwn = true; renderInv(); save(); sfx('coin'); banner('NEW RIDE', 'NAMI JET SKI', 'Launch it from any shore in the Garage app', 'level', 2600); renderPhoneApp(); return; }
  if (k === 'jetski') { if (P.car?.model==='jetski') { closePhone(); P.car.v = 0; exitCar(); return; } if (P.car) { toast('Get out first.'); sfx('deny'); return; } if (FLOOR !== 1) { toast('The jet ski is moored in Aozora, on the first floor.'); sfx('deny'); return; }
    if (P.dead || P.pk || boss || trial || duel) { toast('Not now.'); sfx('deny'); return; } if (mountJetski()) closePhone(); return; }
  if (k === 'paint') { P.stats.bikePaint = P.stats.bikePaint === 'aurora' ? 'sakura' : 'aurora'; if (P.car && P.car.bike) P.car.paint = P.stats.bikePaint; save(); renderPhoneApp(); return; }
  if (k === 'buybike') { if ((P.inv.coin || 0) < 400) { toast('You need $400.'); sfx('deny'); return; } P.inv.coin -= 400; P.stats.bike = true; renderInv(); save(); sfx('coin'); banner('NEW RIDE', 'KAZE 600', 'Sport bike · summon it from the Garage app', 'level', 2600); renderPhoneApp(); return; }
  if (k === 'bike') { if (P.car && P.car.bike) { closePhone(); P.car.v = Math.min(P.car.v, 80); exitCar(); return; } if (P.car) { toast('Get out of the car first.'); sfx('deny'); return; } if (FLOOR !== 1) { toast('The Kaze 600 lives in Aozora, on the first floor.'); sfx('deny'); return; }
    if (P.dead || P.pk || boss || trial || duel) { toast('Not now.'); sfx('deny'); return; } closePhone(); mountBike(); return; }
  if (k === 'dragon') { closePhone(); if (FLOOR === 1 && !P.car) skyDragon(); else { toast('The dragon only answers in open sky over Aozora.'); sfx('deny'); } }
}
// your cars: every car you have bought or tuned, one of them chosen (the one the Garage delivers and the Tune Shop updates)
function myCars() { const S = P.stats; if (!S.cars) S.cars = S.myCar ? [S.myCar] : []; if (!(S.carSel < S.cars.length)) S.carSel = 0; return S.cars; }
function ownedCar(m, was) { const L = myCars(); if (was && L[P.stats.carSel]) L[P.stats.carSel] = m; else { L.push(m); P.stats.carSel = L.length - 1; } }
// Aozora Motors: the dealership's website on your phone. Browse the lot, turn a car round the colour wheel, buy it, and it is
// driven to the kerb next to you (GTA style: no showroom visit needed)
const MOTORS = [
  { m: 'sedan', price: 350, tag: 'Everyday', blurb: 'Quiet, comfy, and nobody looks twice.' },
  { m: 'van', price: 420, tag: 'Utility', blurb: 'Room for the whole crew and their gear.' },
  { m: 'taxi', price: 480, hue: 4.8, tag: 'Retired cab', blurb: 'An old sakura cab, meter and all. Yours now.' },
  { m: 'suv', price: 560, tag: 'Family', blurb: 'High seat, solid doors, goes anywhere.' },
  { m: 'truck', price: 640, tag: 'Workhorse', blurb: 'Tough bed, tougher bumper.' },
  { m: 'hatchback-sports', price: 900, tag: 'Street', blurb: 'Small, loud and in love with corners.' },
  { m: 'sedan-sports', price: 1450, tag: 'Sports', blurb: 'Low, wide and the fastest road car in Aozora.' },
  { m: 'suv-luxury', price: 1800, tag: 'Luxury', blurb: 'Leather, chrome and a lot of quiet power.' },
];
let motorsAt = null, motorsHue = 0;
const motorsDef = m => { const it = MOTORS.find(q => q.m === m); if (it && it.hue != null) return it.hue; const pal = (r3 && r3.carPaint && r3.carPaint(m)) || []; const i = PAINT.findIndex((h, k) => !pal[k] || !yellowHex(pal[k])); return PAINT[Math.max(0, i)]; }; // never a yellow car on the lot
const yellowHex = hex => { const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b); if (mx - mn < 0.15) return false;
  const h = mx === r ? ((g - b) / (mx - mn) + 6) % 6 : mx === g ? (b - r) / (mx - mn) + 2 : (r - g) / (mx - mn) + 4; return h * 60 > 30 && h * 60 < 105; };
function motorsView() {
  const coin = P.inv.coin || 0, own = new Set(myCars().map(c => c.model)), spd = m => Math.round(((CAR_MAX[m] || 270) - 200) / 160 * 100), shot = (m, h) => (r3 && r3.carShot && r3.carShot(m, h)) || '';
  if (motorsAt != null) { const it = MOTORS[motorsAt], pal = (r3 && r3.carPaint && r3.carPaint(it.m)) || [], has = own.has(it.m);
    const sw = PAINT.map((h, i) => (pal[i] && yellowHex(pal[i])) ? '' : `<button data-mo="hue" data-v="${h}" class="${Math.abs(h - motorsHue) < 0.01 ? 'on' : ''}" style="--p:${pal[i] || `hsl(${Math.round(h / 6.283 * 360)}deg 60% 55%)`}"></button>`).join('');
    return `<div class="moApp"><button class="moBack" data-mo="back">‹ The lot</button><div class="moHero"><img src="${shot(it.m, motorsHue)}" alt=""><em>${it.tag}</em></div>
      <div class="moName"><b>${CAR_NAME[it.m]}</b><span>$${it.price}</span></div><p class="moBlurb">${it.blurb}</p>
      <div class="moStat"><label>Top speed</label><i><u style="width:${spd(it.m)}%"></u></i><small>${Math.round((CAR_MAX[it.m] || 270) / 2.2)} km/h</small></div>
      <div class="moPaint"><label>Paint</label><div>${sw}</div></div>
      ${has ? `<button class="moBuy own" data-mo="garage">Owned · open Garage</button>` : `<button class="moBuy${coin < it.price ? ' poor' : ''}" data-mo="buy">${coin < it.price ? `Need $${it.price - coin} more` : `Buy for $${it.price}`}</button>`}
      <small class="moFine">Delivered to the nearest kerb and marked on your map. Glow, spoilers and engine upgrades at the Tune Shop.</small></div>`; }
  return `<div class="moApp"><div class="moTop"><div><small>AOZORA MOTORS</small><b>New on the lot</b></div><span>$${coin}</span></div>
    ${MOTORS.map((it, i) => `<button class="moCard" data-mo="open" data-v="${i}"><img src="${shot(it.m, motorsDef(it.m))}" alt=""><div><b>${CAR_NAME[it.m]}</b><small>${it.tag}</small></div><em class="${own.has(it.m) ? 'own' : ''}">${own.has(it.m) ? 'Owned' : '$' + it.price}</em></button>`).join('')}</div>`;
}
function motorsGo(k, v) {
  sfx('ui');
  if (k === 'open') { motorsAt = +v; motorsHue = motorsDef(MOTORS[motorsAt].m); renderPhoneApp(); return; }
  if (k === 'back') { motorsAt = null; renderPhoneApp(); return; }
  if (k === 'hue') { motorsHue = +v; sfx('spray'); renderPhoneApp(); return; }
  if (k === 'garage') { phView = 'ride'; renderPhoneApp(); return; }
  if (k === 'buy') { const it = MOTORS[motorsAt]; if (!it) return; if ((P.inv.coin || 0) < it.price) { toast(`That is $${it.price}. Jobs, races and heists pay well.`); sfx('deny'); return; }
    P.inv.coin -= it.price; const car = { model: it.m, hue: motorsHue, mods: { glow: 0, wing: 0, tune: 0 } }; myCars().push(car); P.stats.carSel = P.stats.cars.length - 1; P.stats.myCar = car; P.stats.carsBought = (P.stats.carsBought || 0) + 1;
    renderInv(); sfx('coin'); banner('NEW CAR', CAR_NAME[it.m].toUpperCase(), 'Aozora Motors · it is yours', 'level', 2600); FEED.event('car', CAR_NAME[it.m]); save(); motorsAt = null;
    if (!P.car && FLOOR === 1) { const o = TUNE.deliver(); if (o && typeof o !== 'string') { closePhone(); toast(`Your new ${CAR_NAME[it.m]} is waiting at the kerb. It is on your map.`, 2800); return; } }
    toast('Bought! Deliver it from the Garage app whenever you are in the city.', 2600); phView = 'ride'; renderPhoneApp(); }
}
// the road from the city out to each town as a line of corners in pixels, for the rallies
function rallyRoads() { if (FLOOR !== 1 || !world.town) return []; return (world.town.hamlets || []).filter(h => h.road && h.road.length > 20).map(h => { const px = k => ({ x: ((k % N) + 1) * T, y: (Math.floor(k / N) + 1) * T }), r = h.road, pts = [px(r[0])]; let last = 0;
  for (let i = 1; i < r.length - 1; i++) { const turn = r[i] - r[i - 1] !== r[i + 1] - r[i]; if (turn && i - last >= 6 && r.length - 1 - i >= 6) { pts.push(px(r[i])); last = i; } } pts.push(px(r[r.length - 1])); pts.push({ x: h.x, y: h.y + T * 0.5 }); return { name: h.name, len: r.length, pts }; }); }
const RACE = initRace({ rally: () => rallyRoads(), P, T, sfx, toast, banner, chat, gainXP, cash, save, renderInv, checkFeats, city: () => FLOOR === 1 && world.town && world.town.city || null, inCar: () => !!P.car, lendCar,
  trafficNear: (x, y, r) => !!(r3 && r3.trafficNear && r3.trafficNear(x / T, y / T, r / T)), aim: a => { P.angle = Math.atan2(Math.cos(a), Math.sin(a)); P.face = faceAngle(P.angle); if (r3 && r3.recentre) r3.recentre(); }, busy: () => boss || trial || duel || raid || P.dead ? 'Not now. Finish the fight first.' : WORK.status() ? 'Finish or quit your shift first.' : null });
const HEIST = initHeist({ P, T, sfx, toast, banner, burst, float, gainXP, save, shake, glass: n => earnGlass(n), relic: (t, w) => RELIC.drop(t, w), city: () => FLOOR === 1 && world.town && world.town.city || null,
  crime: (n, w) => WANTED.crime(n, w), stars: () => WANTED.stars, setMark: m => setMark(m), clearMark: () => setMark(null), roadSpot: (a, b) => roadSpot(a, b),
  trafficNear: (x, y, r) => !!(r3 && r3.trafficNear && r3.trafficNear(x / T, y / T, r / T)),
  busy: () => boss || trial || duel || raid || P.dead ? 'Not now. Finish the fight first.' : WORK.status() ? 'Finish or quit your shift first.' : RACE.on ? 'Finish the race first.' : WANTED.stars > 0 ? 'Vex: “You are hot. Lose the police first.”' : null });
const WB = initWorldBoss({ P, T, sfx, toast, banner, cut: cutPlay, burst, float, shake, gainXP, save, stop, glass: n => earnGlass(n), relic: (t, w) => RELIC.drop(t, w), coin: (n, x, y, k = 'coin') => give(k, n, x, y),
  enemies: () => enemies, height: (x, y) => r3 && r3.gy ? r3.gy(x, y) : null, city: () => FLOOR === 1 && world.town && world.town.city || null, walkable: (x, y) => walkable(x, y), blocked: (x, y, r) => blocked(x, y, r),
  hurt: (n, x, y) => wildHit(n, x, y), giveShield: e => giveShield(e), ring: (x, y, r, col) => rings.push({ x, y, life: 0.6, max: 0.6, r, col }), music: m => music(m || (clock.night ? 'night' : 'day')),
  bar: (on, name, sub) => { const b = $('#bossbar'); if (!on) { if (!boss) { b.classList.remove('on', 'wb'); document.body.classList.remove('boss'); } return; } b.querySelector('b').textContent = name; b.querySelector('small').textContent = sub; b.classList.remove('stag'); b.classList.add('on', 'wb'); b.style.top = $('#pframe').getBoundingClientRect().bottom / UIZ + 6 + 'px'; document.body.classList.add('boss'); },
  busy: () => boss || trial || duel || raid ? 'Not now. Finish the fight first.' : null });
const FAUNA = initFauna({ inB: (x, y) => SITE.inB(x / T, y / T, 0.35), lane: (x, y) => SITE.lane(x / T, y / T), P, T, sfx, toast, burst, float, rand, world: () => world, city: () => world.town && world.town.city || null, floor: () => FLOOR, onPet: () => { P.stats.petted = (P.stats.petted || 0) + 1; } });
const CIVIC = initCivic({ P, $, esc, sfx, toast, banner, give, gainXP, addGp, save, cash, T, skill: (k, n) => SK.gain(k, n), setMark: m => setMark(m), spot: (lo, hi) => citySpot(lo, hi), clockDay: () => clock.day, feat: () => checkFeats(),
  heal: () => { P.hp = P.maxHp; burst(P.x, P.y - 10, '#7be08f', 14, 40); float(P.x, P.y - 30, 'Full HP', '#7be08f'); },
  alive: e => !!e && !e.dead && enemies.includes(e),
  spawnBoss: (kind, x, y, k, name) => { const e = mkEnemy(kind, x, y, true); e.fromBoss = true; e.rare = name; e.hp = e.max = Math.round(e.max * k + P.lvl * 3); enemies.push(e); return e; } });
const WANTED = initWanted({ P, T, sfx, siren, rotor, indoor: () => indoor, ahead: () => r3 && r3.cam ? [-Math.sin(r3.cam.yaw), -Math.cos(r3.cam.yaw)] : [0, -1], toast, banner, burst, float, cash, save, hurt: (n,x,y) => hurt(n,x,y,'Police pursuit'), floor: () => FLOOR, spot: (lo, hi) => citySpot(lo, hi),
city: () => world.town && world.town.city, roadSpot: (lo, hi) => roadSpot(lo, hi), blocked: (x, y, r) => blocked(x, y, r), carHurt: (c, n) => carHurt(c, n), shake: k => shake(k), road: (x, y) => { const r = world.road && world.road[((y / T) | 0) * N + ((x / T) | 0)]; return r === 3 || r === 4; },   inCity: (x, y) => { const C = world.town && world.town.city; return !!C && Math.abs(x / T - C.si) < C.EXT + 3 && Math.abs(y / T - C.sj) < C.EXT + 3; },
  hq: () => { const h = world.town && world.town.houses.find(h => h.kind === 'police'); return h && h.door; },
  teleport: (x, y) => { if (P.car) exitCar(); P.x = x; P.y = y; burst(x, y, '#7ad8ff', 14, 50); }, onBust: () => { P.stats.busts = (P.stats.busts || 0) + 1; FEED.event('busted'); if (HEIST.run) HEIST.fail('Busted. The cash went into evidence.'); } });
const WATCH=cityWatch({
  P,T,clock,wanted:WANTED,chat,sfx,save,esc,notice:$('#patrolNotice'),toast,time:gameTime,
  outdoors:()=>started && FLOOR===1 && !P.dead && !traveling && !G3.indoor,
  busy:()=>RACE.on || HEIST.run || boss || trial || duel || raid,
  city:()=>FLOOR===1 && world.town?.city,
  street:(x,y)=>WORK.street(x,y),report:()=>r3?.streetReport?.(),places:gpsPlaces,mark:setMark
});
const WASH = initWash({ P, T, N, sfx, toast, banner, float, burst, save, renderInv, world: () => world, carName: m => CAR_NAME[m] || 'Car', city: () => FLOOR === 1 && world.town && world.town.city || null, wanted: WANTED,
  feed: k => FEED.event(k), keep: c => { const m = { model: c.model, hue: c.hue, mods: { ...(c.mods || {}) } }; P.stats.myCar = m; ownedCar(m, true); },
  clear: sp => nearObjects(sp.x * T, sp.y * T, 4 * T, o => { if (o.type === 'car' && !o.mine && Math.abs(o.y - sp.y * T) < 3.6 * T) { o.gone = true; nearObjects(o.x, o.y, 28, b => { if (b.type === 'block' && b.car && Math.hypot(b.x - o.x, b.y - o.y) < 20) b.gone = true; }); } }) });
const STYLE = initStyle({ P, sfx, toast, cash, save, gainXP, near: (x, y, r) => !!(r3 && r3.trafficNear && r3.trafficNear(x, y, r)), crashes: () => P.stats.crashes || 0 });
const MONO = initMono({ busy:()=>BUS.riding || WHEEL.riding || CAB.riding || BALLOON.riding || G3.indoor || traveling || SKATE.on || fishing || P.sit || boss || P.jT>0, P, T, N, sfx, toast, cash, save, towns: () => (FLOOR === 1 && world.town && world.town.hamlets) || NOTOWNS, unstick: () => unstick() });
const GUIDE = initGuide({ P, T, sfx, toast, banner, cash, save, esc: t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), setMark: m => setMark(m), towns: () => (FLOOR === 1 && world.town && world.town.hamlets) || NOTOWNS, roadside: () => WORK.roadside(), zones: () => BRAWL.zones(), stations: () => MONO.stations(), wrecks: () => WRECK.spots(), fest: () => LANF.view(), ramps: () => RMPG.spots(), wheel: () => WHEEL.view(), tee: () => GOLF.view(), balloon: () => BALLOON.view(), stars: () => STARS.list(), bizCount: () => Object.keys((P.stats.emp || {}).own || {}).length });
const WRECK = initWreck({ P, T, N, sfx, toast, banner, cash, save, gainXP, day: () => clock.day, ok: () => FLOOR === 1 && !!(world.town && world.town.city), isWater: (i, j) => { if (i < 0 || j < 0 || i >= N || j >= N) return false; const t = world.tiles[j * N + i]; return t === DEEP || t === WATER; } });
const LANF = initFest({ P, T, sfx, toast, banner, cash, save, gainXP, towns: () => (FLOOR === 1 && world.town && world.town.hamlets) || NOTOWNS, day: () => clock.day, night: () => !!clock.night, free: (x, y) => { for (const q of WORK.roadside()) if (Math.hypot(q.x - x, q.y - y) < 11) return false; for (const [a, b] of [[0, 0], [1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) { const px = (x + a) * T, py = (y + b) * T; if (!walkable(px, py) || blocked(px, py, 6) || (world.road && world.road[Math.floor(y + b) * N + Math.floor(x + a)])) return false; } return true; } });
const RMPG = initRampage({ P, T, sfx, toast, banner, cash, save, gainXP, spot: (lo, hi, from) => { const q = citySpot(lo, hi, from); return q && { x: Math.floor(q.x) + 0.5, y: Math.floor(q.y) + 0.5 }; }, clear: (x, y) => !ROOM.doorNear(roomBuildings(), x * T, y * T, 5 * T) && SITE.ok(x, y, 1), center: () => { const C = FLOOR === 1 && world.town && world.town.city; return C ? { x: C.si + 0.5, y: C.sj + 0.5 } : null; },
  spawn: (x, y, n) => { const out = []; for (let k = 0; k < n; k++) { const a = Math.random() * 6.28, d = 60 + Math.random() * 50; let ex = x + Math.cos(a) * d, ey = y + Math.sin(a) * d; if (!walkable(ex, ey) || blocked(ex, ey, 6)) { ex = x + Math.cos(a) * 20; ey = y + Math.sin(a) * 20; } const e = mkEnemy('slime', ex, ey, true); e.fromBoss = true; e.ramp = true; e.hp = e.max = Math.round(e.max * 2); enemies.push(e); out.push(e); burst(e.x, e.y, '#ff6ad5', 8, 40); } return out; },
  alive: e => !e.dead && enemies.includes(e), busy: () => !!(boss || P.car || P.pk || P.riding || WORK.cur || HOOPS.on || EMPIRE.run) });
const WHEEL = initWheel({ P, T, sfx, toast, banner, cash, save, gainXP, night: () => !!clock.night, site: () => { const C = FLOOR === 1 && world.town && world.town.city; if (!C) return null;
  const ok = (i, j, wood) => { for (let b = -2; b <= 3; b++) for (let a = -7; a <= 7; a++) { const x = i + a, y = j + b, t = world.tileAt((x + 0.5) * T, (y + 0.5) * T); if (x < 8 || y < 8 || x >= N - 8 || y >= N - 8 || (t !== GRASS && t !== SHORE && !(wood && (t === FOREST || t === SNOW))) || world.road[y * N + x] || blocked((x + 0.5) * T, (y + 0.5) * T, 3)) return false; } for (const q of WORK.roadside()) if (Math.hypot(q.x - i, q.y - j) < 14) return false; return true; };
  for (const wood of [false, true]) for (let r = C.EXT + 6; r < C.EXT + (wood ? 90 : 60); r += 2) for (let k = 0; k < 72; k++) { const a = k / 72 * 6.283 + 0.9, i = Math.round(C.si + Math.cos(a) * r), j = Math.round(C.sj + Math.sin(a) * r); if (ok(i, j, wood)) return { x: i + 0.5, y: j + 0.5 }; } return null; } });
const GOLF = initGolf({ P, T, sfx, toast, banner, cash, save, gainXP, site: () => { const w = WHEEL.view(); if (!w) return null;
  const ok = (i, j) => { for (let b = -1; b <= 2; b++) for (let a = -2; a <= 2; a++) { const x = i + a, y = j + b, t = world.tileAt((x + 0.5) * T, (y + 0.5) * T); if ((t !== GRASS && t !== SHORE) || world.road[y * N + x] || blocked((x + 0.5) * T, (y + 0.5) * T, 4)) return false; } for (let d = 3; d <= 12; d += 3) if (!walkable((i + 0.5) * T, (j - d + 0.5) * T)) return false; return true; };
  for (let r = 13; r < 40; r += 2) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283 + 0.4, i = Math.round(w.x + Math.cos(a) * r), j = Math.round(w.y + Math.sin(a) * r * 0.6); if (Math.abs(i + 0.5 - w.x) > 11 && ok(i, j)) return { x: i + 0.5, y: j + 0.5 }; } return null; } });
const BALLOON = initBalloon({ P, T, sfx, toast, banner, cash, save, gainXP, night: () => !!clock.night, city: () => { const C = FLOOR === 1 && world.town && world.town.city; return C ? { x: C.si + 0.5, y: C.sj + 0.5 } : null; }, site: () => { const w = WHEEL.view(), g = GOLF.view(); if (!w) return null;
  const ok = (i, j) => { for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const x = i + a, y = j + b, t = world.tileAt((x + 0.5) * T, (y + 0.5) * T); if ((t !== GRASS && t !== SHORE) || world.road[y * N + x] || blocked((x + 0.5) * T, (y + 0.5) * T, 4)) return false; } return !(g && Math.hypot(g.x - i, g.y - j) < 9); };
  for (let r = 14; r < 46; r += 2) for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283 + 2.2, i = Math.round(w.x + Math.cos(a) * r), j = Math.round(w.y + Math.sin(a) * r); if (ok(i, j)) return { x: i + 0.5, y: j + 0.5 }; } return null; } });
const STARS = initStars({ P, T, sfx, toast, banner, cash, save, gainXP, night: () => !!clock.night, ok: () => FLOOR === 1 && started && !boss && !KON.inside && !SUB.inside && !HOME.inside && !ROOM.inside && !(world.town && world.town.city && inCityPx(P.x, P.y, -6)),
  land: (x, y) => { const px = x * T, py = y * T; return x > 6 && y > 6 && x < N - 6 && y < N - 6 && walkable(px, py) && !blocked(px, py, 6) && !(world.road && world.road[Math.floor(y) * N + Math.floor(x)]) && !inCityPx(px, py, 0); } });
const HOOPS = initHoops({ P, T, sfx, banner, cash, save, gainXP, roadside: () => WORK.roadside() });
// skydiving: jump out of the helicopter and glide onto a drop zone's bullseye
let skyD = null; const bDive = document.createElement('button'); bDive.id = 'bDive'; bDive.setAttribute('aria-label', 'Skydive from aircraft'); bDive.innerHTML = '<b>Skydive</b><small>Jump out</small>'; $('#btns').appendChild(bDive);
bDive.addEventListener('click', e => { e.stopPropagation(); const alt = P.pk ? P.pk.alt : 0; if (!PK.bail()) return; const px = P.x / T, py = P.y / T, z = WORK.roadside().filter(q => q.kind === 'dz').map(q => [Math.hypot(q.x - px, q.y - py), q]).sort((a, b) => a[0] - b[0])[0];
  skyD = { alt, z: z && z[0] < 110 ? z[1] : null }; if (skyD.z) setMark({ x: skyD.z.x, y: skyD.z.y, label: 'Drop zone · ' + skyD.z.name, dive: 1 }); bDive.classList.remove('on'); banner('SKYDIVE', skyD.z ? 'HIT THE DROP ZONE' : 'FREE FALL', skyD.z ? `Steer for the pink beam in ${skyD.z.name} · the bullseye pays best` : 'Steer with the stick', 'level', 2600); });
function diveTick() { const k = P.pk, can = !skyD && k && k.mode === 'fly' && k.heli && !k.landing && k.alt - PK.roofUnder(P.x, P.y) >= 8 && !(WORK.cur && WORK.cur.id === 'air'); bDive.classList.toggle('on', !!can);
  if (!skyD || (k && (k.mode === 'glide' || k.mode === 'plunge'))) return; const d = skyD; skyD = null; { const m = markOf(); if (m && m.dive) setMark(null); } if (P.dead) return;
  const st = (P.stats.dive ||= { n: 0, bull: 0, best: null }); st.n++; const m0 = Math.round(d.alt * 4);
  if (k) { toast(`You came down on a roof after a ${m0} m jump. No score up here.`, 3200); save(); return; } if (!d.z) { toast(`A ${m0} m skydive. Find a drop zone (pink beam) to score.`, 3400); save(); return; }
  const off = Math.hypot(P.x / T - d.z.x, P.y / T - d.z.y), tier = off < 1.4 ? ['BULLSEYE', 160] : off < 2.9 ? ['INNER RING', 90] : off < 5.2 ? ['ON TARGET', 50] : null; if (st.best == null || off < st.best) st.best = +off.toFixed(2);
  if (!tier) { toast(`Missed the drop zone by ${Math.round((off - 5) * 4)} m. So close.`, 3200); sfx('deny'); save(); return; }
  const pay = tier[1] + Math.round(d.alt * 1.5); if (tier[1] === 160) st.bull++; P.inv.coin = (P.inv.coin || 0) + pay; gainXP(16); sfx('quest'); banner('SKYDIVE', tier[0], `+${cash(pay)} · ${m0} m jump · ${(off * 4).toFixed(1)} m from the centre`, 'level', 3400); save(); }
const roofLists=new WeakMap();
function cityRoofs() {
  if (FLOOR!==1) return [];
  if (!roofLists.has(world)) {
    roofLists.set(world,world.objects.filter(o=>o.rect && (o.type==='bldg' || o.type==='house')));
  }
  return roofLists.get(world);
}
// Keep stable model heights for ranking and seeded placements. For actual
// pickups, sample the same roof center used for standing on that building.
function buildingHeight(b) {
  if (b.hgt) return b.hgt;
  const h=r3?.bldgH?.(b);
  if (h) b.hgt=h;
  return h || (/skyscraper/.test(b.model || '') ? 14 : 5);
}
function roofCenter(b) {
  return r3?.roofCenter?.(b) ?? buildingHeight(b);
}
const PK = initParkour({ P, T, surface:(b,x,y)=>r3?.roofAt?.(b,x,y), sfx, burst, toast, size: N * T, tailwind: () => PARTY.el() === 'anemo', updraft: (x, y) => FLOOR === 1 ? SHARDS.draftAt(x, y) : 0, onPlunge: d => plungeHit(d), plungeCol: () => (EL[PARTY.el()] || { col: '#e8f3ff' }).col, unstick: () => unstick(), onLand: () => { P.stats.glides = (P.stats.glides || 0) + 1; },
  buildings: cityRoofs,
  heightOf: buildingHeight });
const SHARDS = initShards({ roofCenter, glass: n => earnGlass(n), P, T, N, sfx, toast, banner, burst, float, gainXP, save, give, world: () => world, floor: () => FLOOR, blocked: (x, y, r) => blocked(x, y, r), solid: t => solidTile(t),
  buildings: cityRoofs, heightOf: buildingHeight });
const CHESTS = initChests({ roofCenter, glass: n => earnGlass(n), relic: (t, w) => RELIC.drop(t, w), P, T, N, sfx, banner, burst, float, gainXP, save, give, world: () => world, floor: () => FLOOR, blocked: (x, y, r) => blocked(x, y, r), solid: t => solidTile(t),
  buildings: cityRoofs, heightOf: buildingHeight });
const PUZ = initPuzzles({ P, T, sfx, banner, burst, float, toast, save, sites: () => CHESTS.puzzles(), solved: () => CHESTS.solved(), els: () => [...new Set(PARTY.list().map(id => PARTY.HEROES[id] && PARTY.HEROES[id].el).filter(Boolean))],
  elName: e => PARTY.EL_NAME[e] || e, elCol: e => (EL[e] || { col: '#ffffff' }).col, onSolve: () => { gainXP(25); checkFeats(); } });
const STREET = initStreet({ P, T, sfx, toast, burst, float, give, glass: n => earnGlass(n), save, move: (e, dx, dy, r) => move(e, dx, dy, r), spot: (lo, hi) => citySpot(lo, hi),
  busy: () => FLOOR !== 1 || !started || boss || trial || duel || raid || rift || SPIRE.active || HEIST.run || WANTED.stars || WORK.cur || P.dead || clock.hollowAt || indoor || phoneOpen(),
  crime: (n, w) => WANTED.crime(n, w), inCity: (x, y) => { const C = world.town && world.town.city; return !!C && Math.abs(x / T - C.si) < C.EXT + 1 && Math.abs(y / T - C.sj) < C.EXT + 1; },
  mark: (x, y, label) => { const m = markOf(); if (x === null) { if (m && m.street) setMark(null); return; } if (!m || m.street) setMark({ x, y, label, street: true }); } });
const METRO = initMetro({ P, T, N, world: () => world, floor: () => FLOOR, sfx, toast, save, onOpen: () => { closePhone(); closeTalk(); EATS.close(); },
  busy: () => !!(boss || trial || duel || raid || rift || SPIRE.active || HEIST.run || WANTED.stars || WORK.cur || P.dead || P.car),
  travel: (x, y) => { P.riding = false; P.pk = null; P.jz = 0; P.x = x; P.y = y; camRecentre(); } });
const KON = initKonbini({ P, T, sfx, toast, float, burst, save, banner, gainXP, onIng: (k, n) => LIFE.pantry(k, n), onNrg: n => LIFE.nrg(n), crime: (n, w) => { WANTED.crime(n, w); FEED.event(n >= 2 ? 'rob' : 'shoplift'); }, onBuy: k => FEED.event('buy', k), armed: () => !!(curW() && curW().gun), day: () => clock.day,
  door: () => { const h = world.town && world.town.houses.find(o => o.kind === 'store'); return h && h.door; }, onOpen: () => { closePhone(); closeTalk(); EATS.close(); }, recentre: () => camRecentre(),
  busy: () => !!(P.dead || boss || FLOOR !== 1 || raid || rift), onRob: () => STK.shock('MART', -0.14, 'Aozora Mart held up at gunpoint downtown. Mart Holdings slides.') });
const MONEY = initMoney({ P, T, N, world: () => world, floor: () => FLOOR, sfx, toast, float, burst, save, inCity: (x, y) => inCityPx(x, y), day: () => clock.day,
  busy: () => !!(KON.inside || SUB.inside || HOME.inside || ROOM.inside || P.dead || boss || trial || duel || !started), bagBonus: () => KON.own().bag ? 0.1 : 0, onOpen: () => { closePhone(); closeTalk(); EATS.close(); KON.close(); } });
const BUS = initBus({ P, T, N, world: () => world, floor: () => FLOOR, sfx, toast, save, busy: () => !!(P.dead || boss || raid || trial || duel || WANTED.stars >= 2 || P.car),
  onBoard: () => { P.sit = null; P.target = null; P.riding = false; P.pk = null; closeTalk(); }, onLeave: q => { if (q) float(P.x, P.y - 34, `🚏 ${q.name}`, '#5fe0c8'); } });
const routePlanner = createRoutePlanner();
const navigationProfile = mode => routePlanner(world, FLOOR, bridgeSet, wallSet, mode);
// a route for a car between two tile points, keeping to the asphalt
function carRoute(a, b) {
  const r = findRoute(navigationProfile('Drive'), a[0] | 0, a[1] | 0, b[0] | 0, b[1] | 0); if (r) { r[0] = [a[0], a[1]]; r[r.length - 1] = [b[0], b[1]]; } return r;
}
const CAB = initTaxi({ P, T, N, world: () => world, floor: () => FLOOR, sfx, toast, float, save, route: carRoute, crime: (n, w) => { WANTED.crime(n, w); FEED.event('cabrun'); },
  busy: () => !!(P.dead || boss || raid || trial || duel || P.car || KON.inside || SUB.inside || HOME.inside || ROOM.inside || BUS.riding || WANTED.stars >= 2), onRide: on => { if (on) { P.sit = null; P.target = null; P.riding = false; P.pk = null; } },
  places: () => { const m = markOf(); return m ? [{ name: m.label || 'Your marker', x: m.x, y: m.y }] : []; } });
const FEED = initFeed({ P, sfx, toast, save, badge: on => phoneBadge('feed', on), name: () => P.name, stars: () => WANTED.stars, onCash: n => { P.inv.coin = (P.inv.coin || 0) + n; },
  clock: () => ({ t: clock.t, day: clock.day, night: clock.night, rain: !!clock.rain }), rerender: () => { if (phView === 'feed' && phoneOpen()) { const y = $('#phBody').scrollTop; renderPhoneApp(); $('#phBody').scrollTop = y; } } });
const SUB = initSubway({ P, T, sfx, toast, float, burst, save, gainXP, stations: () => METRO.all(), ride: (a, b, cb) => METRO.rideTo(a, b, cb), recentre: () => camRecentre(),
  onOpen: () => { closePhone(); closeTalk(); }, crime: (n, w) => WANTED.crime(n, w), heal: n => { P.hp = Math.min(P.maxHp, P.hp + n); }, stars: () => WANTED.stars, onBoard: () => {}, onFare: () => FEED.event('fare'), onTip: d => FEED.event('busk', d) });
const HOME = initHome({ P, T, sfx, toast, float, save, banner, cut: cutPlay, houses: () => (world.town ? world.town.houses.filter(h => h.kind === 'home') : []), life: () => LIFE, recentre: () => camRecentre(), onOpen: () => { closePhone(); closeTalk(); }, day: () => clock.day,
  laptop: () => KON.own().laptop || 0, openLaptop: () => { HOME.close(); openPhone(); phoneLaunch('lap'); }, COLS: { coat: COAT_COLS, hair: HAIR_COLS, scarf: SCARF_COLS },
  news: () => ((P.stats.chirp && P.stats.chirp.posts) || []).filter(p => ['news', 'hunt', 'police', 'exch', 'traffic', 'metro'].includes(p.who)).slice(0, 4),
  ticker: () => Object.entries((P.stats.stk && P.stats.stk.p) || {}).map(([k, v]) => `<span>${k} <b>$${(+v).toFixed(2)}</b></span>`).join('') });
LIFE = initLife({ P, sfx, toast, float, burst, save, DISHES, renderInv, chairs: () => HOME.chair(), shower: () => HOME.showerAt(),
  onOpen: () => { closePhone(); closeTalk(); HOME.close(); EATS.close(); KON.close(); }, onCooked: (id, q) => { if (q === 2) FEED.event('cook', id); SK.gain('cook', 12 + q * 10); }, skillsHTML: () => (SK ? SK.html() : '') + (BOND ? BOND.html() : ''), cookLvl: () => SK ? SK.lvl('cook') : 0 });
BOND = initBonds({ P, sfx, toast, float, save, gainXP, skill: (k, n) => SK.gain(k, n), lvl: () => SK.lvl('charm'), mood: () => LIFE.mood(), life: () => LIFE, day: () => clock.day,
  food: use => { const k = EAT_ORDER.find(k => P.inv[k] > 0); if (k && use) { P.inv[k]--; renderInv(); } return !!k; }, passHour: () => { passHours(1); },
  onOpen: () => { closeTalk(); closePhone(); }, onLevel: (n, lv) => FEED.event && FEED.event('bond', n.name + '|' + lv), onNum: n => TX && TX.first(n) });
TX = initTexts({ chatter: () => SET.chatter, P, T, sfx, toast, save, gainXP, day: () => clock.day, hour: () => ((clock.t + 0.25) % 1) * 24, abs: () => (clock.day + clock.t) * 24, floor: () => FLOOR,
  busy: () => paused || !started || document.body.classList.contains('cut'), places: () => gpsPlaces(), npcs: () => npcs, skill: (k, n) => SK.gain(k, n), life: () => LIFE,
  mark: m => setMark(m), unmark: nm => { const m = markOf(); if (m && m.label === nm) setMark(null); }, badge: on => phoneBadge('texts', on), open: (n, msg) => BOND.open(n, msg),
  refresh: () => { if (phView === 'texts' && phoneOpen()) renderPhoneApp(); }, party: () => { if (HP.throwIt()) closePhone(); }, partyWhy: () => HP.why() });
HP = initHouseParty({ P, T, sfx, toast, float, save, gainXP, ownsHome: () => HOME.owned >= 0, day: () => clock.day, home: () => HOME.view(), npcs: () => npcs, skill: (k, n) => SK.gain(k, n), life: () => LIFE,
  bump: (id, dv) => { const r = (P.stats.bonds || {})[id]; if (r) r.p = clamp(r.p + dv, -40, 100); }, feed: names => FEED.event('party', names) });
SKATE = initSkate({ P, sfx, toast, float, burst,
  blocked:(x,y,r,hop)=>blocked(x,y,r,hop) || bodyAt(x,y,r), moveIn, save, gainXP, skill: (k, n) => SK.gain(k, n), speedK: () => bonus('speed') + RELIC.spd(),
  can: active => P.dead || traveling || P.sit || P.workout || (!active && (P.jT>0 || P.dashT>0)) ? 'Not now.' : P.car || P.riding || BUS.riding || CAB.riding || MONO.riding || WHEEL.riding || BALLOON.riding ? 'Not while riding.' : P.swim ? 'Not in the water.' : P.pk ? 'Not up here.' : buildOn ? 'Not while building.' : (KON.inside || SUB.inside || HOME.inside || ROOM.inside) ? 'Not indoors.' : '' });
SHIFT = initShift({ P, sfx, toast, save, gainXP, life: () => LIFE, skill: (k, n) => SK.gain(k, n), day: () => clock.day, pay: n => { P.inv.coin = (P.inv.coin || 0) + n; renderInv(); },
  onOpen: () => { closeTalk(); closePhone(); }, onPromote: r => FEED.event('job', r) });
SK = initSkills({ P, sfx, toast, float, save, gainXP, life: () => LIFE, day: () => clock.day, onOpen: () => { closePhone(); closeTalk(); LIFE.close(); ROOM.close(); } });
$('#moodChip').addEventListener('click', e => { e.stopPropagation(); if (!started) return; LIFE.openNeeds(); });
const BRAWL = initBrawl({ P, T, warded, sfx, toast, float, burst, shake, stop, save, banner, gainXP, give, hurt: (n,x,y) => hurt(n,x,y,'Street fight'), damage, move, dist, rings: () => rings, slashes: () => slashes, enemies: () => enemies,
  day: () => clock.day, towns: () => (FLOOR === 1 && world.town && world.town.hamlets) || NOTOWNS, onBounty: q => { const m = markOf(); if (m && m.bounty === q.i) setMark(null); },
  city: () => FLOOR === 1 && world.town && world.town.city, floor: () => FLOOR, lvl: () => P.lvl, night: () => !!clock.night, inCity: (x, y) => inCityPx(x, y, -2),
  busy: () => !!(P.dead || boss || raid || trial || duel || rift || KON.inside || SUB.inside || HOME.inside || ROOM.inside || HEIST.run || WANTED.stars >= 2 || !started),
  stam: () => P.stam ?? 100, power: () => { const W = curW(); return ((W.dmg && !W.gun ? W.dmg + Math.floor(P.lvl / 3) : BLADE_DMG[P.blade]) + bonus('dmg') + RELIC.atk()) * pathDmg() * WISH.dmgK() * RELIC.atkK(); },
  feed: k => FEED.event(k),
  fx: { face: a => faceAngle(a), slow: s => { slow = Math.max(slow, s); }, flash: f => { flash = Math.max(flash, f); }, callout: (text, col) => { callout = { text, col, life: 1.1, max: 1.1 }; }, useStam: n => { P.stam = Math.max(0, (P.stam ?? 100) - n); },
    skill: (k, n) => SK.gain(k, n), bossHit: (R, n) => { if (boss && boss.phase === 'fight' && Math.hypot(boss.x - P.x, boss.y - P.y) < R + 24) hitBoss(n); }, cut: cutPlay } });
CV = initConvo({ P, T, sfx, toast, float, save, gainXP, bond: BOND, lvl: () => SK.lvl('charm'), mood: () => LIFE.mood(), day: () => clock.day, skill: (k, n) => SK.gain(k, n),
  inv: () => renderInv(), places: () => gpsPlaces(), place: s => gpsPlaces().find(p => p.name.includes(s)), mark: m => { setMark(m); mapRoute(1); },
  portrait: (cv, c) => face(cv, c.kind === 'npc' ? (c.who.look || {}) : c.w.look, c.kind === 'npc' ? { bust: 1, extra: npcX(c.who) } : { bust: 1 }),
  onOpen: () => { closeTalk(); closePhone(); if (BOND) BOND.close(); },
  ammo: () => { const o = WS().own.find(k => WEP[k] && WEP[k].box); if (o) { WS().res[o] = (WS().res[o] || 0) + WEP[o].box[0] * 2; toast(`🎯 Kaji hands you two boxes of ${WEP[o].name} rounds.`, 3000); } else { P.inv.coin = (P.inv.coin || 0) + 60; renderInv(); toast('🎯 "No gun? Then put this toward one." Kaji gives you $60.', 3000); } sfx('chest'); },
  hang: who => { LIFE.fun(25); LIFE.nrg(-8); passHours(1); gainXP(15); SK.gain('charm', 8); toast(`☕ An hour over coffee with ${who.name}. Fun +25.`, 2600); },
  busyFight: () => BRAWL.gang, fight: c => { const w = c.w; if (!w) return; const ok = BRAWL.pick(w.x * T, w.z * T, c.who.name, w.look, c.who.ak === 'punk'); if (ok) { w.hide = 1; w.talk = 0; setTimeout(() => { w.hide = 0; }, 120000); } } });
document.body.insertAdjacentHTML('beforeend', '<div id="styleBox" aria-hidden="true"><b></b><small>HITS</small><i></i></div><div id="skateBox" aria-hidden="true"><b></b><small></small><i></i></div>');
CUTS = initCuts({ settings: SET, P, $, sfx, babble: v => babble(v, 1), heroName: () => (PARTY.HEROES[P.look.avatar] || { name: 'You' }).name,
  hold: on => { if (on) { paused = true; holdAtk = false; input.x = input.y = 0; closeTalk(); } else paused = overlayOpen(); } });
// every other building downtown: the named houses (bar the store and the homes) and the five side-street buildings
let roomB=null, roomW=null, trailRooms=null;
function roomBuildings(trail=false){
  if(roomW!==world){
    roomW=world;
    roomB=world.objects.filter(o=>o.rect&&(o.type==='relay'||(o.type==='house'&&o.kind!=='store'&&o.kind!=='home')||o.type==='bldg'));
    // The coastal doors have their own supply interaction. Keep hamlet cottages accessible.
    trailRooms=roomB.filter(o=>o.type==='house'||(o.type==='bldg'&&o.ham!==undefined&&!o.shop));
  }
  return trail?trailRooms:roomB;
}
const RELAY = initRelay({
  P,T,N,world:()=>world,clock,toast,save,sfx,banner,mark:setMark,marker:()=>markOf(),blocked,move,
  cars:myCars,carName:m=>CAR_NAME[m]||'Car',time:gameTime,spot:citySpot,city:()=>inCityPx(P.x,P.y,0),
  outside:()=>FLOOR===1 && !G3.indoor && !P.dead && !traveling,
  available:()=>FLOOR===1 && !G3.indoor && !P.dead && !traveling && !boss && !trial && !duel && !RACE.on &&
    !BUS.riding && !CAB.riding && !MONO.riding && !WHEEL.riding && !BALLOON.riding && !WANTED.stars,
  award:(money,xp)=>{P.inv.coin=(P.inv.coin||0)+money;gainXP(xp);renderInv();sfx('coin');},
  deliver:(spot,loan)=>TUNE.deliver(spot,loan),remove:o=>TUNE.remove(o),tune:()=>garageGo('shop'),
  open:id=>{RELAY.focus(id);openPhone();phoneLaunch('relay');}
});
const ROOM = initRooms({ host:RELAY.host,arrive:RELAY.arrive,P, T, sfx, toast, float, save, gainXP, shift: () => SHIFT.open(), recentre: () => camRecentre(), onOpen: () => { closePhone(); closeTalk(); }, day: () => clock.day,
  legacy: (k, hs) => use({ k, hs }), guild: () => { jobsOpen ? closeJobs() : (openJobs({ x: P.x, y: P.y, guild: true }), sfx('ui')); },
  wardrobe: () => HOME.wardrobe(), beat: () => { openPhone(); phoneLaunch('beat'); },
  rankLine: () => { const r = guildRank(), g = GUILD[r]; return `💠 You: Rank ${g[0]} · ${g[2]} · ${P.stats.gp || 0} pts${r < GUILD.length - 1 ? ` · ${GUILD[r + 1][1] - (P.stats.gp || 0)} to Rank ${GUILD[r + 1][0]}` : ' · top of the board'}`; },
  eat: fx => { if (fx.f) P.food = Math.min(100, P.food + fx.f); if (fx.h) P.hp = Math.min(P.maxHp, P.hp + fx.h); if (fx.w) P.warm = Math.min(100, (P.warm || 0) + fx.w); if (fx.s) { P.stam = 100; LIFE.nrg(25); } renderInv(); }, onIng: (k, n) => LIFE.pantry(k, n),
  busy: () => !!(P.dead || boss || trial || duel || P.car || !started), night: () => !!clock.night, dj: () => nextStation(), onDance: () => { FEED.event('club'); SK.gain('groove', 15); }, gym: () => SK.gym(), skill: (k, n) => SK.gain(k, n) });
const storageLoot=storage({
  P,T,day:()=>clock.day,icons:ICON_URL,names:ITEM_NAMES,
  home:()=>HOME.inside?HOME:null,room:()=>ROOM.inside?ROOM:null,
  ready:()=>started && !P.dead && !P.car && !P.riding && !P.pk && !P.sit && !P.swim && !traveling && !KON.inside && !SUB.inside,
  pause(){pauseForMenu();paused=true;sfx('open');},
  resume(){paused=overlayOpen();releaseControls();resetTiming();useMoreT=0;},
  grant:q=>give(q.item,q.n,q.x,q.y,true,true),
  checkpoint(){renderInv();sfx('pickup');save();}
});
// hero work in town: a cat stuck on a rooftop (js/rescue.js)
const RESCUE = initRescue({ roofCenter, P, T, sfx, toast, float, burst, save, gainXP, give: (k, n, x, y) => give(k, n, x, y),
  buildings: cityRoofs, heightOf: buildingHeight,
  busy: () => !!(!started || P.dead || boss || raid || trial || duel || rift || WANTED.stars || KON.inside || SUB.inside || HOME.inside || ROOM.inside || !cityFloor() || BUS.riding || CAB.riding),
  mark: m => setMark(m), currentMark: () => markOf(), onDone: c => FEED.event('rescue', c), inCity: (x, y, pad = 0) => inCityPx(x, y, pad) });
const STK = initStocks({ P, sfx, toast, save, laptop: () => KON.own().laptop || 0, rerender: () => { if (phView === 'lap' && phoneOpen()) renderPhoneApp(); } });
const EATS = initEats({ P, sfx, toast, float, burst, save, onOpen: () => { closePhone(); closeTalk(); } });
const TAGS = initTags({ P, T, N, world: () => world, floor: () => FLOOR, solid: solidTile, sfx, toast, burst, float, give, glass: n => earnGlass(n), save, feats: () => checkFeats() });
const STUNT = initStunts({ clear: (r, fx, fy) => { for (let d = -6; d <= 24; d += 2) nearObjects((r.x + fx * d) * T, (r.y + fy * d) * T, 2.4 * T, o => { if (o.type === 'car' && !o.mine && !o.gone) { o.gone = true; nearObjects(o.x, o.y, 28, b => { if (b.type === 'block' && b.car && Math.hypot(b.x - o.x, b.y - o.y) < 20) b.gone = true; }); } }); },
  P, T, N, world: () => world, floor: () => FLOOR, blocked: (x, y, r) => blocked(x, y, r), solid: t => solidTile(t) });
const TTR_READY = {};
const TTR = initTrials({ glass: n => earnGlass(n), relic: (t, w) => RELIC.drop(t, w), P, T, N, sfx, toast, banner, burst, float, gainXP, save, world: () => world, floor: () => FLOOR, blocked: (x, y, r) => blocked(x, y, r), solid: t => solidTile(t), now: () => time,
  ready: () => { const now = performance.now(); if (now > (TTR_READY.at || 0) || TTR_READY.w !== world) { TTR_READY.at = now + 2000; TTR_READY.w = world; TTR_READY.v = !!(r3 && r3.bldgH && world.objects.some(o => o.model && o.rect && r3.bldgH(o))); } return TTR_READY.v; }, /* asked every frame; the answer changes only as buildings stream in */ drafts: () => SHARDS.drafts(), busy: () => boss || trial || duel || raid || P.dead ? 'Not now. Finish the fight first.' : WORK.status() ? 'Finish or quit your shift first.' : WANTED.stars > 0 ? 'Lose the police first.' : null,
  buildings: cityRoofs, heightOf: buildingHeight });
// the time-trial clock along the top of the screen
let ttEl = null, ttKey = '';
function ttHud() { const h = TTR.hud(); if (!ttEl) { ttEl = document.createElement('div'); ttEl.id = 'tthud'; ttEl.hidden = true; document.body.appendChild(ttEl); }
  const k = h ? (h.count ? 'c' + h.count : `${h.left.toFixed(1)}|${h.n}`) : ''; if (k === ttKey) return; ttKey = k; ttEl.hidden = !h; if (!h) return;
  ttEl.className = h.count ? 'count' : h.left < 8 ? 'low' : ''; ttEl.innerHTML = h.count ? `<b>${h.count}</b>` : `<small>${h.kind}</small><b>${h.left.toFixed(1)}<i>s</i></b><span>${h.n} / ${h.of}</span>`; }
const WP = initWaypoints({ glass: n => earnGlass(n), P, T, N, sfx, banner, burst, float, gainXP, save, world: () => world, floor: () => FLOOR, blocked: (x, y, r) => blocked(x, y, r) || SITE.lane(x / T, y / T) || SITE.inB(x / T, y / T, 0.6), solid: t => solidTile(t) });
// warping to a waypoint: the screen washes out in light and you arrive on the step of the anchor
let warpAt = 0, warpTarget = null;
function warpTo(id) {
  if(onForestPath())return;
  const q = WP.byId(id); if (!q || !WP.attuned(id)) return;
  if (boss || trial || duel || raid || P.dead) { toast('Not now. Finish the fight first.'); sfx('deny'); return; }
  if (WANTED.stars > 0) { toast('The anchors will not carry you while the police are on you.'); sfx('deny'); return; }
  if (WORK.status()) { toast('Finish or quit your shift first.'); sfx('deny'); return; }
  toggleMap(false); closePhone(); const el = $('#warp'); el.classList.remove('out'); el.classList.add('on'); sfx('warp'); warpAt = time;
  // Use the existing transition to prepare the landing area in small pieces.
  const landing = { x:q.x, y:q.y+1.6, world };
  warpTarget = landing;
  setTimeout(() => {
    if (warpTarget === landing) warpTarget = null;
    // Leave the arrival frame to the destination. Do not rasterize an
    // extra departure block while its meshes are first being uploaded.
    nextDeparturePrep = performance.now() + 300;
    if (P.car) { P.car.v = 0; exitCar(); } P.riding = false; if (PK.flying) PK.fly(false); P.pk = null; P.jz = 0;
    P.x = landing.x * T; P.y = landing.y * T; P.angle = -Math.PI / 2; P.face = faceAngle(P.angle); camRecentre(); P.stats.warps = (P.stats.warps || 0) + 1;
    burst(P.x, P.y - 10, WP_COL, 24, 90, 0.7, -50); float(P.x, P.y - 40, q.name, WP_COL, true); el.classList.add('out'); setTimeout(() => el.classList.remove('on', 'out'), 700); }, 520);
}
function gpsPlaces() {
  const out = [], add = (name, sub, ic, col, x, y) => out.push({ name, sub, ic, col, x, y, m: mapMetres(Math.hypot(x - P.x / T, y - P.y / T)) }), H = { guild: ['Jobs, ranks and the board', '🏢', '#4f9dff'], inn: ['Rest and save', '🏨', '#b977ff'], smith: ['Forge and craft', '🔧', '#ff9a6b'], store: ['Food and supplies', '🏪', '#45cf9c'], school: ['Classes that stick', '🏫', '#7aa8ff'], library: ['Books, lore, study', '📚', '#a77bff'], hospital: ['Treatment, pharmacy', '🏥', '#ff6a8a'], police: ['Bounty desk', '🚓', '#3de8ff'] };
  for (const h of (world.town && world.town.houses) || []) if (HOUSE_NAME[h.kind] && H[h.kind]) add(HOUSE_NAME[h.kind], H[h.kind][0], H[h.kind][1], H[h.kind][2], h.door.x / T, h.door.y / T);
  for (const n of npcs) if (n.id === 'kaji') add('Aozora Arms', 'Guns, ammo and the bat', '🎯', '#ff7aa4', n.x / T, n.y / T + 1); else if (n.id === 'nettle') add('Nettle’s Ramen', 'Hot bowls, cheap', '🍜', '#ff9a6b', n.x / T, n.y / T + 1); else if (n.id === 'mei') add('Paws & Claws', 'Pets: shiba, cat, sky whelp', '🐾', '#ff8ad8', n.x / T, n.y / T + 1);
  const f = world.objects.find(o => o.fountain); if (f) add('Sakura Park', 'The fountain and the trees', '🌸', '#ff7aa4', f.x / T, f.y / T + 2.4);
  for(const o of world.sites)add(o.name,o.shop==='smith'?'Repair bay · workshop':'Relay · '+o.shop,'◆',o.tint,o.door.x/T,o.door.y/T);
  for (const q of world.coast) add(q.name, q.note, '✧',q.color,q.i+.5,q.j+.5);
  return out.sort((a, b) => a.m - b.m);
}
// turn-by-turn: from the route, the next corner sharper than ~35°, which way, how far, and onto which street
let gpsT = 0, gpsKey = '';
let boardMode='', lineKey='', lineTime=-1, rideShown=null;
function skateHud(){
  { const can = started && FLOOR === 1 && !G3.indoor && (!childActive() || childRideOk()) && mareEarned(P.stats.lostForest) && stable().length > 0 && !P.car; if (can !== rideShown) { rideShown = can; document.body.classList.toggle('canRide', can); } $('#bRide').classList.toggle('on', !!P.riding); }
  const mode=!SKATE.on?'walk':P.jT>0?'flip':'manual';
  if(mode==='walk' && boardMode==='walk')return;
  const box=$('#skateBox');
  if(mode!==boardMode){
    boardMode=mode;
    $('#bBoard').classList.toggle('on',SKATE.on);
    $('#bBoard').setAttribute('aria-pressed',String(SKATE.on));
    $('#bJump').setAttribute('aria-label',SKATE.on?'Ollie':'Jump (X)');
    $('#bDash').setAttribute('aria-label',SKATE.on?(mode==='flip'?'Flip':'Manual'):'Dash (Shift)');
    if(SKATE.on)document.body.dataset.skate=mode;
    else delete document.body.dataset.skate;
  }
  const sc=SKATE.combo();
  if(!sc){
    if(lineKey){box.classList.remove('on');lineKey='';lineTime=-1;}
    return;
  }
  const k=sc.pts+'|'+sc.last;
  if(k!==lineKey){
    lineKey=k;
    box.classList.add('on');
    box.querySelector('b').textContent=sc.pts;
    box.querySelector('small').textContent=sc.last+(sc.mult>1?' · ×'+sc.mult:'');
    if(!SET.reduceMotion && !SET.calm)box.querySelector('b').animate?.([{transform:'scale(1.18)'},{transform:'scale(1)'}],180);
  }
  const left=Math.ceil(sc.t*20);
  if(left!==lineTime){lineTime=left;box.querySelector('i').style.transform='scaleX('+left/60+')';}
}
function mobility() { return travelMode(P,SKATE.on,BUS.riding || MONO.riding || CAB.riding); }
function gpsTick(dt) {
  if ((gpsT -= dt) > 0) return; gpsT = P.car ? 0.1 : 0.2; const el = $('#gps'), m = markOf(), R = MAP.route, st = WORK.status();
  if (!m || !started || G3.indoor) { if (!el.hidden) { el.hidden = true; gpsKey = ''; } return; }
  if (!R || R.length < 2) {
    const metres = mapMetres(Math.hypot(m.x-P.x/T,m.y-P.y/T));
    const key = 'direct' + mobility() + metres;
    if (key !== gpsKey) {
      el.hidden = false;
      gpsKey = key;
      el.innerHTML = `<div class="gtop"><b>${metres} m</b><span>${mobility()} · direct</span></div><small>${mobility()==='Boat'?'Choose a point on the water':'No connected path'}</small>`;
    }
    return;
  }
  const turn = nextTurn(R, P.x / T, P.y / T);
  const car = P.car, forward = R[Math.min(5,R.length-1)];
  const dx = forward[0]-P.x/T, dy = forward[1]-P.y/T;
  const wrongWay = car && !car.boat && car.v > 32 && Math.hypot(dx,dy)>1.5 &&
    dx*Math.sin(car.a) + dy*Math.cos(car.a) < -0.6*Math.hypot(dx,dy);
  if (turn && inCityPx(turn.x*T,turn.y*T)) turn.onto = WORK.street(turn.x, turn.y);
  const left = routeLen(R) - Math.hypot(R[1][0]-R[0][0], R[1][1]-R[0][1]) + Math.hypot(R[1][0]-P.x/T,R[1][1]-P.y/T), dm = mapMetres(turn ? turn.d : left), arrive = !turn && left < 10, icon = wrongWay ? 'u' : arrive ? 'arrive' : turn ? (turn.sharp ? 'u' : turn.dir) : 'up';
  const txt = wrongWay ? 'Turn around' : arrive ? 'Arriving' : turn ? (turn.sharp ? 'Turn back' : `Turn ${turn.dir}`) : 'Continue', sub = wrongWay ? 'Route behind you' : turn && turn.onto ? `onto ${turn.onto}` : m.label || (inCityPx(m.x*T,m.y*T) ? WORK.street(m.x,m.y) : 'Destination');
  const remaining = mapMetres(left);
  const key = [mobility(), icon, dm, txt, sub, remaining, st && st.text, st && st.time, st && st.step].join('|'); if (key === gpsKey) return; gpsKey = key; el.hidden = false;
  const ARW = { up: 'M12 20V5M6 11l6-6 6 6', left: 'M17 20v-7a4 4 0 0 0-4-4H5M10 4 5 9l5 5', right: 'M7 20v-7a4 4 0 0 1 4-4h8M14 4l5 5-5 5', u: 'M8 20V9a4 4 0 0 1 8 0v4M12 10l4 4 4-4', arrive: 'M12 21s-6-6.2-6-11a6 6 0 0 1 12 0c0 4.8-6 11-6 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5' };
  el.innerHTML = `<div class="gtop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${ARW[icon]}"/></svg><div><b>${arrive || wrongWay ? '' : dm + ' m'}</b><span>${esc(txt)}</span></div></div><small>${mobility()} · ${esc(sub)} · ${remaining} m left</small>${st ? `<div class="gjob" style="--c:${st.col}"><i>${st.ic}</i><span>${esc(st.text)}</span><em>${st.step}</em>${st.time != null ? `<u class="${st.time < 10 || st.late ? 'hot' : ''}">${Math.floor(st.time / 60)}:${String(st.time % 60).padStart(2, '0')}</u>` : ''}</div>` : ''}`;
}
let leaveLobby;
const APPS = {
  kitbag:['Pocket Kit','bag','#ff8766,#8645ce',null],
  streets:['City Watch','map','#5196ff,#4251be',null],
  lobby: ['Public Chat','chat','#48dbe6,#5362e6',null],
  account: ['Account','me','#ffac70,#d5569c',null],
  relay:['Relay','car','#ffa85e,#ff507d',null],
  beast: ['Bestiary', 'quest', '#8b2f3f,#3a1d2c', () => openBestiary(), true],
  map: ['Map', 'map', '#3f5f7a,#27384f', () => toggleMap(true)], msg: ['Journal', 'msg', '#4a6a5f,#243a36', () => openJournal('story')],
  bag: ['Pack', 'bag', '#ff7aa8,#b05cf0', () => { toggleBag(true); setTab('items'); }], set: ['Settings', 'set', '#7d8aa8,#3d4762', () => { toggleBag(true); setTab('system'); }],
  quest: ['Tasks', 'quest', '#3a7bd5,#5fe0c8', () => openJournal('tasks')], chat: ['Chat', 'chat', '#38d39f,#178a68', () => openChat(), true],
  friends: ['Social', 'friends', '#ff7aa8,#ff4d73', null], build: ['Build', 'build', '#8f7bff,#5546c8', () => toggleBuild(), true],
  me: ['Yourself', 'me', '#6c8cf0,#a77cf0', () => { toggleBag(true); setTab('status'); }], skill: ['Skills', 'skill', '#c99bff,#6f4ad0', () => { toggleBag(true); setTab('arts'); }],
  craft: ['Craft', 'craft', '#43c6d6,#2a6fa8', () => { toggleBag(true); setTab('craft'); }], cup: ['Deeds', 'cup', '#ff9aa8,#e0507a', () => { toggleBag(true); setTab('feats'); }],
  notes: ['Notes', 'pen', '#9fb4d8,#56688f', () => openJournal('notes')], cam: ['Camera', 'cam', '#4a5676,#1c2338', () => photoMode(true), true],
  ride: ['Garage', 'ride', '#5fe0c8,#3a7bd5', null], motors: ['Motors', 'car', '#ff6ad5,#7a3cf0', null], wish: ['Wishes', 'wish', '#ff7ad9,#6a4ad8', null], relic: ['Relics', 'relic', '#b77bff,#3a5bd5', null], pass: ['Neon Pass', 'pass', '#ff6ad5,#3a2a8c', null], beat: ['Neon Beat', 'beat', '#b57aff,#ff6ad5', null], lap: ['Laptop', 'lap', '#5fe0c8,#2a3f8c', null], cab: ['Cabs', 'cab', '#ff6ad5,#7a3ad8', null], feed: ['Chirp', 'feed', '#ff6ad5,#5a3ad8', null], spire: ['Spire', 'spire', '#7ab8ff,#3a2a8c', null], heist: ['Heists', 'heist', '#ff4f7b,#5a1f6e', null],
  snd: ['Sound', 'snd', '#2fb6c9,#1d5f9a', null], texts: ['Texts', 'talk', '#ff6ad5,#b05cf0', null], gliders: ['Gliders', 'glider', '#5fe0c8,#b57aff', null], shop: ['Shop', 'cart', '#ff6ad5,#2f8cff', null],
  echo: ['Echo', 'gps', '#ff62b8,#663de8', null], gps: ['GPS', 'gps', '#45cf9c,#1f7a8a', null], work: ['Work', 'work', '#ff9a6b,#d0456c', null], race: ['Race', 'flag', '#ff7ad9,#6a4ad8', null], biz: ['Empire', 'store', '#ff6ad5,#5a3fd0', null], guide: ['Guide', 'book', '#5fe0c8,#3a7bd5', null], heroes: ['Heroes', 'sword', '#9fefff,#7a5cf0', null], daily: ['Daily', 'cal', '#5fe0c8,#3a7bd5', null],
};
/* The menu is a hunter's satchel now: only what belongs to the age is in it. */
const HOME_APPS = ['quest', 'beast', 'relic', 'me', 'skill', 'craft', 'cup', 'notes'], DOCK_APPS = ['map', 'msg', 'bag', 'set'];
const PHONE_GROUPS = [['The road', ['quest', 'beast', 'notes']], ['Yourself', ['me', 'skill', 'craft', 'relic', 'cup']]];
const phRecent = () => { try { return JSON.parse(localStorage.getItem('pocketrealms.phrecent') || '[]').filter(k => APPS[k]).slice(0, 4); } catch { return []; } };
let phoneBack = false, photoOn = false, phView = null, phFriends = [];
const phoneOpen = () => $('#phone').classList.contains('open');
{ const tile = k => { const A = APPS[k]; return `<button class="app" data-app="${k}" aria-label="${A[0]}"><i style="--g:linear-gradient(150deg,${A[2]})">${svgI(A[1])}<em class="badge"></em></i><span>${A[0]}</span></button>`; };
  $('#phApps').innerHTML = `<label class="phfind">${svgI('find')}<input id="phFind" type="search" placeholder="Search apps" autocomplete="off" enterkeyhint="search" aria-label="Search apps"></label><div id="phNow"></div>` + PHONE_GROUPS.map(([name, ks]) => `<section><h4>${name}</h4><div class="apps">${ks.map(tile).join('')}</div></section>`).join('') + '<p class="phnone" hidden>No app by that name.</p>';
  $('#phDock').innerHTML = DOCK_APPS.map(tile).join('');
  $('#phFind').addEventListener('input', e => { const q = e.target.value.trim().toLowerCase(); let any = false; for (const sec of document.querySelectorAll('#phApps section')) { let n = 0; for (const b of sec.querySelectorAll('.app')) { const hit = !q || APPS[b.dataset.app][0].toLowerCase().includes(q); b.hidden = !hit; if (hit) n++; } sec.hidden = !n; any ||= n > 0; } $('#phNow').hidden = !!q; $('#phApps .phnone').hidden = any; });
  $('#phone .sic').innerHTML = '<svg viewBox="0 0 18 12" width="18" height="12"><rect x="0" y="8" width="3" height="4" rx="1"/><rect x="5" y="5.5" width="3" height="6.5" rx="1"/><rect x="10" y="3" width="3" height="9" rx="1"/><rect x="15" y="0" width="3" height="12" rx="1"/></svg><i class="bat"><u></u></i>';
  $('#phShot').innerHTML = '<i></i>'; }
refreshAccountLabels();
function phoneBadge(k, on) { // a dot on an app (and on the phone button) when something there is new
  const s = (phoneBadge.s ||= {}); s[k] = !!on; const t = document.querySelector(`#phone [data-app="${k}"] .badge`); if (t) t.classList.toggle('on', !!on);
  $('#bPhone').classList.toggle('has', Object.values(s).some(Boolean));
}
function renderPhone() {
  if (!$('#phone')) return; const t = gameTime();
  if (!clock.front) updateFront(0); $('#phClock').textContent = t;
  const w = clock.blizzard ? ['❄', 'Blizzard'] : clock.snow ? ['❄','Snow'] : clock.storm && clock.rain ? ['⚡', 'Thunderstorm'] : clock.rain ? ['☂', clock.front?.kind || 'Rain'] : clock.fog ? ['≋', 'Fog'] : clock.front?.kind === 'Breezy' ? ['↝','Breezy'] : clock.night ? ['☾', 'Clear night'] : ['☀', 'Sunny'];
  $('#phWid').innerHTML = `<b class="wt">${t}</b><span class="wd">${clock.season||seasonOf(clock.day)} · Day ${clock.day} · ${esc(FLOORS[FLOOR].name)}</span>${forecastHTML(clock.day,FLOOR,clock.t,clock.front)}<div class="wr"><span>${w[0]} ${w[1]}</span><span>${cash(P.inv.coin || 0)}${MONEY.bank ? ` · 🏦 ${cash(MONEY.bank)}` : ''}</span><span>Lv ${P.lvl}</span><button class="lobbyJump" data-go="${DASH.auto()?'ride':'lobby'}">${DASH.auto()?'Controls':'Public Chat'} ›</button></div><button type="button" class="wq" data-go="quest"><small>Current objective</small><b>${esc(currentObjectiveTitle())}</b><i>›</i></button>`;
  const hp = clamp(P.hp / P.maxHp, 0, 1); $('#phone .bat u').style.width = (hp * 100).toFixed(0) + '%'; $('#phone .bat').classList.toggle('low', hp < 0.25);
  const snd = $('#phone [data-app="snd"]'); snd.querySelector('i').innerHTML = svgI(isMuted() ? 'mute' : 'snd') + '<em class="badge"></em>'; snd.querySelector('span').textContent = isMuted() ? 'Muted' : 'Sound'; snd.setAttribute('aria-pressed', !isMuted());
  $('#phone [data-app="build"]').classList.toggle('on', buildOn);
  const nc = RECIPES.filter(canCraft).length, cb = $('#phone [data-app="craft"] .badge'); cb.textContent = nc || ''; cb.classList.toggle('on', nc > 0); cb.classList.toggle('n', nc > 0);
  for (const [k, on] of Object.entries(phoneBadge.s || {})) { const b = document.querySelector(`#phone [data-app="${k}"] .badge`); if (b) b.classList.toggle('on', on); }
  // what needs you, then what you opened last: one tap each
  { const need = Object.entries(phoneBadge.s || {}).filter(([k, on]) => on && APPS[k]).map(([k]) => k); if (nc > 0 && !need.includes('craft')) need.push('craft');
    const chip = (k, cls, extra = '') => `<button type="button" class="pchip ${cls}" data-go="${k}"><i style="--g:linear-gradient(150deg,${APPS[k][2]})">${svgI(APPS[k][1])}</i><span>${APPS[k][0]}${extra}</span></button>`, rec = phRecent().filter(k => !need.includes(k));
    const h = (need.length ? `<div class="prow"><small>For you</small>${need.slice(0, 4).map(k => chip(k, 'new', k === 'craft' && nc ? ` · ${nc}` : '')).join('')}</div>` : '') + (rec.length ? `<div class="prow"><small>Recent</small>${rec.map(k => chip(k, '')).join('')}</div>` : '');
    const el = $('#phNow'); if (el && el.dataset.h !== h) { el.dataset.h = h; el.innerHTML = h; } }
}
function currentObjectiveTitle(){
  return $('#quest').querySelector('.obj > b, .nq > span')?.textContent.trim() || 'Free roam';
}
let menuCheckpointAt = -Infinity;
function pauseForMenu() {
  releaseControls();
  const now = performance.now();
  if (started && !traveling && !P.dead && now - menuCheckpointAt >= 2000) {
    save(true);
    menuCheckpointAt = now;
  }
}
/* After the loss the cottage stays yours: from the pause screen you can walk the old road back
   to it whenever the story is not mid-scene. Leaving puts you back exactly where you stood. */
function cottageRevisit(){
  const f=P.stats.lostForest;
  if(!f?.campaign||f.done||f.away||f.edition!==1||f.step<4||[7].includes(f.step)||f.line!=null||(f.child&&!f.child.done))return false;
  if(G3.indoor||ROOM.inside||HOME.inside||P.dead||P.car||P.riding||traveling||run||childActive())return false;
  return performance.now()-lastHurtMs>6000;
}
function visitCottage(){
  if(!cottageRevisit())return;
  const f=P.stats.lostForest;
  ROOM.enter({kind:'keeperHome',o:{type:'chapter',door:{x:P.x,y:P.y}}});
  if(!ROOM.inside)return;
  (f.seen||={}).revisit=(f.seen.revisit||0)+1;
  toast(inWard(f)?'You take the old road home. The cottage is cold, and still yours.':'The door sticks, then gives. It is quiet inside.',3600);
  renderQuest();
}
/* the story's pause screen: a dark page with the objective and a short list, as in the games it looks up to */
const petKinds=['dog','cat'];
function openTrailPets(kind='dog',fromPause=false){
  if(overlayOpen()||P.dead||traveling)return;
  pauseForMenu();paused=true;document.body.classList.add('menu-open');
  const d=document.createElement('div');
  d.id='ecPause';d.className='trailPets';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label','Pets');
  const bonds=P.stats.trailBonds??={};
  const cottage=ROOM.chapter==='keeperHome'&&ROOM.view().L.house;
  const nearby=()=>{
    const e=r3?.nearbyPets?.[kind];
    return e?.owner===bonds&&Math.hypot(P.x/T-e.pose.x,P.y/T-e.pose.z)<2.2?e:null;
  };
  const label=k=>bonds[k]?.name||(k==='cat'?'Boathouse cat':'Trail hound');
  const draw=()=>{
    const pet=bonds[kind],owned=pet?.adopted,here=nearby(),cat=kind==='cat';
    const place=cat?'by the boathouse on the western bank':'on the road between the red post and the cottage';
    const guest=cottage&&!cottage.alarm&&cottage.pets?.[kind];
    const status=guest?guest.task:!owned?'Wild':pet.order==='follow'?'Walking with you':pet.order==='stay'?'Waiting where you asked':'On familiar ground';
    const btn=(id,text,disabled=false)=>`<button data-act="${id}" ${disabled?'disabled':''}>${text}</button>`;
    const meal=pet?.fed===clock.day?'Fed today':P.inv.cfish>0?'Feed · 1 cooked fish':P.inv.cooked>0?'Feed · 1 cooked meat':'Needs cooked fish or meat';
    const affection=pet?.affection||0;
    const lesson=affection<4?'Learn a trick at 4.':affection<8?'Learn to forage at 8.':affection<12?'Find two berries at 12.':'Fully bonded.';
    const hint=!owned?(!here||!pet?.signal?`Find the ${cat?'cat':'hound'} ${place}. Stand still nearby for three seconds, then use the greeting.`:
      'You know each other now. Invite your new friend along or leave them on their usual path.'):
      guest?(here?'Care for them here, or let them curl up by the fire.':'Walk closer for care. Outdoor orders are kept for the way back.') :
      !here?'One companion follows on the trail. Both come inside the cottage unless you ask them to wait.':"Crouch for care. Each activity builds affection once a day. "+lesson;
    d.innerHTML=`<section class="petBook"><header><small>Forest companions</small>${btn('close','Done')}</header>
      <div class="petPair">${['dog','cat'].map(k=>`<button data-act="${k}" aria-pressed="${k===kind}">${esc(label(k))}</button>`).join('')}</div>
      <article><small>${cat?'Cat':'Hound'} · ${status}</small>
      ${owned?`<form><input aria-label="Pet name" autocomplete="off" maxlength="18" value="${esc(label(kind))}"><button>Rename</button></form>
      <div class="petBond">Affection <span class="bondTrack" aria-hidden="true"><i style="width:${Math.min(100,affection*100/12)}%"></i></span> ${pet.affection||0} / 12</div>`:''}
      <p>${hint}</p></article>
      <div class="petPair">${owned?
        (here?btn('pet',cat?'Scratch cheeks':'Scratch ears')+btn('brush','Brush coat')+(cottage?'':btn('play',pet.order!=='follow'?'Play & follow':'Play chase'))+btn('feed',meal,pet.fed===clock.day||!(P.inv.cfish>0||P.inv.cooked>0))+
          (affection>=4?btn('trick',cat?'High five':'Give paw'):'')+
          (!cottage&&affection>=8?btn('find',pet.found===clock.day?'Foraged today':'Find berries',pet.found===clock.day):''):'')+
        (guest?btn('settle',guest.sleep||guest.rest?'Wake gently':'Rest by fire'):
          (here&&pet.order==='follow'?btn('stay','Wait here'):btn('follow',here?'Follow me':'Call to me'))+
          (pet.order!=='home'?btn('home',cat?'Back to boathouse':'Back to trail'):''))+
        btn('tag',pet.hideTag?'Show name':'Hide name'):
        here&&pet?.signal?btn('adopt','Adopt & follow'):here?btn('greet',cat?'Slow blink':'Tap twice'):''}</div>
      ${fromPause?btn('back','‹ Back to pause'):''}</section>`;
  };
  d.onsubmit=e=>{
    e.preventDefault();
    const name=d.querySelector('input').value.trim().replace(/\s+/g,' ').slice(0,18);
    if(!name)return;
    bonds[kind].name=name;save(true);draw();
  };
  d.onclick=e=>{
    const action=e.target.closest('[data-act]')?.dataset.act;
    if(action==='close'||e.target===d)return closePause();
    if(action==='back'){closePause();return openPause()}
    if(action==='cat'||action==='dog'){kind=action;return draw()}
    if(!action)return;
    const pet=bonds[kind],entry=nearby();
    if(action==='tag'&&pet?.adopted){pet.hideTag=!pet.hideTag;save(true);draw();return}
    if(action==='settle'&&cottage?.pets?.[kind]){
      const e=cottage.pets[kind];
      e.rest=!(e.sleep||e.rest);e.response=e.rest?0:2.4;e.reaction=null;
      closePause();return;
    }
    if(!pet||(!entry&&!['follow','home'].includes(action)))return;
    const cat=kind==='cat';
    if(action==='greet'){
      const f=P.stats.lostForest;
      const reply=greetAnimal(entry,pet,false,f.child&&!f.child.done?f.child.ageNow:heroAge(f));
      if(reply){closePause();toast(reply,3700);save(true);renderUsePrompt()}
      return;
    }
    const lines={trick:cat?'raises a paw to meet your hand.':'offers his paw.',find:'leads you to ripe frostberries.',adopt:'is coming with you. Crouch nearby for care.',stay:'will wait here.',follow:'will follow you outdoors.',
      home:cat?'returns to the boathouse.':'returns to the cottage road.',feed:'finishes every bite.',
      pet:cat?'leans into your palm.':'tilts his head for another scratch.',brush:'settles under the brush.',play:cat?'darts around your boots.':'races around you.'};
    if(petCare(pet,action,P.inv,clock.day)){
      if(action==='find')give('berry',pet.affection>=12?2:1,P.x,P.y);
      if(action==='play'&&pet.order!=='follow')petOrder(bonds,kind,'follow');
      if(cottage)entry.rest=false;
      r3.carePose(entry,action);
    }else if(!petOrder(bonds,kind,action,entry?.pose))return;
    if(entry&&pet.order==='follow'){entry.atX=entry.pose.x;entry.atZ=entry.pose.z;entry.ox=entry.oz=0}
    if(entry&&action==='home')entry.response=0;
    closePause();save(true);renderUsePrompt();toast(label(kind)+' '+lines[action],2800);
  };
  draw();document.body.appendChild(d);
}
function closePause() { const d = document.getElementById('ecPause'); if (!d) return; d.remove(); paused = overlayOpen(); resetTiming(); document.body.classList.toggle('menu-open', paused); }
function openPause() {
  if (document.getElementById('ecPause')) { closePause(); return; }
  if (overlayOpen()) return;
  pauseForMenu(); const q = $('#quest'), t = currentObjectiveTitle(), h = q.querySelector('small')?.textContent || '';
  const d = document.createElement('div'); d.id = 'ecPause'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Paused');
  const recipes=fieldRecipes(),ready=recipes.filter(canCraft).length, pin=pinnedRecipe();
  const rows = [['resume', 'Resume'], ['journal', 'Journal'], ['map', 'Map'], ['pack', 'Pack'], !childBeat()?.asElias?['pets','Pets']:null, !childActive()?['craft','Craft']:null,recipes.length?['armour','Armour']:null, exploringEclipse()?['arts','Skills']:null, cottageRevisit() ? ['home', 'The cottage'] : null, tires() ? ['beast', 'Bestiary'] : null, tires() ? ['med', 'Meditate'] : null, ['self', 'Character'], ['set', 'Settings']].filter(Boolean);
  d.innerHTML = `<div class="epIn"><small>${esc($('#clock').textContent || '')}</small><h2>Paused</h2><i class="epRule"></i>${t ? `<p class="epObj"><b>${esc(t)}</b><span>${esc(h)}</span></p>` : ''}${recipes.length?`<div class="epGear"><small>Field kit</small><b>${armourSummary()}</b>${recipes.includes(pin)?`<button data-p="plan">Pinned · ${pin.name} ›<span class="epCount">${planProgress(pin)}</span></button>`:''}</div>`:''}<nav>${rows.map(([k,n])=>`<button data-p="${k}">${n}${k==='craft'&&ready?`<span class="epCount">${ready} ready</span>`:''}</button>`).join('')}</nav></div>`;
  d.addEventListener('click', e => { const k = e.target.closest('[data-p]')?.dataset.p; if (!k) { if (e.target === d) closePause(); return; }
    sfx('ui'); closePause();
    phoneBack = ['journal','map','pack','craft','armour','plan','arts','self','set'].includes(k);
    if(k==='pets')return openTrailPets(P.stats.trailBonds?.cat?.order==='follow'?'cat':'dog',true);
    if (k === 'home') visitCottage(); else if (k === 'journal') openJournal('story'); else if (k === 'map') toggleMap(true); else if(k==='armour'||k==='craft'||k==='plan'){
      const plan=k==='plan'&&pinnedRecipe();
      craftFilter=k==='armour'?'armour':plan?'all':ready?'ready':'all';
      craftSel=plan?.id||(k==='armour'?wornArmour(P.stats)?.id:null);
      toggleBag(true,'craft');
      if(plan)$('#tabbody .bookRecipe[aria-expanded="true"]')?.scrollIntoView({block:'nearest'});
    }else if(k==='arts')toggleBag(true,'arts');
    else if (k === 'pack') toggleBag(true,'items'); else if (k === 'beast') openBestiary(); else if (k === 'med') meditate(); else if (k === 'self') toggleBag(true,'status'); else if (k === 'set') toggleBag(true,'system'); });
  document.body.appendChild(d); paused = true; document.body.classList.add('menu-open'); sfx('open');
}
function openPhone() {
  if (!started || P.dead || traveling || phoneOpen()) return;
  if(onForestPath()||exploringEclipse()){openPause();return;}
  closeTalk(); closeJobs(); closeSocial(); closeChat(); closeChest(); toggleBag(false); toggleMap(false); closeJournal(); if (photoOn) photoMode(false);
  pauseForMenu(); phoneView(null); { const f = $('#phFind'); if (f && f.value) { f.value = ''; f.dispatchEvent(new Event('input')); } $('#phHome').scrollTop = 0; } renderPhone(); $('#phone').classList.add('open'); paused = true; document.body.classList.add('menu-open', 'phone-on'); sfx('open');
}
function closePhone() { if (!phoneOpen()) return; phoneView(null); $('#phone').classList.remove('open'); resetTiming(); document.body.classList.remove('phone-on'); paused = overlayOpen(); document.body.classList.toggle('menu-open', paused); }
function phoneLaunch(k) {
  const A = APPS[k]; if (!A) return; sfx('ui'); if (k !== 'snd' && !DOCK_APPS.includes(k)) { try { localStorage.setItem('pocketrealms.phrecent', JSON.stringify([k, ...phRecent().filter(q => q !== k)].slice(0, 4))); } catch {} }
  if(k==='kitbag'){phoneView(k);return;}
  if (k==='streets') {WATCH.open(null);phoneView(k);return;}
  if (k === 'account') { openAccount(); return; }
  if (k === 'lobby' || k === 'relay' || k === 'echo' || k === 'friends' || k === 'gps' || k === 'work' || k === 'biz' || k === 'guide' || k === 'race' || k === 'daily' || k === 'heroes' || k === 'ride' || k === 'motors' || k === 'wish' || k === 'relic' || k === 'heist' || k === 'pass' || k === 'beat' || k === 'spire' || k === 'lap' || k === 'cab' || k === 'feed' || k === 'texts' || k === 'gliders' || k === 'shop') { if (k === 'motors') motorsAt = null; if (k === 'texts') TX.reset(); if (k === 'feed') phoneBadge('feed', false); if (k === 'daily') DAILY.open(); if (k === 'pass') phoneBadge('pass', false); if (k === 'heroes') PARTY.open(); phoneView(k); return; }
  if (k === 'snd') { setMuted(!isMuted()); $('#bSnd').textContent = isMuted() ? '♪ Sound off' : '♪ Sound on'; renderPhone(); return; }
  closePhone(); phoneBack = !A[4]; A[3]();
}
function backToPhone() { if (!phoneBack) return; phoneBack = false; if (!overlayOpen() && !P.dead) openPhone(); } // closing a screen you opened from the phone lands you back on it
function phoneStepBack(){
  if (phView === 'texts' && TX.inThread()) { TX.act('back'); renderPhoneApp(); }
  else phoneView(null);
  sfx('ui');
}
function phoneView(v) {
  leaveLobby?.(); leaveLobby = null;
  clearTimeout(renderPhoneApp.t);
  if (v !== 'beat') BEAT.halt();
  if (!v && phView) $('#phBody').replaceChildren();
  phView = v; $('#phHome').hidden = !!v; $('#phApp').hidden = !v; if (v) renderPhoneApp(); }
let gpsList = [], cabList = [];
SHOP = initShop({ P, sfx, toast, save, kitems: () => Object.values(KITEM), kowned: I => KON.owned(I), grant: I => KON.grant(I), refresh: () => { if (phView === 'shop' && phoneOpen()) renderPhoneApp(); },
  glide: id => { GLD.act(id); }, motors: () => { motorsAt = null; phoneView('motors'); },
  weps: () => ['bat', 'pistol', 'smg', 'shotgun', 'rifle'].map(k => ({ k, ...WEP[k], own: WS().own.includes(k) })), giveWep: k => { giveWep(k); toast(`${WEP[k].name}: in your hotbar. ${WEP[k].note}`, 3200); P.stats.guns = (P.stats.guns || 0) + 1; },
  ammo: k => { WS().res[k] = (WS().res[k] || 0) + WEP[k].box[0]; },
  pets: () => [['hare', 45, '🐇'], ['wisp', 70, '🔥'], ['cat', 180, '🐈'], ['shiba', 220, '🐕'], ['whelp', 1500, '🐉']].map(([k, cost, ic]) => ({ k, cost, ic, name: PETS[k][0], note: PETS[k][1], own: (P.stats.pets || []).includes(k) })),
  pet: k => { (P.stats.pets ||= []).push(k); P.stats.pet = k; toast(`${PETS[k][0]} is yours. ${PETS[k][1]}.`, 3200); } });
const { recordHunt, echoView, echoAct, echoTick } = initEcho({
  P, T, npcs: () => npcs, floor: () => FLOOR, markOf: () => markOf(), setMark, save, gainXP, toast, sfx
});
const everyday=kitbag({
  P,save,sfx,toast,time:gameTime,mark:setMark,give:giveWep,equip,owned:k=>WS().own.includes(k),
  nearest:()=>{
    if(G3.indoor || FLOOR!==1)return;
    return MONEY.list(()=>METRO.all()).map(a=>({...a,d:mapMetres(Math.hypot(a.x-P.x/T,a.y-P.y/T))})).sort((a,b)=>a.d-b.d)[0];
  },
  launch:id=>{
    if(!r3?.playBall || P.dead || P.car || P.riding || P.pk || G3.indoor || traveling || !started){
      toast('Stand outside on foot to play.');return false;
    }
    r3.playBall(id);sfx('ui');return true;
  }
});
function renderPhoneApp() {
  if(phView==='kitbag'){
    $('#phTitle').textContent='Pocket Kit';
    $('#phBody').innerHTML=everyday.view();
    $('#phApp').scrollTop=0;
    return;
  }
  if(phView==='streets'){
    $('#phTitle').textContent='City Watch';
    $('#phBody').innerHTML=WATCH.view();
    $('#phApp').scrollTop=0;
    return;
  }
  if (phView === 'lobby') {
    $('#phTitle').textContent = 'Public Chat';
    leaveLobby ||= openLobby($('#phBody'));
    return;
  }
  if(phView==='relay'){
    $('#phTitle').textContent='Relay';
    $('#phBody').innerHTML=RELAY.view();$('#phBody').scrollTop=0;return;
  }
  if (phView === 'echo') { $('#phTitle').textContent = 'Echo'; $('#phBody').innerHTML = echoView(); return; }
  if (phView === 'gps') { $('#phTitle').textContent = 'GPS'; gpsList = gpsPlaces(); $('#phBody').innerHTML = WORK.viewGps(gpsList); return; }
  if (phView === 'work') { $('#phTitle').textContent = 'Work'; $('#phBody').innerHTML = WORK.viewWork(); return; }
  if (phView === 'guide') { $('#phTitle').textContent = 'Island Guide'; $('#phBody').innerHTML = GUIDE.view(); return; }
  if (phView === 'biz') { $('#phTitle').textContent = 'Empire'; $('#phBody').innerHTML = EMPIRE.view(); return; }
  if (phView === 'race') { $('#phTitle').textContent = 'Race'; $('#phBody').innerHTML = RACE.view(); return; }
  if (phView === 'ride') { $('#phTitle').textContent = 'Garage'; $('#phBody').innerHTML = garageView(); return; }
  if (phView === 'motors') { $('#phTitle').textContent = 'Aozora Motors'; $('#phBody').innerHTML = motorsView(); return; }
  if (phView === 'daily') { $('#phTitle').textContent = 'Daily'; $('#phBody').innerHTML = DAILY.view(); return; }
  if (phView === 'heroes') { $('#phTitle').textContent = 'Heroes'; $('#phBody').innerHTML = PARTY.view(); if (PARTY.missing) { clearTimeout(renderPhoneApp.t); renderPhoneApp.t = setTimeout(() => { if (phoneOpen() && phView === 'heroes') renderPhoneApp(); }, 1200); } return; }
  if (phView === 'cab') { $('#phTitle').textContent = 'Aozora Cabs'; const m = markOf(), L = gpsPlaces().slice(0, 7); cabList = (m ? [{ name: m.label || 'Your map marker', sub: 'The marker you set', ic: '📍', col: '#ff6ad5', x: m.x, y: m.y }] : []).concat(L);
    const est = q => Math.round(CAB_BASE + Math.hypot(q.x - P.x / T, q.y - P.y / T) * 1.3 * CAB_RATE);
    $('#phBody').innerHTML = `<div class="cabApp"><div class="cabHero"><i class="cabIc">${svgI('cab')}</i><div><b>Where to?</b><small>A sakura-pink cab to the kerb near you. $${CAB_BASE} + about 50¢ a block. Skip the ride for the full fare.</small></div></div>${CAB.busy ? '<div class="cabNote">Your cab is on its way. Watch the card at the top.</div>' : ''}
      ${cabList.map((q, i) => `<button class="cabTo" data-cabto="${i}" style="--c:${q.col || '#ff6ad5'}"><i>${q.ic || '📍'}</i><b>${esc(q.name)}<small>${esc(q.sub || '')}</small></b><em>~$${est(q)}</em></button>`).join('')}</div>`; return; }
  if (phView === 'lap') { $('#phTitle').textContent = 'Laptop'; $('#phBody').innerHTML = STK.view(); return; }
  if (phView === 'shop') { $('#phTitle').textContent = 'Aozora Online'; const sc = $('#phBody').scrollTop; $('#phBody').innerHTML = SHOP.view(); $('#phBody').scrollTop = sc; return; }
  if (phView === 'gliders') { $('#phTitle').textContent = 'Gliders'; $('#phBody').innerHTML = GLD.view(); return; }
  if (phView === 'texts') { $('#phTitle').textContent = 'Texts'; $('#phBody').innerHTML = TX.view(); const th = $('#phBody .txThread'); if (th) th.scrollTop = th.scrollHeight; return; }
  if (phView === 'feed') { $('#phTitle').textContent = 'Chirp'; $('#phBody').innerHTML = FEED.view(); return; }
  if (phView === 'heist') { $('#phTitle').textContent = 'Heists'; $('#phBody').innerHTML = HEIST.view(); return; }
  if (phView === 'spire') { $('#phTitle').textContent = 'Hollow Spire'; $('#phBody').innerHTML = SPIRE.view(); return; }
  if (phView === 'beat') { $('#phTitle').textContent = 'Neon Beat'; $('#phBody').innerHTML = BEAT.view(); BEAT.mount($('#phBody')); return; }
  if (phView === 'pass') { $('#phTitle').textContent = 'Neon Pass'; $('#phBody').innerHTML = PASS.view(); const tr = $('#phBody .nptrack'); if (tr) tr.scrollLeft = Math.max(0, +tr.dataset.scroll * 96 - 40); return; }
  if (phView === 'relic') { $('#phTitle').textContent = 'Relics'; $('#phBody').innerHTML = RELIC.view(); if (!$('#phBody .rhero img')) { clearTimeout(renderPhoneApp.t); renderPhoneApp.t = setTimeout(() => { if (phoneOpen() && phView === 'relic') renderPhoneApp(); }, 1200); } return; }
  if (phView === 'wish') { $('#phTitle').textContent = 'Wishes'; $('#phBody').innerHTML = WISH.view(); if (!$('#phBody .wban img')) { clearTimeout(renderPhoneApp.t); renderPhoneApp.t = setTimeout(() => { if (phoneOpen() && phView === 'wish') renderPhoneApp(); }, 1200); } return; }
  if (phView !== 'friends') return; $('#phTitle').textContent = 'Social'; SOC.mount($('#phBody'));
}
$('#phone').addEventListener('click', e => {
  const t = e.target, a = t.closest('[data-app]'); if (a) { phoneLaunch(a.dataset.app); return; }
  { const go = t.closest('[data-go]'); if (go) { phoneLaunch(go.dataset.go); return; } }
  const spb = t.closest('[data-sp]'); if (spb) { SHOP.act(spb.dataset.sp); if (phView === 'shop') renderPhoneApp(); renderInv(); hotbar(true); return; }
  const gl = t.closest('[data-gl]'); if (gl) { GLD.act(gl.dataset.gl); renderPhoneApp(); renderInv(); return; }
  const echo = t.closest('[data-echo]');
  if (phView === 'echo' && echo) { if (echoAct(echo.dataset.echo)) closePhone(); else renderPhoneApp(); return; }
  const tx = t.closest('[data-tx]'); if (tx) { TX.act(tx.dataset.tx); renderPhoneApp(); return; }
  if(phView==='kitbag' && t.closest('[data-kit]')){
    const scroll=$('#phApp').scrollTop, result=everyday.click(t.closest('[data-kit]').dataset.kit);
    if(result==='close')closePhone();
    else {renderPhoneApp();if(result!=='tab')$('#phApp').scrollTop=scroll;}
    return;
  }
  if(phView==='streets' && t.closest('[data-watch]')){
    sfx('ui');
    if(WATCH.click(t.closest('[data-watch]').dataset.watch))closePhone();else renderPhoneApp();
    return;
  }
  if(phView==='relay' && t.closest('[data-relay]')){
    sfx('ui');
    if(RELAY.click(t.closest('[data-relay]').dataset.relay))closePhone();else renderPhoneApp();
    return;
  }
  if (t.closest('#phBack')) { phoneStepBack(); return; }
  if (phView === 'friends' && t.closest('#phBody')) { SOC.click(e); return; }
  if (phView === 'spire' && t.closest('#phBody')) { if (SPIRE.appClick(e)) renderPhoneApp(); return; }
  if (phView === 'beat' && t.closest('#phBody')) { if (BEAT.appClick(e)) renderPhoneApp(); return; }
  if (phView === 'pass' && t.closest('#phBody')) { if (PASS.appClick(e)) renderPhoneApp(); return; }
  if (phView === 'heist' && t.closest('#phBody')) { const r = HEIST.appClick(e); if (r === 'close') closePhone(); else if (r) renderPhoneApp(); return; }
  if (phView === 'relic' && t.closest('#phBody')) { if (RELIC.appClick(e) === 'render') { const y = $('#phBody').scrollTop; renderPhoneApp(); $('#phBody').scrollTop = y; } return; }
  if (phView === 'wish' && t.closest('#phBody')) { if (WISH.appClick(e) === 'render') renderPhoneApp(); return; }
  if (phView === 'heroes' && t.closest('#phBody')) { if (PARTY.appClick(e) === 'render') renderPhoneApp(); return; }
  if (phView === 'guide' && t.closest('#phBody')) { if (GUIDE.click(e) === 'close') closePhone(); return; }
  if (phView === 'biz' && t.closest('#phBody')) { const r = EMPIRE.click(e); if (r === 'close') closePhone(); else if (r === 'render') renderPhoneApp(); return; }
  if (phView === 'race' && t.closest('#phBody')) { if (RACE.click(e) === 'close') closePhone(); return; }
  if (phView === 'feed' && t.closest('#phBody')) { FEED.click(e); return; }
  if (phView === 'cab' && t.closest('#phBody')) { const b = t.closest('[data-cabto]'); if (b) { const q = cabList[+b.dataset.cabto]; if (q && CAB.call(q)) closePhone(); } return; }
  if (phView==='ride' && t.closest('[data-dash]')) {
    DASH.action(t.closest('[data-dash]').dataset.dash);
    const old=$('#phBody .carDesk');
    if (old) old.outerHTML=DASH.view(CAR_NAME[P.car?.model] || 'Car');
    return;
  }
  if (phView === 'ride' && t.closest('#phBody')) { const b = t.closest('[data-g]'); if (b) garageGo(b.dataset.g); return; }
  if (phView === 'motors' && t.closest('#phBody')) { const b = t.closest('[data-mo]'); if (b) motorsGo(b.dataset.mo, b.dataset.v); return; }
  if ((phView === 'gps' || phView === 'work') && t.closest('#phBody')) { const r = WORK.click(e, gpsList); if (r === 'close') closePhone(); else if (r === 'render') renderPhoneApp(); return; }
  if (t.closest('#phHomeBar') || t === $('#phone')) { if (phView) phoneView(null); else closePhone(); sfx('ui'); }
});
// photo mode: the HUD steps away so you can frame a shot. Pick a filter, a pose, or flip to a selfie; the shutter bakes the
// filter, a soft vignette and a small caption into the picture and hands it to the phone's share sheet (or downloads it)
const PH_FILTERS = { none: ['Natural', ''], film: ['Film', 'sepia(.18) saturate(1.15) contrast(1.06) brightness(1.03)'], dream: ['Dream', 'saturate(1.25) brightness(1.08) hue-rotate(-8deg) contrast(.94)'],
  neon: ['Neon', 'saturate(1.6) contrast(1.18) hue-rotate(12deg)'], mono: ['Mono', 'grayscale(1) contrast(1.15) brightness(1.04)'], dusk: ['Dusk', 'sepia(.3) hue-rotate(-30deg) saturate(1.4) brightness(.96)'] };
const PH_VIG = { film: 0.45, dream: 0.3, dusk: 0.5, mono: 0.4, neon: 0.35, none: 0 };
let phF = 'none', phPose = '', phSelf = false;
function photoMode(on) {
  if (on && buildOn) toggleBuild(false); /* the camera never opens over the build bar */
  photoOn = on; document.body.classList.toggle('photo', on); const cv = r3 && r3.canvas;
  if (!$('#phTools')) { const d = document.createElement('div'); d.id = 'phTools'; $('#photo').appendChild(d);
    d.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; sfx('ui');
      if (b.dataset.f) phF = b.dataset.f; else if (b.dataset.p !== undefined) phPose = phPose === b.dataset.p ? '' : b.dataset.p; else if (b.id === 'phFlip') { phSelf = !phSelf; r3 && r3.selfie && r3.selfie(phSelf); } photoUi(); }); }
  if (!on) { phPose = ''; if (phSelf && r3 && r3.recentre) r3.recentre(); phSelf = false; }
  photoUi();
}
function photoUi() {
  const cv = r3 && r3.canvas, f = photoOn ? phF : 'none'; if (cv) cv.style.filter = PH_FILTERS[f][1]; const v = $('#photo'); v.style.setProperty('--vig', photoOn ? PH_VIG[f] : 0);
  $('#phTools').innerHTML = `<div class="phrow">${Object.entries(PH_FILTERS).map(([k, [n]]) => `<button data-f="${k}" class="${k === phF ? 'on' : ''}"><i class="fx-${k}"></i>${n}</button>`).join('')}</div>
    <div class="phrow small">${[['', 'Still'], ['talk', 'Chat'], ['dance', 'Dance'], ['cast', 'Cast']].map(([k, n]) => `<button data-p="${k}" class="${k === phPose ? 'on' : ''}">${n}</button>`).join('')}<button id="phFlip" class="${phSelf ? 'on' : ''}">⇆ Selfie</button></div>`;
}
$('#phExit').addEventListener('click', () => { photoMode(false); sfx('ui'); });
$('#phShot').addEventListener('click', () => {
  sfx('ui'); const fx = $('#photo'); fx.classList.remove('snap'); void fx.offsetWidth; fx.classList.add('snap'); P.stats.photos = (P.stats.photos || 0) + 1;
  requestAnimationFrame(() => { try {
    const src = r3.canvas, W = src.width, H = src.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    x.filter = PH_FILTERS[phF][1] || 'none'; x.drawImage(src, 0, 0); x.filter = 'none';
    const vg = PH_VIG[phF]; if (vg) { const g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.56); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(8,6,20,${vg})`); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    const u = Math.max(1, W / 390), M = Math.ceil(N / RG), rk = clamp(Math.floor(P.x / T / RG), 0, M - 1) + clamp(Math.floor(P.y / T / RG), 0, M - 1) * M, place = ((regions().find(r => r.k === rk) || {}).name) || FLOORS[FLOOR].name; x.font = `700 ${13 * u}px system-ui, sans-serif`; x.fillStyle = 'rgba(255,255,255,.88)'; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 6 * u;
    x.fillText(`PocketRealms · ${place}`, 16 * u, H - 34 * u); x.font = `500 ${11 * u}px system-ui, sans-serif`; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText(`${P.name || 'Wanderer'} · Day ${clock.day} · ${new Date().toLocaleDateString()}`, 16 * u, H - 16 * u);
    const name = `pocketrealms-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.jpg`;
    c.toBlob(b => { if (!b) return; const file = new File([b], name, { type: 'image/jpeg' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: 'PocketRealms' }).catch(() => {});
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); } toast('Photo saved', 1400); }, 'image/jpeg', 0.92);
    { const tw = 240, th = Math.round(tw * H / W), t2 = document.createElement('canvas'); t2.width = tw; t2.height = th; t2.getContext('2d').drawImage(c, 0, 0, tw, th); FEED.photo(t2.toDataURL('image/jpeg', 0.6), place, phF); } // and onto Chirp, as a small thumbnail
  } catch (err) { console.warn(err); } });
});

/* ---------- the map: painted base, icons, fog, markers and routes ---------- */
const MAP = { base: null, baseW: null, base3: false, fog: null, fogKey: '', view: { x: 64, y: 64, z: 7 }, ptr: new Map(), pinch: null, down: null, profile: null, route: null, routeAt: null, routeT: 0, sel: null, caves: null, cavesW: null, cat: 'all', vis: null };
const HOUSE_NAME = { guild: 'Agency', inn: 'Hotel', smith: 'Workshop', store: 'Store', school: 'Academy', library: 'Library', hospital: 'Hospital', police: 'Police' };
const markOf = () => ((P.stats.marks ||= {})[FLOOR]) || null;
function setMark(m) { MAP.returnPath=null; MAP.pins=null; (P.stats.marks ||= {})[FLOOR] = m; MAP.route = MAP.guide = null; MAP.routeAt = null; MAP.routeT = gpsT = 0; save(); }
function mapBase(...view) {
  const has3 = !!(r3 && r3.gy);
  if (MAP.baseW !== world || (has3 && !MAP.base3)) { MAP.base?.release(); MAP.base = createAtlas(world, FLOOR, has3 ? (i, j) => r3.gy(i * T, j * T) : null); MAP.baseW = world; MAP.base3 = has3; MAP.fogKey = ''; }
  return MAP.base(...view);
}
function releaseFog() {
  if (MAP.fog) MAP.fog.width = MAP.fog.height = 1;
  MAP.fog = null;
}
function mapFog() {
  const d = discList(), key = FLOOR + ':' + d.join(',');
  if (MAP.fogKey !== key || !MAP.fog) {
    releaseFog();
    MAP.fog = paintFog(regions(), d, RG);
    MAP.fogKey = key;
  }
  return MAP.fog;
}
function releaseMapCanvas() {
  const canvas = $('#bigmap');
  if (canvas.width !== 1 || canvas.height !== 1) canvas.width = canvas.height = 1;
  mapAt = 0;
}
function releaseAtlas() {
  releaseMapCanvas();
  releaseFog();
  MAP.base?.release();
  MAP.base = MAP.baseW = preparedDoor = null;
}
addEventListener('pagehide', releaseAtlas);
document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAtlas(); });
function caveMouths() { // one entrance per cave, where its tunnel meets open ground
  if (MAP.cavesW === world) return MAP.caves; if (!r3 || !r3.caves) return []; const { cave } = r3.caves(); if (!cave) return []; MAP.cavesW = world; const out = [];
  for (let j = 1; j < N - 1; j++) for (let i = 1; i < N - 1; i++) { if (!cave[j * N + i]) continue; let open = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (world.tiles[(j + b) * N + i + a] !== STONE) open = true;
    if (open && !out.some(o => Math.hypot(o[0] - i, o[1] - j) < 9)) out.push([i + 0.5, j + 0.5]); }
  return (MAP.caves = out);
}
// everything the map marks: [kind, tileX, tileY, label, priority, ring colour]
const mapSeen = p => { if (FLOOR === 1 && HOUSE_NAME[p[0]] && inCityPx(p[1]*T,p[2]*T,1)) return true; if (p[4] >= 3 || p[0] === 'friend' || p[0] === 'mark') return true; const M = Math.ceil(N / RG), k = clamp(Math.floor(p[1] / RG), 0, M - 1) + clamp(Math.floor(p[2] / RG), 0, M - 1) * M; return discList().includes(k); };
const MAP_CATS = [['all', 'All'], ['coast', 'Coast'], ['travel', 'Travel'], ['places', 'Places'], ['play', 'Activities'], ['people', 'People']];
const MAP_CAT = { wp: 'travel', metro: 'travel', bus: 'travel', heli: 'travel', car: 'travel', home: 'travel', bed: 'travel', cave: 'travel', gate: 'travel', fuel: 'travel',
  tt: 'play', jump: 'play', spray: 'play', goal: 'play', star: 'play', wboss: 'play', trial: 'play', boss: 'play', cam: 'play', van: 'play', drop: 'play', chest: 'play', friend: 'people', quest: 'people', turnin: 'people' };
const mapCatOk = p => { const c = MAP.cat || 'all'; if(c==='coast')return p[0]==='mark'||(p[0]==='goal' && world.coast.some(q=>q.name===p[3])); return c === 'all' || p[0] === 'mark' || p[0] === 'grave' || p[4] >= 4 || (MAP_CAT[p[0]] || 'places') === c; };
const samePin = (a, b) => !!a && !!b && a[0] === b[0] && Math.abs(a[1] - b[1]) < 0.05 && Math.abs(a[2] - b[2]) < 0.05;
function mapPins() {
  const now = performance.now();
  if (MAP.pinWorld !== world || !MAP.pins || now >= MAP.pinsUntil) {
    MAP.pinWorld=world;
    MAP.pins=collectPins();
    MAP.pinsUntil=now+(paused ? 700 : 130);
  }
  return MAP.pins;
}
function collectPins() {
  const trail=exploringEclipse();
  const {landmarks, stalls, cars} = mapObjects(world);
  const out = [], tt = o => [o.x / T, o.y / T];
  for(const o of world.sites){
    const stop=trail&&roadStops[o.id];
    if(stop){
      const note=P.stats.roadVisits?.[o.id]===clock.day?'Back tomorrow':ITEM_NAMES[stop[1]]+(favorAt(o.id,P.stats.nq?.done)?' +1':'');
      out.push(['goal',...tt(o.door),stop[0]+' · '+note,2,o.tint]);
    }else if(!trail)out.push([o.shop==='smith'?'tune':'goal',...tt(o.door),o.name,2,o.tint]);
  }
  out.push(['shrine', ...tt(world.spawn), 'Shrine', 3]);
  for (const o of landmarks) { if (o.gone) continue;
    if (o.type === 'gate') out.push(['gate', ...tt(o), gateOpen() ? 'Ascent Gate' : 'Ascent Gate (sealed)', 3, gateOpen() ? '#8fd3ff' : '#9aa6bd']);
    else if (o.type === 'house' && HOUSE_NAME[o.kind]) out.push([o.kind, o.door ? o.door.x / T : o.x / T, o.door ? o.door.y / T : o.y / T, HOUSE_NAME[o.kind], 1]);
    else if (o.type === 'qboard') out.push(['board', ...tt(o), trail?'Road notices':'Job board', 1]);
    else if (o.type === 'bell') out.push(['bell', ...tt(o), 'Town bell', 1]);
    else if (o.type === 'cache' && cacheOpen(o)) out.push(['chest', ...tt(o), 'Cache (found)', 0, '#9aa6bd']); }
  { const g = gateAt(); if (g) out.push(['trial', g.x / T, g.y / T, raid ? 'Gate break!' : 'The Gate (Rift)', raid ? 5 : 3, '#c47cff']); }
  if (world.trial) out.push(['trial', ...tt(world.trial), trialDef().name, 3, '#c9a8ff']);
  if(trail){
    if(FLOOR===1){
      for(const q of STARS.list())out.push(['star',q.x,q.y,'Fallen star',2,'#edc991']);
      for(const q of WRECK.spots())if(!q.done)out.push(['goal',q.x,q.y,'Sunken cargo · swim out to dive',2,'#97c3be']);
    }
  }else{
    { const ts = TUNE.where(); if (ts) out.push(['tune', ts.x, ts.y, 'Tune Shop', 2, '#ff6ad5']); }
    { const v = HEIST.van, d = HEIST.drop; if (v && !v.down) out.push(['van', v.x, v.y, 'Armoured van', 3, HEIST_COL]); if (d) out.push(['drop', d.x, d.y, 'Drop-off', 3, '#5affc8']); }
    { const w = FLOOR === 1 && WB.site; if (w) out.push(['wboss', w.x / T, w.y / T, WB.ready ? 'World boss: Aether Prism' : 'Aether Prism (recharging)', 3, WB.ready ? WB_COL : '#7d8aa6']); }
    for (const q of TTR.all()) out.push(['tt', q.x, q.y, q.kind + (q.done ? ' ✓' : ''), q.done ? 1 : 2, q.done ? '#9aa6bd' : TT_COL]);
    for (const m of METRO.all()) out.push(['metro', m.x, m.y, `Metro: ${m.name}`, 2, '#ff6ad5']);
    { const H = FLOOR === 1 && world.town ? world.town.houses.filter(h => h.kind === 'home') : []; H.forEach((h, i) => out.push(['home', h.door.x / T, h.door.y / T, HOME.owned === i ? 'Your place' : `House for sale · $${[900, 1100, 1300, 1600][i % 4]}`, HOME.owned === i ? 3 : 1, HOME.owned === i ? '#ff6ad5' : '#8fd3ff'])); }
    for (const q of BUS.stops) out.push(['bus', q.x, q.z, `Bus stop: ${q.name}`, 1, '#5fe0c8']);
    for (const a of MONEY.list(() => METRO.all())) out.push(['atm', a.x, a.y, 'ATM (Aozora Bank)', 1, '#5fe0c8']);
    { const g = BRAWL.poi(); if (g && FLOOR === 1) out.push(['boss', g[0], g[1], 'Crimson Fang turf (street gang)', 2, '#ff4f7b']); }
    for (const o of stalls) if (o.truck && FLOOR === 1 && !o.gone) out.push(['food', o.x / T, o.y / T, o.town ? `${o.town} food truck (regional special)` : 'Food truck (buffs)', 2, '#ff8a5a']);
    if (FLOOR === 1) { const tr = WORK.traps(); for (const q of WORK.roadside()) { if (q.kind === 'gas') out.push(['fuel', q.px, q.py, 'Kaze Fuel (fill up and fix your car)', 2, '#5fe0c8']); else if (q.kind === 'cam') out.push(['cam', q.rx, q.ry, `Speed trap: ${q.name} road${tr.best[q.n] ? ' · best ' + tr.best[q.n] + ' km/h' : ''}`, 1, tr.hit.includes(q.n) ? '#9aa6bd' : '#7fd6ff']); else if (q.kind === 'scrap') out.push(['scrap', q.x, q.y + 3, q.open ? 'Scrapyard (buying Hot list cars today)' : 'Scrapyard (closed today)', q.open ? 2 : 1, q.open ? '#ff6ad5' : '#9aa6bd']); }
      for (const q of WORK.roadside()) if (q.kind === 'dz') out.push(['goal', q.x, q.y, `Skydive drop zone: ${q.name}`, 2, '#ff6ad5']);
      for (const q of WORK.roadside()) if (q.kind === 'hoop') out.push(['goal', q.x, q.y + 2, `Basketball: ${q.name}`, 1, '#ff9a6b']);
      for (const q of MONO.stations()) out.push(['metro', q.x, q.y, `Monorail: ${q.name} (to ${q.to})`, 2, '#b58cff']);
      for (const q of WRECK.spots()) if (!q.done) out.push(['goal', q.x, q.y, 'Sunken treasure (dive from a jet ski or swim out)', 1, '#3de8ff']);
      for (const f of STARS.list()) out.push(['star', f.x, f.y, f.bright ? 'Bright fallen star' : 'Fallen star', 2, f.bright ? '#ff6ad5' : '#8fe6ff']);
      { const bl = BALLOON.view(); if (bl) out.push(['goal', bl.pad.x, bl.pad.y, 'Balloon tour ($15 a lap)', 1, '#ff8fb0']); }
      { const t = GOLF.view(); if (t) out.push(['goal', t.x, t.y, 'Driving range ($4 a bucket)', 1, '#5fe0c8']); }
      { const w = WHEEL.view(); if (w) out.push(['star', w.x, w.y, 'Sky Wheel (Ferris wheel, $6 a turn)', 2, '#ff9be4']); }
      for (const q of RMPG.spots()) out.push(['goal', q.x, q.y, `Rampage: ${q.name}`, 1, '#ff5a8a']);
      { const f = LANF.view(); if (f) out.push(['star', f.x, f.y - 1.5, f.on ? `Lantern festival tonight: ${f.name}` : `Tonight's lantern festival: ${f.name}`, 2, '#ff6ad5']); }
      for (const z of BRAWL.zones()) out.push(['goal', z.x / T, z.y / T, z.mine ? `Your territory: ${z.name}` : `Territory: ${z.name} (held by the ${z.crew})`, 2, z.mine ? '#5fe0c8' : '#ff5a8a']);
      for (const q of WORK.pads()) out.push(['heli', q.x, q.y, `Helipad: ${q.name} (hire a helicopter)`, 3, '#ff6ad5']);
      for (const q of BRAWL.bounties()) if (!q.done) out.push(['goal', q.x / T, q.y / T, `Wanted: ${q.name} · $${q.pay}+`, 3, '#ff5a8a']); }
    for (const t of TAGS.all()) out.push(['spray', t.x, t.y, t.done ? `Neon tag: ${t.name} ✓` : 'Bare wall (spray a neon tag)', t.done ? 1 : 2, t.done ? '#9aa6bd' : '#ff6ad5']);
    for (const r of STUNT.all()) out.push(['jump', r.x, r.y, r.done ? 'Stunt jump (done)' : 'Stunt jump', r.done ? 1 : 2, r.done ? '#9aa6bd' : '#ff6ad5']);
  }
  for (const q of world.coast) out.push(['goal',q.i+.5,q.j+.5,q.name,3,q.color]);
  for (const q of WP.all()) out.push(['wp', q.x, q.y, q.on ? q.name : 'Waypoint (not attuned)', q.on ? 3 : 1, q.on ? WP_COL : '#7d8aa6', q.id]);
  if(!trail)for (const o of cars) if (o.mine && !o.gone) out.push(['car', o.x / T, o.y / T, 'Your car', 3, '#5affc8']);
  for (const c of caveMouths()) out.push(['cave', c[0], c[1], 'Cave', 1, '#c6cbd6']);
  for (const f of fires) if (!f.gone) out.push(['fire', ...tt(f), f.fuel > 0 ? 'Your fire' : 'Cold fire', 0, f.fuel > 0 ? '#ffb347' : '#9aa6bd']);
  if (bed && !bed.gone) out.push(['bed', ...tt(bed), 'Bed', 2, '#ff9a9a']);
  if (grave) out.push(['grave', ...tt(grave), 'Your grave', 4, '#c3cfe0']);
  for(const n of npcs){
    const st=npcState(n), resident=trail&&roadTraders[n.id];
    if(resident||st==='offer'||st==='ready')out.push([st==='ready'?'turnin':st==='offer'?'quest':'friend',...tt(n),resident?n.name+' · '+resident.role:n.name,2,'#8fe9dc']);
  }
  if(!trail){
  for (const b of bots) out.push(['friend', ...tt(b), b.name, 0, b.art.scarf[0]]);
  for (const [, p] of net.peers) out.push(['friend', p.rx / T, p.ry / T, p.name || 'Wanderer', 1, '#3ddc84']);
  }
  for (const e of enemies) if (e.rare && !e.dead) out.push(['trial', ...tt(e), '★ ' + e.rare, 2, '#8fe9dc']);
  const held=P.stats.lostForest;
  if(FLOOR===1&&held?.campaign&&held.away){
    const spot=held.storyPlace||{x:440.5*T,y:203*T};
    out.push(['goal',...tt(spot),'Resume Eclipse · '+(spot.label||'Lost Forest cottage'),4,'#e6bd85']);
  }
  if (qtCache && !(qtCache.dead || qtCache.gone || qtCache.down)) out.push(['goal', ...tt(qtCache), 'Quest goal', 4, '#8fe9dc']);
  if (boss) out.push(['boss', ...tt(boss), 'Boss', 5, '#ff6a6a']);
  const m = markOf(); if (m) out.push(['mark', m.x, m.y, m.label || 'Marker', 5, '#8fe9dc']);
  return out;
}
// the route to your marker, kept fresh as you walk; arriving clears the marker
const historyTrail = new Footprints();
let showTrail = true;
function mapRoute(dt) {
  if(ROOM.inside || HOME.inside)MAP.inBuilding=true;
  else if(MAP.inBuilding){
    MAP.inBuilding=false;
    qtCache=questTarget();
    qtT=.5;
  }
  if (!G3.indoor && !P.dead && !P.pk && !traveling) historyTrail.record(FLOOR,P.x/T,P.y/T);
  const manual = inForestChapter()?null:markOf();
  const q = SET.guidance && !G3.storm && !G3.indoor && !manual && !P.dead && !RACE.on && qtCache;
  const m = manual || (q && !q.dead && !q.down && !q.gone && Number.isFinite(q.x + q.y)
    ? { x:q.x/T, y:q.y/T, quest:true } : null);
  MAP.guide = m;
  if(!m){
    // Hide outdoor guidance indoors. Retain one quest path for the
    // same exit, subject to the normal navigation profile check below.
    if(!ROOM.inside && !HOME.inside)MAP.returnPath=null;
    else if(MAP.goal?.quest && MAP.route?.length>1){
      MAP.returnPath={goal:MAP.goal,route:MAP.route,profile:MAP.profile,mode:MAP.mode};
    }
    MAP.route=MAP.goal=null;
    return;
  }
  const saved=MAP.returnPath;
  MAP.returnPath=null;
  if(saved && m.quest && saved.goal.floor===FLOOR && saved.goal.x===m.x && saved.goal.y===m.y &&
      saved.mode===mobility() && saved.profile===navigationProfile(saved.mode) &&
      advanceRoute(saved.route,P.x/T,P.y/T,routeTolerance(saved.mode))){
    MAP.route=saved.route;
    MAP.goal=saved.goal;
    MAP.profile=saved.profile;
    MAP.routeT=.38;
    return;
  }
  const changed = !MAP.goal || MAP.goal.floor !== FLOOR || !!MAP.goal.quest !== !!m.quest ||
    Math.hypot(m.x-MAP.goal.x, m.y-MAP.goal.y) > 1.5;
  if (changed && (!m.quest || !MAP.goal?.quest)) MAP.routeT = 0;

  if (G3.indoor) return;
  if (m.job && !WORK.cur) { setMark(null); return; } // a stop from a shift that ended (or a reload)
  const px = P.x / T, py = P.y / T; if (!m.quest && !m.job && Math.hypot(px - m.x, py - m.y) < 2.2) { setMark(null); toast(m.label ? `Arrived: ${m.label}` : 'Marker reached'); sfx('quest'); return; }
  const mode = mobility();
  if (MAP.mode !== mode) { MAP.mode = mode; MAP.profile = null; gpsKey=''; gpsT=0; MAP.route = null; MAP.routeAt = null; MAP.routeT = 0; }
  if (directMode(mode)) { MAP.route=[[px,py],[m.x,m.y]]; MAP.goal={...m,floor:FLOOR}; return; }
  if ((MAP.routeT -= dt) > 0) return;
  MAP.routeT = P.car ? 0.12 : 0.24;
  // Dispatch can rebuild the driving grid before the next GPS tick.
  // Only advance a path found on the very same terrain and mode.
  const profile = navigationProfile(mode);
  if (!changed && MAP.route?.length > 1 && MAP.profile === profile &&
      advanceRoute(MAP.route, px, py, routeTolerance(mode))) return;
  MAP.goal = { ...m, floor:FLOOR };
  if (m.quest) MAP.routeT = 0.38;

  MAP.profile = profile;
  const r = findRoute(MAP.profile,px|0,py|0,m.x|0,m.y|0); MAP.routeAt=[px,py];
  if (!r) MAP.routeT = 1.5;
  if (r) { if (r.length === 1) r.push([m.x,m.y]); r[0] = [px, py]; if (MAP.profile.cost[(m.y|0)*N+(m.x|0)]) r[r.length - 1] = [m.x, m.y]; } MAP.route = r;
}
const mapMetres = t => Math.round(t * 1.6); // a tile is about a stride and a half
function pathOn(x, pts, toC, w, col, dash, off = 0) { if (!pts || pts.length < 2) return; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => { const [X, Y] = toC(p[0], p[1]); if (i) x.lineTo(X, Y); else x.moveTo(X, Y); }); x.lineWidth = w + 3 * (w / 3); x.strokeStyle = 'rgba(12,20,48,.55)'; x.setLineDash([]); x.stroke(); x.lineWidth = w; x.strokeStyle = col; if (dash) { x.setLineDash(dash); x.lineDashOffset = off; } x.stroke(); x.setLineDash([]); }
function playerMark(x, X, Y, k) { // you: the camera's view as a soft cone, an arrow the way you face, in a ring
  if (r3) { const vy = -Math.sin(r3.cam.yaw), vx = -Math.cos(r3.cam.yaw), a = Math.atan2(vx, vy), g = x.createRadialGradient(X, Y, 0, X, Y, 34 * k); g.addColorStop(0, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, 34 * k, a - 0.6, a + 0.6); x.closePath(); x.fill(); }
  const a = P.angle; x.fillStyle = '#1b2240'; x.beginPath(); x.arc(X, Y, 9 * k, 0, 7); x.fill(); x.lineWidth = 2 * k; x.strokeStyle = '#fff'; x.stroke();
  x.beginPath(); for (const [r, d] of [[7, 0], [5, 2.4], [2, Math.PI], [5, -2.4]]) x.lineTo(X + Math.cos(a + d) * r * k, Y + Math.sin(a + d) * r * k); x.closePath(); x.fillStyle = '#8fe9dc'; x.fill(); }

/* the minimap: the painted map around you, north up, with your route and the nearest marks */
function drawMini() {
  const D = Math.min(2, devicePixelRatio || 1), W = Math.round((miniWidth || mini.clientWidth) * D) || 172; if (mini.width !== W) { mini.width = mini.height = W; }
  if(!ROOM.inside&&onForestPath()&&inForestChapter()&&onStorySheet())return storyMini(mx,W,P,forestGoal(),playerMark,inClearing(P.stats.lostForest)&&outlandPin);
  if(ROOM.inside || HOME.inside){
    const view=ROOM.inside?ROOM.view():HOME.view();
    drawInterior(mx,W,P,T,view,HOME.inside,storageLoot,playerMark);
    return;
  }
  const cx=P.x/T, cy=P.y/T, car=P.car;
  const ahead=car && !SET.saver && Math.abs(car.v)>80 ? car.v*.4/T : 0;
  const heading=ahead ? car.a-(car.drift || 0) : 0;
  // Prefer the confirmed waypoint over the car prediction. The same atlas
  // paints at most one upcoming block on a frame with a fully cached view.
  const target=warpTarget?.world===world ? warpTarget : null;
  const dx=target ? target.x-cx : ahead*Math.sin(heading);
  const dy=target ? target.y-cy : ahead*Math.cos(heading);
  const base=mapBase(cx,cy,20,20,dx,dy);
  const x = mx, z = W / 40, toC = (tx, ty) => [W / 2 + (tx - cx) * z, W / 2 + (ty - cy) * z];
  x.save(); x.clearRect(0, 0, W, W); x.beginPath(); x.arc(W / 2, W / 2, W / 2, 0, 7); x.clip(); x.fillStyle = FLOOR === 2 ? '#461a14' : '#265496'; x.fillRect(0, 0, W, W);
  x.imageSmoothingEnabled = true; const scale = base.width / N, sw = W / z * scale; x.drawImage(base, (cx - W / 2 / z) * scale, (cy - W / 2 / z) * scale, sw, sw, 0, 0, W, W);
  drawWard(x,world.wards.zones,toC,z,D,true);
  if (showTrail && historyTrail.floor === FLOOR) pathOn(x,historyTrail.points,toC,1.5*D,'#ffc3fd',[2*D,3*D]);
  pathOn(x, MAP.route, toC, 2.2 * D, MAP.guide?.quest ? '#ff6ad5' : '#8fe9dc', [4 * D, 3 * D], -time * 14 * D);
  const rs = RACE.state(); if (rs) { // a race: the course line and the next ring, pinned to the rim when it's off the map
    pathOn(x, RACE.line().map(q => [q.x / T, q.y / T]), toC, 3 * D, rs.col, null, 0);
    if (rs.next) { let [X, Y] = toC(rs.next.x / T, rs.next.y / T); const dx = X - W / 2, dy = Y - W / 2, dd = Math.hypot(dx, dy), R = W / 2 - 8 * D; if (dd > R) { X = W / 2 + dx / dd * R; Y = W / 2 + dy / dd * R; }
      x.lineWidth = 2.5 * D; x.strokeStyle = '#fff'; x.fillStyle = rs.col; x.beginPath(); x.arc(X, Y, 5.5 * D, 0, 7); x.fill(); x.stroke(); } }
  for (const q of SHARDS.visible(P.x, P.y, 24 * T)) { const [X, Y] = toC(q.x / T, q.y / T), r = 4.2 * D, p = 0.75 + Math.sin(time * 4 + q.x) * 0.25; // shard sense: nearby shards glint on the minimap
    x.globalAlpha = p; x.fillStyle = SHARD_COL; x.strokeStyle = '#fff'; x.lineWidth = 1.4 * D; x.beginPath(); x.moveTo(X, Y - r * 1.3); x.lineTo(X + r, Y); x.lineTo(X, Y + r * 1.3); x.lineTo(X - r, Y); x.closePath(); x.fill(); x.stroke(); } x.globalAlpha = 1;
  // Offscreen local icons never reach the rim. Reject them before discovery
  // checks, sorting and projection. Global waypoints still clamp to the edge.
  const pins = mapPins().filter(p => p[4] >= 3 ||
    ((p[4] >= 1 || p[0] === 'fire') && Math.abs(p[1]-cx)<=20 && Math.abs(p[2]-cy)<=20 && mapSeen(p))
  ).sort((a,b) => b[4]-a[4]), took = [];
  for (const p of pins) { let [X, Y] = toC(p[1], p[2]); const dx = X - W / 2, dy = Y - W / 2, dd = Math.hypot(dx, dy), R = W / 2 - 9 * D; const edge = dd > R; if (edge) { if (p[4] < 3) continue; X = W / 2 + dx / dd * R; Y = W / 2 + dy / dd * R; }
    const s = Math.round((p[4] >= 3 ? 17 : 13) * D); if (p[0] !== 'mark' && took.some(q => Math.hypot(q[0] - X, q[1] - Y) < 10 * D)) continue; took.push([X, Y]); const im = mapIcon(p[0], s, p[5] || '#fff'); x.globalAlpha = edge ? 0.85 : 1; x.drawImage(im, X - s / 2, Y - s / 2); }
  if(outlandPin&&FLOOR===1&&inClearing(P.stats.lostForest)){
    const dx=outlandPin.x-cx,dy=outlandPin.z-cy,k=W/Math.max(40,Math.hypot(dx,dy)*2.45);
    x.globalAlpha=1;x.beginPath();x.arc(W/2+dx*k,W/2+dy*k,4*D,0,7);
    x.fillStyle='#79fff6';x.fill();x.strokeStyle='#101521';x.stroke();
  }
  x.globalAlpha = 1; playerMark(x, W / 2, W / 2, D * 0.8);
  x.restore(); x.lineWidth = 1.5 * D; x.strokeStyle = 'rgba(255,255,255,.22)'; x.beginPath(); x.arc(W / 2, W / 2, W / 2 - D, 0, 7); x.stroke(); // the ring and the north tick are drawn in CSS round the canvas
}

/* the big map: full screen, drag to move, pinch or wheel to zoom, tap to place a marker */
function toggleMap(open) {
  const m = $('#map'), on = open ?? !m.classList.contains('open');
  const survey=on&&onForestPath()&&inForestChapter();
  if (on && $('#bag').classList.contains('open')) toggleBag(false);
  if (on) {
    if (phoneOpen()) { closePhone(); phoneBack = true; }
    pauseForMenu();
  }
  m.classList.toggle('open', on); paused = on || $('#bag').classList.contains('open'); document.body.classList.toggle('menu-open', paused);
  m.classList.toggle('surveyOpen',!!survey);
  if(!survey)$('#survey').replaceChildren();
  $('#atlasPanel').hidden = true;
  $('#mQuery').blur();
  $('#mFind').setAttribute('aria-expanded','false');
  if (!on) {
    MAP.ptr.clear(); MAP.pinch = MAP.down = null;
    releaseMapCanvas();
  }
  if (on) {
    if(survey&&ROOM.inside&&(ROOM.chapter==='starHall'||ROOM.view().L.campus)&&P.stats.lostForest.hall){
      openHallPlan($('#survey'),P,ROOM.view(),()=>{toggleMap(false);backToPhone()},()=>openJournal('story'));
      sfx('ui');return;
    }
    if(survey&&!onStorySheet()){openRegion($('#survey'));sfx('ui');return}
    if(survey){
      openSurvey($('#survey'),P,forestGoal(),blocked,()=>{toggleMap(false);backToPhone()},()=>openJournal('story'));
      if(inClearing(P.stats.lostForest)){
        const region=document.createElement('button');
        region.textContent='Region';
        region.onclick=()=>openRegion($('#survey'));
        $('#survey footer button').after(region);
      }
      sfx('ui');return;
    }
    MAP.pins=null; MAP.vis=null;
    $('#mapFloor').textContent = exploringEclipse()?ageLabel(P.stats.lostForest)+' · '+clock.season+' · Day '+clock.day:mobility() + ' · F' + FLOOR + ' · '+clock.season+' · DAY ' + clock.day + ' · ' + (clock.front?.kind || 'Clear');
    $('#mapName').textContent = exploringEclipse()&&FLOOR===1?'The Lost Forest':FLOORS[FLOOR].name;
    MAP.view.x = P.x / T; MAP.view.y = P.y / T; MAP.view.z = 7;
    if (MAP.cat==='coast') {
      const c=$('#bigmap');
      MAP.view=fitPath(world.coast.map(q=>[q.i,q.j]),c.clientWidth,c.clientHeight);
    }
    MAP.sel = null; mapCard(); if (MAP.paintCats) MAP.paintCats(); sfx('ui'); drawBigMap(); mapAt = performance.now() + 125; }
}

function mapZoomLimits(c) { const r = c.getBoundingClientRect(); return [Math.min(r.width, r.height) / N * 0.92, 30]; }
function mapClampView(c) { // keep the island on screen: centred when it is smaller than the screen, edge to edge when larger
  const [z0, z1] = mapZoomLimits(c), V = MAP.view, r = c.getBoundingClientRect(); V.z = clamp(V.z, z0, z1);
  const hx = r.width / 2 / V.z, hy = r.height / 2 / V.z, m = 6; V.x = hx * 2 >= N + m * 2 ? N / 2 : clamp(V.x, hx - m, N + m - hx); V.y = hy * 2 >= N + m * 2 ? N / 2 : clamp(V.y, hy - m, N + m - hy); }
function drawBigMap() {
  if(onForestPath()&&inForestChapter())return;
  const c = $('#bigmap'), r = c.getBoundingClientRect(), D = Math.min(2.5, devicePixelRatio || 1), W = Math.round(r.width * D), H = Math.round(r.height * D); if (!W || !H) return;
  if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  mapClampView(c); const x = c.getContext('2d'), V = MAP.view, z = V.z * D, toC = (tx, ty) => [W / 2 + (tx - V.x) * z, H / 2 + (ty - V.y) * z];

  x.fillStyle = FLOOR === 2 ? '#461a14' : '#265496'; x.fillRect(0, 0, W, H);
  const [ox, oy] = toC(0, 0), base = mapBase(V.x,V.y,W/(2*z),H/(2*z)); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(base, ox, oy, N * z, N * z);
  x.drawImage(mapFog(), ox, oy, N * z, N * z);
  // Public streets stay visible under fog, with one clipped repaint.
  x.save(); x.beginPath();
  for(const zone of world.wards.zones){
    const [cx,cy]=toC(zone.x-zone.rx,zone.y-zone.ry);
    x.rect(cx,cy,2*zone.rx*z,2*zone.ry*z);
  }
  x.clip(); x.drawImage(base,ox,oy,N*z,N*z); x.restore();
  if(V.z>=5)drawBlocks(x,world,toC,z,D);
  drawWard(x,world.wards.zones,toC,z,D);
  if(FLOOR===1 && world.town?.city)streetLabels(x,world.town.city,toC,V.z,D,WORK.street);
  if (showTrail && historyTrail.floor === FLOOR) pathOn(x,historyTrail.points,toC,2.4*D,'#ffadf1',[2*D,5*D]);
  // region names: serif, white on a soft shadow; faint when zoomed in close
  const disc = discList(); x.textAlign = 'center'; x.textBaseline = 'middle';
  for (const rg of regions()) { if (!disc.includes(rg.k) || (V.z * RG < 96 && !rg.town)) continue; const [X, Y] = toC((rg.cx + 0.5) * RG, (rg.cy + 0.5) * RG); x.globalAlpha = clamp(1.3 - V.z / 14, 0.25, 0.95);
    x.font = `italic 600 ${Math.round(clamp(V.z * 2.4, 13, 22) * D)}px 'Iowan Old Style', Palatino, Georgia, serif`; x.lineWidth = 4 * D; x.strokeStyle = 'rgba(14,22,50,.55)'; x.strokeText(rg.name, X, Y); x.fillStyle = '#fff'; x.fillText(rg.name, X, Y); }
  x.globalAlpha = 1;
  pathOn(x, MAP.route, toC, 3.2 * D, MAP.guide?.quest ? '#ff6ad5' : '#8fe9dc', [7 * D, 5 * D], -performance.now() / 1000 * 22 * D);
  directions(x,MAP.route,toC,z,D);
  // icons, the important ones on top and larger; labels when zoomed in, dodging each other
  const [PX, PY] = toC(P.x / T, P.y / T);
  // the most important first: a pin that would sit on top of a more important one shrinks to a dot until you zoom in
  const labels = [], placed = [], dots = [];
  const visiblePins = mapPins().filter(p => mapSeen(p) && mapCatOk(p));
  if (MAP.sel && !visiblePins.some(p=>samePin(p,MAP.sel))) visiblePins.push(MAP.sel);
  for (const p of visiblePins.sort((a, b) => b[4] - a[4])) { const [X, Y] = toC(p[1], p[2]); if (X < -30 || Y < -30 || X > W + 30 || Y > H + 30) continue;
    const s = Math.round((p[4] >= 3 ? 30 : p[4] >= 1 ? 25 : 19) * D), sel = samePin(p, MAP.sel);
    if (!sel && p[0] !== 'mark' && (placed.some(q => Math.hypot(q.X - X, q.Y - Y) < (q.s + s) * 0.47) || (p[4] < 4 && Math.hypot(PX - X, PY - Y) < s * 0.5 + 13 * D))) { dots.push({ p, X, Y }); continue; } placed.push({ p, X, Y, s, sel }); }
  MAP.vis = [placed.map(q => q.p), dots.map(q => q.p)];
  for (const q of dots) { x.fillStyle = 'rgba(18,26,58,.8)'; x.beginPath(); x.arc(q.X, q.Y, 4.4 * D, 0, 7); x.fill(); x.fillStyle = q.p[5] || '#fff'; x.beginPath(); x.arc(q.X, q.Y, 2.9 * D, 0, 7); x.fill(); }
  for (let n = placed.length - 1; n >= 0; n--) { const { p, X, Y, s, sel } = placed[n], im = mapIcon(p[0], s, p[5] || '#fff');
    const stamp = world.coast.find(a=>a.name===p[3]);
    if (stamp && (P.stats.coastStops?.[FLOOR] & (1<<stamp.id))) {
      x.strokeStyle='#6fffee';x.lineWidth=3*D;x.beginPath();x.arc(X,Y,s*.57,0,Math.PI*2);x.stroke();
    }
    if (p[0] === 'mark') { const t = performance.now() / 1000, pr = (t % 1.6) / 1.6; x.strokeStyle = `rgba(143,233,220,${1 - pr})`; x.lineWidth = 2 * D; x.beginPath(); x.arc(X, Y, s * (0.5 + pr * 0.8), 0, 7); x.stroke(); }
    if (sel) { const t = performance.now() / 1000; x.strokeStyle = '#fff'; x.lineWidth = 2.6 * D; x.beginPath(); x.arc(X, Y, s * (0.66 + Math.sin(t * 5) * 0.04), 0, 7); x.stroke(); x.strokeStyle = 'rgba(255,106,213,.9)'; x.lineWidth = 1.6 * D; x.beginPath(); x.arc(X, Y, s * 0.8, 0, 7); x.stroke(); }
    x.drawImage(im, X - s / 2, Y - s / 2); if (p[3] && (sel || p[4] >= 3 || V.z >= 9 && p[4] >= 1 || V.z >= 16)) labels.push({ X, Y, s, l: p[0]==='heli' && !sel ? p[3].replace('Helipad: ','').replace(' (hire a helicopter)',' · Helipad') : p[3], prio: sel ? 9 : p[4] }); }
  playerMark(x, PX, PY, D * 1.25);
  x.font = `700 ${Math.round(11.5 * D)}px ui-rounded, system-ui, sans-serif`; x.textAlign = 'left'; const used = [[PX - 14 * D, PY - 14 * D, 28 * D, 28 * D]];
  for(const {X,Y,s} of placed) used.push([X-s/2,Y-s/2,s,s]);
  const hit = q => used.some(u => q[0] < u[0] + u[2] && q[0] + q[2] > u[0] && q[1] < u[1] + u[3] && q[1] + q[3] > u[1]);
  for (const l of labels.sort((a, b) => b.prio - a.prio)) { const w = x.measureText(l.l).width + 12 * D, h = 19 * D, g = l.s / 2 + 3 * D;
    const spot = [[l.X + g, l.Y - h / 2], [l.X - g - w, l.Y - h / 2], [l.X - w / 2, l.Y + g], [l.X - w / 2, l.Y - g - h]].find(q => q[0] > 4 * D && q[0] + w < W - 4 * D && !hit([q[0], q[1], w, h])); if (!spot) continue; used.push([spot[0], spot[1], w, h]);
    x.fillStyle = 'rgba(18,26,58,.82)'; x.beginPath(); x.roundRect ? x.roundRect(spot[0], spot[1], w, h, h / 2) : x.rect(spot[0], spot[1], w, h); x.fill(); x.fillStyle = '#fff'; x.fillText(l.l, spot[0] + 6 * D, spot[1] + h / 2 + D * 0.5); }
  // a scale bar
  { const m = [2,5,10,20,50,100,200,500].find(v=>v*z/1.6>=48*D) || 500, px = m / 1.6 * z, X = 18 * D, Y = H - (Math.max(100, $('#mcard').offsetHeight+42)) * D; x.fillStyle = 'rgba(18,26,58,.6)'; x.fillRect(X - 6 * D, Y - 14 * D, px + 12 * D, 22 * D); x.fillStyle = '#fff'; x.fillRect(X, Y, px, 2 * D); x.fillRect(X, Y - 4 * D, 2 * D, 6 * D); x.fillRect(X + px - 2 * D, Y - 4 * D, 2 * D, 6 * D); x.font = `700 ${10 * D}px ui-rounded, system-ui, sans-serif`; x.fillText(m + ' m', X + 2 * D, Y - 7 * D); }
}
// the card along the bottom: what you tapped, how far, and what you can do with it
function coastHint(label){
  const q=world.coast.find(s=>s.name===label);
  if(!q)return '';
  if(!inTale())return ' · '+q.note;
  return P.stats.coastStops?.[FLOOR]&(1<<q.id)?' · Recorded in your journal':' · Visit to write a journal entry';
}
function mapCard(pin) {
  mapAt = 0;
  const el = $('#mcard'), m = markOf();
  if (!pin && MAP.cat==='coast' && !m) {
    el.innerHTML=inTale()?'<div class="mci hint">The forest shore<small>Visit the eight landmarks to fill your journal.</small></div>':'<div class="mci hint">The Lantern Coast<small>Visit eight beacons to collect stamps. Tap one to plot a route.</small></div>';
    el.hidden=false; return;
  }
  if (pin && pin[0] === 'wp') { const d = Math.hypot(pin[1] - P.x / T, pin[2] - P.y / T), on = WP.attuned(pin[6]); el.innerHTML = `<div class="mci">${on ? esc(pin[3]) : 'Waypoint'}<small>${on ? 'Waypoint · ' + mapMetres(d) + ' m' : 'Walk up to it to attune · ' + mapMetres(d) + ' m'}</small></div>${on ? `<button class="mcb warp" data-warp="${pin[6]}">Teleport</button>` : `<button class="mcb" data-mark="${pin[1].toFixed(2)},${pin[2].toFixed(2)}">Track</button>`}`; el.hidden = false; return; }
  if (pin && pin[0] !== 'mark') { const d = Math.hypot(pin[1] - P.x / T, pin[2] - P.y / T); el.innerHTML = `<div class="mci">${esc(pin[3] || 'Here')}<small>${mapMetres(d)} m from you${coastHint(pin[3])}</small></div><button class="mcb" data-mark="${pin[1].toFixed(2)},${pin[2].toFixed(2)}">Track</button>`; el.hidden = false; return; }
  if (m) { const len = MAP.route ? routeLen(MAP.route) : Math.hypot(m.x - P.x / T, m.y - P.y / T);
    const secs = etaSeconds(mobility(),len);
    const eta = secs < 60 ? secs + ' sec' : Math.ceil(secs/60) + ' min';
    el.innerHTML = `<div class="mci">${esc(m.label || 'Marker')}<small>${mapMetres(len)} m · ${MAP.route ? mobility() + ' ~' + eta : 'Straight line only'}</small></div><button class="mcb ghost" data-unmark>Remove</button>`; el.hidden = false; return; }
  el.innerHTML = `<div class="mci hint">Tap the map to place a marker<small>${exploringEclipse()?'Rose · your mark   Gold · promise   Mint · path':'Pink · your trail  Gold · quest  Mint line · GPS  Green border · safe'}</small></div>`; el.hidden = false;
}
{ const c = $('#bigmap'), tc = (e) => { const r = c.getBoundingClientRect(), V = MAP.view; return [V.x + (e.clientX - r.left - r.width / 2) / V.z, V.y + (e.clientY - r.top - r.height / 2) / V.z]; };
  const zoomAt = (cx, cy, f) => { const r = c.getBoundingClientRect(), V = MAP.view, [z0, z1] = mapZoomLimits(c), nz = clamp(V.z * f, z0, z1), ax = cx - r.left - r.width / 2, ay = cy - r.top - r.height / 2; V.x += ax / V.z - ax / nz; V.y += ay / V.z - ay / nz; V.z = nz; mapAt = 0; };
  c.addEventListener('pointerdown', e => { c.setPointerCapture(e.pointerId); MAP.ptr.set(e.pointerId, [e.clientX, e.clientY]); if (MAP.ptr.size === 1) MAP.down = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 }; else { MAP.down = null; const [a, b] = [...MAP.ptr.values()]; MAP.pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) }; } });
  c.addEventListener('pointermove', e => { const was = MAP.ptr.get(e.pointerId); if (!was) return; const V = MAP.view;
    mapAt = 0;
    if (MAP.ptr.size >= 2 && MAP.pinch) { MAP.ptr.set(e.pointerId, [e.clientX, e.clientY]); const [a, b] = [...MAP.ptr.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(1, d) / Math.max(1, MAP.pinch.d)); MAP.pinch.d = d; return; }
    const dx = e.clientX - was[0], dy = e.clientY - was[1]; MAP.ptr.set(e.pointerId, [e.clientX, e.clientY]); V.x -= dx / V.z; V.y -= dy / V.z; if (MAP.down) MAP.down.moved += Math.abs(dx) + Math.abs(dy); });
  const up = e => { const d = MAP.down; MAP.ptr.delete(e.pointerId); if (MAP.ptr.size < 2) MAP.pinch = null;
    if (d && e.type === 'pointerup' && d.moved < 9 && performance.now() - d.t < 400) { // a tap: an icon, or open ground for a marker
      const [tx, ty] = tc(e), V = MAP.view; let best = null, bd = 18 / V.z;
      for (const set of MAP.vis || []) { if (best) break; for (const p of set) { const dd = Math.hypot(p[1] - tx, p[2] - ty); if (dd < bd) { bd = dd; best = p; } } }
      if (best) { MAP.sel = best[0] === 'mark' ? null : best; mapCard(MAP.sel); sfx('ui'); }
      else { MAP.sel = null; const t = world.tiles[clamp(ty | 0, 0, N - 1) * N + clamp(tx | 0, 0, N - 1)]; if (tx < 0 || ty < 0 || tx >= N || ty >= N) return; if (solidTile(t) && !['Boat','Swim','Fly','Glide'].includes(mobility())) { toast('You can\'t walk on water'); sfx('deny'); } else { setMark({ x: +tx.toFixed(2), y: +ty.toFixed(2) }); mapRoute(1); mapCard(); sfx('pickup'); } } }
    MAP.down = null; };
  c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
  c.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.clientX, e.clientY, e.deltaY < 0 ? 1.15 : 1 / 1.15); }, { passive: false });
  $('#mzIn').addEventListener('click', () => { const r = c.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1.4); sfx('ui'); });
  $('#mzOut').addEventListener('click', () => { const r = c.getBoundingClientRect(); zoomAt(r.left + r.width / 2, r.top + r.height / 2, 1 / 1.4); sfx('ui'); });
  { const nav = $('#mcats'); try { const c = localStorage.getItem('pocketrealms.mapcat'); if (MAP_CATS.some(q => q[0] === c)) MAP.cat = c; } catch {}
    const paint = () => { const seen = mapPins().filter(p => mapSeen(p) && p[0] !== 'mark'), cnt = k => k === 'coast' ? ((P.stats.coastStops?.[FLOOR]||0).toString(2).split('1').length-1)+'/8' : k === 'all' ? seen.length : seen.filter(p => (MAP_CAT[p[0]] || 'places') === k).length; nav.innerHTML = MAP_CATS.map(([k, n]) => `<button type="button" data-cat="${k}"${MAP.cat === k ? ' class="on"' : ''}>${n}<i>${cnt(k)}</i></button>`).join(''); }; MAP.paintCats = paint; // toggleMap refreshes counts from the current floor.
    nav.addEventListener('click', e => { const t = e.target.closest('[data-cat]'); if (!t) return; MAP.cat = t.dataset.cat;
      if (MAP.cat==='coast') MAP.view=fitPath(world.coast.map(q=>[q.i,q.j]),c.clientWidth,c.clientHeight);
      else if (MAP.view.z < 1.5) MAP.view={x:P.x/T,y:P.y/T,z:7};
      try { localStorage.setItem('pocketrealms.mapcat', MAP.cat); } catch {} MAP.sel = null; mapCard(); paint(); sfx('ui'); }); }
  const search = $('#mQuery'), panel = $('#atlasPanel'), hits = $('#mHits');
  let choices = [];
  function findPlaces() {
    const query = search.value.trim().toLowerCase();
    const d = p => Math.hypot(p[1]-P.x/T,p[2]-P.y/T);
    const known = mapPins().slice();
    if (FLOOR === 1) for(const spot of gpsPlaces()) {
      if (!known.some(p=>p[3]===spot.name)) known.push(['goal',spot.x,spot.y,spot.name,3,spot.col]);
    }
    for (const n of npcs) if (!known.some(p=>p[3]===n.name)) known.push(['friend',n.x/T,n.y/T,n.name,2,'#87ffdc']);
    choices = known.filter(p => p[3] && p[0] !== 'mark' && mapSeen(p) && String(p[3]).toLowerCase().includes(query))
      .sort((a,b)=>d(a)-d(b)).slice(0,40);
    hits.innerHTML = choices.map((p,i)=>`<button data-place="${i}"><span>${esc(p[3])}</span><small>${mapMetres(d(p))} m</small></button>`).join('') || '<p>No discovered places match.</p>';
  }
  function toggleSearch(open) {
    panel.hidden = !open;
    $('#mFind').setAttribute('aria-expanded',String(open));
    if (open) { search.value = ''; findPlaces(); if (!touchUI) search.focus(); }
    else search.blur();
  }
  $('#mFind').onclick = () => toggleSearch(panel.hidden);
  search.oninput = findPlaces;
  hits.onclick = e => {
    const p = choices[e.target.closest('[data-place]')?.dataset.place];
    if (!p) return;
    toggleSearch(false);
    MAP.cat = 'all'; MAP.paintCats();
    MAP.view = {x:p[1],y:p[2],z:14}; MAP.sel=p; mapCard(p);
    mapAt=0;
  };
  $('#mTrail').onclick = e => {
    showTrail = !showTrail; e.currentTarget.setAttribute('aria-pressed',String(showTrail));
    mapAt=0;
  };
  $('#mFit').onclick = () => {
    toggleSearch(false);
    const pts=MAP.route || (MAP.guide ? [[P.x/T,P.y/T],[MAP.guide.x,MAP.guide.y]] : historyTrail.points);
    if (pts.length < 2) { toast('Track a destination first.'); return; }
    MAP.view=fitPath(pts,c.clientWidth,c.clientHeight); mapAt=0;
  };
  $('#mzMe').addEventListener('click', () => { MAP.view.x = P.x / T; MAP.view.y = P.y / T; sfx('ui'); });
  $('#mcard').addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; if (t.dataset.warp) { warpTo(t.dataset.warp); return; } if (t.dataset.mark) { const [a, b] = t.dataset.mark.split(',').map(Number); setMark({ x: a, y: b, label:MAP.sel?.[3] }); MAP.sel = null; mapRoute(1); toast('Tracking: follow the glowing path'); sfx('pickup'); }
    else if ('unmark' in t.dataset) { setMark(null); MAP.sel = null; mapRoute(1); sfx('ui'); } mapCard(); });
}

$('#who').addEventListener('click', () => { // open the nearest player; tap again to step through everyone here
  const all = [...net.peers.values(), ...bots.slice().sort((a, b) => dist(a, P) - dist(b, P))]; if (!all.length) return;
  openSocial(all[(all.indexOf(socialT) + 1) % all.length]);
});

/* ---------- save ---------- */
function floorData() {
  return encodeFloor(fires, walls, bed, grave);
}
function restoreFloor(data) {
  const restored = decodeFloor(data);
  roomsDirty = true;
  fires.length = walls.length = 0;
  for (const fire of restored.fires) {
    fires.push(fire);
    world.add(fire);
  }
  for (const { x, y, piece, ...props } of restored.walls) {
    Object.assign(mkPiece(x, y, piece), props);
  }
  bed = restored.bed;
  grave = restored.grave;
  if (bed) world.add(bed);
  if (grave) world.add(grave);
}
let saveWarning = false,writeSlot,saveSuspended=false,failures=0;
function save(forceMirror = false) {
  if (!started) return;
  if(saveSuspended||failures>0){saveWarning=true;return}
  // Use elapsed time even when a slow device drops simulation steps.
  saveT = performance.now() + 5000;
  try {
    const f=P.stats.lostForest;
    if(f?.mode==='hardcore'){
      if(f.memorial){
        writeSlot(tombstone(f.memorial));
        VAULT.mirror(SAVE_KEY,true);
        remember(f.memorial,VAULT);
        markSession(false);saveWarning=false;return;
      }
      // A second tab may still be open after a character died or was archived.
      const other=recordedSave(JSON.parse(localStorage.getItem(SAVE_KEY)||'null'));
      if(other?.memorial||(other&&other.stats?.lostForest?.runId!==f.runId))return;
    }
    const snapshot = checkpoint(P, clock, FLOOR, floorData(), [KON, SUB, HOME, ROOM]);
    writeSlot(snapshot);
    localStorage.removeItem('pocketrealms.gone.' + SAVE_KEY);
    VAULT.mirror(SAVE_KEY, document.hidden || forceMirror === true);
    markSession(true);
    if (journey.pendingDraft) {
      try { sessionStorage.removeItem(SAVE_KEY + '.draft'); } catch {}
      journey.pendingDraft = false;
    }
    if (saveWarning) toast('Saving again. Progress saved.', 3000);
    saveWarning = false;
  } catch (error) {
    if (!saveWarning) {
      console.warn('Checkpoint failed', error);
      toast('Could not save. Check browser storage before leaving.', 6500);
    }
    saveWarning = true;
  }
}
function load() {
  try {
    const raw=localStorage.getItem(SAVE_KEY);
    if(protectedSlot(raw))throw Error('Unreadable save');
    writeSlot=slotWriter(localStorage,SAVE_KEY,raw);
    let s = JSON.parse(raw || 'null');
    const v1 = !s && SLOT === 1 && !localStorage.getItem('pocketrealms.gone.' + SAVE_KEY) && JSON.parse(localStorage.getItem('pocketrealms.save.v1') || 'null');
    if (v1) s = { ...v1, inv: { ...v1.inv }, fires: (v1.fires || []).map(([x, y]) => [x, y, 100]), quest: 0, blade: Math.min(v1.blade || 1, 2) };
    if (!s) { if (FLOOR > 1) { P.maxFloor = FLOOR; P.cleared[1] = true; if (FLOOR > 2) P.cleared[2] = true; if (FLOOR > 3) P.cleared[3] = true; if (FLOOR > 4) P.cleared[4] = true; const g = world.objects.find(o => o.type === 'gate') || world.spawn; P.x = g.x; P.y = g.y + 16; } return false; }
    Object.assign(P, { name: s.name, scarf: s.scarf || P.scarf, look: s.look || { ...P.look, scarf: s.scarf || P.look.scarf },
      ...restoreProgress(s, FLOOR, P), inv: { ...s.inv },
      blade: s.blade || 1, cloak: !!s.cloak, pick: !!s.pick, plate: !!s.plate, bossKills: s.bossKills || 0, lvl: s.lvl || 1, xp: s.xp || 0, quest: s.quest || 0, feats: s.feats || {},
      slots: Array.isArray(s.slots) && s.slots.length === 3 ? s.slots : P.slots });
    Object.assign(P.stats, s.stats || {}); P.stats.got = { ...s.stats?.got };
    if (!s.stats?.coastAtlas && P.stats.disc) {
      for (const list of Object.values(P.stats.disc)) if (Array.isArray(list))
        for (let i=0;i<list.length;i++) list[i]=Math.floor(list[i]/11)*16+list[i]%11;
    }
    P.stats.coastAtlas = true;
    Object.assign(clock, restoredClock(s));
    P.floors = s.floors || { 1: { fires: s.fires, walls: s.walls, bed: s.bed, grave: s.grave } };
    if (s.wv !== 3) { P.floors = {}; P.x = world.spawn.x; P.y = world.spawn.y + 48; if (P.stats.disc) P.stats.disc = {}; } // the island was redrawn round the city (v0.33): old camps and positions no longer fit, so start on the plaza with everything you carry
    restoreFloor(P.floors[FLOOR]);
    if ((s.floor || 1) !== FLOOR || blocked(P.x, P.y, 4)) { const g = world.objects.find(o => o.type === 'gate') || world.spawn; P.x = g.x; P.y = g.y + 16; }
    return true;
  } catch (e) { saveSuspended=saveWarning=true;
    console.warn('Save could not load',e);
    return false; }
}
addEventListener('pagehide', () => save(true));
document.addEventListener('freeze', () => save(true));
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });

/* ---------- start: character creator and the dive ---------- */
// Let the renderer prepare the first playable view without moving the player
// or committing a draft before the game records the original return point.
let HUNT; // Initial spawn collision checks run before the chase controller exists.
const had = load();
const openingStage=!had ? {x:440.5,z:214.5,yaw:0,age:12} :
  inForestChapter()&&onForestPath() ? {x:P.x/T,z:P.y/T,yaw:0} : null;
journey.pendingDraft = !had;
const interrupted = journey.interrupted;
P.look = { ...P.look, avatar: journey.avatar };
P.scarf = P.look.scarf;
P.name = 'Shibu'; /* fixed by the story; older saves are renamed on load */
function dive(done, mid) { // the dive: light streams past, then a white-out (mid runs under it), then the world
  if (SET.reduceMotion) { mid?.(); done(); return; }
  const c = $('#dive'), x = c.getContext('2d'), W = c.width = Math.max(120, VW), H = c.height = Math.max(200, VH);
  c.style.imageRendering = 'pixelated'; c.classList.remove('out'); c.classList.add('on'); sfx('dive');
  const cols = ['#8fd3ff', '#c99bff', '#ffffff', '#7be08f', '#ffb347', '#47b8ff', '#ff7aa8'];
  const rays = Array.from({ length: 90 }, () => ({ a: rand(0, Math.PI * 2), d: Math.random(), sp: rand(0.5, 1.3), col: pick(cols) }));
  const t0 = performance.now(), END = 1.55;
  const frame = now => {
    const t = (now - t0) / 1000, cx = W / 2, cy = H * 0.46, R = Math.hypot(W, H) * 0.6;
    x.fillStyle = '#03050c'; x.fillRect(0, 0, W, H);
    for (let k = 0; k < 7; k++) { // rings rushing outward
      const q = ((t * (0.8 + t) + k / 7) % 1), r = q * q * R; x.globalAlpha = (1 - q) * 0.7; x.fillStyle = k % 2 ? '#47b8ff' : '#c99bff';
      for (let a = 0; a < 6.28; a += 3 / Math.max(4, r)) x.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), 1, 1);
    }
    for (const r of rays) { // streaks of light, faster every moment
      const q = (r.d + t * r.sp * (0.5 + t * 1.2)) % 1, r0 = q * q * R, r1 = r0 + 3 + q * 26 * (0.4 + t), a = r.a + t * 0.25;
      x.globalAlpha = Math.min(1, q * 3); x.fillStyle = r.col; pline(x, cx + Math.cos(a) * r0, cy + Math.sin(a) * r0, cx + Math.cos(a) * r1, cy + Math.sin(a) * r1, q > 0.55 ? 2 : 1);
    }
    x.globalAlpha = 1;
    const core = 2 + Math.sin(t * 30) + t * 6; x.fillStyle = '#ffffff'; x.fillRect(Math.round(cx - core / 2), Math.round(cy - core / 2), Math.round(core), Math.round(core));
    x.font = '8px "Pixelify Sans", monospace'; x.textAlign = 'center'; x.fillStyle = '#bfe6ff';
    const pct = Math.min(100, Math.floor(t / 1.2 * 100));
    x.fillText(pct < 100 ? `SYNCHRONIZING ${pct}%` : 'SYNC COMPLETE', cx, H * 0.78);
    x.fillStyle = '#16244a'; x.fillRect(Math.round(cx - 40), Math.round(H * 0.8), 80, 2); x.fillStyle = '#8fd3ff'; x.fillRect(Math.round(cx - 40), Math.round(H * 0.8), Math.round(80 * pct / 100), 2);
    if (t > 1.2) { x.fillStyle = `rgba(255,255,255,${Math.min(1, (t - 1.2) / 0.3)})`; x.fillRect(0, 0, W, H); }
    if (t > 1.45 && mid) { const m = mid; mid = null; m(); }
    if (t < END) requestAnimationFrame(frame);
    else { done(); c.classList.add('out'); setTimeout(() => c.classList.remove('on', 'out'), 550); }
  };
  requestAnimationFrame(frame);
}
// Eclipse runs on the same floor, physics, combat loop and slot as the rest of the campaign.
function exploringEclipse(){
  const f=P.stats.lostForest;
  return !!(f?.campaign&&f.away&&!f.done);
}
function onForestPath(){
  return P.stats.lostForest?.campaign && !P.stats.lostForest.done && !P.stats.lostForest.away;
}
function forestJournal(){
  const f=P.stats.lostForest;
  const current=objective(f);
  const direction=f.hall?'Aetheris · First field class':inWard(f)?'The washhouse is west, the infirmary east and Aetheris north.':
    f.dawn&&f.step>=6&&f.step<=8?'Follow the Arlens from the logging bridge to the settlement road.':
    f.step>=6?'Stay within the ward until you can leave with the Arlens.':
    ROOM.chapter==='keeperHome'&&f.step<2?'Open Tasks for the next step inside the cottage.':
    f.step===1&&f.supperWalk==='going'?'At the north window you can practice a signal. Ask Elias about the stew to help him cook.':
    f.step===1&&f.supperWalk==='back'?'The post stands on the east bank of the path.':
    f.step===1&&!f.seen?.measure&&!f.household?.practiced?'Before touching the post, you can go Inside and practice with Elias at the window.':
    f.step<2&&f.seen?.snare&&!f.seen.measure?'Tap the hare nearby to read its tracks.':
    f.step===0?'The cottage lies up the road, beyond the birches.':'Follow the drifting lights along the keeper’s road.';
  const past=trail.slice(0,f.step).reverse().map(t=>'<article class="jentry"><h3>✓ '+t.title+'</h3></article>').join('');
  const mode=f.mode==='hardcore'?' · Hardcore':'';
  const power=f.awakened?'<p>Eclipse · Level '+P.lvl+' · +'+Math.floor(P.lvl/3)+' blade damage · No level cap</p>':'';
  return '<article class="jnow"><small>Eclipse · '+ageLabel(f)+mode+'</small><h3>'+(f.hall?'The College of Magic':inWard(f)?'The Arlen Years':'The Lost Forest')+'<br><em>'+current.title+'</em></h3><p class="jq">'+current.hint+'</p>'+(childActive()?'':'<p>'+direction+'</p>')+'</article>'+
    visitNotes(f)+power+memories(f)+roomNotes(f)+winterNotes(f)+keeperNotes(f)+(f.rescue?'<p class="jentry">'+(f.rescue==='bridge'?'The clinic has its medicine. The bridge is gone.':'The crossing stands. The Arlens lost their harvest.')+'</p>':'')+past;
}
let wardNotice=0;
let trailCheck=0,trailOwner=null,trailKey='',nearestQuest=Infinity;
function walkingOffQuest(f){
  if(time<trailCheck&&trailOwner===f)return false;
  trailCheck=time+.25;
  // The hollow is farther from the first prints than the normal detour radius.
  if(childActive()&&childBeat()?.tracking&&P.x>=441*T&&P.x<=473*T&&P.y>=193*T&&P.y<=211*T)return false;
  const goal=objective(f);
  if(!goal||!Number.isFinite(goal.x)||!Number.isFinite(goal.y))return false;
  const key=[f.step,f.child?.beat,f.child?.i,goal.x,goal.y].join('/');
  const distance=dist(P,goal)/T;
  if(trailOwner!==f||trailKey!==key){trailOwner=f;trailKey=key;nearestQuest=distance;return false}
  nearestQuest=Math.min(nearestQuest,distance);
  return distance>nearestQuest+16;
}
function chapterShelter(){
  return inWard(P.stats.lostForest)?[416.5*T,198*T]:[440.5*T,203*T];
}
function keepToForest(){
  // Constrain the player after movement so dash, vault and knockback respect the same ward.
  const city=inWard(P.stats.lostForest);
  const [l,t,r,b]=city?wardBounds:CH.hunter?CHILD_BOUNDS:frontier;
  const f=P.stats.lostForest;
  const gateOpen=city&&f.publicExam&&f.step===19&&f.seen.cart&&!f.seen.escort;
  const y=clamp(P.y,t*T,(city&&!gateOpen?208:b)*T);
  const x=gateOpen&&y>209*T?clamp(P.x,415.45*T,417.55*T):clamp(P.x,l*T,r*T);
  // A mission can wait at its landmark while the player keeps walking.
  // Use the meadow as a whole so moving between crickets never pauses the hunt.
  const meadow=childActive()&&childBeat()?.bugs;
  const leftMeadow=meadow&&Math.hypot(P.x/T-437.5,P.y/T-247.5)>20;
  if(P.moving&&!paused&&!P.dead&&!CH.hunter&&!CH.fade&&!CH.catch&&!CH.game&&!birchSignal&&
     f.line==null&&f.step!==3&&f.step!==7&&(leftMeadow||P.x!==x||P.y!==y||(!meadow&&walkingOffQuest(f)))){
    const goal=meadow?childGoalPx():objective(f);
    const here=goal&&Number.isFinite(goal.x)&&Number.isFinite(goal.y)?goal:{x,y};
    if(meadow&&f.child.i>0)f.child.keptJar=true;
    f.storyPlace={x:here.x,y:here.y,label:meadow?'the cricket meadow':(childActive()&&childBeat()?.landmark)||goal?.title||'the Lost Forest'};
    f.away=true;trailOwner=null;CH.live=false;dropHunter();lanternDark(0);
    document.body.classList.remove('forestPath','beforeSword','quietHud','meadowHunt','griefDawn');
    enemies=enemies.filter(e=>!e.forestShade);qtCache=null;qtT=0;
    if(meadow)toast('The chirping fades behind you. Your jar is still in your pocket.');
    else toast('Your journal remembers where you left off.');
    renderQuest();renderUsePrompt();save(true);return;
  }
  // Recover old saves and scripted relocations without stranding a rider in the river.
  if(P.riding&&!city&&!horseGround(x/T,y/T)){
    P.swim=false;P.gallopK=P.dashT=0;
    // The nearest dry tile can be on the far side of the ferry inlet.
    const goal=passage(f);
    if(goal?.id==='wreck'&&Math.hypot(x-goal.x,y-goal.y)<12*T&&
       horseGround(goal.x/T,goal.y/T)&&!blocked(goal.x,goal.y,6)){
      forestPlace(goal.x,goal.y);return;
    }
    for(let radius=.25;radius<=5;radius+=.25)for(let k=0;k<16;k++){
      const a=k*Math.PI/8,u=x/T+radius*Math.sin(a),v=y/T+radius*Math.cos(a);
      if(u>=l&&u<=r&&v>=t&&v<=b&&horseGround(u,v)&&!blocked(u*T,v*T,4)){
        forestPlace(u*T,v*T);return;
      }
    }
    forestPlace(MARE[0]*T,MARE[1]*T);return;
  }
  if(P.x===x&&P.y===y)return;
  let nx=x,ny=y;
  if(blocked(nx,ny,4)){ /* step back in toward home rather than whisking him off to the door */
    const [hx,hy]=chapterShelter(),d=Math.hypot(hx-nx,hy-ny)||1;
    for(let k=1;k<=24&&blocked(nx,ny,4);k++){nx=x+(hx-x)/d*k*T*.25;ny=y+(hy-y)/d*k*T*.25}}
  if(blocked(nx,ny,4))forestPlace(...chapterShelter());
  else Object.assign(P,{x:nx,y:ny,dashT:0,pk:null,jT:0,jz:0});
  if(time>wardNotice){
    wardNotice=time+4;
    toast(city?'Stay inside the ward.':childActive()?'Not that far. Elias said the forest is far enough for anyone.':'The outer ward is sealed. Follow the drifting lights.',3200);
  }
}
function applyForestArrival(f){
  if(!f?.campaign||!f.done)return;
  if(f.college){
    for(const [id,text] of Object.entries(termChapters(f)))Object.assign(questById.get(id),text);
    return;
  }
  const rescued=f.rescue==='bridge'
    ? 'Elena brought enough fever root to treat the whole ward. I sent the masons to the crossing this morning.'
    : 'Elena told me about the pack. Those roots cost her two months’ rent. She says she’d drop them again.';
  Object.assign(questById.get('s1'),{
    title:'A Name in the Register',
    offer:rescued+' I’m Ilsa. I’ve entered you under the Arlens’ roof, but the register won’t take your mark. Fight three static slimes outside the gate. Let’s see if it can measure what you do.',
    wait:'Stay on the road beyond the gate. Come back after you’ve broken three slimes.',
    done:'The first mark is still blank. But look here. Your strength grew between the first cut and the third. Take my pin to Bram. He knew Elias.',
    sys:'New resident · No limit recorded.',
    beat:'The Arlens gave me a place in Aozora. Ilsa saw my strength grow and sent me to Bram, who knew Elias.'
  });
}
/* the painted chart only covers the clearing and the ward; further out the world map takes over */
function onStorySheet(){const [l,t,r,b]=inWard(P.stats.lostForest)?wardBounds:forestBounds,x=P.x/T,y=P.y/T;return x>l-2&&x<r+2&&y>t-2&&y<b+2}
/* tools/studio.cjs stages stills for the story cards: {hour, cam, cast:[[name,x,y,opts]]}. Never set in play. */
let STUDIO=null;
/* The region chart: the whole eastern forest from the painted world map, with the places the story has named. */
const REGION=[282,96,216,270], REGION_SITES=[
  ['Cottage',440.5,202],['Banners',440.5,216.5],['Logging road',440.5,238],
  ['Meadow',437,250],['Forest edge',445,296],['Shore',470.5,209.5],
  ['Arlen ward',416.5,200],['Aetheris',416.5,188],['Amber Narrows',403,264],
  ['North woods',452,150],['Crane Orchard',430,167],['Wayfarers’ road',386,225]
];
let outlandPin=null;
function openRegion(root){
  const [x0,y0,w,h]=REGION,g=forestGoal(),k=720/w;
  root.innerHTML='<header><div><small>REGION CHART</small><h2>The Eastern Forest</h2></div><button type="button" aria-label="Close map">✕</button></header><div class="surveyField"><canvas width="720" height="900" aria-label="North is up. The dotted line marks how far the forest lets you walk."></canvas><b aria-hidden="true">N<br>↑</b></div><aside><span>● You</span><span>◆ Goal</span><span>┄ Forest</span></aside><section><small></small><h3></h3><p></p></section><footer><button type="button">Close</button></footer>';
  const c=root.querySelector('canvas').getContext('2d'),base=mapBase(x0+w/2,y0+h/2,w/2+2,h/2+2),s=base.width/N;
  const X=x=>(x-x0)*k,Y=y=>(y-y0)*k;
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(base,x0*s,y0*s,w*s,h*s,0,0,720,900);
  c.fillStyle='#0a1424a8';c.beginPath();c.rect(0,0,720,900);const [l,t,r,b]=frontier;c.rect(X(l),Y(t),X(r)-X(l),Y(b)-Y(t));c.fill('evenodd');
  c.setLineDash([8,8]);c.strokeStyle='#8de7e4';c.lineWidth=2.5;c.strokeRect(X(l),Y(t),X(r)-X(l),Y(b)-Y(t));c.setLineDash([]);
  c.font='600 18px Georgia,serif';c.textAlign='center';c.lineJoin='round';
  const canvas=root.querySelector('canvas');
  const select=site=>{
    outlandPin=outlandPin===site?null:site;
    root.querySelector('section small').textContent=(site.ruin?'RUINS':'VILLAGE')+' · '+mapMetres(Math.hypot(P.x/T-site.x,P.y/T-site.z))+' m';
    root.querySelector('h3').textContent=site.name+(outlandPin?' · Pinned':' · Unpinned');
    root.querySelector('p').textContent=site.detail;
    directory();
  };
  canvas.onclick=e=>{
    const rect=canvas.getBoundingClientRect();
    const x=(e.clientX-rect.left)*720/rect.width,y=(e.clientY-rect.top)*900/rect.height;
    const hit=x<238?outposts[Math.floor((y-74)/130)]:outposts.find(s=>Math.hypot(X(s.x)-x,Y(s.z)-y)<39);
    if(hit)select(hit);
  };
  function directory(){
    c.save();
    c.fillStyle='#101523';c.fillRect(0,0,238,900);
    c.fillStyle='#f4d4b0';c.font='600 23px Georgia';c.fillText('DISTANT ROADS',119,49);
    outposts.forEach((site,i)=>{
      const y=74+i*130,tint=site.ruin?'#ffb79a':'#8af3de';
      c.fillStyle=outlandPin===site?'#39475a':'#1d2536';c.fillRect(8,y,222,119);
      c.fillStyle=tint;c.font='600 21px Georgia';
      c.fillText((i+1)+' · '+(site.ruin?'RUINS':'VILLAGE'),119,y+29);
      c.fillStyle='#fff6e7';c.font='600 28px Georgia';
      c.fillText(site.name,119,y+65,208);
      c.font='22px Georgia';
      c.fillText((outlandPin===site?'Pinned · ':'')+mapMetres(Math.hypot(P.x/T-site.x,P.y/T-site.z))+' m',119,y+99);
    });
    c.restore();
  }
  directory();
  for(const [i,site] of outposts.entries()){
    const x=X(site.x),y=Y(site.z);
    c.fillStyle=site.ruin?'#ffb79a':'#8af3de';c.strokeStyle='#101521';c.lineWidth=4;
    c.beginPath();c.arc(x,y,16,0,Math.PI*2);c.fill();c.stroke();
    c.fillStyle='#101521';c.font='bold 24px Georgia';c.fillText(i+1,x,y+8);
  }
  c.font='600 19px Georgia';
  for(const [name,x,y] of REGION_SITES){
    c.fillStyle='#fbd8ee';c.strokeStyle='#0b1622';c.lineWidth=2;c.beginPath();c.arc(X(x),Y(y),6,0,7);c.fill();c.stroke();
    const labelY=Y(y)-(name==='Wayfarers’ road'?27:15);
    const labelX=X(x)+(name==='Arlen ward'?-18:name==='Cottage'?15:0);
    c.lineWidth=5;c.strokeText(name,labelX,labelY);c.fillText(name,labelX,labelY);
  }
  if(g){const u=clamp(X(g.x/T),16,704),v=clamp(Y(g.y/T),16,884);c.fillStyle='#ff6ad5';c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.moveTo(u,v-15);c.lineTo(u+12,v);c.lineTo(u,v+15);c.lineTo(u-12,v);c.closePath();c.fill();c.stroke()}
  playerMark(c,clamp(X(P.x/T),14,706),clamp(Y(P.y/T),14,886),2.2);
  const o=objective(P.stats.lostForest)||{};
  root.querySelector('section small').textContent=g?mapMetres(dist(P,g)/T)+' m to the goal':'No goal set';
  root.querySelector('h3').textContent=o.title||'The Eastern Forest';
  root.querySelector('p').textContent='Tap a name or number to pin it on your compass. Tap again to clear.';
  const shut=()=>{toggleMap(false);backToPhone()};
  root.querySelector('header button').onclick=shut;root.querySelector('footer button').onclick=shut;
}
function inForestChapter(){
  return FLOOR===1 && P.stats.lostForest && !P.stats.lostForest.away && !P.stats.lostForest.done;
}
function forestGoal(){
  if(!inForestChapter())return null;
  const f=P.stats.lostForest;
  if(grave&&f.campaign&&dist(P,grave)>12&&markOf()?.field==='grave')return grave;
  if(f.step===3||f.step===7)return enemies.find(e=>e.forestShade&&!e.dead)||trail[f.step];
  return objective(f);
}
// Chapter 5 and 7 choices from the screenplay: one thing of Elias's to
// keep, and what the empty chair was asked every evening.
const KEEPSAKE={id:'keepsake',verb:'Choose',title:'One thing to keep',lines:[
  ['tea','Two places at the table','Winter is coming and the pack is small. Of everything Elias owned, you can carry one thing with you everywhere.'],
  ['study','On his desk','The brass bell from your blanket. The white measuring thread. His anatomy book, the spine mended twice. Which do you keep on you?']
],choices:[['bell','The brass bell'],['thread','The measuring thread'],['book','The anatomy book']]};
const KEEPSAKE_NOTE={bell:'The brass bell · It stirs when something hunts nearby.',thread:'The measuring thread · You always know the shortest way. +6% speed on foot.',book:'The anatomy book · Food and tonics mend 15% more.'};
const STUDY={id:'study',verb:'Choose',title:'The empty chair',lines:[
  ['study','Six weeks later','A page falls out of Elias’s anatomy book. On the back is a table of magical limits. Every known ability has a ceiling. Yours has none.'],
  ['home','At the table','Every evening you set a problem for the empty chair. Every morning you try to prove yesterday’s answer wrong. What do you study?']
],choices:[['bridge','Loads and bridges'],['healing','Healing and anatomy']]};
function forestAsk(stop,done){
  const f=P.stats.lostForest,page={step:-1,line:0,age:f.age};
  if(f.dawn&&stop.id==='study')stop={...stop,lines:[
    ['study','Between the pages','You shake the ash from Elias’s anatomy book. A chart slips out. Every power on it has a limit. Beside Eclipse he drew an open circle.'],
    ['home','One dry pocket','The strap on your satchel gives way. You can carry one set of loose notes inside your coat. Which do you save?']
  ]};
  releaseControls();paused=true;
  forestScene(page,()=>{
    if(stop.id!=='study'){done(page.result);return}
    /* the pear: the first cut that stopped where it was told to */
    const after={id:'pear',action:'Three winters later',lines:[
      ['study',page.result==='healing'?'Healing and anatomy':'Loads and bridges',page.result==='healing'?'A healer has to get blood to the fingers. Closing the wound is only half the answer.':'The bridge broke because you counted the weight of the snow and forgot the weight of the men coming to clear it.'],
      ['slash','The first winter','You teach yourself to stop a cut at a chosen depth. Your first success is a pear, sliced through the skin without spilling a drop of juice.']]};
    if(f.dawn){
      after.action='Try the cut';
      after.lines[1][1]='Before you leave';
      after.lines[1][2]='You set a pear on the board. The first stroke goes through the fruit and into the bench. Tomorrow you’ll have to tell Daniel. Tonight there’s one pear left.';
    }
    forestScene({step:-1,line:0,age:f.age,dawn:f.dawn},()=>done(page.result),()=>{},after,P.look.avatar);
  },()=>{},stop,P.look.avatar);
}
// ---- Childhood: chapters 1 to 3, played before the age-twelve opening ----
let sysCamT=0;
const HUSH_LINES=['(low) Hush. Hush, little one. Not yet. Cry when we are home.','(low) I have you. I have you. Quiet as snow, now.','(low) Your mother said you would be loud. She was proud of it.','(low) There. Sleep. Let the old man do the walking.'];
const LANTERN_WAIT=['I will wait. The lamp will not light itself, but it can wait too.','Stay where the light reaches, Shibu.','Take your time. I am not going on without you.','Mind the roots. Come up beside me.'];
const LANTERN_FAR=['Shibu. Back to the path.','That is too far from the lantern. Come back.','I cannot see you. Walk toward the light.'];
const LANTERN_AHEAD=['Not ahead of the lantern. You cannot see what I can.','Slow down. The dark is not going anywhere.','Walk with me, not in front of me.'];
function lanternDark(k){let e=document.getElementById('ecDark');if(!e){if(!k)return;e=document.createElement('div');e.id='ecDark';const h=document.getElementById('hud');h.parentNode.insertBefore(e,h)}e.style.opacity=(k*.9).toFixed(2)}
const CH={live:false,el:null,elTo:null,hunter:null,decoy:null,cd:0,t:0,rung:0,count:0};
const childActive=()=>{const f=P.stats.lostForest;return !!(f?.campaign&&!f.away&&f.child&&!f.child.done&&!f.done)};
const childBeat=()=>CHILD[P.stats.lostForest?.child?.beat];
function childResume(atLandmark=false){if(CH.live)return;CH.live=true;childEnter(true,atLandmark)}
function dreadSet(k){const on=k!=null;document.body.classList.toggle('hunted',on);if(on){const v=Math.round(k*20)/20;if(v!==CH.dreadV){CH.dreadV=v;document.documentElement.style.setProperty('--dread',v)}}else CH.dreadV=-1}
function dropHunter(){dreadSet(null);if(CH.cutOn){CH.cutOn=false;document.body.classList.remove('catching')}CH.glance=0;CH.caught=0;if(CH.hunter){enemies=enemies.filter(e=>e!==CH.hunter);CH.hunter=null}if(CH.watch){enemies=enemies.filter(e=>e!==CH.watch);CH.watch=null}CH.decoy=null}
/* Where the camera stands for a story page, by the page's picture. Only places that exist in the world near the hero. */

function cineShot(k,who){
  if(CH.in&&ROOM.inside&&r3){ /* supper at seven is played inside the cottage: the bench with the two cups, Elias at its east end, the hearth behind */
    const v=ROOM.view();if(!v)return null;const X=v.x,Y=v.y;
    /* the room has no ceiling, so every shot looks down a little: wall and hearth fill the top of the frame, never the sky */
    /* a phone held upright sees a narrow slice, so the two of them sit across the bench from each other and every shot looks along that line: the boy's back low in the frame, Elias and the hearth above him */
    if(k==='kitchen'&&!CH.meal&&childBeat()?.mid==='tea'){
      const bonds=P.stats.trailBonds;
      if(petKinds.some(kind=>bonds?.[kind]?.adopted&&bonds[kind].order!=='stay'))
        return {at:{x:X+5.08,y:Y+3.68},yaw:1.14,dist:innerWidth>innerHeight?4.35:3.7,pitch:.36,y:innerWidth>innerHeight?.59:.29,push:.025,orbit:-.006};
    }
    if(k==='tea'||k==='table')return {at:{x:X+4.2,y:Y+4.5},yaw:.1,dist:4.3,pitch:.36,y:-.75,push:.02,orbit:.004};
    if(k==='tin')return {at:{x:X+1.3,y:Y+6.6},yaw:1,dist:2.6,pitch:.25,y:1.4,push:.03,orbit:-.008};
    if(k==='bell'||k==='boots'||k==='mother')return {at:{x:X+4.4,y:Y+3.95},yaw:k==='bell'?.3:-.22,dist:k==='bell'?2.5:2.9,pitch:.2,y:1.25,push:.025,orbit:.008};
    return {at:{x:X+4.2,y:Y+4.7},yaw:.2,dist:4.2,pitch:.42,y:.5,push:.04,orbit:-.006};
  }
  if(!r3||FLOOR!==1||ROOM.inside||HOME.inside||!P.stats.lostForest?.campaign||(childBeat()?.asElias&&!/^(parents|handover|graves|mum|dad)$/.test(k)))return null;
  const hx=P.x/T,hy=P.y/T,lp=r3.lampPos&&r3.lampPos(),mp=r3.markPost&&r3.markPost(),D=[440.5,203.3];let s=null;
  if(k==='meadow')s={at:{x:hx,y:hy},yaw:Math.atan2(Math.cos(P.angle),Math.sin(P.angle))+.55,dist:2.5,pitch:.19,y:.68,push:.012,orbit:.01};
  else if(k==='step'&&P.sit&&CH.elSit)s={at:{x:(P.sit.x/T+CH.el.x)/2,y:P.sit.y/T},yaw:.36,dist:gameHeight>innerWidth?2.65:2.25,pitch:.14,y:.28,push:.009,orbit:-.006};
  else if(k==='door'||k==='home')s={at:{x:D[0],y:D[1]+.4},yaw:.28,dist:4.4,pitch:.12,y:1.5,push:.04};
  else if(k==='kitchen'||k==='tin'||k==='supper'||k==='tea'||k==='table')s={at:{x:D[0]-1.25,y:D[1]-.1},yaw:.12,dist:3.1,pitch:.05,y:1.7,push:.035,orbit:.006};
  else if((k==='boots'||k==='mother'||k==='bell')&&CH.el&&childActive()){const ex=CH.el.x,ey=CH.el.y;s={at:{x:ex,y:ey},yaw:Math.atan2(hx-ex,hy-ey)+.55,dist:2.3,pitch:.05,y:1.5,push:.02,orbit:-.01}}
  else if((k==='lantern'||k==='why')&&lp)s={at:{x:lp.x,y:lp.y},yaw:.55,dist:3.6,pitch:-.12,y:1.7,push:.03,orbit:.012};
  else if(k==='far'&&lp)s={at:{x:lp.x+.8,y:lp.y+4.5},yaw:Math.PI-.12,dist:5.2,pitch:.13,y:1.3,push:.05,orbit:0};
  else if((k==='measure'||k==='tall'||k==='notches')&&mp)s={at:{x:mp.x,y:mp.y},yaw:Math.atan2(mp.fx,mp.fy)+.6,dist:2.2,pitch:.08,y:1.25,push:.02,orbit:-.012};
  else if(k==='parents'&&CH.par){const a=CH.par[0],b2=CH.par[1]||a,mx=(a.x+b2.x)/2,my=(a.y+b2.y)/2;s={at:{x:mx,y:my-.35},yaw:Math.PI+.22,dist:3.7,pitch:.05,y:1.4,push:.03,orbit:.01}}
  else if((k==='mum'||k==='dad')&&CH.par){const a=CH.par[k==='dad'&&CH.par[1]?1:0],ya=Math.atan2(hx-a.x,hy-a.y);s={at:{x:a.x,y:a.y},yaw:ya+(k==='dad'?-.4:.4),dist:2.1,pitch:.03,y:k==='dad'?.95:.78,push:.02,orbit:k==='dad'?-.008:.008}} /* close on the one who is speaking, from just past Elias's shoulder */
  else if(k==='handover'&&CH.par){const a=CH.par[0],dx=a.x-hx,dy=a.y-hy,dd=Math.hypot(dx,dy)||1;s={at:{x:hx+dx*.12,y:hy+dy*.12},yaw:Math.atan2(dx,dy)+.36,dist:dd+.7,pitch:.04,y:.98,push:.025,orbit:.006}} /* over her shoulder, onto his face */
  else if(k==='mare' && P.riding && childBeat()?.ride){
    const portrait=gameHeight>innerWidth;
    s={at:{x:hx,y:hy},yaw:-1.06,dist:portrait?4.5:3.6,pitch:.13,y:.68,push:.012,orbit:.006};
  }
  else if(k==='mare'){const c0=P.stats.lostForest.child,m=P.riding?[hx,hy]:(c0?.mareAt||MARE);s={at:{x:m[0],y:m[1]},yaw:Math.atan2(hx-m[0],hy-m[1])+.7,dist:3.4,pitch:.1,y:1.2,push:.03,orbit:.01}}
  else if(k==='graves' && P.stats.lostForest.child?.i===1)s={at:{x:448.9,y:295.3},yaw:1.3,dist:2.75,pitch:.36,y:.35,push:.015,orbit:.01};
  else if(k==='graves')s={at:{x:450.66,y:293.05},yaw:Math.PI+.75,dist:2.9,pitch:.28,y:.28,push:.014,orbit:.008}
  else if(k==='register')s={at:{x:D[0]+2.5,y:D[1]+7},yaw:.35,dist:3.2,pitch:-.62,y:2.3,push:-.03,orbit:.02} /* nobody in frame: the night sky over the road */
  else if(k==='river'||k==='crossing')s={at:{x:440.5,y:224},yaw:.95,dist:6.8,pitch:.2,y:1,push:.06,orbit:.008};
  if(!s||Math.hypot(s.at.x-hx,s.at.y-hy)>46)return null;
  return s;
}
// Direct only existing dialogue pages. The page clock stops driving sound as
// soon as the player advances, even when they skip a shot mid-phrase.
const jarRhythm=[.26,.68,1.48,1.71,2.16];
function firstEvening(page,k){
  const seconds=(performance.now()-page.pageStart)/1000;
  const u=SET.calm||SET.reduceMotion?0:clamp(seconds/3,0,1);
  const ease=u*u*(3-2*u);
  const base=page.coverage??=cineShot(k);
  if(page.scenePart==='jarSong'){
    const i=page.knocks;
    if(seconds>=jarRhythm[i]){
      if(seconds-jarRhythm[i]<.22)sfx(i===1||i===4?'jarReply':'jarLid');
      page.knocks++;
    }
    if(base)return {...base,orbit:0,dist:base.dist-.36*ease,yaw:base.yaw+.075*ease};
  }
  if(!base||!CH.el||k!=='boots')return base;
  // Keep both speakers on the same side of the axis as the lamp.
  const x=P.x/T,z=P.y/T,dx=CH.el.x-x,dz=CH.el.y-z;
  const child=page.pageIndex===2;
  // Fast arrivals can start the exchange before Elias reaches the lamp.
  // Frame the speaker alone rather than shooting through the woodpile.
  if(Math.hypot(dx,dz)>2.35){
    const toward=Math.atan2(dx,dz);
    return {at:child?{x,y:z}:{x:CH.el.x,y:CH.el.y},
      yaw:toward+(child?.65:Math.PI-.65),dist:2.7-.17*ease,
      pitch:.32,y:child?.72:1.15,snap:true};
  }
  const weight=child?.27:.68;
  return {at:{x:x+dx*weight,y:z+dz*weight},yaw:Math.atan2(-dz,dx)+(child?-.32:.24),
    dist:2.65+Math.hypot(dx,dz)*.34-.22*ease,pitch:child?.35:.18,
    y:child?.7:.96,snap:true};
}
globalThis.__lessonSound=sfx;
globalThis.__chapterShot=(image,title,index)=>{
  const beat=childBeat();
  if(beat?.eastBank){
    const at={x:P.x/T,y:P.y/T-.58};
    if(image==='crossing')return {at,yaw:1.32,pitch:.32,dist:3.8,y:1.18,snap:true};
    if(image==='home')return {at,yaw:.39,pitch:.31,dist:3.4,y:1};
    return {at,yaw:-1.78,pitch:.37,dist:index?4.7:3.8,y:1.1,snap:true};
  }
  if(beat?.leadHome&&image==='doorstep')return {at:{x:P.x/T+.6,y:P.y/T},yaw:-.2,pitch:.31,dist:3.65,y:1,snap:true};
  if(beat?.leadHome)return {at:{x:P.x/T,y:P.y/T},yaw:.52,pitch:.27,dist:3.3,y:1};
  if(image==='hare'&&beat?.tracking){
    if(P.stats.lostForest.child.i===3)return {key:'hollow',at:{x:468.85,y:206.75},yaw:-.48,dist:2.14,pitch:.45,y:.26,snap:true};
    const point=childGoalPx();
    return {at:{x:point.x/T,y:point.y/T},yaw:-.7,dist:2.25,pitch:.82,y:.13,push:.018,orbit:.009};
  }
  const f=P.stats.lostForest;
  if(!r3||!f?.dawn||childActive()||ROOM.inside||!onForestPath())return null;
  return r3.chapterShot(f,image,title,index);
};
function childIndoors(on){
  CH.meal=null;
  if(on){
    if(ROOM.inside)return;CH.outEl=CH.el?{...CH.el}:null;CH.outTo=CH.elTo;
    ROOM.enter({kind:'keeperHome',o:{type:'chapter',door:{x:P.x,y:P.y}}});
    const v=ROOM.view();if(!v){CH.in=false;return}
    const H=v.L?.house;if(H){H.people=[];H.next=1e9} /* the room's own older Elias and his errands belong to another year */
    P.x=(v.x+4.05)*T;P.y=(v.y+6.3)*T;P.angle=-Math.PI/2;P.face=faceAngle(P.angle);P.moving=false;P.vx=P.vy=0;
    CH.el={x:v.x+4.4,y:v.y+3.85};CH.elTo=null;camRecentre&&camRecentre();
  }else{
    CH.in=false;if(ROOM.inside)ROOM.leave();
    if(CH.outEl){CH.el=CH.outEl;CH.elTo=CH.outTo||null}CH.outEl=null;
  }
}
function childScene(lines,choices,done,age,id='child'){
  releaseControls();paused=true;
  const page={step:-1,line:0,age:age||7};if(childBeat()?.asElias)page.when='Seven years earlier';
  forestScene(page,()=>{paused=overlayOpen();resetTiming();releaseControls();done(page.result)},()=>{},{id,lines,choices,action:'Continue'},P.look.avatar);
}
// The jar stays in the child's hand on the walk to the post.
const carriedJar={n:1,t:-1,bug:null,rel:false};
function nameCricket(c){
  if(c.said?.cricket)return childNext();
  childScene([['meadow','One voice left','I tap the lid. One chirp. I tap twice. Still one. “All right. What shall I call you?”']],
    [['Pip','Pip · for his song'],['Thimble','Thimble · for his size']],name=>{
      (c.said??={}).cricket=name;sfx('cricket');childNext();
    },7,'jarSong');
}
function childEnter(resuming = false, atLandmark = false){
  const f=P.stats.lostForest,c=f.child;
  if(!c.v){if(c.beat>=5)c.beat++;c.v=2} /* chapter 1 gained a beat in 2.48 */
  if(c.v<3){if(c.beat>=1)c.beat++;c.v=3} /* and the crickets in 2.65 */
  if(c.v<4){if(c.beat>=11)c.beat++;c.v=4} /* chapter 2 gained the burial at first light in 2.90 */
  if(c.v<5){if(c.beat>=3){c.beat+=2;c.horse=1}c.v=5} /* and Kasumi, the mare, in 3.5: a save already past her has met her */
  if((c.v||0)<6){const inserted=GRAVES_AT+1,ending=CHILD.findIndex(b=>b.returnHome&&b.age===7&&b.cue==='ashes');if(c.beat>=inserted)c.beat+=ending-inserted;c.v=6}
  const b=CHILD[c.beat];
  if(b){c.ageNow=b.age||7;c.el=b.asElias?1:0}
  document.body.classList.toggle('quietHud',!!b&&c.beat<CH3_AT);document.body.classList.toggle('griefDawn',!!b?.graves); /* a child catching crickets and a man carrying a baby have no health to watch: chapters one and two keep the corner clear */
  if(!b){childFinish();return}
  // Only a fresh lesson starts at the rail. Saves already contain the rider's position.
  const resumeRide = b.ride && resuming === true && c.horse && Number.isInteger(c.i);
  if (b.ride) {
    c.horse = 1;
    stable();
    if (resumeRide) {
      // If the final dialogue was interrupted, let the player trigger it again.
      c.i = clamp(c.i, 0, b.pts.length - 1);
      P.riding = !c.mareAt;
    } else {
      P.x = MARE[0] * T;
      P.y = MARE[1] * T;
      delete c.mareAt;
      P.riding = true;
      P.mount = { t: 0, d: 1.1, up: 1, a: P.angle };
      P.stats.rides = (P.stats.rides || 0) + 1;
      sfx('howl');
    }
  }
  else if(P.riding&&!childRideOk())P.riding=false;
  delete f.line; /* an open page number blocks movement; the childhood has no page open between scenes */
  document.body.classList.toggle('meadowHunt',!!b.bugs);
  const resumeSteps = resuming === true && (b.kind==='seq' && !b.ride) && Number.isInteger(c.i);
  if (resumeSteps && b.bugs && c.i === b.pts.length) { nameCricket(c); return }
  if (resumeSteps) c.i = clamp(c.i,0,b.pts.length-1);
  else if (!resumeRide) c.i = 0;
  const marker = b.hunter && resuming === true ? chaseMarker(b,c.chase) : 0;
  if (b.hunter) c.chase = marker;
  CH.byWater = false;CH.shoreListen=false;CH.atStones=false;
  if(!resumeSteps||!b.bugs||!Array.isArray(c.o)||c.o.length!==2||!c.o.every(Number.isFinite)||Math.hypot(c.o[0]-437.5,c.o[1]-247.5)>13)delete c.o;
  CH.listen=0;CH.notes=0;CH.hush=0;
  if(!b.eastBank||resuming)CH.hareReply=null;
  CH.waveHome=0;CH.t=0;CH.cd=0;CH.rung=0;CH.count=0;CH.sayI=b.tracking&&c.i?b.say.length:0;CH.leg=null;CH.soft=0;CH.fled=b.bugs&&resumeSteps?c.jumps||0:0;CH.alert=0;CH.look=null;CH.bugT=0;dropHunter();
  const start = b.hunter ? b.cps[marker] : b.at;
  if(start && !(atLandmark && !b.hunter) && !(resumeSteps && c.i>0))forestPlace(start[0]*T,start[1]*T);
  CH.par=(b.cast||b.leave)?(b.cast||b.leave).map(([who,x,y,baby])=>({who,x,y,baby:!!baby,go:b.leave?1:0,x0:x})):null;
  /* Elias is never put down in a new spot while you watch: if he is already near, he walks to where this beat needs him */
  { const was=CH.el, near=was&&b.elias&&!b.at&&CH.elAge===b.age&&Math.hypot(was.x-b.elias[0],was.y-b.elias[1])<14;
    CH.el=b.elias?(near?was:{x:b.elias[0],y:b.elias[1]}):null;CH.elVia=near?{x:b.elias[0],y:b.elias[1]}:null;CH.elAge=b.age;CH.elV=near?CH.elV||0:0;
    CH.elTo=b.eliasTo?{x:b.eliasTo[0],y:b.eliasTo[1]}:null; CH.sat=0; CH.elSit=0; CH.wait=0; CH.barkT=6; if(CH.dark){CH.dark=0;lanternDark(0)} if(P.sit&&P.sit.step)P.sit=null; }
  // Supper exits facing down the road. Stage the return under its existing fade.
  CH.stepView=false;
  if(b.sit){
    CH.el={x:b.sit[0]+.8,y:b.sit[1]};
    CH.elVia=CH.elTo=null;CH.elSit=1;
    if(!resuming || Math.hypot(P.x/T-b.to[0],P.y/T-b.to[1])<b.r){
      if(!resuming)forestPlace((b.sit[0]-.28)*T,(b.sit[1]+1.55)*T);
      CH.stepView=true;
      CH.stepStart=performance.now();
      if(r3?.cam)Object.assign(r3.cam,{yaw:-.12,yawTo:null,spin:0,pY:0,pP:0});
    }
  }
  CH.rideTrail=[];
  if(b.ride){
    CH.elVia=null;
    CH.el=resumeRide?{x:P.x/T,y:P.y/T+(horseGround(P.x/T,P.y/T+1.35)?1.35:0)}:{x:KUMO_RAIL[0],y:KUMO_RAIL[1]};
  }
  paused=false;resetTiming();save();
  if(b.kind==='card'){
    document.body.classList.add('chapcard');CH.carded=false; /* childTick shows the card and ends it after 4.6 s of play, so loading never eats it */
  }else if(b.kind==='scene')childScene(homecoming(b,c),null,childNext,b.age);
  else if(b.hunter){
    import("./r3d/horrors.js").then(m=>m.prepareHunter()).catch(()=>{});
    {const L=[...(b.cps||[b.at]),b.to];for(let k=0;k<L.length-1;k++){const [ax,ay]=L[k],[bx,by]=L[k+1],n=Math.ceil(Math.hypot(bx-ax,by-ay));for(let q=0;q<=n;q++){const x=ax+(bx-ax)*q/n,y=ay+(by-ay)*q/n;nearObjects(x*T,y*T,2*T,o=>{if(o.type==='rock'&&!o.gone&&Math.hypot(o.x/T-x,o.y/T-y)<1.7){o.gone=true;o.solid=false}})}}} /* no stone to trip on in the dark along the straight line home */
    if(marker)CH.par=null;
    CH.grace=marker?2.3:2.75;CH.cry=0;CH.hush=0;CH.cryT=marker?5:7;
    CH.listenHold=0;CH.heardCry=false;CH.earlyHush=false;CH.replyT=0;CH.strideT=.25;CH.didBite=false;CH.warned=false;CH.fbT=1.5;CH.lastSound=null;CH.closeCall=false;CH.hushN=0;CH.seenIt=0;CH.glance=0;CH.caught=0;CH.cpI=marker;CH.hbT=0;CH.psp=4;CH.lx=null;const e=mkEnemy('shade',start[0]*T,(start[1]+9)*T,true);e.hunter=true;e.gname='The Hunter';e.fade=1;e.stun=5;enemies.push(e);CH.hunter=e;
    CH.testing=false;CH.betrayed=false;CH.wind=0;CH.counterRest=0;CH.counters=0;CH.gateWarned=false;
    if(b.repel)chat('Elias',marker?'The bridge. I know where to stand.':
      b.repel===2&&c.said?.drewHunter?'Yesterday it caught a fistful of leaves. Tonight I can choose which bank it hears.':b.call);
    else if(marker)chat('Elias',marker===1?'(low) Back at the meadow. North, little one.':'(low) The mile stone is ahead. Listen for the water.');
    else {chat('Your father','(running east, shouting) HERE! This way, you blind thing! HERE!');setTimeout(()=>{if(CH.hunter===e&&!CH.caught&&!paused&&CH.cpI===0)chat('','It hunts by ear. Slow down before it reaches you. It remembers where you stopped.','sys')},4200);}
  }else if(b.drill){
    CH.in=true;childIndoors(true);
    const room=ROOM.view();
    if(room){room.L.house.windowLesson=true;P.x=(room.x+10)*T;P.y=(room.y+1.22)*T;CH.el={x:room.x+8.1,y:room.y+3.1};chat('Elias','Feel under the sill. Lift the latch.')}
  }
  if(b.watcher){ /* something comes to the banners to look at the new light. It does nothing. That is the point. */
    const e=mkEnemy('shade',b.watcher[0]*T,b.watcher[1]*T,true);e.hunter=true;e.gname='';e.fade=1;e.stun=5;enemies.push(e);CH.watch=e;CH.watchT=0;
  }
  renderQuest();renderUsePrompt();
}
// A chapter title card: letterbox bars, the number, the title, a rule.
function chapterCard(n,title,sub){
  document.getElementById('chapCard')?.remove();
  const d=document.createElement('div');d.id='chapCard';
  d.innerHTML='<i></i><div><small></small><h2></h2><hr><span></span></div><i></i>';
  d.querySelector('small').textContent='Chapter '+['','One','Two','Three','Four','Five','Six','Seven'][n];
  d.querySelector('h2').textContent=title;d.querySelector('span').textContent=sub;
  document.body.appendChild(d);document.body.classList.add('chapcard');
  requestAnimationFrame(()=>d.classList.add('in'));
}
function chapterCardEnd(out){const d=document.getElementById('chapCard');if(!d)return;if(out){d.classList.remove('in');return}d.remove();document.body.classList.remove('chapcard')}
/* A change of place or of year is a cut: the picture goes dark, the world moves, and it comes back. */
function storyFade(caption,fn){
  let d=document.getElementById('storyFade');if(!d){d=document.createElement('div');d.id='storyFade';d.innerHTML='<span></span>';document.body.appendChild(d)}
  d.querySelector('span').textContent=caption||'';CH.fade=true;
  requestAnimationFrame(()=>d.classList.add('in'));
  setTimeout(()=>{CH.fade=false;try{fn()}finally{setTimeout(()=>{d.classList.remove('in');setTimeout(()=>{if(!d.classList.contains('in'))d.remove()},600)},caption?1100:260)}},520);
}
function childNext(){
  const c=P.stats.lostForest.child,a=CHILD[c.beat],b=CHILD[c.beat+1];c.beat++;
  if(a&&b&&(b.at||b.age!==a.age)){const n=b.age-a.age;storyFade(b.cap!=null?b.cap:b.kind==='card'?'':n===1?'A year later':n>1?['','','Two','Three','Four','Five'][n]+' years later':b.asElias&&!a.asElias?'Seven years earlier':'',childEnter)}
  else childEnter();
}
function childFinish(){
  const f=P.stats.lostForest;dropHunter();CH.el=null;CH.live=false;document.body.classList.remove('quietHud','griefDawn');
  // The Chronicle and flour map have already played on the cottage route.
  f.child.done=true;
  f.age=12;
  f.dawn={intro:1,road:1,firstBridge:f.child.said?.firstBridge};
  P.food=34;P.warm=46;
  delete f.line;
  const waking=passage(f);
  forestPlace(waking.x,waking.y);
  releaseControls();paused=overlayOpen();resetTiming();
  qtCache=forestGoal();qtT=0;
  updateScore();renderQuest();renderUsePrompt();save(true);
  banner('THAT AUTUMN','AGE TWELVE','The Lost Forest of Magic','level',3000);
}
const openingAt=[SNARE[0]+.2,SNARE[1]+2.4];
function childGoalPx(){const f=P.stats.lostForest,b=childBeat();if(!b)return null;const p=b.kind==='seq'?(f.child.o||b.pts[Math.min(f.child.i||0,b.pts.length-1)]):b.to||b.at;return p&&{x:p[0]*T,y:p[1]*T,r:(b.r||1.7)*T}}
function childReady(){
  const b=childBeat();if(!b||paused||document.getElementById('forestScene')||document.getElementById('childGame'))return false;
  if(b.repel&&CH.wind>0)return true;
  if(b.hunter)return !CH.caught&&!(CH.glance>0)&&((CH.cry||CH.warned)?!(CH.hush>0):CH.cd<=0);
  if(b.kind==='card'||b.kind==='scene'||b.drill)return false;
  if(b.ride&&(!P.riding||P.mount))return false;
  if(b.tracking)return trackIndex(b,P.stats.lostForest.child,P.x/T,P.y/T)>=0;
  const g=childGoalPx();if(g&&dist(P,g)<g.r){CH.atGoal=1;return true}CH.atGoal=0;return CH.look!=null;
}
const childVerb=()=>{const b=childBeat();return b?.tracking&&trackIndex(b,P.stats.lostForest.child,P.x/T,P.y/T)===3?'Watch hare':b?.repel&&CH.wind>0?'Strike echo':b?.hunter&&CH.cry?'Hush':b?.hunter&&CH.warned?'Soothe':CH.look!=null&&!CH.atGoal?(b.look?.[CH.look]?.[5]==='listen'?'Listen':'Look'):b?.kind==='seq'&&b.pts[P.stats.lostForest.child.i||0]?.[3]||b?.verb||'Look'};
function eveningScene(c){
  const scene=lastEvening(c);
  childScene(scene.lines,scene.choices,answer=>{
    (c.said??={}).evening=answer;
    sfx(answer==='light'?'cricketFar':'rustle');
    childScene([scene.reply[answer],scene.last],null,childNext,7);
  },7);
}

function childUse(){
  const f=P.stats.lostForest,c=f.child,b=childBeat();if(!b)return;
  if(b.hunter&&!childReady())return;
  if(b.repel&&CH.wind>0&&CH.hunter){
    CH.wind=0;CH.counterRest=3;CH.counters++;CH.decoy=null;CH.lastSound=null;
    CH.testing=CH.counters<b.repel&&f.mode!=='hardcore';
    CH.hunter.gathering=false;
    CH.hunter.testing=CH.testing;
    if(CH.testing)CH.seenIt=1;
    CH.hunter.y+=2.2*T;CH.grace=1;CH.hunter.seize=0;CH.glance=.7;CH.glanceH=1;
    sfx('bellFar');buzz(16);chat('Elias',CH.counters<b.repel?'Wait. Watch the other hand. Soft feet.':'Its hand opens. Now, through the gap.');renderUsePrompt();return;
  }
  if(b.hunter&&!b.noBaby&&(CH.cry||CH.warned)){ /* one arm is full: stop, and quiet him before the bell brings it */
    if(CH.hush>0)return;
    CH.earlyHush=!CH.cry;
    CH.hush=CH.earlyHush?.8:1.5;
    CH.hx=P.x;CH.hy=P.y;releaseControls();sfx('rustle');
    chat('',CH.earlyHush?'You tuck the bell under the blanket. His fingers close around yours.':'You gather him against your chest. His breathing begins to slow.','sys');
    renderUsePrompt();return;
  }
  if(b.hunter){ /* throw the bell's voice into the trees, away from the road and behind the hunter */
    const h=CH.hunter;
    CH.rung++;
    const side=b.repel===2?(Math.cos(P.angle)>=0?1:-1):(CH.rung%2?-1:1);
    const ax=clamp(P.x/T+side*(5.5+Math.random()*2),CHILD_BOUNDS[0]+1,CHILD_BOUNDS[2]-1);
    const ay=clamp((h?h.y/T:P.y/T)+3+Math.random()*2,CHILD_BOUNDS[1]+1,CHILD_BOUNDS[3]-1);
    CH.lastSound=null;CH.decoy={x:ax*T,y:ay*T,t:echoSeconds(CH.rung)};
    if(h){
      h.echoYaw=Math.atan2(ax*T-h.x,ay*T-h.y);
      CH.listenHold=f.mode==='hardcore'||b.noBaby?0:.55;
      h.listen=1;h.testing=CH.testing=false;
    }
    CH.cd=7.5;sfx('bell');if(h&&CH.rung<=2&&dist(h,P)<16*T){CH.glance=1.25;CH.glanceH=1;h.listen=1}
    rings.push({x:ax*T,y:ay*T,life:.9,max:.9,r:46,col:'#e8f6ff'});float(ax*T,ay*T-20,'♪','#e8f6ff',true);
    for(let k=0;k<5;k++){const a=Math.random()*6.283,d=40+Math.random()*120;rings.push({x:ax*T+Math.cos(a)*d,y:ay*T+Math.sin(a)*d,life:.5+Math.random()*.6,max:1.1,r:14,col:'#bcd7ff'})}
    renderUsePrompt();return;
  }
  if(P.riding&&!b.ride&&!(CH.look!=null&&!CH.atGoal)){P.stats.lostForest.child.mareAt=[P.x/T,P.y/T];P.riding=false} /* get down before anything happens */
  if(CH.look!=null&&!CH.atGoal&&b.look){ /* something by the road worth a second look */
    const L=b.look[CH.look];
    if(L[5]==='banner'){
      const key=c.beat+'.'+CH.look;
      CH.look=null;
      childScene([['home','You',L[3]+' The right hem keeps slapping the post. There’s a loop just within reach.']],bannerChoices,answer=>{
        if(!answer)return;
        (c.said??={}).banner=answer;
        (c.seen??={})[key]=1;
        P.stats.looked=(P.stats.looked||0)+1;
        sfx('rustle');
        chat('You',answer==='tuck'?'It takes two tries on tiptoe. Now I can hear the water again.':'I step back. A gust lifts the red cloth clear above the ferns.','me');
        save();renderUsePrompt();
      },b.age);
      return;
    }
    if(L[5]==='listen'){
      c.heardStream=true;
      sfx('brook');
      sfx('cricketFar');
      rings.push({x:L[0]*T,y:L[1]*T,life:1.5,max:1.5,r:30,col:'#a6dcf5'});
    }
    if(b.mid==='mark'&&CH.look===0)c.brickTrack=true;
    (c.seen??={})[c.beat+'.'+CH.look]=1;CH.look=null;sfx('page');if(L[4])childScene([[L[4],L[2],L[3]]],null,()=>{if(CH.watch){const w=CH.watch;burst(w.x,w.y-10,'#1a1622',16,90,.7,-30);enemies=enemies.filter(e=>e!==w);CH.watch=null}},b.age);else {
      const line=L[5]==='listen'&&c.said?.cricket?
        'I stamp on the plank. The stream swallows the thump. '+c.said.cricket+' keeps singing. The water hides my steps.':L[3];
      chat(b.asElias?'Elias':'You',line,'me');
    }
    P.stats.looked=(P.stats.looked||0)+1;save();renderUsePrompt();return;
  }
  if(b.kind==='seq'&&b.bugs){ /* the jar comes down: a short cutscene, and the count moves when the jar is lifted */
    if(CH.catch||c.i>=b.pts.length)return;
    const g=childGoalPx();if(!g||dist(P,g)>=g.r)return;
    const a=Math.atan2(g.y-P.y,g.x-P.x),gap=.23*T*(CHILD_SCALE[b.age]||1);
    const rel=(c.i||0)>=1;CH.catch={t:0,dur:rel?5.1:4.4,rel,keep:(c.i||0)>=1?1:0,x:g.x,y:g.y,px:P.x,py:P.y,tx:g.x-Math.cos(a)*gap-Math.sin(a)*gap*.45,ty:g.y-Math.sin(a)*gap+Math.cos(a)*gap*.45,a,hit:0,up:0,s:0};
    P.angle=a;P.face=faceAngle(a);P.moving=false;document.body.classList.add('catching');sfx('ui');renderUsePrompt();return;
  }
  if(b.kind==='seq'){
    if((c.i||0)>=b.pts.length)return;
    if(b.tracking){
      const index=trackIndex(b,c,P.x/T,P.y/T);
      if(index<0)return;
      const mark=b.pts[index];
      P.angle=Math.atan2(mark[1]*T-P.y,mark[0]*T-P.x);
      P.face=faceAngle(P.angle);
      P.moving=false;P.vx=P.vy=0;
      sfx('rustle');
      const finish=()=>{
        CH.atStones=false;
        if(index===b.pts.length-1){childNext();return}
        c.i=index+1;
        CH.atGoal=false;
        save();renderQuest();renderUsePrompt();
      };
      CH.atStones=true;
      if(index===0){
        CH.sayI=b.say.length;
        childScene([['hare','Elias','“Two little dents. Two long ones. The cottage is behind us. Did she come to our door or leave it?”']],
          [['away','She went east.'],['door','She came to the door.']],answer=>{
            (c.said??={}).firstTracks=answer;
            const reply=answer==='away'?'“Show me.” You put two fingers in the small prints and vault your thumb past them. Elias grins. “Good. You lead.”':'Elias puts two fingers in the little dents and swings his thumb past them. “The back feet land in front. Try it.” You hop. He laughs. “East, then.”';
            childScene([['hare','Elias',reply]],null,finish,b.age);
          },b.age);
      }else if(index===3){
        childScene([['hare','You','A grey ear folds flat. She holds one paw clear of the frost. Elias waits behind me.']],
          [['wait','Sit still and let her leave.'],['wide','Take the long way around.']],answer=>{
            (c.said??={}).hare=answer;
            CH.hareReply={answer,start:performance.now()};
            sfx(answer==='wait'?'cricketFar':'rustle');
            childScene([['hare','Elias',answer==='wait'?'She puts her paw down. Four clean prints, then four more. “Your mother could sit that still,” he says. “I always sneezed.”':'You take him by the sleeve and lead him wide of the hollow. He puts each boot in your tracks. “You left her a way out. Remember that.”']],null,finish,b.age);
          },b.age);
      }else{
        (c.said??={})[index===1?'bedGrass':'snagThread']=true;
        chat('Elias',mark[2]);
        finish();
      }
      return;
    }
    if(b.shore && c.i===b.shore.at){
      const shore=b.shore;
      P.angle=.82;P.face=faceAngle(P.angle);
      P.moving=false;P.vx=P.vy=P.gallopK=0;
      sfx('splash');
      childScene(shore.lines,shore.choices,answer=>{
        (c.said??={}).shore=answer;
        CH.shoreListen=answer==='ears';
        if(CH.shoreListen)sfx('latch');
        childScene([shore.reply[answer]],null,()=>{
          CH.shoreListen=false;
          c.i++;CH.atGoal=0;save();renderQuest();renderUsePrompt();
        },b.age);
      },b.age);
      return;
    }
    if(b.graves){
      const step=c.i||0, p=b.pts[step];
      const target=step===0?p:[450.66,293.05];
      P.angle=Math.atan2(target[1]*T-P.y,target[0]*T-P.x);
      P.face=faceAngle(P.angle);
      P.moving=false;P.vx=P.vy=0;
      CH.atStones=step>0;
      sfx(step===1?'chop':'rustle');buzz(18);
      c.i=step+1;
      const pages=[['graves',step===0?'The east road':'First light',p[2]]];
      if(c.i===b.pts.length)pages.push(...b.lines);
      childScene(pages,null,()=>{
        CH.atStones=false;
        if(c.i===b.pts.length)childNext();
        else{save();renderQuest();renderUsePrompt()}
      },b.age,step===2?'cairn':'child');
      return;
    }
    const p=b.pts[c.i||0];sfx(b.snd||'ui');if(b.ride&&(c.i||0)+1>=b.pts.length)ride(false); /* he gets down himself this time */chat(b.who===0?'':b.who||'Elias',b.homeTrail&&c.i===1?bridgeMemory(P.stats.lostForest,p[2]):b.homeTrail&&c.i===2?bannerMemory(c,p[2]):p[2],b.who==='You'?'me':b.who===0?'sys':'');{const fa=b.faceAt&&b.faceAt[c.i||0];if(fa){P.angle=Math.atan2(fa[1]*T-P.y,fa[0]*T-P.x);P.face=faceAngle(P.angle);camRecentre()}} /* turn to what he is pointing at */c.i=(c.i||0)+1;delete c.o;CH.fled=0;CH.alert=0;
    if(c.i>=b.pts.length){sfx('quest');if(b.lines)setTimeout(()=>{if(childBeat()===b)childScene(b.lines,null,childNext,b.age)},2600);else childNext()}else{save();renderQuest();renderUsePrompt()}
    return;
  }
  if(b.kind==='game'){
    if(b.sit&&CH.sat===1)return;
    if(b.sit&&!CH.sat){ /* sit down on the cottage step beside Elias before the lesson opens */
      CH.sat=1;releaseControls();
      Object.assign(P,{vx:0,vy:0,jz:0,jT:0,dashT:0,pk:null,stance:''});
      sfx('rustle');CH.elVia=null;CH.elTo=null;
      CH.el={x:b.sit[0]+.8,y:b.sit[1]};CH.elSit=1;
      P.x=b.sit[0]*T;P.y=b.sit[1]*T;P.angle=Math.PI/2;P.face=faceAngle(P.angle);P.moving=false;P.sit={x:P.x,y:P.y,t:-1.6,step:1};
      setTimeout(()=>{
        if(childBeat()!==b||CH.sat!==1)return;
        CH.sat=2;
        childUse();
      },SET.reduceMotion?250:1500);renderUsePrompt();return;
    }
    releaseControls();if(b.game==='flint'&&flintStart(b.after))return;paused=true;sfx('page');CH.game=b.game;
    if(b.game==='map' && c.boardDone){CH.game=null;eveningScene(c);return}
    CHILD_GAMES[b.game]({sfx,said:c.said,gentle:SET.calm||SET.reduceMotion},firstBridge=>{
      CH.game=null;
      if(b.game==='map'){
        (c.said??={}).firstBridge=firstBridge;
        c.boardDone=true;
        save();
        eveningScene(c);
        return;
      }
      if(b.game==='flint'){c.lit=true;flash=.25;sfx('bell');siteBanner('Lamp Lit','Every road must carry a stranger home','lit')}paused=overlayOpen();resetTiming();releaseControls();if(b.after){const say=b.after;b.game==='flint'?setTimeout(()=>chat('Elias',say),3800):chat('Elias',say)}sfx('quest');childNext()});
    return;
  }
  if(b.snd)sfx(b.snd);
  if(CH.par&&CH.par[0]){const q=CH.par[0];P.angle=Math.atan2(q.y*T-P.y,q.x*T-P.x);P.face=faceAngle(P.angle);P.moving=false}
  const fin=b.inside?()=>{if(!CH.in){childNext();return}paused=true;storyFade('',()=>{childIndoors(false);paused=overlayOpen();resetTiming();childNext()})}:childNext; /* supper over: back out to the step */
  if(b.eastBank||b.leadHome){
    P.moving=false;P.vx=P.vy=0;
    P.angle=b.eastBank?0:-Math.PI/2;P.face=faceAngle(P.angle);
    if(CH.el){
      CH.el.x=P.x/T+(b.eastBank?-.25:1.25);
      CH.el.y=P.y/T+(b.eastBank?-1.25:.18);
      CH.elV=0;CH.elVia=null;
    }
    sfx(b.eastBank?'brook':'rustle');
  }
  const shoreReply=b.eastBank&&c.said?.hare;
  const memory=b.age===7&&b.mid==='tea'&&supperMemory(c,P.stats.trailBonds);
  let pages=memory?[...b.lines,['kitchen','Elias',memory]]:shoreReply?[['river','Elias',shoreReply==='wide'?'“You took us round the hollow without leaving the trail. Let’s see if you can take us home.”':'“All that waiting and neither of us sneezed.” He hands you his handkerchief just in case.'],...b.lines]:b.lines;
  if(b.chapterDay===4&&c.said?.stillHand)
    pages=[...pages,['door','Elias','He sets his heel down hard. The baby startles, then laughs. Elias does it again.']];
  if(b.age===7&&b.mid==='tea'&&P.stats.lostForest.boardBound){
    pages=[...pages,['kitchen','Elias','“Which knot?” You hold up two fingers. He gives the handle of the pot two hard pulls. “Good. The river does that all night.”']];
  }else if(b.age===7&&b.mid==='tea'&&P.stats.lostForest.birds){
    pages=[...pages,['kitchen','Elias','“You found my birds?” He turns his spoon on the table until the handle points at you. “Used to get lost coming back in the fog. Then one winter I had somebody waiting for me.”']];
  }
  const tell=()=>childScene(b.mid==='tea'?supperPages(pages,b.age,c.said):pages,b.choices,r=>{if(b.key&&r)(c.said??={})[b.key]=r;if(b.reply&&r)childScene([b.reply[r]],null,fin,b.age);else fin()},b.age,b.key==='mare'?'firstMare':b.key==='lamp'?'firstLamp':'child');
  if(b.lines&&b.mid&&CHILD_GAMES[b.mid]){ /* a page, then something for the hands, then the rest */
    P.x=b.to[0]*T;P.y=b.to[1]*T;P.angle=Math.PI*.75;P.face=faceAngle(P.angle);P.moving=false;
    const hands=()=>{releaseControls();if(b.mid==='mark'&&markStart(tell))return;paused=true;CH.game=b.inside?b.mid:null;CHILD_GAMES[b.mid]({sfx,practiced:b.age===12,gentle:G3.gentle,
      said:c.said,rememberMeal:key=>{(c.said??={})[key]=true;save(true)},
      remember:()=>{if(c.threadAge!==b.age){c.threadAge=b.age;save(true)}}},served=>{if(b.mid==='tea')CH.meal=served;CH.game=null;paused=overlayOpen();resetTiming();releaseControls();tell()})};
    if(b.inside&&b.pre.length>1)childScene([b.pre[0]],null,()=>{paused=true;CH.in=true;storyFade('',()=>{childIndoors(true);childScene(b.pre.slice(1),null,hands,b.age)})},b.age); /* the door page outside, then in to the table */
    else {
      const greeting=b.mid==='mark'&&cricketGreeting(c);
      const pre=greeting?[greeting,...b.pre]:b.pre;
      if(greeting&&c.keptJar)pre.splice(1,0,['measure','Elias','“You took the long way.” He picks a burr off your sleeve. “I nearly came looking. Then I heard the two of you.”']);
      childScene(pre,null,hands,b.age);
    }
  }else if(b.lines)tell();
  else childNext();
}
/* The seventh mark, played in the world: Elias walks over, the child holds still while the knife comes level, the notch is cut in the red post. */
function markStart(done){
  const mp=r3&&r3.markPost&&r3.markPost();if(!mp||!CH.el)return false;
  const sc=CHILD_SCALE[7]||1,a=Math.atan2(mp.fy,mp.fx),sx=-mp.fy,sy=mp.fx;
  P.x=(mp.x+mp.fx*.17*sc)*T;P.y=(mp.y+mp.fy*.17*sc)*T;P.angle=a;P.face=faceAngle(a);P.moving=false;
  const btn=document.createElement('button');btn.id='markHold';btn.type='button';btn.textContent='Hold still';btn.hidden=true;document.body.appendChild(btn);
  const m=CH.mark={ph:0,t:0,k:0,held:0,slips:0,done,a,px:P.x,py:P.y,mp,ex0:CH.el.x,ey0:CH.el.y,ex:mp.x+mp.fx*.3+sx*.42,ey:mp.y+mp.fy*.3+sy*.42,btn};
  const down=e=>{e.preventDefault();if(m.ph!==1)return;m.held=1;sfx('rustle')};
  const up=()=>{if(!m.held||m.ph!==1)return;m.held=0;if(m.k>.15&&m.k<1){m.slips++;sfx('deny');chat('Elias',['You moved. Again. A crooked mark is a lie that lasts a year.','Still. Like a heron. You have watched herons.','Breathe out, then hold. That is all an archer does, too.'][Math.min(2,m.slips-1)])}};
  btn.addEventListener('pointerdown',down);addEventListener('pointerup',up);addEventListener('pointercancel',up);m.off=()=>{removeEventListener('pointerup',up);removeEventListener('pointercancel',up);btn.remove()};
  paused=false;resetTiming();document.body.classList.add('catching','marking');sfx('step');
  chat('Elias','Heels to the wood. Chin level. Hold still until the knife is level with the top of your head.');return true;
}
/* The wayside lamp, lit in the world: Elias steps in with his lantern, the child strikes steel on flint until the tinder takes, lifts the lit taper to the glass, and the road has a light. */
function flintStart(after){
  const lp=r3&&r3.lampPos&&r3.lampPos();if(!lp||!CH.el)return false;
  let dx=P.x/T-lp.x,dy=P.y/T-lp.y;const d=Math.hypot(dx,dy)||1;dx/=d;dy/=d;
  let sx=dy,sy=-dx;if((CH.el.x-lp.x)*sx+(CH.el.y-lp.y)*sy<0){sx=-sx;sy=-sy}
  const hx=lp.x+dx*.6,hy=lp.y+dy*.6,a=Math.atan2(-dy,-dx);
  P.x=hx*T;P.y=hy*T;P.angle=a;P.face=faceAngle(a);P.moving=false;
  const btn=document.createElement('button');btn.id='flintStrike';btn.type='button';btn.innerHTML='<i></i><span>Strike</span>';btn.hidden=true;document.body.appendChild(btn);
  const m=CH.flint={ph:0,t:0,hits:0,n:0,st:9,ok:0,rt:0,after,a,px:P.x,py:P.y,fx:-dx,fy:-dy,sx,sy,hx,hy,ex0:CH.el.x,ey0:CH.el.y,ex:hx+sx*.62+dx*.12,ey:hy+sy*.62+dy*.12,btn};
  btn.addEventListener('pointerdown',e=>{e.preventDefault();if(m.ph!==1||m.st<.4)return;const v=1-(m.rt%1.5)/1.5;m.n++;m.st=0;m.ok=v<.24?1:0;buzz(m.ok?18:6);
    if(m.ok){m.hits++;sfx('equip');if(m.hits<3)chat('Elias',['A spark. Again.','It caught the edge. Once more.'][m.hits-1]);else{m.ph=2;m.t=0;btn.hidden=true;sfx('rustle');chat('You','The tinder takes. You touch the taper to it and lift the small flame up to the glass.')}}
    else{sfx('deny');chat('Elias',v>.6?'Too early. Wait for the ring.':'Close. A breath later.')}});
  paused=false;resetTiming();document.body.classList.add('catching','marking');sfx('step');
  chat('Elias','Hold the steel low. Strike down across the flint when the ring closes.');return true;
}
function flintTick(dt){
  const m=CH.flint,c=P.stats.lostForest.child;m.t+=dt;m.st+=dt;
  P.x=m.px;P.y=m.py;P.moving=false;P.angle=m.a;P.face=faceAngle(m.a);
  if(m.ph===0){const u=Math.min(1,m.t/2),e=u*u*(3-2*u);CH.el.x=m.ex0+(m.ex-m.ex0)*e;CH.el.y=m.ey0+(m.ey-m.ey0)*e;if(m.t>=2.4){m.ph=1;m.t=0;m.btn.hidden=false}}
  else if(m.ph===1){m.rt+=dt*(1+m.hits*.22);m.btn.style.setProperty('--r',(1-(m.rt%1.5)/1.5).toFixed(3))}
  else if(m.ph===2){if(m.t>=1.7&&!c.lit){c.lit=true;flash=.25;sfx('bell');buzz(30)}if(m.t>=3.2){m.ph=3;m.t=0;if(m.after)chat('Elias',m.after)}}
  else if(m.t>=4.4){m.btn.remove();CH.flint=null;document.body.classList.remove('catching','marking');siteBanner('Lamp Lit','Every road must carry a stranger home','lit');paused=overlayOpen();resetTiming();releaseControls();sfx('quest');childNext()}
}
function markTick(dt){
  const m=CH.mark,c=P.stats.lostForest.child;m.t+=dt;
  P.x=m.px;P.y=m.py;P.moving=false;P.angle=m.a+(m.ph===1&&!m.held?Math.sin(time*3.3)*.17:0);P.face=faceAngle(m.a);
  if(m.ph===0){const u=Math.min(1,m.t/2.1),e=u*u*(3-2*u);CH.el.x=m.ex0+(m.ex-m.ex0)*e;CH.el.y=m.ey0+(m.ey-m.ey0)*e;if(m.t>=2.5){m.ph=1;m.t=0;m.btn.hidden=false}}
  else if(m.ph===1){if(m.held)m.k+=dt/2.4;else m.k=Math.max(0,m.k-dt*1.4);
    if(m.k>=1){m.k=1;m.ph=2;m.t=0;m.btn.hidden=true;c.cut7=1;sfx('chop');buzz(25);shake(.14);hitStop=Math.max(hitStop,.06);burst(m.mp.x*T,m.mp.y*T-14,'#e9d9b8',10,60,.5,-40);chat('Elias','“Seven.” He blows the dust out of the cut.')}}
  else if(m.ph===2){if(m.t>=2.3){m.ph=3;m.t=0;sfx('cord');chat('Elias','Last year to this year. Look.')}}
  else if(m.t>=2.6){const done=m.done;m.off();CH.mark=null;document.body.classList.remove('catching','marking');save();done()}
}
function lastKnock(c){
  dropHunter();
  sfx('hunterInhale');
  childScene([
    ['home','The second bolt','The door shuts. A hundred bells fall silent. The lower bolt slides open by itself. Elias catches it a finger’s width from the end.'],
    ['bell','At the door','“Open up, Elias. It’s me.” It sounds like the boy’s father. Beneath his coat the baby hiccups. Outside, in exactly the same pitch, something hiccups back.']
  ],[['river','Send the bell downriver'],['still','Hold the bolt and wait']],answer=>{
    (c.said??={}).door=answer;
    const river=answer==='river';
    sfx(river?'bellFar':'heart');
    childScene([
      river?['river','Downstream','One small chime under the bridge. Then another, farther off. The weight leaves the bolt. Wet feet cross the roof once, very fast.']:
        ['home','Behind the door','The bolt presses a groove into his palm. All night the thing tries voices. The last one, just before dawn, is his own.'],
      ['handover','Elias','He counts ten little fingers twice. “There you are,” he whispers. This time nothing answers.']
    ],null,childNext,7);
  },7,'bolt');
}

function lostAtNight(){
  const f=P.stats.lostForest,c=f.child;
  const reason=CH.cry?'The bell on the blanket gave you away. Hush him at the first whimper.':
    CH.rung>1?'It learned the sound of your decoy. Crouch while it turns away.':
    'It followed the last footfall. Throw the bell’s voice before it gets close.';
  const marker=(childBeat()?.markers||['The handover','The meadow','The mile stone'])[CH.cpI];
  dropHunter();
  releaseControls();
  const cause=childBeat()?.repel?'The Hunter · the echo on the road':'The Hunter · carrying the child';
  if(f.mode==='hardcore'){die(cause);return}
  // Elias is the playable character in this memory. Keep the child's health and inventory.
  P.stats.deaths=(P.stats.deaths||0)+1;
  P.stats.lastDeath=cause;
  c.chaseDeaths=(c.chaseDeaths||0)+1;
  keeperOpen=true;paused=true;
  save(true);
  const d=document.createElement('dialog');
  d.id='lostAtNight';
  d.setAttribute('aria-labelledby','nightDeath');
  d.innerHTML='<section><small>THE LOST FOREST</small><h2 id="nightDeath">Elias died</h2><p>The bell rings once inside his coat. From the dark, his own voice answers.</p><p></p><button></button></section>';
  d.querySelector('p:last-of-type').textContent=reason;
  if(childBeat()?.repel)d.querySelector('p').textContent='The brass striker falls from his hand. The road goes quiet.';
  const retry=d.querySelector('button');
  retry.textContent='Retry · '+marker;
  d.oncancel=e=>e.preventDefault();
  retry.onclick=()=>{
    retry.disabled=true;d.close();d.remove();keeperOpen=false;
    releaseControls();childEnter(true);renderQuest();renderUsePrompt();
  };
  document.body.append(d);d.showModal();
}

function childTick(dt){
  if(CH.in)return; /* indoors the supper is all pages and hands: nothing out in the trees moves */
  if(!childActive()||!CH.live||paused||CH.fade)return;
  const b=childBeat();if(!b)return;
  if(CH.sat&&b.sit){
    P.x=b.sit[0]*T;P.y=b.sit[1]*T;P.moving=false;P.vx=P.vy=0;
    return;
  }
  if(CH.mark){markTick(dt);return}
  if(CH.flint){flintTick(dt);return}
  if(b.kind==='card'&&P.stats.lostForest.child.beat===0&&!P.stats.lostForest.child.intro){ /* a new campaign reads the chronicle first, then the card */
    readChronicle();return}
  if(b.kind==='card'){if(!CH.carded){CH.carded=true;chapterCard(b.n,b.title,b.sub);sfx('bell')}CH.t+=dt;if(CH.t>3.9)chapterCardEnd(true);if(CH.t>4.6){chapterCardEnd();childNext()}return} /* the card runs on game time */
  if(CH.cd>0){CH.cd-=dt;if(CH.cd<=0)renderUsePrompt()}
  if(b.mid==='mark'){
    const hint=homeHint(P.x/T,P.y/T);
    if(CH.homeHint!==hint){CH.homeHint=hint;renderQuest()}
  }
  if(b.tracking){
    const near=trackIndex(b,P.stats.lostForest.child,P.x/T,P.y/T);
    if(CH.trackNear!==near){CH.trackNear=near;renderQuest()}
  }
  if(b.leadHome){
    const state=P.stats.lostForest.child;
    const distance=(P.x/T-railHare.x)**2+(P.y/T-railHare.z)**2;
    if(!state.said?.halfwayHome&&distance<36){
      (state.said??={}).halfwayHome=true;
      chat('Elias',walkBack(state.said));
    }
  }
  if(b.look){ /* points of interest: a slow pulse on the ground, and a prompt when you stand by one */
    const c=P.stats.lostForest.child;let near=null;CH.bugT=(CH.bugT||0)+dt;const pulse=CH.bugT>1.5;if(pulse)CH.bugT=0;
    b.look.forEach((L,i)=>{if(c.seen&&c.seen[c.beat+'.'+i])return;const x=L[0]*T,y=L[1]*T,d=Math.hypot(P.x-x,P.y-y);if(d<1.7*T)near=i;if(pulse&&d<16*T)rings.push({x,y,life:1.1,max:1.1,r:17,col:'#e9e3d8'})});
    if(near!==CH.look){CH.look=near;renderUsePrompt()}
  }
  if(b.bugs){ /* a cricket in the grass: it sings, and it jumps if you come at it fast */
    const c=P.stats.lostForest.child,g=childGoalPx();CH.bugT=(CH.bugT||0)+dt;
    if(CH.catch){const k=CH.catch;k.t+=dt;if(window.__catchHold!=null)k.t=Math.min(k.t,window.__catchHold);const u=Math.min(1,k.t/.45),e=u*u*(3-2*u);
      P.x=k.px+(k.tx-k.px)*e;P.y=k.py+(k.ty-k.py)*e;P.angle=k.a;P.face=faceAngle(k.a);P.moving=false;
      const cue=(n,at,fn)=>{if(k.s<n&&k.t>=at){k.s=n;fn()}};
      cue(1,.27,()=>sfx('latch'));cue(2,.9,()=>sfx('swing'));
      if(!k.hit&&k.t>=1.05){k.hit=1;sfx('rustle');sfx('crockery');buzz(22);shake(.16);hitStop=Math.max(hitStop,.07);burst(k.x,k.y-4,'#b9e6a0',12,80,.5,-55);rings.push({x:k.x,y:k.y,life:.5,max:.5,r:10,col:'#dfeee0'})}
      if(k.hit&&k.t<1.9&&(k.rt=(k.rt||0)+dt)>.16){k.rt=0;sfx('tick')}
      cue(3,2.15,()=>sfx('latch'));
      if(!k.up&&k.t>=2.75){k.up=1;sfx('cricket');const p=b.pts[c.i||0];chat('You',p[2],'me');c.i=(c.i||0)+1;delete c.o;delete c.jumps;CH.fled=CH.alert=CH.hush=CH.listen=CH.notes=CH.bugT=0;save()}
      if(k.up&&k.t>3&&k.t<3.7&&(k.ch=(k.ch||0)+dt)>.34){k.ch=0;sfx('cricket')}
      if(k.rel){cue(4,3.9,()=>sfx('latch'));cue(5,4.15,()=>{sfx('rustle');const fx=k.x+Math.cos(k.a)*10,fy=k.y+Math.sin(k.a)*10;burst(fx,fy-8,'#b9e6a0',6,50,.4,-30)})}
      if(k.t>=k.dur){CH.catch=null;document.body.classList.remove('catching');if(c.i>=b.pts.length){sfx('quest');nameCricket(c)}else{renderQuest();renderUsePrompt()}}
    }else
    if(g){
      const d=dist(P,g);
      CH.listen=Math.max(0,CH.listen-dt);
      if(CH.alert>.35)CH.notes=0;
      else if(CH.bugT>=(CH.notes ? .32 : d<4*T ? .95 : 1.35)){
        CH.bugT=0;
        if(d<15*T||CH.listen){
          CH.notes=CH.notes?CH.notes-1:c.i||0;
          sfx('cricket');rings.push({x:g.x,y:g.y,life:.42,max:.42,r:9,col:'#b9e6a0'});
        }
      }
      /* it listens: the faster you move inside its hearing, the sooner it goes quiet and then jumps. A soft step never alarms it. */
      const hear=3.4*T,noise=P.moving?Math.hypot(P.vx||0,P.vy||0)*(1+.3*(P.sprintK||0))*(P.dashT>0?3:1)*(keys.ControlLeft||keys.KeyC||P.stance?.4:1):0,tired=(CH.fled||0)>=3;
      CH.alert=clamp((CH.alert||0)+dt*(d<hear&&noise>.45&&!tired?(noise-.3)*2.2*(1-.5*d/hear):-.4),0,1);
      if(CH.alert<.1)CH.hush=0;
      if(CH.alert>.35&&!CH.hush){CH.hush=1;chat('','It has gone quiet. It hears you. Crouch, or ease off the stick and walk softly.','sys')}
      const fast=CH.alert>=1;
      if(fast&&!tired){CH.alert=0; /* it springs away from you, toward open grass */
        let a=Math.atan2(g.y-P.y,g.x-P.x)+(Math.random()-.5)*1.2,nx=g.x,ny=g.y;
        for(let k=0;k<8;k++){const tx=g.x+Math.cos(a)*3.1*T,ty=g.y+Math.sin(a)*3.1*T;if(!blocked(tx,ty,6)&&Math.hypot(tx/T-437.5,ty/T-247.5)<13){nx=tx;ny=ty;break}a+=.8}
        if(nx!==g.x||ny!==g.y){burst(g.x,g.y-6,'#b9e6a0',6,60,.4,-40);c.o=[nx/T,ny/T];c.jumps=++CH.fled;CH.listen=4;CH.bugT=2;CH.notes=0;save();sfx('rustle');chat('',CH.fled>=3?'It settled. Follow the glow and tap Catch.':'It jumped! Crouch and follow the lights.','sys');renderQuest();renderUsePrompt()}
      }
    }
  }
  if(b.legs && P.riding && !CH.sat){
    const c=P.stats.lostForest.child, i=c.i||0, goal=childGoalPx();
    if(CH.leg!==i){CH.leg=i;CH.legTime=0}
    CH.legTime+=dt;
    // Leave space for the previous stop’s dialogue. Skip a missed cue.
    if(b.legs[i] && CH.legTime>4 && !c.coached?.[i] && goal){
      const gap=dist(P,goal)/T;
      if(gap>2.4 && gap<(i===3?22:7)){
        (c.coached??={})[i]=true;
        chat('Elias',b.legs[i][1]);
      }
    }
  }
  if(CH.waveHome>0){
    const before=CH.waveHome;
    CH.waveHome=Math.max(0,before-dt);
    if(before>1.8&&CH.waveHome<=1.8&&b.mid==='mark')
      chat('Elias',P.stats.lostForest.child.keptJar?'There you are! I was about to fetch my boots.':'I see you! Mind the jar!');
  }
  if(b.say){
    CH.t+=dt;
    const n=b.say[CH.sayI];
    if(n&&CH.t>=n[0]){
      if(b.mid==='mark'){
        const c=P.stats.lostForest.child;
        const line=postCall(c,P.x/T,P.y/T,n[1]);
        if(line){chat('Elias',line);c.calledHome=true}
        if(c.calledHome||c.waved)CH.sayI++;
      }else{
        chat(n[2]||'Elias',n[1]);
        CH.sayI++;
      }
    }
  }
  if(CH.par)for(const q of CH.par)if(q.go){q.x+=dt*(q.who==='father'?3.1:2.9);q.y+=dt*.12;if(q.x>q.x0+24)q.gone=1} /* they take the east road, and they are loud about it */ /* what Elias says on the way */
  /* the lantern walk: he will not leave the child in the dark, and says so */
  let elHold=false;
  if(b.lantern&&CH.el&&CH.elTo&&!CH.sat){
    const gap=Math.hypot(P.x/T-CH.el.x,P.y/T-CH.el.y),left=Math.hypot(CH.elTo.x-CH.el.x,CH.elTo.y-CH.el.y);
    CH.wait=CH.wait?gap>2.4:gap>3.4; elHold=!!CH.wait&&left>.3;
    CH.barkT=(CH.barkT||0)-dt;
    const ahead=left>1.5&&Math.hypot(CH.elTo.x-P.x/T,CH.elTo.y-P.y/T)<left-2.4;
    if(CH.barkT<=0){
      if(CH.wait){const L=gap>11?LANTERN_FAR:LANTERN_WAIT;chat('Elias',L[(CH.barkI=(CH.barkI||0)+1)%L.length]);CH.barkT=gap>11?8:11}
      else if(ahead){chat('Elias',LANTERN_AHEAD[(CH.barkI=(CH.barkI||0)+1)%LANTERN_AHEAD.length]);CH.barkT=14}
    }
    const dark=Math.max(0,Math.min(1,(gap-4)/7));
    if(Math.abs(dark-(CH.dark||0))>.04||(!dark&&CH.dark)){CH.dark=dark;lanternDark(dark)}
  }else if(CH.dark){CH.dark=0;lanternDark(0)}
  /* Elias walks to a mark, or keeps a pace behind the child */
  if(CH.el && b.ride){
    followRide(CH.el,CH.rideTrail,P.x/T,P.y/T,dt,horseGround);
  }else if(CH.el){
    const to=CH.elVia||(b.leadHome?{x:P.x/T+1.3,y:P.y/T+.45}:b.follow?{x:P.x/T-1.3,y:P.y/T-.9}:CH.elTo);
    if(to){const dx=to.x-CH.el.x,dy=to.y-CH.el.y,d=Math.hypot(dx,dy),stop=CH.elVia?.25:b.follow?.9:.08;
      /* he walks. Only when the child has got well ahead does he lengthen his stride, and he eases in and out of every step */
      const want=d<=stop||elHold?0:Math.min(b.follow?(d>12?3.6:d>5?2.2:1.5):1.5,.35+d*1.6);
      CH.elV=(CH.elV||0)+(want-(CH.elV||0))*Math.min(1,dt*(want>(CH.elV||0)?2.2:5));
      if(d>stop){const s=Math.min(d,CH.elV*dt);CH.el.x+=dx/d*s;CH.el.y+=dy/d*s}else if(CH.elVia)CH.elVia=null}
    else CH.elV=0;
  }
  if(CH.watch){const w=CH.watch;w.stun=1;w.hp=w.maxHp;w.x=b.watcher[0]*T;w.y=b.watcher[1]*T;w.face=faceAngle(Math.atan2(P.y-w.y,P.x-w.x));CH.watchT+=dt;
    if(dist(w,P)<3.6*T){burst(w.x,w.y-10,'#1a1622',16,90,.7,-30);sfx('rustle');enemies=enemies.filter(e=>e!==w);CH.watch=null;CH.barkT=9;
      chat('Elias','It cannot cross the banners. It can stand at them all night, and it will. Come away, Shibu.')}}
  if(b.hunter&&CH.hunter){
    const h=CH.hunter;h.stun=1;h.hp=h.maxHp;
    const hd=dist(h,P),dread=clamp(1-(hd-1.25*T)/(8*T),0,1);h.near=clamp(1-(hd-1.25*T)/(3.2*T),0,1);dreadSet(dread);
    if(dread>.12&&(CH.hbT-=dt)<=0){CH.hbT=1.15-dread*.7;sfx('heart');if(dread>.55)buzz(dread>.8?22:10)}
    {const cut=CH.glance>0||CH.caught>0;if(cut!==!!CH.cutOn){CH.cutOn=cut;document.body.classList.toggle('catching',cut)}} /* a look back and the catch play between bars, with the controls away */
    if(CH.caught>0){
      h.near=1;h.listen=0;
      h.seize=.01+.99*clamp((1.04-CH.caught)/.38,0,1);
      if(!CH.didBite&&CH.caught<.9){CH.didBite=true;sfx('hunterBite')}
      P.vx=P.vy=0;P.moving=false;
      if((CH.caught-=dt*(globalThis.__cutK??1))<=0)lostAtNight();
      return;
    }
    if(CH.glance>0){if(CH.listenHold>0)CH.listenHold=Math.max(0,CH.listenHold-dt);h.listen=CH.glanceH||CH.glance>1?1:0;P.vx=P.vy=0;P.moving=false;if((CH.glance-=dt*(globalThis.__cutK??1))<=0)CH.glanceH=0;return} /* a look over the shoulder: nothing moves while he looks */
    if(CH.listenHold>0&&CH.decoy){
      CH.listenHold=Math.max(0,CH.listenHold-dt);h.listen=1;
    }else if(!CH.decoy)h.echoYaw=null;
    if(b.repel){
      CH.counterRest=Math.max(0,CH.counterRest-dt);
      if(CH.wind>0){
        CH.wind=Math.max(0,CH.wind-dt);h.listen=0;h.seize=.3;
        if(!CH.wind){h.seize=0;CH.counterRest=2;renderUsePrompt()}
        return;
      }
      if(!CH.counterRest&&!CH.grace&&hd<3.4*T){
        CH.wind=1.25;sfx('hunterInhale');chat('','Its hand opens. Strike the echo!','sys');renderUsePrompt();return;
      }
    }
    if(CH.grace>0){CH.grace-=dt;h.listen=1;return} /* a breath before it comes */
    /* the baby wakes now and then, and the bell on his blanket rings with him until Elias stands still and hushes him */
    const cover=underBridgeCover(P.x/T,P.y/T);
    if(CH.hush>0){CH.hush-=dt;P.x=CH.hx;P.y=CH.hy;P.vx=P.vy=0;P.moving=false;
      if(CH.hush<=0){CH.replyT=CH.heardCry?2.3:0;CH.heardCry=false;CH.cry=0;CH.cryT=(CH.earlyHush?14:9)+Math.random()*4;CH.warned=false;chat('Elias',CH.earlyHush?'He’s asleep. Soft steps now.':HUSH_LINES[CH.hushN++%HUSH_LINES.length]);renderUsePrompt()}}
    else if(CH.cry){CH.bellT-=dt;if(CH.bellT<=0){CH.bellT=.85;CH.heardCry=true;sfx('bell');rings.push({x:P.x,y:P.y,life:.6,max:.6,r:11,col:'#e8f6ff'})}}
    else if(!b.noBaby&&(CH.cryT-=dt*blanketPace(P.moving,P.stance,P.sprintK>.5,cover))<=0){
      CH.cry=1;CH.cryLag=1.65;CH.bellT=1.65;sfx('blanketStir');
      chat('','His breath catches. Hush him now.','sys');renderUsePrompt();
    }else if(!b.noBaby&&!CH.warned&&CH.cryT<2){
      CH.warned=true;sfx('blanketStir');chat('','He stirs. Tap Soothe before the bell slips free.','sys');renderUsePrompt();
    }
    if(CH.decoy&&(CH.decoy.t-=dt)<=0){CH.decoy=null;h.echoYaw=null}
    if(CH.rung>0&&(CH.fbT=(CH.fbT??1.5)-dt)<=0){CH.fbT=1.4+Math.random()*3.4/Math.min(3,CH.rung);sfx('bellFar');const a=Math.random()*6.283,r=(7+Math.random()*8)*T;rings.push({x:P.x+Math.cos(a)*r,y:P.y+Math.sin(a)*r,life:1,max:1,r:13,col:'#bfe6ff'})} /* once he has thrown the bell's voice it keeps ringing, somewhere else, all the way home */
    /* it hunts by ear: a bell or a crying child brings it fast, running feet bring it a little faster than they run,
       soft steps it can barely follow, and a man standing still it cannot find at all */
    if(CH.lx!=null&&dt>0)CH.psp+=(Math.min(8,Math.hypot(P.x-CH.lx,P.y-CH.ly)/dt/T)-CH.psp)*Math.min(1,dt*3);CH.lx=P.x;CH.ly=P.y;
    const nz=P.moving?Math.hypot(P.vx||0,P.vy||0)*(1+.3*(P.sprintK||0))*(P.stance?.45:1):0,crying=CH.cry&&!(CH.hush>0);
    if(crying&&(CH.cryLag-=dt)<=0){CH.decoy=null;h.echoYaw=null}
    if(cover && !CH.byWater){
      sfx('brook');
      if(!crying)chat('Elias','(low) Let the water cover our steps. Softly now.');
    }
    CH.byWater=cover;
    if(CH.replyT>0){
      CH.replyT=Math.max(0,CH.replyT-dt);
      if(!CH.replyT&&!CH.cry&&hd<15*T){
        sfx('hunterReply');
        chat('','The cry comes again. Behind you. The baby is asleep.','sys');
      }
    }
    let hv=hunterPace(nz,CH.psp,hd/T,CH.decoy,crying,CH.cryLag,cover);
    // Chase the last loud footfall, never track a silent change of direction.
    const loud=nz>.5||(crying&&CH.cryLag<=0);
    const answer=listenAgain(CH,h,loud);
    if(answer==='quiet'){
      (P.stats.lostForest.child.said??={}).stillHand=true;
      chat('Elias','It reached for the last step. I never took it.');
    }else if(answer==='heard')chat('Elias','It heard my boot. Here it comes.');
    if(!CH.decoy&&loud){
      const mark=CH.lastSound??={};
      mark.x=P.x;mark.y=P.y;mark.t=.8;
    }else if(CH.lastSound&&(cover||CH.hush>0||(CH.lastSound.t-=dt)<=0))CH.lastSound=null;
    const trail=!loud&&!CH.decoy&&CH.lastSound;
    if(trail)hv=2.1;
    if(h.testing||CH.listenHold>0&&CH.decoy)hv=0;
    if(hd<4*T&&!CH.closeCall&&!CH.decoy){
      CH.closeCall=true;sfx('hunterInhale');
      if(!CH.cry)chat('','Something behind you breathes in when you do.','sys');
    }else if(hd>7*T)CH.closeCall=false;
    h.listen=CH.decoy||hv===0?1:0;
    if(!CH.soft&&!crying&&!CH.decoy&&nz>.05&&nz<=.5&&hd<9*T){CH.soft=1;chat('Elias','(low) Softly. Softly, and it loses the thread.')}
    CH.hv=hv;const to=CH.decoy||trail||P,dx=to.x-h.x,dy=to.y-h.y,d=Math.hypot(dx,dy)||1,sp=hv*T*dt;
    if(CH.decoy&&d>4)h.echoYaw=Math.atan2(dx,dy);
    h.gathering=b.repel===1&&!!CH.decoy&&d<=4;
    if(h.gathering&&!CH.decoy.found){
      CH.decoy.found=true;
      (P.stats.lostForest.child.said??={}).drewHunter=true;
      if(!CH.wind)chat('Elias','Look at its fingers. It’s trying to pick my voice out of the leaves.');
    }
    if(hv>0&&d>4&&hd<10*T&&(CH.strideT-=dt)<=0){
      CH.strideT=clamp(2.2/hv,.36,1.5);
      sfx('hunterStride');
    }
    if(d>4){h.x+=dx/d*Math.min(d,sp);h.y+=dy/d*Math.min(d,sp);h.face=faceAngle(Math.atan2(dy,dx))}
    if(!CH.seenIt&&!CH.warned&&!CH.cry&&!CH.decoy&&hd<6.5*T&&hd>2.6*T){CH.seenIt=1;CH.glance=2;CH.glanceH=0;sfx('hunterInhale');chat('Elias','(low) Do not look at it. It has no eyes to look back with.')}
    if(dist(h,P)<1.25*T){
      h.seize=.01;CH.caught=1.45;CH.glance=0;CH.decoy=null;sfx('hunterInhale');buzz(60);releaseControls();return;
    }
    // Keep the furthest crossing even if Elias doubles back to throw the bell.
    const next=b.cps[CH.cpI+1];
    if(next && P.y<=next[1]*T+8){
      P.stats.lostForest.child.chase=++CH.cpI;
      save();
      if(b.repel){sfx('brook');chat('Elias','The bridge. The water will cover my steps.')}else if(CH.cpI===1){
        sfx('bellFar');
        chat('','Far behind you, to the east, the shouting stops. Elias does not slow down.','sys');
      }else {
        sfx('bellFar');
        chat('Your father','(from just behind you) Elias. Give him back.');
      }
    }

    const g=childGoalPx();if(dist(P,g)<g.r){
      if(!b.repel)lastKnock(P.stats.lostForest.child);
      else if(CH.counters>=b.repel){sfx('bellFar');dropHunter();childNext()}
      else if(!CH.wind&&!CH.counterRest){CH.lastSound={x:P.x,y:P.y,t:1};CH.decoy=null;if(!CH.gateWarned){CH.gateWarned=true;chat('Elias','One last sound to draw it in. Then strike.')}}
    }
    return;
  }
  if(b.drill){
    CH.t+=dt;const n=Math.floor(CH.t)+1;
    if(n>CH.count&&n<=b.drill){CH.count=n;chat('Elias',['One.','Two.','Three.','Four.','Five.','Six.'][n-1]||String(n))}
    const g=childGoalPx();
    if(dist(P,g)<g.r){sfx('quest');chat('Elias','Good. Again tomorrow. And the day after.');childNext();return}
    if(CH.t>b.drill+.6){sfx('deny');toast('Too slow. Back to the door.',2200);forestPlace(b.at[0]*T,b.at[1]*T);CH.t=0;CH.count=0;chat('Elias','Again. Go.')}
  }
}
// The private window: a law of the world, seen by no one else.
function systemWindow(){
  let w=document.getElementById('sysWin');
  if(!w){w=document.createElement('div');w.id='sysWin';w.setAttribute('role','status');document.body.appendChild(w)}
  w.innerHTML='<div class="sw-card"><small>PRIVATE SYSTEM WINDOW</small><p class="sw-warn">Vital signs critical.</p><h2>E C L I P S E</h2><p>A single affinity answers.</p><dl><div><dt>Level</dt><dd>1</dd></div><div><dt>Growth limit</dt><dd>∞</dd></div></dl><p class="sw-law">The law of growth has found no upper bound.</p></div>';
  w.classList.remove('on');void w.offsetWidth;w.classList.add('on');sysCamT=performance.now()+5200;
  clearTimeout(systemWindow.t);systemWindow.t=setTimeout(()=>w.classList.remove('on'),SET.longMessages?9000:5200);
}
let bellCd=0;
function keepsakeTick(dt){
  const f=P.stats.lostForest;if(f?.keepsake!=='bell'||P.dead||paused)return;
  if(bellCd>0){bellCd-=dt;return}
  if(enemies.some(e=>!e.dead&&!e.forestShade&&dist(e,P)<150&&dist(e,P)>60)){bellCd=45;sfx('bell');chat('','The brass bell stirs at your belt. Something is hunting nearby.','sys')}
  else bellCd=1.5;
}
function forestPlace(x,y){
  Object.assign(P,{x,y,vx:0,vy:0,jz:0,jT:0,pk:null,angle:-Math.PI/2,face:faceAngle(-Math.PI/2),iT:onForestPath()?0:3});
  camRecentre();
  qtT=0;qtCache=null;
}
function showForest(){
  if(childActive()){childResume();return}
  updateScore();
  const f=P.stats.lostForest;
  releaseControls();paused=true;
  save();
  const stop=f.interlude&&passage(f);
  if(stop?.id==='dispatch'&&!f.seen.archive&&!f.line){
    archive(f,{sound:sfx,calm:SET.calm||SET.reduceMotion,
      checkpoint:state=>{f.archiveCheckpoint=state;save(true)},
      finish:choice=>{
        delete f.archiveCheckpoint;
        f.seen.archive=choice;
        resetTiming();releaseControls();showForest();
      }
    });
    return;
  }
  if(stop?.id==='winterChoice'&&!f.keepsake){
    forestAsk(KEEPSAKE,r=>{f.keepsake=r||'bell';save();toast(KEEPSAKE_NOTE[f.keepsake],3600);showForest()});return;
  }
  if(stop){
    // Use a separate page cursor so a stop never triggers a chapter transition.
    const page={step:-1,line:f.line,age:f.age,dawn:f.dawn,response:f.household?.response,signalled:f.household?.escape==='safe',practiced:f.household?.practiced,tableAge:f.child?.threadAge,slack:f.household?.slack};
    forestScene(page,()=>{
      delete f.line;delete f.interlude;
      if(stop.id==='winterChoice'){
        if(page.result==='grow'){forestAsk(STUDY,r=>{f.study=r||'bridge';f.age=f.dawn?12:15;f.step=6;f.line=0;showForest()});return}
        paused=false;refreshWinter();openJournal('story');return;
      }
      settle(f,stop.id,page.result);
      (f.seen??={})[stop.id]=page.result||true;
      if(stop.id==='dispatch'){finishPage();return}
      if(stop.id==='soundPost'||stop.id==='echo')sfx('answerCord');
      if(stop.id==='mareWater'||stop.id==='railHome')delete f.dawn.mareAt;
      if(stop.id==='safeRoad'){f.step=9;f.line=0;showForest();return}
      if(f.dawn&&stop.id==='reach'){
        slashes.push({eclipse:true,x:P.x,y:P.y-12,a:P.angle,life:.45,max:.45,by:P,fin:true});
        sfx('dash');
      }
      else if(stop.id==='farewell'){
        sfx('bell');
        toast(page.result==='wick'?'The wick burns white.':'The red thread circles your wrist.');
      }
      else sfx('ui');
      releaseControls();paused=overlayOpen();resetTiming();refreshWinter();renderUsePrompt();
    },()=>{
      f.line=page.line;
      if(stop.id==='measure'&&page.line===stop.lines.length-1)sfx('cord');
      save(true);
    },stop,P.look.avatar);
    return;
  }
  forestScene(f,finishPage,()=>{
    if(f.edition===1&&f.step===1&&f.line===2)sfx('bell');
    save();
  },undefined,P.look.avatar);
  function finishPage(){
    if(f.campaign&&grave&&(f.step===9||f.step===21)){
      for(const [k,v] of Object.entries(grave.items))if(v)give(k,v,P.x,P.y-10,true);
      grave.gone=true;grave=null;
      if(markOf()?.field==='grave')setMark(null);
      toast('The Arlens brought your bag.',3000);
    }
    if(f.step===9)forestPlace(416.5*T,206.5*T);
    if(f.step===14&&!f.seasons)f.age=16;
    if(f.step===16)f.age=17;
    if(f.step===17)f.age=18;
    if(f.step===21&&f.publicExam&&!f.hall){
      f.hall={};
      sfx('bell');
      // The player already chose Enter at the arch. Keep the normal
      // exterior return point and leave older off-site saves where they are.
      if(!G3.indoor&&inForestChapter()&&dist(P,trail[20])<2.15*T){
        ROOM.enter({kind:'starHall',o:{type:'chapter',door:{x:P.x,y:P.y}}});
      }
      qtCache=forestGoal();qtT=0;
    }else if(f.step===(f.campaign?21:5)){
      if(f.campaign){
        f.college=true;
        if(f.beforeHour!=null){
          clock.t=f.beforeHour;clock.night=dark(clock.t,seasonOf(clock.day));
          delete f.beforeHour;
        }
        jlog('Aetheris · Full scholarship. Entrance exam '+f.score+'/100. Amelia left my half of the desk clear. First morning: find Ilsa at the register.');
      }
      f.done=true;
      document.body.classList.remove('forestPath');
      $('#bPhone').setAttribute('aria-label','Phone (P): map, messages, backpack, build, settings');
      const dest=blocked(f.home.x,f.home.y,4)?world.spawn:f.home;
      forestPlace(dest.x,dest.y);
      if(f.campaign){
        jlog(f.rescue==='bridge'?'We saved the fever root. The bridge fell.':'We saved the bridge. The fever root went into the river.');
        applyForestArrival(f);
        P.stats.arriving=true;
      }
      if(!f.returning){gainXP(50);festGift();}
      jlog('Eclipse · I kept the road lit for the next stranger. Elias would have liked that.');
      toast(f.college?'Aetheris · Full scholarship earned':'Eclipse · The road home  +50 XP',3500);
    }else{
      if(f.step===0)forestPlace(...(f.seen?.snare?[440.5*T,214.5*T]:[openingAt[0]*T,openingAt[1]*T]));
      if(f.edition===1&&f.step===3){
        P.angle=-Math.PI/2;P.face=faceAngle(P.angle);
      }
      qtCache=forestGoal();qtT=0;
    }
    releaseControls();paused=overlayOpen();resetTiming();renderQuest();useMoreT=0;renderUsePrompt();save(true);
  }
}
/* The long way home: the age-twelve opening on foot. See eclipse/hunt.js. */
HUNT=createHunt({P,T,sfx,shake,buzz,
  makeHunter(x,y){const e=mkEnemy('shade',x,y,true);e.hunter=true;e.stun=1;enemies.push(e);return e},
  removeEnemy(e){enemies=enemies.filter(o=>o!==e)},
  release:releaseControls,dread:dreadSet,gentle:()=>!!(SET.calm||SET.reduceMotion),
  say:(who,text)=>chat(who,text,'sys'),tip:text=>toast(text,2600),save:()=>save(true),place:(x,y)=>forestPlace(x*T,y*T),
  refresh(){qtCache=forestGoal();qtT=0;useMoreT=0;renderUsePrompt();renderQuest()},
  camera(){camRecentre()},lie:on=>setStance(on?'crawl':''),pick(){P.pickAt=performance.now()},
  farStep(v){sfx('step');rings.push({x:HUNT.state.h?.x??P.x,y:HUNT.state.h?.y??P.y,life:.5,max:.5,r:9,col:'#8fb0d0'})},
  roll(x,y){const side=(P.x-x>=0?1:-1);P.dashA=side>0?.35:Math.PI-.35;P.dashT=.2;P.rollT=.34;P.dashCd=.5;releaseControls();sfx('dash');buzz(14);burst(P.x,P.y,'#a9b6c8',10,60,.4,0)},
  cut(){slashes.push({eclipse:true,x:P.x,y:P.y-14,a:-Math.PI/2,life:.5,max:.5,by:P,fin:true});P.atkT=.26;P.combo=2;flash=.55;shake(.6);hitStop=Math.max(hitStop,.16);slow=Math.max(slow,.35);sfx('artRelease');sfx('shatter');buzz(60);
    burst(P.x,P.y-26,'#ffffff',22,150,.6,60);burst(P.x,P.y-26,'#0a0a10',22,130,.8,60)},
  hit(){flash=.3;shake(.55);sfx('hurt');buzz(70)}
});
function forestActionReady(){
  if(childActive())return childReady();
  if(!inForestChapter()||P.dead||P.car||P.riding||traveling||G3.indoor||P.pk||P.jz>0||run)return false;
  const f=P.stats.lostForest;
  if(f.line!=null||f.step===3||f.step===7||sealReady(f)||practice(f)||winterGoal(f))return false;
  const stop=passage(f);
  if(stop?.auto||HUNT.busy())return false;
  if(stop)return dist(P,stop)<1.52*T;
  if(f.hall)return false;
  if(f.dawn&&f.step===1)return false; // The window escape requires the indoor ward.
  if(inWard(f))return dist(P,trail[f.step])<2.15*T;
  const goal=trail[f.step];
  if(f.step===1||f.step===5||f.step===8){
    return Math.abs(P.x-goal.x)<2*T&&Math.abs(P.y-goal.y)<26;
  }
  return dist(P,goal)<26;
}
function forestTick(){
  if(STUDIO||childActive())return;
  const f=P.stats.lostForest;
  if(P.dead||P.car||P.riding||traveling||G3.indoor||CUTS.on||cine||talkNpc||P.jz>0||run)return;
  if(!f.defeated){
    const spot=trail[f.step];
    if(dist(P,spot)<130&&!enemies.some(e=>e.forestShade&&!e.dead)){
      const e=mkEnemy(f.step===7?'wolf':'shade',spot.x,spot.y,true);
      e.forestShade=true;e.fade=1;
      if(e.kind==='shade'){
        e.gname='Bound Shade';
        if(awakening(f)){e.sw=.36;e.sa=Math.atan2(P.y-e.y,P.x-e.x)}
      }
      enemies.push(e);qtCache=e;
    }
    return;
  }
  if(f.step===3&&f.awakened)f.awakeLevel=P.lvl;
  f.step++;f.line=0;showForest();
}

function beginJourney() {
  P.name = PARTY.HEROES[P.look.avatar]?.name || 'Shibu'; /* each hero has their own name; it cannot be changed, and older saves are renamed */
  applyForestArrival(P.stats.lostForest);
  renderInv(); renderQuest();
  const go = () => {
    started = true; startAt = performance.now(); document.body.classList.add('playing');
    const ilsa=npcs.find(n=>n.id==='ilsa');
    if(!had){
      P.stats.lostForest={campaign:true,edition:1,mode:journey.mode||"standard",step:0,age:12,line:0,home:{x:P.x,y:P.y}};
      if(journey.opening==='canon'||(!journey.opening&&QS.has('canon'))){
        P.stats.lostForest.dawn={road:1};
        P.food=34;P.warm=46; /* a night and a day of running */
        delete P.stats.lostForest.line;
      }else if(!QS.has('nochild'))P.stats.lostForest.child={beat:0}; /* tools skip the childhood chapters */
      if(journey.mode==='hardcore')P.stats.lostForest.runId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
      forestPlace(...(P.stats.lostForest.dawn?ROAD.wake.map(v=>v*T):[openingStage.x*T,openingStage.z*T]));
    }
    if(onForestPath()){
      document.body.classList.add('forestPath');
      if(childActive())setTimeout(childResume,0);
      $('#bPhone').setAttribute('aria-label','Settings and backpack');
      keepToForest();
      if(beforeSword()){
        document.body.classList.add('beforeSword');
        equip('fist',true);
      }
    }
    if(inForestChapter()){
      SOC.daily();updateScore();
      if(P.stats.lostForest.fallen)wakeAtShelter();
      const saved=P.stats.lostForest;
      if(saved.dawn&&!saved.dawn.intro){
        qtCache=forestGoal();qtT=0;renderQuest();readChronicle();return;
      }
      if(saved.step===1&&saved.line==null&&['open','latched'].includes(saved.household?.escape)){
        ROOM.enter({kind:'keeperHome',o:{type:'chapter',door:{x:P.x,y:P.y}}});
        renderQuest();renderUsePrompt();return;
      }
      if(P.stats.lostForest.line!=null)showForest();
      else {qtCache=forestGoal();qtT=0;renderQuest();}
      return;
    }
    const first=!P.stats.lostForest?.away && FLOOR===1 && !nq().done.s1 && !nq().on.s1 && !!ilsa;
    const opening=first && !QS.has('nodive') && !QS.has('boss') &&
      P.stats.opening?.done===false;
    if(opening)P.stats.opening ||= {page:0,done:false};
    festGift(); SOC.daily(); save(); updateScore();
    function meet(){
      introPending=false;
      if(started && !talkNpc && !CUTS.on && !overlayOpen() && !P.dead && dist(ilsa,P)<160){
        P.angle=Math.atan2(ilsa.y-P.y,ilsa.x-P.x);
        P.face=faceAngle(P.angle);
        openTalk(ilsa);
        greetingOrigin={x:P.x,y:P.y};
      }
    }
    if(first){
      introPending=true;
      if(opening){
        releaseControls();
        P.angle=Math.atan2(ilsa.y-P.y,ilsa.x-P.x);
        cutPlay('opening',{ilsa,save,after:parcel=>{
          if(parcel.item==='bandage')pack('bandage',parcel.n);
          else give(parcel.item,parcel.n,P.x,P.y,true,true);
          if(parcel.item==='wood')give('stone',3,P.x,P.y,true,true);
          renderInv();save(true);resetTiming();
          chat('✦ Margin','Diver 10,001 · '+parcel.detail+' · Open Backpack to check your supplies.','sys');
          meet();
        }});
        return;
      }
      setTimeout(meet,1600);
    }
    banner('FLOOR ' + FLOOR, FLOORS[FLOOR].name.toUpperCase(), had ? `Welcome back, ${P.name}.` : FLOOR === 1 ? 'The isle of the Hollow · light a fire before dark' : FLOORS[FLOOR].sub, '', 3400);
    chat('', had ? `Welcome back, ${P.name}.` : `${P.name} dived into Floor ${FLOOR}.`, 'sys');
    setTimeout(() => botSay(bots[0], had ? 'wb ' + P.name : 'hi ' + P.name + '! welcome'), 2500);
  };
  const calm = !had || inForestChapter() || interrupted || P.stats.opening?.done===false || QS.has('boss') || QS.has('nodive') || SET.reduceMotion;
  if (calm) go(); else dive(go);
  if (QS.has('boss')&&!onForestPath()) summonBoss();
}

/* ---------- 3D: hand the live state to the renderer ---------- */
const shakeNow = [0, 0];
let redT = -Infinity; function redLight(cop,x,y) { const now = performance.now(); if (now - redT < 4000) return; redT = now; P.stats.reds = (P.stats.reds || 0) + 1;
  if (WATCH.red(cop,x,y)) { FEED.event('red'); } else if (!cop) float(P.x, P.y - 30, 'Red light!', '#ff5a7a'); }
const G3 = {
  playerOffice(){return childActive()&&childBeat()?.asElias?3:standing(P)?.rank||0},
  fearsHero(e){
    if(!exploringEclipse()||!P.stats.houseWord)return false;
    if(e.npc){
      if(charter.witnessedThreat(P.stats,e.id))return true;
      const state=opinion(P.stats,e.id,clock.day);
      return state==='afraid'||state==='warned';
    }
    return !!(e.look?.relation&&(hearsThreat(P.stats,e.name,clock.day)||charter.witnessedThreat(P.stats,e.name)));
  },
  localOffice(e){
    if(e.id!=null&&net.peers.get(e.id)===e)return 0;
    return officeRank(localRole(e));
  },
  get viewportHeight(){return gameHeight},
  recogniseStag(){
    toast('The stag lowers his head and goes back to grazing. Title earned · Gamekeeper.',3900);
    save();
  },
  trailBond(kind,level){
    const lines=kind==='cat'
      ? ['The boathouse cat stays beside you.','The cat comes a little closer today.','The cat settles within arm’s reach.']
      : ['The trail hound falls into step beside you.','The hound walks closer to your heel.','The hound settles at your side.'];
    toast(lines[level-1]);save();
  },
  cutterCrossed(f){
    if(f!==P.stats.lostForest||!f.boardBound||f.cutterCrossed||f.rescue==='bridge')return;
    f.cutterCrossed=true;save();
  },
  trailStepClear(x,z){return !blocked(x*T,z*T,T*.23);},
  greetTraveler(name,line,turn=0){
    if(paused||talkNpc||cine||!SET.chatter||$('#toast').classList.contains('on'))return false;
    const title=standing(P);
    const remembered=familiarGreeting(name,P.stats,turn);
    const news=roadGreeting(name,P.stats,clock,line,turn);
    const district=charter.districtFor(name);
    const report=turn%3===0?(charter.witnessRecall(P.stats,name)?.line||rumor(P.stats,name,clock.day)):
      turn%3===2&&district&&P.stats.charters?.[district]?charter.report(P.stats,district,clock.day):'';
    const greeting=report||(title&&turn%3===0?saluteLine(title,name):turn%3===1&&news!==line?news:remembered||news);
    toast(name+' — “'+greeting+'”',4200);
    return true;
  },
  get visitPanel(){
    if(!keeperOpen)return null;
    const book=document.getElementById('keeperBook');
    return book?.dataset.visitor ? book : document.getElementById('betweenBells');
  },
  get watchman(){
    return keeperOpen && r3?.scene.userData.watchReady && document.getElementById('keeperBook')?.dataset.watch;
  },
  get inspect(){
    const f=P.stats.lostForest;
    if(started&&paused&&f?.step===5){
      const gift=document.getElementById('forestScene')?.dataset.inspect;
      return gift==='coat'||gift==='rolls'||gift==='repair'?gift:null;
    }
    if(!started||f?.edition!==1||f.step>1)return null;
    if(f.line==null&&!paused)return null;
    return document.getElementById('forestScene')?.dataset.inspect;
  },
  // Terrain builds during the dive, before a new slot gets its first checkpoint.
  get openingStage(){return started ? null : openingStage},
  /* the director: a framing for the current story moment, blended in by the renderer */
  get studio(){return STUDIO},
  get sceneHandsBusy(){return started && sceneHandsBusy()},
  get storyCam(){
    const visit=this.visitPanel;
    if(visit&&!this.watchman&&!STUDIO&&!globalThis.__camOverride){
      const station=visit.station||keepers[visit.dataset.visitor];
      const {x,z,id}=station;
      const side=id==='tin'||id==='broth'||id==='tea' ? -1 : 1;
      const reply=visit.reply;
      const shot={action:id==='tin'&&!reply?'recipe':null,id:'cine-visit-'+(id||visit.dataset.visitor)+'-'+reply,
        at:{x:reply?P.x/T:x,y:reply?P.y/T:z},gnd:true,snap:true,
        yaw:side*(reply?-.66:.38),dist:reply?3.1:4.5,pitch:reply ? .19 : .38,y:visit.dataset.visitor==='quill' ? -.22 : .36};
      return movingShot(shot,(performance.now()-visit.pageStart)/1000,this.gentle);
    }
    const sc=this.directedView;
    const page=document.getElementById('forestScene');
    if(!sc||!page?.dataset.shot||STUDIO||globalThis.__camOverride)return sc;
    const seconds=sc.elapsed??(performance.now()-page.pageStart)/1000;
    const shot=movingShot(sc,seconds,SET.calm||SET.reduceMotion,ROOM.inside);
    const part=page.scenePart,index=page.pageIndex;
    const f=P.stats.lostForest;
    const atGate=f?.publicExam&&f.step===21&&!f.hall&&!f.interlude&&f.line===0;
    const performanceId=atGate?'goodbye':sc.id==='inspect-starHall:shelf'?'book':
      sc.id==='clue-washHome:wash'?'laundry':sc.id==='clue-herbHall:brew'?'intake':
      part==='lastMeal'?'letter':part==='promiseHome'?'rim':
      part==='wellTest'?'well':part==='dispatch'&&index===1?'watch':null;
    if(performanceId){
      shot.performance=performanceId;
      shot.elapsed=seconds;shot.page=index;
      shot.cuff=P.stats.lostForest.seen?.archive==='cuff';
    }
    return shot;
  },
  get birchSignal(){return birchSignal},
  get directedView(){
    if(!started)return null;
    if(globalThis.__camOverride)return globalThis.__camOverride; /* test hook: a fixed shot for screenshots */
    if(STUDIO)return STUDIO.cam||null;
    const page=document.getElementById('forestScene');
    const memory=P.stats.lostForest?.household;
    const waitingAtLamp=memory?.escape==='outside'&&memory.tug&&!memory.slack&&!P.moving&&forestActionReady();
    if((birchSignal||waitingAtLamp)&&!this.gentle){
      return {id:'birch-wrist',at:{x:P.x/T,y:P.y/T},yaw:-1.98,dist:1.85,pitch:.11,y:.89,snap:true};
    }
    if(ROOM.chapter==='keeperHome'){
      const room=ROOM.view(), climb=room.L.house?.climb;
      if(climb&&!this.gentle){
        const house=room.L.house;
        if(house.farewellTime>0){
          const keeper=house.people.find(a=>a.name==='Elias');
          if(keeper)return {id:'elias-last-look',at:{x:room.x+keeper.x,y:room.y+keeper.z},
            yaw:keeper.yaw,dist:2.15,pitch:.05,y:1.35,snap:true};
        }
        const outside=climb>.66;
        return {id:outside?'sill-reverse':'sill-shoulder',
          at:{x:room.x+10,y:room.y+(outside?.7:.38)},yaw:outside?Math.PI:.49,
          dist:outside?2.65:2.4,pitch:.04,y:1.45,snap:true};
      }
    }
    if(page?.roomShot&&ROOM.chapter)return page.roomShot;
    const hallView=page?.dataset.hall;
    if(hallView&&ROOM.chapter==='starHall'){
      const room=ROOM.view(),sun=hallView==='aligned';
      if(hallView==='oath')return {id:'hall-oath',at:{x:room.x+7,y:room.y+1.95},
        yaw:1.05,dist:3.95,pitch:.47,y:1.08,snap:true};
      if(sun)return {id:'hall-aligned',at:{x:room.x+7,y:room.y+5.35},
        yaw:.08,dist:4.65,pitch:.2,y:1.83,snap:true};
      if(hallView==='notes'||hallView==='register'){
        const desk=hallView==='notes',side=P.x/T<room.x+7?-1:1;
        const z=desk?(P.y/T-room.y<6?4.14:7.68):1.03;
        return {id:'hall-'+hallView,at:{x:room.x+7+side*4.62,y:room.y+z},
          yaw:-side*(desk ? .62 : .43),dist:desk?3.05:3.7,pitch:desk ? .89 : .31,y:desk?1.34:1.91,snap:true};
      }
      return {id:'hall-'+hallView,at:{x:P.x/T,y:P.y/T},yaw:0,dist:4.8,pitch:.52,y:1.2,snap:true};
    }
    const k=page?.dataset.shot;
    if(k){
      if(k==='handover'&&childActive())CH.given=P.stats.lostForest.child.beat;
      let cs=page.storyShot;
      if(page.scenePart==='jarSong'||page.scenePart==='firstLamp')cs=firstEvening(page,k);
      if(page.scenePart==='firstMare'&&page.pageIndex<2){
        cs=railShot(page.scenePart,page.pageIndex,(performance.now()-page.pageStart)/1000,{x:MARE[0],y:MARE[1]});
      }
      if(page.scenePart==='railHome'||page.scenePart==='mareCare'){
        const at=waitingMare(P.stats.lostForest);
        if(at)cs=railShot(page.scenePart,page.pageIndex,(performance.now()-page.pageStart)/1000,at,this.gentle);
      }
      const mare=page.scenePart==='mareWater'&&waitingMare(P.stats.lostForest);
      if(mare){
        cs=springShot(page.pageIndex,(performance.now()-page.pageStart)/1000,mare,SET.calm||SET.reduceMotion);
        if(cs.action==='knock'){
          const beat=cs.elapsed>.79?2:cs.elapsed>.31?1:0;
          if(beat>(page.knocks||0)){page.knocks=beat;sfx('hoof')}
        }
      }
      // Legacy and childhood pages can lack a director entry. Hold a
      // local reverse angle instead of cutting away to a painted image.
      if(!cs)cs= page.coverage ??= cineShot(k)||{
        at:{x:P.x/T,y:P.y/T},yaw:page.pageIndex%2?-.62:.58,
        dist:ROOM.inside?3.1:3.75,pitch:ROOM.inside ? .48 : .27,y:1.03
      };
      return {...cs,id:'cine-'+(cs.key||k)+'/'+page.pageIndex,
        seek:!!cs.key&&!cs.action,gnd:!!cs.key,low:1,snap:CH.in||cs.snap?1:0};
    }
    if(sysCamT>performance.now())return {id:'sys',yaw:0,orbit:.45,dist:2.7,pitch:.08,y:1.1};
    {const shot=HUNT.cam();if(shot)return shot}
    if(!childActive()||!CH.live)return null;
    const b=childBeat();if(!b)return null;
    if(b.kind==='card'&&b.n===1&&!SET.calm&&!SET.reduceMotion){
      const t=clamp(CH.t/3.9,0,1),d=t*t*(3-2*t);
      return {id:'card1',yaw:.2*d,dist:9.8-2.4*d,pitch:.68-.18*d,y:1.3,
        at:{x:P.x/T,y:P.y/T-2.4*(1-d)}};
    }
    if(b.kind==='card')return {id:'card'+b.n,yaw:0,orbit:.2,dist:7.4,pitch:.5,y:1.3};
    if(b.sit&&CH.stepView&&!CH.game){
      if(P.moving||r3?.cam?.manualAt>CH.stepStart)CH.stepView=false;
      else return {id:'cottageArrival',at:{x:b.sit[0]+.35,y:b.sit[1]+.56},
        yaw:-.12,dist:3.65,pitch:.14,y:1.26,snap:1,gnd:1,low:1};
    }
    if(CH.game&&P.sit&&CH.elSit){const mx=(P.sit.x/T+CH.el.x)/2,my=P.sit.y/T,g=globalThis.__sc||[]; /* the two of them on the step, held in the upper half above the board */
      return {id:'stepTalk',at:{x:mx+(g[4]??0),y:my+(g[5]??0)},yaw:g[0]??.6,dist:g[1]??2.1,pitch:g[2]??.12,y:g[3]??.25,low:1}}
    if(CH.in&&document.getElementById('childGame')){const v=CH.game==='tea'&&ROOM.view();if(v)return {id:'teaPour',at:{x:v.x+4.15,y:v.y+5.02},yaw:.62,dist:1.7,pitch:.5,y:innerWidth>innerHeight?1.42:1.56,snap:1}; /* the pour is played on the bench itself: close on the two cups */const cs=cineShot('tea');if(cs)return {id:'teaIn',at:cs.at,yaw:cs.yaw,dist:cs.dist,pitch:cs.pitch,y:cs.y,low:1,snap:1}} /* the bench and the two of them, held in the upper half above the cups */
    if(CH.el&&document.getElementById('childGame')){ /* a low two-shot of the child and Elias above the table sheet */
      const ex=CH.el.x,ey=CH.el.y,hx=P.x/T,hy=P.y/T;let px=-(ey-hy),pz=ex-hx;if(pz<0){px=-px;pz=-pz}
      return {id:'two',at:{x:(hx+ex)/2,y:(hy+ey)/2},yaw:Math.atan2(px,pz),dist:Math.hypot(ex-hx,ey-hy)*.9+3.9,pitch:.16,y:-.75};
    }
    if(b.hunter&&CH.hunter&&(CH.glance>0||CH.caught>0)){const h=CH.hunter,ya=Math.atan2(P.x-h.x,P.y-h.y);
      if(CH.caught>0)return {id:'caught',at:{x:h.x/T,y:h.y/T},yaw:ya+.035,dist:SET.calm||SET.reduceMotion?4.5:4.8-1.25*h.seize,pitch:-.06,y:4.45,snap:1,low:1,seek:1,gnd:1}; /* over him and up at it, from whichever side is clear */
      if(CH.glanceH&&h.testing)return {id:'secondHand',at:{x:h.x/T,y:h.y/T},yaw:ya-.38,dist:5.6,pitch:.04,y:2.65,low:1,gnd:1,snap:1};
      if(CH.glanceH)return {id:'glanceH',at:{x:h.x/T,y:h.y/T},yaw:ya+.3,dist:4.3,pitch:-.08,y:3,low:1,gnd:1} /* it stands close to three times his height: frame it from its own feet, not his */;
      return {id:'glance',at:{x:h.x/T,y:h.y/T},yaw:ya+.42,dist:4.8,pitch:-.15,y:3.6,snap:1,low:1,gnd:1}}
    if(b.hunter)return CH.decoy?{id:'wide',dist:5.6,pitch:.36,y:1.2,k:.8}:{id:'chase',dist:3,pitch:.12,y:1.25,k:.8};
    if(b.drill)return {id:'drill',dist:2.9,pitch:.12,y:.85,k:.8};
    if(CH.flint){const m=CH.flint,fx=m.fx,fy=m.fy,sx=m.sx,sy=m.sy,sh=(f,p)=>Math.atan2(fx*f+sx*p,fy*f+sy*p),hx=m.hx,hy=m.hy;
      if(m.ph===0)return {id:'flintA',at:{x:hx+fx*.3,y:hy+fy*.3},yaw:sh(-.45,-.9),dist:2.7-Math.min(m.t,2.4)*.2,pitch:.12,y:.85};
      if(m.ph===1)return {id:'flintB',at:{x:hx+fx*.38,y:hy+fy*.38},yaw:sh(.12,-.99),dist:1.95,pitch:.1,y:.8};
      if(m.ph===2)return {id:'flintC',at:{x:hx+fx*.4,y:hy+fy*.4},yaw:sh(-.8,-.6),dist:3.5-m.t*.08,pitch:-.2,y:1.35,low:1};
      return {id:'flintD',at:{x:hx+fx*.6,y:hy+fy*.6},yaw:sh(-1,-.3),dist:4.4+m.t*.15,pitch:.16,y:1.7}}
    if(CH.mark){const m=CH.mark,fx=m.mp.fx,fy=m.mp.fy,sx=-fy,sy=fx,sh=(f,p)=>Math.atan2(fx*f+sx*p,fy*f+sy*p),hx=m.px/T,hy=m.py/T;
      if(m.ph===0)return {id:'markA',at:{x:hx+sx*.3,y:hy+sy*.3},yaw:sh(.97,-.22),dist:3.0-Math.min(m.t,2.5)*.22,pitch:.13,y:.75};
      if(m.ph===1)return {id:'markB',at:{x:hx+fx*.25+sx*.15,y:hy+fy*.25+sy*.15},yaw:sh(.5,-.9),dist:2.0-m.k*.4,pitch:.09,y:.95};
      if(m.ph===2)return {id:'markC',at:{x:hx+sx*.1,y:hy+sy*.1},yaw:sh(.8,-.6)+m.t*.05,dist:1.2,pitch:.08,y:1.05};
      return {id:'markD',at:{x:hx+sx*.15,y:hy+sy*.15},yaw:sh(.9,-.42),dist:1.7+m.t*.12,pitch:.1,y:.95}}
    if(CH.catch){const k=CH.catch,dx=Math.cos(k.a),dy=Math.sin(k.a),sh=(f,p)=>Math.atan2(dx*f-dy*p,dy*f+dx*p);
      /* three cuts: over the shoulder as the lid comes off, low in the grass for the pounce, close on the face and the jar */
      if(k.t<.88)return {id:'catchA',at:{x:(k.tx+dx*5)/T,y:(k.ty+dy*5)/T},yaw:sh(-.55,.85),dist:1.75-k.t*.25,pitch:.2,y:.5,low:1};
      if(k.t<2.38)return {id:'catchB',at:{x:k.x/T,y:k.y/T},yaw:sh(.7,-.72),dist:1.5-(k.t-.88)*.12,pitch:.1,y:.3,low:1};
      const o=Math.min(1,Math.max(0,(k.t-3.75)/.5))*(k.rel?1:0);
      return {id:'catchC',at:{x:(k.tx+dx*3)/T,y:(k.ty+dy*3)/T},yaw:sh(.86,.5)+(k.t-2.38)*.07,dist:1.28+o*.35,pitch:.04+o*.05,y:.86-o*.1}}
    if(b.kind==='seq')return {id:'seq',dist:3.5,pitch:.46,y:.6,k:.6};
    if(b.kind==='walk'||b.kind==='game')return {id:'walk',dist:3.9,pitch:.2,y:.85,k:.6};
    return null;
  },
  get hunt(){return started?HUNT.view():null},
  /* the storm of the first night, from the cedars to the cottage door */
  get storm(){const f=P.stats.lostForest;return !!(started&&f?.dawn?.road&&f.step<2&&!f.done&&onForestPath())},
  get child(){if(!started||!childActive())return null;const b=childBeat()||{};const c0=P.stats.lostForest.child,mp=(b.mare||c0.horse)&&!P.riding&&!b.asElias&&!CH.in?(c0.mareAt||MARE):null;return {frost:b.tracking||b.eastBank||b.leadHome,hareReply:CH.hareReply,hareHome:b.leadHome&&c0.said?.hare,hareTrail:b.tracking?b.pts:null,mare:mp?{x:mp[0],y:mp[1]}:null,kumo:b.ride?CH.el:!b.asElias&&!CH.in&&(b.mare||c0.horse)?{x:KUMO_RAIL[0],y:KUMO_RAIL[1]}:null,eliasMounted:!!b.ride,elias:CH.el,waveHome:b.mid==='mark'&&!CH.mark?CH.waveHome:0,eliasSit:!!CH.elSit,stepLesson:b.sit?b.game:null,asElias:!!b.asElias,rock:b.hunter&&!b.noBaby&&CH.hush>0?Math.sin(Math.PI*Math.min(1,CH.hush/(CH.earlyHush?.8:1.5))):0,kin:P.look.avatar,noBaby:!!b.noBaby&&!(b.cast&&CH.given===P.stats.lostForest.child.beat),tea:CH.in?(CH.game==='tea'?globalThis.__tea:CH.meal):null,dawn:!!b.graves,murk:!!b.asElias&&!b.graves,cast:CH.par?CH.par.filter(q=>!q.gone).map(q=>q.baby&&CH.given===P.stats.lostForest.child.beat?{...q,baby:0}:q):null,atStones:(b.graves||b.tracking)&&CH.atStones,shoreListen:CH.shoreListen,searching:!!b.graves,graves:b.graves?(P.stats.lostForest.child.i||0):P.stats.lostForest.child.beat>GRAVES_AT?3:0,scale:b.asElias?1.04:(CHILD_SCALE[b.age]||1),lantern:!!b.lantern&&!CH.in,indoors:!!CH.in,notches:b.asElias?0:P.stats.lostForest.child.beat<2?6:P.stats.lostForest.child.beat===2?(P.stats.lostForest.child.cut7?7:6):Math.min(12,b.age||7),flint:CH.flint?{ph:CH.flint.ph,t:CH.flint.t,hits:CH.flint.hits,n:CH.flint.n,st:CH.flint.st,ok:CH.flint.ok}:null,mark:CH.mark?{ph:CH.mark.ph,t:CH.mark.t,k:CH.mark.k,held:CH.mark.held}:null,jar:b.bugs?{n:CH.catch?CH.catch.keep:Math.min(1,P.stats.lostForest.child.i||0),rel:!!CH.catch?.rel,dur:CH.catch?.dur||0,bug:CH.catch?[CH.catch.x,CH.catch.y]:c0.i>=b.pts.length?null:(g=>g&&[g.x,g.y])(childGoalPx()),t:CH.catch?CH.catch.t:-1,listen:CH.listen||0,sing:CH.bugT||0,alert:CH.alert||0}:b.mid==='mark'&&!CH.mark&&!c0.cut7?carriedJar:null}},
  terrainProgress(value){BOOT.stage=value},
  get eclipseTerrain(){return !had||!!P.stats.lostForest?.campaign},
  storageLoot,
  remains, pickupFX, deposits, streetItems, opened,
  ballBlocked:(x,y)=>blocked(x,y,1,false),
  get streetPaused(){return paused || traveling || !started || P.dead;},
  get footBeat(){return WATCH.officers;},
  get trafficStop(){return !!WATCH.stop;},
  get lightWeather(){return SET.lightWeather||SET.saver||SET.reduceMotion;}, get gentle(){return SET.calm || SET.reduceMotion;}, get hitStop(){return hitStop;},
  get quillFlight(){return quillFlight?.floor===FLOOR&&time-quillFlight.at<.85?quillFlight:null;},
  streetHorn:model=>sfx(model==='taxi'?'honk1':'honk0'),
  interrupted, redLight, route: () => (MAP.guide ? { mark: MAP.guide, pts: MAP.route } : null), P, bots, fires, walls, clock, input, net, KIND, ambient, gateOpen, cacheOpen, FEST, shake: () => shakeNow, padLook: () => padLook, moveRaw: () => { const [kx, ky] = readKeys(); return [input.x + kx, input.y + ky]; },
  autoCam: () => SET.autocam && (stick.id !== null || padTilt > 0) && !ptrLocked(), // the camera follows a thumb or a controller, never a mouse
  get saver() { return !!SET.saver; }, camSens: () => (SET.sens || 100) / 100, viewDist: () => SET.view || 46, invY: () => !!SET.invY, lefty: () => !!SET.lefty, moveSide,
  plock: () => SET.plock !== false && !touchUI && started && !P.dead && !buildOn && !busyUi() && performance.now() - lastTouch > 900, look: () => P.look, cropStage: o => { const g = o.g || 0; return g < 0.05 ? 0 : g < 0.35 ? 1 : g < 1 ? 2 : 3; },
  get world() { return world; }, get FLOOR() { return FLOOR; }, get npcs() { return npcs; }, get enemies() { return enemies; }, get boss() { return boss; }, get pet() { return pet; }, get time() { return time; }, get started() { return started; }, get DPR() { return DPR; },
  get burstCine() { return !SET.reduceMotion && burstCine && { u: Math.min(1, burstCine.t / burstCine.dur), el: burstCine.el, col: burstCine.col }; },
  get puzzles() { return FLOOR === 1 ? PUZ.view() : null; },
  get wboss() { return FLOOR === 1 ? WB.view() : null; }, get wbOn() { return FLOOR === 1 && WB.fight; }, get heistVan() { return HEIST.van; }, get heistBags() { return HEIST.bags; }, get heistDrop() { return HEIST.drop; },
  get heli() { return WANTED.heli; }, get tags() { return TAGS.all(); }, get delivery(){return RELAY.preview;}, get street() { const a=STREET.people();return RELAY.people.length?a.concat(RELAY.people):a; }, get metro() { return METRO.all(); }, get kon() { return KON.view(); }, get sub() { return SUB.view(); }, get home() { return HOME.view(); }, get room() { return ROOM.view(); }, get dancing() { return ROOM.dancing; }, get rescue() { return RESCUE.view(); }, get grapple() { const k = P.pk; if (k && k.mode === 'zip') return { x: k.ax / T, y: k.ay / T, h: k.anchorH, on: 1, u: Math.min(1, k.t / k.dur) }; const a = curUse; return a && a.k === 'Grapple' ? { x: a.gt.ax / T, y: a.gt.ay / T, h: a.gt.anchorH, on: 0 } : null; }, get atms() { return MONEY.list(() => METRO.all()); }, get roadside() { const R = WORK.roadside(), Z = BRAWL.zones(), K = WRECK.spots(), O = LANF.list(), RQ = RMPG.spots(), GQ = GOLF.list(); if (sideAll.r !== R || sideAll.z !== Z || sideAll.k !== K || sideAll.o !== O || sideAll.rq !== RQ || sideAll.gq !== GQ) { sideAll.gq = GQ; sideAll.r = R; sideAll.z = Z; sideAll.k = K; sideAll.o = O; sideAll.rq = RQ; sideAll.list = R.concat(Z.map(z => ({ id: 'flag' + z.i, kind: 'flag', x: z.x / T, y: z.y / T, yaw: 0, z })), K, O, RQ, GQ); } return sideAll.list; }, get buses() { return BUS.view(); }, get busStops() { return BUS.stops; }, get onBus() { return BUS.riding || CAB.riding || MONO.riding; }, get mono() { return FLOOR === 1 ? MONO.view() : null; }, get fest() { return FLOOR === 1 ? LANF.view() : null; }, get wheel() { return FLOOR === 1 ? WHEEL.view() : null; }, get balloon() { return FLOOR === 1 ? BALLOON.view() : null; }, get fallen() { return FLOOR === 1 ? STARS.view() : null; }, get cab() { return CAB.view(); }, get cash() { return MONEY.drops; }, get gear() { const o = KON.own(); return { ...(SHOP ? SHOP.gear() : {}), bag: o.bag || null, umbrella: !!(o.umbrella && clock.rain && !indoor && !KON.inside && !SUB.inside && !HOME.inside && !P.car && !P.riding && !P.pk && !P.swim) }; }, get gate() { const g = gateAt(); return g && { x: g.x / T, y: g.y / T, hot: !!raid || !!rift || !!(boss && cityFloor()) }; }, get cruisers() { return WANTED.cars; }, get pd() { return pdT > 0 ? Math.min(1, pdT / 0.2, (PD_LEN - pdT) / 0.12 + 0.3) : 0; }, get teles() { return teles; }, get orbs() { return orbs; }, get parts() { return parts; }, get slashes() { return slashes; }, get rings() { return rings; }, get waves() { return waves; }, get flames() { return flames; }, get bolts() { return bolts; }, get tracers() { return tracers; }, get arrows() { return arrows; }, get stuck() { return stuck; }, get casting() { return P.castT > 0; }, get tells() { return tells; }, get spikes() { return spikes; }, get bow() { return wepId() === 'bow' && (P.bowT > 0 || P.aimT > 0) ? { draw: P.bowT > 0 ? Math.min(1, P.bowT / (WEP.bow.draw + 0.5)) * 0.55 + (P.bowT > WEP.bow.draw ? Math.min(0.45, (P.bowT - WEP.bow.draw) * 0.7) : 0) : 0 } : null; }, get extras() { return WORK.extras; }, get fauna() { return FAUNA.list; }, get cops() { return WANTED.cops; }, get race() { return RACE.state(); }, get tuneShop() { return FLOOR === 1 ? TUNE.where() : null; }, get washSpot() { return FLOOR === 1 ? WASH.where() : null; }, get washJob() { return WASH.job; }, get tuning() { return TUNE.open; }, get sight() { return SIGHT.k > 0.01 ? SIGHT : null; }, get drafts() { return FLOOR === 1 ? SHARDS.drafts() : []; }, get waypoints() { return FLOOR === 1 ? WP.all() : []; }, get ramps() { return FLOOR === 1 ? STUNT.all() : []; }, get chests() { return FLOOR === 1 ? CHESTS.all(P.x / T, P.y / T, 64) : []; }, get seelies() { return FLOOR === 1 ? CHESTS.seelies() : []; }, get chestOpen() { return P.stats.chestOpen; }, get ttOrbs() { return TTR.orbs(); }, get ttSites() { return FLOOR === 1 ? TTR.all() : []; }, rampRise: (x, y) => STUNT.rise(x, y), get warp() { return warpAt && time - warpAt < 1.4 ? time - warpAt : -1; }, get carSmoke() { const out = []; { const v = HEIST.van; if (v && v.hp < 60) out.push({ x: v.x + Math.sin(v.a) * 0.95, y: v.y + Math.cos(v.a) * 0.95, k: clamp((60 - v.hp) / 50, 0, 1), fire: v.down }); } const c = P.car; if (c && !c.loan && (c.hp ?? 100) < 55) out.push({ x: P.x / T + Math.sin(c.a) * 0.95, y: P.y / T + Math.cos(c.a) * 0.95, k: clamp((55 - c.hp) / 40, 0, 1), fire: c.hp < 10 });
    for (const w of wrecks) if (w.t > 0) out.push({ x: w.x / T, y: w.y / T, k: 1, fire: w.t > 30, wreck: Math.min(1, w.t / 12) }); return out; }, get photoPose() { return photoOn ? phPose : (LIFE.cooking || LIFE.eating) ? 'talk' : ''; }, get swim() { return !!P.swim; }, get fireworks() { const C = FLOOR === 1 && world.town && world.town.city; if (!C || !clock.night || clock.rain || indoor || clock.t < 0.66) return null; const x = (C.si + 0.5) * T, y = (C.sj + 0.5) * T; return Math.hypot(P.x - x, P.y - y) < 140 * T ? { x, y } : null; },
  fwSound: (k, x, z) => { const d = Math.hypot(x * T - P.x, z * T - P.y) / T; setTimeout(() => sfx(k === 'boom' ? (d < 58 ? 'fwBoom' : 'fwFar') : 'fwLaunch'), Math.min(2500, d * 22)); if (k === 'boom' && !(P.stats.fwSeen === clock.day)) { P.stats.fwSeen = clock.day; P.stats.fireworks = (P.stats.fireworks || 0) + 1; toast('Fireworks over Aozora! Drag the view upward to watch.', 3400); } }, get ice() { return ice; }, shardsNear: (x, y, r) => SHARDS.visible(x, y, r), auraOf: e => ELEM.aura(e), shieldOf: e => e.shield ? { el: e.shield.el, k: e.shield.hp / e.shield.max, f: e.shield.flash || 0 } : null, get stars() { return WANTED.stars; }, get impacts() { return impacts; }, get critters() { return critters; },
  eVar, get thugs() { return BRAWL.view(); }, get workout() { return P.workout; }, get glider() { return GLD.on; }, get fishing(){return fishing;}, get board() { return SKATE.view(); }, get cut() { return !SET.reduceMotion && CUTS && CUTS.view(); }, get cinePage() { return cine ? (cine.margin ? 9 : cine.i) : -1; }, get fightMarks() { return BRAWL.marks(); }, get ribbons() { return ribbons; }, get ghosts() { return ghosts; }, get rooms() { return rooms; },
  get measureScene(){return this.registerScene&&cine.q.id==='s6'&&cine.st},
  get registerScene(){return !SET.reduceMotion&&P.stats.lostForest?.college&&cine?.q?.ch<=7&&FLOOR===1&&!G3.indoor},
  get trial() { return trial; }, get indoor() { return indoor || KON.inside || SUB.inside || HOME.inside || ROOM.inside; }, get talkNpc() { return talkNpc; }, get cine() { if (SET.reduceMotion) return null; return (cine && cine.n) || (BOND && BOND.focus) || null; }, get target() { const t = P.target; return t && !t.dead && !P.dead ? t : null; },
  get building(){return buildOn && !P.dead;},
  get build() {
    if(!this.building)return null;
    const ok=buildOk();
    if(kitPlan)kitHint(ok);
    return {t:ok || buildTile(),ok,piece:kitPlan || buildPiece};
  } };
// the boot screen: holds until the world is drawn and your hero has arrived, so nothing pops in behind the title
const BOOT = { t0: performance.now(), stage: 0, shown: 0, done: false, frames: 0 };
{ const scene = $('#boot').dataset.scene;
  const tips = scene === 'forest' ? ['Drag on the right to look around the forest.', 'Double-tap the right side to look ahead.']
    : scene === 'ward' ? ['Your birthday can wait. Choose when to move on in the story.', 'Drag on the right to look around Arlen Ward.']
    : scene === 'academy' ? ['Look in your journal to follow your field assignments.', 'Green map borders protect you from roaming monsters.']
    : ['Green map borders protect you from roaming monsters.', 'Phone → Relay brings a free sedan to a road near you.', 'Stop inside a striped repair bay to fix your car.', 'Map → Coast shows eight new beacons. Look for a cache at each stop.', 'Pink dots on the map trace your footsteps.', 'Your phone shows the next two changes in weather.', 'Light a fire before dark: the cold bites at night.', 'Hold the sword button to keep swinging.', 'Locals with a ! over their heads have work for you.', 'Drag on the right side of the screen to look around.', 'Double-tap the right side to swing the view behind you.', 'Berries, fish and cooked meat keep your food up.', 'Ring the town bell when a storm is coming.'];
  $('#bootTip').textContent = tips[(Math.random() * tips.length) | 0]; }
$('#slowHero').onclick = () => { BOOT.skip = true; };
function bootTick() {
  if (BOOT.done) return; const el = $('#boot'), el2 = $('#bootFill'), msg = $('#bootMsg'), t = (performance.now() - BOOT.t0) / 1000;
  const bar = el2.parentElement;
  const hero = r3?.heroReady?.();
  if (hero) BOOT.frames++;
  const lp = Math.max(0,Math.min(1,r3?.loadP?.() || 0));
  if (r3 && !hero && t > 20) $('#slowHero').hidden = false;
  if (hero || BOOT.skip) $('#slowHero').hidden = true;
  const ready = !!r3 && (BOOT.frames >= 3 || BOOT.skip);
  // Milestones, not a byte count. Never start play without a renderer.
  const goal = ready ? 100 : !r3 ? 20 + Math.round(BOOT.stage*24) : hero ? 94 : 45 + Math.round(40*lp);
  const prologue=el.dataset.scene !== 'coast';
  const terrain=BOOT.stage<.65?'Raising the terrain':'Setting the stones';
  const m=ready?'Ready to explore':!r3&&BOOT.stage?terrain:!r3?(prologue?'Preparing Eclipse':'Preparing the islands'):
    hero?(prologue?'Lighting the road':'Lighting the coast'):lp===1?'Preparing light and shadow':'Loading your hero';
  if (msg.textContent !== m) msg.textContent = m;
  if (goal > BOOT.shown) {
    BOOT.shown=goal; el2.style.width=goal+'%';
    bar.setAttribute('aria-valuenow',String(goal)); $('#bootPct').textContent=goal+'%';
  }
  if (ready) {
    BOOT.done = true;
    setTimeout(() => { el.classList.add('out'); beginJourney(); }, 260);
    return;
  }
  requestAnimationFrame(bootTick);
}
requestAnimationFrame(bootTick);
// The page watches this stage separately from loading gameplay modules.
export const rendererReady = import('./r3d/world3d.js').then(m => m.createR3D(G3)).then(r => {
  r3 = r;
  window.__r3 = r;
  document.body.classList.add('r3d');
}).catch(error => {
  BOOT.done = true;
  throw error;
});

/* ---------- loop: fixed 60 Hz steps ---------- */
const simulation = fixedSteps(step => {
  if (hitStop > 0) {
    hitStop -= step;
    time += step * .2;
  } else update(step);
});
let last = performance.now();
let qualityDirty = false, coveredSince = 0, storyWarmAt = 0;
let lost = false, miniAt = 0, mapAt = 0;
function releaseControls() {
  for (const stop of heldControls) stop();
  cancelStance();
  SIGHT.swallow = false;
  for (const key of Object.keys(keys)) delete keys[key];
  resetPedals();
  triggerGas = triggerBrake = 0;
  for (const code of PAD_KEYS) padDown[code] = false;
  setSprint(false);
  holdAtk = mouseAtk = false;
  painting = SIGHT.held = false;
  if (SIGHT.latched) latchSight(false);
  stick.id = paintId = aimC = bTap = null;
  stick.tilt = input.x = input.y = 0;
  taps.clear();
  pad.classList.remove('on', 'dir', 'run');
  padKey = '';
  document.querySelectorAll('#btns .down').forEach(b => b.classList.remove('down'));
  r3?.resetInput();
}
function resetTiming() { last = performance.now(); simulation.reset(); }
addEventListener('blur', releaseControls);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) releaseControls();
  resetTiming();
});
const recovery = document.createElement('div');
recovery.id = 'recovery';
recovery.hidden = true;
recovery.innerHTML = '<span role="status"></span><button type="button">Reload game</button>';
recovery.lastChild.onclick = () => location.reload();
document.body.append(recovery);
function suspendSaves(message){
  saveSuspended=saveWarning=true;
  recovery.firstChild.textContent=message;
  recovery.hidden=false;
}
if(saveSuspended)suspendSaves('Could not read your save. Saving is paused to protect your progress.');
window.addEventListener('storage',event=>{
  if(event.storageArea===localStorage&&(event.key===SAVE_KEY||event.key===null))
    suspendSaves('This slot changed in another tab. Reload before continuing.');
});
document.addEventListener('webglcontextlost', e => {
  if (e.target.id !== 'gl') return;
  e.preventDefault();
  lost = true;
  releaseControls();
  save(true);
  if(!saveSuspended)recovery.firstChild.textContent = 'Restoring graphics…';
  recovery.hidden = false;
}, true);
document.addEventListener('webglcontextrestored', e => {
  if (e.target.id !== 'gl') return;
  lost = false;
  qualityDirty = true;
  if(!saveSuspended)recovery.hidden=true;
  resetTiming();
}, true);
window.render_game_to_text = () => JSON.stringify({ started, paused, lost, failures, restarts, floor: FLOOR,
  forest:P.stats.lostForest,safeZone:warded(),cityTraffic:r3?.streetReport?.(),trafficStop:WATCH.stop,relay:RELAY.status(),travelMode: mobility(), weather: clock.front?.kind, rain:clock.intensity, phone:phoneOpen(), map:$('#map').classList.contains('open'), coordinates: 'world pixels, right and down positive', x: P.x, y: P.y, hp: P.hp, clock: clock.t, input,
  driving: P.car ? { speed:P.car.v, heading:P.car.a, cruise:P.car.cruise||0, proximity:P.car.proximity||0, trip:P.car.trip||0, steering:P.car.steer, pedals:drivePad } : null,
  guidance: MAP.guide ? { kind:MAP.guide.quest ? 'quest':'pin', metres:MAP.route ? mapMetres(routeLen(MAP.route)) : null } : null });
let animationId, lastCallback = performance.now(), restarts = 0;
function loop(now) {
  if (failures >= 3) return;
  lastCallback = performance.now();
  animationId = requestAnimationFrame(loop);
  // The GPU can stop responding before the browser delivers webglcontextlost.
  if (lost || document.hidden || r3?.renderer.getContext().isContextLost()) return;
  try {
    if (SET.saver && now - last < 1000 / 30 - 1) return;
    runFrame(now);
    failures = 0;
  } catch (error) {
    console.error('Game frame failed', error);
    resetTiming();
    if (++failures >= 3) {
      suspendSaves('Game interrupted. Reload to return to your last save.');
    }
  }
}
let nextDeparturePrep = 0, preparedDoor = null;
function runFrame(now) {
  if (chronicleActive) return;
  const frameStart = performance.now();
  if ((paused || P.dead || !P.car) && pedalPointers.size) resetPedals();
  if (started && !keeperOpen && P.stats.lostForest?.line==null) pollPad();
  if (ptrLocked() && (!started || P.dead || buildOn || busyUi())) document.exitPointerLock(); // a menu (which pauses the game) needs the cursor back
  const frame = clamp((now - last) / 1000, 0, 0.25); last = now;
  if (burstCine && started && !paused) { burstTick(frame); time += frame * 0.05; }
  else if (started && !paused && !traveling) {
    const elapsed = slow > 0 ? Math.min(frame, slow) : 0;
    slow -= elapsed;
    simulation.advance(frame - elapsed * .65);
    hud(frame); PARTY.hud($('#heroes'), true, frame); mapRoute(frame); gpsTick(frame);
    if(inForestChapter()&&!paused){
      if(onForestPath()&&!ROOM.inside)keepToForest();
      if(P.stats.lostForest.step===3||P.stats.lostForest.step===7)forestTick();
    }
    if (now >= miniAt) { drawMini(); miniAt = now + (SET.saver ? 65 : 32); }
  } else { time += frame; net.tick(frame); }
  cineTick(frame); CUTS.tick(frame); if (started && paused && (phoneOpen() || cine)) riftQTick(frame);
  // Menus already pause simulation. Keep network, controller and phone callbacks
  // alive, but don't render a hidden world or continuously rebuild map pins.
  // Illustrated pages cover the whole screen. Submit one preparation frame
  // and one for deferred scenery, then let the GPU sleep until the page closes.
  if(started&&paused&&!qualityDirty&&document.querySelector('#forestScene.openingPlate[open]')){
    if(storyWarmAt>now)return;
    storyWarmAt=storyWarmAt?Infinity:now+600;
  }else storyWarmAt=0;
  const atlas = $('#map').classList.contains('open');
  // In-person visits keep rendering while simulation and quest timers pause.
  const covered = !document.body.classList.contains('cineLive') && ((keeperOpen && !G3.visitPanel) || atlas || $('#journal').classList.contains('open') || phoneOpen() || $('#bag').classList.contains('open'));
  if (qualityDirty || !started || !paused || !covered) {
    coveredSince = 0;
    draw();
    qualityDirty = false;
  } else if (!coveredSince) coveredSince = now;
  else if (now - coveredSince >= 1200) {
    // Keep quick toggles cheap. A longer visit can return the offscreen
    // effects buffers without disturbing the displayed frame or the menu.
    r3?.suspendEffects();
    if (!atlas) releaseFog();
    coveredSince = Infinity;
  }
  // At a stop or on foot there is no reliable heading. Use only spare
  // frame time to cover a six-tile margin for turns and pulling away.
  // Dialogue and cutscenes still draw the world behind them. Use their
  // spare time too, but never rebuild an atlas under a menu or in the background.
  const staging=paused && (talkNpc || cine || CUTS.on);
  if (started && (!paused || staging) && !covered && !traveling && !warpTarget && !SET.saver &&
      !P.dead && (!P.car || Math.abs(P.car.v)<40) && MAP.baseW===world && MAP.base) {
    // A building visit has its own door object. Warm the visible street
    // before its outer margin. Never wait for an unrelated sign cooldown
    // or put two atlas uploads on one frame.
    const door=ROOM.inside?ROOM.out:HOME.inside?HOME.out:null;
    const elapsed=performance.now()-frameStart;
    if(door && door!==preparedDoor){
      if(elapsed<13 && !MAP.base.prepareOne(door.x/T,door.y/T,20,20))preparedDoor=door;
    }else if(now>=nextDeparturePrep && elapsed<(staging ? 26 : 18)){
      const origin=door||P;
      const prepared=MAP.base.prepareOne(origin.x/T,origin.y/T,26,26) || r3?.stageCitySign?.();
      nextDeparturePrep=now+(prepared ? 80 : 350);
    }
  }
  if (atlas && now >= mapAt) {
    drawBigMap(); mapAt = now + (MAP.ptr.size ? 32 : 125);
  }
}
animationId = requestAnimationFrame(loop);
// Recover a dropped animation callback without reloading the document,
// duplicating the simulation or replaying several seconds of held throttle.
setInterval(() => {
  if (document.hidden || lost || failures >= 3 || performance.now()-lastCallback < 2500) return;
  cancelAnimationFrame(animationId);
  releaseControls();
  resetTiming();
  lastCallback = performance.now();
  restarts++;
  animationId = requestAnimationFrame(loop);
}, 1500);
$('#civic').addEventListener('click', e => CIVIC.click(e));
addEventListener('keydown', e => { if (e.code === 'Escape' && CIVIC.open) CIVIC.close(); });
// The helipads, courts, stations, yards and the rest are set down after the island has grown, so whatever grew on the
// spot is cleared: no bush through a helipad, no pine in the middle of a basketball court, no grass tufts through tarmac.
let sitesFor = null;
function clearSites() { if (sitesFor === world) return; sitesFor = world; if (FLOOR !== 1 || !world.grid) return; const bare = world.bare ||= new Uint8Array(N * N); let n = 0;
  const wipe = (tx, ty, r) => { if (!Number.isFinite(tx) || !Number.isFinite(ty)) return; const c = Math.ceil(r); for (let j = Math.max(0, (ty | 0) - c); j <= Math.min(N - 1, (ty | 0) + c); j++) for (let i = Math.max(0, (tx | 0) - c); i <= Math.min(N - 1, (tx | 0) + c); i++) { if (Math.hypot(i + 0.5 - tx, j + 0.5 - ty) > r + 0.5) continue; bare[j * N + i] = 1;
    for (const o of world.grid[j * N + i]) if ((o.type === 'tree' || o.type === 'rock' || o.type === 'bush') && !o.gone && !o.street && Math.hypot(o.x / T - tx, o.y / T - ty) < r) { o.gone = true; o.solid = false; o.cleared = true; n++; } } };
  const each = (f) => { try { f(); } catch (e) { console.warn('clearSites', e); } };
  each(() => { for (const q of WORK.roadside()) { const r = { pad: 4.6, dz: 4.6, scrap: 4.6, hoop: 6, gas: 5, cam: 1.3, sign: 1.2 }[q.kind]; if (r) wipe(q.x, q.kind === 'hoop' ? q.y + 2 : q.y, r); if (q.kind === 'gas') {
      wipe(q.px,q.py,3);
      // Keep the former pull-off clear for returning drivers and parked cars.
      if(q.px!==q.oldPx || q.py!==q.oldPy)wipe(q.oldPx,q.oldPy,3);
    }
  } });
  each(() => { for (const q of MONO.stations()) wipe(q.x, q.y, 3.4); }); each(() => { for (const q of METRO.all()) wipe(q.x, q.y, 2.2); }); each(() => { for (const q of BUS.stops) wipe(q.x, q.z, 1.6); });
  each(() => { for (const q of BUS.stops) for (const o of world.objects) if ((o.type === 'lamppost' || o.type === 'furn' || (o.type === 'tree' && o.street)) && !o.gone && Math.hypot(o.x / T - q.x, o.y / T - q.z) < 1.9) { o.gone = true; o.solid = false; o.cleared = true; n++; } }); /* no lamp post through the shelter roof */
  each(() => { for (const q of BUS.stops) for (const o of world.objects) { if (o.type !== 'car' || o.gone || o.mine || Math.hypot(o.x / T - q.x, o.y / T - q.z) > 3.4) continue; o.gone = true; n++; /* nobody parks across a bus stop */
    for (const k of world.objects) if (k.type === 'block' && k.car && !k.gone && Math.hypot(k.x - o.x, k.y - o.y) < 1.1 * T) { k.gone = true; k.solid = false; } } });
  each(() => { const b = BALLOON.view(); if (b && b.pad) wipe(b.pad.x, b.pad.y, 3.8); }); each(() => { const g = GOLF.view(); if (g) wipe(g.x, g.y, 4); }); each(() => { const w = WHEEL.view(); if (w) wipe(w.x, w.y, 6); });
  each(() => { for (const q of WP.all()) wipe(q.x, q.y, 1.8); }); each(() => { for (const q of STUNT.all()) wipe(q.x, q.y, 2.4); }); each(() => { const t = TUNE.where(); if (t) wipe(t.x, t.y, 3); });
  each(() => { if (WB.site) wipe(WB.site.x / T, WB.site.y / T, 6); }); each(() => { for (const a of MONEY.list(() => METRO.all())) wipe(a.x, a.y, 1.2); });
  each(() => {
    siteHit = siteIndex(BUS.stops, MONEY.list(() => METRO.all()), WORK.roadside());
    siteWorld = world;
  });
  each(()=>{
    streetCells=streetFinds(world,T,N,(x,y)=>!blocked(x,y,5));
    trailCells=trailFinds(streetCells,T,(x,y)=>walkable(x,y)&&!blocked(x,y,5));
    cellKey=-1; streetWorld=world;
  });
  world.sitesCleared = n; }
clearSites();
window.__game = { greatSpawn, get hunt(){return HUNT}, get room(){return ROOM}, blk:(x,y)=>blocked(x*T,y*T,6), tile:(x,y)=>world.tileAt(x*T,y*T), recentre:()=>camRecentre(), set studio(v){STUDIO=v;const h=v?.hero;if(h){const a=Math.atan2(h.to[1]-h.y,h.to[0]-h.x);Object.assign(P,{x:h.x*T,y:h.y*T,vx:0,vy:0,angle:a,face:faceAngle(a)});if(h.age)P.stats.lostForest.age=h.age;if(h.age<12){WS().cur='fist';P.wep='fist'}if(h.step!=null)P.stats.lostForest.step=h.step;delete P.stats.lostForest.line}}, get studio(){return STUDIO}, RELAY, chat, showForest, systemWindow, childDbg: () => childActive() ? { jt: CH.catch ? CH.catch.t : -1, i: P.stats.lostForest.child.i || 0, beat: P.stats.lostForest.child.beat, kind: childBeat()?.kind, goal: childGoalPx(), ready: childReady(), el: CH.el, hunter: CH.hunter && { x: CH.hunter.x, y: CH.hunter.y, hv: CH.hv, psp: CH.psp, cry: CH.cry, decoy: !!CH.decoy, mv: P.moving } } : null, get CV() { return CV; }, get EMPIRE() { return EMPIRE; }, get STYLE() { return STYLE; }, get HOOPS() { return HOOPS; }, get MONO() { return MONO; }, get GUIDE() { return GUIDE; }, get WRECK() { return WRECK; }, get FEST() { return LANF; }, get RAMP() { return RMPG; }, get WHEEL() { return WHEEL; }, get GOLF() { return GOLF; }, get BALLOON() { return BALLOON; }, get STARS() { return STARS; }, get skyD() { return skyD; }, phone: v => { openPhone(); phoneView(v); }, nearWalker, GLD, get SHOP() { return SHOP; }, enterCar: c => enterCar(c), drivePad, get HP() { return HP; }, get SHIFT() { return SHIFT; }, get TX() { return TX; }, get BOND() { return BOND; }, get SKATE() { return SKATE; }, get CUTS() { return CUTS; }, get SK() { return SK; }, RESCUE, ROOM, HOME, get LIFE() { return LIFE; }, get BRAWL() { return BRAWL; }, SUB, FEED, CAB, BUS, MONEY, KON, STK, METRO, gateAt, inCityPx, EATS, BEAT, SPIRE, TAGS, STREET, beatClock, hurt, WB, PUZ, CHESTS_PUZ: () => CHESTS.puzzles(), burstSlow: k => { burstSpeed = k; }, G3, RELIC, HEIST, WP, warpTo, WISH, STUNT, CHESTS, TTR, blocked, solidTile, carHurt, TUNE, lendCar, garageGo, roadSpot, get fireEvt() { return fireEvt; }, startFire: () => { fireT = 0; }, envHit, SHARDS, get strikes() { return strikes; }, giveShield, get ice() { return ice; }, radioNow, nextStation, PARTY, RACE, ELEM, damage, SOC, WORK, FAUNA, CIVIC, WANTED, PK, jump, gpsPlaces, riftQueue, giveWep, equip, WS, shoot, get tracers() { return tracers; }, get arrows() { return arrows; }, get stuck() { return stuck; }, get casting() { return P.castT > 0; }, get tells() { return tells; }, get spikes() { return spikes; }, get bow() { return wepId() === 'bow' && (P.bowT > 0 || P.aimT > 0) ? { draw: P.bowT > 0 ? Math.min(1, P.bowT / (WEP.bow.draw + 0.5)) * 0.55 + (P.bowT > WEP.bow.draw ? Math.min(0.45, (P.bowT - WEP.bow.draw) * 0.7) : 0) : 0 } : null; }, spawnAt: (k, dx, dy) => { const e = mkEnemy(k, P.x + dx, P.y + dy, true); e.fromBoss = true; enemies.push(e); return e.hp; }, get cineS() { return cine && { q: cine.q.id, st: cine.st }; }, get paused() { return paused; }, talkQ: () => talkNpc && [talkNpc.id, npcState(talkNpc), (npcQuest(talkNpc) || {}).id], get rift() { return rift; }, get enemiesL() { return enemies; }, map: { view: MAP.view, mark: (x, y) => { setMark(x == null ? null : { x, y }); mapRoute(1); }, get route() { return MAP.route; }, base: () => mapBase(), pins: () => mapPins() }, openJournal, closeJournal, jlog, get buildWhy() { return buildWhy; }, questTarget, openTalk, openJobs, bounty, startRun, get run() { return run; }, P, npcs: () => npcs, startDuel, get duel() { return duel; }, startRaid, get raid() { return raid; }, clock, view: () => ({ x: viewO.x, y: viewO.y, S }), mkPiece, get indoor() { return indoor || KON.inside || SUB.inside || HOME.inside || ROOM.inside; }, get world() { return world; }, get FLOOR() { return FLOOR; }, travel, waves: () => waves, flames: () => flames, get fires() { return fires; }, bots, ARTS, orbs: () => orbs, enemies: () => enemies, summonBoss, mkEnemy, push: e => enemies.push(e), get boss() { return boss; }, gainXP, craft, use, useArt, banner };
