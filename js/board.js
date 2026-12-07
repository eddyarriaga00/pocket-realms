/* PocketRealms concept board: the title scene, the real world map, the bestiary, and the update log. */
import { canvas, sprite, pixelize, drawHollow, SLIME, SHADE, HARE, WOLF, WOLF_PAL, heroSprites, HAIRS, makePine } from './art.js';
import { genWorld, renderMinimap, TILE_NAMES, TILE_COLORS, N, T } from './world.js';
import { titleScene } from './scene.js';

titleScene(document.getElementById('scene'));

// the actual island the prototype generates
const world = genWorld(20261207);
const map = document.getElementById('map'), mx = map.getContext('2d');
map.width = map.height = N; mx.drawImage(renderMinimap(world), 0, 0);
const sx = world.spawn.x / T, sy = world.spawn.y / T;
mx.fillStyle = '#0b1020'; mx.fillRect(sx - 3, sy - 3, 7, 7); mx.fillStyle = '#7be08f'; mx.fillRect(sx - 2, sy - 2, 5, 5);
document.getElementById('legend').innerHTML = [2, 3, 4, 5, 6, 1].map(i => `<span><i style="background:${TILE_COLORS[i][0]}"></i>${TILE_NAMES[i]}</span>`).join('')
  + '<span><i style="background:#7be08f;outline:2px solid #0b1020"></i>Shrine and bell</span>';

// bestiary and cast
const put = (id, src, scale) => { const c = document.getElementById(id), x = c.getContext('2d'); c.width = src.width; c.height = src.height; x.drawImage(src, 0, 0); c.style.width = src.width * scale + 'px'; };
put('bSlime', sprite(SLIME), 6);
put('bShade', sprite(SHADE), 5);
put('bHare', sprite(HARE), 6);
put('bWolf', sprite(WOLF[0], WOLF_PAL), 4);
const h = canvas(70, 92); drawHollow(h.getContext('2d'), 35, 26, 48, 0.6, { fade: 1.3 }); pixelize(h); put('bHollow', h, 2);
put('cHero', heroSprites().down[0], 5);
put('cMira', heroSprites(['#e0b23a', '#9a7420'], HAIRS.ink).down[0], 5);
put('cKes', heroSprites(['#b47cff', '#6b44b0'], HAIRS.ember).down[0], 5);
put('cPine', makePine(true, 1), 3);

// updates
fetch('updates.json', { cache: 'no-cache' }).then(r => r.json()).then(list => {
  document.getElementById('updates').innerHTML = list.map(u => `<li><div class="uh"><b>${u.name}</b><span>v${u.v} · ${u.date}</span></div>
    <ul>${u.lines.map(([k, t]) => `<li><em class="tag ${k}">${k}</em>${t}</li>`).join('')}</ul></li>`).join('');
}).catch(() => {});

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
