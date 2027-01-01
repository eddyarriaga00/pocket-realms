import {makeScore,orchestral} from './eclipse/score.js';
let orchestra;
function syncScore(){
  orchestra?.select(muted||!vol.music||RAD?null:mood);
}
/* PocketRealms: sound. Outside the orchestral cues, music and the bright little chimes are synthesised with WebAudio; impacts, footsteps, doors,
   pages and creatures are short CC0 recordings in sounds/, with the synth as their fallback.
   iOS only allows audio after a touch, so unlock() runs on the first tap. The score follows the time of day, board and combat
   and is scheduled a little ahead of time so it never stutters. */

let ctx = null, master, speech, sfxBus, musBus, noiseBuf, muted = false;
try { muted = localStorage.getItem('pocketrealms.muted') === '1'; } catch {}
const vol = (() => { try { return { sfx: 1, music: 1, ...JSON.parse(localStorage.getItem('pocketrealms.volume') || '{}') }; } catch { return { sfx: 1, music: 1 }; } })();
const last = {};

// A device preference, never part of a save. Master Sound still silences everything.
export const DIALOGUE = [['both', 'Both'], ['text', 'Subtitles only'], ['voice', 'Voices only']];
const dialogueModes = DIALOGUE.map(([mode]) => mode);
let dialogue = 'both';
try { const saved = localStorage.getItem('pocketrealms.dialogue'); if (dialogueModes.includes(saved)) dialogue = saved; } catch {}
const speechVolume = () => dialogue === 'text' ? 0 : vol.sfx;
// Spoken words are only cleared while voices can actually be heard.
function syncDialogue() {
  const classes = globalThis.document?.body?.classList;
  classes?.toggle?.('voicesOnly', dialogue === 'voice' && !muted && vol.sfx > 0);
  classes?.toggle?.('dialogueMuted', dialogue !== 'text' && muted);
  classes?.toggle?.('dialogueQuiet', dialogue !== 'text' && !muted && !vol.sfx);
}
syncDialogue();
export const getDialogue = () => dialogue;
export function setDialogue(mode) {
  if (!dialogueModes.includes(mode)) return;
  dialogue = mode;
  try { localStorage.setItem('pocketrealms.dialogue', mode); } catch {}
  if (speech) speech.bus.gain.setTargetAtTime(speechVolume(), ctx.currentTime, .02);
  if (mode === 'text') hushBabble();
  syncDialogue();
}

export function unlock() {
  let woke;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    // slow motion dulls the whole mix (as in Pocket Basketball): everything passes one low-pass that is normally wide open
    dull = ctx.createBiquadFilter(); dull.type = 'lowpass'; dull.frequency.value = 20000; dull.Q.value = 0.3; dull.connect(master);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(dull);
    sfxBus = ctx.createGain(); sfxBus.gain.value = 0.55 * vol.sfx; sfxBus.connect(comp);
    // a room made in code (as in Zit Happens and Pocket Football): decaying noise as the reverb's impulse, no audio file.
    // Sounds send a little of themselves to it outdoors and much more inside a building or down in the subway
    try { const len = Math.floor(ctx.sampleRate * 1.7), imp = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const q = imp.getChannelData(c); for (let i = 0; i < len; i++) q[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const verb = ctx.createConvolver(); verb.buffer = imp; const back = ctx.createGain(); back.gain.value = 0.8; verb.connect(back); back.connect(comp);
      room = ctx.createGain(); room.gain.value = 0.05; sfxBus.connect(room); room.connect(verb); } catch { room = null; }
    musBus = ctx.createGain(); musBus.gain.value = 0.22 * vol.music; musBus.connect(comp);
    // Speech skips the room, compressor and slow-motion filter. It follows the Effects slider.
    const voiceBus = ctx.createGain(); voiceBus.gain.value = speechVolume(); voiceBus.connect(master);
    speech = { ctx, bus: voiceBus };
    orchestra=makeScore(ctx,musBus);
    syncScore();
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // iOS: a silent buffer started inside the gesture wakes the context
    const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
  }
  if (ctx.state === 'suspended'||ctx.state==='interrupted') woke=ctx.resume().catch(()=>{});
  if(mood && !timer)timer=setInterval(schedule,60);
  loadBank();
  return woke;
}
export function setMuted(m) { muted = m; syncDialogue(); syncScore(); if(!m&&ctx&&!document.hidden)ctx.resume().catch(()=>{}); try { localStorage.setItem('pocketrealms.muted', m ? '1' : '0'); } catch {} if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05); }
export const isMuted = () => muted;
export const voiceOutput = () => !muted && speechVolume() > 0 ? speech : null;
let dull = null, room = null, dullOn = false, roomK = -1;
export function muffle(on) { if (!dull || on === dullOn) return; dullOn = on; dull.frequency.setTargetAtTime(on ? 750 : 20000, ctx.currentTime, on ? 0.06 : 0.18); }
export function space(k) { if (!room || k === roomK) return; roomK = k; room.gain.setTargetAtTime(k, ctx.currentTime, 0.25); } // how much room the sounds ring in: 0.05 open air, about 0.3 a hall
export const getVolume = k => vol[k];
export function setVolume(k, v) { // 0..1 for 'sfx' or 'music', kept between visits
  vol[k] = Math.max(0, Math.min(1, v)); try { localStorage.setItem('pocketrealms.volume', JSON.stringify(vol)); } catch {}
  if(k==='music')syncScore();
  if(k==='sfx'){syncDialogue();speech?.bus.gain.setTargetAtTime(speechVolume(),ctx.currentTime,.05);}
  if(k==='music' && RAD){
    RAD.out.gain.cancelScheduledValues(ctx.currentTime);
    RAD.out.gain.setTargetAtTime(.9*vol.music,ctx.currentTime,.05);
    return;
  }
  const bus = k === 'sfx' ? sfxBus : musBus; if (bus) bus.gain.setTargetAtTime((k === 'sfx' ? 0.55 : 0.22) * vol[k], ctx.currentTime, 0.05);
}
document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : (!muted && ctx.resume()); });

