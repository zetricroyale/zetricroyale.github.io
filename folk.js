// People, flat: one soft shadow tone, one smooth edge, a big smooth head on a slim little body.
const mixc = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('') };
const mixCache = {}; const mx = (c, k) => mixCache[c + k] ??= mixc(c, k);
// shadows lean towards plum instead of plain black
const blend = (a, b, k) => { const p = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] }, x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('') };
// people are cut out of flat paper: one tone and one darker tone. While such a picture is being made hair-thin lines are left out
let PAPER = false; const lum9 = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 }, shade9 = c => mixCache['p' + c] ??= lum9(c) < 50 ? mx(c, .13) : blend(c, '#4a1740', .2);
const shd = c => mixCache['s' + c] ??= blend(c, '#2b2a52', .2), shd2 = c => mixCache['d' + c] ??= blend(c, '#1d1f3c', .4);
function clipTo(g, path, fn) { g.save(); g.beginPath(); path(g); g.closePath(); g.clip(); fn(); g.restore() }
// flat colour with a shadow along the lower right edge
function cel(g, c, path, dx = 2.3, dy = 1.5, s = shd(c)) { g.beginPath(); path(g); g.closePath(); g.fillStyle = s; g.fill(); if (!dx && !dy) { g.fillStyle = c; g.fill(); return } g.save(); g.clip(); g.translate(-dx, -dy); g.beginPath(); path(g); g.closePath(); g.fillStyle = c; g.fill(); g.restore() }
const flat = (g, c, path) => { g.beginPath(); path(g); g.closePath(); g.fillStyle = c; g.fill() };
const seam = (g, c, ...p) => line(g, shd(c), .8, ...p);
function outlined(key, w, h, k, fn) { if (folkCache[key]) return folkCache[key]; if (++folkN > 260) { folkCache = {}; folkN = 0 } const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); PAPER = true; try { fn(g) } finally { PAPER = false } return folkCache[key] = c }
let folkCache = {}, folkN = 0;

// ---- clothes: neck at y -32, hips at -12, ground at 0 ----
const TEE = q => { q.moveTo(-3.6, -32); q.bezierCurveTo(-7, -31.6, -7.3, -27.4, -7.7, -23.4); q.quadraticCurveTo(-8.7, -17, -8.3, -12); q.quadraticCurveTo(0, -9.6, 7.9, -12); q.quadraticCurveTo(8.4, -17, 7.3, -23.4); q.bezierCurveTo(6.9, -27.4, 6.8, -31.6, 4.4, -32) };
const COAT = q => { q.moveTo(-3.6, -32.2); q.bezierCurveTo(-7.4, -31.8, -7.8, -27.4, -8.2, -23.4); q.lineTo(-10.2, -7); q.quadraticCurveTo(0, -4.4, 9.8, -7); q.lineTo(7.8, -23.4); q.bezierCurveTo(7.4, -27.4, 7.2, -31.8, 4.4, -32.2) };
const JACK = q => { q.moveTo(-3.6, -32.2); q.bezierCurveTo(-7.8, -31.8, -8.4, -27.4, -8.8, -23.4); q.lineTo(-9, -12.4); q.quadraticCurveTo(0, -10, 8.6, -12.4); q.lineTo(8.4, -23.4); q.bezierCurveTo(8, -27.4, 7.4, -31.8, 4.4, -32.2) };
function pattern(g, p, a, b) {
  const R = seeded(p.length * 77 + 5);
  if (p === 'stripe') for (let y = -28; y < 0; y += 4.4) line(g, b, 1.7, [-12, y], [0, y + 1.2], [12, y]);
  if (p === 'hoop' || p === 'hoopb') for (let y = -26; y < 0; y += 7.4) line(g, b, 3, [-12, y], [0, y + 1.2], [12, y]);
  if (p === 'check') { for (let y = -30; y < 6; y += 6) line(g, b + '88', 2.4, [-14, y], [14, y]); for (let x = -9; x < 12; x += 6) line(g, b + '88', 2.4, [x, -34], [x, 6]) }
  if (p === 'tie') for (let i = 0; i < 6; i++) { g.strokeStyle = [b, '#ffe27a', '#a58cf5'][i % 3]; g.lineWidth = 2.2; g.beginPath(); for (let k = 0; k < 24; k++) { const q = k * .5 + i * 1.05, r = k * .66; g.lineTo(1 + Math.cos(q) * r, -22 + Math.sin(q) * r) } g.stroke() }
  if (p === 'flower') for (const [x, y] of [[-6, -27], [6, -25], [-4, -19], [4.6, -18], [-7, -13], [0, -10], [6, -6], [-3, -3]]) { for (let k = 0; k < 5; k++) E(g, x + Math.cos(k * 1.257) * 1.7, y + Math.sin(k * 1.257) * 1.7, 1.25, 1.25, b, 0); E(g, x, y, .9, .9, '#fff', 0) }
  if (p === 'stars') for (const [x, y, r] of [[-5.6, -26, 1.9], [5.4, -23, 2.3], [-6, -18, 2.2], [4.6, -14.6, 1.7], [-3.4, -11.6, 1.5], [0, -4, 1.8], [2, 2, 1.4]]) spark(g, x, y, r, b);
  if (p === 'camo') for (let i = 0; i < 12; i++) E(g, -8 + R() * 16, -26 + R() * 30, 2.4 + R() * 2, 1.5 + R(), i % 2 ? b : mx(a, .22), 0);
}

function paintTorso(g, c, skin) {
  const { t, a, b, p } = c, P = t === 'coat' ? COAT : ['jacket', 'puffer', 'suit', 'track', 'hood'].includes(t) ? JACK : TEE; B(g, -2.8, -35, 6.4, 6, 2, shd(skin));
  cel(g, a, P, 3, 1.4); clipTo(g, P, () => {
    if (p && !['ringer', 'letter', 'lamp', 'bolt', 'badge'].includes(p)) { pattern(g, p, a, b); g.fillStyle = '#1d1f3c22'; g.beginPath(); g.moveTo(6, -33); g.quadraticCurveTo(4, -20, 5, -4); g.lineTo(12, -4); g.lineTo(12, -33); g.fill() }
    if (t === 'open') { flat(g, '#f4f1ec', q => { q.moveTo(1.2, -34); q.lineTo(5.4, -34); q.lineTo(6.4, -8); q.lineTo(2.4, -8) }); flat(g, '#dcd8e0', q => { q.moveTo(4.4, -34); q.lineTo(5.4, -34); q.lineTo(6.4, -8); q.lineTo(5.2, -8) }) }
    if (t === 'hood') { flat(g, shd(a), q => { q.moveTo(-1, -13); q.lineTo(.6, -18.6); q.lineTo(6.8, -18.6); q.lineTo(8.6, -13) }); B(g, -10, -13.6, 20, 4, 0, shd(a)) }
    if (t === 'coat') { line(g, shd(a), 1, [3.6, -31], [4.2, -5]); if (!p) for (const y of [-26, -20, -14]) E(g, 5.8, y, .9, .9, b) }
    if (t === 'jacket') { flat(g, p === 'letter' ? mx(a, .1) : b, q => { q.moveTo(2, -34); q.lineTo(5.6, -34); q.lineTo(5.8, -8); q.lineTo(3.4, -8) }); B(g, -10, -14, 20, 5, 0, p === 'letter' ? b : shd(a)); if (p === 'letter') B(g, -10, -12.6, 20, 1, 0, a); else B(g, -3.6, -25, 4.4, 4.4, .8, shd(a)) }
    if (t === 'puffer') { for (const y of [-27, -22, -17]) { g.strokeStyle = shd(a); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-10, y); g.quadraticCurveTo(0, y + 2.2, 10, y); g.stroke() } line(g, b, 1.1, [4.2, -32], [4.6, -10]) }
    if (t === 'track') { line(g, b, 1.6, [-5.2, -32], [-6.4, -10]); line(g, b, 1, [3.8, -32], [4.4, -10]); B(g, -10, -13.4, 20, 3, 0, shd(a)) }
    if (t === 'suit') { flat(g, '#f7f4ef', q => { q.moveTo(.8, -34); q.lineTo(7, -34); q.lineTo(5, -19) }); flat(g, b, q => { q.moveTo(3.4, -31.6); q.lineTo(5.6, -31.6); q.lineTo(5.6, -21); q.lineTo(4.9, -19); q.lineTo(3.9, -22) }); flat(g, shd2(a), q => { q.moveTo(-.6, -33); q.lineTo(1.4, -33); q.lineTo(5, -18.6); q.lineTo(1, -24) }); E(g, 4.6, -15.6, .8, .8, shd2(a)) }
    if (t === 'apron') { flat(g, b, q => { q.moveTo(-1.4, -28); q.lineTo(6.6, -28); q.lineTo(7.4, -20); q.lineTo(9, -8); q.lineTo(-3.4, -8); q.lineTo(-2.4, -20) }); line(g, b, 1.2, [-1, -28], [-2, -33]); B(g, .2, -18.6, 5.6, 4.4, .8, shd(b)) }
    if (p === 'lamp') { B(g, 1, -25.6, 5, 6, 1.6, b); Poly(g, [[-.2, -25.4], [7.2, -25.4], [3.5, -29]], '#fff3dc') } if (p === 'bolt') Poly(g, [[4.4, -29], [.4, -22.4], [3, -22.4], [1.8, -17], [6.8, -24.4], [4, -24.4]], b); if (p === 'badge') { spark(g, 5.2, -24, 3, b); line(g, b, 1, [-9, -11.4], [9, -11.4]) }
  });
  if (p === 'letter') { g.fillStyle = b; g.fillRect(-.6, -26.6, 1.5, 6.2); g.fillRect(-.6, -21.8, 3.8, 1.5) }
  if (t === 'hood') { cel(g, a, q => { q.moveTo(-8.6, -29); q.quadraticCurveTo(-7, -34.6, .4, -33.6); q.quadraticCurveTo(7.6, -33.6, 7.4, -30.4); q.quadraticCurveTo(2, -27.6, -8.6, -29) }, 0, 1.6); line(g, '#f4f1ec', .9, [2.8, -29.6], [3, -24.6]); line(g, '#f4f1ec', .9, [5.6, -29.6], [5.9, -25.4]) }
  else if (['tee', 'long', 'apron', 'open'].includes(t)) { g.strokeStyle = p === 'ringer' ? b : shd(a); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-3.6, -32); g.quadraticCurveTo(1.4, -28.8, 4.6, -32); g.stroke() } else if (t !== 'suit') cel(g, t === 'jacket' ? shd(a) : mx(a, .1), q => q.roundRect(-5.2, -34, 11, 4.4, 2), 1.4, .8);
}

