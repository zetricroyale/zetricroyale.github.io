// Town plan: the street grid, what stands on every block, the named places and what can be found in them.
// The plan is drawn on a sheet of 4400 and then opened up to the real size: streets keep their width, whatever stands beside a
// street or a building stays beside it, and the land in between grows. That is where the open space comes from.
// The first town covers the sheet up to 4400, the second half (airport, fairground, stadium, fort, beach, port...) goes on from there to 6800.
const S0 = 4400, S1 = 6000, S9 = 6800, S = 9000;
const openUp = (lines, a, b, A, B) => { const n = (b - a) / 10, d = i => Math.min(...lines.map(l => Math.abs(a + i * 10 + 5 - l))), base = i => d(i) < 80 ? 1 : d(i) < 200 ? 1.2 : 0; let fix = 0, free = 0; for (let i = 0; i < n; i++) base(i) ? fix += base(i) * 10 : free += 10; const k = (B - A - fix) / free, T = [A]; for (let i = 0; i < n; i++) T.push(T[i] + (base(i) || k) * 10); return v => { const i = Math.min(n - 1, (v - a) / 10 | 0); return T[i] + (T[i + 1] - T[i]) * ((v - a) / 10 - i) } };
const twoPart = (l1, l2) => { const f = openUp(l1, 0, S0, 0, S1), h = openUp(l2, S0, S9, S1, S); return v => v <= 0 ? v : v < S0 ? f(v) : v < S9 ? h(v) : S + v - S9 } ;
const WX = twoPart([420, 1405, 2200, 3080, 3960], [5200, 6300]), WY = twoPart([700, 1400, 2100, 2800, 3500], [4900, 6000]), gp = ([x, y, ...r]) => [WX(x), WY(y), ...r], gr = ([x, y, w, h, ...r]) => [WX(x), WY(y), WX(x + w) - WX(x), WY(y + h) - WY(y), ...r];
const CANAL = [[1440, -200], [1440, 1000], [1370, 1500], [1370, 2400], [1440, 3000], [1440, 7200]].map(gp);
// straight streets; name is printed on the map
const STREETS = [
  { n: 'North Road', p: [[420, 700], [6300, 700]] }, { n: 'Main Street', p: [[420, 2100], [6300, 2100]] }, { n: 'South Road', p: [[420, 3500], [6300, 3500]] }, { n: 'Harbor Road', p: [[420, 4900], [6300, 4900]] }, { n: 'Beach Road', p: [[420, 6000], [6300, 6000]] },
  { n: 'West Avenue', p: [[420, 700], [420, 6000]] }, { n: 'Central Avenue', p: [[2200, 700], [2200, 3500]] }, { n: 'Park Avenue', p: [[3080, 700], [3080, 6000]] }, { n: 'East Avenue', p: [[3960, 700], [3960, 3500]] }, { n: 'Airport Avenue', p: [[5200, 700], [5200, 6000]] }, { n: 'Ridge Road', p: [[6300, 700], [6300, 6000]] },
  { n: 'Maple Street', p: [[420, 1400], [1150, 1400]] }, { n: 'Second Street', p: [[2200, 2800], [3960, 2800]] }, { n: 'Oak Lane', p: [[4430, 1400], [5200, 1400]] }, { n: 'Church Street', p: [[2200, 4900], [2200, 6000]] }].map(s => ({ ...s, p: s.p.map(gp) }));