function tone({ type = 'square', f = 440, f2 = null, dur = 0.1, vol = 0.2, a = 0.004, at = 0, bus = null, slide = 'exp' }) {
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) slide === 'exp' ? o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur) : o.frequency.linearRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(bus || sfxBus); o.start(t); o.stop(t + dur + 0.02);
}
function noise({ dur = 0.1, vol = 0.2, f = 1200, f2 = null, q = 1, type = 'bandpass', at = 0, a = 0.003, bus = null }) {
  const t = ctx.currentTime + at, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f, t);
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl).connect(g).connect(bus || sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
const vary = (v, p = 0.08) => v * (1 + (Math.random() - 0.5) * 2 * p);

// a soft bell: a sine with two quiet overtones and a longer tail, for anything that should sound kind rather than sharp
const bell = (f, at = 0, vol = 0.07, dur = 0.32) => { tone({ type: 'sine', f, dur, vol, at }); tone({ type: 'sine', f: f * 2.01, dur: dur * 0.6, vol: vol * 0.3, at }); tone({ type: 'triangle', f: f * 3, dur: dur * 0.3, vol: vol * 0.12, at }); };
// One low chime on the left, two high on the right. Preserve the
// rhythm and pitch cues when the device downmixes to mono.
function archiveChime(right){
  const bus=ctx.createStereoPanner?.();
  if(bus){bus.pan.value=right ? .72 : -.72;bus.connect(sfxBus)}
  const f=right?523.25:293.66;
  for(const at of right?[0,.19]:[0]){
    tone({type:'sine',f,f2:f*.99,vol:.115,dur:.61,at,bus});
    tone({type:'triangle',f:f*2.01,vol:.034,dur:.24,at,bus});
  }
}
function lilyNote(f){
  for(const [h,vol] of [[1,.1],[2,.024],[3,.01]])
    tone({type:'sine',f:f*h*.985,f2:f*h,vol,a:.012,dur:.5});
}
// Menu and story touches: wood, parchment, latch, buckle and a little glass.
const wood=(f=210,vol=.04,at=0)=>{noise({at,f:f*4.2,f2:f*2.4,q:3,dur:.045,vol:vol*1.7});tone({at,type:'triangle',f,f2:f*.7,dur:.065,vol})};
const paper=(f,f2,dur,vol,at=0)=>noise({at,f,f2,dur,vol,q:.65,a:dur*.25});
const catchMetal=(f=2900,vol=.035,at=0)=>noise({at,f,f2:f*.72,q:7,dur:.035,vol,a:.001});
const glass=(f,at=0,vol=.018,dur=.5)=>{tone({type:'sine',f,dur,vol,a:.008,at});tone({type:'sine',f:f*2.76,dur:dur*.45,vol:vol*.22,a:.004,at})};
// Overlap tiny pours as the cup fills. The air above the tea resonates
// higher as it fills. No timers or sustained voice to strand on cancel.
const pours=[];
function makePour(){
  const rate=16000,buf=ctx.createBuffer(1,4800,rate);
  const a=buf.getChannelData(0),n=noiseBuf.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=n[i]*.065;
  for(let i=0;i<a.length-640;i+=44+Math.floor(Math.random()*168)){
    const w=(520+Math.random()*1450)*2*Math.PI/rate;
    let amp=.065+Math.random()*.21;
    for(let j=0;j<640;j++){
      a[i+j]+=amp*Math.sin(w*j*(1+.00028*j));
      amp*=.991;
    }
  }
  for(let i=0;i<a.length;i++)a[i]*=Math.sin(i*Math.PI/a.length);
  return buf;
}
// Hear the same object twice, first in the helper’s hand and later under
// pressure against the cellar door. Both cues share the normal effects bus.
function cellarItem(item,braced){
  switch(item){
    case 'pin':
      catchMetal(3290,.048);glass(1875,.018,.021,.21);
      if(braced)catchMetal(2050,.07,.083);
      break;
    case 'wedge':
      noise({f:990,f2:370,dur:.145,vol:.079,q:1.15});
      wood(243,.057,.057);
      if(braced)wood(136,.068,.15);
      break;
    case 'scarf':
      paper(1210,3370,.18,.066);
      paper(2730,630,.23,.073,.107);
      break;
    case 'mitten':
      paper(1370,445,.17,.072);
      wood(158,.028,.048);wood(158,.026,.245);
      break;
    default:return;
  }
  if(braced){
    noise({at:.09,f:360,f2:96,q:2.1,dur:.35,vol:.16});
    tone({at:.11,type:'sine',f:119,f2:73,a:.028,dur:.42,vol:.094});
  }
}
const SFX = {
  teaPour:level=>{
    const take=Math.floor(level*18)%3;
    play(pours[take]??=makePour(),.136,vary(.89+.36*level,.06));
  },
  cupDown:()=>{wood(204,.034);glass(1420,.009,.019,.22)},
  lanternRest:()=>{paper(370,140,.13,.065);glass(1280,.02,.009,.23)},
  lacePull:()=>{paper(1250,2650,.19,.042);paper(1070,590,.09,.027,.16)},
  cupTurn:()=>{paper(840,460,.21,.059);glass(1740,.15,.011,.14)},
  teaSpill:()=>{noise({f:590,f2:2700,q:.48,vol:.123,a:.035,dur:.28});wood(126,.035,.074)},
  menuTap:()=>wood(),
  menuBack:()=>{paper(2400,850,.11,.04);wood(150,.032,.045)},
  menuTab:()=>{paper(1900,3300,.075,.045);catchMetal(2300,.014,.05)},
  menuOpen:()=>{paper(1100,3000,.2,.05);wood(175,.032);glass(1174.66,.08,.009,.42)},
  menuPack:()=>{noise({f:430,f2:230,q:1.4,a:.02,dur:.13,vol:.07});catchMetal(2900,.045,.09);catchMetal(2200,.03,.13)},
  menuSlot:()=>{wood(128,.045);paper(1500,700,.1,.03,.035)},
  menuConfirm:()=>{catchMetal(3100,.05);wood(165,.05,.055);glass(587.33,.09,.026,.62);glass(880,.13,.013,.48)},
  menuWarn:()=>{wood(108,.052);wood(96,.042,.13)},
  menuWake:()=>{paper(600,1900,.5,.028);glass(196,.04,.035,1.3);glass(293.66,.2,.022,1.15)},
  choiceSeal:()=>{noise({f:520,f2:190,q:1,dur:.09,vol:.06});wood(132,.04,.012);glass(392,.07,.028,.8);glass(587.33,.11,.014,.65)},
  storyStep:()=>{catchMetal(2500,.03);wood(146,.042,.05)},
  bellLift:()=>{catchMetal(3400,.02);glass(783.99,.025,.038,.95);glass(1244.5,.05,.012,.6)},
  mareBreath:()=>{
    noise({f:810,f2:235,dur:.76,a:.13,q:.78,vol:.105});
    noise({f:312,f2:164,dur:.53,a:.098,q:1.8,vol:.116,at:.09});
  },
  // A child's closed-mouth hum. Two connected pitches with
  // faint nasal overtones and a breath at the break.
  charcoal:()=>{
    noise({dur:.137,vol:.042,f:vary(2850),f2:1420,q:1.15});
    noise({dur:.082,vol:.026,f:1680,f2:vary(3700),q:.74,at:.145});
  },
  railHum:()=>{
    const t=ctx.currentTime;
    for(const h of [1,2,3]){
      const voice=ctx.createOscillator(),env=ctx.createGain(),peak=.105/(h*h);
      voice.frequency.setValueAtTime(212*h,t);
      voice.frequency.linearRampToValueAtTime(221*h,t+.11);
      voice.frequency.linearRampToValueAtTime(218*h,t+.36);
      voice.frequency.linearRampToValueAtTime(261*h,t+.45);
      voice.frequency.linearRampToValueAtTime(256*h,t+.96);
      env.gain.setValueAtTime(0,t);
      env.gain.linearRampToValueAtTime(peak,t+.12);
      env.gain.linearRampToValueAtTime(peak*.39,t+.37);
      env.gain.linearRampToValueAtTime(peak*.9,t+.52);
      env.gain.linearRampToValueAtTime(0,t+.96);
      voice.connect(env).connect(sfxBus);
      voice.start(t);voice.stop(t+.97);
    }
    noise({f:1280,f2:480,dur:.29,a:.07,q:1,vol:.025,at:.81});
  },
  wolfBreath:()=>{
    noise({f:680,f2:148,dur:.34,vol:.09,q:2});
    tone({type:'triangle',f:96,f2:51,dur:.29,vol:.075});
    tone({type:'triangle',f:104,f2:62,dur:.32,vol:.055});
  },
  shadeDraw:()=>{
    noise({f:190,f2:1680,dur:.29,vol:.073,q:3});
    bell(886,.04,.045,.35);
    bell(873,.11,.035,.27);
  },
  mawCoil:()=>{
    noise({f:320,f2:1650,dur:.29,vol:.065});
    tone({type:'triangle',f:87,f2:192,dur:.24,vol:.055});
  },
  mawLand:()=>{
    noise({f:890,f2:140,dur:.14,vol:.068});
    tone({type:'sine',f:112,f2:38,dur:.17,vol:.095});
  },
  archiveLeft:()=>archiveChime(false),
  archiveRight:()=>archiveChime(true),
  archiveCatch:()=>{
    // Key teeth scrape the lock, followed by a detuned metal ring.
    noise({f:580,f2:2900,dur:.19,vol:.065});
    tone({at:.17,type:'sine',f:145,f2:36,dur:.42,vol:.13});
    bell(932,.18,.048,.64);
    bell(943,.19,.035,.56);
  },
  archiveStep:()=>{
    noise({f:420,f2:125,dur:.16,vol:.082});
    tone({type:'sine',f:92,f2:43,dur:.14,vol:.085});
  },
  strawHit:()=>{
    // Short fibres tearing, then the resonance of the timber under the wrap.
    noise({at:.082,f:3700,f2:770,dur:.112,vol:.067});
    tone({at:.096,f:vary(194),f2:85,dur:.13,vol:.085});
    noise({at:.126,f:530,f2:310,dur:.116,vol:.055});
  },
  // Lily's three notes, one for each morning cut.
  lilyNote1:()=>lilyNote(218),
  lilyNote2:()=>lilyNote(256),
  lilyNote3:()=>lilyNote(294),
  // strawHit without its swing lead: this one starts on the contact frame.
  postBite:()=>{
    noise({f:3700,f2:770,dur:.112,vol:.067});
    tone({at:.012,f:vary(194),f2:85,dur:.13,vol:.085});
    noise({at:.04,f:530,f2:310,dur:.116,vol:.055});
  },
  brassTurn:()=>{
    noise({f:1900,f2:720,dur:.18,vol:.037});
    bell(1246,.071,.036,.19);
    bell(1661,.315,.028,.29);
  },
  rind:()=>{
    noise({f:3100,f2:1450,dur:.17,vol:.059});
    noise({at:.09,f:4500,f2:2900,dur:.11,vol:.032});
  },
  season:()=>{
    for(const at of [0,.09,.21]){
      tone({at,f:370+at*520,f2:780+at*800,dur:.094,vol:.037});
      noise({at,f:1100,f2:520,dur:.14,vol:.041});
    }
    tone({at:.31,f:940,dur:.24,vol:.023});
  },
  crockery:()=>{
    for(const [at,f] of [[0,675],[.19,594]]){
      noise({at,f:730,f2:255,dur:.21,vol:.075});
      tone({at,f,vol:.041,dur:.36});
      tone({at,f:f*2.72,vol:.019,dur:.24});
    }
  },
  latch:()=>{
    noise({f:2600,f2:730,dur:.21,vol:.13});
    tone({f:291,f2:138,dur:.14,vol:.085,at:.11});
    noise({at:.16,f:640,f2:148,dur:.45,vol:.2});
  },
  cord:()=>{
    noise({f:1400,f2:380,dur:.27,vol:.076});
    tone({f:198,f2:293.66,a:.045,dur:.39,vol:.07});
    bell(587.33,.07,.038,.73);
  },
  pailDown:()=>{
    noise({f:380,f2:105,dur:.086,vol:.095});
    tone({type:'triangle',f:155,f2:89,dur:.115,vol:.048});
    tone({type:'sine',f:1142,f2:1088,at:.061,dur:.09,vol:.013});
  },
  raspWood:()=>noise({f:910,f2:2460,q:.73,a:.038,dur:.223,vol:.062}),
  chalkLine:()=>noise({f:1740,f2:3700,q:2.7,a:.071,dur:.48,vol:.043}),
  wardStone:()=>{
    noise({f:520,f2:173,dur:.11,vol:.024});
    tone({type:'sine',f:146,f2:147,a:.12,dur:1.45,vol:.064});
    tone({type:'sine',f:294,f2:291,a:.16,dur:1.06,vol:.033});
  },
  threadReply:()=>{noise({f:910,f2:250,dur:.14,vol:.045});tone({f:142,f2:196,a:.03,dur:.35,vol:.058})},
  shadowGrip:()=>{
    noise({f:720,f2:110,a:.036,dur:.52,vol:.12});
    tone({type:'sine',f:106,f2:47,dur:.62,vol:.105});
  },
  pearSplit:()=>{
    noise({f:4800,f2:760,dur:.105,vol:.10});
    tone({at:.04,type:'triangle',f:236,f2:94,dur:.135,vol:.083});
    noise({at:.046,f:740,f2:135,dur:.13,vol:.09});
  },
  threadCut:()=>{
    noise({f:900,f2:5100,a:.014,dur:.14,vol:.15});
    noise({at:.095,f:2200,f2:170,dur:.52,vol:.12});
    tone({at:.084,f:184,f2:42,dur:.35,vol:.11});
  },
  // Timber under load, then its release. Short tails stay on the normal
  // effects bus so mute and skip never leave a second sound track running.
  beamStrain:()=>{
    noise({f:173,f2:336,q:3,a:.21,dur:.91,vol:.087});
    noise({at:.21,f:620,f2:340,q:8,a:.14,dur:.51,vol:.044});
    wood(251,.039,.28);wood(168,.031,.358);wood(158,.039,.52);
  },
  kneeFall:()=>{
    noise({f:520,f2:145,dur:.29,vol:.14});
    tone({type:'sine',f:132,f2:61,dur:.28,vol:.084});
    catchMetal(3180,.049,.038);catchMetal(2040,.035,.112);
  },
  sealThud:()=>{
    tone({type:'sine',f:179,f2:49,dur:.69,vol:.115});
    noise({f:510,f2:150,q:.63,dur:.35,vol:.11});
    wood(129,.045,.09);
  },
  paneBreak:()=>{
    noise({f:3700,f2:1280,q:.73,dur:.35,vol:.113});
    glass(1979,.021,.031,.38);glass(2518,.056,.023,.27);
    for(const at of [.19,.254,.28,.43,.53])catchMetal(5100-at*3640,.062-at*.057,at);
  },
  roofShear:()=>{
    noise({f:1160,f2:203,q:.66,dur:.49,vol:.16});
    wood(308,.082);wood(220,.073,.051);wood(142,.084,.16);
    noise({at:.09,f:180,f2:77,q:2,a:.13,dur:.74,vol:.105});
  },
  roofLand:()=>{
    tone({type:'sine',f:124,f2:38,dur:.93,vol:.155});
    noise({f:397,f2:86,q:.61,dur:1.3,vol:.217});
    noise({at:.126,f:1900,f2:216,a:.096,dur:1.13,vol:.13});
    wood(174,.067,.11);wood(139,.05,.29);
  },
  slateRoll:()=>{
    noise({f:860,f2:173,dur:.57,vol:.073});
    for(const at of [0,.043,.181,.257,.509]){
      catchMetal(1670-at*753,.055-at*.065,at);
      wood(210-at*145,.032-at*.045,at);
    }
  },
  lastBreath:()=>{
    noise({f:1040,f2:165,a:.24,dur:1.45,vol:.083});
    noise({at:1.24,f:410,f2:80,dur:.34,vol:.12});
    tone({at:1.24,f:91,f2:39,dur:.88,vol:.094});
  },
  threadEcho:()=>{noise({f:780,f2:210,dur:.12,vol:.032});tone({f:138,f2:191,a:.04,dur:.42,vol:.042})},
  answerCord:()=>{
    SFX.cord();
    // A quieter pair, a fifth below the child's pluck.
    for(const at of [.55,.96]){
      noise({at,f:980,f2:270,dur:.16,vol:.047});
      tone({at,f:137,f2:196,a:.032,dur:.32,vol:.058});
      bell(392,at+.05,.031,.64);
    }
  },
  circuitRing: () => {
    for(const at of [0,.38]){
      noise({dur:.043,vol:.035,f:2900,f2:1300,q:1.5,at});
      bell(784,at,.072,.82);
      bell(2077,at,.017,.38);
    }
  },
  amberChime: () => bell(659.25,0,.115,.86),
  iceChime: () => bell(493.88,0,.115,.98),
  violetChime: () => bell(392,0,.115,1.15),
  deckLand: () => {
    tone({type:'triangle',f:215,f2:70,dur:.085,vol:.18});
    noise({f:1450,dur:.048,vol:.14});
    noise({f:2200,dur:.042,vol:.09,at:.039});
  },
  honk0: () => {for (const f of [330,415]) tone({type:'sawtooth',f,dur:.32,vol:.075,a:.02});},
  honk1: () => {for (const at of [0,.18]) tone({type:'square',f:442,dur:.14,vol:.09,at});},
  honk2: () => [440,554,659].forEach((f,i)=>bell(f,i*.09,.095,.26)),
  parkPing: () => tone({type:'sine',f:925,dur:.075,vol:.055}),
  boom: () => { noise({ dur: 1.8, vol: 0.5, f: 380, f2: 40, q: 0.5, type: 'lowpass', a: 0.003 }); tone({ type: 'sine', f: 90, f2: 28, dur: 1.2, vol: 0.4 }); noise({ dur: 0.3, vol: 0.25, f: 3000, f2: 800, q: 0.6, a: 0.002 }); for (let i = 0; i < 6; i++) noise({ dur: 0.08, vol: 0.06, f: 2500 + Math.random() * 2000, f2: 1500, q: 1, at: 0.15 + Math.random() * 0.8 }); },
  crack2: () => { noise({ dur: 0.06, vol: 0.05, f: vary(3200, 0.3), f2: 1800, q: 1.2 }); },
  wishFall: () => { noise({ dur: 1.9, vol: 0.07, f: 600, f2: 5000, q: 0.8, a: 1.2 }); tone({ type: 'sine', f: 220, f2: 880, dur: 1.8, vol: 0.05, a: 1.2 }); for (let i = 0; i < 8; i++) bell(1568 + i * 220, 0.2 + i * 0.18, 0.015, 0.5); },
  wish3: () => { noise({ dur: 0.5, vol: 0.08, f: 3000, f2: 800, q: 0.6, a: 0.01 }); bell(1047, 0, 0.05, 0.8); bell(1568, 0.08, 0.04, 0.8); },
  relic: () => { [988, 1319, 1760].forEach((f, i) => bell(f, i * 0.05, 0.04, 0.6)); },
  relic4: () => { noise({ dur: 0.35, vol: 0.06, f: 4200, f2: 1200, q: 0.7, a: 0.01 }); [880, 1319, 1760, 2637].forEach((f, i) => bell(f, i * 0.05, 0.05, 0.9)); },
  clang: () => { tone({ type: 'square', f: 1250, f2: 900, dur: 0.12, vol: 0.05 }); noise({ dur: 0.08, vol: 0.08, f: 5200, f2: 2400, q: 2.5, a: 0.001 }); bell(2093, 0.01, 0.03, 0.25); },
  charge: () => { tone({ type: 'sine', f: 220, f2: 880, dur: 0.6, vol: 0.06, a: 0.05 }); noise({ dur: 0.6, vol: 0.03, f: 800, f2: 4000, q: 0.8, a: 0.2 }); },
  equip: () => { noise({ dur: 0.08, vol: 0.08, f: 2400, f2: 900, q: 1.2, a: 0.002 }); bell(1568, 0.03, 0.04, 0.35); },
  wish4: () => { noise({ dur: 0.7, vol: 0.1, f: 3500, f2: 700, q: 0.6, a: 0.01 }); [784, 1175, 1568, 2349].forEach((f, i) => bell(f, i * 0.06, 0.05, 1.1)); tone({ type: 'sine', f: 196, dur: 0.9, vol: 0.08 }); },
  wish5: () => { noise({ dur: 1.2, vol: 0.13, f: 4000, f2: 500, q: 0.5, a: 0.01 }); [523, 659, 784, 1047, 1319, 1568, 2093].forEach((f, i) => bell(f, i * 0.07, 0.055, 1.6)); tone({ type: 'sine', f: 131, f2: 196, dur: 1.6, vol: 0.12, a: 0.02 }); tone({ type: 'triangle', f: 262, dur: 1.4, vol: 0.05, at: 0.3 }); },
  chest: () => { noise({ dur: 0.25, vol: 0.12, f: 700, f2: 300, q: 0.8, a: 0.005 }); [784, 1047, 1319].forEach((f, i) => bell(f, 0.12 + i * 0.07, 0.045, 0.7)); },
  chestBig: () => { noise({ dur: 0.35, vol: 0.14, f: 600, f2: 250, q: 0.8, a: 0.005 }); [523, 784, 1047, 1319, 1568, 2093].forEach((f, i) => bell(f, 0.15 + i * 0.08, 0.05, 1.2)); tone({ type: 'sine', f: 262, f2: 392, dur: 1, vol: 0.07, at: 0.15 }); },
  seelie: () => { [1568, 1976, 2349, 2637].forEach((f, i) => bell(f, i * 0.06, 0.03, 0.6)); },
  seelieHome: () => { [1047, 1319, 1568, 2093, 2637].forEach((f, i) => bell(f, i * 0.09, 0.045, 1.2)); noise({ dur: 0.8, vol: 0.04, f: 5000, f2: 2000, q: 0.5, a: 0.2 }); },
  torch: () => { noise({ dur: 0.5, vol: 0.12, f: 900, f2: 300, q: 0.8, a: 0.02 }); tone({ type: 'triangle', f: 220, f2: 330, dur: 0.25, vol: 0.05 }); },
  torchOut: () => { noise({ dur: 0.4, vol: 0.06, f: 1500, f2: 400, q: 1.2, a: 0.01 }); },
  seal: () => { [659, 988, 1319].forEach((f, i) => bell(f, i * 0.07, 0.05, 0.8)); },
  puzzle: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => bell(f, i * 0.09, 0.06, 1.4)); tone({ type: 'sine', f: 131, dur: 1.4, vol: 0.08 }); },
  burstCharge: () => { noise({ dur: 1.2, vol: 0.12, f: 400, f2: 5000, q: 0.9, a: 0.6 }); [392, 523, 659, 784, 1047].forEach((f, i) => bell(f, 0.15 + i * 0.12, 0.05, 1.2)); tone({ type: 'sine', f: 110, f2: 220, dur: 1.2, vol: 0.08 }); },
  heistTip: () => { [659, 523, 659, 784].forEach((f, i) => bell(f, i * 0.09, 0.05, 0.5)); tone({ type: 'sawtooth', f: 82, dur: 0.7, vol: 0.05 }); },
  heistGo: () => { [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.06, 0.06, 0.7)); noise({ dur: 0.4, vol: 0.06, f: 900, f2: 3000, q: 0.8, a: 0.05 }); },
  crash: () => { noise({ dur: 0.9, vol: 0.45, f: 500, f2: 80, q: 0.6 }); tone({ type: 'sine', f: 60, f2: 25, dur: 0.7, vol: 0.3 }); noise({ dur: 0.5, vol: 0.12, f: 6000, f2: 2500, q: 1.5, a: 0.03 }); },
  ttStart: () => { [392, 523, 659].forEach((f, i) => bell(f, i * 0.08, 0.05, 0.6)); noise({ dur: 0.6, vol: 0.05, f: 2500, f2: 6000, q: 0.6, a: 0.1 }); },
  ttTick: () => { tone({ type: 'square', f: 880, dur: 0.09, vol: 0.05 }); },
  ttGo: () => { tone({ type: 'square', f: 1320, dur: 0.25, vol: 0.06 }); tone({ type: 'sine', f: 660, dur: 0.3, vol: 0.05 }); },
  ttOrb: () => { bell(1568 + Math.random() * 400, 0, 0.05, 0.45); bell(2349, 0.05, 0.03, 0.4); },
  attune: () => { [523, 784, 1047, 1568, 2093].forEach((f, i) => bell(f, i * 0.07, 0.05, 1.4)); tone({ type: 'sine', f: 262, f2: 392, dur: 0.9, vol: 0.08, a: 0.05 }); noise({ dur: 0.9, vol: 0.05, f: 4000, f2: 1500, q: 0.5, a: 0.1 }); },
  pdodge: () => { noise({ dur: 0.5, vol: 0.12, f: 5000, f2: 300, q: 0.7, a: 0.005 }); tone({ type: 'sine', f: 1200, f2: 180, dur: 0.7, vol: 0.08 }); [1568, 1175, 784].forEach((f, i) => bell(f, 0.04 + i * 0.06, 0.04, 0.9)); },
  warp: () => { tone({ type: 'sine', f: 180, f2: 1400, dur: 0.6, vol: 0.09, a: 0.12 }); noise({ dur: 0.9, vol: 0.08, f: 900, f2: 6000, q: 0.7, a: 0.3 }); [1568, 2093, 2637].forEach((f, i) => bell(f, 0.45 + i * 0.06, 0.04, 1.1)); },
  sight: () => { noise({ dur: 1.2, vol: 0.05, f: 2600, f2: 900, q: 0.6, a: 0.25 }); [2093, 1568, 1319, 1047].forEach((f, i) => bell(f, i * 0.09, 0.035, 0.9)); tone({ type: 'sine', f: 196, f2: 131, dur: 1.1, vol: 0.06, a: 0.2 }); },
  spray: () => { noise({ dur: 0.55, vol: 0.09, f: 6500, f2: 5200, q: 0.7, a: 0.03 }); noise({ dur: 0.08, vol: 0.05, f: 1800, f2: 1200, q: 2 }); },
  rev: () => { tone({ type: 'sawtooth', f: 55, f2: 150, dur: 0.45, vol: 0.06 }); tone({ type: 'sawtooth', f: 150, f2: 70, dur: 0.5, vol: 0.05, at: 0.42 }); noise({ dur: 0.9, vol: 0.05, f: 300, f2: 600, q: 0.8, type: 'lowpass' }); },
  brook: () => {
    noise({dur:2.4,vol:.065,f:950,f2:680,q:.45,a:.3});
    noise({dur:1.6,vol:.03,f:2600,f2:3400,q:.7,a:.4,at:.25});
  },
  splash: () => { noise({ dur: 0.45, vol: 0.16, f: 1400, f2: 500, q: 0.6, a: 0.005 }); noise({ dur: 0.3, vol: 0.08, f: 4000, f2: 2000, q: 0.7, at: 0.04 }); },
  stroke: () => { noise({ dur: 0.28, vol: 0.07, f: vary(900, 0.15), f2: 1800, q: 0.9, a: 0.04 }); },
  steam: () => { noise({ dur: 0.7, vol: 0.12, f: 5000, f2: 1800, q: 0.5, a: 0.01 }); noise({ dur: 0.4, vol: 0.06, f: 900, f2: 400, q: 0.8, at: 0.05 }); },
  fwLaunch: () => { tone({ type: 'sine', f: vary(700, 0.1), f2: 2400, dur: 1.0, vol: 0.018 }); noise({ dur: 0.5, vol: 0.025, f: 3000, f2: 6000, q: 0.8 }); },
  fwBoom: () => { noise({ dur: 1.4, vol: 0.3, f: 420, f2: 50, q: 0.5, type: 'lowpass', a: 0.004 }); for (let i = 0; i < 9; i++) noise({ dur: 0.05, vol: 0.05 + Math.random() * 0.04, f: 4000 + Math.random() * 3000, q: 1.2, at: 0.35 + Math.random() * 1.1 }); },
  fwFar: () => { noise({ dur: 1.6, vol: 0.16, f: 220, f2: 45, q: 0.5, type: 'lowpass', a: 0.02 }); },
  thunder: () => { noise({ dur: 2.6, vol: 0.32, f: 160, f2: 45, q: 0.5, type: 'lowpass', a: 0.06 }); noise({ dur: 1.8, vol: 0.18, f: 90, f2: 40, q: 0.7, type: 'lowpass', at: 0.35, a: 0.2 }); noise({ dur: 1.2, vol: 0.12, f: 260, f2: 70, q: 0.6, type: 'lowpass', at: 0.9, a: 0.1 }); },
  crack: () => { noise({ dur: 0.25, vol: 0.4, f: 5000, f2: 900, q: 0.6, type: 'bandpass', a: 0.001 }); noise({ dur: 2.4, vol: 0.4, f: 220, f2: 50, q: 0.5, type: 'lowpass', at: 0.05, a: 0.02 }); },
  block: () => { tone({ type: 'triangle', f: vary(520, 0.05), f2: 380, dur: 0.12, vol: 0.09 }); bell(vary(1760, 0.04), 0.01, 0.03, 0.18); noise({ dur: 0.06, vol: 0.05, f: 2400, f2: 1200, q: 1.5 }); },
  shard: () => { [1568, 1976, 2349, 3136].forEach((f, i) => bell(f, i * 0.07, 0.05, 0.6)); noise({ dur: 0.4, vol: 0.03, f: 7000, f2: 4000, q: 0.8 }); },
  freeze: () => { noise({ dur: 0.18, vol: 0.06, f: 6000, f2: 2500, q: 1.2 }); bell(vary(2793, 0.03), 0, 0.03, 0.25); bell(vary(3520, 0.03), 0.05, 0.025, 0.3); bell(vary(4186, 0.03), 0.09, 0.02, 0.35); },
  coin: () => { bell(vary(1976, 0.02), 0, 0.045, 0.1); bell(vary(2637, 0.02), 0.06, 0.05, 0.28); },
  rank: () => { [392, 523, 659, 784, 1047].forEach((f, i) => { bell(f, i * 0.11, 0.08, 0.5); tone({ type: 'triangle', f: f / 2, dur: 0.2, vol: 0.05, at: i * 0.11 }); }); [1047, 1319, 1568].forEach(f => bell(f, 0.62, 0.06, 1.3)); noise({ dur: 0.5, vol: 0.05, f: 6000, f2: 9000, q: 0.7, at: 0.62 }); },
  bikeStart: () => { tone({ type: 'sawtooth', f: 60, f2: 190, dur: 0.38, vol: 0.07 }); tone({ type: 'sawtooth', f: 190, f2: 120, dur: 0.3, vol: 0.06, at: 0.36 }); noise({ dur: 0.5, vol: 0.06, f: 500, f2: 900, q: 1.5 }); },
  door: () => { noise({ dur: 0.12, vol: 0.12, f: 300, f2: 180, q: 3 }); tone({ type: 'sine', f: 140, f2: 100, dur: 0.14, vol: 0.12, at: 0.06 }); bell(1319, 0.14, 0.04, 0.5); bell(1047, 0.26, 0.035, 0.6); },
  rest: () => { [523, 659, 784, 659, 523, 392].forEach((f, i) => bell(f, i * 0.2, 0.06, 0.6)); },
  open: () => { noise({ dur: 0.14, vol: 0.07, f: 1200, f2: 3600, q: 0.7 }); bell(988, 0.05, 0.035, 0.22); },
  page: () => { noise({ dur: 0.16, vol: 0.12, f: vary(3200), f2: 1200, q: 0.6 }); noise({ dur: 0.08, vol: 0.07, f: 5200, f2: 2600, q: 0.9, at: 0.09 }); },
  swing: () => noise({ dur: 0.09, vol: 0.16, f: vary(2600), f2: 900, q: 0.8 }),
  // guns: a sharp crack (bright noise falling fast), a low thump for the body of the shot, and a short room tail
  shot_pistol: () => { noise({ dur: 0.09, vol: 0.42, f: vary(4200), f2: 700, q: 0.6, type: 'lowpass', a: 0.001 }); tone({ type: 'sine', f: 150, f2: 48, dur: 0.12, vol: 0.32, a: 0.001 }); noise({ dur: 0.22, vol: 0.06, f: 900, f2: 300, q: 0.5, at: 0.03 }); },
  shot_smg: () => { noise({ dur: 0.06, vol: 0.3, f: vary(5200), f2: 900, q: 0.7, type: 'lowpass', a: 0.001 }); tone({ type: 'sine', f: 180, f2: 70, dur: 0.07, vol: 0.2, a: 0.001 }); },
  shot_shotgun: () => { noise({ dur: 0.2, vol: 0.55, f: vary(3000), f2: 300, q: 0.5, type: 'lowpass', a: 0.001 }); tone({ type: 'sine', f: 110, f2: 36, dur: 0.24, vol: 0.42, a: 0.001 }); noise({ dur: 0.4, vol: 0.08, f: 700, f2: 200, q: 0.5, at: 0.05 }); noise({ dur: 0.05, vol: 0.08, f: 2400, q: 3, at: 0.38 }); noise({ dur: 0.05, vol: 0.08, f: 1800, q: 3, at: 0.48 }); },
  shot_rifle: () => { noise({ dur: 0.1, vol: 0.45, f: vary(6000), f2: 800, q: 0.6, type: 'lowpass', a: 0.001 }); tone({ type: 'sine', f: 130, f2: 40, dur: 0.14, vol: 0.34, a: 0.001 }); noise({ dur: 0.3, vol: 0.07, f: 1200, f2: 260, q: 0.5, at: 0.04 }); },
  gunReload: () => { noise({ dur: 0.05, vol: 0.12, f: 1800, q: 4 }); noise({ dur: 0.06, vol: 0.1, f: 900, q: 3, at: 0.12 }); },
  gunReady: () => { noise({ dur: 0.04, vol: 0.14, f: 2600, q: 5 }); noise({ dur: 0.05, vol: 0.14, f: 1500, q: 4, at: 0.07 }); },
  gunEmpty: () => noise({ dur: 0.03, vol: 0.14, f: 3200, q: 6 }),
  gunDraw: () => { noise({ dur: 0.05, vol: 0.1, f: 2200, q: 4 }); noise({ dur: 0.04, vol: 0.08, f: 3400, q: 5, at: 0.06 }); },
  // Contact only. Swing air stays light enough to leave a miss empty.
  gloveHit:()=>{noise({dur:.047,vol:.13,f:1040,f2:340,q:.86});tone({type:'sine',f:vary(174),f2:76,dur:.075,vol:.17})},
  bodyBlow:()=>{noise({dur:.065,vol:.16,f:1380,f2:420,q:.77});tone({type:'triangle',f:138,f2:49,dur:.135,vol:.19})},
  guardCatch:()=>noise({dur:.058,vol:.19,f:2200,f2:1260,q:1.9}),
  bladeBind:()=>{noise({dur:.036,vol:.14,f:3680,q:1.7});tone({type:'sine',f:vary(1690),f2:1650,dur:.22,vol:.077})},
  edgeBite:()=>{noise({dur:.088,vol:.17,f:vary(4100),f2:640,q:1.3});tone({type:'triangle',f:218,f2:88,dur:.066,vol:.11})},
  edgeHeavy:()=>{noise({dur:.13,vol:.22,f:vary(3400),f2:360,q:1.1});tone({type:'triangle',f:164,f2:47,dur:.15,vol:.19})},
  punch: () => { noise({ dur: 0.07, vol: 0.14, f: vary(1600), f2: 500, q: 0.8 }); },
  swing3: () => { noise({ dur: 0.14, vol: 0.22, f: vary(3200), f2: 700, q: 0.7 }); tone({ type: 'triangle', f: 900, f2: 1600, dur: 0.08, vol: 0.05 }); },
  hit: () => { tone({ type: 'square', f: vary(220), f2: 70, dur: 0.09, vol: 0.18 }); noise({ dur: 0.05, vol: 0.2, f: 1800, q: 1.5 }); },
  crit: () => { tone({ type: 'square', f: vary(330), f2: 60, dur: 0.14, vol: 0.22 }); noise({ dur: 0.1, vol: 0.25, f: 2400, f2: 500, q: 1 }); },
  chop: () => { noise({ dur: 0.07, vol: 0.22, f: vary(700), q: 3 }); tone({ type: 'triangle', f: vary(180), f2: 120, dur: 0.06, vol: 0.12 }); },
  mine: () => { tone({ type: 'square', f: vary(1300), f2: 1100, dur: 0.05, vol: 0.08 }); noise({ dur: 0.05, vol: 0.18, f: 3500, q: 4 }); },
  heart: () => { tone({ type: 'sine', f: 62, f2: 38, dur: 0.16, vol: 0.5, a: 0.006 }); tone({ type: 'sine', f: 54, f2: 34, dur: 0.2, vol: 0.36, a: 0.006, at: 0.2 }); },
  rustle: () => noise({ dur: 0.12, vol: 0.12, f: vary(4000), q: 0.6, a: 0.02 }),
  fell: () => { noise({ dur: 0.35, vol: 0.2, f: 500, f2: 120, q: 1, a: 0.03 }); tone({ type: 'triangle', f: 90, f2: 50, dur: 0.3, vol: 0.18, at: 0.12 }); },
  pickup: () => { bell(vary(1175, 0.03), 0, 0.05, 0.12); bell(vary(1568, 0.03), 0.05, 0.05, 0.16); },
  hurt: () => { tone({ type: 'sawtooth', f: 300, f2: 90, dur: 0.18, vol: 0.18 }); noise({ dur: 0.12, vol: 0.15, f: 900, q: 1 }); },
  dash: () => noise({ dur: 0.16, vol: 0.14, f: 600, f2: 3000, q: 0.7, a: 0.01 }),
  storm: () => { noise({ dur: 0.7, vol: 0.4, f: 3000, f2: 200, q: 0.4 }); tone({ type: 'sawtooth', f: 60, f2: 30, dur: 0.7, vol: 0.25 }); for (let i = 0; i < 4; i++) noise({ dur: 0.05, vol: 0.3, f: 5000, q: 2, at: i * 0.06 }); },
  lock: () => { for (let i = 0; i < 3; i++) tone({ type: 'square', f: 1250 + i * 180, dur: 0.05, vol: 0.035, at: i * 0.11 }); },
  zap: () => { noise({ dur: 0.08, vol: 0.2, f: 5000, q: 2 }); tone({ type: 'square', f: vary(1800), f2: 300, dur: 0.07, vol: 0.06 }); },
  orb: () => tone({ type: 'sine', f: vary(500), f2: 900, dur: 0.12, vol: 0.06 }),
  slamWarn: () => tone({ type: 'sine', f: 140, f2: 280, dur: 0.9, vol: 0.12, a: 0.3 }),
  slam: () => { noise({ dur: 0.45, vol: 0.4, f: 300, f2: 60, q: 0.7 }); tone({ type: 'sine', f: 70, f2: 30, dur: 0.45, vol: 0.35 }); },
  roar: () => { tone({ type: 'sawtooth', f: 110, f2: 55, dur: 1.4, vol: 0.2, a: 0.2 }); tone({ type: 'sawtooth', f: 116, f2: 52, dur: 1.4, vol: 0.15, a: 0.25 }); noise({ dur: 1.4, vol: 0.12, f: 400, f2: 150, q: 0.5, a: 0.3 }); },
  bossDie: () => { for (let i = 0; i < 6; i++) tone({ type: 'square', f: 880 - i * 110, f2: 60, dur: 0.3, vol: 0.12, at: i * 0.09 }); noise({ dur: 1.2, vol: 0.3, f: 2000, f2: 100, q: 0.5 }); },
  craft: () => { noise({ dur: 0.06, vol: 0.12, f: 900, q: 2 }); [659, 784, 1047, 1319].forEach((f, i) => bell(f, 0.06 + i * 0.065, 0.06, 0.3)); },
  build: () => { noise({ dur: 0.07, vol: 0.22, f: vary(520), q: 2 }); tone({ type: 'sine', f: 190, f2: 90, dur: 0.12, vol: 0.16 }); noise({ dur: 0.05, vol: 0.1, f: 2400, q: 1.2, at: 0.07 }); bell(vary(880, 0.04), 0.08, 0.035, 0.18); },
  beep: () => { tone({ type: 'square', f: 1880, dur: 0.07, vol: 0.06 }); },
  pick: () => { tone({ type: 'sine', f: 660, f2: 990, dur: 0.08, vol: 0.1 }); noise({ dur: 0.05, vol: 0.05, f: 2400, q: 2 }); },
  tick: () => { tone({ type: 'sine', f: 1400, dur: 0.03, vol: 0.06 }); },
  honk: () => { tone({ type: 'sawtooth', f: 330, dur: 0.32, vol: 0.07 }); tone({ type: 'sawtooth', f: 415, dur: 0.32, vol: 0.06 }); },
  hiss: () => { noise({ dur: 0.45, vol: 0.1, f: 2600, f2: 1400, q: 1.2 }); },
  can: () => { tone({ type: 'triangle', f: 190, f2: 90, dur: 0.12, vol: 0.14 }); noise({ dur: 0.09, vol: 0.12, f: 900, q: 2, at: 0.02 }); noise({ dur: 0.05, vol: 0.06, f: 3000, q: 3, at: 0.12 }); },
  train: () => { [988, 1175, 1319, 1568, 1319, 1760].forEach((f, i) => bell(f, i * 0.15, 0.05, 0.45)); noise({ dur: 2.0, vol: 0.16, f: 150, f2: 90, q: 0.6, type: 'lowpass', at: 0.8, a: 0.3 }); for (let i = 0; i < 7; i++) noise({ dur: 0.05, vol: 0.1, f: 700, q: 3, at: 1.0 + i * 0.17 }); },
  eat: () => { for (let i = 0; i < 3; i++) noise({ dur: 0.04, vol: 0.12, f: vary(1400), q: 3, at: i * 0.08 }); },
  quest: () => { [659, 784, 988, 1319].forEach((f, i) => bell(f, i * 0.09, 0.07, 0.4)); bell(1976, 0.4, 0.04, 0.7); },
  level: () => { [523, 659, 784, 1047].forEach((f, i) => bell(f, i * 0.08, 0.08, 0.35)); [784, 1047, 1319, 1568].forEach(f => bell(f, 0.38, 0.05, 0.9)); tone({ type: 'triangle', f: 131, dur: 0.6, vol: 0.09, at: 0.38 }); },
  jarLid: () => {
    tone({type:'triangle',f:780,f2:450,dur:.052,vol:.055});
    tone({type:'sine',f:1740,dur:.095,vol:.019});
  },
  jarReply: () => tone({type:'sine',f:4320,f2:4550,dur:.076,vol:.034,a:.006}),
  // Keep the replies on the audio clock. A busy frame cannot bunch the
  // chirps together or release a backlog of timer callbacks on resume.
  restBuckle: () => {
    noise({dur:.27,f:2900,f2:640,vol:.038,a:.04});
    tone({type:'sine',f:1340,f2:1190,dur:.07,vol:.024,at:.2});
  },
  restCloth: () => noise({dur:.56,f:920,f2:310,q:.64,vol:.064,a:.12}),
  restBreath: () => noise({dur:1.06,f:680,f2:320,q:.9,vol:.035,a:.31}),
  dawnBird: () => {
    const f=vary(2850,.14);
    for(const [at,from,to,dur] of [[0,.78,1.11,.12],[.14,1.13,.94,.078],[.25,.95,1.24,.17],[.71,1.42,1.15,.12]]){
      tone({type:'sine',f:f*from,f2:f*to,dur,at,a:.016,vol:at>.5?.009:.02});
    }
  },
  cricketFar: () => {
    const f=vary(4450,.38), n=2+(Math.random()*3|0), v=.006+Math.random()*.011;
    for(let i=0;i<n;i++)tone({type:'sine',f,f2:f*.978,dur:.04,vol:v,a:.004,at:i*(.055+Math.random()*.012)});
  },
  owl: () => {
    const f=vary(392,.07);
    tone({type:'sine',f,f2:f*.94,dur:.32,vol:.022,a:.05});
    noise({f:690,f2:410,q:2,vol:.012,a:.09,dur:.24});
    tone({type:'sine',f:f*.89,f2:f*.84,dur:.5,vol:.02,a:.06,at:.43});
  },
  cricket: () => {
    for(let i=0;i<3;i++)tone({type:'sine',f:4300+Math.random()*300,dur:.045,vol:.035,a:.004,at:i*.062});
  },
  bell: () => { for (const [f, v] of [[392, 0.2], [784, 0.08], [1176, 0.05]]) tone({ type: 'sine', f, dur: 2.2, vol: v, a: 0.005 }); },
  blanketStir: () => {
    noise({f:1650,f2:740,q:.6,a:.05,dur:.35,vol:.048});
    tone({type:'sine',f:480,f2:625,dur:.28,vol:.05,a:.09});
    tone({type:'sine',f:605,f2:395,dur:.48,vol:.04,a:.14,at:.28});
  },
  // Immediate attacks on a cold load or offline. No timers or extra context.
  hunterStalk: () => {
    noise({f:510,f2:2140,q:1.42,dur:1.6,a:.82,vol:.16});
    for(const at of [.13,.219,.344])noise({at,dur:.081,f:2200,f2:490,vol:.11});
    tone({type:'triangle',f:271,f2:61,a:.36,dur:1.87,vol:.069});
  },
  hunterWind: () => {
    noise({f:390,f2:2780,q:.84,a:.68,dur:.88,vol:.19});
    tone({type:'triangle',f:54,f2:143,a:.67,dur:.91,vol:.109});
  },
  hunterLunge: () => {
    noise({f:1760,f2:184,q:1.25,dur:.91,vol:.27,a:.08});
    tone({type:'triangle',f:191,f2:51,dur:.82,vol:.146,a:.035});
  },
  hunterMiss: () => noise({f:3950,f2:290,q:.81,dur:.56,a:.126,vol:.19}),
  hunterRetreat: () => {
    noise({f:1930,f2:550,q:1.4,a:.17,dur:1.16,vol:.132});
    tone({type:'triangle',f:324,f2:69,a:.21,dur:1.47,vol:.083});
  },
  hunterReply: () => {
    // The baby's rising two notes, returned an octave low and falling apart.
    for(const detune of [0,7]){
      tone({type:'triangle',f:240+detune,f2:312-detune,dur:.37,vol:.041,a:.12});
      tone({type:'triangle',f:302-detune,f2:92+detune,dur:1.36,vol:.061,a:.16,at:.29});
    }
    noise({f:2300,f2:430,q:1.5,dur:1.14,vol:.083,a:.25,at:.48});
  },
  hunterStride: () => {
    noise({f:630,f2:112,q:.8,a:.014,dur:.28,vol:.11});
    noise({f:2060,f2:640,q:1.8,a:.08,dur:.46,vol:.042,at:.13});
    tone({type:'sine',f:146,f2:48,dur:.36,vol:.12,a:.019});
  },
  hunterBite: () => {
    for(const at of [0,.061,.17])noise({f:1870,f2:420,q:1.3,a:.004,dur:.15,vol:.085,at});
    tone({type:'triangle',f:178,f2:43,dur:1.06,vol:.14,a:.06});
    noise({f:340,f2:1510,q:1.7,a:.28,dur:.83,vol:.11});
  },
  hunterInhale: () => {
    noise({f:180,f2:1170,q:1.2,a:.54,dur:.95,vol:.12});
    tone({type:'triangle',f:113,f2:48,dur:1.36,vol:.085,a:.42});
    tone({type:'sine',f:295,f2:278,dur:1.6,vol:.04,a:.18,at:.66});
  },
  rainBreath: () => {
    noise({f:3400,f2:1900,q:.4,a:.35,dur:4,vol:.023});
    for(const at of [.25,1.45]){
      noise({at,f:510,f2:1150,a:.16,dur:.39,vol:.07});
      noise({at:at+.43,f:950,f2:380,a:.08,dur:.59,vol:.052});
    }
  },
  bellFar: () => { const f = [294, 330, 392, 440, 523][(Math.random() * 5) | 0] * (0.99 + Math.random() * 0.02), v = 0.012 + Math.random() * 0.03; tone({ type: 'sine', f, dur: 2.8, vol: v, a: 0.02 }); tone({ type: 'sine', f: f * 2.01, dur: 1.8, vol: v * 0.3, a: 0.02 }); }, // one of the hundred: the same bell, somewhere else in the trees
  slime: () => tone({ type: 'sine', f: vary(300), f2: 180, dur: 0.1, vol: 0.05 }),
  shadeDie: () => tone({ type: 'triangle', f: 700, f2: 120, dur: 0.35, vol: 0.1 }),
  jump: () => { tone({ type: 'sine', f: 330, f2: 660, dur: 0.12, vol: 0.07 }); noise({ dur: 0.08, vol: 0.05, f: 1200, f2: 2600, q: 0.8 }); },
  plankKnock: () => { wood(108,.14); noise({ f: 250, f2: 80, dur: .2, vol: .13 }); },
  underfloor: () => {
    for(const at of [0,.46,.94]){
      noise({at,f:295,f2:95,dur:.14,vol:.13});
      tone({at:at+.16,type:'sine',f:113,dur:.28,vol:.12});
      noise({at:at+.18,f:640,f2:190,dur:.2,q:4,vol:.06});
    }
  },
  step: () => noise({ dur: 0.03, vol: 0.035, f: vary(900, 0.2), q: 2 }),
  hoof: () => { tone({ type: 'sine', f: vary(120, 0.12), f2: 60, dur: 0.07, vol: 0.09, a: 0.002 }); noise({ dur: 0.045, vol: 0.05, f: vary(520, 0.2), q: 1.4, type: 'lowpass' }); }, /* a hoof on packed earth: a low thump and a little grit */
  ui: () => wood(),
  deny: () => tone({ type: 'square', f: 180, dur: 0.1, vol: 0.07 }),
  artCharge: () => { tone({ type: 'sine', f: 300, f2: 1400, dur: 0.32, vol: 0.07, a: 0.02 }); noise({ dur: 0.3, vol: 0.06, f: 3000, f2: 7000, q: 4, a: 0.05 }); },
  artRelease: () => { noise({ dur: 0.22, vol: 0.24, f: 5000, f2: 900, q: 1.2 }); tone({ type: 'square', f: 1320, f2: 660, dur: 0.12, vol: 0.06 }); tone({ type: 'triangle', f: 1980, dur: 0.18, vol: 0.05, at: 0.04 }); },
  shatter: () => { for (let i = 0; i < 5; i++) tone({ type: 'triangle', f: vary(2600 - i * 300, 0.12), f2: 1200, dur: 0.07, vol: 0.05, at: i * 0.025 }); noise({ dur: 0.18, vol: 0.12, f: 6000, f2: 2500, q: 3 }); },
  dive: () => { tone({ type: 'sine', f: 110, f2: 1760, dur: 1.3, vol: 0.09, a: 0.2 }); tone({ type: 'sine', f: 165, f2: 2640, dur: 1.3, vol: 0.05, a: 0.25 }); noise({ dur: 1.4, vol: 0.08, f: 400, f2: 8000, q: 0.8, a: 0.4 }); [1319, 1760, 2637].forEach((f, i) => tone({ type: 'triangle', f, dur: 0.5, vol: 0.05, at: 1.25 + i * 0.06 })); },
  /* a bow: the limbs creak as the string comes back, the string hums and the shaft hisses away, and the head knocks into wood */
  bowDraw: () => { noise({ dur: 0.3, vol: 0.07, f: 420, f2: 900, q: 6, a: 0.08 }); tone({ type: 'triangle', f: vary(96), f2: 150, dur: 0.28, vol: 0.04, a: 0.1 }); },
  bowLoose: () => { tone({ type: 'triangle', f: vary(190), f2: 92, dur: 0.16, vol: 0.2 }); noise({ dur: 0.2, vol: 0.16, f: vary(4200), f2: 1300, q: 0.9 }); },
  bowThunk: () => { noise({ dur: 0.05, vol: 0.2, f: vary(900), q: 2.5 }); tone({ type: 'triangle', f: vary(150), f2: 90, dur: 0.07, vol: 0.14 }); },
  howl: () => { tone({ type: 'sine', f: 400, f2: 720, dur: 0.5, vol: 0.06, a: 0.15 }); tone({ type: 'sine', f: 720, f2: 520, dur: 0.6, vol: 0.06, at: 0.5 }); },
};
/* ---------- recorded sounds ----------
   Real recordings (all CC0: Kenney and others via OpenGameArt, see the README) sit over or replace the synth.
   'rep' plays only the recording; 'mix' plays it with the synth, so the musical sparkle stays. Until a clip has
   loaded, or if it fails, the synth plays alone. */
