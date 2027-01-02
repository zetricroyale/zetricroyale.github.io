// How the computer players think. Each one is somebody: a rusher, an all-rounder, a careful one or a sharpshooter. They loot houses, upgrade their guns,
// roll along while they travel, strafe and peek in a fight, run for cover to heal or reload, come looking when they hear shots, and dance now and then.
const PERS = [
  { id: 'rusher', n: 30, agg: .9, care: .15, roll: 1.25, near: .72, loot: .7, late: .35, show: .3 }, { id: 'all', n: 36, agg: .55, care: .45, roll: 1, near: 1, loot: 1, late: 0, show: .14 },
  { id: 'careful', n: 20, agg: .25, care: .85, roll: .7, near: 1.12, loot: 1.2, late: -.5, show: .04 }, { id: 'sharp', n: 14, agg: .45, care: .6, roll: .8, near: 1.35, loot: 1, late: -.2, show: .08 }];
const perOf = () => { let r = Math.random() * 100; const b = PERS.find(q => (r -= q.n) < 0) || PERS[1], j = () => rnd(-.12, .12); return { ...b, agg: clamp(b.agg + j(), 0, 1), care: clamp(b.care + j(), 0, 1), roll: b.roll * rnd(.7, 1.3), near: b.near * rnd(.9, 1.1), dex: rnd(.75, 1.25) } };
// shots that can be heard, for everybody who wants to join in
let NOISE9 = [];
{ const f = fire; fire = p => { const n = shots.length, r = f(p); if (shots.length > n && !(time - (p.nzT ?? -9) < .8)) { p.nzT = time; NOISE9.push({ x: p.x, y: p.y, t: time, o: p }); if (NOISE9.length > 40) NOISE9.shift() } return r } }
const turnTo = (p, a, k) => { let d = a - p.a; d = Math.atan2(Math.sin(d), Math.cos(d)); p.a += clamp(d, -k, k) };
// worth of a gun for swapping: quality first, then how well it does in general
const gunWorth = u => u ? u.r * 1.6 + [1, 1.9, 2, 2.6, 2.1, 2.4, 1.8, 1.2, 2.2, 1.7][u.w] : -1, worst = p => gunWorth(p.guns[0]) < gunWorth(p.guns[1]) ? 0 : 1;
// the strength of both sides as a player would judge it
const mightOf = p => (p.hp + p.pads * 24) * (p.guns[0] || p.guns[1] ? 1 : .35) * (p.skill || 1);
// a spot close by that f cannot see: behind a wall, a tree, a car
function coverFrom(p, f, far = 250) {
  let b = null, bs = 1e9; const t = ang(f, p); for (let i = 0; i < 18; i++) { const r = 60 + (i % 3) * (far - 60) / 2, a = t + (i % 2 ? 1 : -1) * ((i >> 1) * .36), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (terrAt(x, y) === 2 || bump(x, y, 17) || Math.hypot(x - zone.x, y - zone.y) > zone.r - 60 || clear({ x, y }, f)) continue; const s = r + (clear(p, { x, y }, 'bul') ? 0 : 160) - Math.min(180, Math.hypot(x - f.x, y - f.y) * .3); if (s < bs) { bs = s; b = { x, y } } } return b;
}
const openWay = (p, mx0, my0, m = 46) => !bump(p.x + mx0 * m, p.y + my0 * m, 15) && terrAt(p.x + mx0 * m, p.y + my0 * m) !== 2;
// loot that is worth a walk: what is missing first, and only what nobody else is standing on
function lootOf(p, B, armed) {
  const two = p.guns[0] && p.guns[1], need = !armed ? 1700 : (!two || !p.padmax || p.tea < 40) ? 1150 * B.loot : 430, w = two ? worst(p) : 0, have = two ? gunWorth(p.guns[w]) : 0; let b = null, bs = need; for (const o of items) { const d0 = Math.abs(o.x - p.x); if (d0 > bs) continue; if (o === p.shun && time < p.shunT) continue; let d = dist(o, p); if (d > bs) continue; if (o.k === 'gun') { if (two && gunWorth(o) < have + 1.5) continue; d *= two ? .9 : .6 } else if (!wants(p, o)) continue; else if (o.k === 'ammo') { if (armed && !p.guns.some(u => u && GUNS[u.w].a === o.a)) continue; d *= 1.15 } else if (o.k === 'pad') d *= .7; if (d < bs && freeFor(p, o)) { bs = d; b = o } } return b;
}
function think9(p, B, u, W) {
  let f = null, m = 1e9, best = 1e9; for (const q of P) if (q !== p && !q.out && !q.fly && !ally(p, q) && (time > (q.safe || 0) || q === p.foeHint)) { if (q.bot && !ZW && time < (p.calmT || 0) && !hum(q) && !hum(p) && !nearHum(p, 900)) continue; const d = dist(p, q); if (d >= (ZW ? q.bot ? clamp(250 + ZW.clk * 9, 250, 520) : 560 : q.bot ? Math.min(520, 140 + time * .9) : 560) || !sees(p, q, 600)) continue; const s = d + (q.down ? 260 : 0) + (q.hp - 100) * .9 - (q === p.foe ? 90 : 0) - (q === p.foeHint && time - (p.hitT || -9) < 2 ? 120 : 0); if (s < best) { best = s; m = d; f = q } }
  if (!f && p.foeHint && !p.foeHint.out && time - (p.hitT || -9) < 1.2) { p.last = { x: p.foeHint.x, y: p.foeHint.y }; p.lastT = time }
  if (f && f !== p.foe) { p.react = (hum(f) ? rnd(.7, 1.3) : rnd(.3, .75)) / p.skill; p.seeT = 0; p.burst = 0; p.emE = 0 } if (f && !p.guns[0] && !p.guns[1] && m > 95 && p.want) f = null; if (f && !ZW && f.bot && !hum(f) && !hum(p)) { if ((p.brT = (p.brT || 0) + .28) > 5) { p.brT = 0; p.calmT = time + rnd(9, 14); p.last = p.foeHint = null; p.roam = null; f = null } }
  const was = p.foe; p.foe = f; if (f) { p.last = { x: f.x, y: f.y }; p.lastT = time; p.calmS = time }
  // somebody I was fighting just went out: a little dance, if nobody else is around
  if (was && was.out && !f && p.hp > 45 && !p.rsh && Math.random() < B.show * 2.4 && time - (p.emE || 0) > 8 && typeof EMOTES !== 'undefined') { p.emote = pickOf(EMOTES).id; p.emT = time; p.emE = time + rnd(1.3, 2.4) }
  p.err = rnd(-1, 1) * .13 / p.skill;
  const usable = [0, 1].filter(i => p.guns[i] && (p.guns[i].mag > 0 || p.ammo[GUNS[p.guns[i].w].a] > 0)), armed = usable.length > 0;
  if (!usable.includes(p.slot) && p.rel <= 0) setSlot(p, usable.length ? usable[0] : 2);
  else if (f && usable.length > 1) { const o = usable[0] === p.slot ? usable[1] : usable[0], good = i => { const w = GUNS[p.guns[i].w]; return (m < 200 ? (w.pel > 1 ? 3 : w.rate < .2 ? 2 : 1) : (w.pel > 1 ? 0 : w.rng / 400)) - (p.guns[i].mag ? 0 : 4) }; if (p.cd <= 0 && good(o) > good(p.slot) + .8) { p.rel = 0; setSlot(p, o) } }
  // fight, or get out of sight? judged like a person would: who is stronger, how hurt am I, am I out of bullets
  if (f) {
    const edge = mightOf(p) / Math.max(20, mightOf(f)), low = p.hp + p.pads * 16 < 34 + 34 * B.care, dry = p.rel > .35 || u && !u.mag; if (!p.cov && time > (p.covN || 0) && (low && edge < 1.1 + B.care * .5 || dry && Math.random() < .25 + B.care * .5)) { const c = coverFrom(p, f); p.covN = time + rnd(1.6, 3); if (c) { p.cov = c; p.covT = time + rnd(2.2, 4.2); p.path = null } else if (low && edge < .8) { p.run = time + rnd(1.4, 2.6) } }
    if (time > (p.dirT || 0)) { const r = Math.random(); p.side = Math.random() < .62 ? -(p.side || 1) : p.side || 1; p.stp = r < .12 ? 0 : 1; p.inn = rnd(-.5, .5); p.dirT = time + rnd(.22, .95) * (hum(f) ? 1.25 : 1) }
  }
  if (!p.want || !items.includes(p.want) || !freeFor(p, p.want) || Math.random() < .12) p.want = lootOf(p, B, armed);
  const hers = d => !hum(p) && nearHum(d, 2000); if (p.air && (p.air.open || hers(p.air) || p.shun === p.air && time < p.shunT)) p.air = null; if (!p.air && armed && p.hp > 45) for (const d of drops) if (!d.open && !hers(d) && d.t > FLY && (d.pull ??= new Map(P.map(q => [q, Math.random() < .08 + (q.per?.agg || 0) * .16]))).get(p) && dist(p, d) < 1500) p.air = d;
  // shots nearby: the brave come and look, the careful go the other way
  if (!f && armed && !p.nose && p.hp > 60 && !hum(p) && (ZW || time > 60) && !p.rsh) for (const n of NOISE9) if (time - n.t < 1.5 && n.o !== p && !ally(n.o, p)) { const d = dist(n, p); if (d < 260 || d > 1050 || (n.seen ??= new Set()).has(p)) continue; n.seen.add(p); if (Math.random() < B.agg * .09) { p.nose = { x: n.x + rnd(-120, 120), y: n.y + rnd(-120, 120), t: time + rnd(7, 11) }; break } if (d < 600 && Math.random() < B.care * .3) { const a = ang(n, p) + rnd(-.5, .5); p.roam = openSpot(...Object.values(toLand(p.x + Math.cos(a) * 420, p.y + Math.sin(a) * 420, 110)), 60); break } }
  if (p.nose && (time > p.nose.t || dist(p, p.nose) < 120 || f)) p.nose = null;
  // late in the match the careful ones sit tight in a good spot
  if (!f && armed && !ZW && stage >= 2 && !p.hold && !p.rsh && !hum(p) && p.hp > 70 && time > (p.holdN || 0) && Math.random() < B.care * .05) { p.hold = time + rnd(5, 13); p.holdN = p.hold + rnd(8, 20) } if (p.hold && (time > p.hold || f || p.rsh || time - (p.hitT || -9) < 1)) { p.hold = 0; p.creep = false }
  if (!p.roam || dist(p, p.roam) < 80 || p.rsh && Math.hypot(p.roam.x - next.x, p.roam.y - next.y) > next.r) p.roam = roamOf(p);
}
brain = function (p, dt) {
  if (p.down) { const q = nearest(P, p, 900, o => o !== p && ally(o, p) && !o.out && !o.down); return walk(p, ...(q && dist(p, q) > 52 ? goTo(p, q, dt) : [0, 0]), dt) }
  const B = p.per ??= perOf(); p.think -= dt; const u = gunOf(p), W = u && GUNS[u.w]; if (p.think <= 0) { p.think = rnd(.18, .38); think9(p, B, u, W) }
  if (p.emote && p.emE && (time > p.emE || p.foe || p.rsh || time - (p.hitT || -9) < .3)) { p.emote = null } if (p.emote && time < (p.emE || 0)) return walk(p, 0, 0, dt);
  if (p.react > 0) p.react -= dt;
  const nd = Math.hypot(p.x - next.x, p.y - next.y), outNext = nd > next.r * .92, outNow = Math.hypot(p.x - zone.x, p.y - zone.y) > zone.r - 40, rush = outNow || outNext && (shrinking || zt < nd / 190 - next.r / 260 + 6 - B.late * 9), f = p.foe; p.rsh = rush; let mv = [0, 0], look = null;
  const hitAgo = time - (p.hitT || -9), quiet = time - (p.calmS ?? -99); // since somebody was in sight
  // out of sight and hurt: drink first, then patch the vest, like everybody does
  if (p.tea > 4 && !f && !rush && hitAgo > 1.1 && p.hp < (quiet < 8 ? 92 : 74 + B.care * 18) && p.rel <= 0) p.drink = true; if (p.hp >= 99 || f || p.tea <= 0 || hitAgo < .2) p.drink = false;
  if (!f && p.patch > 0 && p.pads < p.padmax && p.patching <= 0 && !p.drink && hitAgo > 1) p.patching = FIX;
  if (u && u.mag < W.mag * (quiet > 2 ? .8 : .45) && !f && !p.drink) startReload(p);
  // a grenade at my feet
  let flee = null; for (const b of bangs) if (!b.gas && (b.o === p || !ally(b.o, p)) && Math.hypot(b.tx - p.x, b.ty - p.y) < BANGR + 26 && (b.seen ??= new Map()).get(p) !== false) { if (!b.seen.has(p)) b.seen.set(p, Math.random() < .45 + .3 * B.dex); if (b.seen.get(p)) flee = Math.atan2(p.y - b.ty, p.x - b.tx) }
  if (flee !== null) { mv = [Math.cos(flee), Math.sin(flee)]; if (p.rcd <= 0 && Math.random() < dt * 7) doRoll(p, ...mv) }
  if (p.cov && (time > p.covT || !f && p.hp > 88 && !(p.rel > 0) || rush || u && f && u.mag && p.hp > 70 && dist(p, p.cov) < 40)) p.cov = null;
  const open = f && (!u || clear(p, f, 'bul'));
  // the gun follows the enemy with the same unsteady hand as before, whatever the feet are doing
  const aim9 = () => { const d = dist(p, f), t = ang(p, f), soft = hum(f); if (u) { const lead = d / W.spd * (soft ? .3 : .6), a = Math.atan2(f.y + (f.my || 0) * lead - p.y, f.x + (f.mx || 0) * lead - p.x) + aimOff(p, f, dt); turnTo(p, a, (soft ? 5.5 : 11) * dt); p.aimd = d } else turnTo(p, t, 12 * dt);
    if (soft && u) { p.burst = (p.burst || 0) + dt; if (p.burst > rnd(.8, 1.5)) p.burst = -rnd(.55, 1.05) / Math.min(1.3, p.skill) } if (p.react <= 0 && open && !p.drink && !(soft && u && p.burst < 0) && (u ? d < W.rng * .92 : d < 56)) fire(p) };
  if (flee !== null && f) aim9();
  else if (f && p.cov && !rush) { const d = dist(p, p.cov); mv = d > 16 ? goTo(p, p.cov, dt) : [0, 0]; if (p.rcd <= 0 && d > 120 && Math.random() < dt * 2.4 * B.roll) doRoll(p, ...mv); if (open) aim9(); if (d < 30 && !open && u && u.mag < W.mag * .6) startReload(p) }
  else if (f && time < (p.run || 0) && !rush) { const a = ang(f, p) + (p.side || 1) * .4; mv = openWay(p, Math.cos(a), Math.sin(a)) ? [Math.cos(a), Math.sin(a)] : [Math.cos(a + 1.2 * p.side), Math.sin(a + 1.2 * p.side)]; if (p.rcd <= 0 && Math.random() < dt * 3 * B.roll) doRoll(p, ...mv); look = Math.atan2(mv[1], mv[0]) }
  else if (f && !rush) {
    const d = dist(p, f), t = ang(p, f); aim9(); const ideal = (!u ? 30 : W.pel > 1 ? 150 : W.rng > 900 ? 430 : 270) * (u ? B.near : 1) * (f.hp < 35 && p.hp > 50 ? .7 : 1), s = p.side || 1;
    if (!u) mv = goTo(p, f, dt); else { let a = d > ideal * 1.25 ? t + .62 * s : d < ideal * .62 ? t + Math.PI - .62 * s : t + (1.57 + (p.inn || 0)) * s; if (!openWay(p, Math.cos(a), Math.sin(a))) { p.side = -s; a = d > ideal * 1.25 ? t - .62 * s : t - 1.57 * s } mv = [Math.cos(a), Math.sin(a)]; if (!p.stp) mv = [0, 0]; }
    if (!u && p.want && p.want.k === 'gun' && (d > 70 || p.hp < 60)) mv = goTo(p, p.want, dt); if (!open) mv = goTo(p, f, dt);
    if (d > 150 && d < 330 && (p.bang || p.gas) && Math.random() < dt * (open ? .2 : .5)) { p.thd = d * rnd(.8, 1.2); throwBang(p, !p.bang) } if (p.hp < 45 && p.marble && Math.random() < dt * .5) { p.thd = 110; dropMarbles(p) }
    // roll out of the line of fire, or in to close the gap with a short gun
    if (p.rcd <= 0) { if (hitAgo < .22 && Math.random() < dt * 5 * B.dex * B.roll) doRoll(p, Math.cos(t + 1.45 * s), Math.sin(t + 1.45 * s)); else if (u && W.pel > 1 && d > 230 && Math.random() < dt * 1.1 * B.agg) doRoll(p, Math.cos(t + .3 * s), Math.sin(t + .3 * s)) }
  } else {
    const armed = !!(p.guns[0] || p.guns[1]), hunt = p.last && time - p.lastT < 2.5 + B.agg * 4 && (ZW || time > 60) && armed && p.hp > 62 - B.agg * 30; // the team keeps together: pick up whoever is down, then stay near the one in front
    const down = squad > 1 && !p.help ? nearest(P, p, 760, o => o !== p && ally(o, p) && o.down && !o.out && !P.some(h => h.help === o)) : null, lead = squad > 1 ? leadOf(p) : null, far = lead && lead !== p && dist(p, lead) > (p.near ? 150 : 330); p.near = !!far; if (far && (!p.flw || dist(p.flw, lead) > 150)) { const a = p.mate * 2.1 + rnd(-.5, .5), c = sideCell(lead.x + Math.cos(a) * 104, lead.y + Math.sin(a) * 104); p.flw = c < 0 ? { x: lead.x, y: lead.y } : { x: c % NN * NC + 20, y: (c / NN | 0) * NC + 20 } }
    if (p.help) return walk(p, 0, 0, dt); if (down && dist(p, down) < 50) { p.help = down; p.drink = false; p.patching = 0; return walk(p, 0, 0, dt) }
    const go9 = !down && !rush && pingWay(p); if (go9?.hold) return walk(p, 0, 0, dt);
    // healing: stand still behind something, not in the open
    const heal = (p.drink || p.patching > 0) && !rush && !down; if (heal && quiet < 9 && p.last && !p.cov && time > (p.covN || 0)) { p.covN = time + 3; const c = coverFrom(p, p.last, 320); if (c) { p.cov = c; p.covT = time + 7 } }
    const wait = !rush && !down && !go9 && (time < (p.pauseT || 0) || p.hold || heal && !(p.cov && dist(p, p.cov) > 18));
    const tgt = down ? down : go9 ? go9 : far && (armed || dist(p, lead) > 640) && !(rush && lead.bot) ? p.flw : rush ? p.roam && Math.hypot(p.roam.x - next.x, p.roam.y - next.y) <= next.r ? p.roam : next : heal && p.cov ? p.cov : !armed && p.want ? p.want : hunt ? p.last : p.air ? p.air : p.want || p.nose || p.roam || next; if (p.air && tgt === p.air && dist(p, p.air) < 80) { if (p.air.on) openDrop(p.air, p); else return walk(p, 0, 0, dt) } if (hunt && !rush && dist(p, p.last) < 40) p.last = null;
    if (wait) { p.creep = !!p.hold && !hum(p); if (time > (p.glT || 0)) { p.glT = time + rnd(.5, 1.9); p.gl9 = rnd(0, TAU) } look = p.last && quiet < 12 ? ang(p, p.last) + Math.sin(time * .9) * .4 : p.gl9 ?? p.a }
    else { p.creep = false; mv = goTo(p, tgt, dt); if (mv[0] || mv[1]) { look = Math.atan2(mv[1], mv[0]); // eyes wander while the feet run
      if (time > (p.glT || 0)) { p.glT = time + rnd(.35, 2.6); p.gl9 = Math.random() < .55 ? 0 : Math.random() < .8 ? rnd(-1, 1) : rnd(2.3, 3.9) } look += p.gl9 || 0 }
      // everybody who travels rolls
      const way = Math.hypot(tgt.x - p.x, tgt.y - p.y); if (p.rcd <= 0 && !p.drink && p.patching <= 0 && p.rel <= 0 && (rush && outNow || way > 190) && openWay(p, mv[0], mv[1], 130) && Math.random() < dt * (rush ? 1.3 : .42) * B.roll) doRoll(p, ...mv) }
    if (f && u && p.react <= 0 && clear(p, f, 'bul')) { turnTo(p, ang(p, f) + aimOff(p, f, dt), 11 * dt); if (!(hum(f) && (p.burst = (p.burst || 0) + dt) < 0)) fire(p); look = null }
  }
  if (look !== null) turnTo(p, look, 7.5 * dt);
  // nobody stands on top of somebody else
  for (const q of P) if (q !== p && !q.out && !q.fly && Math.abs(q.x - p.x) < 40) { const d = dist(p, q); if (d < 40 && d > .1) mv = [mv[0] + (p.x - q.x) / d * .55, mv[1] + (p.y - q.y) / d * .55] }
  mv = outOfGas(p, mv); walk(p, mv[0], mv[1], dt);
  if (p.want && !freeFor(p, p.want)) p.want = null; if (p.want && dist(p, p.want) < 44 && (p.want.k === 'gun' || p.want.k === 'pad')) { if (p.want.k === 'gun' && p.guns[0] && p.guns[1]) { const w = worst(p); if (p.slot !== w) setSlot(p, w) } take(p, p.want); p.want = null; p.pauseT = time + rnd(.12, .55) / B.dex }
};
