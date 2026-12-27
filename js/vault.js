import {parseSlot,usable} from './save-guard.js';
// Throttle each key independently. A pagehide flush must begin its write
// synchronously when the IndexedDB connection is already open.
export function mirrors(write, read, now = Date.now, failed = () => {}) {
  const last = new Map(), pending = new Map();
  function cancel(key) {
    clearTimeout(pending.get(key));
    pending.delete(key);
    last.delete(key);
  }
  function mirror(key, force = false) {
    const time = now();
    const delay = 15000 - (time - last.get(key));
    if (!force && delay > 0 && delay <= 15000) {
      if (!pending.has(key)) pending.set(key, setTimeout(() => mirror(key, true), delay));
      return;
    }
    cancel(key);
    try {
      const value = read(key);
      if (!value) { failed(key); return; }
      write(key, value);
      last.set(key, time);
    } catch { failed(key); }
  }
  return {mirror, cancel};
}

// savedAt is appended last. A second flush on pagehide mustn't evict a
// distinct previous checkpoint just because the wall clock moved.
const content = raw => raw.replace(/,"savedAt":\d+}$/, '}');

export function createVault() {
  let connection, opening;
  function db() {
    if (!opening) {
      opening = new Promise((resolve, reject) => {
        const request = indexedDB.open('pocketrealms', 1);
        request.onupgradeneeded = () => request.result.createObjectStore('saves');
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const database = connection = request.result;
          database.onversionchange = database.onclose = () => {
            database.close();
            if (database === connection) connection = opening = null;
          };
          resolve(database);
        };
      }).catch(error => { opening = null; throw error; });
    }
    return opening;
  }
  // A scheduled write, including a throttled one, is only a promise to
  // back up. An older transaction must never clear a newer pending status.
  const states = new Map(), latest = new Map();
  function status(key, state) {
    if (states.get(key) === state) return;
    states.set(key, state);
    vault.onstatus?.(key);
  }
  function change(operation, finish = () => {}) {
    function apply(database) {
      const tx = database.transaction('saves', 'readwrite');
      tx.oncomplete = () => finish(true);
      tx.onabort = () => finish(false);
      try { operation(tx.objectStore('saves')); }
      catch { tx.abort(); }
    }
    if (connection) {
      try { apply(connection); } catch { finish(false); }
    } else db().then(apply).catch(() => finish(false));
  }
  const queue = mirrors(
    (key, value) => {
      const ticket = latest.get(key);
      const slot = key.startsWith('pocketrealms.save.');
      const next = slot && parseSlot(value);
      if (slot && !usable(next)) throw Error('Invalid backup');
      change(store => {
        if (!slot) { store.put(value, key); return; }
        const old = store.get(key);
        old.onsuccess = () => {
          // A tab waiting for the database may have been superseded.
          if (localStorage.getItem(key) !== value) {
            if (latest.get(key) === ticket) status(key, 'stale');
            return;
          }
          const prior = old.result;
          if (next.memorial || next.stats?.lostForest?.mode === 'hardcore') {
            store.delete(key + '.previous');
          } else if (typeof prior === 'string' && content(prior) !== content(value)) {
            let previous;
            try { previous = parseSlot(prior); } catch { /* keep last good copy */ }
            if (usable(previous) && !previous.memorial && previous.stats?.lostForest?.mode !== 'hardcore')
              store.put(prior, key + '.previous');
          }
          store.put(value, key);
        };
      }, ok => {
        if (latest.get(key) === ticket && states.get(key) === 'pending') status(key, ok ? 'ready' : 'failed');
      });
    },
    key => localStorage.getItem(key), Date.now, key => status(key, 'failed')
  );
  function mirror(key, force = false) {
    latest.set(key, {});
    status(key, 'pending');
    queue.mirror(key, force);
  }
  function del(key) {
    queue.cancel(key);
    latest.delete(key);
    states.delete(key);
    // A replacement may already have been mirrored by another tab while
    // this connection was opening. Never delete that journey's backups.
    let primary;
    try{primary=localStorage.getItem(key)}catch{return}
    change(store => {
      if(localStorage.getItem(key)!==primary||!localStorage.getItem('pocketrealms.gone.'+key))return;
      store.delete(key);
      store.delete(key+'.previous');
    });
  }
  function removeSlot(key){
    // If storage is full, leave the primary intact instead of letting
    // the next launch silently resurrect a deleted journey from backup.
    const marker='pocketrealms.gone.'+key;
    localStorage.setItem(marker,'1');
    try{localStorage.removeItem(key)}
    catch(error){localStorage.removeItem(marker);throw error}
    del(key);
  }
  function forget(key) {
    try { localStorage.setItem('pocketrealms.gone.' + key, '1'); } catch {}
    del(key);
  }
  async function all() {
    const database = await db();
    return new Promise((resolve,reject) => {
      const values = Object.create(null);
      const tx = database.transaction('saves');
      tx.onabort = () => reject(tx.error);
      tx.oncomplete = () => resolve(values);
      const cursor = tx.objectStore('saves').openCursor();
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (!row) return;
        values[row.key] = row.value;
        row.continue();
      };
    });
  }
  const vault = {mirror, removeSlot, forget, del, all, status:key => states.get(key)};
  return vault;
}

// Keep readable legacy saves and future versions intact. Only recover a
// missing or unreadable primary from a recognizable backup of the same kind.
export function recovery(primary, backup, memorials = false) {
  if (primary === backup) return;
  function valid(value) {
    if (memorials) return Array.isArray(value) && value.every(r => r?.id && r.name);
    return usable(value);
  }
  if (primary) {
    try {
      const value = parseSlot(primary);
      if (!memorials && value?.v === 3 && valid(value)) return 'mirror';
      if (value != null && (memorials || value.v!==3 || value.memorial)) return;
    } catch { /* interrupted JSON write */ }
  }
  try { if (backup && valid(parseSlot(backup))) return 'restore'; } catch {}
}
