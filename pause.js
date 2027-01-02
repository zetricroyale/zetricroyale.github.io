// The menu during a match: keep playing, settings, or leave. The match goes on behind it.
const stopOn = () => !!$('stop');
// leaving early counts as the place you would have got now. In the first minute nothing is counted, so nobody earns coins by joining and leaving
function quitMatch() { stopClose(); $('leave').hidden = true; if (state === 'play' && me) { const early = time < 60 && !me.outs; state = 'over'; if (!early) settle(teamsLeft(), false) } showMenu() }
function stopClose() { $('stop')?.remove(); mouse.down = false }
function stopMenu(page2) {
  if (state !== 'play' && state !== 'pre' && state !== 'over') return; if (state === 'over' && (party || !$('end').hidden)) return; stopClose(); if (invOn) openInv(false); $('full').hidden = true; for (const k in keys) keys[k] = false; mouse.down = false;
  const box = el('div', 'card' + (page2 ? ' wide' : '')), d = el('div', '', box); d.id = 'stop'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Match menu'); d.onclick = e => { if (e.target === d) stopClose() }; d.onkeydown = d.onkeyup = e => { if (e.type === 'keydown' && e.code === 'Escape' && !document.querySelector('.binds .wait')) { page2 ? stopMenu() : stopClose() } e.stopPropagation() };
  if (page2) { const b = el('div', 'stopb'); box.append(el('header', '', el('h3', '', 'Settings'), btn('Back', '', () => stopMenu())), b); document.body.append(d); settingsPage(b); box.querySelector('button').focus(); return }
  const isle = state === 'pre', host = inRoom() && PMQ.on && PMQ.own && teamsLeft() > 1, alive2 = !isle && me && !me.out, friends = alive2 && squad > 1 && mates(me).some(p => !p.out);
  box.append(el('h3', '', isle ? 'Waiting island' : 'Match menu'), el('p', '', isle ? 'The plane leaves when the countdown is over.' : 'The match goes on while this is open.'), btn('Keep playing', 'big', stopClose), btn('Settings', '', () => stopMenu(true)), btn(isle ? 'Leave the island' : 'Leave match', 'bad2', quitMatch), host ? btn('End the match for everyone', 'bad2', () => { PMQ.room?.presence({ stop: PMQ.no }).catch(() => { }); quitMatch() }) : null, el('small', '', isle || !alive2 && !host ? '' : host ? 'If you leave, the others play on without you.' : friends ? 'Your team plays on without you.' : 'You are out of this match and go back to the lobby.')); document.body.append(d); box.querySelector('.big').focus({ preventScroll: true })
}
$('mnb').onclick = () => { audio(); stopOn() ? stopClose() : stopMenu() };
addEventListener('keydown', e => { if (e.code !== 'Escape' || e.repeat || document.querySelector('.dlg') || MOD.box) return; if (stopOn()) return void stopClose(); if (state === 'play' && invOn) return void openInv(false); if (state === 'play' && !$('full').hidden) return void ($('full').hidden = true); if (state === 'play' || state === 'over') { e.preventDefault(); stopMenu() } });
{ const f = showMenu; showMenu = () => { stopClose(); f() } }
