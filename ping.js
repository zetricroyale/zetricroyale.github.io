// Pings: point at something and your team sees it. A short press marks what the cursor is on: a place, somebody from another team, a weapon, an airdrop, a cart.
// Press twice for danger. Hold for the wheel: ask for ammo, juice or armor, call for help, or say that you are on your way. Press on a marker of a teammate to answer it, on your own to take it back.
const PNG9 = { list: [], down: null, last: { t: -9 }, when: [], got: new Map(), tip: false };
const PINGS = [ // name on the wheel, what the team reads, color (null: the color of the player), seconds, follows the player
  ['Go here', 'Go here', null, 14], ['Enemy', 'Enemy here', '#ff5a4f', 7], ['Danger', 'Watch out', '#ff9a2e', 9], ['Loot', '', '#c9c3d6', 13], ['Airdrop', 'Airdrop', '#e0793a', 13], ['Cart', 'Cart', '#ff8a5a', 12],
  ['Need ammo', 'I need ammo', '#f2c25a', 7, 1], ['Need juice', 'I need juice', '#ff6f6a', 7, 1], ['Need armor', 'I need armor', '#5aa9ff', 7, 1], ['Help', 'Help me', '#ff5a4f', 8, 1], ['On my way', 'On my way', '#5fd07a', 5, 1], ['Cover', 'Stay together', '#8fd0ff', 6, 1]];
const PWHEEL = [0, 1, 9, 6, 7, 8, 11, 10], pingSeen = () => { const w = PMQ.wat ? watch : me; return w ? PNG9.list.filter(m => m.o === w || ally(m.o, w)) : [] }, pingCol = m => m.c || TEAMC[m.o.mate] || '#ffd93b';
const lootName = it => it.k === 'gun' ? `${TIERS[it.r].n} ${GUNS[it.w].n}` : it.k === 'ammo' ? AMMO[it.a].n : it.k === 'tea' ? 'Juice' : it.k === 'pad' ? `Level ${it.n} vest` : it.k === 'patch' ? 'Armor plates' : THRN[it.k] || 'Loot', lootCol = it => it.k === 'gun' ? TIERS[it.r].c : it.k === 'ammo' ? AMMO[it.a].c : it.k === 'pad' ? ['#57a8ff', '#c07bff', '#ffb52e'][clamp(it.n, 1, 3) - 1] : it.k === 'tea' ? '#ff6f6a' : '#8fd0ff';