const ROADS = STREETS.map(s => s.p), CULS = [[1150, 1400, 92], [4430, 1400, 92]].map(gp);
const NODES = (() => { const H = ROADS.filter(r => r[0][1] === r[1][1]), V = ROADS.filter(r => r[0][0] === r[1][0]), L = []; for (const h of H) for (const v of V) { const x = v[0][0], y = h[0][1]; if (x < h[0][0] || x > h[1][0] || y < v[0][1] || y > v[1][1]) continue; L.push({ x, y, w: x > h[0][0], e: x < h[1][0], n: y > v[0][1], s: y < v[1][1] }) } return L })();
const BRIDGES = [[1440, 700, 0], [1370, 2100, 0], [1440, 3500, 0], [1440, 4900, 0], [1440, 6000, 0]].map(gp), PIERS0 = [{ x: 1430, y: 3690, w: 140, h: 44 }, { x: 1430, y: 3734, w: 44, h: 100 }, { x: 1430, y: 4070, w: 140, h: 44 }, { x: 1250, y: 2560, w: 110, h: 40 }], PIERS = PIERS0.map((p, i) => { const cx = i < 3 ? 1440 : 1391, cy = i < 2 ? 3712 : i < 3 ? 4092 : 2580; return { ...p, x: p.x + WX(cx) - cx, y: p.y + WY(cy) - cy } });
const PONDS = [[880, 2610, 206, 128], [880, 5440, 330, 216]].map(gp); PIERS.push({ x: PONDS[1][0] - 356, y: PONDS[1][1] - 20, w: 170, h: 40 });
// x, y are the top-left corner, d = door sides, t = what it is
const HOUSES0 = [
  // Maple Street neighbourhood
  { x: 100, y: 250, w: 250, h: 240, d: 's', t: 'home' }, { x: 400, y: 250, w: 250, h: 240, d: 's', t: 'home' }, { x: 700, y: 250, w: 250, h: 240, d: 's', t: 'home' }, { x: 1000, y: 250, w: 250, h: 240, d: 's', t: 'home' },
  { x: 510, y: 980, w: 250, h: 230, d: 's', t: 'home' }, { x: 850, y: 980, w: 250, h: 230, d: 's', t: 'home' }, { x: 510, y: 1570, w: 250, h: 230, d: 'ns', t: 'home' }, { x: 890, y: 1570, w: 250, h: 230, d: 'ns', t: 'home' },
  { x: 80, y: 860, w: 210, h: 240, d: 'e', t: 'home' }, { x: 80, y: 1250, w: 210, h: 240, d: 'e', t: 'home' }, { x: 80, y: 1640, w: 210, h: 240, d: 'e', t: 'home' },
  // North High campus
  { x: 1640, y: 140, w: 640, h: 350, d: 'sew', t: 'school' }, { x: 2350, y: 210, w: 360, h: 280, d: 's', t: 'gym' }, { x: 2770, y: 220, w: 280, h: 270, d: 's', t: 'library' },
  // hospital, and the shops on the north side of Main Street
  { x: 2330, y: 890, w: 600, h: 320, d: 'sew', t: 'hospital' }, { x: 1590, y: 1740, w: 240, h: 240, d: 's', t: 'books' }, { x: 1870, y: 1740, w: 240, h: 240, d: 's', t: 'clothes' }, { x: 2290, y: 1730, w: 330, h: 250, d: 's', t: 'diner' }, { x: 2670, y: 1700, w: 330, h: 280, d: 's', t: 'mart' },
  // bank and City Hall
  { x: 3160, y: 1700, w: 300, h: 280, d: 's', t: 'bank' }, { x: 3500, y: 1690, w: 380, h: 290, d: 'sn', t: 'hall' },
  // Miller Farm
  { x: 3180, y: 180, w: 380, h: 290, d: 'sew', t: 'barn' }, { x: 3650, y: 240, w: 250, h: 230, d: 's', t: 'home' }, { x: 3980, y: 160, w: 320, h: 310, d: 'sw', t: 'barn' },
  // cinema and River Flats
  { x: 1600, y: 2230, w: 500, h: 280, d: 'se', t: 'cinema' }, { x: 1610, y: 2850, w: 500, h: 300, d: 's', t: 'apt' },
  // police and fire
  { x: 3160, y: 2430, w: 330, h: 260, d: 's', t: 'police' }, { x: 3550, y: 2410, w: 330, h: 280, d: 's', t: 'fire' },
  // garage and warehouses
  { x: 2650, y: 3130, w: 340, h: 260, d: 's', t: 'garage' }, { x: 3170, y: 3000, w: 330, h: 270, d: 'sn', t: 'ware' }, { x: 3560, y: 3000, w: 330, h: 270, d: 'sn', t: 'ware' },
  // East Side homes
  { x: 4080, y: 1400, w: 220, h: 240, d: 'w', t: 'home' }, { x: 4080, y: 1780, w: 220, h: 240, d: 'w', t: 'home' }, { x: 4080, y: 2260, w: 220, h: 240, d: 'w', t: 'home' }, { x: 4080, y: 2640, w: 220, h: 240, d: 'w', t: 'home' },
  // Garden Center
  { x: 530, y: 3040, w: 280, h: 320, d: 'sn', t: 'glass' }, { x: 890, y: 3040, w: 280, h: 320, d: 'sn', t: 'glass' },
  // Pine Camp, Canal Docks, Sunset Motel, Scrapyard
  { x: 60, y: 3720, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 980, y: 3760, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 1610, y: 3640, w: 290, h: 260, d: 'sw', t: 'fish' }, { x: 1620, y: 4010, w: 290, h: 250, d: 'sw', t: 'boat' }, { x: 2320, y: 3650, w: 560, h: 250, d: 's', t: 'motel' }, { x: 3130, y: 3700, w: 300, h: 250, d: 's', t: 'scrap' },
  // ---- the second half of the map ----
  // rail station and power plant
  { x: 4560, y: 320, w: 440, h: 260, d: 's', t: 'station' }, { x: 5330, y: 320, w: 460, h: 260, d: 's', t: 'plant' },
  // Oak Hills
  { cx: 6035, x: 4415, y: 980, w: 250, h: 230, d: 's', t: 'home' }, { cx: 6397, x: 4640, y: 980, w: 250, h: 230, d: 's', t: 'home' }, { cx: 6760, x: 4860, y: 980, w: 250, h: 230, d: 's', t: 'home' }, { cx: 6035, x: 4415, y: 1570, w: 250, h: 230, d: 'ns', t: 'home' }, { cx: 6397, x: 4640, y: 1570, w: 250, h: 230, d: 'ns', t: 'home' }, { cx: 6760, x: 4860, y: 1570, w: 250, h: 230, d: 'ns', t: 'home' },
  // airport
  { x: 5320, y: 1640, w: 620, h: 330, d: 'sew', t: 'terminal' }, { x: 5290, y: 860, w: 360, h: 290, d: 's', t: 'hangar' }, { x: 5290, y: 1230, w: 360, h: 290, d: 's', t: 'hangar' },
  // fairground and stadium
  { x: 4580, y: 3020, w: 420, h: 350, d: 's', t: 'circus' }, { x: 5560, y: 3130, w: 380, h: 250, d: 's', t: 'locker' },
  // mall and fort
  { x: 4460, y: 4340, w: 640, h: 430, d: 'sew', t: 'mall' }, { x: 5330, y: 3700, w: 300, h: 220, d: 's', t: 'barrack' }, { x: 5700, y: 3700, w: 300, h: 220, d: 's', t: 'barrack' }, { x: 5330, y: 4060, w: 300, h: 220, d: 's', t: 'barrack' }, { x: 5690, y: 4080, w: 400, h: 290, d: 's', t: 'hq' }, { x: 5330, y: 4430, w: 330, h: 270, d: 'sn', t: 'ware' },
  // trailer park, canal shops, sunflower farm
  { cx: 845, my: -100, x: 500, y: 4420, w: 240, h: 170, d: 's', t: 'trailer' }, { cx: 1265, my: -100, x: 770, y: 4420, w: 240, h: 170, d: 's', t: 'trailer' }, { cx: 1685, my: -100, x: 1030, y: 4420, w: 240, h: 170, d: 's', t: 'trailer' }, { cx: 1055, my: 0, x: 620, y: 4620, w: 240, h: 170, d: 's', t: 'trailer' }, { cx: 1475, my: 0, x: 900, y: 4620, w: 240, h: 170, d: 's', t: 'trailer' },
  { x: 1600, y: 4530, w: 330, h: 250, d: 's', t: 'diner' }, { x: 2010, y: 4540, w: 240, h: 240, d: 's', t: 'books' }, { x: 2330, y: 4500, w: 330, h: 280, d: 's', t: 'mart' }, { x: 2720, y: 4540, w: 240, h: 240, d: 's', t: 'clothes' }, { x: 3190, y: 4480, w: 380, h: 290, d: 's', t: 'barn' },
  // Pine Lake
  { x: 510, y: 5010, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 1040, y: 5010, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 510, y: 5650, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 1040, y: 5650, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 80, y: 5160, w: 240, h: 220, d: 's', t: 'cabin' },
  // Harbor Village
  { x: 1690, y: 5030, w: 280, h: 360, d: 's', t: 'church' }, { cx: 2325, x: 1595, y: 5550, w: 250, h: 240, d: 's', t: 'home' }, { cx: 2710, x: 1860, y: 5550, w: 250, h: 240, d: 's', t: 'home' }, { cx: 3254, x: 2280, y: 5550, w: 250, h: 240, d: 's', t: 'home' }, { cx: 3601, x: 2520, y: 5550, w: 250, h: 240, d: 's', t: 'home' }, { cx: 3949, x: 2760, y: 5550, w: 250, h: 240, d: 's', t: 'home' },
  // jail, drive-in, toy factory
  { x: 3330, y: 5500, w: 660, h: 360, d: 'sew', t: 'jail' }, { x: 4560, y: 5630, w: 330, h: 250, d: 's', t: 'diner' }, { x: 5420, y: 5450, w: 640, h: 400, d: 'sew', t: 'factory' },
  // beach and port
  { x: 800, y: 6110, w: 260, h: 230, d: 'ns', t: 'surf' }, { x: 2240, y: 6110, w: 260, h: 230, d: 'ns', t: 'ices' }, { x: 3800, y: 6110, w: 260, h: 230, d: 'ns', t: 'surf' }, { x: 5330, y: 6150, w: 320, h: 250, d: 'ns', t: 'port' }, { x: 6060, y: 6160, w: 330, h: 270, d: 'sn', t: 'ware' },
  // cabins in the Ridge Woods
  { x: 6450, y: 980, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 6440, y: 2560, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 6450, y: 3960, w: 240, h: 220, d: 's', t: 'cabin' }, { x: 6440, y: 5250, w: 240, h: 220, d: 's', t: 'cabin' }];
