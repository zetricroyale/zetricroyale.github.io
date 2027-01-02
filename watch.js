// Watching: after you are out you can go through everybody who is still in, and from the lobby you can open the match of any other player and look over their shoulder.
// A watcher builds the same town from the shared number, gets one message from the player who runs the match about everything that changed so far, and from then on hears the same events as the players do. Watchers are not in the match: nobody sees them walk about, they can not write, and they get no coins.
const WAT = { z: 1, done: new Set(), eyes: [], n: 0, me: 0, t: 0, at: -9e9, no: 0, room: null, id: '', got: null, buf: null, ghost: null, over: false, gone: 0, sent: null, a: FULL, aT: -9e9, k: '' };
const WATRE = /^(?:isle-[a-z0-9]{6,14}|pm-[a-z0-9]{5})$/;

// ---- what the others need to know to find your match ----
function watTag() {
  if (!PMQ.on || PMQ.wat || !me || !PMQ.rid || state !== 'play' && state !== 'over' || !PMQ.pub && !clean(hostCfg().ev, 24) || performance.now() - PMQ.began < 3000) return null; const now = performance.now(); if (now - WAT.aT > 11000) { WAT.aT = now; WAT.a = alive } if (teamsLeft() < 2) return null;
  return { r: PMQ.rid, m: PMQ.go.mode, i: P.indexOf(me), a: WAT.a, o: me.out ? 1 : null, e: PMQ.pub ? null : evName(), x: save.nowatch ? 1 : null }
}
// the match a player is in right now, if it can be watched from here
function watOf(p) { const t = p?.presence?.wt; if (!t || p.sameTab || p.presence.v !== VER || typeof t.r !== 'string' || !WATRE.test(t.r) || !MODES[t.m] || t.x && !amStaff()) return null; return { r: t.r, m: t.m, i: amt(t.i, 99), a: amt(t.a, 99), o: !!t.o, e: clean(t.e, 24) } }
const watList = () => { const L = []; for (const p of peersNow()) { const t = watOf(p); if (t) L.push({ p, t }) } const pal = x => window.FR?.is?.(x.p.by) ? 0 : 1; return L.sort((a, b) => a.t.o - b.t.o || pal(a) - pal(b) || b.t.a - a.t.a || (nameOf(a.p) < nameOf(b.p) ? -1 : 1)) };

// ---- on the page of a player ----
const itemMsg = it => it.nid + '~' + c1(KINDS.indexOf(it.k)) + en(it.x, S, 3) + en(it.y, S, 3) + en(it.sx, S, 3) + en(it.sy, S, 3) + (it.k === 'gun' ? c1(it.w) + c1(it.r) + c1(it.mag) : it.k === 'ammo' ? c1(AMK.indexOf(it.a)) + en(it.n, 300, 2) : it.k === 'pad' ? c1(it.n) + c1(it.have ?? it.n) + c1(it.hp || 25) : en(it.n, 300, 2));
const zoneMsg = () => { const r = Math.round; if (ZW) return zwMsg(); return [zone, next, shrinking ? prev : zone].flatMap(z => [r(z.x), r(z.y), r(z.r)]).concat(stage, shrinking ? 1 : 0, +zt.toFixed(2)) };
// everything that is different from the start of the match, in one text
function watSnap() {
  const left = new Set(items.map(i => i.nid)), A = new Set(solids), B2 = new Set(bushes), r = Math.round; let tk = ''; for (let i = 0; i < PMQ.n0; i += 6) { let b = 0; for (let k = 0; k < 6; k++) if (i + k < PMQ.n0 && !left.has('i' + (i + k))) b |= 1 << k; tk += A91[b] }
  const nid = (M, has) => { let s = ''; for (const [i, o] of M) if (!has.has(o)) s += en(i, 8280, 2); return s };
  return JSON.stringify({ g: PMQ.go, t: +time.toFixed(1), f: fly ? +fly.t.toFixed(2) : null, tk, it: items.filter(i => i.nid && !/^i\d+$/.test(i.nid)).slice(-700).map(itemMsg), k: nid(PMQ.solid, A), c: nid(PMQ.bush, B2), d: drops.map(d => [r(d.x), r(d.y), +d.a.toFixed(2), +d.t.toFixed(1), r(d.hp), d.open ? 1 : 0]), m: marbles.filter(m => !(m.fly > 0)).map(m => [r(m.x), r(m.y)]), gr: props.filter(p => p.k === 'grave').map(p => [r(p.x), r(p.y), p.name]), z: zoneMsg(), dn: dropN,
    p: P.map((p, i) => p.out ? '' : c1(i) + entity(p)).join(''), o: P.map(p => c1(p.outs)).join(''), nm: PMQ.order.map((id, i) => [P[i] === me ? clean(save.name) || 'Player' : P[i].name, slim(P[i].look)]), h: PMQ.order.map((id, i) => P[i] === me ? PMQ.seq : PMQ.heard[i] || 0), hi: PMQ.hi, hn: PMQ.hn })
}
// who is watching, and an answer for everybody who just came
function watHost() {
  const L = PMQ.room.peers().filter(p => !p.sameTab && typeof p.presence?.wt === 'string'), now = performance.now(); WAT.n = L.length; WAT.eyes = L.map(q => P[q.presence.w]).filter(p => p && !p.out); WAT.me = L.filter(q => P[q.presence.w] === me).length; const e = $('eyes'); if (e) { const n = me.out ? 0 : WAT.me; if (e.hidden !== !n) e.hidden = !n; txt('eyesN', String(n)) }
  if (!PMQ.host || now - WAT.at < 900 || now - PMQ.began < 2500) return; const ask = L.map(q => q.presence.wt).filter(id => !WAT.done.has(id)); if (!ask.length) return; WAT.at = now; ask.forEach(id => WAT.done.add(id));
  const s = watSnap(), C = {}, no = ++WAT.no, LEN = 5200; let n = 0; for (let i = 0; i < s.length && n < 24; i += LEN) C['x' + n++] = s.slice(i, i + LEN); PMQ.room.presence({ ...C, xi: [ask, n, no] }).catch(() => { }); const clr = Object.fromEntries([...Object.keys(C), 'xi'].map(k => [k, null])), R = PMQ.room; setTimeout(() => { if (WAT.no === no) R.presence(clr).catch(() => { }) }, 9000)
}