// ---- a marker appears ----
function pingAdd(o, k, x, y, it, quiet) {
  const D = PINGS[k]; if (!D || !o) return null; const L = PNG9.list, m = { o, k, x, y, it: it || null, t0: time, end: time + D[3], s: it ? lootName(it) : k === 0 && o.fly ? 'Land here' : D[1], c: it ? lootCol(it) : D[2], fol: !!D[4] }; if (k === 2) PNG9.list = L.filter(q => !(q.o === o && time - q.t0 < .8)); else if (k === 0 || D[4]) PNG9.list = L.filter(q => !(q.o === o && (q.k === k || D[4] && q.fol))); const mine = PNG9.list.filter(q => q.o === o); if (mine.length > 2) PNG9.list.splice(PNG9.list.indexOf(mine[0]), 1); PNG9.list.push(m);
  const seen = o === me || ally(o, PMQ.wat ? watch : me); if (!seen || quiet) return m; snd(k === 1 || k === 2 || k === 9 ? 'swap' : 'wear', o === me ? .45 : .6, { r: k === 1 || k === 9 ? 1.25 : k === 2 ? .8 : 1.1 }); if (k === 2) snd('swap', .5, { r: 1.05, at: .09 });
  if (o !== me && !o.bot) chatPutIn({ uid: o.net?.uid, peer: o.net?.peer, n: chatText(o.name) || 'Player', r: '', s: D[4] ? m.s : k === 3 ? `marked ${m.s}` : m.s, mode: 2 }); return m
}
function pingSend(k, x, y, it, far) {
  if (!me || me.out || PMQ.wat || state !== 'play') return; const t = time; PNG9.when = PNG9.when.filter(q => t - q < 6); if (PNG9.when.length > 5) return say('Slow down a little', 1.4); PNG9.when.push(t); pingAdd(me, k, x, y, it); pingBots(me, k, x, y, it);
  if (PMQ.on) ev('I' + c1(idOf(me)) + c1(k) + en(x, S, 3) + en(y, S, 3) + (it ? c1(KINDS.indexOf(it.k)) + c1(it.k === 'gun' ? it.w : it.k === 'ammo' ? AMK.indexOf(it.a) : it.n || 1) + c1(it.r || 0) + (it.nid || '') : ''), true)
}
// what a teammate's page tells
{ const f = act2; act2 = (from, k, s) => {
  if (k === 'X') { const p = P[d1(s[0])]; if (p && ownerOf(d1(s[0])) === from) PNG9.list = PNG9.list.filter(m => m.o !== p || Math.hypot(m.x - de(s.slice(1, 4), S), m.y - de(s.slice(4, 7), S)) > 40); return } if (k !== 'I') return f(from, k, s);
  const i = d1(s[0]), p = P[i], kd = d1(s[1]); if (!p || p.out || ownerOf(i) !== from || !PINGS[kd]) return; const R = (PNG9.got.get(p) || []).filter(t => time - t < 6); R.push(time); PNG9.got.set(p, R); if (R.length > 7) return; const x = de(s.slice(2, 5), S), y = de(s.slice(5, 8), S); let it = null;
  if (kd === 3) { const K = KINDS[d1(s[8])], v = d1(s[9]), nid = s.slice(11); it = items.find(q => q.nid === nid && nid); if (!it) { if (!K || K === 'gun' && !GUNS[v] || K === 'ammo' && !AMK[v]) return; it = { k: K, w: v, r: d1(s[10]) % 4, a: AMK[v], n: K === 'pad' ? clamp(v, 1, 3) : v, x, y, lost: true } } } pingAdd(p, kd, x, y, it); if (PMQ.host) pingBots(p, kd, x, y, it)
} }
// ---- computer teammates listen too ----
function pingBots(o, k, x, y, it) {
  const B9 = P.filter(p => p.bot && !p.far && !p.out && !p.down && ally(p, o)).sort((a, b) => dist(a, o) - dist(b, o)); if (!B9.length) return; if (k === 0 || k === 4 || k === 5) return B9.forEach((p, i) => { if (p.fly === 2) { p.dropAt = { x: clamp(x + i * 70 - 60, 80, S - 80), y: clamp(y + 50, 80, S - 80) }; return } const a = i * 2.1 + .6; p.goP = { x: clamp(x + Math.cos(a) * 46, 60, S - 60), y: clamp(y + Math.sin(a) * 40, 60, S - 60), t: time + 16, stay: 4 } });
  if (k === 1 || k === 2) return B9.forEach(p => { if (dist(p, { x, y }) < 1400) { p.last = { x, y }; p.lastT = time; p.calmT = 0; p.a = Math.atan2(y - p.y, x - p.x) } }); if (k === 3 && it && !it.lost) { const p = B9.find(p => dist(p, it) < 1500 && (it.k === 'gun' ? !p.guns[0] || !p.guns[1] : wants(p, it))); if (p) { p.want = it; p.goP = { x: it.x, y: it.y, t: time + 14, stay: 0 } } return }
  if (k === 9 || k === 11) return B9.forEach(p => p.goP = { o, t: time + 12, stay: 5 });
  // whoever has enough of it brings you some
  const have = { 6: p => { const u = gunOf(o) || o.guns[0] || o.guns[1], a = u ? GUNS[u.w].a : 'light'; return p.ammo[a] > 8 ? { k: 'ammo', a, n: Math.min(60, Math.ceil(p.ammo[a] / 2)) } : null }, 7: p => p.tea > 15 ? { k: 'tea', n: 20 } : null, 8: p => p.patch > 0 ? { k: 'patch', n: 1 } : null }[k], p = have && B9.find(q => dist(q, o) < 1800 && have(q)); if (p) p.goP = { o, t: time + 16, stay: 0, give: () => { const g9 = have(p); if (!g9) return; if (g9.k === 'ammo') p.ammo[g9.a] -= g9.n; else p[g9.k] -= g9.n; popFrom = { x: p.x, y: p.y }; const q = freeNear(lerp(p.x, o.x, .6), lerp(p.y, o.y, .6), 22); drop(q.x, q.y, g9); popFrom = null; snd('toss', .5 * vol(p), { p }) } }
}
// where a bot should walk because of a ping, or nothing
function pingWay(p) { const q = p.goP; if (!q) return null; if (time > q.t || q.o?.out) return p.goP = null; const x = q.o ? q.o.x : q.x, y = q.o ? q.o.y : q.y, d = Math.hypot(p.x - x, p.y - y), near = q.o ? 84 : 44; if (d < near) { if (q.give) { q.give(); return p.goP = null } if (!q.at) { q.at = time; q.t = time + (q.stay || .2) } return { x: p.x, y: p.y, hold: true } } return { x, y } }

