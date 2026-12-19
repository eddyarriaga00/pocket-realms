// Shared save labels and generation metadata. No world or art imports.
export const TILE_NAMES = ['Deep water', 'Water', 'Shore', 'Meadow', 'Pinewood', 'Frostfield', 'Crag'];
export const FLOORS = {
  1: { name: 'The Lost Forest', sub: 'Mountain country under a dimming sun', boss: 'The Hollow', tiles: TILE_NAMES, seed: 20261207 },
  5: { name: 'The Spire', sub: 'The top of the tower, at the end of Ada’s stair', boss: 'The Lattice', tiles: ['Void', 'Starwater', 'Gilt stone', 'Dusk lawn', 'Old orchard', 'Cloudfloor', 'Spire rock'], seed: 20261207 + 4099 },
  4: { name: 'Glassreach', sub: 'The white waste where the Lattice watches', boss: 'The Mirror', tiles: ['Deep glass', 'Glassmelt', 'Salt', 'Pale meadow', 'Crystal wood', 'Saltflat', 'Glass crag'], seed: 20261207 + 3041 },
  3: { name: 'Tidewood', sub: 'The drowned forest of the Tide Keeper', boss: 'The Tide Keeper', tiles: ['Deep tide', 'Tidewater', 'Silt', 'Moss meadow', 'Drowned wood', 'Mistflat', 'Wet slate'], seed: 20261207 + 2027 },
  2: { name: 'Ashgrove', sub: 'The burnt wood of the Cinder Stag', boss: 'The Cinder Stag', tiles: ['Deep lava', 'Lava', 'Black sand', 'Ash meadow', 'Charred wood', 'Cinderfield', 'Basalt'], seed: 20261207 + 1009 },
};
