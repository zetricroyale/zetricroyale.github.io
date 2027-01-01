// The hotbar and the inventory. Four slots: melee, gun, gun, throwable, with juice and plates beside them.
// Click a slot to hold it, drag a gun onto the other gun to trade places, drag anything out to drop it.
const HOT = [2, 0, 1, 3], AID = ['tea', 'patch'], THR = ['bang', 'gas', 'marble'], THRN = { bang: 'Grenades', gas: 'Gas grenades', marble: 'Bananas' }, thrOf = p => p[p.thr] > 0 && THR.includes(p.thr) ? p.thr : THR.find(k => p[k] > 0) || null;
const INV = [['s2', 's0', 's1', 's3'], ['pad', 'tea', 'patch', 'bang', 'gas', 'marble'], ['light', 'medium', 'shell', 'heavy', 'nade']], ISAMMO = id => id in AMMO;
let invOn = false, invAt = [0, 1], drag = null;
const amountOf = id => id === 's2' ? 1 : id === 's0' || id === 's1' ? +!!me.guns[id[1]] : id === 's3' ? thrOf(me) ? me[thrOf(me)] : 0 : id === 'pad' ? me.padmax : ISAMMO(id) ? me.ammo[id] || 0 : Math.round(me[id] || 0);
const canToss = id => id !== 's2' && amountOf(id) > 0;
function useThrow(p) { const k = thrOf(p); if (!k || cantThrow(p) || p.cd > 0) return; p.cd = .55; k === 'marble' ? dropMarbles(p) : throwBang(p, k === 'gas'); if (!thrOf(p)) { const s = [0, 1].find(i => p.guns[i]); setSlot(p, s ?? 2) } }
function swapGuns(p) { p.guns.reverse(); if (p.slot < 2) p.slot = 1 - p.slot; if (p === me) { snd('swap', .6) } }
// drop all of it, or half
function toss(id, half) {
  const p = me; if (!p || p.out || p.down || p.fly || state !== 'play' || !canToss(id)) return false; if (id === 's3') id = thrOf(p); const at = () => freeNear(p.x + Math.cos(p.a) * 46, p.y + Math.sin(p.a) * 38, 24), put1 = o => { const q = at(), ok = clear(p, q, 'bul') ? q : freeNear(p.x, p.y, 20); drop(ok.x, ok.y, { ...o, mine: p }) }; popFrom = { x: p.x, y: p.y };
  if (id === 's0' || id === 's1') { const i = +id[1], u = p.guns[i]; put1({ k: 'gun', ...u }); p.guns[i] = null; if (p.slot === i) { p.rel = 0; p.slot = p.guns[1 - i] ? 1 - i : 2; takeOut(p, null) } }
  else if (id === 'pad') { popFrom = null; tossVest(p); p.pads = p.padmax = p.padhp = 0; p.patching = 0; p.sA = null }
  else { const have = amountOf(id), n = half ? Math.ceil(have / 2) : have; if (ISAMMO(id)) { put1({ k: 'ammo', a: id, n }); p.ammo[id] -= n } else if (id === 'tea') { let r = n; while (r > 0) { const q = r >= 40 ? 40 : r >= 20 ? 20 : Math.min(10, r); put1({ k: 'tea', n: q }); r -= q } p.tea = Math.max(0, p.tea - n); p.drink = false } else { put1({ k: id, n }); p[id] -= n; if (id === 'patch') p.patching = 0; if (p.slot === 3 && !thrOf(p)) setSlot(p, [0, 1].find(i => p.guns[i]) ?? 2) } }
  popFrom = null; snd('drop', .6); hudT = 0; return true;
}
function pickSlot(s) { if (s === 3) { if (!thrOf(me)) return say('No grenades', 1); const L = THR.filter(k => me[k] > 0); if (me.slot === 3 && L.length > 1) { const was = holds(me); me.thr = L[(L.indexOf(thrOf(me)) + 1) % L.length]; takeOut(me, was); return } } setSlot(me, s) }

