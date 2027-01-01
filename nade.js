// Throwing. One click, a quick swing of the arm, and it lands on the very spot the crosshair was on at the click.
// It flies over low things like cars and crates, walls stop it, and then it lies there for a moment before it goes off.
const WIND = .2, FUSE = 1.4, NADED = 150, THROW = { bang: 460, gas: 460, marble: 260 }, flyT = d => clamp(.3 + d / 1050, .34, .74);
// the spot you point at: the crosshair with a mouse, as far as you push the stick with a controller or a thumb
const aimSpot = p => { if (p === me && !touch.on && p.wx !== undefined) return [p.wx, p.wy]; const d = p === me ? p.aimd || 200 : p.thd || 240; return [p.x + Math.cos(p.a) * d, p.y + Math.sin(p.a) * d] };
// where it really comes down. cut: the crosshair is further than you can throw, or behind a wall
function landOf(p, k, x, y) {
  let dx = x - p.x, dy = y - p.y, d = Math.hypot(dx, dy), cut = false; const m = THROW[k], back = e => { dx *= e; dy *= e; d *= e; cut = true }; if (d > m) back(m / d);
  if (d > 8 && !clear(p, { x: p.x + dx, y: p.y + dy }, 'los')) { let a = 0, b = 1; for (let i = 0; i < 8; i++) { const c = (a + b) / 2; clear(p, { x: p.x + dx * c, y: p.y + dy * c }, 'los') ? a = c : b = c } back(Math.max(0, a - 14 / d)) }
  for (let n = 0; n < 12 && d > 14 && bump(p.x + dx, p.y + dy, 6); n++) { const e = Math.max(0, 1 - 9 / d); dx *= e; dy *= e; d *= e } return { x: p.x + dx, y: p.y + dy, d, cut };
}
function throwAny(p, k) { if (cantThrow(p) || p.th || p[k] < 1) return false; const q = landOf(p, k, ...aimSpot(p)); p.th = { t: time - (p.landT ?? -9) < .08 ? .03 : WIND, k, x: q.x, y: q.y }; // asked for in a roll, it leaves as you land
  p.help = null; p.patching = 0; if (p.emote) p.emote = null; snd(k === 'marble' ? 'draw' : 'pin', .6 * vol(p), { p }); return true }
function throwBang(p, gas) { return throwAny(p, gas ? 'gas' : 'bang') }
function dropMarbles(p) { return throwAny(p, 'marble') }
function useThrow(p) { const k = thrOf(p); if (k && p.cd <= 0 && throwAny(p, k)) p.cd = .62 }
// it leaves the hand: at the end of the swing, or at once when you roll or change weapons
function letGo(p) { const h = p.th; if (!h) return; p.th = null; if (p.out || p.down || p[h.k] < 1) return; const q = landOf(p, h.k, h.x, h.y); p[h.k]--; p.thT = time; hurl(p, h.k, q.x, q.y) }
function hurl(p, k, x, y) {
  if (k === 'marble') marbles.push({ x: p.x, y: p.y, sx: p.x, sy: p.y - 4, tx: x, ty: y, fly: .38, o: p, arm: 1.1, v: Math.random() * 6 });
  else bangs.push({ x: p.x, y: p.y, sx: p.x, sy: p.y, tx: x, ty: y, T: flyT(Math.hypot(x - p.x, y - p.y)), t: 0, o: p, gas: k === 'gas' }); snd('toss', .6 * vol(p), { p });
}
function throwStep(p, dt) {
  if (p.th) { if (p.slip > 0 || p.pop > 0 || p.cart || p.down) p.th = null; else if ((p.th.t -= dt) <= 0) letGo(p) }
  else if (p.slot === 3 && !thrOf(p) && !p.down && time - (p.thT ?? -9) > .22) setSlot(p, [0, 1].find(i => p.guns[i]) ?? 2);
}
// 0 to 1 while the arm swings, 1 to 2 while it comes back empty
const swingT = (p, t) => p.th ? clamp(1 - p.th.t / WIND, 0, 1) : t - (p.thT ?? -9) < .2 ? 1 + (t - p.thT) / .2 : 0;
const armAt = k => !k ? 0 : k < .62 ? -2 * smooth(k / .62) : k < 1 ? lerp(-2, .7, (k - .62) / .38) : .7 * (1 - smooth(k - 1));
function bangStep(dt) {
  for (const b of bangs) {
    b.t += dt; const k = Math.min(1, b.t / b.T); b.x = lerp(b.sx, b.tx, k); b.y = lerp(b.sy, b.ty, k); if (k >= 1 && !b.hit) { b.hit = 1; puff(b.x, b.y, 3, '#d9c8a8'); snd('clunk', .6 * vol(b), { p: b }) } if (b.hit === 1 && b.t > b.T + .24) { b.hit = 2; snd('clunk', .3 * vol(b), { p: b, r: 1.25 }) }
    if (b.gas ? b.t > b.T + .12 : b.t > FUSE) { b.gone = true; b.gas ? gasOut(b.x, b.y, b.o) : boom(b.x, b.y, BANGR, b.o?.bot ? 85 : NADED, b.o, true) }
  } bangs = bangs.filter(b => !b.gone);
}