// ---- going to a match ----
const watWord = s => { let e = $('watw'); if (!s) return void e?.remove(); if (!e) { e = el('div', '', el('div', 'card', el('b'), el('div', 'bar', el('i')), btn('Cancel', '', () => watStop()))); e.id = 'watw'; document.body.append(e) } e.querySelector('b').textContent = s };
async function watGo(p) {
  const t = watOf(p); if (!t) return say2('That match is over'); if (state !== 'menu') return say2('Go back to the lobby first'); if (!NET.room || !NET.on) return say2('You are not online'); if (WAT.room || PMQ.room) return say2('Leave the other match first'); const no = ++WAT.go9, ok = () => WAT.go9 === no; watWord(`Going to ${nameOf(p)}`);
  let r; try { r = await NET.room.join(t.r) } catch (e) { watWord(''); return say2('That match could not be opened') } if (!ok()) return void r.leave().catch(() => { }); const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), b => (b % 36).toString(36)).join(''), buf = new Map(); Object.assign(WAT, { room: r, id, buf });
  r.presence({ wt: id, n: clean(save.name) || 'Player', w: t.i }).catch(() => { }); r.onPeers(c => { if (WAT.room !== r) return; if (PMQ.wat && PMQ.room === r) hear(c.peers); else watKeep(c.peers) }, () => { if (WAT.room === r && !PMQ.wat) watStop('The connection was lost') });
  let o = null; for (let i = 0; i < 90 && !o; i++) { await later(150); if (!ok() || WAT.room !== r) return; watKeep(r.peers()); for (const q of r.peers()) { const x = q.presence?.xi; if (q.sameTab || !Array.isArray(x) || !Array.isArray(x[0]) || !x[0].includes(id) || !(x[1] > 0 && x[1] < 25)) continue; let s = ''; for (let k = 0; k < x[1]; k++) s += typeof q.presence['x' + k] === 'string' ? q.presence['x' + k] : ''; try { o = watGood(JSON.parse(s), q.peer); if (o) o.rx = performance.now() } catch (e) { } } }
  if (!o) return watStop('That match did not answer. It may be over'); while (!mapReady()) { warmStep(26); await later(4); if (!ok()) return } watWord('Opening the match'); await later(60); if (!ok() || WAT.room !== r) return; if (state !== 'menu') return watStop(); try { watBegin(r, o, t.i) } catch (e) { console.error(e); watStop('That match could not be opened') } watWord('')
}
WAT.go9 = 0;
function watStop(s) { WAT.go9++; const r = WAT.room; WAT.room = null; WAT.buf = null; watWord(''); if (PMQ.wat) return watLeave(); if (r) r.leave().catch(() => { }); if (s) say2(s) }
// what happens while the town is still being built is kept, and played back afterwards
function watKeep(L) { if (!WAT.buf) return; for (const q of L) if (!q.sameTab && Array.isArray(q.presence?.e)) for (const s of q.presence.e) if (typeof s === 'string') { const M = WAT.buf.get(q.peer) || new Map(); WAT.buf.set(q.peer, M); M.set(Math.round(de(s.slice(0, 3), 91 ** 3 - 1)), s) } }
function watGood(o, by) {
  const g = o?.g; if (!g || !Number.isFinite(g.n) || !Number.isFinite(g.seed) || !MODES[g.mode] || !Array.isArray(g.order) || !g.order.length || g.order.length > MAXH || !g.order.every(x => typeof x === 'string') || !g.order.includes(by)) return null; if (g.pub && (!Array.isArray(g.teams) || g.teams.length !== g.order.length || !g.teams.every(t => Number.isInteger(t) && t >= 0 && t < FULL && g.teams.filter(x => x === t).length <= MODES[g.mode].k))) return null;
  if (!Number.isFinite(o.t) || typeof o.p !== 'string' || o.p.length % 13 || !Array.isArray(o.z) || o.z.length !== 12 || !o.z.every(Number.isFinite) || !Array.isArray(o.nm) || !Array.isArray(o.h)) return null; o.g = { n: g.n, seed: g.seed | 0, order: g.order, teams: g.teams, mode: g.mode, rule: RULES[g.rule] ? g.rule : 'normal', pub: g.pub ? 1 : 0, zw: zwGood(g.zw) }; for (const k of ['it', 'd', 'm', 'gr']) if (!Array.isArray(o[k])) o[k] = []; for (const k of ['tk', 'k', 'c', 'o']) if (typeof o[k] !== 'string') o[k] = ''; return o
}
function watBegin(r, o, at) {
  WAT.got = o; WAT.over = false; WAT.gone = 0; WAT.sent = null; WAT.z = 1; WAT.ghost = makeP(S / 2, S / 2, { ...save.look }, clean(save.name) || 'You', false); Object.assign(WAT.ghost, { out: true, outT: -99, team: -1 }); PMQ.room = r; PMQ.code = ''; pmBegin(o.g, true); if (!PMQ.on) throw Error('no match');
  // now make it look like it does over there
  PMQ.mute = true; try {
    time = o.t; if (o.tk) items = items.filter((it, i) => !((I91[o.tk[i / 6 | 0]] ?? 0) >> i % 6 & 1)); for (const s of o.it) if (typeof s === 'string') { act2(0, 'N', s); const it = items.at(-1); if (it) { it.born = -9; it.sx = it.x; it.sy = it.y } }
    for (let i = 0; i + 2 <= o.k.length; i += 2) { const q = PMQ.solid.get(Math.round(de(o.k.slice(i, i + 2), 8280))); if (!q || !solids.includes(q)) continue; const s = specOf(q); if (!s) continue; const x = midX(q), y = baseY(q), w = q.r ? q.r * 2 : q.w; q.hp = 0; removeSolid(q); if (s.m === 'tree') props.push({ k: 'prop', p: 'stump', x: x - 17, y: y - 12, w: 34, h: 14, v: q.v / 4 }); else props.push({ k: 'rub', m: s.m, c: s.m === 'stall' ? '#cfa06a' : s.c, x, y: y - 2, w: Math.max(26, w), v: .5, born: -99 }) }
    for (let i = 0; i + 2 <= o.c.length; i += 2) { const b = PMQ.bush.get(Math.round(de(o.c.slice(i, i + 2), 8280))), j = bushes.indexOf(b); if (j < 0) continue; bushes.splice(j, 1); props.push({ k: 'rub', m: 'leaf', c: '#578a38', x: b.x, y: b.y + 8, w: b.r * 1.5, v: .4, born: -99 }) }
    for (const [x, y, a, t, hp, op] of o.d.slice(0, 12)) { if (![x, y, a, t, hp].every(Number.isFinite)) continue; const d = { x, y, a, t: op ? 99 : t, hp, on: false, open: !!op, who: .5, place: nearPlace({ x, y }) }; drops.push(d); if (op) props.push({ k: 'opened', x, y: y + DH / 2, v: .5 }) } dropN = amt(o.dn, 99);
    for (const [x, y] of o.m.slice(0, 200)) if (Number.isFinite(x) && Number.isFinite(y)) marbles.push({ x, y, sx: x, sy: y, tx: x, ty: y, fly: 0, o: null, arm: 0, v: Math.random() * 6 }); for (const [x, y, n] of o.gr.slice(0, 100)) if (Number.isFinite(x) && Number.isFinite(y)) props.push({ k: 'grave', x, y, name: clean(n) || 'Player', born: -99, v: Math.random() * 3 | 0, r: rnd(-.06, .06) });
    if (o.f === null) fly = null; else if (fly) { fly.t = clamp(+o.f || 0, 0, fly.T); fly.in = true; const k = fly.t / fly.T; fly.x = lerp(fly.x0, fly.x1, k); fly.y = lerp(fly.y0, fly.y1, k) }
    const in9 = new Set(); for (let k = 0; k + 13 <= o.p.length; k += 13) { const i = d1(o.p[k]), p = P[i], s = o.p.slice(k + 1, k + 13); if (!p) continue; in9.add(i); p.fly = d1(s[11]); p.safe = 0; p.x = de(s.slice(0, 2), S); p.y = de(s.slice(2, 4), S); if (p.fly === 2 && fly) { p.x = fly.x; p.y = fly.y } heed(p, s, false) }
    P.forEach((p, i) => { p.outs = d1(o.o[i]); p.drT = 0; if (in9.has(i)) return; p.out = true; p.outT = -99; p.hp = 0; p.fly = 0; p.down = false }); alive = P.filter(p => !p.out).length; shrinking = !!o.z[10]; storm(o.z); o.h.forEach((n, i) => PMQ.heard[i] = Number.isFinite(n) ? n : 0); PMQ.hi = amt(o.hi, PMQ.order.length - 1); PMQ.hn = amt(o.hn, 1e6)
  } finally { PMQ.mute = false }
  // the clock ran on while the town was being built
  { const d = clamp((performance.now() - o.rx) / 1000, 0, 20); time += d; if (fly) { fly.t += d; fly.x = lerp(fly.x0, fly.x1, fly.t / fly.T); fly.y = lerp(fly.y0, fly.y1, fly.t / fly.T) } for (const q of drops) if (!q.open) q.t += d }
  PMQ.pub = true; fx = []; nums = []; feed = []; shots = []; shake = 0; note.t = 0; hurtFrom = []; $('hud').classList.add('ghost'); const q = P[at]; watch = q && !q.out ? q : watAble()[0] || P.find(p => !p.out) || me; view.x = watch.x; view.y = watch.y;
  const old = WAT.buf; WAT.buf = null; if (old) PMQ.order.forEach((id, i) => { for (const [n, s] of [...(old.get(id) || [])].sort((a, b) => a[0] - b[0])) if (n > (PMQ.heard[i] || 0)) { PMQ.heard[i] = n; if (s[3] !== 'S' && s[3] !== 'M') try { act2(i, s[3], s.slice(4)) } catch (e) { } } }); hear(r.peers()); NET.tell?.(); watBar(); say(`You are watching ${watch.name}`, 3)
}
// ten times a second while you watch
function watTick(dt) {
  if ((WAT.t -= dt) > 0) return; WAT.t = .2; const r = PMQ.room, w = P.indexOf(watch); if (!r) return; if (w !== WAT.sent) { WAT.sent = w; r.presence({ w }).catch(() => { }) } if ((PMQ.chk = (PMQ.chk || 0) - .2) <= 0) { PMQ.chk = .6; gone() }
  const here = r.peers().some(p => !p.sameTab && PMQ.order.includes(p.peer) && p.presence?.m === PMQ.no); WAT.gone = here ? 0 : WAT.gone + .2; if (WAT.gone > 3 && !party && !WAT.over) { watLeave(); say2('That match is over') }
}
// somebody won: the same show the players get, and then back to the lobby
function watWin() { if (WAT.over || teamsLeft() > 1) return; WAT.over = true; const no = PMQ.no, on = () => PMQ.wat && PMQ.no === no; setTimeout(() => { if (!on()) return; const L = P.filter(p => !p.out); if (!L.length) { watLeave(); return say2('That match is over') } watBar(); startShow(L, false, () => setTimeout(() => { if (on()) watLeave() }, 3200)) }, 1100) }
function watLeave() { stopClose(); showMenu() }
{ const f = finish; finish = (win, by) => PMQ.wat ? watWin() : f(win, by); const q = quitMatch; quitMatch = () => PMQ.wat ? watLeave() : q(); const m = showMenu; showMenu = () => { const was = PMQ.wat, r9 = !was && WAT.room; PMQ.wat = false; if (r9) { WAT.go9++; r9.leave().catch(() => { }); watWord('') } WAT.room = null; WAT.got = WAT.ghost = WAT.buf = null; WAT.n = WAT.me = 0; WAT.eyes = []; $('hud').classList.remove('ghost'); if (me && watch) watch = null; m(); watBar(); if (was) NET.tell?.() } }

