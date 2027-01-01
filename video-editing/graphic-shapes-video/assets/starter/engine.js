// Graphic-shapes film engine. Flat 2D shapes on one canvas, drawn as a pure function of time.
// Time is measured in beats (b). A story file supplies the content; this file rarely needs editing.
(function () {
const W = 1920, H = 1080;

// ---------- maths and easing
const clamp = (x, a = 0, z = 1) => Math.max(a, Math.min(z, x));
const lerp = (a, b, t) => a + (b - a) * t;
const fract = x => x - Math.floor(x);
const rand = (i, k = 0) => fract(Math.sin(i * 127.1 + k * 311.7 + 7.3) * 43758.5453); // seeded: same value on every render
const expo = t => t >= 1 ? 1 : 1 - 2 ** (-10 * t);                                    // arrivals
const io = t => t < .5 ? 16 * t ** 5 : 1 - (-2 * t + 2) ** 5 / 2;                     // travel from A to B
const cin = t => t * t * t;                                                           // exits, things being sucked in
const back = (t, s = 1.5) => 1 + (s + 1) * (t - 1) ** 3 + s * (t - 1) ** 2;           // playful overshoot
const P = (b, at, len, ease = expo) => ease(clamp((b - at) / len));                   // eased progress 0..1
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const mix = (a, b, t) => a.map((v, k) => lerp(v, b[k], t));
const tile = (x, y, w, h, r, c, o = 1) => ({ x, y, w, h, r, c: typeof c === 'string' ? hex(c) : c, o });
const pick = (i, list, k = 3) => list[Math.floor(rand(i, k) * list.length)];

function create(story) {
  const C = story.colors, BT = 60 / story.bpm, FONT = story.font || 'Urbanist';
  let g, out, buf, logo, lock;
  const A = { W, H, C, BT, clamp, lerp, fract, rand, expo, io, cin, back, P, hex, mix, tile, pick };
  Object.defineProperty(A, 'g', { get: () => g });

  // ---------- background: solid colour, changed by hard-edged wipes
  function background(b) {
    const S = story.bg; let k = 0; while (k + 1 < S.length && S[k + 1].at <= b) k++;
    const q = S[k], p = q.len ? clamp((b - q.at) / q.len) : 1;
    g.fillStyle = p < 1 ? S[k - 1].color : q.color; g.fillRect(-60, -60, W + 120, H + 120); if (p >= 1) return;
    g.fillStyle = q.color; g.beginPath();
    if (q.wipe === 'circle') { g.arc(q.x ?? W / 2, q.y ?? H / 2, 2250 * (q.hit ? expo(p) : io(p)), 0, 7); g.fill(); return }
    const e = q.hit ? cin(p) : io(p), s = 260; let pts;
    if (q.wipe === 'left') { const x = lerp(W + s, -s - 60, e); pts = [[x + s, -60], [W + 600, -60], [W + 600, H + 60], [x - s * .2, H + 60]] }
    else { const up = q.wipe === 'up', y = lerp(up ? H + s : -s, up ? -s - 60 : H + s + 60, e), z = up ? H + 600 : -600; pts = [[-60, y + (up ? s * .5 : 0)], [W + 60, y], [W + 60, z], [-60, z]] }
    pts.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.fill();
  }

  // ---------- tiles: each one glides through a chain of layouts, so nothing ever cuts
  function tiles(b) {
    const T = story.tiles; if (!T || (T.hidden || []).some(([a, z]) => b >= a && b < z)) return [];
    const res = [];
    for (let i = 0; i < T.n; i++) {
      let s = T.first(i, b);
      for (const k of T.keys) {
        if (b < k.at) break;
        const ord = k.order ? k.order(i) : rand(i, 11), p = k.len ? clamp((b - k.at - (k.stagger || 0) * ord) / k.len) : 1;
        if (p <= 0) continue;
        const q = k.to(i, b); if (p >= 1) { s = q; continue }
        const t = (k.ease || io)(p), m = clamp(p * 1.6);
        s = { x: lerp(s.x, q.x, t), y: lerp(s.y, q.y, t), w: Math.max(0, lerp(s.w, q.w, t)), h: Math.max(0, lerp(s.h, q.h, t)), r: lerp(s.r, q.r, t),
          o: s.o === 0 ? (q.w < 1 ? 0 : q.o) : lerp(s.o, q.o, m), c: mix(s.c, q.c, s.o === 0 ? 1 : m) };
      }
      if (s.o > .01 && s.w > .5 && s.h > .5) res.push(s);
    }
    return res;
  }
  function rr(x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))) }
  function drawTile(s, lines) {
    g.save(); g.translate(s.x, s.y); g.rotate(s.r); g.globalAlpha = clamp(s.o); g.fillStyle = `rgb(${s.c.map(Math.round)})`;
    rr(-s.w / 2, -s.h / 2, s.w, s.h, Math.min(14, s.w * .08 + 3)); g.fill();
    if (lines > 0 && s.w > 40 && s.h > 50) { // two strokes turn a rectangle into a document
      const lum = s.c[0] * .3 + s.c[1] * .59 + s.c[2] * .11, u = Math.min(s.w, 130) / 100;
      g.globalAlpha = clamp(s.o) * lines * (lum > 120 ? .2 : .35); g.fillStyle = lum > 120 ? '#0B0F1A' : '#FFFFFF';
      rr(-s.w / 2 + 15 * u, -s.h / 2 + 16 * u, 42 * u, 8 * u, 4); g.fill(); rr(-s.w / 2 + 15 * u, -s.h / 2 + 33 * u, 62 * u, 6 * u, 3); g.fill();
    }
    g.restore();
  }

  // ---------- hero: one circle with arcs, squash and stretch
  // hops: [start, end, x, y, arcHeight, radius?]. The first entry is the starting place (start === end).
  function hops(list, b) {
    let s = { x: list[0][2], y: list[0][3], R: list[0][5] || 44, sq: 0 };
    for (const [a, z, x, y, h = 0, R] of list) {
      if (b < a) break; const p = z > a ? clamp((b - a) / (z - a)) : 1, r = R || s.R;
      if (p < 1) return { x: lerp(s.x, x, p), y: lerp(s.y, y, p) - 4 * h * p * (1 - p), R: lerp(s.R, r, p), sq: -.16 * Math.abs(1 - 2 * p) };
      const u = (b - z) * BT; s = { x, y, R: r, sq: z > a ? .34 * (1 - Math.exp(-u * 70)) * Math.exp(-u * 11) * Math.cos(u * 30) : 0 };
    }
    return s;
  }
  function drawHero(s) {
    if (!s) return; const a = 1 + s.sq, c = 1 / Math.max(.5, a);
    g.fillStyle = C.hero; g.beginPath(); g.ellipse(s.x, s.y + s.R * (1 - c) * .9, s.R * a, s.R * c, 0, 0, 7); g.fill();
  }

  // ---------- logo: measured from the real SVG, in three groups (accent, mark, word)
  function loadLogo(svgText) {
    const L = story.logo, host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-9999px;top:0;opacity:0'; host.innerHTML = svgText; document.body.append(host);
    const svg = host.querySelector('svg'), els = [...svg.querySelectorAll('path')];
    if (!els.length) throw new Error('The logo SVG has no <path>. Convert its shapes and text to paths first.');
    const base = svg.getCTM() || new DOMMatrix();
    const parts = els.map(el => { const m = base.inverse().multiply(el.getCTM() || base), p = new Path2D(); p.addPath(new Path2D(el.getAttribute('d')), m);
      const q = el.getBBox(), c = [[q.x, q.y], [q.x + q.width, q.y], [q.x, q.y + q.height], [q.x + q.width, q.y + q.height]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
      const xs = c.map(v => v[0]), ys = c.map(v => v[1]); return { p, fill: el.getAttribute('fill') || getComputedStyle(el).fill, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) } });
    host.remove();
    const box = ids => { const q = ids.map(i => parts[i]); if (q.some(v => !v)) throw new Error(`Logo index out of range: the SVG has ${parts.length} paths`); const x0 = Math.min(...q.map(v => v.x0)), x1 = Math.max(...q.map(v => v.x1)), y0 = Math.min(...q.map(v => v.y0)), y1 = Math.max(...q.map(v => v.y1)); return { x0, x1, y0, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 } };
    const acc = L.accent || [], mk = L.mark || [], word = L.word || [];
    logo = { parts, acc, mk, word, ab: box(acc), mb: box([...acc, ...mk]), all: box([...acc, ...mk, ...word]) };
  }
  // Accent placed where it belongs inside a mark centred on (x, y) at scale s.
  const slot = (x, y, s) => ({ x: x + (logo.ab.cx - logo.mb.cx) * s, y: y + (logo.ab.cy - logo.mb.cy) * s, s });
  function part(ids, c, a, color) { if (!a || a.s < .02) return; g.save(); g.translate(a.x, a.y); g.rotate(a.r || 0); g.scale(a.s, a.s); g.translate(-c.cx, -c.cy); for (const i of ids) { g.fillStyle = color || logo.parts[i].fill; g.fill(logo.parts[i].p) } g.restore() }
  const accent = (a, color) => part(logo.acc, logo.ab, a, color);
  const mark = (a, color) => part(logo.mk, logo.mb, a, color);

  function measure() {
    const E = story.end, h = E.logoHeight || 150, top = E.logoY || 315; lock = { top, h };
    if (logo.word.length) { let s = h / logo.mb.h; if (logo.all.w * s > 1500) s = 1500 / logo.all.w; const x = (W - logo.all.w * s) / 2; lock.s = s;
      lock.X = u => x + (u - logo.all.x0) * s; lock.Y = v => top + (v - logo.all.y0) * s; lock.x = lock.X(logo.mb.cx); lock.y = lock.Y(logo.mb.cy);
      const q = logo.word.map(i => logo.parts[i]); lock.perch = q.map(v => [lock.X((v.x0 + v.x1) / 2), lock.Y(v.y0)]); lock.x0 = x; lock.x1 = x + logo.all.w * s }
    else { const s = h / logo.mb.h, z = h * 1.06; font(z, 700); const t = story.logo.text || '', tw = g.measureText(t).width, gap = t ? h * .32 : 0, x = (W - logo.mb.w * s - gap - tw) / 2; lock.s = s; lock.x = x + logo.mb.w * s / 2; lock.y = top + h / 2; lock.tx = x + logo.mb.w * s + gap; lock.size = z; lock.base = top + h / 2 + z * .35; lock.perch = []; let px = lock.tx; for (const ch of t) { const w = g.measureText(ch).width; lock.perch.push([px + w / 2, lock.base - z * (/[A-Zbdfhklt]/.test(ch) ? .7 : .52)]); px += w } lock.x0 = x; lock.x1 = lock.tx + tw }
    for (const r of [E.tagline, E.url]) if (r) { font(r.size, r.weight || 600); r.w = g.measureText(r.text).width; const extra = r.dot ? r.size * .36 : 0; r.x = (W - r.w - extra) / 2; if (r.dot) A.dot = { x: r.x + r.w + r.size * .22, y: r.y - r.size * .125, R: r.size * .125 } }
    A.lock = lock; A.logo = logo;
  }
  function lockup(b) {
    const E = story.end; if (b < E.at - 1.4) return;
    const hit = (b - E.at) * BT, k = hit > 0 ? 1 - .13 * Math.exp(-hit * 10) * Math.cos(hit * 26) : 1;
    mark({ x: lock.x, y: lock.y, s: lock.s * P(b, E.at - 1.3, .8, back) * k, r: (1 - P(b, E.at - 1.3, .9)) * -2.4 });
    if (b < E.at) return; g.save(); g.beginPath(); g.rect(0, lock.top - lock.h * .2, W, lock.h * 1.45); g.clip();
    if (logo.word.length) logo.word.forEach((i, n) => { const e = P(b, E.at + .1 + n * .14, .8); g.save(); g.translate(lock.X(0), lock.Y(0) + (1 - e) * lock.h * 1.5); g.scale(lock.s, lock.s); g.fillStyle = E.ink || logo.parts[i].fill; g.fill(logo.parts[i].p); g.restore() });
    else { font(lock.size, 700); let px = lock.tx; [...(story.logo.text || '')].forEach((ch, n) => { g.fillStyle = E.ink || C.ink; g.fillText(ch, px, lock.base + (1 - P(b, E.at + .1 + n * .08, .8)) * lock.h * 1.5); px += g.measureText(ch).width }) }
    g.restore();
    for (const r of [E.tagline, E.url]) if (r && b >= r.at) { font(r.size, r.weight || 600); g.fillStyle = r.color; g.save(); g.beginPath(); g.rect(0, r.y - r.size * .95, W, r.size * 1.3); g.clip(); let px = r.x; r.text.split(' ').forEach((q, i) => { g.fillText(q, px, r.y + (1 - P(b, r.at + i * .16, .8)) * r.size * 1.3); px += g.measureText(q + ' ').width }); g.restore() }
  }

  // ---------- type: every line rises out of its own mask and leaves the same way
  function font(size, weight = 600) { g.font = `${weight} ${size}px ${FONT}`; g.letterSpacing = -size * .035 + 'px'; g.textBaseline = 'alphabetic'; g.textAlign = 'left' }
  function fit(w) { if (w.fit) return w.fit; const max = w.maxWidth || 780; font(w.size); const wide = Math.max(...w.lines.map(t => g.measureText(t).width)); return w.fit = wide > max ? w.size * max / wide : w.size }
  const lineY = (w, s, i) => (w.y || H / 2) - (w.lines.length - 1) * s * 1.04 / 2 + s * .34 + i * s * 1.04;
  function words(b) {
    for (const w of story.words) { if (b < w.in || b > w.out + .02) continue; const s = fit(w), x = w.x || 110; font(s);
      w.lines.forEach((t, i) => { const e = P(b, w.in + i * .16, .75), q = w.cut ? 0 : cin(clamp((b - (w.out - .38) - i * .04) / .34)), y = lineY(w, s, i);
        g.save(); g.beginPath(); g.rect(x - 50, y - s * .86, 900, s * 1.14); g.clip(); if (w.blur && i === w.hi) { const f = clamp((b - w.blur) / (w.out - w.blur)); if (f > 0) g.filter = `blur(${f * f * 16}px)` }
        g.fillStyle = i === w.hi ? w.hiColor : w.color; g.fillText(t, x - s * .03, y + (1 - e + -q) * s * 1.2); g.restore() }) }
  }

  // ---------- accents
  function ripples(b) { for (const r of story.ripples || []) { const u = (b - r.at) * BT; if (u < 0 || u > .7) continue; const e = expo(u / .7), [x, y] = r.pos ? r.pos(A) : [r.x, r.y]; g.strokeStyle = r.color; g.lineWidth = 46 * (1 - e); if (g.lineWidth < .5) continue; g.beginPath(); g.arc(x, y, 60 + e * (r.size || 1000), 0, 7); g.stroke() } }

  // b = sub-frame time (blurred). bm = frame time, used for wipes and ripples: their edges step visibly when blurred.
  function scene(b, bm) {
    const kick = (story.kicks || []).reduce((s, k) => b < k.at ? s : s + k.zoom * Math.exp(-(b - k.at) * BT * 7), 0), sh = (story.kicks || []).reduce((s, k) => b < k.at || !k.shake ? s : s + k.shake * Math.exp(-(b - k.at) * BT * 6), 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.translate(W / 2 + Math.sin(b * 41) * sh, H / 2 + Math.cos(b * 53) * sh); g.scale(1 + kick, 1 + kick); g.translate(-W / 2, -H / 2);
    background(bm); story.behind && story.behind(b, A);
    const ln = story.tiles && story.tiles.lines ? story.tiles.lines(b) : 1; for (const s of tiles(b)) drawTile(s, ln);
    story.front && story.front(b, A); words(b); lockup(b); story.over && story.over(b, A); ripples(bm); drawHero(story.hero(b, A));
  }

  // Finds settled words that touch a tile or the hero. Viewers read overlap as a mistake.
  function audit(step = .1) {
    const bad = [];
    for (let b = 0; b <= story.beats; b += step) for (const w of story.words) {
      const last = w.in + (w.lines.length - 1) * .16 + .5; if (b < last || b > w.out - .4) continue; const s = fit(w), x = w.x || 110; font(s);
      w.lines.forEach((t, i) => { const y = lineY(w, s, i), R = [x, y - s * .74, x + g.measureText(t).width, y + s * .2], hit = (X0, Y0, X1, Y1) => X0 < R[2] && X1 > R[0] && Y0 < R[3] && Y1 > R[1];
        for (const q of tiles(b)) { const c = Math.abs(Math.cos(q.r)), n = Math.abs(Math.sin(q.r)), hw = (q.w * c + q.h * n) / 2, hh = (q.w * n + q.h * c) / 2; if (hit(q.x - hw, q.y - hh, q.x + hw, q.y + hh)) { bad.push(`beat ${b.toFixed(1)}: a tile touches "${t}"`); break } }
        const u = story.hero(b, A); if (u && hit(u.x - u.R, u.y - u.R, u.x + u.R, u.y + u.R)) bad.push(`beat ${b.toFixed(1)}: the hero touches "${t}"`) });
      if (fit(w) < w.size * .8 && !w.warned) { w.warned = 1; bad.push(`"${w.lines.join(' ')}" was shrunk from ${w.size}px to ${Math.round(w.fit)}px to fit; use shorter words or a smaller size`) }
    }
    return bad;
  }

  function build(svgText, canvas) { out = canvas.getContext('2d'); buf = document.createElement('canvas'); buf.width = W; buf.height = H; g = buf.getContext('2d'); loadLogo(svgText); measure(); story.setup && story.setup(A) }
  // Twelve sub-frames averaged: real motion blur on fast moves, razor sharp when still.
  function draw(t) { const S = story.subframes || 12, sh = .5 / 60; for (let k = 0; k < S; k++) { scene(Math.max(0, t + sh * (k / S - .5)) / BT, t / BT); out.globalAlpha = 1 / (k + 1); out.drawImage(buf, 0, 0) } out.globalAlpha = 1 }
  Object.assign(A, { rr, font, hops, slot, accent, mark, tiles, drawTile });
  return { build, draw, audit, api: A, story, beats: story.beats, bt: BT, fonts: [`600 50px ${FONT}`, `700 50px ${FONT}`] };
}
window.ShapeFilm = { create, W, H, clamp, lerp, fract, rand, expo, io, cin, back, P, hex, mix, tile, pick };
})();
