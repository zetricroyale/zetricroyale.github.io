// The match screen: map strip, clock, kill feed, life, slots, ammo, prompts. And the few panels on the waiting island.
const EDGE = '#17151f', SLOTC = { tea: '#ff6f6a', patch: '#5aa9ff', bang: '#7fd85a', gas: '#a6f03c', marble: '#ffe14d' };
const bright = c => blend(c, '#ffffff', .42), txt = (id, s) => { const e = $(id); if (e.textContent !== s) e.textContent = s }, mmss = s => `${Math.max(0, s) / 60 | 0}:${String(Math.max(0, Math.floor(s)) % 60).padStart(2, '0')}`;
// little pictures, each with one dark edge so they read on snow, grass or road
const edged = (g, f) => { g.save(); g.lineJoin = g.lineCap = 'round'; f(true); f(false); g.restore() };
const HI = {
  skull: g => edged(g, k => { const c = k ? EDGE : '#f4f1ea', o = k ? 1.7 : 0; E(g, 0, -2.4, 8.8 + o, 8.6 + o, c); B(g, -5 - o, 2 - o, 10 + o * 2, 7 + o * 2, 2 + o, c); if (!k) { for (const s of [-1, 1]) E(g, s * 3.5, -1.8, 2.4, 2.8, EDGE); Poly(g, [[0, 1.2], [-1.4, 3.8], [1.4, 3.8]], EDGE); for (const x of [-1.8, 1.8]) B(g, x - .6, 5.6, 1.2, 3, 0, EDGE) } }),
  folk: g => { const m = (x, y, s, c) => edged(g, k => { const o = k ? 1.6 : 0; g.fillStyle = k ? EDGE : c; g.beginPath(); g.moveTo(x - 6.4 * s - o, y + 9 * s + o); g.bezierCurveTo(x - 6.4 * s - o, y + 1 * s - o, x + 6.4 * s + o, y + 1 * s - o, x + 6.4 * s + o, y + 9 * s + o); g.fill(); E(g, x, y - 3 * s, 4.3 * s + o, 4.3 * s + o, k ? EDGE : '#ffd9a8') }); m(-7.4, -.6, .8, '#5aa7e8'); m(7.4, -.6, .8, '#63d45a'); m(0, 1, 1, '#ffb52e') },
  storm: (g, hot) => { E(g, 0, 0, 11, 11, EDGE); E(g, 0, 0, 9.4, 9.4, hot ? '#8a3fe0' : '#3b8fe0'); g.strokeStyle = '#fff'; g.lineWidth = 1.9; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 2.2 + i * 2.5, i * 2, i * 2 + 3.4); g.stroke() } },
  drop: g => dropIcon(g, 0, 0, .9, 0)
};
const hi = (c, f, a) => { const q = c.getContext('2d'), k = c.width / 26; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.setTransform(k, 0, 0, k, c.width / 2, c.height / 2); f(q, a) };
// a round portrait: just the head, looking right
const headPic = (c, look, t = 0) => { const q = c.getContext('2d'), k = c.width / 43; q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); q.save(); q.beginPath(); q.arc(c.width / 2, c.height / 2, c.width / 2, 0, TAU); q.clip(); q.translate(c.width / 2 - k, c.height / 2 + k * 41.5); q.scale(k, k); drawFolk(q, look, 0, 0, 0, t, { gun: null, noShadow: true, res: 6 }); q.restore() };
(function build() {
  buildSlots();
  $('ammo').append(...['light', 'medium', 'shell', 'heavy', 'nade'].map(a => { const e = el('span', '', pic(60, 60, c => iconItem(c, { k: 'ammo', a, n: 30 })), el('b', '', '0')); e.dataset.a = a; return e }));
  hi($('i-k'), HI.skull); hi($('i-f'), HI.folk); hi($('i-s'), HI.storm); $('fsb').hidden = !document.fullscreenEnabled; $('fsb').onclick = () => { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => { $('fsb').hidden = true }) };
})();

