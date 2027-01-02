// The waiting island with real people on it. Whoever presses Play around the same time stands on the same island, sees the others walk, roll, swing and wave, and then plays the same match with them.
// The page of whoever came first counts down and says when the plane leaves. Computer players fill the empty places, but only once the plane is in the air.
const ISLE = { room: null, id: '', no: 0, a: 0, go: null, began: 0, late: 0, ready: false, pt: '', want: null, need: 0, hold: 0, holdFor: null, ex: 0, lt: null, n: 0, out: {}, sent: '', look: 0, tk: 0 }, ISLEMAX = 24, VER = String(window.ZR_G || window.ZR_V || 'dev'); // pages share an island only if their game is the same
const isleTag = () => ISLE.room && ISLE.a && state === 'pre' && !ISLE.go && pre.t > 2.5 && isleFolk().length < ISLEMAX ? { i: ISLE.id, m: save.mode, n: isleFolk().length, p: isleParty() } : null, isleParty = () => ISLE.pt || NET.uid || '';
const tagOf = p => { const t = p?.presence?.isl; return t && /^isle-[a-z0-9]{6,14}$/.test(t.i) && MODES[t.m] && p.presence.v === VER ? { i: t.i, m: t.m, n: amt(t.n, 99), p: String(t.p || '').slice(0, 60) } : null };
// the islands other people are standing on right now, the fullest first
function isles() { const M = new Map(); for (const p of peersNow()) { const t = !p.sameTab && tagOf(p); if (!t) continue; const o = M.get(t.i) || { ...t, n: 0, who: [] }; o.n = Math.max(o.n, t.n, o.who.length + 1); o.who.push(nameOf(p)); M.set(t.i, o) } return [...M.values()].sort((a, b) => b.n - a.n || (a.i < b.i ? -1 : 1)) }
const isleFolk = () => ISLE.room ? ISLE.room.peers().filter(p => p.kind !== 'agent' && (p.sameTab ? ISLE.a : p.presence?.a > 0)).sort((x, y) => (x.sameTab ? ISLE.a : x.presence.a) - (y.sameTab ? ISLE.a : y.presence.a) || (x.peer < y.peer ? -1 : 1)) : [], isleLead = L => L.find(p => !p.presence?.aw) || null;
function isleIn() { const w = ISLE.want; ISLE.want = null; ISLE.no++; if (!NET.room || !NET.on) return; const o = w || isles().find(o => o.m === save.mode && o.n + ISLE.need < ISLEMAX); ISLE.need = 0; if (!o && peersNow().some(p => !p.sameTab && p.presence?.v === VER && p.presence.st === 'In the lobby')) pre.t = 35; isleJoin(o ? o.i : 'isle-' + Array.from(crypto.getRandomValues(new Uint8Array(10)), b => (b % 36).toString(36)).join(''), !!o, w?.p) }
async function isleJoin(id, others, party) {
  const q = pre, no = ++ISLE.no, old = ISLE.room, ok = () => pre === q && state === 'pre' && ISLE.no === no; ISLE.room = null; if (old) old.leave().catch(() => { }); let r; try { r = await NET.room.join(id) } catch (e) { return } if (!ok()) return void r.leave().catch(() => { });
  if (party) ISLE.pt = party; Object.assign(ISLE, { room: r, id, a: 0, go: null, began: performance.now(), late: 0, ready: false, ex: 0, lt: null, n: 0, sent: '', look: 2, tk: 0 }); q.all.length = 1;
  r.presence({ n: clean(save.name) || 'Player', lk: slim(save.look), pt: isleParty(), nf: noFill() ? 1 : null, aw: document.hidden ? 1 : null }).catch(() => { }); r.onPeers(c => { if (PMQ.room === r) hear(c.peers); else if (ISLE.room === r) isleHear(c.peers) }, () => { if (ISLE.room === r) isleOut() });
  // behind everybody who was here already, so whoever counts down keeps counting
  const last = () => Math.max(0, ...r.peers().filter(p => !p.sameTab).map(p => +p.presence?.a || 0)); for (let i = 0; i < (others ? 14 : 2) && !last(); i++) { await later(110); if (ISLE.room !== r) return } ISLE.a = last() + 1; r.presence({ a: ISLE.a }).catch(() => { }); NET.tell?.()
}
// leave without a match: back to the lobby, or on alone
function isleOut() { ISLE.no++; const r = ISLE.room; Object.assign(ISLE, { room: null, a: 0, go: null, ready: false, hold: 0, holdFor: null }); if (pre) pre.all.length = 1; if (r) r.leave().catch(() => { }); NET.tell?.() }
function isleReady() { if (!pre || state !== 'pre') return; if (isleFolk().filter(p => !p.presence?.aw).length < 2) { ISLE.hold = 0; pre.t = 0; return } ISLE.ready = !ISLE.ready; ISLE.room.presence({ r: ISLE.ready ? 1 : null }).catch(() => { }) }

