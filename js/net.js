/* PocketRealms: the network seam. The game only ever talks to a transport with send(msg) and onmessage. Today that
   transport is a BroadcastChannel, so every tab of the game on one device shares the world (open two tabs to try
   it). At milestone M3 a WebSocket transport to an authoritative server drops in behind the same interface. */

export class Net {
  constructor() {
    this.id = Math.random().toString(36).slice(2, 8);
    this.peers = new Map();
    this.handlers = {};
    try { this.ch = new BroadcastChannel('pocketrealms-v1'); this.ch.onmessage = e => this.recv(e.data); } catch { this.ch = null; }
    addEventListener('pagehide', () => this.post({ t: 'bye' }));
  }
  on(t, fn) { this.handlers[t] = fn; }
  post(m) { if (this.ch) this.ch.postMessage({ ...m, id: this.id }); }
  recv(m) {
    if (!m || m.id === this.id) return;
    if (m.t === 'state') {
      if ((m.floor || 1) !== (this.floor || 1)) { this.peers.delete(m.id); return; } // other floors are other worlds
      const p = this.peers.get(m.id);
      if (p) { Object.assign(p, m, { seen: performance.now() }); }
      else this.peers.set(m.id, { ...m, rx: m.x, ry: m.y, seen: performance.now() });
    } else if (m.t === 'bye') this.peers.delete(m.id);
    this.handlers[m.t]?.(m);
  }
  tick(dt) {
    const now = performance.now();
    for (const [id, p] of this.peers) {
      if (now - p.seen > 3000) { this.peers.delete(id); continue; }
      const k = 1 - Math.exp(-dt * 12); p.rx += (p.x - p.rx) * k; p.ry += (p.y - p.ry) * k; // smooth toward the last update
    }
  }
}
