// Loot: guns and supplies lie on floors and beside stands, never on a road. Airdrops: a cargo plane, a parachute, one big box.
const LEAN = { tea: 'tea', pad: 'pad', patch: 'patch', bang: 'bang', ammo: 'ammo' };
const onGround = c => c >= 0 && reach[c];
// can a person of full width walk up to this spot?
function walkTo(x, y) { const c = sideCell(x, y); if (!onGround(c)) return false; const u = c % NN * NC + 20, v = (c / NN | 0) * NC + 20, d = Math.hypot(u - x, v - y); if (d > 74) return false; for (let k = 0; k < d; k += 7) if (bump(x + (u - x) * k / d, y + (v - y) * k / d, 15.3)) return false; return true }
function rollGun(k, luck, least = 0) { const t = Math.random() + luck; return { w: pickOf(k), r: Math.max(least, t > 1.14 ? 3 : t > .93 ? 2 : t > .62 ? 1 : 0) } }
// three full magazines beside every gun, never a silly number for the big ones
const ammoBy = w => { const G = GUNS[w]; return Math.min(G.mag * 3, { light: 90, medium: 90, shell: 24, heavy: 30, nade: 8 }[G.a] ?? 30) };
function layGun(x, y, u) {
  drop(x, y, { k: 'gun', w: u.w, r: u.r, mag: GUNS[u.w].mag });
  // its ammo lies right beside it, on open floor
  for (const [a, b] of [[27, 9], [-27, 9], [22, -18], [-22, -18], [0, 28], [0, -28], [19, 12], [-19, 12], [0, -20], [18, -8], [-18, -8]]) if (!bump(x + a, y + b, 15.5) && clear({ x, y }, { x: x + a, y: y + b }, 'bul') && terrAt(x + a, y + b) !== 1) return drop(x + a, y + b, { k: 'ammo', a: GUNS[u.w].a, n: ammoBy(u.w) }); drop(x, y + 16, { k: 'ammo', a: GUNS[u.w].a, n: ammoBy(u.w) });
}
function layGoods(x, y, k, lean) {
  const r = Math.random(), kind = lean && Math.random() < .45 ? lean === 'bang' && Math.random() < .4 ? 'gas' : LEAN[lean] : r < .38 ? 'ammo' : r < .6 ? 'tea' : r < .78 ? 'pad' : r < .885 ? 'patch' : r < .935 ? 'bang' : r < .97 ? 'gas' : 'marble';
  if (kind === 'ammo') { const a = Math.random() < .6 ? GUNS[pickOf(k)].a : pickOf(['light', 'medium', 'shell', 'heavy']); return drop(x, y, { k: 'ammo', a, n: { light: 60, medium: 60, shell: 16, heavy: 20 }[a] }) }
  if (kind === 'tea') { drop(x, y, { k: 'tea', n: lean === 'tea' && Math.random() < .5 ? 40 : pickOf(JUICE) }); if (Math.random() < .45) for (const [a, b] of [[24, 8], [-24, 8], [0, 24], [0, -22]]) if (!bump(x + a, y + b, 15.5) && clear({ x, y }, { x: x + a, y: y + b }, 'bul') && terrAt(x + a, y + b) !== 1) { drop(x + a, y + b, { k: 'tea', n: 10 }); break } return } if (kind === 'pad') { const q = Math.random() + (lean === 'pad' ? .2 : 0); return drop(x, y, { k: 'pad', n: q < .55 ? 1 : q < .92 ? 2 : 3 }) } if (kind === 'patch') return drop(x, y, { k: 'patch', n: 1 }); drop(x, y, { k: kind, n: kind === 'marble' ? 3 : 2 });
}
// open floor in a building, spread over its rooms
function floorSpots(h, n) {
  const L = [], out = []; for (let y = h.y + 40; y < h.y + h.h - 24; y += 17) for (let x = h.x + 32; x < h.x + h.w - 30; x += 17) { const p = { x: x + rnd(-4, 4), y: y + rnd(-4, 4) }; if (bump(p.x, p.y, 21) || doorsOf(h).some(d => Math.hypot(d.x - p.x, d.y - p.y) < 40)) continue; if (walkTo(p.x, p.y)) L.push(p) }
  while (out.length < n && L.length) { let b = null, m = -1; for (let i = 0; i < 14; i++) { const p = pickOf(L), d = Math.min(400, ...out.map(q => dist(p, q))); if (d > m) { m = d; b = p } } if (m < 42) break; out.push(b) } return out;
}
function stockTown() {
  reach = null; openCell(WX(2200), WY(2000)); for (const b of bushes) b.juice = Math.random() < .3 ? pickOf([10, 10, 20]) : 0;
  for (const h of HOUSES) {
    const q = STOCK[h.t], A = (h.w * h.h) / (h.w0 * h.h0) - 1, g = q.g[0] + (Math.random() * (q.g[1] - q.g[0] + 1) | 0) + 1 + Math.round(q.g[1] * A * .22); let L = floorSpots(h, g + Math.ceil(q.s * (1.5 + A * .2)) + 1);
    if (h.t === 'bank') { const v = { x: h.x + 188 * h.w / h.w0, y: h.y + 72 * h.h / h.h0 }; layGun(v.x, v.y, { w: pickOf([3, 4, 5, 8]), r: 3 }); L = L.filter(p => dist(p, v) > 52) }
    // nearly every building has a vest somewhere, the police station a good one
    if (L.length > g && (h.t === 'police' || Math.random() < .62)) { const p = L.pop(), q = Math.random(); drop(p.x, p.y, { k: 'pad', n: h.t === 'police' ? q < .5 ? 2 : 3 : q < .6 ? 1 : q < .92 ? 2 : 3 }) }
    L.forEach((p, i) => i < g ? layGun(p.x, p.y, rollGun(q.k, q.l || 0)) : layGoods(p.x, p.y, q.k, q.x));
  }
  OUTSIDE.forEach(([x, y], i) => { let p = null; for (let r = 0; r < 60 && !p; r += 6) for (let a = 0; a < 8; a++) { const u = x + Math.cos(a * .785) * r, v = y + Math.sin(a * .785) * r, t = terrAt(u, v); if (t !== 1 && t !== 2 && !bump(u, v, 20) && walkTo(u, v) && roadGap(u, v) > 66) { p = { x: u, y: v }; break } } if (!p) return; const pl = placeAt(p.x, p.y), s = pl ? pl.s : 1; (i + (Math.random() * 2 | 0)) % 2 ? layGun(p.x, p.y, rollGun([0, 1, 2, 3, 7, 9, 8], (s - 1) * .06)) : layGoods(p.x, p.y, [0, 1, 2, 3], null) });
}
const KARTS = [[1660, 640], [2990, 1130], [1010, 650], [3520, 3470], [2960, 3860], [2300, 2760], [5120, 1340], [5230, 4760], [2160, 5160], [4180, 5560], [5180, 6120], [1420, 6200], [4860, 2220]].map(([x, y]) => spotOf(x, y));
const parkCarts = () => KARTS.map(([x, y], n) => { for (let r = 0; r < 300; r += 8) for (let a = 0; a < 10; a++) { const u = x + Math.cos(a * .628) * r, v = y + Math.sin(a * .628) * r, t = terrAt(u, v); if (![1, 2, 4, 5].includes(t) && !bump(u, v, 34) && !bump(u - 48, v, 24) && !bump(u + 48, v, 24) && !bump(u, v - 40, 20) && roadGap(u, v) > 84 && !items.some(o => Math.hypot(o.x - u, o.y - v) < 50) && reach[(u / NC | 0) + (v / NC | 0) * NN]) return { x: u, y: v, a: n % 2 ? Math.PI : 0, v: 0, hp: 90, rider: null, col: n } } return null }).filter(Boolean);

