# Engine

Contents: time and space, story options, layouts, hero, custom drawings, adding a layout, cues, how rendering works, troubleshooting.

## Time and space

- Time is in beats. `bpm` in `cues.json` converts beats to seconds, so a new tempo retimes the whole film.
- The canvas is 1920×1080. Words own x 60 to 890. Artwork owns x 920 to 1860, centred on (1400, 540).
- Every frame is a pure function of time, because the renderer draws frames out of order on several workers. Never use `Math.random()`, `Date`, timers, or variables that remember the previous frame. Use `rand(i, k)`, which always gives the same number for the same input.

Easing, all in `ShapeFilm`:

| Name | Feel | Use for |
|---|---|---|
| `expo` | Fast arrival, soft stop | Words, impacts, things landing |
| `io` | Slow, fast, slow | Travel between two layouts |
| `cin` | Accelerates away | Exits, things being sucked in |
| `back` | Overshoots, then settles | Buttons, pops |

`P(b, at, len, ease)` gives eased progress from 0 to 1, starting at beat `at`. Most animation here is `lerp(from, to, P(b, at, len))`.

## Story options (`window.STORY`)

- `colors`: must include `hero`, and `ink` for the wordmark. The rest are yours.
- `font`: a family name. For another font, put the file in `assets/fonts/` and change the `@font-face` rule in `build.py` and `scripts/preview.py`. Check that its licence allows embedding.
- `logo`: `{ accent: [..], mark: [..], word: [..], text }`, with path numbers from `--logo-map`. `text` is drawn only when `word` is empty.
- `bg`: list of `{ at, len, color, wipe, x, y, hit }`. `wipe` is `left`, `up`, `down` or `circle`. Leave out `len` for a hard cut. `hit: 1` makes the wipe strike rather than glide.
- `tiles`: `{ n, first, hidden, lines, keys }`.
  - `keys`: `{ at, to, len, stagger, ease, order }`. Each tile starts at `at + stagger * order(i)`; `order` returns 0 to 1 and is random when left out. `len: 0` is a cut.
  - `hidden`: beat ranges with no tiles. `lines(b)`: strength of the two strokes that make a tile look like a document.
- `words`: `{ in, out, lines, size, color, hi, hiColor, x, y, maxWidth, blur, cut }`. `hi` is the highlighted line. `blur` is the beat at which that line starts losing focus. `cut: 1` removes the words without an exit. Lines wider than `maxWidth` (780) shrink, and the audit reports it when they shrink a lot.
- `end`: `{ at, ink, logoHeight, logoY, tagline, url }`. `at` is when the accent docks. `tagline.dot: true` reserves the place where the hero becomes the full stop. On a dark end card, set `ink` to a light colour.
- `kicks`: `{ at, zoom, shake }`, a camera punch. Keep `zoom` under .07 and `shake` to one moment in the film.
- `ripples`: `{ at, x, y, color, size }`, or `pos: A => [x, y]` for a position known only after the logo loads.
- `hero(b, A)`: returns `{ x, y, R, sq }`, or `null` when the hero is off stage.
- `behind`, `front`, `over`: `(b, A) => {}`. Custom drawing below the tiles, above the tiles, and above the words.

## Layouts (`window.Layouts`)

| Layout | Options | Picture |
|---|---|---|
| `row` | `colors, n, y` | A short tidy row |
| `grid` | `color, top, w, h` | 5 × 4 cells, such as a calendar. `color` may be a function of `b`. `L.cell(k)` gives a centre |
| `rings` | `start, colors` | Three rings that speed up |
| `bars` | `colors` | Columns that jump on each beat |
| `mess` | `start, len, colors` | A grid falling apart and closing in |
| `blast` | `start, colors, x, y` | An explosion that hangs |
| `sink` | `x, y, color` | Everything pulled into a point |
| `scan` | `start, base, seen, found` | A field lit by a moving lens; draw the lens at `L.lens(start)(b)` |
| `rank` | `reveal, color, top, accent` | Sorted columns with a winner; pair with `order: L.rankOrder` |
| `choice` | `reveal, color, accent, dim` | Three cards, one chosen; `L.choiceBox(k, b, reveal)` gives each box |
| `climb` | `start, colors` | Diagonal streaks past something rising |
| `off` | `x, y` | Nothing |

