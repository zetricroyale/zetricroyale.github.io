// Game: players, bots, weapons, loot, the closing dark, rendering, input and menu.
const $ = id => document.getElementById(id);
const cv = $('cv'), g = cv.getContext('2d', { alpha: false }), shade = document.createElement('canvas'), sg = shade.getContext('2d');
const FULL = 70; let COUNT = FULL; const R0 = 15, NAMES = 'Tilly Osric Fennel Maud Barnaby Juniper Pike Lottie Rufus Saffron Edda Corin Mabel Thistle Hugo Ines Percy Quill Rosalind Tobias Una Vesper Wilf Yarrow Bertram Clove Dorrit Ember Alder Briony Cosmo Daphne Ezra Flora Gideon Hazel Ivor Jory Kestrel Linus Marlow Nettie Otto Pippa Remy Sable Teddy Ursa Violet Wren Xander Yuki Zeke Bex Dash Echo Finch Gus Halle Juno Arlo Bram Cleo Dune Elsie Fitz Greta Hank Iris Jasper Kiko Luna Milo Nova Olive Pax Quinn Rosco Skye Toby'.split(' ');
const STAGES = [[70, 52], [50, 44], [38, 34], [28, 28], [20, 22], [14, 20]];
let P = [], me = null, items = [], shots = [], fx = [], nums = [], marbles = [], bangs = [], carts = [], feed = [], zone, next, prev, stage, zt, shrinking, time = 0, state = 'menu', folk = 0, spot = null, shake = 0, alive = 0, view = { x: 2200, y: 2050, z: 1 }, note = { s: '', t: 0 }, watch = null, muted = false;
const keys = {}, mouse = { x: 0, y: 0, down: false }, touch = { on: false, mx: 0, my: 0, ax: 0, ay: 0, fire: false };
let save = { games: 0, wins: 0, best: 0, outs: 0, folk: 0, look: { ...PLAIN }, wrap: {}, emote: 'wave', got: {}, coins: 0, xp: 0, name: '', own: {}, fit: {}, diff: 1, mode: 0, keys: {}, hist: [], day: '', tasks: [], spot: null, sfx: 80, mus: 60, shake: true, nums: true, high: true, dmg: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem('lastlantern') || '{}')) } catch (e) { }
const FLIP = .68, RV = 378, REST = .15, FIX = .7, SIP = 9.5, JUICE = [10, 10, 20, 20, 40], MODES = [{ n: 'Solos', s: 'On your own', k: 1 }, { n: 'Duos', s: 'You and a partner', k: 2 }, { n: 'Squads', s: 'Teams of four', k: 4 }], TEAMC = ['#ffd93b', '#5fd0ff', '#ff9ad0', '#8dff9a'];
let squad = 1, hitM = null, hurtFrom = [];
folk = clamp(save.folk | 0, 0, 7); const DIFF = [{ n: 'Easy', s: 'Slow and gentle', d: .32, k: .72, pay: .7 }, { n: 'Normal', s: 'A fair scrap', d: .5, k: 1, pay: 1 }, { n: 'Hard', s: 'They aim well', d: .85, k: 1.45, pay: 1.5 }]; let track = () => { };
let stored = null; const store = () => { try { localStorage.setItem('lastlantern', JSON.stringify(save)) } catch (e) { } if (stored) stored() };

const vol = p => me ? clamp(1 - dist(p, me.out && watch ? watch : me) / 900, 0, 1) : 0;
// ---------- match setup ----------
let popFrom = null; function drop(x, y, o) { items.push({ x, y, ...o, born: popFrom ? time : -9, sx: popFrom ? popFrom.x : x, sy: popFrom ? popFrom.y : y }); return true }
function openSpot(x, y, sp) { for (let i = 0; i < 40; i++) { const p = { x: clamp(x + rnd(-sp, sp), 60, S - 60), y: clamp(y + rnd(-sp, sp), 60, S - 60) }, t = terrAt(p.x, p.y); if (t !== 2 && !near(p.x, p.y, 22).length) return p } const c = freeCell(x, y); return { x: c % NN * NC + 20, y: (c / NN | 0) * NC + 20 } }
const ally = (a, b) => a && b && a.team === b.team, mates = p => P.filter(q => q !== p && q.team === p.team), teamsLeft = () => new Set(P.filter(p => !p.out).map(p => p.team)).size;
// a jump roll makes you hard to hit because you are fast, not because shots pass through you
// the 10% of a perfect roll also counts on foot until the chain breaks
const quick = p => p.boost && (p.roll > 0 || time - (p.landT ?? -9) <= BEAT[1]);
function sparkle(p, dt) { if (quick(p) && p.moving && dist(p, view) < 1100) for (let n = dt * 60 + Math.random() | 0; n-- > 0;) fx.push({ k: 'spk', x: p.x - (p.rx || 0) * 22 + rnd(-9, 9), y: p.y - 20 - (p.ry || 0) * 14 + rnd(-14, 14), t: .8, m: .8, r: rnd(4.5, 9.5), c: Math.random() < .5 ? '#ffc61f' : '#ffffff' }) }
const evade = () => false;
function makeP(x, y, k, name, bot) { const wr = bot && Math.random() < .45 ? pickOf(WRAPS.filter(w => !w.gem)).id : 'none'; return { look: k, wrapOn: bot ? () => wr : w => save.wrap[w] || 'none', x, y, name, bot, r: R0, hp: 100, pads: 0, padhp: 0, padmax: 0, tea: 25, team: 0, mate: 0, down: false, rev: 0, patch: 0, bang: 0, gas: 0, marble: 0, ammo: { light: 0, medium: 0, shell: 0, heavy: 0, nade: 0 }, guns: [null, null], slot: 2, a: rnd(0, TAU), cd: 0, rel: 0, roll: 0, rcd: 0, slip: 0, swing: 0, kick: 0, flash: 0, drink: false, patching: 0, outs: 0, dmg: 0, vx: 0, vy: 0, out: false, think: Math.random(), skill: rnd(.6, 1.25) * DIFF[save.diff].k, pop: 0, fly: 0, seenT: 0, bloom: 0 } }
function newMatch() {
  buildWorld(); items = []; shots = []; fx = []; nums = []; marbles = []; bangs = []; clouds = []; feed = []; watch = null; time = 0; HOUSES.forEach(h => h.fade = 1);
  drops = []; dropT = 45; dropN = 0; seenH = new Set(); hereP = null; hereT = {}; stockTown(); carts = parkCarts();
  save.spot = null; const start = { x: S / 2, y: S / 2 }; if (PMQ.go) pmPeople(); else {
  COUNT = FULL; roster ??= makeRoster();
  P = [me = makeP(start.x, start.y, save.look, save.name || 'You', false)]; me.used = {};
  roster.forEach(q => P.push(makeP(start.x, start.y, q.look, q.name, true))); roster = null; squad = MODES[save.mode].k }
  P.forEach((p, i) => { p.team = i / squad | 0; p.mate = i % squad }); if (PMQ.pub) pubTeams(); hitM = null; hurtFrom = [];
  alive = COUNT; stage = 0; shrinking = false; zone = PMQ.go && !PMQ.pub ? pmZone() : { x: S / 2, y: S / 2, r: S * .74 }; zt = STAGES[0][0]; next = pickNext(); view.x = me.x; view.y = me.y; view.sc = 1; touch.creep = false;
  state = 'play'; $('menu').hidden = $('end').hidden = $('pre').hidden = true; $('leave').hidden = true; $('hud').hidden = false; startFlight(); warmFolk(P);
}
function pickNext() { const r = stage >= 5 ? 0 : zone.r * [.52, .58, .56, .54, .5][stage], d = Math.max(0, zone.r - r) * .55, a = rnd(0, TAU), k = Math.sqrt(Math.random()) * d; return { x: clamp(zone.x + Math.cos(a) * k, 300, S - 300), y: clamp(zone.y + Math.sin(a) * k, 300, S - 300), r } }
function say(s, t = 3) { note = { s, t } }

