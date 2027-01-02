// The controller. The triggers roll and fire, so the thumb that aims never has to leave its stick.
// The crosshair stays close to you, turns with your aim, and only shows while you aim. Dots behind it line up the long shots.
// With a grenade in the hand it is different: the further you push the stick, the further away the crosshair goes, and that is where it lands.
// Two layouts to start from. Every action can be put on any button after that; your own set is kept in save.gfx.padk as button: action.
const PADL = [{ 0: 'load', 1: 'patch', 2: 'use', 3: 'tea', 4: 'back', 5: 'swap', 6: 'roll', 7: 'fire', 8: 'inv', 10: 'creep', 11: 's3', 12: 'map', 13: 'ping', 14: 'emote', 15: 'inv' }, { 0: 'roll', 1: 'patch', 2: 'use', 3: 'tea', 4: 'back', 5: 'swap', 6: 'bang', 7: 'fire', 8: 'inv', 10: 'creep', 11: 'ping', 12: 'map', 13: 'emote', 14: 'marb', 15: 'load' }];
const PADG = [['Fighting', { fire: 'Fire, swing, throw', roll: 'Jump roll', load: 'Reload', creep: 'Sneak and scope' }], ['Weapons', { swap: 'Next slot', back: 'Slot before', s0: 'First gun', s1: 'Second gun', s2: 'Melee', last: 'Last weapon' }], ['Throwing', { s3: 'Grenade in hand, and back', bang: 'Throw grenade', gasb: 'Throw gas grenade', marb: 'Throw a banana' }], ['Items', { use: 'Pick up and use', tea: 'Drink juice', patch: 'Fix armor', inv: 'Inventory' }], ['Other', { map: 'Map', ping: 'Ping, hold for the wheel', emote: 'Emote' }]];
const PADN = [['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'Left stick in', 'Right stick in', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', '', 'Share'], ['Cross', 'Circle', 'Square', 'Triangle', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options', 'L3', 'R3', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', '', 'Touchpad']], PADS9 = { 'Left stick in': 'LS', 'Right stick in': 'RS', 'D-pad up': 'Up', 'D-pad down': 'Down', 'D-pad left': 'Left', 'D-pad right': 'Right' };
let padOn = false, padPS = false, padWas = [], padAsk = null;
const padMap = () => save.gfx.padk || PADL[save.gfx.pad ? 1 : 0], padAll = a => Object.keys(padMap()).filter(i => padMap()[i] === a).map(Number), padOf = a => padAll(a)[0] ?? -1, padBtn = i => PADN[+padPS][i] || '', padName = a => padBtn(padOf(a)), padShort = a => PADS9[padName(a)] || padName(a);
if (save.gfx?.padk && (typeof save.gfx.padk !== 'object' || Array.isArray(save.gfx.padk))) save.gfx.padk = null;
// put an action on a button. What was there goes to the button the action had before
function padBind(a, i) { const M = { ...padMap() }, was = padAll(a), o = M[i]; if (o === a && was.length === 1) return; for (const k of was) delete M[k]; M[i] = a; if (o && o !== a) { if (was.length) M[was[0]] = o } save.gfx.padk = M; store() }
// waits for the next button on the controller. Menu, Escape or a click anywhere stops waiting
function padListen(a, done, box) { padAsk?.off(); const esc = e => { if (e.code !== 'Escape') return; e.preventDefault(); e.stopImmediatePropagation(); off() }, out = e => { if (!e.target.closest?.(`[data-pad=${a}],[data-lab=${a}]`)) off() }, off = () => { padAsk = null; removeEventListener('keydown', esc, true); removeEventListener('click', out, true); done() }; padAsk = { a, off, box }; setTimeout(() => { if (padAsk?.off !== off) return; addEventListener('keydown', esc, true); addEventListener('click', out, true) }, 0) }
// the part of the settings page
function padSettings(row, lab, H, pick, tog) {
  const G = save.gfx, box = el('div'), live = el('small', 'padlv'), B = new Map(), seen = () => { try { return [...(navigator.getGamepads?.() || [])].some(q => q && q.connected && q.axes.length > 3) } catch (e) { return false } };
  const show = () => { const on = seen(); live.textContent = on ? 'Your controller is connected.' : 'No controller found yet. Plug it in and press any button on it.'; live.classList.toggle('ok', on); for (const [a, q] of B) { const L = padAll(a).map(padBtn), wait = padAsk?.a === a; q.textContent = wait ? 'Press a button' : L.join(', ') || 'None'; q.classList.toggle('wait', wait); q.classList.toggle('no', !wait && !L.length); q.setAttribute('aria-label', `${q.dataset.n}: ${q.textContent}`) } };
  const rows = PADG.flatMap(([t, L]) => [H(t), el('div', 'binds', ...Object.entries(L).map(([a, n]) => { const q = btn('', '', () => { if (padAsk?.a === a) return padAsk.off(); padListen(a, all, box); show() }), l = lab(n); l.onclick = () => q.click(); l.dataset.lab = a; q.dataset.n = n; q.dataset.pad = a; B.set(a, q); return row(l, q) }))]);
  const base = pick('Start from', 'Then change any button below', [[0, 'Roll on ' + padBtn(6)], [1, 'Roll on ' + padBtn(0)]], () => G.padk ? -1 : G.pad ? 1 : 0, v => { G.pad = v; G.padk = null; show() }), own = () => [...base.querySelectorAll('.pick button')].forEach((c, j) => c.setAttribute('aria-pressed', !G.padk && j === (G.pad ? 1 : 0)));
  const all = () => { show(); own() }; const t = setInterval(() => { if (!box.isConnected) { clearInterval(t); if (padAsk?.box === box) padAsk.off(); return } if (!padAsk) all() }, 700);
  box.append(live, base, ...rows, row(lab('Start over', 'Put every button back to how it was'), btn('Reset buttons', '', () => { G.padk = null; store(); all() })), tog('pk1', 'Walking also aims', 'You point where you walk until you use the aim stick', () => G.padl, v => G.padl = +v), tog('pk2', 'Always show the crosshair', 'Otherwise only while you aim', () => G.padx, v => G.padx = +v)); all(); return box;
}

