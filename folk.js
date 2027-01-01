// People, flat: one soft shadow tone, one smooth edge, a big smooth head on a slim little body.
const mixc = (c, k) => { const n = parseInt(c.slice(1), 16), f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => f(v).toString(16).padStart(2, '0')).join('') };
const mixCache = {}; const mx = (c, k) => mixCache[c + k] ??= mixc(c, k);
// shadows lean towards plum instead of plain black
const blend = (a, b, k) => { const p = c => { const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255] }, x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * k).toString(16).padStart(2, '0')).join('') };
const shd = c => mixCache['s' + c] ??= blend(c, '#2b2a52', .2), shd2 = c => mixCache['d' + c] ??= blend(c, '#1d1f3c', .4);
function clipTo(g, path, fn) { g.save(); g.beginPath(); path(g); g.closePath(); g.clip(); fn(); g.restore() }
// flat colour with a shadow along the lower right edge
function cel(g, c, path, dx = 2.3, dy = 1.5, s = shd(c)) { g.beginPath(); path(g); g.closePath(); g.fillStyle = s; g.fill(); if (!dx && !dy) { g.fillStyle = c; g.fill(); return } g.save(); g.clip(); g.translate(-dx, -dy); g.beginPath(); path(g); g.closePath(); g.fillStyle = c; g.fill(); g.restore() }
const flat = (g, c, path) => { g.beginPath(); path(g); g.closePath(); g.fillStyle = c; g.fill() };
const seam = (g, c, ...p) => line(g, shd(c), .8, ...p);
function outlined(key, w, h, k, fn) { if (folkCache[key]) return folkCache[key]; if (++folkN > 320) { folkCache = {}; folkN = 0 } const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const g = c.getContext('2d'); g.scale(k, k); fn(g); inked(c, k, key[0] === 'l' ? 1.05 : 1.15); return folkCache[key] = c }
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
function paintGlasses(g, c) {
  const { t, a, b } = c, y = -43.2, lens = (x, r, f, fill) => { g.beginPath(); f ? f(x) : g.arc(x, y, r, 0, TAU); g.fillStyle = fill; g.fill() }; if (t !== 'mono' && t !== 'visor') line(g, t === 'gog' ? a : shd2(a), t === 'gog' ? 3.4 : 1.2, [-6.4, y - .4], [1, y - .4]);
  if (t === 'round') for (const x of [3, 10.2]) { lens(x, 3.7, null, a); lens(x, 2.8, null, '#e6f6ff'); E(g, x + .4, y + .2, 1.4, 2, '#20242e') } if (t === 'square') for (const x of [3, 10.2]) { B(g, x - 3.5, y - 2.9, 7, 6, 1.3, a); B(g, x - 2.6, y - 2, 5.2, 4.2, .8, c.dark ? b : '#e6f6ff'); if (!c.dark) E(g, x + .4, y + .2, 1.3, 1.8, '#20242e'); else line(g, '#ffffff40', 1, [x - 1.6, y + .8], [x + .4, y - 1.4]) } if (t === 'square' || t === 'round') line(g, a, 1.2, [6, y - .6], [7.4, y - .6]);
  if (t === 'avi') { for (const x of [3, 10.2]) { flat(g, a, q => { q.moveTo(x - 3.7, y - 2.7); q.lineTo(x + 3.7, y - 2.7); q.quadraticCurveTo(x + 3.7, y + 3.8, x, y + 3.8); q.quadraticCurveTo(x - 3.7, y + 3.8, x - 3.7, y - 2.7) }); flat(g, b, q => { q.moveTo(x - 2.9, y - 1.9); q.lineTo(x + 2.9, y - 1.9); q.quadraticCurveTo(x + 2.8, y + 2.9, x, y + 2.9); q.quadraticCurveTo(x - 2.8, y + 2.9, x - 2.9, y - 1.9) }); line(g, '#ffffff60', .9, [x - 1.4, y + .4], [x + .4, y - 1.3]) } }
  if (t === 'three') { B(g, -.8, y - 3, 15.4, 6.2, 1, a); B(g, .4, y - 1.9, 5.6, 4, .6, b); B(g, 7.6, y - 1.9, 5.6, 4, .6, '#4aa8ff') }
  if (t === 'heart') for (const x of [3, 10.4]) { flat(g, a, q => { q.moveTo(x, y + 4.4); q.bezierCurveTo(x - 7, y - 1, x - 3.4, y - 6, x, y - 2.2); q.bezierCurveTo(x + 3.4, y - 6, x + 7, y - 1, x, y + 4.4) }); line(g, '#ffffffb0', 1, [x - 2, y - .6], [x - .8, y - 1.8]) }
  if (t === 'star') for (const x of [3, 10.6]) { const S = k => q => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 2.4 * k : 5 * k; q.lineTo(x + Math.sin(i * .628) * r, y - Math.cos(i * .628) * r) } }; flat(g, a, S(1)); flat(g, b, S(.66)) }
  if (t === 'gog') for (const x of [3, 10.4]) { E(g, x, y, 4.3, 4.3, '#c9954f'); E(g, x, y, 3.1, 3.1, b); line(g, '#fff', 1, [x - 1.4, y + .2], [x + .4, y - 1.6]) }
  if (t === 'patch') { line(g, a, 1.4, [-8.4, -48.6], [13.4, -45.6]); flat(g, a, q => { q.moveTo(-.4, y - 3.4); q.lineTo(6.6, y - 2.8); q.quadraticCurveTo(6.4, y + 3.6, 3.2, y + 3.8); q.quadraticCurveTo(-.4, y + 3.4, -.4, y - 3.4) }) } if (t === 'mono') { g.strokeStyle = a; g.lineWidth = 1.3; g.beginPath(); g.arc(10.2, y, 3.7, 0, TAU); g.stroke(); line(g, a, .9, [12.6, y + 2.8], [12, y + 9], [7, y + 14]) }
  if (t === 'visor') { cel(g, b, q => { q.moveTo(-6.6, y - 3.8); q.lineTo(14.4, y - 4.2); q.lineTo(14, y + 2.6); q.lineTo(2, y + 3.6); q.lineTo(-6.6, y + 1.2) }, 1, 1.4, '#2fb8d8'); line(g, '#fff', 1, [1, y - 2.4], [8, y - 2.6]) }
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
const EYES = [[3, 1.75], [10.2, 1.6]], HS = .9, headed = (g, f) => { g.save(); g.translate(1, -31.6); g.scale(HS, HS); g.translate(-1, 31.6); f(); g.restore() };
// a face is two eyes and nothing else
const dim5 = c => { const n = parseInt(c.slice(1), 16); return (n >> 16) * .3 + (n >> 8 & 255) * .59 + (n & 255) * .11 < 92 };
function paintFace(g, skin) { for (const [x, w] of EYES) { if (dim5(skin)) E(g, x + .2, -43.1, w * 1.14 + .75, 3.8, mx(skin, .15)); E(g, x, -43, w * 1.14, 3.1, '#20242e'); E(g, x + .6, -44.3, .72, .88, '#fff') } }
function paintUpper(g, L) {
  const skin = SKINS[L.skin], hc = HAIRC[L.hairc], hat = byId('hat', L.hat), bk = byId('back', L.back), cov = COVER[hat.t] || 0, sh = byId('shirt', L.shirt), sk = blend(skin, blush(skin), .16), H = HAIR2[L.hair] || HAIR2.short, hid = f => { if (!cov) return f(); g.save(); g.beginPath(); UNDER(g); g.closePath(); g.clip(); f(); g.restore() };
  paintBack(g, bk); headed(g, () => { if (hat.t) { g.save(); g.lineCap = 'round'; hatBack(g, hat, cov ? 0 : H.big || 0); g.restore() } if (cov < 2 || H.keep) hid(() => hairLow(g, L.hair, hc, skin, cov > 0)) }); paintTorso(g, sh, skin); wearFolds(g, sh); if (['pack', 'tank', 'lampp', 'satch'].includes(bk.t)) { line(g, shd2(bk.t === 'tank' ? '#8a8fa8' : bk.a), 1.8, [-5, -31], [-5.6, -18]); if (bk.t === 'satch') line(g, shd2(bk.a), 1.7, [5.4, -31], [-7, -17]) }
  headed(g, () => {
  g.fillStyle = '#1d1f3c26'; g.beginPath(); g.ellipse(1, -31.2, 7.4, 2.8, 0, 0, TAU); g.fill();
  cel(g, skin, HEAD, 2.2, 2.2, sk); clipTo(g, HEAD, () => { const d = g.createLinearGradient(0, -36, 0, -30); d.addColorStop(0, '#4a1f3a00'); d.addColorStop(1, '#4a1f3a48'); g.fillStyle = d; g.fillRect(-14, -36, 30, 7); g.globalAlpha = .5; E(g, -2, -50, 7, 4, mx(skin, .22)); g.globalAlpha = 1 }); paintFace(g, skin); if (cov < 2) hid(() => hairTop(g, L.hair, hc, skin, cov > 0));
  if (cov < 2 && !H.ear) { E(g, -6.3, -41.3, 2.5, 3.1, blend(skin, blush2(skin), .2)); E(g, -6.7, -41.8, 2.5, 3.1, skin); E(g, -6.4, -41.6, 1.3, 1.8, sk); E(g, -6.1, -41.2, .7, 1, blend(skin, blush2(skin), .24)) }
  const gl = byId('glasses', L.glasses); if (gl.t) paintGlasses(g, gl); if (hat.t) { g.save(); g.lineCap = g.lineJoin = 'round'; paintHat(g, hat, hc, skin, cov ? 0 : H.big || 0); g.restore() }
  });
}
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
const lookKey = L => L._k ??= [L.skin, L.hair, L.hairc, L.shirt, L.pants, L.shoes, L.hat, L.glasses, L.back].join('|');
const newLook = (L, o) => { const n = { ...L, ...o }; delete n._k; return n };
const upperS = (L, k = 4) => outlined('u' + lookKey(L) + k, 84, 92, k, g => { g.translate(42, 86); paintUpper(g, L) }), legS = (L, k = 4) => outlined('l' + [L.skin, L.pants, L.shoes] + k, 24, 24, k, g => { g.translate(9, 6); paintLeg(g, L) });
const EPOSE = {
  wave: t => ({ r: [18 + Math.sin(t * 11) * 3, -45] }), hop: t => ({ y: -Math.abs(Math.sin(t * 6)) * 15, l: [-15, -37 - Math.sin(t * 6) * 4], r: [17.5, -38 - Math.sin(t * 6) * 4], legs: Math.abs(Math.sin(t * 6)) * .5 }),
  spin: t => ({ sx: Math.cos(t * 7), l: [-15, -24], r: [16, -25], y: -Math.abs(Math.sin(t * 7)) * 3 }), bow: t => ({ rot: Math.max(0, Math.sin(t * 2.4)) * .7, l: [2, -19], r: [10, -17] }), flex: t => { const q = Math.sin(t * 5) * 1.6; return { l: [-14.6, -40 + q], r: [17.4, -41 - q], bend: 1 } },
  boogie: t => ({ rot: Math.sin(t * 7) * .1, y: -Math.abs(Math.sin(t * 7)) * 4, l: [-9 + Math.sin(t * 7) * 5, -25 + Math.cos(t * 7) * 8], r: [15 + Math.sin(t * 7) * 3, -28 - Math.cos(t * 7) * 9], legs: Math.sin(t * 7) * .42 }), windmill: t => ({ l: [-6 + Math.cos(t * 9) * 12, -27 + Math.sin(t * 9) * 12], r: [9 + Math.cos(t * 9 + 3.1) * 12, -28 + Math.sin(t * 9 + 3.1) * 12] }),
  robot: t => { const q = Math.floor(t * 3) % 4; return { l: [[-14, -17], [-14, -28], [-14, -39], [-14, -28]][q], r: [[17, -28], [16.6, -40], [17, -28], [14.6, -17]][q], rot: [0, .05, 0, -.05][q], bend: 1 } }, float: t => ({ y: -14 - Math.sin(t * 2) * 5, rot: 1.12 + Math.sin(t * 1.7) * .1, l: [-16 + Math.sin(t * 23) * .8, -39 + Math.sin(t * 19) * 2.2], r: [18 + Math.sin(t * 21) * .8, -38 - Math.sin(t * 17) * 2.2], legs: .32 + Math.sin(t * 9) * .16 }), hang: t => ({ rot: Math.sin(t * 1.7) * .08, l: [-12, -58], r: [14, -58], legs: Math.sin(t * 2.2) * .2 })
};
// how big each gun is in the hands, and where the front hand holds it. Every gun fits between the back shoulder and an outstretched arm.
const HELD = [.7, .68, .62, .62, .56, .6, .66, .68, .58, .62], HOLD2 = [7, 13, 24, 21, 21, 20, 17, 3, 22, 21], GRIP = 7;
const heldSize = w => HELD[w] ?? .86, muzzleAt = w => GRIP + GUNS[w].len * heldSize(w);
// how big people stand in the world, and how high above the ground they carry a gun. Shots, names, shields and hits all go by it
const PS = .88, GUNY = 16 * PS, inSize = (g, x, y, f) => { g.save(); g.translate(x, y); g.scale(PS, PS); g.translate(-x, -y); f(); g.restore() };
// changing weapons: the old one goes down to the hip, the new one swings up and settles (0 to 1, back to 0 when it is ready)
const swapDip = k => k === undefined || k >= 1 ? 0 : k < .38 ? smooth(k / .38) : (1 - smooth(clamp((k - .38) / .5, 0, 1))) - Math.sin(clamp((k - .7) / .3, 0, 1) * Math.PI) * .1;
// legs move with the ground actually covered: steady steps, easing in and out
function stride(p, v, dt, back) { const to = v > 12 ? clamp(v / 165, .5, 1) : 0; p.gait = lerp(p.gait || 0, to, 1 - Math.exp(-(to ? 13 : 10) * dt)); if (p.gait < .01) p.gait = 0; p.ph = (p.ph || 0) + (Math.min(v, 260) * .0555 + (to ? 2.6 : p.gait * 5)) * dt * (back ? -1 : 1); const c = Math.cos(p.a), f = p.fc && Math.abs(c) < .14 ? p.fc : c < 0 ? -1 : 1; if (f !== p.fc) { p.fc = f; p.turn = 0 } p.turn = Math.min(1, (p.turn ?? 1) + dt / .12) }
const smooth = k => k * k * (3 - 2 * k);
// thigh and shin turn separately so the knee bends. kn is the bend, th the swing of the whole leg.
function drawLeg(g, ls, res, L, hx, hy, th, sn) {
  const cl = byId('pants', L.pants), s = byId('shoes', L.shoes), c = s.t === 'welly' ? s.a : cl.t === 'short' ? SKINS[L.skin] : cl.a, K = 6.2; g.save(); g.translate(hx, hy); g.rotate(-th); if (Math.abs(th - sn) > .12) E(g, 0, K, 2.7, 2.7, c); g.drawImage(ls, 0, 0, ls.width, ls.height * 13 / 24, -9, -6, 24, 13); g.translate(0, K); g.rotate(th - sn); g.drawImage(ls, 0, ls.height * 11.2 / 24, ls.width, ls.height * 12.8 / 24, -9, -1, 24, 12.8); g.restore();
}
// o: gait (0 to 1), ph (step clock), turn, pads, gun (index, -1 bat, null empty hands), tier, wrap, roll, rd, slip, out, swing, kick, rel, drink, flash, emote, res
// the jump roll as key poses: [moment 0 to 1, value]. a: body turn in degrees, h: middle of the body above the ground, gun: how far it swings back
const ROLL = {
  a: [[0, 0], [.1, 52], [.22, 80], [.36, 100], [.46, 142], [.58, 240], [.7, 336], [.78, 360], [1, 360]], h: [[0, 27], [.1, 37], [.22, 44], [.34, 43], [.45, 36], [.56, 27], [.64, 22], [.74, 21], [.84, 24], [1, 27]],
  glide: [[0, 0], [.1, .8], [.22, 1], [.34, 1], [.48, .2], [.55, 0], [1, 0]], tuck: [[0, 0], [.36, 0], [.48, .6], [.57, 1], [.68, .7], [.78, .08], [.86, 0], [1, 0]], sq: [[0, .06], [.05, .1], [.11, -.03], [.25, 0], [.5, 0], [.58, .07], [.7, .1], [.8, .09], [.9, .03], [1, 0]]
};
// Falling over, as key poses in the same way. Back: the feet shoot out on a banana, the body lands flat, lies there for a moment and sits back up. Front: shot down, onto the hands.
// a and h as above; lf ln: far and near thigh, kf kn: bend of the knees; nx ny fx fy: near and far hand; sq: squash on landing
const SLIP = 1.4, FALLB = {
  a: [[0, 0], [.07, -16], [.17, -74], [.25, -98], [.31, -84], [.37, -91], [.7, -91], [.8, -62], [.9, -14], [1, 0]], h: [[0, 27], [.08, 33], [.16, 31], [.25, 8], [.31, 13.5], [.37, 8.6], [.7, 8.6], [.8, 14], [.9, 22], [1, 27]], sq: [[0, 0], [.2, 0], [.26, .2], [.32, -.04], [.38, .03], [.44, 0], [.86, 0], [.92, .06], [1, 0]],
  lf: [[0, 0], [.07, .7], [.17, 1.25], [.25, 1.5], [.34, .5], [.44, .1], [.68, .1], [.8, 1.25], [.9, .5], [1, 0]], ln: [[0, 0], [.07, 1.1], [.17, 1.75], [.25, 1.1], [.34, .2], [.44, -.04], [.68, -.04], [.8, 1.5], [.9, .2], [1, 0]], kf: [[0, 0], [.17, .1], [.25, .9], [.4, .1], [.68, .1], [.8, 1.5], [.9, .7], [1, 0]], kn: [[0, 0], [.17, .3], [.25, .5], [.4, .05], [.68, .05], [.8, 1.8], [.9, .4], [1, 0]],
  nx: [[0, -3.4], [.07, -13], [.17, -12], [.25, -9], [.36, -8], [.7, -8], [.8, -12], [.9, -9], [1, -3.4]], ny: [[0, -14.4], [.07, -38], [.17, -44], [.25, -40], [.36, -41], [.7, -41], [.8, -16], [.9, -14], [1, -14.4]], fx: [[0, 9.6], [.07, 15], [.17, 15], [.25, 14], [.36, 8], [.7, 8], [.8, 13], [.9, 11], [1, 9.6]], fy: [[0, -15.4], [.07, -37], [.17, -42], [.25, -34], [.36, -16], [.7, -16], [.8, -20], [.9, -16], [1, -15.4]]
}, FALLF = {
  a: [[0, 0], [.2, 12], [.6, 66], [.75, 84], [.88, 74], [1, 76]], h: [[0, 27], [.2, 24], [.6, 15], [.75, 8], [.88, 11], [1, 9]], sq: [[0, 0], [.62, 0], [.77, .16], [.9, 0], [1, 0]], lf: [[0, 0], [.3, .9], [.7, .3], [1, -.05]], ln: [[0, 0], [.3, .5], [.7, 0], [1, -.1]], kf: [[0, 0], [.3, 1.7], [.7, 1], [1, .2]], kn: [[0, 0], [.3, 1.3], [.7, 1.1], [1, .2]],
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
  const n = 30, d = a1 - a0, arc = (r0, r1, k0, k1, w) => { g.beginPath(); for (let i = 0; i <= n; i++) { const k = i / n, q = a0 + d * lerp(k0, k1, k); g.lineTo(Math.cos(q) * r0, Math.sin(q) * r0) } for (let i = n; i >= 0; i--) { const k = i / n, q = a0 + d * lerp(k0, k1, k), r = r1 - w * Math.sin(Math.min(1, k * 1.08) * Math.PI / 2) ** 2; g.lineTo(Math.cos(q) * r, Math.sin(q) * r) } g.fill() };
  g.save(); g.globalAlpha *= al; g.fillStyle = c; arc(R, R, 0, 1, W); g.globalAlpha *= .75; arc(R - W * .62, R - W * .62, .16, .82, W * .24); g.fillStyle = '#ffffff'; arc(R, R, .42, 1, W * .3); g.restore();
}
function drawFolk(g, L, x, y, a, t, o = {}) {
  const res = o.res || 4, sh = byId('shirt', L.shirt), skin = SKINS[L.skin], rolling = o.roll > 0 && !o.out, f0 = o.fc || (Math.cos(a) < 0 ? -1 : 1), mel = (o.gun === -1 || o.gun === undefined) && !o.emote && !o.drink && !(o.slip > 0) && !o.out, hitK = mel && !rolling && o.swing > 0 ? 1 - o.swing : -1, spinK = hitK >= 0 && o.sw?.n === 2 ? swingEase(hitK) : -1, fl = spinK > .22 && spinK < .72 ? -f0 : f0, tum = rolling ? (o.rd || fl) * fl : 1, fk = rolling ? 1 - o.roll : 0, fup = rolling ? Math.max(0, along(ROLL.h, fk) - 27) : 0, em = o.emote ? EPOSE[o.emote](t) : null, lean0 = !em && !o.out && !o.down && !(o.slip > 0) && !o.drink && o.gun !== null && o.gun !== undefined && hitK < 0 ? Math.sin(a) * (Math.sin(a) > 0 ? .42 : .26) * (o.gun === -1 ? .6 : 1) * (rolling ? smooth(clamp((fk - .74) / .26, 0, 1)) : 1) : 0, lx = Math.sin(lean0) * 10, ly = (1 - Math.cos(lean0)) * 10, G = em || rolling ? 0 : o.gait ?? (o.move ? 1 : 0), ph = o.ph ?? t * 13 * (o.rev ? -1 : 1), bob = G * (.4 - Math.cos(ph * 2) * 1.35) + (1 - G) * Math.sin(t * 2.3) * .45, ls = legS(L, res);
  g.save(); g.translate(x, y); if (!o.noShadow && save.gfx.shadow) { g.fillStyle = '#1b1a2e55'; g.beginPath(); g.ellipse(1, .4, (12 - bob * .5) * (1 - fup / 85), (4 - bob * .16) * (1 - fup / 85), 0, 0, TAU); g.fill() }
  if (o.creep && !rolling) g.scale(1.03, .93);
  const long = !['tee', 'open', 'apron', 'overall'].includes(sh.t), slv = sh.p === 'letter' ? sh.b : sh.a, sk = blend(skin, blush(skin), .16), seg = (c, w, x0, y0, mx0, my0, x1, y1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx0, my0, x1, y1); g.stroke() };
  // arms are told apart from the shirt by a soft shadow under them, never by an outline
  const limb = (x0, y0, x1, y1, dark, el = .08) => { const ax = (x0 + x1) / 2 + (y1 - y0) * el, ay = (y0 + y1) / 2 + 1.6, S1 = dark ? shd(slv) : mx(slv, .07), K1 = dark ? sk : skin; const S0 = dark ? S1 : blend(slv, '#2a2140', .05), t0 = dark || el === 0 && Math.abs(x0) > 8 ? 0 : .3, qx = lerp(x0, ax, t0), qy = lerp(y0, ay, t0), rx = lerp(ax, x1, t0), ry = lerp(ay, y1, t0), px = lerp(qx, rx, t0), py = lerp(qy, ry, t0);
    // the ink starts a little way down the arm, so the shoulder grows out of the shirt
    g.lineCap = t0 ? 'butt' : 'round'; const RIM = dark ? OUT : dk5(slv, .5), RIMS = dark ? OUT : dk5(skin, .46); if (edge()) { if (dark) seg(OUT, (long ? 4.8 : 4.2) + 2.1 * edge(), px, py, rx, ry, x1, y1); else seg(long ? RIM : RIMS, (long ? 4.8 : 3.9) + 1.5 * edge(), lerp(x0, ax, .14), lerp(y0, ay, .14), ax, ay, x1, y1); if (!long) { g.strokeStyle = RIM; g.lineWidth = dark ? 7.9 : 7.2; g.beginPath(); g.moveTo(lerp(x0, ax, t0 * .5), lerp(y0, ay, t0 * .5)); g.lineTo(lerp(x0, ax, .74), lerp(y0, ay, .74)); g.stroke() } } g.lineCap = 'round'; if (long) { seg(S0, 4.8, x0, y0, ax, ay, x1, y1); if (!dark) { seg('#ffffff3a', 1.1, x0 - 1.1, y0, ax - 1.1, ay - .6, x1 - .6, y1 - 1.2); const u = lerp(ax, x1, .55), v = lerp(ay, y1, .55); line(g, blend(slv, '#1d1330', .42), .8, [u - 1.6, v - .8], [u + 1, v + .4]); } line(g, blend(slv, '#1d1330', .4), 1, [x1 - 1.9, y1 - .4], [x1 + 1.6, y1 - 1]) } else { seg(K1, 3.9, x0, y0, ax, ay, x1, y1); const mx1 = lerp(x0, ax, .62), my1 = lerp(y0, ay, .62); g.strokeStyle = S0; g.lineWidth = 5.6; g.beginPath(); g.moveTo(x0, y0); g.lineTo(mx1, my1); g.stroke(); g.lineCap = 'butt'; g.lineWidth = 5.9; g.beginPath(); g.moveTo(lerp(x0, ax, .4), lerp(y0, ay, .4)); g.lineTo(lerp(x0, ax, .7), lerp(y0, ay, .7)); g.stroke() } sleeve5(g, sh, long ? u => [(1 - u) ** 2 * x0 + 2 * u * (1 - u) * ax + u * u * x1, (1 - u) ** 2 * y0 + 2 * u * (1 - u) * ay + u * u * y1] : u => [lerp(x0, ax, u * .7), lerp(y0, ay, u * .7)], long ? 4.9 : 5.9, dark) };
  const palm = GLOVES[sh.id] || skin, hand = (hx, hy, r = 3, dark) => { if (edge()) E(g, hx, hy, r + 1.1 * edge(), r + 1.1 * edge(), OUT); E(g, hx, hy, r, r, dark ? dk5(palm, .2) : palm); if (!dark) { E(g, hx + r * .2, hy + r * .5, r * .7, r * .4, dk5(palm, .16)); E(g, hx - r * .3, hy - r * .36, r * .36, r * .26, mx(palm, .3)) } };
  const tipT = o.out ? FALLB : o.down ? o.fall < 1 ? FALLF : null : o.slip > 0 ? FALLB : null, tipK = o.out ? Math.min(.42, (o.fall ?? 1) * .42) : o.down ? o.fall : 1 - clamp(o.slip / SLIP, 0, 1);
  if (tipT) {
    const A = q => along(tipT[q], tipK), sq = A('sq'), wv = Math.sin(t * 26) * (tipT === FALLB && tipK < .24 ? 3 : 0), leg = (x, q, w) => drawLeg(g, ls, res, L, x, -12.4, A(q), A(q) - A(w)), nx = A('nx'), ny = A('ny') + wv, fx = A('fx'), fy = A('fy') - wv; g.scale(fl, 1);
    if (!o.noShadow && save.gfx.shadow) { const k = Math.abs(Math.sin(A('a') * Math.PI / 180)); g.fillStyle = '#1b1a2e3c'; g.beginPath(); g.ellipse(-k * 3, .6, 11 + k * 15, 4 + k * .7, 0, 0, TAU); g.fill() }
    g.save(); g.translate(0, -A('h')); g.rotate(A('a') * Math.PI / 180); g.scale(1 - sq * .8, 1 + sq * .5); g.translate(0, 27);
    if (o.gun !== null && o.gun !== undefined && o.gun > -2 && !o.out) { g.save(); g.translate(nx, ny); g.rotate(tipT === FALLB ? lerp(.1, -1.75, smooth(clamp(Math.min(tipK * 9, (1 - tipK) * 7), 0, 1))) : lerp(.1, -1.35, smooth(clamp(tipK * 1.6, 0, 1)))); const z = o.gun < 0 ? HELD[-1] || .86 : heldSize(o.gun); g.scale(z, z); drawGun(g, o.gun, o.tier || 0, t, 0, o.gun < 0 ? L.melee : o.wrap); g.restore() }
    leg(3.4, 'lf', 'kf'); limb(5, -27.8, fx, fy, true, -.1); hand(fx, fy, 2.8, true); leg(-3.4, 'ln', 'kn'); g.drawImage(upperS(L, res), -42, -86, 84, 92); if (o.pads) g.drawImage(vestS(o.pads), -18, -42, 36, 36);
    limb(-4.4, -27.8, nx, ny, false, ny < -30 ? .05 : -.1); hand(nx, ny, 3); if (o.flash > 0) { g.globalAlpha *= .5; E(g, 0, -24, 14, 20, '#fff'); g.globalAlpha /= .5 } g.restore();
    // seeing stars
    if (tipT === FALLB && !o.out && tipK > .28 && tipK < .8) { const u = Math.min(1, (tipK - .28) * 9, (.8 - tipK) * 9); for (let i = 0; i < 4; i++) { const q = t * 5.2 + i * TAU / 4; g.globalAlpha = u * (Math.sin(q) < 0 ? .55 : 1); spark(g, -25 + Math.cos(q) * 15, -28 + Math.sin(q) * 4.6, 5.4, i % 2 ? '#fff6c8' : '#ffd23f') } g.globalAlpha = 1 } g.restore(); return
  }
  if (o.down && !o.out) {
    // knocked: flat on the front, pulling along on the arms, one leg pushing after the other, head up
    const mv = o.crawl ? 1 : 0, c = Math.sin(ph) * mv, c2 = Math.cos(ph) * mv, br = Math.sin(t * 2.2) * (1 - mv), U = upperS(L, res), K = U.width / 84, lift = Math.abs(c) * 1.5 + br * .5, th = 1.3 - lift * .02; g.scale(fl, 1);
    if (!o.noShadow && save.gfx.shadow) { g.fillStyle = '#1b1a2e3c'; g.beginPath(); g.ellipse(-3, .6, 27, 4.6, 0, 0, TAU); g.fill() }
    const hx = -13 + c * 1.2, hy = -5.6, nk = [hx + Math.sin(th) * 20.6, hy - Math.cos(th) * 20.6 - lift], arm = (s, far) => { const q = mv ? s : .35, x = nk[0] + 11 + q * 7.5, y = -1.8 - (mv ? Math.max(0, far ? -c2 : c2) * 5 : 0); limb(nk[0] + (far ? 3 : -1.5), nk[1] + 4, x, y, far, far ? -.22 : .2); hand(x, y, far ? 2.7 : 3, far) };
    drawLeg(g, ls, res, L, hx + 1.4, hy - .6, -1.36 - c * .3, -1.56 - Math.max(0, c) * .5); arm(-c, true);
    g.save(); g.translate(hx, hy - lift * .3); g.rotate(th); g.translate(0, 12.4); g.drawImage(U, 0, 50 * K, U.width, 42 * K, -42, -36, 84, 42); if (o.pads) g.drawImage(vestS(o.pads), -18, -42, 36, 36); g.restore();
    drawLeg(g, ls, res, L, hx - .6, hy + .6, -1.36 + c * .3, -1.56 - Math.max(0, -c) * .5);
    g.save(); g.translate(nk[0] + 1, nk[1] + .6); g.rotate(.16 + c * .05 - br * .03); g.translate(-1, 32.4); g.drawImage(U, 0, 0, U.width, 55.4 * K, -42, -86, 84, 55.4); g.restore(); arm(c, false); g.restore(); return;
  }
  if (em) { g.translate((em.x || 0) * fl, em.y || 0); if (em.rot) g.rotate(em.rot * fl); if (em.sx) g.scale(Math.abs(em.sx) < .12 ? .12 : em.sx, 1) }
  // Everyone is turned the way they face: the near arm hangs from the back shoulder in front of the shirt, the far arm shows past the chest behind it.
  const free = near => { const s = Math.sin(ph) * (near ? -1 : 1) * G, p = near ? em?.l || [-3.4 + s * 7.4, -14.4 - Math.abs(s) * 2.4 - Math.max(0, s) * 2.6] : em?.r || [9.6 + s * 6.4, -15.4 - Math.abs(s) * 2 - Math.max(0, s) * 2.6], b = em?.bend ? 0 : bob, x0 = near ? -4.4 : 5, up = p[1] < -30; if (em?.bend) { const ex = near ? -13 : 13.6; limb(x0, -27.4, ex, -27.6, !near, 0); limb(ex, -27.6, p[0], p[1], !near, 0) } else limb(x0, -27.8 - b, p[0], p[1] - b, !near, up ? .05 : near ? -.1 - G * .16 : -.14 - G * .1); hand(p[0], p[1] - b, near ? 3 : 2.8, !near) }, busy2 = o.slip > 0 || o.out, armed = !busy2 && !em && o.gun !== null;
  const strike = (gl = 0, tk = 0) => {
    const m = meleeOf(L.melee), eq = swapDip(o.eq), sz = HELD[-1] || .86, aim = Math.atan2(Math.sin(a), Math.cos(a) * f0), lean = Math.sin(ph) * G; g.save(); g.scale(f0, 1);
    if (hitK < 0 || !o.sw) { // carried
      const hx = 9.4 + lean * 1.6 + lx * .8 + gl * 1.5 - eq * 7, hy = -17.4 - bob * .8 + Math.abs(lean) * .8 + ly - gl * 5 - tk * 2 + eq * 2.4, up = -1.12 + eq * 2.5 - gl * .3 - tk * .25 + clamp(aim, -1, 1) * .12 + lean * .1 + Math.sin(t * 2.3) * .025 * (1 - G); g.save(); g.translate(hx, hy); g.rotate(up); g.scale(sz, sz); drawGun(g, -1, 0, t, 0, L.melee); g.restore(); limb(-4.4 + lx * 1.4, -27.8 - bob + ly, hx, hy, false, -.16); hand(hx, hy, 3); g.restore(); return }
    const [a0, a1] = swingArc(o.sw, aim), e = swingEase(hitK), q = lerp(a0, a1, e), big = o.sw.n === 2, reach = big ? 15 : 13, py = -23 - bob, hx = Math.cos(q) * reach + 1, hy = Math.sin(q) * reach + py, fade = hitK < .5 ? 1 : Math.max(0, 1 - (hitK - .5) / .46);
    if (e > .05) { g.save(); g.translate(1, py); crescent(g, a0 + (a1 - a0) * (big ? .12 : 0) * e, q, big ? 60 : 50, big ? 17 : 14, m.glow ? mx(m.glow, .45) : '#fff4dc', fade * .88); g.restore() }
    g.save(); g.translate(hx, hy); g.rotate(q); if (Math.cos(q) < 0) g.scale(1, -1); g.scale(sz, sz); drawGun(g, -1, 0, t, 0, L.melee); g.restore(); limb(fl === f0 ? -4.4 : 3, -27.8 - bob, hx, hy, false, 0); hand(hx, hy, 3); g.restore();
  };
  const arms = () => {
    if (busy2) return; if (!armed) { free(true); return } g.save(); g.translate(G * 1.4 * fl + lx * fl, ly - 21 - bob * .82 + Math.sin(ph * 2 + .9) * .35 * G);
    if (o.drink) { limb(5 * fl, -6.6, 11 * fl, -2, true); g.save(); g.translate(10 * fl, -6); g.rotate(Math.sin(t * 7) * .3); g.drawImage(itemSprite({ k: 'tea', n: 20 }), -12, -16, 26, 26); g.restore(); limb(-4.6 * fl, -6.6, 8 * fl, 0); hand(8.6 * fl, Math.sin(t * 7) * 1.2); g.restore(); return }
    const w = o.gun ?? -1; if (mel) { g.restore(); return strike() } const eq = swapDip(o.eq), dip = o.rel > 0 ? Math.sin(o.rel * Math.PI) * .62 * fl : eq ? eq * (1.25 - Math.sin(a) * .9) * fl : 0, sway = Math.sin(ph) * .035 * G * fl; if (eq) g.translate(-3.4 * eq * fl, 4.6 * eq); g.rotate(a + dip + sway); g.scale(1, fl); const sz = heldSize(w), kx = GRIP - (o.kick || 0) * .6, two = w > 0 && w !== 7, q = o.rel > 0 ? Math.sin(o.rel * Math.PI) : 0, h2 = HOLD2[w] * sz + kx - q * 6, h2y = 3 + q * 6;
    if (two) limb(1, -5.4, h2, h2y, true, .12); g.save(); g.translate(kx, 1); g.scale(sz, sz); drawGun(g, w, o.tier || 0, t, o.kick || 0, w < -1 ? o.thr : w < 0 ? L.melee : o.wrap); g.restore(); if (two) hand(h2, h2y, 2.6, true); limb(-5, -3, kx - 1.4, 5.4, false, -.12); hand(kx - 1.6, 5.8, 2.9); if (w === 7 || w === 0) hand(kx + .8, 6.4, 2.4, true); g.restore();
  };
  if (rolling) {
    // the jump roll: spring off, glide flat, tip over the shoulders and up on both feet. Only the body tumbles.
    // A bat, sword or axe goes round with the body, gripped in the near hand.
    // A gun stays out in front in both hands the whole way round, pointing where you aim, so nothing has to swing back before the next shot.
    const A = q => along(ROLL[q], fk), turn = A('a') * Math.PI / 180 * tum, tk = tum < 0 ? Math.max(A('tuck'), smooth(clamp(fk * 5, 0, 1)) * smooth(clamp((.76 - fk) * 6, 0, 1)) * .8) : A('tuck'), gl = A('glide') * (tum < 0 ? .15 : 1), sq = A('sq'), up = A('h') - sq * 26 + (tum < 0 ? Math.sin(clamp((fk - .42) / .34, 0, 1) * Math.PI) * 17 : 0), far = o.gun === null || o.gun === 0 || o.gun === 7 || mel || o.gun < -1;
    g.save(); g.scale(fl, 1); g.translate(0, -up); g.rotate(turn); g.scale(1 + sq * .8 - gl * .03 + tk * .05, 1 - sq + gl * .05 - tk * .1); g.translate(0, 27);
    const hip = -12.4 + tk * 1.2, bend = () => { g.translate(0, -14); g.rotate(tk * .5 - gl * .06); g.scale(1, 1 - tk * .06); g.translate(0, 14) };
    drawLeg(g, ls, res, L, 3.4 - tk, hip, gl * .3 + tk * 1.5, tk * .25 - gl * .5); if (far) { g.save(); bend(); limb(5, -27.8, lerp(9.6, 11, tk), lerp(-15.4, -22, tk), true, -.12); g.restore() }
    const nearLeg = () => drawLeg(g, ls, res, L, lerp(-3.4, .6, tk), hip, tk * 1.3 - gl * .16, tk * .05 - gl * .62);
    if (tk < .35) nearLeg(); g.save(); bend(); g.drawImage(upperS(L, res), -42, -86, 84, 92); if (o.pads) g.drawImage(vestS(o.pads), -18, -42, 36, 36); g.restore(); if (tk >= .35) nearLeg(); if (mel) { g.save(); bend(); g.scale(f0, 1); strike(gl, tk); g.restore() } if (o.flash > 0) { g.globalAlpha *= .5; E(g, 0, -24, 14, 20, '#fff'); g.globalAlpha /= .5 } g.restore();
    if (o.gun !== null && !mel) { g.save(); g.translate(0, 27 - up); arms(); g.restore() } g.restore(); return;
  }
  if (hitK >= 0) { const k = Math.sin(Math.min(1, hitK * 1.5) * Math.PI); if (spinK >= 0) g.translate(0, -k * 5); g.translate(0, -8); g.rotate(k * (o.sw?.n === 1 ? -.1 : .13) * f0); g.translate(0, 8) }
  // turning is instant, like flipping a coin on its face: never squeezed sideways, only a small bounce
  const tb = o.turn === undefined || o.turn >= 1 ? 0 : Math.sin(o.turn * Math.PI) * .035; g.save(); g.scale(fl * (1 + tb), 1 - tb); if ((!armed || mel) && !busy2) free(false);
  // each foot pushes back along the ground, then lifts and swings through; the knee follows from where the foot is
  const lg = em?.legs || 0, step1 = (hx, u, r) => { if (!G) return drawLeg(g, ls, res, L, hx, -12.4 - Math.min(0, bob), -r, -r); const fx = Math.cos(u) * 7.6 * G, lift = Math.max(0, -Math.sin(u)) ** 1.2 * 6.2 * G, hy = 12.4 + bob * .8, ty = hy - lift, d = Math.min(12.36, Math.hypot(fx, ty)), b = Math.atan2(fx, ty), k = Math.acos(clamp(d / 12.4, 0, 1)); drawLeg(g, ls, res, L, hx, -hy, b + k, b - k) };
  step1(3.6 - G * 1.3, ph + Math.PI, lg); step1(-3.6 + G * 1.9, ph, -lg);
  if (G) { g.translate(0, -12); g.rotate((.075 + Math.sin(ph * 2 + .6) * .018) * G * (o.rev ? -.35 : 1)); g.scale(1 - Math.cos(ph * 2) * -.012 * G, 1 + Math.cos(ph * 2 + .5) * -.016 * G); g.translate(0, 12) } if (lean0) { g.translate(0, -12); g.rotate(lean0); g.translate(0, 12) } g.drawImage(upperS(L, res), -42, -86 - bob, 84, 92); if (o.pads) g.drawImage(vestS(o.pads), -18, -42 - bob, 36, 36);
  if ((o.out || (t * .31 + L.skin * .13) % 1 > .97) && !byId('glasses', L.glasses).t) { g.save(); g.translate(0, -bob); headed(g, () => { for (const [q] of EYES) { E(g, q, -43, 2.3, 3.4, skin); line(g, '#20242e', 1.2, [q - 1.6, -42.6], [q, -42], [q + 1.6, -42.6]) } }); g.restore() }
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