// ---------- actions ----------
const busy = p => p.out || p.down || p.roll > 0 || p.slip > 0 || p.pop > 0;
// While you go round your weapon goes round with you, so nothing fires, swings or flies. The moment the feet are down (the last FREE of the roll) everything works again, and a click made on the way counts right then.
const FREE = .125, tied = p => p.out || p.down || p.slip > 0 || p.pop > 0 || p.roll > FLIP * FREE;
// how high the gun is carried right now in a roll, so flash, shell and bullet leave from the barrel
const riseOf = p => { if (!(p.roll > 0)) return 0; const k = 1 - p.roll / FLIP; return (along(ROLL.h, k) - along(ROLL.sq, k) * 26 - 27) * PS };
const cantThrow = p => tied(p) || !!p.cart;
const gunOf = p => p.slot < 2 ? p.guns[p.slot] : null;
function startReload(p) { const u = gunOf(p); if (!u || p.down || p.roll > 0 || p.rel > 0 || u.mag >= GUNS[u.w].mag || p.ammo[GUNS[u.w].a] <= 0) return; p.rel = p.relT = GUNS[u.w].rel * (p.bot ? 1.8 : 1); p.drink = false; if (p === me) relSnd(u.w) }
// Changing weapons works the way it does in the game this one looks up to: guns take .4 s to come up, melee weapons and grenades .25 s.
// The new weapon waits for that and for nothing else, so a shotgun blast can be followed by the other gun. Every gun remembers its own last shot, so swapping back and forth never makes it faster.
// Hold the trigger, or click early, and it fires the moment it is up. Juice and plates go on while you swap, a reload stops.
const SWAPT = [.4, .4, .25, .25], holds = p => { const u = gunOf(p); return { gun: u ? u.w : p.slot === 3 ? -2 : -1, tier: u ? u.r : 0, wrap: u ? p.wrapOn(u.w) : null, thr: thrOf(p) } };
function takeOut(p, was) { const u = gunOf(p), d = SWAPT[p.slot]; p.was = was; p.drT = p.drM = d; p.rel = 0; p.swing = 0; p.cd = Math.max(d, u ? (u.at ?? -9) - time : 0); const v = p === me ? 1 : vol(p) * .5; if (v > .04) snd(u ? 'swap' : 'draw', (u ? .5 : .4) * v, { p }) }
function setSlot(p, s) { if (s < 2 && !p.guns[s] || s === 3 && !thrOf(p) || p.slot === s) return; const was = holds(p); p.prev = p.slot; p.slot = s; takeOut(p, was) }
// what the hands show: the old weapon on its way down, then the new one
const inHand = p => p.drT > 0 && p.was && 1 - p.drT / p.drM < .38 ? p.was : holds(p);
// the jump roll goes the way you move, head first. After landing you need a short breath (REST) before the next one.
// Perfect roll: press again the moment you touch the ground (PERF), or on the beat of about 65 to 70 a minute (BEAT, seconds after landing), and you are off at once, 10% faster, with sparkles behind you. It lasts as long as you keep the rhythm. Mashing the key never counts.
const PERF = .1, BEAT = [.155, .4];
// a press of the roll key. 0: wait, 1: a normal roll, 2: a perfect one
function rollTap(p, t) { const calm = t - (p.tap ?? -9) > .32; p.tap = t; p.calm = false; if (p.roll > 0) { p.rq = t; p.calm = calm; return 0 } const g = t - (p.landT ?? -9); if (calm && (g <= PERF || g >= BEAT[0] && g <= BEAT[1])) return 2; if (p.rcd > 0) { p.rq = t; return 0 } return 1 }
// asked every moment on the ground: a press a hair before landing is still on time, any other early press rolls once the breath is over
function rollDue(p, t, held) { const e = t - (p.rq ?? -9); if (p.calm && e < .05) return 2; return p.rcd <= 0 && (held || e < REST + .2) ? 1 : 0 }
function flipOff(p, dx, dy, neat) { p.boost = !!neat; const l = Math.hypot(dx, dy), f = p.fc || (Math.cos(p.a) < 0 ? -1 : 1); if (l) { dx /= l; dy /= l } p.roll = FLIP; p.rx = dx; p.ry = dy; p.rf = Math.abs(dx) > .3 ? Math.sign(dx) : f }
// in the air your keys are in full control: turn, reverse or stop at any point. You look where you aim, the body tumbles the way you travel.
function steer(p, dx, dy, dt) { const l = Math.hypot(dx, dy), k = 1 - Math.exp(-(l ? 38 : 13) * dt), m = Math.max(1, l), q = 1 - p.roll / FLIP; p.rx = lerp(p.rx, dx / m, k); p.ry = lerp(p.ry, dy / m, k); if (Math.abs(p.rx) > .4 && (q < .05 || q > .9)) p.rf = Math.sign(p.rx) }
function doRoll(p, dx, dy, neat) { if (neat && !p.bot) p.rcd = 0; if (busy(p) || p.bot && p.drink || p.rcd > 0 || p.cart || terrAt(p.x, p.y) === 2) return; flipOff(p, dx, dy, p.bot ? Math.random() < .25 : neat); p.rcd = p.bot ? 1.6 : FLIP + REST; p.calm = false; p.rq = -9; p.drink = false; p.patching = 0; p.rel = 0; p.lq = null; p.help = null; puff(p.x, p.y, 4, '#d9c8a8'); { const v = p === me ? 1 : vol(p) * .5; snd('roll', .5*v, {p}); if (p.boost) { snd('perfect', .6*v, {p}) } } }
function landed(p) { p.landT = time; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; fx.push({ k: 'puff', x: p.x + Math.cos(a) * 9, y: p.y + Math.sin(a) * 4, vx: Math.cos(a) * 95, vy: Math.sin(a) * 34, t: .34, m: .34, r: 4.4, c: '#e0d3b4' }) } snd('land', (p===me?.45:.3*vol(p)), {p}) }
// ---- aiming ----
// Standing still the first shot goes where the cursor is. Every shot opens the spread, half a second of patience closes it again.
// Sneaking (hold) steadies the hand, and with a scoped rifle it also opens the view and lets the shot carry further.
const SCOPE = { 4: .64, 8: .76 }, scoped = p => { const u = p.creep && gunOf(p); return u && SCOPE[u.w] || 1 };
const spreadOf = p => { const u = gunOf(p); if (!u) return 0; const w = GUNS[u.w]; return w.spread * (w.pel > 1 ? .8 + p.bloom * .35 : (p.moving ? .42 : .06) + p.bloom * 1.35) * (p.creep ? .6 : 1) }, rangeOf = p => { const u = gunOf(p); return u ? GUNS[u.w].rng * (scoped(p) < 1 ? 1.22 : 1) : 0 };
function fire(p) {
  if (tied(p) || p.cd > 0 || p.cart || p.drink) return; if (p.slot === 3) return useThrow(p); const u = gunOf(p); p.patching = 0; p.help = null;
  if (!u) {
    // chop, slash back, then a full circle that reaches further. A pause of a second starts over
    const n = p.sw && time - p.swT < 1 ? (p.sw.n + 1) % 3 : 0, up = Math.sin(p.a), d3 = n === 2; p.sw = { n, d: Math.abs(up) > .766 ? Math.sign(up) : 0 }; p.swT = time; p.swD = d3 ? .42 : .32; p.cd = d3 ? .5 : .4; p.swing = 1; p.vx += Math.cos(p.a) * (d3 ? 150 : 95); p.vy += Math.sin(p.a) * (d3 ? 150 : 95); snd('swing', .6*vol(p), {p, r:d3?.86:1+n*.08}); 
    const R = d3 ? 88 : 68, front = (x, y, m) => d3 || Math.cos(Math.atan2(y - p.y, x - p.x) - p.a) > m, reach = o => { const x = o.w ? o.x + o.w / 2 : o.x, y = o.h ? o.y + o.h / 2 : o.y; return Math.hypot(x - p.x, y - p.y) < R && front(x, y, .2) };
    for (const q of P) if (q !== p && !q.out && !ally(p, q) && reach(q) && clear(p, q, 'bul')) { const a = Math.atan2(q.y - p.y, q.x - p.x); cause = 'bat'; hurt(q, 34, p); cause = null; if (p !== me) snd('thwack', .6 * vol(q), { p: q }); q.vx += Math.cos(a) * 200; q.vy += Math.sin(a) * 200; fx.push({ k: 'zing', x: q.x, y: q.y - 22, a: a, t: .2, m: .2 }); if (p === me) shake = Math.max(shake, d3 ? 5 : 3) }
    // it also smashes whatever stands in the way: one thing in front, or everything around on the full circle
    const fx0 = p.x + Math.cos(p.a) * 26, fy0 = p.y + Math.sin(p.a) * 26, hits = []; for (const o of near(p.x, p.y, R + 16).slice()) { if (o.k === 'supply') { if (reach(o)) hitDrop(o.d, 60, p); continue } if (!specOf(o)) continue; const c = o.r ? o : { x: clamp(d3 ? p.x : fx0, o.x, o.x + o.w), y: clamp(d3 ? p.y : fy0, o.y, o.y + o.h) }, d = Math.hypot(c.x - p.x, c.y - p.y) - (o.r || 0); if (d < R - 6 && (d < 20 || front(c.x, c.y, .3)) && (!d3 || houseAt(p) === houseAt({ x: midX(o), y: baseY(o) }))) hits.push([d, o, c.x, c.y]) }
    hits.sort((a, b) => a[0] - b[0]); if (!d3) hits.length = Math.min(1, hits.length); for (const h of hits) hitThing(h[1], 50, p, h[2], h[3]); if (hits.length && p === me) shake = Math.max(shake, 3);
    if (d3 || !hits.length) for (const b of bushes.filter(b => d3 ? Math.hypot(b.x - p.x, (b.y - p.y) * 1.2) < b.r + 50 : Math.hypot(b.x - fx0, (b.y - fy0) * 1.2) < b.r).slice(0, d3 ? 4 : 1)) cutBush(b, p); return;
  }
  if (p.rel > 0) return; if (u.mag <= 0) { if (p.ammo[GUNS[u.w].a] > 0) startReload(p); else if (p === me && !p.dry) { say('Out of ' + AMMO[GUNS[u.w].a].n.toLowerCase(), 1.4); snd('dry', .7); p.dry = 1 } return }
  const w = GUNS[u.w], z = riseOf(p), open = p.bot ? w.spread * (p.moving ? 1.25 : .85) * (1 + p.bloom) : spreadOf(p), rng1 = rangeOf(p); u.mag--; p.cd = w.rate * (p.bot ? 1.25 : 1); u.at = time + p.cd; p.kick = w.kick;
  let mx = p.x + Math.cos(p.a) * (w.len * .6), my = p.y + Math.sin(p.a) * (w.len * .6); if (!clear(p, { x: mx, y: my }, 'bul')) { mx = p.x; my = p.y }
  for (let i = 0; i < w.pel; i++) { const a = p.a + rnd(-1, 1) * open, sp = w.spd * (w.pel > 1 ? rnd(.88, 1.1) : 1); shots.push({ x: mx, y: my, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, left: w.boom && p.aimd ? Math.min(rng1, p.aimd) : rng1, max: rng1, w: u.w, d: w.d * TIERS[u.r].m, o: p, wr: p.wrapOn(u.w), z }) }
  p.bloom = p.bot ? Math.min(1.2, p.bloom + (w.rate < .2 ? .14 : .05)) : Math.min(1.25, p.bloom + clamp(w.rate * 1.15, .15, .85)); if (p !== me && me && !me.fly && state === 'play') fx.push({ k: 'heard', x: p.x + Math.cos(p.a) * w.len * .6, y: p.y - 16 + Math.sin(p.a) * w.len * .6, t: .34, m: .34, o: p }); fx.push({ k: 'muz', x: p.x + Math.cos(p.a) * w.len * .6, y: p.y + Math.sin(p.a) * w.len * .6, a: p.a, t: .07, m: .07, w: u.w, z, wr: p.wrapOn(u.w), v: Math.random() < .5 ? 1 : -1 }); if (w.kick > 5) puff(mx + Math.cos(p.a) * 26, my - 14, 4, '#b9b0cc'); if (![2, 6, 7, 9].includes(u.w) || u.w === 2) fx.push({ k: 'chip', x: p.x + Math.cos(p.a) * 14, y: p.y - 16 - z, vx: (Math.cos(p.a) < 0 ? 1 : -1) * rnd(40, 90), vy: -rnd(90, 150), t: .55, m: .55, r: u.w === 2 ? 3.4 : 2.4, c: u.w === 2 ? '#e0453f' : '#ffcf5a', a: rnd(0, 6) });
  if (p === me) shake = Math.max(shake, w.kick * .7); const v = vol(p); if (v > .02) gunSnd(p, u.w, p.wrapOn(u.w), v * (p === me ? 1 : .8));
  if (u.mag <= 0) startReload(p);
}
function throwBang(p, gas) { const k = gas ? 'gas' : 'bang'; if (cantThrow(p) || p[k] < 1) return; p[k]--; const d = clamp(p.aimd || 260, 90, 380); bangs.push({ x: p.x, y: p.y, sx: p.x, sy: p.y, tx: p.x + Math.cos(p.a) * d, ty: p.y + Math.sin(p.a) * d, t: 0, o: p, gas: !!gas }); snd('pin', .6*vol(p), {p}) }
// one peel at a time, thrown to where you point. It lies there until somebody steps on it
const peelTo = p => { const d = clamp(p.aimd || 120, 46, 250); let x = p.x, y = p.y; for (let k = 0; k < d; k += 12) { const u = p.x + Math.cos(p.a) * k, v = p.y + Math.sin(p.a) * k; if (bump(u, v, 7)) break; x = u; y = v } return [x, y] };
function dropMarbles(p) { if (cantThrow(p) || p.marble < 1) return; p.marble--; const [x, y] = peelTo(p); marbles.push({ x: p.x, y: p.y, sx: p.x, sy: p.y - 4, tx: x, ty: y, fly: .38, o: p, arm: 1.1, v: Math.random() * 6 }); snd('toss', .6*vol(p), {p}) }
function thudOn(p) { p.fell = true; puff(p.x, p.y, 8, '#e0d3b4'); snd('thud', .9*vol(p), {p}); if (p === me) shake = Math.max(shake, 7) }
function boom(x, y, r, d, by) { fx.push({ k: 'boom', x, y, r, t: BOOMT, m: BOOMT, v: Math.random() }, { k: 'scorch', x, y, r, t: 9, m: 9 }); many(9, x, y, r * .4, 20, 'chunk', ['#4a3a3c', '#6b5a50', '#2f2630'], () => ({ w: rnd(6, 12), h: 7, v: rnd(160, 400), up: rnd(170, 360), m: rnd(.7, 1.3), g: 620, b: .35 })); many(14, x, y, r * .5, 30, 'spark', ['#fff3b8', '#ffd24a', '#ff8a3c'], () => ({ v: rnd(240, 520), m: rnd(.3, .6), g: 260 })); const v = vol({ x, y }); shake = Math.max(shake, 14 * v); snd('boom', v, {p:{x, y}, echo:.35}); for (const q of P) if (!q.out) { const e = Math.hypot(q.x - x, q.y - y); if (e < r && (q === by || !ally(q, by)) && clear({ x, y }, q, 'bul')) { cause = 'boom'; hurt(q, d * (1 - e / r * .6) * (q === by ? .5 : 1), by); cause = null; q.vx += (q.x - x) / (e || 1) * 320; q.vy += (q.y - y) / (e || 1) * 320 } } for (const o of near(x, y, r).slice()) if (o.k === 'supply') hitDrop(o.d, 90, by); else if (specOf(o)) { const c = { x: clamp(x, o.x0, o.x1), y: clamp(y, o.y0, o.y1) }, e = Math.hypot(c.x - x, c.y - y); if (e < r && clear({ x, y }, c, 'bul')) hitThing(o, 170 * (1 - e / r * .6), by, midX(o), baseY(o)) } for (const b of bushes.filter(b => Math.hypot(b.x - x, b.y - y) < r * .8)) cutBush(b, by); for (const c of carts) if (Math.hypot(c.x - x, c.y - y) < r) c.hp -= 60 }
let cause = null;
function hurt(q, d, by, pierce) {
  if (q.out || q.fly || evade(q) || q.pop > 0 || by && by !== q && ally(q, by)) return; if (by && by.bot) d *= q.bot ? .3 : DIFF[save.diff].d; const full = d; let plate = 0;
  if (q.cart) { q.cart.hp -= d * .7; d *= .3 }
  if (q.pads > 0 && !pierce) { plate = Math.min(q.padhp, d); q.padhp -= plate; d -= plate; shieldFx(q, 'hit', by ? ang(q, by) : 0); if (q.padhp <= 0) { q.pads--; q.padhp = q.pads ? 25 : 0; shieldFx(q, q.pads ? 'crack' : 'gone', by ? ang(q, by) : 0); many(8, q.x, q.y - 8, 16, 30, 'shard', ['#7cc4ff', '#cfe8ff'], { w: 7, h: 6 }) } }
  q.hp -= d; q.flash = .13; q.jolt = by ? clamp((q.x - by.x) / 40, -1, 1) : 0; q.hitT = time; const blow = q.hp <= 0; if (by && by !== q) { by.dmg += full; q.foeHint = by }
  fx.push({ k: 'hit', x: q.x + rnd(-6, 6), y: q.y - rnd(20, 34), t: .16, m: .16, c: d <= 0 ? '#9fd4ff' : '#fff1a8', r: Math.min(26, 11 + full * .3), a: rnd(0, 1) }); many(3, q.x, q.y - 12, 8, 22, d <= 0 ? 'shard' : 'spark', d <= 0 ? '#9fd4ff' : ['#ffd24a', '#ff8a4a'], { v: 170, m: .3, w: 5, h: 4 });
  if (by === me && q !== me) { const u = gunOf(me); track('dmg', full); if (u) track('w' + u.w, full); else track('bat', full); hitNum(q, full, blow ? 'ko' : d <= 0 ? 'plate' : ''); hitM = { t: blow ? .42 : .2, m: blow ? .42 : .2, c: blow ? '#ff4a4a' : d <= 0 ? '#8fd0ff' : '#ffffff' }; if (d <= 0) snd('plate', .7); else snd(cause === 'bat' ? 'thwack' : 'hit', .75); }
  if (q === me) { shake = Math.max(shake, 5 + Math.min(8, full * .2)); snd('hurt', .8); hurtT = Math.min(.5, .22 + full * .01); hitNum(q, full, 'me'); if (by && by !== q) { hurtFrom = hurtFrom.filter(h => h.by !== by); hurtFrom.push({ by, a: ang(q, by), t: 1.1 }) } }
  if (blow) fell(q, by);
}
// numbers: pellets that land together add up to one, big hits are bigger
function hitNum(q, d, k) { if (!save.nums) return; const o = nums.find(n => n.q === q && n.b === (k === 'me') && time - n.at < .07); if (o) { o.d += d; o.k = k === 'ko' ? k : o.k === 'plate' ? k : o.k; o.t = o.m; return } nums.push({ q, d, k, b: k === 'me', at: time, x: q.x + rnd(-13, 13), y: q.y - 53, vx: rnd(-26, 26), vy: -92, t: .95, m: .95 }) }
let hurtT = 0;
// with a team you go down first, and a teammate can pick you up
function fell(q, by) { if (!q.down && mates(q).some(o => !o.out && !o.down)) return goDown(q, by); if (q.down && (!by || by === q)) by = q.downBy; knock(q, by) }
function goDown(q, by) {
  Object.assign(q, { down: true, downT: time, hp: 100, downBy: by && by !== q ? by : null, drink: false, patching: 0, rel: 0, help: null, rev: 0, emote: null, roll: 0, rq: -9, fq: -9, tq: null, slip: 0, flash: 0, swing: 0, kick: 0, vx: 0, vy: 0 }); if (q.cart) { q.cart.rider = null; q.cart = null } puff(q.x, q.y, 8, '#fff3dc'); snd('down', .8*vol(q), {p:q});
  if (by === me) gotPop(q.name, 'Knocked down '); if (q === me) say('You are down. Crawl to a teammate', 4); else if (ally(q, me)) { say(`${q.name} is down. Press ${keyName('use')} next to them`, 4.5); snd('down', .4, {at:.05}) }
}
function pickUp(q, by) { q.down = false; q.hp = 30; q.rev = 0; q.safe = 0; snd('revive', .7*vol(q), {p:q}); for (let i = 0; i < 6; i++) fx.push({ k: 'plus', x: q.x + rnd(-14, 14), y: q.y - rnd(0, 30), t: .8, m: .8, c: '#8dff9a' }); if (q === me) say(`${by.name} picked you up`, 2.4); if (by === me) say(`You picked up ${q.name}`, 2.4) }
function pourOut(n, f) { let k = 0; for (const u of [40, 20, 10]) while (n >= u && k < 4) { f(u); n -= u; k++ } }
function knock(q, by) {
  q.out = true; q.down = false; q.hp = 0; q.drink = false; q.help = null; q.outT = time; alive--; if (q.cart) { q.cart.rider = null; q.cart = null }
  if (by && by !== q) { by.outs++; if (by === me) { gotPop(q.name); snd('ko', .85) } }
  tell(by && by !== q ? { by, to: q, w: cause ?? gunOf(by)?.w ?? 'bat' } : { to: q, w: cause === 'boom' || cause === 'gas' ? cause : 'storm' });
  if (by === me && q !== me) track('outs', 1); popFrom = { x: q.x, y: q.y }; puff(q.x, q.y, 10, '#fff3dc'); bury(q); const sc = () => { const p = freeNear(q.x, q.y + 6, 46); return [p.x, p.y] };
  for (const u of q.guns) if (u) drop(...sc(), { k: 'gun', ...u }); for (const a in q.ammo) if (q.ammo[a] > 0) drop(...sc(), { k: 'ammo', a, n: Math.min(q.ammo[a], 120) });
  pourOut(Math.min(q.tea, 90), n => drop(...sc(), { k: 'tea', n })); if (q.padmax) drop(...sc(), { k: 'pad', n: q.padmax, have: Math.max(1, q.pads) }); if (q.patch) drop(...sc(), { k: 'patch', n: q.patch }); if (q.bang) drop(...sc(), { k: 'bang', n: q.bang }); if (q.gas) drop(...sc(), { k: 'gas', n: q.gas }); if (q.marble) drop(...sc(), { k: 'marble', n: q.marble });
  q.guns = [null, null]; popFrom = null;
  // nobody left standing: the whole team is out
  const T = mates(q).filter(o => !o.out); if (T.length && T.every(o => o.down)) for (const o of T) if (!o.out) knock(o, o.downBy);
  if (state !== 'play') return; if (!P.some(o => !o.out && ally(o, me))) finish(false, by); else if (teamsLeft() === 1) finish(true); else if (q === me) { watch = mates(me).find(o => !o.out); mouse.down = false; $('full').hidden = true; $('leave').hidden = false; say('Your team is still in it', 4) }
}
let lastCard = null;
// you watched to the end: the winners get their show too
function watchEnd() { if (state !== 'over' || party || !lastCard || P.some(p => ally(p, me) && !p.out) || !$('end').hidden || teamsLeft() !== 1) return; const w = P.find(p => !p.out), c = lastCard; lastCard = null; $('leave').hidden = true; startShow(P.filter(p => p.team === w.team), false, c) }
function finish(win, by) {
  state = 'over'; watch = win ? me.out ? mates(me).find(o => !o.out) : me : by && !by.out ? by : P.find(p => !p.out); const place = win ? 1 : teamsLeft() + 1; $('leave').hidden = true; mouse.down = false; $('full').hidden = true; const gain = settle(place, win);
  if (win) snd('win', .8); else snd('lose', .8);
  const card = () => showEnd(place, win, by, gain); lastCard = card; setTimeout(() => { if (state !== 'over') return; win ? startShow(P.filter(p => ally(p, me)), true, card) : card() }, win ? 700 : 1300);
}
const ord = n => n + (['th', 'st', 'nd', 'rd'][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10] || 'th');
const LIM = { light: 300, medium: 300, shell: 70, heavy: 90, nade: 24 };
function wants(p, it) { if (it.k === 'ammo') return p.ammo[it.a] < LIM[it.a]; if (it.k === 'tea') return p.tea < 200; if (it.k === 'patch') return p.patch < 5; if (THR.includes(it.k)) return p[it.k] < (it.k === 'marble' ? 9 : 6); if (it.k === 'pad') return (it.have ?? it.n) + it.n * .1 > p.pads + p.padmax * .1 + .05; return false }
// Loot is there for you. A bot only takes a copy, so nothing ever disappears from a building before you get there, and the other teams leave everything alone that lies around you.
const copies = p => p.bot && (!PMQ.on || PMQ.pub), roomOf = () => Math.max(820, innerWidth / (view.z || 1) * .6), yours = o => nearHum(o, roomOf()), freeFor = (p, it) => !copies(p) || !it.got?.has(p) && (hum(p) || !yours(it));
function take(p, it) {
  const i = items.indexOf(it); if (i < 0) return; if (copies(p)) { if (!freeFor(p, it)) return; (it.got ??= new WeakSet()).add(p) } else items.splice(i, 1);
  if (it.k === 'ammo') p.ammo[it.a] = Math.min(LIM[it.a], p.ammo[it.a] + it.n); if (it.k === 'tea') p.tea = Math.min(200, p.tea + it.n); if (it.k === 'patch') p.patch = Math.min(5, p.patch + it.n); if (THR.includes(it.k)) p[it.k] = Math.min(it.k === 'marble' ? 9 : 6, p[it.k] + it.n);
  if (it.k === 'pad') { if (p.padmax && !p.bot) tossVest(p); p.padmax = it.n; p.pads = it.have ?? it.n; p.padhp = p.pads ? it.hp || 25 : 0; shieldFx(p, 'up'); if (p === me) say(`Level ${it.n} vest on`, 1.6) }
  if (it.k === 'gun') { const was = holds(p); let s = p.guns.indexOf(null); if (s < 0) { s = p.slot < 2 ? p.slot : 0; const o = p.guns[s]; drop(p.x + rnd(-10, 10), p.y + 16, { k: 'gun', ...o }) } p.guns[s] = { w: it.w, r: it.r, mag: it.mag }; p.slot = s; p.drink = false; takeOut(p, was) }
  if (!copies(p) && dist(p, me) < 700) fx.push({ k: 'grab', it, x: it.x, y: it.y, to: p, t: .2, m: .2 }); if (p === me) { fx.push({ k: 'take', x: it.x, y: it.y, t: .4, m: .4, c: RAR(it) >= 0 ? TIERS[RAR(it)].c : GLOWC[it.k] }); track('loot', 1) } if (p === me) snd('p_'+it.k, .7);
}
function nearest(list, p, m, ok = () => true) { let b = null; for (const o of list) { const d = dist(o, p); if (d < m && ok(o)) { m = d; b = o } } return b }
// loot can be grabbed in the middle of a roll: whatever you roll past within the next moment jumps into your hands
function scoop(p) { if (p.out || p.down || p.cart) return false; const d = nearest(drops, p, 82, o => o.on), it = !d && nearest(items, p, 62, o => (o.k === 'gun' || o.k === 'pad') && o.mine !== p); if (!d && !it) return false; p.uq = -9; if (d) openDrop(d, p); else take(p, it); return true }
function use(p) {
  if (p.out || p.down) return; if (p.roll > 0) { if (!scoop(p)) p.uq = time; return } const hurtM = squad > 1 && nearest(P, p, 58, o => o !== p && o.down && !o.out && ally(o, p)); if (hurtM) { p.help = p.help === hurtM ? null : hurtM; p.drink = false; p.patching = 0; p.rel = 0; return } if (p.cart) { p.cart.rider = null; p.cart.v = 0; p.cart = null; p.y += 30; push(p, p.r); return }
  const d = nearest(drops, p, 82, o => o.on); if (d) return openDrop(d, p); const it = nearest(items, p, 62, o => o.k === 'gun' || o.k === 'pad'); if (it) return take(p, it);
  const c = nearest(carts, p, 62, o => !o.rider); if (c) { c.rider = p; p.cart = c; if (p === me) track('ride', 1); p.drink = false; p.rel = 0; if (p === me) say('Press E to hop off', 2) }
}
const hiddenIn = p => bushes.some(b => Math.hypot(b.x - p.x, (b.y - p.y) * 1.2) < b.r - 6);
function sees(p, q, m = 720) { if (q.creep && p.bot && time - (q.hitT || -9) > 1 && q.kick <= 0) m *= .55; const d = dist(p, q); if (d > m || q.out || q.fly) return false; if (hiddenIn(q) && d > 95 && time - (q.hitT || -9) > .6 && q.kick <= 0) return false; return clear(p, q) }

