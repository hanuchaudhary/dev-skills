// Ready-made tile layouts. Each factory returns (i, b) => tile, for tile number i at beat b.
// Art lives at x 920..1860; words own the left side. Designed for 49 tiles (7 x 7).
(function () {
const { clamp, lerp, fract, rand, expo, io, back, P, hex, mix, tile, pick } = window.ShapeFilm;
const CX = 1400, CY = 540, L = {};

// Nothing on screen: tiles wait below the frame, or shrink away at a point.
L.off = (x = CX, y = 1400) => () => tile(x, y, 0, 0, 0, '#000000', 0);
// A short, tidy row. Calm openings; the hero can hop along the tops (y = 571 for a 44px hero).
L.row = ({ colors, n = 5, y = 700 }) => i => i < n ? tile(1010 + i * 185, y, 150, 170, 0, colors[i % colors.length]) : tile(CX, 1400, 0, 0, 0, colors[0], 0);
// 5 x 4 calendar cells. L.cell(k) gives a cell centre so props can land in it.
L.cell = (i, top = 192) => { const k = i % 20; return [1040 + k % 5 * 180, top + Math.floor(k / 5) * 160] };
L.grid = ({ color, top = 192, w = 164, h = 144 }) => (i, b) => { const [x, y] = L.cell(i, top); return tile(x, y, w, h, 0, typeof color === 'function' ? color(b) : color, i < 20 ? 1 : 0) };
// Three counter-rotating rings that speed up: "too many tools".
L.rings = ({ start, colors }) => (i, b) => { const q = i < 9 ? [195, 9, i, 1] : i < 25 ? [325, 16, i - 9, -.7] : [455, 24, i - 25, .5], u = Math.max(0, b - start), a = q[2] / q[1] * 6.2832 + q[3] * (u * .28 + u * u * .05); return tile(CX + Math.cos(a) * q[0], CY + Math.sin(a) * q[0], 78, 92, a + 1.571, pick(i, colors)) };
// Seven columns that jump to new heights on every beat: "too much data".
L.barHeight = (c, b) => { const k = Math.floor(b), h = n => 2 + Math.floor(rand(c, n + 40) * 5.99); return lerp(h(k - 1), h(k), back(clamp(fract(b) * 2.2), 1.2)) };
L.barTop = (c, b) => 1000 - L.barHeight(c, b) * 118;
L.barX = c => 995 + c * 135;
L.bars = ({ colors }) => (i, b) => { const c = i % 7, j = Math.floor(i / 7), full = clamp(L.barHeight(c, b) - j); return tile(L.barX(c), 1000 - j * 118 - 55 * full, 112, 108 * full, 0, colors[c % colors.length], full > .02 ? 1 : 0) };
// A grid losing its order and closing in on the hero, twitching on the beat: "no clarity".
L.mess = ({ start, len = 3.4, colors }) => (i, b) => { const k = i % 7, r = Math.floor(i / 7), u = clamp((b - start) / len), kick = (1 - expo(fract(b))) * .14 * (Math.floor(b) % 2 ? 1 : -1), x = 990 + k * 136, y = 110 + r * 145, dx = CX - x, dy = CY - y, d = Math.hypot(dx, dy) || 1, pull = u * Math.max(0, d - 118 - rand(i, 5) * 50) * .3;
  return tile(x + dx / d * pull + (rand(i, 1) - .5) * 90 * u, y + dy / d * pull + (rand(i, 2) - .5) * 90 * u, 104, 120, (rand(i, 4) - .5) * (.5 + 2.6 * u) + kick, pick(i, colors)) };
// Explosion from the centre that hangs in slow motion. Use with len 0, straight after a silence.
L.blast = ({ start, colors, x = 960, y = 540 }) => (i, b) => { const u = Math.max(0, b - start), a = i * 2.39996 + .3, f = 1 - Math.exp(-u * 4.5) + u * .055, d = (250 + rand(i, 6) * 850) * f, z = .9 + rand(i, 7) * 1.1; return tile(x + Math.cos(a) * d * 1.2, y + Math.sin(a) * d * .8, 104 * z, 120 * z, rand(i, 8) * 6 + (rand(i, 9) - .5) * 7 * f, pick(i, colors), u > 0 ? 1 : 0) };
// Everything is pulled into one point and disappears there. Pair with the logo mark growing.
L.sink = ({ x = CX, y = CY, color }) => i => tile(x, y, 0, 0, rand(i, 8) * 6 + 3, color);
// 7 x 7 field lit up by a moving lens. L.lens(start)(b) is the lens position for drawing it.
L.lens = start => b => { const w = [[1120, 270], [1525, 135], [1660, 540], [1255, 675], [1390, 405]], u = clamp((b - start) / .55, 0, w.length - 1), k = Math.min(w.length - 2, Math.floor(u)), e = io(clamp((u - k) * 1.35)); return [lerp(w[k][0], w[k + 1][0], e), lerp(w[k][1], w[k + 1][1], e)] };
L.scan = ({ start, base, seen, found }) => { const lens = L.lens(start), hot = [9, 11, 15, 24, 26, 33, 37]; return (i, b) => { const x = 995 + i % 7 * 135, y = 135 + Math.floor(i / 7) * 135; let lit = 0;
  for (let t = start; t <= b; t += .06) { const q = lens(t); if (Math.hypot(q[0] - x, q[1] - y) < 100) lit = Math.max(lit, clamp((b - t) * 4)) }
  const q = lens(Math.max(start, b)), n = b > start - .1 ? clamp(1 - Math.hypot(q[0] - x, q[1] - y) / 130) : 0, z = 1 + .16 * n; return tile(x, y, 108 * z, 108 * z, 0, mix(hex(base), hex(hot.includes(i) ? pick(i, found) : seen), lit)) } };
// Ascending columns; the tallest turns to the accent colour at `reveal`.
const COLS = [3, 4, 5, 7, 8, 10, 12], colOf = []; COLS.forEach((n, c) => { for (let j = 0; j < n; j++) colOf.push([c, j]) });
L.rankOrder = i => colOf[i][0] / 7;
L.rank = ({ reveal, color, top, accent }) => (i, b) => { const [c, j] = colOf[i], w = c === 6, t = w ? P(b, reveal + j * .03, .35) : 0, z = 1 + (w ? .1 * Math.sin(Math.PI * clamp((b - reveal - j * .03) / .45)) : 0); return tile(995 + c * 135, 960 - j * 72, 112 * z, 62 * z, 0, mix(hex(w ? top : color), hex(accent), t)) };
// Three options; the first grows and takes the accent colour at `reveal`. L.choiceBox gives each card's box.
L.choiceBox = (k, b, reveal) => { const t = P(b, reveal, .55, x => back(x, 1.3)); return k === 0 ? { x: CX, y: lerp(270, 330, t), w: lerp(800, 900, t), h: lerp(220, 360, t) } : { x: CX, y: k === 1 ? lerp(540, 655, t) : lerp(810, 855, t), w: lerp(800, 720, t), h: lerp(220, 150, t) } };
L.choice = ({ reveal, color, accent, dim }) => (i, b) => { const k = i % 3, q = L.choiceBox(k, b, reveal); return tile(q.x, q.y, q.w, q.h, 0, mix(hex(color), hex(k ? dim : accent), P(b, reveal, .3))) };
// Diagonal streaks falling past something that climbs to the upper right.
L.climb = ({ start, colors }) => (i, b) => { const p = fract(rand(i, 1) + (b - start) * (.28 + rand(i, 2) * .3)), a = lerp(1250, -1250, p), s = (rand(i, 3) - .5) * 1700, x = 1420 + (a + s) * .707, y = 560 + (s - a) * .707, k = clamp((x - 930) / 170), q = i % 7 === 0; return tile(x, y, (q ? 70 : 22) * k, (q ? 84 : 150 + rand(i, 4) * 170) * k, .785, pick(i, colors), k) };

// ---------- hero behaviours that belong to a layout
// Bounces from column to column of L.bars and never passes in front of one.
L.rideBars = ({ start, R = 44, path = [3, 1, 5, 2, 6, 3] }) => b => { const k = Math.floor(b), f = fract(b), n = path.length - 1, c0 = path[clamp(k - start, 0, n)], c1 = path[clamp(k - start + 1, 0, n)], p = clamp((f - .15) / .8), y0 = L.barTop(c0, Math.min(b, k + .99)) - R, y1 = L.barTop(c1, k + .999) - R;
  const s = { x: lerp(L.barX(c0), L.barX(c1), io(p) * .4 + p * .6), y: lerp(y0, y1, p) - 960 * p * (1 - p), R, sq: p <= 0 ? .3 * (1 - f / .15) : p >= 1 ? .1 : -.12 };
  for (let c = 0; c < 7; c++) { const d = clamp((175 - Math.abs(s.x - L.barX(c))) / 80), top = L.barTop(c, b) - R - 2; if (s.y > top) s.y = lerp(s.y, top, d * d * (3 - 2 * d)) } return s };
// Trembles in the middle of L.mess and shrinks.
L.buried = ({ start, len = 4, from = 44, to = 26 }) => b => { const u = clamp((b - start) / len); return { x: CX + Math.sin(b * 19) * 5 * u, y: CY + Math.cos(b * 23) * 5 * u, R: lerp(from, to, u), sq: Math.sin(b * 13) * .06 * u } };
window.Layouts = L;
})();
