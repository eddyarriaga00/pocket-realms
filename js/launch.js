import {createVault, recovery} from './vault.js';
import {rollKey} from './eclipse/memorial.js';
// Shared by the title and game. Restore slots and install preferences exactly
// once, even when the game module arrives long after a save was selected.
import { installOptions } from './options.js';
import { chooseJourney } from './title.js';
import { openAccount } from './pocket.js';
import { FLOORS } from './floors.js';

const $ = s => document.querySelector(s);
const VERSION_LINE = 'PocketRealms v3.7.0';
const initialSlot = (() => { try { return Math.min(3, Math.max(1, Math.floor(+localStorage.getItem('pocketrealms.slot')) || 1)); } catch { return 1; } })(), slotKey = i => 'pocketrealms.save.v2' + (i === 1 ? '' : '.s' + i);
/* a second copy of every save slot in IndexedDB (as Pocket City does). iPhones can clear a site's localStorage after a few
   weeks away; the copy brings the save back on the next launch. A slot you deleted yourself leaves a marker so it stays deleted */
const VAULT = createVault();
// Resolve the active slot before constructing the world. Restoring a backup must
// never navigate away from the player or race the first autosave.
{
  const backups = await Promise.race([VAULT.all().catch(() => ({})),
    new Promise(resolve => setTimeout(() => resolve({}), 2500))]);
  for (const k of [slotKey(1), slotKey(2), slotKey(3), rollKey]) {
    try {
      if (localStorage.getItem('pocketrealms.gone.' + k)) {
        VAULT.del(k);
        continue;
      }
      const primary = localStorage.getItem(k);
      const action = recovery(primary, backups[k], k === rollKey);
      const replacement = action==='restore'?backups[k]:
        k!==rollKey&&recovery(primary,backups[k+'.previous'])==='restore'?backups[k+'.previous']:null;
      if(replacement){
        localStorage.setItem(k,replacement);
        VAULT.restored??=new Set();
        VAULT.restored.add(k);
      }
      if (action === 'mirror' && k === slotKey(initialSlot)) VAULT.mirror(k, true);
    } catch {}
  }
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
const options = installOptions(SET, VERSION_LINE, saveSet);
$('#pocketLogin').onclick = openAccount;
const choice = chooseJourney(initialSlot, slotKey, VAULT, VERSION_LINE, FLOORS, BLADES);

if(new URLSearchParams(location.search).get('account')==='1'){
  const url=new URL(location.href);
  url.searchParams.delete('account');
  history.replaceState(history.state,'',url);
  openAccount();
}

export { choice, VAULT, slotKey, BLADES, VERSION_LINE, SET, SET_DEF, saveSet, options };
