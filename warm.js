// Paint ahead: the ground, the map and every picture the town needs are made in small slices between frames, so nothing stutters later.
const warmQ = []; let warmAt = 0; const dum = (() => { const c = document.createElement('canvas'); c.width = c.height = 2; return c.getContext('2d') })();
const warmLeft = () => warmQ.length - warmAt, mapReady = () => !!bigMap;
function warmStep(ms) { if (warmAt >= warmQ.length) { if (warmQ.length) { warmQ.length = 0; warmAt = 0 } return } const t0 = performance.now(); while (warmAt < warmQ.length && performance.now() - t0 < ms) { const f = warmQ[warmAt++]; try { f() } catch (e) { } } }
const warmMap = () => { for (let k = 0; k < CN * CN; k++) if (!mapHas.has(k % CN + '_' + (k / CN | 0))) warmQ.push(() => groundChunk(k % CN, k / CN | 0)); if (!bigMap) warmQ.push(() => townMap()) };
function warmSprites() {
  const d = dum, q = f => warmQ.push(f); for (let i = 0; i < 13; i++) q(() => treeSprite(i)); for (let i = 3; i < 9; i++) q(() => bushSprite(i)); for (let i = 0; i < 3; i++) q(() => { bushSprite(i); smokeS(i); gasS(i); fireS(i); fireS(i + 2); scorchS(); domeS(i + 1); vestS(i + 1) });
  for (const l of lamps.slice(0, 1)) { q(() => drawLamp(d, l, false, 1)); q(() => drawLamp(d, l, true, 1)) } for (const h of HOUSES) { q(() => { const f = h.fade; h.fade = 1; drawRoof(d, h, 1); h.fade = f }) } for (const o of solids) { if (o.k === 'wall' || o.k === 'win') q(() => drawWall(d, o, 1)); else if (o.k !== 'tree') q(() => drawSolid(d, o, 1)) } for (const p of props) q(() => drawProp(d, p, 1));
  q(() => { drawCart(d, { x: 0, y: 0, a: 0 }, 1); drawPot(d, { x: 0, y: 0, lit: true, t: 9 }, 1) }); for (const c of ['#57a8ff', '#c07bff', '#ffb52e', '#c9c3d6', ...Object.values(GLOWC)]) q(() => { glowS(c); raysS(c); beamS(c) });
  for (let w = 0; w < 10; w++) for (let r = 0; r < 4; r++) q(() => lootS({ k: 'gun', w, r })); for (const it of [...['light', 'medium', 'shell', 'heavy', 'nade'].map(a => ({ k: 'ammo', a, n: 9 })), ...[10, 20, 40].map(n => ({ k: 'tea', n })), ...[1, 2, 3].map(n => ({ k: 'pad', n })), { k: 'patch', n: 1 }, { k: 'bang', n: 1 }, { k: 'gas', n: 1 }, { k: 'marble', n: 1 }]) q(() => { lootS(it); itemSprite(it) }); q(() => { planeS(); supplyS(); cargoChute(); paintIsle() });
}
const warmFolk = L => { for (const p of L) warmQ.push(() => { layersOf(p.look, 4); legS(p.look, 4) }) };
