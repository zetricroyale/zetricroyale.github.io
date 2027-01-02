// Before the fight: the waiting island, the plane, and the drop.
let fly = null, roster = null, pre = null;
// mixed by hand, because every browser sorts in its own way and everybody on the island needs the same names
const mixed = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const makeRoster = () => mixed(NAMES).slice(0, COUNT - 1).map(name => ({ name, look: randomLook() }));

// ---- plane art, seen from above, nose to the right ----
// a four-engined cargo plane from above: ribs, rivets, flaps, soot behind the engines, a walkway, a dinghy on the roof and big letters on the wings
const planeS = () => keep.plane ??= thing('plane', 520, 520, 270, 260, g => {
  const W = '#f3f1e8', W2 = '#d8d4c6', W3 = '#b9b5a8', N = '#2f6ea5', N2 = '#245685', N3 = '#4f93cb', R = '#e0563f', R2 = '#b53f2c', seam = (...p) => line(g, '#a9a599', 1.3, ...p), riv = (x0, y0, x1, y1, n) => { for (let i = 0; i <= n; i++) E(g, lerp(x0, x1, i / n), lerp(y0, y1, i / n), .9, .9, '#98948a') };
  for (const s of [-1, 1]) {
    // tailplane
    flat(g, W2, q => { q.moveTo(-142, s * 8); q.lineTo(-172, s * 84); q.quadraticCurveTo(-178, s * 92, -192, s * 88); q.lineTo(-204, s * 84); q.lineTo(-198, s * 8) }); flat(g, W, q => { q.moveTo(-142, s * 8); q.lineTo(-170, s * 80); q.lineTo(-184, s * 82); q.lineTo(-180, s * 8) }); flat(g, R, q => { q.moveTo(-163, s * 64); q.lineTo(-171, s * 84); q.quadraticCurveTo(-178, s * 92, -192, s * 88); q.lineTo(-204, s * 84); q.lineTo(-202, s * 64) }); seam([-184, s * 14], [-187, s * 82]); riv(-150, s * 20, -170, s * 70, 7);
    // wing: shaded rear half, lighter front, flaps, aileron, red tip
    flat(g, W2, q => { q.moveTo(60, s * 14); q.lineTo(34, s * 210); q.quadraticCurveTo(26, s * 224, 4, s * 220); q.lineTo(-22, s * 212); q.lineTo(-34, s * 14) }); flat(g, W, q => { q.moveTo(60, s * 14); q.lineTo(34, s * 210); q.quadraticCurveTo(30, s * 219, 18, s * 221); q.lineTo(20, s * 14) }); flat(g, W3, q => { q.moveTo(-18, s * 30); q.lineTo(-13, s * 128); q.lineTo(-27, s * 128); q.lineTo(-33, s * 30) }); flat(g, '#c9c5b7', q => { q.moveTo(-12, s * 134); q.lineTo(-8, s * 196); q.lineTo(-23, s * 200); q.lineTo(-27, s * 134) });
    flat(g, R, q => { q.moveTo(37, s * 188); q.lineTo(34, s * 210); q.quadraticCurveTo(26, s * 224, 4, s * 220); q.lineTo(-22, s * 212); q.lineTo(-23, s * 188) }); flat(g, R2, q => { q.moveTo(6, s * 188); q.lineTo(4, s * 220); q.lineTo(-22, s * 212); q.lineTo(-23, s * 188) }); for (const k of [172, 180]) flat(g, R, q => { q.moveTo(39, s * k); q.lineTo(38.6, s * (k + 4)); q.lineTo(-24, s * (k + 4)); q.lineTo(-24, s * k) });
    for (const k of [44, 66, 104, 128, 152]) seam([57 - k * .13, s * k], [-16, s * k]); seam([20, s * 20], [12, s * 186]); riv(50, s * 24, 30, s * 184, 22); riv(-8, s * 32, -4, s * 184, 20); flat(g, '#8f8b80', q => { q.moveTo(14, s * 18); q.lineTo(6, s * 46); q.lineTo(-6, s * 46); q.lineTo(-10, s * 18) }); for (let i = 0; i < 5; i++) line(g, '#a7a397', 1.2, [12 - i * 1.3, s * (22 + i * 5)], [-9 + i * .6, s * (22 + i * 5)]);
    // engines, with soot on the wing behind them
    for (const k of [84, 148]) { flat(g, '#5a574f40', q => { q.moveTo(8, s * k - 8); q.quadraticCurveTo(-30, s * k - 12, -44, s * k - 4); q.quadraticCurveTo(-50, s * k, -42, s * k + 5); q.quadraticCurveTo(-28, s * k + 12, 8, s * k + 8) }); B(g, 2, s * k - 15, 78, 30, 14, N); B(g, 2, s * k + 1, 78, 14, 12, N2); B(g, 10, s * k - 11, 58, 7, 3, N3); for (const x of [26, 42, 58]) line(g, N2, 1.6, [x, s * k - 14], [x, s * k + 14]); B(g, -4, s * k - 11, 14, 5, 2, '#3a3833'); B(g, -4, s * k + 6, 14, 5, 2, '#3a3833'); for (let i = 0; i < 4; i++) B(g, 30 + i * 6, s * k - 2, 3.4, 5, 1, N2); B(g, 72, s * k - 13, 8, 26, 4, '#2b2f38'); E(g, 84, s * k, 8, 8, '#f2c24a'); E(g, 86, s * k - 2, 4, 4, '#fff0b0') }
  }
  g.save(); g.translate(8, -118); g.rotate(1.5708 + .05); signFont(g, 'ZR', 0, 0, 24, N); g.restore(); g.save(); g.translate(8, 116); g.rotate(1.5708 - .05); signFont(g, '01', 0, 0, 24, N); g.restore();
  // fuselage
  const hull = q => { q.moveTo(-216, -7); q.quadraticCurveTo(-120, -28, -40, -32); q.lineTo(112, -31); q.quadraticCurveTo(176, -26, 190, 0); q.quadraticCurveTo(176, 26, 112, 31); q.lineTo(-40, 32); q.quadraticCurveTo(-120, 28, -216, 7) }; flat(g, N, hull); g.save(); g.beginPath(); hull(g); g.clip(); B(g, -220, 9, 420, 30, 0, N2); B(g, -220, -14, 420, 25, 0, W); B(g, -220, 2, 420, 10, 0, W2); B(g, -220, -32, 420, 6, 0, N3); for (const y of [-17.4, 14]) B(g, -220, y, 420, 3.2, 0, R); for (let x = -190; x < 120; x += 26) line(g, '#1c456c', 1.3, [x, -34], [x + 2, -16]), line(g, '#1c456c', 1.3, [x + 2, 17], [x, 34]), line(g, '#c2beb1', 1.3, [x + 2, -13], [x + 2, 12]); g.restore(); for (let x = -150; x < 110; x += 26) riv(x + 8, -11, x + 8, 9, 3);
  // windows along both sides, a hatch, a dinghy, aerials, and the tail fin seen from above
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const x = 88 - i * 20; if (Math.abs(x - 8) < 10) continue; E(g, x, s * 24.6, 5.2, 3.5, '#1c456c'); E(g, x, s * 24.6, 3.9, 2.5, '#ffe9a8') } B(g, 46, -9, 30, 17, 5, '#c9c5b7'); B(g, 48, -7, 26, 13, 4, '#ebe8dd'); E(g, 61, -.5, 2.4, 2.4, '#8f8b80'); B(g, -18, -10, 46, 19, 9, '#d9772c'); B(g, -14, -7, 38, 12, 6, '#f29a4a'); for (const x of [-6, 5, 16]) B(g, x, -10, 2.4, 19, 0, '#8a4a1c'); line(g, '#59616c', 2, [-40, 0], [-62, 0]); E(g, -40, 0, 3.4, 3.4, '#59616c'); E(g, -62, 0, 2.2, 2.2, '#59616c'); spark(g, -92, -1, 12, '#f2b632');
  flat(g, R2, q => { q.moveTo(-126, 0); q.quadraticCurveTo(-170, -8, -222, -5); q.lineTo(-228, 0); q.lineTo(-222, 5); q.quadraticCurveTo(-170, 8, -126, 0) }); flat(g, R, q => { q.moveTo(-126, 0); q.quadraticCurveTo(-170, -8, -222, -5); q.lineTo(-228, 0) }); line(g, '#f4b8ac', 1.6, [-150, -2.4], [-212, -3]);
  // nose and cockpit
  flat(g, '#2b2f38', q => { q.moveTo(160, -21); q.quadraticCurveTo(184, -14, 190, 0); q.quadraticCurveTo(184, 14, 160, 21); q.quadraticCurveTo(168, 0, 160, -21) }); flat(g, '#4a505c', q => { q.moveTo(162, -18); q.quadraticCurveTo(182, -12, 188, 0); q.lineTo(168, 0) }); flat(g, '#16344d', q => { q.moveTo(116, -24); q.quadraticCurveTo(146, -24, 152, -15); q.quadraticCurveTo(157, 0, 152, 15); q.quadraticCurveTo(146, 24, 116, 24); q.quadraticCurveTo(124, 0, 116, -24) }); for (const [a, b] of [[-21, -12], [-10, -1], [1, 10], [12, 21]]) flat(g, '#8fd0ec', q => { q.moveTo(122, a); q.lineTo(146, a * .74); q.lineTo(149, b * .74); q.lineTo(124, b) }); Poly(g, [[126, -20], [134, -19], [130, -11], [125, -11]], '#d8f2fc'); Poly(g, [[127, 3], [136, 3], [134, 9], [127, 9]], '#c2e6f5')
}, 2);
function drawPlane(g, x, y, a, t, s, shadow) {
  const P = planeS(); g.save(); g.translate(x, y); g.rotate(a); g.scale(s * .9, s * .9); if (shadow) { g.globalAlpha = .26; g.fillStyle = '#12082a'; g.beginPath(); g.ellipse(-12, 0, 202, 28, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(56, 0); g.lineTo(32, -216); g.lineTo(-20, -210); g.lineTo(-32, 0); g.lineTo(-20, 210); g.lineTo(32, 216); g.fill(); g.beginPath(); g.moveTo(-142, 0); g.lineTo(-172, -86); g.lineTo(-202, -84); g.lineTo(-198, 84); g.lineTo(-172, 86); g.fill(); g.restore(); return }
  // thin air streaming off the wing tips while it flies
  if (fly && t) { g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (const q of [-214, 214]) for (let i = 0; i < 3; i++) { g.globalAlpha = .34 - i * .1; g.lineWidth = 5 - i * 1.3; g.beginPath(); g.moveTo(-20 - i * 60, q); g.lineTo(-76 - i * 62 - Math.sin(t * 9 + i) * 8, q + Math.sin(t * 5 + i) * 2); g.stroke() } g.globalAlpha = 1 }
  g.drawImage(P, -270, -260, 520, 520);
  // propellers: standing still with yellow tips, a blur when they turn
  for (const q of [-148, -84, 84, 148]) { const X = 90; if (!t) { for (const k of [-1, 1]) { B(g, X - 2.5, q + (k > 0 ? 4 : -32), 5, 28, 2, '#2b2f38'); B(g, X - 2.5, q + (k > 0 ? 26 : -32), 5, 6, 2, '#f2c24a') } continue } const r = Math.sin(t * 47 + q) * 30; g.globalAlpha = .3; E(g, X, q, 7, 33, '#ffffff'); g.globalAlpha = .2; E(g, X + 1, q, 5, 32, '#f2c24a'); g.globalAlpha = .8; line(g, '#2b2f38', 4, [X, q - r], [X, q + r]); g.globalAlpha = 1; E(g, X + 2, q, 5, 7, '#f2c24a') }
  // lights: red and green on the tips, a white flash on the roof and the jump light at the back
  const on = t % 1.2 < .14, tip = (u, v, c, r) => { g.globalAlpha = .35; E(g, u, v, r * 2.4, r * 2.4, c); g.globalAlpha = 1; E(g, u, v, r, r, c) }; tip(14, -218, '#ff4a3a', 4.4); tip(14, 218, '#4ae07a', 4.4); if (on && t) tip(-112, 0, '#ffffff', 6); if (fly) tip(-216, 0, fly.in ? '#5fff8a' : '#ff5a4a', 5); g.restore();
}
const chuteS = c => keep['chute' + c] ??= thing('chute' + c, 130, 90, 65, 74, g => { const P = q => { q.moveTo(-54, -14); q.bezierCurveTo(-52, -66, 52, -66, 54, -14); for (let i = 0; i < 4; i++) q.quadraticCurveTo(54 - i * 27 - 13.5, -25, 54 - (i + 1) * 27, -14) }; cel(g, c, P, 12, 8); clipTo(g, P, () => { for (const s of [-1, 1]) { g.fillStyle = '#fff6e6'; g.beginPath(); g.moveTo(s * 13, -14); g.quadraticCurveTo(s * 12, -50, 0, -58); g.quadraticCurveTo(s * 34, -50, s * 40, -14); g.fill() } g.fillStyle = '#3a1c5c30'; g.fillRect(-60, -25, 120, 14) }); line(g, '#ffffff90', 3, [-34, -40], [-18, -50]) });

// ---- the flight ----
function startFlight() { const a = rnd(0, TAU), c = Math.cos(a), s = Math.sin(a), o = rnd(-S * .15, S * .15), own = !!PMQ.go && !PMQ.pub, mx0 = own ? zone.x : S / 2 - s * o, my0 = own ? zone.y : S / 2 + c * o; let L0 = S * .62, L1 = L0; if (own) { const out = (d, m) => !inTown(mx0 + c * d, my0 + s * d, -m); L0 = L1 = 0; while (!out(-L0, 900)) L0 += 60; while (!out(L1, 900)) L1 += 60 } fly = { x0: mx0 - c * L0, y0: my0 - s * L0, x1: mx0 + c * L1, y1: my0 + s * L1, a, t: 0, T: (L0 + L1) / 640 }; fly.x = fly.x0; fly.y = fly.y0; for (const p of P) { p.fly = 2; p.z = 1; p.a = c < 0 ? Math.PI : 0; } if (!own) planDrops(); view.x = fly.x; view.y = fly.y }
// Every team gets a part of the map to itself: a gun to land next to, as far as possible from where the others come down. Far from the plane's line they glide further.
const sideOf = q => Math.abs((q.x - fly.x0) * -Math.sin(fly.a) + (q.y - fly.y0) * Math.cos(fly.a)), aheadOf = q => (q.x - fly.x) * Math.cos(fly.a) + (q.y - fly.y) * Math.sin(fly.a);
const leadsOf = () => P.filter(p => p.bot && !p.mate && !hum(p)), teamTo = (l, q) => { for (const p of P) if (p.bot && p.team === l.team) p.dropAt = p === l ? { x: q.x, y: q.y } : toLand(q.x + [0, 130, -120, 20][p.mate], q.y + [0, 60, 70, -120][p.mate]) };
function farSpot(l, ok, from = []) { const G = items.filter(i => i.k === 'gun' && ok(i)); let b = null, bs = -1; for (let i = 0; i < 40 && G.length; i++) { const q = pickOf(G); let s = 1e9; for (const o of leadsOf()) if (o !== l && o.dropAt) s = Math.min(s, dist(o.dropAt, q)); for (const o of from) s = Math.min(s, dist(o, q) * .8); if (s > bs) { bs = s; b = q } } return b }
function planDrops() { for (const p of P) if (p !== me) p.dropAt = null; for (const l of leadsOf().sort(() => Math.random() - .5)) teamTo(l, farSpot(l, q => sideOf(q) < 4000) || { x: S / 2 + rnd(-3000, 3000), y: S / 2 + rnd(-3000, 3000) }); for (const p of P) if (p.bot && p.mate) p.jk = P.find(q => q.team === p.team && !q.mate)?.skill ?? p.skill }
// Once it is clear where you are going down, whoever wanted to land there picks another place.
function giveRoom() {
  if (PMQ.on && !PMQ.host || fly && fly.t < (fly.gr || 0)) return; if (fly) fly.gr = fly.t + .3; const T = humans9().filter(q => !q.out).map(q => q.fly === 2 ? q === me ? save.spot : null : q).filter(Boolean); if (!T.length) return; const close = (q, r) => T.some(o => dist(o, q) < r);
  for (const l of leadsOf()) if (l.fly && !l.far && l.dropAt && close(l.dropAt, 950)) { const up = l.fly === 2, q = (up || l.z > .5) && farSpot(l, q => !close(q, 1100) && (up ? sideOf(q) < 4000 && aheadOf(q) > 200 : dist(q, l) < 2300 * l.z), T); if (q) teamTo(l, q) }
}
const inTown = (x, y, m = 0) => coastD(x, y) > m;
function flightStep(dt) { fly.t += dt; giveRoom(); const k = fly.t / fly.T; fly.x = lerp(fly.x0, fly.x1, k); fly.y = lerp(fly.y0, fly.y1, k); const seen0 = fly.in; fly.in ||= inTown(fly.x, fly.y, 90); const leaving = fly.in && !inTown(fly.x + Math.cos(fly.a) * 200, fly.y + Math.sin(fly.a) * 200, 60); for (const p of P) if (p.fly === 2) { p.x = fly.x; p.y = fly.y; if (p.far) continue; if (p.bot) { p.dropAt ??= { x: S / 2, y: S / 2 }; const ahead = (p.dropAt.x - fly.x) * Math.cos(fly.a) + (p.dropAt.y - fly.y) * Math.sin(fly.a); if (hum(p)) { if (boss(p)?.fly !== 2 && time > (p.jt ??= time + p.mate * .22)) jumpOff(p) } else if (inTown(fly.x, fly.y, 60) && ahead < 330 + (p.jk ?? p.skill) * 160) jumpOff(p) } if (leaving) jumpOff(p) } if (fly.t > fly.T || !P.some(p => p.fly && !p.out)) { if (!P.some(p => p.fly === 2)) fly = null } }
function jumpOff(p) { if (p.fly !== 2 || !inTown(p.x, p.y, 40)) return; p.fly = 1; p.z = 1; p.gl = p.bot && p.dropAt && !hum(p) ? clamp(dist(p, p.dropAt) / 2250, 1, 2) : 1; p.x += rnd(-16, 16); p.y += rnd(-16, 16); if (p === me) { snd('jump', .6) } }
function airStep(p, dt) {
  if (p.fly === 2) return; let dx = 0, dy = 0; if (p.bot) { const B = hum(p) && boss(p); if (B && !B.out) p.dropAt = { x: B.x + [0, -74, 74, 8][p.mate], y: B.y + [0, 26, 22, 74][p.mate] }; const d = dist(p, p.dropAt); if (d > 26) { dx = (p.dropAt.x - p.x) / d; dy = (p.dropAt.y - p.y) / d } } else { dx = dirX() + touch.mx; dy = dirY() + touch.my; const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l } }
  p.dvx = lerp(p.dvx ?? Math.cos(fly?.a ?? 0) * 300, dx * 520 * (p.gl || 1), 1 - Math.exp(-2.6 * dt)); p.dvy = lerp(p.dvy ?? Math.sin(fly?.a ?? 0) * 300, dy * 520 * (p.gl || 1), 1 - Math.exp(-2.6 * dt)); p.x = clamp(p.x + p.dvx * dt, 40, S - 40); p.y = clamp(p.y + p.dvy * dt, 60, S - 40); if (coastD(p.x, p.y) < 110) { const q = toLand(p.x, p.y, 120), k = 1 - Math.exp(-dt * lerp(7, 1.5, p.z)); p.x = lerp(p.x, q.x, k); p.y = lerp(p.y, q.y, k) } if (Math.abs(p.dvx) > 20) p.a = p.dvx < 0 ? Math.PI : 0; p.z -= dt / (p.z > .8 ? 4.2 : 5.8); if (p.z < .34 && p.z > 0) { const q = landSpot(p.x, p.y), k = 1 - Math.exp(-dt * lerp(14, 2, p.z / .34)); p.x = lerp(p.x, q.x, k); p.y = lerp(p.y, q.y, k) } if (p.z > 0) return;
  p.z = 0; p.fly = 0; p.safe = time + (p.bot ? 3 : 8); const q = landSpot(p.x, p.y), h = houseAt(q); p.x = q.x; p.y = q.y; puff(p.x, p.y, 9, '#d9c8a8'); snd(p===me?'chute':'land', .8*vol(p), {p});
  // straight through the roof: tiles and dust come down with you
  if (h) { const v = vol(p), c = styleOf(h).rc || blend(styleOf(h).wall, '#8d9298', .6); many(16, p.x, p.y - 26, 26, 60, 'shard', [c, mx(c, .2), mx(c, -.3), '#8a6a4a'], { w: 9, h: 6 }); puff(p.x, p.y - 20, 14, '#cfc6ba'); snd('roof', v, {p}); if (dist(p, view) < 900) h.fade = Math.min(h.fade, p === me ? .25 : h.fade) }
  if (p === me) { say(h ? 'You are in. Find a weapon' : 'Find a weapon', 3); shake = h ? 9 : 5 }
}
// where your feet end up: on the floor of the building under you, or on open ground, never inside a wall, a tree or a counter
function landSpot(x, y) {
  ({ x, y } = toLand(x, y, 70));
  const h = houseAt({ x, y }), ok = (u, v) => { if (u < 40 || v < 50 || u > S - 40 || v > S - 40 || bump(u, v, 15.6) || terrAt(u, v) === 2 && !h) return false; if (h) { if (u < h.x + 28 || u > h.x + h.w - 28 || v < h.y + 28 || v > h.y + h.h - 28) return false; return true } return !houseAt({ x: u, y: v }) };
  if (ok(x, y)) return { x, y }; for (let r = 8; r < 230; r += 8) { const n = Math.max(8, r / 5 | 0); for (let i = 0; i < n; i++) { const a = i / n * TAU + r, u = x + Math.cos(a) * r, v = y + Math.sin(a) * r; if (ok(u, v)) return { x: u, y: v } } } const c = openCell(x, y); return { x: c % NN * NC + 20, y: (c / NN | 0) * NC + 20 };
}
const airOf = p => p.fly === 2 ? 1 : p.fly === 1 ? 1 - (1 - p.z) ** 1.5 : 0;
// everything above the rooftops
function drawSky(g, t, air, X0, Y0, X1, Y1, on) {
  if (save.spot && me && me.fly) { beam(g, save.spot.x, save.spot.y, '#ff8a5a', 620, .5 + Math.sin(t * 4) * .1); pin(g, save.spot.x, save.spot.y) }
  for (const p of P) if (p.fly === 1 && on(p.x, p.y, 260)) { const z = p.z, open = clamp((.86 - z) / .1, 0, 1), y = p.y - z * 230, s = (1 + z * .35) * PS; g.globalAlpha = .34 * (1 - z * .6); E(g, p.x, p.y, 13 + z * 12, 6 + z * 5, '#12082a', 0); g.globalAlpha = 1; g.save(); g.translate(p.x, y); g.scale(s, s); g.rotate(clamp((p.dvx || 0) / 330, -1, 1) * .16); if (open > 0) { g.strokeStyle = '#fff3dc'; g.lineWidth = 1.3; g.beginPath(); for (const a of [-46, -18, 18, 46]) { g.moveTo(a < 0 ? -8 : 8, -56); g.lineTo(a * open, -92) } g.stroke(); const c = byId('shirt', p.look.shirt).a; g.drawImage(chuteS(p === me ? '#ff8a4a' : ['#a3a0ac', '#eceaf0'].includes(c) ? '#6fa4e0' : c), -65 * open, -152, 130 * open, 90) } drawFolk(g, p.look, 0, 0, p.a, t + p.look.skin, { gun: null, emote: open > .3 ? 'hang' : 'float', noShadow: true }); g.restore(); if (p !== me && z < .8) label(p.name, p.x, y - 150 * s, 13, ally(p, me) ? TEAMC[p.mate] : '#fff3dc') }
  if (fly) { drawPlane(g, fly.x + 150, fly.y + 230, fly.a, t, 1.1, true); drawPlane(g, fly.x, fly.y + Math.sin(t * 2) * 4, fly.a + Math.sin(t * 1.3) * .012, t, 1.35) }
  // town names, readable from the plane and while falling
  if (air > .12) { g.globalAlpha = clamp((air - .12) * 1.6, 0, 1); for (const p of PLACES) if (on(p.x, p.y, 200)) label(p.n, p.x, p.y, 34, '#ffffff'); g.globalAlpha = 1 }
  if (air > .05) { const W = X1 - X0 + 700, H = Y1 - Y0 + 500; for (let i = 0; i < 9; i++) { const x = ((i * 733 + t * 34 - X0 * .25) % W + W) % W + X0 - 350, y = ((i * 467 - Y0 * .25) % H + H) % H + Y0 - 250, s = 1.8 + (i % 3) * .7; g.globalAlpha = air * .34; g.drawImage(keep.cloud ??= thing('cloud', 220, 120, 110, 84, g => cel(g, '#ffffff', q => { for (const [x, y, r] of [[-60, 0, 26], [-26, -18, 34], [18, -22, 36], [58, -2, 28], [0, 4, 30]]) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU) } }, 6, 12, '#d5e6f0'), 1.5), x - 110 * s, y - 60 * s, 220 * s, 120 * s) } g.globalAlpha = 1 }
}