// ---- what the cursor is on ----
function pingSpot() {
  const c = farCur(); if (!$('full').hidden) { const r = $('fullc').getBoundingClientRect(), x = (c.x - r.left) / r.width, y = (c.y - r.top) / r.height; if (x >= 0 && y >= 0 && x <= 1 && y <= 1) return { x: x * S, y: y * S, map: true, near: S / r.width * 16 } } const r = $('mini').getBoundingClientRect(); if (c.x > r.left && c.x < r.right && c.y > r.top && c.y < r.bottom) { const R = me.fly ? 1900 : me.cart ? 860 : 640, k = R * 2 / r.width; return { x: clamp(me.x + (c.x - r.left - r.width / 2) * k, 40, S - 40), y: clamp(me.y + (c.y - r.top - r.height / 2) * k, 40, S - 40), map: true, near: k * 12 } }
  return { x: clamp(view.x + (c.x - cv.clientWidth / 2) / view.z, 20, S - 20), y: clamp(view.y + (c.y - cv.clientHeight / 2) / view.z, 20, S - 20), near: 34 / view.z }
}
function pingTap(q) {
  const at = (x, y, r) => Math.hypot(x - q.x, y - q.y) < r, M = pingSeen().filter(m => !m.fol).map(m => [Math.hypot(m.x - q.x, m.y - q.y - (q.map ? 0 : 20)), m]).filter(([d]) => d < q.near * 1.15).sort((a, b) => a[0] - b[0])[0]?.[1];
  if (M && M.o === me && time - M.t0 > .5) { PNG9.list = PNG9.list.filter(m => m !== M); if (PMQ.on) ev('X' + c1(idOf(me)) + en(M.x, S, 3) + en(M.y, S, 3), true); return } if (M && M.o !== me) return pingSend(10, me.x, me.y); if (q.map || me.fly) return pingSend(0, q.x, q.y);
  const foe = nearest(P, { x: q.x, y: q.y + 24 }, 46, p => !p.out && !p.fly && !ally(p, me) && sees(me, p, 2200)); if (foe) return pingSend(1, foe.x, foe.y); const d = drops.find(d => !d.open && at(d.x, d.y, 60)); if (d) return pingSend(4, d.x, d.y); const it = nearest(items, { x: q.x, y: q.y }, 36, i => clear(me, i)); if (it) return pingSend(3, it.x, it.y, it); const c = carts.find(c => !c.rider && at(c.x, c.y, 48)); if (c) return pingSend(5, c.x, c.y); pingSend(0, q.x, q.y)
}
// ---- pressing, holding, letting go ----
function pingDown(src = 'key') { if (state !== 'play' || !me || me.out || PMQ.wat || PNG9.down) return; const c = farCur(); PNG9.down = { t: performance.now(), q: pingSpot(), x: c.x, y: c.y, src, w: false, i: -1 } }
function pingUp() {
  const d = PNG9.down; if (!d) return; PNG9.down = null; if (state !== 'play' || !me || me.out) return; if (d.w) { const k = PWHEEL[d.i]; if (k === undefined) return; return PINGS[k][4] ? pingSend(k, me.x, me.y) : pingSend(k, d.q.x, d.q.y) }
  const L = PNG9.last, near = Math.hypot(d.x - L.x, d.y - L.y) < 40; if (d.t - L.t < 340 && near) { PNG9.last = { t: -9 }; PNG9.when.pop(); return pingSend(2, d.q.x, d.q.y) } PNG9.last = { t: d.t, x: d.x, y: d.y }; pingTap(d.q)
}
{ const f = act; act = a => a === 'ping' ? pingDown(padOn ? 'pad' : 'key') : f(a) }
addEventListener('keyup', e => { if (PNG9.down?.src === 'key' && actOf(e.code) === 'ping') pingUp() }); addEventListener('mouseup', e => { if (PNG9.down?.src === 'key' && e.button && actOf('Mouse' + e.button) === 'ping') pingUp() }); addEventListener('blur', () => PNG9.down = null);
{ const b = document.querySelector('[data-act=ping]'); for (const k of ['pointerup', 'pointercancel']) b?.addEventListener(k, () => pingUp()) }
// every frame: the wheel opens after a moment, and old markers go
function pingStep() {
  const d = PNG9.down, c = d && farCur(); if (d) { if (state !== 'play' || me?.out) PNG9.down = null; else { if (d.src === 'pad' && padOn && !padWas[padOf('ping')]) return pingUp(); if (!d.w && performance.now() - d.t > 260) { d.w = true; snd('click', .4) } if (d.w) { let u = c.x - d.x, v = c.y - d.y, far = Math.hypot(u, v) > 26; if (padOn) { u = touch.ax; v = touch.ay; far = Math.hypot(u, v) > .4 } const i = far ? ((Math.round((Math.atan2(v, u) + Math.PI / 2) / (TAU / 8)) % 8) + 8) % 8 : -1; if (i !== d.i) { d.i = i; if (i >= 0) snd('click', .25) } } } }
  if (PNG9.list.length) PNG9.list = PNG9.list.filter(m => time < m.end && !m.o.out && time >= m.t0 - .1 && !(m.it && !m.it.lost && !items.includes(m.it)) && !(m.k === 4 && !drops.some(q => !q.open && Math.hypot(q.x - m.x, q.y - m.y) < 70)))
}

