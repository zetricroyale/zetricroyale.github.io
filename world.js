// World: map layout, terrain grid, collision, line of sight, pathfinding.
const TAU = Math.PI * 2, WALL_H = 38;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, k) => a + (b - a) * k;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const ang = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const rnd = (a, b) => a + Math.random() * (b - a);
const pickOf = a => a[Math.random() * a.length | 0];
function seeded(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } }

let solids = [], bushes = [], lamps = [], pots = [], stalls = [], floorDecor = [];
const HC = 110, HN = Math.ceil(S / HC) + 1;
let hash = [];
const hcell = v => clamp(v / HC | 0, 0, HN - 1);
function addSolid(o) {
  const r = o.r || 0;
  o.x0 = r ? o.x - r : o.x; o.y0 = r ? o.y - r : o.y; o.x1 = r ? o.x + r : o.x + o.w; o.y1 = r ? o.y + r : o.y + o.h;
  o.st = 0; solids.push(o);
  for (let i = hcell(o.x0); i <= hcell(o.x1); i++) for (let j = hcell(o.y0); j <= hcell(o.y1); j++) hash[i + j * HN].push(o);
  return o;
}
function removeSolid(o) {
  const drop = a => { const i = a.indexOf(o); if (i >= 0) a.splice(i, 1) };
  drop(solids);
  for (let i = hcell(o.x0); i <= hcell(o.x1); i++) for (let j = hcell(o.y0); j <= hcell(o.y1); j++) drop(hash[i + j * HN]);
  markNav(o.x0 - 20, o.y0 - 20, o.x1 + 20, o.y1 + 20);
}
let stamp = 1; const nearOut = [];
function near(x, y, r) {
  nearOut.length = 0; stamp++;
  for (let i = hcell(x - r); i <= hcell(x + r); i++) for (let j = hcell(y - r); j <= hcell(y + r); j++)
    for (const o of hash[i + j * HN]) if (o.st !== stamp) { o.st = stamp; if (o.x1 > x - r && o.x0 < x + r && o.y1 > y - r && o.y0 < y + r) nearOut.push(o) }
  return nearOut;
}
// Terrain grid: 0 moss, 1 road, 2 water, 3 plaza, 4 floor, 5 bridge
const TC = 20, TN = S / TC; let terr = new Uint8Array(TN * TN);
let terrAt0 = false; const terrAt = (x, y) => terr[clamp(x / TC | 0, 0, TN - 1) + clamp(y / TC | 0, 0, TN - 1) * TN];
function polyDist(p, x, y) {
  let m = 1e9;
  for (let i = 1; i < p.length; i++) {
    const [ax, ay] = p[i - 1], [bx, by] = p[i], dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy), 0, 1);
    m = Math.min(m, Math.hypot(ax + dx * t - x, ay + dy * t - y));
  } return m;
}
const NOWIN = new Set(['cinema', 'tomb', 'ruin']);
function side(h, x, y, len, horiz, which, glass) {
  const T = 14, gaps = h.doors.filter(d => d.s === which).map(d => horiz ? d.x - x : d.y - y), parts = gaps.map(c => [c - 44, c + 44, 'gap']);
  const n = Math.max(2, Math.round(len / 128)), wins = Array.from({ length: n }, (_, i) => len * (i + .5) / n);
  if (!glass && !NOWIN.has(h.t)) for (const c0 of wins) for (const c of [c0, c0 - 30, c0 + 30]) if (c > 44 && c < len - 44 && parts.every(p => Math.abs(c - (p[0] + p[1]) / 2) > (p[2] === 'gap' ? 86 : 84))) { parts.push([c - 32, c + 32, 'win']); break }
  parts.sort((a, b) => a[0] - b[0]);
  let at = 0; const put = (a, b, k) => { if (b - a < 2) return; const o = horiz ? { x: x + a, y, w: b - a, h: T } : { x, y: y + a, w: T, h: b - a }; addSolid({ ...o, k, house: h, glass, los: k === 'wall' && !glass, bul: true }) };
  for (const [a, b, k] of parts) { put(at, a, 'wall'); if (k === 'win') put(a, b, 'win'); at = b } put(at, len, 'wall');
}
const inBox = (b, x, y, m = 0) => x > b[0] - m && x < b[0] + b[2] + m && y > b[1] - m && y < b[1] + b[3] + m;
const roadGap = (x, y) => { let m = roadD(x, y); for (const c of CULS) m = Math.min(m, Math.hypot(x - c[0], y - c[1]) - c[2] + 48); return m };
function buildWorld() {
  const R = seeded(7741), rr = (a, b) => a + R() * (b - a);
  solids = []; bushes = []; lamps = []; pots = []; stalls = []; floorDecor = []; hash = Array.from({ length: HN * HN }, () => []);
  // ground: river and pond, streets, everything paved, floors. It never changes, so once is enough
  if (!terrAt0) for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) {
    const x = i * TC + 10, y = j * TC + 10, wet = canalD(x, y) < 88 || coastD(x, y) < 0 || PONDS.some(q => ((x - q[0]) / q[2]) ** 2 + ((y - q[1]) / q[3]) ** 2 < 1), rd = roadGap(x, y) < 48; let t = 0;
    if (wet) t = rd ? 5 : 2; else if (rd) t = 1; else if (HARD.some(b => inBox(b, x, y))) t = 3; for (const h of HOUSES) if (x > h.x && x < h.x + h.w && y > h.y && y < h.y + h.h) t = 4; terr[i + j * TN] = t;
  }
  if (!terrAt0) for (const p of PIERS) for (let y = p.y; y < p.y + p.h; y += TC / 2) for (let x = p.x; x < p.x + p.w; x += TC / 2) { const q = (x / TC | 0) + (y / TC | 0) * TN; if (terr[q] === 2) terr[q] = 5 }
  terrAt0 = true; HOUSES.forEach((h, i) => {
    h.id = i; h.fade = 1; const g = h.t === 'glass', q = h.rooms;
    side(h, h.x, h.y, h.w, true, 'n', g); side(h, h.x, h.y + h.h - 14, h.w, true, 's', g); side(h, h.x, h.y + 14, h.h - 28, false, 'w', g); side(h, h.x + h.w - 14, h.y + 14, h.h - 28, false, 'e', g);
    for (const [x, y, w, k] of q.w) addSolid({ x: h.x + x, y: h.y + y, w, h: k, k: 'wall', inr: 1, house: h, los: true, bul: true });
    for (const [f, x, y, w, k] of q.f) addSolid({ x: h.x + x, y: h.y + y, w, h: k, k: 'furn', f, bul: false, los: false, house: h }); floorDecor.push({ x: h.x + h.w * .5, y: h.y + h.h * .56, r: Math.min(h.w, h.h) * .2, c: i });
  });
  [[2430, 2300], [2640, 2270], [2850, 2300], [2430, 2620], [2850, 2620], [2640, 2650]].map(gp).forEach(([x, y], i) => addSolid({ x: x - 52, y: y - 17, w: 104, h: 34, k: 'stall', bul: true, los: false, c: i })); addSolid({ x: SQUARES[0].cx, y: SQUARES[0].cy + 5, r: 44, k: 'fount', bul: true, los: false }); addSolid({ x: SQUARES[1].cx, y: SQUARES[1].cy, r: 52, k: 'clock', bul: true, los: false });
  // scrapyard: outer wall of wrecks with two ways in, rows inside
  [[3520, 3640, 26, 130], [3520, 3880, 26, 390], [3546, 3640, 310, 26], [3980, 3640, 310, 26], [3546, 4244, 744, 26], [4264, 3666, 26, 578], [3640, 3820, 190, 26], [3960, 3820, 200, 26], [3630, 4000, 130, 26], [3900, 4040, 26, 130], [4030, 3990, 130, 26]].map(q => { const g = gr(q); return q[2] > q[3] ? [g[0], g[1], g[2] + 10, 26] : [g[0], g[1], 26, g[3] + 10] }).forEach(([x, y, w, h]) => addSolid({ x, y, w, h, k: 'junk', bul: true, los: true }));
  // street lamps, evenly spaced on alternating pavements, clear of corners and driveways
  for (const r of ROADS) { const [[ax, ay], [bx, by]] = r, L = Math.hypot(bx - ax, by - ay), nx = -(by - ay) / L, ny = (bx - ax) / L; for (let d = 120, n = 0; d < L - 60; d += 210, n++) { const s = n % 2 ? 1 : -1, x = ax + (bx - ax) * d / L + nx * 57 * s, y = ay + (by - ay) * d / L + ny * 57 * s; if (terrAt(x, y) || roadGap(x, y) < 52 || HARD.some(b => inBox(b, x, y, 16)) || canalD(x, y) < 130 || coastD(x, y) < 40) continue; lamps.push({ x, y, ph: R() * 9 }) } }
  for (const s of SQUARES) for (const [a, b] of [[26, 30], [s.w - 26, 30], [26, s.h - 16], [s.w - 26, s.h - 16]]) lamps.push({ x: s.x + a, y: s.y + b, ph: R() * 9 });
  for (const [x, y] of [[660, 3905], [215, 4076], [2024, 3846], [3556, 536], [1130, 2800], [3480, 4120], [4110, 3110], [880, 5180], [6560, 1420], [6560, 4400], [1300, 6560], [3100, 6560], [4500, 6560], [860, 4860]].map(([x, y]) => spotOf(x, y))) pots.push({ x, y, t: 15, lit: false });
  furnish(R, rr); plant(R, rr); markNav(0, 0, S, S);
}
function push(p, r) {
  shorePush(p);
  for (const o of near(p.x, p.y, r + 2)) {
    if (o.r) { const d = Math.hypot(p.x - o.x, p.y - o.y) || .01, m = r + o.r; if (d < m) { p.x = o.x + (p.x - o.x) / d * m; p.y = o.y + (p.y - o.y) / d * m } }
    else {
      const cx = clamp(p.x, o.x, o.x + o.w), cy = clamp(p.y, o.y, o.y + o.h), dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
      if (d >= r) continue;
      if (d > .01) { p.x = cx + dx / d * r; p.y = cy + dy / d * r }
      else { const l = p.x - o.x, q = o.x + o.w - p.x, t = p.y - o.y, b = o.y + o.h - p.y, m = Math.min(l, q, t, b); if (m === l) p.x = o.x - r; else if (m === q) p.x = o.x + o.w + r; else if (m === t) p.y = o.y - r; else p.y = o.y + o.h + r }
    }
  }
}
function segHit(o, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  if (o.r) { const t = clamp(((o.x - ax) * dx + (o.y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return Math.hypot(ax + dx * t - o.x, ay + dy * t - o.y) < o.r }
  let t0 = 0, t1 = 1;
  for (const [p, q] of [[-dx, ax - o.x], [dx, o.x + o.w - ax], [-dy, ay - o.y], [dy, o.y + o.h - ay]]) {
    if (!p) { if (q < 0) return false } else { const r = q / p; if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r } else { if (r < t0) return false; if (r < t1) t1 = r } }
  } return true;
}
function clear(a, b, key = 'los') {
  const d = dist(a, b), n = Math.max(1, Math.ceil(d / 90));
  for (let i = 0; i <= n; i++) { const k = i / n, x = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k); for (const o of near(x, y, 50)) if (o[key] && segHit(o, a.x, a.y, b.x, b.y)) return false }
  return true;
}
const houseAt = p => HOUSES.find(h => p.x > h.x && p.x < h.x + h.w && p.y > h.y && p.y < h.y + h.h);
// A* over a 40px grid
const NC = 40, NN = S / NC, nav = new Uint8Array(NN * NN), gS = new Float32Array(NN * NN), from = new Int32Array(NN * NN), seen = new Int32Array(NN * NN), shut = new Int32Array(NN * NN); let run = 0;
function markNav(x0, y0, x1, y1) {
  for (let j = clamp(y0 / NC | 0, 0, NN - 1); j <= clamp(y1 / NC | 0, 0, NN - 1); j++) for (let i = clamp(x0 / NC | 0, 0, NN - 1); i <= clamp(x1 / NC | 0, 0, NN - 1); i++) {
    const x = i * NC + 20, y = j * NC + 20; let b = 0;
    for (const o of near(x, y, 21)) { const m = !o.r && Math.min(o.w, o.h) < 10 ? 20.5 : 16; const cx = o.r ? 0 : clamp(x, o.x, o.x + o.w), cy = o.r ? 0 : clamp(y, o.y, o.y + o.h); if (o.r ? Math.hypot(x - o.x, y - o.y) < o.r + 16 : Math.hypot(x - cx, y - cy) < m) { b = 1; break } }
    nav[i + j * NN] = b ? 0 : terrAt(x, y) === 2 ? coastD(x, y) < -90 ? 0 : 2 : 1;
  }
}
function freeCell(x, y) {
  const i = clamp(x / NC | 0, 0, NN - 1), j = clamp(y / NC | 0, 0, NN - 1);
  for (let r = 0; r < 6; r++) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (Math.max(Math.abs(a), Math.abs(b)) === r) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < NN && v < NN && nav[u + v * NN]) return u + v * NN }
  return -1;
}
// the closest open square that can be walked to in a straight line, never one on the far side of a wall
const bump = (x, y, r) => near(x, y, r).some(o => o.r ? Math.hypot(x - o.x, y - o.y) < o.r + r : Math.hypot(x - clamp(x, o.x, o.x + o.w), y - clamp(y, o.y, o.y + o.h)) < r);
function sideCell(x, y) {
  const i = clamp(x / NC | 0, 0, NN - 1), j = clamp(y / NC | 0, 0, NN - 1), c0 = i + j * NN; if (nav[c0] && !near(x, y, 30).length) return c0; const L = [];
  for (let b = -4; b <= 4; b++) for (let a = -4; a <= 4; a++) { const u = i + a, v = j + b; if (u >= 0 && v >= 0 && u < NN && v < NN && nav[u + v * NN]) L.push([Math.hypot(u * NC + 20 - x, v * NC + 20 - y), u + v * NN, u * NC + 20, v * NC + 20]) }
  L.sort((p, q) => p[0] - q[0]); for (const [d, c, u, v] of L) { let ok = true; for (let k = 12; k < d && ok; k += 9) if (bump(x + (u - x) * k / d, y + (v - y) * k / d, 9)) ok = false; if (ok) return c } return -1;
}
// in a tight corner with no square in a straight line: feel the way out in small steps
function crawl(x, y) {
  const n = 45, m = 22, st = 9, prev = new Int16Array(n * n).fill(-2), q = [m + m * n]; prev[q[0]] = -1;
  for (let h = 0; h < q.length; h++) { const c = q[h], i = c % n, j = c / n | 0, u = x + (i - m) * st, v = y + (j - m) * st, k = clamp(u / NC | 0, 0, NN - 1) + clamp(v / NC | 0, 0, NN - 1) * NN; if (h && nav[k] && (!reach || reach[k]) && !bump(u, v, 19)) { const pts = [{ x: k % NN * NC + 20, y: (k / NN | 0) * NC + 20 }]; for (let e = c; e >= 0; e = prev[e]) pts.push({ x: x + (e % n - m) * st, y: y + ((e / n | 0) - m) * st }); return { c: k, pts: pts.reverse().slice(1).filter((_, i, a) => i % 2 || i === a.length - 1) } }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = i + a, f = j + b; if (e < 0 || f < 0 || e >= n || f >= n || prev[e + f * n] !== -2 || bump(x + (e - m) * st, y + (f - m) * st, 14.4)) continue; prev[e + f * n] = c; q.push(e + f * n) } } return null;
}
function findPath(a, b) {
  let s = sideCell(a.x, a.y), e = sideCell(b.x, b.y), out0 = null, in0 = null;
  // rooms whose way in is narrower than the grid: edge out of them, and into them, in small steps
  const shut0 = c => c < 0 || reach && !reach[c]; if (shut0(s) && !(s >= 0 && s === e)) { out0 = crawl(a.x, a.y); s = out0 ? out0.c : s < 0 ? freeCell(a.x, a.y) : s } if (shut0(e) && s !== e) { in0 = crawl(b.x, b.y); e = in0 ? in0.c : e < 0 ? freeCell(b.x, b.y) : e } if (s < 0 || e < 0) return null; const tail = in0 ? in0.pts.slice().reverse() : [];
  if (s === e) return [...(out0 ? out0.pts : []), ...tail, { x: b.x, y: b.y }];
  run++; const ex = e % NN, ey = e / NN | 0, H = c => { const x = Math.abs(c % NN - ex), y = Math.abs((c / NN | 0) - ey); return x + y - .586 * Math.min(x, y) };
  const hp = [[H(s), s]]; gS[s] = 0; seen[s] = run; from[s] = -1; let count = 0;
  const up = n => { hp.push(n); let i = hp.length - 1; while (i) { const p = i - 1 >> 1; if (hp[p][0] <= hp[i][0]) break;[hp[p], hp[i]] = [hp[i], hp[p]]; i = p } };
  const pop = () => { const t = hp[0], l = hp.pop(); if (hp.length) { hp[0] = l; let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= hp.length) break; if (c + 1 < hp.length && hp[c + 1][0] < hp[c][0]) c++; if (hp[i][0] <= hp[c][0]) break;[hp[c], hp[i]] = [hp[i], hp[c]]; i = c } } return t };
  while (hp.length && count++ < 30000) {
    const c = pop()[1]; if (shut[c] === run) continue; shut[c] = run; if (c === e) break;
    const x = c % NN, y = c / NN | 0;
    for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) {
      if (!dx && !dy) continue; const u = x + dx, v = y + dy; if (u < 0 || v < 0 || u >= NN || v >= NN) continue; const n = u + v * NN;
      if (!nav[n] || shut[n] === run || dx && dy && (!nav[x + dx + y * NN] || !nav[x + v * NN])) continue;
      const g = gS[c] + (dx && dy ? 1.414 : 1) * (nav[n] === 2 ? 2.4 : 1);
      if (seen[n] !== run || g < gS[n]) { seen[n] = run; gS[n] = g; from[n] = c; up([g + H(n), n]) }
    }
  }
  if (shut[e] !== run) return null;
  const out = []; for (let c = e; c >= 0 && (c !== s || Math.hypot(c % NN * NC + 20 - a.x, (c / NN | 0) * NC + 20 - a.y) > 14 && near(a.x, a.y, 30).length); c = from[c]) out.push({ x: c % NN * NC + 20, y: (c / NN | 0) * NC + 20 });
  out.reverse(); if (out0) out.unshift(...out0.pts); out.push(...tail, { x: b.x, y: b.y }); return out;
}
