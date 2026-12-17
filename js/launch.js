import {rollKey} from './eclipse/memorial.js';
// Shared by the title and game. Restore slots and install preferences exactly
// once, even when the game module arrives long after a save was selected.
import { installOptions } from './options.js';
import { chooseJourney } from './title.js';
import { openAccount } from './pocket.js';
import { FLOORS } from './floors.js';

const $ = s => document.querySelector(s);
const VERSION_LINE = 'PocketRealms v2.35.0';
const initialSlot = (() => { try { return Math.min(3, Math.max(1, Math.floor(+localStorage.getItem('pocketrealms.slot')) || 1)); } catch { return 1; } })(), slotKey = i => 'pocketrealms.save.v2' + (i === 1 ? '' : '.s' + i);
/* a second copy of every save slot in IndexedDB (as Pocket City does). iPhones can clear a site's localStorage after a few
   weeks away; the copy brings the save back on the next launch. A slot you deleted yourself leaves a marker so it stays deleted */
const VAULT = (() => { let dbp = null, connection = null, lastPut = 0, pend = 0;
  const db = () => dbp || (dbp = new Promise((res, rej) => { try { const q = indexedDB.open('pocketrealms', 1); q.onupgradeneeded = () => q.result.createObjectStore('saves'); q.onsuccess = () => { connection = q.result; res(connection); }; q.onerror = () => rej(q.error); } catch (e) { rej(e); } }));
  // Start the transaction synchronously during pagehide. A queued promise
  // callback may never run once the browser freezes the document.
  function put(k, v) {
    const write = d => {
      const tx = d.transaction('saves', 'readwrite');
      tx.objectStore('saves').put(v, k);
      tx.commit?.();
    };
    if (connection) write(connection);
    else db().then(write).catch(() => {});
  }
  const del = k => db().then(d => { d.transaction('saves', 'readwrite').objectStore('saves').delete(k); }).catch(() => {});
  const all = () => db().then(d => new Promise(res => { const out = {}, q = d.transaction('saves').objectStore('saves').openCursor(); q.onsuccess = () => { const c = q.result; if (c) { out[c.key] = c.value; c.continue(); } else res(out); }; q.onerror = () => res({}); })).catch(() => ({}));
  const mirror = (k, now) => { const t = Date.now(); if (!now && t - lastPut < 15000) { if (!pend) pend = setTimeout(() => { pend = 0; mirror(k, true); }, 15000); return; } lastPut = t; try { const v = localStorage.getItem(k); if (v) put(k, v); } catch {} };
  const forget = k => { try { localStorage.setItem('pocketrealms.gone.' + k, '1'); } catch {} del(k); };
  return { mirror, forget, del, all };
})();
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
      if (backups[k] && !primary) localStorage.setItem(k, backups[k]);
      // Repair an interrupted mirror from the authoritative local checkpoint.
      if (k === slotKey(initialSlot) && primary && primary !== backups[k]) {
        const checkpoint = JSON.parse(primary);
        if (checkpoint.memorial || checkpoint.v === 3 && checkpoint.inv && Number.isFinite(checkpoint.x) &&
            Number.isFinite(checkpoint.y)) VAULT.mirror(k, true);
      }
    } catch {}
  }
}
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
const BLADES = ['', 'Old Blade', 'Spark Blade', 'Iron Blade', 'Stormglass Blade', 'Emberbrand'];
// settings, with the controls ones: camera speed (sens %), invert look, aim assist, sprint at full tilt, vibration, left-handed layout,
// joystick size and visibility (%), and mouse look (pointer lock) on a computer
const SET_DEF = { soundtrack:1, reduceMotion:matchMedia('(prefers-reduced-motion: reduce)').matches, shake: true, autocam: true, jpop: true, aim: true, sprint: true, vib: true, plock: true, lefty: false, invY: false, sens: 100, stickSz: 100, stickOp: 100, view: 46, steering: 100, guidance: true, chatter: true, saver: false };
const SET = (() => { try { return { ...SET_DEF, ...JSON.parse(localStorage.getItem('pocketrealms.settings') || '{}') }; } catch { return { ...SET_DEF }; } })();
function saveSet() {
  try { localStorage.setItem('pocketrealms.settings', JSON.stringify(SET)); return true; }
  catch { return false; }
}
const options = installOptions(SET, VERSION_LINE, saveSet);
$('#pocketLogin').onclick = openAccount;
const choice = chooseJourney(initialSlot, slotKey, VAULT, VERSION_LINE, FLOORS, BLADES);

export { choice, VAULT, slotKey, BLADES, VERSION_LINE, SET, SET_DEF, saveSet, options };
