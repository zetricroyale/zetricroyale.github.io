// The two shops. Daily: a new stock every day, paid with coins from playing. Diamonds: packs that cost real money, and things only diamonds buy.
const PACKS = [{ id: 'p1', g: 80, c: 99, n: 'Handful' }, { id: 'p2', g: 420, c: 499, x: 20, n: 'Stack' }, { id: 'p3', g: 880, c: 999, x: 80, n: 'Pile', t: 'Popular' }, { id: 'p4', g: 1840, c: 1999, x: 240, n: 'Sack' }, { id: 'p5', g: 5000, c: 4999, x: 1000, n: 'Chest', t: 'Most for your money' }];
const money = c => '$' + (c / 100).toFixed(2), SWAPS = [[50, 500], [200, 2200], [600, 7000]];
// what the online side fills in: the owner's payment link for a pack, and writing an order down
const TILL = { link: () => '', order: null, staff: () => false };
const dayNo = d => Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
const midnight = () => { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const q = (m - n) / 60000 | 0; return `${q / 60 | 0} h ${q % 60} min` };
let dailyC = null;
function dailyShop() {
  if (dailyC?.day === today()) return dailyC; const R = seeded([...today()].reduce((a, c) => a * 33 + c.charCodeAt(0) | 0, 99)), mix = L => L.map(a => [R(), a]).sort((a, b) => a[0] - b[0]).map(a => a[1]), sell = i => !i.free && !i.pass && !i.gem;
  const wearS = []; for (const s in COS) if (s !== 'melee') for (const i of COS[s]) if (sell(i)) wearS.push([s, i]); const one = s => L => L.filter(sell).map(i => [s, i]);
  const cl = [], seen = {}; for (const a of mix(wearS)) if ((seen[a[0]] = (seen[a[0]] || 0) + 1) < 4 && cl.length < 15) cl.push(a);
  const parts = [['Clothes', 'Tops, bottoms, shoes, hats, glasses and backs', cl], ['Gun skins', 'Every skin has its own bullets and sound', mix(one('wrap')(WRAPS)).slice(0, 4)], ['Melee', 'Looks only, every melee weapon hits the same', mix(one('melee')(MELEE)).slice(0, 3)], ['Emotes', 'Press the emote button in the lobby', mix(one('emote')(EMOTES)).slice(0, 3)]], items = parts.flatMap(p => p[2]), off = {};
  mix(items).slice(0, 3).forEach(([s, i], k) => off[s + ':' + i.id] = [.4, .25, .25][k]); return dailyC = { day: today(), parts, items, off, sets: mix(SETS).sort((a, b) => b.q - a.q).slice(0, 3) }
}
const offOf = (s, i) => dailyShop().off[s + ':' + i.id] || 0, dealCost = (s, i) => Math.round(priceOf(i) * (1 - offOf(s, i)) / 5) * 5;
// a set costs less than its pieces, and pieces you own come off the price
const setSum = (x, all) => Object.entries(x.l).filter(([s, id]) => all || !has(s, id)).reduce((a, [s, id]) => a + priceOf(byId(s, id)), 0);
const setCost = x => x.gem ? Math.round(x.gem * setSum(x) / setSum(x, true) / 10) * 10 : Math.round(setSum(x) * .75 / 10) * 10;
const inSets = (s, id) => [...SETS, ...GSETS].filter(x => x.l[s] === id).map(x => x.n);