// ---------- who got whom ----------
const wpnPic = w => pic(116, 52, c => { if (typeof w === 'number') return iconGun(c, w, 1); if (w === 'bat') return iconGun(c, -1, 0, 0, wpnPic.m); const q = c.getContext('2d'); if (w === 'boom' || w === 'gas') return iconItem(c, { k: w === 'gas' ? w : 'bang', n: 1 }); q.setTransform(2, 0, 0, 2, 58, 26); w === 'storm' ? HI.storm(q, true) : HI.skull(q) });
const who = (p, cls) => el('span', 'p ' + cls, pic(52, 52, c => headPic(c, p.look)), el('b', '', p === me ? save.name || 'You' : p.name));
function feedRow(f) { if (f.el) return f.el; if (!f.to) return f.el = el('div', 'fr say', f.s); const e = el('div', 'fr' + (f.to === me ? ' me' : ''), f.by ? who(f.by, f.by === me ? 'mine' : '') : null, el('span', 'w' + (typeof f.w === 'number' || f.w === 'bat' ? '' : ' sm'), (wpnPic.m = f.by?.look.melee, wpnPic(f.w))), who(f.to, f.to === me ? 'mine' : '')); return f.el = e }
const tell = f => { feed.unshift({ t: 7, ...f }); feed.length = Math.min(feed.length, 6) };
function gotPop(name, how = 'Eliminated ') { const e = el('div', '', how, el('b', '', name)); $('pop').prepend(e); while ($('pop').children.length > 3) $('pop').lastChild.remove(); setTimeout(() => e.classList.add('off'), 2700); setTimeout(() => e.remove(), 3100) }

// ---------- bottom middle: what you can pick up, and what you are busy with ----------
let askK = '';
function ask(d, it, c, dn) {
  const e = $('ask'), on = d || it || c || dn; if (e.hidden !== !on) e.hidden = !on; if (!on) { askK = ''; return }
  const u = it && it.k === 'gun' ? GUNS[it.w] : null, held = u && me.guns.every(Boolean) && me.slot < 2 ? me.guns[me.slot] : null, kn = touch.on && !padOn ? 'Use' : keyName('use'), k = [dn ? 'm' + dn.name : d ? 'd' : it ? itemKey(it) + it.r + it.w : 'c', held && held.w + '.' + held.r, kn].join('/'); if (k === askK) return; askK = k;
  txt('askK', kn); const cv0 = $('askP'), q = cv0.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, cv0.width, cv0.height); e.style.setProperty('--c', it && !dn ? bright(TIERS[RAR(it)].c) : '#ffffff'); cv0.hidden = dn || !it && !d; $('askS').replaceChildren();
  if (dn) return txt('askN', `Pick up ${dn.name}`); if (d) { hi(cv0, HI.drop); return txt('askN', 'Open airdrop') } if (c && !it) return txt('askN', 'Ride the cart');
  if (!u) { iconItem(cv0, it); return txt('askN', `Level ${it.n} vest`) } iconGun(cv0, it.w, it.r); txt('askN', u.n); const dm = (w, r) => Math.round(GUNS[w].d * GUNS[w].pel * TIERS[r].m), a = dm(it.w, it.r), b = held ? dm(held.w, held.r) : a; if (held) $('askS').replaceChildren(el('span', a > b ? 'up' : a < b ? 'dn' : '', `swap ${GUNS[held.w].n}`));
}
let busyK = '';
function busyLine() {
  const u = gunOf(me), h = me.help, stop = touch.on && !padOn ? '' : a => `, ${keyName(a)} to stop`, w = a => stop ? stop(a) : '', [k, c, s] = me.out ? [] : me.down ? [me.rev > 0 ? me.rev : me.hp / 100, me.rev > 0 ? '#8dff9a' : '#ff6a6a', me.rev > 0 ? 'Being picked up' : 'Down'] : h ? [h.rev, '#8dff9a', `Picking up ${h.name}`] : me.rel > 0 && u ? [1 - me.rel / (me.relT || 1), '#ffe14d', 'Reloading'] : me.drink ? [me.hp / 100, '#8df08a', 'Drinking' + w('tea')] : me.patching > 0 ? [1 - me.patching / FIX, '#7cc4ff', 'Fixing armor'] : [];
  const e = $('busy'); if (e.hidden !== !s) e.hidden = !s; if (!s) return; txt('busyT', s); $('busyB').style.width = clamp(k, 0, 1) * 100 + '%'; if (busyK !== c) { busyK = c; e.style.setProperty('--c', c) }
}
let teamK = '';
function teamRows() {
  const T = squad > 1 && me ? mates(me) : [], k = T.map(p => p.name).join(); if (teamK !== k) { teamK = k; $('team').replaceChildren(...T.map(p => { const e = el('div', 'tm', el('b', '', p.name), el('span'), el('i', '', el('u'))); e.style.setProperty('--c', TEAMC[p.mate]); return e })) }
  T.forEach((p, i) => { const e = $('team').children[i], s = p.out ? 'Out' : p.down ? 'Down' : ''; e.classList.toggle('dn', p.down); e.classList.toggle('gone', p.out); if (e.children[1].textContent !== s) e.children[1].textContent = s; e.querySelector('u').style.width = Math.max(0, p.out ? 0 : p.hp) + '%' });
}
// outside the circle: an arrow around you that points the way back
function wayBack(g, w, h, z) { if (state !== 'play' || !zone || me.fly || Math.hypot(me.x - zone.x, me.y - zone.y) <= zone.r) return; const a = Math.atan2(zone.y - me.y, zone.x - me.x), x = (me.x - view.x) * z + w / 2, y = (me.y - 26 - view.y) * z + h / 2; g.save(); g.translate(x + Math.cos(a) * 104, y + Math.sin(a) * 104); g.rotate(a); const p = 1 + Math.sin(time * 7) * .09; g.scale(p, p); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = EDGE; const A = [[17, 0], [-12, -14], [-6, 0], [-12, 14]]; g.beginPath(); A.forEach(q => g.lineTo(...q)); g.closePath(); g.stroke(); Poly(g, A, '#ffffff'); g.restore() }

