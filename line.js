// The line to the other players. Messages never arrive evenly: some take longer, and on a bad connection nothing comes for a second and then everything at once.
// So every position carries the clock of the page it comes from. Here we find out how late that page's messages usually are, and play them back evenly, just far enough behind that the next one is there in time.
// When one is missing people keep walking the way they went, slower and slower, and glide back onto their real path once it arrives.
const WRAP9 = 8281, SIM = { t: 0 }, nowT = () => en(Math.floor(SIM.t / 4) % WRAP9, 8280, 2), newClk = () => ({ tc: -1, u: 0, at: 0, d: [], iv: [], base: 0, wait: 0, play: null, gap: 60 });
// The game moves in small even steps, so its clock has to as well: it follows the steps and is only nudged towards the real time.
function simStep(dt) { const now = performance.now(); SIM.t += dt * 1000; const d = now - SIM.t; SIM.t += Math.abs(d) > 70 ? d : d * .02; return SIM.t }
// a message with the time tc (in steps of 4 ms) came in at now. Gives the time on the other clock, or null when it is older than what we have
function clkHear(c, tc, now) {
  let d = 0; if (c.tc < 0) c.u = tc * 4; else { d = (tc - c.tc + WRAP9) % WRAP9 * 4; d += Math.round((now - c.at - d) / (WRAP9 * 4)) * WRAP9 * 4; if (d <= 0) return null; c.u += d; if (d < 420) { c.iv.push(d); if (c.iv.length > 9) c.iv.shift() } }
  c.tc = tc; c.at = now; c.d.push(now - c.u); if (c.d.length > 64) c.d.shift(); const s = [...c.d].sort((a, b) => a - b), g = [...c.iv].sort((a, b) => a - b); c.base = s[0]; c.gap = g.length ? g[Math.floor(g.length * .8)] : 70; const w = c.gap + clamp((s[Math.floor(s.length * .66)] - s[0]) * 1.25 + 6, 10, 110); c.wait = c.d.length < 12 ? Math.max(w, c.gap + 30) : lerp(c.wait, w, w > c.wait ? .12 : .06); return c.u;
}
// once per picture: the time on the other clock that is shown now. It never jumps, it only runs a little faster or slower
function clkRun(c, now) { if (c.tc < 0) return; const want = now - c.base - c.wait, dt = now - (c.run ?? now); c.run = now; if (c.play === null || Math.abs(want - c.play) > 700) { c.play = want; return } c.play += dt * (1 + clamp((want - c.play) / 500, -.12, .2)) }
// one more place on the way of p
function pathAdd(p, t, o, gap) {
  const q = p.q ??= [], l = q.at(-1); if (l && t <= l.t) return; if (l && t - l.t > gap * 1.7 && (q.length < 2 || Math.hypot(l.x - q.at(-2).x, l.y - q.at(-2).y) < 1)) q.push({ ...l, t: t - Math.min(gap, 70) }); q.push({ t, ...o }); if (q.length > 70) q.shift();
}
// where p is at that time. walls: somebody who walks on without news does not walk through a wall
const coast = t => t < 130 ? t : 130 + 150 * (1 - Math.exp(-(t - 130) / 150));
function pathStep(p, at, dt, walls) {
  const q = p.q; while (q.length > 2 && q[1].t < at - 30) q.shift(); const l = q.at(-1), n = q.findIndex(o => o.t > at); let A = l, B2 = l, k = 1;
  if (n < 0 && q.length > 1) {
    const a = q.at(-2), w = l.t - a.t, vx = (l.x - a.x) / w, vy = (l.y - a.y) / w; if (w > 0 && w < 330 && Math.hypot(vx, vy) * w > .9) { const f = coast(at - l.t), on = p.ex !== undefined; p.x = on ? p.x + vx * (f - p.ex) : l.x + vx * f + (p.ox || 0); p.y = on ? p.y + vy * (f - p.ex) : l.y + vy * f + (p.oy || 0); p.ex = f; p.aT = l.a; if (walls) push(p, p.r || 13); return l }
  } else if (n >= 0) { A = q[Math.max(0, n - 1)]; B2 = q[n]; k = B2.t > A.t ? clamp((at - A.t) / (B2.t - A.t), 0, 1) : 1 }
  const jump = Math.hypot(B2.x - A.x, B2.y - A.y) > 420, x = jump ? B2.x : lerp(A.x, B2.x, k), y = jump ? B2.y : lerp(A.y, B2.y, k);
  // whatever does not fit the way so far is walked off in a moment, so nobody hops
  if (p.bx === undefined || jump) p.ox = p.oy = 0; else if (p.ex !== undefined) { p.ox = p.x - x; p.oy = p.y - y } else if (Math.hypot(x - p.bx, y - p.by) > 700 * dt + 14) { p.ox += p.bx - x; p.oy += p.by - y }
  p.ex = undefined; p.bx = x; p.by = y; if (Math.hypot(p.ox, p.oy) > 380) p.ox = p.oy = 0; const e = Math.exp(-13 * dt); p.ox *= e; p.oy *= e; p.x = x + p.ox; p.y = y + p.oy; p.aT = A.a + Math.atan2(Math.sin(B2.a - A.a), Math.cos(B2.a - A.a)) * k; return n < 0 || k > .5 ? B2 : A;
}
// ---- your own line ----
// Shown next to the clock while you play with real people: how long the server takes to answer. Red means that nothing gets through right now.
setInterval(() => { const e = $('ping'), L = window.LINE9, on = !!L && PMQ.on && state !== 'menu' && PMQ.room?.peers().some(p => !p.sameTab); if (e.hidden === on) e.hidden = !on; if (!on) return; const late = L.late(), ms = Math.round(L.ms()), c = late > 650 ? 'bad' : ms > 170 ? 'mid' : ''; if (e.className !== c) e.className = c; const t = c === 'bad' ? 'Weak connection' : ms ? ms + ' ms' : ''; if (e.lastChild.textContent !== t) e.lastChild.textContent = t }, 250);
