// Budget at most five simulation ticks per render. Discard whole ticks
// after a stall but keep the fraction for the next frame.
export const STEP = 1 / 60;
export function fixedSteps(tick) {
  let fraction = 0;
  return {
    advance(seconds) {
      const total = fraction + seconds / STEP;
      const whole = Math.floor(total + 1e-10);
      fraction = Math.max(0, total - whole);
      for (let i = 0; i < Math.min(whole, 5); i++) tick(STEP);
    },
    reset() { fraction = 0; }
  };
}

// A jump interpolates toward old world coordinates. Clear it before the
// first movement update at the gate. Leave stats and cooldowns intact.
export function arriveAtGate(player, world) {
  const gate = world.objects.find(o => o.type === 'gate') || world.spawn;
  Object.assign(player, {
    x: gate.x, y: gate.y + 16, face: 'down', angle: Math.PI / 2,
    vx: 0, vy: 0, jT: 0, jz: 0, stuck: 0, dashT: 0, dashBuf: 0,
    pk: null, target: null, art: null, artBuf: null, buf: 0, trail: []
  });
}