// ---- the preview on the left ----
const dressed = x => newLook(save.look, x.set ? { glasses: 'none', back: 'none', ...x.set.l } : COS[x.s] ? { [x.s]: x.i.id } : {});
function rays(g, W, H, cx, cy, c1, c2, t) { const d = g.createRadialGradient(cx, cy, 10, cx, cy, Math.max(W, H) * .8); d.addColorStop(0, c1); d.addColorStop(1, c2); g.fillStyle = d; g.fillRect(0, 0, W, H); g.fillStyle = '#ffffff17'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + t * .12; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 1400, cy + Math.sin(a) * 1400); g.lineTo(cx + Math.cos(a + .24) * 1400, cy + Math.sin(a + .24) * 1400); g.fill() } }
function podium(g, x, y, k, c) { g.save(); g.translate(x, y); g.scale(k, k * .3); E(g, 0, 26, 172, 172, '#1514324a'); E(g, 0, 14, 160, 160, blend(c, '#151032', .55)); E(g, 0, -6, 152, 152, blend(c, '#ffffff', .25)); E(g, 0, -6, 122, 122, blend(c, '#ffffff', .5)); g.restore() }
function drawView(g, W, H, v, t) {
  const c = v.bg || v.set?.bg || [mx(RQ[(v.set || v.i).q].c, .1), blend(RQ[(v.set || v.i).q].c, '#17103c', .74)]; g.setTransform(1, 0, 0, 1, 0, 0); rays(g, W, H, W / 2, H * .46, c[0], c[1], t); for (let i = 0; i < 9; i++) { const q = (t * .16 + i * .37) % 1; g.globalAlpha = Math.sin(q * Math.PI) * .8; spark(g, W * ((i * .618) % 1), H * (1 - q), 9 - i % 3 * 2, '#ffffff') } g.globalAlpha = 1;
  if (v.s === 'wrap') { const L = [3, 4, 1, 2, 7], k = Math.floor(t / 1.7) % L.length, q = (t / 1.7) % 1, w = L[k], z = 8.2 * Math.min(1, 46 / GUNS[w].len) * Math.min(1, .7 + q * 3); g.save(); g.translate(W / 2 - GUNS[w].len * z * .32, H * .4 + Math.sin(t * 2) * 5); g.scale(z, z); g.rotate(-.12); drawGun(g, w, 2, t, 0, v.i.id); g.restore(); if (TRAIL[v.i.id]) { const k2 = (t * .8) % 1, z2 = 2.5; g.save(); g.scale(z2, z2); drawShot(g, { x: W * (k2 * 1.7 - .1) / z2, y: H * .64 / z2 + GUNY, vx: 1, vy: 0, w: 3, left: 300, max: 300 + W * k2 * 1.7 / z2, wr: v.i.id }, t); g.restore() } L.forEach((u, i) => { g.save(); g.globalAlpha = i === k ? 1 : .6; g.translate(W * (.1 + i * .2) - 4, H * .8); g.scale(1.5, 1.5); drawGun(g, u, 2, 0, 0, v.i.id); g.restore() }); return }
  podium(g, W / 2, H * .87, 1.06, c[0]); const L = dressed(v), z = H / (HCROP[L.hat] || v.bg ? 97 : 84), mel = v.s === 'melee', cy = t % 2.6, sw = mel && cy > 1.4 && cy < 2.6 ? cy - 1.4 : -1, n = sw < 0 ? 0 : Math.min(2, sw / .4 | 0), k = sw < 0 ? 0 : (sw % .4) / .34; g.save(); g.translate(W / 2 - (mel ? 20 : 0), H * .855); g.scale(z, z);
  drawFolk(g, mel ? newLook(save.look, { melee: v.i.id }) : L, 0, 0, .05, t, { gun: mel ? -1 : null, emote: v.s === 'emote' ? v.i.id : null, noShadow: true, res: 9, ...(sw >= 0 && k < 1 ? { swing: 1 - k, sw: { n, d: 0 } } : {}) }); g.restore()
}
let sureT = 0;
function shopStage(draw) {
  const cv0 = pic(680, 620, () => { }), info = el('div', 'sinfo'); let v = null, sure = false;
  const show = x => { v = x; sure = false; paint() };
  function paint() {
    const st = v.set, q = RQ[(st || v.i).q], own = st ? !setSum(st) : has(v.s, v.i.id), dia = !!(st || v.i).gem, cost = st ? setCost(st) : dia ? priceOf(v.i) : dealCost(v.s, v.i), full = st ? dia ? setSum(st) : setSum(st) : priceOf(v.i), w = dia ? 'gems' : 'coins', short = cost - save[w]; info.style.setProperty('--t', q.c);
    const also = st ? [] : inSets(v.s, v.i.id), own5 = v.s === 'wrap' && v.i.d ? ' Comes with its own bullets and its own sound.' : '', txt = st ? st.d || `${Object.keys(st.l).length} pieces that go together. You save 25% on the ones you do not have yet.` : v.i.d ? v.i.d + own5 : ({ wrap: 'Goes on any of the ten guns, with its own bullets and its own sound.', melee: 'Changes how your melee weapon looks and swings. Damage stays the same for everyone.', emote: 'Show it off in the lobby and on the victory stand.' }[v.s] || 'Everyone sees it in the lobby, on the plane and in the match.');
    const kids = [el('div', 'tg', el('span', '', q.n), el('span', '', st ? `Set of ${Object.keys(st.l).length}` : KIND[v.s]), ...(own ? [el('span', '', OWNER ? 'Yours, you are the owner' : 'Yours')] : [])), el('h3', '', (st || v.i).n), el('p', '', txt + (also.length ? ` Part of the ${also[0].replace(/^The /, '')} set.` : ''))];
    if (st) kids.push(el('div', 'pcs', ...Object.entries(st.l).map(([s, id]) => { const b = btn('', has(s, id) ? 'own' : '', () => show({ s, i: byId(s, id) })); b.title = byId(s, id).n; b.setAttribute('aria-label', byId(s, id).n); b.append(pic(110, 96, c => iconWear(c, s, id))); return b })));
    const pay = dia ? gems : coins, go = btn(own ? 'Wear it' : sure ? 'Tap again to buy' : short > 0 ? dia ? 'Get diamonds' : `${num(short)} more coins` : 'Buy', 'big' + (sure ? ' sure' : ''), () => {
      if (own) { st ? wearSet(st) : wear(v.s, v.i.id); refreshTop(); if (v.s === 'emote') return; tryOn = null; say2('You are wearing it now'); return }
      if (short > 0) { if (dia) document.querySelector('.packs')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); return }
      if (dia && !sure) { sure = true; clearTimeout(sureT); sureT = setTimeout(() => { sure = false; if (info.isConnected) paint() }, 3500); return paint() }
      if (st) { save[w] -= cost; for (const k in st.l) give(k, st.l[k]); wearSet(st); snd('buy', .8) } else if (buy(v.s, v.i.id, cost)) wear(v.s, v.i.id); sure = false; refreshTop(); draw(); paint() });
    go.disabled = !own && short > 0 && !dia; kids.push(el('div', 'sbuy', el('div', '', pay(own ? st ? st.gem || Math.round(setSum(st, true) * .75 / 10) * 10 : dia ? full : cost : cost), !own && cost < full ? el('s', '', num(full)) : null), go)); info.replaceChildren(...kids)
  }
  live = [t => { if (v && cv0.isConnected) drawView(cv0.getContext('2d'), 680, 620, v, t) }]; return { el: el('aside', 'sview', cv0, info), show, paint, get v() { return v } }
}
const wearSet = x => { save.look = newLook(save.look, { ...(x.gem ? { glasses: 'none' } : {}), ...x.l }); store(); snd('wear', .8) };
let say2T = 0; function say2(s) { let e = $('sayb'); if (!e) { e = el('div'); e.id = 'sayb'; e.setAttribute('role', 'status'); document.body.append(e) } e.textContent = s; e.className = 'on'; clearTimeout(say2T); say2T = setTimeout(() => e.className = '', 2600) }

