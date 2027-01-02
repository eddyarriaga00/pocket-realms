import {createVault, recovery} from './vault.js';
import {rollKey} from './eclipse/memorial.js';
// Shared by the title and game. Restore slots and install preferences exactly
// once, even when the game module arrives long after a save was selected.
import { sfx } from './audio.js';
import { installOptions } from './options.js';
import { chooseJourney } from './title.js';
import { openAccount } from './pocket.js';
import { FLOORS } from './floors.js';
import { watchViewport } from './game-viewport.js';

const $ = s => document.querySelector(s);
const VERSION_LINE = 'PocketRealms v3.8.307';
watchViewport();
const initialSlot = (() => { try { return Math.min(3, Math.max(1, Math.floor(+localStorage.getItem('pocketrealms.slot')) || 1)); } catch { return 1; } })(), slotKey = i => 'pocketrealms.save.v2' + (i === 1 ? '' : '.s' + i);
const VAULT = createVault();
VAULT.unrestored = new Set();
// Keep the title responsive on slow storage. A missing primary isn't a free
// slot until the backup lookup finishes. Always re-read the primary then.
const keys = [slotKey(1), slotKey(2), slotKey(3), rollKey];
async function discover() {
  const backups = await VAULT.all().catch(() => null);
  if (!backups) return;
  for (const k of keys) {
    try {
      const primary = localStorage.getItem(k);
      const marker='pocketrealms.gone.'+k;
      if (localStorage.getItem(marker)) {
        if(primary===null){VAULT.del(k);continue}
        // A new primary was committed before the old marker was cleared.
        localStorage.removeItem(marker);
      }
      const action = recovery(primary, backups[k], k === rollKey);
      const replacement = action==='restore'?backups[k]:
        k!==rollKey&&recovery(primary,backups[k+'.previous'])==='restore'?backups[k+'.previous']:null;
      if(replacement){
        // Don't advertise an empty slot if the intact backup won't fit.
        try { localStorage.setItem(k,replacement); }
        catch { VAULT.unrestored.add(k); continue; }
        VAULT.restored??=new Set();
        VAULT.restored.add(k);
      }
      if (action === 'mirror' || (replacement && replacement !== backups[k])) VAULT.mirror(k, true);
    } catch {}
  }
}
const discovery = discover();
let timer;
const slow = await Promise.race([discovery, new Promise(resolve => {
  timer = setTimeout(() => resolve(true), 2500);
})]);
clearTimeout(timer);
if (slow) {
  VAULT.checking = new Set(keys.filter(k => {
    try { return !localStorage.getItem(k) && !localStorage.getItem('pocketrealms.gone.' + k); }
    catch { return false; }
  }));
  VAULT.discovery = discovery.then(() => VAULT.checking.clear());
}
const BLADES = ['', 'Old Blade', 'Spark Blade', 'Iron Blade', 'Stormglass Blade', 'Emberbrand'];
// settings, with the controls ones: camera speed (sens %), invert look, aim assist, sprint at full tilt, vibration, left-handed layout,
// joystick size and visibility (%), and mouse look (pointer lock) on a computer
const SET_DEF = { longDays:false, lightWeather:false, storyScore:true, soundtrack:1, reduceMotion:matchMedia('(prefers-reduced-motion: reduce)').matches, shake: true, autocam: true, jpop: true, aim: true, sprint: true, vib: true, plock: true, lefty: false, invY: false, sens: 100, stickSz: 100, stickOp: 100, view: 46, steering: 100, guidance: true, chatter: true, saver: false };
const SET = (() => { try { return { ...SET_DEF, ...JSON.parse(localStorage.getItem('pocketrealms.settings') || '{}') }; } catch { return { ...SET_DEF }; } })();
function saveSet() {
  try { localStorage.setItem('pocketrealms.settings', JSON.stringify(SET)); return true; }
  catch { return false; }
}
const options = installOptions(SET, VERSION_LINE, saveSet, sfx);
$('#pocketLogin').onclick = openAccount;
const choice = chooseJourney(initialSlot, slotKey, VAULT, VERSION_LINE, FLOORS, BLADES);

// Start the Classic graph alongside the renderer and game, only after
// the picker commits. game.js observes any rejection via the boot retry UI.
export const classicReady = choice.then(j=>j.isClassic ? import('./classic.js') : null);
classicReady.catch(()=>{});

if(new URLSearchParams(location.search).get('account')==='1'){
  const url=new URL(location.href);
  url.searchParams.delete('account');
  history.replaceState(history.state,'',url);
  openAccount();
}

export { choice, VAULT, slotKey, BLADES, VERSION_LINE, SET, SET_DEF, saveSet, options };