const snap = (d, f = Math.round) => f(d / 40) * 40;
const SQUARES = [[2290, 2185, 700, 525], [3290, 1390, 460, 240]].map(gr).map(([x, y, w, h]) => ({ x, y, w, h, cx: x + w / 2, cy: y + h / 2 }));
const FIELDS = [[3170, 800, 330, 200], [3560, 800, 310, 200], [3170, 1080, 330, 200], [4050, 800, 250, 260], [3640, 4470, 330, 300], [4030, 4470, 290, 300]].map(gr);
const ZONE0 = {
  soccer: [1620, 800, 440, 290], court: [1700, 1140, 270, 170], lot1: [1690, 1420, 330, 170], lot2: [2470, 1290, 330, 170], lot3: [1690, 2590, 330, 170], lot4: [3165, 2190, 330, 170], lot5: [2650, 2895, 330, 170], lot6: [2640, 3960, 330, 170], bay: [3560, 2190, 310, 160],
  gas: [2300, 3205, 270, 200], skate: [2300, 2900, 260, 180], play: [540, 2230, 260, 200], play2: [1730, 3205, 260, 200], pool: [2340, 3960, 260, 180], camp: [540, 3760, 320, 240], yard: [1970, 3640, 260, 180], load: [3165, 3300, 730, 130],
  rail: [4430, 120, 2330, 120], runway: [5990, 790, 200, 1230], apron: [5680, 860, 240, 680], fair: [4440, 2240, 680, 700], pitch: [5410, 2440, 680, 440], lot7: [4470, 3650, 300, 170], lot8: [4800, 3650, 300, 170], lot9: [4470, 3920, 300, 170], lot10: [4800, 3920, 300, 170], heli: [5920, 4540, 180, 180],
  lot11: [2290, 5060, 300, 170], play3: [2650, 5060, 260, 200], jyard: [3330, 5060, 700, 340], drivein: [4300, 5070, 720, 420], load2: [5330, 5060, 760, 230], volley: [1560, 6440, 300, 180], port: [5290, 6470, 1420, 290]
};
// places with fixed equipment keep their size, courts, fields and car parks grow with the land
const FIXZ = new Set(['gas', 'camp', 'pool', 'skate', 'yard', 'play', 'play2', 'bay', 'pitch', 'heli', 'play3', 'volley']), ZONE = Object.fromEntries(Object.entries(ZONE0).map(([k, z]) => [k, FIXZ.has(k) ? [z[0] + snap(WX(z[0] + z[2] / 2) - z[2] / 2 - z[0]), z[1] + snap(WY(z[1] + z[3] / 2) - z[3] / 2 - z[1]), z[2], z[3]] : gr(z)]));
// every building got as big as the land round it allows, with doors on every side that leads somewhere (see rooms.js)
const HOUSES = HOUSES0.map((h, i) => { const [x, y, w, H, d, W, F] = BUILT9[i], by = (a, n) => Array.from({ length: a.length / n }, (_, k) => a.slice(k * n, k * n + n)); return { ...h, oy: h.y, w0: h.w, h0: h.h, x, y, w, h: H, doors: d.split(' ').map(q => { const s = q[0], c = parseInt(q.slice(1)); return { s, c, x: s === 'w' ? x : s === 'e' ? x + w : x + c, y: s === 'n' ? y : s === 's' ? y + H : y + c, front: q.endsWith('!') } }), rooms: { w: by(W, 4), f: by(F, 5).map(f => [KF9[f[0]], ...f.slice(1)]) } } });
// everything that moves as one block, with how far it moved
const BLOCKS = [...HOUSES0.map((h, i) => [h.x, h.y, h.w, h.h, HOUSES[i]]), ...[...FIXZ].map(k => [...ZONE0[k], { x: ZONE[k][0], y: ZONE[k][1], w: ZONE[k][2], h: ZONE[k][3] }]), ...PIERS0.map((p, i) => [p.x, p.y, p.w, p.h, PIERS[i]])];
// along one side of a block: before it, behind it, or somewhere along it
const edge9 = (v, a, l, A, L) => v <= a ? A + v - a : v >= a + l ? A + L + v - a - l : A + (v - a) * L / l, bx9 = (b, x) => edge9(x, b[0], b[2], b[4].x, b[4].w), by9 = (b, y) => edge9(y, b[1], b[3], b[4].y, b[4].h);
// a spot on the sheet, on the real map: next to a building it goes along with the building
const spotOf = (x, y, near0 = 64) => { let b = null, m = near0; for (const q of BLOCKS) { const d = Math.hypot(x - Math.max(q[0], Math.min(x, q[0] + q[2])), y - Math.max(q[1], Math.min(y, q[1] + q[3]))); if (d < m) { m = d; b = q } } return b ? [bx9(b, x), by9(b, y)] : [WX(x), WY(y)] };
const PARK = gr([500, 2190, 740, 700]);
// paved links: driveways, lot exits, footpaths. c: 0 footpath, 1 asphalt, 2 dirt track, 3 driveway
const LINKS0 = [
  [2020, 1480, 120, 50, 1], [2262, 1350, 210, 50, 1], [2020, 2650, 120, 50, 1], [3140, 2250, 28, 50, 1], [2790, 2860, 50, 40, 1], [2906, 3560, 58, 404, 1], [3870, 2245, 30, 50, 1], [3140, 3340, 28, 50, 1],
  [3140, 1484, 154, 46, 0], [3746, 1484, 154, 46, 0], [2612, 2160, 56, 28, 0], [2612, 2706, 56, 34, 0], [1840, 1088, 0, 0, 0], [1937, 490, 46, 150, 0], [2508, 490, 44, 150, 0], [2888, 490, 44, 150, 0], [2600, 1210, 60, 82, 0], [1827, 2510, 46, 82, 0], [1837, 3150, 46, 57, 0], [2577, 3900, 46, 62, 0], [1990, 1088, 0, 0, 0], [2060, 920, 80, 46, 0], [1970, 1200, 170, 46, 0], [2262, 2965, 40, 46, 0], [2262, 3280, 40, 60, 1],
  [640, 3560, 46, 202, 2], [3350, 470, 46, 170, 2], [4120, 470, 46, 330, 2], [3740, 470, 46, 170, 0], [3256, 3950, 46, 80, 2], [3430, 3800, 110, 50, 2], [3300, 3560, 60, 100, 2], [1960, 3560, 60, 84, 1], [1570, 3690, 44, 44, 0],
  [4600, 3560, 60, 90, 1], [4930, 3560, 60, 90, 1], [4600, 3820, 60, 100, 1], [4930, 3820, 60, 100, 1], [4760, 2160, 60, 80, 0], [5730, 2160, 60, 280, 0], [2400, 4960, 60, 100, 1], [2750, 4960, 46, 100, 0], [4630, 4960, 60, 110, 1], [5660, 4960, 60, 100, 1], [3650, 5400, 46, 100, 0], [5710, 5290, 60, 160, 1], [5900, 6060, 60, 410, 1], [4780, 580, 0, 0, 0]];