// ---- cards ----
const pressed = (S, key) => [...document.querySelectorAll('.sfeed .scard')].forEach(b => b.setAttribute('aria-pressed', b.dataset.k === key));
function scard(S, s, i, wide) {
  const own = has(s, i.id), cost = i.gem ? priceOf(i) : dealCost(s, i), full = priceOf(i), b = btn('', 'scard' + (wide ? ' w2' : ''), () => { S.show({ s, i }); pressed(S, s + i.id); if (s === 'wrap') gunSnd({}, 3, i.id, .6) }); b.dataset.k = s + i.id; b.style.setProperty('--t', RQ[i.q].c); b.append(pic(wide ? 420 : 230, 190, c => { iconWear.g = [3, 4, 1, 2][i.n.length % 4]; iconWear(c, s, i.id) }), el('span', '', el('b', '', i.n), el('small', '', `${RQ[i.q].n}, ${KIND[s].toLowerCase()}`), el('span', '', payOf(i, cost), !own && cost < full ? el('s', '', num(full)) : null)));
  if (own) b.append(el('span', 'flag own', 'Yours')); else if (cost < full) b.append(el('span', 'flag', `${Math.round(offOf(s, i) * 100)}% off`)); return b
}
function setCard(S, x) { const c = setCost(x), b = btn('', 'scard set', () => { S.show({ set: x }); pressed(S, x.n) }); b.dataset.k = x.n; b.style.setProperty('--t', x.bg?.[0] || RQ[x.q].c); b.append(pic(230, 266, cv => iconFolk(cv, dressed({ set: x }), .98)), el('span', '', el('b', '', x.n), el('small', '', `${Object.keys(x.l).length} pieces`), (x.gem ? gems : coins)(c || x.gem || Math.round(setSum(x, true) * .75 / 10) * 10))); b.append(c ? el('span', 'flag', `${Math.round((1 - c / setSum(x)) * 100)}% off`) : el('span', 'flag own', 'Yours')); return b }
function hero(S, x, label) {
  const c = setCost(x), bg = x.bg || [mx(RQ[x.q].c, .1), blend(RQ[x.q].c, '#17103c', .7)], b = btn('', 'hero', () => { S.show({ set: x }); pressed(S, x.n) }); b.style.setProperty('--a', bg[0]); b.style.setProperty('--b', bg[1]);
  const art = pic(1660, 460, cv => { const g = cv.getContext('2d'), L = dressed({ set: x }), fade = g.createLinearGradient(0, 0, 1000, 0); fade.addColorStop(0, bg[1]); fade.addColorStop(1, bg[1] + '00'); rays(g, 1660, 460, 1340, 220, bg[0], bg[1], .4); g.fillStyle = fade; g.fillRect(0, 0, 1000, 460); podium(g, 1340, 416, 1.5, bg[0]); const guy = (X, Y, z, o, l = L) => { g.save(); g.translate(X, Y); g.scale(z, z); drawFolk(g, l, 0, 0, o.a ?? .05, .2, { gun: null, noShadow: true, res: 9, ...o }); g.restore() }; guy(1090, 404, 3.9, { gun: 3, tier: 3, wrap: x.w || null }); guy(1562, 404, 3.7, { gun: -1, a: 3.1 }, newLook(L, { melee: x.m || save.look.melee })); guy(1340, 412, 5.4, {}) });
  b.append(art, el('div', '', el('span', 'flag hot', label), el('h3', '', x.n), el('p', '', x.d || Object.entries(x.l).map(([s, id]) => byId(s, id).n).join(', ')), c ? el('span', '', (x.gem ? gems : coins)(c), el('s', '', num(setSum(x)))) : el('span', 'flag own', 'Yours'))); return b
}
const hd = (n, s) => { const h = el('h3', 'hd', n); if (s) h.append(el('small', '', s)); return h };