const BANK = {
  swing: ['swing', 3, 0.32, 'rep'], hit: ['hit', 3, 0.42, 'mix'], crit: ['crit', 2, 0.55, 'mix'], chop: ['chop', 4, 0.55, 'rep'], mine: ['mine', 4, 0.5, 'rep'],
  fell: ['fell', 2, 0.5, 'mix'], coin: ['coin', 4, 0.38, 'rep'], door: ['door', 2, 0.42, 'mix'], open: ['open', 2, 0.45, 'mix'], page: ['page', 3, 0.45, 'rep'],
  book: ['book', 1, 0.45, 'rep'], build: ['build', 4, 0.48, 'rep'], craft: ['craft', 3, 0.38, 'mix'], ui: ['ui', 3, 0.2, 'rep'], deny: ['deny', 2, 0.28, 'rep'],
  slime: ['slime', 4, 0.3, 'rep'], roar: ['roar', 2, 0.55, 'mix'], howl: ['howl', 1, 0.45, 'rep'], bell: ['bell', 2, 0.5, 'rep'], shatter: ['shatter', 3, 0.4, 'mix'],
  slam: ['slam', 3, 0.6, 'mix'], step: ['step', 10, 0.18, 'rep'], hurt: ['hurt', 3, 0.42, 'mix'], dash: ['dash', 2, 0.35, 'mix'], storm: ['storm', 1, 0.55, 'mix'],
  // Quiet takes under the menu cues. All three sets already load with the first touch.
  menuTap: ['ui', 3, 0.055, 'mix'], menuTab: ['page', 3, 0.09, 'mix'], menuOpen: ['page', 3, 0.125, 'mix'],
  menuBack: ['page', 3, 0.075, 'mix'], menuSlot: ['book', 1, 0.13, 'mix'],
  artCharge: ['draw', 3, 0.32, 'mix'], artRelease: ['spell', 2, 0.3, 'mix'], bossDie: ['die', 1, 0.6, 'mix'],
};
const BUF = {}, LOOP = {}; let loading = false;
const SND = f => new URL('../sounds/' + f, import.meta.url).href;
const decode = ab => new Promise((ok, no) => { const p = ctx.decodeAudioData(ab, ok, no); if (p && p.catch) p.catch(no); });
let warmEffect,warmRemaining;
function loadBank() {
  if (loading || !ctx) return; loading = true;
  // Give each effect one voice before fetching extra takes. Keep a few
  // connections available for the first terrain, character and music.
  const queue=['water','wind'].map(k=>[k,'loop_'+k+'.mp3',true]);
  const bank=Object.values(BANK);
  for(const [k] of bank)BUF[k]=[];
  // Only the illustrated opening needs to compete with the first scene.
  // Warm other sounds on first use, then fill remaining takes after startup.
  const pending=new Set(bank.map(([k])=>k));
  let active=0,queuedSteps=0,suspended=false;
  const ready=()=>!suspended&&!document.hidden;
  function pump(){
    if(!ready())return;
    while(active<4&&queue.length){active++;worker().finally(()=>{active--;pump()})}
  }
  addEventListener('pagehide',()=>{suspended=true});
  addEventListener('pageshow',()=>{suspended=false;pump()});
  document.addEventListener('visibilitychange',pump);
  function enqueue(entries){
    const fresh=entries.filter(([k])=>pending.delete(k));
    for(let i=0;i<Math.max(...fresh.map(b=>b[1]));i++)
      for(const [k,n] of fresh)if(i<n&&(k!=='step'||i>=queuedSteps))queue.push([k,k+i+'.mp3',false]);
    pump();
  }
  warmEffect=b=>{
    const [k,n]=b;
    if(!pending.has(k))return;
    if(k!=='step'){enqueue([b]);return}
    // A first footfall can also be the last frame before a reload. Load
    // two takes per stride rather than chaining ten fetches on that frame.
    const end=Math.min(n,queuedSteps+2);
    for(;queuedSteps<end;queuedSteps++)queue.push([k,k+queuedSteps+'.mp3',false]);
    if(queuedSteps===n)pending.delete(k);
    pump();
  };
  enqueue([BANK.page,BANK.ui,BANK.book,BANK.bell]);
  // Defer combat/crafting takes while the opening is quiet. Reloading
  // a story plate should not race a timer that starts dozens of fetches.
  // Individual effects still load on demand (including in silent mode).
  setTimeout(()=>{
    warmRemaining=()=>{
      if(!mood||mood==='forest'||mood==='hearth')return;
      warmRemaining=null;
      enqueue(bank);
    };
    warmRemaining();
  },12000);
  async function worker(){
    while(ready()&&queue.length){
      const [k,file,loop]=queue.shift();
      try{
        const res=await fetch(SND(file),{priority:'low',signal:AbortSignal.timeout?.(12000)});
        if(!res.ok)continue;
        const buffer=await decode(await res.arrayBuffer());
        if(loop)startLoop(k,buffer);else BUF[k].push(buffer);
        // Let WebKit process pending navigation before starting another
        // batch. A decode can finish after reload starts but before pagehide.
        if(queue.length&&ready())await new Promise(requestAnimationFrame);
      }catch{
        // A cancelled fetch can precede pagehide. Yield before advancing
        // so navigation can finish. Live sessions keep the synth fallback.
        await new Promise(resolve=>setTimeout(resolve,250));
      }
    }
  }

}
// One mono recording, separated by 120 ms of silence between takes. Seconds
// are independent of the device sample rate. The voice and feet can overlap.
const hunterTakes = {
  hunterStalk:   [0,    2.18, .41],
  hunterWind:    [2.30,  .98, .41],
  hunterLunge:   [3.40, 1.23, .46],
  hunterMiss:    [4.75,  .78, .39],
  hunterRetreat: [5.65, 2.04, .32],
  hunterListen:  [7.81, 1.57, .36],
  hunterReply:   [9.50, 1.85, .36],
  hunterBite:    [11.47, .97, .42],
  hunterStride:  [12.56, .49, .37],
};
let hunterBuffer, hunterLoad, hunterVoice, hunterRetry = 0;
export function prepareHunterAudio(){
  if(!ctx || muted || !vol.sfx || hunterBuffer || hunterLoad || performance.now()<hunterRetry)return;
  hunterLoad = fetch(SND('eclipse/hunter0.mp3'), {priority:'low',signal:AbortSignal.timeout?.(10000)})
    .then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(decode)
    .then(buffer=>{hunterBuffer=buffer})
    .catch(()=>{hunterRetry=performance.now()+30000})
    .finally(()=>{hunterLoad=null});
}
function hunterSound(name, [offset,duration,level]){
  // Never replay a late request over the next dodge, cut or line of dialogue.
  if(!hunterBuffer){
    prepareHunterAudio();
    return (SFX[name] || SFX.hunterInhale)();
  }
  const now=ctx.currentTime, step=name==='hunterStride';
  if(!step && hunterVoice){
    // A catch can interrupt an inhale. A bite can interrupt the catch.
    const {source,amp}=hunterVoice;
    amp.gain.setTargetAtTime(0,now,.012);
    source.stop(now+.06);
  }
  const source=ctx.createBufferSource(), amp=ctx.createGain();
  source.buffer=hunterBuffer;
  source.playbackRate.value=vary(1,step ? .13 : .046);
  amp.gain.value=level;
  source.connect(amp).connect(sfxBus);
  if(!step){
    hunterVoice={source,amp};
    source.onended=()=>{if(hunterVoice?.source===source)hunterVoice=null};
  }
  source.start(now,offset,duration);
}
function play(buf, vol, rate = 1, at = 0) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.value = rate; g.gain.value = vol;
  s.connect(g).connect(sfxBus); s.start(ctx.currentTime + at);
}
// One touch, one sound: rapid taps and doubled handlers share a short gap.
// A light tap never swallows a confirmation, an answer or a deed.
const TAPS=new Set(['ui','menuTap','menuBack','menuTab','menuOpen','menuPack','menuSlot','menuWarn','menuWake']);
const DEEDS=new Set(['menuConfirm','choiceSeal','storyStep','bellLift']);
let touched=-1e3,done=-1e3;
// A single recorded sole, with a short contact layer. Only the player's
// travelling stride supplies a surface. Cinematic and enemy steps keep
// their own mix, and a crouch damps both the sole and the ground.
function contactStep(surface,soft,got){
  const k=soft?.42:1;
  if(got)play(got[Math.floor(Math.random()*got.length)],vary(.074*k,.1),vary(soft?.83:.92,.04));
  else noise({dur:.052,vol:.052*k,f:vary(790),q:1.4});
  switch(surface){
    case 'board':
      tone({type:'sine',f:vary(174,.14),f2:118,dur:.14,vol:.053*k});
      noise({at:.015,f:740,f2:400,q:4,dur:.093,vol:.068*k});
      break;
    case 'snow':
      noise({dur:.155,a:.019,f:3600,f2:1400,q:.65,vol:.115*k});
      noise({at:.042,dur:.068,f:1090,f2:810,q:1.4,vol:.09*k});
      break;
    case 'wet':
      noise({dur:.09,f:500,f2:1400,vol:.13*k,q:.75});
      noise({at:.026,dur:.095,f:3800,f2:1900,vol:.071*k,q:1.1});
      break;
    case 'grass':
      noise({dur:.135,a:.019,f:vary(2850),f2:1190,q:.65,vol:.106*k});
      break;
  }
}
export function sfx(name, detail, soft) {
  if (!ctx || muted || !vol.sfx || document.hidden || ctx.state !== 'running') return;
  const now = performance.now(); if (now - (last[name] ?? -Infinity) < 35) return;
  if(TAPS.has(name)){if(now-touched<90)return;touched=now}
  if(DEEDS.has(name)){if(now-done<90)return;done=touched=now}
  last[name] = now;
  if(Object.hasOwn(hunterTakes,name))return hunterSound(name,hunterTakes[name]);
  const b = BANK[name], got = b && BUF[b[0]] && BUF[b[0]].length ? BUF[b[0]] : null;
  if (b) warmEffect?.(b);
  if(name==='step' && detail)return contactStep(detail,soft,got);
  if(name==='offerItem'||name==='braceItem')return cellarItem(detail,name==='braceItem');
  if(name==='teaPour')return SFX.teaPour(detail||0);
  // The victory burst follows the fall. Queue its samples during the fade
  // so the reward checkpoint can be reloaded without racing a new fetch.
  if (name==='bossDie') warmEffect?.(BANK.shatter);
  if (got) play(got[(Math.random() * got.length) | 0], b[2] * (0.85 + Math.random() * 0.3), 0.94 + Math.random() * 0.12);
  // Keep the recorded timber, replacing the two bright bells during the breach.
  if(name==='door'&&detail==='storm')return SFX.latch();
  if (!got || b[3] === 'mix') (SFX[name] || SFX[name === 'book' ? 'page' : ''])?.();
}
// ambience: running water near the shore, wind on open ground; the game sets how much of each, each frame or so
function startLoop(k, buf) {
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.loop = true; s.loopStart = 0.06; s.loopEnd = buf.duration - 0.06;
  g.gain.value = 0; s.connect(g).connect(sfxBus); s.start(0, Math.random() * buf.duration * 0.8); LOOP[k] = g;
}
// A single rain bed. Reuse the unlocked noise, with short irregular splashes
// and a lower wooden knock that survives the low pass under a roof. No audio
// download, timers or per-drop nodes. Keep this out of the dry opening.
let patter, shower;
function rainBuffer(){
  const rate=16000, buf=ctx.createBuffer(1,rate*5,rate);
  const d=buf.getChannelData(0), n=noiseBuf.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=n[i%n.length]*.062;
  // Use a separate part of the noise for density, pitch and impact strength.
  // Wrap the tails across the seam so the drops never all pause together.
  for(let i=0,j=0;i<d.length;i+=85+Math.floor((1+n[j++])*168)){
    const pitch=(830+510*n[j++])*2*Math.PI/rate;
    const amp=.039+.032*n[j++];
    let env=amp;
    for(let k=0;k<640;k++){
      d[(i+k)%d.length]+=env*(Math.sin(pitch*k)*.53+n[k+j]*(k<100?2.8:1.3));
      env*=.989;
    }
  }
  return buf;
}
export function rainfall(intensity,roof){
  if(!ctx)return;
  const level=muted||!vol.sfx||document.hidden ? 0 : Math.round(Math.min(1,intensity)*40)/40;
  const t=ctx.currentTime;
  if(!level){
    if(shower){
      shower.gain.gain.setTargetAtTime(0,t,.095);
      shower.source.stop(t+.55);
      shower=null;
    }
    return;
  }
  if(!shower){
    const source=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain();
    source.buffer=patter??=rainBuffer();
    source.loop=true;
    filter.type='lowpass';filter.Q.value=.1;
    filter.frequency.value=roof?1250:6400;
    gain.gain.value=0;
    source.connect(filter).connect(gain).connect(sfxBus);
    source.start(t,t%patter.duration);
    shower={source,filter,gain,roof,level:0};
  }
  if(shower.level===level && shower.roof===roof)return;
  if(shower.roof!==roof)shower.filter.frequency.setTargetAtTime(roof?1250:6400,t,.14);
  shower.gain.gain.setTargetAtTime(level*(roof?.16:.205),t,shower.roof===roof?.32:.16);
  shower.roof=roof;shower.level=level;
}

