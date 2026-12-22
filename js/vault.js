// Throttle each key independently. A pagehide flush must begin its write
// synchronously when the IndexedDB connection is already open.
export function mirrors(write, read, now = Date.now) {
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
      if (!value) return;
      write(key, value);
      last.set(key, time);
    } catch { /* localStorage remains authoritative if the mirror is unavailable */ }
  }
  return {mirror, cancel};
}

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
  function change(operation) {
    function apply(database) {
      const tx = database.transaction('saves', 'readwrite');
      operation(tx.objectStore('saves'));
      tx.commit?.();
    }
    if (connection) apply(connection);
    else db().then(apply).catch(() => {});
  }
  const {mirror, cancel} = mirrors(
    (key, value) => change(store => store.put(value, key)),
    key => localStorage.getItem(key)
  );
  function del(key) {
    cancel(key);
    try { change(store => store.delete(key)); } catch { /* deletion marker remains */ }
  }
  function forget(key) {
    try { localStorage.setItem('pocketrealms.gone.' + key, '1'); } catch {}
    del(key);
  }
  async function all() {
    const database = await db();
    return new Promise(resolve => {
      const values = Object.create(null);
      const cursor = database.transaction('saves').objectStore('saves').openCursor();
      cursor.onsuccess = () => {
        const row = cursor.result;
        if (!row) return resolve(values);
        values[row.key] = row.value;
        row.continue();
      };
      cursor.onerror = () => resolve({});
    });
  }
  return {mirror, forget, del, all};
}

// Keep readable legacy saves and future versions intact. Only recover a
// missing or unreadable primary from a recognizable backup of the same kind.
export function recovery(primary, backup, memorials = false) {
  if (primary === backup) return;
  function valid(value) {
    if (memorials) return Array.isArray(value) && value.every(r => r?.id && r.name);
    if (value?.memorial) return !!(value.memorial.id && value.memorial.name);
    return value?.inv && typeof value.inv === 'object' && !Array.isArray(value.inv)
      && Number.isFinite(value.x) && Number.isFinite(value.y);
  }
  if (primary) {
    try {
      const value = JSON.parse(primary);
      if (!memorials && value?.v === 3 && valid(value)) return 'mirror';
      if (value != null) return;
    } catch { /* interrupted JSON write */ }
  }
  try { if (backup && valid(JSON.parse(backup))) return 'restore'; } catch {}
}