// ---- a gift a day ----
const GIFT = [20, 30, 40, 50, 60, 80, 120];
function giftBtn(again) {
  const n = dayNo(new Date()), got = save.gift === n, run = save.gift === n - 1 || got ? save.giftN || 0 : 0, k = got ? (run - 1 + 7) % 7 : run % 7, b = btn('', 'gift', () => { save.gift = n; save.giftN = run + 1; save.coins += GIFT[k]; store(); snd('coins', .8); refreshTop(); again() }); b.disabled = got;
  b.append(pic(90, 90, c => { const g = c.getContext('2d'); g.scale(1.8, 1.8); shape(g, INK, 0, q => q.roundRect(5, 16, 40, 31, 5)); B(g, 8, 24, 34, 20, 2, '#ff5f6e'); B(g, 6.6, 17.6, 36.8, 9, 2, '#ff8a94'); B(g, 21.6, 17.6, 7, 26.6, 0, '#ffd34a'); for (const s of [-1, 1]) { g.strokeStyle = INK; g.lineWidth = 6.4; g.beginPath(); g.ellipse(25 + s * 7, 12, 6, 4, s * .5, 0, TAU); g.stroke(); g.strokeStyle = '#ffd34a'; g.lineWidth = 3; g.stroke() } }), el('span', '', got ? 'Gift opened' : `Free gift, ${GIFT[k]} coins`, el('small', '', got ? `Day ${k + 1} of 7. Next one tomorrow` : `Day ${k + 1} of 7. Come back each day for more`))); return b
}