// ---- seeing each other ----
function isleHear(peers) {
  const q = pre; if (!q || state !== 'pre') return; const have = new Map(q.all.slice(1).map(p => [p.peer, p])), old = performance.now() - ISLE.began > 2500;
  for (const r of peers) {
    if (r.sameTab || r.kind === 'agent' || !(r.presence?.a > 0)) continue; let p = have.get(r.peer); if (!p) { p = { x: -60, y: 175, look: unslim(r.presence.lk), lk: r.presence.lk, name: nameOf(r), a: 0, r: 13, roll: 0, rcd: 0, emote: null, far: true, peer: r.peer, uid: r.by, q: [] }; q.all.push(p); if (old) { say2(`${p.name} is here`); snd('note', .4) } if (r.by === ISLE.holdFor) ISLE.hold = 0; if (Array.isArray(ISLE.holdFor)) { ISLE.holdFor = ISLE.holdFor.filter(u => u !== r.by); if (!ISLE.holdFor.length) ISLE.hold = 0 } } have.delete(r.peer); isleHeed(p, r.presence, nameOf(r))
  }
  if (have.size) { q.all = q.all.filter((p, i) => !i || !have.has(p.peer)); for (const p of have.values()) if (old) say2(`${p.name} left`) }
}
const isleSay = () => { const m = pre.all[0]; return en(m.x + 800, 1600, 2) + en(m.y + 600, 1200, 2) + ea(m.a, 1) + c1(m.boost ? 1 : 0) + c1((pre.rc || 0) % 90) + ea(Math.atan2(m.ry || 0, m.rx || 0), 1) + c1((pre.sc || 0) % 90) };
function isleHeed(p, o, name) {
  const q = pre, now = performance.now(); p.name = name; p.pal = !!window.FR?.is?.(p.uid); p.ready = !!o.r; p.away = !!o.aw; if (o.lk !== p.lk) { p.lk = o.lk; p.look = unslim(o.lk) } const em = EMOTES.some(e => e.id === o.em) ? o.em : null; if (em !== p.emote) { p.emote = em; p.et = q.time }
  if (Array.isArray(o.bl) && o.bl.length === 5 && o.bl.every(Number.isFinite) && o.bl[0] > (q.bk || 0) && o.bl[0] < 1e6) { q.bk = o.bl[0]; Object.assign(q.ball, { x: clamp(o.bl[1], -ISL.a, ISL.a), y: clamp(o.bl[2], -ISL.b, ISL.b), vx: clamp(o.bl[3], -700, 700), vy: clamp(o.bl[4], -700, 700) }) }
  const s = o.q; if (typeof s !== 'string' || s.length !== 9 || s === p.s) return; p.s = s; const x = de(s.slice(0, 2), 1600) - 800, y = de(s.slice(2, 4), 1200) - 600, a = de(s[4], TAU), rc = d1(s[6]), ra = de(s[7], TAU), sc = d1(s[8]); if (!p.q.length) { p.x = x; p.y = y; p.a = a } p.q.push({ t: now, x, y, a }); if (p.q.length > 10) p.q.shift();
  if (p.rc !== undefined && rc !== p.rc) { flipOff(p, Math.cos(ra), Math.sin(ra), s[5] === c1(1)); snd('roll', .3) } p.rc = rc; if (p.sc !== undefined && sc !== p.sc) { p.a = a; swingOn(p, .25) } p.sc = sc
}
function isleFar(p, dt) {
  if (p.roll > 0 && (p.roll -= dt) <= 0) p.land = .3; p.land = Math.max(0, (p.land || 0) - dt); const q = p.q; if (!q.length) return; const at = performance.now() - 170; let b = q.findIndex(o => o.t > at), A, B2; if (b < 0) { A = B2 = q.at(-1) } else { A = q[Math.max(0, b - 1)]; B2 = q[b] }
  const k = B2.t > A.t ? clamp((at - A.t) / Math.min(400, B2.t - A.t), 0, 1) : 1, e = 1 - Math.exp(-24 * dt), ox = p.x, oy = p.y; p.x = lerp(p.x, lerp(A.x, B2.x, k), e); p.y = lerp(p.y, lerp(A.y, B2.y, k), e); let d = B2.a - p.a; p.a += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-20 * dt)); const v = Math.hypot(p.x - ox, p.y - oy) / dt; p.moving = v > 14; p.rev = p.moving && (p.x - ox) * Math.cos(p.a) < -.1; stride(p, p.moving ? Math.min(v, 260) : 0, dt, p.rev)
}

