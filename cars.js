// The cars you can drive: a small open off-roader, seen from the side. Two halves, so that whoever drives really sits in it.
const CARC = [['#e2523f', '#b83a2c', '#f47d68'], ['#3f8fd0', '#2c6ca3', '#74b7ea'], ['#f2b632', '#c98d1c', '#ffd772'], ['#4fa867', '#377e4b', '#80cc92'], ['#f4f1e8', '#cbc6b8', '#ffffff'], ['#3d4452', '#2a303b', '#626c7e']], WHEEL9 = [-35, 37], WR9 = 13;
// behind the driver: far wheels, the floor, both seats, the far side of the cage and the spare wheel
const carBack = k => keep['carB' + k] ??= thing('carB' + k, 156, 104, 78, 88, g => {
  const [c, d, l] = CARC[k]; for (const u of WHEEL9) { E(g, u + 4, -15, WR9 - 1.4, WR9 - 1.4, '#1d2128'); E(g, u + 4, -15, 6, 6, '#3a414c') } B(g, -56, -35, 108, 20, 3, '#2a2f39');
  // spare wheel on the tailgate
  B(g, -64, -34, 7, 10, 1, '#59616c'); B(g, -71, -46, 10, 30, 5, '#1d2128'); for (let i = 0; i < 5; i++) B(g, -71, -43 + i * 5.4, 3, 2.6, .6, '#343b46'); B(g, -63.4, -38, 3, 14, 1.4, '#aab1ba');
  // cage, far side
  for (const L of [[[-46, -34], [-40, -72], [-6, -72]], [[-6, -72], [8, -36]]]) line(g, '#20252e', 4.6, ...L); line(g, '#4a5260', 1.5, [-38, -73], [-8, -73]);
  // seats
  B(g, -33, -56, 11, 27, 4.4, '#3a4150'); B(g, -33, -56, 4.4, 27, 2.4, '#515a6c'); B(g, -31.6, -64, 8.4, 9, 3.4, '#3a4150'); B(g, -26, -35, 24, 8, 3.4, '#3a4150'); B(g, -26, -35, 24, 3, 1.6, '#5a6478'); for (const y of [-49, -42]) B(g, -30, y, 8, 1.4, .5, '#2a3040')
}, 4);
// in front of the driver: the near side of the body, the bonnet, windscreen, wheel, lights and the near side of the cage
const carFront = (k, on, f) => keep['carF' + k + on + f] ??= thing('carF' + k + on + f, 156, 104, 78, 88, g => {
  const [c, d, l] = CARC[k], GL = '#a9dcee'; line(g, '#20252e', 3.2, [11, -34], [6, -41.4]); g.strokeStyle = '#20252e'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(2.6, -45.4); g.lineTo(9.4, -37.6); g.stroke();
  // chassis rail, steps and the exhaust
  B(g, -58, -15, 114, 5.4, 2, '#2a2f39'); B(g, -62, -13, 10, 4, 2, '#8f969e'); E(g, -62, -11, 1.8, 2, '#3a414c'); B(g, -17, -12, 36, 4.4, 2, '#3a414c'); B(g, -17, -12, 36, 1.5, .8, '#6a7380');
  // body, cut out round the wheels
  const body = q => { q.moveTo(-59, -15); q.lineTo(-60, -33); q.quadraticCurveTo(-60, -37, -56, -37); q.lineTo(-24, -37); q.quadraticCurveTo(-20, -37, -18.5, -33); q.quadraticCurveTo(-16.5, -27.5, -11, -27.5); q.lineTo(1, -27.5); q.quadraticCurveTo(6, -27.5, 8, -33); q.quadraticCurveTo(9.6, -38, 14, -38); q.lineTo(45, -36); q.quadraticCurveTo(56, -35, 57.4, -27); q.lineTo(58, -15); q.lineTo(WHEEL9[1] + 17, -15); q.arc(WHEEL9[1], -13, 17, -.12, Math.PI + .12, true); q.lineTo(WHEEL9[0] + 17, -15); q.arc(WHEEL9[0], -13, 17, -.12, Math.PI + .12, true); q.closePath() };
  flat(g, c, body); g.save(); g.beginPath(); body(g); g.clip(); B(g, -70, -21, 140, 12, 0, d); B(g, -60, -37.4, 38, 3, 0, l); g.save(); g.translate(13, -38); g.rotate(.06); B(g, 0, 0, 46, 3, 0, l); g.restore(); B(g, -70, -25.6, 140, 2.6, 0, k === 4 ? '#e2523f' : '#fbf8f0'); g.restore();
  // panel lines, handle, filler cap, vents, clamps, number
  for (const L of [[[-19, -31], [-19, -16]], [[10, -33], [10, -16]]]) line(g, d, 1.3, ...L); B(g, 1.6, -24.2, 6.4, 2.2, 1, '#2a2f39'); E(g, -52, -30.6, 2.6, 2.6, d); E(g, -52, -30.6, 1.6, 1.6, l); for (let i = 0; i < 3; i++) B(g, 15 + i * 3.6, -33.4, 1.8, 4.4, .8, d); for (const u of [-50.6, -21.4, 13.4, 53]) for (const v of [-18]) E(g, u, v, .9, .9, l); E(g, -4.6, -19.4, 5.4, 5.4, '#fbf8f0'); g.save(); g.translate(-4.6, -18.9); g.scale(f, 1); signFont(g, String(k + 1), 0, 0, 8, '#2a2f39'); g.restore();
  // arches
  for (const u of WHEEL9) { g.strokeStyle = '#2a2f39'; g.lineWidth = 3.6; g.lineCap = 'butt'; g.beginPath(); g.arc(u, -13, 16.6, Math.PI + .1, -.1); g.stroke(); g.lineCap = 'round' }
  // bumpers, winch, hook
  B(g, 55.6, -20, 7.4, 8.4, 2.4, '#3a414c'); B(g, 55.6, -20, 7.4, 2.6, 1.3, '#6a7380'); B(g, 61.4, -17.6, 3.4, 3.4, 1.4, '#e0a83c'); B(g, -64.4, -20, 6.6, 7.4, 2.2, '#3a414c');
  // windscreen with its frame, and light on the glass
  Poly(g, [[14.4, -37.6], [5.4, -61], [8.6, -61], [18, -37.6]], GL); Poly(g, [[12, -46], [8.4, -56], [10, -56], [14, -46]], '#e8f7fc'); line(g, '#2a2f39', 2.8, [17.4, -37.6], [7.4, -62.4]); line(g, '#2a2f39', 2.4, [14, -37.4], [18.6, -37.4]);
  // cage, near side, with two lamps on the roof bar
  for (const L of [[[-54, -36], [-46, -75], [-9, -75]], [[-9, -75], [7.4, -62.4]], [[-31, -75], [-22, -37]]]) line(g, '#2a2f39', 4.8, ...L); line(g, '#626c7e', 1.5, [-45, -76.4], [-10, -76.4]); line(g, '#626c7e', 1.4, [-52.6, -40], [-46, -71]); for (const u of [-24, -13]) { B(g, u - 4, -84, 9, 8, 3, '#2a2f39'); E(g, u + 3.4, -80, 2.6, 3.4, on ? '#fff6c8' : '#e9eef0') }
  // lights
  E(g, 53.6, -28, 4, 4.8, '#2a2f39'); E(g, 54.4, -28, 3, 3.9, on ? '#fff6c8' : '#eef4f6'); E(g, 53.6, -29.4, 1, 1.2, '#ffffff'); B(g, 46, -31.6, 4, 2.6, 1, '#ff9a3c'); B(g, -61, -33.4, 3.4, 8, 1.3, on ? '#ff5a4a' : '#b02f2a'); B(g, -61, -28, 3.4, 2.6, .6, '#ffb35c');
  // mud flap, mirror, aerial
  B(g, -54.6, -14, 3, 7, .8, '#1d2128'); line(g, '#2a2f39', 1.8, [14, -45], [19.4, -47.4]); B(g, 17.6, -51.4, 4, 6, 1.5, '#2a2f39'); line(g, '#59616c', 1.2, [-57.4, -36], [-59.4, -66])
}, 4);
const carWheel = () => keep.carW ??= thing('carW', 32, 32, 16, 16, g => { E(g, 0, 0, WR9, WR9, '#1d2128'); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.save(); g.rotate(a); B(g, WR9 - 2.6, -1.3, 3.1, 2.6, .7, '#363d48'); g.restore() } E(g, 0, 0, 9.2, 9.2, '#2b313b'); E(g, 0, 0, 7.6, 7.6, '#c6ccd4'); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; Poly(g, [[Math.cos(a - .34) * 6.8, Math.sin(a - .34) * 6.8], [Math.cos(a + .34) * 6.8, Math.sin(a + .34) * 6.8], [Math.cos(a) * 2.7, Math.sin(a) * 2.7]], '#3a424e') } E(g, 0, 0, 2.6, 2.6, '#8f98a4'); E(g, -.6, -.6, 1, 1, '#eef2f5') }, 5);
// part: 1 behind the driver, 2 in front of the driver, 0 both
function drawCart(g, c, t, part = 0) {
  const v = Math.abs(c.v || 0), on = c.rider ? 1 : 0, k = (c.col ?? 0) % CARC.length, cs = Math.cos(c.a); if (Math.abs(cs) > .12 || c.f9 === undefined) c.f9 = cs < 0 ? -1 : 1; const bob = v > 30 ? Math.sin(t * 21) * Math.min(1.3, v / 260) : on ? Math.sin(t * 34) * .3 : 0, tilt = v > 30 ? clamp(Math.sin(c.a), -1, 1) * .07 : 0;
  g.save(); g.translate(c.x, c.y); if (part !== 2) { castS(g, 2, 1, 63, 9); } g.scale(c.f9, 1); g.rotate(tilt);
  if (part !== 2) { g.save(); g.translate(0, bob); g.drawImage(carBack(k), -78, -88, 156, 104); g.restore() }
  if (part !== 1) { g.save(); g.translate(0, bob); g.drawImage(carFront(k, on, c.f9), -78, -88, 156, 104); const s = Math.sin(t * 5 + v * .02) * (v > 60 ? 3.4 : 1.6); Poly(g, [[-59.3, -66], [-71 - (v > 60 ? 5 : 0), -62.6 + s], [-59, -58]], '#e2523f'); g.restore(); c.spin = (c.spin || 0) + (t - (c.t9 ?? t)) * (c.v || 0) / WR9; c.t9 = t; for (const u of WHEEL9) { g.save(); g.translate(u, -13); g.rotate(c.spin); g.drawImage(carWheel(), -16, -16, 32, 32); g.restore() } if (c.hp < 42) for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1; g.save(); g.globalAlpha *= (1 - q) * .55; E(g, 32 + Math.sin(q * 6 + i) * 5, -40 - q * 40, 5 + q * 9, 4 + q * 7, '#4a4f58'); g.restore() } }
  g.restore();
}