They are designed for 49 tiles. Several may share one place, as in `grid` and `choice`.

## Hero

- `A.hops([[start, end, x, y, arcHeight, radius], ...], b)`: jumps with squash and stretch. The first entry is the starting place, with `start` equal to `end`.
- `L.rideBars({ start })`: bounces along the columns of `bars` and never passes in front of one.
- `L.buried({ start, len })`: trembles and shrinks inside `mess`.

Land jumps on whole or half beats. A landing off the beat looks like a mistake even to people who cannot say why. Join two behaviours by blending over about .3 beats, as the demo does at beats 8 and 12; otherwise the circle teleports.

## Custom drawings

`A` holds the tools: `A.g` (the canvas context), `A.C`, `A.rr(x, y, w, h, r)`, `A.font(size, weight)`, and the logo pieces:

- `A.accent({ x, y, s, r }, color)` and `A.mark({ x, y, s, r }, color)` draw logo pieces by their centre. Leave out `color` to keep the original.
- `A.slot(x, y, s)` tells where the accent belongs inside a mark centred on (x, y).
- `A.lock` is the final lockup (`x`, `y`, `s`, and `perch`, the letter tops the hero lands on). `A.dot` is the full stop.
- `A.logo.ab` and `A.logo.mb` are the accent and mark boxes. Size pieces as `pixels / A.logo.ab.h`, so that any logo works.

Leave the context as you found it: use `g.save()` and `g.restore()`, and reset `globalAlpha`.

## Adding a layout

A layout is a function from tile number and beat to a tile. This one is a rising stair:

```js
Layouts.stair = ({ colors, start }) => (i, b) => {
  const step = i % 7, up = ShapeFilm.P(b, start + step * .2, .6);
  return ShapeFilm.tile(995 + step * 135, 940 - step * 110 * up, 118, 90, 0, colors[step % colors.length]);
};
```

Then use it: `{ at: 42, to: L.stair({ start: 42, colors: [C.main, C.soft] }), len: .8, stagger: .4 }`. Put it at the top of `story.js` if it belongs to one film, or in `layouts.js` if others will want it. Keep the artwork right of x 920, and run the audit.

## Cues (`cues.json`)

- `bpm`, `beats`: tempo and length.
- `music`, `music_volume`, `music_offset`: file name without extension, level, and seconds before the first downbeat.
- `music_sections`: `[from, to]` in beats. Gaps are silence. The track keeps its place, so the beat stays aligned after a gap.
- `fx`: `[name, beat, volume, seconds]`. The name is a file in `assets/audio/`.

Run `build.py` after editing. `finish.py` runs it for you.

## How rendering works

`build.py` writes an `index.html` that HyperFrames opens. HyperFrames sends an `hf-seek` event with a time, and the page draws that frame. Each frame averages twelve moments to make motion blur. Wipes and ripples are left out of the blur on purpose, because their long hard edges would show twelve separate steps.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `The logo SVG has no <path>` | Text or basic shapes are not converted to paths |
| A logo piece is missing or in the wrong place | Wrong numbers in `logo`, or the file uses strokes instead of fills. Expand strokes to outlines |
| Blank frames | A JavaScript error. Run `preview.py --audit`; it prints the message |
| Tiles vanish or jump at a beat | Two `keys` overlap: one starts before the earlier `len + stagger` has ended |
| The circle teleports | Two hero segments do not meet. Compare positions just before and after the join |
| Sound drifts from picture | `bpm` is not the track's true tempo, or `music_offset` is wrong |
| `Chrome not found` | Set `CHROME=/path/to/chrome` |
| HyperFrames is not found | Set `HYPERFRAMES`, for example `HYPERFRAMES="npx hyperframes"` |