// ---- the countdown ----
function isleStep(dt) {
  const q = pre, r = ISLE.room; if (!r || !ISLE.a) return; const L = isleFolk(), m = q.all[0], lead = isleLead(L), mine = !!lead?.sameTab, now = performance.now();
  if (!ISLE.go) for (const p of r.peers()) { const g = !p.sameTab && p.presence?.go; if (!isleGood(g, p.peer)) continue; if (g.order.includes(r.peers().find(p => p.sameTab)?.peer)) { ISLE.go = g; r.presence({ m: g.n }).catch(() => { }) } else { q.t = Math.max(q.t, 14); ISLE.no++; return isleJoin('isle-' + Math.random().toString(36).slice(2, 12).padEnd(8, '0'), false) } }
  if (ISLE.go) { if (mapReady()) isleBegin(); else q.t = 0; return }
  if ((ISLE.tk -= dt) <= 0) {
    ISLE.tk = .1; const o = {}, s = isleSay(); if (s !== ISLE.sent) o.q = ISLE.sent = s; if (m.emote !== ISLE.em) o.em = ISLE.em = m.emote || null; if (q.kicked) { const b = q.ball; q.kicked = false; o.bl = [q.bk, b.x, b.y, b.vx, b.vy].map(Math.round) } const mr = mapReady() ? 1 : null; if (mr !== ISLE.mr) o.mr = ISLE.mr = mr; const hd = ISLE.hold > now ? 1 : null; if (hd !== ISLE.hd) o.hd = ISLE.hd = hd;
    if (mine && (ISLE.t9 = (ISLE.t9 || 0) + 1) >= 15) { ISLE.t9 = 0; o.t = Math.round(Math.max(0, q.t) * 10) } if (Object.keys(o).length) r.presence(o).catch(() => { })
  }
  if (mine) {
    const say = () => r.presence({ t: Math.round(Math.max(0, q.t) * 10) }).catch(() => { }); if (L.length > ISLE.n && ISLE.n && q.t < 10 && ISLE.ex < 5) { q.t = 10; ISLE.ex++; say() } ISLE.n = L.length; if (q.t < 6 && (ISLE.hold > now || L.some(p => p.presence?.hd)) && now - ISLE.began < 75000) { q.t = 6; say() }
    const up = L.filter(p => !p.presence?.aw); if (up.length > 1 && q.t > .9 && up.every(p => p.sameTab ? ISLE.ready : p.presence?.r)) { q.t = .9; say() }
  } else if (lead && typeof lead.presence?.t === 'number' && lead.presence.t !== ISLE.lt) { ISLE.lt = lead.presence.t; q.t = clamp(ISLE.lt / 10 - .1, 0, 40) }
  // two people who pressed Play in the same second can end up on two islands: whoever stands alone goes over
  if ((ISLE.look -= dt) <= 0) { ISLE.look = 1; NET.tell?.(); if (L.length < 2 && q.t > 3 && ISLE.hold <= now) { const o = isles().find(o => o.m === save.mode && o.i !== ISLE.id && (o.n > 1 || o.i < ISLE.id)); if (o) isleJoin(o.i, true) } }
}
const isleGood = (g, by) => !!g && Number.isFinite(g.n) && Number.isFinite(g.seed) && MODES[g.mode] && Array.isArray(g.order) && g.order.length > 0 && g.order.length <= ISLEMAX && g.order.every(x => typeof x === 'string') && new Set(g.order).size === g.order.length && g.order[0] === by && Array.isArray(g.teams) && g.teams.length === g.order.length && g.teams.every(t => Number.isInteger(t) && t >= 0 && t < FULL && g.teams.filter(x => x === t).length <= MODES[g.mode].k);
// Friends who came together are one team, and whoever is alone joins a team that still has room. With no fill a team stays closed: nobody else gets in, real or not. In a party the one who leads it decides.
function isleTeams(L, k) {
  const G = new Map(), T = [], c = [], nf = [], parts = []; L.forEach((p, i) => { const g = k > 1 && (p.sameTab ? isleParty() : String(p.presence?.pt || '')) || '#' + i; G.has(g) ? G.get(g).push(i) : G.set(g, [i]) });
  const wants = i => L[i].sameTab ? noFill() : !!L[i].presence?.nf; for (const [id, g] of G) { const lead = g.find(i => (L[i].sameTab ? NET.uid : L[i].by) === id), shut = k > 1 && (lead !== undefined ? wants(lead) : g.some(wants)); for (let i = 0; i < g.length; i += k) parts.push({ g: g.slice(i, i + k), shut }) }
  parts.sort((a, b) => b.g.length - a.g.length); for (const { g, shut } of parts) { let t = 0; while (nf.includes(t) || shut && c[t] || (c[t] || 0) + g.length > k) t++; c[t] = (c[t] || 0) + g.length; if (shut) nf.push(t); for (const i of g) T[i] = t } return { teams: T, nf };
}
// the plane leaves. Alone it is the same match as always; with others one page tells everybody which match it is
function isleGo(dt) {
  const r = ISLE.room, L = ISLE.a ? isleFolk().filter(p => p.sameTab || !p.presence?.aw) : []; if (!L.some(p => p.sameTab) || !NET.on) { isleOut(); return newMatch() } ISLE.late += dt; const lead = isleLead(L); if (!lead?.sameTab) { if (ISLE.late > 9) { isleOut(); newMatch() } return }
  if (L.some(p => !p.sameTab && !p.presence?.mr) && ISLE.late < 6) return; const O = [L.find(p => p.sameTab), ...L.filter(p => !p.sameTab)], go = { n: Date.now() % 1e9, seed: crypto.getRandomValues(new Int32Array(1))[0], order: O.map(p => p.peer), ...isleTeams(O, MODES[save.mode].k), mode: save.mode, rule: 'normal', pub: 1 }; ISLE.go = go; r.presence({ go, t: null }).catch(() => { }); setTimeout(() => { if (PMQ.room === r) r.presence({ go: null }).catch(() => { }) }, 15000); isleBegin()
}
function isleBegin() { const r = ISLE.room, g = ISLE.go, go = { n: g.n, seed: g.seed | 0, order: g.order, teams: g.teams, nf: Array.isArray(g.nf) ? g.nf : [], mode: g.mode, rule: 'normal', pub: 1 }; ISLE.no++; Object.assign(ISLE, { room: null, a: 0, go: null, ready: false, hold: 0, holdFor: null }); PMQ.room = r; PMQ.code = ''; PMQ.rid = ISLE.id; r.presence({ q: null, em: null, bl: null, r: null, hd: null, mr: null }).catch(() => { }); pmBegin(go); if (!PMQ.on) { PM.quit(); newMatch() } NET.tell?.() }

