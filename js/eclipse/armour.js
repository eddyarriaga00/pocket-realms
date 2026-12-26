// Field armour is a separate layer. It never rewrites the heirloom cloak,
// Cinderplate's permanent bonus, base HP, or the player's selected outfit.
export const ARMOUR = [
  {
    id: 'barkVest',
    name: 'Birchguard vest',
    cost: { wood: 4, hide: 1 },
    note: 'Sew split birch strips into hide. Stops 1 damage per hit, or 3 when you’re down to a quarter of your health.',
    tint: [1.48, 1.12, 0.63],
    color: '#e4ba78',
    mark: 'M12 26 20 18 28 26 M12 31 20 23 28 31',
  },
  {
    id: 'ironCoat',
    name: 'River iron coat',
    cost: { iron: 4, hide: 3, wood: 2 },
    note: 'Lace small iron plates over a hide lining. Stops 3 damage from every combat hit, day or night.',
    tint: [0.7, 1.34, 1.82],
    color: '#9dc5de',
    mark: 'M11 18H29M11 23H29M12 28H28M16 18V23M23 23V28',
  },
  {
    id: 'nightMantle',
    name: 'Shadeweave mantle',
    cost: { essence: 5, gel: 3, hide: 2 },
    note: 'Bind shade essence into the weave. Stops 5 damage at night and 1 by day. Changes with the light, even on the road.',
    tint: [0.96, 0.76, 1.94],
    color: '#c1a4ef',
    mark: 'M23 15A7 7 0 1 0 27 26Q17 25 23 15Z',
  },
];
const byId = new Map(ARMOUR.map((piece) => [piece.id, piece]));
// JSON drops properties like armour.barkVest when a legacy kit is an
// array. Only recover a known worn piece from that broken layout. An
// ordinary ownership record always takes precedence over the worn ID.
export function restoreArmour(stats) {
  const pieces = stats.armour;
  if (pieces == null) return;
  if (Array.isArray(pieces)) {
    const owned = {};
    for (const id of pieces) if (byId.has(id)) owned[id] = true;
    if (byId.has(stats.wornArmour)) owned[stats.wornArmour] = true;
    stats.armour = owned;
  } else if (typeof pieces !== 'object') {
    stats.armour = {};
  }
}
export function wornArmour(stats) {
  const id = stats.wornArmour;
  return id && stats.armour?.[id] === true ? byId.get(id) : undefined;
}
export function wearArmour(stats, id) {
  if (!byId.has(id) || stats.armour?.[id] !== true) return false;
  if (stats.wornArmour === id) delete stats.wornArmour;
  else stats.wornArmour = id;
  return true;
}
export function protection(id, night, player) {
  if (id === 'barkVest') return player.hp <= player.maxHp * 0.25 ? 3 : 1;
  if (id === 'ironCoat') return 3;
  if (id === 'nightMantle') return night ? 5 : 1;
  return 0;
}
export function afterArmour(damage, cause, player, night) {
  if (damage <= 1 || !['Combat', 'Monster attack'].includes(cause))
    return damage;
  const piece = wornArmour(player.stats);
  return piece
    ? Math.max(1, damage - protection(piece.id, night, player))
    : damage;
}
export function armourIcon(piece) {
  return `<svg class="armourIcon" viewBox="0 0 40 40" aria-hidden="true" fill="none" stroke="${piece.color}" stroke-linejoin="round" stroke-width="1.55"><path fill="${piece.color}22" d="M12 5 5 9 3 17 9 20 10 33 20 37 30 33 31 20 37 17 35 9 28 5 24 4Q20 11 16 4Z"/><path d="M12 5Q20 19 28 5M10 11 9 20M30 11 31 20M10 31 20 34 30 31"/><path d="${piece.mark}"/></svg>`;
}