// ---------- airdrops ----------
let drops = [], dropT = 0, dropN = 0; const DROPS = 6, DW = 62, DH = 34, FLY = 3.2, FALL = 7;
// open ground inside the next safe area: no road, roof, water, tree or crop
function dropSpot() {
  for (const [c, wide, lo] of [[next, .6, 0], [next, .9, 0], [zone, .85, 0], [zone, .92, 1]]) for (let i = 0; i < 140; i++) { const a = rnd(0, TAU), k = Math.sqrt(Math.random()) * c.r * wide, x = c.x + Math.cos(a) * k, y = c.y + Math.sin(a) * k; if (x < 200 || y < 220 || x > S - 200 || y > S - 200) continue; let ok = roadGap(x, y) > 112 && reach[(x / NC | 0) + (y / NC | 0) * NN] && !near(x, y, lo ? 46 : 62).length && !FIELDS.some(f => inBox(f, x, y, 40)) && !HOUSES.some(h => inBox([h.x, h.y - 60, h.w, h.h + 60], x, y, 50)) && !drops.some(d => Math.hypot(d.x - x, d.y - y) < 420) && !bushes.some(b => Math.hypot(b.x - x, b.y - y) < b.r + (lo ? 8 : 40)) && !lamps.some(l => Math.hypot(l.x - x, l.y - y) < (lo ? 44 : 60)); for (let j = 0; ok && j < 8; j++) ok = [0, 3].includes(terrAt(x + Math.cos(j * .785) * 58, y + Math.sin(j * .785) * 50)); if (ok) return { x, y } } return null;
}
function callDrop() {
  const p = dropSpot(); if (!p) { dropT = 6; return } const a = rnd(-.5, .5) + (Math.random() < .5 ? Math.PI : 0); dropN++; dropT = 40; drops.push({ ...p, a, t: 0, hp: 170, on: false, open: false, who: Math.random(), place: nearPlace(p) });
  if (state === 'play') { say(`Airdrop: ${nearPlace(p)}`, 4); tell({ s: `Airdrop on the way to ${nearPlace(p)}`, t: 8 }) } snd('note', .7); 
}
function dropStep(dt) {
  if (!fly && zone && (state === 'play' || state === 'over') && dropN < DROPS && stage < 4 && (dropT -= dt) <= 0) callDrop();
  for (const d of drops) { const was = d.t; d.t += dt; if (d.hit > 0) d.hit -= dt; if (was < FLY - 1.7 && d.t >= FLY - 1.7) snd('plane', .65 * Math.max(.3, vol(d)), { p: d }); if (was < FLY && d.t >= FLY) snd('chute', .5 * vol(d), { p: d });
    if (!d.on && !d.open && d.t >= FLY + FALL) { d.on = true; d.s = addSolid({ x: d.x - DW / 2, y: d.y - DH / 2, w: DW, h: DH, k: 'supply', bul: true, los: false, d }); markNav(d.x - 60, d.y - 50, d.x + 60, d.y + 50); for (const p of P) if (!p.out && !p.fly) push(p, p.r); puff(d.x, d.y + 12, 16, '#d9c8a8'); snd('crate', vol(d), {p:d}); if (me && dist(me, d) < 700) shake = Math.max(shake, 6) } }
}
function openDrop(d, by) {
  if (!d.on || d.open) return; d.open = true; d.on = false; removeSolid(d.s); props.push({ k: 'opened', x: d.x, y: d.y + DH / 2, v: .5 }); popFrom = { x: d.x, y: d.y }; const w = pickOf([3, 4, 5, 6, 6, 8]), w2 = pickOf([1, 2, 3, 5, 7, 8, 9].filter(q => q !== w)), L = [{ k: 'gun', w, r: 3, mag: GUNS[w].mag }, { k: 'gun', w: w2, r: 2, mag: GUNS[w2].mag }, { k: 'ammo', a: GUNS[w].a, n: ammoBy(w) * 2 }, { k: 'ammo', a: GUNS[w2].a, n: ammoBy(w2) * 2 }, { k: 'pad', n: 3 }, { k: 'tea', n: 40 }, { k: 'tea', n: 20 }, { k: 'patch', n: 2 }, { k: 'bang', n: 2 }]; let a = 1.57;
  for (const it of L) { for (let i = 0; i < 24; i++, a += .7) { const r = 52 + (i / 9 | 0) * 16, x = d.x + Math.cos(a) * r * 1.15, y = d.y + 8 + Math.sin(a) * r * .8; if (!bump(x, y, 14) && terrAt(x, y) !== 2 && !items.some(o => o.born === time && Math.hypot(o.x - x, o.y - y) < 26)) { drop(x, y, it); break } } a += .7 }
  popFrom = null; puff(d.x, d.y, 12, '#ffd98a'); snd('open', .85*vol(d), {p:d}); for (let i = 0; i < 8; i++) { const a = rnd(0, TAU), v = rnd(60, 190); fx.push({ k: 'chip', x: d.x, y: d.y - 14, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .6 - 90, t: rnd(.4, .8), m: .8, r: rnd(3, 7), c: pickOf(['#e0793a', '#f4f1e8', '#b85a26']), a }) }
  if (by === me) track('air', 1); if (by) tell({ s: `${by === me ? 'You' : by.name} opened the airdrop` });
}
const hitDrop = (d, n, by) => { if (d.open) return; d.hp -= n; d.hit = .15; snd('t_wood', .6*vol(d), {p:d}); if (d.hp <= 0) openDrop(d, by) };

