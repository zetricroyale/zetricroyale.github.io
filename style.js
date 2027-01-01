// The look: a clean cartoon. Flat, bright colours with one shadow tone, a smooth dark edge round people, guns and loot,
// and no edge round the town unless you turn it on in the settings.
const OUT = '#2b2733';
let LINES = 0; // while a sprite is being painted: how strong the lines between its parts are
const lineC = {}, toneC = {};
const edgeOf = c => lineC[c] ??= blend(c, '#1d1826', .58);
const solidC = c => typeof c === 'string' && c.length === 7;
// the fill of a part: a touch lighter on top, darker below
function partFill(g, c, y, h) { const d = g.createLinearGradient(0, y, 0, y + h), t = toneC[c] ??= [mx(c, .13), c, blend(c, '#2a2140', .2)]; d.addColorStop(0, t[0]); d.addColorStop(.42, t[1]); d.addColorStop(1, t[2]); return d }
function partLine(g, c, m) { g.lineJoin = 'round'; g.lineWidth = (m > 26 ? 1.5 : m > 11 ? 1.15 : .8) * LINES; g.strokeStyle = edgeOf(c); g.stroke() }

// only what is really solid gets an outline, shadows inside a sprite stay soft
function solidMask(c, m) {
  const w = Math.max(1, Math.round(c.width * m)), h = Math.max(1, Math.round(c.height * m)), a = document.createElement('canvas'); a.width = w; a.height = h; const q = a.getContext('2d', { willReadFrequently: true }); q.drawImage(c, 0, 0, w, h);
  const d = q.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const v = p[i + 3]; p[i] = 43; p[i + 1] = 39; p[i + 2] = 51; p[i + 3] = v < 150 ? 0 : v > 215 ? 255 : (v - 150) * 3.9 } q.putImageData(d, 0, 0); return a;
}
// how thick the edge is, by the outline setting: people, guns and loot first, the town only on the higher steps
const INKW = { hero: [0, 1, 1, 1.4], town: [0, 0, .62, 1.05] }, edge = (kind = 'hero') => INKW[kind][save.gfx?.line ?? 1];
// c = painted canvas, k = its pixels per unit, ink = width of the edge in units
function inked(c, k, ink, kind) {
  ink *= edge(kind); if (!ink) return c; const g = c.getContext('2d'), W = c.width, H = c.height, m = solidMask(c, Math.min(1, 1.7 / k)), r = ink * k, n = r > 7 ? 20 : 14; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; for (let i = 0; i < n; i++) { const a = i / n * TAU; g.drawImage(m, Math.cos(a) * r, Math.sin(a) * r, W, H) } g.restore(); return c;
}
// which edge a sprite gets, by its name
const PLAINT = /^(beam|glow|rays|tr#|flash|stk|isle|Tcloud|smoke|Tpaper|wall)/;
function finishOf(key) { if (PLAINT.test(key)) return null; if (key.startsWith('it_')) return [1.4]; if (key.startsWith('gun')) return [.7]; return [key.startsWith('roof') ? 2.4 : 1.9, 'town'] }
