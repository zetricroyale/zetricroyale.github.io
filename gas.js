// Poison gas grenades: a canister that bursts into a green cloud. Whoever stands in it loses health, armor does not help, and walls keep it in.
const GASR = 118, GASM = 6.5, GASD = 6; let clouds = [];
function gasOut(x, y, o) { clouds.push({ x, y, o, t: 0, tick: .3, h: houseAt({ x, y }), v: Math.random() * 6 }); puff(x, y, 6, '#b5e86a'); snd('hiss', .9 * vol({ x, y }), { p: { x, y }, echo: .2 }) }
const gasSize = c => GASR * (c.t < .5 ? 1 - (1 - c.t / .5) ** 3 : 1), gasFade = c => clamp((GASM - c.t) / 1.1, 0, 1);
const inCloud = (c, q, m = 0) => Math.hypot(q.x - c.x, q.y - c.y) < gasSize(c) - 8 + m && (houseAt(q) === c.h || clear(c, q, 'bul'));
function gasStep(dt) {
  for (const c of clouds) { c.t += dt; if ((c.tick -= dt) > 0 || c.t > GASM - .5) continue; c.tick += .5; for (const q of P) if (!q.out && !q.fly && inCloud(c, q)) { cause = 'gas'; hurt(q, GASD * (q === c.o ? .7 : 1), c.o, true); cause = null; if (q === me || dist(q, view) < 900) fx.push({ k: 'plus', x: q.x + rnd(-10, 10), y: q.y - rnd(36, 50), t: .6, m: .6, c: '#a6f03c' }) } }
  if (clouds.length && clouds[0].t >= GASM) clouds = clouds.filter(c => c.t < GASM);
}
// computer players walk out of it
function outOfGas(p, mv) { for (const c of clouds) if (c.t < GASM - .6 && (c.o === p || !ally(c.o, p))) { const dx = p.x - c.x, dy = p.y - c.y, d = Math.hypot(dx, dy); if (d < GASR + 14) { const a = d < 4 ? c.v : Math.atan2(dy, dx); return [mv[0] * .35 + Math.cos(a) * 1.3, mv[1] * .35 + Math.sin(a) * 1.3] } } return mv }