// ---- the crosshair ----
const RETI = 88, padAim = { x: 90, y: 0, d: 200, al: 0 };
// things that land where you point: throwables and the grenade launcher. 0 for everything else
const placedMax = p => { if (!p || state !== 'play') return 0; if (p.slot === 3) return THROW[thrOf(p)] || 0; const u = gunOf(p); return u && GUNS[u.w].boom ? rangeOf(p) : 0 };
// When the thumb leaves the stick the gun keeps pointing where you aimed: through the whole roll, a moment after landing, and for as long as you keep firing. There is no aim help on a controller: the gun points exactly where the stick does.
const aimHeld = (p, t = time) => { const e = t - (p.aimT ?? -9); return e < (p.roll > 0 || t - (p.landT ?? -9) < .6 || touch.fire ? 3.5 : .9) };
// Right after a roll you look where you run, so the way you turned in the roll stays. The held aim is only used again when you shoot or throw
const runFace = (p, t, dx, dy, fq) => padOn && !!save.gfx.padl && p.roll <= 0 && t - (p.landT ?? -9) < .6 && Math.hypot(dx, dy) > .3 && !touch.fire && !p.th && t - (fq ?? -9) >= clickFor(p, t);
const padView = () => state === 'pre' ? [pre?.all[0], pre?.cam, pre?.z || 1] : [me, view, view.z];
function padCursor(dt) {
  if (!padOn) return; const l = Math.min(1, Math.hypot(touch.ax, touch.ay)), [p, , z] = padView(), M = placedMax(p), a = l ? Math.atan2(touch.ay, touch.ax) : p?.a ?? 0;
  if (M) padAim.d = lerp(padAim.d, l ? lerp(44, M, l ** 1.35) : p.th || aimHeld(p) ? padAim.d : Math.min(M, 200), 1 - Math.exp(-(l ? 13 : 6) * dt)); const R = (M ? padAim.d : RETI) * z; padAim.x = Math.cos(a) * R; padAim.y = Math.sin(a) * R;
  const on = l > 0 || M > 0 || touch.fire || save.gfx.padx || p && p.roll > 0 && aimHeld(p); padAim.al = lerp(padAim.al, on ? 1 : 0, 1 - Math.exp(-(on ? 26 : 11) * dt));
}
// where the cursor is on the screen
const curOf = () => { if (!padOn) return mouse; const [m, c, z] = padView(); return { x: cv.clientWidth / 2 + (m.x - c.x) * z + padAim.x, y: cv.clientHeight / 2 + (m.y - (placedMax(m) ? 0 : GUNY) - c.y) * z + padAim.y } };
// pings go further out than the crosshair
const farCur = () => { if (!padOn) return mouse; const [m, c, z] = padView(), R = Math.min(cv.clientWidth, cv.clientHeight) * .4; return { x: cv.clientWidth / 2 + (m.x - c.x) * z + Math.cos(m.a) * R, y: cv.clientHeight / 2 + (m.y - GUNY - c.y) * z + Math.sin(m.a) * R } };
function drawReticle(g, hot, gap, range) {
  const al = padAim.al; if (al < .03) return; const [m, c, z] = padView(), k = save.gfx.xs / 100, ox = cv.clientWidth / 2 + (m.x - c.x) * z, oy = cv.clientHeight / 2 + (m.y - GUNY - c.y) * z, u = Math.cos(m.a), v = Math.sin(m.a), col = hot ? '#ff5a4a' : XHAIR[save.gfx.xc]; g.save();
  for (let i = 1; i < 8; i++) { const d = RETI + 12 + i * 52; if (d > range) break; const x = ox + u * d * z, y = oy + v * d * z, r = (3.7 - i * .2) * k; g.globalAlpha = al * (1 - i * .09); E(g, x, y, r + 1.3, r + 1.3, '#1b1d29'); E(g, x, y, r, r, col) }
  g.globalAlpha = al; g.translate(ox + u * RETI * z, oy + v * RETI * z); g.rotate(m.a); drawCursor(g, 0, 0, 0, hot, gap); g.restore();
}
// is somebody on the line you aim along?
const onLine = (p, L, range) => { const u = Math.cos(p.a), v = Math.sin(p.a); return L.some(q => { if (q === p || q.out || ally(q, p)) return false; const x = q.x - p.x, y = q.y - p.y, d = x * u + y * v; return d > 10 && d < range && Math.abs(x * v - y * u) < 19 }) };

