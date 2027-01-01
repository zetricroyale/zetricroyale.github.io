(() => {
// A newer version of the game: the page gets it by itself as soon as you are in the lobby and not in the middle of something. Old and new pages can not play together, so nobody should sit on an old one.
if (/^\d{12}$/.test(window.ZR_V || '')) {
  let next = '', busy = false, asked = 0, note = null; const was = () => { try { return JSON.parse(sessionStorage.getItem('zrnew')) || {} } catch (e) { return {} } };
  // what other players say only makes us look; the answer comes from the website itself
  const look = async () => { if (busy || Date.now() - asked < 8000) return; busy = true; asked = Date.now(); try { const r = await fetch('config.js?n=' + Date.now(), { cache: 'no-store' }), v = (await r.text()).match(/ZR_V = "(\d{12})"/)?.[1]; if (v && v > ZR_V) next = v } catch (e) { } busy = false };
  setInterval(look, 120000); document.addEventListener('visibilitychange', () => { if (!document.hidden) look() }); addEventListener('focus', look); setTimeout(look, 15000);
  const go = () => { try { sessionStorage.setItem('zrnew', JSON.stringify({ v: next, t: Date.now() })) } catch (e) { } if (typeof cloudPut === 'function') Promise.race([cloudPut(), later(2500)]).catch(() => { }).then(() => location.reload()); else location.reload() };
  setInterval(() => {
    if (!next && typeof peersNow === 'function' && peersNow().some(p => /^\d{12}$/.test(p.presence?.u) && p.presence.u > ZR_V)) look(); if (!next || state !== 'menu') return; const w = was(); if (w.v === next && Date.now() - w.t < 60000) return;
    if (document.querySelector('.dlg,#pmw,#banned') || MOD.box || PMQ.room || document.activeElement?.matches?.('input') || note) return; note = el('div', 'card', el('b', '', 'The game has an update'), el('small', '', 'Getting it now. You keep everything.')); note.id = 'upn'; note.setAttribute('role', 'status'); document.body.append(note); setTimeout(() => { if (state === 'menu') go(); else { note.remove(); note = null } }, document.hidden ? 200 : 2200)
  }, 1000)
}

})();
