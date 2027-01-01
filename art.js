// Art: everything is drawn with canvas shapes, no image files.
const INK = '#2b2733';
const TIERS = [{ n: 'Common', c: '#c9c3d6', m: 1 }, { n: 'Rare', c: '#57a8ff', m: 1.07 }, { n: 'Epic', c: '#c07bff', m: 1.14 }, { n: 'Legendary', c: '#ffb52e', m: 1.22 }];
const AMMO = { light: { n: 'Light ammo', c: '#f2c25a' }, medium: { n: 'Rifle ammo', c: '#7fbf6a' }, shell: { n: 'Shells', c: '#ff7a5a' }, heavy: { n: 'Heavy ammo', c: '#8fb4ff' }, nade: { n: 'Launcher rounds', c: '#ffb347' } };
// d damage, rate seconds between shots, len muzzle distance, snd sound shape
const GUNS = [
  { n: 'Pistol', a: 'light', d: 30, rate: .23, spd: 1050, spread: .028, pel: 1, rng: 640, mag: 14, rel: .4, len: 25, kick: 3, snd: [520, 150, .1, 2600] },
  { n: 'SMG', a: 'light', d: 19, rate: .1, spd: 1050, spread: .075, pel: 1, rng: 560, mag: 32, rel: .55, len: 33, kick: 2.4, snd: [440, 190, .07, 3000] },
  { n: 'Pump Shotgun', a: 'shell', d: 12, rate: .85, spd: 950, spread: .17, pel: 9, rng: 350, mag: 6, rel: .7, len: 46, kick: 8, snd: [150, 45, .26, 1100] },
  { n: 'Assault Rifle', a: 'medium', d: 26, rate: .16, spd: 1250, spread: .042, pel: 1, rng: 820, mag: 28, rel: .6, len: 46, kick: 3.4, snd: [330, 95, .12, 2000] },
  { n: 'Sniper Rifle', a: 'heavy', d: 92, rate: 1.2, spd: 2100, spread: .003, pel: 1, rng: 1300, mag: 5, rel: .85, len: 56, kick: 9, snd: [260, 40, .42, 1500] },
  { n: 'Machine Gun', a: 'medium', d: 21, rate: .115, spd: 1200, spread: .075, pel: 1, rng: 780, mag: 70, rel: 1.1, len: 48, kick: 3, slow: .82, snd: [260, 80, .11, 1700] },
  { n: 'Grenade Launcher', a: 'nade', d: 88, rate: 1, spd: 620, spread: .025, pel: 1, rng: 660, mag: 6, rel: 1, len: 36, kick: 8, boom: 105, snd: [190, 60, .2, 700] },
  { n: 'Revolver', a: 'heavy', d: 52, rate: .5, spd: 1350, spread: .02, pel: 1, rng: 760, mag: 6, rel: .6, len: 32, kick: 7, snd: [230, 55, .24, 1700] },
  { n: 'Marksman Rifle', a: 'heavy', d: 42, rate: .36, spd: 1600, spread: .012, pel: 1, rng: 1020, mag: 12, rel: .7, len: 52, kick: 6, snd: [290, 60, .24, 1800] },
  { n: 'Double Barrel', a: 'shell', d: 11, rate: .34, spd: 950, spread: .23, pel: 11, rng: 280, mag: 2, rel: .5, len: 44, kick: 9, snd: [130, 38, .3, 950] }];

// Flat style: no outlines anywhere. The spare last argument of old calls is ignored.
let SOFT = false; const inkOn = g => { g.lineWidth = .01; g.strokeStyle = '#0000' };
function E(g, x, y, rx, ry, c) { rx = Math.max(.1, rx); ry = Math.max(.1, ry); g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, TAU); if (!LINES || !solidC(c)) { g.fillStyle = c; g.fill(); return } const m = Math.min(rx, ry) * 2; g.fillStyle = m > 7 ? partFill(g, c, y - ry, ry * 2) : c; g.fill(); if (m > 4.6) partLine(g, c, m) }
function B(g, x, y, w, h, r, c) { if (!LINES || !solidC(c)) { g.fillStyle = c; if (!r) { g.fillRect(x, y, w, h); return } g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); return } const m = Math.min(w, h); g.fillStyle = m > 7 ? partFill(g, c, y, h) : c; g.beginPath(); r ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); if (m > 3.4) partLine(g, c, m) }
function Poly(g, pts, c) { g.beginPath(); let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9; for (const p of pts) { g.lineTo(p[0], p[1]); if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0] } g.closePath(); if (!LINES || !solidC(c)) { g.fillStyle = c; g.fill(); return } const m = Math.min(y1 - y0, x1 - x0); g.fillStyle = m > 7 ? partFill(g, c, y0, y1 - y0) : c; g.fill(); if (m > 4) partLine(g, c, m) }

// Static ground, cached in chunks
const CH = 550, chunks = {};
const sprites = {};
function sprite(key, w, h, fn) { if (sprites[key]) return sprites[key]; const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; const g = c.getContext('2d'); g.scale(2, 2); fn(g); c.w = w; c.h = h; return sprites[key] = c }
// trees, buildings and props live in town.js, build.js and things.js