// cloth: a hem, pockets and buttons
function wearFolds(g, c) {
  const { t, a } = c, P = t === 'coat' ? COAT : ['jacket', 'puffer', 'suit', 'track', 'hood'].includes(t) ? JACK : TEE, d = blend(a, '#1d1330', .42), l = mx(a, .28); clipTo(g, P, () => {
    g.lineCap = 'round';
    const hem = t === 'coat' ? -7.6 : t === 'tee' || t === 'long' || t === 'open' ? -12.7 : 0; if (hem) { g.lineWidth = .8; g.strokeStyle = shd(a); g.beginPath(); g.moveTo(-10, hem); g.quadraticCurveTo(0, hem + 2.2, 10, hem); g.stroke() }
    if (t === 'hood') { line(g, d, .9, [-.6, -13.4], [1, -18.4], [6.8, -18.4], [8.4, -13.4]); for (const x of [-7, -5, -3, -1, 1, 3, 5, 7]) line(g, d, .5, [x, -13], [x, -10.8]) } if (t === 'jacket') { for (const x of [-7, -5, -3, -1, 1, 3, 5, 7]) line(g, d, .5, [x, -13.6], [x, -10.8]); line(g, '#e6dfd0', .8, [5.8, -30], [6, -14]); for (let y = -29; y < -14; y += 2) line(g, '#5a5464', .5, [5.2, y], [6.6, y]); line(g, d, .7, [-3.6, -23.2], [.8, -23.2]) } if (t === 'coat') { B(g, -5.6, -16.4, 5, 1.6, .6, d); line(g, d, .7, [-9, -13], [8, -13]) } if (t === 'suit') B(g, -4.2, -25.4, 3.4, 1.2, .4, '#f7f4ef') });
}