// ---- going from one to the next ----
const watOn = () => !!me?.out && (state === 'play' || state === 'over' && !$('leave').hidden) && !party && !!watch && watch !== me;
// while your own team still plays you only see them, so nobody tells their friends where the others are
const watAble = () => { const L = P.filter(p => !p.out && p !== me); if (state === 'play' && !PMQ.wat) return L.filter(p => ally(p, me)); const R = PMQ.wat && !amStaff() && PMQ.room ? new Set(PMQ.room.peers().filter(q => q.presence?.nw).map(q => q.peer)) : null; return L.filter(p => !(R && p.net && R.has(p.net.peer))).sort((a, b) => a.bot - b.bot) };
function watNext(d) { const L = watAble(); if (!L.length) return; const i = L.indexOf(watch); watch = L[i < 0 ? 0 : (i + d + L.length) % L.length]; snd('click', .5); watBar() }
// when the one you watch goes out, stay a moment, then go on with whoever did it, a teammate, or the next real player
function nextEye(w) { if (time - (w.outT ?? -9) < 1.3) return w; const L = watAble(), by = w.outBy; return by && !by.out && L.includes(by) ? by : L.find(p => ally(p, w)) || L[0] || P.find(p => !p.out) || me }
{ const f = knock; knock = (q, by) => { q.outBy = by && by !== q ? by : null; f(q, by) } }
{ const f = act; act = a => { if (!watOn() || state !== 'play') return f(a); if (a === 'swap') watNext(1); if (a === 'back') watNext(-1); if (a === 'map') $('full').hidden = !$('full').hidden } }
addEventListener('keydown', e => { if (!watOn() || e.repeat || CHT.open || e.target.matches?.('input') || stopOn() || MOD.box || document.querySelector('.dlg')) return; const c = e.code; if (c === 'KeyD' || c === 'ArrowRight' || c === 'KeyE') { e.preventDefault(); watNext(1) } if (c === 'KeyA' || c === 'ArrowLeft' || c === 'KeyQ') { e.preventDefault(); watNext(-1) } if (c === keyOf('map') && state === 'over') $('full').hidden = !$('full').hidden });
cv.addEventListener('wheel', e => { if (!watOn()) return; e.preventDefault(); WAT.z = clamp(WAT.z * Math.exp(-clamp(e.deltaY * (e.deltaMode ? 30 : 1), -240, 240) * .0014), .5, 1.7) }, { passive: false });
// click on somebody to watch them, or anywhere else for the next one
cv.addEventListener('click', e => { if (!watOn()) return; const x = view.x + (e.clientX - cv.clientWidth / 2) / view.z, y = view.y + (e.clientY - cv.clientHeight / 2) / view.z, L = watAble(); let b = null, m = 52; for (const p of L) { const d = Math.hypot(p.x - x, p.y - 24 - y); if (d < m) { m = d; b = p } } if (b && b !== watch) { watch = b; snd('click', .5); watBar() } else if (!b) watNext(1) });
// sounds come from where you look, not from where you fell
{ const f = update; update = dt => { if (me?.out && watch && watch !== me) { me.x = watch.x; me.y = watch.y } f(dt) } }