// ---- how it looks ----
function paintGas(g) {
  for (const [x, y, r] of [[-8, -13, 3.6], [-12.4, -9.4, 2.4], [-4, -16.6, 2.6]]) { E(g, x, y, r + 1.1, r + 1.1, '#2f5a14'); E(g, x, y, r, r, '#b5ec5a'); E(g, x - r * .3, y - r * .35, r * .4, r * .35, '#eaffb0') }
  shape(g, LG(g, -8, 0, 8, 0, '#a5e04c', '#5fae2a', '#2f6a1e'), 1.9, q => q.roundRect(-7.6, -7.4, 15.2, 20.4, 3.4)); B(g, -7.6, -4.6, 15.2, 2.2, 0, '#1d3a1480'); B(g, -7.6, 9.2, 15.2, 2, 0, '#1d3a1480'); B(g, -5.6, -5.6, 2.2, 17, 1, '#ffffff66');
  E(g, .6, 3, 5.4, 5.4, '#1d2a14'); E(g, .6, 2.2, 4.1, 3.7, '#fbfbe6'); B(g, -1.8, 4.4, 4.8, 3, .8, '#fbfbe6'); E(g, -1.1, 2.5, 1.2, 1.4, '#1d2a14'); E(g, 2.3, 2.5, 1.2, 1.4, '#1d2a14'); for (const x of [-.6, .6, 1.8]) line(g, '#1d2a14', .55, [x, 5.4], [x, 7.2]);
  shape(g, LG(g, 0, -12, 0, -7, '#e3e7f0', '#7b8298'), 1.4, q => q.roundRect(-3.6, -12, 7.2, 5.2, 1)); shape(g, '#ffcf3a', 1.3, q => { q.moveTo(-1, -13.4); q.lineTo(9, -11.4); q.lineTo(11.4, 0); q.lineTo(8.8, .6); q.lineTo(7, -8.8); q.lineTo(-1, -10.8) })
}
const gasS = v => sprite5('gaspf' + v, 110, 96, g => {
  g.translate(55, 48); const L = [[[0, 4, 30], [-24, 8, 20], [24, 8, 21], [-12, -14, 21], [13, -13, 20]], [[2, 2, 31], [-25, 2, 18], [25, 10, 19], [2, -17, 20], [-12, 16, 20]], [[0, 0, 30], [-22, -8, 19], [24, -6, 20], [-14, 14, 21], [16, 14, 20]]][v];
  for (const [e, c] of [[3.2, '#3a6a18'], [0, '#8ed038']]) for (const [x, y, r] of L) E(g, x, y, r + e, r + e, c); g.save(); g.beginPath(); for (const [x, y, r] of L) { g.moveTo(x + r, y); g.arc(x, y, r, 0, TAU) } g.clip(); for (const [x, y, r] of L) E(g, x - 3, y - 5, r * .82, r * .78, '#b4e85c'); for (const [x, y, r] of L) E(g, x - r * .3, y - r * .42, r * .36, r * .26, '#e2fa9c'); g.restore()
}, 2);
function gasFloor(g, c, t) { const R = gasSize(c), a = gasFade(c); g.globalAlpha = .3 * a; E(g, c.x, c.y, R, R, '#4f8f1c'); g.globalAlpha = .5 * a; g.lineWidth = 3; g.strokeStyle = '#c8f56a'; g.setLineDash([12, 12]); g.lineDashOffset = -t * 14; g.beginPath(); g.arc(c.x, c.y, R - 2, 0, TAU); g.stroke(); g.setLineDash([]); g.globalAlpha = 1 }
// Every puff stands at its own place on the ground, so people walk between them
const GASP = Array.from({ length: 15 }, (_, i) => i < 9 ? [i / 9 * TAU, .74, .5 + i % 3 * .05] : i < 14 ? [i / 5 * TAU + .5, .4, .5 + i % 2 * .06] : [0, 0, .56]);
function gasBands(c, t, put9) {
  const R = gasSize(c), f = gasFade(c), s = .5 + f * .5; GASP.forEach(([a, d, z], i) => { const q = a + c.v + t * (i % 2 ? .12 : -.09), x = c.x + Math.cos(q) * R * d + Math.sin(t * .9 + i * 2) * 6, y = c.y + Math.sin(q) * R * d * .94 + Math.cos(t * .8 + i) * 5, w = R * z * 1.5 * s * (1 + Math.sin(t * 1.7 + i * 1.3) * .05); put9(y + w * .3, g => { g.globalAlpha = (d > .6 ? .62 : .5) * Math.min(1, f * 1.5); g.drawImage(gasS(i % 3), x - w / 2, y - w * .5, w, w * .87); g.globalAlpha = 1 }) });
  // bubbles and small skulls drifting up
  put9(c.y + R * .8, g => { for (let i = 0; i < 9; i++) { const u = (t * (.34 + i % 3 * .07) + i * .37) % 1, a = i * 2.4 + c.v, x = c.x + Math.cos(a) * R * (.2 + i % 4 * .18) + Math.sin(u * 7 + i) * 5, y = c.y + Math.sin(a) * R * .6 - u * 62, r = (3 + i % 3 * 1.6) * Math.min(1, u * 5); g.globalAlpha = f * Math.min(1, (1 - u) * 3) * .95; if (i % 4 === 1) { const k = r / 4.4; E(g, x, y, 7 * k, 6.4 * k, '#2f5a14'); B(g, x - 4.2 * k, y + 3 * k, 8.4 * k, 5 * k, 1.4 * k, '#2f5a14'); E(g, x, y, 5.8 * k, 5.2 * k, '#f2ffcf'); B(g, x - 3.1 * k, y + 3 * k, 6.2 * k, 3.9 * k, 1 * k, '#f2ffcf'); E(g, x - 2.3 * k, y + .5 * k, 1.6 * k, 1.9 * k, '#2f5a14'); E(g, x + 2.3 * k, y + .5 * k, 1.6 * k, 1.9 * k, '#2f5a14') } else { E(g, x, y, r + 1.4, r + 1.4, '#3a6a18'); E(g, x, y, r, r, '#c8f56a'); E(g, x - r * .3, y - r * .35, r * .32, r * .28, '#ffffff') } } g.globalAlpha = 1 })
}
// ---- how it sounds ----
Object.assign(SFXR, {
  hiss: () => { const a = sb(2.6); put2(a, clack(900, .02), 0, .8); put2(a, env(filt(noiseS(.12), 'lp', 1400, 300, .8, .04), .001, .04), 0, 1); put2(a, swell(filt(noiseS(2.4), 'bp', 5200, 2600, .7, 1), .1, 1), .03, .9); put2(a, swell(filt(noiseS(2.2), 'lp', 900, 420, .8, .9), .15, 1), .06, .5); return peak2(a, .7) },
  draw: () => peak2(put2(air(.17, 600, 2100, 1, .4), rip(.06, 2600), .02, .25), .5)
});
