// 20 beats (about 9 s at 130 BPM): overload, silence, one hit, logo, tagline. For channel intros, stings and social openers.
(() => {
const { clamp, lerp, expo, io, cin, P } = ShapeFilm, L = Layouts;
const C = { ink: '#17153B', dark: '#0C0A22', main: '#5B4BFF', accent: '#FFC24B', soft: '#8FD8C6', hero: '#FF7A45', alert: '#CF2F49', pale: '#ECEBFF', white: '#FFFFFF', slate: '#35306B' };
const NOISE = [C.main, C.soft, C.pale, C.slate, C.slate, C.alert], buried = L.buried({ start: 4, len: 3 });
// The logo's accent piece strikes at beat 8, hangs, then flies into its place in the lockup at beat 12.
function accentAt(b, A) { if (b < 7.7) return null; const big = 580 / A.logo.ab.h, u = b - 8, f = u < 0 ? 0 : 1 - Math.exp(-u * 5) + u * .1, a = u < 0 ? { x: lerp(-500, 800, (u + .3) / .3), y: lerp(2000, 700, (u + .3) / .3) } : { x: lerp(800, 1040, f), y: lerp(700, 460, f) };
  const q = A.slot(A.lock.x, A.lock.y, A.lock.s), t = clamp((b - 10.2) / 1.8), e = t * t * t * (t * (6 * t - 15) + 10); return { x: lerp(a.x, q.x, e), y: lerp(a.y, q.y, e) - Math.sin(e * Math.PI) * 90, s: lerp(big, q.s, e) } }
function hero(b, A) {
  if (b < 4) return { x: 1400, y: 540, R: 52, sq: .05 * Math.sin(b * 6.28) };
  if (b < 7) return buried(b);
  if (b < 8) return { x: 960 + Math.sin(b * 40) * 2, y: 540, R: 22, sq: 0 };
  if (b < 10.2) { const u = b - 8, f = 1 - Math.exp(-u * 3); return { x: lerp(960, 560, f), y: lerp(540, 260, f) + 14 * u * u, R: lerp(20, 58, f), sq: -.12 } }
  const q = A.lock.perch, at = f => q[Math.min(q.length - 1, Math.round(f * (q.length - 1)))] || [A.lock.x, A.lock.top], J = (a, z, f, h, R) => [a, z, at(f)[0], at(f)[1] - 34, h, R];
  return A.hops([[10.2, 10.2, 561, 328, 0, 58], J(10.2, 12.8, 0, 210, 34), J(13, 13.5, .5, 110), J(13.5, 14, 1, 110), [15.4, 16, A.dot.x, A.dot.y, 90, A.dot.R]], b);
}
window.STORY = {
  bpm: CUES.bpm, beats: CUES.beats, colors: C, font: 'Urbanist',
  logo: { accent: [0], mark: [1], word: [], text: 'Northbeam' },
  bg: [{ at: 0, color: C.ink }, { at: 4, len: .45, color: C.pale, wipe: 'left' }, { at: 7, color: C.dark }, { at: 8, len: .3, color: C.main, wipe: 'circle', hit: 1 }, { at: 10.1, len: .8, color: C.pale, wipe: 'circle', x: 960, y: 400 }],
  tiles: { n: 49, first: L.rings({ start: 0, colors: NOISE }), hidden: [[7, 8]], lines: () => 1, keys: [{ at: 4, to: L.mess({ start: 4, len: 2.8, colors: [C.main, C.soft, C.ink, C.slate, C.alert] }), len: .8, stagger: .4 }, { at: 8, to: L.blast({ start: 8, colors: [C.ink, C.soft, C.white, C.pale, C.alert] }), len: 0 }, { at: 10, to: (i, b) => ShapeFilm.tile(960, 390, 0, 0, i, C.main), len: .7, stagger: .7, ease: cin }] },
  words: [{ in: -1, out: 3.95, lines: ['Ten', 'tabs.'], size: 250, color: C.white, hi: 1, hiColor: C.soft }, { in: 4.2, out: 6.99, lines: ['Zero', 'focus.'], size: 250, color: C.ink, hi: 1, hiColor: C.alert, blur: 5.4, cut: 1 }],
  end: { at: 12, ink: C.ink, logoHeight: 150, logoY: 315, tagline: { text: 'Stop chasing. Start shipping', at: 13.6, y: 650, size: 104, color: C.ink, dot: true }, url: { text: 'northbeam.example', at: 14.6, y: 790, size: 60, color: C.main } },
  kicks: [{ at: 8, zoom: .06, shake: 18 }, { at: 12, zoom: .02 }],
  ripples: [{ at: 8, x: 960, y: 540, color: C.accent }, { at: 12.05, size: 330, color: C.accent, pos: A => { const q = A.slot(A.lock.x, A.lock.y, A.lock.s); return [q.x, q.y] } }],
  hero, behind: (b, A) => { if (b < 10) A.accent(accentAt(b, A)) }, over: (b, A) => { if (b >= 10) A.accent(accentAt(b, A)) }
};
})();