// ---- pictures: thin rings on the ground. Red can hurt you, and that goes for your own too. White comes from a teammate ----
const BANGR = 125;
function blastRing(g, x, y, r, t, k, safe, a = 1) { const q = r * k, c = safe ? '#ffffff' : '#ff4f45'; g.save(); g.globalAlpha = .07 * a; g.fillStyle = c; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); for (const [w, s, e] of [[4.6, '#2a1224', .3], [2.3, c, .92]]) { g.globalAlpha = e * a; g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.arc(x, y, q, 0, TAU); g.stroke() } g.restore() }
// holding one: how far the blast will reach round the crosshair. If the crosshair is too far away, a small mark shows where it will come down instead
function aimThrow(g, p, t) {
  const k = thrOf(p); if (!k) return; const q = p.th ? { ...p.th, cut: false } : landOf(p, k, ...aimSpot(p)), r = k === 'marble' ? 17 : k === 'gas' ? GASR : BANGR; p.cut = q.cut; blastRing(g, q.x, q.y, r, t, 1, true, .72);
  if (q.cut || k === 'marble') { g.save(); g.translate(q.x, q.y); g.lineCap = 'round'; for (const [w, c] of [[5.4, '#1b1d29'], [2.8, '#ffffff']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(-5, -5 * s); g.lineTo(5, 5 * s) } g.stroke() } g.restore() }
}
function drawBang(g, b, t) {
  const k = Math.min(1, b.t / b.T), d = Math.hypot(b.tx - b.sx, b.ty - b.sy), h1 = clamp((b.t - b.T) / .24, 0, 1), h2 = clamp((b.t - b.T - .24) / .16, 0, 1), up = k < 1 ? 20 * (1 - k) + Math.sin(k * Math.PI) * (26 + d * .15) : Math.sin(h1 * Math.PI) * 11 + Math.sin(h2 * Math.PI) * 4, dir = b.tx < b.sx ? -1 : 1, spin = (Math.min(b.t, b.T) * 15 + (h1 + h2) * 1.2) * dir, left = FUSE - b.t, hot = !b.gas && k >= 1 && Math.sin((FUSE - left) ** 2 * 26) > 0;
  g.fillStyle = '#12082a50'; g.beginPath(); g.ellipse(b.x, b.y + 2, Math.max(5, 10 - up * .05), Math.max(2.4, 4.4 - up * .02), 0, 0, TAU); g.fill();
  for (let i = 1; i < 5 && k < 1; i++) { const q = k - i * .04; if (q < 0) break; g.globalAlpha = .26 * (1 - i / 5); E(g, lerp(b.sx, b.tx, q), lerp(b.sy, b.ty, q) - 7 - 20 * (1 - q) - Math.sin(q * Math.PI) * (26 + d * .15), 6 - i, 6 - i, b.gas ? '#b6f545' : '#ffffff') } g.globalAlpha = 1;
  g.save(); g.translate(b.x, b.y - 7 - up); g.rotate(spin); g.scale(.86, .86); g.drawImage(itemSprite({ k: b.gas ? 'gas' : 'bang', n: 1 }), -20, -20, 40, 40); if (hot) { g.globalAlpha = .6; E(g, 0, 2, 9.5, 10.5, '#ff5a3a'); g.globalAlpha = 1 } g.restore();
}
// The blast, moment by moment: a yellow spark with a ring racing over the ground and splinters flying off, a spiky burst, a ball of fire,
// then the fire goes brown and the edge turns into a wreath of grey smoke that thins out.
const BOOMT = 1.7, HEAT = [['#fffdf0', '#ffec8e', '#ffd03a'], ['#fff0a0', '#ffc03a', '#f79a1e'], ['#ffcf6a', '#f58a24', '#d9601c'], ['#cdbdb0', '#a8978f', '#857570'], ['#d5dadb', '#adb6b9', '#8b969b']];
const fireS = h => sprite5('fire7' + h, 84, 84, g => { g.translate(42, 42); const [a, b, c] = HEAT[h], P = (x, y, r) => q => q.arc(x, y, r, 0, TAU); flat(g, c, P(0, 0, 37)); clipTo(g, P(0, 0, 37), () => { flat(g, b, P(-4, -6, 34)); flat(g, blend(b, a, h > 2 ? .5 : .55), P(-8, -11, h > 2 ? 25 : 22)); if (h < 3) flat(g, a, P(-13, -17, 11)) }) }, 2);
const BOOMP = Array.from({ length: 22 }, (_, i) => i < 15 ? { a: i * 4 % 15 / 15 * TAU, z: .2 + i * 7 % 5 * .038, v: i * 5 % 4 * .03, d: i * 3 % 4 * .03, rim: 1 } : { a: (i - 15) / 7 * TAU + .4, z: .42 + i % 3 * .04, v: i % 3 * .03 });
const starOf = (g, r, n, v, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI + v, l = r * (i % 2 ? .5 : .78 + HR(i, v * 97 | 0) * .34); g.lineTo(Math.cos(a) * l, Math.sin(a) * l) } g.closePath(); g.fill() };
function drawBoom(g, f) {
  const s = f.m - f.t, r = f.r, out = 1 - (1 - clamp(s / .22, 0, 1)) ** 3, fade = 1 - smooth(clamp((s - 1) / .7, 0, 1)), v = f.v * 6; g.save(); g.translate(f.x, f.y);
  if (s < .6) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (1 - s / .6) * .8; g.drawImage(glowS('#ffa040'), -r * 1.8, -r * 1.8, r * 3.6, r * 3.6); g.globalCompositeOperation = 'source-over' }
  if (s < .34) { const k = s / .34, q = r * (.24 + .86 * (1 - (1 - k) ** 2)); g.globalAlpha = 1 - k * k; g.lineWidth = 12 * (1 - k) + 1.5; g.strokeStyle = '#f7a23a'; g.beginPath(); g.ellipse(0, r * .1, q, q * .36, 0, 0, TAU); g.stroke() }
  // the middle: fire, then brown dust
  if (s > .1) { const k = clamp((s - .28) / .6, 0, 1); g.globalAlpha = Math.min(1, (s - .1) * 9) * fade * .94; E(g, 0, 0, r * .74 * out, r * .72 * out, blend('#f5932a', '#8a5240', k)); g.globalAlpha *= .7; E(g, -r * .06, -r * .06, r * .46 * out, r * .42 * out, blend('#ffd25a', '#a8705a', k)) }
  const heat = s < .2 ? s * 5 : 1 + (s - .2) * 9; 
  for (const p of BOOMP) if (p.rim && s > .05) { const e = Math.max(0, s - p.v), q = r * ((.76 - p.d) * out + Math.max(0, e - .3) * .15), z = r * p.z * (.4 + .6 * out) * (1 + Math.max(0, e - .3) * .22) * (1 - smooth(clamp((e - 1.05) / .6, 0, 1))); if (z > 1) { g.globalAlpha = .35 + .65 * fade; puffAt(g, Math.cos(p.a + v) * q, Math.sin(p.a + v) * q * .97 - Math.max(0, e - .5) * 9, z, Math.min(4, heat)) } } g.globalAlpha = 1;
  { const k9 = smooth(clamp((s - .26) / .22, 0, 1)); g.globalAlpha = 1 - k9; for (const p of BOOMP) if (!p.rim && s < .5 && s > .05) { const z = r * p.z * out * (1 - .25 * k9), q = r * .36 * out; if (z > 1) puffAt(g, Math.cos(p.a + v) * q, Math.sin(p.a + v) * q, z, Math.min(1.9, heat * .8)) } g.globalAlpha = 1 }
  if (s < .2) { const k = s / .2; g.globalAlpha = 1 - k ** 3; starOf(g, r * (.16 + .74 * (1 - (1 - k) ** 2)), 11, v, '#ffc22e'); starOf(g, r * (.1 + .5 * k), 11, v + .2, '#fff3a0'); g.globalAlpha = 1 }
  if (s < .36) { const k = s / .36; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + v * 1.7 + HR(i, 7) * .5, q = r * (.26 + k * (.86 + HR(i, 3) * .3)), l = r * .34 * (1 - k * .5), w = r * .055 * (1 - k); g.fillStyle = i % 3 ? '#fff0b0' : '#ffffff'; g.beginPath(); g.moveTo(Math.cos(a) * (q + l), Math.sin(a) * (q + l)); g.lineTo(Math.cos(a) * q - Math.sin(a) * w, Math.sin(a) * q + Math.cos(a) * w); g.lineTo(Math.cos(a) * q + Math.sin(a) * w, Math.sin(a) * q - Math.cos(a) * w); g.fill() } }
  g.restore();
}
function puffAt(g, x, y, z, h) { const i = Math.floor(h), k = h - i, w = z * 2.2, a = g.globalAlpha; g.drawImage(fireS(i), x - w / 2, y - w / 2, w, w); if (k > .02 && i < 4) { g.globalAlpha = a * k; g.drawImage(fireS(i + 1), x - w / 2, y - w / 2, w, w); g.globalAlpha = a } }