// a path keeps its width; its ends go to whatever they touch
const LINKS = LINKS0.map(([x, y, w, h, c]) => {
  if (!w) return [x, y, w, h, c]; const v = h > w, end = (e, mid) => { for (const b of BLOCKS) if (v ? mid > b[0] - 6 && mid < b[0] + b[2] + 6 : mid > b[1] - 6 && mid < b[1] + b[3] + 6) for (const g of v ? [b[1], b[1] + b[3]] : [b[0], b[0] + b[2]]) if (Math.abs(g - e) < 9) return [v ? by9(b, g) + e - g : bx9(b, g) + e - g, b]; return [v ? WY(e) : WX(e), null] };
  const mid = v ? x + w / 2 : y + h / 2, [a, A] = end(v ? y : x, mid), [b, Bq] = end(v ? y + h : x + w, mid), hold = [A, Bq].find(q => q && BLOCKS.indexOf(q) < HOUSES0.length) || A || Bq, m2 = hold ? v ? bx9(hold, mid) : by9(hold, mid) : v ? WX(mid) : WY(mid); return v ? [m2 - w / 2, a, w, b - a, c] : [a, m2 - h / 2, b - a, h, c];
});
// cars that belong somewhere: driveway pads get one each
const DRIVES = [], ROWS = [...new Set(STREETS.filter(s => s.p[0][1] === s.p[1][1]).map(s => s.p))];
const streetOf = h => { const cx = h.x + h.w / 2, cy = h.y + h.h / 2, hz = STREETS.filter(s => s.p[0][1] === s.p[1][1] && cx > s.p[0][0] - 420 && cx < s.p[1][0] + 420).map(s => s.p[0][1]), vt = STREETS.filter(s => s.p[0][0] === s.p[1][0] && cy > s.p[0][1] && cy < s.p[1][1]).map(s => s.p[0][0]); return h.d === 'e' ? Math.min(...vt.filter(x => x > cx)) : h.d === 'w' ? Math.max(...vt.filter(x => x < cx)) : h.d === 'ns' ? Math.max(...hz.filter(y => y < cy)) : Math.min(...hz.filter(y => y > cy)) };
for (const h of HOUSES) if (h.t === 'home') { const v = streetOf(h), st = v - 60, wx = v - 60, ex = v + 60, side = STREETS.some(s => s.p[0][1] === s.p[1][1] && Math.abs(s.p[0][1] - h.y - h.h - 50) < 100) ? h.y - 78 : h.y + h.h + 28; if (h.d === 's') DRIVES.push([h.x + h.w - 98, h.y + h.h + 26, 106, st - h.y - h.h - 26, h.x + h.w - 92, h.y + h.h + 74]); if (h.d === 'ns') DRIVES.push([h.x + h.w + 14, v + 60, 106, h.y - v - 50, h.x + h.w + 20, v + 134]); if (h.d === 'e') DRIVES.push([h.x + 90, side, wx - h.x - 90, 46, h.x + 130, side + 12]); if (h.d === 'w') DRIVES.push([ex, side, h.x + 110 - ex, 46, ex + 30, side + 12]) }
for (let i = DRIVES.length; i--;) { const d = DRIVES[i]; if (ROADS.some(([[ax], [bx]]) => ax === bx && d[2] < 110 && d[0] < ax + 56 && d[0] + d[2] > ax - 56)) DRIVES.splice(i, 1) }
const HARD = [...SQUARES.map(s => [s.x, s.y, s.w, s.h]), ...Object.entries(ZONE).filter(([k]) => !['camp', 'soccer'].includes(k)).map(([, z]) => z), ...LINKS.filter(l => l[2]), ...DRIVES];
const KEEP_OUT = [...FIELDS, ...Object.values(ZONE), ...SQUARES.map(s => [s.x, s.y, s.w, s.h]), ...LINKS.filter(l => l[2]), ...DRIVES];
// where trees grow thick: x, y, w, h, how many, kinds
const WOODS = [[70, 3580, 1230, 760, 62, [0, 0, 0, 1]], [70, 2190, 270, 1230, 26, [0, 1, 0]], [2960, 4050, 200, 280, 6, [1, 2]], [2000, 3870, 300, 460, 10, [1, 0, 2]], [1570, 60, 60, 560, 2, [1]], [4030, 1090, 290, 270, 5, [3, 3, 1]], [4030, 2960, 300, 480, 12, [1, 2, 0]], [1180, 790, 130, 1180, 9, [1, 2]], [80, 70, 1200, 130, 9, [1, 2, 0]], [520, 780, 580, 120, 5, [1, 2]], [500, 1850, 700, 170, 6, [1, 2]], [1570, 1100, 90, 560, 3, [2, 1]], [2100, 70, 2200, 60, 6, [1, 2]],
  [6380, 780, 380, 1220, 44, [0, 0, 1]], [6380, 2200, 380, 1220, 44, [0, 1, 0]], [6380, 3600, 380, 1220, 44, [0, 0, 2]], [6380, 4980, 380, 1000, 36, [0, 1, 0]], [60, 4440, 290, 380, 10, [0, 1]], [60, 4990, 290, 920, 24, [0, 0, 1]], [500, 4980, 800, 940, 26, [0, 0, 1]], [1560, 4450, 1430, 60, 6, [1, 2]], [1580, 4990, 540, 520, 9, [1, 2, 2]], [2270, 5290, 740, 230, 7, [1, 2]], [4420, 780, 700, 160, 6, [1, 2]], [4420, 1830, 700, 180, 6, [1, 2]], [5270, 2180, 960, 200, 6, [1, 2]], [3150, 4980, 1100, 80, 4, [1, 0]], [4060, 5480, 460, 430, 9, [1, 2, 0]], [3560, 4800, 0, 0, 0, [0]], [6000, 300, 700, 320, 8, [1, 0]], [4420, 300, 100, 320, 3, [1]], [5270, 4780, 960, 50, 3, [1]], [80, 6120, 5100, 640, 34, [4]]].map(([x, y, w, h, n, k]) => [...gr([x, y, w, h]), Math.round(n * 1.75), k]);
