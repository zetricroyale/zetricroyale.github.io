(() => {
// Your lobby: up to four friends stand next to each other, everybody presses Ready, and the one who opened it takes all of them to the same island, as one team.
// A lobby is a room with a name nobody can guess. It only reaches the friends you invite. Each page says who it is, what it wears and whether it is ready; the page of whoever was there first decides.
if (window.ACC?.ok) {
  const PMAX = 4, PT = window.PTY = { room: null, id: '', a: 0, n: 1, ready: false, crew: [], free: 0, pos: [], me: 0, asked: new Map(), out: [], go: null, seenGo: 0, busy: false, run: false, no: 0, had: false, sent: {}, em: null, emK: 0, seen: new Map(), lead: '' }, now = () => performance.now(), where = () => state === 'menu' ? 0 : state === 'pre' ? 1 : 2;
  const all = () => PT.room && PT.a ? PT.room.peers().filter(p => p.kind !== 'agent' && (p.sameTab || p.presence?.a > 0)).sort((x, y) => (x.sameTab ? PT.a : x.presence.a) - (y.sameTab ? PT.a : y.presence.a) || (x.peer < y.peer ? -1 : 1)) : [], outOf = p => p?.sameTab ? PT.out : Array.isArray(p?.presence?.o) ? p.presence.o : [];
  // one entry for each person, without those who were taken out
  const folk = () => { const L = all(), o = outOf(L[0]), M = new Map(); for (const p of L) if (!o.includes(p.by) && (p.sameTab || !M.has(p.by) && p.by !== NET.uid)) M.set(p.by, p); return [...M.values()].slice(0, PMAX) }, boss = () => !!folk()[0]?.sameTab, ready = p => p.sameTab ? PT.ready : !!p.presence?.r, at = p => p.sameTab ? where() : p.presence?.w | 0;
  const keepId = id => { try { id ? sessionStorage.setItem('zrlobby', id) : sessionStorage.removeItem('zrlobby') } catch (e) { } }, tell = o => PT.room?.presence(o).catch(() => { });

  async function enterP(id, fresh, back = 0) {
    const no = ++PT.no; if (!NET.room) return false; await leave(true); if (PT.no !== no) return false; let r; try { r = await NET.room.join(id) } catch (e) { say2('That did not work. Try again'); return false }
    Object.assign(PT, { room: r, id, a: 0, ready: false, out: [], go: null, seenGo: 0, sent: {}, seen: new Map(), had: false, lead: '' }); const last = () => Math.max(0, ...r.peers().filter(p => !p.sameTab).map(p => +p.presence?.a || 0)); tell({ v: VER });
    if (!fresh && !back) { for (let i = 0; i < 30 && !last(); i++) { await later(100); if (PT.room !== r) return false } if (!last()) { leave(true); say2('That lobby is closed'); return false } const L = r.peers().filter(p => !p.sameTab && p.presence?.a > 0 && p.by !== NET.uid); if (new Set(L.map(p => p.by)).size >= PMAX) { leave(true); say2('That lobby is full'); return false } }
    PT.a = back || last() + 1; if (back) { PT.had = true; await later(600); if (PT.room !== r) return false } const g = all()[0]?.presence?.go; PT.seenGo = g?.k || 0; for (const p of folk()) PT.seen.set(p.by, 1); tell({ a: PT.a }); r.onPeers(() => { if (PT.room === r) tick() }, () => { if (PT.room === r) leave(true) }); keepId(id + '|' + PT.a); tick(); return true
  }
  async function leave(quiet) { const r = PT.room; Object.assign(PT, { room: null, id: '', a: 0, ready: false, go: null, had: false, alone: 0, lead: '' }); PT.asked.clear(); ISLE.pt = ''; keepId(''); if (!quiet) { PT.no++; say2('You left the lobby') } tick(); if (r) await r.leave().catch(() => { }) }
  const make = () => enterP('pty-' + Array.from(crypto.getRandomValues(new Uint8Array(14)), b => (b % 36).toString(36)).join(''), true);
  PT.has = u => folk().some(p => p.by === u && !p.sameTab); PT.leave = () => leave(); PT.join = async (id, u, n) => { if (PT.id === id && PT.room) return; if (!/^pty-[a-z0-9]{10,16}$/.test(id)) return; if (await enterP(id)) { snd('perfect', .6); say2(state === 'menu' ? `You are in ${n}'s lobby` : `You are in ${n}'s lobby. See you there after this match`) } };
  PT.invite = async (u, n) => {
    if (ACC.guest) return FR.open(); if (PT.has(u)) return say2(`${n} is in your lobby already`); if (!PT.room && !await make()) return say2('No connection. Try again'); for (const [k, v] of PT.asked) if (now() - v.t > 120000) PT.asked.delete(k); if (folk().length + PT.asked.size >= PMAX && !PT.asked.has(u)) return say2('Your lobby is full'); if (PT.out.includes(u)) { PT.out = PT.out.filter(x => x !== u); tell({ o: PT.out }) }
    try { await ACC.fr.invite(u, { n: clean(save.name) || 'Player', y: PT.id, v: VER }); PT.asked.set(u, { n, t: now(), lk: FR.look(u) }); say2(`Invite sent to ${n}`) } catch (e) { say2('The invite could not be sent') } tick()
  };
  const kick = p => { if (!boss()) return; PT.out = [...PT.out.filter(u => u !== p.by), p.by].slice(-12); tell({ o: PT.out }); say2(`${nameOf(p)} was taken out of the lobby`); tick() };

  // ---- ready, and off together ----
  const play0 = $('play').onclick; $('play').onclick = () => { if (ISLE.want || PT.run || folk().length < 2) return play0(); audio(); const o = after(); if (o) return isleVisit(o); setReady(!PT.ready) };
  // the one who picks is on the island already: you can still follow
  function after() { const l = folk()[0], g = l?.presence?.go; return l && !l.sameTab && at(l) === 1 && g && isles().some(o => o.i === g.i) ? { i: g.i, m: g.m, p: l.by } : null }
  function setReady(v) { const L = folk(); if (v && L.some(p => !p.sameTab && p.presence?.v !== VER)) say2('Somebody here has an older version of the game. Their page updates itself in a moment'); PT.ready = v; snd(v ? 'coin' : 'closem', .6); tick() }
  async function start() {
    if (PT.busy) return; PT.busy = true; PT.ready = false; const L = folk().filter(p => !p.sameTab); ISLE.pt = NET.uid; ISLE.need = L.length; PT.run = true; try { play0() } finally { PT.run = false } for (let i = 0; i < 70 && !ISLE.a && state === 'pre'; i++) await later(100);
    if (!ISLE.a) { PT.busy = false; if (state === 'pre') showMenu(); return say2('No connection. Try again') } ISLE.holdFor = L.map(p => p.by); ISLE.hold = now() + 15000; if (pre.t < 8) pre.t = 8; PT.go = { i: ISLE.id, m: save.mode, k: Date.now() % 1e9, p: NET.uid }; tell({ go: PT.go }); tick(); setTimeout(() => { PT.busy = false }, 4000)
  }

  // ---- twice a second, and whenever something changes ----
  function tick() {
    const L = folk(), B = boss(), lead = L[0], n = L.length || 1, was = PT.n; PT.n = n; if (PT.room && PT.a) {
      if (all().length && !L.some(p => p.sameTab)) { const k = nameOf(all()[0]); leave(true); return say2(`${k} took you out of the lobby`) }
      for (const p of L) if (!p.sameTab && !PT.seen.has(p.by)) { PT.seen.set(p.by, 1); PT.asked.delete(p.by); say2(`${nameOf(p)} joined your lobby`); snd('perfect', .6) } for (const u of PT.seen.keys()) if (!L.some(p => p.by === u)) PT.seen.delete(u);
      if (n > 1) { PT.had = true; if (ISLE.pt !== lead.by && state !== 'pre') ISLE.pt = lead.by } else if (PT.had && was > 1) { PT.ready = false; ISLE.pt = ''; if (state === 'menu') say2('You are alone in the lobby now') }
      for (const [k, v] of PT.asked) if (now() - v.t > 120000) PT.asked.delete(k); if (n > 1 || PT.asked.size) PT.alone = 0; else if (PT.had) { PT.alone ||= now(); if (now() - PT.alone > 25000) return void leave(true) } // somebody whose page reloads is back in a few seconds
      // the team size has to fit everybody, and the first one picks it
      if (B || !lead?.presence) { if (MODES[save.mode].k < n) { save.mode = MODES.findIndex(m => m.k >= n && !m.zw === !MODES[save.mode].zw); store(); if (state === 'menu') refreshTop() } } else if (MODES[lead.presence.m] && lead.presence.m !== save.mode && state === 'menu') { save.mode = lead.presence.m; store(); refreshTop() } if (!B && lead?.presence && !!lead.presence.nf !== !!save.nofill && state === 'menu') { save.nofill = lead.presence.nf ? 1 : 0; store(); refreshTop() }
      if (emo && emo.t !== PT.em) { PT.em = emo.t; PT.emK++ }
      const g = showGun, o = { n: clean(save.name) || 'Player', lk: slim(save.look), lv: lvlOf(save.xp).l, w: where(), r: PT.ready ? 1 : null, gn: [g.w, g.r, save.wrap[g.w] || 'none'], em: emo ? [emo.id, PT.emK] : null, m: B ? save.mode : null, nf: B && save.nofill ? 1 : null }, ch = {}; for (const k in o) { const j = JSON.stringify(o[k]); if (PT.sent[k] !== j) { PT.sent[k] = j; ch[k] = o[k] } } if (Object.keys(ch).length) tell(ch);
      if (B && n > 1 && state === 'menu' && !PT.busy && L.every(p => ready(p) && at(p) === 0 && (p.sameTab || p.presence.v === VER))) start();
      const go = !B && lead?.presence?.go; if (go && Number.isFinite(go.k) && go.k !== PT.seenGo) { PT.seenGo = go.k; if (PT.ready && state === 'menu' && /^isle-[a-z0-9]{6,14}$/.test(go.i) && MODES[go.m]) { PT.ready = false; isleVisit({ i: go.i, m: go.m, p: lead.by }) } } if (state !== 'menu') PT.ready = false
    } else PT.n = 1; paint(L, B)
  }
  setInterval(tick, 500);

  // ---- what you see ----
  const names = el('div', ''); names.id = 'pts'; $('menu').append(names); const bye = btn('Leave lobby', '', () => leave()); bye.id = 'ptl'; bye.hidden = true; $('emob').after(bye); let K = '';
  const plus = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>', crown = '<svg viewBox="0 0 24 20" fill="#ffcf4a" stroke="#151032" stroke-width="2.4" stroke-linejoin="round" paint-order="stroke"><path d="M2 5l5.500 4L12 2l4.500 7L22 5l-2.500 12h-15z"/></svg>';
  const word = p => at(p) === 1 ? 'On the island' : at(p) === 2 ? 'In a match' : !p.sameTab && p.presence?.v !== VER ? 'Getting the update' : ready(p) ? 'Ready' : 'Not ready';
  function paint(L, B) {
    const others = L.filter(p => !p.sameTab), old = new Map(PT.crew.map(c => [c.by, c])); PT.crew = others.map(p => { const c = old.get(p.by) || { by: p.by, t0: now() / 1000 }, v = p.presence || {}; if (!c.look || c.lk !== v.lk) { c.lk = v.lk; c.look = unslim(v.lk) } const e = Array.isArray(v.em) ? v.em : null; if (e && c.ek !== undefined && e[1] !== c.ek && EMOTES.some(x => x.id === e[0])) c.em = { id: e[0], t: now() / 1000 }; c.ek = e ? e[1] : 0; c.ready = ready(p); c.away = at(p) > 0; const g = Array.isArray(v.gn) ? v.gn : []; c.gun = [GUNS[g[0]] ? g[0] : 3, TIERS[g[1]] ? g[1] : 0, wrapOf(String(g[2])).id]; return c });
    const free = others.length >= 3 ? 0 : others.length === 0 ? 2 : 1; PT.free = free; const many = others.length > 0; document.body.classList.toggle('inpty', many); bye.hidden = !many; $('modb').dataset.p = ''; if (state !== 'menu') return;
    [...$('seg').children].forEach((b, i) => { b.disabled = many && (MODES[i].k < PT.n || !B && i !== save.mode); b.title = b.disabled ? MODES[i].k < PT.n ? 'Too small for everybody in your lobby' : `${nameOf(L[0])} picks the team size` : '' }); [...$('fill').children].forEach(b => b.disabled = many && !B); playWords(L, B);
    const asked = [...PT.asked.entries()], k = JSON.stringify([others.map(p => [p.by, nameOf(p), p.presence?.lv, word(p), p === L[0]]), free, asked.map(a => a[0]), B, ACC.guest]); if (k !== K) {
      K = k; names.replaceChildren(...others.map(p => { const e = el('div', 'ptn' + (ready(p) && !at(p) ? ' ok' : at(p) ? ' away' : ''), el('b', '', nameOf(p)), el('small', '', word(p))); if (p === L[0]) e.firstChild.insertAdjacentHTML('afterbegin', crown); if (B) { const x = btn('', 'ptx', () => kick(p)); x.setAttribute('aria-label', `Take ${nameOf(p)} out of the lobby`); x.title = 'Take out of the lobby'; x.innerHTML = plus; e.append(x) } return e }), ...Array.from({ length: free }, (_, i) => { const a = asked[i], b = btn('', 'pta' + (a ? ' ask' : ''), () => FR.open()); b.innerHTML = a ? '' : plus; b.append(el('span', '', a ? `${a[1].n} is invited` : 'Invite')); b.setAttribute('aria-label', a ? `${a[1].n} is invited` : 'Invite a friend to your lobby'); return b }))
    }
  }
  function playWords(L = folk(), B = boss()) {
    const many = L.length > 1, p = $('play'), b = p.firstElementChild; p.classList.toggle('rdy', many && !PT.ready); p.classList.toggle('wait', many && PT.ready); const late = many && after(), t = !many ? 'Play' : late ? 'Join' : PT.ready ? 'Cancel' : B ? 'Play' : 'Ready'; if (b.textContent !== t) b.textContent = t; if (!many) return; const not = L.filter(q => !q.sameTab && !(ready(q) && at(q) === 0)), w = not[0], s = late ? `${nameOf(L[0])} is on the island` : PT.ready ? not.length ? `Waiting for ${nameOf(w)}${not.length > 1 ? ` and ${not.length - 1} more` : ''}` : 'Here we go' : `${MODES[save.mode].n}, ${L.length} in your lobby`; if ($('playS').textContent !== s) $('playS').textContent = s
  }
  { const f = refreshTop; refreshTop = () => { f(); playWords() } }
  // the plates follow the stones on the stage
  (function follow() { requestAnimationFrame(follow); if (state !== 'menu') return; const on = page === 'home'; names.hidden = !on; if (!on) return; const tx = `translateX(${Math.round(PT.me)}px)`; for (const i of ['who', 'job']) if ($(i).style.transform !== tx) $(i).style.transform = tx; [...names.children].forEach((e, i) => { const q = PT.pos[i]; if (!q) return; const y = e.classList.contains('pta') ? q[1] - q[2] * .32 - 15 : q[1]; e.style.transform = `translate(${Math.round(q[0])}px,${Math.round(y)}px) translate(-50%,${e.classList.contains('pta') ? '-62%' : '0'})`; e.style.setProperty('--r', Math.round(q[2]) + 'px') }) })();
  // after a reload you are back in the same lobby
  ACC.wait.then(async u => { let [id, a] = ['', 0]; try { [id, a] = (sessionStorage.getItem('zrlobby') || '').split('|') } catch (e) { } if (!u || ACC.guest || !/^pty-[a-z0-9]{10,16}$/.test(id)) return; for (let i = 0; i < 80 && !(NET.room && NET.on); i++) await later(150); if (NET.room && !PT.room) enterP(id, false, Math.min(999, Math.max(0, +a | 0))) })
}

})();