// ---- words on the island ----
function isleWords() {
  const L = ISLE.a ? isleFolk() : [], n = L.length, up = L.filter(p => !p.presence?.aw), md = modeWord(), wait = ISLE.hold > performance.now() ? ', waiting for your friend' : ''; if (!ISLE.room || !n) return [`${md}${pre.score ? `, ${pre.score} target${pre.score > 1 ? 's' : ''} hit` : ''}`, 'Start now', 'The match starts by itself'];
  if (n < 2) return [`${md}${wait || ', waiting for other players'}`, 'Start now', 'Everyone who joins you here plays in your match']; const r = up.filter(p => p.sameTab ? ISLE.ready : p.presence?.r).length; return [`${md}, ${n} players here${wait}`, `${ISLE.ready ? 'Ready' : 'Press when ready'}, ${r} of ${up.length}`, 'You all play in the same match']
}
function isleList() {
  const L = ISLE.a ? isleFolk() : [], b = $('preL'), k = JSON.stringify(L.map(p => [p.peer, nameOf(p), p.sameTab ? ISLE.ready : p.presence?.r, p.presence?.aw, !!window.FR?.is?.(p.by)])); if (b.dataset.k === k) return; b.dataset.k = k; b.hidden = L.length < 2; if (b.hidden) return;
  b.replaceChildren(el('b', '', `Players here, ${L.length}`), ...L.slice(0, 9).map(p => { const on = p.sameTab ? ISLE.ready : p.presence?.r; return el('div', (on ? 'on' : '') + (window.FR?.is?.(p.by) ? ' pal' : ''), el('i'), el('span', '', p.sameTab ? `${clean(save.name) || 'Player'} (you)` : nameOf(p)), el('small', '', p.presence?.aw ? 'Away' : on ? 'Ready' : '')) }), ...(L.length > 9 ? [el('small', 'more', `and ${L.length - 9} more`)] : []))
}
// nobody here, but somebody stands on the island of another mode: offer to go there
function isleOther() { const b = $('preJ'), o = ISLE.a && isleFolk().length < 2 && !(window.PTY?.n > 1) && isles().find(o => o.m !== save.mode); b.hidden = !o; if (o) { const t = `${o.n === 1 ? `${o.who[0]} is` : `${o.n} players are`} on the ${MODES[o.m].n} island. Go there`; if (b.textContent !== t) b.textContent = t; b.onclick = () => { audio(); save.mode = o.m; store(); ISLE.hold = 0; isleJoin(o.i, true) } } }
// from the lobby: go straight to the island somebody is standing on
function isleVisit(t) { if (!t) return; if (state === 'pre' && ISLE.id === t.i && ISLE.room) return say2('You are on the same island'); if (!NET.room) return say2('You are not online'); document.querySelectorAll('.dlg').forEach(d => d.remove()); if (state !== 'menu') showMenu(); save.mode = t.m; store(); ISLE.want = t; $('play').onclick() }
{
  const b = $('islb'), seen = new Set(); let now = null, card = null; const shut = () => { card?.remove(); card = null }; b.onclick = () => { audio(); if (now) isleVisit({ ...now, p: '' }) };
  // everybody in the lobby hears about it once, so people who are online at the same time find each other
  const call = o => { seen.add(o.i); snd('event', .6); const p = peersNow().find(p => tagOf(p)?.i === o.i), id = o.i; card = el('div', 'card', pic(128, 128, c => { const g = c.getContext('2d'); g.translate(59, 128); g.scale(2.56, 2.56); drawFolk(g, unslim(p?.presence?.lk), 0, 17, .05, .2, { gun: null, noShadow: true, res: 6 }) }), el('div', '', el('b', '', o.n === 1 ? `${o.who[0]} is waiting on the island` : `${o.n} players are waiting on the island`), el('small', '', `${MODES[o.m].n}. Join now and you play the same match.`)), el('div', 'evr', btn('Join', 'big', () => { shut(); isleVisit({ ...o, p: '' }) }), btn('Not now', '', shut))); card.id = 'isc'; card.dataset.i = id; card.setAttribute('role', 'alert'); document.body.append(card) };
  setInterval(() => {
    if (state === 'pre') isleOther(); if (state !== 'menu') return shut(); const L = isles(), busy = window.PTY?.n > 1; now = L.find(o => o.m === save.mode) || L[0] || null; b.hidden = !now || inRoom() || busy; if (now) b.lastChild.textContent = `${now.n === 1 ? `${now.who[0]} is` : `${now.n} players are`} on the island, ${MODES[now.m].n}`;
    if (card && (!L.some(o => o.i === card.dataset.i) || $('frn') || $('evn') || busy)) shut(); if (card || busy || inRoom() || $('evn') || $('frn') || $('banned') || document.querySelector('.dlg') || MOD.box) return; const o = L.find(o => !seen.has(o.i)); if (o) call(o)
  }, 800)
}