// ---- the waiting island ----
// how big it is; what stands on it is in camp.js
const ISL = { a: 770, b: 560 }, preIn = (x, y, m = 0) => (x / (ISL.a - m)) ** 2 + (y / (ISL.b - m)) ** 2 < 1;
const PROPS0 = [];
let isle = null;
function startPre() {
  state = 'pre'; roster = makeRoster(); $('menu').hidden = $('end').hidden = $('hud').hidden = $('leave').hidden = true; $('pre').hidden = false; for (const k in keys) keys[k] = false; mouse.down = false; const mk = (x, y, look, name) => ({ x, y, look, name, a: 0, r: 13, roll: 0, rcd: 0, emote: null, think: rnd(0, 2) });
  const at = rnd(.35, 2.8), sx = Math.cos(at) * 120, sy = 150 + Math.sin(at) * 66; pre = { t: 25, time: 0, all: [mk(sx, sy, save.look, save.name || 'You')], cd: 0, cam: { x: 0, y: 60 } }; isleIn();
}
function preFlip(neat) { const m = pre.all[0]; if (neat === undefined) { const n = rollTap(m, pre.time); if (!n) return; neat = n > 1 } flipOff(m, m.indx || 0, m.indy || 0, neat); pre.rc = (pre.rc || 0) + 1; m.rcd = FLIP + REST; m.calm = false; m.rq = -9; m.emote = null; snd('roll', .5); if (m.boost) { snd('perfect', .6) } }
function preKey(e) { if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); keys[e.code] = true; if (e.repeat) return; const m = pre.all[0]; if (e.code === keyOf('roll')) preFlip(); if (e.code === 'KeyT' || e.code === 'KeyB') { m.emote = m.emote ? null : save.emote; m.et = pre.time } if (e.code === 'KeyG') isleReady(); if (e.code === 'Escape') showMenu() }
// Nobody has a gun before the match, only the melee weapon they picked. It is the same three swings as in a match, and it hurts nobody:
// whoever gets hit is only pushed away (camp.js).
function swingOn(p, vol9) { const n = p.sw && pre.time - p.swT < 1 ? (p.sw.n + 1) % 3 : 0, up = Math.sin(p.a); p.sw = { n, d: Math.abs(up) > .766 ? Math.sign(up) : 0 }; p.swT = pre.time; p.swD = n === 2 ? .42 : .32; p.swing = 1; p.hitS = 0; swingSnd({ look: p.look }, n, vol9); return n === 2 }
function isleSwing(p) {
  const q = pre, big = swingOn(p, .5);
  q.cd = big ? .5 : .4; p.vx = (p.vx || 0) + Math.cos(p.a) * (big ? 150 : 95); p.vy = (p.vy || 0) + Math.sin(p.a) * (big ? 150 : 95);
}
function preStep(dt) {
  const q = pre; q.time += dt; q.t -= dt; q.cd -= dt; time = q.time;
  q.all.forEach((p, i) => {
    swingStep(p, dt); if (p.far) return isleFar(p, dt); p.rcd -= dt; { const up = p.roll > 0; p.roll -= dt; if (up && p.roll <= 0) { p.landT = q.time; p.land = .3; snd('land', .45) } } p.land = Math.max(0, (p.land || 0) - dt); let dx = 0, dy = 0; if (!i) { dx = dirX() + touch.mx; dy = dirY() + touch.my; const wx = q.cam.x + (mouse.x - innerWidth / 2) / q.z, wy = q.cam.y + (mouse.y - innerHeight / 2) / q.z; if (touch.ax || touch.ay) { p.aimT = q.time; p.ha = Math.atan2(touch.ay, touch.ax) } p.a = touch.on ? (touch.ax || touch.ay ? p.ha : dx && (runFace(p, q.time, dx, dy, q.fq) || !aimHeld(p, q.time) && (!padOn || save.gfx.padl)) ? Math.atan2(0, dx) : padOn && aimHeld(p, q.time) && p.ha !== undefined ? p.ha : p.a) : Math.atan2(wy - p.y + GUNY, wx - p.x); if (p.roll <= 0 && (mouse.down || touch.fire || q.time - (q.fq ?? -9) < Math.max(.3, clickFor(p, q.time) - .15)) && q.cd <= 0) { q.fq = -9; q.sc = (q.sc || 0) + 1; p.emote = null; isleSwing(p) } }
    if (!i) { if (mouse.down && p.roll <= 0) q.fq = -9; p.indx = dx; p.indy = dy; if (p.roll <= 0) { const n = rollDue(p, q.time, keys[keyOf('roll')]); if (n) preFlip(n > 1) } } if (p.roll > 0) { steer(p, dx, dy, dt); dx = p.rx; dy = p.ry } const l = Math.hypot(dx, dy); if (l > 0) p.emote = null; const v = p.roll > 0 ? RV * (p.boost ? 1.1 : 1) : quick(p) ? 236 : 215, m = Math.max(1, l); p.x += (dx / m * v + (p.vx || 0)) * dt; p.y += (dy / m * v + (p.vy || 0)) * dt; p.vx = (p.vx || 0) * Math.exp(-7 * dt); p.vy = (p.vy || 0) * Math.exp(-7 * dt); p.moving = l > .1; p.rev = p.moving && dx * Math.cos(p.a) < -.1; stride(p, p.moving ? v * Math.min(1, l) : 0, dt, p.rev); prePush(p);
  });
  isleStep(dt); if (pre !== q || state !== 'pre') return; preScreen(dt); if (q.t <= 0) { if (mapReady()) isleGo(dt); else warmStep(26) }
}
$('preGo').onclick = () => { audio(); isleReady() }; $('preX').onclick = () => showMenu();