let embersPending=false;
export function ambience(water = 0, wind = 0, fire = 0) {
  if (!ctx) return; const t = ctx.currentTime;
  if(fire&&!muted&&vol.sfx&&!LOOP.embers&&!embersPending){
    embersPending=true;
    fetch(SND('eclipse/embers.mp3')).then(r=>r.arrayBuffer()).then(decode)
      .then(b=>startLoop('embers',b)).catch(()=>{});
  }
  if(LOOP.embers)LOOP.embers.gain.setTargetAtTime(.39*fire,t,.33);
  if (LOOP.water) LOOP.water.gain.setTargetAtTime(Math.min(1, water) * 0.22, t, 0.6);
  if (LOOP.wind) LOOP.wind.gain.setTargetAtTime(Math.min(1, wind) * 0.16, t, 0.8);
}

/* ---------- music ---------- */
// Original eight-bar arrangements. Each row is a bass offset and three
// upper voices. Negative melody entries leave room for the chord to ring.
const SCORES = {
  coast:{bpm:94,root:62,chords:[[0,4,7,11],[9,4,7,12],[5,4,9,12],[7,2,5,9]],
    line:[16,-1,14,11,-1,9,7,-1, 9,-1,12,14,16,-1,-1,12, 9,12,-1,16,-1,14,12,-1, 9,-1,7,-1,2,5,7,-1]},
  lantern:{bpm:72,root:57,chords:[[0,3,7,10],[8,3,7,12],[3,2,7,10],[10,5,9,12]],
    line:[12,-1,-1,10,7,-1,3,-1, -1,7,10,-1,12,-1,-1,-1, 15,-1,14,-1,10,7,-1,-1, 5,-1,-1,9,10,-1,7,-1]},
  wheels:{bpm:114,root:60,chords:[[5,4,9,12],[7,5,9,14],[4,2,7,11],[9,4,7,12]],
    line:[12,16,-1,19,16,-1,12,9, -1,14,17,14,-1,9,7,-1, 11,-1,14,16,19,-1,14,11, 12,9,-1,7,9,12,-1,16]}
};
function scoreStep(track,index,at,beat){
  const i=index%32, s=i%8, chord=track.chords[i>>3], night=track===SCORES.lantern, skate=track===SCORES.wheels;
  const note=(n,type,vol,length,attack=.012)=>tone({type,f:mtof(track.root+n),dur:beat*length,a:attack,vol,at,bus:musBus});
  if(s===0){
    for(let j=1;j<=3;j++)note(chord[j]-12,'sine',.095,8.8,.17);
  }
  if(s===0 || s===4 || (skate && s===7))note(chord[0]-24+(s===4?12:0),'triangle',.24,skate?1.7:3.6);
  const melody=track.line[i];
  if(melody>=0){
    const answer=(index&32) && i>=24;
    note(melody-(answer?12:0),night?'sine':'triangle',night?.105:.115,night?3:1.7);
    if(s===0 || answer)note(melody+12,'sine',.029,1.1);
  }
  if(night)return;
  if(s===0 || s===4 || (skate && s===3))tone({type:'sine',f:126,f2:46,dur:.16,vol:.22,at,bus:musBus});
  if(s===2 || s===6)noise({dur:.115,vol:.09,f:1550,q:.8,at,bus:musBus});
  if(s%2 && (skate || s===3 || s===7))noise({dur:.048,vol:.036,f:7600,q:1,at:at+.018,bus:musBus});
}
const MOODS = {
  day: { bpm: 92, root: 62, scale: [0, 2, 4, 7, 9], bass: [0, 0, 7, 0, 5, 5, 7, 4], lead: 'square', leadVol: 0.05, density: 0.55 },
  night: { bpm: 66, root: 57, scale: [0, 3, 5, 7, 10], bass: [0, 0, 0, 3, 5, 5, 3, 0], lead: 'triangle', leadVol: 0.07, density: 0.35 },
  boss: { bpm: 140, root: 52, scale: [0, 1, 3, 7, 8], bass: [0, 0, 12, 0, 0, 1, 12, 0], lead: 'square', leadVol: 0.05, density: 0.75 },
};
let mood = null, nextT = 0, step = 0, timer = null, deg = 2;
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
let tense = 0;
export function tension(k) { tense = Math.max(0, Math.min(1, k || 0)); } // 0 calm .. 1 about to fall
export function music(m) {
  if (m === mood || (BT && m)) return;
  mood=m; step=0; syncScore();
  warmRemaining?.();
  if (!ctx) return;
  if (!timer) timer = setInterval(schedule, 60);
  nextT = Math.max(nextT, ctx.currentTime + 0.05);
}
function schedule() {
  if (!ctx || !mood || ctx.state !== 'running') return;
  if(muted || !vol.music || RAD){nextT=ctx.currentTime+.05;return;}
  // Do not replay a backlog of notes after a long mobile frame.
  if(nextT<ctx.currentTime-.06)nextT=ctx.currentTime+.02;
  // If the file cannot be fetched, keep the offline synth accompaniment.
  const recorded=orchestral(mood);
  if(recorded&&!orchestra.failed(mood))return;
  const track=SCORES[mood], M=track || MOODS[recorded?'night':mood], spb = 60 / (M.bpm * (1 + 0.16 * tense)) / 2; // eighth notes; danger pushes the tempo (as in Hexbreak)
  while (nextT < ctx.currentTime + 0.3) {
    const at = nextT - ctx.currentTime, s = step % 8, bar = Math.floor(step / 8) % 4;
    const shift = [0, 0, 5, 7][bar] * (mood === 'boss' ? 0 : 1);
    if (tense > 0.35 && mood !== 'boss' && s % 4 === 0) tone({ type: 'sine', f: 95, f2: 48, dur: 0.13, vol: 0.1 + 0.16 * tense, at, bus: musBus }); // a pulse under the tune when you are badly hurt
    if(track){
      scoreStep(track,step,at,spb);
      nextT+=spb;step++;continue;
    }
    // bass
    if (s % 2 === 0 || mood === 'boss') tone({ type: 'triangle', f: mtof(M.root - 24 + M.bass[s] + shift), dur: spb * (mood === 'boss' ? 0.9 : 1.8), vol: 0.16, a: 0.01, at, bus: musBus });
    // lead: a wandering walk through the scale
    if (Math.random() < M.density) {
      deg = Math.max(0, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][(Math.random() * 7) | 0]));
      const n = M.root + M.scale[deg % 5] + 12 * Math.floor(deg / 5) + shift;
      tone({ type: M.lead, f: mtof(n), dur: spb * (Math.random() < 0.3 ? 2 : 0.9), vol: M.leadVol, a: 0.01, at, bus: musBus });
    }
    // percussion
    if (mood !== 'night' && s % 4 === 2) noise({ dur: 0.03, vol: mood === 'boss' ? 0.07 : 0.03, f: 7000, q: 1, at, bus:musBus });
    if (mood === 'boss' && s % 4 === 0) tone({ type: 'sine', f: 120, f2: 45, dur: 0.12, vol: 0.3, at, bus: musBus });
    if (mood === 'night' && s === 0 && bar % 2 === 0) tone({ type: 'sine', f: mtof(M.root + 24 + M.scale[(Math.random() * 5) | 0]), dur: 2.5, vol: 0.025, a: 0.6, at, bus: musBus });
    nextT += spb; step++;
  }
}
// camp-folk voices: a short babble of soft blips, pitched per speaker
// Their own bus lets a recording drop blips already scheduled.
let blips = null;
export function hushBabble() { blips?.disconnect(); blips = null; }
export function babble(base = 300, n = 6) {
  if (!ctx || muted || dialogue === 'text' || ctx.state !== 'running') return;
  if (!blips) { blips = ctx.createGain(); blips.connect(sfxBus); }
  for (let i = 0; i < n; i++) tone({ type: 'triangle', f: base * (0.88 + Math.random() * 0.4), dur: 0.05, vol: 0.05, at: i * 0.07 + Math.random() * 0.02, bus: blips });
}
export const bankInfo = () => ({ ctx: ctx && ctx.state, clips: Object.values(BUF).reduce((a, v) => a + v.length, 0), loops: Object.keys(LOOP) });

