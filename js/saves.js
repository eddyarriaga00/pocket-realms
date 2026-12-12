// Slot one predates the slot selector and retains the original storage keys.
const LEGACY = 'pocketrealms.save.v1';
export const slotKey = i => 'pocketrealms.save.v2' + (i === 1 ? '' : '.s' + i);

export function selectedSlot(value) {
  return ['2', '3'].includes(value) ? Number(value) : 1;
}

export function readSlot(storage, slot) {
  const raw = storage.getItem(slotKey(slot));
  if (raw !== null || slot !== 1) return raw;
  return storage.getItem(LEGACY);
}

export function deleteSlot(storage, slot) {
  if (slot === 1) storage.removeItem(LEGACY);
  storage.removeItem(slotKey(slot));
}

const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const point = value => Array.isArray(value) && Number.isFinite(value[0]) && Number.isFinite(value[1]);

export function parseSave(raw) {
  const data = JSON.parse(raw);
  if (!record(data) || !record(data.inv) ||
      !['x', 'y', 'hp', 'food', 'warm', 't', 'day'].every(key => Number.isFinite(data[key]))) {
    throw new Error('Missing journey data');
  }
  for (const key of ['lvl', 'floor', 'maxFloor', 'maxHp', 'xp', 'quest']) {
    if (data[key] != null && !Number.isFinite(data[key])) throw new Error('Invalid ' + key);
  }
  for (const key of ['stats', 'look', 'floors', 'cleared', 'feats']) {
    if (data[key] != null && !record(data[key])) throw new Error('Invalid ' + key);
  }
  if (data.name != null && typeof data.name !== 'string') throw new Error('Invalid name');
  for (const floor of Object.values(data.floors ?? { 1: data })) {
    if (!record(floor)) throw new Error('Invalid floor');
    for (const key of ['fires', 'walls']) {
      const items = floor[key] ?? [];
      if (!Array.isArray(items) || !items.every(point)) throw new Error('Invalid ' + key);
    }
    if (floor.grave != null) {
      const items = floor.grave[2];
      if (!record(items) || !Object.values(items).every(n => Number.isSafeInteger(n) && n >= 0)) {
        throw new Error('Invalid grave inventory');
      }
    }
    for (const key of ['bed', 'grave']) {
      if (floor[key] != null && !point(floor[key])) throw new Error('Invalid ' + key);
    }
  }
  return data;
}

export function backupCode(raw) {
  return 'PR1:' + btoa(encodeURIComponent(raw).replace(/%([0-9A-F]{2})/g,
    (_, hex) => String.fromCharCode(parseInt(hex, 16))));
}

export function restoreCode(storage, slot, code) {
  if (!code.startsWith('PR1:')) throw new Error('Invalid backup prefix');
  const bytes = Uint8Array.from(atob(code.slice(4)), c => c.charCodeAt(0));
  const raw = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  parseSave(raw);
  storage.setItem(slotKey(slot), raw);
}

// Preferences can remain in memory when the browser blocks persistence.
export function preference(key) {
  try { return localStorage.getItem('pocketrealms.' + key); }
  catch { return null; }
}

export function setPreference(key, value) {
  try { localStorage.setItem('pocketrealms.' + key, value); }
  catch { /* Keep the current in-memory setting. */ }
}