// ---------- every tenth of a second ----------
let hudT = 0, aliveK = -1, stormK = null, wnK = '', shK = -1;
function hud(dt) {
  if ((hudT -= dt) > 0 || !me) return; hudT = .08; miniMap($('mini').getContext('2d'));
  if (!$('full').hidden) { const f = $('fullc').getContext('2d'); f.setTransform(1.5, 0, 0, 1.5, 0, 0); f.imageSmoothingQuality = 'high'; f.drawImage(townMap(), 0, 0, 880, 880); mapMarks(f, 880 / S, true) }
  $('hud').classList.toggle('air', !!me.fly); $('hud').classList.toggle('out', !!me.out); { const b = document.querySelector('[data-act=roll]'), s = me.fly === 2 ? 'Jump' : 'Roll'; if (b && b.textContent !== s) b.textContent = s; if (b) b.style.opacity = me.rcd > 0 && !me.fly ? .5 : '' }
  // strip under the map
  txt('outs', String(me.outs)); txt('leftN', String(alive)); if (aliveK !== alive) { if (aliveK > alive && alive > 0) { const e = $('leftN').parentNode; e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit') } aliveK = alive }
  const soon = !fly && !shrinking && zt <= 15 && stage < 5; txt('zt', mmss(Math.ceil(zt))); $('zt').className = shrinking ? 'hot' : soon ? 'soon' : ''; if (stormK !== shrinking) { stormK = shrinking; hi($('i-s'), HI.storm, shrinking); $('i-s').style.animationDuration = shrinking ? '1.1s' : '2.6s' } txt('clk', mmss(time));
  // plane and parachute
  const air = state === 'play' && me.fly; $('jump').hidden = !air; if (air) { txt('jumpT', me.fly === 2 ? touch.on ? 'Tap Jump to drop' : 'Press Space to jump' : touch.on ? 'Drag to steer' : 'Steer with W A S D'); txt('jumpS', me.fly === 2 && !inTown(fly.x, fly.y, 40) ? 'Coming up on the town' : `${keyName('map')} for the map. Below you: ` + (placeAt(me.x, me.y)?.n || streetAt(me.x, me.y) || 'open country')) }
  // big message: what the game says, or what the storm is doing to you
  const lost = state === 'play' && zone && !me.fly && !me.out && Math.hypot(me.x - zone.x, me.y - zone.y) > zone.r, m = air ? '' : lost ? 'You are in the storm! Run to the circle' : note.t > 0 ? note.s : me.out && state === 'play' && watch ? `Watching ${watch.name}` : soon && zt <= 10 && state === 'play' && !me.out ? `Storm moves in ${Math.ceil(zt)}` : ''; txt('note', m); $('note').className = lost ? 'bad' : '';
  busyLine(); teamRows();
  // life: armor, health
  const hp = Math.max(0, me.hp), low = hp < 35 && !me.out, sh = me.pads > 0 ? (me.pads - 1) * 25 + Math.ceil(me.padhp) : 0; $('life').classList.toggle('low', low); $('hp').style.width = $('hpg').style.width = hp + '%'; txt('hpn', String(Math.ceil(hp))); $('sh').style.width = $('shg').style.width = sh / .75 + '%'; txt('shn', String(sh)); $('shx').style.width = 100 - me.padmax * 25 / .75 + '%'; if (shK >= 0 && sh < shK) { const e = $('shb'); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit') } shK = sh;
  // slots
  const cur = gunOf(me); slotsNow();
  for (const e of $('ammo').children) { const a = e.dataset.a, v = String(me.ammo[a] || 0), b = e.lastChild; if (b.textContent !== v) b.textContent = v; e.classList.toggle('on', !!cur && GUNS[cur.w].a === a); e.classList.toggle('dim', !!cur && GUNS[cur.w].a !== a); if (a === 'nade') e.hidden = !+v && !me.guns.some(u => u && GUNS[u.w].a === a) }
  const wk = me.slot + (cur ? cur.w + '.' + cur.r : me.slot === 3 ? thrOf(me) : ''); if (wnK !== wk) { wnK = wk; const e = $('wname'); e.textContent = cur ? `${TIERS[cur.r].n} ${GUNS[cur.w].n}` : me.slot === 3 ? THRN[thrOf(me) || 'bang'] : meleeOf(me.look.melee).n; e.style.color = cur ? bright(TIERS[cur.r].c) : '#fff'; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go') }
  // feed
  const rows = feed.map(feedRow), F = $('feed'); if (rows.length !== F.children.length || rows.some((r, i) => F.children[i] !== r)) { for (const c of [...F.children]) if (!rows.includes(c)) c.remove(); rows.forEach((r, i) => { if (F.children[i] !== r) F.insertBefore(r, F.children[i] || null) }) } feed.forEach(f => f.el.classList.toggle('off', f.t < .4));
}

// ---------- waiting island ----------
const TIPS = ['Follow the red smoke to find an airdrop', 'The bank vault always has a legendary gun', 'Hiding in a bush works until you shoot', 'The hospital has the most juice', 'Campfires heal you slowly for free', 'Press Space again the moment you land for a perfect roll: 10% faster, with sparkles', 'Press E in the middle of a roll to grab a gun as you pass it', 'Shots miss you at the top of a jump roll', 'Press M to see the whole town', 'Cars blow up when you shoot them enough', 'Hit bushes with your melee weapon, some hide juice', 'Press Tab to sort your things or drop them', 'Gold vests are level 3, the best there is', 'You can land straight on a roof and drop inside', 'Drinking juice is loud, enemies can hear it'], isleSpot = p => [['Campfire', -60, 80, 200], ['Shooting range', -60, -220, 190], ['Runway', 500, 0, 270], ['Coffee stand', -300, -140, 120], ['Pier', -640, 130, 170]].find(q => Math.hypot(p.x - q[1], p.y - q[2]) < q[3])?.[0] || 'Waiting island';
let isleMini = null, preHud = 0;
function preScreen(dt) {
  if ((preHud -= dt) > 0) return; preHud = .06; const q = pre, m = q.all[0], c = $('preM'), g = c.getContext('2d'), W = c.width, k = W / 1560;
  if (!isleMini) { isleMini = document.createElement('canvas'); isleMini.width = isleMini.height = W; const n = isleMini.getContext('2d'); n.fillStyle = '#3f8bb1'; n.fillRect(0, 0, W, W); n.imageSmoothingQuality = 'high'; n.drawImage(paintIsle(), 0, W / 2 - 520 * k, W, 1040 * k); n.translate(W / 2, W / 2); n.scale(k, k); drawPlane(n, 500, 0, -.02, 0, .86); for (const [kind, x, y, , v] of PROPS0.slice().sort((a, b) => a[2] - b[2])) { if (kind === 'tree') n.drawImage(treeSprite(v), x - 75, y - 150, 150, 170); if (kind === 'stall') drawSolid(n, { k: 'stall', x, y, w: 104, h: 34, c: v }, 0); if (kind === 'fire') { E(n, x, y, 36, 36, '#ff8a3c'); E(n, x, y, 20, 20, '#ffe08a') } } for (const [x, y] of TARGETS) { E(n, x, y - 20, 26, 26, '#fff6e6'); E(n, x, y - 20, 16, 16, '#e0563f') } }
  g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(isleMini, 0, 0); g.translate(W / 2 + q.ball.x * k, W / 2 + q.ball.y * k); E(g, 0, 0, 8, 8, EDGE); E(g, 0, 0, 5.4, 5.4, '#ffffff'); for (const p of q.all) if (p.far) { g.setTransform(1, 0, 0, 1, W / 2 + p.x * k, W / 2 + p.y * k); E(g, 0, 0, 8, 8, EDGE); E(g, 0, 0, 5.2, 5.2, p.pal ? '#7dff9a' : '#8fd0ff') } g.setTransform(1, 0, 0, 1, W / 2 + m.x * k, W / 2 + m.y * k); g.rotate(m.a); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = EDGE; const A = [[18, 0], [-11, -12], [-5, 0], [-11, 12]]; g.beginPath(); A.forEach(p => g.lineTo(...p)); g.closePath(); g.stroke(); Poly(g, A, '#ffd93b');
  const s = Math.max(0, Math.ceil(q.t)); txt('preN', String(s)); $('preR').style.strokeDashoffset = String(106.8 * (1 - clamp(q.t / 25, 0, 1))); $('preT').classList.toggle('soon', s <= 6); txt('preW', q.t <= 0 ? 'Getting the town ready' : s <= 6 ? 'Get to the plane' : 'Airplane leaves soon'); { const [a, b, c] = isleWords(); txt('preC', a); txt('preGoT', b); txt('preSt', c); $('preGo').classList.toggle('on', ISLE.ready); isleList() } txt('preP', isleSpot(m)); const tip = TIPS[(q.time / 6 | 0) % TIPS.length]; txt('tipS', tip);
}