// ---- hair ----
const HEAD = q => { q.moveTo(-12.4, -44); q.bezierCurveTo(-12.6, -52, -7, -56.2, 1, -56.2); q.bezierCurveTo(9.4, -56.2, 14.4, -51, 14.4, -43.6); q.bezierCurveTo(14.4, -35.6, 9.6, -30.8, 1.6, -30.8); q.bezierCurveTo(-7, -30.8, -12.2, -36, -12.4, -44) };
const blobs = (q, L) => { for (const [x, y, r] of L) { q.moveTo(x + r, y); q.arc(x, y, r, 0, TAU) } };
// glasses and masks: flat, big and right in front of the eyes. l and r are the two eyes, y their height
const shine9 = (g, x, y, w, h, al = '50') => flat(g, '#ffffff' + al, q => { q.moveTo(x - w * .5, y + h * .5); q.lineTo(x + w * .05, y - h * .5); q.lineTo(x + w * .5, y - h * .5); q.lineTo(x - w * .05, y + h * .5) });
const SPECS = {
  // thin frames with clear glass, so the eyes stay what you see
  round(g, c, l, r, y) { const f = '#f0b32e'; for (const x of [l, r]) { E(g, x, y, 5.5, 5.5, f); E(g, x, y, 4.2, 4.2, '#eef8ff') } return 'eyes' }, square(g, c, l, r, y) { for (const x of [l, r]) { B(g, x - 5.7, y - 5, 11.4, 10, 2.6, c.a); if (c.dark) { B(g, x - 4.6, y - 3.9, 9.2, 7.8, 1.7, '#39395a'); shine9(g, x, y, 7, 7.8, '30') } else B(g, x - 4.3, y - 3.6, 8.6, 7.2, 1.5, '#eef8ff') } return c.dark ? '' : 'eyes' },
  avi(g, c, l, r, y) { const P = (x, k, m) => q => { q.moveTo(x - 5.6 * k, y - 4 * k); q.quadraticCurveTo(x, y - 5.2 * k, x + 5.6 * k, y - 4 * k); q.quadraticCurveTo(x + 6 * k, y + 3.4 * k, x + 1.4 * m, y + 6 * k); q.quadraticCurveTo(x - 5.4 * k, y + 6 * k, x - 5.6 * k, y - 4 * k) }; for (const [x, m] of [[l, -1], [r, 1]]) { flat(g, c.a, P(x, 1, m)); clipTo(g, P(x, .78, m), () => { B(g, x - 7, y - 7, 14, 16, 0, '#35506a'); B(g, x - 7, y + .6, 14, 9, 0, '#e08a4a'); shine9(g, x, y, 6, 12, '38') }) } line(g, c.a, 1.3, [l + 4, y - 4], [r - 4, y - 4]) },
  three(g, c, l, r, y) { B(g, l - 6.8, y - 5.4, r - l + 13.6, 10.8, 2, '#f4f2f8'); for (const [x, q, h] of [[l, '#f2404c', '#ff7f86'], [r, '#3488f0', '#7db8ff']]) { B(g, x - 4.6, y - 3.5, 9.2, 7, 1.2, q); flat(g, h, z => { z.moveTo(x - 4.6, y + 1.4); z.lineTo(x - 4.6, y - 3.5); z.lineTo(x + 1, y - 3.5) }) } },
  heart(g, c, l, r, y) { const H = (x, k) => q => { q.moveTo(x, y + 6.6 * k); q.bezierCurveTo(x - 9.6 * k, y - .6 * k, x - 5.2 * k, y - 8 * k, x, y - 3 * k); q.bezierCurveTo(x + 5.2 * k, y - 8 * k, x + 9.6 * k, y - .6 * k, x, y + 6.6 * k) }; for (const x of [l, r]) { flat(g, c.a, H(x, 1)); flat(g, '#ff8fb0', H(x, .66)); E(g, x - 2, y - 1.6, 1.1, 1.1, '#fff') } },
  star(g, c, l, r, y) { const S = (x, k) => q => { for (let i = 0; i < 10; i++) { const d = (i % 2 ? 3.7 : 7.6) * k; q.lineTo(x + Math.sin(i * .6283) * d, y + .4 - Math.cos(i * .6283) * d) } }; for (const x of [l, r]) { flat(g, c.a, S(x, 1)); flat(g, c.b, S(x, .6)) } },
  gog(g, c, l, r, y, E9) { B(g, E9[0], y - 2.4, E9[1] - E9[0], 4.8, 0, c.a); for (const x of [l, r]) { E(g, x, y, 6, 6, '#c98f35'); E(g, x, y, 4.3, 4.3, c.b); shine9(g, x, y, 5, 7, '80') } },
  patch(g, c, l, r, y) { clipTo(g, HEAD, () => line(g, c.a, 1.9, [-16, y + 3.4], [l, y - 2], [18, y - 9])); flat(g, c.a, q => { q.moveTo(l - 5.4, y - 3.6); q.quadraticCurveTo(l, y - 5.8, l + 5.4, y - 4.4); q.quadraticCurveTo(l + 5.8, y + 4.4, l, y + 5.4); q.quadraticCurveTo(l - 5.8, y + 4.6, l - 5.4, y - 3.6) }) },
  mono(g, c, l, r, y) { g.strokeStyle = c.a; g.lineWidth = 1.1; g.beginPath(); g.moveTo(r + 4.4, y + 3.4); g.quadraticCurveTo(r + 7.4, y + 10, r + 1.4, y + 14); g.stroke(); E(g, r, y, 5.8, 5.8, c.a); E(g, r, y, 4.3, 4.3, '#eef8ff'); return 'eyes' },
  visor(g, c, l, r, y, E9) { const P = q => { q.moveTo(E9[0] - .6, y - 4.6); q.quadraticCurveTo((l + r) / 2, y - 6.4, E9[1] + .6, y - 4.6); q.lineTo(E9[1] + .2, y + 3); q.quadraticCurveTo((l + r) / 2, y + 5.6, E9[0] - .2, y + 3) }; flat(g, c.b, P); clipTo(g, P, () => { flat(g, '#ffffff90', q => { q.moveTo(E9[0], y - 3.4); q.lineTo(E9[1], y - 4); q.lineTo(E9[1], y - 2.4); q.lineTo(E9[0], y - 1.8) }); flat(g, '#1c8fb0', q => { q.moveTo(E9[0], y + 1.4); q.quadraticCurveTo((l + r) / 2, y + 3.8, E9[1], y + 1.4); q.lineTo(E9[1], y + 7); q.lineTo(E9[0], y + 7) }) }) },
  nvis(g, c, l, r, y, E9) { const P = k => q => q.roundRect(E9[0] - 1 + k, y - 5.6 + k, E9[1] - E9[0] + 2 - k * 2, 10.6 - k * 2, 2.6); flat(g, '#ff5fc8', P(0)); flat(g, '#1b1238', P(1.5)); [2, 4.6, 3, 6, 4, 6.4, 3.4, 5, 2.4].forEach((h, i) => B(g, lerp(E9[0] + 2.6, E9[1] - 4, i / 8), y - .3 - h / 2, 1.5, h, .7, '#5ff0ff')) },
  tint(g, c, l, r, y) { for (const x of [l, r]) { E(g, x, y, 5.5, 5.5, '#e0a63a'); E(g, x, y, 4.5, 4.5, c.a) } return 'eyes' },
  pixel(g, c, l, r, y) { const u = (r - l + 15) / 17, x0 = (l + r) / 2 - u * 8.5; ['11111111111111111', '01221111012211110', '01122111011221110', '00111110001111100'].forEach((s, j) => [...s].forEach((k, i) => { if (+k) B(g, x0 + i * u - .05, y - u * 1.8 + j * u, u + .1, u + .1, 0, k === '2' ? '#ffffff' : c.a) })) },
  bandm(g, c, l, r, y) { const P = q => { q.moveTo(-13, y + 4.8); q.quadraticCurveTo(1, y + 8, 15, y + 4.8); q.lineTo(13.6, y + 10); q.quadraticCurveTo(8, y + 15, 2.2, y + 19.6); q.quadraticCurveTo(-5.6, y + 15, -11.6, y + 10) }; flat(g, c.a, P); clipTo(g, P, () => { flat(g, shade9(c.a), q => { q.moveTo(4, y + 5); q.lineTo(18, y + 2); q.lineTo(16, y + 14); q.lineTo(2.2, y + 22) }); for (const [x, v] of [[-8.4, 8.2], [-3.4, 10.4], [1.8, 9.2], [6.8, 10.4], [11.6, 8], [-1, 14], [5, 14.4]]) E(g, x, y + v, .95, .95, c.b) }) },
  ski(g, c, l, r, y, E9) { B(g, E9[0] - .6, y - 2.6, E9[1] - E9[0] + 1.2, 5.2, 0, '#3a3658'); const P = k => q => q.roundRect(l - 7 + k, y - 6.8 + k, r - l + 14 - k * 2, 13 - k * 2, 5.6 - k * .6); flat(g, c.a, P(0)); clipTo(g, P(1.7), () => { B(g, -20, y - 9, 44, 20, 0, '#ff8a3c'); flat(g, '#ffb84a', q => { q.moveTo(-20, y + 9); q.lineTo(-20, y + 1); q.lineTo(20, y - 3); q.lineTo(20, y + 9) }); shine9(g, l + 1, y, 8, 12, '70'); shine9(g, l + 6.6, y, 3, 12, '70') }) },
  hmask(g, c, l, r, y, E9) { const P = q => { q.moveTo(E9[0] - .8, y - 4.4); q.quadraticCurveTo((l + r) / 2, y - 8.4, E9[1] + .8, y - 4.4); q.lineTo(E9[1] + .2, y + 2.6); q.quadraticCurveTo(r, y + 7.4, (l + r) / 2, y + 3.4); q.quadraticCurveTo(l, y + 7.4, E9[0] - .2, y + 2.6) }; flat(g, c.a, P); for (const x of [l, r]) { E(g, x, y, 4.3, 4.9, c.b); E(g, x, y, 3.4, 4, '#ffffff') } return 'eyes' }
};
// E9: where the sides of the head are. The bridge and the two arms of a frame are the same for all
function paintGlasses(g, c, ey, skin) {
  const [l, r] = ey, y = EYEY, E9 = [-12.3, 14.3], F = SPECS[c.t]; if (!F) return; g.save(); if (r - l < 10) { const k = (r - l) / 12.6; g.translate((l + r) / 2, y); g.scale(k, k); g.translate(-2.4, -y); paintGlasses(g, c, [EYES[0][0], EYES[1][0]], skin); g.restore(); return }
  const q = { round: '#f0b32e', square: c.a, avi: c.a, heart: c.a, star: c.a, tint: '#e0a63a' }[c.t]; if (q) { line(g, q, 1.5, [l, y - 1], [r, y - 1]); line(g, q, 1.5, [l, y - .8], [E9[0], y - 1.6]); line(g, q, 1.5, [r, y - .8], [E9[1], y - 1.6]) } if (F(g, c, l, r, y, E9) === 'eyes') paintFace(g, skin, ey, c.t === 'mono' ? 1 : -1); g.restore()
}
function paintBack(g, c, solo) {
  const { t, a, b } = c, X = solo ? 0 : -8.6;
  if (t === 'pack') { if (c.roll) cel(g, '#8fae6a', q => q.roundRect(X - 7.6, -35, 14, 5, 2.5), 1.4, 1); cel(g, a, q => q.roundRect(X - 6.8, -30.6, 13, 18, 5), 2, 1.6); B(g, X - 5.2, -21, 9.6, 6.6, 2, shd(a)); B(g, X - 1.4, -22, 2.4, 3, 1, '#ffd98a') }
  if (t === 'satch') { cel(g, a, q => q.roundRect(X - 6.4, -21.6, 11.6, 10, 2.2), 1.6, 1.2); flat(g, shd(a), q => { q.moveTo(X - 6.4, -21); q.lineTo(X + 5.2, -21); q.lineTo(X + 3.4, -16); q.lineTo(X - 5, -16) }); E(g, X - .8, -16, 1, 1, '#ffd98a') }
  if (t === 'brush') { g.save(); g.translate(X, -23); g.rotate(solo ? .3 : -.42); B(g, -1.2, -26, 2.4, 38, 1.2, b); for (let i = 0; i < 16; i++) { const q = i * .3927; line(g, i % 2 ? a : mx(a, .16), 2.3, [0, -27], [Math.cos(q) * (i % 2 ? 9 : 10.4), -27 + Math.sin(q) * (i % 2 ? 9 : 10.4)]) } g.restore() }
  if (t === 'guitar') { g.save(); g.translate(X, -19); g.rotate(solo ? .4 : -.5); cel(g, a, q => { q.moveTo(0, -5); q.bezierCurveTo(7, -6, 5, 0, 7, 4); q.bezierCurveTo(10.4, 13, -10.4, 13, -7, 4); q.bezierCurveTo(-5, 0, -7, -6, 0, -5) }, 1.8, 1.4); E(g, 0, 3.8, 2.3, 2.3, b); B(g, -1.2, -25, 2.4, 26, 0, b); B(g, -2.4, -30, 4.8, 6, 1, mx(b, .14)); g.restore() }
  if (t === 'tank') { for (const u of [-6.2, .2]) cel(g, a, q => q.roundRect(X + u, -31.4, 6, 18.6, 3), 1.6, 1); for (const y of [-26.6, -18.6]) B(g, X - 6.8, y, 14, 2, 0, b); B(g, X - 4.2, -34, 8.8, 3, 1, shd2(b)) }
  if (t === 'cape') { const P = q => { q.moveTo(X + 1.6, -31.4); q.lineTo(solo ? 6 : 4.4, -31.4); q.quadraticCurveTo(solo ? 12 : 3, -18, solo ? 13 : 1, -5); q.quadraticCurveTo(solo ? 0 : -6, -1.6, solo ? -13 : -17, -5.4); q.quadraticCurveTo(solo ? -12 : -13.6, -20, X + 1.6, -31.4) }; cel(g, a, P, 3, 1.6); if (c.p) clipTo(g, P, () => { for (const [x, y, r] of [[X - 1, -20, 2.4], [X + 3, -12, 2], [X - 4, -10, 1.7]]) spark(g, x, y, r, b) }); seam(g, a, [X - 1.4, -24], [X - 4.4, -7]) }
  if (t === 'wing') for (const s of solo ? [-1, 1] : [-1]) { g.save(); g.scale(s, 1); cel(g, a, q => { q.moveTo(3, -25); q.quadraticCurveTo(11, -44, 25, -42); q.quadraticCurveTo(25.4, -36, 21, -33); q.quadraticCurveTo(23, -29, 17, -25.6); q.quadraticCurveTo(18, -21, 10.6, -18.6); q.quadraticCurveTo(6, -17, 3, -20) }, solo && s < 0 ? -1.6 : 1.6, 1.6, '#e2ccb8'); for (const [x, y] of [[21, -38.6], [18, -31], [13.6, -24]]) line(g, '#e2ccb8', 1, [5.4, -23], [x, y]); g.restore() }
  if (t === 'lampp') { cel(g, a, q => q.roundRect(X - 6.2, -28, 12, 14.6, 3), 1.8, 1.4); line(g, shd2(a), 1.8, [X, -28], [X, -50], [X - 6, -50]); cel(g, b, q => q.roundRect(X - 9.4, -48, 7, 9, 2.4), 1.2, 1, '#ffb347'); Poly(g, [[X - 11, -47.4], [X - .8, -47.4], [X - 6, -51.6]], '#6a4a46') }
}
const EYES = [[-3.9, 2.35], [8.7, 2.35]], EYEY = -42.6, HS = 1.06, headed = (g, f) => { g.save(); g.translate(1, -31.2); g.scale(HS, HS); g.translate(-1, 31.2); f(); g.restore() };
// a face is two eyes and nothing else
const dim5 = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 92 };
const eyesIn = (cov, t) => cov > 1 || t === 'kabuto' ? [3.3, 11.3] : [EYES[0][0], EYES[1][0]];
function paintFace(g, skin, at, only = -1) { const d = dim5(skin) && only < 0 && at !== paintFace.in; at.forEach((x, i) => { if (only >= 0 && i !== only) return; const k = at[1] - at[0] < 10 ? .84 : 1; if (d) E(g, x, EYEY, 2.35 * k + .95, 4.4, mx(skin, .17)); E(g, x, EYEY, 2.35 * k, 3.45, '#1a1216') }) }
// Everything above the legs in five layers, from back to front: what is carried on the back, the long hair, body and head, the hair on top, glasses and hat.
// The two layers of hair are kept apart so that they can swing while somebody walks.
function upperParts(L) {
  const skin = SKINS[L.skin], hc = HAIRC[L.hairc], hat = byId('hat', L.hat), bk = byId('back', L.back), cov = COVER[hat.t] || 0, sh = byId('shirt', L.shirt), sk = blend(skin, blush(skin), .16), H = HAIR2[L.hair] || HAIR2.short, ey = eyesIn(cov, hat.t), hid = (g, f) => { if (!cov) return f(); g.save(); g.beginPath(); UNDER(g); g.closePath(); g.clip(); f(); g.restore() };
  return [g => { paintBack(g, bk); headed(g, () => { if (hat.t) { g.save(); g.lineCap = 'round'; hatBack(g, hat, cov ? 0 : H.big || 0); g.restore() } }) },
  cov < 2 || H.keep ? g => headed(g, () => hid(g, () => hairLow(g, L.hair, hc, skin, cov > 0))) : null,
  g => { g.save(); g.translate(.4, 0); g.scale(1.16, 1); g.translate(-.4, 0); paintTorso(g, sh, skin); g.restore(); if (['pack', 'tank', 'lampp', 'satch'].includes(bk.t)) { line(g, shd2(bk.t === 'tank' ? '#8a8fa8' : bk.a), 1.8, [-5, -31], [-5.6, -18]); if (bk.t === 'satch') line(g, shd2(bk.a), 1.7, [5.4, -31], [-7, -17]) }
    const nk = byId('neck', L.neck); if (nk.t) paintNeck(g, nk); headed(g, () => { if (cov < 2 && !H.ear) for (const x of [-12.6, 14.6]) { E(g, x, -41.6, 2.7, 3.3, skin); E(g, x, -41.5, 1.4, 1.9, sk) } flat(g, skin, HEAD); paintFace(g, skin, ey) }) },
  cov < 2 ? g => headed(g, () => hid(g, () => hairTop(g, L.hair, hc, skin, cov > 0))) : null,
  g => headed(g, () => { const gl = byId('glasses', L.glasses); if (gl.t) paintGlasses(g, gl, ey, skin); if (hat.t) { g.save(); g.lineCap = g.lineJoin = 'round'; paintHat(g, hat, hc, skin, cov ? 0 : H.big || 0); g.restore() } })];
}
function paintUpper(g, L) { for (const f of upperParts(L)) f?.(g) }
function paintLeg(g, L) {
  // hip at 0,0 and the ground at y 12.4
  const p = byId('pants', L.pants), s = byId('shoes', L.shoes), skin = SKINS[L.skin], { a, b } = p, sh = p.t === 'short', wide = p.t === 'cargo' ? .4 : 0, c = s.a, d = s.b;
  if (sh) B(g, -2, 3, 4.2, 7, 1.4, blend(skin, blush(skin), .1)); const P = q => { q.moveTo(-3.4, -2); q.lineTo(3.4, -2); q.lineTo((sh ? 3.5 : 2.7) + wide, sh ? 5.6 : 9.4); q.lineTo((sh ? -3.4 : -2.6) - wide, sh ? 5.6 : 9.4) };
  const foot = (y, col) => cel(g, col, q => { q.moveTo(-2.9, y); q.lineTo(2.4, y); q.quadraticCurveTo(2.8, 9, 5.2, 9); q.quadraticCurveTo(7.4, 9.4, 7.2, 12); q.lineTo(-3, 12) }, .8, 1), sole = (col, h = 1.3) => B(g, -3.2, 12.4 - h, 10.6, h, .6, col);
  if (s.t === 'snk') { foot(7.8, c); sole(s.id === 'light' ? d : s.id === 'snk' ? '#cfcbd8' : '#f5f2ee'); line(g, d, .9, [1, 10], [2.6, 9.2]); for (const x of [2.4, 3.7]) line(g, '#ffffffd0', .6, [x, 9.7], [x + .8, 8.9]); line(g, '#00000048', .5, [-3, 11.2], [7, 11.2]) } if (s.t === 'high') { foot(5.4, c); sole('#f8f5ee', 1.5); E(g, -.4, 8.2, 1.2, 1.2, d); for (const y of [6.8, 8]) line(g, '#ffffffd0', .6, [1.2, y], [2.6, y - .2]); line(g, '#ffffffd0', .6, [3, 9.7], [3.8, 8.9]); line(g, '#00000048', .5, [-3, 11], [7, 11]) } if (s.t === 'boot') { foot(6, c); sole(d, 1.6); for (const y of [7.2, 8.6]) line(g, '#f0d8a0', .6, [1, y], [2.6, y - .2]); line(g, blend(c, '#1d1330', .4), .6, [3.8, 9.4], [4, 10.8]); for (const x of [-2, .4, 2.8, 5.2]) line(g, '#00000060', .6, [x, 11.2], [x, 12.4]) }
  if (s.t === 'welly') { cel(g, c, q => { q.moveTo(-3.1, 3.4); q.lineTo(3, 3.4); q.lineTo(2.9, 8.6); q.quadraticCurveTo(7.4, 8.6, 7.2, 12); q.lineTo(-3.1, 12) }, 1.2, .8); sole(d) } if (s.t === 'sandal') { foot(6, d); line(g, c, 1.6, [-2.8, 10], [1.6, 9.6]); line(g, c, 1.6, [3.2, 11.4], [4.2, 9.8]); sole(c) }
  const pants = () => { cel(g, a, P, 1.6, 0); if (p.p) clipTo(g, P, () => { g.save(); g.translate(0, 12); pattern(g, p.p, a, b); g.restore() }); if (p.t === 'track') line(g, b, 1.2, [-1.6, -1], [-1.4, 9]); if (p.t === 'cargo') B(g, -2.8, 2, 4, 3.6, .7, b); if (p.t === 'jogg') B(g, -2.8, 7.8, 5.6, 1.7, .7, shd(a)); if (p.t === 'jeans' && !p.p) B(g, -2.8, 8.2, 5.6, 1.4, 0, mx(a, .26)); clipTo(g, P, () => { const k = blend(a, '#1d1330', .45), l = mx(a, .25); line(g, k, .7, [1.9, -2], [1.7, 9]); for (const [y, w] of [[1.8, 2.4], [4.4, 3], [6.8, 2.2]]) { line(g, k, .75, [-2.8, y], [-2.8 + w, y + .7]); line(g, l, .55, [-2.8, y + .8], [-2.8 + w * .8, y + 1.4]) } if (p.t === 'jeans' && !p.p) { line(g, '#d9a86a', .45, [2.5, -2], [2.3, 8]); line(g, '#d9a86a', .5, [-2.8, 8.4], [2.8, 8.4]) } if (p.t === 'cargo') { line(g, k, .6, [-2.8, 2.9], [1.2, 2.9]); E(g, -.8, 3.4, .45, .45, '#e8dcc0') } }) }; if (s.t === 'welly') { g.save(); g.beginPath(); g.rect(-9, -5, 20, 8.8); g.clip(); pants(); g.restore() } else pants();
  if (s.t === 'bunny') { cel(g, c, q => { q.ellipse(3, 6.4, 1.3, 2.8, -.2, 0, TAU); q.moveTo(7, 6.4); q.ellipse(5.4, 6.4, 1.3, 2.8, .2, 0, TAU) }, .4, .4); cel(g, c, q => q.ellipse(2, 9.9, 5.4, 2.6, 0, 0, TAU), 1, 1); E(g, 4.8, 9.2, .6, .7, '#20242e'); E(g, 7, 10, .8, .6, d) }
}
const lookKey = L => L._k ??= [L.skin, L.hair, L.hairc, L.shirt, L.pants, L.shoes, L.hat, L.glasses, L.back, L.neck || 'none'].join('|');
const newLook = (L, o) => { const n = { ...L, ...o }; delete n._k; return n };
// the sheet everything above the legs is painted on, and where its corner lies
const UW = 96, UH = 106, UX = -48, UY = -100, upperS = (L, k = 4) => outlined('u' + lookKey(L) + k, UW, UH, k, g => { g.translate(-UX, -UY); paintUpper(g, L) }), probe = (() => { const c = document.createElement('canvas'); c.width = UW / 2; c.height = UH / 2; return c.getContext('2d', { willReadFrequently: true }) })(), legS = (L, k = 4) => outlined('l' + [L.skin, L.pants, L.shoes] + k, 24, 24, k, g => { g.translate(9, 6); paintLeg(g, L) });
const EPOSE = {
  wave: t => ({ r: [18 + Math.sin(t * 11) * 3, -45] }), hop: t => ({ y: -Math.abs(Math.sin(t * 6)) * 15, l: [-15, -37 - Math.sin(t * 6) * 4], r: [17.5, -38 - Math.sin(t * 6) * 4], legs: Math.abs(Math.sin(t * 6)) * .5 }),
  spin: t => ({ sx: Math.cos(t * 7), l: [-15, -24], r: [16, -25], y: -Math.abs(Math.sin(t * 7)) * 3 }), bow: t => ({ rot: Math.max(0, Math.sin(t * 2.4)) * .7, l: [2, -19], r: [10, -17] }), flex: t => { const q = Math.sin(t * 5) * 1.6; return { l: [-14.6, -40 + q], r: [17.4, -41 - q], bend: 1 } },
  boogie: t => ({ rot: Math.sin(t * 7) * .1, y: -Math.abs(Math.sin(t * 7)) * 4, l: [-9 + Math.sin(t * 7) * 5, -25 + Math.cos(t * 7) * 8], r: [15 + Math.sin(t * 7) * 3, -28 - Math.cos(t * 7) * 9], legs: Math.sin(t * 7) * .42 }), windmill: t => ({ l: [-6 + Math.cos(t * 9) * 12, -27 + Math.sin(t * 9) * 12], r: [9 + Math.cos(t * 9 + 3.1) * 12, -28 + Math.sin(t * 9 + 3.1) * 12] }),
  robot: t => { const q = Math.floor(t * 3) % 4; return { l: [[-14, -17], [-14, -28], [-14, -39], [-14, -28]][q], r: [[17, -28], [16.6, -40], [17, -28], [14.6, -17]][q], rot: [0, .05, 0, -.05][q], bend: 1 } }, float: t => ({ y: -14 - Math.sin(t * 2) * 5, rot: 1.12 + Math.sin(t * 1.7) * .1, l: [-16 + Math.sin(t * 23) * .8, -39 + Math.sin(t * 19) * 2.2], r: [18 + Math.sin(t * 21) * .8, -38 - Math.sin(t * 17) * 2.2], legs: .32 + Math.sin(t * 9) * .16 }), hang: t => ({ rot: Math.sin(t * 1.7) * .08, l: [-12, -58], r: [14, -58], legs: Math.sin(t * 2.2) * .2 })
};
// how big each gun is in the hands, and where the front hand holds it. Every gun fits between the back shoulder and an outstretched arm.
const HELD = [.7, .68, .62, .62, .56, .6, .66, .68, .58, .62], HOLD2 = [7, 13, 24, 21, 21, 20, 17, 3, 22, 21], GRIP = 7;
const MELSZ = .92, heldSize = w => HELD[w] ?? MELSZ, muzzleAt = w => GRIP + GUNS[w].len * heldSize(w);
// how big people stand in the world, and how high above the ground they carry a gun. Shots, names, shields and hits all go by it
const PS = .88, GUNY = 16 * PS, inSize = (g, x, y, f) => { g.save(); g.translate(x, y); g.scale(PS, PS); g.translate(-x, -y); f(); g.restore() };
// changing weapons: the old one goes down to the hip, the new one swings up and settles (0 to 1, back to 0 when it is ready)
const swapDip = k => k === undefined || k >= 1 ? 0 : k < .38 ? smooth(k / .38) : (1 - smooth(clamp((k - .38) / .5, 0, 1))) - Math.sin(clamp((k - .7) / .3, 0, 1) * Math.PI) * .1;
// legs move with the ground actually covered: steady steps, easing in and out
function stride(p, v, dt, back) { const to = v > 12 ? clamp(v / 165, .5, 1) : 0; p.gait = lerp(p.gait || 0, to, 1 - Math.exp(-(to ? 13 : 10) * dt)); if (p.gait < .01) p.gait = 0; p.ph = (p.ph || 0) + (Math.min(v, 260) * .0555 + (to ? 2.6 : p.gait * 5)) * dt * (back ? -1 : 1); const c = Math.cos(p.a), f = p.fc && Math.abs(c) < .14 ? p.fc : c < 0 ? -1 : 1; if (f !== p.fc) { p.fc = f; p.turn = 0 } p.turn = Math.min(1, (p.turn ?? 1) + dt / .12); { const r = p.bf || p.rf || 1; if (r !== p.rfd) { if (p.roll > 0 && p.rfd) p.rtw = 1; p.rfd = r } p.rtw = Math.max(0, (p.rtw || 0) - dt / .13) } }
const smooth = k => k * k * (3 - 2 * k);
// thigh and shin turn separately so the knee bends. kn is the bend, th the swing of the whole leg.
function drawLeg(g, ls, res, L, hx, hy, th, sn) {
  const cl = byId('pants', L.pants), s = byId('shoes', L.shoes), c = s.t === 'welly' ? s.a : cl.t === 'short' ? SKINS[L.skin] : cl.a, K = 6.2; g.save(); g.translate(hx, hy); g.rotate(-th); if (Math.abs(th - sn) > .12) E(g, 0, K, 2.7, 2.7, c); g.drawImage(ls, 0, 0, ls.width, ls.height * 13 / 24, -9, -6, 24, 13); g.translate(0, K); g.rotate(th - sn); g.drawImage(ls, 0, ls.height * 11.2 / 24, ls.width, ls.height * 12.8 / 24, -9, -1, 24, 12.8); g.restore();
}
// o: gait (0 to 1), ph (step clock), turn, pads, gun (index, -1 bat, null empty hands), tier, wrap, roll, rd, slip, out, swing, kick, rel, drink, flash, emote, res
// The jump roll as key poses: [moment 0 to 1, value], measured frame by frame on the game this one looks up to. a: body turn in degrees, h: middle of the body above the ground.
// Body, arms and weapon turn as one piece round the middle of the body, head first the way you travel. glide: legs trail behind, sq: squash when the feet come down
const ROLL = {
  a: [[0, 0], [.044, 30], [.088, 46], [.176, 65], [.264, 80], [.352, 89], [.44, 102], [.528, 130], [.616, 163], [.66, 200], [.704, 242], [.748, 276], [.792, 312], [.836, 345], [.88, 360], [1, 360]],
  h: [[0, 27], [.09, 35], [.18, 41], [.27, 45], [.35, 45.5], [.44, 42], [.53, 34], [.62, 28], [.72, 23], [.8, 23], [.88, 25.6], [1, 27]],
  glide: [[0, 0], [.08, .7], [.2, 1], [.44, 1], [.6, .6], [.78, .2], [.88, 0], [1, 0]], sq: [[0, .05], [.04, .07], [.1, -.03], [.22, 0], [.84, 0], [.9, .1], [.95, .08], [1, 0]]
};
// Falling over, as key poses in the same way. Back: the feet shoot out on a banana, the body lands flat, lies there for a moment and sits back up. Front: shot down, onto the hands.
// a and h as above; lf ln: far and near thigh, kf kn: bend of the knees; nx ny fx fy: near and far hand; sq: squash on landing
const SLIP = 1.4, FALLB = {
  a: [[0, 0], [.07, -16], [.17, -74], [.25, -98], [.31, -84], [.37, -91], [.7, -91], [.8, -62], [.9, -14], [1, 0]], h: [[0, 27], [.08, 33], [.16, 31], [.25, 8], [.31, 13.5], [.37, 8.6], [.7, 8.6], [.8, 14], [.9, 22], [1, 27]], sq: [[0, 0], [.2, 0], [.26, .2], [.32, -.04], [.38, .03], [.44, 0], [.86, 0], [.92, .06], [1, 0]],
  lf: [[0, 0], [.07, .7], [.17, 1.25], [.25, 1.5], [.34, .5], [.44, .1], [.68, .1], [.8, 1.25], [.9, .5], [1, 0]], ln: [[0, 0], [.07, 1.1], [.17, 1.75], [.25, 1.1], [.34, .2], [.44, -.04], [.68, -.04], [.8, 1.5], [.9, .2], [1, 0]], kf: [[0, 0], [.17, .1], [.25, .9], [.4, .1], [.68, .1], [.8, 1.5], [.9, .7], [1, 0]], kn: [[0, 0], [.17, .3], [.25, .5], [.4, .05], [.68, .05], [.8, 1.8], [.9, .4], [1, 0]],
  nx: [[0, -3.4], [.07, -13], [.17, -12], [.25, -9], [.36, -8], [.7, -8], [.8, -12], [.9, -9], [1, -3.4]], ny: [[0, -14.4], [.07, -38], [.17, -44], [.25, -40], [.36, -41], [.7, -41], [.8, -16], [.9, -14], [1, -14.4]], fx: [[0, 9.6], [.07, 15], [.17, 15], [.25, 14], [.36, 8], [.7, 8], [.8, 13], [.9, 11], [1, 9.6]], fy: [[0, -15.4], [.07, -37], [.17, -42], [.25, -34], [.36, -16], [.7, -16], [.8, -20], [.9, -16], [1, -15.4]]
}, FALLF = {
  a: [[0, 10], [.2, 32], [.5, 68], [.68, 84], [.84, 74], [1, 76]], h: [[0, 26], [.2, 22], [.5, 14], [.68, 8], [.84, 11], [1, 9]], sq: [[0, 0], [.62, 0], [.77, .16], [.9, 0], [1, 0]], lf: [[0, 0], [.3, .9], [.7, .3], [1, -.05]], ln: [[0, 0], [.3, .5], [.7, 0], [1, -.1]], kf: [[0, 0], [.3, 1.7], [.7, 1], [1, .2]], kn: [[0, 0], [.3, 1.3], [.7, 1.1], [1, .2]],
  nx: [[0, -3.4], [.3, 9], [.7, 15], [1, 14]], ny: [[0, -14.4], [.3, -22], [.7, -34], [1, -37]], fx: [[0, 9.6], [.3, 15], [.7, 17], [1, 16]], fy: [[0, -15.4], [.3, -24], [.7, -36], [1, -39]]
};
// smooth line through key poses, never overshooting
function along(K, k) {
  let i = 0; while (i < K.length - 2 && k > K[i + 1][0]) i++; const m = q => { if (q < 0 || q > K.length - 2) return null; return (K[q + 1][1] - K[q][1]) / (K[q + 1][0] - K[q][0]) }, tan = q => { const a = m(q - 1), b = m(q); return a === null ? b : b === null ? a : a * b <= 0 ? 0 : 2 * a * b / (a + b) };
  const [x0, y0] = K[i], [x1, y1] = K[i + 1], d = x1 - x0, u = clamp((k - x0) / d, 0, 1), v = u * u, w = v * u; return (2 * w - 3 * v + 1) * y0 + (w - 2 * v + u) * d * tan(i) + (3 * v - 2 * w) * y1 + (w - v) * d * tan(i + 1);
}
// The melee weapon is carried in the near hand, straight up and a little forward, and does not follow the mouse. A strike sweeps it round the body:
// 1 comes over the top and down in front, 2 goes back up the same way, 3 is a full circle. Aiming well up or down turns the first two that way.
const swingEase = k => 1 - (1 - clamp((k - .04) / .52, 0, 1)) ** 2.4;
function swingArc(sw, aim) { const c = sw.d < 0 ? -1.57 : sw.d > 0 ? 1.57 : clamp(aim, -.7, .7) * .8; return sw.n === 2 ? [c - 2.3, c + 4.5] : sw.n ? [c + 1.5, c - 1.75] : [c - 2.15, c + 1.3] }
// the trail: a flat crescent, thin where the swing began and full at the blade, with two loose ends
function crescent(g, a0, a1, R, W, c, al) {
  const n = 30, d = a1 - a0, arc = (r1, k0, k1, w) => { g.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, q = a0 + d * lerp(k0, k1, k); g.lineTo(Math.cos(q) * r1, Math.sin(q) * r1) } for (let i = n; i >= 0; i--) { const k = i / n, q = a0 + d * lerp(k0, k1, k), r = r1 - w * Math.sin(Math.min(1, k * 1.08) * Math.PI / 2) ** 2; g.lineTo(Math.cos(q) * r, Math.sin(q) * r) } g.fill() };
  g.save(); const A = g.globalAlpha * al; g.globalAlpha = A * .9; g.fillStyle = blend(c, '#3a2a6a', .16); arc(R - W * .7, .3, .86, W * .4); g.fillStyle = c; arc(R, 0, 1, W); g.fillStyle = '#ffffff'; arc(R, .34, 1, W * .42); g.globalAlpha = A * .75; g.fillStyle = c; arc(R + 4.2, .5, .94, 1.9); g.restore();
}
// one layer, cut down to the part that has something on it
function layerS(fn, k) {
  if (!fn) return null; const q = probe; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.clearRect(0, 0, UW, UH); q.setTransform(.5, 0, 0, .5, -UX / 2, -UY / 2); PAPER = true; try { fn(q) } finally { PAPER = false }
  const w = UW / 2, h = UH / 2, d = q.getImageData(0, 0, w, h).data; let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } if (x1 < 0) return null;
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w, x1 + 2); y1 = Math.min(h, y1 + 2); const W = (x1 - x0) * 2, H = (y1 - y0) * 2, c = document.createElement('canvas'); c.width = Math.ceil(W * k); c.height = Math.ceil(H * k); const g = c.getContext('2d'); g.scale(k, k); g.translate(-x0 * 2 - UX, -y0 * 2 - UY); PAPER = true; try { fn(g) } finally { PAPER = false } folkPx += c.width * c.height; return { c, x: x0 * 2 + UX, y: y0 * 2 + UY, w: W, h: H, k };
}
let folkPx = 0; const TIGHT = new Set(['buzz', 'bald', 'crew', 'cornrow', 'waves', 'flattop']);
function layersOf(L, k) {
  const key = 'y' + lookKey(L) + k, was = folkCache[key]; if (was) return was; if (folkPx > 38e6) { folkCache = {}; folkN = 0; folkPx = 0 } const Y = upperParts(L).map(f => layerS(f, k)), high = Math.min(Y[1]?.y ?? 0, Y[3]?.y ?? 0);
  // how freely the top can move: not at all when it is cut short or sits under a hat, more the higher it stands
  Y.up = COVER[byId('hat', L.hat).t] || TIGHT.has(L.hair) ? 0 : clamp((-58 - high) / 9, .4, 1); return folkCache[key] = Y;
}
// how far hair at height y swings out: the roots stay put, the ends move the most
const SW0 = -53, SW1 = -46, swing9 = (y, up) => y < SW0 ? up * 3.3 * Math.min(1.8, ((SW0 - y) / 15) ** 1.3) : y > SW1 ? 5 * Math.min(1.5, ((y - SW1) / 22) ** 1.08) : 0;
function hairS(g, l, s, b, up) {
  if (!l) return; if (Math.abs(s) < .02 && Math.abs(b) < .004) return g.drawImage(l.c, l.x, l.y, l.w, l.h);
  const Y = y => y < SW0 ? SW0 - (SW0 - y) * (1 + b * up) : y > SW1 ? SW1 + (y - SW1) * (1 - b * .8) : y, cut = [l.y], end = l.y + l.h; for (let y = l.y; y < end;) { y = y < SW0 - .01 ? Math.min(SW0, y + 5) : y < SW1 - .01 ? SW1 : y + 5; cut.push(Math.min(end, y)) }
  for (let i = 1; i < cut.length; i++) { const a = cut[i - 1], z = cut[i]; if (z - a < .01) continue; const A = Y(a), Z = Y(z), da = s * swing9(a, up), dz = s * swing9(z, up), m = (dz - da) / (Z - A || 1), c = da - m * A, o = i < cut.length - 1 ? .5 : 0; g.transform(1, 0, m, 1, c, 0); g.drawImage(l.c, 0, (a - l.y) * l.k, l.c.width, (z - a + o) * l.k, l.x, A, l.w, Z - A + o); g.transform(1, 0, -m, 1, -c, 0) }
}
// only the rows between y0 and y1, for somebody who crawls: body and head lie at different angles
const cutS = (g, L, res, y0, y1) => { for (const l of layersOf(L, res)) { if (!l) continue; const a = Math.max(y0, l.y), z = Math.min(y1, l.y + l.h); if (z > a) g.drawImage(l.c, 0, (a - l.y) * l.k, l.c.width, (z - a) * l.k, l.x, a, l.w, z - a) } };
const plainS = (g, l) => l && g.drawImage(l.c, l.x, l.y, l.w, l.h);
// s: how hard the hair is blown to one side (-1 back, 1 forward), b: how much it bounces up
function drawUpper(g, L, res, s = 0, b = 0) { const Y = layersOf(L, res); plainS(g, Y[0]); hairS(g, Y[1], s, b, Y.up); plainS(g, Y[2]); hairS(g, Y[3], s, b, Y.up); plainS(g, Y[4]) }
function drawFolk(g, L, x, y, a, t, o = {}) {
  const res = o.res || 4, sh = byId('shirt', L.shirt), skin = SKINS[L.skin], rolling = o.roll > 0 && !o.out, fA = o.fc || (Math.cos(a) < 0 ? -1 : 1), f0 = rolling && o.bf ? o.bf : fA, mel = (o.gun === -1 || o.gun === undefined) && !o.emote && !o.drink && !(o.slip > 0) && !o.out, hitK = mel && !rolling && o.swing > 0 ? 1 - o.swing : -1, spinK = hitK >= 0 && o.sw?.n === 2 ? swingEase(hitK) : -1, fl = spinK > .22 && spinK < .72 ? -f0 : f0, tum = rolling ? (o.rd || fl) * fl : 1, fk = rolling ? 1 - o.roll : 0, fup = rolling ? Math.max(0, along(ROLL.h, fk) - 27) : 0, em = o.emote ? EPOSE[o.emote](t) : null, lean0 = !em && !o.out && !o.down && !(o.slip > 0) && !o.drink && o.gun !== null && o.gun !== undefined && hitK < 0 ? Math.sin(a) * (Math.sin(a) > 0 ? .42 : .26) * (o.gun === -1 ? .6 : 1) * (rolling ? smooth(clamp((fk - .88) / .12, 0, 1)) : 1) : hitK >= 0 && o.sw && o.sw.n < 2 ? Math.sin(clamp(hitK * 1.35, 0, 1) * Math.PI) * (o.sw.n ? -.12 : .17) : 0, lx = Math.sin(lean0) * 10, ly = (1 - Math.cos(lean0)) * 10, G = em || rolling ? 0 : o.gait ?? (o.move ? 1 : 0), ph = o.ph ?? t * 13 * (o.rev ? -1 : 1), bob = G * (.4 - Math.cos(ph * 2) * 1.35) + (1 - G) * Math.sin(t * 2.3) * .45, ls = legS(L, res),
    air = o.emote === 'float' ? 1 : o.emote === 'hang' ? .4 : 0, hairX = air * Math.sin(t * 17) * .4 + (1 - G) * .14 * Math.sin(t * 1.7 + L.skin) + G * (o.rev ? .55 : -.6) + G * .5 * Math.sin(ph * 2 - .8) + G * .3 * Math.sin(ph - .5) + (o.turn < 1 ? Math.sin(o.turn * Math.PI) * 1.5 : 0) - (rolling ? 1.5 * tum * Math.sin(fk * Math.PI) : 0), hairY = air * (.42 + Math.sin(t * 23) * .06) + G * Math.cos(ph * 2 - .9) * .09 + (rolling ? Math.sin(fk * TAU) * .12 : 0);
  g.save(); g.translate(x, y); if (!o.noShadow && save.gfx.shadow) { g.fillStyle = '#1b1a2e55'; g.beginPath(); g.ellipse(1, .4, (12 - bob * .5) * (1 - fup / 85), (4 - bob * .16) * (1 - fup / 85), 0, 0, TAU); g.fill() }
  if (o.creep && !rolling) g.scale(1.03, .93);
  const long = !['tee', 'open', 'apron', 'overall'].includes(sh.t), slv = sh.p === 'letter' ? sh.b : sh.a, sk = blend(skin, blush(skin), .16), seg = (c, w, x0, y0, mx0, my0, x1, y1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx0, my0, x1, y1); g.stroke() };
  // an arm is one strip of paper with a round hand at the end. The near one throws a flat shadow on the shirt, the far one is the darker tone
  const limb = (x0, y0, x1, y1, dark, el = .08) => { const ax = (x0 + x1) / 2 + (y1 - y0) * el, ay = (y0 + y1) / 2 + 1.6, S0 = dark ? shade9(slv) : slv, K1 = dark ? sk : skin; g.lineCap = 'round'; if (!dark) { const q = long ? 1 : .62; seg(shade9(slv), long ? 6 : 6.4, x0 + 1.3, y0 + .5, lerp(x0, ax, q) + 1.3, lerp(y0, ay, q) + .5, lerp(x0, x1, long ? .86 : .5) + 1.3, lerp(y0, y1, long ? .86 : .5) + .5) }
    if (long) { seg(S0, 5.8, x0, y0, ax, ay, x1, y1) } else { seg(K1, 5.2, x0, y0, ax, ay, x1, y1); g.strokeStyle = S0; g.lineWidth = 6.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(x0, ax, .66), lerp(y0, ay, .66)); g.stroke() } PAPER = true; sleeve5(g, sh, long ? u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * ax + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * ay + u * u * y1] : u => [lerp(x0, ax, u * .7), lerp(y0, ay, u * .7)], long ? 5.8 : 6.2, dark); PAPER = false };
  const palm = GLOVES[sh.id] || skin, hand = (hx, hy, r = 3, dark) => E(g, hx, hy, r * 1.24, r * 1.24, dark ? shade9(palm) : palm);
  const tipT = o.out ? FALLB : o.down ? o.fall < 1 ? FALLF : null : o.slip > 0 ? FALLB : null, tipK = o.out ? Math.min(.42, (o.fall ?? 1) * .42) : o.down ? o.fall : 1 - clamp(o.slip / SLIP, 0, 1);
  if (tipT) {
    const A = q => along(tipT[q], tipK), sq = A('sq'), wv = Math.sin(t * 26) * (tipT === FALLB && tipK < .24 ? 3 : 0), leg = (x, q, w) => drawLeg(g, ls, res, L, x, -12.4, A(q), A(q) - A(w)), nx = A('nx'), ny = A('ny') + wv, fx = A('fx'), fy = A('fy') - wv; g.scale(fl, 1);
    if (!o.noShadow && save.gfx.shadow) { const k = Math.abs(Math.sin(A('a') * Math.PI / 180)); g.fillStyle = '#1b1a2e3c'; g.beginPath(); g.ellipse(-k * 3, .6, 11 + k * 15, 4 + k * .7, 0, 0, TAU); g.fill() }
    g.save(); g.translate(0, -A('h')); g.rotate(A('a') * Math.PI / 180); g.scale(1 - sq * .8, 1 + sq * .5); g.translate(0, 27);
    if (o.gun !== null && o.gun !== undefined && o.gun > -2 && !o.out) { g.save(); g.translate(nx, ny); g.rotate(tipT === FALLB ? lerp(.1, -1.75, smooth(clamp(Math.min(tipK * 9, (1 - tipK) * 7), 0, 1))) : lerp(.1, -1.35, smooth(clamp(tipK * 1.6, 0, 1)))); const z = heldSize(o.gun); g.scale(z, z); drawGun(g, o.gun, o.tier || 0, t, 0, o.gun < 0 ? L.melee : o.wrap); g.restore() }
    leg(3.4, 'lf', 'kf'); limb(5, -27.8, fx, fy, true, -.1); hand(fx, fy, 2.8, true); leg(-3.4, 'ln', 'kn'); drawUpper(g, L, res, clamp((1 - tipK) * 1.6, 0, 1) * Math.sin(tipK * 14) * .9, clamp(1 - tipK * 2, 0, 1) * .16); if (o.pads) vestOn(g, L, o.pads);
    limb(-4.4, -27.8, nx, ny, false, ny < -30 ? .05 : -.1); hand(nx, ny, 3); if (o.flash > 0) { g.globalAlpha *= .5; E(g, 0, -24, 14, 20, '#fff'); g.globalAlpha /= .5 } g.restore();
    // seeing stars
    if (tipT === FALLB && !o.out && tipK > .28 && tipK < .8) { const u = Math.min(1, (tipK - .28) * 9, (.8 - tipK) * 9); for (let i = 0; i < 4; i++) { const q = t * 5.2 + i * TAU / 4; g.globalAlpha = u * (Math.sin(q) < 0 ? .55 : 1); spark(g, -25 + Math.cos(q) * 15, -28 + Math.sin(q) * 4.6, 5.4, i % 2 ? '#fff6c8' : '#ffd23f') } g.globalAlpha = 1 } g.restore(); return
  }
  if (o.down && !o.out) {
    // knocked: flat on the front, pulling along on the arms, one leg pushing after the other, head up
    const mv = o.crawl ? 1 : 0, c = Math.sin(ph) * mv, c2 = Math.cos(ph) * mv, br = Math.sin(t * 2.2) * (1 - mv), lift = Math.abs(c) * 1.5 + br * .5, th = 1.3 - lift * .02; g.scale(fl, 1);
    if (!o.noShadow && save.gfx.shadow) { g.fillStyle = '#1b1a2e3c'; g.beginPath(); g.ellipse(-3, .6, 27, 4.6, 0, 0, TAU); g.fill() }
    const hx = -13 + c * 1.2, hy = -5.6, nk = [hx + Math.sin(th) * 20.6, hy - Math.cos(th) * 20.6 - lift], arm = (s, far) => { const q = mv ? s : .35, x = nk[0] + 11 + q * 7.5, y = -1.8 - (mv ? Math.max(0, far ? -c2 : c2) * 5 : 0); limb(nk[0] + (far ? 3 : -1.5), nk[1] + 4, x, y, far, far ? -.22 : .2); hand(x, y, far ? 2.7 : 3, far) };
    drawLeg(g, ls, res, L, hx + 1.4, hy - .6, -1.36 - c * .3, -1.56 - Math.max(0, c) * .5); arm(-c, true);
    g.save(); g.translate(hx, hy - lift * .3); g.rotate(th); g.translate(0, 12.4); cutS(g, L, res, -36, 99); if (o.pads) vestOn(g, L, o.pads); g.restore();
    drawLeg(g, ls, res, L, hx - .6, hy + .6, -1.36 + c * .3, -1.56 - Math.max(0, -c) * .5);
    g.save(); g.translate(nk[0] + 1, nk[1] + .6); g.rotate(.16 + c * .05 - br * .03); g.translate(-1, 32.4); cutS(g, L, res, UY, -30.6); g.restore(); arm(c, false); g.restore(); return;
  }
  if (em) { g.translate((em.x || 0) * fl, em.y || 0); if (em.rot) g.rotate(em.rot * fl); if (em.sx) g.scale(Math.abs(em.sx) < .12 ? .12 : em.sx, 1) }
  // Everyone is turned the way they face: the near arm hangs from the back shoulder in front of the shirt, the far arm shows past the chest behind it.
  const free = near => { const s = Math.sin(ph) * (near ? -1 : 1) * G, p = near ? em?.l || [-3.4 + s * 7.4, -14.4 - Math.abs(s) * 2.4 - Math.max(0, s) * 2.6] : em?.r || [9.6 + s * 6.4, -15.4 - Math.abs(s) * 2 - Math.max(0, s) * 2.6], b = em?.bend ? 0 : bob, x0 = near ? -6 : 6.4, up = p[1] < -30; if (em?.bend) { const ex = near ? -13 : 13.6; limb(x0, -27.4, ex, -27.6, !near, 0); limb(ex, -27.6, p[0], p[1], !near, 0) } else limb(x0, -27.8 - b, p[0], p[1] - b, !near, up ? .05 : near ? -.1 - G * .16 : -.14 - G * .1); hand(p[0], p[1] - b, near ? 3 : 2.8, !near) }, busy2 = o.slip > 0 || o.out, armed = !busy2 && !em && o.gun !== null;
  const strike = (low = 0) => {
    const m = meleeOf(L.melee), eq = swapDip(o.eq), sz = MELSZ, aim = Math.atan2(Math.sin(a), Math.cos(a) * f0), lean = Math.sin(ph) * G; g.save(); g.scale(f0, 1);
    if (hitK < 0 || !o.sw) { // carried
      const hx = 9.4 + lean * 1.6 + lx * .8 + low * 3 - eq * 7, hy = -17.4 - bob * .8 + Math.abs(lean) * .8 + ly + low * .6 + eq * 2.4, up = -1.12 + eq * 2.5 + low * 1.86 + clamp(aim, -1, 1) * .12 * (1 - low) + lean * .1 + Math.sin(t * 2.3) * .025 * (1 - G); g.save(); g.translate(hx, hy); g.rotate(up); g.scale(sz, sz); drawGun(g, -1, 0, t, 0, L.melee); g.restore(); limb(-4.4 + lx * 1.4, -27.8 - bob + ly, hx, hy, false, -.16); hand(hx, hy, 3); g.restore(); return }
    const [a0, a1] = swingArc(o.sw, aim), e = swingEase(hitK), q = lerp(a0, a1, e), big = o.sw.n === 2, reach = big ? 15 : 13, py = -23 - bob, hx = Math.cos(q) * reach + 1, hy = Math.sin(q) * reach + py, fade = hitK < .5 ? 1 : Math.max(0, 1 - (hitK - .5) / .46);
    if (e > .05) { g.save(); g.translate(1, py); crescent(g, lerp(a0, a1, Math.max(big ? .12 * e : 0, swingEase(Math.max(0, hitK - .27)) * .84)), q, big ? 64 : 55, big ? 22 : 18, melFx(L.melee)[0], fade * .92); g.restore() }
    g.save(); g.translate(hx, hy); g.rotate(q); if (Math.cos(q) < 0) g.scale(1, -1); g.scale(sz, sz); drawGun(g, -1, 0, t, 0, L.melee); g.restore(); limb(fl === f0 ? -4.4 + lx * 1.5 : 3, -27.8 - bob + ly, hx, hy, false, 0); hand(hx, hy, 3); g.restore();
  };
  const arms = (fl0 = fl, aim0 = a) => {
    if (busy2) return; if (!armed) { free(true); return } g.save(); g.translate(G * 1.4 * fl0 + lx * fl0, ly - 21 - bob * .82 + Math.sin(ph * 2 + .9) * .35 * G);
    if (o.drink) { limb(5 * fl0, -6.6, 11 * fl0, -2, true); g.save(); g.translate(10 * fl0, -6); g.rotate(Math.sin(t * 7) * .3); g.drawImage(itemSprite({ k: 'tea', n: 20 }), -12, -16, 26, 26); g.restore(); limb(-4.6 * fl0, -6.6, 8 * fl0, 0); hand(8.6 * fl0, Math.sin(t * 7) * 1.2); g.restore(); return }
    const w = o.gun ?? -1; if (mel) { g.restore(); return strike() } const eq = swapDip(o.eq), dip = o.tw && w < -1 ? armAt(o.tw) * fl0 : o.rel > 0 ? Math.sin(o.rel * Math.PI) * .62 * fl0 : eq ? eq * (1.25 - Math.sin(aim0) * .9) * fl0 : 0, sway = Math.sin(ph) * .035 * G * fl0; if (eq) g.translate(-3.4 * eq * fl0, 4.6 * eq); g.rotate(aim0 + dip + sway); g.scale(1, fl0); const sz = heldSize(w), kx = GRIP - (o.kick || 0) * .6, two = w > 0 && w !== 7, q = o.rel > 0 ? Math.sin(o.rel * Math.PI) : 0, h2 = HOLD2[w] * sz + kx - q * 6, h2y = 3 + q * 6;
    if (two) limb(1, -5.4, h2, h2y, true, .12); g.save(); g.translate(kx, 1); g.scale(sz, sz); if (!(o.tw > 1 && w < -1)) drawGun(g, w, o.tier || 0, t, o.kick || 0, w < -1 ? o.thr : w < 0 ? L.melee : o.wrap); g.restore(); if (two) hand(h2, h2y, 2.6, true); limb(-5, -3, kx - 1.4, 5.4, false, -.12); hand(kx - 1.6, 5.8, 2.9); if (w === 7 || w === 0) hand(kx + .8, 6.4, 2.4, true); g.restore();
  };
  if (rolling) {
    // One piece: body, arms and whatever is in the hands go round together, head first the way you travel, to the back as well as to the front.
    // Turn on the way and the whole body looks to the other side at once, with a small bounce (rtw). If you are aiming it looks to the aim again just before the feet are down (rollFace).
    // At the start the gun lets go of the aim and points straight ahead of the body, when the feet are down it swings back to where you aim. A melee weapon is held low in front on the way round.
    const A = q => along(ROLL[q], fk), turn0 = A('a') * Math.PI / 180 * tum, turn = turn0, pop9 = Math.sin((o.rtw || 0) * Math.PI) * .07, gl = A('glide'), sq = A('sq'), up = A('h') - sq * 26, off = smooth(clamp(fk / .13, 0, 1)), low = off * (1 - smooth(clamp((fk - .61) / .22, 0, 1))), far = o.gun === null || o.gun === 0 || o.gun === 7 || mel || o.gun < -1;
    const aL = Math.cos(a) * fl < -.01 ? 0 : Math.atan2(Math.sin(a), Math.cos(a) * fl), aim = fk < .8 ? (aL - turn) * (1 - off) : aL * smooth(clamp((fk - .84) / .12, 0, 1));
    g.save(); g.scale(fl, 1); g.translate(0, -up); g.rotate(turn); g.scale((1 + sq * .8) * (1 + pop9), (1 - sq) * (1 + pop9)); g.translate(0, 27);
    const hip = -12.4, lean9 = () => { if (lean0) { g.translate(0, -12); g.rotate(lean0); g.translate(0, 12) } };
    drawLeg(g, ls, res, L, 3.4, hip, gl * .34, -gl * .2); if (far) limb(5, -27.8, lerp(9.6, 12, low), lerp(-15.4, -17, low), true, -.12);
    drawLeg(g, ls, res, L, -3.4, hip, -gl * .1, -gl * .5); g.save(); lean9(); drawUpper(g, L, res, hairX, hairY); if (o.pads) vestOn(g, L, o.pads); g.restore();
    if (mel) { g.save(); g.scale(fl * f0, 1); strike(low); g.restore() } else if (o.gun !== null) { g.save(); arms(1, aim); g.restore() } else limb(-4.4, -27.8, -3.4, -14.4, false, -.1), hand(-3.4, -14.4, 3);
    if (o.flash > 0) { g.globalAlpha *= .5; E(g, 0, -24, 14, 20, '#fff'); g.globalAlpha /= .5 } g.restore(); g.restore(); return;
  }
  if (hitK >= 0) { const k = Math.sin(Math.min(1, hitK * 1.5) * Math.PI); if (spinK >= 0) g.translate(0, -k * 5); g.translate(0, -8); g.rotate(k * (o.sw?.n === 1 ? -.1 : .13) * f0); g.translate(0, 8) }
  // turning is instant, like flipping a coin on its face: never squeezed sideways, only a small bounce
  const tb = o.turn === undefined || o.turn >= 1 ? 0 : Math.sin(o.turn * Math.PI) * .035; g.save(); g.scale(fl * (1 + tb), 1 - tb); if ((!armed || mel) && !busy2) free(false);
  // each foot pushes back along the ground, then lifts and swings through; the knee follows from where the foot is
  const lg = em?.legs || 0, step1 = (hx, u, r) => { if (!G) { const k = hx < 0 ? -1 : 1; g.save(); g.translate(hx * .78, -12.4); g.scale(k, 1); g.rotate(r * k); g.transform(1, 0, .24, 1, 0, 0); g.drawImage(ls, -9, -6, 24, 24); g.restore(); return } const fx = Math.cos(u) * 7.6 * G, lift = Math.max(0, -Math.sin(u)) ** 1.2 * 6.2 * G, hy = 12.4 + bob * .8, ty = hy - lift, d = Math.min(12.36, Math.hypot(fx, ty)), b = Math.atan2(fx, ty), k = Math.acos(clamp(d / 12.4, 0, 1)); drawLeg(g, ls, res, L, hx, -hy, b + k, b - k) };
  step1(3.6 - G * 1.3, ph + Math.PI, lg); step1(-3.6 + G * 1.9, ph, -lg);
  if (G) { g.translate(0, -12); g.rotate((.075 + Math.sin(ph * 2 + .6) * .018) * G * (o.rev ? -.35 : 1)); g.scale(1 - Math.cos(ph * 2) * -.012 * G, 1 + Math.cos(ph * 2 + .5) * -.016 * G); g.translate(0, 12) } if (lean0) { g.translate(0, -12); g.rotate(lean0); g.translate(0, 12) } g.translate(0, -bob); drawUpper(g, L, res, hairX, hairY); g.translate(0, bob); if (o.pads) vestOn(g, L, o.pads, -bob);
  if ((o.out || (t * .31 + L.skin * .13) % 1 > .97) && !byId('glasses', L.glasses).t) { g.save(); g.translate(0, -bob); headed(g, () => { const ht = byId('hat', L.hat).t, ey = eyesIn(COVER[ht] || 0, ht); for (const q of ey) { E(g, q, EYEY, 3.6, 4.7, skin); line(g, '#1a1216', 1.5, [q - 2.1, EYEY + .4], [q, EYEY + 1.3], [q + 2.1, EYEY + .4]) } }); g.restore() }
  if (o.flash > 0) { g.globalAlpha *= .6; E(g, 0, -30, 13, 28, '#fff') } if (!armed) arms(); g.restore(); if (armed) arms(); g.restore();
}
// vests: level 1 is soft cloth, level 2 a plate carrier with pouches, level 3 full armor with shoulder guards. Blue, purple, gold.
const VESTC = ['#57a8ff', '#c07bff', '#ffb52e'], vestS = n => outlined('vest' + n, 36, 36, 5, g => { g.translate(18, 42); paintVest(g, n) });
function paintVest(g, n) {
  const K = gunKit(g, GTIER[n], null, 1), { P, R, pin } = K, body = q => { q.moveTo(-6.8, -32.4); q.lineTo(-3.4, -32.4); q.quadraticCurveTo(.6, -26, 4.6, -32.4); q.lineTo(7, -32.4); q.lineTo(7.8, -27); q.lineTo(9.2, -24.4); q.lineTo(9.2, -13.4); q.quadraticCurveTo(0, -10.8, -9.6, -13.4); q.lineTo(-9.4, -24.4); q.lineTo(-7.8, -27) };
  if (n === 1) { P(['#a9cdf0', '#5684b8', '#2f4f7c'], body, -33, -11); for (const x of [-5, -1, 3]) line(g, '#24406a90', .8, [x, -25], [x - .4, -13]); for (const y of [-22, -17.6]) line(g, '#24406a90', .8, [-8.8, y], [0, y + 1.2], [8.8, y]); R('k', -9.4, -15.6, 18.6, 2.6, .6); R('s', -2, -16, 4, 3.4, .6); R('a', .8, -25.4, 6, 3.6, .8); return }
  if (n === 2) { P(['#d9c2f4', '#8f6cc4', '#523a80'], body, -33, -11); for (const x of [-6.6, 4.4]) { R('k', x, -33, 2.6, 8, .8); R('s', x - .3, -27.4, 3.2, 1.8, .4) } P('a', q => { q.moveTo(-6.4, -26); q.lineTo(6.4, -26); q.lineTo(7, -23.4); q.lineTo(6, -19.4); q.lineTo(-6, -19.4); q.lineTo(-7, -23.4) }, -26, -19.4); line(g, '#ffffffb0', .8, [-4.4, -24.6], [2, -24.6]); for (const x of [-8.4, -2.8, 2.8]) { R('k', x, -18.4, 5.4, 5.6, .9); line(g, '#ffffff40', .7, [x + 1, -16.6], [x + 4.4, -16.6]); pin(x + 2.7, -15.2, .6) } return }
  P(['#7d8496', '#444a5c', '#22252f'], body, -33, -11); for (const s of [-1, 1]) P('a', q => { q.moveTo(s * 5, -34.4); q.quadraticCurveTo(s * 12.4, -34, s * 12.6, -25.6); q.lineTo(s * 8, -26.6); q.quadraticCurveTo(s * 7.6, -31, s * 4.4, -31.4) }, -34.4, -25.6);
  P('a', q => { q.moveTo(-7, -27.4); q.lineTo(0, -25.4); q.lineTo(7, -27.4); q.lineTo(8, -21.4); q.lineTo(0, -17.4); q.lineTo(-8, -21.4) }, -27.4, -17.4); P('a', q => { q.moveTo(-7.4, -19.6); q.lineTo(0, -15.8); q.lineTo(7.4, -19.6); q.lineTo(7, -14); q.lineTo(0, -11.2); q.lineTo(-7, -14) }, -19.6, -11.2); E(g, 0, -22, 2.7, 2.7, OUT); E(g, 0, -22, 1.9, 1.9, '#5ff0ff'); E(g, -.6, -22.6, .7, .7, '#fff'); for (const [x, y] of [[-5.4, -24.4], [5.4, -24.4], [-5, -15.6], [5, -15.6]]) pin(x, y, .7);
}