/* ---------- a car engine: two detuned saws and a growl of noise through a lowpass; pitch and brightness follow speed
   and throttle, it idles low when you stop and fades away when you get out ---------- */
let ENG = null;
export function engine(on, speed = 0, throttle = 0, bike = false) { // a bike screams higher, through six short gears
  if (!ctx) return; const t = ctx.currentTime;
  if (!ENG && on) {
    const g = ctx.createGain(); g.gain.value = 0; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 400; lp.Q.value = 2.5; lp.connect(g); g.connect(sfxBus);
    const a = ctx.createOscillator(), b = ctx.createOscillator(); a.type = b.type = 'sawtooth'; b.detune.value = 14; const ga = ctx.createGain(); ga.gain.value = 0.5; a.connect(ga); b.connect(ga); ga.connect(lp);
    const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 180; nf.Q.value = 1.2; const gn = ctx.createGain(); gn.gain.value = 0.35; n.connect(nf); nf.connect(gn); gn.connect(lp);
    a.start(); b.start(); n.start(); ENG = { g, lp, a, b, nf };
  }
  if (!ENG) return;
  // a gearbox of sorts: revs climb within each gear, drop a little at each change
  const s = Math.min(1.4, Math.abs(speed) / 300), G = bike ? 6.2 : 4.2, gear = Math.min(bike ? 6 : 4, Math.floor(s * G)), rev = s * G - gear, f = (38 + gear * 7 + rev * 46 + throttle * 6) * (bike ? 1.85 : 1);
  ENG.a.frequency.setTargetAtTime(f, t, 0.06); ENG.b.frequency.setTargetAtTime(f * 1.5, t, 0.06); ENG.nf.frequency.setTargetAtTime(120 + f * 2, t, 0.08);
  ENG.lp.frequency.setTargetAtTime((260 + throttle * 900 + s * 700) * (bike ? 1.6 : 1), t, 0.08); ENG.g.gain.setTargetAtTime(on ? 0.16 + throttle * 0.08 + s * 0.06 : 0, t, on ? 0.1 : 0.25);
}

