// A second finger must never release the first finger's action. Cancel
// pending work on interruptions without synthesizing a tap on resume.
export function bindHold(element, {start, finish, cancel, leave = false}) {
  let owner = null;
  function stop() {
    if (owner === null) return;
    owner = null;
    cancel();
  }
  element.addEventListener('pointerdown', event => {
    if (owner !== null) return;
    owner = event.pointerId;
    if (!leave && event.isTrusted) element.setPointerCapture?.(owner);
    start(event);
  });
  element.addEventListener('pointerup', event => {
    if (event.pointerId !== owner) return;
    owner = null;
    (finish || cancel)(event);
  });
  const interrupt = event => {
    if (event.pointerId === owner) stop();
  };
  for (const type of ['pointercancel', 'lostpointercapture']) element.addEventListener(type, interrupt);
  if (leave) element.addEventListener('pointerleave', interrupt);
  return stop;
}