// ---- the slots themselves ----
const slotBox = (id, key) => { const e = el('div', 'slot'), c = el('canvas'); c.width = c.height = 168; e.append(el('div', 'f'), c, el('span', 'k', key), el('b', 'n'), el('i', 'pg')); e.dataset.id = id; return e };
const iconS = (c, id) => { const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); const k = c.height / 168 * 3.2; q.drawImage(itemSprite({ k: id, n: 20 }), c.width / 2 - 24 * k, c.height / 2 - 25 * k, 48 * k, 48 * k) };
function buildSlots() {
  $('slots').append(...HOT.map(s => slotBox('s' + s, ''))); $('aid').append(...AID.map(k => { const e = slotBox(k, ''); e.classList.add('aidb'); e.style.setProperty('--c', SLOTC[k]); iconS(e.querySelector('canvas'), k); return e }));
  const rows = INV.map((r, i) => el('div', 'ir r' + i, ...r.map(id => { const e = el('div', 'ic'), c = el('canvas'); c.width = i ? 120 : 250; c.height = i ? 104 : 130; e.append(el('div', 'f'), c, el('b', 'in'), el('small', 'is'), el('span', 'nn')); e.dataset.id = id; return e }))); $('invR').replaceChildren(...rows); $('invX').onclick = () => openInv(false);
  for (const e of [...$('slots').children, ...$('aid').children, ...$('invR').querySelectorAll('.ic')]) e.addEventListener('pointerdown', ev => grab(ev, e));
}
function openInv(on) { on = on ?? !invOn; if (on && (state !== 'play' || !me || me.out || me.fly || me.down)) return; invOn = on; $('inv').hidden = !on; if (on) { $('full').hidden = true; invAt = [0, 1]; for (const k of 'KQ') delete $('inv')[k] } if (!on && drag) endDrag(); hudT = 0; snd(on?'openm':'closem', .7) }
// ---- mouse and touch ----
function grab(ev, e) { if (state !== 'play' || !me || me.out) return; audio(); ev.preventDefault(); ev.stopPropagation(); drag = { id: e.dataset.id, e, x: ev.clientX, y: ev.clientY, on: false, half: ev.button === 2, pid: ev.pointerId, inv: e.classList.contains('ic') } }
function ghost(d) { const g0 = $('ghost'), c = g0.getContext('2d'), src = d.e.querySelector('canvas'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 200, 150); const k = Math.min(190 / src.width, 140 / src.height); c.drawImage(src, 100 - src.width * k / 2, 75 - src.height * k / 2, src.width * k, src.height * k); g0.hidden = false; d.e.classList.add('held'); document.body.classList.add('dragging') }
const under0 = (x, y) => { const t = document.elementFromPoint(x, y); return { cell: t?.closest?.('[data-id]'), in: !!t?.closest?.('#inv,#bar7') } };
addEventListener('pointermove', e => { const d = drag; if (!d || e.pointerId !== d.pid) return; if (!d.on) { if (Math.hypot(e.clientX - d.x, e.clientY - d.y) < 7 || !canToss(d.id)) return; d.on = true; ghost(d) } const g0 = $('ghost'); g0.style.transform = `translate(${e.clientX - 50}px,${e.clientY - 38}px)`; const u = under0(e.clientX, e.clientY), t = u.cell && u.cell !== d.e && isGun(d.id) && isGun(u.cell.dataset.id) && u.cell.dataset.id !== d.id ? u.cell : null; if (d.t !== t) { d.t?.classList.remove('aim'); t?.classList.add('aim'); d.t = t } g0.classList.toggle('out', !u.in); $('ghostT').textContent = !u.in ? e.shiftKey || d.half ? 'Drop half' : 'Drop' : t ? 'Swap' : ''; $('ghostT').hidden = !$('ghostT').textContent; $('ghostT').style.transform = `translate(${e.clientX + 16}px,${e.clientY + 22}px)` }, true);
const isGun = id => id === 's0' || id === 's1';
function endDrag() { const d = drag; drag = null; if (!d) return; d.e.classList.remove('held'); d.t?.classList.remove('aim'); $('ghost').hidden = $('ghostT').hidden = true; document.body.classList.remove('dragging') }
addEventListener('pointerup', e => { const d = drag; if (!d || e.pointerId !== d.pid) return; const u = under0(e.clientX, e.clientY); endDrag(); if (!d.on) { // a plain click
    if (d.half) return void toss(d.id, true); if (d.id[0] === 's' && d.id.length === 2) pickSlot(+d.id[1]); else if (d.id === 'tea' || d.id === 'patch') act(d.id); else if (THR.includes(d.id)) { if (me[d.id]) { me.thr = d.id; setSlot(me, 3) } } hudT = 0; return }
  if (d.t) return swapGuns(me), void (hudT = 0); if (!u.in) toss(d.id, e.shiftKey || d.half) }, true);