// a police siren in the distance: a wailing two-oscillator tone, louder as the nearest car closes in (0..1)
let SIR = null;
// a helicopter overhead: low noise chopped by the rotor (about 11 beats a second), with a turbine whine on top
let ROT = null;
export function rotor(level = 0) {
  if (!ctx) return; const t = ctx.currentTime;
  if (!ROT && level > 0) { const g = ctx.createGain(); g.gain.value = 0; g.connect(sfxBus);
    const n = ctx.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 0.9;
    const chop = ctx.createGain(); chop.gain.value = 0.5; const lfo = ctx.createOscillator(); lfo.type = 'sawtooth'; lfo.frequency.value = 11; const lg = ctx.createGain(); lg.gain.value = 0.5; lfo.connect(lg); lg.connect(chop.gain);
    n.connect(lp); lp.connect(chop); chop.connect(g);
    const w = ctx.createOscillator(); w.type = 'triangle'; w.frequency.value = 1850; const wg = ctx.createGain(); wg.gain.value = 0.05; w.connect(wg); wg.connect(g);
    n.start(); lfo.start(); w.start(); ROT = { g }; }
  if (ROT) ROT.g.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.22, t, 0.4);
}
export function siren(level = 0) {
  if (!ctx) return; const t = ctx.currentTime;
  if (!SIR && level > 0) { const g = ctx.createGain(); g.gain.value = 0; const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 900; bp.Q.value = 0.8; bp.connect(g); g.connect(sfxBus);
    const a = ctx.createOscillator(); a.type = 'triangle'; const b = ctx.createOscillator(); b.type = 'square'; const gb = ctx.createGain(); gb.gain.value = 0.12; a.connect(bp); b.connect(gb); gb.connect(bp);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.45; const lg = ctx.createGain(); lg.gain.value = 260; lfo.connect(lg); lg.connect(a.frequency); lg.connect(b.frequency); a.frequency.value = b.frequency.value = 880; a.start(); b.start(); lfo.start(); SIR = { g }; }
  if (SIR) SIR.g.gain.setTargetAtTime(Math.max(0, Math.min(1, level)) * 0.07, t, 0.3);
}

