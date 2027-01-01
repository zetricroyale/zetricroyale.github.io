(() => {
// The website's own part of the menu: making an account, signing in and out.
{
  const box = (...k) => { document.querySelector('.dlg.acc')?.remove(); const d = dialog(...k); d.classList.add('acc'); return d }, shut = () => document.querySelector('.dlg.acc')?.remove();
  const field = (label, type, ac) => { const i = el('input'); i.type = type; i.autocomplete = ac; i.maxLength = type === 'password' ? 64 : 16; i.spellcheck = false; i.setAttribute('autocapitalize', 'none'); const l = el('label', 'af', el('span', '', label), i); l.i = i; return l };
  const err = el('p', 'ae'); err.setAttribute('role', 'alert'); const link = () => { const a = el('a', '', 'What we save about you'); a.href = 'privacy.html'; a.target = '_blank'; a.rel = 'noopener'; return a };
  const keepHere = () => { const o = {}; for (const k of ['gfx', 'keys', 'sfx', 'mus']) if (save[k] !== undefined) o[k] = save[k]; return o }, write = o => localStorage.setItem('lastlantern', JSON.stringify(o));
  const go = async (b, label, f) => { if (b.disabled) return; b.disabled = true; const was = b.textContent; b.textContent = label; err.textContent = ''; try { await f() } catch (e) { err.textContent = e.message || 'That did not work. Try again'; b.disabled = false; b.textContent = was } };
  const nameOk = n => /^[A-Za-z0-9_]{3,16}$/.test(n);
  function join(make = true) {
    err.textContent = ''; const u = field('Username', 'text', 'username'), p = field('Password', 'password', make ? 'new-password' : 'current-password'), q = make && field('Password again', 'password', 'new-password');
    const b = btn(make ? 'Make account' : 'Sign in', 'big', b => go(b, make ? 'Making it' : 'Signing in', async () => {
      const n = u.i.value.trim(), w = p.i.value; if (!nameOk(n)) throw Error('Use 3 to 16 letters, numbers or _ for the username'); if (w.length < 6) throw Error('The password needs at least 6 characters'); if (make && q.i.value !== w) throw Error('The two passwords are not the same');
      if (make) { await ACC.signUp(n, w); if (!save.name) save.name = n.slice(0, 14); save.sync = 0; store() } else { const s = await ACC.signIn(n, w); if (s) { let o = {}; try { o = JSON.parse(s.s) } catch (e) { } write({ ...o, ...keepHere(), sync: s.at || 0 }) } else { save.sync = 0; store() } } location.reload()
    }));
    const f = el('form', '', el('h3', '', make ? 'Make an account' : 'Sign in'), el('p', '', make ? 'Your level, coins and cosmetics are kept on your account, on every computer.' : save.xp > 0 || save.coins > 0 ? 'The progress on this account replaces what you have here as a guest.' : 'Welcome back.'), u, p, ...(make ? [q, el('p', 'an', 'There is no email, so nobody can recover a lost password. Do not use your real name.')] : []), err, el('div', 'row', b, btn(make ? 'I have an account' : 'Make an account', '', () => join(!make))), link());
    f.onsubmit = e => { e.preventDefault(); b.click() }; b.type = 'submit'; b.onclick = (c => e => { e.preventDefault(); c() })(b.onclick); f.querySelectorAll('button:not(.big)').forEach(x => x.type = 'button'); box(f); u.i.focus()
  }
  function mine() {
    err.textContent = ''; box(el('h3', '', ACC.name), el('p', '', 'You are signed in. Your progress is saved on your account.'), err, el('div', 'col', btn('Change password', '', pass), btn('Sign out', '', b => go(b, 'Signing out', async () => { if (typeof cloudPut === 'function') await cloudPut(); await ACC.signOut(); write(keepHere()); location.reload() })), btn('Delete my account', 'bad2', del), btn('Close', 'big', shut)), link())
  }
  function pass() { err.textContent = ''; const o = field('Old password', 'password', 'current-password'), n = field('New password', 'password', 'new-password'); box(el('h3', '', 'Change password'), o, n, err, el('div', 'row', btn('Change it', 'big', b => go(b, 'Changing', async () => { if (n.i.value.length < 6) throw Error('The password needs at least 6 characters'); await ACC.newPass(o.i.value, n.i.value); shut(); say2('Your password is changed') })), btn('Back', '', mine))) }
  function del() { err.textContent = ''; const o = field('Your password', 'password', 'current-password'); box(el('h3', '', 'Delete your account?'), el('p', '', 'Your level, coins, diamonds and cosmetics are gone for good. This cannot be undone.'), o, err, el('div', 'row', btn('Delete it', 'bad2', b => go(b, 'Deleting', async () => { NET.write = false; try { await ACC.remove(o.i.value) } catch (e) { NET.write = true; throw e } write(keepHere()); location.reload() })), btn('Back', 'big', mine))) }
  if (ACC.ok) { const c = el('button', 'chip'); c.id = 'acc'; c.hidden = true; $('gear').before(c); c.onclick = () => { audio(); snd('click', .8); ACC.guest ? join() : mine() }; ACC.wait.then(u => { c.hidden = false; c.textContent = !u ? 'Offline' : ACC.guest ? 'Sign in' : ACC.name; c.title = !u ? 'No connection. You can still play' : ACC.guest ? 'Save your progress with an account' : 'Your account'; if (!u) c.onclick = () => say2('No connection right now. You can still play') }) }
}

})();