// ---------- movement and bots ----------
function walk(p, dx, dy, dt) {
  const l = Math.hypot(dx, dy); if (p.roll > 0 && !p.bot) steer(p, dx, dy, dt); let sp = p.slot > 1 ? 236 : 208; if (p.slot === 2 && p.swing > 0) sp *= 1.1; if (p.drink || p.patching > 0 || p.help) sp *= .5; else if (p.creep && p.roll <= 0) sp *= .5; if (p.down) sp = 62; const gu = gunOf(p); if (gu && GUNS[gu.w].slow) sp *= GUNS[gu.w].slow; if (quick(p)) sp *= 1.1; const w = terrAt(p.x, p.y) === 2; if (w) sp *= .52; p.wet = w;
  if (p.pop > 0 || p.slip > 0) dx = dy = 0; else if (l) { dx = dx / l * sp; dy = dy / l * sp }
  if (p.roll > 0) { const k = 1 - p.roll / FLIP, v = (k > .93 ? 290 : RV) * (p.boost ? 1.1 : 1); dx = p.rx * v; dy = p.ry * v }
  p.moving = l > 0 && p.pop <= 0; dx += p.vx; dy += p.vy; p.vx *= Math.exp(-7 * dt); p.vy *= Math.exp(-7 * dt);
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) * dt / 9)); for (let i = 0; i < n; i++) { p.x += dx * dt / n; p.y += dy * dt / n; push(p, p.r) } p.x = clamp(p.x, 20, S - 20); p.y = clamp(p.y, 30, S - 20);
  // never end a step in a gap narrower than the body: go back to the last good spot
  if (!bump(p.x, p.y, 13.6)) { p.gx = p.x; p.gy = p.y } else if (p.gx !== undefined && Math.hypot(p.gx - p.x, p.gy - p.y) < 40 && !bump(p.gx, p.gy, 13.6)) { p.x = p.gx; p.y = p.gy } else if ((p.jam = (p.jam || 0) + dt) > .4) { p.jam = 0; const c = openCell(p.x, p.y); p.x = c % NN * NC + 20; p.y = (c / NN | 0) * NC + 20 }
}
function drive(p, dx, dy, dt) {
  const c = p.cart, l = Math.hypot(dx, dy); if (l) { let d = Math.atan2(dy, dx) - c.a; d = Math.atan2(Math.sin(d), Math.cos(d)); c.a += clamp(d, -4 * dt, 4 * dt); c.v = Math.min(430, c.v + 420 * dt) } else c.v *= Math.exp(-1.6 * dt);
  if (terrAt(c.x, c.y) === 2) c.v = Math.min(c.v, 130); const ox = c.x + Math.cos(c.a) * c.v * dt, oy = c.y + Math.sin(c.a) * c.v * dt; c.x = ox; c.y = oy; push(c, 22); const off = Math.hypot(c.x - ox, c.y - oy);
  if (off > c.v * dt * .5 && c.v > 240) { for (const o of near(ox, oy, 26).slice()) if (o.k === 'supply') hitDrop(o.d, 60, p); else if (specOf(o)) hitThing(o, 60, p, midX(o), baseY(o)); c.hp -= 15; c.v *= .25; shake = Math.max(shake, 6); snd('crash', .8*vol(c), {p:c}) }
  c.x = clamp(c.x, 30, S - 30); c.y = clamp(c.y, 40, S - 30); p.x = c.x; p.y = c.y;
  if (c.v > 200) for (const q of P) if (q !== p && !q.out && !ally(p, q) && dist(q, c) < 38 && time - (q.ram || -9) > .8) { q.ram = time; cause = 'cart'; hurt(q, 40, p); cause = null; q.vx += Math.cos(c.a) * 480; q.vy += Math.sin(c.a) * 480 }
}
// a place that cannot be reached: pick something else for a while
function giveUp(p, t) { p.shun = t; p.shunT = time + 14; p.nudge = .5; p.na = rnd(0, TAU); if (p.want === t) p.want = null; if (p.roam === t) p.roam = null; if (p.last === t) p.last = null }
function goTo(p, t, dt) {
  if (!p.path || !p.goal || dist(p.goal, t) > 70 || (p.repath -= dt) < 0) { p.goal = { x: t.x, y: t.y }; p.path = findPath(p, t); p.repath = rnd(2.5, 4.5); if (!p.path) { giveUp(p, t); return [Math.cos(p.na), Math.sin(p.na)] } }
  while (p.path.length && Math.hypot(p.path[0].x - p.x, p.path[0].y - p.y) < (p.path[1] && Math.hypot(p.path[1].x - p.path[0].x, p.path[1].y - p.path[0].y) < 24 ? 9 : 24)) p.path.shift(); const n = p.path[0] || t, d = Math.hypot(n.x - p.x, n.y - p.y);
  if (!((p.stuck = (p.stuck || 0) + dt) < .8)) { const jam = Math.hypot(p.x - (p.lx ?? -99), p.y - (p.ly ?? -99)) < 26 && p.slip <= 0 && !p.drink; p.stuck = 0; p.lx = p.x; p.ly = p.y; if (jam) { p.jams = (p.jams || 0) + 1; p.path = null; p.nudge = .45; p.na = rnd(0, TAU); if (p.jams > 2) { p.jams = 0; giveUp(p, t) } return [Math.cos(p.na), Math.sin(p.na)] } p.jams = 0 }
  if ((p.nudge = (p.nudge || 0) - dt) > 0) return [Math.cos(p.na), Math.sin(p.na)]; return d < 6 ? [0, 0] : [(n.x - p.x) / d, (n.y - p.y) / d];
}
const leadOf = p => { let b = null; for (const q of P) if (q.team === p.team && !q.out && !q.down && !q.fly && (!b || q.mate < b.mate)) b = q; return b };
// how a bot aims: the hand drifts, it is worst right after it spots you, and moving or flipping throws it off
function aimOff(p, f, dt) {
  const soft = hum(f); p.seeT = (p.seeT || 0) + dt; p.wob = (p.wob ?? rnd(0, 9)) + dt * 2.3; if (!soft) return p.err || 0;
  const v = Math.hypot(f.mx || 0, f.my || 0), settle = lerp(2, .92, clamp(p.seeT / 3.6, 0, 1)), run = 1 + clamp(v / 210, 0, 1.4) * .75 + (f.roll > 0 ? .8 : 0); return (Math.sin(p.wob) * .11 + Math.sin(p.wob * 2.7 + 1) * .05 + (p.err || 0) * .8) * settle * run / Math.max(.45, p.skill);
}
// Every real player counts the same, also the ones on other computers: bots go easy on them and leave their loot alone.
let humT = -1, humL = []; const humans9 = () => { if (humT !== time || humL.P !== P) { humT = time; humL = P.filter(q => !q.bot); humL.P = P } return humL }, hum = p => !!p && (p.hum ??= P.some(q => q.team === p.team && !q.bot)), nearHum = (o, r) => humans9().some(q => !q.out && q.fly !== 2 && Math.abs(q.x - o.x) < r && dist(q, o) < r), boss = p => ally(p, me) ? me : P.find(q => q.team === p.team && !q.bot && !q.out) || P.find(q => q.team === p.team && !q.bot);
// where to wander next: everybody keeps to the area around them, and whoever has to move in because of the storm heads for the emptiest part of the next safe circle
function roamOf(p) {
  const out = p.rsh && Math.hypot(p.x - next.x, p.y - next.y) > next.r * .85, free = !p.rsh; let b = null, bs = -1e9;
  for (let i = 0; i < 9; i++) {
    const a = out ? Math.atan2(p.y - next.y, p.x - next.x) + rnd(-.7, .7) : rnd(0, TAU), k = Math.sqrt(Math.random()); let x = out ? next.x + Math.cos(a) * (.3 + k * .5) * next.r : p.x + Math.cos(a) * (150 + k * 380), y = out ? next.y + Math.sin(a) * (.3 + k * .5) * next.r : p.y + Math.sin(a) * (150 + k * 380); const d = Math.hypot(x - next.x, y - next.y), m = next.r * .84; if (d > m && !free) { x = next.x + (x - next.x) / d * m; y = next.y + (y - next.y) / d * m }
    x = clamp(x, 80, S - 80); y = clamp(y, 80, S - 80); let s = 1600; for (const o of P) if (o !== p && !o.out && !ally(o, p)) { s = Math.min(s, Math.hypot(o.x - x, o.y - y)); if (o.roam && o.bot) s = Math.min(s, Math.hypot(o.roam.x - x, o.roam.y - y)) } s -= Math.hypot(x - p.x, y - p.y) * .3; if (s > bs) { bs = s; b = [x, y] }
  }
  return openSpot(b[0], b[1], 60);
}
function brain(p, dt) {
  if (p.down) { const q = nearest(P, p, 900, o => o !== p && ally(o, p) && !o.out && !o.down); return walk(p, ...(q && dist(p, q) > 52 ? goTo(p, q, dt) : [0, 0]), dt) }
  p.think -= dt; const u = gunOf(p), W = u && GUNS[u.w];
  if (p.think <= 0) {
    p.think = rnd(.18, .38); let f = null, m = 1e9; for (const q of P) if (q !== p && !q.out && !q.fly && !ally(p, q) && (time > (q.safe || 0) || q === p.foeHint)) { if (q.bot && time < (p.calmT || 0) && !hum(q) && !hum(p) && !nearHum(p, 900)) continue; const d = dist(p, q) + (q.down ? 240 : 0); if (d < (q.bot ? Math.min(520, 140 + time * .9) : 560) && d < m && sees(p, q, 600)) { m = d; f = q } }
    if (!f && p.foeHint && !p.foeHint.out && time - (p.hitT || -9) < 1.2) { p.last = { x: p.foeHint.x, y: p.foeHint.y }; p.lastT = time }
    if (f && f !== p.foe) { p.react = (hum(f) ? rnd(.7, 1.3) : rnd(.3, .75)) / p.skill; p.seeT = 0; p.burst = 0 } if (f && !p.guns[0] && !p.guns[1] && m > 95 && p.want) f = null; if (f && f.bot && !hum(f) && !hum(p)) { if ((p.brT = (p.brT || 0) + .28) > 5) { p.brT = 0; p.calmT = time + rnd(9, 14); p.last = p.foeHint = null; p.roam = null; f = null } } p.foe = f; if (f) { p.last = { x: f.x, y: f.y }; p.lastT = time }
    p.err = rnd(-1, 1) * .13 / p.skill; if (Math.random() < .3) p.side = Math.random() < .5 ? -1 : 1;
    const usable = [0, 1].filter(i => p.guns[i] && (p.guns[i].mag > 0 || p.ammo[GUNS[p.guns[i].w].a] > 0)); if (!usable.includes(p.slot) && p.rel <= 0) setSlot(p, usable.length ? usable[0] : 2); else if (f && usable.length > 1 && p.rel <= 0) { const good = i => { const w = GUNS[p.guns[i].w]; return m < 200 ? (w.pel > 1 ? 3 : w.rate < .2 ? 2 : 1) : (w.pel > 1 ? 0 : w.rng / 400) }; const b = usable[0 + (good(usable[1]) > good(usable[0]) + .8)]; if (b !== p.slot && p.cd <= 0) setSlot(p, b) }
    const armed = usable.length > 0;
    if (!p.want || !items.includes(p.want) || !freeFor(p, p.want) || Math.random() < .1) p.want = nearest(items, p, armed ? 420 : 1500, o => o === p.shun && time < p.shunT ? false : (o.k === 'gun' ? (!p.guns[0] || !p.guns[1]) : wants(p, o)) && freeFor(p, o)) || null;
    const hers = d => !hum(p) && nearHum(d, 2000); if (p.air && (p.air.open || hers(p.air) || p.shun === p.air && time < p.shunT)) p.air = null; if (!p.air && armed && p.hp > 45) for (const d of drops) if (!d.open && !hers(d) && d.t > FLY && (d.pull ??= new Map(P.map(q => [q, Math.random() < .15]))).get(p) && dist(p, d) < 1500) p.air = d;
    if (!p.roam || dist(p, p.roam) < 80 || p.rsh && Math.hypot(p.roam.x - next.x, p.roam.y - next.y) > next.r) p.roam = roamOf(p)
  }
  if (p.react > 0) p.react -= dt;
  const outNext = Math.hypot(p.x - next.x, p.y - next.y) > next.r * .92, outNow = Math.hypot(p.x - zone.x, p.y - zone.y) > zone.r - 40, rush = outNow || outNext && (shrinking || zt < Math.hypot(p.x - next.x, p.y - next.y) / 190 - next.r / 260 + 6), f = p.foe; p.rsh = rush; let mv = [0, 0], look = null;
  if (p.hp < 62 && p.tea > 4 && !f && !rush && time - (p.hitT || -9) > 1.5) p.drink = true; if (p.hp >= 99 || f || p.tea <= 0) p.drink = false;
  if (!f && p.patch > 0 && p.pads < p.padmax && p.patching <= 0 && !p.drink) p.patching = FIX;
  if (u && u.mag < W.mag * .45 && !f) startReload(p);
  if (f && !rush) {
    const d = dist(p, f), t = ang(p, f); const soft = hum(f), open = !u || clear(p, f, 'bul'); if (u) { const lead = d / W.spd * (soft ? .3 : .6), a = Math.atan2(f.y + (f.my || 0) * lead - p.y, f.x + (f.mx || 0) * lead - p.x) + aimOff(p, f, dt); if (soft) { let q = a - p.a; q = Math.atan2(Math.sin(q), Math.cos(q)); p.a += clamp(q, -5.5 * dt, 5.5 * dt) } else p.a = a; p.aimd = d } else p.a = t;
    // short bursts with a breath in between, so there is always a gap to answer
    if (soft && u) { p.burst = (p.burst || 0) + dt; if (p.burst > rnd(.8, 1.5)) p.burst = -rnd(.55, 1.05) / Math.min(1.3, p.skill) }
    const ideal = !u ? 30 : W.pel > 1 ? 150 : W.rng > 900 ? 430 : 270; if (d > ideal * 1.25) mv = u ? [Math.cos(t + .5 * p.side), Math.sin(t + .5 * p.side)] : goTo(p, f, dt); else if (d < ideal * .6 && u) mv = [-Math.cos(t - .5 * p.side), -Math.sin(t - .5 * p.side)]; else mv = [Math.cos(t + 1.57 * (p.side || 1)), Math.sin(t + 1.57 * (p.side || 1))];
    if (!u && p.want && p.want.k === 'gun' && (d > 70 || p.hp < 60)) mv = goTo(p, p.want, dt); if (!open) mv = goTo(p, f, dt);
    if (p.react <= 0 && open && !(soft && u && p.burst < 0) && (u ? d < W.rng * .92 : d < 56)) fire(p); if (d > 150 && d < 330 && (p.bang || p.gas) && Math.random() < dt * .25) throwBang(p, !p.bang); if (p.hp < 45 && p.marble && Math.random() < dt * .5) dropMarbles(p);
    if (time - (p.hitT || -9) < .2 && Math.random() < dt * 4 * p.skill) doRoll(p, ...mv);
  } else {
    const armed = !!(p.guns[0] || p.guns[1]), hunt = p.last && time - p.lastT < 4 && time > 75 && armed && p.hp > 40; // the team keeps together: pick up whoever is down, then stay near the one in front
    const down = squad > 1 && !p.help ? nearest(P, p, 760, o => o !== p && ally(o, p) && o.down && !o.out && !P.some(h => h.help === o)) : null, lead = squad > 1 ? leadOf(p) : null, far = lead && lead !== p && dist(p, lead) > (p.near ? 150 : 330); p.near = !!far; if (far && (!p.flw || dist(p.flw, lead) > 150)) { const a = p.mate * 2.1 + rnd(-.5, .5), c = sideCell(lead.x + Math.cos(a) * 104, lead.y + Math.sin(a) * 104); p.flw = c < 0 ? { x: lead.x, y: lead.y } : { x: c % NN * NC + 20, y: (c / NN | 0) * NC + 20 } }
    if (p.help) return walk(p, 0, 0, dt); if (down && dist(p, down) < 50) { p.help = down; p.drink = false; p.patching = 0; return walk(p, 0, 0, dt) }
    const go9 = !down && !rush && pingWay(p); if (go9?.hold) return walk(p, 0, 0, dt);
    const tgt = down ? down : go9 ? go9 : far && (armed || dist(p, lead) > 640) && !(rush && lead.bot) ? p.flw : rush ? p.roam && Math.hypot(p.roam.x - next.x, p.roam.y - next.y) <= next.r ? p.roam : next : !armed && p.want ? p.want : hunt ? p.last : p.air ? p.air : p.want || p.roam || next; if (p.air && tgt === p.air && dist(p, p.air) < 80) { if (p.air.on) openDrop(p.air, p); else return walk(p, 0, 0, dt) } if (hunt && !rush && dist(p, p.last) < 40) p.last = null;
    mv = goTo(p, tgt, dt); if (mv[0] || mv[1]) look = Math.atan2(mv[1], mv[0]); if (rush && p.rcd <= 0 && outNow && Math.random() < dt) doRoll(p, ...mv); if (f && u && p.react <= 0 && clear(p, f, 'bul')) { look = ang(p, f) + aimOff(p, f, dt); p.a = look; if (!(hum(f) && (p.burst = (p.burst || 0) + dt) < 0)) fire(p) }
    if (look !== null) { let d = look - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); p.a += clamp(d, -9 * dt, 9 * dt) }
  }
  // nobody stands on top of somebody else
  for (const q of P) if (q !== p && !q.out && !q.fly) { const d = dist(p, q); if (d < 40 && d > .1) mv = [mv[0] + (p.x - q.x) / d * .55, mv[1] + (p.y - q.y) / d * .55] }
  mv = outOfGas(p, mv); walk(p, mv[0], mv[1], dt);
  if (p.want && !freeFor(p, p.want)) p.want = null; if (p.want && dist(p, p.want) < 44 && (p.want.k === 'gun' || p.want.k === 'pad')) { take(p, p.want); p.want = null }
}
function update(dt) {
  time += dt; if (fly) flightStep(dt); else zt -= PMQ.on && PMQ.go.rule === 'fast' ? dt * 2.2 : dt; if (note.t > 0) note.t -= dt;
  if (zt <= 0) { if (!shrinking) { shrinking = true; prev = { ...zone }; zt = STAGES[stage][1]; if (state === 'play') { say('The storm is moving in', 3); snd('storm', .7) } } else { zone = { ...next }; shrinking = false; stage = Math.min(stage + 1, 5); zt = STAGES[stage][0]; next = pickNext(); } }
  if (shrinking) { const k = 1 - zt / STAGES[stage][1]; for (const a of ['x', 'y', 'r']) zone[a] = lerp(prev[a], next[a], k) }
  dropStep(dt); hereNow(dt);
  for (const p of P) {
    if (p.out) continue; if (p.far) { farStep(p, dt); continue } if (p.fly) { airStep(p, dt); continue } const ox = p.x, oy = p.y;
    p.cd -= dt; if (p.drT > 0 && (p.drT -= dt) <= 0) { const u = gunOf(p); if (u && !u.mag && !p.bot && !p.drink) startReload(p) } p.rcd -= dt; { const up = p.roll > 0; p.roll -= dt; if (up && p.roll <= 0) landed(p) } p.slip -= dt; if (!p.fell && p.slip > 0 && p.slip < SLIP * .75) thudOn(p); p.pop -= dt; if (p.sA && (p.sA.t -= dt) <= 0) p.sA = null; p.flash -= dt; p.kick = Math.max(0, p.kick - 40 * dt); p.swing = Math.max(0, p.swing - dt / (p.swD || .32)); p.bloom = Math.max(0, p.bloom - (p.bot ? 1.8 : 2.1) * dt); if (!p.bot) p.creep = state === 'play' && !p.down && !p.cart && !!(keys[keyOf('creep')] || keys.Mouse2 && actOf('Mouse2') === 'creep' || touch.creep);
    if (p.rel > 0 && (p.rel -= dt) <= 0) { const u = gunOf(p); if (u) { const w = GUNS[u.w], n = Math.min(w.mag - u.mag, p.ammo[w.a]); u.mag += n; p.ammo[w.a] -= n; if (p === me) relDone(u.w) } }
    if (p.bot) brain(p, dt); else if (state === 'play') {
      let dx = dirX() + touch.mx, dy = dirY() + touch.my;
      if (touch.on) { if (touch.ax || touch.ay) { p.a = Math.atan2(touch.ay, touch.ax); p.aimd = padOn ? Math.hypot(padAim.x, padAim.y) / view.z : 300; p.aimT = time; p.aimQ = null; let b = null, m = .2; for (const q of P) if (q !== p && !q.out && !ally(p, q) && dist(p, q) < 620) { let d = Math.atan2(q.y - 6 - p.y, q.x - p.x) - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < m && sees(p, q)) { m = Math.abs(d); b = d; p.aimQ = q } } if (b !== null) p.a += b * .8 } else if (aimHeld(p)) { const q = p.aimQ; if (q && !q.out && !q.fly && (p.roll > 0 || time - (p.landT ?? -9) < .6) && dist(p, q) < 620 && sees(p, q)) p.a = Math.atan2(q.y - 6 - p.y, q.x - p.x) } else if (dx || dy) p.a = Math.atan2(dy, dx) } else { const wx = view.x + (mouse.x - cv.clientWidth / 2) / view.z, wy = view.y + (mouse.y - cv.clientHeight / 2) / view.z; p.a = Math.atan2(wy - (p.y - GUNY), wx - p.x); p.aimd = Math.hypot(wx - p.x, wy - p.y) }
      if (p.emote && (dx || dy || mouse.down || touch.fire || p.roll > 0 || p.drink || time - (p.hitT || -9) < .2)) p.emote = null; p.indx = dx; p.indy = dy; if (p.roll <= 0) { const n = rollDue(p, time, keys[keyOf('roll')]); if (n) doRoll(p, dx, dy, n > 1) } if (p.lq) lateAct(p); if (p.roll > 0 && time - (p.uq ?? -9) < .4) scoop(p); if (p.cart) drive(p, dx, dy, dt); else walk(p, dx, dy, dt); if (p.drink && !p.cart && time - (p.fq ?? -9) < .1) p.drink = false; if (mouse.down || touch.fire) { fire(p); if (!tied(p)) p.fq = -9 } else if (time - (p.fq ?? -9) < (p.roll > 0 ? .72 : .45)) { if (!tied(p)) { const n = p.cd; fire(p); if (p.cd !== n || n <= 0 && !(p.rel > 0)) p.fq = -9 } } else p.dry = 0;
    }
    p.mx = lerp(p.mx || 0, (p.x - ox) / dt, .2); if (p.down && Math.abs(p.mx) > 9) p.cf = Math.sign(p.mx); p.my = lerp(p.my || 0, (p.y - oy) / dt, .2);
    { const v = p.moving && p.slip <= 0 && !p.cart ? Math.hypot(p.x - ox, p.y - oy) / dt : 0, s0 = Math.floor((p.ph || 0) / Math.PI); stride(p, v, dt, (p.mx || 0) * Math.cos(p.a) < -20); walkSnd(p, s0); if (p.gait > .8 && p.roll <= 0 && !p.wet && !p.creep && Math.floor(p.ph / Math.PI) !== s0 && terrAt(p.x, p.y) !== 4 && me && dist(p, me) < 700) fx.push({ k: 'puff', x: p.x - Math.sign(p.mx || 0) * 5, y: p.y, vx: -(p.mx || 0) * .08, vy: -8, t: .32, m: .32, r: 2.4, c: '#d9cfb4' }) }
    if (p.drink) { if (p.tea <= 0 || p.hp >= 100 || busy(p)) p.drink = false; else { const h = Math.min(SIP * dt, p.tea, 100 - p.hp); p.hp += h; p.tea -= h; if (p === me) track('tea', h); if ((p.gulp = (p.gulp || 0) - dt) <= 0) { p.gulp = .5; gulp(p) } if (p.tea <= .01) p.tea = 0 } } else p.gulp = 0;
    if (p.patching > 0) { if (p.patch < 1 || p.pads >= p.padmax) p.patching = 0; else if ((p.patching -= dt) <= 0) { p.patch--; p.pads++; p.padhp = 25; shieldFx(p, 'up'); for (let i = 0; i < 5; i++) fx.push({ k: 'plus', x: p.x + rnd(-14, 14), y: p.y - rnd(4, 30), t: .6, m: .6, c: '#8fd0ff' }); if (p === me) { track('patch', 1); snd('fix', .6) } p.patching = p.patch > 0 && p.pads < p.padmax ? FIX : 0 } }
    // picking a teammate up, and bleeding while you are down
    if (p.help) { const q = p.help; if (q.out || !q.down || p.down || p.roll > 0 || p.drink || p.cart || dist(p, q) > 62) p.help = null; else if ((q.rev += dt / 3.6) >= 1) { p.help = null; pickUp(q, p) } }
    if (p.down) { if (!P.some(o => o.help === p)) { p.rev = 0; p.hp -= 3.2 * dt } if (p.hp <= 0) { fell(p, p.downBy); continue } }
    if (p.wet && p.moving && Math.random() < dt * 9) fx.push({ k: 'ring', x: p.x, y: p.y, t: .7, m: .7 }); if (p.roll > 0) { const k = 1 - p.roll / FLIP; if (k > .52 && k < .8 && Math.random() < dt * 34) puff(p.x, p.y, 1, '#d9c8a8'); } sparkle(p, dt);
    if (!p.bot) for (const it of items) if (it.mine === p && dist(it, p) > 74) it.mine = null; if (!p.bot || (p.lk9 = (p.lk9 || Math.random() * .1) - dt) <= 0 && (p.lk9 = .1)) for (const it of items) if (it.k !== 'gun' && it.mine !== p && !p.down && Math.abs(it.x - p.x) < 34 && Math.abs(it.y - p.y) < 34 && wants(p, it) && freeFor(p, it) && (it.k !== 'pad' || p.bot || !p.padmax)) { take(p, it); break }
    for (const m of marbles) if (!(m.fly > 0) && Math.abs(m.x - p.x) < 17 && Math.abs(m.y - p.y) < 14 && (m.arm <= 0 || m.o !== p) && p.slip <= 0 && p.roll <= 0 && !p.cart && !p.down) { p.slip = SLIP; p.fell = false; p.drink = false; p.patching = 0; p.roll = 0; p.vx = (p.mx || 0) * 1.4; p.vy = (p.my || 0) * 1.4; m.gone = true; fx.push({ k: 'peel', x: m.x, y: m.y, vx: (p.mx || 60) * .8, t: .75, m: .75 }); snd('slip', .8*vol(p), {p}); if (p === me) say('You slipped on a banana', 1.4); break }
    for (const o of pots) if (o.t > 0 && Math.hypot(o.x - p.x, o.y - p.y) < 85) { if (p.hp < 100 && !p.down) { o.lit = true; p.hp = Math.min(100, p.hp + 5 * dt) } }
    if (Math.hypot(p.x - zone.x, p.y - zone.y) > zone.r) { p.hp -= [2.5, 4, 6, 9, 12, 16][stage] * dt; if (p === me && Math.random() < dt * 2) { hurtT = .25; snd('low', .5) } if (p.hp <= 0) fell(p) }
  }
  for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) { const a = P[i], b = P[j]; if (a.out || b.out || a.fly || b.fly || a.cart || b.cart || Math.abs(a.x - b.x) > 28) continue; const d = dist(a, b); if (d < 27 && d > 0) { const k = (27 - d) / 2 / d; a.x -= (b.x - a.x) * k; a.y -= (b.y - a.y) * k; b.x += (b.x - a.x) * k; b.y += (b.y - a.y) * k; push(a, R0); push(b, R0) } }
  for (const c of carts) { if (c.hp <= 0 && !c.gone) { c.gone = true; if (c.rider) c.rider.cart = null; boom(c.x, c.y, 80, 25, null) } } carts = carts.filter(c => !c.gone);
  for (const o of pots) if (o.lit && o.t > 0) o.t -= dt; for (const m of marbles) { m.arm -= dt; if (m.fly > 0) { m.fly -= dt; const k = 1 - clamp(m.fly / .38, 0, 1); m.x = lerp(m.sx, m.tx, k); m.y = lerp(m.sy, m.ty, k); if (m.fly <= 0) { m.land = .2; snd('splat', .5*vol(m), {p:m}) } } else if (m.land > 0) m.land -= dt } marbles = marbles.filter(m => !m.gone); for (const o of solids) if (o.hit > 0) o.hit -= dt;
  for (const b of bangs) { b.t += dt; const k = Math.min(1, b.t / .6); b.x = lerp(b.sx, b.tx, k); b.y = lerp(b.sy, b.ty, k); if (k >= 1 && !b.hit) { b.hit = 1; puff(b.x, b.y, 3, '#d9c8a8'); snd('clunk', .6*vol(b), {p:b}) } if (b.gas ? b.t > .8 : b.t > 1.05) { b.gone = true; b.gas ? gasOut(b.x, b.y, b.o) : boom(b.x, b.y, 125, 85, b.o) } } bangs = bangs.filter(b => !b.gone); gasStep(dt);
  for (const s of shots) stepShot(s, dt); shots = shots.filter(s => !s.gone);
  for (const f of fx) { f.t -= dt; if (f.k === 'sk5') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .93; f.vy = f.vy * .93 + 260 * dt } if (f.k === 'puff') { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= .94; f.vy *= .94 } if (f.k === 'chip') { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 420 * dt; f.a += 9 * dt } if (f.k === 'plus') f.y -= 34 * dt; stepBit(f, dt) } fx = fx.filter(f => f.t > 0); for (const n of nums) { n.t -= dt; n.x += n.vx * dt; n.y += n.vy * dt; n.vx *= Math.exp(-3 * dt); n.vy = n.vy * Math.exp(-4.4 * dt) - 5 * dt } if (hitM && (hitM.t -= dt) <= 0) hitM = null; for (const h of hurtFrom) h.t -= dt; hurtFrom = hurtFrom.filter(h => h.t > 0); nums = nums.filter(n => n.t > 0); for (const f of feed) f.t -= dt; feed = feed.filter(f => f.t > 0);
  shake = save.shake ? shake * Math.exp(-9 * dt) : 0; hurtT -= dt; if (PMQ.on) pmTick(dt);
}
// every gulp is loud: enemies within earshot come and look
function gulp(p) { const v = p === me ? 1 : me ? clamp(1 - dist(p, me) / 680, 0, 1) : 0; if (v > .02) { snd('gulp', .8*v, {p}) } fx.push({ k: 'plus', x: p.x + rnd(-13, 13), y: p.y - rnd(30, 46), t: .75, m: .75, c: '#7dff9a' }); if (p !== me && !P.some(q => ally(q, me) && dist(p, q) < 680)) return; for (const q of P) if (q.bot && !q.out && !q.fly && !q.foe && !ally(p, q) && dist(p, q) < 680 && Math.random() < .16) { q.last = { x: p.x, y: p.y }; q.lastT = time } }
function stepShot(s, dt) {
  const w = GUNS[s.w]; if (w.bee) { let f = null, m = 260; for (const q of P) if (q !== s.o && !q.out && !ally(q, s.o)) { const d = dist(q, s); if (d < m) { m = d; f = q } } if (f) { const a = Math.atan2(s.vy, s.vx); let d = Math.atan2(f.y - s.y, f.x - s.x) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); const b = a + clamp(d, -4.2 * dt, 4.2 * dt); s.vx = Math.cos(b) * w.spd; s.vy = Math.sin(b) * w.spd } }
  const L = Math.hypot(s.vx, s.vy) * dt, n = Math.max(1, Math.ceil(L / 11)); s.left -= L;
  for (let i = 0; i < n; i++) {
    s.x += s.vx * dt / n; s.y += s.vy * dt / n;
    if (!(w.boom && s.left > 0 && s.left < s.max * .0)) for (const o of near(s.x, s.y, 4)) if (stops(o) && (o.r ? Math.hypot(s.x - o.x, s.y - o.y) < o.r + 3 : s.x > o.x - 3 && s.x < o.x + o.w + 3 && s.y > o.y - 3 && s.y < o.y + o.h + 3)) { if (o.k === 'supply') hitDrop(o.d, s.d, s.o); else if (!hitThing(o, s.d, s.o, s.x, s.y)) hitWall(o, s.x, s.y); return endShot(s, w) }
    for (const q of P) if (q !== s.o && !q.out && !q.fly && !evade(q) && !ally(q, s.o) && Math.abs(q.x - s.x) < 15.5 && s.y - q.y > -38 && s.y - q.y < 14.5 && clear(s, q, 'bul')) { if (!w.boom) { const fall = w.pel > 1 || w.a === 'light' ? clamp(1.3 - (1 - s.left / s.max) * .6, .7, 1) : 1; cause = s.w; hurt(q, s.d * fall, s.o); cause = null } return endShot(s, w) }
  }
  if (s.left <= 0) endShot(s, w);
}
function endShot(s, w) { s.gone = true; if (s.wr) burst5(s); if (w.boom) boom(s.x, s.y, w.boom, s.d, s.o) }
function puff(x, y, n, c) { n = fewer(n); for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(20, 120), t = rnd(.25, .6); fx.push({ k: 'puff', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7 - 20, t, m: t, r: rnd(3, 8), c }) } }

