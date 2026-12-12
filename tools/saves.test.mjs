import test from 'node:test';
import assert from 'node:assert/strict';
import { selectedSlot, slotKey, readSlot, deleteSlot, parseSave, backupCode, restoreCode } from '../js/saves.js';

const journey = {
  name: 'Café 星 🌙', inv: { berry: 3 }, x: 12, y: 24, hp: 90, food: 40, warm: 80,
  t: 0.1, day: 2, floors: { 1: { fires: [[5, 6, 70]], walls: [[1, 2, 'wall']] } },
};
const raw = JSON.stringify(journey);
function storage() {
  const values = new Map();
  return {
    getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: key => values.delete(key),
  };
}

test('only whole slot numbers are selected', () => {
  for (const input of [null, '', '0', '1.5', '4', 'NaN']) assert.equal(selectedSlot(input), 1);
  for (const i of [1, 2, 3]) assert.equal(selectedSlot(String(i)), i);
});

test('legacy data belongs only to slot one and stays deleted after a reset', () => {
  const db = storage();
  db.setItem('pocketrealms.save.v1', raw);
  assert.equal(readSlot(db, 1), raw);
  for (const i of [2, 3]) assert.equal(readSlot(db, i), null);
  db.setItem(slotKey(1), 'newer');
  assert.equal(readSlot(db, 1), 'newer');
  deleteSlot(db, 2);
  assert.equal(db.getItem('pocketrealms.save.v1'), raw);
  deleteSlot(db, 1);
  assert.equal(readSlot(db, 1), null);
});

test('PR1 preserves Unicode, inventory and structures in the chosen slot', () => {
  const db = storage();
  db.setItem(slotKey(1), 'original');
  const code = backupCode(raw);
  assert.equal(code, 'PR1:' + Buffer.from(raw).toString('base64'));
  restoreCode(db, 2, code);
  assert.deepEqual(parseSave(readSlot(db, 2)), journey);
  assert.equal(readSlot(db, 1), 'original');
  assert.equal(readSlot(db, 3), null);
});

test('bad imports leave existing progress intact', () => {
  const db = storage();
  db.setItem(slotKey(3), raw);
  const invalid = [
    { ...journey, floors: { 1: { grave: [10, 12] } } },
    { ...journey, floors: { 1: { grave: [10, 12, { wood: -1 }] } } },
    { inv: {} }, null, [], { ...journey, hp: null },
    { ...journey, inv: [] }, { ...journey, floors: { 1: { walls: [null] } } }];
  for (const code of ['bad', 'PR1:!', backupCode('{'), ...invalid.map(v => backupCode(JSON.stringify(v)))]) {
    assert.throws(() => restoreCode(db, 3, code));
    assert.equal(readSlot(db, 3), raw);
  }
});

test('storage errors propagate to the recovery screen', () => {
  const db = storage();
  db.setItem = () => { throw new Error('quota'); };
  assert.throws(() => restoreCode(db, 1, backupCode(raw)), /quota/);
});