// ---- the bar at the bottom ----
let watBar = () => { };
{
  const b = el('div', ''), face = pic(104, 104, () => { }), nm = el('b'), sub = el('small'), sh = el('i'), hp = el('i'), gun = pic(176, 76, () => { }), gn = el('span'), ar = (s, f, t) => { const q = btn('', 'wa', f); q.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="${s}"/></svg>`; q.setAttribute('aria-label', t); q.addEventListener('click', () => q.blur()); return q }; b.id = 'wbar'; b.hidden = true;
  b.append(ar('M15 4 7 12l8 8', () => watNext(-1), 'Previous player'), el('div', 'wb', face, el('div', 'wn', nm, sub, el('div', 'wl', el('u', 's', sh), el('u', 'h', hp))), el('div', 'wg', gun, gn)), ar('M9 4l8 8-8 8', () => watNext(1), 'Next player'), el('p', '', touch.on ? 'Tap a player to watch them' : 'A and D for the next player, mouse wheel to zoom'), btn('Leave', 'bad2', () => quitMatch())); $('leave').before(b); let fk = '', gk = '';
  watBar = () => {
    const on = watOn(); if (b.hidden !== !on) b.hidden = !on; $('hud').classList.toggle('spec', on); if (!on) return; const p = watch, u = p.down ? null : gunOf(p), t = (s, v) => { if (s.textContent !== v) s.textContent = v }, k = p.name + slim(p.look); if (fk !== k) { fk = k; headPic(face, p.look) } t(nm, p === me ? save.name || 'You' : p.name); const q = p.net && PMQ.room?.peers().find(x => x.peer === p.net.peer), role = p.net ? roleOf(p.net.uid) : ''; b.classList.toggle('real', !p.bot);
    t(sub, p.out ? 'Out' : p.down ? 'Down' : `${p.outs} ${p.outs === 1 ? 'elimination' : 'eliminations'}${role ? ', ' + role : p.bot ? ', computer player' : ''}`); hp.style.width = (p.out ? 0 : clamp(p.hp, 0, 100)) + '%'; sh.style.width = p.out ? 0 : clamp(p.pads / 3, 0, 1) * 100 + '%'; const g9 = p.out ? 'x' : u ? u.w + '.' + u.r + p.wrapOn(u.w) : 'm' + p.look.melee; if (gk !== g9) { gk = g9; u ? iconGun(gun, u.w, u.r, 0, p.wrapOn(u.w)) : iconGun(gun, -1, 0, 0, p.look.melee); gn.textContent = u ? GUNS[u.w].n : meleeOf(p.look.melee).n; gn.style.color = u ? bright(TIERS[u.r].c) : '#fff' }
  }; setInterval(() => watBar(), 110)
}

// ---- the page with all matches ----
TITLES.watch = 'Watch a match';
PAGES.watch = b => {
  const box = el('div', 'wgr'); let k = ''; b.append(el('p', '', 'See how others play. You can go from player to player, and nobody in the match is disturbed.'), box);
  const draw = () => { if (!box.isConnected) return clearInterval(iv); const L = watList(), q = JSON.stringify(L.map(({ p, t }) => [p.peer, nameOf(p), p.presence.lk, t])); if (k === q) return; k = q; if (!L.length) return box.replaceChildren(el('div', 'wno', el('b', '', 'Nobody is in a match right now'), el('small', '', 'As soon as somebody plays, you see them here.'))); box.replaceChildren(...L.map(({ p, t }) => { const w = L.filter(x => x.t.r === t.r && x.p !== p).map(x => nameOf(x.p)), pal = window.FR?.is?.(p.by), e = btn('', 'wca' + (pal ? ' pal' : ''), () => watGo(p)); e.append(pic(190, 190, c => iconFolk(c, unslim(p.presence.lk), 1.02, { gun: 3 })), el('b', '', nameOf(p)), el('small', '', `${t.e || MODES[t.m].n}, ${t.a} left`), el('small', 'dim', t.o ? 'Out, the match goes on' : w.length ? `with ${w.slice(0, 2).join(', ')}${w.length > 2 ? ` and ${w.length - 2} more` : ''}` : pal ? 'Your friend' : 'Live now'), el('span', 'go', 'Watch')); return e })) }, iv = setInterval(draw, 700); draw()
};
{ const b = $('wtb'); b.onclick = () => { audio(); open('watch') }; setInterval(() => { if (state !== 'menu') return; const n = new Set(watList().map(x => x.t.r)).size; b.classList.toggle('live', n > 0); txt('wtbT', n ? `Watch, ${n} live` : 'Watch a match'); b.hidden = !NET.room || inRoom() }, 900) }