// ---- pictures ----
const pingPic = new WeakMap(); function pingArt(it) { let c = pingPic.get(it); if (!c) { c = document.createElement('canvas'); c.width = c.height = 72; if (it.k === 'gun') iconGun(c, it.w, it.r); else iconItem(c, it); pingPic.set(it, c) } return c }
const PGLY = {
  0: g => { Poly(g, [[-1.4, -8], [1.4, -8], [1.4, 2], [6, 2], [0, 9], [-6, 2], [-1.4, 2]], '#fff') }, 1: g => { g.strokeStyle = '#fff'; g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 5.4, 0, TAU); for (let i = 0; i < 4; i++) { const a = i * 1.5708; g.moveTo(Math.cos(a) * 3.6, Math.sin(a) * 3.6); g.lineTo(Math.cos(a) * 8.6, Math.sin(a) * 8.6) } g.stroke() }, 2: g => { B(g, -1.8, -8.5, 3.6, 10.5, 1.6, '#fff'); E(g, 0, 6.2, 2.2, 2.2, '#fff') }, 4: g => dropIcon(g, 0, 0, .78, 0), 5: g => { E(g, 0, 0, 7.4, 7.4, '#2b2733'); E(g, 0, 0, 4, 4, '#fff'); E(g, 0, 0, 1.6, 1.6, '#2b2733') },
  6: g => { for (const x of [-4.6, 0, 4.6]) { B(g, x - 1.6, -3, 3.2, 9.4, .8, '#fff'); flat(g, '#fff', q => { q.moveTo(x - 1.6, -3.4); q.quadraticCurveTo(x, -10, x + 1.6, -3.4) }) } }, 7: g => { B(g, -1.9, -8.4, 3.8, 4, .8, '#fff'); flat(g, '#fff', q => { q.moveTo(-1.9, -4.6); q.quadraticCurveTo(-5.4, -2.6, -5.4, .6); q.lineTo(-5.4, 7.6); q.lineTo(5.4, 7.6); q.lineTo(5.4, .6); q.quadraticCurveTo(5.4, -2.6, 1.9, -4.6) }) }, 8: g => flat(g, '#fff', q => { q.moveTo(0, -8.6); q.lineTo(7.4, -5.6); q.quadraticCurveTo(7.4, 4, 0, 8.8); q.quadraticCurveTo(-7.4, 4, -7.4, -5.6) }), 9: g => { B(g, -2.2, -8, 4.4, 16, 1, '#fff'); B(g, -8, -2.2, 16, 4.4, 1, '#fff') }, 10: g => { g.strokeStyle = '#fff'; g.lineWidth = 3.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(-7, 0); g.lineTo(-2, 5.4); g.lineTo(7.4, -5.4); g.stroke() }, 11: g => { for (const [x, r] of [[-4.2, 3], [4.2, 3]]) { E(g, x, -4, r, r, '#fff'); flat(g, '#fff', q => { q.moveTo(x - 4, 7); q.quadraticCurveTo(x - 4, .2, x, .2); q.quadraticCurveTo(x + 4, .2, x + 4, 7) }) } }
};
function pingGlyph(g, m, r) { const c = pingCol(m); E(g, 0, 0, r + 2.6, r + 2.6, '#17151f'); E(g, 0, 0, r, r, m.it ? '#2a2050' : c); if (m.it) { g.strokeStyle = c; g.lineWidth = 2.2; g.beginPath(); g.arc(0, 0, r - 1.2, 0, TAU); g.stroke(); g.drawImage(pingArt(m.it), -r * .88, -r * .88, r * 1.76, r * 1.76) } else { g.save(); const k = r / 15; g.scale(k, k); PGLY[m.k]?.(g); g.restore() } }
const pingDot = (g, x, y, m, s) => { g.save(); g.translate(x, y); g.scale(s, s); pingGlyph(g, m, 11.5); g.restore() };
// over everything else, in screen pixels: on the spot itself, or at the edge with an arrow if it is out of sight
function pingDraw(g, w, h) {
  const z = view.z, L = pingSeen(), eye = PMQ.wat || me.out ? watch : me; if (!eye) return; const B9 = 104, R9 = 46, X = x => (x - view.x) * z + w / 2, Y = y => (y - view.y) * z + h / 2, t9 = (s, x, y, px, c) => { g.font = `400 ${px}px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = px * .3; g.strokeStyle = '#17151f'; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y) };
  for (const m of L) {
    if (m.fol) { m.x = m.o.x; m.y = m.o.y - (m.o.fly ? 0 : 74) } const own = m.o === eye, age = time - m.t0, pop = age < .2 ? popIn(age / .2) : 1, al = clamp((m.end - time) * 2.5, 0, 1), sx = X(m.x), sy = Y(m.y), c = pingCol(m), inn = sx > R9 && sx < w - R9 && sy > 60 && sy < h - 22; g.save(); g.globalAlpha = al; const far = Math.round(Math.hypot(m.x - eye.x, m.y - eye.y) / 30);
    if (inn) {
      if (!m.fol) { const q = (time * .8 + (m.t0 % 1)) % 1; g.strokeStyle = c; for (const k of [q, (q + .5) % 1]) { g.globalAlpha = al * (1 - k) * .9; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy, (8 + k * 26) * z, (5 + k * 15) * z, 0, 0, TAU); g.stroke() } g.globalAlpha = al; E(g, sx, sy, 4.2, 3, c) } const y = sy - (m.fol ? 30 : 40) - Math.sin(time * 4 + m.t0) * 3 - (age < .24 ? (1 - age / .24) * 40 : 0); g.translate(sx, y); g.scale(pop, pop); if (!m.fol) { Poly(g, [[-9, 11], [9, 11], [0, 27]], '#17151f'); Poly(g, [[-5.4, 11], [5.4, 11], [0, 21.5]], m.it ? '#2a2050' : c) } pingGlyph(g, m, 15); t9(m.s, 0, -33, 14.5, m.it ? bright(c) : '#ffffff'); t9(own ? `${far} m` : m.fol ? m.o.name : `${m.o.name}, ${far} m`, 0, -20.5 + 0, 11.5, own ? '#e4dcff' : TEAMC[m.o.mate])
    } else { if (own && m.fol) { g.restore(); continue } const cx = w / 2, cy = h / 2, dx = sx - cx, dy = sy - cy, k = Math.min((w / 2 - R9) / (Math.abs(dx) || 1), (dy > 0 ? h / 2 - B9 : h / 2 - 78) / (Math.abs(dy) || 1)), x = cx + dx * k, y = cy + dy * k, a = Math.atan2(dy, dx); g.translate(x, y); g.save(); g.rotate(a); Poly(g, [[15, -9.5], [30, 0], [15, 9.5]], '#17151f'); Poly(g, [[17, -5.4], [26, 0], [17, 5.4]], c); g.restore(); pingGlyph(g, m, 14); t9(`${far} m`, 0, 30, 12.5, '#ffffff') } g.restore()
  }
  const d = PNG9.down; if (d?.w) pingWheel(g, d)
}
function pingWheel(g, d) {
  const R = 112, r0 = 40, k = clamp((performance.now() - d.t - 260) / 120, 0, 1); g.save(); g.translate(d.x, d.y); g.scale(.8 + .2 * k, .8 + .2 * k); g.globalAlpha = k; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2, on = d.i === i, D = PINGS[PWHEEL[i]], c = D[2] || TEAMC[me.mate] || '#ffd93b', e = on ? 8 : 0; g.beginPath(); g.arc(0, 0, R + e, a - TAU / 16 + .025, a + TAU / 16 - .025); g.arc(0, 0, r0, a + TAU / 16 - .05, a - TAU / 16 + .05, true); g.closePath(); g.fillStyle = on ? '#3d2f86f5' : '#1b1448e6'; g.fill(); g.lineWidth = 3; g.strokeStyle = on ? c : '#17151f'; g.stroke(); g.save(); g.translate(Math.cos(a) * 80, Math.sin(a) * 80 - 6); E(g, 0, 0, 14.4, 14.4, '#17151f'); E(g, 0, 0, 12.4, 12.4, c); g.scale(.8, .8); PGLY[PWHEEL[i]](g); g.restore(); g.font = `400 11.5px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(D[0], Math.cos(a) * 80, Math.sin(a) * 80 + 20) }
  E(g, 0, 0, r0 - 5, r0 - 5, '#17151fd0'); g.font = `400 13px 'Lilita One',sans-serif`; g.fillStyle = '#ffe0a8'; g.textAlign = 'center'; g.fillText(d.i < 0 ? 'Ping' : 'Let go', 0, 4.5); g.restore()
}
// a landing spot you pick on the big map in a team is a ping as well
$('fullc').addEventListener('pointerdown', e => { if (e.button || state !== 'play' || !me?.fly || squad < 2) return; setTimeout(() => { if (save.spot && me?.fly) pingSend(0, save.spot.x, save.spot.y) }, 0) });
{ const f = newMatch; newMatch = () => { PNG9.list = []; PNG9.when = []; PNG9.got = new Map(); PNG9.down = null; f() } }