// ---------- the car radio: three stations, each a small generative band playing through a car speaker ----------
// Every station has a four-bar chord loop, a bass line, drums and a lead whose phrase is drawn once per tune and
// then repeated with small changes, so it sounds written rather than random. 16th-note steps, scheduled ahead.
const STATIONS = {
  lofi: { name: 'Aozora Lo-fi', fm: '88.1', bpm: 76, swing: 0.18, wave: 'triangle', lp: 1100, chords: [[62, 65, 69, 72], [67, 71, 74, 77], [60, 64, 67, 71], [57, 60, 64, 67]], bass: [38, 43, 36, 33],
    kick: [0, 7, 10], snare: [4, 12], hat: 2, lead: 'sine', leadLp: 2400, scale: [0, 3, 5, 7, 10], root: 74, crackle: true, padVol: 0.035, leadVol: 0.05 },
  synth: { name: 'Neon Drive', fm: '101.5', bpm: 104, swing: 0, wave: 'sawtooth', lp: 1500, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], bass: [33, 29, 36, 31],
    kick: [0, 4, 8, 12], snare: [4, 12], hat: 1, lead: 'square', leadLp: 3200, arp: true, scale: [0, 2, 3, 7, 8], root: 69, padVol: 0.022, leadVol: 0.03, bass8: true },
  pop: { name: 'Sakura City Pop', fm: '92.7', bpm: 112, swing: 0.06, wave: 'triangle', lp: 2600, chords: [[65, 69, 72, 76], [64, 67, 71, 74], [62, 65, 69, 72], [60, 64, 67, 71]], bass: [41, 40, 38, 36],
    kick: [0, 6, 8], snare: [4, 12], hat: 2, lead: 'triangle', leadLp: 4200, scale: [0, 2, 4, 7, 9], root: 72, padVol: 0.03, leadVol: 0.055, slap: true },
};
export const RADIO = Object.fromEntries(Object.entries(STATIONS).map(([k, s]) => [k, { name: s.name, fm: s.fm }]));
let RAD = null;
export function radio(st) {
  if (!ctx) return;
  if (RAD && RAD.st === st) return;
  const t = ctx.currentTime;
  if (RAD) { const old = RAD; old.out.gain.setTargetAtTime(0, t, 0.08); clearInterval(old.timer); setTimeout(() => old.out.disconnect(), 600); RAD = null; }
  if (musBus) musBus.gain.setTargetAtTime(st ? 0 : 0.22 * vol.music, t, 0.3); // the radio takes over from the score
  if (!st || !STATIONS[st]) {syncScore();return;}
  const S = STATIONS[st], out = ctx.createGain(); out.gain.value = 0; out.gain.setTargetAtTime(0.9 * vol.music, t + 0.15, 0.2);
  const spk = ctx.createBiquadFilter(); spk.type = 'lowpass'; spk.frequency.value = 6500; const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 55; out.connect(hp).connect(spk).connect(sfxBus);
  // a lead phrase: 16 steps over two bars, notes on the scale, rests between; the second half answers the first
  const ph = []; for (let i = 0; i < 16; i++) ph.push(Math.random() < (S.arp ? 0 : i % 2 ? 0.25 : 0.6) ? S.scale[(Math.random() * 5) | 0] + (Math.random() < 0.25 ? 12 : 0) : null);
  RAD = { st, S, out, step: 0, next: t + 0.25, ph, timer: setInterval(radTick, 50) };
  syncScore();
}
function rv(o) { // one voice into the radio: oscillator(s) through a lowpass with a simple envelope
  const R = RAD, t = ctx.currentTime + o.at, g = ctx.createGain(), fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp || 2000; fl.Q.value = o.q || 0.7;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + (o.a || 0.006)); g.gain.setTargetAtTime(0.0001, t + Math.max(o.a || 0.006, o.dur * 0.6), o.dur * 0.35);
  fl.connect(g).connect(R.out);
  for (const d of o.det || [0]) { const os = ctx.createOscillator(); os.type = o.type; os.frequency.setValueAtTime(o.f, t); os.detune.value = d; if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur * 0.5); os.connect(fl); os.start(t); os.stop(t + o.dur + 0.3); }
}
function rn(o) { // a noise hit into the radio (snare, hats, vinyl)
  const t = ctx.currentTime + o.at, s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; fl.type = o.type || 'highpass'; fl.frequency.value = o.f; fl.Q.value = o.q || 0.7;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.vol, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
  s.connect(fl).connect(g).connect(RAD.out); s.start(t, Math.random() * 0.8); s.stop(t + o.dur + 0.02);
}
function radTick() {
  const R = RAD; if (!R || ctx.state !== 'running') return; const S = R.S, sp16 = 60 / S.bpm / 4;
  if(muted || !vol.music){R.next=ctx.currentTime+.05;return;}
  if(R.next<ctx.currentTime-.06)R.next=ctx.currentTime+.02;
  while (R.next < ctx.currentTime + 0.35) {
    const st = R.step % 16, bar = Math.floor(R.step / 16) % 4, at = R.next - ctx.currentTime + (st % 2 ? S.swing * sp16 : 0), ch = S.chords[bar];
    if (st === 0) for (const n of ch) rv({ type: S.wave, f: mtof(n), dur: sp16 * 15, vol: S.padVol, a: S.arp ? 0.02 : 0.12, lp: S.lp, det: [-7, 7], at }); // the chord
    if (S.arp && st % 2 === 0) rv({ type: 'square', f: mtof(ch[(st / 2) % ch.length] + 12), dur: sp16 * 1.6, vol: 0.022, lp: 2600, at }); // a running arpeggio
    const bn = S.bass[bar]; // bass: roots on the beat, a fifth or an octave in between
    if (S.bass8 ? st % 2 === 0 : [0, 6, 10].includes(st)) rv({ type: S.bass8 ? 'sawtooth' : S.slap ? 'square' : 'sine', f: mtof(bn + (st === 10 ? 7 : st === 6 && S.slap ? 12 : 0)), dur: sp16 * (S.bass8 ? 1.7 : 3), vol: S.slap ? 0.05 : 0.11, lp: S.bass8 ? 600 : S.slap ? 900 : 400, at });
    if (S.kick.includes(st)) rv({ type: 'sine', f: 140, f2: 42, dur: 0.22, vol: S.crackle ? 0.25 : 0.32, lp: 900, at });
    if (S.snare.includes(st)) { rn({ f: 1700, type: 'bandpass', q: 0.6, vol: S.crackle ? 0.07 : 0.11, dur: 0.16, at }); rv({ type: 'triangle', f: 210, f2: 160, dur: 0.08, vol: 0.05, lp: 1500, at }); }
    if (st % S.hat === 0) rn({ f: 7500, vol: (st % 4 === 2 ? 0.035 : 0.02) * (S.crackle ? 0.7 : 1), dur: st % 8 === 6 && !S.crackle ? 0.12 : 0.035, at });
    if (!S.arp && st % 2 === 0) { const n = R.ph[((R.step % 32) / 2) | 0]; if (n !== null && n !== undefined && bar !== 3) rv({ type: S.lead, f: mtof(S.root + n - (bar === 2 ? 2 : 0)), dur: sp16 * 2.6, vol: S.leadVol, a: 0.01, lp: S.leadLp, at }); }
    if (S.arp && st === 8 && bar % 2 === 1) { const n = R.ph.find(x => x !== null); rv({ type: 'sawtooth', f: mtof(S.root + (n ?? 7)), dur: sp16 * 6, vol: 0.02, a: 0.05, lp: 2200, det: [-10, 10], at }); }
    if (S.crackle && Math.random() < 0.12) rn({ f: 3000 + Math.random() * 4000, vol: 0.01 + Math.random() * 0.02, dur: 0.008, at });
    if (R.step % 128 === 127) for (let i = 0; i < 16; i++) if (Math.random() < 0.25) R.ph[i] = Math.random() < 0.5 ? null : S.scale[(Math.random() * 5) | 0]; // the tune drifts every few loops
    R.next += sp16; R.step++;
  }
}
export const radioNow = () => RAD ? RAD.st : null;

