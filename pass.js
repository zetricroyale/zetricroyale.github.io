// The Town Pass page: five tiers of ten levels. The exclusive row on top, the free row below, and a stage that shows whatever you point at.
const lockPic = () => pic(48, 48, c => { const g = c.getContext('2d'); g.scale(2, 2); g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.arc(12, 9.6, 4.4, Math.PI, 0); g.stroke(); B(g, 3.4, 8.6, 17.2, 13.4, 3.4, INK); g.lineWidth = 2.6; g.strokeStyle = '#e8edf6'; g.beginPath(); g.arc(12, 9.6, 4.4, Math.PI, 0); g.stroke(); B(g, 5, 10.2, 14, 10.2, 2.2, '#ffc94a'); E(g, 12, 14.4, 1.7, 1.7, INK); B(g, 11.2, 14.6, 1.6, 3.4, .6, INK) });
const tickPic = () => pic(48, 48, c => { const g = c.getContext('2d'); g.scale(2, 2); E(g, 12, 12, 10.6, 10.6, INK); E(g, 12, 12, 8.8, 8.8, '#35c27a'); g.lineCap = g.lineJoin = 'round'; line(g, '#ffffff', 3, [7.6, 12.4], [10.8, 15.6], [16.6, 8.6]) });
const crownPic = () => pic(76, 76, c => { const g = c.getContext('2d'); g.scale(1.9, 1.9); const P = q => { q.moveTo(6, 31); q.lineTo(3.4, 12); q.lineTo(12.4, 19); q.lineTo(20, 6); q.lineTo(27.6, 19); q.lineTo(36.6, 12); q.lineTo(34, 31); q.closePath() }; g.lineJoin = 'round'; g.beginPath(); P(g); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); g.fillStyle = '#ffcf5a'; g.fill(); B(g, 6.4, 27, 27.2, 4.4, 1, '#e0952c'); for (const [x, q] of [[12, '#ee4457'], [20, '#3fb0ff'], [28, '#ee4457']]) E(g, x, 24, 2.3, 2.3, q) });
let passAt = null;
function passPage(b) {
  const won = givePass(); if (won.length) { store(); refreshTop() } const l = lvlOf(save.xp), lv = l.l, home = clamp(lv / 10 | 0, 0, 4), box = el('div', 'tpass'), tabs9 = el('div', 'ptiers'), cv0 = pic(700, 420, () => { }), info = el('div', 'pinfo'), deal = el('div', 'pbuy'), track9 = el('div', 'ptrack'), mid = el('div', 'pmid', cv0, info, deal);
  let T = passAt?.T ?? home, sel = null, sure = '', sureT9 = 0;
  const stateOf = (i, x) => x && !hasX() ? 'lk' : lv >= i ? 'got' : 'lk', rowOf = x => x ? PASSX : PASS;
  // the stage shows the whole outfit of the tier until you pick one thing
  const view9 = () => { const t = PTIER[T]; if (sel && isCos(rowOf(sel.x)[sel.i])) { const [s, id] = rowOf(sel.x)[sel.i]; return { s, i: itemOf(s, id), bg: t.bg } } return { set: { q: 4, l: t.l, bg: t.bg } } };
  function drawInfo() {
    const t = PTIER[T], p = sel && rowOf(sel.x)[sel.i], kids = []; info.style.setProperty('--t', p ? sel.x ? t.c : '#ffb347' : t.c);
    if (!p) kids.push(el('div', 'tg', el('span', '', `Tier ${T + 1}`), el('span', '', `Levels ${T * 10 + 1} to ${T * 10 + 10}`)), el('h3', '', `${t.n} outfit`), el('p', '', `Top, bottoms, shoes, hat, back and a gun skin with its own bullets, all on the exclusive row. Pick any reward below to see it on you.`));
    else {
      const got = lv >= sel.i && (!sel.x || hasX()), cos = isCos(p); kids.push(el('div', 'tg', el('span', '', sel.x ? 'Exclusive' : 'Free'), el('span', '', `Level ${sel.i}`), cos ? el('span', '', KIND[p[0]]) : null), el('h3', '', rwName(p)),
        el('p', '', (cos && OWNER ? 'Yours, you are the owner.' : got ? cos ? 'Yours.' : 'Collected.' : sel.x && !hasX() ? lv >= sel.i ? 'You have the level for this. Unlock the exclusive row and it is yours right away.' : `On the exclusive row. Needs level ${sel.i}.` : `Yours at level ${sel.i}. You are level ${lv}.`) + (cos && p[0] === 'wrap' ? ' Goes on any gun, with its own bullets and sound.' : cos && itemOf(...p).pass ? ' Only the pass has it.' : '')));
      if (cos && has(...p)) kids.push(btn('Wear it', 'big', () => { wear(...p); refreshTop(); if (p[0] !== 'emote') say2(p[0] === 'wrap' ? `On your ${GUNS[gunSel].n} now` : 'You are wearing it now') }));
    } info.replaceChildren(...kids)
  }
  function drawDeal() {
    const bar = el('i'); bar.style.width = (lv >= 50 ? 100 : l.at / l.n * 100) + '%'; const prog = [el('div', 'bar', bar), el('p', '', lv >= 50 ? 'You finished the whole pass.' : `Level ${lv}. ${num(l.n - l.at)} XP to level ${lv + 1}.`)]; deal.className = 'pbuy' + (hasX() ? ' own' : '');
    if (hasX()) return deal.replaceChildren(el('h3', '', OWNER ? 'Both rows are yours' : 'Exclusive row unlocked'), ...prog);
    const pay = k => { const c = XCOST[k], ok = save[k] >= c, q = btn(sure === k ? 'Tap again' : '', sure === k ? 'sure' : '', () => { if (!ok) return k === 'gems' ? open('gems') : 0; if (sure !== k) { sure = k; clearTimeout(sureT9); sureT9 = setTimeout(() => { sure = ''; if (deal.isConnected) drawDeal() }, 3500); return drawDeal() } sure = ''; save[k] -= c; save.px = 1; const L = givePass(); store(); snd('buy', .9); snd('gems', .6); passAt = { T }; open('pass'); refreshTop(); say2(L.length ? `Exclusive row unlocked. You got ${L.length} rewards` : 'Exclusive row unlocked') }); if (sure !== k) q.append((k === 'gems' ? gems : coins)(c)); q.disabled = k === 'coins' && !ok; q.setAttribute('aria-label', `Unlock for ${num(c)} ${k === 'gems' ? 'diamonds' : 'coins'}`); return q };
    deal.replaceChildren(el('h3', '', 'Unlock the exclusive row'), el('p', '', 'Fifty more rewards: five outfits, five gun skins, an emote, coins and 300 diamonds. Levels you have already reached count.'), el('div', 'two', pay('gems'), pay('coins')), ...prog)
  }
  function cell9(i, x) {
    const p = rowOf(x)[i]; if (!p) return el('div', ''); const st = stateOf(i, x), c = btn('', 'pc' + (x ? ' x' : '') + ' ' + st + (i === lv + 1 && (!x || hasX()) ? ' next' : ''), () => { sel = sel && sel.i === i && sel.x === x ? null : { i, x }; if (isCos(p) && p[0] === 'wrap') gunSnd({}, 3, p[1], .6); mark(); drawInfo() }); c.dataset.k = (x ? 'x' : 'f') + i; c.style.setProperty('--t', isCos(p) ? RQ[itemOf(...p).q].c : Array.isArray(p) ? '#5fd0ff' : '#ffc94a');
    const m = st === 'got' ? tickPic() : lockPic(); m.className = 'st6'; c.append(rwPic(p), el('span', '', rwName(p)), m); c.setAttribute('aria-label', `${x ? 'Exclusive' : 'Free'}, level ${i}: ${rwName(p)}, ${st === 'got' ? 'yours' : 'locked'}`); return c
  }
  const mark = () => track9.querySelectorAll('.pc').forEach(e => e.setAttribute('aria-pressed', !!sel && e.dataset.k === (sel.x ? 'x' : 'f') + sel.i));
  function drawTrack() {
    const a = T * 10 + 1, L = Array.from({ length: 10 }, (_, i) => a + i), lab = (c, t, p) => el('span', c, p, t);
    track9.replaceChildren(lab('x', 'Exclusive', crownPic()), ...L.map(i => cell9(i, true)), lab('m', 'Level'), ...L.map(i => { const n = el('div', 'pn' + (lv >= i ? ' on' : i === lv + 1 ? ' half' : ''), el('b', '', String(i))); if (i === lv + 1) n.style.setProperty('--k', l.at / l.n * 100 + '%'); return n }), lab('', 'Free', pic(68, 68, c => { const g = c.getContext('2d'); g.scale(1.36, 1.36); NAV.find(n => n[0] === 'pass')[2](c) })), ...L.map(i => cell9(i, false))); mark()
  }
  function drawTabs() {
    tabs9.replaceChildren(...PTIER.map((t, k) => { const q = btn('', '', () => { T = k; sel = null; drawTabs(); drawTrack(); drawInfo(); track9.scrollLeft = 0 }), i = el('i'); q.style.setProperty('--t', t.c); i.style.width = clamp((lv - k * 10) / 10, 0, 1) * 100 + '%'; q.append(pic(100, 100, c => { const g = c.getContext('2d'); g.translate(46, 150); g.scale(2.1, 2.1); drawFolk(g, newLook(save.look, { glasses: 'none', back: 'none', shirt: t.l.shirt, hat: t.l.hat }), 0, 0, .05, .2, { gun: null, noShadow: true, res: 5 }) }), el('span', '', el('b', '', t.n), el('small', '', `Levels ${k * 10 + 1} to ${k * 10 + 10}`)), i); q.setAttribute('aria-pressed', k === T); return q }))
  }
  drawTabs(); drawInfo(); drawDeal(); drawTrack(); box.append(tabs9, mid, track9); b.append(box); live = [t => { if (cv0.isConnected) drawView(cv0.getContext('2d'), 700, 420, view9(), t) }]; passAt = null; if (lv % 10 > 5 && T === home) requestAnimationFrame(() => { track9.scrollLeft = track9.scrollWidth * ((lv % 10) - 3) / 11 })
}