const supplyS = () => sprite5('supply', 90, 90, g => { g.translate(45, 70); const c = '#e0793a', d = '#b85a26', l = '#f29a5c'; B(g, -33, 6, 66, 5, 1, '#6d4a35'); B(g, -31, -22, 62, 30, 2, c); B(g, -31, 0, 62, 8, 1, d); B(g, -31, -48, 62, 28, 2, l); B(g, -31, -24, 62, 3, 0, d); for (const x of [-22, 14]) { B(g, x, -48, 8, 28, 0, '#f4f1e8'); B(g, x, -20, 8, 28, 0, '#d9d2c0') } B(g, -8, -17, 16, 16, 2, '#f4f1e8'); spark(g, 0, -9, 8, '#e0793a'); for (const x of [-31, 26]) for (const y of [-48, -22]) B(g, x, y, 5, 5, 0, '#59616c'); B(g, -6, -26, 12, 7, 1, '#59616c') }, 4);
const cargoChute = () => sprite5('cargochute', 190, 130, g => { g.translate(95, 112); const P = q => { q.moveTo(-86, -22); q.bezierCurveTo(-82, -106, 82, -106, 86, -22); for (let i = 0; i < 6; i++) q.quadraticCurveTo(86 - i * 28.67 - 14.3, -40, 86 - (i + 1) * 28.67, -22) }; flat(g, '#e0793a', P); clipTo(g, P, () => { for (const [a, b] of [[-57, -28.6], [0, 28.6], [57.3, 86]]) { g.fillStyle = '#f4f1e8'; g.beginPath(); g.moveTo(a, -18); g.quadraticCurveTo(a * .8, -80, 0, -92); g.quadraticCurveTo(b * .8, -80, b, -18); g.fill() } g.fillStyle = '#16203a26'; g.fillRect(-90, -40, 180, 24); g.beginPath(); g.moveTo(40, -10); g.quadraticCurveTo(52, -70, 10, -96); g.lineTo(96, -96); g.lineTo(96, -10); g.fill() }) }, 3);
function smoke(g, x, y, t, k = 1) { for (let i = 0; i < 11; i++) { const q = (t * .22 + i / 11) % 1, r = 7 + q * 26; g.globalAlpha = Math.min(1, q * 8) * (1 - q) * .75 * k; E(g, x + Math.sin(q * 5 + i) * 10 * q + q * 46, y - q * 210, r, r * .86, i % 3 ? '#f0604a' : '#f98a6a') } g.globalAlpha = 1 }
function drawSupply(g, o, t) { const d = o.d, q = d.hit > 0 ? Math.sin(t * 60) * 2.4 : 0; castS(g, d.x + 6, d.y + 18, 46, 13); g.drawImage(supplyS(), d.x - 45 + q, d.y + 9 - 70, 90, 90); B(g, d.x + 38, d.y + 8, 5, 10, 1, '#c9402f'); smoke(g, d.x + 40, d.y + 6, t) }
const openedS = () => sprite5('opened', 100, 80, g => { g.translate(50, 62); B(g, -33, -2, 66, 5, 1, '#6d4a35'); B(g, -31, -26, 62, 26, 2, '#e0793a'); B(g, -31, -30, 62, 12, 2, '#7a3f1e'); B(g, -27, -28, 54, 8, 1, '#4f2a16'); B(g, -31, -8, 62, 8, 1, '#b85a26'); for (const x of [-22, 14]) B(g, x, -18, 8, 18, 0, '#d9d2c0'); Poly(g, [[-31, -30], [-40, -52], [22, -56], [31, -30]], '#f29a5c'); Poly(g, [[-22, -30], [-30, -52], [-22, -52.6], [-14, -30]], '#f4f1e8') }, 4);
function drawDropSky(g, t, on) {
  for (const d of drops) { if (d.t < FLY + 4) { const u = (d.t - FLY) * 620, x = d.x + Math.cos(d.a) * u, y = d.y - 300 + Math.sin(d.a) * u; if (on(x, y, 420)) { drawPlane(g, x + 70, y + 330, d.a, t, 1.15, true); drawPlane(g, x, y, d.a, t, 1.25) } }
    if (!d.on && !d.open && d.t >= FLY && on(d.x, d.y, 420)) { const k = 1 - (d.t - FLY) / FALL, e = k * k * .35 + k * .65, y = d.y - e * 330, op = clamp((d.t - FLY) / .5, 0, 1), sw = Math.sin(t * 1.6) * .07 * Math.min(1, k * 4); g.fillStyle = '#16203a40'; g.beginPath(); g.ellipse(d.x, d.y + 12, 40 - e * 18, 13 - e * 6, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffffffc0'; g.lineWidth = 2.4; g.setLineDash([10, 8]); g.beginPath(); g.ellipse(d.x, d.y + 10, 66 + Math.sin(t * 5) * 4, 34 + Math.sin(t * 5) * 2, 0, 0, TAU); g.stroke(); g.setLineDash([]); g.save(); g.translate(d.x, y); g.rotate(sw); g.strokeStyle = '#f4f1e8'; g.lineWidth = 1.8; g.beginPath(); for (const a of [-82, -46, -12, 12, 46, 82]) { g.moveTo(clamp(a, -28, 28), -36); g.lineTo(a * op, -118 + Math.abs(a) * .08) } g.stroke(); g.drawImage(cargoChute(), -95 * op, -208, 190 * op, 130); g.drawImage(supplyS(), -45, -61, 90, 90); g.restore() } }
}