// ---- diamonds ----
function packArt(c, k) { const g = c.getContext('2d'), P = [[[118, 96, 46]], [[84, 112, 34], [152, 112, 34], [118, 70, 40]], [[56, 122, 28], [118, 126, 32], [180, 122, 28], [86, 80, 32], [150, 80, 32], [118, 40, 34]]][k]; if (P) return P.forEach(p => diamond(g, ...p)); if (k === 3) { for (const p of [[78, 54, 24], [118, 40, 30], [158, 54, 24]]) diamond(g, ...p); shape(g, INK, 0, q => { q.moveTo(54, 70); q.quadraticCurveTo(118, 54, 182, 70); q.quadraticCurveTo(228, 168, 118, 172); q.quadraticCurveTo(8, 168, 54, 70) }); shape(g, '#a8683c', 0, q => { q.moveTo(61, 76); q.quadraticCurveTo(118, 62, 175, 76); q.quadraticCurveTo(214, 162, 118, 165); q.quadraticCurveTo(22, 162, 61, 76) }); shape(g, '#c98a54', 0, q => { q.moveTo(61, 76); q.quadraticCurveTo(100, 66, 130, 68); q.quadraticCurveTo(60, 110, 74, 158); q.quadraticCurveTo(26, 148, 61, 76) }); line(g, '#ffd34a', 9, [58, 82], [118, 72], [178, 82]); diamond(g, 118, 122, 24); return }
  for (const p of [[62, 66, 22], [174, 66, 22], [92, 48, 26], [146, 46, 26], [118, 34, 30]]) diamond(g, ...p); shape(g, INK, 0, q => q.roundRect(26, 72, 184, 98, 14)); shape(g, '#8a4f2c', 0, q => q.roundRect(33, 79, 170, 84, 9)); shape(g, '#b06a3a', 0, q => q.roundRect(33, 79, 170, 26, 7)); for (const x of [46, 176]) { B(g, x, 79, 14, 84, 0, '#ffd34a'); B(g, x, 79, 5, 84, 0, '#fff0b0') } B(g, 33, 104, 170, 7, 0, INK); B(g, 100, 92, 36, 38, 6, INK); B(g, 105, 97, 26, 28, 4, '#ffd34a'); E(g, 118, 108, 5, 5, INK); B(g, 115.6, 108, 5, 11, 1, INK) }
function dialog(...kids) { const c = el('div', 'card', ...kids), d = el('div', 'dlg', c); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.onclick = e => { if (e.target === d) d.remove() }; d.onkeydown = d.onkeyup = e => e.stopPropagation(); document.body.append(d); d.querySelector('button,a,input')?.focus(); return d }
async function buyPack(p) {
  const link = TILL.link(p.id); if (!link) return dialog(el('h3', '', 'Not on sale yet'), el('p', '', OWNER ? 'Add your payment link for this pack in the mod menu, under Diamond packs. Then players can buy it here.' : 'The owner of the game has not opened diamond sales yet.'), el('div', 'row', btn('Close', '', () => document.querySelector('.dlg').remove())));
  let code; try { code = await TILL.order(p) } catch (e) { } if (!code) return dialog(el('h3', '', 'Sign in to buy'), el('p', '', window.WEB ? 'Diamonds are kept on your account, so make one or sign in first.' : 'Diamonds are kept on your own account in this game, so you have to be signed in and invited to it first.'), el('div', 'row', btn('Close', '', () => document.querySelector('.dlg').remove())));
  const u = new URL(link); u.searchParams.set('client_reference_id', code); const a = el('a', 'big', `Pay ${money(p.c)}`); a.href = u.href; a.target = '_blank'; a.rel = 'noopener noreferrer'; const d = dialog(el('h3', '', `${num(p.g)} diamonds for ${money(p.c)}`), el('p', '', `You pay on ${u.hostname}, not in the game. Keep this order code until the diamonds arrive:`), el('div', 'code', code), el('p', '', 'The owner checks the payment and sends the diamonds to you. They show up in the game by themselves.'), el('div', 'row', btn('Not now', '', () => d.remove()), a)); a.onclick = () => setTimeout(() => d.remove(), 300)
}