// ---- the buttons ----
const deadZ = (x, y) => { const l = Math.hypot(x, y); if (l < .2) return [0, 0]; const k = Math.min(1, (l - .2) / .72) / l; return [x * k, y * k] };
function padStep() {
  let p = null; try { p = [...(navigator.getGamepads?.() || [])].find(q => q && q.connected && q.axes.length > 3) } catch (e) { } if (!p) return; const [mx, my] = deadZ(p.axes[0], p.axes[1]), [ax, ay] = deadZ(p.axes[2], p.axes[3]), B = p.buttons.map(b => b.pressed || b.value > .25), any = mx || my || ax || ay || B.some(Boolean); padPS = /054c|dualsense|dualshock|playstation/i.test(p.id || '');
  if (any && !padOn) { padOn = touch.on = true; audio() } if (!padOn) return;
  if (padAsk) { const i = B.findIndex((d, j) => d && !padWas[j] && PADN[0][j]); padWas = B; touch.mx = touch.my = touch.ax = touch.ay = 0; touch.fire = false; if (i < 0) return; const k = padAsk; if (i !== 9) padBind(k.a, i); k.off(); snd('click', .8); return }
  const rb = padOf('roll'), fb = padOf('fire'), cb = padOf('creep'), hold = cb >= 0 && cb !== 10 && cb !== 11; touch.mm = inMenus() && state !== 'menu' ? [mx, my, ay] : null; touch.mx = mx; touch.my = my; touch.ax = ax; touch.ay = ay; touch.fire = !!B[fb]; if (hold) touch.creep = !!B[cb] && !invOn; keys[keyOf('roll')] = !!B[rb] && !invOn; if (touch.mm) { touch.mx = touch.my = touch.ax = touch.ay = 0; touch.fire = false; keys[keyOf('roll')] = false }
  B.forEach((d, i) => {
    if (!d || padWas[i]) return; if (stopOn() && (i === 1 || i === 9 || i === 8)) return void stopClose(); if (state !== 'pre' && state !== 'play' || party || touch.mm) return padPress(i); if (state === 'play' && i === 9 || state === 'pre' && i === 8) return stopMenu(); if (i === fb) { if (state === 'pre') pre.fq = pre.time; else if (me) me.fq = time }
    if (state === 'pre') return void (i === 0 || i === rb ? preFlip() : i === 9 && isleReady()); if (me?.fly && i === 0) return act('roll'); if (invOn && [0, 1, 2, 3, 8, 9, 12, 13, 14, 15].includes(i)) return invPad(i); const a = padMap()[i];
    if (a === 'use') { act(near1 ? 'use' : 'load'); if (!near1 && me?.roll > 0) use(me) } else if (a === 'creep' && hold) return; else if (a === 's3') act(me?.slot === 3 ? 'last' : 's3'); else if (a) act(a)
  }); padWas = B;
}
