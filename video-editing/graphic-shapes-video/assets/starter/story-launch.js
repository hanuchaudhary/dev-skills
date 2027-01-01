// 64 beats (about 30 s at 130 BPM): problem, overload, silence, rescue, three steps, approval, payoff, logo.
// Everything brand-specific is in this file. Beats in cues.json must match the moments here.
(() => {
const { clamp, lerp, expo, io, cin, back, P, rand } = ShapeFilm, L = Layouts;
const C = { ink: '#17153B', dark: '#0C0A22', main: '#5B4BFF', accent: '#FFC24B', soft: '#8FD8C6', hero: '#FF7A45', alert: '#CF2F49', pale: '#ECEBFF', white: '#FFFFFF', slate: '#35306B', mid: '#7B6EFF' };
const NOISE = [C.main, C.soft, C.pale, C.slate, C.slate, C.alert];
const MARK = { x: 1400, y: 540, h: 560 }, BTN = { x: 1400, y: 896, w: 430, h: 112 }, lens = L.lens(25.5);
const press = b => b < 40 ? 0 : 22 * Math.exp(-(b - 40) * 3.2) * Math.cos((b - 40) * 6.5);

// The accent is the logo piece that flies, lands in the mark, carries the hero and docks in the lockup.
function accentAt(b, A) {
  const big = 580 / A.logo.ab.h, ms = MARK.h / A.logo.mb.h * (b < 24.6 ? 1 : 1 - P(b, 24.6, .45, cin));
  if (b < 17.7) return null;
  if (b < 25.3) { const u = b - 18, f = u < 0 ? 0 : 1 - Math.exp(-u * 5) + u * .1, a = u < 0 ? { x: lerp(-500, 800, (u + .3) / .3), y: lerp(2000, 700, (u + .3) / .3) } : { x: lerp(800, 1040, f), y: lerp(700, 460, f) }, p = P(b, 21, 1.25, io), q = A.slot(MARK.x, MARK.y, ms); return { x: lerp(a.x, q.x, p), y: lerp(a.y, q.y, p) - Math.sin(p * Math.PI) * 120, s: lerp(big, q.s, p) } }
  if (b < 48) return null;
  const p = P(b, 48, 1.1), w = b - 48, a = { x: lerp(560, 1400, p) + Math.sin(w * 1.57) * 16, y: lerp(1500, 600, p) + Math.cos(w * 1.57) * 16, s: big }; if (b < 54) return a;
  const q = A.slot(A.lock.x, A.lock.y, A.lock.s), t = clamp((b - 54) / 1.9), e = t * t * t * (t * (6 * t - 15) + 10); return { x: lerp(a.x, q.x, e), y: lerp(a.y, q.y, e) - Math.sin(e * Math.PI) * 90, s: lerp(a.s, q.s, e) };
}
const onAccent = (b, A) => { const a = accentAt(b, A); return [a.x - A.logo.ab.w * a.s * .2, a.y - A.logo.ab.h * a.s / 2 - 46] };
const ride = L.rideBars({ start: 8 }), buried = L.buried({ start: 12 });

function hero(b, A) {
  if (b < 8) return A.hops([[0, 0, 1010, 571, 0, 44], [.25, .75, 1195, 571, 120], [.75, 1.25, 1380, 571, 120], [1.25, 1.75, 1565, 571, 120], [2, 2.5, 1040, 248, 260], [2.75, 3.1, 1400, 408, 130], [3.1, 3.45, 1580, 248, 120], [3.45, 3.8, 1400, 568, 120], [4, 4.5, 1400, 540, 60, 52]], b);
  if (b < 12.3) { const s = ride(b), t = P(b, 8, .35, io), u = P(b, 12, .3, io); return { x: lerp(lerp(1400, s.x, t), 1400, u), y: lerp(lerp(540, s.y, t), 540, u), R: 44, sq: s.sq } }
  if (b < 16) return buried(b);
  if (b < 18) { const u = b - 16; return { x: 960 + Math.sin(u * 40) * 3 * clamp(u - 1), y: 540, R: lerp(26, 20, u / 2), sq: 0 } }   // alone in the silence
  if (b < 21.2) { const u = b - 18, f = 1 - Math.exp(-u * 3); return { x: lerp(960, 660, f), y: lerp(540, 250, f) - 20 * u + 15 * u * u, R: lerp(20, 58, f), sq: -.12 } }
  if (b < 25.2) return A.hops([[21.2, 21.2, 599, 340, 0, 58], [21.2, 22.4, 1090, 900, 260, 46], [23, 23.5, 1090, 900, 110], [24, 24.5, 1090, 900, 110], [24.7, 25.2, 1090, 1200, 120]], b);
  if (b < 36.6) return null;                                                                                                       // off stage while the product works
  const top = BTN.y - BTN.h / 2 - 46, floor = BTN.y + 68;
  if (b < 38.7) return { x: lerp(-60, 880, P(b, 36.7, 1.7, io)), y: floor, R: 46, sq: b > 38.35 ? .3 * P(b, 38.35, .3, io) : 0 };
  if (b < 40) { const p = clamp((b - 38.75) / 1.25); return { x: lerp(880, BTN.x, p), y: lerp(floor, top, p) - 1200 * p * (1 - p), R: 46, sq: p <= 0 ? .3 : -.14 * Math.abs(1 - 2 * p) } }
  if (b < 40.9) return { x: BTN.x, y: top + press(b), R: 46, sq: .45 * Math.exp(-(b - 40) * 4.2) * Math.cos((b - 40) * 11) };
  if (b < 48) { const s = A.hops([[40.9, 40.9, BTN.x, top, 0, 46], [40.9, 42, 1760, 74, 140]], b); if (b > 43) s.sq = .05 * Math.sin((b - 43) * 1.57); return s }                // resting while work happens
  if (b < 55) { const s = onAccent(b, A), p = P(b, 48, .7, io); return { x: lerp(1760, s[0], p), y: lerp(74, s[1], p), R: 46, sq: .05 * Math.sin(b * 6.28) } }
  const s = onAccent(55, A), q = A.lock.perch, at = f => q[Math.min(q.length - 1, Math.round(f * (q.length - 1)))] || [A.lock.x, A.lock.top], J = (a, z, f, h, R) => [a, z, at(f)[0], at(f)[1] - 34, h, R];
  return A.hops([[55, 55, ...s, 0, 46], J(55, 56.7, 0, 160, 34), J(56.9, 57.4, .35, 110), J(57.4, 57.9, .7, 110), J(57.9, 58.4, 1, 110), [59.9, 60.6, A.dot.x, A.dot.y, 90, A.dot.R]], b);  // becomes the full stop
}

// ---------- props
const DROP = [0, 7, 13, 4, 16, 10, 2, 18, 6, 14, 9, 11];
function icon(g, A, n, w) { g.lineCap = g.lineJoin = 'round'; g.beginPath();
  if (n === 0) { g.moveTo(-w * .34, w * .2); g.lineTo(-w * .08, -w * .02); g.lineTo(w * .08, w * .1); g.lineTo(w * .34, -w * .2); g.lineWidth = w * .07; g.stroke() }
  else if (n === 1) [.16, .28, .4].forEach((h, i) => { A.rr(-w * .28 + i * w * .2, w * .24 - h * w, w * .14, h * w, 3); g.fill() });
  else { g.moveTo(-w * .14, -w * .2); g.lineTo(w * .2, 0); g.lineTo(-w * .14, w * .2); g.closePath(); g.lineWidth = 6; g.fill(); g.stroke() } }
function results(b, A) { if (b < 41 || b > 48.9) return; const g = A.g;
  DROP.forEach((k, n) => { const land = 42 + n * .5, p = clamp((b - land + .6) / .6); if (p <= 0) return; const [x, y] = L.cell(k), e = 1 - (1 - p) ** 3, u = (b - land) * A.BT, z = (p < 1 ? lerp(.5, 1.06, e) : 1 + .1 * Math.exp(-u * 12) * Math.cos(u * 28)) * (1 - P(b, 48 + rand(n) * .2, .4, cin)), last = n === 11, c = last ? C.accent : [C.white, C.soft, C.ink][n % 3];
    g.save(); g.translate(lerp(BTN.x, x, e), lerp(1250, y, e)); g.rotate((1 - e) * (rand(n, 2) - .5) * 2.4); g.scale(z, z); g.fillStyle = c; A.rr(-82, -72, 164, 144, 14); g.fill(); g.fillStyle = g.strokeStyle = c === C.ink ? C.white : C.ink; last ? A.accent({ x: 0, y: 0, s: 78 / A.logo.ab.h }, C.ink) : icon(g, A, n % 3, 120); g.restore() }) }
function button(b, A) { if (b < 34.9 || b > 41.6) return; const g = A.g, s = P(b, 34.9, .6, back) * (1 - P(b, 41.1, .4, cin)); if (s <= 0) return;
  g.save(); g.translate(BTN.x, BTN.y); g.scale(s, s); g.fillStyle = b < 40 ? '#C98E22' : '#3A2DC4'; A.rr(-BTN.w / 2, -BTN.h / 2 + 14, BTN.w, BTN.h, 56); g.fill(); g.translate(0, Math.min(14, press(b))); g.fillStyle = C.accent; A.rr(-BTN.w / 2, -BTN.h / 2, BTN.w, BTN.h, 56); g.fill(); A.font(56, 700); g.textAlign = 'center'; g.fillStyle = C.ink; g.fillText('Approve', 0, 19); g.restore() }
function scanner(b, A) { if (b < 25.1 || b > 28.2) return; const g = A.g, [x, y] = lens(Math.max(25.5, b)), s = P(b, 25.1, .4, back) * (1 - P(b, 27.8, .3, cin)); if (s <= 0) return; g.strokeStyle = C.accent; g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.arc(x, y, 98 * s, 0, 7); g.stroke(); g.lineWidth = 22; g.beginPath(); g.moveTo(x + 78 * s, y + 78 * s); g.lineTo(x + 132 * s, y + 132 * s); g.stroke() }
function choiceArt(b, A) { const a = P(b, 31.95, .3) * (1 - P(b, 34.25, .2)); if (b < 31.95 || a <= 0) return; const g = A.g, on = P(b, 32.3, .3) > .5; g.globalAlpha = a;
  for (let k = 0; k < 3; k++) { const q = L.choiceBox(k, b, 32.3), z = q.h / 230, x = q.x - q.w / 2 + 50 * z; g.fillStyle = on ? (k ? C.main : C.ink) : '#DAD8F2'; A.rr(x, q.y - 50 * z, 100 * z, 100 * z, 14); g.fill(); if (!k && on) A.accent({ x: x + 50 * z, y: q.y, s: 58 * z / A.logo.ab.h }); g.fillStyle = on ? (k ? C.main : C.ink) : '#DAD8F2'; A.rr(x + 132 * z, q.y - 32 * z, [300, 260, 320][k] * z, 20 * z, 10); g.fill(); A.rr(x + 132 * z, q.y + 12 * z, [190, 170, 150][k] * z, 16 * z, 8); g.fill() } g.globalAlpha = 1 }

window.STORY = {
  bpm: CUES.bpm, beats: CUES.beats, colors: C, font: 'Urbanist',
  // Path numbers in assets/logo/logo.svg (see preview.py --logo-map). No word paths? Give `text` instead.
  logo: { accent: [0], mark: [1], word: [], text: 'Northbeam' },
  bg: [{ at: 0, color: C.pale }, { at: 1.72, len: .3, color: C.alert, wipe: 'down', hit: 1 }, { at: 4, len: .45, color: C.ink, wipe: 'left' }, { at: 8, len: .45, color: C.pale, wipe: 'up' }, { at: 12, len: .45, color: C.ink, wipe: 'left' }, { at: 16, color: C.dark }, { at: 18, len: .3, color: C.main, wipe: 'circle', hit: 1 }, { at: 21.1, len: .8, color: C.pale, wipe: 'circle', x: MARK.x, y: MARK.y }, { at: 24.9, len: .5, color: C.ink, wipe: 'left' }, { at: 28, len: .5, color: C.soft, wipe: 'up' }, { at: 31, len: .5, color: C.main, wipe: 'left' }, { at: 34.3, len: .6, color: C.pale, wipe: 'down' }, { at: 40, len: .8, color: C.main, wipe: 'circle', x: BTN.x, y: BTN.y, hit: 1 }, { at: 48, len: .5, color: C.ink, wipe: 'up' }, { at: 54, len: .7, color: C.pale, wipe: 'circle', x: 1400 }],
  tiles: { n: 49, first: L.row({ colors: [C.main, C.soft, C.ink] }), hidden: [[16, 18]], lines: b => b < 2.5 ? 1 - clamp((b - 1.6) / .3) : clamp((b - 4.5) / .4) * (1 - clamp((b - 27.7) / .4)),
    keys: [{ at: 1.95, to: L.grid({ color: '#B02039', top: 248, w: 160, h: 140 }), len: .5, stagger: .25, ease: expo }, { at: 4, to: L.rings({ start: 4, colors: NOISE }), len: .9, stagger: 2.4, ease: expo, order: i => i / 49 }, { at: 8, to: L.bars({ colors: [C.main, C.ink, C.soft] }), len: .9, stagger: .5 }, { at: 12, to: L.mess({ start: 12, colors: NOISE }), len: .8, stagger: .5 }, { at: 18, to: L.blast({ start: 18, colors: [C.ink, C.soft, C.white, C.ink, C.pale, C.alert] }), len: 0 }, { at: 21, to: L.sink({ x: MARK.x, y: MARK.y, color: C.main }), len: .75, stagger: .85, ease: cin },
      { at: 24.95, to: L.scan({ start: 25.5, base: C.slate, seen: '#4A4388', found: [C.soft, C.alert] }), len: .7, stagger: .5, ease: back, order: i => (i % 7 + Math.floor(i / 7)) / 12 }, { at: 28.1, to: L.rank({ reveal: 29.55, color: C.white, top: C.ink, accent: C.accent }), len: .8, stagger: .5, order: L.rankOrder }, { at: 31.05, to: L.choice({ reveal: 32.3, color: C.white, accent: C.accent, dim: C.mid }), len: .75, stagger: .2 }, { at: 34.35, to: L.grid({ color: b => b < 40 ? C.white : C.mid }), len: .8, stagger: .35, order: i => i % 20 / 20 }, { at: 48, to: L.climb({ start: 48, colors: [C.slate, C.slate, C.main, C.slate] }), len: .6, stagger: .2, ease: cin }, { at: 54, to: L.off(1400, 540), len: .45, stagger: .2, ease: cin }] },
  words: [
    { in: -1, out: 1.78, lines: ['Monday,', '9:00'], size: 200, color: C.ink },
    { in: 2.05, out: 3.95, lines: ['Where’s', 'the launch', 'plan?'], size: 170, color: C.white },
    { in: 4.2, out: 7.9, lines: ['More', 'tabs.'], size: 250, color: C.white, hi: 1, hiColor: C.soft },
    { in: 8.2, out: 11.9, lines: ['More', 'pings.'], size: 250, color: C.ink, hi: 1, hiColor: C.main },
    { in: 12.2, out: 15.99, lines: ['Less', 'focus.'], size: 250, color: C.white, hi: 1, hiColor: '#FF6F7F', blur: 14, cut: 1 },
    { in: 21.9, out: 24.7, lines: ['One calm', 'home for', 'your team'], size: 150, color: C.ink, hi: 0, hiColor: C.main },
    { in: 25.2, out: 27.9, lines: ['Collect'], size: 220, color: C.white }, { in: 28.3, out: 30.9, lines: ['Sort'], size: 260, color: C.ink }, { in: 31.3, out: 34.2, lines: ['Decide'], size: 220, color: C.white },
    { in: 35, out: 39.95, lines: ['Nothing ships', 'until you', 'approve it.'], size: 130, color: C.ink, hi: 2, hiColor: C.main },
    { in: 42.3, out: 47.8, lines: ['Less', 'busywork.'], size: 190, color: C.white }, { in: 48.3, out: 53.9, lines: ['More', 'progress.'], size: 190, color: C.white, hi: 1, hiColor: C.accent }],
  end: { at: 55.9, ink: C.ink, logoHeight: 150, logoY: 315, tagline: { text: 'Stop chasing. Start shipping', at: 58, y: 650, size: 104, color: C.ink, dot: true }, url: { text: 'northbeam.example', at: 59.2, y: 790, size: 60, color: C.main } },
  kicks: [{ at: 2, zoom: .04 }, { at: 18, zoom: .06, shake: 18 }, { at: 40, zoom: .04 }, { at: 55.9, zoom: .02 }],
  ripples: [{ at: 18, x: 960, y: 540, color: C.accent }, { at: 40, x: BTN.x, y: BTN.y, color: C.accent }, { at: 40.25, x: BTN.x, y: BTN.y, color: C.white }, { at: 55.95, size: 330, color: C.accent, pos: A => { const q = A.slot(A.lock.x, A.lock.y, A.lock.s); return [q.x, q.y] } }],
  hero,
  behind: (b, A) => { if (b >= 17.7 && b < 21) A.accent(accentAt(b, A)) },
  front: (b, A) => { choiceArt(b, A); scanner(b, A); results(b, A); button(b, A); if (b >= 21 && b < 25.3) { const q = clamp((b - 21.2) / 1.3), m = b < 24.6 ? 1 : 1 - P(b, 24.6, .45, cin); A.mark({ x: MARK.x, y: MARK.y, s: MARK.h / A.logo.mb.h * back(q, 1.1) * m, r: (1 - io(q)) * -3.1 }); A.accent(accentAt(b, A)) } },
  over: (b, A) => { if (b >= 48) A.accent(accentAt(b, A)) }
};
})();