const seaLight = (g, t, X0, Y0, X1, Y1) => { if (!fxOn('water')) return; const p = g.createPattern(causticS(), 'repeat'); for (const [k, a, s] of [[1, .4, 1.3], [-1.3, .22, 1.9]]) { p.setTransform?.(new DOMMatrix([s, 0, 0, s * .75, t * 8 * k, Math.sin(t * .5) * 10 + t * 4 * k])); g.globalAlpha = a; g.fillStyle = p; g.fillRect(X0 - 20, Y0 - 20, X1 - X0 + 40, Y1 - Y0 + 40) } g.globalAlpha = 1 };
// nearest square you can walk to the market from
let reach = null;
function openCell(x, y) {
  if (!reach) { reach = new Uint8Array(NN * NN); const s = freeCell(WX(2200), WY(2000)), q = [s]; reach[s] = 1; while (q.length) { const c = q.pop(), i = c % NN; for (const n of [i ? c - 1 : -1, i < NN - 1 ? c + 1 : -1, c - NN, c + NN]) if (n >= 0 && n < NN * NN && !reach[n] && nav[n]) { reach[n] = 1; q.push(n) } } }
  let b = freeCell(WX(2200), WY(2000)), m = 1e12; for (let c = 0; c < NN * NN; c++) if (reach[c]) { const d = (c % NN * NC + 20 - x) ** 2 + ((c / NN | 0) * NC + 20 - y) ** 2; if (d < m) { m = d; b = c } } return b;
}