addEventListener('pointercancel', endDrag, true); addEventListener('blur', endDrag);
for (const k of ['contextmenu']) addEventListener(k, e => { if (e.target.closest?.('#bar7,#inv')) e.preventDefault() });
// ---- controller: the cross moves, X trades the guns, A drops half, Y drops all, B closes ----
function invPad(i) {
  const id = INV[invAt[0]][invAt[1]]; if (i === 1 || i === 8 || i === 9) return openInv(false); if (i === 2) { if (isGun(id) || id === 's2') { if (id === 's2') pickSlot(2); else swapGuns(me) } else if (id === 'tea' || id === 'patch') act(id); else if (id === 's3') pickSlot(3); else if (THR.includes(id) && me[id]) { me.thr = id; setSlot(me, 3) } } if (i === 0) toss(id, true); if (i === 3) toss(id, false);
  if (i === 12) invAt[0] = Math.max(0, invAt[0] - 1); if (i === 13) invAt[0] = Math.min(INV.length - 1, invAt[0] + 1); if (i === 14) invAt[1]--; if (i === 15) invAt[1]++; const n = INV[invAt[0]].length; invAt[1] = (invAt[1] + n) % n; if (i > 11) snd('soft', .7); hudT = 0;
}

// ---- ten times a second ----
const setT = (e, s) => { if (e.textContent !== s) e.textContent = s };
function slotsNow() {
  for (const e of [...$('slots').children, ...$('aid').children]) {
    const id = e.dataset.id, n = e.querySelector('.n'), pg = e.querySelector('.pg'), v = amountOf(id); let num = '', p = 0, few = false; const s = id[0] === 's' && id.length === 2 ? +id[1] : -1; e.classList.toggle('sel', s === me.slot); let key = codeName(keyOf(id));
    if (s === 0 || s === 1) { const u = me.guns[s], k = u ? u.w + '-' + u.r + me.wrapOn(u.w) : ''; if (e.dataset.k !== k) { e.dataset.k = k; const c = e.querySelector('canvas'); c.getContext('2d').clearRect(0, 0, 168, 168); e.style.setProperty('--c', u ? TIERS[u.r].c : 'transparent'); if (u) iconGun(c, u.w, u.r, 0, me.wrapOn(u.w)) } if (u) { num = String(u.mag); few = u.mag <= GUNS[u.w].mag * .25; if (me.slot === s && me.rel > 0) p = me.rel / (me.relT || 1) } }
    else if (s === 2) { const k = me.look.melee || 'bat'; if (e.dataset.k !== k) { e.dataset.k = k; iconGun(e.querySelector('canvas'), -1, 0, 0, k); e.style.setProperty('--c', RQ[meleeOf(k).q].c) } }
    else if (s === 3) { const t = thrOf(me), k = t || 'bang'; if (e.dataset.k !== k) { e.dataset.k = k; iconS(e.querySelector('canvas'), k); e.style.setProperty('--c', SLOTC[k]) } num = t ? 'x' + me[t] : '' }
    else { num = v ? (id === 'tea' ? '' : 'x') + v : ''; if (id === 'tea' && me.drink) p = 1 - me.hp / 100; if (id === 'patch' && me.patching > 0) p = me.patching / FIX }
    setT(e.querySelector('.k'), padOn ? { tea: 'Y', patch: 'B' }[id] || '' : key.replace('Right click', 'RMB').replace('Middle click', 'MMB')); e.classList.toggle('none', !v); setT(n, num); n.classList.toggle('few', few); pg.style.height = p * 100 + '%';
  }
  if (invOn && (me.out || me.fly || me.down || state !== 'play')) openInv(false); if (!invOn) return;
  setT($('invH'), padOn ? 'Cross moves   X swap guns   A drop half   Y drop all   B close' : touch.on ? 'Drag out of the box to drop. Drag a gun onto the other to swap' : 'Drag out to drop, Shift for half. Drag a gun onto the other to swap');
  [...$('invR').children].forEach((r, i) => [...r.children].forEach((e, j) => {
    const id = e.dataset.id, v = amountOf(id), c = e.querySelector('canvas'); e.classList.toggle('none', !v); e.classList.toggle('sel', id === 's' + me.slot); e.classList.toggle('cur', padOn && i === invAt[0] && j === invAt[1]); let nm = '', sub = '', num = '', k = id;
    if (isGun(id)) { const u = me.guns[id[1]]; k = u ? u.w + '-' + u.r + me.wrapOn(u.w) : ''; if (u) { const w = GUNS[u.w]; nm = w.n; sub = TIERS[u.r].n; num = `${u.mag} / ${me.ammo[w.a]}`; e.style.setProperty('--c', TIERS[u.r].c) } else { nm = 'No gun'; e.style.setProperty('--c', '#8a86a0') } if (e.dataset.k !== k) { e.dataset.k = k; c.getContext('2d').setTransform(1, 0, 0, 1, 0, 0); c.getContext('2d').clearRect(0, 0, c.width, c.height); if (u) iconGun(c, u.w, u.r, 0, me.wrapOn(u.w)) } }
    else if (id === 's2') { const m = meleeOf(me.look.melee); nm = m.n; sub = 'Melee'; if (e.dataset.k !== m.id) { e.dataset.k = m.id; iconGun(c, -1, 0, 0, m.id); e.style.setProperty('--c', RQ[m.q].c) } }
    else if (id === 's3') { const t = thrOf(me); k = t || 'bang'; nm = THRN[k]; sub = 'Throwable'; num = t ? 'x' + me[t] : ''; if (e.dataset.k !== k) { e.dataset.k = k; iconS(c, k); e.style.setProperty('--c', SLOTC[k]) } }
    else if (id === 'pad') { k = 'v' + (me.padmax || 1); nm = me.padmax ? `Level ${me.padmax} vest` : 'No vest'; num = me.padmax ? `${me.pads}/${me.padmax}` : ''; if (e.dataset.k !== k) { e.dataset.k = k; iconItem(c, { k: 'pad', n: me.padmax || 1 }); e.style.setProperty('--c', SHC(me.padmax || 1)) } }
    else { nm = { tea: 'Juice', patch: 'Armor plates', ...THRN }[id] || AMMO[id].n; num = String(v); if (e.dataset.k !== id) { e.dataset.k = id; ISAMMO(id) ? iconItem(c, { k: 'ammo', a: id, n: 30 }) : iconS(c, id); e.style.setProperty('--c', SLOTC[id] || AMMO[id].c) } }
    setT(e.querySelector('.in'), nm); setT(e.querySelector('.is'), sub); setT(e.querySelector('.nn'), num);
  }));
}
