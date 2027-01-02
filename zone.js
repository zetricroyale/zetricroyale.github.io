// Zone Wars: twenty players, five rounds, every round at another place of the map. Everybody starts at the same moment on a ring around the middle, with the same weapons,
// full health and full armor, and the zone hardly ever stands still. A win and every elimination give points, and after the last round the one with the most points has won.
// Nothing lies on the ground: whoever eliminates somebody gets 50 health and armor back instead. Bullets never run out.
// The whole plan of a round (place, weapons, start, cover, every circle) comes from one shared number, so every page has the same. The page that runs the match keeps the clock, and calls the next round.
const ZWN = 5, ZWC = 20, ZWR0 = 1620, ZWRING = 1260, ZWCD = 8.4, ZWGAP = 8;
const ZWAR = ['Market Square', 'Greystone Castle', 'Scrapyard', 'Fairground', 'Stadium', 'Sunflower Farm', 'Fort Ridge', 'Town Mall', 'Oak Hills', 'County Jail', 'Lucky Casino', 'Harbor Village', 'Toy Factory', 'Hospital'].filter(n => PLACES.some(p => p.n === n));
// how long the circle waits, how long it moves, how big it is then, how far its middle wanders, what the storm takes every second, and how many players may be left before the surge comes
const ZWP = [[10, 15, 1040, 210, 2.5, 99], [7, 13, 680, 200, 4, 16], [6, 12, 430, 190, 6, 12], [3, 11, 260, 200, 8, 8], [2, 10, 155, 210, 10, 5], [1, 9, 75, 190, 13, 3], [0, 11, 0, 150, 17, 99]];
// name, two guns, what you throw and how many of it
const ZWLO = [['All-rounder', 3, 2, 'bang', 2], ['Close quarters', 1, 9, 'marble', 3], ['Long shot', 4, 1, 'bang', 2], ['Heavy', 5, 6, 'gas', 2], ['Gunslinger', 7, 2, 'gas', 2], ['Marksman', 8, 1, 'bang', 2], ['Door to door', 3, 9, 'gas', 2], ['One shot', 4, 7, 'marble', 3]];
const ZWTR = [['Bronze', 0, '#d08a52', '#8a4f2a'], ['Silver', 100, '#c9d3e0', '#7f8aa0'], ['Gold', 250, '#ffcf4a', '#c98a1c'], ['Platinum', 450, '#7fe0d8', '#2f8f98'], ['Diamond', 700, '#7fb8ff', '#3a62d0'], ['Champion', 1000, '#c78bff', '#6a35c0'], ['Legend', 1400, '#ff8a5a', '#c23a2c']];
let zwPend = null, zwSurgeFx = [];
const zwHost = () => !PMQ.on || PMQ.host && !PMQ.wat, zwTier = r => { let i = 0; while (ZWTR[i + 1] && r >= ZWTR[i + 1][1]) i++; return i }, zwRank = () => Math.max(0, save.zw?.r | 0);
const zwOrder = (n, seed) => { const R = seeded(seed), a = Array.from({ length: n }, (_, i) => i); for (let i = n - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const zwNew = () => ({ ss: crypto.getRandomValues(new Int32Array(1))[0], rd: 1, r: '' });
// twenty seats in one short text: which computer player sits there (0: a real one), team, points, eliminations, rounds won
const zwPack = L => L.map(s => c1(s.b + 1) + c1(s.t) + en(s.p, 8280, 2) + c1(s.k) + c1(s.w)).join(''), zwOpenR = s => { const L = []; for (let i = 0; i < s.length; i += 6) L.push({ b: d1(s[i]) - 1, t: d1(s[i + 1]) % 20, p: Math.round(de(s.slice(i + 2, i + 4), 8280)), k: d1(s[i + 4]), w: d1(s[i + 5]) }); return L };
function zwGood(z) { if (!z || !Number.isFinite(z.ss) || !Number.isInteger(z.rd) || z.rd < 1 || z.rd > ZWN) return undefined; const r = typeof z.r === 'string' && z.r.length === ZWC * 6 ? z.r : ''; return z.rd > 1 && !r ? undefined : { ss: z.ss | 0, rd: z.rd, r } }

// ---------- a new round ----------
// called first in newMatch: is this Zone Wars, and which round
function zwOpen() {
  const go = PMQ.go, M = MODES[go ? go.mode : save.mode], was = ZW; ZW = null; if (!M?.zw || go && !go.pub) { zwPend = null; return zwHide() } const I = (go ? zwGood(go.zw) : zwPend) || zwNew(); zwPend = null; const cont = was && was.ss === I.ss;
  ZW = { ss: I.ss, rd: I.rd, r: I.r ? zwOpenR(I.r) : null, seed: go ? go.seed : crypto.getRandomValues(new Int32Array(1))[0], clk: -ZWCD, sp: zwOrder(ZWAR.length, I.ss ^ 91)[(I.rd - 1) % ZWAR.length], lo: zwOrder(ZWLO.length, I.ss ^ 577)[(I.rd - 1) % ZWLO.length], pl: {}, fin: 0, su: 0, line: 0, hit: 0, T0: cont ? was.T0 : 0, D0: cont ? was.D0 : 0, K0: cont ? was.K0 : 0, W0: cont ? was.W0 : 0, real: cont && was.real };
}
function zwBots() { const real = Math.random; let L; Math.random = seeded(ZW.ss ^ 4242); try { L = mixed(NAMES).slice(0, 60).map(name => ({ name, look: randomLook() })) } finally { Math.random = real } const n = PMQ.go ? PMQ.order.length : 1; return ZW.r ? ZW.r.slice(n).map(s => L[Math.max(0, s.b) % 60]) : L.slice(0, ZWC - n) }
function zwSeats() {
  const Z = ZW, n = PMQ.go ? PMQ.order.length : 1; if (!Z.r) Z.r = P.map((p, i) => ({ b: i < n ? -1 : i - n, t: p.team, p: 0, k: 0, w: 0 })); const c = {}; P.forEach((p, i) => { p.team = Z.r[i].t; p.mate = c[p.team] || 0; c[p.team] = p.mate + 1; p.hum = undefined }); if (n > 1) Z.real = true;
}
const zwField = () => { carts = [] };
const zwFree = (x, y, m = 24) => x > 60 && y > 60 && x < S - 60 && y < S - 60 && terrAt(x, y) !== 2 && !houseAt({ x, y }) && !bump(x, y, m) && !!reach[(x / NC | 0) + (y / NC | 0) * NN];
function zwSpot(x, y, m = 24, far9 = null) { const free = (u, v) => zwFree(u, v, m) && (!far9 || far9.every(s => Math.hypot(s.x - u, s.y - v) > 270)); if (free(x, y)) return { x, y }; for (let r = 14; r < 560; r += 14) { const n = Math.max(8, r / 8 | 0); for (let i = 0; i < n; i++) { const a = i / n * TAU + r, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (free(u, v)) return { x: u, y: v } } } return far9 ? zwSpot(x, y, m) : landSpot(x, y) }
function zwReady() {
  const Z = ZW, A = PLACES.find(p => p.n === ZWAR[Z.sp]), R = seeded(Z.seed ^ 0x5a57), C = { x: A.x, y: A.y }; reach = null; openCell(A.x, A.y); fly = null; dropN = 99;
  // every circle of this round, decided now
  Z.L = [{ ...C, r: ZWR0 }]; for (const [, , r, mv] of ZWP) { const o = Z.L.at(-1); let b = null, bs = -1e9; for (let i = 0; i < 36; i++) { const a = R() * TAU, d = mv * (.55 + R() * .45), x = o.x + Math.cos(a) * d, y = o.y + Math.sin(a) * d, q = Math.min(0, coastD(x, y) - Math.min(760, r + 120)) - (r < 500 && canalD(x, y) < 150 ? 300 : 0) - (r < 300 && (houseAt({ x, y }) || bump(x, y, 26)) ? 150 : 0) - Math.max(0, Math.hypot(x - C.x, y - C.y) - 460) * .6; if (q > bs + .5) { bs = q; b = { x: Math.round(x), y: Math.round(y), r } } } Z.L.push(b) }
  // one place on the ring for every team, mixed anew in every round
  const teams = [...new Set(P.map(p => p.team))].sort((a, b) => a - b), n = teams.length, mix = zwOrder(n, Z.seed ^ 31), turn = R() * TAU, at = []; for (let i = 0; i < n; i++) { const a = turn + i / n * TAU; let k = ZWRING; while (k > 500 && (coastD(C.x + Math.cos(a) * k, C.y + Math.sin(a) * k) < 160 || terrAt(C.x + Math.cos(a) * k, C.y + Math.sin(a) * k) === 2)) k -= 40; at.push({ ...zwSpot(C.x + Math.cos(a) * k, C.y + Math.sin(a) * k, 40, at), a }) }
  Z.w = 0; for (const s of at) zwBags(s.x - Math.cos(s.a) * 78, s.y - Math.sin(s.a) * 64, s.a, at);
  // rings of sandbags between the start and the middle, so there is always something to get behind
  [[320, 6], [650, 11], [980, 15]].forEach(([r, m], j) => { const o = R() * TAU; for (let i = 0; i < m; i++) { const a = o + i / m * TAU; for (const [dr, da] of [[0, 0], [50, .06], [-50, -.06], [95, 0], [-95, .1]]) if (zwBags(C.x + Math.cos(a + da) * (r + dr), C.y + Math.sin(a + da) * (r + dr), a + da, at, j < 2 && i % 2 === 0)) break } });
  P.forEach(p => { const s = at[mix[teams.indexOf(p.team)]], a = s.a + 1.57, k = squad > 1 ? (p.mate - (squad - 1) / 2) * 44 : 0, q = zwSpot(s.x + Math.cos(a) * k, s.y + Math.sin(a) * k, 17); Object.assign(p, { x: q.x, y: q.y, gx: q.x, gy: q.y, fly: 0, z: 0, a: Math.atan2(C.y - q.y, C.x - q.x), safe: ZWCD }); zwGear(p) });
  zwZone(0); const v = P.includes(me) ? me : zone; view.x = v.x; view.y = v.y; view.air = 0; mouse.down = false; cd9 && (cd9.className = 'off'); zwStartUi()
}
const zwGear = p => { const [, a, b, k, n] = ZWLO[ZW.lo]; p.guns = [a, b].map(w => ({ w, r: 3, mag: GUNS[w].mag })); p.slot = 0; p.ammo = { light: 0, medium: 0, shell: 0, heavy: 0, nade: 0 }; zwAmmo(p); p.padmax = p.pads = 3; p.padhp = 25; p.hp = 100; p.tea = 80; p.patch = 3; p.bang = p.gas = p.marble = 0; p[k] = n; p.thr = k };
const zwAmmo = p => { for (const u of p.guns) if (u) p.ammo[GUNS[u.w].a] = 99 };
// ---- sandbags: three layers, you can look over them and shoot them to pieces ----
SMASH.sand = (x, y, w, h) => { many(8, x, y, w, 26, 'rag', ['#dcc28c', '#c9a968', '#b08f52'], () => ({ w: rnd(10, 18), g: 420, m: rnd(.6, 1.1) })); many(16, x, y, w, 20, 'fluff', ['#ead3a0', '#d6b878'], () => ({ w: rnd(3, 6), g: 520, m: rnd(.4, .8) })); puff(x, y - 8, 8, '#e6d2a4') }; BSND.sand = 'cloth'; BRKP.bags = ['sand', 170, '#d8bd86']; BRKP.bagsv = ['sand', 170, '#d8bd86'];
const bag9 = (g, x, y, w, v) => { const C = [['#dcc28c', '#c4a468', '#efdcb0'], ['#d3b77e', '#b9985c', '#e8d3a4'], ['#e2cb98', '#caac72', '#f4e5c0']][v % 3]; B(g, x - w / 2, y - 13, w, 13.6, 6.4, C[1]); B(g, x - w / 2, y - 13, w, 10.4, 5.4, C[0]); B(g, x - w / 2 + 4, y - 11.6, w - 11, 2.8, 1.4, C[2]); B(g, x + w / 2 - 4.4, y - 9.6, 2, 5.6, 1, C[1]) };
THINGS.bags = (g, o) => { castS(g, o.x + o.w / 2 + 3, o.y + o.h, o.w * .54, 8); put(g, 'bags', o.x + o.w / 2, o.y + o.h, 116, 58, 58, 50, g => { for (let j = 0; j < 3; j++) { const n = j === 2 ? 3 : 4 - j % 2, w = 24; for (let i = 0; i < n; i++) bag9(g, (i - (n - 1) / 2) * 23, -j * 11, w, i * 2 + j) } }) };
THINGS.bagsv = (g, o) => { castS(g, o.x + o.w / 2 + 6, o.y + o.h - 4, 20, 12); put(g, 'bagsv', o.x + o.w / 2, o.y + o.h, 60, 130, 30, 122, g => { for (let i = 0; i < 9; i++) { const y = -88 + i * 11; if (i % 2) for (const s of [-1, 1]) bag9(g, s * 8.200, y, 17.500, i + s + 1); else bag9(g, 0, y, 33, i * 2) } }) };
function zwBags(x, y, a, at, elbow) {
  const flat9 = Math.abs(Math.sin(a)) >= Math.abs(Math.cos(a)), w = flat9 ? 92 : 24, h = flat9 ? 18 : 78, X = Math.round(x - w / 2), Y = Math.round(y - h / 2); for (const u of [0, .5, 1]) for (const v of [0, .5, 1]) { const k = terrAt(X + w * u, Y + h * v); if (k !== 0 && k !== 3 || houseAt({ x: X + w * u, y: Y + h * v })) return false }
  if (near(x, y, Math.max(w, h) / 2 + 30).length || at.some(s => Math.hypot(s.x - x, s.y - y) < 54) || bushes.some(b => Math.hypot(b.x - x, b.y - y) < b.r + 40)) return false;
  addSolid({ x: X, y: Y, w, h, k: 'prop', p: flat9 ? 'bags' : 'bagsv', bul: true, los: false, v: 0 }); markNav(X - 30, Y - 30, X + w + 30, Y + h + 30); ZW.w++; if (elbow && flat9) { const ex = X + w + 2, ey = Y - (Math.sin(a) > 0 ? 0 : 60); if (!near(ex + 12, ey + 39, 52).some(o => o.p !== 'bags') && terrAt(ex + 12, ey + 8) % 3 === 0 && terrAt(ex + 12, ey + 70) % 3 === 0 && !houseAt({ x: ex + 12, y: ey + 39 })) { addSolid({ x: ex, y: ey, w: 24, h: 78, k: 'prop', p: 'bagsv', bul: true, los: false, v: 0 }); markNav(ex - 30, ey - 30, ex + 54, ey + 108) } } return true
}

// ---------- the clock, the circles, the surge ----------
function zwZone(c) {
  const Z = ZW; let t = Math.max(0, c), i = 0; while (i < ZWP.length - 1 && t >= ZWP[i][0] + ZWP[i][1]) { t -= ZWP[i][0] + ZWP[i][1]; i++ } const [w, s] = ZWP[i], A = Z.L[i], N = Z.L[i + 1], on = t >= w, k = clamp((t - w) / s, 0, 1);
  if (on && !shrinking && c > 0 && Z.ph !== undefined && !Z.fin) snd('storm', .4); Z.ph = i; shrinking = on; prev = A; next = N; zone = { x: lerp(A.x, N.x, k), y: lerp(A.y, N.y, k), r: lerp(A.r, N.r, k) }; stage = Math.min(i, 5); zt = Math.max(0, on ? w + s - t : w - t)
}
const zwBurn = () => ZW.clk < 0 || ZW.fin ? 0 : ZWP[ZW.ph][4];
const zwMsg = () => { const Z = ZW, A = Z.L[Z.ph], N = Z.L[Z.ph + 1]; return [A.x, A.y, A.r, N.x, N.y, N.r, +Z.clk.toFixed(2), +Z.su.toFixed(2), Z.line, Z.ph, 0, +zt.toFixed(2)] };
// what the page that runs the match says about the time and the circles counts
function zwSync(z) {
  const Z = ZW, n = z.map(Number); if (zwHost() || n.length !== 12 || !n.every(Number.isFinite)) return; const i = clamp(n[9] | 0, 0, ZWP.length - 1); for (const [q, k] of [[0, i], [3, i + 1]]) { const o = Z.L[k]; if (Math.abs(o.x - n[q]) + Math.abs(o.y - n[q + 1]) > 1.5) Object.assign(o, { x: n[q], y: n[q + 1] }) }
  const d = n[6] + .06 - Z.clk; if (!Z.fin) Z.clk += Math.abs(d) > .6 ? d : d * .22; Z.su = n[7]; Z.line = n[8]; if (Z.clk > 0 && !Z.go9) Z.go9 = true
}
const zwAlive = () => P.filter(p => !p.out), zwDmg = (p, i) => Math.max(p.dmg, Z9D[i] || 0); let Z9D = [];
function zwStep(dt) {
  const Z = ZW, was = Z.clk; Z.clk += dt; Z.T0 += Z.clk > 0 && !Z.fin ? dt : 0; if (!Z.fin) zwZone(Z.clk); if ((Z.am = (Z.am || 0) - dt) <= 0) { Z.am = .25; for (const p of P) if (!p.out && !p.far) zwAmmo(p) }
  if (was < 0) { const s = Math.ceil(-Z.clk); if (Z.clk >= 0) { if (!Z.go9) { Z.go9 = true; bang9(0, true); snd('cdgo', .9); setTimeout(() => { if (cd9) cd9.className = 'off' }, 800) } } else if (s !== Z.cs && s <= 5) { Z.cs = s; bang9(s); snd('cdrum', s <= 3 ? .9 : .7) } return }
  // too many left for this circle: the surge hits whoever did the least damage
  if (!Z.fin && zwHost() && (Z.st = (Z.st || 0) - dt) <= 0) {
    Z.st = .4; if (PMQ.on) for (const q of PMQ.room.peers()) { const i = PMQ.order.indexOf(q.peer); if (i >= 0 && !q.sameTab) Z9D[i] = q.presence?.m === PMQ.no ? clamp(+q.presence.zd || 0, 0, 1e5) : 0 }
    const L = P.map((p, i) => [p, zwDmg(p, i)]).filter(a => !a[0].out), lim = ZWP[Z.ph][5]; if (L.length > lim) { if (!Z.su) Z.su = Z.clk + 7; const D = L.map(a => a[1]).sort((a, b) => a - b); Z.line = Math.floor(D[L.length - lim - 1]) + 1 } else Z.su = Z.line = 0
  }
  if (PMQ.on && !PMQ.wat && me && Math.round(me.dmg) !== Z.sd && (Z.sdT = (Z.sdT || 0) - dt) <= 0) { Z.sdT = .7; Z.sd = Math.round(me.dmg); PMQ.room?.presence({ zd: Z.sd }).catch(() => { }) }
  if (!Z.fin && Z.su && Z.clk >= Z.su) { const n = Math.floor((Z.clk - Z.su) / 3) + 1; if (n !== Z.hit) { Z.hit = n; P.forEach((p, i) => { if (p.out || p.down || zwDmg(p, i) >= Z.line) return; if (dist(p, view) < 1300) { zwSurgeFx.push({ p, x: p.x, y: p.y, t: .45, m: .45, v: Math.random() * 99 | 0 }); snd('crash', .35 * vol(p), { p, r: 1.5 }) } if (!p.far) { cause = null; hurt(p, 9, null); if (p === me) shake = Math.max(shake, 6) } }) } } else if (!Z.su) Z.hit = 0;
  // somebody won
  if (!Z.fin) { if (teamsLeft() <= 1) Z.end ??= Z.clk; else Z.end = undefined; if (Z.end !== undefined && Z.clk - Z.end > (zwHost() ? .7 : 4)) { const L = zwCount(); if (PMQ.on && zwHost()) ev('Z' + L.map(a => c1(a[0]) + c1(a[1])).join(''), true); zwOver(L) } }
  else if (Z.rd >= ZWN) { if (!Z.done && Z.clk - Z.fin > 4.6) zwFinal() } else if (zwHost()) { if (Z.clk - Z.fin > ZWGAP) zwGo() } else if (Z.clk - Z.fin > ZWGAP + 16) { showMenu(); say2('The connection to the match was lost') }
}
{ const f = storm; storm = z => ZW ? zwSync(z) : f(z) }
{ const f = act2; act2 = (from, k, s) => { if (k !== 'Z') return f(from, k, s); if (!ZW || ZW.fin || from !== PMQ.hi || s.length < ZWC * 2) return; zwOver(P.map((p, i) => [clamp(d1(s[i * 2]), 1, 20), d1(s[i * 2 + 1])])) } }
{ const f = hurt; hurt = (q, d, by, pierce) => ZW && (ZW.clk < 0 || ZW.fin) ? undefined : f(q, d, by, pierce) }
{ const f = brain; brain = (p, dt) => held9() ? walk(p, 0, 0, dt) : f(p, dt) }
{ const f = hostOn; hostOn = () => { f(); if (ZW) { for (const p of P) if (p.bot && !p.out) { const h = p.hp, a = p.pads, b = p.padhp; zwGear(p); p.hp = h; p.pads = a; p.padhp = b; p.dropAt = null } } } }
// an elimination gives 50 back: health first, then armor
function zwBoost(p) { let n = 50; const h = Math.min(n, 100 - p.hp); p.hp += h; n -= h; while (n >= 25 && p.pads < p.padmax) { p.pads++; p.padhp = 25; n -= 25; shieldFx(p, 'up') } for (let i = 0; i < 7; i++) fx.push({ k: 'plus', x: p.x + rnd(-16, 16), y: p.y - rnd(4, 40), t: .8, m: .8, c: i % 2 ? '#8dff9a' : '#8fd0ff' }); if (p === me) snd('revive', .5) }
{ const f = knock; knock = (q, by) => { if (!ZW) return f(q, by); if (ZW.fin || q.out) return; f(q, by); if (!q.out) return; if (!P.some(p => p.team === q.team && !p.out)) ZW.pl[q.team] ??= teamsLeft() + 1; if (by && by !== q && !by.far && !by.out && !by.down) zwBoost(by) } }
// out of this round: watch the others until it is over
{ const f = finish; finish = (win, by) => { if (!ZW) return f(win, by); if (win || PMQ.wat || state !== 'play') return; state = 'over'; watch = by && !by.out ? by : P.find(p => !p.out) || null; $('leave').hidden = false; mouse.down = false; $('full').hidden = true; snd('lose', .6); const n = ZW.pl[me.team] || teamsLeft() + 1; say(ZW.rd < ZWN ? `Out in place ${n}. You are back in the next round` : `Out in place ${n}`, 4); watBar() } }

// ---------- points ----------
const zwPts = (pl, k, T) => ((T > 6 ? [10, 6, 4, 2, 2] : [10, 6, 3, 1])[pl - 1] || 0) + k * 2;
const zwCount = () => { const T = new Set(P.map(p => p.team)).size; return P.map(p => [P.some(q => q.team === p.team && !q.out) ? 1 : ZW.pl[p.team] || T, p.outs]) };
function zwOver(L) {
  const Z = ZW, T = new Set(P.map(p => p.team)).size; Z.fin = Z.clk; Z.su = 0; Z.last = L.map(([pl, k]) => ({ pl, k, g: zwPts(pl, k, T) })); Z.r.forEach((s, i) => { s.p += Z.last[i].g; s.k = Math.min(90, s.k + Z.last[i].k); if (Z.last[i].pl === 1) s.w++ }); const i = P.indexOf(me); if (i >= 0) { Z.K0 += Z.last[i].k; Z.D0 += me.dmg; if (Z.last[i].pl === 1) Z.W0++ }
  const won = i >= 0 && Z.last[i].pl === 1; snd(won ? 'win' : 'reel', won ? .8 : .5); note.t = 0; mouse.down = false; zwOverUi(won)
}
// everybody, best first
const zwTable = () => ZW.r.map((s, i) => ({ ...s, i, q: P[i], g: ZW.last?.[i]?.g })).sort((a, b) => b.p - a.p || b.w - a.w || b.k - a.k || a.i - b.i);
// the same while a round runs: eliminations count at once
const zwLive = () => ZW.r.map((s, i) => ({ i, q: P[i], p: s.p, n: s.p + P[i].outs * 2, w: s.w })).sort((a, b) => b.n - a.n || b.w - a.w || b.q.outs - a.q.outs || a.q.out - b.q.out || a.i - b.i);
// the next round. People who left are replaced by computer players, everybody else keeps team and points
function zwGo() {
  const Z = ZW; if (Z.sent) return; Z.sent = true; if (!PMQ.on) { zwPend = { ss: Z.ss, rd: Z.rd + 1, r: zwPack(Z.r) }; return newMatch() }
  const R = PMQ.room, L = new Map(R.peers().map(p => [p.peer, p])), n = PMQ.order.length, here = i => P[i] === me || !!L.get(PMQ.order[i]) && L.get(PMQ.order[i]).presence?.m === PMQ.no, all = PMQ.order.map((_, i) => i), stay = all.filter(here).sort((a, b) => (P[b] === me) - (P[a] === me) || a - b), gone9 = all.filter(i => !here(i)); let b = Math.max(0, ...Z.r.map(s => s.b));
  const rows = [...stay.map(i => Z.r[i]), ...Z.r.slice(n), ...gone9.map(i => ({ b: ++b, t: Z.r[i].t, p: 0, k: 0, w: 0 }))], go = { n: Date.now() % 1e9, seed: crypto.getRandomValues(new Int32Array(1))[0], order: stay.map(i => PMQ.order[i]), teams: stay.map(i => Z.r[i].t), nf: [], mode: PMQ.go.mode, rule: 'normal', pub: 1, zw: { ss: Z.ss, rd: Z.rd + 1, r: zwPack(rows) } };
  R.presence({ go }).catch(() => { }); setTimeout(() => { if (PMQ.room === R && PMQ.go?.n === go.n) R.presence({ go: null }).catch(() => { }) }, 12000); pmBegin(go); if (!PMQ.on) showMenu()
}
// somebody called the next round: everybody who is still here goes along, and so does whoever only watches
function zwHear(peers) {
  const mine = PMQ.room?.peers().find(p => p.sameTab)?.peer; for (const q of peers) {
    const g = q.sameTab ? null : q.presence?.go; if (!g?.zw || g.n === PMQ.no || !PMQ.order.includes(q.peer) || !isleGood(g, q.peer)) continue; const z = zwGood(g.zw); if (!z || z.ss !== ZW.ss || z.rd <= ZW.rd) continue; const go = { n: g.n, seed: g.seed | 0, order: g.order, teams: g.teams, nf: [], mode: g.mode, rule: 'normal', pub: 1, zw: z };
    if (PMQ.wat) { const w = watch?.name; WAT.got = { ...WAT.got, g: go, nm: go.order.map(id => { const o = peers.find(p => p.peer === id); return [nameOf(o), o?.presence?.lk] }) }; WAT.over = false; WAT.sent = null; WAT.gone = 0; pmBegin(go, true); PMQ.pub = true; $('hud').classList.add('ghost'); watch = P.find(p => p.name === w) || P[0]; view.x = watch.x; view.y = watch.y; watBar(); return true }
    if (!go.order.includes(mine)) { showMenu(); say2('The others went on without you'); return true } pmBegin(go); return true
  } return false
}

// ---------- the end of all five rounds ----------
function zwSettle(pl, win) {
  const Z = ZW, d = DIFF[save.diff], pay = d.pay, k = Z.K0, half = !Z.real, s = save.zw = { r: 0, m: 0, w: 0, k: 0, rw: 0, ...save.zw }, r0 = s.r, tier = zwTier(s.r), base = [38, 30, 25, 20, 16, 13, 10, 8, 6, 4][pl - 1] || 0, pts = Z.r[P.indexOf(me)]?.p || 0, before = lvlOf(save.xp).l;
  s.r = Math.max(0, s.r + Math.round((base + Math.min(24, pts * .5)) * (half ? .5 : 1)) - tier * 6); s.m++; if (win) s.w++; s.k += k; s.rw += Z.W0; if (!s.b || pl < s.b) s.b = pl;
  const coins = Math.round((20 + k * 9 + (21 - pl) * 5 + Z.W0 * 15 + (win ? 90 : 0)) * pay), xp = Math.round((40 + k * 15 + (21 - pl) * 12 + Z.W0 * 30 + (win ? 150 : 0)) * pay); save.coins += coins; save.xp += xp; save.outs += k; save.dmg = (save.dmg || 0) + Math.round(Z.D0); const l = lvlOf(save.xp), won = givePass(); store(); return { coins, xp, won, up: l.l > before ? l.l : 0, r0, r: s.r, half }
}
function zwFinal() {
  const Z = ZW, T = zwTable(), i = P.indexOf(me), pl = T.findIndex(r => r.i === i) + 1, win = i >= 0 && ally(T[0].q, me), no = PMQ.no; Z.done = true; state = 'over'; zwHide(); $('leave').hidden = true; $('full').hidden = true; const gain = i >= 0 ? zwSettle(pl, win) : null, top = [T[1], T[0], T[2]].filter(Boolean);
  watch = T[0].q.out ? me : T[0].q; startShow(top.map(r => r.q), false, () => { if (gain) return zwCard(pl, win, gain); setTimeout(() => { if (PMQ.wat && PMQ.no === no) watLeave() }, 4200) });
  Object.assign(party, { title: win ? 'VICTORY!' : 'ZONE WARS', mine: win, sub: win && T[0].q === me ? `You win Zone Wars with ${T[0].p} points` : win ? `Your team wins, ${nmOf9(T[0].q)} has ${T[0].p} points` : `${nmOf9(T[0].q)} wins with ${T[0].p} points` }); party.who.forEach((w, j) => { const r = top[j]; w.no = [2, 1, 3][j]; w.h = [58, 92, 34][j]; w.txt = `${r.p} points`; w.mvp = j === 1; w.c = ['#8fa0bd', '#f0a92c', '#b87444'][j] }); if (win) snd('reel', .6)
}
const nmOf9 = q => q === me ? save.name || 'You' : q.name;
function zwCard(pl, win, G) {
  const Z = ZW, l = lvlOf(save.xp), i = zwTier(G.r), up = i > zwTier(G.r0), nx = ZWTR[i + 1], d = G.r - G.r0, bar = el('i'); bar.style.width = (nx ? (G.r - ZWTR[i][1]) / (nx[1] - ZWTR[i][1]) : 1) * 100 + '%';
  $('end').hidden = false; $('end').classList.toggle('won', win); $('endT').textContent = win ? 'Zone Wars champion' : `${ord(pl)} place`; $('endS').textContent = `${Z.r[P.indexOf(me)].p} points in ${ZWN} rounds${Z.W0 ? `, ${Z.W0} ${Z.W0 === 1 ? 'round' : 'rounds'} won` : ''}.`; $('endK').textContent = Z.K0; $('endD').textContent = Math.round(Z.D0); $('endM').textContent = mmss(Z.T0); $('watch').hidden = true; $('again').hidden = false; $('home').textContent = 'Lobby'; iconFolk($('endP'), me.look, .98, win ? { emote: 'flex' } : {});
  $('endC').replaceChildren(coinPic(36), `+${G.coins}`); $('endX').textContent = `+${G.xp} XP`; $('endL').textContent = G.up ? `You reached level ${G.up}` : `Level ${l.l}`; $('endB').style.width = l.at / l.n * 100 + '%';
  $('endQ').replaceChildren(el('div', 'zrk', zwCrest(i, 92), el('div', '', el('b', '', `${ZWTR[i][0]} ${G.r}`, el('em', d < 0 ? 'dn' : '', `${d < 0 ? '' : '+'}${d}`)), el('div', 'bar', bar), el('small', '', `${up ? 'You moved up a rank! ' : ''}${nx ? `${nx[1] - G.r} to ${nx[0]}` : 'The highest rank there is'}${G.half ? '. Only computer players this time, so it counts half' : ''}`))), ...G.won.map(w => el('div', 'tick', `Pass reward: ${w}`)), ...doneNow.map(t => el('div', 'tick', `${TASKS[t.i].s(t.n)}, +${t.c} coins`))); doneNow = []
}
// leaving early costs what a last place costs
{ const f = quitMatch; quitMatch = () => { const Z = ZW; if (!Z || PMQ.wat || Z.done || state !== 'play' && state !== 'over' || !me) return f(); stopClose(); $('leave').hidden = true; state = 'over'; if (Z.rd > 1 || Z.clk > 20) { const k = Z.K0 + (Z.fin ? 0 : me.outs), s = save.zw = { r: 0, m: 0, w: 0, k: 0, rw: 0, ...save.zw }; s.r = Math.max(0, s.r - 4 - zwTier(s.r) * 6); s.m++; s.k += k; save.outs += k; save.coins += k * 6; save.xp += k * 12; store() } showMenu() } }
{ const f = showMenu; showMenu = () => { ZW = null; zwPend = null; zwSurgeFx = []; Z9D = []; zwHide(); f() } }

// ---------- what you see ----------
const zwC = el('div', ''), zwI = el('div', ''), zwE = el('div', ''); zwC.id = 'zwc'; zwI.id = 'zwi'; zwE.id = 'zwe'; zwE.setAttribute('role', 'status'); for (const e of [zwC, zwI, zwE]) e.hidden = true; $('hud').append(zwI, zwC); document.body.append(zwE);
function zwHide() { for (const e of [zwC, zwI, zwE]) e.hidden = true; $('hud').classList.remove('zw', 'zwl'); if (cd9) cd9.className = 'off' }
function zwCrest(i, z = 64) { return pic(z, z, c => { const g = c.getContext('2d'), [, , a, b] = ZWTR[i], k = z / 64, sh = (s, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(0, -27 * s); g.lineTo(23 * s, -19 * s); g.lineTo(21 * s, 7 * s); g.quadraticCurveTo(15 * s, 20 * s, 0, 28 * s); g.quadraticCurveTo(-15 * s, 20 * s, -21 * s, 7 * s); g.lineTo(-23 * s, -19 * s); g.closePath(); g.fill() }; g.translate(z / 2, z / 2); g.scale(k, k); if (i > 2) for (const s of [-1, 1]) for (let j = 0; j < Math.min(3, i - 2); j++) { Poly(g, [[s * 16, -14 + j * 11], [s * 31, -19 + j * 11], [s * 27, -8 + j * 11], [s * 16, -3 + j * 11]], OUT); Poly(g, [[s * 17, -12 + j * 11], [s * 28, -16.400 + j * 11], [s * 25.500, -9 + j * 11], [s * 17, -5 + j * 11]], a) } sh(1.06, OUT); sh(.92, b); g.save(); g.beginPath(); g.rect(-40, -40, 40, 80); g.clip(); sh(.92, a); g.restore(); sh(.66, OUT); sh(.58, blend(b, '#1a1038', .45)); g.lineCap = 'round'; g.strokeStyle = a; g.lineWidth = 2.600; for (let j = 0; j < 3 - (i < 1) - (i < 2); j++) { g.beginPath(); g.ellipse(0, 0, 13 - j * 4.200, 13 - j * 4.200, 0, j * 2, j * 2 + 4.700); g.stroke() } if (i < 1) E(g, 0, 0, 4, 4, a); else spark(g, 0, 0, 6 + i * .5, '#fff') }) }
// the loadout on one row
function zwKit() {
  const [n, a, b, k, c] = ZWLO[ZW.lo], card = (e, t, s) => el('div', 'zk', e, el('b', '', t), el('small', '', s)), gun = w => card(pic(190, 92, q => iconGun(q, w, 3, 0, save.wrap[w] || 'none')), GUNS[w].n, GUNS[w].boom ? 'Mind the blast' : GUNS[w].pel > 1 ? `${GUNS[w].pel} x ${Math.round(GUNS[w].d * TIERS[3].m)} damage` : `${Math.round(GUNS[w].d * TIERS[3].m)} damage`), it = (o, t, s) => card(pic(92, 92, q => iconItem(q, o)), t, s);
  return el('div', 'zkt', el('h4', '', `Everybody has: ${n}`), el('div', '', gun(a), gun(b), it({ k, n: c }, THRN[k], `${c} of them`), it({ k: 'pad', n: 3 }, 'Full armor', '75, and 3 plates'), it({ k: 'tea', n: 40 }, 'Juice', '80 health')))
}
function zwStartUi() { const Z = ZW; zwC.replaceChildren(el('div', 'zh', el('small', '', `Round ${Z.rd} of ${ZWN}`), el('b', '', ZWAR[Z.sp])), zwKit()); zwC.hidden = false; zwE.hidden = true; zwE.dataset.k = ''; Z.ik = ''; $('hud').classList.add('zw', 'zwl') }
const zwFace = (q, z = 60) => pic(z, z, c => headPic(c, q.look));
function zwRows(max, last) {
  const T = zwTable(), i = P.indexOf(me), at = T.findIndex(r => r.i === i), L = T.map((r, j) => [r, j]); let s = L.slice(0, max); if (at >= max) s = [...L.slice(0, max - 1), L[at]];
  return el('div', 'ztb', el('div', 'zr hd', el('i', '', '#'), el('span', '', 'Player'), last ? el('u', '', 'Round') : null, el('u', 'e9', 'Elims'), el('u', '', 'Points')), ...s.map(([r, j]) => el('div', 'zr' + (r.i === i ? ' me' : squad > 1 && ally(r.q, me) ? ' al' : '') + (j < 3 ? ' t' + j : ''), el('i', '', String(j + 1)), zwFace(r.q), el('span', '', nmOf9(r.q), r.w ? el('em', '', '★'.repeat(Math.min(5, r.w))) : null), last ? el('u', 'gn', r.g ? `+${r.g}` : '0') : null, el('u', 'e9', String(r.k)), el('u', 'pt', String(r.p)))))
}
function zwOverUi(won) {
  const Z = ZW, W = P.filter((p, i) => Z.last[i].pl === 1), i = P.indexOf(me), m = i >= 0 ? Z.last[i] : null, last = Z.rd >= ZWN, t = won ? 'You won the round!' : W.length ? `${W.slice(0, 2).map(nmOf9).join(' and ')} ${W.length > 1 ? 'win' : 'wins'} the round` : 'Nobody is left'; zwC.hidden = true; $('hud').classList.remove('zwl'); $('full').hidden = true;
  zwE.className = 'card' + (won ? ' won' : ''); zwE.replaceChildren(el('small', 'zo', `Round ${Z.rd} of ${ZWN}, ${ZWAR[Z.sp]}`), el('h3', '', t), m ? el('p', '', `Place ${m.pl}, ${m.k} ${m.k === 1 ? 'elimination' : 'eliminations'}, `, el('b', '', `+${m.g} points`)) : null, zwRows(innerHeight < 560 ? 4 : innerHeight < 700 ? 6 : 8, true), el('p', 'zn', '')); zwE.hidden = false; zwE.style.animation = 'none'; void zwE.offsetWidth; zwE.style.animation = ''; Z.nx = last ? '' : ZWAR[zwOrder(ZWAR.length, Z.ss ^ 91)[Z.rd % ZWAR.length]]
}
let zwT = 0;
function zwHud(dt) {
  if ((zwT -= dt) > 0) return; zwT = .12; const Z = ZW; if (!Z || state !== 'play' && state !== 'over' || party) { if (!zwI.hidden) zwHide(); return } if (zwI.hidden) zwI.hidden = false;
  zwC.classList.toggle('n', Z.clk > -5.05); if (Z.clk > .7 && !zwC.hidden) { zwC.hidden = true; $('hud').classList.remove('zwl') }
  if (Z.fin) { const n = Math.max(0, Math.ceil((Z.nx ? ZWGAP : 4.6) - (Z.clk - Z.fin))), e = zwE.lastChild, s = Z.nx ? `Next round: ${Z.nx} in ${n}` : `The result comes in ${n}`; if (e && e.textContent !== s) e.textContent = s }
  const al = alive, lim = ZWP[Z.ph][5], over = !Z.fin && Z.su > 0 && al > lim, mine = P.includes(me), dg = mine ? Math.floor(zwDmg(me, P.indexOf(me))) : 0, low = over && mine && !me.out && dg < Z.line, on = over && Z.clk >= Z.su, A9 = Z.fin ? [] : zwLive(), T = A9.slice(0, 4), my = mine && !T.some(r => r.q === me) ? A9.findIndex(r => r.q === me) : -1, k = [Z.rd, over, on, lim, Z.line, dg, low, al, T.map(r => r.i + '.' + r.p + r.q.out + r.q.outs), my].join(); if (k === Z.ik) return; Z.ik = k;
  zwI.className = low ? on ? 'lo on' : 'lo' : ''; const row = (r, j) => el('div', 'zl' + (r.q === me ? ' me' : '') + (r.q.out ? ' ou' : ''), el('i', '', String(j + 1)), el('span', '', nmOf9(r.q)), el('b', '', String(r.n)));
  zwI.replaceChildren(...[el('div', 'zt', el('b', '', `Round ${Z.rd}/${ZWN}`), el('span', '', ZWAR[Z.sp])), over ? el('div', 'zs', el('b', '', on ? 'Storm surge!' : 'Surge is coming'), el('span', '', `${al} left, ${lim} allowed`), mine && !me.out ? el('p', '', low ? `Do ${Z.line - dg} more damage or lightning hits you` : 'You did enough damage') : null) : null, el('div', 'zll', ...T.map(row), my >= 0 ? row(A9[my], my) : null)].filter(Boolean))
}
{ const f = hud; hud = dt => { f(dt); zwHud(dt) } }
// lightning of the surge, above everything
{ const f = drawSky; drawSky = (g, t, air, X0, Y0, X1, Y1, on) => { f(g, t, air, X0, Y0, X1, Y1, on); if (!zwSurgeFx.length) return; for (const z of zwSurgeFx) { z.t -= 1 / 60; const k = z.t / z.m, x = z.p.out ? z.x : z.p.x, y = z.p.out ? z.y : z.p.y, R = seeded(z.v + (z.t * 22 | 0)), L = [[x, y - 6]]; for (let i = 1; i < 10; i++) L.push([x + (R() - .5) * 46 + i * 3, y - 6 - i * 62]); g.globalAlpha = clamp(k * 1.6, 0, 1); g.lineJoin = g.lineCap = 'round'; for (const [w, c] of [[15, '#8a5bff66'], [7, '#c9a8ff'], [3, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); L.forEach(q => g.lineTo(...q)); g.stroke() } E(g, x, y, 34 * (1.3 - k), 15 * (1.3 - k), '#c9a8ff70'); g.globalAlpha = 1 } zwSurgeFx = zwSurgeFx.filter(z => z.t > 0) } }

// ---------- in the lobby ----------
{
  const box = $('gm'), set = zw => { const k = MODES[save.mode].k; if (!!MODES[save.mode].zw === !!zw) return; save.mode = MODES.findIndex(m => m.k === k && !m.zw === !zw); store(); refreshTop() }, tag = el('span', ''), B9 = [['Battle Royale', 0], ['Zone Wars', 1]].map(([n, z]) => btn(n, '', () => set(z))); tag.id = 'gmr'; box.append(...B9, tag); B9[0].title = '70 players, one winner'; B9[1].title = '20 players with the same weapons, five quick rounds, a zone that keeps moving'; let was = '';
  const f = refreshTop; refreshTop = () => { f(); const z = !!MODES[save.mode].zw; B9.forEach((b, i) => b.setAttribute('aria-pressed', !!i === z)); [...$('seg').children].forEach((b, i) => b.hidden = !!MODES[i].zw !== z); const r = zwRank(), i = zwTier(r), k = z + '/' + r; if (k !== was) { was = k; tag.replaceChildren(...(z ? [zwCrest(i, 60), `${ZWTR[i][0]} ${r}`] : [])) } tag.hidden = !z };
  setInterval(() => { if (state !== 'menu') return; const no = [...$('seg').children].some(b => b.disabled && / picks the team size$/.test(b.title)); B9.forEach(b => { if (b.disabled !== !!no) b.disabled = !!no }) }, 700);
  const rec = PAGES.record; PAGES.record = b => { rec(b); const s = save.zw, r = zwRank(), i = zwTier(r), nx = ZWTR[i + 1], bar = el('i'); bar.style.width = (nx ? (r - ZWTR[i][1]) / (nx[1] - ZWTR[i][1]) : 1) * 100 + '%'; b.insertBefore(el('div', 'zrc', el('h3', 'hd', 'Zone Wars'), el('div', 'zrk', zwCrest(i, 110), el('div', '', el('b', '', `${ZWTR[i][0]} ${r}`), el('div', 'bar', bar), el('small', '', nx ? `${nx[1] - r} points to ${nx[0]}` : 'The highest rank there is'))), el('div', 'rgrid', ...[[s?.m || 0, 'games played'], [s?.w || 0, 'games won'], [s?.b ? ord(s.b) : 'None yet', 'best place'], [s?.k || 0, 'eliminations'], [s?.rw || 0, 'rounds won']].map(([v, t]) => el('div', 'rc', el('b', '', String(v)), el('small', '', t))))), [...b.children].find(e => e.textContent === 'Recent matches') || null) };
  refreshTop()
}
