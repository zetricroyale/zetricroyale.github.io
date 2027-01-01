// Chat. In the lobby you talk with everybody who has the game open, on the waiting island and in a match only with the people who are there, or with your team.
// Messages are live: they travel with what a player tells the others anyway and are never stored anywhere. Every page cleans what it gets, so nobody can send links or swear words around the filter.
const CHT = { log: [], seen: new WeakMap(), no: Date.now() % 1e6, at: -9e9, when: [], last: '', open: false, team: false, off: new Set(Array.isArray(save.mute) ? save.mute : []), hush: new Map(), rate: new Map(), mu: {}, muP: new WeakSet(), lines: 0, tip: false, gone: 0 };
const CHMAX = 90, CHC = ['#ffcf4a', '#ff9ad5', '#9fd0ff', '#b5f0a8', '#ffb38a'], chatOn = () => save.chat !== 0, chatCol = n => CHC[[...n].reduce((a, c) => a + c.charCodeAt(0), 0) % CHC.length];
const CHW = (() => {
  const M = { a: '[a@4]', e: '[e3]', i: '[i1!|]', o: '[o0]', s: '[s$5]', u: '[uv*]', t: '[t7]', g: '[g9]', c: '[ck(]' }, one = (w, gap, m) => [...w].map(c => (M[c] || c) + m).join(gap);
  const any = ['fuck', 'shit', 'bitch', 'nigger', 'nigga', 'faggot', 'whore', 'slut', 'porn', 'retard', 'pussy', 'asshole', 'motherf', 'wanker', 'killyourself'], word = ['cunt', 'dick', 'cock', 'fag', 'kys', 'rape', 'raped', 'rapist', 'cum', 'tits', 'nazi', 'hitler', 'nig', 'hoe', 'kkk', 'sex', 'nude', 'nudes', 'penis', 'vagina'];
  return new RegExp([...any.flatMap(w => [one(w, '[^\\w\\s]*', '+') + '\\w*', '\\b' + one(w, '[\\s._-]+', '') + '\\b']), ...word.map(w => '\\b' + one(w, '[^\\w\\s]*', '+') + 's?\\b'), 'kill\\s+(?:yo)?u?r\\s*self', 'neck\\s+(?:yo)?u?r\\s*self'].join('|'), 'gi')
})();
const chatText = s => (typeof s === 'string' ? s.slice(0, 400) : '').replace(/[\u0000-\u001f\u007f\u00ad\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g, '').replace(/\S+@\S+\.\S+/g, '[hidden]').replace(/https?:\S+|www\.\S+|\b[\w-]+\.(?:com|net|org|gg|io|me|ly|xyz|tv|co|app|link|site|info|dev|ru|de|uk)\b\S*/gi, '[link]').replace(/(?:\+?\d[\s().-]?){9,}/g, '[hidden]').replace(CHW, m => '*'.repeat(Math.min(12, m.length))).replace(/\s+/g, ' ').trim().slice(0, CHMAX);
const chatTag = r => r ? el('i', 'chb ' + r.toLowerCase(), r) : null, chatRoom = () => PMQ.on ? PMQ.room : state === 'pre' ? ISLE.room : null;
const chatHushed = () => OWNER ? 0 : Math.max(+save.hush || 0, CHT.hush.get(NET.uid) || 0) - Date.now();

// ---- the card in the lobby ----
{
  const c = $('chat'), log = el('div', 'chl'), inp = el('input'), go = btn('Send', '', () => send()), form = el('form', 'chf', inp, go), fr = el('div', 'chr'), T = el('div', 'cht'), body = el('div', 'chm', log, form); fr.id = 'chF'; fr.hidden = true; log.setAttribute('role', 'log'); log.setAttribute('aria-label', 'Chat');
  inp.type = 'text'; inp.maxLength = CHMAX; inp.placeholder = 'Say hi to everyone here'; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Message to everyone online'); go.type = 'submit'; go.onclick = null; form.onsubmit = e => { e.preventDefault(); send() };
  const send = () => { audio(); if (chatSay(inp.value, 0)) { inp.value = ''; snd('click', .5) } }, b1 = btn('Chat', '', () => tab(0)), b2 = btn('Friends', '', () => tab(1)), tab = k => { fr.hidden = !k; body.hidden = !!k; b1.setAttribute('aria-pressed', !k); b2.setAttribute('aria-pressed', !!k); save.chtab = k; if (!k) log.scrollTop = 1e6 };
  T.append(b1, b2); c.append(T, body, fr); Object.assign(CHT, { inp, box: log, b1, b2, tab, form }); tab(save.chtab ? 1 : 0); b2.hidden = true;
  CHT.hint = el('p', 'chi', 'Chat with whoever has the game open. Be kind, and never share personal info.'); CHT.draw = () => { const end = log.scrollHeight - log.scrollTop - log.clientHeight < 30; log.replaceChildren(CHT.hint, ...CHT.log.map(m => m.el ??= chatLine(m))); if (end) log.scrollTop = 1e6 }; CHT.draw()
}
// somebody's name opens a small card about them
function chatLine(m, mark) { if (m.sys) return el('div', 'chg sys', m.s); const n = btn(m.n, 'chn', () => m.own ? 0 : chatWho(m)); n.style.color = m.own ? '#7dffb0' : chatCol(m.n); n.disabled = !!m.own; return el('div', 'chg', chatTag(m.r), mark ? el('em', '', mark) : null, n, el('span', '', m.s)) }
function chatNow() {
  const n = new Set(peersNow().map(p => p.by)).size, live = !!NET.room && NET.on, h = !chatOn() ? 'The chat is off. You can turn it on in the settings.' : live ? 'Chat with whoever has the game open. Be kind, and never share personal info.' : 'You are offline, so nobody can see this.'; if (CHT.hint.textContent !== h) CHT.hint.textContent = h; const t = live && n ? `Chat, ${n} online` : 'Chat'; if (CHT.b1.textContent !== t) CHT.b1.textContent = t; const dead = !live || !chatOn(); CHT.form.hidden = dead
}

// ---- saying something ----
// mode 0: the lobby, 1: everybody in the match or on the island, 2: your team
function chatSay(raw, mode) {
  const s = chatText(raw), now = performance.now(), no = t => { mode ? chatNote(t) : chatPut({ sys: 1, s: t }); return false }; if (!s) return false; const left = chatHushed(); if (left > 0) return no(`A mod muted you. You can write again in ${Math.ceil(left / 6e4)} min`);
  CHT.when = CHT.when.filter(t => now - t < 12000); if (now - CHT.at < 1200 || CHT.when.length > 4) return no('Slow down a little.'); if (s === CHT.last && now - CHT.at < 20000) return no('You just said that.'); const room = mode ? chatRoom() : NET.room; if (!mode && !room) return no('You are offline, so nobody can see this.');
  CHT.at = now; CHT.when.push(now); CHT.last = s; const k = ++CHT.no, m = { own: 1, n: clean(save.name) || 'Player', r: OWNER ? 'Owner' : roleOf(NET.uid), s, mode }; room?.presence({ c: [k, s, Date.now(), mode] }).catch(() => { });
  // once everybody has heard it, it is taken back
  setTimeout(() => { if (CHT.no === k) room?.presence({ c: null }).catch(() => { }) }, 25000); if (mode) { const p = state === 'pre' ? pre?.all[0] : me; if (p && !p.out) p.talk = { s, t: now, team: mode === 2 }; chatPutIn(m) } else chatPut(m); return true
}
const chatPut = m => { CHT.log.push(m); if (CHT.log.length > 60) CHT.log.shift(); CHT.draw() };

// ---- hearing the others ----
function chatHush(uid, until) { if (typeof uid !== 'string' || isStaff(uid)) return; until = Math.min(+until || 0, Date.now() + 864e5); const was = CHT.hush.get(uid) || 0; if (until === was) return; CHT.hush.set(uid, until); if (until > Date.now()) { CHT.log = CHT.log.filter(m => m.uid !== uid); CHT.draw() } if (uid === NET.uid && !OWNER) { save.hush = until; store(); const t = until > Date.now() ? `A mod muted you in the chat for ${Math.ceil((until - Date.now()) / 6e4)} minutes` : 'You can write in the chat again'; say2(t) } }
function chatHear(r, hub) {
  const now = performance.now(); let S = CHT.seen.get(r); if (!S) CHT.seen.set(r, S = { at: now, m: new Map() });
  for (const p of r.peers()) {
    if (p.sameTab || p.kind === 'agent') continue; const o = p.presence || {}, c = o.c, ok = Array.isArray(c) && Number.isFinite(c[0]) && typeof c[1] === 'string'; if (hub && o.mu && !CHT.muP.has(o.mu) && typeof o.mu === 'object') { CHT.muP.add(o.mu); if (isStaff(p.by)) for (const u in o.mu) if (+o.mu[u] > (CHT.hush.get(u) || 0)) chatHush(u, +o.mu[u]) }
    if (!S.m.has(p.peer)) { S.m.set(p.peer, null); if (ok && now - S.at < 2500 && Math.abs(Date.now() - c[2]) > 20000) S.m.set(p.peer, c[0]) } if (!ok || c[0] === S.m.get(p.peer)) continue; S.m.set(p.peer, c[0]);
    if (!chatOn() || !hub && o.wt || CHT.off.has(p.by) || (CHT.hush.get(p.by) || 0) > Date.now() && !isStaff(p.by)) continue; const R = (CHT.rate.get(p.peer) || []).filter(t => now - t < 10000); R.push(now); CHT.rate.set(p.peer, R); if (R.length > 8) continue; const s = chatText(c[1]); if (!s) continue;
    const m = { uid: p.by, peer: p.peer, n: chatText(nameOf(p)) || 'Player', r: roleOf(p.by), s, mode: c[3] === 2 ? 2 : 1, own: p.by === NET.uid }; if (hub) { chatPut(m); if (state === 'menu' && now - CHT.gone > 1500) { CHT.gone = now; snd('wear', .22) } continue }
    const q = PMQ.on ? P.find(x => x.net?.peer === p.peer) : pre?.all.find(x => x.peer === p.peer); if (PMQ.on && !q || m.mode === 2 && (PMQ.wat || !PMQ.on || !ally(q, me))) continue; if (q && !q.out) q.talk = { s, t: now, team: m.mode === 2 }; chatPutIn(m); if (now - CHT.gone > 1200) { CHT.gone = now; snd('wear', .2) }
  }
}
setInterval(() => { if (NET.room) chatHear(NET.room, true); const r = chatRoom(); if (r) chatHear(r, false); chatIn(); if (state === 'menu') chatNow() }, 200);

// ---- in a match and on the island ----
const chI = el('input'), chM = btn('All', 'chk', () => { chatTeam(!CHT.team); chI.focus() }), chL = el('div', 'chl'), chF = el('form', 'chf', chM, chI), chG = el('div', '', chL, chF); chG.id = 'gch'; chG.hidden = true; chI.type = 'text'; chI.maxLength = CHMAX; chI.autocomplete = 'off'; chI.setAttribute('aria-label', 'Message to the match'); chL.setAttribute('role', 'log'); chF.onsubmit = e => e.preventDefault(); chM.type = 'button'; $('hud').before(chG);
const chatSquad = () => state === 'play' && squad > 1 && mates(me).some(p => !p.bot), chatTeam = on => { CHT.team = on && chatSquad(); chM.textContent = CHT.team ? 'Team' : 'All'; chM.classList.toggle('team', CHT.team); chI.placeholder = CHT.team ? 'Say something to your team' : state === 'pre' ? 'Say something to everyone here' : 'Say something to the match' };
function chatPutIn(m) { const e = chatLine(m, m.mode === 2 ? 'Team' : ''); e.t9 = performance.now() + (m.sys ? 6500 : 9500); chL.append(e); while (chL.children.length > 40) chL.firstChild.remove(); chL.scrollTop = 1e6 }
const chatNote = s => chatPutIn({ sys: 1, s }), chatFree = () => (state === 'pre' || state === 'play' || state === 'over' && $('end').hidden && !party) && !stopOn() && !invOn && !MOD.box && !document.querySelector('.dlg') && !($('frp') && !$('frp').hidden);
let chatWas = '';
function chatIn() {
  const on = (state === 'pre' || state === 'play' || state === 'over' && !party) && chatOn(), k = state === 'pre' ? 'isle' : PMQ.on ? 'm' + PMQ.no : state; if (chG.hidden !== !on) chG.hidden = !on; if (!on) { if (CHT.open) chatShut(); return } if (chatWas !== k) { if (k !== 'over' && !(k[0] === 'm' && chatWas === 'isle')) chL.replaceChildren(); chatWas = k; if (!CHT.tip && !touch.on && !PMQ.wat) { CHT.tip = true; chatNote('Press Enter to chat. Be kind, and never share personal info.') } if (!PNG9.tip && !touch.on && !PMQ.wat && state === 'play' && squad > 1) { PNG9.tip = true; chatNote(`Press ${keyName('ping')} or the middle mouse button to ping, hold for more.`) } }
  const t = performance.now(); for (const e of chL.children) e.classList.toggle('off', t > e.t9 && !CHT.open); const b = state === 'pre' ? 16 : PMQ.wat || me?.out && !$('wbar')?.hidden ? 16 : 78 + ($('team').offsetHeight ? $('team').offsetHeight + 4 : 0); if (CHT.bot !== b) { CHT.bot = b; chG.style.setProperty('--b', b + 'px') }
}
function chatOpen() { if (CHT.open || !chatOn() || !chatFree()) return; if (PMQ.wat) return void say('You can read along here, but not write', 2.4); CHT.open = true; for (const k in keys) keys[k] = false; mouse.down = held0 = false; chG.classList.add('on'); chatTeam(CHT.team); chatIn(); chL.scrollTop = 1e6; chI.value = ''; chI.focus({ preventScroll: true }) }
function chatShut() { if (!CHT.open) return; CHT.open = false; chG.classList.remove('on'); chI.blur(); for (const k in keys) keys[k] = false; chL.scrollTop = 1e6 }
chI.addEventListener('blur', () => setTimeout(() => { if (CHT.open && document.activeElement !== chI) chatShut() }, 120));
addEventListener('pointerdown', e => { if (CHT.open && !chG.contains(e.target)) chatShut() }, true);
// while somebody is writing no key reaches the game
addEventListener('keydown', e => {
  const ent = e.code === 'Enter' || e.code === 'NumpadEnter';
  if (CHT.open) { e.stopImmediatePropagation(); if (e.isComposing) return; if (e.code === 'Escape') { e.preventDefault(); chatShut() } else if (ent) { e.preventDefault(); if (!chI.value.trim() || chatSay(chI.value, CHT.team ? 2 : 1)) chatShut() } else if (e.code === 'Tab') { e.preventDefault(); chatTeam(!CHT.team) } return }
  if (document.activeElement === CHT.inp) { e.stopImmediatePropagation(); if (e.code === 'Escape') CHT.inp.blur(); return }
  if (!ent || e.repeat || e.isComposing || e.ctrlKey || e.altKey || e.metaKey || e.target.matches?.('input,textarea,select')) return; if (state === 'menu') { if (page === 'home' && !$('menu').hidden && !CHT.form.hidden && !MOD.box && !inRoom() && !document.querySelector('.dlg') && (e.target === document.body || e.target === document.documentElement)) { e.preventDefault(); CHT.tab(0); CHT.inp.focus() } return } if (chatFree() && chatOn()) { e.preventDefault(); e.stopImmediatePropagation(); chatOpen() }
}, true);
addEventListener('keyup', e => { if (CHT.open || document.activeElement === CHT.inp) e.stopImmediatePropagation() }, true);
$('chb').onclick = () => { audio(); $('chb').blur(); CHT.open ? chatShut() : chatOpen() };

// ---- over the heads ----
// what somebody says stands over them for a few seconds, for everyone who can see them
function chatBub(g, p, x, y) {
  const T = p.talk; if (!T) return; const age = (performance.now() - T.t) / 1000; if (age > 5.5) { p.talk = null; return } if (!chatOn()) return; const px = 12.5, lh = 14.5; g.save(); g.font = `400 ${px}px 'Lilita One',sans-serif`;
  if (!T.L) { const L = []; let c = ''; for (let w of T.s.split(' ')) { while (g.measureText(w).width > 140) { let n = w.length - 1; while (n > 1 && g.measureText(w.slice(0, n)).width > 140) n--; if (c) { L.push(c); c = '' } L.push(w.slice(0, n)); w = w.slice(n) } const q = c ? c + ' ' + w : w; if (g.measureText(q).width > 140) { L.push(c); c = w } else c = q } if (c) L.push(c); if (L.length > 4) { L.length = 4; L[3] = L[3].replace(/.?.?$/, '') + '...' } T.L = L; T.w = Math.max(18, ...L.map(l => g.measureText(l).width)) + 17 }
  const w = T.w, h = T.L.length * lh + 9, a = Math.min(1, age / .16), k = a < 1 ? .5 + .5 * popIn(a) : 1; g.globalAlpha = clamp((5.5 - age) * 5, 0, 1); g.translate(x, y); g.scale(k, k); const B9 = q => { q.beginPath(); q.moveTo(-5, -7); q.lineTo(0, 0); q.lineTo(5, -7); q.lineTo(w / 2 - 8, -7); q.quadraticCurveTo(w / 2, -7, w / 2, -15); q.lineTo(w / 2, -h + 1); q.quadraticCurveTo(w / 2, -h - 7, w / 2 - 8, -h - 7); q.lineTo(-w / 2 + 8, -h - 7); q.quadraticCurveTo(-w / 2, -h - 7, -w / 2, -h + 1); q.lineTo(-w / 2, -15); q.quadraticCurveTo(-w / 2, -7, -w / 2 + 8, -7); q.closePath() };
  g.lineJoin = 'round'; B9(g); g.lineWidth = 4; g.strokeStyle = '#1d1030'; g.stroke(); g.fillStyle = T.team ? '#d5f3ff' : '#fffdf6'; g.fill(); g.fillStyle = '#2a1c48'; g.textAlign = 'center'; g.textBaseline = 'middle'; T.L.forEach((l, i) => g.fillText(l, 0, -h + 1.5 + i * lh + lh / 2 - 3)); g.textBaseline = 'alphabetic'; g.restore()
}

// ---- about a person ----
function chatMute(uid, on) { on ? CHT.off.add(uid) : CHT.off.delete(uid); save.mute = [...CHT.off].slice(-200); store(); if (on) { CHT.log = CHT.log.filter(m => m.uid !== uid); CHT.draw() } }
async function chatQuiet(uid, n, min) { if (!NET.room || !amStaff() || isStaff(uid)) return 'You can not mute the owner, a dev or a mod'; const until = min ? Date.now() + min * 6e4 : 0; await NET.room.emit('mod', { t: 'mute', uid, until }); chatHush(uid, until); const now = Date.now(); CHT.mu = Object.fromEntries(Object.entries({ ...CHT.mu, [uid]: until }).filter(([, t]) => t > now).slice(-60)); NET.room.presence({ mu: CHT.mu }).catch(() => { }); logIt(min ? `Muted ${n} in the chat for ${min} minutes` : `Unmuted ${n} in the chat`); return min ? `${n} can not chat for ${min} minutes` : `${n} can chat again` }
function chatWho(m) {
  if (!m.uid || m.uid === NET.uid) return; const p = peersNow().find(q => q.by === m.uid), off = CHT.off.has(m.uid), hush = (CHT.hush.get(m.uid) || 0) > Date.now(), shut = () => d.remove(), staff = amStaff() && !isStaff(m.uid), t = p && watOf(p);
  const d = dialog(el('div', 'chw', pic(156, 168, c => iconFolk(c, unslim(p?.presence?.lk), 1)), el('div', '', el('h3', '', m.n), el('small', '', [m.r, p?.presence?.lv && `Level ${amt(p.presence.lv, 1000)}`, p ? clean(p.presence.st, 24) || 'Online' : 'Not online'].filter(Boolean).join(', ')))),
    el('div', 'row', btn(off ? 'Unmute' : 'Mute for me', '', () => { chatMute(m.uid, !off); shut(); say2(off ? `You see what ${m.n} writes again` : `You no longer see what ${m.n} writes`) }), t && state === 'menu' ? btn('Watch', 'go2', () => { shut(); watGo(p) }) : null, btn('Close', '', shut)),
    staff ? el('div', 'row', sure(hush ? 'Unmute for everyone' : 'Mute for everyone, 10 min', 'bad2', async () => { const r = await chatQuiet(m.uid, m.n, hush ? 0 : 10); shut(); return r }), p ? sure('Kick', 'bad2', async () => { const r = await kickFolk(p.peer, m.n); shut(); return r }) : null, sure('Ban for a day', 'bad2', async () => { const r = await banFolk(m.uid, m.n, 'Bad language', 24); shut(); return r })) : null)
}