// ---------- named places ----------
// r = the area that counts as being there, s = how good the loot is (1 to 3)
const PLACES = [
  { n: 'Maple Street', x: 780, y: 1290, r: [60, 60, 1260, 1960], s: 1, c: '#e0705a', d: 'Eleven family homes with bats, pistols and shotguns.' },
  { n: 'North High', x: 1960, y: 420, r: [1560, 60, 1500, 1290], s: 3, c: '#4a86c0', d: 'Classrooms, a gym, a library and sports fields.' },
  { n: 'Hospital', x: 2630, y: 1050, r: [2263, 763, 754, 720], s: 2, c: '#3aa0a8', d: 'Shelves of first-aid kits and bandages.' },
  { n: 'Miller Farm', x: 3560, y: 760, r: [3143, 60, 1200, 1280], s: 2, c: '#c2a03c', d: 'Two barns stocked with shotguns and rifles.' },
  { n: 'Main Street Shops', x: 2150, y: 1850, r: [1560, 1660, 1457, 380], s: 2, c: '#d8483f', d: 'Books, clothes, a diner and a supermarket.' },
  { n: 'City Bank', x: 3310, y: 1800, r: [3143, 1660, 330, 380], s: 3, c: '#4f7a4a', d: 'An open vault with one top weapon in every match.' },
  { n: 'City Hall', x: 3700, y: 1620, r: [3280, 1370, 617, 670], s: 2, c: '#6f86a8', d: 'Offices behind the clock tower.' },
  { n: 'Market Square', x: 2640, y: 2450, r: [2263, 2163, 754, 574], s: 1, c: '#f0a83c', d: 'Food stands round the fountain. Very little cover.' },
  { n: 'Police and Fire', x: 3520, y: 2540, r: [3143, 2163, 754, 574], s: 3, c: '#2f55a0', d: 'The best rifles in town, and plenty of armor.' },
  { n: 'Riverside Park', x: 870, y: 2420, r: [483, 2163, 860, 760], s: 1, c: '#5fa04a', d: 'A pond, a playground and good bushes to hide in.' },
  { n: 'River Flats', x: 1850, y: 2790, r: [1560, 2163, 577, 1274], s: 2, c: '#a86a4a', d: 'A cinema and an apartment block by the water.' },
  { n: 'Gas and Garage', x: 2640, y: 3300, r: [2263, 2863, 754, 574], s: 2, c: '#d9732c', d: 'Fuel pumps, a workshop and a skate park.' },
  { n: 'Warehouses', x: 3520, y: 3150, r: [3143, 2863, 754, 574], s: 2, c: '#e0a83c', d: 'Machine guns among the pallets.' },
  { n: 'East Side', x: 4180, y: 2140, r: [4023, 1340, 320, 1600], s: 1, c: '#c98ad0', d: 'Four quiet homes at the edge of town.' },
  { n: 'Garden Center', x: 850, y: 3200, r: [483, 2940, 860, 500], s: 1, c: '#5fb08a', d: 'Glasshouses. Everybody can see you in there.' },
  { n: 'Pine Camp', x: 700, y: 3900, r: [60, 3563, 1270, 780], s: 1, c: '#3c7142', d: 'Tents and cabins deep in the trees.' },
  { n: 'Canal Docks', x: 1790, y: 3960, r: [1540, 3563, 720, 780], s: 2, c: '#4fb0d8', d: 'A fish hall, a boat shed and shipping containers.' },
  { n: 'Sunset Motel', x: 2600, y: 3800, r: [2290, 3563, 700, 780], s: 2, c: '#e0606a', d: 'Four rooms and a pool.' },
  { n: 'Scrapyard', x: 3780, y: 3960, r: [3060, 3563, 1280, 780], s: 2, c: '#b98a5a', d: 'Walls of old cars with weapons hidden between.' },
  { n: 'Rail Station', x: 4780, y: 260, r: [4420, 60, 740, 580], s: 2, c: '#7a5a9a', d: 'Parked trains to hide behind and a busy hall.' }, { n: 'Power Plant', x: 5800, y: 420, r: [5270, 60, 960, 580], s: 2, c: '#8a9298', d: 'Two cooling towers over a humming hall.' },
  { n: 'Oak Hills', x: 4760, y: 1290, r: [4420, 770, 710, 1270], s: 1, c: '#c98a4a', d: 'Six homes round a quiet lane.' }, { n: 'Airport', x: 5740, y: 1300, r: [5270, 770, 960, 1270], s: 3, c: '#3f7fb0', d: 'Hangars, a terminal and a long open runway.' },
  { n: 'Fairground', x: 4780, y: 2560, r: [4420, 2170, 710, 1260], s: 2, c: '#e0486f', d: 'A big wheel, a carousel and a circus tent.' }, { n: 'Stadium', x: 5750, y: 2660, r: [5270, 2170, 960, 1260], s: 2, c: '#4f9a4a', d: 'Stands on every side. Watch the middle.' },
  { n: 'Town Mall', x: 4780, y: 4140, r: [4420, 3570, 710, 1260], s: 3, c: '#b04a86', d: 'The biggest building on the map, full of shops.' }, { n: 'Fort Ridge', x: 5750, y: 4200, r: [5270, 3570, 960, 1260], s: 3, c: '#6d7f45', d: 'Barracks and a command post with the heaviest guns.' },
  { n: 'Trailer Park', x: 880, y: 4640, r: [490, 4410, 800, 420], s: 1, c: '#c9a03c', d: 'Five trailers in a tight bunch.' }, { n: 'Canal Shops', x: 2280, y: 4640, r: [1580, 4410, 1430, 420], s: 2, c: '#d8703a', d: 'Food, books, clothes and a supermarket in a row.' }, { n: 'Sunflower Farm', x: 3760, y: 4620, r: [3150, 4410, 1210, 420], s: 1, c: '#d9b02c', d: 'One barn and wide open fields.' },
  { n: 'Pine Lake', x: 880, y: 5440, r: [60, 4970, 1240, 960], s: 1, c: '#4a9a8a', d: 'Cabins round a big lake.' }, { n: 'Harbor Village', x: 2200, y: 5480, r: [1580, 4970, 1430, 960], s: 2, c: '#5a7fc0', d: 'A church and five homes by the coast.' },
  { n: 'County Jail', x: 3660, y: 5450, r: [3150, 4970, 1020, 960], s: 3, c: '#7d7568', d: 'Cells, a guarded yard and a lot of rifles.' }, { n: 'Drive-in', x: 4660, y: 5330, r: [4260, 4970, 870, 960], s: 1, c: '#8a4a68', d: 'Rows of cars in front of a giant screen.' }, { n: 'Toy Factory', x: 5750, y: 5480, r: [5270, 4970, 960, 960], s: 2, c: '#e0703c', d: 'Conveyor belts and a loading yard.' },
  { n: 'Sandy Beach', x: 2700, y: 6480, r: [60, 6070, 5070, 730], s: 1, c: '#e8c65a', d: 'Palms, parasols and nowhere to hide.' }, { n: 'Cargo Port', x: 5900, y: 6420, r: [5270, 6070, 1530, 730], s: 2, c: '#3f8f96', d: 'A maze of containers under a crane.' }, { n: 'Ridge Woods', x: 6580, y: 3400, r: [6370, 760, 430, 5200], s: 1, c: '#3c7142', d: 'Deep forest with four lonely cabins.' }].map(p => ({ ...p, x: WX(p.x), y: WY(p.y), r: gr(p.r) }));