const SHOPS = {
  shop(b) {
    const D = dailyShop(), feed = el('div', 'sfeed'), S = shopStage(() => draw()); const draw = () => { const at = feed.scrollTop; feed.replaceChildren(el('div', 'srow', el('span', 'pill', 'New stock in ', el('b', '', midnight())), giftBtn(draw), el('span', 'pill', 'You earn coins by playing')), hero(S, D.sets[0], 'Set of the day'), el('div', 'sset', ...D.sets.slice(1).map(x => setCard(S, x))), ...D.parts.flatMap(([n, s, L]) => [hd(n, s), el('div', 'sgrid', ...L.map(([k, i]) => scard(S, k, i, k === 'wrap')))])); feed.scrollTop = at; pressed(S, S.v?.set ? S.v.set.n : S.v ? S.v.s + S.v.i.id : '') };
    S.show({ set: D.sets[0] }); draw(); b.append(el('div', 'shop', S.el, feed))
  },
  gems(b) {
    const feed = el('div', 'sfeed'), S = shopStage(() => draw()), f = GSETS[dayNo(new Date()) % GSETS.length], one = (n, s, k, L) => [hd(n, s), el('div', 'sgrid', ...L.map(i => scard(S, k, i, k === 'wrap')))];
    const draw = () => {
      const at = feed.scrollTop; feed.replaceChildren(hero(S, f, 'Only for diamonds'), hd('Get diamonds', 'Real money, paid outside the game'), el('div', 'packs', ...PACKS.map((p, k) => { const ok = !!TILL.link(p.id), q = btn(ok ? money(p.c) : OWNER ? 'Add a link' : 'Not on sale yet', 'go', () => ok || !OWNER || !TILL.setup ? buyPack(p) : TILL.setup()), e = el('div', 'pack' + (k === 4 ? ' best' : ''), pic(236, 176, c => packArt(c, k)), el('b', '', num(p.g)), el('small', '', p.x ? `${p.n}, ${num(p.x)} extra` : p.n), q); if (p.t) e.append(el('span', 'flag hot', p.t === 'Popular' ? p.t : 'Best value')); if (!ok) e.append(el('small', '', money(p.c))); q.setAttribute('aria-label', `${num(p.g)} diamonds, ${money(p.c)}`); return e })),
        hd('Outfits', 'Five full looks you can not get anywhere else'), el('div', 'sset', ...GSETS.filter(x => x !== f).map(x => setCard(S, x))), ...one('Gun skins', 'Every skin has its own bullets and sound', 'wrap', WRAPS.filter(i => i.gem)), ...one('Melee', 'Looks only, every melee weapon hits the same', 'melee', MELEE.filter(i => i.gem)), ...one('Emotes', '', 'emote', EMOTES.filter(i => i.gem)), hd('Single pieces', 'Buy part of an outfit'), el('div', 'sgrid', ...Object.keys(COS).filter(s => s !== 'melee').flatMap(s => COS[s].filter(i => i.gem).map(i => scard(S, s, i)))),
        hd('Trade diamonds for coins', 'Coins work in the Daily shop'), el('div', 'swap', ...SWAPS.map(([a, c]) => { const q = btn('', '', () => { if (save.gems < a) return document.querySelector('.packs').scrollIntoView({ behavior: 'smooth', block: 'center' }); save.gems -= a; save.coins += c; store(); snd('buy', .8); say2(`${num(c)} coins added`); refreshTop(); draw(); S.paint() }); q.append(gems(a), 'for', coins(c)); q.disabled = save.gems < a; return q })), el('p', '', 'Nothing here makes you stronger. Diamonds only change how you look, and you always see what you get before you buy.')); feed.scrollTop = at; pressed(S, S.v?.set ? S.v.set.n : S.v ? S.v.s + S.v.i.id : '')
    }; S.show({ set: f }); draw(); SHOPS.redraw = () => { if (feed.isConnected) { draw(); S.paint() } }; b.append(el('div', 'shop', S.el, feed))
  }
};
