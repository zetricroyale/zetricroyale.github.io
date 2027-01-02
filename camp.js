// The waiting island, kept clean on purpose: a lawn, a beach, one runway with the plane, palms along the shore. Nothing else.
const PLANE0 = [318, -196], RUN9 = [0, -196], PALMS9 = [26, 48, 70, 110, 132, 154, 206, 232, 308, 334].map(d => { const a = d * Math.PI / 180; return [Math.cos(a) * (ISL.a - 44), Math.sin(a) * (ISL.b - 44)] }); PROPS0.push(...PALMS9.map(([x, y]) => ['palm', x, y, 13]));
const paintIsle = () => isle ??= sprite5('isle', 1760, 1320, g => {
  g.translate(880, 660); const oval = (m, c) => E(g, 0, 0, ISL.a + m, ISL.b + m, c); for (const [m, c] of [[92, '#53b0d1'], [66, '#66bfdb'], [44, '#84d0e5'], [26, '#a8dfeb'], [13, '#f4fbfc'], [8, '#dfc88d'], [-16, '#efdca6'], [-74, '#759a4b'], [-80, LAND.meadow[0]], [-150, LAND.meadow[1]]]) oval(m, c);
  const [px, py] = RUN9, hw = 566; g.save(); g.beginPath(); g.ellipse(0, 0, ISL.a - 80, ISL.b - 80, 0, 0, TAU); g.clip();
  // a short straight walk from the middle of the lawn to the plane
  B(g, -45, py, 90, 300, 0, '#a9a596'); B(g, -40, py, 80, 295, 0, '#d8d4c6'); for (let y = py + 90; y < py + 296; y += 34) B(g, -40, y, 80, 2, 0, '#c4bfae');
  // the runway
  B(g, px - hw - 7, py - 83, hw * 2 + 14, 166, 16, '#d8d4c6'); B(g, px - hw, py - 76, hw * 2, 152, 11, '#646a72'); B(g, px - hw + 10, py - 66, hw * 2 - 20, 132, 7, '#6e747c'); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) B(g, s > 0 ? px + hw - 74 : px - hw + 22, py - 57 + i * 20, 52, 11, 1, '#f1efe6'); for (let x = px - hw + 112; x < px + hw - 130; x += 62) B(g, x, py - 3, 36, 6, 1, '#f1efe6'); for (const y of [py - 64, py + 60]) B(g, px - hw + 14, y, hw * 2 - 28, 3.4, 0, '#f2c24a'); g.restore();
  // the spot where everybody meets
  E(g, 0, 166, 158, 104, '#a9a596'); E(g, 0, 163, 153, 100, '#d8d4c6'); E(g, 0, 163, 128, 83, '#e5e1d5'); E(g, 0, 163, 122, 79, '#d8d4c6')
}, 1.4);
const prePush = p => { for (const [, x, y, r] of PROPS0) { const d = Math.hypot(p.x - x, p.y - y) || 1, m = r + p.r; if (d < m) { p.x = x + (p.x - x) / d * m; p.y = y + (p.y - y) / d * m } } if (!preIn(p.x, p.y, 30)) { const a = Math.atan2(p.y / (ISL.b - 30), p.x / (ISL.a - 30)); p.x = Math.cos(a) * (ISL.a - 32); p.y = Math.sin(a) * (ISL.b - 32) } };
// a swing at somebody here only shoves them, and never hurts
const hitStars = (x, y) => { for (let i = 0; i < 6; i++) (pre.spk ||= []).push({ x: x + rnd(-12, 12), y: y - 24 + rnd(-12, 12), t: rnd(.3, .6), r: rnd(4, 8), c: i % 2 ? '#ffffff' : '#ffc61f' }) };
function shove9(by) { const m = pre?.all[0]; if (!m || state !== 'pre' || m === by) return; const d = Math.hypot(m.x - by.x, m.y - by.y); if (d > 92 || d > 24 && Math.cos(Math.atan2(m.y - by.y, m.x - by.x) - by.a) < .1) return; const a = d > 4 ? Math.atan2(m.y - by.y, m.x - by.x) : by.a; m.vx = (m.vx || 0) + Math.cos(a) * 520; m.vy = (m.vy || 0) + Math.sin(a) * 520; m.emote = null; hitStars(m.x, m.y); hitSnd(by, .5) }
{ const s0 = swingOn; swingOn = (p, v) => { const r = s0(p, v); if (p.far) shove9(p); return r } }
{ const s0 = isleSwing; isleSwing = p => { s0(p); for (const o of pre.all) if (o.far && Math.hypot(o.x - p.x, o.y - p.y) < 80 && Math.cos(Math.atan2(o.y - p.y, o.x - p.x) - p.a) > .1) { hitStars(o.x, o.y); hitSnd(p, .4); p.hitS = .055 } } }
// ---------- the countdown: one clear number, and big ones for the last five ----------
let cd9 = null;
function bang9(s, go) { cd9 ||= (() => { const e = el('div'); e.id = 'cd9'; e.setAttribute('aria-hidden', 'true'); document.body.append(e); return e })(); cd9.className = go ? 'go' : s <= 3 ? 'hot' : ''; cd9.replaceChildren(el('b', '', go ? 'GO!' : String(s))); cd9.style.animation = 'none'; void cd9.offsetWidth; cd9.style.animation = '' }
function count9() { const q = pre, s = Math.ceil(q.t); if (s === q.cs9) return; const was = q.cs9; q.cs9 = s; if (was === undefined) return; if (s <= 5 && s > 0 && s < was) { bang9(s); snd('cdrum', s <= 3 ? .9 : .7) } else if (s > 5 && cd9) cd9.className = 'off'; if (s <= 0 && was > 0) { bang9(0, true); snd('cdgo', .9) } }
{ const s0 = isleStep; isleStep = dt => { count9(); s0(dt) } }
function preScreen(dt) {
  if ((preHud -= dt) > 0) return; preHud = .06; const q = pre, s = Math.max(0, Math.ceil(q.t)), T = $('preT'); txt('preN', s ? `0:${String(s).padStart(2, '0')}` : 'Go'); T.classList.toggle('soon', s <= 5 && q.t > 0); txt('preW', q.t <= 0 && !mapReady() ? 'Loading the map' : 'Match starts in'); const [a, b] = isleWords(); txt('preC', a); txt('preGoT', b); $('preGo').classList.toggle('on', ISLE.ready); isleList()
}
// ---------- drawing it ----------
function preDraw(dt) {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = pxScale(); if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr | 0; cv.height = h * dpr | 0; shade.width = Math.ceil(w / 2); shade.height = Math.ceil(h / 2) } const q = pre, t = q.time, z = q.z = clamp(Math.max(w / 1520, h / 900), .5, 2), m = q.all[0], k = 1 - Math.exp(-6 * dt); q.cam.x = lerp(q.cam.x, clamp(m.x, -400, 400), k); q.cam.y = lerp(q.cam.y, clamp(m.y - 130, -250, 190), k);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = SEA; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(dpr * z, 0, 0, dpr * z, (w / 2 - q.cam.x * z) * dpr, (h / 2 - q.cam.y * z) * dpr); const X0 = q.cam.x - w / 2 / z, Y0 = q.cam.y - h / 2 / z; g.lineCap = 'round'; seaLight(g, t, X0, Y0, X0 + w / z, Y0 + h / z);
  g.drawImage(paintIsle(), -880, -660, 1760, 1320); const go = q.t < 9 ? t : 0, L = []; drawPlane(g, PLANE0[0] + 7, PLANE0[1] + 20, 0, go, .98, true); drawPlane(g, PLANE0[0] + (q.t < 4 ? Math.sin(t * 31) * .9 : 0), PLANE0[1], 0, go, .98);
  for (const [, x, y] of PROPS0) L.push([y, () => { castS(g, x + 5, y + 4, 34, 12); g.save(); g.translate(x, y); g.transform(1, 0, Math.sin(t * 1.1 + x) * .02, 1, 0, 0); g.drawImage(treeSprite(4), -75, -150, 150, 170); g.restore() }]);
  q.all.forEach(p => L.push([p.y, () => inSize(g, p.x, p.y, () => drawFolk(g, p.look, p.x, p.y, p.a, p.emote ? t - p.et : t + (p.look.skin || 0), { gun: -1, swing: p.swing, sw: p.sw, emote: p.emote, gait: p.gait || 0, ph: p.ph || 0, turn: p.turn, rev: p.rev, fc: p.fc, roll: p.roll > 0 ? p.roll / FLIP : 0, rd: p.rf, bf: p.bf, rtw: p.rtw }))])); L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
  q.spk = (q.spk || []).filter(f => (f.t -= dt) > 0); if (quick(m) && m.moving) for (let n = dt * 60 + Math.random() | 0; n-- > 0;) q.spk.push({ x: m.x - m.rx * 22 + rnd(-9, 9), y: m.y - 20 - m.ry * 14 + rnd(-14, 14), t: .8, r: rnd(4.5, 9.5), c: Math.random() < .5 ? '#ffc61f' : '#ffffff' }); for (const f of q.spk) spark(g, f.x, f.y - (.8 - f.t) * 9, f.r * Math.sin(f.t / .8 * Math.PI), f.c); if (m.land > 0) { const k = m.land / .3; g.globalAlpha = k * .7; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; E(g, m.x + Math.cos(a) * (12 + (1 - k) * 22), m.y + Math.sin(a) * (5 + (1 - k) * 8), 4 * k + 1, 3 * k + 1, '#e0d3b4') } g.globalAlpha = 1 }
  q.all.forEach((p, i) => { if (i) label(p.name, p.x, p.y - 71, 15, p.pal ? '#7dff9a' : '#ffe7b0') }); label(m.name, m.x, m.y - 71, 16, '#ffffff'); for (const p of q.all) if (p.talk) chatBub(g, p, p.x, p.y - 87);
  g.setTransform(dpr, 0, 0, dpr, 0, 0); if (!touch.on || padOn) { if (padOn) drawReticle(g, false, 0, 70); else drawCursor(g, mouse.x, mouse.y) }
}
