// Adapt only after sustained pressure. A loading stall counts for at most 100 ms.
export function qualityMonitor(minScale) {
  let slow = 0, fast = 0;
  return function sample(seconds, scale, tier) {
    if (!(seconds > 0)) return;
    const dt = Math.min(seconds, 0.1);
    if (seconds > 0.034) {
      slow += dt;
      fast = 0;
    } else if (seconds < 0.02) {
      fast += dt;
      slow = Math.max(0, slow - dt * 0.5);
    } else {
      // At a stable 30 FPS, old spikes must not add up indefinitely.
      slow = Math.max(0, slow - dt);
      fast = Math.max(0, fast - dt);
    }

    if (slow > 1.6 && scale > minScale) {
      scale = Math.max(minScale, (Math.round(scale * 10) - 1) / 10);
    } else if (slow > 3 && tier < 3) {
      tier++;
    } else if (fast > 5 && tier > 0) {
      tier--;
    } else if (fast > 4 && tier === 0 && scale < 1) {
      scale = Math.min(1, (Math.round(scale * 10) + 1) / 10);
    } else {
      return;
    }
    slow = fast = 0;
    return { scale, tier };
  };
}
