import assert from 'node:assert/strict';
import {bindHold} from '../js/hold-input.js';

function button(leave) {
  const target = new EventTarget();
  const events = [];
  const cancel = bindHold(target, {
    leave,
    start: () => events.push('held'),
    finish: () => events.push('tap'),
    cancel: () => events.push('cancel')
  });
  function send(type, id = 1) {
    target.dispatchEvent(Object.assign(new Event(type), {pointerId: id}));
  }
  return {events, send, cancel};
}
const {events, send, cancel} = button(false);
send('pointerdown');
send('pointerdown', 2);
send('pointerup', 2);
send('pointerleave');
assert.deepEqual(events, ['held']);
send('pointerup');
send('lostpointercapture');
assert.deepEqual(events, ['held', 'tap']);
for (const type of ['pointercancel', 'lostpointercapture', 'blur']) {
  send('pointerdown');
  if (type === 'blur') cancel();
  else send(type);
  send('pointerup');
  assert.deepEqual(events.slice(-2), ['held', 'cancel']);
}
const zoom = button(true);
zoom.send('pointerdown');
zoom.send('pointerleave');
zoom.send('pointerup');
assert.deepEqual(zoom.events, ['held','cancel']);
console.log('Multi-touch ownership, interruption, release and leave passed');