// ---------- Neon Beat: plays a rhythm-game song from its event list, a little ahead, on the music bus ----------
// Events are { t (seconds from the start), k: kick | snare | hat | clap | bass | chord | lead, m (midi), d (seconds) }.
let BT = null;
function beatVoice(e, at) {
  const B = sfxBus; // with the sound effects, so the song plays at the level you hear the game at
  if (e.k === 'kick') { tone({ type: 'sine', f: 160, f2: 42, dur: 0.16, vol: 0.16, at, bus: B }); tone({ type: 'triangle', f: 90, f2: 50, dur: 0.05, vol: 0.05, at, bus: B }); }
  else if (e.k === 'snare') { noise({ dur: 0.14, vol: 0.09, f: 1900, f2: 900, q: 0.7, at }); tone({ type: 'triangle', f: 210, f2: 140, dur: 0.07, vol: 0.035, at, bus: B }); }
  else if (e.k === 'clap') { for (let i = 0; i < 3; i++) noise({ dur: 0.05, vol: 0.05, f: 1500, q: 1.1, at: at + i * 0.012 }); }
  else if (e.k === 'hat') noise({ dur: e.d || 0.035, vol: e.v || 0.025, f: 8500, q: 1.2, at });
  else if (e.k === 'bass') { tone({ type: 'triangle', f: mtof(e.m), dur: e.d, vol: 0.075, a: 0.008, at, bus: B }); tone({ type: 'sine', f: mtof(e.m - 12), dur: e.d * 0.9, vol: 0.05, a: 0.01, at, bus: B }); }
  else if (e.k === 'chord') { for (const m of e.m) tone({ type: 'triangle', f: mtof(m), dur: e.d, vol: 0.013, a: 0.05, at, bus: B }); }
  else if (e.k === 'lead') { tone({ type: e.w || 'triangle', f: mtof(e.m), dur: e.d, vol: 0.04, a: 0.006, at, bus: B }); tone({ type: 'sine', f: mtof(e.m + 12), dur: e.d * 0.7, vol: 0.013, a: 0.006, at, bus: B }); }
}
export function beatStart(events, lead = 1.2) {
  if (!ctx) return null; beatStop(); const was = mood; music(null); const t0 = ctx.currentTime + lead;
  BT = { ev: events, i: 0, t0, was, id: setInterval(() => { if (!BT || !ctx) return; const now = ctx.currentTime; while (BT.i < BT.ev.length && BT.t0 + BT.ev[BT.i].t < now + 0.3) { const e = BT.ev[BT.i++], at = BT.t0 + e.t - now; if (at > -0.02) beatVoice(e, Math.max(0, at)); } }, 40) };
  return t0;
}
export function beatStop() { if (!BT) return; clearInterval(BT.id); const was = BT.was; BT = null; if (was) music(was); }
// the song clock, with the output's own delay taken off so notes line up with what you hear
export const beatClock = () => ctx ? ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0) : performance.now() / 1000;
export const beatTap = (lane) => { if (ctx && !muted) tone({ type: 'sine', f: [1320, 1480, 1660, 1760][lane] || 1400, dur: 0.05, vol: 0.035, a: 0.002 }); };