const placeAt = (x, y) => PLACES.find(p => x > p.r[0] && x < p.r[0] + p.r[2] && y > p.r[1] && y < p.r[1] + p.r[3]);
// ---------- loot: guns lie inside buildings, every building has its own stock ----------
// g guns, s supplies, k which guns, x what the supplies lean to, l luck towards better quality
const STOCK = {
  home: { g: [1, 2], s: 3, k: [0, 0, 1, 9, 7, 2] }, cabin: { g: [1, 2], s: 3, k: [9, 8, 2, 7] }, school: { g: [5, 6], s: 9, k: [0, 1, 1, 2, 3, 7], l: .08 }, gym: { g: [2, 2], s: 5, k: [1, 2, 3, 0], x: 'pad' }, library: { g: [1, 2], s: 4, k: [0, 7, 8] },
  hospital: { g: [2, 3], s: 13, k: [0, 1, 7], x: 'tea' }, books: { g: [1, 1], s: 3, k: [0, 1, 7] }, clothes: { g: [1, 2], s: 3, k: [0, 1, 9], x: 'pad' }, diner: { g: [1, 2], s: 4, k: [2, 9, 7, 0], x: 'tea' }, mart: { g: [2, 2], s: 6, k: [1, 2, 0, 3], x: 'tea' }, cinema: { g: [2, 3], s: 5, k: [1, 0, 9, 3] }, apt: { g: [3, 4], s: 6, k: [0, 1, 2, 9, 3] }, motel: { g: [3, 4], s: 6, k: [0, 7, 9, 1, 8] },
  bank: { g: [1, 2], s: 4, k: [1, 3, 7], l: .15 }, hall: { g: [2, 3], s: 5, k: [0, 7, 8, 4], l: .1 }, police: { g: [4, 5], s: 6, k: [3, 3, 5, 7, 0, 8], x: 'pad', l: .25 }, fire: { g: [2, 3], s: 6, k: [2, 3, 5], x: 'patch', l: .12 },
  barn: { g: [2, 3], s: 4, k: [2, 9, 8, 4, 8], x: 'ammo', l: .06 }, garage: { g: [2, 2], s: 5, k: [2, 3, 1], x: 'bang' }, ware: { g: [2, 3], s: 5, k: [5, 3, 1, 3], x: 'ammo', l: .06 }, scrap: { g: [2, 2], s: 4, k: [9, 2, 5] }, glass: { g: [1, 2], s: 4, k: [0, 2, 8] }, station: { g: [2, 3], s: 6, k: [0, 1, 9, 3], x: 'tea' }, plant: { g: [2, 3], s: 5, k: [2, 5, 3], x: 'patch', l: .06 }, hangar: { g: [2, 3], s: 5, k: [3, 5, 8, 4], x: 'ammo', l: .1 }, terminal: { g: [4, 5], s: 8, k: [0, 1, 3, 7, 2], l: .1 }, circus: { g: [2, 3], s: 6, k: [1, 9, 7, 0], x: 'bang' }, locker: { g: [2, 2], s: 5, k: [1, 2, 3], x: 'pad' }, mall: { g: [6, 7], s: 12, k: [0, 1, 1, 2, 3, 9, 7], l: .1 },
  barrack: { g: [2, 3], s: 4, k: [3, 3, 5, 1, 8], x: 'ammo', l: .16 }, hq: { g: [3, 4], s: 6, k: [3, 4, 5, 8], x: 'pad', l: .26 }, trailer: { g: [1, 1], s: 2, k: [0, 9, 1, 7] }, church: { g: [1, 2], s: 4, k: [7, 8, 0], x: 'tea' }, jail: { g: [4, 5], s: 7, k: [2, 3, 3, 5, 7], x: 'pad', l: .18 }, factory: { g: [3, 4], s: 7, k: [1, 2, 3, 5], x: 'patch', l: .06 }, surf: { g: [1, 2], s: 3, k: [0, 1, 7] }, ices: { g: [1, 1], s: 4, k: [0, 7, 9], x: 'tea' }, port: { g: [2, 3], s: 5, k: [3, 2, 1], x: 'ammo', l: .06 }, boat: { g: [2, 2], s: 4, k: [8, 4, 2] }, fish: { g: [2, 2], s: 4, k: [1, 9, 7], x: 'tea' }
};
// a few open-air spots, each beside something: stands, tents, pumps, benches, containers, wrecks
const OUTSIDE = [[2440, 2350], [2840, 2350], [2640, 2320], [2440, 2545], [2840, 2545], [2435, 2990], [670, 2330], [1860, 3305], [620, 3850], [780, 3850], [700, 3945], [2435, 3250], [2435, 3370], [2470, 4125], [2100, 3740], [2140, 3805], [1500, 3710], [3300, 1040], [3700, 1040], [3420, 1540], [3620, 1540], [3700, 2330], [3300, 3380], [3740, 3380], [3640, 3740], [3860, 3960], [4120, 3740], [3640, 4180], [4120, 4160], [3820, 4180], [870, 2470], [1120, 2300], [3230, 4110],
  [4700, 290], [4960, 290], [5900, 560], [6120, 560], [5780, 1010], [5780, 1390], [6090, 1000], [6090, 1500], [6090, 1900], [4600, 2420], [4960, 2420], [4780, 2700], [4560, 2820], [5480, 2400], [6020, 2400], [5750, 2660], [4640, 4110], [4960, 4110], [6040, 3700], [6120, 4420], [5760, 4560], [820, 4830], [4000, 4440], [660, 5400], [1140, 5400], [1840, 5450], [2660, 5320], [3500, 5250], [3860, 5250], [4440, 5420], [4700, 5420], [4960, 5420], [5500, 5240], [5900, 5240], [500, 6420], [1200, 6520], [1720, 6660], [2700, 6420], [3300, 6540], [4300, 6480], [4800, 6400], [5500, 6620], [5900, 6620], [6400, 6620], [6560, 1700], [6560, 3300], [6560, 4700]].map(([x, y]) => spotOf(x, y)).concat([ZONE.soccer, ZONE.court].map(([x, y, w, h], i) => [x + w * .46, y + h + (i ? 52 : 38)]));