// ---------- drawing ----------
const glow = document.createElement('canvas'); glow.width = glow.height = 256; { const q = glow.getContext('2d'), d = q.createRadialGradient(128, 128, 0, 128, 128, 128); d.addColorStop(0, '#fff'); d.addColorStop(.45, '#ffffffb0'); d.addColorStop(1, '#fff0'); q.fillStyle = d; q.fillRect(0, 0, 256, 256) }
const warm = document.createElement('canvas'); warm.width = warm.height = 128; { const q = warm.getContext('2d'), d = q.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#ffb95a66'); d.addColorStop(1, '#ffb95a00'); q.fillStyle = d; q.fillRect(0, 0, 128, 128) }
// standing at a doorway, on any side of it, opens the roof too. 0 = open, 1 = closed
function peekAt(p) { let b = null, m = 118; for (const h of HOUSES) if (p.x > h.x - 130 && p.x < h.x + h.w + 130 && p.y > h.y - 130 && p.y < h.y + h.h + 130) for (const d of doorsOf(h)) { const q = Math.hypot(d.x - p.x, (d.y - p.y) * (d.s === 's' ? .82 : 1)); if (q < m) { m = q; b = h } } return b ? { h: b, k: clamp((m - 78) / 40, 0, 1) } : null }
function render(dt) {
  const w = cv.clientWidth, h = cv.clientHeight, dpr = pxScale(); if (cv.width !== (w * dpr | 0) || cv.height !== (h * dpr | 0)) { cv.width = w * dpr | 0; cv.height = h * dpr | 0; shade.width = Math.ceil(w / 2); shade.height = Math.ceil(h / 2) }
  const eye = state === 'menu' ? null : (state === 'over' || me && me.out) && watch ? (watch.out ? (watch = nextEye(watch)) : watch) : me, air = eye ? airOf(eye) : 0, z = clamp(Math.max(w / 1180, h / 760), .55, 2.2) * lerp(1, .5, air) * (view.sc = lerp(view.sc ?? 1, eye && eye === me && !eye.fly && !eye.out ? scoped(eye) : eye && eye !== me ? WAT.z : 1, 1 - Math.exp(-7 * dt))); view.z = z;
  if (eye) { const k = 1 - Math.exp(-(eye.fly ? 10 : 16) * dt); view.x = lerp(view.x, eye.x, k); view.y = lerp(view.y, eye.y - 10, k) } else { const t = performance.now() / 1000; view.x = WX(2200) + Math.cos(t * .05) * 420; view.y = WY(2060) + Math.sin(t * .07) * 260 }
  const t = eye ? time : performance.now() / 1000, X0 = view.x - w / 2 / z, Y0 = view.y - h / 2 / z, X1 = X0 + w / z, Y1 = Y0 + h / z, on = (x, y, m = 80) => x > X0 - m && x < X1 + m && y > Y0 - m && y < Y1 + m + 60, sx = rnd(-shake, shake) * .5, sy = rnd(-shake, shake) * .5;
  const base = c => c.setTransform(dpr * z, 0, 0, dpr * z, (w / 2 - (view.x + sx) * z) * dpr, (h / 2 - (view.y + sy) * z) * dpr);
  g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#4fb0d6'; g.fillRect(0, 0, cv.width, cv.height); base(g); if (X0 < 0 || Y0 < 0 || X1 > S || Y1 > S) { shoreline(g, t, X0, Y0, X1, Y1); if (Y1 > S) offshore(g, t, X0, Y0, X1, Y1) }
  for (let i = Math.max(0, X0 / CH | 0); i <= Math.min(CN - 1, X1 / CH | 0); i++) for (let j = Math.max(0, Y0 / CH | 0); j <= Math.min(CN - 1, Y1 / CH | 0); j++) g.drawImage(groundChunk(i, j), i * CH, j * CH, CH + .6, CH + .6);
  if (fxOn('water')) waterLight(g, t, X0, Y0, X1, Y1);
  for (const m of marbles) if (on(m.x, m.y)) drawPeel(g, m, t); if (eye === me && me && !me.fly && !me.out && me.slot === 3 && thrOf(me) === 'marble' && !me.drink && !me.cart) aimPeel(g, me, t);
  for (const b of bangs) blastRing(g, b.tx, b.ty, b.gas ? GASR : 125, t, clamp(b.t * 6, 0, 1), b.o === me || ally(b.o, me), b.gas); if (eye === me && me && !me.fly && !me.out && me.slot === 3 && ['bang', 'gas'].includes(thrOf(me)) && !me.drink && !me.cart) aimBang(g, me, t, thrOf(me) === 'gas'); for (const c of clouds) if (on(c.x, c.y, GASR + 60)) gasFloor(g, c, t);
  for (const f of fx) if (f.k === 'scorch') drawScorch(g, f);
  for (const f of fx) if (f.k === 'ring') { g.globalAlpha = f.t / f.m * .7; g.strokeStyle = '#cfefff'; g.beginPath(); g.ellipse(f.x, f.y, 24 - f.t * 18, 13 - f.t * 10, 0, 0, TAU); g.stroke(); g.globalAlpha = 1 }
  const vis = o => !eye || eye.fly || o === eye || clear(eye, o), list = [], roofs = [], inHouse = eye && !eye.fly && houseAt(eye), peek = eye && !eye.fly && !inHouse ? peekAt(eye) : null, myHouse = inHouse || peek?.h;
  for (const it of items) if (on(it.x, it.y) && vis(it)) list.push([it.y - 30, () => drawItem(g, it, t)]);
  for (const o of near((X0 + X1) / 2, (Y0 + Y1) / 2, Math.max(w, h) / z / 2 + 170)) {
    if (o.k === 'wall' || o.k === 'win') { const a = o.house !== myHouse || o.w <= o.h ? 1 : o.inr ? (eye.y < o.y + 4 && eye.y > o.y - 74 ? .42 : 1) : o.y > o.house.y + o.house.h / 2 ? .5 : 1; list.push([o.y + o.h - (o.k === 'win' ? 0 : 0), () => drawWall(g, o, a)]) }
    else if (o.k === 'tree') { const s = treeSprite(o.v), q = o.s, cov = eye && !eye.fly && Math.abs(eye.x - o.x) < 52 * q && eye.y < o.y && eye.y > o.y - 145 * q; o.al = lerp(o.al ?? 1, cov ? .38 : 1, .15); list.push([o.y, () => { castS(g, o.x + 6, o.y + 3, 36 * q, 12 * q); g.globalAlpha = o.al; g.save(); g.translate(o.x, o.y); g.transform(1, 0, Math.sin(t * 1.1 + o.x) * .018, 1, 0, 0); g.drawImage(s, -75 * q, -150 * q, 150 * q, 170 * q); g.restore(); g.globalAlpha = 1 }]) }
    else list.push([o.r ? o.y + o.r * .3 : o.y + o.h, () => drawSolid(g, o, t)]);
  }
  for (const p of props) if (on(p.x, p.y, 110)) { if (p.k === 'lily' || p.k === 'boat') drawProp(g, p, t); else list.push([p.k === 'door' ? p.y + .5 : p.k === 'rub' ? p.y - 26 : p.y, () => p.k === 'rub' ? drawRubble(g, p) : p.k === 'grave' ? drawGrave(g, p, t) : drawProp(g, p, t)]) }
  for (const b of bushes) if (on(b.x, b.y)) { const inn = eye && !eye.fly && dist(b, eye) < b.r + 4; b.al = lerp(b.al ?? 1, inn ? .5 : 1, .2); list.push([b.y + 16, () => { const s = bushSprite(b.v), q = b.r / 42; g.globalAlpha = b.al; g.save(); g.translate(b.x, b.y); g.transform(1, 0, Math.sin(t * 1.7 + b.x) * (inn ? .06 : .02), 1, 0, 0); g.drawImage(s, -60 * q, -58 * q, 120 * q, 90 * q); g.restore(); g.globalAlpha = 1 }]) }
  for (const o of HOUSES) { const inside = eye && !eye.fly && eye.x > o.x - 6 && eye.x < o.x + o.w + 6 && eye.y > o.y - 6 && eye.y < o.y + o.h + 14; o.fade = lerp(o.fade, inside ? 0 : peek?.h === o ? peek.k : 1, 1 - Math.exp(-9 * dt)); if (o.fade > .02 && o.x < X1 + 60 && o.x + o.w > X0 - 60 && o.y < Y1 + 120 && o.y + o.h > Y0 - 20) { roofs.push(o); list.push([o.y + o.h + .2, () => drawRoof(g, o, t)]) } }
  const lit = l => zone && state !== 'menu' && Math.hypot(l.x - zone.x, l.y - zone.y) > zone.r; for (const l of lamps) if (on(l.x, l.y)) list.push([l.y, () => drawLamp(g, l, lit(l), t)]); for (const o of pots) if (on(o.x, o.y)) list.push([o.y, () => drawPot(g, o, t)]); for (const c of carts) if (on(c.x, c.y) && !c.rider && vis(c)) list.push([c.y, () => drawCart(g, c, t)]);
  for (const c of clouds) if (on(c.x, c.y, GASR + 90)) gasBands(c, t, (y, f) => list.push([y, () => f(g)]));
  const shown = []; if (state !== 'menu') for (const p of P) {
    if (p.fly || !on(p.x, p.y) || p.out && t - p.outT > .85) continue; if (p !== eye && !(ally(p, me) && !p.out)) { if (!vis(p)) continue; if (!p.out && eye && !eye.fly && !sees(eye, p, 2000)) continue; const ho = houseAt(p); if (ho && ho !== myHouse && ho.fade > .5) continue } shown.push(p);
    list.push([p.y, () => { const u = p.down ? null : gunOf(p), jx = p.flash > 0 ? (p.jolt || 0) * p.flash * 38 : 0; if (p.out) g.globalAlpha = clamp((.85 - (t - p.outT)) * 4, 0, 1); const W = inHand(p); inSize(g, p.x, p.y, () => { if (p.pop > 0) { g.save(); g.beginPath(); g.rect(p.x - 40, p.y - 90, 80, 92); g.clip(); drawFolk(g, p.look, p.x, p.y + p.pop * 75, p.a, t, { pads: p.pads, gun: null }); g.restore(); E(g, p.x, p.y + 4, 20, 7, '#6b4a3a', 2) } else {
      if (p.wet) { g.save(); g.beginPath(); g.rect(p.x - 60, p.y - 90, 120, 82); g.clip() } if (p.down) downRing(g, p, t); if (p.cart) { drawFolk(g, p.look, p.x, p.y - 13, p.cart.a, t, { pads: p.pads, gun: null }); g.save(); g.translate(p.x, p.y); g.scale(1 / PS, 1 / PS); g.translate(-p.x, -p.y); drawCart(g, p.cart, t); g.restore() }
      else drawFolk(g, p.look, p.x + jx, p.y, p.a, p.emote ? t - p.emT : t + p.look.skin, { emote: p.emote, wrap: W.wrap, eq: p.drT > 0 ? 1 - p.drT / p.drM : 1, rel: p.rel > 0 && u ? 1 - p.rel / (p.relT || 1) : 0, move: p.moving && !p.out, rev: p.moving && (p.mx || 0) * Math.cos(p.a) < -20, gait: p.out || p.pout || p.cart ? 0 : p.gait || 0, ph: p.ph || 0, turn: p.turn, fc: p.down ? p.cf || p.fc : p.fc, pads: p.pads, gun: p.down || p.help ? null : W.gun, thr: W.thr, tier: W.tier, roll: p.roll > 0 && !(p.swing > 0 && p.slot === 2 && p.roll <= FLIP * FREE) ? p.roll / FLIP : 0, rd: p.rf, out: p.out || !!p.pout, down: p.down && !p.pout, crawl: p.moving, swing: p.swing, sw: p.sw, creep: p.creep, slip: p.slip, fall: p.out || p.pout ? (t - (p.out ? p.outT : p.pout)) / .3 : p.down ? (t - (p.downT ?? -9)) / .27 : 1, drink: p.drink, flash: p.flash, kick: p.kick });
      if (p.wet) g.restore(); drawShield(g, p, t) } }); g.globalAlpha = 1 }]);
  }
  list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
  for (const b of bangs) drawBang(g, b, t);
  const under = s => roofs.some(o => o.fade > .5 && s.x > o.x - 4 && s.x < o.x + o.w + 4 && s.y > o.y - WALL_H - 34 && s.y < o.y + o.h - 2); for (const s of shots) if (on(s.x, s.y) && !under(s)) { const z = s.z ? s.z * Math.max(0, 1 - (s.max - s.left) / 200) : 0; if (z) g.translate(0, -z); drawShot(g, s, t); if (z) g.translate(0, z) }
  for (const f of fx) { const k = f.t / f.m; if (f.k === 'peel') drawSlid(g, f); if (f.k === 'zing') { g.save(); g.translate(f.x, f.y); g.rotate(f.a); g.fillStyle = '#ffffff'; for (let i = 0; i < 9; i++) { const q = -1.9 + i * .475, r0 = lerp(34, 16, k) + (i % 2) * 5, l = (i % 2 ? 9 : 15) * Math.min(1, k * 2.4); g.save(); g.rotate(q); g.beginPath(); g.moveTo(r0, -.8); g.lineTo(r0 + l, -3.2); g.lineTo(r0 + l, 3.2); g.lineTo(r0, .8); g.fill(); g.restore() } g.restore() } if (f.k === 'puff') { g.globalAlpha = k * .85; E(g, f.x, f.y, f.r * (1.5 - k * .5), f.r * (1.5 - k * .5), f.c, 0) } if (f.k === 'muz' && !under(f)) { if (f.z) g.translate(0, -f.z); drawFlash(g, f); if (f.z) g.translate(0, f.z) } if (f.k === 'bit' || f.k === 'fall' || f.k === 'jet') { if (on(f.x, f.y, 160) && !under(f)) drawBit(g, f) } if (f.k === 'soul') drawSoul(g, f); if (f.k === 'sk5') { spark(g, f.x, f.y, f.r * (.4 + k), '#1d1030a0'); spark(g, f.x, f.y, f.r * k, f.c) } if (f.k === 'spk') spark(g, f.x, f.y - (1 - k) * 7, f.r * Math.sin(k * Math.PI), f.c || '#ffffff'); if (f.k === 'hit') drawHit(g, f); if (f.k === 'plus') { g.globalAlpha = Math.min(1, k * 2.4); const q = 4 + (1 - k) * 1.5; for (const [e, c] of [[1.7, '#17151f'], [0, f.c]]) { B(g, f.x - 1.7 - e, f.y - q - e, 3.4 + e * 2, q * 2 + e * 2, 1, c); B(g, f.x - q - e, f.y - 1.7 - e, q * 2 + e * 2, 3.4 + e * 2, 1, c) } } if (f.k === 'grab') { const e = (1 - k) ** 2, x = lerp(f.x, f.to.x, e), y = lerp(f.y - 6, f.to.y - 24, e) - Math.sin((1 - k) * Math.PI) * 14; g.save(); g.translate(x, y); g.scale(1 - e * .6, 1 - e * .6); if (f.it.k === 'gun') { g.scale(.7, .7); g.translate(-GUNS[f.it.w].len * .3, 0); drawGun(g, f.it.w, f.it.r, t, 0) } else g.drawImage(itemSprite(f.it), -20, -22, 40, 40); g.restore() } if (f.k === 'boom') drawBoom(g, f); if (f.k === 'chip') { g.globalAlpha = Math.min(1, k * 2); g.save(); g.translate(f.x, f.y); g.rotate(f.a); B(g, -f.r, -f.r * .4, f.r * 2, f.r * .8, 1, f.c, 1.2); g.restore() } if (f.k === 'take') { g.globalAlpha = k; g.lineWidth = 4 * k; g.strokeStyle = f.c; g.beginPath(); g.ellipse(f.x, f.y, 44 - k * 30, (44 - k * 30) * .55, 0, 0, TAU); g.stroke(); for (let i = 0; i < 5; i++) spark(g, f.x + Math.cos(i * 1.257) * (40 - k * 28), f.y - 10 - (1 - k) * 26 + Math.sin(i * 1.257) * 12, 6 * k, f.c) } g.globalAlpha = 1 }
  // sight shadows
  const q = z / 2; sg.setTransform(1, 0, 0, 1, 0, 0); sg.globalCompositeOperation = 'source-over'; sg.clearRect(0, 0, shade.width, shade.height); sg.setTransform(q, 0, 0, q, w / 4 - (view.x + sx) * q, h / 4 - (view.y + sy) * q); sg.globalCompositeOperation = 'destination-out';
  sg.globalAlpha = 1; sg.globalCompositeOperation = 'source-over';
  if (eye && !eye.fly) {
    sg.fillStyle = 'rgba(22,30,44,.5)'; const far = 2600, ex = eye.x, ey = eye.y, quad = (ax, ay, bx, by) => { const la = Math.hypot(ax - ex, ay - ey) || 1, lb = Math.hypot(bx - ex, by - ey) || 1; sg.moveTo(ax, ay); sg.lineTo(bx, by); sg.lineTo(bx + (bx - ex) / lb * far, by + (by - ey) / lb * far); sg.lineTo(ax + (ax - ex) / la * far, ay + (ay - ey) / la * far); sg.closePath() }; const rocks = []; sg.beginPath();
    for (const o of near(ex, ey, Math.max(w, h) / z / 2 + 200)) if (o.los) { if (o.r) { rocks.push(o); continue } const x0 = o.x, x1 = o.x + o.w, y0 = ey > o.y + o.h ? o.y - 24 : o.y, y1 = o.y + o.h; if (ey > y0) quad(x0, y0, x1, y0); if (ex < x1) quad(x1, y0, x1, y1); if (ey < y1) quad(x1, y1, x0, y1); if (ex > x0) quad(x0, y1, x0, y0) } sg.fill('nonzero');
    sg.globalCompositeOperation = 'source-over'; sg.beginPath(); for (const o of rocks) { const a = Math.atan2(o.y - ey, o.x - ex) + 1.57, r = o.r * .95; quad(o.x + Math.cos(a) * r, o.y + Math.sin(a) * r, o.x - Math.cos(a) * r, o.y - Math.sin(a) * r) } sg.fill('nonzero');
  }
  for (const o of roofs) { sg.globalAlpha = o.fade; sg.globalCompositeOperation = 'destination-out'; sg.fillStyle = '#000'; sg.beginPath(); roofShape(sg, o); sg.fill(); sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1 }
  if (eye && !eye.fly) { for (const o of near(view.x, view.y, Math.max(w, h) / z / 2 + 170).filter(o => o.k === 'tree')) if (o.al > .9 && [0, -34, 34].some(d => clear(eye, { x: o.x + d, y: o.y + 6 }))) { const n = o.s; sg.globalCompositeOperation = 'destination-out'; sg.drawImage(treeSprite(o.v), 0, 0, treeSprite(o.v).width, treeSprite(o.v).height * .74, o.x - 75 * n, o.y - 150 * n, 150 * n, 170 * n * .74); sg.globalCompositeOperation = 'source-over'; sg.globalAlpha = 1 } sg.globalCompositeOperation = 'source-over' }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.imageSmoothingEnabled = true; g.drawImage(shade, 0, 0, w, h); base(g); if (eye && !eye.fly) for (const f of fx) if (f.k === 'heard' && f.o !== eye && on(f.x, f.y) && !shown.includes(f.o)) drawHeard(g, f, eye);
  g.globalCompositeOperation = 'lighter'; for (const l of lamps) if (on(l.x, l.y, 100) && lit(l)) g.drawImage(warm, l.x - 95, l.y - 145, 190, 190); for (const l of doorLights) if (on(l.x, l.y, 100) && lit(l)) g.drawImage(warm, l.x - 52, l.y - 58, 104, 104); for (const l of winLights) if (on(l.x, l.y, 100) && lit(l)) g.drawImage(warm, l.x - 46, l.y - 42, 92, 84); g.globalCompositeOperation = 'source-over';
  drawStrings(g, t, on, eye); drawAir(g, t, X0, Y0, X1 - X0, Y1 - Y0, !fxOn('air') || !!inHouse);
  if (state !== 'menu' && zone) drawStorm(g, t, X0, Y0, X1, Y1, on, eye);
  if (state !== 'menu') drawDropSky(g, t, on); drawSky(g, t, air, X0, Y0, X1, Y1, on);
  g.textAlign = 'center'; for (const p of shown) if (p !== me && !p.out && p.pop <= 0) { const mine = ally(p, me), y = p.y - (p.down ? 54 : 71) - (p.roll > 0 ? 14 : 0); label(p.name, p.x, y, 13, mine ? TEAMC[p.mate] : '#fff3dc'); if (mine) lifeBar(g, p, p.x, y + 4) } for (const p of shown) if (p.talk && !p.out) chatBub(g, p, p.x, p.y - (p.down ? 54 : 71) - (p.roll > 0 ? 14 : 0) - (p === me ? 2 : 14));
  drawNums(g);
  if (state === 'play' && me && !me.fly) {
    const dd = !me.cart && nearest(drops, me, 82, o => o.on), it = !dd && nearest(items, me, 62, o => o.k === 'gun' || o.k === 'pad'), c = !dd && !it && !me.cart && nearest(carts, me, 62, o => !o.rider); const dn = squad > 1 && !me.down && nearest(P, me, 58, o => o !== me && o.down && !o.out && ally(o, me)); near1 = !me.down && !me.help && (dn || dd || it || c); near1 ? ask(dd, it, c, dn) : ask();
  }
  if (me?.fly || me?.out || state !== 'play') { near1 = null; ask() }
  pingStep(); g.setTransform(dpr, 0, 0, dpr, 0, 0); if (state !== 'menu' && me && (PNG9.list.length || PNG9.down)) pingDraw(g, w, h); if (eye && !eye.fly && zone && Math.hypot(eye.x - zone.x, eye.y - zone.y) > zone.r) stormScreen(g, t, w, h); if (hurtT > 0) { const d = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .35, w / 2, h / 2, Math.max(w, h) * .65); d.addColorStop(0, '#ff3a4a00'); d.addColorStop(1, `rgba(255,58,74,${clamp(hurtT * 1.3, 0, .45)})`); g.fillStyle = d; g.fillRect(0, 0, w, h) }
  if (state === 'play') { wayBack(g, w, h, z); hurtArcs(g, w, h, z); if (squad > 1) mateMarks(g, w, h, z) }
  if (state === 'play' && (!touch.on || padOn) && !me.fly && !me.out && !me.down && !invOn) { const { x: ux, y: uy } = curOf(), wx = view.x + (ux - w / 2) / z, wy = view.y + (uy - h / 2) / z, hot = shown.some(p => !ally(p, me) && !p.out && Math.abs(p.x - wx) < 20 && wy > p.y - 56 && wy < p.y + 6); { const gd = Math.hypot(wx - me.x, wy - me.y + 16), so = spreadOf(me); drawCursor(g, ux, uy, 0, hot, Math.min(110, Math.tan(so) * gd * z), gunOf(me) && gd > rangeOf(me) + 30) } if (hitM) hitCross(g, ux, uy) } else if (hitM && state === 'play' && touch.on) hitCross(g, w / 2 + Math.cos(me.a) * 90, h / 2 - 20 + Math.sin(me.a) * 90)
}
// ---- hits you can read at a glance ----
function drawHit(g, f) { const k = 1 - f.t / f.m, r = f.r * (.5 + k * .7); g.globalAlpha = 1 - k * k; g.save(); g.translate(f.x, f.y); g.rotate(f.a + k * .5); for (const [q, c] of [[1.28, '#17151f'], [1, f.c], [.5, '#ffffff']]) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, R = (i % 2 ? .42 : i % 4 ? .8 : 1.05) * r * q; g.lineTo(Math.cos(a) * R, Math.sin(a) * R) } g.fill() } g.restore(); g.globalAlpha = 1 }
const NUMC = { '': '#ffffff', plate: '#8fd0ff', ko: '#ff5a4a', me: '#ff8a7a' };
function drawNums(g) { for (const n of nums) { const age = n.m - n.t, d = Math.max(1, Math.round(n.d)), pop = 1 + Math.max(0, 1 - age / .13) * .85, px = (n.b ? 15 : Math.min(33, 17 + d * .16) + (n.k === 'ko' ? 5 : 0)) * pop; g.globalAlpha = clamp(n.t * 3, 0, 1); label(n.b ? '-' + d : d, n.x, n.y, px, !n.k && d >= 40 ? '#ffd84a' : NUMC[n.k]); g.globalAlpha = 1 } }
function hitCross(g, x, y) { const k = hitM.t / hitM.m, a = 7 + (1 - k) * 5, b = a + 9 + (hitM.m > .3 ? 5 : 0); g.lineCap = 'round'; g.globalAlpha = Math.min(1, k * 2.2); for (const [lw, c] of [[7, '#17151f'], [3.6, hitM.c]]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); for (const [i, j] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { g.moveTo(x + i * a, y + j * a); g.lineTo(x + i * b, y + j * b) } g.stroke() } g.globalAlpha = 1 }
// red arcs around you point at whoever is hitting you
function hurtArcs(g, w, h, z) { if (!me || me.out) return; const x = (me.x - view.x) * z + w / 2, y = (me.y - 26 - view.y) * z + h / 2; g.lineCap = 'round'; for (const f of hurtFrom) { const a = f.by.out ? f.a : f.a = ang(me, f.by), k = clamp(f.t * 1.6, 0, 1), R = 92 + (1 - k) * 10; g.globalAlpha = k; for (const [lw, c] of [[13, '#17151f'], [8, '#ff4a4a']]) { g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.arc(x, y, R, a - .36, a + .36); g.stroke() } g.save(); g.translate(x + Math.cos(a) * (R + 15), y + Math.sin(a) * (R + 15)); g.rotate(a); Poly(g, [[8, 0], [-5, -8], [-5, 8]], '#ff4a4a'); g.restore() } g.globalAlpha = 1 }
function lifeBar(g, p, x, y) { const W = 44, sh = p.pads > 0 ? (p.pads - 1) * 25 + p.padhp : 0; g.fillStyle = INK; g.fillRect(x - W / 2 - 2, y - 2, W + 4, sh ? 11 : 7.5); g.fillStyle = p.down ? '#ff5c6c' : ally(p, me) ? '#7dff9a' : '#ff8a6a'; g.fillRect(x - W / 2, y, W * clamp(p.hp / 100, 0, 1), 3.5); if (sh) { g.fillStyle = '#7cc4ff'; g.fillRect(x - W / 2, y + 5, W * sh / 75, 3) } }
function downRing(g, p, t) { const mine = ally(p, me), c = mine ? '#8dff9a' : '#ff6a5a'; g.strokeStyle = c; g.lineWidth = 2.4; g.globalAlpha = .55 + Math.sin(t * 5) * .25; g.beginPath(); g.ellipse(p.x, p.y, 40, 17, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; if (p.rev > 0) { g.lineWidth = 5; g.beginPath(); g.ellipse(p.x, p.y, 40, 17, 0, -1.57, -1.57 + p.rev * TAU); g.stroke() } }
// teammates outside the picture: their name at the edge of the screen
function mateMarks(g, w, h, z) { for (const p of mates(me)) { if (p.out || p.fly === 2) continue; const x = (p.x - view.x) * z + w / 2, y = (p.y - 30 - view.y) * z + h / 2; if (x > 20 && x < w - 20 && y > 20 && y < h - 20) continue; const a = Math.atan2(y - h / 2, x - w / 2), k = Math.min((w / 2 - 46) / Math.abs(Math.cos(a) || 1e-6), (h / 2 - 84) / Math.abs(Math.sin(a) || 1e-6)), u = w / 2 + Math.cos(a) * k, v = h / 2 + Math.sin(a) * k; g.save(); g.translate(u, v); g.rotate(a); g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = INK; const A = [[13, 0], [-7, -9], [-7, 9]]; g.beginPath(); A.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); Poly(g, A, p.down && time % .6 < .3 ? '#ff5c6c' : TEAMC[p.mate]); g.restore(); label(p.name, clamp(u, 40, w - 40), v + 24, 13, TEAMC[p.mate]) } }
function label(s, x, y, px, c) { g.font = `400 ${px}px 'Lilita One',sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = px * .3; g.strokeStyle = INK; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y) }

// ---------- where you are ----------
let hereP = null, hereT = {}, hereOff = 0, seenH = new Set();
const streetAt = (x, y) => { for (const s of STREETS) if (polyDist(s.p, x, y) < 66) return s.n; return '' };
function hereNow(dt) {
  if (hereOff > 0 && (hereOff -= dt) <= 0) $('poi').classList.remove('on'); if (!me || me.fly || me.out || state !== 'play') return;
  const h = houseAt(me); if (h && !seenH.has(h.id)) { seenH.add(h.id); track('crate', 1) }
  const p = placeAt(me.x, me.y); if (!p || p === hereP) return; hereP = p; if (time - (hereT[p.n] ?? -99) < 50) return; hereT[p.n] = time; $('poiN').textContent = p.n; $('poi').classList.add('on'); hereOff = 3.4; snd('place', .5); 
}

// ---------- map and HUD ----------
let near1 = null, lite = false;

// ---------- input ----------
addEventListener('keydown', e => {
  if (state === 'pre') return preKey(e); if (e.target.matches?.('input')) return; if (state !== 'play') return; if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); keys[e.code] = true; if (e.repeat) return;
  const a = actOf(e.code); if (a) act(a);
});
// every action can sit on any key or mouse button; the choice is saved
const KEYS0 = { up: 'KeyW', left: 'KeyA', down: 'KeyS', right: 'KeyD', roll: 'Space', creep: 'ShiftLeft', use: 'KeyE', load: 'KeyR', s2: 'Digit1', s0: 'Digit2', s1: 'Digit3', s3: 'Digit4', tea: 'KeyQ', patch: 'KeyC', bang: 'KeyF', marb: 'KeyG', gasb: 'KeyV', last: 'KeyX', ping: 'KeyZ', inv: 'Tab', map: 'KeyM', emote: 'KeyT' }, FIXED = { Digit5: 'tea', Digit6: 'patch', KeyI: 'inv', Mouse1: 'ping', Mouse2: 'creep' };
const dirX = () => (keys[keyOf('right')] || keys.ArrowRight ? 1 : 0) - (keys[keyOf('left')] || keys.ArrowLeft ? 1 : 0), dirY = () => (keys[keyOf('down')] || keys.ArrowDown ? 1 : 0) - (keys[keyOf('up')] || keys.ArrowUp ? 1 : 0);
const keyOf = a => save.keys?.[a] || KEYS0[a], actOf = c => Object.keys(KEYS0).find(a => keyOf(a) === c) || FIXED[c];
const codeName = c => c.startsWith('Key') ? c.slice(3) : c.startsWith('Mouse') ? { 1: 'Middle click', 2: 'Right click' }[c[5]] || 'Mouse ' + (+c[5] + 1) : ({ ShiftLeft: 'Shift', ShiftRight: 'R Shift', ControlLeft: 'Ctrl', ControlRight: 'R Ctrl', AltLeft: 'Alt', AltRight: 'R Alt', CapsLock: 'Caps', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/', Backslash: '\\' }[c] || c.replace('Digit', '').replace('Numpad', 'Num ')), keyName = a => padOn ? { use: 'X', tea: 'Y', patch: 'B', roll: 'A', load: 'X' }[a] || '' : codeName(keyOf(a));
// what you ask for in the middle of a roll happens when your feet are down
const LATER = ['bang', 'gasb', 'marb', 'load', 'tea', 'patch'], lateAct = p => { const a = p.lq; if (a && !tied(p) && (p.roll <= 0 || LATER.indexOf(a) < 3)) { p.lq = null; act(a) } };
function act(a) {
  if (state !== 'play' || me.out) return; if (me.fly) { if (a === 'roll' || a === 'use') jumpOff(me); if (a === 'map') { $('full').hidden = !$('full').hidden; if (!$('full').hidden) say('Click the map to mark a landing spot', 3) } return } if (a === 'map') { if (invOn) openInv(false); return void ($('full').hidden = !$('full').hidden) } if (a === 'creep' && touch.on) { touch.creep = !touch.creep; document.querySelector('[data-act=creep]')?.classList.toggle('on', touch.creep); return } if (me.down) return; if (a === 'inv') return openInv();
  if (me.roll > 0 && (LATER.indexOf(a) > 2 || LATER.includes(a) && tied(me))) return void (me.lq = a);
  if (a === 'roll') { const n = rollTap(me, time); if (n) doRoll(me, me.indx || 0, me.indy || 0, n > 1) } if (a === 'use') use(me);
  if (a === 'tea') { if (me.drink) me.drink = false; else if (me.tea < 1) say('No juice left', 1.2); else if (me.hp >= 100) say('Health is full', 1); else if (!me.cart && !busy(me)) { me.drink = true; me.rel = 0; me.patching = 0; me.help = null } }
  if (a === 'patch') { if (me.patching > 0) me.patching = 0; else if (!me.padmax) say('Find a vest first', 1.2); else if (me.pads >= me.padmax) say('Armor is full', 1); else if (me.patch < 1) say('No armor plates', 1.2); else if (!me.cart && !busy(me)) { me.patching = FIX; me.drink = false; me.rel = 0 } }
  if (a === 'load') { me.drink = false; startReload(me) } if (a === 'bang') throwBang(me, !me.bang && me.gas > 0); else if (a === 'gasb') throwBang(me, true); else if (a === 'marb') dropMarbles(me); if (a === 'emote' && !me.cart) { me.emote = me.emote ? null : save.emote; me.emT = time }
  if (a === 'last') setSlot(me, me.prev !== undefined && me.prev !== me.slot && (me.prev > 1 || me.guns[me.prev]) ? me.prev : [0, 1, 2].find(s => s !== me.slot && (s > 1 || me.guns[s])));
  if (a === 'swap' || a === 'back') { const at = HOT.indexOf(me.slot); for (let i = 1; i < 4; i++) { const s = HOT[(at + (a === 'back' ? 4 - i : i)) % 4]; if (s === 2 || s === 3 && thrOf(me) || me.guns[s]) { setSlot(me, s); break } } } if (a[0] === 's' && a.length === 2) pickSlot(+a[1]);
}
// the cursor: a ring with four ticks across it and a dot, light with a thin dark edge. It opens up while you spray and turns red on a target.
const curOf = () => { if (!padOn) return mouse; const w = cv.clientWidth / 2, h = cv.clientHeight / 2, m = state === 'pre' ? pre.all[0] : me, c = state === 'pre' ? pre.cam : view, z = state === 'pre' ? pre.z : view.z; return { x: w + (m.x - c.x) * z + padAim.x, y: h + (m.y - GUNY - c.y) * z + padAim.y } };
// the cursor: a ring with a dot, and four marks that stand as far apart as the shots can really spread. Grey marks: too far for this gun
function drawCursor(g, x, y, open = 0, hot = false, gap = 0, far = false) {
  const k = save.gfx.xs / 100, r = (9.5 + open * 8) * k, c = hot ? '#ff5a4a' : XHAIR[save.gfx.xc], R = Math.max(r, gap + 5 * k); g.save(); g.translate(x, y); g.lineCap = 'round'; for (const [e, col] of [[2.6 * k, '#1b1d29'], [0, c]]) { g.strokeStyle = g.fillStyle = col; g.lineWidth = 2.1 * k + e; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); if (far && !e) g.strokeStyle = '#a9a6b8'; g.lineWidth = 2.5 * k + e; g.beginPath(); for (let i = 0; i < 4; i++) { const u = Math.cos(i * 1.5708), v = Math.sin(i * 1.5708); g.moveTo(u * (R - 4 * k), v * (R - 4 * k)); g.lineTo(u * (R + 4.6 * k), v * (R + 4.6 * k)) } g.stroke(); if (R > r + 9 * k) { g.lineWidth = 1.8 * k + e * .8; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(0, 0, R, i * 1.5708 - .3, i * 1.5708 + .3); g.stroke() } } g.beginPath(); g.arc(0, 0, 1.7 * k + e / 2, 0, TAU); g.fill() } g.restore();
}
// a shot from somewhere you cannot see: the flash, and rings of sound going out
function drawHeard(g, f, eye) { const k = 1 - f.t / f.m, a = Math.atan2(eye.y - f.y, eye.x - f.x); g.globalAlpha = 1 - k; spark(g, f.x, f.y, 24 * (1 - k * .5), '#ffb52e'); spark(g, f.x, f.y, 14 * (1 - k * .5), '#fff6d0'); g.lineCap = 'round'; for (const q of [0, 1]) { g.strokeStyle = '#ffe9b0'; g.lineWidth = 4 - q; g.beginPath(); g.arc(f.x, f.y, 26 + q * 14 + k * 26, a - .55, a + .55); g.stroke() } g.globalAlpha = 1 }
// with a controller the right stick carries the same cursor round you: the further you push, the further it goes
const padAim = { x: 120, y: 0 };
// The thumb that aims also presses A. So when it leaves the stick the gun keeps pointing where you aimed: through the whole roll, a moment after landing, and for as long as you keep firing. If you had somebody in your sights it stays on them.
const aimHeld = (p, t = time) => { const e = t - (p.aimT ?? -9); return e < (p.roll > 0 || t - (p.landT ?? -9) < .6 || touch.fire ? 3.5 : .9) };
function padCursor(dt) {
  if (!padOn) return; const l = Math.min(1, Math.hypot(touch.ax, touch.ay)), m = Math.min(cv.clientWidth, cv.clientHeight), R = l ? lerp(m * .14, m * .4, l) : m * .2, p = state === 'pre' ? pre?.all[0] : me, a = l ? Math.atan2(touch.ay, touch.ax) : p?.a ?? 0, k = 1 - Math.exp(-(l ? 22 : 9) * dt); padAim.x = lerp(padAim.x, Math.cos(a) * R, k); padAim.y = lerp(padAim.y, Math.sin(a) * R, k);
}
// a gamepad works too: sticks to move and aim, right trigger fires, Y drinks
let padOn = false, padWas = []; const PADS = { 0: 'roll', 1: 'patch', 3: 'tea', 4: 'back', 5: 'swap', 6: 'bang', 8: 'inv', 10: 'creep', 11: 'ping', 12: 'map', 13: 'emote', 14: 'marb', 15: 'load' };
function padStep() {
  let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(q => q && q.connected && q.axes.length > 3) } catch (e) { } if (!p) return; const z = (x, y) => Math.hypot(x, y) < .22 ? [0, 0] : [x, y], [mx, my] = z(p.axes[0], p.axes[1]), [ax, ay] = z(p.axes[2], p.axes[3]), B = p.buttons.map(b => b.pressed), any = mx || my || ax || ay || B.some(Boolean);
  if (any && !padOn) { padOn = touch.on = true; audio() } if (!padOn) return; touch.mm = inMenus() && state !== 'menu' ? [mx, my, ay] : null; touch.mx = mx; touch.my = my; touch.ax = ax; touch.ay = ay; touch.fire = !!B[7]; keys[keyOf('roll')] = !!B[0] && !invOn; if (touch.mm) { touch.mx = touch.my = touch.ax = touch.ay = 0; touch.fire = false; keys[keyOf('roll')] = false }
  B.forEach((d, i) => { if (!d || padWas[i]) return; if (stopOn() && (i === 1 || i === 9 || i === 8)) return void stopClose(); if (state !== 'pre' && state !== 'play' || party || touch.mm) return padPress(i); if (state === 'play' && i === 9 || state === 'pre' && i === 8) return stopMenu(); if (i === 7) { if (state === 'pre') pre.fq = pre.time; else if (me) me.fq = time } if (state === 'pre') return void (i === 0 ? preFlip() : i === 9 && isleReady()); if (invOn && [0, 1, 2, 3, 8, 9, 12, 13, 14, 15].includes(i)) return invPad(i); if (i === 2) { act(near1 ? 'use' : 'load'); if (!near1 && me?.roll > 0) use(me) } else if (PADS[i]) act(PADS[i]) }); padWas = B;
}
addEventListener('keyup', e => keys[e.code] = false); addEventListener('blur', () => { for (const k in keys) keys[k] = false; mouse.down = held0 = false });
cv.addEventListener('contextmenu', e => e.preventDefault()); cv.addEventListener('wheel', e => { if (state === 'play') { e.preventDefault(); act(e.deltaY < 0 ? 'back' : 'swap') } }, { passive: false });
addEventListener('mousedown', e => { if (e.button && state === 'play') { const c = 'Mouse' + e.button, a = actOf(c); keys[c] = true; if (a) { e.preventDefault(); act(a) } } }); addEventListener('mouseup', e => { if (e.button) keys['Mouse' + e.button] = false });
// The browser only reports the first button pressed and the last one let go. So the left button is read from every mouse event: a click also counts while another button is down, and the gun stops the moment you let go.
let held0 = false; const trig = e => { const d = (e.buttons & 1) === 1; if (d === held0) return; held0 = d; if (!d) return void (mouse.down = false); if (e.target !== cv) return; mouse.down = true; if (state === 'play' && me) me.fq = time; if (pre) pre.fq = pre.time };
addEventListener('dragstart', e => { if (state === 'play' || state === 'pre') e.preventDefault() });
addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { touch.on = true; document.body.classList.add('touch') } else { if (e.button === 0) held0 = false; trig(e) } }, true); const sticks = {}; cv.addEventListener('pointerdown', e => { audio(); if (e.pointerType !== 'touch') { touch.on = padOn = false; mouse.x = e.clientX; mouse.y = e.clientY; return } touch.on = true; document.body.classList.add('touch'); sticks[e.pointerId] = { x: e.clientX, y: e.clientY, l: e.clientX < innerWidth / 2 } });
addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { if (padOn && Math.hypot(e.movementX, e.movementY) > 3) { padOn = touch.on = false; touch.mx = touch.my = touch.ax = touch.ay = 0; touch.fire = false } mouse.x = e.clientX; mouse.y = e.clientY; trig(e); return } const s = sticks[e.pointerId]; if (!s) return; const dx = (e.clientX - s.x) / 46, dy = (e.clientY - s.y) / 46, l = Math.hypot(dx, dy), k = l > 1 ? 1 / l : 1; if (s.l) { touch.mx = l > .2 ? dx * k : 0; touch.my = l > .2 ? dy * k : 0 } else { touch.ax = dx; touch.ay = dy; touch.fire = l > .55 } });
const lift = e => { mouse.down = held0 = false; const s = sticks[e.pointerId]; if (s) { delete sticks[e.pointerId]; if (s.l) touch.mx = touch.my = 0; else { touch.ax = touch.ay = 0; touch.fire = false } } }; addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
// from the plane or the parachute: click the big map to mark where you want to land
$('fullc').addEventListener('pointerdown', e => { if (state !== 'play' || !me?.fly) return; e.stopPropagation(); const r = $('fullc').getBoundingClientRect(), x = (e.clientX - r.left) / r.width * S, y = (e.clientY - r.top) / r.height * S; save.spot = save.spot && Math.hypot(save.spot.x - x, save.spot.y - y) < 130 ? null : { x, y }; snd('ping', .5); hudT = 0 });
document.querySelectorAll('[data-act]').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); act(b.dataset.act) }));

